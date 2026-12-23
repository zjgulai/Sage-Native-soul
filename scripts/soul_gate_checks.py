#!/usr/bin/env python3
"""Core verification implementations for the 8 constitutional hard gates of Sage-Native-soul.

Imported by `scripts/gate_soul_constitution.py`. Kept strictly under 850 physical lines
and zero external runtime dependencies beyond Python 3.12 stdlib + Node.js 22.
"""
from __future__ import annotations

import importlib.util
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote

EXCLUDED_DIRS: frozenset[str] = frozenset({
    ".git",
    "tmp",
    "_site",
    ".impeccable",
    "__pycache__",
    "node_modules",
    ".venv",
})

EXCLUDED_FILES: frozenset[str] = frozenset({".DS_Store", "Thumbs.db"})
EXCLUDED_SUFFIXES: tuple[str, ...] = (".pyc", ".pyo", ".pyd")

LEGACY_LARGE_JSON_ALLOWLIST: frozenset[str] = frozenset({
    "docs/contracts/sage-store-registration-access-v1.examples.json",
    "docs/contracts/sage-store-registration-access-v1.schema.json",
})

STAGE_2_TO_5_LINE_CAP_TARGETS: tuple[str, ...] = (
    "docs/index.html",
    "docs/api/sage-standard-six-type-access-and-acceptance-stable.md",
    "docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md",
    "docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md",
    "docs/contracts/README.md",
    "docs/contracts/contracts-pin.json",
    "docs/contracts/desktop-identity-provisioning-v1.md",
    "docs/contracts/sage-access-plan-v1.schema.json",
    "docs/contracts/sage-access-receipt-v1.schema.json",
    "docs/contracts/sage-desktop-bearer-v1.schema.json",
    "docs/contracts/sage-matter-event-replay-v1.schema.json",
    "docs/contracts/sage-deterministic-calculators-v1.schema.json",
    "docs/contracts/sage-d04-05-seller-sanitization-v1.schema.json",
    "docs/contracts/sage-d04-05-seller-sanitization-v1.json",
    "docs/contracts/bindings/capability-binding.v1.json",
    "docs/contracts/bindings/seat-bindings.v1.json",
    "docs/workflows/cross-repo-dev-stable.md",
    "docs/workflows/sage-data-migration-backfill-standard-stable.md",
    "docs/workflows/sage-dev-10-platform-ledger-stable.md",
    "drafts/analysis/dual-product-verified-baseline.json",
    "drafts/scripts/build-dual-product-atlas-draft.py",
    "drafts/scripts/dual_product_atlas_sections.py",
    "scripts/check-contracts.mjs",
    "scripts/check-evidence-sync.mjs",
    "scripts/prd_blueprint_parsers.py",
    "scripts/sync_prd_blueprint_html.py",
    "scripts/build_pages_site.py",
    "scripts/soul_gate_checks.py",
    "scripts/gate_soul_constitution.py",
    ".github/workflows/pages.yml",
)


def iter_repo_files(root: Path) -> list[Path]:
    """Deterministically list all tracked or non-ignored files under `root`."""
    root = root.resolve()
    if (root / ".git").exists():
        tracked = subprocess.check_output(
            ["git", "ls-files"], cwd=root, text=True
        ).splitlines()
        untracked = subprocess.check_output(
            ["git", "ls-files", "--others", "--exclude-standard"], cwd=root, text=True
        ).splitlines()
        rels = sorted(set(tracked + untracked))
        return [root / r for r in rels if (root / r).is_file()]

    files: list[Path] = []
    for p in sorted(root.rglob("*")):
        rel = p.relative_to(root)
        if any(part in EXCLUDED_DIRS for part in rel.parts):
            continue
        if p.name in EXCLUDED_FILES or p.name.endswith(EXCLUDED_SUFFIXES):
            continue
        if p.is_file():
            files.append(p)
    return files


