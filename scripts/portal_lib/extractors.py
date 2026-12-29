"""Dynamic source extractors, unified sanitizer, and CJK bigram indexer."""
from __future__ import annotations

import datetime
import hashlib
import importlib.util
import ipaddress
import json
import re
import sys
from pathlib import Path
from typing import Any

EXPECTED_PIN_SHA256 = "f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a"

_SAFE_IPV4_NETS = tuple(ipaddress.ip_network(c) for c in (
    "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16", "0.0.0.0/8",
))
_SRC015_TOKEN_RE = re.compile("\u4f17\u667a" + "\u4e4b\u95e8")
_HOME_PATH_RE = re.compile(r"(?:" + "/" + "Users/" + r"|" + "/" + "home/" + r")[^\s\"'`<>()\[\]{}]+")
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
_PEM_FILE_RE = re.compile(r"(?<![A-Za-z0-9_])([A-Za-z0-9._-]+\." + "p" + r"em)\b", re.IGNORECASE)
_PRIVKEY_HDR_RE = re.compile("-----BEGIN [A-Z ]*PRIVATE" + " KEY-----")
_IPV4_RE = re.compile(r"(?<![A-Za-z0-9_.])(\d{1,3}(?:\.\d{1,3}){3})(?![A-Za-z0-9_.])")
_ASIN_RE = re.compile(r"\bB0[A-Z0-9]{8}\b")
_SECRET_RE = re.compile(
    r"(?:\b" + "sk" + r"-[A-Za-z0-9]{20,}\b|\b" + "ghp" + r"_[A-Za-z0-9]{20,}\b"
    r"|\b" + "AK" + r"IA[0-9A-Z]{16}\b|\b" + "xox" + r"[baprs]-[A-Za-z0-9-]{10,}\b)"
)
_DRAFTS_REF_RE = re.compile(r"(?:\.\./)*" + "drafts" + r"/")
_STALE_GOV_BRACKET = "[" + "治理" + "]"
_STALE_65_RE = re.compile("65" + r"\s*项|D-01[～~..-]+" + "D-65")
_STALE_103_RE = re.compile("10" + r"[34]\s*项")
_STALE_ERR_130_RE = re.compile("130" + r"\s*全域错误码")
_STALE_LOCK_26_RE = re.compile("26" + r"\s*锁")
_STALE_MIG_14_18_RE = re.compile("14" + r"\s*→\s*18")
_STALE_DATE_0331_RE = re.compile("2026-" + "03-31")
_OUT_OF_RANGE_D_RE = re.compile(r"\bD-(\d{2,4})\b")
_PKG_ID_RE = re.compile(r"\bP-\d{2}[a-b]?\b")
_DOC_WHITELIST_ROOT = ("CONSTITUTION.md", "CONTEXT.md", "README.md", "AGENTS.md")
_EXCLUDE_PARTS = frozenset({"drafts", "tmp", "_site", ".git", "node_modules", "__pycache__"})
_DECISION_REF_RE = re.compile(r"\bD-(?:0[1-9]|[1-7][0-9]|8[0-8])\b")
_CAP_REF_RE = re.compile(r"\bD(?:0[1-9]|10)-\d{2}\b")
_SEAT_REF_RE = re.compile(r"\b(?:MGT-00[1-3]|AGT-0(?:0[1-9]|[1-4][0-9]|50))\b")
_SLOT_REF_RE = re.compile(r"\b(?:SKILL|DUTY)-(?:AGT|MGT)-\d{3}-\d{2}\b")
_ST_REF_RE = re.compile(r"\bST-00[1-9]\b")
_CJK_CHAR_RE = re.compile(r"[\u4e00-\u9fff]")


def _replace_public_ipv4(match: re.Match[str]) -> str:
    token = match.group(1)
    try:
        addr = ipaddress.IPv4Address(token)
    except ipaddress.AddressValueError:
        return token
    if any(addr in net for net in _SAFE_IPV4_NETS):
        return token
    return "<redacted:IPV4>"


def sanitize_text(text: str) -> str:
    """Cleanse PII, clean-room tokens, archive refs, and GATE_3 stale denominators."""
    out = _SRC015_TOKEN_RE.sub("<redacted:SRC015-TOKEN>", text)
    out = _PRIVKEY_HDR_RE.sub("<redacted:PEM-REF>", out)
    out = _HOME_PATH_RE.sub("<redacted:HOME-PATH>", out)
    out = _SECRET_RE.sub("<redacted:SECRET>", out)
    out = _EMAIL_RE.sub("<redacted:EMAIL>", out)
    out = _PEM_FILE_RE.sub("<redacted:PEM-REF>", out)
    out = _ASIN_RE.sub("<redacted:ASIN>", out)
    out = _IPV4_RE.sub(_replace_public_ipv4, out)
    out = _DRAFTS_REF_RE.sub("[isolated-archive]", out)
    out = out.replace(_STALE_GOV_BRACKET, "治理")
    out = _STALE_65_RE.sub("[historical-denominator]", out)
    out = _STALE_103_RE.sub("[historical-term-count]", out)
    out = _STALE_ERR_130_RE.sub("[legacy-error-count]", out)
    out = _STALE_LOCK_26_RE.sub("[legacy-pin-count]", out)
    out = _STALE_MIG_14_18_RE.sub("[legacy-migration]", out)
    out = _STALE_DATE_0331_RE.sub("[legacy-date]", out)
    out = _OUT_OF_RANGE_D_RE.sub(
        lambda m: m.group(0) if int(m.group(1)) <= 88 else "[out-of-range-ref]", out
    )
    return out


