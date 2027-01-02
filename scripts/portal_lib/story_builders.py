"""Dynamic story-layer builders (P02-P09) and lineage augmentation for Sage-Native-soul portal."""
from __future__ import annotations

import json
import re
from collections import Counter, defaultdict, deque
from pathlib import Path
from typing import Any

from .extractors import portal_href_for

_SEAT_RE = re.compile(r"\b(?:MGT-00[1-3]|AGT-0(?:0[1-9]|[1-4][0-9]|50))\b")
_CAP_RE = re.compile(r"\bD(?:0[1-9]|10)-\d{2}\b")
_INT_RE = re.compile(r"\d+")
_MVP_CAP_IDS = frozenset({"D04-06", "D02-01", "D06-11", "D04-09", "D04-12", "D08-11"})
_ST_ZH_META: dict[str, tuple[str, str]] = {
    "ST-001": ("工业级内容审核", "图"), "ST-002": ("商品分镜", "次"), "ST-003": ("外部数据采集", "次"),
    "ST-004": ("广告诊断", "次"), "ST-005": ("爆款复刻", "次"), "ST-006": ("用户情绪分析", "次"),
    "ST-007": ("VOC 机会点洞察", "次"), "ST-008": ("VOC NPS 测算", "次"), "ST-009": ("跨站定价复盘", "次"),
}
_EXACT_PRIMARY_STREAM: dict[str, str] = {
    "D01-04": "BVS-04", "D01-05": "BVS-04", "D01-06": "BVS-04", "D01-07": "BVS-01",
    "D02-01": "BVS-02", "D02-02": "BVS-02", "D02-03": "BVS-01", "D02-04": "BVS-01", "D02-05": "BVS-01", "D02-06": "BVS-01",
    "D02-07": "BVS-07", "D02-08": "BVS-07", "D02-09": "BVS-07", "D03-09": "BVS-03", "D03-10": "BVS-03",
    "D04-01": "BVS-04", "D04-02": "BVS-01", "D04-03": "BVS-01", "D04-04": "BVS-04", "D04-05": "BVS-07",
    "D04-06": "BVS-02", "D04-07": "BVS-02", "D04-08": "BVS-04", "D04-09": "BVS-09", "D04-10": "BVS-01",
    "D04-11": "BVS-03", "D04-12": "BVS-01", "D04-13": "BVS-04",
    "D05-10": "CVS-04", "D05-11": "CVS-04", "D05-12": "CVS-04",
    "D06-01": "BVS-06", "D06-02": "BVS-06", "D06-03": "BVS-06", "D06-11": "BVS-02",
    "D07-03": "BVS-02", "D07-06": "BVS-05", "D07-07": "BVS-05",
    "D08-05": "BVS-03", "D08-06": "BVS-03", "D08-08": "BVS-05", "D08-09": "BVS-05",
    "D09-06": "BVS-05", "D09-07": "BVS-05", "D09-08": "BVS-05", "D10-06": "BVS-09",
}
_DEFAULT_DOMAIN_STREAM: dict[str, str] = {
    "D01": "BVS-08", "D02": "BVS-01", "D03": "BVS-08", "D04": "BVS-01", "D05": "CVS-01",
    "D06": "CVS-02", "D07": "BVS-07", "D08": "CVS-03", "D09": "BVS-08", "D10": "CVS-04",
}
_SCN_NAMES: dict[str, str] = {
    "SCN-001": "经营目标与资源统筹", "SCN-002": "需求证据与机会识别", "SCN-003": "新品定义与商业立项",
    "SCN-004": "研发实现与质量验证", "SCN-005": "市场准入与合规建档", "SCN-006": "供应商寻源与采购承诺",
    "SCN-007": "需求预测与补货计划", "SCN-008": "跨境物流与头程履约", "SCN-009": "商品内容与本地化上架",
    "SCN-010": "定价促销与组合利润", "SCN-011": "效果广告与转化调优", "SCN-012": "品牌传播与达人内容",
    "SCN-013": "店铺增长与复购转化", "SCN-014": "售前售后与客诉补救", "SCN-015": "会员留存与退货洞察",
    "SCN-016": "经营分析与偏差归因", "SCN-017": "结算对账与资金风控", "SCN-018": "站点风控与账号健康",
    "SCN-019": "岗位职责与组织能力", "SCN-020": "平台工具与发布运行",
}
_CONFLICT_DOMAIN_FALLBACK = {
    "CON-01": ["D04"], "CON-02": ["D05"], "CON-03": ["D07"], "CON-04": ["D10"],
    "CON-05": ["D10"], "CON-06": ["D03"], "CON-07": ["D08"], "CON-08": ["D05"],
}
_ER_RELATIONS = [
    (1, 2, "1:N", "owns_scope"), (2, 4, "1:N", "binds_goal"), (2, 5, "1:N", "resolves_cfg"),
    (7, 8, "N:M", "triage_to"), (8, 9, "1:N", "contains_case"), (9, 10, "1:N", "emits_artifact"),
    (10, 11, "1:1", "accepted_by"), (9, 12, "1:N", "reviewed_by"), (12, 14, "1:N", "releases_risk"),
    (12, 13, "1:N", "exception_ref"), (9, 15, "1:N", "proposes"), (15, 16, "1:1", "gated_by"),
    (16, 17, "1:N", "dispatches"), (9, 18, "1:N", "reserves"), (8, 19, "1:N", "tracks_commit"),
    (8, 20, "1:N", "tracks_right"), (21, 25, "1:N", "earns_evidence"), (23, 24, "1:N", "maps_candidate"),
    (23, 25, "1:N", "scoping_slot"), (9, 22, "1:N", "escalates"),
]


def _rows(section_text: str) -> list[list[str]]:
    return [
        [c.strip() for c in s.strip("|").split("|")]
        for raw in section_text.splitlines()
        if (s := raw.strip()).startswith("|") and not re.match(r"^\|\s*:?-{2,}", s)
    ]


def _strip_md(text: str) -> str:
    s = re.sub(r"<br\s*/?>", "；", text, flags=re.I)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    return re.sub(r"\s+", " ", s.replace("**", "").replace("`", "")).replace("；（", "（").strip()


def _load_prd_data(root: Path) -> dict[str, Any]:
    html = (root / "docs/product/sage-prd-native-operating-system-blueprint-stable.html").read_text("utf-8")
    m = re.search(r'<script[^>]+id="prd-data"[^>]*>(.*?)</script>', html, flags=re.S)
    if not m:
        raise AssertionError('embedded <script id="prd-data"> missing from blueprint HTML')
    return json.loads(m.group(1))


def _expand_scns(raw: str) -> list[str]:
    out: list[str] = []
    for tok in raw.split("/"):
        t = tok.strip()
        if m := re.match(r"^SCN-(\d{3})$", t):
            out.append(f"SCN-{int(m.group(1)):03d}")
        elif re.match(r"^\d{2}$", t):
            out.append(f"SCN-0{t}")
    return out


def _leading_seats(lead: str, valid: set[str]) -> list[str]:
    ids = list(dict.fromkeys(_SEAT_RE.findall(lead)))
    if m := re.search(r"AGT-(\d{3})/(\d{3})", lead):
        for cand in (f"AGT-{m.group(1)}", f"AGT-{m.group(2)}"):
            if cand not in ids:
                ids.append(cand)
    return [i for i in ids if i in valid]


