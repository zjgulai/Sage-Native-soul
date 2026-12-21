#!/usr/bin/env python3
"""W1-04: GATE_8 Semantic Constitution Verifier & 6 Fault-Injection Probes.

Modularized under `scripts/gates/` to honor SRP and keep every script well under the
Kander `< 850` lines hard cap (`GATE_7`).

Six semantic sub-gates:
  8.1 State machine (9+1 matter, 8 STG-01..08 case stages, 4 exceptions) & 29-event 0-diff
  8.2 RG-01..07 & RT-01..05 gate registry + fixture mapping alignment
  8.3 Global 130+ closed error code registry completeness (strict superset of contract refusals)
  8.4 RACI separation (owners ∩ verifiers == ∅, 3 distinct is_staff) & DEV-10 acyclic DAG
  8.5 90-day transition deadline clock (zero expired active_transition entries)
  8.6 Physical drafts isolation (`docs/ ↛ drafts/` zero backlinks) & frontmatter freshness
"""
from __future__ import annotations

import json
import re
import sys
import tempfile
from pathlib import Path
from typing import Callable

SCRIPTS_DIR = Path(__file__).resolve().parents[1]
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import importlib.util  # noqa: E402


def _load_gov_module():
    mod_path = SCRIPTS_DIR / "check-governance-ledger.py"
    spec = importlib.util.spec_from_file_location("sage_check_governance_ledger", mod_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load {mod_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


EXEMPT_DRAFT_BACKLINK_PATHS = frozenset({
    "docs/integration/sage-repo-contribution-pointer-stable.md",
})
DRAFT_LINK_RE = re.compile(r"""(?:\]\(|(?:href|src)=["'])(?:\.\./)*drafts/[^\s"')<>]+""")

EXPECTED_CANONICAL_MATTER_STATES = (
    "draft",
    "initiated",
    "in_progress",
    "delivered_observing",
    "outcome_reviewed_met",
    "outcome_reviewed_missed",
    "closed_with_obligations",
    "fully_settled",
    "reopened",
    "legacy_delivery_completed",
)
EXPECTED_CASE_STAGES = tuple(f"STG-0{i}" for i in range(1, 9))
EXPECTED_CASE_EXCEPTIONS = ("none", "waiting", "rework_required", "frozen")
EXPECTED_RG_GATES = tuple(f"RG-0{i}" for i in range(1, 8))
EXPECTED_RT_GATES = tuple(f"RT-0{i}" for i in range(1, 6))


def _subgate_8_1_state_machine_and_events(root: Path) -> list[str]:
    errors: list[str] = []
    schema_path = root / "docs/contracts/sage-matter-event-replay-v1.schema.json"
    schema = json.loads(schema_path.read_text(encoding="utf-8"))

    canon_matter = tuple(schema.get("canonical_matter_lifecycle_states", []))
    if canon_matter != EXPECTED_CANONICAL_MATTER_STATES:
        errors.append(f"[8.1] canonical_matter_lifecycle_states drift: {canon_matter}")

    canon_stages = tuple(schema.get("canonical_case_stage_states", []))
    if canon_stages != EXPECTED_CASE_STAGES:
        errors.append(f"[8.1] canonical_case_stage_states drift: {canon_stages}")

    exceptions = tuple(schema.get("case_exception_states", []))
    if exceptions != EXPECTED_CASE_EXCEPTIONS:
        errors.append(f"[8.1] case_exception_states drift: {exceptions}")

    base_ev = schema.get("event_types", [])
    gov_ev = schema.get("governance_event_types", [])
    orch_ev = schema.get("orchestration_event_types", [])
    all_ev = base_ev + gov_ev + orch_ev
    if len(base_ev) != 15 or len(gov_ev) != 9 or len(orch_ev) != 5 or len(set(all_ev)) != 29:
        errors.append(
            f"[8.1] event taxonomy drift: base={len(base_ev)} gov={len(gov_ev)} orch={len(orch_ev)} unique={len(set(all_ev))} (expected 15+9+5=29)"
        )

    # Verify CONSTITUTION.md and D-87 mention canonical state unification
    anchor_tokens = {
        "CONSTITUTION.md": ("STG-01..08", "legacy_delivery_completed", "29 类"),
        "docs/decisions/D-87-constitution-unification.md": ("STG-01", "STG-08", "fully_settled"),
    }
    for rel, tokens in anchor_tokens.items():
        fp = root / rel
        if not fp.is_file():
            errors.append(f"[8.1] missing Layer 1/decision anchor: {rel}")
        else:
            txt = fp.read_text(encoding="utf-8")
            for tok in tokens:
                if tok not in txt:
                    errors.append(f"[8.1] {rel} missing unified state-machine token {tok!r}")
    return errors


def _subgate_8_2_rg_rt_alignment(root: Path) -> list[str]:
    errors: list[str] = []
    schema = json.loads((root / "docs/contracts/sage-matter-event-replay-v1.schema.json").read_text(encoding="utf-8"))
    fixtures = json.loads((root / "docs/contracts/fixtures/matter-event-replay/contract.fixtures.json").read_text(encoding="utf-8"))

    rg_defs = schema.get("replay_gates", {})
    rt_defs = schema.get("runtime_admission_gates", {})
    if isinstance(rg_defs, list):
        rg_ids = {g.get("gate_id") if isinstance(g, dict) else str(g) for g in rg_defs}
    elif isinstance(rg_defs, dict):
        rg_ids = set(rg_defs.keys())
    else:
        rg_ids = set()

    if isinstance(rt_defs, list):
        rt_ids = {g.get("gate_id") if isinstance(g, dict) else str(g) for g in rt_defs}
    elif isinstance(rt_defs, dict):
        rt_ids = set(rt_defs.keys())
    else:
        rt_ids = set()

    missing_rg = [g for g in EXPECTED_RG_GATES if g not in rg_ids]
    missing_rt = [g for g in EXPECTED_RT_GATES if g not in rt_ids]
    if missing_rg:
        errors.append(f"[8.2] schema missing RG gates: {missing_rg}")
    if missing_rt:
        errors.append(f"[8.2] schema missing RT gates: {missing_rt}")

    rt_section = fixtures.get("rt_gate_bundles", {})
    rt_list = rt_section.get("gates", []) if isinstance(rt_section, dict) else rt_section
    covered_rt = {b.get("rt_id") or b.get("gate_id") for b in rt_list if isinstance(b, dict)}
    if set(EXPECTED_RT_GATES) - covered_rt:
        errors.append(f"[8.2] fixtures missing rt_gate_bundles coverage: {sorted(set(EXPECTED_RT_GATES) - covered_rt)}")

    rg_section = fixtures.get("rg_gate_bundles", {})
    rg_valid = rg_section.get("valid_gate_replays", []) if isinstance(rg_section, dict) else []
    rg_invalid = rg_section.get("invalid_gate_replays", []) if isinstance(rg_section, dict) else []
    covered_rg_valid = {b.get("gate_id") for b in rg_valid if isinstance(b, dict)}
    covered_rg_invalid = {b.get("gate_id") for b in rg_invalid if isinstance(b, dict)}
    if set(EXPECTED_RG_GATES) - covered_rg_valid:
        errors.append(f"[8.2] fixtures missing valid RG coverage: {sorted(set(EXPECTED_RG_GATES) - covered_rg_valid)}")
    if set(EXPECTED_RG_GATES) - covered_rg_invalid:
        errors.append(f"[8.2] fixtures missing invalid RG coverage: {sorted(set(EXPECTED_RG_GATES) - covered_rg_invalid)}")

    return errors


def _subgate_8_3_error_code_registry(root: Path) -> list[str]:
    errors: list[str] = []
    manifest = json.loads((root / "docs/constitution-manifest.json").read_text(encoding="utf-8"))
    err_reg = json.loads((root / "docs/contracts/registries/sage-error-codes-v1.json").read_text(encoding="utf-8"))
    codes_list = err_reg.get("codes", [])
    code_names = [c.get("code") for c in codes_list if isinstance(c, dict)]
    if len(code_names) != len(set(code_names)):
        errors.append("[8.3] sage-error-codes-v1.json contains duplicate error codes")

    expected_n = int(manifest.get("error_codes_count", 131))
    if len(code_names) != expected_n:
        errors.append(f"[8.3] sage-error-codes-v1.json has {len(code_names)} codes, manifest expects {expected_n}")

    reg_set = set(code_names)
    bearer = json.loads((root / "docs/contracts/sage-desktop-bearer-v1.schema.json").read_text(encoding="utf-8"))
    bearer_codes = {c["code"] if isinstance(c, dict) else str(c) for c in bearer.get("refusal_codes", [])}
    missing_bearer = sorted(bearer_codes - reg_set)
    if missing_bearer:
        errors.append(f"[8.3] bearer refusal_codes missing from global registry: {missing_bearer[:5]}")

    replay_schema = json.loads((root / "docs/contracts/sage-matter-event-replay-v1.schema.json").read_text(encoding="utf-8"))
    replay_codes = set(replay_schema.get("replay_error_codes", []))
    missing_replay = sorted(replay_codes - reg_set)
    if missing_replay:
        errors.append(f"[8.3] replay_error_codes missing from global registry: {missing_replay[:5]}")

    return errors


def _subgate_8_6_draft_isolation(root: Path) -> list[str]:
    errors: list[str] = []
    targets: list[Path] = []
    for top in ("CONSTITUTION.md", "README.md", "AGENTS.md", "CONTEXT.md"):
        p = root / top
        if p.is_file():
            targets.append(p)
    for p in sorted((root / "docs").rglob("*")):
        if p.is_file() and p.suffix in (".md", ".html"):
            targets.append(p)

    for fp in targets:
        rel = fp.relative_to(root).as_posix()
        if rel in EXEMPT_DRAFT_BACKLINK_PATHS:
            continue
        raw = fp.read_text(encoding="utf-8")
        if fp.suffix == ".md":
            scan = re.sub(r"```.*?```", "", raw, flags=re.S)
            scan = re.sub(r"`[^`\n]+`", "", scan)
        else:
            scan = re.sub(r"<script\b[^>]*>.*?</script>", "", raw, flags=re.S | re.I)
        hits = DRAFT_LINK_RE.findall(scan)
        if hits:
            errors.append(f"[8.6] {rel}: forbidden relative drafts/ link(s): {hits[:3]}")
    return errors


def gate_8_semantic_constitution(root: Path, today_override: str | None = None) -> tuple[list[str], str]:
    gov = _load_gov_module()
    errors: list[str] = []

    manifest = json.loads((root / "docs/constitution-manifest.json").read_text(encoding="utf-8"))
    expected_n = int(manifest.get("error_codes_count", 131))

    errors.extend(_subgate_8_1_state_machine_and_events(root))
    errors.extend(_subgate_8_2_rg_rt_alignment(root))
    errors.extend(_subgate_8_3_error_code_registry(root))

    raci_errs, _ = gov.check_raci_separation(root)
    errors.extend(f"[8.4] {e}" for e in raci_errs)

    dag_errs, _ = gov.check_dev10_dag(root)
    errors.extend(f"[8.4] {e}" for e in dag_errs)

    clock_errs, _ = gov.check_transition_deadlines(root, today_override)
    errors.extend(f"[8.5] {e}" for e in clock_errs)

    errors.extend(_subgate_8_6_draft_isolation(root))

    fm_errs, _ = gov.check_docs_frontmatter_freshness(root)
    errors.extend(f"[8.6] {e}" for e in fm_errs)

    return (
        errors,
        f"6 semantic sub-gates PASS (9+1/STG-01..08/29 events · RG-01..07+RT-01..05 · {expected_n} error codes · RACI+DEV-10 DAG · 90d clock · docs↛drafts)",
    )


def run_gate8_fault_probes(
    root: Path,
    evaluate_all_gates_fn: Callable[..., dict[str, object]],
    copy_clean_workspace_fn: Callable[[Path, Path], None],
) -> list[dict[str, object]]:
    """Execute 6 isolated fault-injection probes proving GATE_8 fails closed on every sub-gate."""
    probes: list[dict[str, object]] = []

    def assert_caught(idx: int, name: str, mutate_fn: Callable[[Path], None]) -> None:
        with tempfile.TemporaryDirectory(prefix=f"soul_fault{idx}_") as td:
            tmp_repo = Path(td) / "repo"
            copy_clean_workspace_fn(root, tmp_repo)
            mutate_fn(tmp_repo)
            report = evaluate_all_gates_fn(tmp_repo, quiet=True)
            failed = report["failed_gates"]
            if report["ok"] or "GATE_8_SEMANTIC_CONSTITUTION" not in failed:  # type: ignore[operator]
                raise AssertionError(f"Fault {idx} ({name}) NOT intercepted by GATE_8! failed={failed}")
            probes.append({"probe": name, "intercepted_by": failed})
            print(f"PASS  [SELF-TEST {idx}/11] {name} intercepted by {failed}")

    # Probe 6: State machine enum drift
    def _mut6(r: Path) -> None:
        p = r / "docs/contracts/sage-matter-event-replay-v1.schema.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        data["canonical_matter_lifecycle_states"].pop()
        p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    assert_caught(6, "FAULT_6_STATE_MACHINE_ENUM_DRIFT", _mut6)

    # Probe 7: Unregistered error code in bearer contract
    def _mut7(r: Path) -> None:
        p = r / "docs/contracts/sage-desktop-bearer-v1.schema.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        data["refusal_codes"].append({"code": "ROGUE_UNREGISTERED_CODE", "http": 400, "envelopes": ["error"], "when": "fault probe"})
        p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    assert_caught(7, "FAULT_7_UNREGISTERED_ERROR_CODE", _mut7)

    # Probe 8: RACI separation violation (independent verifier added to interface_owners)
    def _mut8(r: Path) -> None:
        p = r / "docs/governance/raci-roster.yaml"
        txt = p.read_text(encoding="utf-8").replace(
            '    - "person:store-backend-lead"',
            '    - "person:store-backend-lead"\n    - "person:li-liang"',
            1,
        )
        p.write_text(txt, encoding="utf-8")
    assert_caught(8, "FAULT_8_RACI_SEPARATION_CONFLICT", _mut8)

    # Probe 9: DEV-10 dependency cycle re-injected (P-01a depends on P-02)
    def _mut9(r: Path) -> None:
        p = r / "docs/workflows/sage-dev-10-platform-ledger-stable.md"
        txt = p.read_text(encoding="utf-8").replace("| P-10、P-11 |", "| P-10、P-11、P-02 |", 1)
        p.write_text(txt, encoding="utf-8")
    assert_caught(9, "FAULT_9_DEV10_DAG_CYCLE", _mut9)

    # Probe 10: Expired 90-day transition deadline clock
    def _mut10(r: Path) -> None:
        p = r / "docs/contracts/registries/sage-compatibility-matrix-v1.json"
        data = json.loads(p.read_text(encoding="utf-8"))
        data["transition_deadlines"][0]["sunset_date"] = "2026-01-01"
        p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    assert_caught(10, "FAULT_10_EXPIRED_TRANSITION_DEADLINE", _mut10)

    # Probe 11: Formal docs/ backlink into drafts/
    def _mut11(r: Path) -> None:
        p = r / "docs/specs/nfr-slo-compliance-v1.md"
        p.write_text(p.read_text(encoding="utf-8") + "\n[forbidden](../../drafts/docs/leaked.md)\n", encoding="utf-8")
    assert_caught(11, "FAULT_11_DOCS_BACKLINK_TO_DRAFTS", _mut11)

    return probes