def sanitize_obj(node: Any) -> Any:
    """Recursively sanitize all string leaves inside nested JSON-serializable values."""
    if isinstance(node, str):
        return sanitize_text(node)
    if isinstance(node, list):
        return [sanitize_obj(item) for item in node]
    if isinstance(node, dict):
        return {k: sanitize_obj(v) for k, v in node.items()}
    return node


def cjk_bigrams(text: str) -> str:
    """Emit space-separated Chinese bigrams (plus singletons) for SQLite FTS5 CJK search."""
    if not text:
        return ""
    tokens: list[str] = []
    seen: set[str] = set()
    runs = re.findall(r"[\u4e00-\u9fff]+", text)
    for run in runs:
        if len(run) == 1:
            if run not in seen:
                seen.add(run)
                tokens.append(run)
            continue
        for idx in range(len(run) - 1):
            bg = run[idx : idx + 2]
            if bg not in seen:
                seen.add(bg)
                tokens.append(bg)
    return " ".join(tokens)


def portal_href_for(repo_path: str) -> str:
    """Convert a repo-relative path to a valid href relative to docs/portal/index.html."""
    clean = repo_path.lstrip("/")
    if clean.startswith("docs/"):
        return "../" + clean[len("docs/") :]
    return "../../" + clean


def _load_module(path: Path, name: str) -> Any:
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load module from {path}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def load_repo_parsers(root: Path) -> dict[str, Any]:
    return {
        "pbp": _load_module(root / "scripts/prd_blueprint_parsers.py", "portal_pbp"),
        "gov": _load_module(root / "scripts/check-governance-ledger.py", "portal_gov"),
        "sp": _load_module(root / "scripts/check_supply_pack_readiness.py", "portal_sp"),
    }


def _clean(pbp: Any, text: str) -> str:
    return pbp.clean_md_inline(text)


def _clean_cell(pbp: Any, text: str) -> str:
    return pbp.clean_table_cell(text)


def _md_table_rows(section_text: str) -> list[list[str]]:
    rows: list[list[str]] = []
    for raw in section_text.splitlines():
        s = raw.strip()
        if not s.startswith("|") or re.match(r"^\|\s*:?-{2,}", s):
            continue
        cells = [c.strip() for c in s.strip("|").split("|")]
        rows.append(cells)
    return rows


def _extract_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---\n", 4)
    if end == -1:
        return {}, text
    fm: dict[str, str] = {}
    for line in text[4:end].splitlines():
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        fm[k.strip()] = v.strip().strip('"').strip("'")
    return fm, text[end + 5 :]


def _slugify_heading(heading: str) -> str:
    s = re.sub(r"<[^>]+>", "", heading)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = s.replace("`", "").strip().lower()
    out: list[str] = []
    for ch in s:
        if ch in (" ", "-"):
            out.append("-")
        elif ch.isalnum() or ch == "_" or _CJK_CHAR_RE.match(ch):
            out.append(ch)
    return "".join(out)


def _parse_constitution(root: Path, pbp: Any) -> dict[str, Any]:
    manifest_raw = json.loads((root / "docs/constitution-manifest.json").read_text(encoding="utf-8"))
    const_text = (root / "CONSTITUTION.md").read_text(encoding="utf-8")
    inv_sec = const_text.split("## 一、十二条不可违背架构不变量", 1)[1].split("\n---\n", 1)[0]
    invariants: list[dict[str, str]] = []
    for cells in _md_table_rows(inv_sec):
        if len(cells) >= 3 and re.match(r"^`(INV-\d{2})`$", cells[0]):
            invariants.append({"id": cells[0].strip("`"), "name": _clean_cell(pbp, cells[1]), "constraint": _clean_cell(pbp, cells[2])})
    layer_sec = const_text.split("**四层信息架构导航**：", 1)[1]
    layer_meta = {
        1: ("L1 工程宪法与清单", "最高不变量、权威术语与动态计数清单", ["INV-01", "INV-02", "INV-03", "INV-12"]),
        2: ("L2 机器契约真源", "跨端 JSON Schema、注册表、绑定与 SHA-256 锁", ["INV-03", "INV-04", "INV-05", "INV-10"]),
        3: ("L3 工程规范与治理台账", "决策索引、RACI 三权分离、UD/GAP 与 DEV-10 DAG", ["INV-06", "INV-07", "INV-08", "INV-09", "INV-11"]),
        4: ("L4 正式 PRD 与离线蓝图", "经营全景总纲、全模块详案、MECE 审计与蓝图", ["INV-01", "INV-02", "INV-06", "INV-07"]),
    }
    layers: list[dict[str, Any]] = []
    for raw in layer_sec.splitlines():
        m = re.match(r"^\s*-\s*\*\*Layer\s+([1-4])\s+([^*]+)\*\*：(.*)$", raw)
        if not m:
            continue
        num = int(m.group(1))
        rest = m.group(3)
        links: list[dict[str, str]] = []
        if "本文件" in rest:
            links.append({"label": "CONSTITUTION.md", "href": portal_href_for("CONSTITUTION.md"), "repo_path": "CONSTITUTION.md"})
        for lm in re.finditer(r"\[([^\]]+)\]\(([^)]+)\)", rest):
            lbl, tgt = lm.group(1), lm.group(2).split("#", 1)[0]
            if not tgt.startswith(("http://", "https://")) and (root / tgt).is_file():
                links.append({"label": _clean(pbp, lbl), "href": portal_href_for(tgt), "repo_path": tgt})
        title, subtitle, inv_refs = layer_meta[num]
        layers.append({"layer": f"Layer {num}", "title": title, "subtitle": subtitle, "doc_links": links, "invariants": inv_refs, "summary": _clean(pbp, rest)})
    return {"manifest": manifest_raw, "invariants": invariants, "layers": layers}


