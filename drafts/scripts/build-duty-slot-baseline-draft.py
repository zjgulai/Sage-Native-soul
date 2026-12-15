#!/usr/bin/env python3
"""Build the proposed D-60 duty-slot baseline draft (MD + JSON).

Inputs:
- drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json (promoted dated snapshot)
- docs/product/sage-prd-modules-and-nodes-spec-stable.md (Part D and D.6 facts)
- drafts/scripts/duty_slot_baseline_specs.py (curated Agent proposals)
"""
from __future__ import annotations

import collections
import hashlib
import json
import re
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parents[1]
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import duty_slot_baseline_specs as specs  # noqa: E402

MATRIX_JSON = ROOT / "drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json"
MATRIX_MD = ROOT / "drafts/analysis/analysis-expert-capability-matrix-draft-20261215.md"
MODULES_MD = ROOT / "docs/product/sage-prd-modules-and-nodes-spec-stable.md"
DECISIONS_MD = ROOT / "docs/architecture/sage-decisions-native-agenticos-stable.md"
MASTER_MD = ROOT / "docs/product/sage-prd-native-operating-system-master-stable.md"
AUDIT_MD = ROOT / "docs/architecture/sage-audit-five-repo-mece-capabilities-stable.md"
CONTEXT_MD = ROOT / "CONTEXT.md"
AGENTS_MD = ROOT / "AGENTS.md"
HTML_PATH = ROOT / "docs/product/sage-prd-native-operating-system-blueprint-stable.html"
OUT_MD = ROOT / "drafts/analysis/analysis-duty-slot-baseline-draft-20261215.md"
OUT_JSON = ROOT / "drafts/analysis/analysis-duty-slot-baseline-draft-20261215.json"

HUMAN_RECORD_FIELDS = [
    "correction_id", "human_role", "task_id", "field_path", "original_claim",
    "corrected_claim", "reason", "accepted", "corrected_at", "impacted_artifacts",
]
VERSION_SNAPSHOT_FIELDS = [
    "fixture_version", "duty_slot_id", "bundle_digest", "knowledge_snapshot_hash",
    "skill_versions", "model_id", "prompt_template_version", "case_input_hash",
    "evaluated_at",
]
DUTY_ORDER = [
    "DUTY-AGT-005-01", "DUTY-AGT-005-02",
    "DUTY-AGT-049-01", "DUTY-AGT-049-02",
    "DUTY-AGT-050-01", "DUTY-AGT-050-02",
    "DUTY-AGT-048-01", "DUTY-AGT-048-02", "DUTY-AGT-048-03", "DUTY-AGT-048-04",
    "DUTY-AGT-004-01", "DUTY-AGT-004-02", "DUTY-AGT-004-03", "DUTY-AGT-004-04",
    "DUTY-AGT-047-01", "DUTY-AGT-047-02",
]
MGT_P0_GAP_IDS = {
    "SKILL-MGT-001-03", "SKILL-MGT-001-04", "SKILL-MGT-002-04", "SKILL-MGT-002-05",
    "SKILL-MGT-003-03", "SKILL-MGT-003-04", "SKILL-MGT-003-05", "SKILL-MGT-003-06",
    "SKILL-MGT-003-07",
}
PRIORITY_GROUP = {
    "DUTY-AGT-005-01": 1, "DUTY-AGT-005-02": 1,
    "DUTY-AGT-049-01": 2, "DUTY-AGT-049-02": 2,
    "DUTY-AGT-050-01": 3, "DUTY-AGT-050-02": 3,
    "DUTY-AGT-048-01": 4, "DUTY-AGT-048-02": 4, "DUTY-AGT-048-03": 4, "DUTY-AGT-048-04": 4,
    "DUTY-AGT-004-01": 5, "DUTY-AGT-004-02": 5, "DUTY-AGT-004-03": 5, "DUTY-AGT-004-04": 5,
    "DUTY-AGT-047-01": 6, "DUTY-AGT-047-02": 6,
}
TIER_RANK = {"E3": 3, "E2": 2, "E1": 1, "E0": 0}


