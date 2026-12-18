#!/usr/bin/env python3
"""Machine checks for the proposed D-60 duty-slot baseline draft."""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MD_PATH = ROOT / "drafts/analysis/analysis-duty-slot-baseline-draft-20261215.md"
JSON_PATH = ROOT / "drafts/analysis/analysis-duty-slot-baseline-draft-20261215.json"
MATRIX_JSON = ROOT / "drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json"
MATRIX_TMP_JSON = ROOT / "tmp/expert-capability-matrix-draft.json"
OUT_RESULT = ROOT / "tmp/duty-slot-baseline-validation.json"

DUTY_IDS = [
    "DUTY-AGT-004-01", "DUTY-AGT-004-02", "DUTY-AGT-004-03", "DUTY-AGT-004-04",
    "DUTY-AGT-005-01", "DUTY-AGT-005-02", "DUTY-AGT-047-01", "DUTY-AGT-047-02",
    "DUTY-AGT-048-01", "DUTY-AGT-048-02", "DUTY-AGT-048-03", "DUTY-AGT-048-04",
    "DUTY-AGT-049-01", "DUTY-AGT-049-02", "DUTY-AGT-050-01", "DUTY-AGT-050-02",
]
DUTY_ORDER = [
    "DUTY-AGT-005-01", "DUTY-AGT-005-02",
    "DUTY-AGT-049-01", "DUTY-AGT-049-02",
    "DUTY-AGT-050-01", "DUTY-AGT-050-02",
    "DUTY-AGT-048-01", "DUTY-AGT-048-02", "DUTY-AGT-048-03", "DUTY-AGT-048-04",
    "DUTY-AGT-004-01", "DUTY-AGT-004-02", "DUTY-AGT-004-03", "DUTY-AGT-004-04",
    "DUTY-AGT-047-01", "DUTY-AGT-047-02",
]
MGT_GAP_IDS = [
    "SKILL-MGT-001-03", "SKILL-MGT-001-04", "SKILL-MGT-002-04", "SKILL-MGT-002-05",
    "SKILL-MGT-003-03", "SKILL-MGT-003-04", "SKILL-MGT-003-05", "SKILL-MGT-003-06",
    "SKILL-MGT-003-07",
]
HIGH_RISK_EXTRA = [
    "SKILL-AGT-005-01", "SKILL-AGT-005-03", "SKILL-AGT-008-01", "SKILL-AGT-008-02",
    "SKILL-AGT-008-03", "SKILL-AGT-029-01", "SKILL-AGT-029-02", "SKILL-AGT-029-03",
    "SKILL-AGT-049-01", "SKILL-AGT-050-03",
]
HUMAN_RECORD_FIELDS = [
    "correction_id", "human_role", "task_id", "field_path", "original_claim",
    "corrected_claim", "reason", "accepted", "corrected_at", "impacted_artifacts",
]
VERSION_SNAPSHOT_FIELDS = [
    "fixture_version", "duty_slot_id", "bundle_digest", "knowledge_snapshot_hash",
    "skill_versions", "model_id", "prompt_template_version", "case_input_hash",
    "evaluated_at",
]
REQUIRED_SLOT_FIELDS = [
    "seat_id", "legacy_slot_id", "legacy_slot_name", "legacy_type", "disposition",
    "target_duty_slots", "target_duty_display", "prd_duty", "candidate_count",
    "direct_evidence_max", "reference_fit_types", "fixture_required",
    "human_review_required", "reason", "user_conflict_point", "review_bucket",
]
REQUIRED_FIXTURE_FIELDS = [
    "id", "title", "task_goal", "inputs", "normal_case", "counterexample_boundary",
    "missing_evidence_case", "abstain_or_escalate", "expected_deliverable",
    "forbidden_actions", "acceptance_criteria", "support_conditions",
    "independent_completion_criterion", "human_correction_focus",
    "human_correction_record_fields", "version_snapshot_fields", "version_snapshot_focus",
]
REQUIRED_MGT_FIELDS = [
    "gap_id", "seat", "name", "p0_rationale", "existing_candidate_cards",
    "required_raw_evidence", "required_counterexamples", "required_fixtures",
    "acceptance_threshold", "allowed_evidence", "forbidden_evidence", "reviewer",
    "freeze_or_need_evidence_conditions", "shadow_entry_conditions",
]


