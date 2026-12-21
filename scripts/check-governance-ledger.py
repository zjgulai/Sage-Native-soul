#!/usr/bin/env python3
"""W1-04 / GATE_8.4 & 8.5: Governance Ledger, RACI Separation, DEV-10 DAG & Transition Clock Auditor.

Zero third-party dependencies (pure Python 3 stdlib) so CI never drifts on optional YAML packages.
"""
from __future__ import annotations

import argparse
import datetime
import json
import re
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[1]
ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
PKG_ID_RE = re.compile(r"\bP-\d{2}[a-b]?\b")


def parse_raci_roster(raci_path: Path) -> dict[str, object]:
    """Deterministic parser for `docs/governance/raci-roster.yaml`."""
    lines = raci_path.read_text(encoding="utf-8").splitlines()
    interface_owners: list[str] = []
    independent_verifiers: list[str] = []
    staff_slots: dict[str, str] = {}

    section = ""
    sub_slot = ""
    for raw in lines:
        stripped = raw.strip()
        if not stripped or stripped.startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        if indent == 0 and stripped.endswith(":"):
            section = stripped[:-1]
            sub_slot = ""
            continue
        if section == "release_train_roles":
            if indent == 2 and stripped.endswith(":"):
                sub_slot = stripped[:-1]
            elif indent == 4 and stripped.startswith("- ") and sub_slot in ("interface_owners", "independent_verifiers"):
                val = stripped[2:].strip().strip('"').strip("'")
                if sub_slot == "interface_owners":
                    interface_owners.append(val)
                else:
                    independent_verifiers.append(val)
        elif section == "store_official_review_is_staff_policy":
            if indent == 4 and stripped.endswith(":"):
                sub_slot = stripped[:-1]
            elif indent == 6 and stripped.startswith("assigned_person_id:") and sub_slot:
                val = stripped.split(":", 1)[1].strip().strip('"').strip("'")
                staff_slots[sub_slot] = val

    return {
        "interface_owners": interface_owners,
        "independent_verifiers": independent_verifiers,
        "staff_slots": staff_slots,
    }