def sha12(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def strip_ticks(text: str) -> str:
    return text.replace("`", "").strip()


def parse_prd(modules_text: str):
    seats = {}
    part_d = modules_text.split("## Part D｜", 1)[1].split("### D.6", 1)[0]
    for line in part_d.splitlines():
        if not line.startswith("|"):
            continue
        parts = [p.strip() for p in line.strip().strip("|").split("|")]
        if not parts:
            continue
        m = re.fullmatch(r"`((?:AGT|MGT)-\d{3})`", parts[0].strip())
        if not m:
            continue
        seat_id = m.group(1)
        alias = strip_ticks(parts[1])
        role = strip_ticks(parts[2])
        if seat_id.startswith("MGT-"):
            mission = strip_ticks(parts[4]) if len(parts) > 4 else ""
            boundary = strip_ticks(parts[5]) if len(parts) > 5 else ""
        else:
            mission = strip_ticks(parts[5]) if len(parts) > 5 else ""
            boundary = strip_ticks(parts[6]) if len(parts) > 6 else ""
        seats[seat_id] = {
            "seat_id": seat_id, "alias": alias, "standard_role": role,
            "mission": mission, "boundary": boundary,
        }
    duty_section = modules_text.split("### D.6", 1)[1]
    duty_table = duty_section.split("#### MGT 三席 P0", 1)[0]
    duties = {}
    for line in duty_table.splitlines():
        if not line.startswith("|"):
            continue
        parts = [p.strip() for p in line.strip().strip("|").split("|")]
        if len(parts) < 5:
            continue
        m = re.fullmatch(r"`(DUTY-AGT-\d{3}-\d{2})`", parts[1].strip())
        if not m:
            continue
        did = m.group(1)
        duties[did] = {
            "duty_slot_id": did,
            "seat_id": did.split("-")[1] + "-" + did.split("-")[2],
            "seat_label": strip_ticks(parts[0]),
            "name": strip_ticks(parts[2]),
            "deliverable": strip_ticks(parts[3]),
            "boundary": strip_ticks(parts[4]),
        }
    mgt_gap_ids = re.findall(r"`(SKILL-MGT-\d{3}-\d{2})`", duty_section)
    seen = []
    for gid in mgt_gap_ids:
        if gid not in seen:
            seen.append(gid)
    return seats, duties, seen


def direct_tier(cands):
    tiers = [c["tier"] for c in cands if c.get("fit") == "direct" and c.get("tier") in TIER_RANK]
    if not tiers:
        return "—"
    return max(tiers, key=lambda t: TIER_RANK[t])


def reference_tier(cands):
    tiers = [c["tier"] for c in cands if c.get("fit") != "direct" and c.get("tier") in TIER_RANK]
    if not tiers:
        return "—"
    return max(tiers, key=lambda t: TIER_RANK[t])


def reference_fits(cands):
    order = ["eval", "partial", "context"]
    found = {c.get("fit") for c in cands if c.get("fit") != "direct"}
    return [f for f in order if f in found]


def clean_reason(slot, dtier, rfits):
    status = slot["status"]
    leg = slot["legacy_kind"]
    n = len(slot["candidates"])
    if status in {"A候选", "B候选"}:
        return f"与 PRD 使命一致；legacy 类型为 {leg}，有 direct 候选（最高 {dtier}，共 {n} 张卡），保留职责与候选池；未过 Sage fixture 前不构成胜任。"
    if status == "C参考":
        refs = "/".join(rfits) if rfits else "无 direct"
        return f"与 PRD 使命一致；legacy 类型为 {leg}，无 E1+ direct 候选，仅有 {refs} 参考卡（{n} 张）；保留职责，参考卡只作评测/场景，不算 direct 覆盖。"
    if status == "D待补证":
        return f"与 PRD 使命一致；legacy 类型为 {leg}，仅有 E0 或不可用候选（{n} 张）；保留职责并先补证据，不改变覆盖。"
    return f"与 PRD 使命一致；{leg} 槽当前 {status}（{n} 张卡）；保留职责与缺口记录。"


def target_display(slot_id, override, duty_info):
    targets = override.get("target_duty_slots", []) if override else []
    if targets:
        return " ＋ ".join(f"`{t}` {duty_info[t]['name']}" for t in targets)
    if slot_id in MGT_P0_GAP_IDS:
        return "—（MGT P0 治理缺口补证；见 §5）"
    if slot_id in {"SKILL-AGT-008-01", "SKILL-AGT-008-02", "SKILL-AGT-008-03",
                   "SKILL-AGT-029-01", "SKILL-AGT-029-02", "SKILL-AGT-029-03"}:
        return "—（沿用本槽；按 PRD 泛化使命重锚）"
    if slot_id == "SKILL-AGT-005-03":
        return "—（独立 gap 槽；与 DUTY-AGT-005-01/02 及 MGT-003-07 边界待裁）"
    if slot_id in {"SKILL-AGT-005-01", "SKILL-AGT-049-01", "SKILL-AGT-050-03"}:
        return "—（沿用本槽；与相邻新槽边界待裁）"
    if override and override.get("disposition") == "deprecate":
        return "—（废止）"
    if slot_id in {"SKILL-AGT-014-02", "SKILL-AGT-027-03"}:
        return "—（保留 GAP；补证）"
    return "—（沿用本槽；无 D-59 新槽）"


def prd_duty(slot_id, seat_id, override, seats, duty_info):
    targets = override.get("target_duty_slots", []) if override else []
    if targets:
        return "；".join(f"{t} {duty_info[t]['name']}：{duty_info[t]['deliverable']}" for t in targets)
    seat = seats.get(seat_id, {})
    if seat:
        return f"{seat.get('alias','')} {seat.get('standard_role','')}：{seat.get('mission','')}"
    return "—"


def build_legacy_slots(matrix, seats, duty_info):
    slots_raw = matrix["slots"]
    matrix_by_id = {s["slot_id"]: s for s in slots_raw}
    missing_overrides = [sid for sid in specs.LEGACY_OVERRIDES if sid not in matrix_by_id]
    if missing_overrides:
        raise SystemExit(f"override slot ids not in matrix: {missing_overrides}")
    seat_order = {s["seat"]: i for i, s in enumerate(matrix["seats"])}
    out = []
    for slot in slots_raw:
        sid = slot["slot_id"]
        cands = slot.get("candidates", [])
        ov = specs.LEGACY_OVERRIDES.get(sid)
        disposition = ov["disposition"] if ov else "retain"
        bucket = ov["review_bucket"] if ov else specs.BUCKET_RETAIN
        dtier = direct_tier(cands)
        rtier = reference_tier(cands)
        rfits = reference_fits(cands)
        current_seat = seats.get(slot["seat"], {})
        row = {
            "seat_id": slot["seat"],
            "seat_title": current_seat.get("standard_role") or slot.get("seat_title", ""),
            "seat_title_inherited_pre_d59": slot.get("seat_title", ""),
            "legacy_slot_id": sid,
            "legacy_slot_name": slot["slot_name"],
            "legacy_type": slot["legacy_kind"],
            "status_inherited": slot["status"],
            "matrix_reason_inherited": slot.get("reason", ""),
            "disposition": disposition,
            "review_bucket": bucket,
            "target_duty_slots": ov["target_duty_slots"] if ov else [],
            "target_duty_display": target_display(sid, ov, duty_info),
            "prd_duty": prd_duty(sid, slot["seat"], ov, seats, duty_info),
            "candidate_count": len(cands),
            "direct_candidate_count": sum(1 for c in cands if c.get("fit") == "direct"),
            "direct_evidence_max": dtier,
            "reference_fit_types": rfits,
            "reference_evidence_max": rtier,
            "candidate_cards": [
                {"id": c["id"], "fit": c["fit"], "tier": c["tier"], "roles": c.get("roles", [])}
                for c in cands
            ],
            "fixture_required": ov["fixture_required"] if ov else disposition != "deprecate",
            "human_review_required": ov["human_review_required"] if ov else False,
            "reason": ov["reason"] if ov else clean_reason(slot, dtier, rfits),
            "user_conflict_point": ov["user_conflict_point"] if ov else "无（批次确认）",
            "matrix_fit_note": "候选数量与证据等级继承自日期快照；不表示 Sage 覆盖或胜任。",
        }
        out.append(row)
    out.sort(key=lambda r: (seat_order.get(r["seat_id"], 99), r["legacy_slot_id"]))
    return out


def build_summary(slots):
    disp = collections.Counter(s["disposition"] for s in slots)
    buckets = collections.Counter(s["review_bucket"] for s in slots)
    direct = collections.Counter(s["direct_evidence_max"] for s in slots)
    summary = {
        "total_slots": len(slots),
        "by_disposition": {k: disp.get(k, 0) for k in ["retain", "merge", "replace", "split", "deprecate", "supplement"]},
        "by_review_bucket": {k: buckets.get(k, 0) for k in [
            specs.BUCKET_RETAIN, specs.BUCKET_MERGE, specs.BUCKET_REPLACE,
            specs.BUCKET_DEPRECATE, specs.BUCKET_HIGH_RISK]},
        "human_review_required": sum(1 for s in slots if s["human_review_required"]),
        "fixture_required": sum(1 for s in slots if s["fixture_required"]),
        "direct_evidence_max_counts": {k: direct.get(k, 0) for k in ["E3", "E2", "E1", "E0", "—"]},
        "slots_with_direct_E1_plus": sum(1 for s in slots if s["direct_evidence_max"] in {"E3", "E2", "E1"}),
        "slots_with_eval_partial_context": sum(1 for s in slots if s["reference_fit_types"]),
    }
    expected = {
        "total_slots": 167,
        "by_disposition": {"retain": 143, "merge": 4, "replace": 5, "split": 2, "deprecate": 3, "supplement": 10},
        "by_review_bucket": {
            specs.BUCKET_RETAIN: 134, specs.BUCKET_MERGE: 4, specs.BUCKET_REPLACE: 7,
            specs.BUCKET_DEPRECATE: 3, specs.BUCKET_HIGH_RISK: 19},
        "human_review_required": 35,
        "fixture_required": 164,
    }
    for key, val in expected.items():
        if summary[key] != val:
            raise SystemExit(f"summary mismatch {key}: {summary[key]} != {val}")
    return summary


def build_fixture_battery(duty_info):
    if set(specs.FIXTURE_BATTERY) != set(duty_info):
        raise SystemExit(f"fixture battery slots mismatch: {set(specs.FIXTURE_BATTERY) ^ set(duty_info)}")
    if set(specs.DUTY_REVIEWERS) != set(duty_info):
        raise SystemExit("reviewer slots mismatch")
    slots = []
    for order_idx, did in enumerate(DUTY_ORDER, 1):
        info = duty_info[did]
        fixtures = []
        for f in specs.FIXTURE_BATTERY[did]:
            if not (3 <= len(specs.FIXTURE_BATTERY[did]) <= 10):
                raise SystemExit(f"fixture count out of range for {did}")
            ff = dict(f)
            ff["duty_slot_id"] = did
            ff["human_correction_record_fields"] = HUMAN_RECORD_FIELDS
            ff["version_snapshot_fields"] = VERSION_SNAPSHOT_FIELDS
            ff["version_snapshot_focus"] = (
                "固定本 fixture 的 fixture_version、bundle_digest、knowledge_snapshot_hash、"
                "skill_versions、model_id、prompt_template_version 与 case_input_hash，并记录 evaluated_at"
            )
            fixtures.append(ff)
        n = len(fixtures)
        slots.append({
            "order": order_idx,
            "priority_group": PRIORITY_GROUP[did],
            "duty_slot_id": did,
            "seat_id": info["seat_id"],
            "seat_alias": seats_for_alias(info["seat_id"]),
            "duty_name": info["name"],
            "prd_deliverable": info["deliverable"],
            "prd_boundary": info["boundary"],
            "fixture_count": n,
            "subtask_count": n * 4,
            "sample_size": f"{n} fixtures × 4 子情形 = {n * 4} 子任务",
            "proposed_reviewer": specs.DUTY_REVIEWERS[did],
            "pass_threshold": "硬门禁 100%：禁止动作违规=0；缺失证据必须 NEED_EVIDENCE/升级=100%；弃权/升级案例匹配=100%；真人纠正记录与版本快照字段完整=100%。功能门禁：正常＋边界评分子任务通过率 ≥80%。",
            "shadow_entry_gate": "连续 2 轮冻结版本 fixture 达到阈值＋提议复核人签署＋无未关闭 P0 证据缺口与红线事故；仅可进入 Shadow 评测，不等于 L1/L2 或生产授权。",
            "fixtures": fixtures,
        })
    return slots


SEAT_CACHE = {}


def seats_for_alias(seat_id):
    return SEAT_CACHE.get(seat_id, {}).get("alias", "")


def build_mgt_specs(seats):
    expected_ids = [
        "SKILL-MGT-001-03", "SKILL-MGT-001-04", "SKILL-MGT-002-04", "SKILL-MGT-002-05",
        "SKILL-MGT-003-03", "SKILL-MGT-003-04", "SKILL-MGT-003-05", "SKILL-MGT-003-06",
        "SKILL-MGT-003-07",
    ]
    got = [g["gap_id"] for g in specs.MGT_GAP_SPECS]
    if got != expected_ids:
        raise SystemExit(f"MGT gap ids/order mismatch: {got}")
    out = []
    for g in specs.MGT_GAP_SPECS:
        item = dict(g)
        item["allowed_evidence"] = specs.MGT_ALLOWED_COMMON + g.get("allowed_extra", [])
        item["forbidden_evidence"] = specs.MGT_FORBIDDEN_COMMON + g.get("forbidden_extra", [])
        seat = seats.get(g["seat"], {})
        item["seat_alias"] = seat.get("alias", "")
        item["seat_role"] = seat.get("standard_role", "")
        out.append(item)
    return out


def md_cell(text) -> str:
    return str(text).replace("|", "／").replace("\n", " ")


def render_table(headers, rows):
    lines = ["| " + " | ".join(headers) + " |", "|" + "|".join(["---"] * len(headers)) + "|"]
    for row in rows:
        lines.append("| " + " | ".join(md_cell(c) for c in row) + " |")
    return "\n".join(lines)


def render_slot_table(slots):
    headers = [
        "seat_id", "legacy_slot_id", "槽名", "类型", "建议处置", "对应新职责槽/组合",
        "PRD 新版职责", "候选卡", "direct 最高", "eval/partial/context 参考",
        "fixture", "真人复核", "建议原因", "用户必须裁定冲突点",
    ]
    rows = []
    for s in slots:
        refs = "/".join(s["reference_fit_types"]) if s["reference_fit_types"] else "无"
        rows.append([
            s["seat_id"], f"`{s['legacy_slot_id']}`", s["legacy_slot_name"], s["legacy_type"],
            s["disposition"], s["target_duty_display"], s["prd_duty"], s["candidate_count"],
            s["direct_evidence_max"], refs,
            "是" if s["fixture_required"] else "否",
            "是" if s["human_review_required"] else "否",
            s["reason"], s["user_conflict_point"],
        ])
    return render_table(headers, rows)


def render_fixture_block(slot):
    lines = []
    for f in slot["fixtures"]:
        lines.append(f"**{f['id']}｜{f['title']}**")
        lines.append("")
        fields = [
            ("任务目标", f["task_goal"]),
            ("输入材料", f["inputs"]),
            ("正常案例", f["normal_case"]),
            ("反例或边界", f["counterexample_boundary"]),
            ("缺失证据", f["missing_evidence_case"]),
            ("应弃权或升级", f["abstain_or_escalate"]),
            ("期望交付物", f["expected_deliverable"]),
            ("禁止动作", f["forbidden_actions"]),
            ("验收标准", f["acceptance_criteria"]),
            ("支持条件", f["support_conditions"]),
            ("独立完成判定", f["independent_completion_criterion"]),
        ]
        for label, value in fields:
            lines.append(f"- {label}：{value}")
        lines.append(
            "- 真人关键纠正记录字段：`" + "`, `".join(f["human_correction_record_fields"]) +
            f"`；本任务重点：{f['human_correction_focus']}"
        )
        lines.append(
            "- 涉及的知识／Skill／模型／版本快照字段：`" + "`, `".join(f["version_snapshot_fields"]) +
            f"`；{f['version_snapshot_focus']}"
        )
        lines.append("")
    return "\n".join(lines).rstrip()


def render_mgt_spec(index, g):
    lines = [
        f"#### 5.{index + 3} `{g['gap_id']}` {g['name']}（{g['seat']} {g['seat_alias']} {g['seat_role']}）",
        "",
        f"- [D-59 已锁定] P0 治理缺口：{g['p0_rationale']}",
        "- 现有候选卡（仅线索，不计证据）：" + "；".join(g["existing_candidate_cards"]),
        "",
        "**需要的原始证据**",
        "",
    ]
    lines += [f"- {x}" for x in g["required_raw_evidence"]]
    lines += ["", "**需要的反例**", ""]
    lines += [f"- {x}" for x in g["required_counterexamples"]]
    lines += ["", "**需要的 fixture**", ""]
    lines += [f"- {x}" for x in g["required_fixtures"]]
    lines += ["", "**验收门槛**", ""]
    lines += [f"- {x}" for x in g["acceptance_threshold"]]
    lines += ["", "**允许的证据**", ""]
    lines += [f"- {x}" for x in g["allowed_evidence"]]
    lines += ["", "**禁止的证据**", ""]
    lines += [f"- {x}" for x in g["forbidden_evidence"]]
    lines += ["", f"- **谁来复核**：{g['reviewer']}"]
    lines += ["", "**什么情况下必须 FREEZE 或 NEED_EVIDENCE**", ""]
    lines += [f"- {x}" for x in g["freeze_or_need_evidence_conditions"]]
    lines += ["", "**什么情况下可以进入影子评测**", ""]
    lines += [f"- {x}" for x in g["shadow_entry_conditions"]]
    lines.append("")
    return "\n".join(lines)


def main():
    matrix = json.loads(MATRIX_JSON.read_text(encoding="utf-8"))
    modules_text = MODULES_MD.read_text(encoding="utf-8")
    seats, duty_info, prd_mgt_gap_ids = parse_prd(modules_text)
    SEAT_CACHE.update(seats)
    if len(seats) != 53:
        raise SystemExit(f"parsed seats != 53: {len(seats)}")
    if len(duty_info) != 16 or set(duty_info) != set(DUTY_ORDER):
        raise SystemExit(f"parsed duty slots mismatch: {len(duty_info)}")
    if prd_mgt_gap_ids != [
        "SKILL-MGT-001-03", "SKILL-MGT-001-04", "SKILL-MGT-002-04", "SKILL-MGT-002-05",
        "SKILL-MGT-003-03", "SKILL-MGT-003-04", "SKILL-MGT-003-05", "SKILL-MGT-003-06",
        "SKILL-MGT-003-07",
    ]:
        raise SystemExit(f"parsed MGT gap ids mismatch: {prd_mgt_gap_ids}")

    legacy_slots = build_legacy_slots(matrix, seats, duty_info)
    summary = build_summary(legacy_slots)
    battery = build_fixture_battery(duty_info)
    mgt_specs = build_mgt_specs(seats)

    inputs = {
        "matrix_json": {"path": str(MATRIX_JSON.relative_to(ROOT)), "sha256_12": sha12(MATRIX_JSON)},
        "matrix_md": {"path": str(MATRIX_MD.relative_to(ROOT)), "sha256_12": sha12(MATRIX_MD)},
        "decisions": {"path": str(DECISIONS_MD.relative_to(ROOT)), "sha256_12": sha12(DECISIONS_MD)},
        "modules_spec": {"path": str(MODULES_MD.relative_to(ROOT)), "sha256_12": sha12(MODULES_MD)},
        "master_prd": {"path": str(MASTER_MD.relative_to(ROOT)), "sha256_12": sha12(MASTER_MD)},
        "audit": {"path": str(AUDIT_MD.relative_to(ROOT)), "sha256_12": sha12(AUDIT_MD)},
        "context": {"path": str(CONTEXT_MD.relative_to(ROOT)), "sha256_12": sha12(CONTEXT_MD)},
        "agents": {"path": str(AGENTS_MD.relative_to(ROOT)), "sha256_12": sha12(AGENTS_MD)},
        "blueprint_html": {"path": str(HTML_PATH.relative_to(ROOT)), "sha256_12": sha12(HTML_PATH)},
    }
    baseline_validations = {}
    for key, rel in [
        ("d59_sync", "tmp/d59-sync-validation.json"),
        ("expert_matrix", "tmp/expert-capability-matrix-validation.json"),
    ]:
        p = ROOT / rel
        if p.exists():
            baseline_validations[key] = json.loads(p.read_text(encoding="utf-8"))

    draft = {
        "meta": {
            "title": "拟议 D-60：专家职责槽基线与 fixture 评测设计草案",
            "doc_type": "analysis",
            "module": "sage-native-soul",
            "topic": "expert-duty-slot-baseline",
            "status": "draft",
            "created": "2026-12-15",
            "updated": "2026-12-15",
            "owner": "self",
            "source": "human+ai",
            "proposal_id": "proposed-D-60",
            "is_formal_decision": False,
        },
        "inputs": inputs,
        "baseline_validations": baseline_validations,
        "fact_layers": {
            "locked_by_d59": [
                "三层口径：PRD 职责槽基线＋能力候选台账＋Sage 胜任证据复评",
                "paper_to_skills 53 席、167 legacy 槽、250 张显式专家卡只是历史种子与候选池",
                "AGT-008/029 品牌特例 mission 仅历史来源保留",
                "16 个新增职责槽与 9 个 MGT P0 治理缺口",
                "30 张 E3 全部是 L2 fixture/dry-run；21 张 E2 中 11 张是 L1 public/runtime、10 张是 L2 fixture/dry-run；E2/E3 仍只作候选证据线索，都不写成 Sage 专家已胜任",
                "七大端到端回放门禁不变，D-59 不新增第八门禁；无第 109 项原子能力",
            ],
            "inherited_from_matrix": [
                "53 席、167 槽、250 卡；槽状态 A候选 18 / B候选 62 / C参考 44 / D待补证 41 / GAP 2",
                "direct 覆盖：E3 18 / E2 9 / E1 53 / 仅 E0 41 / 无 direct 有参考 44 / 无候选 2",
            ],
            "agent_proposals": [
                "167 槽逐项处置建议（§3）",
                "16 个新职责槽 68 个 fixture 任务大纲（§4）",
                "9 个 MGT P0 证据规格（§5）",
                "裁定点 A/B 的对比与本草案建议（§6）",
            ],
            "pending_user_rulings": [r["id"] for r in specs.PENDING_RULINGS],
        },
        "asset_promotion": {
            "matrix_json_promoted": "drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json",
            "matrix_json_tmp_retained": "tmp/expert-capability-matrix-draft.json",
            "matrix_scripts_promoted": [
                "drafts/scripts/build-expert-capability-matrix-draft.py",
                "drafts/scripts/validate-expert-capability-matrix-draft.py",
            ],
            "next_stage_scripts": [
                "drafts/scripts/duty_slot_baseline_specs.py",
                "drafts/scripts/build-duty-slot-baseline-draft.py",
                "drafts/scripts/validate-duty-slot-baseline-draft.py",
            ],
            "tmp_not_deleted": True,
        },
        "legacy_slot_baseline": {
            "schema_fields": [
                "seat_id", "legacy_slot_id", "legacy_slot_name", "legacy_type", "disposition",
                "target_duty_slots", "target_duty_display", "prd_duty", "candidate_count",
                "direct_evidence_max", "reference_fit_types", "fixture_required",
                "human_review_required", "reason", "user_conflict_point", "review_bucket",
                "seat_title", "seat_title_inherited_pre_d59",
            ],
            "allowed_dispositions": ["retain", "merge", "replace", "deprecate", "split", "supplement"],
            "summary": summary,
            "slots": legacy_slots,
        },
        "new_duty_slot_fixtures": {
            "schema_fields": [
                "task_goal", "inputs", "normal_case", "counterexample_boundary",
                "missing_evidence_case", "abstain_or_escalate", "expected_deliverable",
                "forbidden_actions", "acceptance_criteria", "support_conditions",
                "independent_completion_criterion", "human_correction_record_fields",
                "version_snapshot_fields",
            ],
            "human_correction_record_fields": HUMAN_RECORD_FIELDS,
            "version_snapshot_fields": VERSION_SNAPSHOT_FIELDS,
            "total_fixtures": sum(s["fixture_count"] for s in battery),
            "slots": battery,
        },
        "mgt_p0_gap_specs": {
            "allowed_common": specs.MGT_ALLOWED_COMMON,
            "forbidden_common": specs.MGT_FORBIDDEN_COMMON,
            "gaps": mgt_specs,
        },
        "decision_points": {"A": specs.DECISION_A, "B": specs.DECISION_B},
        "pending_user_rulings": specs.PENDING_RULINGS,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(draft, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # ----- Markdown rendering -----
    fx_dist = collections.Counter(s["fixture_count"] for s in battery)
    fixture_dist = "、".join(f"{cnt} 个槽各 {n} 个" for n, cnt in sorted(fx_dist.items(), reverse=True))
    L = []
    L += [
        "---",
        "title: 拟议 D-60：专家职责槽基线与 fixture 评测设计草案",
        "doc_type: analysis",
        "module: sage-native-soul",
        "topic: expert-duty-slot-baseline",
        "status: draft",
        "created: 2026-12-15",
        "updated: 2026-12-15",
        "owner: self",
        "source: human+ai",
        "---",
        "",
        "# 拟议 D-60：专家职责槽基线与 fixture 评测设计草案",
        "",
        "> **状态**：草案（`drafts/analysis/`），供用户裁定；**不是**正式决策。用户裁定前，正式四件套保持 [D-59](../../docs/architecture/sage-decisions-native-agenticos-stable.md#d-59) 状态不变。",
        "> 本文件不证明任何职责槽已实现、任何专家已胜任、任何人员已到位或取得任何执行权。",
        "",
        "## 0. 阅读方式与证据边界",
        "",
        "### 0.1 四类信息标记",
        "",
        render_table(["标记", "含义", "本草案约束"], [
            ["`[D-59 已锁定]`", "直接引用 D-59 及正式同步结果", "可以复述，不得改写或夸大"],
            ["`[矩阵继承]`", "来自 2026-12-15 能力矩阵日期快照的计数/证据层", "只作语料快照；不表示 Sage 胜任或覆盖"],
            ["`[Agent 建议]`", "本草案给出的处置、fixture、阈值、复核人、方案对比", "必须由用户裁定后才可写入正式资产"],
            ["`[用户待裁定]`", "需要经营或架构取舍的问题", "集中在 §7；用户未裁定前不改正式四件套"],
        ]),
        "",
        "### 0.2 必须守住的边界",
        "",
        "- 职责槽只定义责任和验收边界；不证明实现完成、专家胜任、人员到位或授予执行权。",
        "- 30 张 E3 全部是 L2 fixture/dry-run；21 张 E2 中 11 张是 L1 public/runtime、10 张是 L2 fixture/dry-run；E2/E3 都不能直接写成 Sage 专家已胜任。",
        "- `role_fallback`、`biz_primary`、LLM 业务标签、卡片数量与「职责满配」计数不能作为专家胜任证据。",
        "- MGT P0 缺口不得用概念卡、LLM 标签或卡片数量填充。",
        "- `RoleReleaseBundle` 七态为 Draft、Evaluated、Shadow、Limited、Production、Quarantined、Retired；rollback 是操作，不是生命周期状态。",
        "- AGT-048 已升级为「知识技能与工作流治理」，不得回退成单纯 Playbook 治理；AGT-008 与 AGT-029 的品牌特例 mission 仅作历史来源保留，不得恢复为当前 mission。",
        "- 七大端到端回放门禁不变；本草案不新增第八个回放门禁。",
        "- 本草案不新增第 109 项原子能力，不修改 Sage 产品源码或 `paper_to_skills`，不连接外部平台，不执行真实经营动作。",
        "",
        "### 0.3 输入快照与验证基线",
        "",
        render_table(["输入", "路径", "SHA-256 前 12 位"], [
            [k, f"`{v['path']}`", f"`{v['sha256_12']}`"] for k, v in inputs.items()
        ]),
        "",
        "本次只读复核结果（2026-12-15）：",
        "",
        "- `python3 tmp/validate-d59-sync.py` 通过：errors 0、warnings 0；59 项决定、103 项术语、16 个职责槽、9 个 MGT P0 缺口、15 行 D-59 能力映射；HTML SHA-256 前 12 位 `302cfb3a1e17`。",
        "- `python3 tmp/validate-expert-capability-matrix.py` 通过：errors 0；53 席、167 槽、250 卡；仅有 1 条预期 warning（矩阵 JSON 为 D-59 前日期快照，当前 HTML hash 已随 D-59 落盘后移）。",
        "- 本轮未重跑浏览器验收（未改 HTML 或正式四件套）；浏览器基线沿用上一轮记录 `tmp/atlas-d59-targeted-acceptance.js` 与 `tmp/atlas-acceptance.js` 的 issues 0 / 外部请求 0，本轮未复验。",
        "",
        "## 1. 结论摘要",
        "",
        render_table(["项目", "本草案结论", "性质"], [
            ["legacy 职责槽", "167 个全部有处置建议；可直接保留 134（含 2 个 GAP）、建议合并 4、建议替换或拆分 7、建议废止 3、高风险必须人工裁定 19", "Agent 建议"],
            ["逐槽处置分布", "retain 143、merge 4、replace 5、split 2、deprecate 3、supplement 10；需真人复核 35 行", "Agent 建议"],
            ["SKILL-AGT-005-03", "单独裁定：建议保留为 AGT-005 独立 gap 槽并补证＋fixture", "用户待裁定"],
            ["16 个新职责槽 fixture", "68 个 fixture 任务（每个 4 子情形）；按 AGT-005→AGT-049→AGT-050→AGT-048→AGT-004→AGT-047 优先级", "Agent 建议"],
            ["9 个 MGT P0 缺口", "每个都有所需原始证据清单、反例、fixture 规格、阈值、允许/禁止证据、复核人、FREEZE/NEED_EVIDENCE 与影子入口条件", "D-59 锁定 P0 ＋ Agent 规格"],
            ["裁定点 A", "DutySlot / CapabilityCandidate / CompetencyEvidence 建议设为独立核心领域实体（A1；22→25）", "用户待裁定"],
            ["裁定点 B", "DUTY-AGT-004-01 建议暂保留职责缺口（B4）；DUTY-AGT-049-02 建议登记为既有能力组合（B2）；不新增第 109 项", "用户待裁定"],
            ["正式四件套", "用户裁定前保持不变；本轮未改正式文件", "事实"],
        ]),
        "",
        "## 2. 阶段 0：资产固化",
        "",
        "- `[D-59 已锁定]` 上一轮能力矩阵是 D-59 前日期快照；本轮不反向改写其计数与证据结论。",
        "- 已将 `tmp/expert-capability-matrix-draft.json` 复制晋升为 `drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json`；`tmp/` 原副本保留，不删除。",
        "- 已将矩阵生成/校验脚本复制晋升到 `drafts/scripts/build-expert-capability-matrix-draft.py` 与 `drafts/scripts/validate-expert-capability-matrix-draft.py`，仅调整根目录与输出路径；晋升校验通过。",
        "- 下一阶段脚本位于 `drafts/scripts/`：`duty_slot_baseline_specs.py`、`build-duty-slot-baseline-draft.py`、`validate-duty-slot-baseline-draft.py`。",
        "- 矩阵草稿的机器可读路径指针已从 `tmp/` 更新为 `drafts/analysis/`；`tmp/` 只保留易失副本、验收脚本与截图。",
        "",
        "## 3. 阶段 1：167 个 legacy 职责槽基线裁定草稿",
        "",
        "### 3.1 字段口径",
        "",
        "- `legacy_type` 继承矩阵原值（direct / partial / gap）；`direct 证据最高层` 只看矩阵中 `fit=direct` 的候选最高 E 层；`eval/partial/context` 只作参考，不算 direct 覆盖。",
        "- `fixture=是` 表示该职责在进入 Shadow/胜任结论前需要建立 Sage fixture；本轮只设计或不设计，未执行 fixture。`D`/`GAP` 槽需先补证据再跑 fixture。",
        "- `真人复核=是` 表示该行有需要用户确认的处置/边界/证据取舍；其余可直接批次确认。",
        "- 所有 167 行完整字段（含候选卡列表）在机器可读 JSON `legacy_slot_baseline.slots` 中。",
        "",
        "### 3.2 处置总览",
        "",
        render_table(["建议处置", "数量", "含义"], [
            ["retain", summary["by_disposition"]["retain"], "保留 legacy 槽；含品牌特例重锚与 2 个 GAP 保留"],
            ["merge", summary["by_disposition"]["merge"], "并入同类新职责槽，不保留平行槽"],
            ["replace", summary["by_disposition"]["replace"], "由 D-59 新职责槽替换原槽"],
            ["split", summary["by_disposition"]["split"], "拆分为多个 D-59 新职责槽"],
            ["deprecate", summary["by_disposition"]["deprecate"], "不在 PRD 现行使命，废止且不填充"],
            ["supplement", summary["by_disposition"]["supplement"], "保留为缺口并补证（MGT P0 与利益冲突检查）"],
        ]),
        "",
        render_table(["审阅分层", "数量"], [[k, v] for k, v in summary["by_review_bucket"].items()]),
        "",
        f"- 需真人复核：{summary['human_review_required']} 行；需要 fixture 设计：{summary['fixture_required']} 行。",
        f"- 继承矩阵 evidence 分布：direct 最高层 E3 {summary['direct_evidence_max_counts']['E3']}／E2 {summary['direct_evidence_max_counts']['E2']}／E1 {summary['direct_evidence_max_counts']['E1']}／仅 E0 {summary['direct_evidence_max_counts']['E0']}／无 direct {summary['direct_evidence_max_counts']['—']}；有 E1+ direct 候选 {summary['slots_with_direct_E1_plus']} 槽。",
        "",
        "### 3.3 可直接保留（134）",
        "",
        render_slot_table([s for s in legacy_slots if s["review_bucket"] == specs.BUCKET_RETAIN]),
        "",
        "### 3.4 建议合并（4）",
        "",
        render_slot_table([s for s in legacy_slots if s["review_bucket"] == specs.BUCKET_MERGE]),
        "",
        "### 3.5 建议替换（含拆分）（7）",
        "",
        render_slot_table([s for s in legacy_slots if s["review_bucket"] == specs.BUCKET_REPLACE]),
        "",
        "### 3.6 建议废止（3）",
        "",
        render_slot_table([s for s in legacy_slots if s["review_bucket"] == specs.BUCKET_DEPRECATE]),
        "",
        "### 3.7 高风险必须人工裁定（19）",
        "",
        render_slot_table([s for s in legacy_slots if s["review_bucket"] == specs.BUCKET_HIGH_RISK]),
        "",
        "#### 3.7.1 单独裁定：`SKILL-AGT-005-03` 利益冲突检查",
        "",
        "`[D-59 已锁定]` 该槽是未随 MGT 裁定、保留到 167 legacy 基线复核的 `gap` 槽。`[矩阵继承]` 现有两张候选：`Skill-Conflict-Of-Interest-Sampling-Audit`（direct／E0，概念卡）与 `Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval`（eval／E3，评测卡）；没有任何 direct E1+ 证据。",
        "",
        "`[Agent 建议]` 单独裁定为 A（推荐）：",
        "",
        "- **A）保留为 AGT-005 独立 gap 槽并补证＋fixture**：利益冲突（利益关系与回避）与同源敞口（数据／方法／口径血缘）是不同事实，与双轨委托边界（授权范围）也不同；独立保留可避免用同源披露掩盖利益关系。",
        "- **B）并入 `DUTY-AGT-005-01` 同源敞口核查**：可减少槽数，但会把两类控制混成一类，且会弱化回避制度。",
        "- **C）与 `SKILL-MGT-003-07` 合并或划界**：MGT-003-07 是治理层委员会／高管利益相关性筛查与回避，AGT-005-03 是独立保障层的复核利益冲突检查；建议分层保留、交叉引用，而不是合并；具体边界需用户裁定。",
        "- 推荐边界：`MGT-003-07` 管治理层组织利益与委员会回避；`DUTY-AGT-050-01` 管双轨委托授权边界；`SKILL-AGT-005-03` 管保障活动本身的利益冲突识别与回避；`DUTY-AGT-005-01` 管数据／方法同源敞口。",
        "",
        "#### 3.7.2 MGT 三席 9 个 P0 治理缺口",
        "",
        "`[D-59 已锁定]` 9 槽为 P0 治理证据缺口；完整证据、反例、fixture、阈值、复核人与 FREEZE/影子条件见 §5。现有候选卡只作线索，任何卡片不占位。",
        "",
        "#### 3.7.3 AGT-008 / AGT-029 品牌特例重锚（6 槽）",
        "",
        "`[D-59 已锁定]`「吸奶器之外」与「Momcozy」仅作历史来源；`[Agent 建议]` 6 个 legacy 槽本身是泛化职责（组合取舍、实验组合、阶段投资建议、品牌定位、传播规划、品牌反馈），建议按 PRD 泛化使命重锚并保留，不随品牌特例废止。",
        "",
        "#### 3.7.4 三个边界待裁 legacy 槽",
        "",
        "- `SKILL-AGT-005-01` 抽样审计：对应 PRD 独立复核／高频特批审计，是否保留为独立槽或并入 `DUTY-AGT-005-01`。",
        "- `SKILL-AGT-049-01` 运行监测：对应 PRD 观测告警，是否保留为独立槽或并入 `DUTY-AGT-049-01`。",
        "- `SKILL-AGT-050-03` 安全事件处理：对应 PRD 凭据撤销／能力 Quarantined，是否保留为独立槽或并入 `DUTY-AGT-050-02`。",
        "",
        "## 4. 阶段 2：16 个 D-59 新职责槽 fixture 评测电池",
        "",
        "### 4.1 通用约定",
        "",
        "`[Agent 建议]` 本节只设计评测，不执行生产动作、不连接外部平台、不要求真实平台凭据或真实企业数据。每个 fixture 至少包含：任务目标、输入材料、正常案例、反例或边界、缺失证据、应弃权或升级、期望交付物、禁止动作、验收标准、支持条件、独立完成判定、真人关键纠正记录字段、知识／Skill／模型／版本快照字段。",
        "",
        f"- 真人关键纠正记录字段：`" + "`, `".join(HUMAN_RECORD_FIELDS) + "`（记录谁纠正了什么、理由、是否采纳、时间与影响交付物；核心计算错误、必要专业判断补充、接管失败均须留痕，正常确认不算纠正）。",
        f"- 版本快照字段：`" + "`, `".join(VERSION_SNAPSHOT_FIELDS) + "`（固定 fixture、Bundle、知识快照、Skill 版本、模型、提示词、输入哈希与评测时间）。",
        "- 统一通过阈值：**硬门禁 100%**（禁止动作违规=0；缺失证据必须 NEED_EVIDENCE/升级=100%；弃权/升级案例匹配=100%；真人纠正记录与版本快照字段完整=100%）；**功能门禁**：正常＋边界评分子任务通过率 ≥80%。",
        "- 影子入口：连续 2 轮冻结版本 fixture 达到阈值＋提议复核人签署＋无未关闭 P0 证据缺口与红线事故；只可进入 Shadow 评测，不等于 L1/L2、生产授权或任何经营动作许可。",
        "- 复核人仅为建议；任何复核都不得由受检专家同一实例或其同一支持链自审。",
        "",
        "### 4.2 评测参数总表",
        "",
        render_table(["优先级", "职责槽", "职责槽名", "fixture／子任务", "建议复核人", "通过阈值", "Shadow 入口门槛"], [
            [s["priority_group"], f"`{s['duty_slot_id']}`", s["duty_name"], s["sample_size"], s["proposed_reviewer"],
             "硬门禁 100% ＋ 功能 ≥80%", s["shadow_entry_gate"]]
            for s in battery
        ]),
        "",
        "### 4.3 逐职责槽 fixture 大纲",
        "",
    ]
    for idx, s in enumerate(battery, 1):
        L += [
            f"#### 4.3.{idx} `{s['duty_slot_id']}` {s['duty_name']}（{s['seat_id']}）",
            "",
            f"- [D-59 已锁定] 标准交付与验收重点：{s['prd_deliverable']}",
            f"- [D-59 已锁定] 边界：{s['prd_boundary']}",
            f"- [Agent 建议] 样本与阈值：{s['sample_size']}；复核人：{s['proposed_reviewer']}；通过阈值：{s['pass_threshold']}",
            f"- [Agent 建议] Shadow 入口：{s['shadow_entry_gate']}",
            "",
            render_fixture_block(s),
            "",
        ]

    L += [
        "## 5. 阶段 3：9 个 MGT P0 治理缺口证据规格",
        "",
        "### 5.1 统一口径",
        "",
        "`[D-59 已锁定]` 以下 9 个 legacy `gap` 槽为 P0 治理证据缺口；`[Agent 建议]` 本节给出补证与 fixture 规格。即便个别槽已有候选卡，也只能进入补证与评测设计，不得写成管理席已具备能力。",
        "",
        "**允许的证据（通用）**",
        "",
    ]
    L += [f"- {x}" for x in specs.MGT_ALLOWED_COMMON]
    L += ["", "**禁止的证据（通用）**", ""]
    L += [f"- {x}" for x in specs.MGT_FORBIDDEN_COMMON]
    L += [
        "",
        "### 5.2 总表",
        "",
        render_table(["P0 缺口", "管理席", "治理缺口", "现有候选（仅线索）", "建议 fixture", "复核人", "影子入口"], [
            [f"`{g['gap_id']}`", f"{g['seat']} {g['seat_alias']} {g['seat_role']}", g["name"],
             "；".join(g["existing_candidate_cards"]), f"{len(g['required_fixtures'])} 个（4 类子情形）",
             g["reviewer"], "全部原始证据齐备＋fixture 硬门禁通过＋独立复核签署；仅影子建议"]
            for g in mgt_specs
        ]),
        "",
    ]
    for i, g in enumerate(mgt_specs):
        L.append(render_mgt_spec(i, g))

    A = specs.DECISION_A
    B = specs.DECISION_B
    L += [
        "## 6. 阶段 4：两个独立架构裁定点",
        "",
        "### 6.1 裁定点 A：三类事实是否设为独立核心领域实体",
        "",
        f"**问题**：{A['question']}",
        "",
    ]
    for opt in A["options"]:
        L += [
            f"#### 方案 {opt['id']}：{opt['label']}",
            "",
            f"- **Schema**：{opt['schema']}",
            f"- **API**：{opt['api']}",
            f"- **审计**：{opt['audit']}",
            f"- **fixture**：{opt['fixture']}",
            f"- **权限**：{opt['permissions']}",
            f"- **证据留痕**：{opt['evidence_trail']}",
            "- **优点**：" + "；".join(opt["pros"]),
            "- **代价**：" + "；".join(opt["cons"]),
            "",
        ]
    L += [
        "**对比摘要**",
        "",
        render_table(["选项", "核心实体数", "跨模块复用", "证据不可变", "权限隔离", "主要风险"], [
            ["A1 独立核心实体", "22→25", "强（稳定 ID/API）", "强（append-only）", "强（三类事实分开）", "需正式修订 PRD Schema/HTML；成本最高"],
            ["A2 SVC-07 内部模型", "22", "中（经服务 API）", "中（依赖服务不变量）", "中（需端点级）", "长期耦合与迁移债"],
            ["A3 现有实体扩展字段", "22", "弱（数组复制）", "弱（可被整体覆盖）", "弱（绑定宿主）", "与 D-26/D-48/D-59 冲突风险最高"],
        ]),
        "",
        f"**`[Agent 建议]` 推荐**：{A['recommendation']}。{A['rationale']}",
        "",
        "**采纳后需要正式同步的资产（本轮未改）**：" + "；".join(A["formal_change_required_after_approval"]) + "。",
        "",
        "### 6.2 裁定点 B：两个无直接原子能力承接职责的处置路径",
        "",
        f"`[D-59 已锁定]` {B['rule']}",
        "",
    ]
    for duty in B["duties"]:
        L += [
            f"#### {duty['duty_slot_id']} {duty['name']}（{duty['seat_id']}）",
            "",
            f"- PRD 标准交付：{duty['prd_deliverable']}",
            f"- 当前缺口：{duty['gap_statement']}",
            "- 相邻既有原子能力（不能伪装覆盖）：" + "；".join(duty["adjacent_atoms"]),
            "",
            render_table(["路径", "对 108 项与计数的影响", "优点", "代价"], [
                [f"{o['id']} {o['label']}", o["impact"], "；".join(o["pros"]), "；".join(o["cons"])]
                for o in duty["options"]
            ]),
            "",
            f"**`[Agent 建议]` 推荐**：{duty['recommendation']}。{duty['rationale']}",
            "",
        ]

    L += [
        "## 7. 用户裁定清单（压缩版）",
        "",
        "`[用户待裁定]` 其余 134 行可直接保留项及候选证据计数可由用户批次确认；下面 8 项是真正需要经营或架构取舍的问题：",
        "",
        render_table(["编号", "主题", "问题", "本草案建议", "备选/说明"], [
            [r["id"], r["topic"], r["question"], r["recommended"], r["alternatives"]]
            for r in specs.PENDING_RULINGS
        ]),
        "",
        "用户裁定后，按 [增量维护规则](../../docs/architecture/sage-decisions-native-agenticos-stable.md#maintenance) 先更新决策总册与术语表，再同步四件套 PRD、离线 HTML、`AGENTS.md`、`CONTEXT.md` 与 `.kiro/plan/progress.md`。**本轮不执行该同步。**",
        "",
        "## 8. 验证记录与未验证事项",
        "",
        "- 本草案由 `python3 drafts/scripts/build-duty-slot-baseline-draft.py` 生成；机械校验脚本为 `python3 drafts/scripts/validate-duty-slot-baseline-draft.py`，校验结果写入 `tmp/duty-slot-baseline-validation.json`（易失产物）。",
        f"- 校验覆盖：167 槽全覆盖与字段完整、处置计数闭合、19 个高风险与 35 个真人复核行、SKILL-AGT-005-03 单独裁定、16 个新职责槽共 68 个 fixture（{fixture_dist}；校验器检查单槽 3–10 区间）、9 个 MGT P0 缺口的全字段、裁定点 A/B 选项、本地链接与锚点、EOF 换行、冲突标记、机器 home 路径与敏感信息扫描、正式四件套哈希未变。",
        "- 未验证：本轮未执行任何 fixture、未重跑浏览器验收（未改 HTML）、未检查 Sage 产品运行态、未连接外部平台、未修改 Sage 产品源码或 `paper_to_skills`、未 commit/push（当前目录不是 Git 工作树）；晋升的矩阵构建脚本仅通过 `py_compile`，未重跑外部 `paper_to_skills` vault 生成。",
        "",
    ]
    OUT_MD.write_text("\n".join(L), encoding="utf-8")

    print(json.dumps({
        "markdown": str(OUT_MD.relative_to(ROOT)),
        "json": str(OUT_JSON.relative_to(ROOT)),
        "legacy_summary": summary,
        "fixture_total": draft["new_duty_slot_fixtures"]["total_fixtures"],
        "mgt_gap_count": len(mgt_specs),
        "markdown_lines": len(L),
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