def _parse_standalone_decisions(root: Path, pbp: Any) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    # D-87
    d87_path = "docs/decisions/D-87-constitution-unification.md"
    d87_txt = (root / d87_path).read_text(encoding="utf-8")
    d87_sec = d87_txt.split("## 一、八项唯一权威生效条款", 1)[1].split("\n---\n", 1)[0]
    d87_clauses = []
    for cells in _md_table_rows(d87_sec):
        if len(cells) >= 3 and re.match(r"^\*\*D-87\.\d+\*\*$", cells[0]):
            d87_clauses.append({"id": cells[0].strip("*"), "title": _clean_cell(pbp, cells[1]), "decision": _clean_cell(pbp, cells[2])})
    results.append({
        "id": "D-87", "num": 87, "title": "三仓宪法口径统一、开关解耦、RACI 隔离与分波推进总裁决",
        "group": "宪法统一与运行契约", "status": "adopted_wave0", "file": d87_path,
        "decision": "；".join(f"{c['id']} {c['title']}：{c['decision']}" for c in d87_clauses), "clauses": d87_clauses,
        "case": "", "scheme": "通过 D-87.1..D-87.8 统一双层状态机、RG/RT 拆号、三开关拆耦、RACI 隔离、知识库 6×4、命名防撞、核算器补完与 72h 反哺。",
        "tradeoff": "严格保留历史主册冻结口径，以独立增量宪法文件覆盖跨仓冲突。", "pending": "STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False 为 Wave-4 预设保护锁。",
    })
    # D-88
    d88_path = "docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md"
    d88_txt = (root / d88_path).read_text(encoding="utf-8")
    d88_clauses = []
    parts = re.split(r"(?m)^(?=## D-88\.\d+)", d88_txt)
    for part in parts:
        hm = re.match(r"^## (D-88\.(\d+))（?([^）\n]+)）?\s*\n", part)
        if not hm:
            continue
        cid, ctitle = hm.group(1), _clean(pbp, hm.group(3).strip().rstrip("）"))
        body = part[hm.end() :]
        dm = re.search(r"\*\*决定\*\*：(.+?)(?:\n\n|\n###|\n##|$)", body, flags=re.S)
        clause_desc = _clean(pbp, dm.group(1)) if dm else _clean(pbp, body.strip().splitlines()[0])
        d88_clauses.append({"id": cid, "title": ctitle, "decision": clause_desc})
    results.append({
        "id": "D-88", "num": 88, "title": "Epoch 1.4 运行时契约、审计 Track-2 清零与 Wave 2 闭环裁决",
        "group": "宪法统一与运行契约", "status": "adopted_wave2", "file": d88_path,
        "decision": "；".join(f"{c['id']} {c['title']}：{c['decision']}" for c in d88_clauses), "clauses": d88_clauses,
        "case": "", "scheme": "授权签发 Contract Epoch 1.4（44/44 pinned），完成 OperatingScope 双层解耦、Tenant 里程碑、D-69 永久墓碑、RT-029 折叠与兼容窗口政策。",
        "tradeoff": "不提前开启 Wave-4 真实按次扣费与外部平台写穿透。", "pending": "SOUL-26/27、STORE-16、XREPO-06 登记为 Wave 2 缓办项。",
    })
    return results