def enrich_store_workflow_labels(store_workflows: list[dict[str, Any]]) -> None:
    """Attach canonical Chinese display names and unit price labels in place."""
    for w in store_workflows:
        zh, unit = _ST_ZH_META.get(w["id"], (w["slug"], "次"))
        w["zh_name"], w["unit"] = zh, unit
        if w.get("formal_credits") is not None:
            w["unit_price_label"] = f"{w['formal_credits']} Credits/{unit}"
        elif w.get("tier") == "wave2_plus":
            w["unit_price_label"] = "占位锁（Wave 2+）"
        else:
            w["unit_price_label"] = "永久禁签"


def _load_story_sources(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    return {
        "bundle": bundle, "prd": _load_prd_data(root),
        "cb1": json.loads((root / "docs/contracts/bindings/capability-binding.v1.json").read_text("utf-8"))["entries"],
        "cb2": json.loads((root / "docs/contracts/bindings/capability-binding.v2.json").read_text("utf-8"))["entries"],
        "compat": json.loads((root / "docs/contracts/registries/sage-compatibility-matrix-v1.json").read_text("utf-8")),
        "comm": json.loads((root / "docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json").read_text("utf-8")),
        "roadmap_md": (root / "docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md").read_text("utf-8"),
        "playbook_md": (root / "docs/product/pm-capability-rd-and-onboarding-playbook-stable.md").read_text("utf-8"),
        "nfr_md": (root / "docs/specs/nfr-slo-compliance-v1.md").read_text("utf-8"),
    }


def build_p02_house(src: dict[str, Any]) -> dict[str, Any]:
    b, prd = src["bundle"], src["prd"]
    invs = [{"id": x["id"], "name": x["name"], "constraint": x["constraint"]} for x in b["constitution"]["invariants"]]
    mods = [f"{m['id']} {m['title'].split('（', 1)[0]}" for m in prd["modules"]]
    svcs = [f"{s['id']} {s['name']}" for s in prd["services"]]
    streams = [f"{v['id']} {v['name']}" for v in prd["value_streams"]]
    stages = [s["stage"] for s in prd["stages"]]
    pin_lbl = f"Epoch v{b['pin']['contract_epoch']} · {b['pin']['count']}/{b['pin']['count']} pinned"
    lp, rp = "docs/product/sage-prd-native-operating-system-master-stable.md", "docs/specs/nfr-slo-compliance-v1.md"
    f4, f1 = "docs/product/sage-prd-modules-and-nodes-spec-stable.md", "docs/contracts/registries/sage-mcp-tools-v1.json"
    b1, b2 = "docs/integration/supply-to-store-integration-audit-2026-12-25.md", "docs/product/pm-capability-rd-and-onboarding-playbook-stable.md"
    return {
        "roof": {
            "id": "ROOF-CONSTITUTION", "title": "Sage Native 工程宪法屋顶（12 条不可违背不变量）",
            "badge": f"INV-01..12 · {pin_lbl}", "invariants": invs,
            "contracts": ["CONSTITUTION.md", "docs/contracts/contracts-pin.json", "docs/decisions/D-87-constitution-unification.md", "docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md"],
            "target_route": "#seat-architect/l1", "lineage_id": "INV-01",
        },
        "left_pillar": {
            "id": "PILLAR-SYS", "title": "左承重柱 · 系统与契约控制面", "subtitle": f"双层状态机 × {b['pin']['count']} 份受锁契约 × 131 错误码",
            "items": ["9 态 BusinessMatter × 8 阶段 OperatingCase", "RG-01..07 回放门禁 + RT-01..05 运行时门禁", "双七维隔离：GATE-ADM-7D vs GATE-RUN-7D", "三权五门 /internal/store-official/ 与 RACI 零交集", f"{len(b['d04_05_rules'])} 条 D04-05 卖家物理零泄漏规则"],
            "contracts": ["sage-matter-event-replay-v1.schema.json", "sage-access-plan-v1.schema.json", "sage-error-codes-v1.json", "sage-d04-05-seller-sanitization-v1.json"],
            "doc_path": lp, "portal_href": portal_href_for(lp), "target_route": "#seat-architect/l2", "lineage_id": "D-87",
        },
        "right_pillar": {
            "id": "PILLAR-KNOW", "title": "右承重柱 · 6×4 知识与时效治理", "subtitle": "6 归属域 × 4 成熟度层 × K0-K8 半衰期衰减",
            "items": ["横向 6 域：personal / org / business_domain / business_scenario / company / sage_pack", "纵向 4 层（D-54）：口径字典 / 正式知识 / 候选池 / 工作记忆", "sage_pack 强制只读（403 knowledge-sage-pack-read-only）", "半衰期衰减 w(t)=0.5^(t/T1/2) 阈值 0.50", "NFR：RPO <= 15m / RTO <= 60m / 0s Expand-Only 迁移"],
            "contracts": [rp, "docs/contracts/bindings/capability-binding.v2.json"],
            "doc_path": rp, "portal_href": portal_href_for(rp), "target_route": "#seat-architect/l3", "lineage_id": "D-54",
        },
        "floors": [
            {"id": "4F", "arch_layer": "L6", "title": "4F · 双产品交互与供给壳层", "subtitle": "桌面 13 页壳层（4 区锁死）+ Store V2 5 支柱 52 公开路由", "modules": mods, "contracts": ["sage-access-plan-v1.schema.json", "sage-deeplink-uri-v1.schema.json", "sage-desktop-update-feed-v1.schema.json"], "lineage_ids": ["D-49", "D-74", "ST-007"], "doc_path": f4, "portal_href": portal_href_for(f4), "target_route": "#seat-pm/l2"},
            {"id": "3F", "arch_layer": "L5/L4", "title": "3F · 企业权威控制面与 53 席专家层", "subtitle": f"SVC-01..08 核心服务 + 3 MGT / 50 AGT 不可变席位 + {len(b['duty_slots'])} 确认职责槽", "modules": svcs, "contracts": ["experts-53.v1.json", "duty-slots.v1.json", "sage-operating-scope-v1.schema.json"], "lineage_ids": ["D-60", "D-70", "AGT-006"], "doc_path": lp, "portal_href": portal_href_for(lp), "target_route": "#seat-architect/l2"},
            {"id": "2F", "arch_layer": "L3/L2", "title": "2F · 价值流编排与八阶段门禁层", "subtitle": "3 主链 × 13 条 MECE 价值流 × 20 场景 / 52 细分 / 117 任务", "modules": [*streams[:6], *stages[:4]], "contracts": ["seller-taxonomy-117.v1.json", "capability-binding.v1.json", "seat-bindings.v1.json"], "lineage_ids": ["BVS-02", "BVS-04", "CB-FC-001"], "doc_path": f4, "portal_href": portal_href_for(f4), "target_route": "#seat-pm/l1"},
            {"id": "1F", "arch_layer": "L1", "title": "1F · 受控执行与外部商业连接层", "subtitle": f"{len(b['mcp_tools'])} 个 /mcp/v1 工具（10 启用 + 1 stub）+ {len(b['calculators'])} 大确定性核算器", "modules": [t.get("name", t.get("tool_name", "")) for t in b["mcp_tools"][:6]] + [c["title"] for c in b["calculators"]], "contracts": ["sage-mcp-tools-v1.json", "sage-deterministic-calculators-v1.schema.json", "sage-artifact-bundle-v1.schema.json"], "lineage_ids": ["D-18", "D-88", "ST-003"], "doc_path": f1, "portal_href": portal_href_for(f1), "target_route": "#seat-rd/l1"},
        ],
        "foundations": [
            {"id": "B1", "arch_layer": "L1 供给选型", "title": "B1 · L1 蒸馏选型地基（repos-for-sageos + ST-Workbench）", "subtitle": f"133 可访问仓 · {len(b['supply']['l1_candidates'])} 个 CONDITIONAL 候选包 · 90 采集器熔断模式", "modules": [f"{c['id']} · {c['wave_ruling']}" for c in b["supply"]["l1_candidates"]], "contracts": ["docs/governance/supply-admission-founder-signoff-2026-12-25.md"], "lineage_ids": ["T01", "T02", "T03", "T04"], "doc_path": b1, "portal_href": portal_href_for(b1), "target_route": "#seat-pm/l3"},
            {"id": "B2", "arch_layer": "L0 供给原矿", "title": "B2 · L0 方法原矿地基（paper_to_skills）", "subtitle": f"1,726 Skill 卡 · {len(b['supply']['l0_workflows'])} 条工作流（32 YAML + 9 MAS）· 26 只读 Agent", "modules": [f"{w['wave']}：{w['total']} 条" for w in b["supply"]["l0_wave_summary"]], "contracts": ["docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"], "lineage_ids": ["D-61", "D-63", "D-78"], "doc_path": b2, "portal_href": portal_href_for(b2), "target_route": "#seat-architect/l1"},
        ],
    }


def build_p03_roadmap(src: dict[str, Any]) -> dict[str, Any]:
    rm, compat, b = src["roadmap_md"], src["compat"], src["bundle"]
    w_sec = rm.split("## 一、分波演进路线图与硬准入 / 准出门禁", 1)[1].split("\n---\n", 1)[0]
    badge_map = {"Wave 1": "已封版基线", "Wave 2": "当前推进波", "Wave 3": "企业治理波", "Wave 4": "分立解封波"}
    waves = []
    for cols in _rows(w_sec)[1:]:
        if len(cols) >= 5:
            wid, anchor = _strip_md(cols[0]), _strip_md(cols[2])
            waves.append({
                "id": wid, "theme": _strip_md(cols[1]), "status_badge": badge_map.get(wid, wid),
                "billing_write_boundary": _strip_md(cols[3]),
                "lanes": {"soul": anchor if "灵魂" in anchor or "契约" in anchor else f"契约基线对齐（{wid}）", "store": f"Store V2 · {anchor[:88]}", "sanbao": f"Sage.app · {_strip_md(cols[4])[:88]}"},
                "exit_gates": [x.strip() for x in _strip_md(cols[4]).split("；") if x.strip()],
            })

    i_sec = rm.split("### 1.4 Wave 4：", 1)[1].split('<a id="ud29-commercial-parameters">', 1)[0]
    drefs = {1: "UD-29", 2: "purchase-2026-12", 3: "P-07/P-08", 4: "RG-05/RG-06", 5: "P-03/P-12"}
    iron_laws = []
    for m in re.finditer(r"(?m)^([1-5])\.\s*\*\*铁律[一二三四五]｜([^*]+)\*\*：(.+)$", i_sec):
        num, raw_t = int(m.group(1)), m.group(2).strip()
        fz = "FROZEN" in raw_t
        iron_laws.append({"num": num, "title": _strip_md(re.sub(r"\s*—\s*FROZEN.*$", "", raw_t)).strip(), "status": "FROZEN" if fz else "LOCKED", "status_label": "已冻结满足 (2026-12-19)" if fz else "未解封硬锁", "summary": _strip_md(m.group(3)), "decision_ref": drefs[num]})

    r_sec = rm.split("### 2.2 分级回滚与紧急止损矩阵", 1)[1].split("\n---\n", 1)[0]
    rollback_tiers = [
        {"id": (rm_id.group(1) if (rm_id := re.match(r"(R[1-4])", _strip_md(cols[0]))) else _strip_md(cols[0])), "trigger": _strip_md(cols[1]), "action": _strip_md(cols[2]), "rto": _strip_md(cols[3]), "invariant": _strip_md(cols[4])}
        for cols in _rows(r_sec)[1:] if len(cols) >= 5
    ]

    pin_sha = b["pin"]["soul_pin_sha256"][:12]
    stations = [
        {"id": "RTN-1", "title": "灵魂仓立宪重锁", "repo": "Sage-Native-soul", "summary": f"更新 D-NN / PRD / Schema 并重算 {b['pin']['count']} 份 contracts-pin.json（{pin_sha}...）", "gate": "check-contracts.mjs --self-test", "lineage_id": "D-68"},
        {"id": "RTN-2", "title": "Store 同步 Pin 与门禁", "repo": "Sage-2.0", "summary": "消费端同步契约锁并跑通 desktop_contract_tests 与 gate.sh full（22/22）", "gate": "scripts/gate.sh full", "lineage_id": "D-84"},
        {"id": "RTN-3", "title": "桌面同步 Pin 与门禁", "repo": "Sanbao", "summary": "D-84 子集过渡窗核验 44/44（或同步 48 份锁）并跑通契约测试与三仓 dev-check.sh", "gate": "pnpm run gate:full + dev-check.sh", "lineage_id": "D-88"},
        {"id": "RTN-4", "title": "云端零停机滚动发布", "repo": "Sage-2.0", "summary": "DB Expand-Only 迁移 → app 容器滚动替换 → Next.js 52 路由 web 原子切换", "gate": "expand_only_migration_check.py", "lineage_id": "INV-11"},
        {"id": "RTN-5", "title": "桌面双公证原子切流", "repo": "Sanbao", "summary": "Developer ID 签名与 stapler 装订后最后单步原子切换 latest-mac.json", "gate": "latest-mac.json Draft 2020-12", "lineage_id": "D-83"},
    ]

    c_sec = rm.split("### 3.1 四维跨端版本与语义接口兼容判定总表", 1)[1].split("### 3.2", 1)[0]
    v12_ifaces = [x["interface_id"] for x in compat["engine_interface_registry"] if x.get("introduced_epoch") == "1.2"]
    v12_cnt = sum(1 for c in b["pin"]["contracts"] if str(c.get("contract_version")) == "1.2")
    compat_rows: list[dict[str, Any]] = []
    for cols in _rows(c_sec)[1:]:
        if len(cols) < 5:
            continue
        ep = _strip_md(cols[0])
        verdict = "阻断" if "任何契约纪元" in ep else ("完全兼容" if "Epoch v1.6" in ep or "Epoch v1.5" in ep or "Epoch v1.4" in ep or "Epoch v1.1" in ep else ("历史过渡" if "v1.3" in ep else ("仅研发过渡" if "v1.0" in ep else "N-1 只读兼容")))
        compat_rows.append({"id": "", "epoch": ep, "store_api": _strip_md(cols[1]), "desktop_version": _strip_md(cols[2]), "engine_interfaces": _strip_md(cols[3]), "verdict": verdict, "fail_closed_rule": _strip_md(cols[4])})
        if "Epoch v1.1" in ep:
            compat_rows.append({
                "id": "", "epoch": f"Epoch v1.2（过渡增量 · {v12_cnt} 份 1.2 契约）",
                "store_api": "Store V2 Unified API v1.2（补入 ad-diagnosis / data-collect 运行接口）",
                "desktop_version": "Sage.app >= 0.2.11（N/N-1 滑动兼容窗口）",
                "engine_interfaces": ", ".join(v12_ifaces), "verdict": "历史过渡",
                "fail_closed_rule": "来源 sage-compatibility-matrix-v1.json introduced_epoch=1.2；已并入现行 Epoch v1.4。",
            })
    for idx, row in enumerate(compat_rows, 1):
        row["id"] = f"CMP-{idx:02d}"
    return {"waves": waves, "wave4_iron_laws": iron_laws, "release_train": {"decision_ref": "D-84", "title": "Constitution-First 三仓锁步发版列车", "stations": stations, "rollback_tiers": rollback_tiers}, "compatibility_matrix": compat_rows}


def _primary_stream_for_cap(cid: str, dom_id: str) -> str:
    return _EXACT_PRIMARY_STREAM.get(cid, _DEFAULT_DOMAIN_STREAM[dom_id])


def build_p04_mindmap(src: dict[str, Any]) -> dict[str, Any]:
    b, prd = src["bundle"], src["prd"]
    cats_raw = prd["seller_cats"]
    scn_streams: dict[str, list[str]] = defaultdict(list)
    cat_seg, cat_task, cat_names = Counter(), Counter(), defaultdict(list)
    for cat in cats_raw:
        segs, tasks = (int(x) for x in _INT_RE.findall(cat["counts"])[:2])
        for i, fl in enumerate(f.strip() for f in cat["flows"].split("/") if f.strip()):
            cat_names[fl].append(cat["name"])
            if i == 0:
                cat_seg[fl] += segs
                cat_task[fl] += tasks

    cap_by_st: dict[str, list[str]] = defaultdict(list)
    for c in b["caps_info"]["capabilities"]:
        cap_by_st[_primary_stream_for_cap(c["id"], c["domain_id"])].append(c["id"])
    st_by_cap: dict[str, list[str]] = defaultdict(list)
    for w in b["supply"]["store_workflows"]:
        if w.get("capability_id"):
            st_by_cap[w["capability_id"]].append(w["id"])
    valid_seats = {e["id"] for e in b["experts"]}

    streams = []
    for vs in prd["value_streams"]:
        vid, scns = vs["id"], _expand_scns(vs["scns"])
        for sc in scns:
            if vid not in scn_streams[sc]:
                scn_streams[sc].append(vid)
        cids = sorted(cap_by_st.get(vid, []))
        streams.append({
            "id": vid, "family": vs["family"], "name": vs["name"], "lead": vs["lead"],
            "lead_seat_ids": _leading_seats(vs["lead"], valid_seats), "span": vs["span"],
            "scenario_ids": scns, "seller_categories": cat_names.get(vid, []),
            "segment_count": cat_seg.get(vid, 0), "task_count": cat_task.get(vid, 0),
            "gate": vs["gate"], "capability_ids": cids,
            "store_workflow_ids": sorted({sid for cid in cids for sid in st_by_cap.get(cid, [])}),
        })
    scenarios_20 = [{"id": sid, "name": _SCN_NAMES.get(sid, sid), "stream_ids": scn_streams[sid]} for sid in sorted(scn_streams)]
    cb1 = src["cb1"]
    return {
        "root": {
            "id": "SAGE-VALUE-ROOT", "title": "Sage 经营价值体系", "chains_count": 3,
            "value_streams_count": len(streams), "scenarios_count": len(scenarios_20),
            "segments_count": sum(int(_INT_RE.findall(c["counts"])[0]) for c in cats_raw),
            "tasks_count": sum(int(_INT_RE.findall(c["counts"])[1]) for c in cats_raw),
            "chains": [
                {"id": "CHAIN-01", "name": "01 新品经营", "focus": "需求证据 → 商业验证（继续/转向/停止）"},
                {"id": "CHAIN-02", "name": "02 持续经营", "focus": "存量货盘与客户 → 贡献利润与品牌资产"},
                {"id": "CHAIN-03", "name": "03 新市场经营", "focus": "产品版本×目标站点×进入路径（五问闭合）"},
            ],
        },
        "streams": streams, "scenarios_20": scenarios_20, "seller_categories_10": cats_raw,
        "first_chain_d85": {
            "decision_ref": "D-85", "title": "D-85 首链闭环拆解（VOC → Shopify 商品说明改版）",
            "fixture_rule": "首链 9 槽 × 4 例 = 36 例合成夹具（与 pilot-seat-tasks 20 题评测集物理独立，禁止混比）",
            "required_bindings": [e for e in cb1 if e["binding_id"] in ("CB-FC-001", "CB-FC-002", "CB-FC-003")],
            "supporting_bindings": [e for e in cb1 if e["binding_id"] in ("CB-FC-004", "CB-FC-005", "CB-FC-006")],
            "tool_bindings": [e for e in cb1 if e["binding_id"] in ("CB-FC-007", "CB-FC-008")],
            "v2_extensions": src["cb2"],
        },
    }


def build_p05_matrix(src: dict[str, Any], p04: dict[str, Any]) -> dict[str, Any]:
    b, prd = src["bundle"], src["prd"]
    stream_ids = [s["id"] for s in p04["streams"]]
    domain_ids = [d["id"] for d in b["caps_info"]["domains"]]
    st_by_cap: dict[str, list[str]] = defaultdict(list)
    for w in b["supply"]["store_workflows"]:
        if w.get("capability_id"):
            st_by_cap[w["capability_id"]].append(w["id"])

    cap_catalog, prim_map, all_map = [], defaultdict(list), defaultdict(list)
    for c in b["caps_info"]["capabilities"]:
        ps = _primary_stream_for_cap(c["id"], c["domain_id"])
        sids = sorted({ps, "BVS-04"}) if c["id"] == "D08-11" else [ps]
        prim_map[(ps, c["domain_id"])].append(c)
        for sid in sids:
            all_map[(sid, c["domain_id"])].append(c["id"])
        cap_catalog.append({
            "id": c["id"], "domain_id": c["domain_id"], "primary_stream_id": ps, "stream_ids": sids,
            "name": c["name"], "priority": c["priority"], "audit_evidence_status": c["audit_evidence_status"],
            "store_workflows": sorted(st_by_cap.get(c["id"], [])), "decision_refs": c["decision_refs"],
        })
    cells = []
    for sid in stream_ids:
        for did in domain_ids:
            pcaps, ac_ids = prim_map.get((sid, did), []), sorted(set(all_map.get((sid, did), [])))
            cells.append({
                "stream_id": sid, "domain_id": did, "capability_ids": ac_ids,
                "primary_capability_ids": [c["id"] for c in pcaps],
                "p0_count": sum(1 for c in pcaps if c["priority"] == "P0"),
                "p1_count": sum(1 for c in pcaps if c["priority"] == "P1"),
                "p2_count": sum(1 for c in pcaps if c["priority"] == "P2"),
                "store_mvp_ids": [cid for cid in ac_ids if cid in _MVP_CAP_IDS],
            })
    grp_defs = [
        ("GRP-MGT", "管理决策权平面 (3)", "MGT 管理决策权平面", lambda s: s["plane"].startswith("MGT")),
        ("GRP-OM", "经营管理 (5)", "PLN-MGT 经营管理", lambda s: s["plane"].startswith("PLN-MGT")),
        ("GRP-PROD", "产品与创新 (8)", "PLN-OPS 业务运营", lambda s: "产品与创新" in s["sub_group"]),
        ("GRP-SUP", "供应与履约 (7)", "PLN-OPS 业务运营", lambda s: "供应与履约" in s["sub_group"]),
        ("GRP-CHN", "渠道经营 (8)", "PLN-OPS 业务运营", lambda s: "渠道经营" in s["sub_group"]),
        ("GRP-BRD", "品牌与增长 (7)", "PLN-OPS 业务运营", lambda s: "品牌与增长" in s["sub_group"]),
        ("GRP-SVC", "服务体验与财务对账 (5)", "PLN-OPS 业务运营", lambda s: "服务体验" in s["sub_group"]),
        ("GRP-CTLPLT", "独立控制 (5) + 数据与平台 (5)", "PLN-CTL / PLN-PLT", lambda s: s["plane"].startswith(("PLN-CTL", "PLN-PLT"))),
    ]
    groups = [{"id": gid, "label": lbl, "plane": pl, "seat_ids": [s["id"] for s in ss], "seats": ss} for gid, lbl, pl, fn in grp_defs for ss in [[s for s in b["experts"] if fn(s)]]]
    buckets = [
        {"id": "工作流", "asset_kinds": ["workflow"], "locked": False, "note": "端到端受控多步 StoreRun（8/8 已过三权五门上架）"},
        {"id": "专家", "asset_kinds": ["workbench"], "locked": False, "note": "不可变 53 席位与只读专业工作台"},
        {"id": "知识中心", "asset_kinds": ["knowledge_base"], "locked": False, "note": "Ed25519 官方签名 .sagepack（只读）"},
        {"id": "扩展", "asset_kinds": ["skill", "extension_package", "tool_service"], "locked": False, "note": "单职责技能、类目规则包与只读工具桥"},
        {"id": "自动化", "asset_kinds": ["automation_slot"], "locked": True, "note": "Wave 1-3 强制锁定 enabled=false"},
    ]
    packs = [
        {
            "bundle_id": cp["bundle_id"], "name": cp["name"], "required_count": cp["required_count"],
            "required_seat_ids": cp["required_seat_ids"], "optional_seat_ids": cp["optional_seat_ids"],
            "oversight_seat_ids": cp["readonly_oversight_seat_ids"], "flows": cp["flows"],
            "bucket_mappings": [
                {"bucket": "专家", "count": len(cp["required_seat_ids"]), "mode": "required"},
                {"bucket": "扩展", "count": len(cp["optional_seat_ids"]), "mode": "optional"},
                {"bucket": "工作流", "count": len([x for x in cp["flows"].split("+") if x.strip()]), "mode": "bound"},
                {"bucket": "知识中心", "count": 1, "mode": "read_only"},
                {"bucket": "自动化", "count": 0, "mode": "locked_off"},
            ],
        }
        for cp in prd["cold_packs"]
    ]
    return {
        "stream_ids": stream_ids, "domain_ids": domain_ids, "cells": cells, "capability_catalog": cap_catalog,
        "formation_53": {"total": len(b["experts"]), "mgt_count": sum(1 for e in b["experts"] if e["id"].startswith("MGT-")), "agt_count": sum(1 for e in b["experts"] if e["id"].startswith("AGT-")), "redline_ban": "R01：永久禁止新增第 54 席，严禁以数组漂移键作主键", "groups": groups},
        "cold_packs_to_buckets": {"buckets": buckets, "packs": packs},
    }


def build_p06_onboarding(src: dict[str, Any]) -> dict[str, Any]:
    b, pb, comm = src["bundle"], src["playbook_md"], src["comm"]
    f_sec = pb.split("### 2.1 五步流水线全景总表", 1)[1].split("### 2.2", 1)[0]
    factory_steps = [
        {"step_num": idx, "id": f"STEP-0{idx}", "title": (ps := _strip_md(cols[0]).split("（", 1))[0].strip(), "subtitle": ps[1].rstrip("）") if len(ps) > 1 else "", "inputs": _strip_md(cols[1]), "cli_entry": _strip_md(cols[2]), "deliverables": _strip_md(cols[3]), "owner": _strip_md(cols[4]), "fail_closed_codes": [c.strip() for c in re.split(r"[、,，]", _strip_md(cols[5])) if c.strip()]}
        for idx, cols in enumerate(_rows(f_sec)[1:], 1) if len(cols) >= 6
    ]
    lw = b["supply"]["l0_workflows"]
    batches = [{"label": x["wave"], "yaml_count": x["yaml_count"], "mas_count": x["mas_count"], "total": x["total"], "gate_note": x["gate_note"]} for x in b["supply"]["l0_wave_summary"]]
    sw_sheet = [{k: w[k] for k in ("id", "slug", "zh_name", "tier", "batch", "capability_id", "binding_id", "seat_ids", "placeholder_credits", "formal_credits", "unit", "unit_price_label", "cost_ceiling", "prod_state", "wave_e_action")} for w in b["supply"]["store_workflows"]]
    sw_by_id = {w["id"]: w for w in sw_sheet}
    cost_cr, face_cny = float(comm["unit_economics"]["max_variable_cost_per_credit_cny"]), 0.10
    req_chain = [{"id": i, "zh_name": sw_by_id[i]["zh_name"], "credits": sw_by_id[i]["formal_credits"], "unit": sw_by_id[i]["unit"], "label": f"{i} {sw_by_id[i]['formal_credits']}Cr/{sw_by_id[i]['unit']}"} for i in ("ST-003", "ST-006", "ST-007")]
    sup_addons = [{"id": i, "zh_name": sw_by_id[i]["zh_name"], "credits": sw_by_id[i]["formal_credits"], "unit": sw_by_id[i]["unit"], "label": f"{i} {sw_by_id[i]['formal_credits']}Cr/{sw_by_id[i]['unit']}"} for i in ("ST-008", "ST-001", "ST-004")]
    base_cr = sum(x["credits"] for x in req_chain)
    base_rev, base_cost = round(base_cr * face_cny, 2), round(base_cr * cost_cr, 2)
    r_sec = pb.split("## §5 PM 准入评审", 1)[1].split("### 5.1", 1)[0]
    pm_redlines = [{"id": _strip_md(c[0]), "forbidden_action": _strip_md(c[1]), "intercept_codes": _strip_md(c[2]), "compliant_practice": _strip_md(c[3])} for c in _rows(r_sec)[1:] if len(c) >= 4 and re.match(r"^R\d{2}$", _strip_md(c[0]))]
    return {
        "factory_steps": factory_steps,
        "l0_wave_bars": {"total": len(lw), "yaml_total": sum(1 for x in lw if x["kind"] == "yaml"), "mas_total": sum(1 for x in lw if x["kind"] == "mas"), "batches": batches},
        "store_pricing_sheet": sw_sheet,
        "unit_economics": {
            "credit_face_cny": face_cny, "cost_ceiling_per_credit_cny": cost_cr, "min_gross_margin_ratio": round(1.0 - cost_cr / face_cny, 4),
            "default_frequency": 1, "preset_frequencies": [1, 10, 30, 100], "required_chain": req_chain, "supporting_addons": sup_addons,
            "base_credits_per_run": base_cr, "base_revenue_cny": base_rev, "base_cost_ceiling_cny": base_cost, "base_gross_profit_cny": round(base_rev - base_cost, 2),
            "honest_lock_note": "STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False（Wave 4 财税与写穿透闭环前零实扣）",
        },
        "pm_redlines": pm_redlines,
    }


def build_p07_convergence(src: dict[str, Any]) -> dict[str, Any]:
    b, prd = src["bundle"], src["prd"]
    caps, fit = b["caps_info"]["capabilities"], prd["six_repo_supply"]["summary"]["fit_counts"]
    six_ev = Counter(c["audit_evidence_status"] for c in caps)
    ctm_tr = Counter(c["trace_status"] for c in caps)
    ctm_ev = Counter(c["trace_evidence_status"] for c in caps)
    repo_keys = [r["repo"] for r in prd["repos"]]
    edges_rc, edges_cd = [], []
    for cf in prd["conflicts"]:
        for rk in ([k for k in repo_keys if k in cf["where"]] or ["Sage"]):
            edges_rc.append({"source": rk, "target": cf["id"]})
        doms = sorted({x[:3] for x in _CAP_RE.findall(cf["issue"] + " " + cf["ruling"])}) or _CONFLICT_DOMAIN_FALLBACK.get(cf["id"], ["D04"])
        for dt in doms:
            edges_cd.append({"source": cf["id"], "target": dt})
    return {
        "six_repos": prd["repos"],
        "p2s_mapping_stats": {"total": len(caps), "with_p_rows": prd["six_repo_supply"]["summary"]["mapped_capabilities"], "candidate": fit["candidate"], "supporting": fit["supporting"], "context": fit["context"], "none": fit["none"]},
        "conflicts_8": prd["conflicts"], "domains_10": b["caps_info"]["domains"],
        "edges_repo_to_conflict": edges_rc, "edges_conflict_to_domain": edges_cd, "promotion_ladder": prd["promotion_ladder"],
        "evidence_denominators_3": [
            {"id": "six_repo_audit", "label": "六仓审计五态（METHOD=0）", "total": sum(six_ev.values()), "note": "来源 sage-audit-six-repo-mece-capabilities-stable.md；METHOD=0；严禁与 CTM 跨表混比或相减。", "segments": [{"key": k, "count": six_ev.get(k, 0), "color": col} for k, col in (("IMPL-GATE", "#00A86B"), ("IMPL-PART", "#533AFD"), ("SPEC-ONLY", "#0A7CFF"), ("DESIGN", "#D97706"), ("GAP", "#94A3B8"))]},
            {"id": "ctm_trace_status", "label": "CTM 追溯状态（trace_status）", "total": sum(ctm_tr.values()), "note": "来源 capability-trace-manifest.v1.json trace_status 字段；仅反映五段锚点追溯完整度。", "segments": [{"key": k, "count": ctm_tr.get(k, 0), "color": col} for k, col in (("partial", "#533AFD"), ("planned_wave4", "#0A7CFF"), ("gap", "#94A3B8"))]},
            {"id": "ctm_evidence_status", "label": "CTM 证据状态（evidence_status）", "total": sum(ctm_ev.values()), "note": "来源 capability-trace-manifest.v1.json evidence_status 字段；与六仓五态独立统计。", "segments": [{"key": k, "count": ctm_ev.get(k, 0), "color": col} for k, col in (("IMPL-PART", "#533AFD"), ("SPEC-ONLY", "#0A7CFF"), ("GAP", "#94A3B8"))]},
        ],
    }


def build_p08_ontology(src: dict[str, Any]) -> dict[str, Any]:
    b, prd = src["bundle"], src["prd"]
    ctx_defs = [
        ("CTX-01", "企业治理与范围上下文", "租户硬隔离（D-70 Tenant 与 BillingAccount 解耦）", "#EAF1FF", "#0A7CFF", [1, 2, 3, 4, 5, 6], "Tenant 与 BillingAccount 物理分离（D-70）"),
        ("CTX-02", "事项工单与双层闭环", "信号 ≠ 立项；交付验收 ≠ 经营结果", "#F3EEFF", "#533AFD", [7, 8, 9, 10, 11, 22], "事项 9 态 × 工单 8 阶段双层事件账本"),
        ("CTX-03", "保障执行与承诺权利", "模型只提意图，控制永在模型外", "#FFF7ED", "#D97706", [12, 13, 14, 15, 16, 17, 18, 19, 20], "保障结论不可改写；Policy Gate 外置"),
        ("CTX-04", "D-60 专家与职责胜任域", "23/24/25 物理分域，严禁与云端 Store 0002 M2 混认", "#ECFDF5", "#00A86B", [21, 23, 24, 25], "与云端 Store 0002 M2 供给台账分库分表（D-60）"),
    ]
    num_to_ctx = {n: cid for cid, _, _, _, _, nums, _ in ctx_defs for n in nums}
    entities_25 = [{"num": e["num"], "name": e["name"], "context_id": num_to_ctx[e["num"]], "pk": e["pk"], "fields": e["fields"], "rule": e["rule"], "is_d60_triad": e["num"] in (23, 24, 25), "is_tenant_decoupled": e["num"] == 1} for e in sorted(prd["entities"], key=lambda x: x["num"])]
    bounded_contexts = [{"id": cid, "title": t, "subtitle": st, "color_bg": bg, "color_accent": ac, "entity_nums": nums, "note": nt} for cid, t, st, bg, ac, nums, nt in ctx_defs]
    sm = b["state_machine"]
    return {
        "bounded_contexts": bounded_contexts, "entities_25": entities_25,
        "er_relations": [{"source_num": s, "target_num": t, "cardinality": card, "label": lbl} for s, t, card, lbl in _ER_RELATIONS],
        "dual_state_machine": {
            "matter_states_9": [s for s in sm["canonical_matter_states"] if s != "legacy_delivery_completed"],
            "case_stages_8": [s["stage"] for s in prd["stages"]],
            "exception_states_3": [s for s in sm["case_exception_states"] if s != "none"],
            "replay_gates_7": sm["replay_gates"], "runtime_gates_5": sm["runtime_admission_gates"],
            "couplings": [
                {"from_stage": "STG-07", "to_matter": "delivered_observing", "rule": "受控动作完成/STG-08 验收仅触发观察期，绝不直跳结案（INV-01）"},
                {"from_stage": "STG-08", "to_matter": "outcome_reviewed_met", "rule": "满 14 天观察窗复核达标（或未达标）后方得结案"},
                {"from_stage": "STG-06", "to_matter": "in_progress", "rule": "NEED_EVIDENCE / REJECT 退回 rework_required 或 frozen"},
            ],
        },
    }


def _kahn_layout(dag: dict[str, Any]) -> dict[str, Any]:
    nodes, edges = [dict(n) for n in dag["nodes"]], [dict(e) for e in dag["edges"]]
    indeg, outdeg, adj = {n["id"]: 0 for n in nodes}, {n["id"]: 0 for n in nodes}, defaultdict(list)
    for e in edges:
        if e["source"] in indeg and e["target"] in indeg:
            adj[e["source"]].append(e["target"])
            indeg[e["target"]] += 1
            outdeg[e["source"]] += 1
    rem_in, layer, q, visited = dict(indeg), {n["id"]: 0 for n in nodes}, deque(sorted(k for k, v in indeg.items() if v == 0)), 0
    while q:
        u = q.popleft()
        visited += 1
        for v in sorted(adj.get(u, [])):
            layer[v] = max(layer[v], layer[u] + 1)
            rem_in[v] -= 1
            if rem_in[v] == 0:
                q.append(v)
    for n in nodes:
        n["layer"], n["in_degree"], n["out_degree"] = layer[n["id"]], indeg[n["id"]], outdeg[n["id"]]
    nodes.sort(key=lambda n: (n["layer"], n["id"]))
    return {"nodes": nodes, "edges": edges, "acyclic": visited == len(nodes), "max_layer": max(layer.values(), default=0)}


def build_p09_governance(src: dict[str, Any]) -> dict[str, Any]:
    b, nfr = src["bundle"], src["nfr_md"]
    k_sec = nfr.split("#### 3.1 `6×4` 跨仓映射对照表", 1)[1].split("> 口径边界", 1)[0]
    levels, domains, cells, boundaries = ["L1 口径字典", "L2 正式知识", "L3 候选池", "L4 工作记忆"], [], [], []
    for cols in _rows(k_sec)[1:]:
        if len(cols) >= 6:
            did = _strip_md(cols[0])
            domains.append(did)
            cells.extend({"domain_id": did, "level_id": lid, "content": _strip_md(cols[li + 1])} for li, lid in enumerate(levels))
            boundaries.append({"domain_id": did, "boundary": _strip_md(cols[5])})
    sample_days = [0, 30, 60, 75, 90, 135, 180, 270, 365]
    k13 = src["playbook_md"].split("### 1.3 Pipe B", 1)[1].split("### 1.4", 1)[0]
    c_meta = {"K0-K2": ("#533AFD", 180, 135), "K3-K4": ("#00A86B", 270, 270), "K5-K6": ("#0A7CFF", 135, 135), "K7-K8": ("#D97706", 75, 75)}
    curves = []
    for cols in _rows(k13)[1:]:
        if len(cols) >= 5:
            tier_lbl = _strip_md(cols[0]).replace(" · ", " ")
            nums = [int(x) for x in _INT_RE.findall(_strip_md(cols[1]))[:2]]
            days_nums = [int(x) for x in _INT_RE.findall(_strip_md(cols[2]))[:2]]
            cid = f"K{nums[0]}-K{nums[1]}"
            col, hl, mid = c_meta[cid]
            curves.append({"id": cid, "label": tier_lbl, "range_days": f"{days_nums[0]}-{days_nums[1]}", "half_life_days": hl, "midpoint_days": mid, "color": col, "rule": _strip_md(cols[4]), "points": [{"day": d, "weight": round(0.5 ** (d / hl), 4)} for d in sample_days]})
    assert len(curves) == 4, f"expected 4 K0-K8 curves, got {len(curves)}"
    raci = b["raci"]
    left_set, right_set = list(raci["interface_owners"]), list(raci["independent_verifiers"])
    inter = sorted(set(left_set) & set(right_set))
    slots = [{"slot": k, "role": v.get("role", ""), "person_id": v.get("person_id", ""), "signoff_state": v.get("founder_signoff_status", "SIGNED (2026-12-25)"), "prod_account_state": v.get("prod_staff_account_status", "PENDING_PRE_CUTOVER_PROVISIONING")} for k, v in raci["staff_slots"].items()]
    return {
        "knowledge_6x4": {"domains": domains, "levels": levels, "cells": cells, "boundaries": boundaries},
        "half_life_decay": {"formula_latex": "w(t) = 0.5^{t / T_{1/2}}", "threshold": 0.50, "degraded_state": "stale_requires_reverification", "domain_days": [0, 365], "sample_days": sample_days, "curves": curves},
        "dev10_dag": _kahn_layout(b["dev10_dag"]),
        "raci_euler": {
            "repo_plane": {"left_set": left_set, "right_set": right_set, "intersection": inter, "disjoint": not inter},
            "store_sod_triad": {"endpoint": raci["endpoint"], "constraint": "submitted_by != verified_by != decided_by", "slots": slots, "signoff_state": "SIGNED (2026-12-25)", "prod_account_state": "PENDING_PRE_CUTOVER_PROVISIONING" if raci["blocked_on_human_input"] else "ROLE_GROUPS_BOOTSTRAPPED (2027-01-02)", "blocked_on_human_input": raci["blocked_on_human_input"], "note": raci["human_blocker_note"]},
        },
    }


def build_story_shards(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    """Build P02-P09 story payloads consumed by panorama, pm-studio, and architecture shards."""
    src = _load_story_sources(root, bundle)
    enrich_store_workflow_labels(bundle["supply"]["store_workflows"])
    p04 = build_p04_mindmap(src)
    return {
        "p02_house": build_p02_house(src), "p03_roadmap": build_p03_roadmap(src),
        "p04_mindmap": p04, "p05_matrix": build_p05_matrix(src, p04),
        "p06_onboarding": build_p06_onboarding(src), "p07_convergence": build_p07_convergence(src),
        "p08_ontology": build_p08_ontology(src), "p09_governance": build_p09_governance(src),
        "cb1": src["cb1"], "cb2": src["cb2"],
    }


def augment_story_lineage(lineage: dict[str, dict[str, Any]], bundle: dict[str, Any], story: dict[str, Any]) -> None:
    """Register P-01a..P-15, TR-*, BVS/CVS, CB-FC/CB-V2, RG/RT, and INV-01..12 into lineage."""
    def ensure(eid: str, etype: str, title: str, subtitle: str) -> None:
        if eid not in lineage:
            lineage[eid] = {"entity_id": eid, "entity_type": etype, "title": title, "subtitle": subtitle, "links": {k: [] for k in ("decisions", "capabilities", "experts", "duty_slots", "contracts", "workflows", "code_anchors")}}

    def link(eid: str, bucket: str, target: str) -> None:
        if eid in lineage and target and target not in lineage[eid]["links"][bucket]:
            lineage[eid]["links"][bucket].append(target)

    for inv in bundle["constitution"]["invariants"]:
        ensure(inv["id"], "invariant", f"{inv['id']} {inv['name']}", "工程宪法不变量")
        link(inv["id"], "contracts", "docs/contracts/contracts-pin.json")
    for n in story["p09_governance"]["dev10_dag"]["nodes"]:
        ensure(n["id"], "dev10_pkg", f"{n['id']} {n['name']}", f"DEV-10 · {n['status']} · L{n['layer']}")
        link(n["id"], "decisions", "D-81")
        link(n["id"], "contracts", "docs/workflows/sage-dev-10-platform-ledger-stable.md")
    for c in bundle["transition_clocks"]:
        ensure(c["policy_id"], "clock", c["policy_id"], f"{c['sunset_date']} · {c['owner_repo']}")
        if c["decision_ref"]:
            link(c["policy_id"], "decisions", c["decision_ref"].split(".")[0])
        link(c["policy_id"], "contracts", "docs/contracts/registries/sage-compatibility-matrix-v1.json")
    for st in story["p04_mindmap"]["streams"]:
        ensure(st["id"], "value_stream", f"{st['id']} {st['name']}", f"{st['family']}流 · {st['lead']}")
        for bucket, vals in (("capabilities", st["capability_ids"]), ("experts", st["lead_seat_ids"]), ("workflows", st["store_workflow_ids"])):
            for v in vals:
                link(st["id"], bucket, v)
    for cb in (*story["cb1"], *story["cb2"]):
        bid, slug = cb["binding_id"], cb.get("asset_slug") or cb.get("store_slug", "")
        ensure(bid, "binding", f"{bid} {slug}", f"D-85 · {cb.get('asset_type', '')}")
        if cb.get("capability_id"):
            link(bid, "capabilities", cb["capability_id"])
        for sid in cb.get("seat_ids") or cb.get("required_seat_ids", []):
            link(bid, "experts", sid)
        for sl in cb.get("duty_slot_ids", []):
            link(bid, "duty_slots", sl)
        link(bid, "contracts", "docs/contracts/bindings/capability-binding.v1.json" if bid.startswith("CB-FC-") else "docs/contracts/bindings/capability-binding.v2.json")
    for rg in bundle["state_machine"]["replay_gates"]:
        ensure(rg["gate_id"], "replay_gate", f"{rg['gate_id']} {rg['name']}", "双层事件重放门禁")
        link(rg["gate_id"], "contracts", "docs/contracts/sage-matter-event-replay-v1.schema.json")
    for rt in bundle["state_machine"]["runtime_admission_gates"]:
        ensure(rt["gate_id"], "runtime_gate", f"{rt['gate_id']} {rt['name']}", f"映射 {rt.get('legacy_rg_alias', '')}")
        link(rt["gate_id"], "contracts", "docs/contracts/sage-matter-event-replay-v1.schema.json")


def verify_story_contracts(pano: dict[str, Any], pm: dict[str, Any], arch: dict[str, Any], cat: dict[str, Any]) -> None:
    """Assert Wave S2 P02-P09 data contracts, sums, pricing labels, and lineage coverage."""
    clocks = [c["policy_id"] for c in pano["transition_clocks"]]
    assert clocks == ["TR-EPOCH14-MIN-VERSION-WINDOW", "TR-D71-GOV-WRITE-SCOPE", "TR-D70-ACCOUNT-REQUIRED-ALIAS", "TR-D87-LEGACY-STATE-PROJECTION"], clocks
    assert len(pano["p02_house"]["roof"]["invariants"]) == 12
    assert [f["id"] for f in pano["p02_house"]["floors"]] == ["4F", "3F", "2F", "1F"] and len(pano["p02_house"]["foundations"]) == 2
    p03 = pano["p03_roadmap"]
    assert len(p03["waves"]) == 4 and len(p03["wave4_iron_laws"]) == 5 and len(p03["compatibility_matrix"]) == 8
    assert len(p03["release_train"]["stations"]) == 5 and len(p03["release_train"]["rollback_tiers"]) == 4
    assert len(pm["p04_mindmap"]["streams"]) == 13 and len(pm["p04_mindmap"]["scenarios_20"]) == 20 and len(pm["p04_mindmap"]["seller_categories_10"]) == 10
    p05 = pm["p05_matrix"]
    assert len(p05["cells"]) == 130 and len(p05["capability_catalog"]) == 108
    assert len({cid for cell in p05["cells"] for cid in cell["primary_capability_ids"]}) == 108
    assert (sum(c["p0_count"] for c in p05["cells"]), sum(c["p1_count"] for c in p05["cells"]), sum(c["p2_count"] for c in p05["cells"])) == (69, 36, 3)
    assert p05["formation_53"]["total"] == 53 and len(p05["formation_53"]["groups"]) == 8
    assert len(p05["cold_packs_to_buckets"]["packs"]) == 3 and len(p05["cold_packs_to_buckets"]["buckets"]) == 5
    p06 = pm["p06_onboarding"]
    assert len(p06["factory_steps"]) == 5 and len(p06["pm_redlines"]) == 10
    assert [x["total"] for x in p06["l0_wave_bars"]["batches"]] == [10, 18, 11, 2] and p06["l0_wave_bars"]["total"] == 41 and p06["unit_economics"]["base_credits_per_run"] == 420
    sw_map = {w["id"]: (w["zh_name"], w["unit_price_label"]) for w in p06["store_pricing_sheet"]}
    for k, exp in {"ST-001": ("工业级内容审核", "10 Credits/图"), "ST-003": ("外部数据采集", "20 Credits/次"), "ST-004": ("广告诊断", "200 Credits/次"), "ST-006": ("用户情绪分析", "200 Credits/次"), "ST-007": ("VOC 机会点洞察", "200 Credits/次"), "ST-008": ("VOC NPS 测算", "150 Credits/次")}.items():
        assert sw_map.get(k) == exp, f"{k}: {sw_map.get(k)} != {exp}"
    p07 = arch["p07_convergence"]
    assert len(p07["six_repos"]) == 6 and len(p07["conflicts_8"]) == 8 and len(p07["promotion_ladder"]) == 5
    for den in p07["evidence_denominators_3"]:
        assert sum(s["count"] for s in den["segments"]) == 108 and den["total"] == 108, den["id"]
    p08, p09 = arch["p08_ontology"], arch["p09_governance"]
    assert {e["num"] for e in p08["entities_25"]} == set(range(1, 26)) and len(p08["bounded_contexts"]) == 4
    assert len(p08["dual_state_machine"]["matter_states_9"]) == 9 and len(p08["dual_state_machine"]["case_stages_8"]) == 8
    assert len(p09["knowledge_6x4"]["cells"]) == 24 and len(p09["half_life_decay"]["curves"]) == 4
    assert [(c["id"], c["half_life_days"]) for c in p09["half_life_decay"]["curves"]] == [("K0-K2", 180), ("K3-K4", 270), ("K5-K6", 135), ("K7-K8", 75)]
    assert p09["dev10_dag"]["acyclic"] is True and len(p09["dev10_dag"]["nodes"]) == 16 and len(p09["dev10_dag"]["edges"]) == 25
    assert p09["raci_euler"]["repo_plane"]["disjoint"] is True and p09["raci_euler"]["repo_plane"]["intersection"] == [] and len(p09["raci_euler"]["store_sod_triad"]["slots"]) == 3
    for eid in ("INV-01", "INV-12", "P-01a", "P-15", "TR-EPOCH14-MIN-VERSION-WINDOW", "BVS-01", "CVS-04", "CB-FC-001", "CB-V2-005", "RG-07", "RT-05"):
        assert eid in cat["lineage"], f"missing story lineage id: {eid}"