def check_raci_separation(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    raci_path = root / "docs/governance/raci-roster.yaml"
    if not raci_path.is_file():
        return (["missing docs/governance/raci-roster.yaml"], "missing raci-roster.yaml")

    parsed = parse_raci_roster(raci_path)
    owners = set(parsed["interface_owners"])  # type: ignore[arg-type]
    verifiers = set(parsed["independent_verifiers"])  # type: ignore[arg-type]
    slots: dict[str, str] = parsed["staff_slots"]  # type: ignore[assignment]

    if not owners:
        errors.append("raci-roster.yaml: interface_owners is empty")
    if not verifiers:
        errors.append("raci-roster.yaml: independent_verifiers is empty")

    overlap = sorted(owners & verifiers)
    if overlap:
        errors.append(f"raci-roster.yaml: separation violation (interface_owners ∩ independent_verifiers != ∅): {overlap}")

    required_slots = ("submitted_by", "verified_by", "decided_by")
    missing_slots = [s for s in required_slots if not slots.get(s)]
    if missing_slots:
        errors.append(f"raci-roster.yaml: missing store_official_review_is_staff_policy slots: {missing_slots}")
    else:
        distinct_staff = {slots[s] for s in required_slots}
        if len(distinct_staff) < 3:
            errors.append(f"raci-roster.yaml: 3-role separation violated in store_official_review_is_staff_policy: {slots}")

    return (errors, f"RACI disjoint ({len(owners)} owners ∩ {len(verifiers)} verifiers = 0) · 3 distinct is_staff slots")


def check_dev10_dag(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    ledger_path = root / "docs/workflows/sage-dev-10-platform-ledger-stable.md"
    if not ledger_path.is_file():
        return (["missing docs/workflows/sage-dev-10-platform-ledger-stable.md"], "missing DEV-10 ledger")

    graph: dict[str, list[str]] = {}
    valid_statuses = {"planned", "active", "done"}

    for line_no, line in enumerate(ledger_path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.startswith("| P-"):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 11:
            errors.append(f"DEV-10 line {line_no}: expected 11 columns, got {len(cols)}")
            continue
        pkg = cols[0]
        status = cols[2].strip("`")
        dri = cols[3]
        wave = cols[4]
        ddl = cols[5]
        deps_col = cols[8]
        if pkg in graph:
            errors.append(f"DEV-10 line {line_no}: duplicate package row {pkg}")
        if status not in valid_statuses:
            errors.append(f"DEV-10 {pkg}: invalid status {status!r} (expected {sorted(valid_statuses)})")
        if not dri or not wave or not ddl:
            errors.append(f"DEV-10 {pkg}: missing mandatory DRI/wave/DDL metadata")
        deps = [d for d in dict.fromkeys(PKG_ID_RE.findall(deps_col)) if d != pkg]
        if pkg in PKG_ID_RE.findall(deps_col):
            errors.append(f"DEV-10 {pkg}: self-dependency detected")
        graph[pkg] = deps

    if len(graph) < 15:
        errors.append(f"DEV-10 ledger has only {len(graph)} packages (expected >= 15)")

    for pkg, deps in graph.items():
        for dep in deps:
            if dep not in graph:
                errors.append(f"DEV-10 {pkg}: depends on unknown package {dep}")

    # 3-color DFS cycle detection (0=unvisited, 1=visiting, 2=visited)
    color: dict[str, int] = {node: 0 for node in graph}
    stack: list[str] = []

    def dfs(node: str) -> None:
        color[node] = 1
        stack.append(node)
        for nxt in graph.get(node, []):
            if nxt not in color:
                continue
            if color[nxt] == 1:
                cycle_start = stack.index(nxt)
                cycle_path = " -> ".join(stack[cycle_start:] + [nxt])
                errors.append(f"DEV-10 dependency cycle detected: {cycle_path}")
            elif color[nxt] == 0:
                dfs(nxt)
        stack.pop()
        color[node] = 2

    for node in sorted(graph):
        if color[node] == 0:
            dfs(node)

    edge_count = sum(len(v) for v in graph.values())
    return (errors, f"DEV-10 DAG acyclic ({len(graph)} nodes / {edge_count} edges / 0 cycles)")


def check_transition_deadlines(root: Path, today_str: str | None = None) -> tuple[list[str], str]:
    errors: list[str] = []
    matrix_path = root / "docs/contracts/registries/sage-compatibility-matrix-v1.json"
    if not matrix_path.is_file():
        return (["missing docs/contracts/registries/sage-compatibility-matrix-v1.json"], "missing compatibility matrix")

    today = datetime.date.fromisoformat(today_str) if today_str else datetime.date.today()
    matrix = json.loads(matrix_path.read_text(encoding="utf-8"))
    deadlines = matrix.get("transition_deadlines", [])
    if not isinstance(deadlines, list) or not deadlines:
        return (["sage-compatibility-matrix-v1.json: transition_deadlines is empty"], "0 deadlines")

    active_n = 0
    for item in deadlines:
        pid = item.get("policy_id", "<unknown>")
        status = item.get("status")
        sunset_raw = str(item.get("sunset_date", ""))
        if not ISO_DATE_RE.match(sunset_raw):
            errors.append(f"transition_deadlines {pid}: invalid sunset_date {sunset_raw!r}")
            continue
        sunset = datetime.date.fromisoformat(sunset_raw)
        if status == "active_transition":
            active_n += 1
            if today > sunset:
                errors.append(
                    f"transition_deadlines {pid}: EXPIRED active_transition (sunset_date={sunset_raw} < today={today.isoformat()})"
                )

    return (errors, f"{active_n} active transition clock(s) valid on {today.isoformat()} (0 expired)")


def check_docs_frontmatter_freshness(root: Path) -> tuple[list[str], str]:
    errors: list[str] = []
    docs_root = root / "docs"
    checked = 0
    for md in sorted(docs_root.rglob("*.md")):
        rel = md.relative_to(root).as_posix()
        txt = md.read_text(encoding="utf-8")
        if not txt.startswith("---\n"):
            errors.append(f"{rel}: missing YAML frontmatter block")
            continue
        end = txt.find("\n---\n", 4)
        if end == -1:
            errors.append(f"{rel}: unterminated YAML frontmatter block")
            continue
        fm = txt[4:end]
        m = re.search(r"^updated:\s*[\"']?(\d{4}-\d{2}-\d{2})[\"']?\s*$", fm, flags=re.M)
        if not m:
            errors.append(f"{rel}: frontmatter missing valid ISO `updated: YYYY-MM-DD`")
            continue
        try:
            datetime.date.fromisoformat(m.group(1))
        except ValueError:
            errors.append(f"{rel}: invalid frontmatter updated date {m.group(1)!r}")
            continue
        checked += 1

    return (errors, f"{checked} formal docs/**/*.md frontmatter updated dates valid")


def main() -> int:
    parser = argparse.ArgumentParser(description="Sage Governance Ledger, RACI, DEV-10 DAG & Clock Verifier")
    parser.add_argument("--root", default=str(DEFAULT_ROOT))
    parser.add_argument("--today", default=None, help="Override clock date YYYY-MM-DD")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    checks = [
        ("raci_separation", *check_raci_separation(root)),
        ("dev10_dag", *check_dev10_dag(root)),
        ("transition_deadlines", *check_transition_deadlines(root, args.today)),
        ("frontmatter_freshness", *check_docs_frontmatter_freshness(root)),
    ]
    all_errors = [f"[{name}] {e}" for name, errs, _ in checks for e in errs]
    if args.json:
        print(json.dumps({
            "ok": len(all_errors) == 0,
            "checks": [{"name": n, "ok": len(e) == 0, "summary": s, "errors": e} for n, e, s in checks],
        }, ensure_ascii=False, indent=2))
    else:
        for name, errs, summary in checks:
            if not errs:
                print(f"PASS  {name} — {summary}")
            else:
                print(f"FAIL  {name} ({len(errs)} error(s)):")
                for e in errs:
                    print(f"      - {e}")
    return 0 if not all_errors else 1


if __name__ == "__main__":
    raise SystemExit(main())