def fail(errors, msg):
    errors.append(msg)


def sha12(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def check_links(md_text: str, md_path: Path, errors, warnings):
    count = 0
    checked_anchors = 0
    for link in re.findall(r"\[[^\]]+\]\(([^)]+)\)", md_text):
        target = link.strip()
        if target.startswith(("http://", "https://", "mailto:")):
            continue
        count += 1
        if "#" in target:
            rel, anchor = target.split("#", 1)
        else:
            rel, anchor = target, ""
        if rel:
            resolved = (md_path.parent / rel).resolve()
        else:
            resolved = md_path.resolve()
        if not resolved.exists():
            fail(errors, f"broken local link: {link}")
            continue
        if anchor:
            checked_anchors += 1
            text = resolved.read_text(encoding="utf-8", errors="replace")
            if f'id="{anchor}"' not in text and f'id=\'{anchor}\'' not in text:
                fail(errors, f"broken anchor: {link}")
    return count, checked_anchors


def main() -> int:
    errors = []
    warnings = []
    md = MD_PATH.read_text(encoding="utf-8")
    data = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    matrix = json.loads(MATRIX_JSON.read_text(encoding="utf-8"))

    # Metadata and framing.
    if not md.startswith("---\n"):
        fail(errors, "markdown missing metadata header")
    header = md.split("---", 2)[1] if md.startswith("---") else ""
    for required in [
        "title: 拟议 D-60：专家职责槽基线与 fixture 评测设计草案",
        "doc_type: analysis", "module: sage-native-soul", "topic: expert-duty-slot-baseline",
        "status: draft", "created: 2026-12-15",
        "owner: self", "source: human+ai",
    ]:
        if required not in header:
            fail(errors, f"metadata missing: {required}")
    if "updated: 2026-12-18" not in header and "updated: 2026-12-15" not in header:
        fail(errors, "metadata missing valid updated date")
    for required in [
        "不是**正式决策", "用户裁定前，正式四件套", "30 张 E3 全部是 L2 fixture/dry-run",
        "role_fallback", "MGT P0 缺口不得用概念卡", "rollback 是操作，不是生命周期状态",
        "知识技能与工作流治理", "七大端到端回放门禁不变", "不新增第 109 项原子能力",
        "SKILL-AGT-005-03", "未验证",
    ]:
        if required not in md:
            fail(errors, f"required boundary statement missing: {required}")

    # Inputs and formal files unchanged.
    for key, meta in data["inputs"].items():
        p = ROOT / meta["path"]
        if not p.exists():
            alt = ROOT / "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"
            if key == "audit" and alt.exists():
                p = alt
            else:
                fail(errors, f"input missing: {meta['path']}")
                continue
        actual = sha12(p)
        if actual != meta["sha256_12"]:
            warnings.append(f"input drift after dated snapshot {key}: {actual} != {meta['sha256_12']}")
    for key in ["decisions", "modules_spec", "master_prd", "audit", "context", "agents", "blueprint_html"]:
        fp = ROOT / data["inputs"][key]["path"]
        if not fp.exists() and key == "audit":
            fp = ROOT / "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"
        if not fp.exists():
            fail(errors, f"input missing: {data['inputs'][key]['path']}")
        elif data["inputs"][key]["sha256_12"] != sha12(fp):
            warnings.append(f"formal file changed after dated snapshot: {key}")

    # Legacy slots.
    slots = data["legacy_slot_baseline"]["slots"]
    summary = data["legacy_slot_baseline"]["summary"]
    matrix_slots = {s["slot_id"]: s for s in matrix["slots"]}
    if len(slots) != 167:
        fail(errors, f"legacy slots count != 167: {len(slots)}")
    seen = set()
    for row in slots:
        sid = row.get("legacy_slot_id")
        if sid in seen:
            fail(errors, f"duplicate legacy slot {sid}")
        seen.add(sid)
        if sid not in matrix_slots:
            fail(errors, f"legacy slot not in matrix: {sid}")
            continue
        for f in REQUIRED_SLOT_FIELDS:
            if f not in row:
                fail(errors, f"slot {sid} missing field {f}")
            elif isinstance(row[f], str) and not row[f].strip() and f != "direct_evidence_max":
                fail(errors, f"slot {sid} empty field {f}")
        if row["disposition"] not in {"retain", "merge", "replace", "deprecate", "split", "supplement"}:
            fail(errors, f"slot {sid} invalid disposition {row['disposition']}")
        if row["legacy_type"] not in {"direct", "partial", "gap"}:
            fail(errors, f"slot {sid} invalid legacy_type {row['legacy_type']}")
        if row["direct_evidence_max"] not in {"E3", "E2", "E1", "E0", "—"}:
            fail(errors, f"slot {sid} invalid direct_evidence_max")
        if row.get("candidate_count") != len(matrix_slots[sid]["candidates"]):
            fail(errors, f"slot {sid} candidate_count mismatch")
        if row.get("candidate_count") != len(row.get("candidate_cards", [])):
            fail(errors, f"slot {sid} candidate_cards mismatch")
        if not isinstance(row.get("fixture_required"), bool) or not isinstance(row.get("human_review_required"), bool):
            fail(errors, f"slot {sid} boolean field type error")
        if row["disposition"] == "deprecate" and row["fixture_required"]:
            fail(errors, f"deprecated slot {sid} has fixture_required=true")
    if seen != set(matrix_slots):
        fail(errors, f"legacy slot coverage mismatch: missing {sorted(set(matrix_slots) - seen)[:5]}")
    if summary["total_slots"] != 167:
        fail(errors, "summary total_slots != 167")
    expected_disp = {"retain": 143, "merge": 4, "replace": 5, "split": 2, "deprecate": 3, "supplement": 10}
    if summary["by_disposition"] != expected_disp:
        fail(errors, f"disposition summary mismatch: {summary['by_disposition']}")
    expected_bucket = {"可直接保留": 134, "建议合并": 4, "建议替换（含拆分）": 7, "建议废止": 3, "高风险必须人工裁定": 19}
    if summary["by_review_bucket"] != expected_bucket:
        fail(errors, f"bucket summary mismatch: {summary['by_review_bucket']}")
    if summary["human_review_required"] != 35:
        fail(errors, f"human_review_required != 35: {summary['human_review_required']}")
    if summary["fixture_required"] != 164:
        fail(errors, f"fixture_required != 164: {summary['fixture_required']}")
    high_risk = {s["legacy_slot_id"] for s in slots if s["review_bucket"] == "高风险必须人工裁定"}
    if high_risk != set(MGT_GAP_IDS + HIGH_RISK_EXTRA):
        fail(errors, f"high-risk set mismatch: {sorted(high_risk ^ set(MGT_GAP_IDS + HIGH_RISK_EXTRA))}")
    for gid in MGT_GAP_IDS:
        row = next(s for s in slots if s["legacy_slot_id"] == gid)
        if row["disposition"] != "supplement" or row["review_bucket"] != "高风险必须人工裁定":
            fail(errors, f"MGT P0 gap {gid} wrong disposition/bucket")
    coi = next(s for s in slots if s["legacy_slot_id"] == "SKILL-AGT-005-03")
    if coi["legacy_type"] != "gap" or coi["disposition"] != "supplement" or coi["candidate_count"] != 2:
        fail(errors, "SKILL-AGT-005-03 baseline facts mismatch")
    if "单独裁定" not in coi["user_conflict_point"]:
        fail(errors, "SKILL-AGT-005-03 not marked separate ruling")
    human_review_ids = {s["legacy_slot_id"] for s in slots if s["human_review_required"]}
    if len(human_review_ids) != 35:
        fail(errors, f"human_review_required rows != 35: {len(human_review_ids)}")
    for sid in ["SKILL-AGT-014-02", "SKILL-AGT-027-03"]:
        row = next(s for s in slots if s["legacy_slot_id"] == sid)
        if row["candidate_count"] != 0 or row["status_inherited"] != "GAP" or row["disposition"] != "retain":
            fail(errors, f"GAP slot {sid} must remain retain/GAP with 0 candidates")
    for row in slots:
        if row["seat_id"].startswith("MGT-") and row["legacy_slot_id"] not in MGT_GAP_IDS:
            if "P0 治理缺口" in row["target_duty_display"]:
                fail(errors, f"non-P0 MGT slot {row['legacy_slot_id']} mislabeled as P0 gap")
    for row in slots:
        if row["seat_id"] == "AGT-048" and row["seat_title"] != "知识技能与工作流治理":
            fail(errors, f"AGT-048 slot {row['legacy_slot_id']} stale seat_title: {row['seat_title']}")

    # Fixture battery.
    fb = data["new_duty_slot_fixtures"]
    battery = fb["slots"]
    if len(battery) != 16:
        fail(errors, f"fixture slots != 16: {len(battery)}")
    if [s["duty_slot_id"] for s in battery] != DUTY_ORDER:
        fail(errors, "fixture slots order does not follow priority order")
    if {s["duty_slot_id"] for s in battery} != set(DUTY_IDS):
        fail(errors, "fixture slots ids mismatch D-59 duty ids")
    total_fixtures = 0
    fixture_ids = set()
    prev_priority = 0
    for s in battery:
        did = s["duty_slot_id"]
        if s["priority_group"] < prev_priority:
            fail(errors, f"priority order broken at {did}")
        prev_priority = s["priority_group"]
        if not (3 <= s["fixture_count"] <= 10):
            fail(errors, f"slot {did} fixture_count out of 3..10: {s['fixture_count']}")
        if s["fixture_count"] != len(s["fixtures"]):
            fail(errors, f"slot {did} fixture_count/list mismatch")
        for key in ["prd_deliverable", "prd_boundary", "sample_size", "proposed_reviewer", "pass_threshold", "shadow_entry_gate"]:
            if not s.get(key):
                fail(errors, f"fixture slot {did} missing {key}")
        for fx in s["fixtures"]:
            total_fixtures += 1
            if fx["id"] in fixture_ids:
                fail(errors, f"duplicate fixture id: {fx['id']}")
            fixture_ids.add(fx["id"])
            for k in REQUIRED_FIXTURE_FIELDS:
                if k not in fx:
                    fail(errors, f"fixture {fx.get('id')} missing {k}")
                elif isinstance(fx[k], str) and not fx[k].strip():
                    fail(errors, f"fixture {fx.get('id')} empty {k}")
            if not fx.get("counterexample_boundary"):
                fail(errors, f"fixture {fx['id']} missing counterexample")
            if fx.get("human_correction_record_fields") != HUMAN_RECORD_FIELDS:
                fail(errors, f"fixture {fx['id']} human correction fields mismatch")
            if fx.get("version_snapshot_fields") != VERSION_SNAPSHOT_FIELDS:
                fail(errors, f"fixture {fx['id']} version snapshot fields mismatch")
            if fx.get("duty_slot_id") != did:
                fail(errors, f"fixture {fx['id']} duty_slot_id mismatch")
    if total_fixtures != 68 or fb["total_fixtures"] != 68:
        fail(errors, f"total fixtures != 68: {total_fixtures}/{fb['total_fixtures']}")
    if fb["human_correction_record_fields"] != HUMAN_RECORD_FIELDS:
        fail(errors, "top-level human correction fields mismatch")
    if fb["version_snapshot_fields"] != VERSION_SNAPSHOT_FIELDS:
        fail(errors, "top-level version snapshot fields mismatch")

    # MGT P0 specs.
    mgt = data["mgt_p0_gap_specs"]["gaps"]
    if len(mgt) != 9:
        fail(errors, f"MGT gap specs != 9: {len(mgt)}")
    if [g["gap_id"] for g in mgt] != MGT_GAP_IDS:
        fail(errors, "MGT gap ids/order mismatch")
    for g in mgt:
        for k in REQUIRED_MGT_FIELDS:
            if k not in g:
                fail(errors, f"MGT {g.get('gap_id')} missing {k}")
            elif isinstance(g[k], list) and not g[k]:
                fail(errors, f"MGT {g['gap_id']} empty list {k}")
            elif isinstance(g[k], str) and not g[k].strip():
                fail(errors, f"MGT {g['gap_id']} empty {k}")
        allowed_text = " ".join(g["allowed_evidence"])
        forbidden_text = " ".join(g["forbidden_evidence"])
        if "概念卡" not in forbidden_text:
            fail(errors, f"MGT {g['gap_id']} forbidden evidence missing 概念卡")
        if "fixture" not in allowed_text and "fixture" not in " ".join(g["required_fixtures"]):
            fail(errors, f"MGT {g['gap_id']} lacks fixture specification")
        if not g.get("shadow_entry_conditions"):
            fail(errors, f"MGT {g['gap_id']} lacks shadow entry conditions")
        if "4 个 fixture" not in " ".join(g["acceptance_threshold"]) or "4 个 fixture" not in " ".join(g["shadow_entry_conditions"]):
            fail(errors, f"MGT {g['gap_id']} acceptance/shadow fixture count not 4")

    # Decision points.
    A = data["decision_points"]["A"]
    if len(A["options"]) != 3 or {o["id"] for o in A["options"]} != {"A1", "A2", "A3"}:
        fail(errors, "decision A options mismatch")
    for o in A["options"]:
        for k in ["schema", "api", "audit", "fixture", "permissions", "evidence_trail", "pros", "cons"]:
            if not o.get(k):
                fail(errors, f"decision A option {o['id']} missing {k}")
    if A["recommendation"] not in {o["id"] for o in A["options"]}:
        fail(errors, "decision A recommendation invalid")
    B = data["decision_points"]["B"]
    if [d["duty_slot_id"] for d in B["duties"]] != ["DUTY-AGT-004-01", "DUTY-AGT-049-02"]:
        fail(errors, "decision B duties mismatch")
    allowed_b = {"B1", "B2", "B3", "B4"}
    for d in B["duties"]:
        if len(d["options"]) != 4 or {o["id"] for o in d["options"]} != allowed_b:
            fail(errors, f"decision B {d['duty_slot_id']} options mismatch")
        for o in d["options"]:
            if not o.get("impact") or not o.get("pros") or not o.get("cons"):
                fail(errors, f"decision B option {o['id']} incomplete")
        if d["recommendation"] not in allowed_b:
            fail(errors, f"decision B {d['duty_slot_id']} invalid recommendation")
    if "不新增第 109 项" not in B["rule"]:
        fail(errors, "decision B rule missing no-109 clause")
    d49 = next(d for d in B["duties"] if d["duty_slot_id"] == "DUTY-AGT-049-02")
    if "不构成接管恢复覆盖" not in d49["gap_statement"]:
        fail(errors, "DUTY-AGT-049-02 gap_statement does not disclaim adjacent coverage")
    if "相邻能力分别覆盖" in d49["gap_statement"]:
        fail(errors, "DUTY-AGT-049-02 gap_statement still says adjacent capabilities cover")
    opt_b2 = next(o for o in d49["options"] if o["id"] == "B2")
    if "非组合能力" not in opt_b2["label"] or "不构成覆盖" not in opt_b2["label"]:
        fail(errors, "DUTY-AGT-049-02 B2 label still implies composite coverage")
    locked = " ".join(data["fact_layers"]["locked_by_d59"])
    for phrase in ["L1 public/runtime", "L2 fixture/dry-run", "候选证据线索", "paper_to_skills", "Sage 专家已胜任"]:
        if phrase not in locked:
            fail(errors, f"fact_layers.locked_by_d59 missing precise phrase: {phrase}")

    # Pending rulings.
    rulings = data["pending_user_rulings"]
    if len(rulings) != 8 or [r["id"] for r in rulings] != [f"R-0{i}" for i in range(1, 9)]:
        fail(errors, "pending rulings count/order mismatch")

    # Markdown table row counts per review bucket.
    def section(text, start_marker, end_marker):
        return text.split(start_marker, 1)[1].split(end_marker, 1)[0]
    expected_rows = {
        "### 3.3 可直接保留（134）": ("### 3.4 建议合并（4）", 134),
        "### 3.4 建议合并（4）": ("### 3.5 建议替换（含拆分）（7）", 4),
        "### 3.5 建议替换（含拆分）（7）": ("### 3.6 建议废止（3）", 7),
        "### 3.6 建议废止（3）": ("### 3.7 高风险必须人工裁定（19）", 3),
        "### 3.7 高风险必须人工裁定（19）": ("#### 3.7.1", 19),
    }
    for start, (end, count) in expected_rows.items():
        body = section(md, start, end)
        rows = re.findall(r"^\| (?:AGT|MGT)-\d{3} \| `SKILL-", body, re.M)
        if len(rows) != count:
            fail(errors, f"markdown table rows for {start}: {len(rows)} != {count}")
    md_fixture_ids = re.findall(r"^\*\*(FIX-[A-Z0-9-]+)｜", md, re.M)
    if len(md_fixture_ids) != 68 or len(set(md_fixture_ids)) != 68:
        fail(errors, f"markdown fixture blocks mismatch: {len(md_fixture_ids)}/{len(set(md_fixture_ids))}")
    if set(md_fixture_ids) != fixture_ids:
        fail(errors, "markdown fixture ids differ from JSON")
    mgt_detail_heads = re.findall(r"^#### (5\.\d+) `(SKILL-MGT-\d{3}-\d{2})`", md, re.M)
    if [gid for _, gid in mgt_detail_heads] != MGT_GAP_IDS:
        fail(errors, f"markdown MGT detail headings mismatch: {mgt_detail_heads}")
    if [num for num, _ in mgt_detail_heads] != [f"5.{i}" for i in range(3, 12)]:
        fail(errors, f"markdown MGT detail numbering mismatch: {[n for n, _ in mgt_detail_heads]}")
    for ban in ["至少 3 个 fixture", "把 rollback 当第七/第八", "每个都有原始证据"]:
        if ban in md:
            fail(errors, f"stale wording present in markdown: {ban}")
    if "把 rollback 当任何生命周期状态" not in md:
        fail(errors, "rollback boundary wording missing in markdown")
    for required_section in [
        "## 0. 阅读方式与证据边界", "## 1. 结论摘要", "## 2. 阶段 0：资产固化",
        "## 3. 阶段 1：167 个 legacy 职责槽基线裁定草稿",
        "## 4. 阶段 2：16 个 D-59 新职责槽 fixture 评测电池",
        "## 5. 阶段 3：9 个 MGT P0 治理缺口证据规格",
        "## 6. 阶段 4：两个独立架构裁定点",
        "## 7. 用户裁定清单（压缩版）", "## 8. 验证记录与未验证事项",
    ]:
        if required_section not in md:
            fail(errors, f"section missing: {required_section}")
    if "1）" in "":
        pass

    # Links, EOF, conflict markers, home path, secrets.
    link_count, anchor_count = check_links(md, MD_PATH, errors, warnings)
    for p in [MD_PATH, JSON_PATH]:
        raw = p.read_text(encoding="utf-8")
        if not raw.endswith("\n"):
            fail(errors, f"EOF newline missing: {p.name}")
    home_users_prefix = "/" + "Users/"
    home_linux_prefix = "/" + "home/"
    for i, line in enumerate(md.splitlines(), 1):
        if line.startswith(("<<<<<<< ", "=======", ">>>>>>> ")):
            fail(errors, f"conflict marker in markdown line {i}")
        if home_users_prefix in line or home_linux_prefix in line:
            fail(errors, f"machine home path in markdown line {i}")
    if home_users_prefix in JSON_PATH.read_text(encoding="utf-8") or home_linux_prefix in JSON_PATH.read_text(encoding="utf-8"):
        fail(errors, "machine home path in JSON")
    secret_patterns = [
        r"sk-[A-Za-z0-9]{16,}", r"AKIA[0-9A-Z]{16}", r"ghp_[A-Za-z0-9]{20,}",
        r"xox[baprs]-[A-Za-z0-9-]{10,}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    ]
    for p in [MD_PATH, JSON_PATH]:
        text = p.read_text(encoding="utf-8")
        for pat in secret_patterns:
            if re.search(pat, text):
                fail(errors, f"possible secret pattern in {p.name}: {pat}")

    # Promotion inventory.
    for rel in data["asset_promotion"]["matrix_scripts_promoted"] + data["asset_promotion"]["next_stage_scripts"]:
        if not (ROOT / rel).exists():
            fail(errors, f"promoted script missing: {rel}")

    result = {
        "ok": not errors,
        "errors": errors,
        "warnings": warnings,
        "counts": {
            "legacy_slots": len(slots),
            "disposition_retain_merge_replace_split_deprecate_supplement": summary["by_disposition"],
            "review_buckets": summary["by_review_bucket"],
            "human_review_required": summary["human_review_required"],
            "fixture_required": summary["fixture_required"],
            "high_risk_slots": len(high_risk),
            "new_duty_slots": len(battery),
            "fixture_tasks": total_fixtures,
            "mgt_p0_gaps": len(mgt),
            "pending_rulings": len(rulings),
            "markdown_local_links": link_count,
            "markdown_anchors_checked": anchor_count,
            "markdown_lines": len(md.splitlines()),
        },
    }
    if "--write-tmp" in sys.argv:
        OUT_RESULT.parent.mkdir(parents=True, exist_ok=True)
        OUT_RESULT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