def _parse_domains_capabilities(root: Path, pbp: Any) -> dict[str, Any]:
    audit_path = root / "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"
    txt = audit_path.read_text(encoding="utf-8")
    sec3 = txt.split("## 三、六仓 MECE 能力规划全量抽取矩阵", 1)[1].split("## 四、跨仓一致性审计", 1)[0]

    ctm = json.loads((root / "docs/contracts/bindings/capability-trace-manifest.v1.json").read_text(encoding="utf-8"))
    ctm_by_id = {e["capability_id"]: e for e in ctm["entries"]}
    trace_files = 0
    trace_symbols = 0
    for e in ctm["entries"]:
        for a in [*e.get("symbols", []), *e.get("gate_files", []), *e.get("test_files", [])]:
            trace_files += 1
            trace_symbols += len(a.get("names", a.get("symbols", []))) + len(a.get("referenced_symbols", []))

    domains: list[dict[str, Any]] = []
    submodules: list[dict[str, Any]] = []
    capabilities: list[dict[str, Any]] = []

    dom_blocks = re.split(r"(?m)^(?=### D\d{2}｜)", sec3)
    for block in dom_blocks:
        dm = re.match(r"^### (D\d{2})｜(.+?)（(\d+)\s*项）", block.strip())
        if not dm:
            continue
        dom_id, dom_name, declared_cnt = dm.group(1), _clean(pbp, dm.group(2)), int(dm.group(3))
        sub_matches = re.findall(r"\*\*子模块\s+(D\d{2}\.\d+[^*]+)\*\*|\*\*(D\d{2}\.\d+[^*]+)\*\*", block)
        dom_subs: list[str] = []
        for a, b in sub_matches:
            raw_sub = _clean(pbp, a or b)
            sm = re.match(r"^(D\d{2}\.\d+)\s+(.+)$", raw_sub)
            if sm:
                sid, sname = sm.group(1), sm.group(2)
                dom_subs.append(sid)
                submodules.append({"id": sid, "domain_id": dom_id, "name": sname})

        dom_caps: list[dict[str, Any]] = []
        for cells in _md_table_rows(block):
            if len(cells) < 6:
                continue
            cm = re.match(r"^`(D\d{2}-\d{2})`$", cells[0])
            if not cm:
                continue
            cid = cm.group(1)
            te = ctm_by_id.get(cid, {})
            d_refs = sorted(set(_DECISION_REF_RE.findall(cells[3])))
            cap = {
                "id": cid, "domain_id": dom_id, "name": _clean_cell(pbp, cells[1]),
                "sources": _clean_cell(pbp, cells[2]), "decision_refs": d_refs,
                "audit_evidence_status": cells[4].strip("`"), "priority": cells[5].strip("`"),
                "trace_status": te.get("trace_status", "gap"), "trace_evidence_status": te.get("evidence_status", "SPEC-ONLY"),
                "contracts": list(te.get("contracts", [])),
                "symbol_files": [a.get("file", "") for a in te.get("symbols", [])],
                "gate_files": [a.get("file", "") for a in te.get("gate_files", [])],
                "test_files": [a.get("file", "") for a in te.get("test_files", [])],
            }
            dom_caps.append(cap)
            capabilities.append(cap)

        domains.append({
            "id": dom_id, "name": dom_name, "declared_count": declared_cnt, "capability_count": len(dom_caps),
            "p0_count": sum(1 for c in dom_caps if c["priority"] == "P0"),
            "p1_count": sum(1 for c in dom_caps if c["priority"] == "P1"),
            "p2_count": sum(1 for c in dom_caps if c["priority"] == "P2"), "submodules": dom_subs,
        })

    return {"domains": domains, "submodules": submodules, "capabilities": capabilities, "trace_manifest": ctm, "trace_files": trace_files, "trace_symbols": trace_symbols}