def load_module_from(path: Path, mod_name: str):
    spec = importlib.util.spec_from_file_location(mod_name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load python module from {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def gate_1_contracts_pin(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    script = root / "scripts" / "check-contracts.mjs"
    if not script.is_file():
        return ([f"missing {script}"], "missing check-contracts.mjs")
    manifest_path = root / "docs" / "constitution-manifest.json"
    expected_contracts = 36
    expected_schemas = 15
    if manifest_path.is_file():
        try:
            m = json.loads(manifest_path.read_text(encoding="utf-8"))
            expected_contracts = int(m.get("pinned_contracts_count", expected_contracts))
            expected_schemas = int(m.get("schemas_count", expected_schemas))
        except Exception:
            pass
    proc = subprocess.run(
        ["node", str(script), "--self-test"],
        cwd=root,
        capture_output=True,
        text=True,
    )
    combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
    if proc.returncode != 0:
        errors.append(f"check-contracts.mjs --self-test failed (rc={proc.returncode}): {combined.strip()[-600:]}")
    if f"{expected_contracts} pinned files verified" not in combined:
        errors.append(f"check-contracts.mjs did not confirm '{expected_contracts} pinned files verified'")
    if "8/8 tamper probes intercepted" not in combined:
        errors.append("check-contracts.mjs did not confirm '8/8 tamper probes intercepted'")
    return (errors, f"{expected_contracts}/{expected_contracts} pinned SHA-256 contracts + {expected_schemas} schemas + 8/8 tamper probes PASS")


def gate_2_hermetic_idempotency(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    env = dict(os.environ)
    env["PAPER_TO_SKILLS_ROOT"] = "/nonexistent"
    env["SAGE_PRODUCT_ROOT"] = "/nonexistent"

    cmds: list[tuple[str, list[str], bool]] = [
        ("sync_prd_blueprint_html", [sys.executable, str(root / "scripts/sync_prd_blueprint_html.py"), "--check"], False),
        ("build_dual_product_atlas", [sys.executable, str(root / "drafts/scripts/build-dual-product-atlas-draft.py"), "--check"], False),
        ("validate_duty_slot_baseline", [sys.executable, str(root / "drafts/scripts/validate-duty-slot-baseline-draft.py")], True),
        ("validate_expert_capability_matrix", [sys.executable, str(root / "drafts/scripts/validate-expert-capability-matrix-draft.py")], True),
    ]
    for label, argv, expect_json_ok in cmds:
        proc = subprocess.run(argv, cwd=root, env=env, capture_output=True, text=True)
        if proc.returncode != 0:
            msg = ((proc.stdout or "") + "\n" + (proc.stderr or "")).strip()[-500:]
            errors.append(f"{label} failed under poisoned external env (rc={proc.returncode}): {msg}")
            continue
        if expect_json_ok:
            try:
                payload = json.loads(proc.stdout)
                if not payload.get("ok") or payload.get("errors"):
                    errors.append(f"{label} reported errors: {payload.get('errors')}")
            except Exception as exc:
                errors.append(f"{label} emitted invalid JSON: {exc}")
    return (errors, "4/4 hermetic checks 0-byte drift under poisoned PAPER_TO_SKILLS_ROOT & SAGE_PRODUCT_ROOT")


def gate_3_constitutional_denominators(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    parsers = load_module_from(root / "scripts/prd_blueprint_parsers.py", "prd_blueprint_parsers_gate")

    manifest_path = root / "docs/constitution-manifest.json"
    manifest: dict[str, object] = {}
    if manifest_path.is_file():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"failed to parse docs/constitution-manifest.json: {exc}")

    expected_master_decisions = int(manifest.get("decisions_master_count", 86))
    max_decision_id = int(manifest.get("decisions_max_id", expected_master_decisions))
    expected_glossary = int(manifest.get("glossary_count", 106))
    expected_contracts = int(manifest.get("pinned_contracts_count", 36))
    expected_cold_seats = list(manifest.get("cold_start_required_seats", [5, 5, 6]))

    try:
        decisions = parsers.parse_decisions(root / "docs/architecture/sage-decisions-native-agenticos-stable.md")
        if len(decisions) != expected_master_decisions:
            errors.append(f"decisions count != {expected_master_decisions}: {len(decisions)}")
    except Exception as exc:
        errors.append(f"parse_decisions failed: {exc}")

    for entry in manifest.get("standalone_decisions", []):
        if isinstance(entry, dict) and isinstance(entry.get("file"), str):
            if not (root / entry["file"]).is_file():
                errors.append(f"manifest standalone decision missing file: {entry['file']}")

    try:
        glossary = parsers.parse_glossary(root / "CONTEXT.md")
        if len(glossary) != expected_glossary:
            errors.append(f"glossary count != {expected_glossary}: {len(glossary)}")
    except Exception as exc:
        errors.append(f"parse_glossary failed: {exc}")

    try:
        pin = parsers.parse_contracts_pin(root / "docs/contracts/contracts-pin.json")
        if pin["count"] != expected_contracts:
            errors.append(f"pinned contracts count != {expected_contracts}: {pin['count']}")
    except Exception as exc:
        errors.append(f"parse_contracts_pin failed: {exc}")

    seat_bindings = json.loads((root / "docs/contracts/bindings/seat-bindings.v1.json").read_text(encoding="utf-8"))
    cold_seats = [len(b.get("required_seat_ids", [])) for b in seat_bindings.get("cold_start_bundles", [])]
    if cold_seats != expected_cold_seats:
        errors.append(f"seat-bindings cold_start_bundles required seats != {expected_cold_seats}: {cold_seats}")

    # Verify zero decisions numbered > manifest.decisions_max_id across all repo files
    d_num_re = re.compile(r"\bD-(\d{2,4})\b")
    for p in iter_repo_files(root):
        try:
            txt = p.read_text(encoding="utf-8")
        except Exception:
            continue
        for m in d_num_re.finditer(txt):
            if int(m.group(1)) > max_decision_id:
                rel = p.relative_to(root)
                errors.append(f"forbidden out-of-range decision identifier {m.group(0)} (> D-{max_decision_id}) in {rel}")
                break

    # Verify blueprint HTML embedded prd-data denominators
    bp_html = (root / "docs/product/sage-prd-native-operating-system-blueprint-stable.html").read_text(encoding="utf-8")
    m_prd = re.search(r'<script id="prd-data" type="application/json">(.*?)</script>', bp_html, flags=re.S)
    if not m_prd:
        errors.append("blueprint HTML missing <script id=\"prd-data\">")
    else:
        prd = json.loads(m_prd.group(1))
        counts = prd.get("meta", {}).get("counts", {})
        expected_counts = {
            "decisions": expected_master_decisions,
            "glossary": expected_glossary,
            "entities": 25,
            "capabilities": 108,
            "experts": 53,
            "contracts": expected_contracts,
            "cold_start_required_seats": expected_cold_seats,
        }
        for k, exp in expected_counts.items():
            if counts.get(k) != exp:
                errors.append(f"blueprint prd-data meta.counts.{k} == {counts.get(k)!r}, expected {exp!r}")
        for arr_key, exp_len in (
            ("decisions", expected_master_decisions),
            ("glossary", expected_glossary),
            ("entities", 25),
            ("capabilities", 108),
            ("experts", 53),
        ):
            actual_len = len(prd.get(arr_key, []))
            if actual_len != exp_len:
                errors.append(f"blueprint prd-data len({arr_key}) == {actual_len}, expected {exp_len}")
        caps = prd.get("capabilities", [])
        p_dist = {
            "P0": sum(1 for c in caps if c.get("priority", c.get("p")) == "P0"),
            "P1": sum(1 for c in caps if c.get("priority", c.get("p")) == "P1"),
            "P2": sum(1 for c in caps if c.get("priority", c.get("p")) == "P2"),
        }
        if p_dist != {"P0": 69, "P1": 36, "P2": 3}:
            errors.append(f"capabilities priority breakdown != P0=69/P1=36/P2=3: {p_dist}")
        mgt_cnt = sum(1 for e in prd.get("experts", []) if str(e.get("id", "")).startswith("MGT-"))
        agt_cnt = sum(1 for e in prd.get("experts", []) if str(e.get("id", "")).startswith("AGT-"))
        if (mgt_cnt, agt_cnt) != (3, 50):
            errors.append(f"expert seat split != 3 MGT + 50 AGT: {(mgt_cnt, agt_cnt)}")

    # Cross-check core entry documents for mandatory tokens & zero stale denominators
    contracts_tok = f"{expected_contracts} 份"
    required_tokens_by_file: dict[str, tuple[str, ...]] = {
        "README.md": ("D-01～D-86", "86 项", "106 项", "25 个", "108 项", "53 席", contracts_tok, "P0 69 / P1 36 / P2 3", "GATE-ADM-7D", "GATE-RUN-7D"),
        "AGENTS.md": ("D-01～D-86", "86 项", "106 项", "25 个核心领域实体", "108 项原子能力", "53 席", contracts_tok, "GATE-ADM-7D", "GATE-RUN-7D"),
        "CONTEXT.md": ("GATE-ADM-7D", "GATE-RUN-7D", "专家模板"),
        "docs/index.html": ("D-01～D-86", "86 项", "106 项", "25 个核心领域实体", "108 项原子能力", "P0=69 / P1=36 / P2=3", "53 席", "[5, 5, 6]", contracts_tok, "GATE-ADM-7D", "GATE-RUN-7D"),
        "docs/product/sage-prd-native-operating-system-master-stable.md": ("D-01～D-86", "106 项", "25", "RG-01", "RG-07", "双七维门禁"),
        "docs/product/sage-prd-modules-and-nodes-spec-stable.md": ("M01", "M13", "SVC-01", "SVC-08", "53", "GATE-ADM-7D", "GATE-RUN-7D"),
        "docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md": ("Wave 1", "Wave 4", "GATE-ADM-7D", "GATE-RUN-7D"),
        "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md": ("D-01～D-86", "108", "69", "36"),
        "docs/api/sage-standard-six-type-access-and-acceptance-stable.md": ("D-12", "E99"),
        "drafts/docs/sage-design-dual-product-atlas-draft-20261216.html": ("D-01～D-86", "106 项", "GATE-ADM-7D", "GATE-RUN-7D", "[5, 5, 6]"),
    }
    for rel_path, tokens in required_tokens_by_file.items():
        fp = root / rel_path
        if not fp.is_file():
            errors.append(f"missing core entry file: {rel_path}")
            continue
        content = fp.read_text(encoding="utf-8")
        for tok in tokens:
            if tok not in content:
                errors.append(f"{rel_path} missing required constitutional token: {tok!r}")

    # Stale denominator ban across all core entries (docs/**, drafts/docs/*.html|*.md, root *.md)
    stale_65_re = re.compile("65" + r"\s*项|D-01[～~..-]+" + "D-65")
    stale_103_re = re.compile("10" + r"[34]\s*项")
    fictional_gov_sidebar = "[" + "治理" + "]"
    core_scan_files = [
        p for p in iter_repo_files(root)
        if p.relative_to(root).as_posix() in ("README.md", "AGENTS.md", "CONTEXT.md")
        or p.relative_to(root).as_posix().startswith("docs/")
        or (p.relative_to(root).as_posix().startswith("drafts/docs/") and p.suffix in (".md", ".html"))
    ]
    for p in core_scan_files:
        txt = p.read_text(encoding="utf-8")
        rel = p.relative_to(root).as_posix()
        if stale_65_re.search(txt):
            errors.append(f"stale 65-decision denominator found in {rel}")
        if stale_103_re.search(txt):
            errors.append(f"stale 103/104-term denominator found in {rel}")
        if fictional_gov_sidebar in txt:
            errors.append(f"fictional sidebar group token found in {rel}")

    # Current-state stale word interception (skips fenced code blocks & explicitly marked historical lines)
    stale_current_patterns = (
        ("130 全域错误码", re.compile(r"130\s*全域错误码")),
        ("26 锁", re.compile(r"26\s*锁")),
        ("14 → 18", re.compile(r"14\s*→\s*18")),
        ("2026-03-31", re.compile(r"2026-03-31")),
    )
    historical_markers = ("历史快照", "历史迁移", "Wave 1 冻结", "Wave 1 历史", "历史归档", "历史沿革")
    for p in core_scan_files:
        if p.suffix not in (".md", ".html"):
            continue
        rel = p.relative_to(root).as_posix()
        fence = False
        for line_no, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            if line.lstrip().startswith(("```", "~~~")):
                fence = not fence
                continue
            if fence or any(marker in line for marker in historical_markers):
                continue
            for label, pat in stale_current_patterns:
                if pat.search(line):
                    errors.append(f"stale current-state term {label!r} found in {rel}:{line_no}")

    return (errors, f"D-01..D-86 ({expected_master_decisions}) · 106 terms · 25 entities · 108 caps (69/36/3) · 53 seats ([5,5,6]) · {expected_contracts} contracts · 0 stale counts")


def gate_4_offline_html_purity(scan_root: Path, html_paths: list[Path] | None = None) -> tuple[list[str], str]:
    errors: list[str] = []
    targets = html_paths if html_paths is not None else [p for p in iter_repo_files(scan_root) if p.suffix == ".html"]
    if not targets:
        return (["no HTML files found to scan"], "0 HTML files")

    ext_tag_patterns: tuple[tuple[str, re.Pattern[str]], ...] = (
        ("external <script src>", re.compile(r"<script\b[^>]*\bsrc\s*=\s*[\"']\s*(?:https?:)?//", re.I)),
        ("external <link href>", re.compile(r"<link\b[^>]*\bhref\s*=\s*[\"']\s*(?:https?:)?//", re.I)),
        ("external media/iframe src", re.compile(r"<(?:img|iframe|audio|video|source|embed|object)\b[^>]*\b(?:src|data)\s*=\s*[\"']\s*(?:https?:)?//", re.I)),
    )
    css_import_re = re.compile(r"@import\s+(?:url\()?\s*[\"']?\s*(?:https?:)?//", re.I)
    css_url_re = re.compile(r"url\(\s*[\"']?\s*(?:https?:)?//", re.I)

    js_snippets: list[dict[str, object]] = []
    json_blocks_checked = 0

    for hp in targets:
        rel = hp.relative_to(scan_root).as_posix()
        raw = hp.read_text(encoding="utf-8")

        # Strip script BODIES (preserving opening <script ...> tag attributes) for markup/CSS checks
        markup_only = re.sub(r"(<script\b[^>]*>).*?(</script>)", r"\1\2", raw, flags=re.S | re.I)
        for label, pat in ext_tag_patterns:
            if pat.search(markup_only):
                errors.append(f"{rel}: forbidden {label}")

        for sm in re.finditer(r"<style\b[^>]*>(.*?)</style>", markup_only, flags=re.S | re.I):
            css = sm.group(1)
            if css_import_re.search(css):
                errors.append(f"{rel}: forbidden external CSS @import")
            if css_url_re.search(css):
                errors.append(f"{rel}: forbidden external CSS url()")
            if hp.name == "index.html" and "gradient(" in css.lower():
                errors.append(f"{rel}: forbidden CSS gradient in portal index.html")

        for idx, sm in enumerate(re.finditer(r"<script\b([^>]*)>(.*?)</script>", raw, flags=re.S | re.I), 1):
            attrs, body = sm.group(1), sm.group(2)
            if re.search(r"\bsrc\s*=", attrs, flags=re.I):
                continue
            tm = re.search(r"\btype\s*=\s*[\"']([^\"']+)[\"']", attrs, flags=re.I)
            stype = tm.group(1).strip().lower() if tm else ""
            if stype == "application/json":
                try:
                    json.loads(body)
                    json_blocks_checked += 1
                except Exception as exc:
                    errors.append(f"{rel} inline JSON script #{idx} parse error: {exc}")
            elif stype in ("", "text/javascript", "application/javascript", "module"):
                js_snippets.append({"file": rel, "index": idx, "isModule": stype == "module", "code": body})

    if js_snippets:
        node_checker = (
            "const fs=require('node:fs'),vm=require('node:vm');"
            "const items=JSON.parse(fs.readFileSync(process.argv[1],'utf8'));"
            "const errs=[];"
            "for(const it of items){try{new vm.Script(it.code,{filename:it.file+'#'+it.index});}"
            "catch(e){errs.push(it.file+'#'+it.index+': '+e.message);}}"
            "console.log(JSON.stringify(errs));"
            "process.exit(errs.length?1:0);"
        )
        with tempfile.NamedTemporaryFile("w", suffix=".json", encoding="utf-8", delete=False) as tf:
            json.dump(js_snippets, tf, ensure_ascii=False)
            tf_path = Path(tf.name)
        try:
            proc = subprocess.run(["node", "-e", node_checker, str(tf_path)], capture_output=True, text=True)
            if proc.returncode != 0:
                try:
                    for err_line in json.loads(proc.stdout):
                        errors.append(f"inline JS syntax error {err_line}")
                except Exception:
                    errors.append(f"node vm.Script validation failed: {proc.stderr or proc.stdout}")
        finally:
            tf_path.unlink(missing_ok=True)

    return (
        errors,
        f"{len(targets)} HTML files pure offline · {json_blocks_checked} inline JSON blocks · {len(js_snippets)} inline JS blocks vm.Script OK",
    )


def gate_5_cleanroom_and_pii_hygiene(scan_root: Path, files: list[Path] | None = None) -> tuple[list[str], str]:
    errors: list[str] = []
    targets = files if files is not None else iter_repo_files(scan_root)

    p_users = "/" + "Users/"
    p_home = "/" + "home/"
    asin_re = re.compile(r"\bB0[A-Z0-9]{8}\b")
    secret_res: tuple[tuple[str, re.Pattern[str]], ...] = (
        ("private-key-header", re.compile("-----BEGIN [A-Z ]*PRIVATE" + " KEY-----")),
        ("openai-style-key", re.compile(r"\bsk-[A-Za-z0-9]{20,}\b")),
        ("github-pat", re.compile(r"\bghp_[A-Za-z0-9]{20,}\b")),
        ("aws-access-key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
        ("slack-token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    )
    typo_token = "\u4f17\u667a\u4e4b\u95e8"
    typo_allowlist: frozenset[str] = frozenset({
        "docs/contracts/sage-d04-05-seller-sanitization-v1.json",
        "docs/contracts/README.md",
        "contracts/sage-d04-05-seller-sanitization-v1.json",
        "contracts/README.md",
    })

    scanned = 0
    for fp in targets:
        try:
            txt = fp.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        scanned += 1
        rel = fp.relative_to(scan_root).as_posix()
        if p_users in txt or p_home in txt:
            errors.append(f"{rel}: machine home path leak")
        m_asin = asin_re.search(txt)
        if m_asin:
            errors.append(f"{rel}: real ASIN literal {m_asin.group(0)} detected")
        for s_name, s_re in secret_res:
            if s_re.search(txt):
                errors.append(f"{rel}: secret/credential pattern ({s_name}) detected")
        if typo_token in txt and rel not in typo_allowlist:
            errors.append(f"{rel}: forbidden clean-room token outside sanitization ruleset")

    return (errors, f"{scanned} files clean · 0 home paths · 0 ASINs · 0 secrets · 0 unauthorized clean-room tokens")


def _slugify_github_heading(heading: str) -> str:
    s = re.sub(r"<[^>]+>", "", heading)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = s.replace("`", "").strip().lower()
    chars: list[str] = []
    for ch in s:
        if ch in (" ", "-"):
            chars.append("-")
        elif ch.isalnum() or ch == "_" or ("\u4e00" <= ch <= "\u9fff"):
            chars.append(ch)
    return "".join(chars)


def _extract_anchors(file_path: Path, cache: dict[Path, set[str]]) -> set[str]:
    if file_path in cache:
        return cache[file_path]
    txt = file_path.read_text(encoding="utf-8")
    anchors = set(re.findall(r"""\bid=["']([^"']+)["']""", txt))
    anchors.update(re.findall(r"""\bname=["']([^"']+)["']""", txt))
    if file_path.suffix == ".md":
        no_code = re.sub(r"```.*?```", "", txt, flags=re.S)
        slug_counts: dict[str, int] = {}
        for m in re.finditer(r"(?m)^#{1,6}\s+(.+)$", no_code):
            base = _slugify_github_heading(m.group(1))
            if not base:
                continue
            cnt = slug_counts.get(base, 0)
            slug_counts[base] = cnt + 1
            anchors.add(base if cnt == 0 else f"{base}-{cnt}")
    cache[file_path] = anchors
    return anchors


def verify_tree_links(tree_root: Path, doc_files: list[Path]) -> tuple[list[str], int, int]:
    """Verify 100% of Markdown & HTML relative links and `#anchor` fragments stay within `tree_root` and exist."""
    tree_root = tree_root.resolve()
    errors: list[str] = []
    anchor_cache: dict[Path, set[str]] = {}
    md_link_re = re.compile(r"""!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)""")
    html_link_re = re.compile(r"""\b(?:href|src)=["']([^"']+)["']""")

    links_checked = 0
    anchors_checked = 0

    for fp in doc_files:
        if fp.suffix not in (".md", ".html"):
            continue
        rel_src = fp.relative_to(tree_root).as_posix()
        txt = fp.read_text(encoding="utf-8")
        if fp.suffix == ".md":
            cleaned = re.sub(r"```.*?```", "", txt, flags=re.S)
            cleaned = re.sub(r"`[^`\n]+`", "", cleaned)
            raw_links = [m.group(1) for m in md_link_re.finditer(cleaned)] + [
                m.group(1) for m in html_link_re.finditer(cleaned)
            ]
        else:
            no_script = re.sub(r"<script\b[^>]*>.*?</script>", "", txt, flags=re.S | re.I)
            raw_links = [m.group(1) for m in html_link_re.finditer(no_script)]

        for raw in raw_links:
            raw = raw.strip()
            if not raw or raw.startswith(("http://", "https://", "mailto:", "javascript:", "data:", "tel:")):
                continue
            links_checked += 1
            path_part, frag = (raw.split("#", 1) + [""])[:2] if "#" in raw else (raw, "")
            path_part = unquote(path_part.split("?", 1)[0])
            frag = unquote(frag)

            target = fp.resolve() if not path_part else (fp.parent / path_part).resolve()
            try:
                target.relative_to(tree_root)
            except ValueError:
                errors.append(f"{rel_src}: link escapes root boundary -> {raw}")
                continue

            if target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                errors.append(f"{rel_src}: broken target (404) -> {raw}")
                continue

            if frag and target.suffix in (".md", ".html"):
                anchors_checked += 1
                if frag not in _extract_anchors(target, anchor_cache):
                    t_rel = target.relative_to(tree_root).as_posix()
                    errors.append(f"{rel_src}: broken anchor #{frag} in {t_rel}")

    return (errors, links_checked, anchors_checked)


def gate_6_repo_and_pages_zero_deadlinks(root: Path, verify_site_dir: Path | None = None) -> tuple[list[str], str]:
    errors: list[str] = []
    repo_docs = [p for p in iter_repo_files(root) if p.suffix in (".md", ".html")]
    repo_errs, repo_links, repo_anchors = verify_tree_links(root, repo_docs)
    errors.extend(f"[repo] {e}" for e in repo_errs)

    builder_mod = load_module_from(root / "scripts/build_pages_site.py", "build_pages_site_gate")

    def check_assembled_site(site_root: Path) -> tuple[int, int, int]:
        site_root = site_root.resolve()
        if not (site_root / ".nojekyll").is_file():
            errors.append("[site] missing .nojekyll marker")
        required_dirs = (
            "api", "architecture", "contracts", "decisions", "governance", "integration", "knowledge", "product", "specs", "workflows",
            "docs/api", "docs/architecture", "docs/contracts", "docs/decisions", "docs/governance", "docs/integration", "docs/knowledge", "docs/product", "docs/specs", "docs/workflows",
        )
        for d in required_dirs:
            if not (site_root / d).is_dir():
                errors.append(f"[site] missing required directory: {d}")
        if (site_root / "drafts").exists():
            errors.append("[site] forbidden drafts/ directory leaked into published Pages site (W1-03 isolation violation)")
        all_site_files: list[Path] = []
        for p in sorted(site_root.rglob("*")):
            rel_parts = p.relative_to(site_root).parts
            if any(part in ("tmp", ".impeccable", "__pycache__", ".DS_Store", "Thumbs.db") for part in rel_parts):
                errors.append(f"[site] forbidden noise leaked into site: {p.relative_to(site_root)}")
            if p.is_file():
                if p.name.endswith(EXCLUDED_SUFFIXES):
                    errors.append(f"[site] forbidden bytecode file leaked: {p.relative_to(site_root)}")
                all_site_files.append(p)
        site_docs = [p for p in all_site_files if p.suffix in (".md", ".html")]
        s_errs, s_links, s_anchors = verify_tree_links(site_root, site_docs)
        errors.extend(f"[site] {e}" for e in s_errs)
        s_html = [p for p in all_site_files if p.suffix == ".html"]
        h_errs, _ = gate_4_offline_html_purity(site_root, s_html)
        errors.extend(f"[site-html] {e}" for e in h_errs)
        p_errs, _ = gate_5_cleanroom_and_pii_hygiene(site_root, all_site_files)
        errors.extend(f"[site-hygiene] {e}" for e in p_errs)
        return (len(all_site_files), s_links, s_anchors)

    if verify_site_dir is not None:
        site_files_n, site_links, site_anchors = check_assembled_site(verify_site_dir)
    else:
        with tempfile.TemporaryDirectory(prefix="sage_soul_site_") as tmp_dir:
            tmp_site = Path(tmp_dir) / "_site"
            builder_mod.build_site(root, tmp_site)
            site_files_n, site_links, site_anchors = check_assembled_site(tmp_site)

    return (
        errors,
        f"repo ({repo_links} links / {repo_anchors} anchors = 0 dead) + _site ({site_files_n} files / {site_links} links / {site_anchors} anchors = 0 404s)",
    )


def gate_7_kander_hygiene(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    targets: set[str] = set(STAGE_2_TO_5_LINE_CAP_TARGETS)

    if (root / ".git").exists():
        has_main = subprocess.run(
            ["git", "rev-parse", "--verify", "main"], cwd=root, capture_output=True, text=True
        ).returncode == 0
        if has_main:
            added = subprocess.check_output(
                ["git", "diff", "--name-only", "--diff-filter=A", "main"], cwd=root, text=True
            ).splitlines()
            targets.update(added)
        untracked = subprocess.check_output(
            ["git", "ls-files", "--others", "--exclude-standard"], cwd=root, text=True
        ).splitlines()
        targets.update(untracked)

        for diff_args in (["git", "diff", "--check"], ["git", "diff", "--cached", "--check"]):
            proc = subprocess.run(diff_args, cwd=root, capture_output=True, text=True)
            if proc.returncode != 0 or proc.stdout.strip():
                errors.append(f"{' '.join(diff_args)} reported whitespace/conflict issues: {proc.stdout.strip()[:400]}")

    checked_caps = 0
    max_observed = 0
    for rel in sorted(targets):
        if not rel or rel in LEGACY_LARGE_JSON_ALLOWLIST:
            continue
        if rel.startswith("drafts/analysis/") and rel.endswith(".html"):
            continue
        fp = root / rel
        if not fp.is_file():
            continue
        try:
            lines_n = len(fp.read_text(encoding="utf-8").splitlines())
        except UnicodeDecodeError:
            continue
        checked_caps += 1
        max_observed = max(max_observed, lines_n)
        if lines_n >= 850:
            errors.append(f"{rel} has {lines_n} lines (violates Kander < 850 line limit)")

    c_start = "<" * 7 + " "
    c_end = ">" * 7 + " "
    for fp in iter_repo_files(root):
        try:
            raw = fp.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        rel = fp.relative_to(root).as_posix()
        if not raw.endswith("\n"):
            errors.append(f"{rel}: missing trailing newline at EOF")
        for idx, line in enumerate(raw.splitlines(), 1):
            if line.startswith((c_start, c_end)):
                errors.append(f"{rel}:{idx}: unresolved merge conflict marker")
                break

    # GATE_7 GFM Markdown table column consistency (skip fenced code, respect escaped \|)
    def split_md_table_row(line: str) -> list[str]:
        s = line.strip()
        s = re.sub(r"^>\s?", "", s)
        if s.startswith("|"):
            s = s[1:]
        if s.endswith("|") and not s.endswith("\\|"):
            s = s[:-1]
        cells: list[str] = []
        cur: list[str] = []
        i = 0
        while i < len(s):
            ch = s[i]
            if ch == "\\" and i + 1 < len(s):
                cur.append(ch)
                cur.append(s[i + 1])
                i += 2
                continue
            if ch == "|":
                cells.append("".join(cur))
                cur = []
            else:
                cur.append(ch)
            i += 1
        cells.append("".join(cur))
        return cells

    table_rows = 0
    sep_pat = re.compile(r"^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$")
    for fp in iter_repo_files(root):
        if fp.suffix != ".md":
            continue
        rel = fp.relative_to(root).as_posix()
        try:
            lines = fp.read_text(encoding="utf-8").splitlines()
        except UnicodeDecodeError:
            continue
        fence = False
        i = 0
        while i < len(lines):
            line = lines[i]
            st = line.strip()
            if st.startswith(("```", "~~~")):
                fence = not fence
                i += 1
                continue
            if fence or "|" not in line or i + 1 >= len(lines):
                i += 1
                continue
            nxt = re.sub(r"^>\s?", "", lines[i + 1].strip())
            if sep_pat.match(nxt) and "|" in nxt:
                hdr = split_md_table_row(line)
                sep = split_md_table_row(lines[i + 1])
                if len(hdr) != len(sep):
                    errors.append(f"{rel}:{i + 1}: markdown table header has {len(hdr)} cols but separator has {len(sep)}")
                j = i + 2
                while j < len(lines):
                    rl = lines[j]
                    rs = rl.strip()
                    if not rs or "|" not in rs or rs.startswith(("```", "~~~")):
                        break
                    cells = split_md_table_row(rl)
                    table_rows += 1
                    if len(cells) != len(hdr):
                        errors.append(f"{rel}:{j + 1}: markdown table row has {len(cells)} cols, expected {len(hdr)}")
                    j += 1
                i = j
                continue
            i += 1

    return (errors, f"{checked_caps} new/Stage2-5 files < 850 lines (max={max_observed}) · {table_rows} md table rows consistent · git diff --check clean · 0 conflict markers")
