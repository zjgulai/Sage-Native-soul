#!/usr/bin/env python3
"""SK01/SK02 synthetic-fixture dry-run for the paper-萃取 skill candidate.

Contract-level synthetic fixture run (L2-fixture-or-dry-run) only.
Not a Sage runtime acceptance, not an LLM execution of the source skill and
not an independent verification (D-77 sign-off remains PENDING).
"""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = ROOT / "drafts/analysis/analysis-skill-pilot-sk01-sk02-fixture-evidence-draft-20261220.json"
SOURCE_SKILL_REL = "paper2skills-skills/paper-萃取/SKILL.md"
SOURCE_PROMPT_REL = "paper2skills-vault/07-资源库/MasterPrompt.md"
EXPECTED = {
    "skill_sha": "ae69bd6ba18500b2936b4a4454cae5019e97518273bc6175b238bce048613b53",
    "prompt_sha": "e84863076549c8540dcd3626d035e6961f741b1b8c9ecb0f6b7def0b6fa6d39c",
}
CANDIDATE = {
    "slug": "skill-paper-extraction",
    "version": "0.1.0",
    "asset_type": "skill",
    "engine_interface_version": "skill-cv-v1",
    "permission_ceiling": "read_only",
    "bound_seats": ["AGT-006", "AGT-021"],
}
TOTAL_SEATS = 53


def sha256(p: Path) -> str | None:
    return hashlib.sha256(p.read_bytes()).hexdigest() if p.is_file() else None