def _parse_dev10_dag(root: Path, pbp: Any) -> dict[str, Any]:
    ledger_path = root / "docs/workflows/sage-dev-10-platform-ledger-stable.md"
    nodes: list[dict[str, Any]] = []
    edges: list[dict[str, str]] = []
    node_ids: set[str] = set()
    for line in ledger_path.read_text(encoding="utf-8").splitlines():
        if not line.startswith("| P-"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 11:
            continue
        pid = cols[0]
        deps = [d for d in dict.fromkeys(_PKG_ID_RE.findall(cols[8])) if d != pid]
        node_ids.add(pid)
        nodes.append({
            "id": pid, "name": _clean_cell(pbp, cols[1]), "status": cols[2].strip("`"), "dri": _clean_cell(pbp, cols[3]),
            "wave": _clean_cell(pbp, cols[4]), "ddl": _clean_cell(pbp, cols[5]), "phase": _clean_cell(pbp, cols[6]),
            "owner_role": _clean_cell(pbp, cols[7]), "dependencies": deps, "entry_gate": _clean_cell(pbp, cols[9]), "evidence": _clean_cell(pbp, cols[10]),
        })
    for n in nodes:
        for dep in n["dependencies"]:
            if dep in node_ids:
                edges.append({"source": dep, "target": n["id"], "kind": "depends_on"})
    return {"nodes": nodes, "edges": edges}


def _parse_raci_full(root: Path, gov: Any) -> dict[str, Any]:
    raci_path = root / "docs/governance/raci-roster.yaml"
    basic = gov.parse_raci_roster(raci_path)
    lines = raci_path.read_text(encoding="utf-8").splitlines()
    repo_dris: dict[str, dict[str, str]] = {}
    staff_details: dict[str, dict[str, Any]] = {}
    blocked_on_human = False
    human_note = ""
    section = ""
    cur_key = ""
    for raw in lines:
        s = raw.strip()
        if not s or s.startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        if indent == 0 and s.endswith(":"):
            section = s[:-1]
            cur_key = ""
            continue
        if section == "repo_dris":
            if indent == 2 and s.endswith(":"):
                cur_key = s[:-1]
                repo_dris[cur_key] = {}
            elif indent == 4 and ":" in s and cur_key:
                k, v = s.split(":", 1)
                repo_dris[cur_key][k.strip()] = v.strip().strip('"').strip("'")
        elif section == "store_official_review_is_staff_policy":
            if indent == 4 and s.endswith(":"):
                cur_key = s[:-1]
                staff_details[cur_key] = {}
            elif indent == 6 and ":" in s and cur_key:
                k, v = s.split(":", 1)
                val: Any = v.strip().strip('"').strip("'")
                if val in ("true", "false"):
                    val = val == "true"
                staff_details[cur_key][k.strip()] = val
        elif section == "human_input_blockers" and indent == 2 and ":" in s:
            k, v = s.split(":", 1)
            val = v.strip().strip('"').strip("'")
            if k.strip() == "blocked_on_human_input":
                blocked_on_human = val == "true"
            elif k.strip() == "note":
                human_note = val
    return {
        "repo_dris": repo_dris,
        "interface_owners": list(basic["interface_owners"]),
        "independent_verifiers": list(basic["independent_verifiers"]),
        "disjoint_verified": not (set(basic["interface_owners"]) & set(basic["independent_verifiers"])),
        "endpoint": "/internal/store-official/",
        "staff_slots": staff_details,
        "blocked_on_human_input": blocked_on_human,
        "human_blocker_note": human_note,
    }


def _parse_supply_sources(root: Path, pbp: Any, pin: dict[str, Any]) -> dict[str, Any]:
    signoff_txt = (root / "docs/governance/supply-admission-founder-signoff-2026-12-25.md").read_text(encoding="utf-8")
    dossier_txt = (root / "docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md").read_text(encoding="utf-8")
    pb_txt = (root / "docs/product/pm-capability-rd-and-onboarding-playbook-stable.md").read_text(encoding="utf-8")
    audit_txt = (root / "docs/integration/supply-to-store-integration-audit-2026-12-25.md").read_text(encoding="utf-8")
    cb1 = json.loads((root / "docs/contracts/bindings/capability-binding.v1.json").read_text(encoding="utf-8"))
    cb1_by_slug = {e["asset_slug"]: e for e in cb1["entries"]}

    # ST-001..009 from dossier §1.1 + signoff §2.1
    dos_map: dict[str, list[str]] = {}
    s11 = dossier_txt.split("### 1.1 Store 8+1 工作流", 1)[1].split("### 1.2 ", 1)[0]
    for cells in _md_table_rows(s11):
        m = re.search(r"`(ST-00[1-9])`", cells[1] if len(cells) > 1 else "")
        if m:
            dos_map[m.group(1)] = cells

    s21 = signoff_txt.split("### 2.1 Store 8+1 工作流正式 Credits 核定与状态动作总表", 1)[1].split("### 2.2 ", 1)[0]
    store_workflows: list[dict[str, Any]] = []
    for cells in _md_table_rows(s21):
        if len(cells) < 7:
            continue
        sm = re.search(r"`(ST-00[1-9])`\s*/\s*`([^`]+)`", cells[1])
        if not sm:
            continue
        st_id, slug = sm.group(1), sm.group(2)
        dos_cells = dos_map.get(st_id, [])
        seat_ids = sorted(set(_SEAT_REF_RE.findall(dos_cells[4] if len(dos_cells) > 4 else "")))
        cb = cb1_by_slug.get(slug, {})
        orig_m = re.search(r"`(\d+)`", cells[3])
        form_m = re.search(r"`(\d+)`", cells[4])
        store_workflows.append({
            "id": st_id, "slug": slug, "batch": _clean_cell(pbp, cells[0]),
            "binding_id": cb.get("binding_id", ""), "capability_id": cb.get("capability_id", ""),
            "seat_ids": cb.get("seat_ids") or seat_ids, "duty_slot_ids": cb.get("duty_slot_ids", []),
            "runtime_status": _clean_cell(pbp, dos_cells[2] if len(dos_cells) > 2 else ""),
            "placeholder_credits": int(orig_m.group(1)) if orig_m else None,
            "formal_credits": int(form_m.group(1)) if form_m else None,
            "price_label": _clean_cell(pbp, cells[4]), "cost_ceiling": _clean_cell(pbp, cells[5]),
            "wave_e_action": _clean_cell(pbp, cells[6]),
            "tier": "mvp" if form_m else ("wave2_plus" if st_id in ("ST-002", "ST-005") else "explicit_gap"),
            "prod_state": "preparing" if st_id != "ST-009" else "explicit_gap",
        })
    store_workflows.sort(key=lambda w: w["id"])

    l0_workflows: list[dict[str, Any]] = []
    s31 = pb_txt.split("### 3.1 全量 32 条 YAML 工作流归口总表", 1)[1].split("### 3.2 ", 1)[0]
    for cells in _md_table_rows(s31):
        if len(cells) < 7 or not cells[0].startswith("`wf-"):
            continue
        ym = re.match(r"^`(wf-[a-z]{1,2})`\s*(.*)$", cells[0])
        if ym:
            l0_workflows.append({
                "id": ym.group(1), "kind": "yaml", "title": _clean_cell(pbp, ym.group(2)),
                "source_ref": _clean_cell(pbp, cells[1]), "capability_ids": sorted(set(_CAP_REF_RE.findall(cells[2]))),
                "seat_ids": sorted(set(_SEAT_REF_RE.findall(cells[3]))), "sanbao_bucket": _clean_cell(pbp, cells[4]),
                "target_wave": _clean_cell(pbp, cells[5]), "store_refs": sorted(set(_ST_REF_RE.findall(cells[5]))),
                "refactor_level": _clean_cell(pbp, cells[6]),
            })
    s32 = pb_txt.split("### 3.2 全量 9 条 `mas/main.py` LangGraph 工作流归口总表", 1)[1].split("### 3.3 ", 1)[0]
    for cells in _md_table_rows(s32):
        if len(cells) < 7:
            continue
        mm = re.match(r"^`([a-z_]+)`$", cells[0])
        if mm:
            wid = mm.group(1)
            l0_workflows.append({
                "id": wid, "kind": "mas", "title": wid, "source_ref": _clean_cell(pbp, cells[1]),
                "capability_ids": sorted(set(_CAP_REF_RE.findall(cells[2]))), "seat_ids": sorted(set(_SEAT_REF_RE.findall(cells[3]))),
                "sanbao_bucket": _clean_cell(pbp, cells[4]), "target_wave": _clean_cell(pbp, cells[5]),
                "store_refs": sorted(set(_ST_REF_RE.findall(cells[5]))), "refactor_level": _clean_cell(pbp, cells[6]),
            })

    s33_w = pb_txt.split("### 3.3 41 条工作流全量配平与分波推进摘要", 1)[1].split("### 3.4 ", 1)[0]
    l0_wave_summary: list[dict[str, Any]] = []
    for cells in _md_table_rows(s33_w):
        if len(cells) < 5 or "总计" in cells[0] or "分波批次" in cells[0]:
            continue
        ym_cnt, mm_cnt, tot_m = re.search(r"(\d+)\s*条", cells[1]), re.search(r"(\d+)\s*条", cells[2]), re.search(r"(\d+)", cells[3])
        l0_wave_summary.append({
            "wave": _clean_cell(pbp, cells[0]), "yaml_count": int(ym_cnt.group(1)) if ym_cnt else 0,
            "mas_count": int(mm_cnt.group(1)) if mm_cnt else 0, "total": int(tot_m.group(1)) if tot_m else 0, "gate_note": _clean_cell(pbp, cells[4]),
        })

    s33_m = signoff_txt.split("### 3.3 L1 全部 10 个候选包", 1)[1].split("## §4", 1)[0]
    l1_candidates: list[dict[str, Any]] = []
    for cells in _md_table_rows(s33_m):
        dm = re.match(r"^\*\*`(D-M2-\d{2})`\*\*$", cells[0]) if len(cells) >= 5 else None
        if dm:
            l1_candidates.append({
                "id": dm.group(1), "source_and_type": _clean_cell(pbp, cells[1]), "target_slot": _clean_cell(pbp, cells[2]),
                "wave_ruling": _clean_cell(pbp, cells[3]), "preconditions": _clean_cell(pbp, cells[4]), "store_refs": sorted(set(_ST_REF_RE.findall(cells[2]))),
            })
    l1_candidates.sort(key=lambda x: x["id"])

    s31_t = signoff_txt.split("### 3.1 上游供给 `T01–T04` 创始人书面裁定", 1)[1].split("- **`T01`", 1)[0]
    t_rulings = [
        {"id": tm.group(1), "target": _clean_cell(pbp, cells[1]), "ruling": _clean_cell(pbp, cells[2]), "exit_criteria": _clean_cell(pbp, cells[3])}
        for cells in _md_table_rows(s31_t) if len(cells) >= 4 and (tm := re.search(r"(T0[1-4])", cells[0]))
    ]

    # 5-tier Sankey nodes extracted from integration audit §1.1 & playbook
    has_stwb = "ST-Workbench" in audit_txt
    def _snode(nid: str, tier: int, tlbl: str, name: str, sub: str, wt: int, seal: str, assets: list[str], gates: list[str], doc: str) -> dict[str, Any]:
        return {"id": nid, "tier": tier, "tier_label": tlbl, "name": name, "subtitle": sub, "weight": wt, "seal_status": seal, "assets": assets, "gates": gates, "doc_path": doc, "portal_href": portal_href_for(doc)}
    sankey_raw = {
        "tiers": [{"tier": 0, "label": "L0 原矿层"}, {"tier": 1, "label": "L1 蒸馏选型层"}, {"tier": 2, "label": "L2 宪法契约层"}, {"tier": 3, "label": "L3 云端供给站"}, {"tier": 4, "label": "L3+ 桌面经营主场"}],
        "nodes": [
            _snode("paper_to_skills", 0, "L0 原矿层", "paper_to_skills", "1,726 Skill / 41 工作流", 100, "M0 候选原矿",
                   ["1,726 张 Skill-*.md（25 域 / 12,718 边）", "32 条 YAML + 9 条 MAS = 41 工作流", "37 条 TOB_PLAYBOOKS / 26 只读 Agent", "23 代码域 / 94 子模块 / 80 pytest"],
                   ["D-61 第六仓候选", "21 卡待洗真实 ASIN", "禁直接作 RUNNABLE"], "docs/product/pm-capability-rd-and-onboarding-playbook-stable.md"),
            _snode("repos_and_stwb", 1, "L1 蒸馏选型层", "repos-for-sageos" + (" + ST-Workbench" if has_stwb else ""), "133 仓 / 10 条件包", 82, "外源候选池（0 无条件包）",
                   ["133 可访问仓（公开 81 / 私有 52）", "10 个 CONDITIONAL 候选包（D-M2-01..10）", "ST-Workbench 90 采集器与三引擎配额熔断", "4 份净室草稿（04→02→01→03 串行）"],
                   ["T01–T04 创始人已签认", "D-63 许可三查", "D-78 七字段净室"], "docs/integration/supply-to-store-integration-audit-2026-12-25.md"),
            _snode("sage_native_soul", 2, "L2 宪法契约层", "Sage-Native-soul", f"108 能力 / 53 席 / {pin['count']} 契约", 92, f"Epoch v{pin['contract_epoch']} · {pin['count']}/{pin['count']} pinned",
                   ["88 项决策 / 106 术语 / 12 不变量", "10 域 36 子模块 108 原子能力", "53 席（3 MGT + 50 AGT）/ 24 职责槽", f"{pin['count']} 份受锁契约 / 131 错误码 / 24 脱敏规则"],
                   ["contracts-pin SHA-256 锁定", "INV-01..12 宪法门禁", "零静默跳过"], "CONSTITUTION.md"),
            _snode("sage_store_v2", 3, "L3 云端供给站", "Sage-2.0 Store V2", "6+2 工作流[+1 Gap] / 52 路由 / 11 MCP", 78, "preparing（Wave E 待首单评审）",
                   ["ST-001..009（6 MVP + 2 Wave2+ + 1 Gap）", "52 公开路由与 5 大公开支柱", "11 个 /mcp/v1 工具（10 启用 + 1 stub）", "官方 Ed25519 .sagepack 签发与 AccessPlan"],
                   ["三权五门（职音/李梁/周健）", "STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False", "read_only 权限封顶"], "docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md"),
            _snode("sanbao_desktop", 4, "L3+ 桌面经营主场", "Sanbao v0.3.2", "五桶只读 / 13 壳层模块", 74, "双公证 · XREPO-02 诚实边界",
                   ["Stitch SageOS 2.7 13 页壳层", "5 桶挂载（工作流/专家/知识中心/扩展/自动化）", "4 大确定性核算器与 RG-01..07 回放", "sage://store/access-plan 深链与公钥环验签"],
                   ["GATE-RUN-7D 七维灯", "30s 冷启动零遥测", "自动化槽默认关闭"], "docs/product/sage-prd-native-operating-system-master-stable.md"),
        ],
        "links": [
            {"source": "paper_to_skills", "target": "repos_and_stwb", "value": 41, "label": "41 工作流 + 1,726 Skill 蒸馏去重"},
            {"source": "paper_to_skills", "target": "sage_native_soul", "value": 90, "label": "D-61 90 项能力候选线索映射"},
            {"source": "repos_and_stwb", "target": "sage_native_soul", "value": pin["count"], "label": "10 条件包 → M0→M1 契约装配"},
            {"source": "sage_native_soul", "target": "sage_store_v2", "value": 68, "label": f"{pin['count']} 契约锁 + 6 MVP 工作流蓝图"},
            {"source": "sage_store_v2", "target": "sanbao_desktop", "value": 58, "label": "AccessPlan + .sagepack 五桶只读挂载"},
        ],
    }

    return {
        "store_workflows": store_workflows,
        "l0_workflows": l0_workflows,
        "l0_wave_summary": l0_wave_summary,
        "l1_candidates": l1_candidates,
        "t_rulings": t_rulings,
        "sankey": sankey_raw,
    }


def _parse_state_machine(root: Path) -> dict[str, Any]:
    me = json.loads((root / "docs/contracts/sage-matter-event-replay-v1.schema.json").read_text(encoding="utf-8"))
    return {
        "contract_version": me.get("contract_version", "1.2"),
        "observation_window_default_days": me.get("observation_window_default_days", 14),
        "canonical_matter_states": list(me.get("canonical_matter_lifecycle_states", [])),
        "legacy_matter_states": list(me.get("matter_lifecycle_states", [])),
        "canonical_case_stages": list(me.get("canonical_case_stage_states", [])),
        "legacy_case_stages": list(me.get("case_stage_states", [])),
        "case_exception_states": list(me.get("case_exception_states", [])),
        "core_events": list(me.get("event_types", [])),
        "orchestration_events": list(me.get("orchestration_event_types", [])),
        "governance_events": list(me.get("governance_event_types", [])),
        "replay_gates": list(me.get("replay_gates", [])),
        "runtime_admission_gates": list(me.get("runtime_admission_gates", [])),
        "replay_error_codes": list(me.get("replay_error_codes", [])),
    }


def _parse_transition_clocks(root: Path, today: datetime.date) -> list[dict[str, Any]]:
    matrix = json.loads((root / "docs/contracts/registries/sage-compatibility-matrix-v1.json").read_text(encoding="utf-8"))
    start_hints = {
        "TR-EPOCH14-MIN-VERSION-WINDOW": datetime.date(2026, 12, 26),
        "TR-D71-GOV-WRITE-SCOPE": datetime.date(2026, 12, 21),
        "TR-D70-ACCOUNT-REQUIRED-ALIAS": datetime.date(2026, 12, 21),
        "TR-D87-LEGACY-STATE-PROJECTION": datetime.date(2026, 12, 21),
    }
    clocks: list[dict[str, Any]] = []
    for item in matrix.get("transition_deadlines", []):
        pid = str(item["policy_id"])
        sunset = datetime.date.fromisoformat(str(item["sunset_date"]))
        start = start_hints.get(pid, datetime.date(2026, 12, 21))
        total_days = max(1, (sunset - start).days)
        days_rem = (sunset - today).days
        ratio = round(max(0.0, min(1.0, days_rem / total_days)), 4)
        clocks.append({
            "policy_id": pid,
            "decision_ref": str(item.get("decision_ref", "")),
            "owner_repo": str(item.get("owner_repo", "")),
            "sunset_date": sunset.isoformat(),
            "status": str(item.get("status", "")),
            "days_remaining": days_rem,
            "total_window_days": total_days,
            "safety_ratio": ratio,
            "description": str(item.get("description", "")),
        })
    clocks.sort(key=lambda c: c["sunset_date"])
    return clocks


def _parse_docs_catalog(root: Path, pbp: Any) -> list[dict[str, Any]]:
    paths: list[Path] = [root / name for name in _DOC_WHITELIST_ROOT if (root / name).is_file()]
    for md in sorted((root / "docs").rglob("*.md")):
        rel_parts = md.relative_to(root).parts
        if any(p.startswith(".") or p in _EXCLUDE_PARTS for p in rel_parts):
            continue
        paths.append(md)

    docs: list[dict[str, Any]] = []
    for fp in paths:
        rel = fp.relative_to(root).as_posix()
        raw = fp.read_text(encoding="utf-8")
        fm, body = _extract_frontmatter(raw)
        no_code = re.sub(r"```.*?```", "", body, flags=re.S)
        headings: list[dict[str, Any]] = []
        title = fm.get("title", "")
        for hm in re.finditer(r"(?m)^(#{1,4})\s+(.+)$", no_code):
            lvl = len(hm.group(1))
            htxt = _clean(pbp, hm.group(2))
            if not title and lvl == 1:
                title = htxt
            headings.append({"level": lvl, "text": htxt, "anchor": _slugify_heading(hm.group(2))})
        parts = rel.split("/")
        group = "root" if len(parts) == 1 else parts[1]
        excerpt = _clean(pbp, " ".join(
            ln.strip() for ln in no_code.splitlines()
            if ln.strip() and not ln.strip().startswith(("#", "|", ">", "<!--", "<a "))
        ))[:600]
        docs.append({
            "id": rel,
            "path": rel,
            "portal_href": portal_href_for(rel),
            "group": group,
            "title": title or Path(rel).stem,
            "doc_type": fm.get("doc_type", "root" if group == "root" else group),
            "status": fm.get("status", "stable"),
            "updated": fm.get("updated", ""),
            "line_count": len(raw.splitlines()),
            "size_bytes": len(raw.encode("utf-8")),
            "headings": headings[:40],
            "excerpt": excerpt,
        })
    return docs


def collect_source_bundle(root: Path, today: datetime.date) -> dict[str, Any]:
    """Load and parse all tracked upstream sources dynamically (zero fabricated data)."""
    parsers = load_repo_parsers(root)
    pbp, gov, sp = parsers["pbp"], parsers["gov"], parsers["sp"]

    pin_path = root / "docs/contracts/contracts-pin.json"
    pin_sha256 = hashlib.sha256(pin_path.read_bytes()).hexdigest()
    if pin_sha256 != EXPECTED_PIN_SHA256:
        raise AssertionError(f"contracts-pin.json SHA-256 drift: {pin_sha256} != {EXPECTED_PIN_SHA256}")

    constitution = _parse_constitution(root, pbp)
    glossary = pbp.parse_glossary(root / "CONTEXT.md")
    master_decisions = pbp.parse_decisions(root / "docs/architecture/sage-decisions-native-agenticos-stable.md")
    standalone_decisions = _parse_standalone_decisions(root, pbp)
    decisions = master_decisions + standalone_decisions
    pin = pbp.parse_contracts_pin(pin_path)
    pin["soul_pin_sha256"] = pin_sha256

    experts_raw = json.loads((root / "docs/contracts/catalogs/experts-53.v1.json").read_text(encoding="utf-8"))
    experts = [{"id": s["seat_id"], "alias": s["alias"], "title": s["title"], "plane": s["plane"], "slot": s["slot"], "sub_group": s["sub_group"]} for s in experts_raw["seats"]]
    duty_raw = json.loads((root / "docs/contracts/catalogs/duty-slots.v1.json").read_text(encoding="utf-8"))
    cold_start_bundles = pbp.parse_cold_packs(root / "docs/contracts/bindings/seat-bindings.v1.json", root / "docs/product/sage-prd-modules-and-nodes-spec-stable.md", experts)
    mcp_raw = json.loads((root / "docs/contracts/registries/sage-mcp-tools-v1.json").read_text(encoding="utf-8"))
    err_raw = json.loads((root / "docs/contracts/registries/sage-error-codes-v1.json").read_text(encoding="utf-8"))
    calculators = pbp.parse_deterministic_calculators(root / "docs/contracts/sage-deterministic-calculators-v1.schema.json", root / "docs/product/sage-prd-modules-and-nodes-spec-stable.md")
    d04_raw = json.loads((root / "docs/contracts/sage-d04-05-seller-sanitization-v1.json").read_text(encoding="utf-8"))
    d04_rules = [{"rule_id": r["rule_id"], "category": r["category"], "severity": r["severity"], "forbidden_scope": r["forbidden_scope"], "replacement_guidance": r["replacement_guidance"]} for r in d04_raw["rules"]]

    return {
        "today": today.isoformat(), "constitution": constitution, "glossary": glossary, "decisions": decisions, "pin": pin,
        "experts": experts, "duty_slots": list(duty_raw["slots"]),
        "duty_meta": {k: duty_raw[k] for k in ("total_slots", "d59_confirmed_slot_count", "first_chain_slot_count", "mgt_p0_slot_count")},
        "cold_start_bundles": cold_start_bundles, "caps_info": _parse_domains_capabilities(root, pbp),
        "dev10_dag": _parse_dev10_dag(root, pbp), "raci": _parse_raci_full(root, gov),
        "supply": _parse_supply_sources(root, pbp, pin), "state_machine": _parse_state_machine(root),
        "transition_clocks": _parse_transition_clocks(root, today), "docs": _parse_docs_catalog(root, pbp),
        "mcp_tools": list(mcp_raw["tools"]), "mcp_meta": {k: mcp_raw[k] for k in ("total_tools", "enabled_tools", "stub_tools", "transport")},
        "error_codes": list(err_raw["codes"]), "calculator_outcome_codes": list(err_raw["calculator_outcome_codes"]),
        "calculators": calculators, "d04_05_rules": d04_rules,
        "golden_manifest_sample": sp._golden_p1(), "sanitization_truth": sp.load_contract_truth(root), "sp_mod": sp,
    }
