#!/usr/bin/env python3
"""Single-command constitutional verifier & fault-injection self-tester for Sage-Native-soul.

Executes all 8 hard constitutional gates serially:
  1. GATE_1_CONTRACTS_PIN
  2. GATE_2_HERMETIC_IDEMPOTENCY
  3. GATE_3_CONSTITUTIONAL_DENOMINATORS
  4. GATE_4_OFFLINE_HTML_PURITY
  5. GATE_5_CLEANROOM_AND_PII_HYGIENE
  6. GATE_6_REPO_AND_PAGES_ZERO_DEADLINKS
  7. GATE_7_KANDER_HYGIENE
  8. GATE_8_SEMANTIC_CONSTITUTION

Supports:
  - `--verify-site <dir>`: verify an already-assembled Pages `_site` directory in Gate 6.
  - `--self-test`: run all 8 gates on the real workspace AND execute 11 isolated negative
    fault-injection probes asserting 100% Fail-Closed interception.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
import tempfile
from contextlib import redirect_stdout
from pathlib import Path
from typing import Callable

SCRIPT_DIR = Path(__file__).resolve().parent
DEFAULT_ROOT = SCRIPT_DIR.parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from build_pages_site import build_site  # noqa: E402
from gates.gate8_semantic import gate_8_semantic_constitution, run_fault_probe, run_gate8_fault_probes  # noqa: E402
from soul_gate_checks import (  # noqa: E402
    EXCLUDED_DIRS,
    EXCLUDED_FILES,
    EXCLUDED_SUFFIXES,
    gate_1_contracts_pin,
    gate_2_hermetic_idempotency,
    gate_3_constitutional_denominators,
    gate_4_offline_html_purity,
    gate_5_cleanroom_and_pii_hygiene,
    gate_6_repo_and_pages_zero_deadlinks,
    gate_7_kander_hygiene,
    iter_repo_files,
)


def evaluate_all_gates(
    root: Path,
    verify_site_dir: Path | None = None,
    quiet: bool = False,
) -> dict[str, object]:
    root = root.resolve()
    site_arg = verify_site_dir.resolve() if verify_site_dir is not None else None

    gate_specs: list[tuple[str, Callable[[], tuple[list[str], str]]]] = [
        ("GATE_1_CONTRACTS_PIN", lambda: gate_1_contracts_pin(root)),
        ("GATE_2_HERMETIC_IDEMPOTENCY", lambda: gate_2_hermetic_idempotency(root)),
        ("GATE_3_CONSTITUTIONAL_DENOMINATORS", lambda: gate_3_constitutional_denominators(root)),
        ("GATE_4_OFFLINE_HTML_PURITY", lambda: gate_4_offline_html_purity(root)),
        ("GATE_5_CLEANROOM_AND_PII_HYGIENE", lambda: gate_5_cleanroom_and_pii_hygiene(root)),
        ("GATE_6_REPO_AND_PAGES_ZERO_DEADLINKS", lambda: gate_6_repo_and_pages_zero_deadlinks(root, site_arg)),
        ("GATE_7_KANDER_HYGIENE", lambda: gate_7_kander_hygiene(root)),
        ("GATE_8_SEMANTIC_CONSTITUTION", lambda: gate_8_semantic_constitution(root)),
    ]

    results: list[dict[str, object]] = []
    failed_gates: list[str] = []

    for gate_id, runner in gate_specs:
        try:
            errors, summary = runner()
        except Exception as exc:
            errors = [f"unhandled exception in {gate_id}: {exc}"]
            summary = "exception"
        passed = len(errors) == 0
        if not passed:
            failed_gates.append(gate_id)
        results.append({
            "gate": gate_id,
            "ok": passed,
            "summary": summary if passed else f"{len(errors)} error(s)",
            "errors": errors,
        })
        if not quiet:
            if passed:
                print(f"PASS  {gate_id} — {summary}")
            else:
                print(f"FAIL  {gate_id} ({len(errors)} error(s)):")
                for err in errors[:10]:
                    print(f"        - {err}")

    return {
        "ok": len(failed_gates) == 0,
        "failed_gates": failed_gates,
        "results": results,
    }


def _copy_clean_workspace(src_root: Path, dst_root: Path) -> None:
    src_root = src_root.resolve()
    for src_file in iter_repo_files(src_root):
        rel = src_file.relative_to(src_root)
        dest = dst_root / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_file, dest)


def run_fault_injection_self_test(root: Path, baseline: dict | None = None) -> list[dict[str, object]]:
    """Attempt all 11 probes, even if the unmodified workspace failed."""
    if baseline is None:
        baseline = evaluate_all_gates(root, quiet=True)
    probes: list[dict[str, object]] = []
    injected_asin = "B0" + "9X123456"

    # Probe 1: Glossary missing 1 term (106 -> 105)
    def probe_1() -> dict:
        with tempfile.TemporaryDirectory(prefix="soul_fault1_") as td:
            tmp_repo = Path(td) / "repo"
            _copy_clean_workspace(root, tmp_repo)
            ctx_path = tmp_repo / "CONTEXT.md"
            ctx_lines = ctx_path.read_text(encoding="utf-8").splitlines()
            last_term_idx = max(
                i for i, line in enumerate(ctx_lines)
                if line.strip().startswith("**") and "**：" in line
            )
            end_idx = last_term_idx + 1
            if end_idx < len(ctx_lines) and ctx_lines[end_idx].strip().startswith("_避免混用_："):
                end_idx += 1
            mutated_lines = ctx_lines[:last_term_idx] + ctx_lines[end_idx:]
            ctx_path.write_text("\n".join(mutated_lines) + "\n", encoding="utf-8")

            return evaluate_all_gates(tmp_repo, quiet=True)

    probes.append(run_fault_probe(
        1, "FAULT_1_MISSING_GLOSSARY_TERM", "GATE_3_CONSTITUTIONAL_DENOMINATORS",
        baseline, probe_1, "parse_glossary failed: expected 106 glossary terms in CONTEXT.md, got 105",
    ))

    # Probe 2: External CDN <script> injected into HTML
    def probe_2() -> dict:
        with tempfile.TemporaryDirectory(prefix="soul_fault2_") as td:
            tmp_repo = Path(td) / "repo"
            _copy_clean_workspace(root, tmp_repo)
            idx_path = tmp_repo / "docs" / "index.html"
            cdn_tag = '<script src="' + "https:" + '//cdn.jsdelivr.net/npm/tamper@1.0.0/index.js"></script>\n</body>'
            idx_path.write_text(
                idx_path.read_text(encoding="utf-8").replace("</body>", cdn_tag, 1),
                encoding="utf-8",
            )

            return evaluate_all_gates(tmp_repo, quiet=True)

    probes.append(run_fault_probe(
        2, "FAULT_2_EXTERNAL_CDN_SCRIPT", "GATE_4_OFFLINE_HTML_PURITY",
        baseline, probe_2, "docs/index.html: forbidden external <script src>",
    ))

    # Gate 5 reports only the first ASIN per file: prepend the injected sample.
    def probe_3() -> dict:
        with tempfile.TemporaryDirectory(prefix="soul_fault3_") as td:
            tmp_repo = Path(td) / "repo"
            _copy_clean_workspace(root, tmp_repo)
            readme_path = tmp_repo / "README.md"
            readme_path.write_text(
                f"<!-- leaked sample {injected_asin} -->\n" + readme_path.read_text(encoding="utf-8"),
                encoding="utf-8",
            )

            return evaluate_all_gates(tmp_repo, quiet=True)

    probes.append(run_fault_probe(
        3, "FAULT_3_REAL_ASIN_LEAK", "GATE_5_CLEANROOM_AND_PII_HYGIENE",
        baseline, probe_3, f"README.md: real ASIN literal {injected_asin} detected",
    ))

    # Probe 4: Delete `contracts/` from assembled `_site` to trigger Pages 404 deadlink
    def probe_4() -> dict:
        with tempfile.TemporaryDirectory(prefix="soul_fault4_") as td:
            tmp_site = Path(td) / "_site"
            build_site(root, tmp_site)
            shutil.rmtree(tmp_site / "contracts")
            shutil.rmtree(tmp_site / "docs" / "contracts")

            return evaluate_all_gates(root, verify_site_dir=tmp_site, quiet=True)

    probes.append(run_fault_probe(
        4, "FAULT_4_SITE_MISSING_CONTRACTS_DEADLINK", "GATE_6_REPO_AND_PAGES_ZERO_DEADLINKS",
        baseline, probe_4, "[site] missing required directory: contracts",
        "[site] missing required directory: docs/contracts",
    ))

    # Probe 5: Tamper the upstream-derived version in the temporary blueprint.
    def probe_5() -> dict:
        with tempfile.TemporaryDirectory(prefix="soul_fault5_") as td:
            tmp_repo = Path(td) / "repo"
            _copy_clean_workspace(root, tmp_repo)
            bp_path = tmp_repo / "docs/product/sage-prd-native-operating-system-blueprint-stable.html"
            bp_raw = bp_path.read_text(encoding="utf-8")
            tampered, n_sub = re.subn(
                r'("version":")([^"]+)(")',
                r"\1v0.0-tampered-drift\3",
                bp_raw,
                count=1,
            )
            if n_sub != 1:
                raise AssertionError("failed to apply prd-data tamper mutation in Probe 5")
            bp_path.write_text(tampered, encoding="utf-8")

            return evaluate_all_gates(tmp_repo, quiet=True)

    probes.append(run_fault_probe(
        5, "FAULT_5_PRD_DATA_DERIVATION_DRIFT", "GATE_2_HERMETIC_IDEMPOTENCY",
        baseline, probe_5, "sync_prd_blueprint_html failed under poisoned external env (rc=1): "
        "FAIL: blueprint HTML is out of sync with upstream Markdown/contracts truth.",
    ))

    try:
        probes.extend(run_gate8_fault_probes(root, evaluate_all_gates, _copy_clean_workspace, baseline))
    except Exception as exc:
        # No batch result: do not claim that any missing probes were attempted.
        for idx in range(6, 12):
            if not any(p["index"] == idx for p in probes):
                probes.append({
                    "index": idx, "probe": f"FAULT_{idx}_RESULT_UNAVAILABLE", "ok": False,
                    "attempted": None, "evaluated": None, "intercepted_by": [],
                    "matched_errors": [], "error": f"{type(exc).__name__}: {exc}",
                })
    return probes


def main() -> int:
    parser = argparse.ArgumentParser(description="Sage-Native-soul 8-Gate Constitutional Verifier")
    parser.add_argument("--root", default=str(DEFAULT_ROOT), help="Repository root path")
    parser.add_argument("--verify-site", default=None, help="Verify a pre-built Pages _site directory")
    parser.add_argument("--self-test", action="store_true", help="Run 11 negative fault-injection self-tests")
    parser.add_argument("--json", action="store_true", help="Write only the JSON summary to stdout; send logs to stderr")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    site_dir = Path(args.verify_site).resolve() if args.verify_site else None

    with redirect_stdout(sys.stderr if args.json else sys.stdout):
        print("=== Sage-Native-soul Constitutional 8-Gate Verifier ===")
        baseline_error = None
        try:
            report = evaluate_all_gates(root, verify_site_dir=site_dir, quiet=False)
        except Exception as exc:
            baseline_error = f"{type(exc).__name__}: {exc}"
            print(f"FAIL  baseline: {baseline_error}")
            report = {"ok": False, "failed_gates": [], "results": []}

        gates = report["results"]
        passed = sum(g["ok"] is True for g in gates)
        baseline_ok = (report["ok"] is True and not report["failed_gates"]
                       and passed == len(gates) == len({g["gate"] for g in gates}) == 8)
        probes = []
        if args.self_test:
            print("\n=== Fault-Injection Self-Test (11 Fail-Closed Probes) ===")
            probes = run_fault_injection_self_test(root, report)
            for probe in probes:
                status = "PASS" if probe["ok"] else "FAIL"
                detail = probe["intercepted_by"] if probe["ok"] else probe["error"]
                print(f"{status}  [SELF-TEST {probe['index']}/11] {probe['probe']}: {detail}")

        attempted = sum(p["attempted"] is True for p in probes)
        evaluated = sum(p["evaluated"] is True for p in probes)
        intercepted = sum(p["ok"] is True for p in probes)
        complete = [p["index"] for p in probes] == list(range(1, 12))
        probes_ok = not args.self_test or (complete and attempted == evaluated == intercepted == 11)
        ok = baseline_ok and probes_ok
        print(f"\nCONSTITUTIONAL GATE: {'PASS' if ok else 'FAIL'} ({passed}/8 gates green"
              + (f", {intercepted}/11 probes intercepted, complete={complete})" if args.self_test else ")"))

    if args.json:
        print(json.dumps({
            "ok": ok, "gates_passed": passed, "self_test_probes": attempted,
            "baseline_ok": baseline_ok, "baseline_error": baseline_error,
            "failed_gates": report["failed_gates"], "gate_results": gates,
            "self_test_requested": args.self_test, "self_test_evaluated": evaluated,
            "self_test_passed": intercepted, "probe_results": probes,
            "probe_failures": [p for p in probes if not p["ok"]],
        }, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