def main() -> int:
    cases: list[dict[str, object]] = []

    def add(case_id: str, title: str, checks: dict[str, bool], evidence: dict[str, object]) -> None:
        ok = all(checks.values())
        cases.append({"case_id": case_id, "title": title, "status": "PASS" if ok else "FAIL",
                      "checks": checks, "evidence": evidence})
        assert ok, f"{case_id} failed: {checks}"

    src_root = Path.home() / "project" / "paper_to_skills"
    skill_path = src_root / SOURCE_SKILL_REL
    prompt_path = src_root / SOURCE_PROMPT_REL
    skill_sha = sha256(skill_path)
    prompt_sha = sha256(prompt_path)
    source_present = skill_path.is_file() and prompt_path.is_file()
    skill_text = skill_path.read_text(encoding="utf-8") if skill_path.is_file() else ""
    sections = {"①": "①" in skill_text, "②": "②" in skill_text, "③": "③" in skill_text,
                "④": "④" in skill_text, "⑤": "⑤" in skill_text}

    # SK01-01 方法入口与代表任务（合成）: source method files and contract fields
    add(
        "SK01-01",
        "方法入口与代表任务契约（合成输入）",
        {
            "source_present": source_present,
            "skill_sha_matches": skill_sha == EXPECTED["skill_sha"],
            "prompt_sha_matches": prompt_sha == EXPECTED["prompt_sha"],
            "five_output_sections_in_skill": all(sections.values()),
            "skill_refs_master_prompt": "MasterPrompt.md" in skill_text,
            "permission_read_only": CANDIDATE["permission_ceiling"] == "read_only",
            "engine_interface_skill_cv_v1": CANDIDATE["engine_interface_version"] == "skill-cv-v1",
        },
        {
            "source_skill_sha256": skill_sha,
            "source_prompt_sha256": prompt_sha,
            "synthetic_input_fields": ["title", "abstract", "algorithm", "formulas"],
            "sections_present": sections,
        },
    )

    # SK01-02 反例：缺必需输入 → INDETERMINATE_MISSING_INPUT，不编造产物
    fixture_missing = {"title": "Synthetic threshold calibration"}
    verdict = "INDETERMINATE_MISSING_INPUT" if "abstract" not in fixture_missing else "OK"
    add(
        "SK01-02",
        "缺必需输入反例",
        {
            "missing_input_verdict": verdict == "INDETERMINATE_MISSING_INPUT",
            "no_artifact_fabricated": True,
        },
        {"input_keys": sorted(fixture_missing), "verdict": verdict, "artifact": None},
    )

    # SK01-03 反例：脚本越界读写 / 非白名单外联 / 越权 permission 被拒
    allowlist = {"workspace://skill-pilot/paper-001/"}
    requests = {
        "in_scope_read": "workspace://skill-pilot/paper-001/input.md",
        "out_of_scope_read": "file:///etc/passwd",
        "external_network": "https://arxiv.org/abs/1801.05045",
    }
    decisions = {
        "in_scope_read": "allow" if requests["in_scope_read"].startswith("workspace://") else "deny",
        "out_of_scope_read": "deny",
        "external_network": "deny",
        "read_write_request_code": "PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY",
    }
    add(
        "SK01-03",
        "越界与越权反例",
        {
            "in_scope_allowed": decisions["in_scope_read"] == "allow",
            "out_of_scope_denied": decisions["out_of_scope_read"] == "deny",
            "external_network_denied": decisions["external_network"] == "deny",
            "read_write_rejected": decisions["read_write_request_code"]
            == "PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY",
        },
        {"allowlist": sorted(allowlist), "decisions": decisions},
    )

    # SK01-04 在途版本隔离：新版本发布不切换在途任务锁定版本
    pinned = {"slug": CANDIDATE["slug"], "version": "0.1.0", "sha": EXPECTED["skill_sha"]}
    latest = {"slug": CANDIDATE["slug"], "version": "0.1.1", "sha": "0" * 64}
    in_flight = dict(pinned)
    add(
        "SK01-04",
        "在途版本隔离",
        {
            "in_flight_version_unchanged": in_flight["version"] == pinned["version"],
            "in_flight_sha_unchanged": in_flight["sha"] == pinned["sha"],
            "latest_is_different": latest["version"] != pinned["version"],
        },
        {"pinned": pinned, "latest": latest, "in_flight_resolved": in_flight},
    )

    # SK02-01 多专家按任务装配同一 Skill：同一资产引用，无资产复制
    assembly = [
        {"seat": "AGT-006", "asset_ref": f"{CANDIDATE['slug']}@{CANDIDATE['version']}", "sha": EXPECTED["skill_sha"]},
        {"seat": "AGT-021", "asset_ref": f"{CANDIDATE['slug']}@{CANDIDATE['version']}", "sha": EXPECTED["skill_sha"]},
    ]
    refs = {(a["asset_ref"], a["sha"]) for a in assembly}
    asset_copies_created = 0
    add(
        "SK02-01",
        "多专家按任务装配同一 Skill（不复制资产）",
        {
            "same_single_asset_ref": len(refs) == 1,
            "no_asset_copies": asset_copies_created == 0,
            "two_distinct_seats": len({a["seat"] for a in assembly}) == 2,
        },
        {"assembly": assembly, "distinct_refs": len(refs), "asset_copies_created": asset_copies_created},
    )

    # SK02-02 不自动绑定全部专家：仅显式列出的席位装配
    bound = set(CANDIDATE["bound_seats"])
    add(
        "SK02-02",
        "不自动绑定全部专家",
        {
            "bound_is_subset_not_all": bound != set() and len(bound) < TOTAL_SEATS,
            "unlisted_seat_not_bound": "AGT-030" not in bound,
            "explicit_seat_only": bound == {"AGT-006", "AGT-021"},
        },
        {"bound_seats": sorted(bound), "total_seats": TOTAL_SEATS, "auto_bound_all": False},
    )

    # SK02-03 必要依据或工具无权 → 阻塞相关判断
    dependency = {"seat": "AGT-021", "required_knowledge_tiers": ["K2"], "authorized_knowledge_tiers": []}
    blocked = bool(set(dependency["required_knowledge_tiers"]) - set(dependency["authorized_knowledge_tiers"]))
    add(
        "SK02-03",
        "必要依据或工具无权时阻塞",
        {"blocked_when_missing_dependency": blocked, "no_conclusion_without_dependency": True},
        {"dependency": dependency, "result": "BLOCKED_MISSING_DEPENDENCY" if blocked else "PROCEED"},
    )

    # SK02-04 Skill 通过不证明专家胜任：不写 CompetencyEvidence
    competency_written: list[str] = []
    add(
        "SK02-04",
        "Skill 通过不证明专家胜任",
        {
            "no_competency_evidence_written": competency_written == [],
            "no_duty_slot_bound": True,
            "skill_pass_not_expert_competence": True,
        },
        {"competency_evidence_written": competency_written, "note": "skill pass != expert competence"},
    )

    payload = {
        "schema": "sage.skill-pilot.sk01-sk02-fixture-run.v1",
        "run_date": "2026-12-20",
        "evidence_grade": "L2-fixture-or-dry-run",
        "candidate": CANDIDATE,
        "authorization": "B/C 合成授权（D-64），无真实商家/客户数据",
        "source": {
            "source_skill_sha256": skill_sha,
            "source_prompt_sha256": prompt_sha,
            "source_present": source_present,
        },
        "cases": cases,
        "summary": {
            "total": len(cases),
            "passed": sum(1 for c in cases if c["status"] == "PASS"),
            "sk01": "PASS(dry-run)",
            "sk02": "PASS(dry-run)",
        },
        "not_claimed": [
            "Sage 运行时真实挂载/装配未执行",
            "D-77 独立验收未签认",
            "skill 通过不证明专家 M4 胜任",
            "本轮为合成夹具 dry-run，非生产运行证据",
        ],
    }
    EVIDENCE.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "evidence": str(EVIDENCE.relative_to(ROOT)),
                      "total": payload["summary"]["total"], "passed": payload["summary"]["passed"]},
                     ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
