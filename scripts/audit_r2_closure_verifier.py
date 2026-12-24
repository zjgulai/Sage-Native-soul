#!/usr/bin/env python3
"""Audit-R2 136 + 5 closure verifier (Wave H4.5-Soul). Fail-closed: any failed predicate => OPEN, exit 1.

Per item, four machine predicates over real Git history and real disk bytes:
  P1 git history   FIXED / supplementary target_file is in `git diff --name-only v0.3.0..HEAD` of its repo
                   (SANBAO-47: `.scratch/**` tracked at v0.3.0 and untracked at HEAD); the last touching
                   commit is resolved from git and confirmed with `git cat-file -t`.
  P2 source        must_contain_regex hits the HEAD disk file and misses the v0.3.0 blob;
                   must_not_contain_regex misses HEAD and hits the v0.3.0 blob.
  P3 guard         guard_test_file exists, is non-empty and guard_test_regex hits; DEFERRED ids must be
                   registered in the governance ledger section 八 Wave 2 table.
  P4 runtime       cross-stack wire collision 8/8 bound to Sage-2.0 HEAD or ancestor commit; cloud red-team drills all green.
Usage: python3 scripts/audit_r2_closure_verifier.py [--self-test] [--verbose] [--write-ledger PATH]
Env overrides: SAGE_STORE_REPO, SAGE_DESKTOP_REPO, SAGE_AUDIT_R2_JSON, SAGE_XSTACK_EVIDENCE, SAGE_CLOUD_DRILLS_EVIDENCE
"""
from __future__ import annotations

import copy
import json
import os
import re
import subprocess
import sys
from pathlib import Path

SOUL = Path(__file__).resolve().parent.parent
MAP_PATH = SOUL / "scripts" / "audit_r2_evidence_map.json"
LEDGER_8 = "docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md"
BASE = "v0.3.0"
AUDIT_CANDIDATES = [
    "/private/tmp/sage-audit-h0a/repo/audit-r2-20261223/05-segmented-findings-and-actions.json",
    "/private/tmp/sage-audit-verify/audit-r2-20261223/05-segmented-findings-and-actions.json",
]
XSTACK_DEFAULT = "/private/tmp/sage-batch4-evidence/xstack-epoch14-wire-8of8.json"
DRILLS_DEFAULT = "/private/tmp/sage-batch4-evidence/cloud-batch4-drills.json"
REJECTED = {"STORE-05", "XREPO-14"}
DEFERRED = {"SOUL-26", "SOUL-27", "STORE-16", "XREPO-06"}
SUPPLEMENTARY = ["RT-028", "RT-029", "RT-048", "SANBAO-47", "Security-001"]
TRIVIAL_RX = re.compile(r"^(?:\.\*|\.\+|\.|\\w\+|\\s\*|\^|\$)*$")
COMMIT_RX = re.compile(r"^[0-9a-f]{40}$")


class Ctx:
    """Repository access with caches; every fact comes from git or the disk."""

    def __init__(self) -> None:
        sanbao = os.environ.get("SAGE_DESKTOP_REPO") or next(
            (str(p) for p in (SOUL.parent / "Sanbao", SOUL.parent / "Sage") if (p / "apps/sage-shell").is_dir()),
            str(SOUL.parent / "Sage"))
        self.roots = {"soul": SOUL, "store": Path(os.environ.get("SAGE_STORE_REPO") or SOUL.parent / "Sage-2.0").resolve(),
                      "sanbao": Path(sanbao).resolve()}
        self._diff: dict[str, set[str]] = {}
        self._base: dict[tuple[str, str], str | None] = {}

    def git(self, repo: str, *args: str) -> tuple[int, str]:
        p = subprocess.run(["git", "-C", str(self.roots[repo]), *args], capture_output=True, text=True)
        return p.returncode, p.stdout.strip()

    def head(self, repo: str) -> str:
        return self.git(repo, "rev-parse", "HEAD")[1]

    def diff(self, repo: str) -> set[str]:
        if repo not in self._diff:
            rc, out = self.git(repo, "diff", "--name-only", f"{BASE}..HEAD")
            if rc != 0:
                raise SystemExit(f"[OPEN] {repo}: cannot diff {BASE}..HEAD")
            self._diff[repo] = set(out.splitlines())
        return self._diff[repo]

    def base_text(self, repo: str, rel: str) -> str | None:
        if (repo, rel) not in self._base:
            rc, out = self.git(repo, "show", f"{BASE}:{rel}")
            self._base[(repo, rel)] = out if rc == 0 else None
        return self._base[(repo, rel)]

    def disk(self, repo: str, rel: str) -> str | None:
        if not rel or rel.startswith("/") or ".." in rel.split("/"):
            return None
        p = self.roots[repo] / rel
        return p.read_text(encoding="utf-8", errors="replace") if p.is_file() else None

    def commit_for(self, repo: str, *pathspec: str, since_base: bool = True) -> str | None:
        rng = [f"{BASE}..HEAD"] if since_base else []
        rc, sha = self.git(repo, "log", "-1", "--format=%H", *rng, "--", *pathspec)
        if rc != 0 or not COMMIT_RX.match(sha):
            return None
        return sha if self.git(repo, "cat-file", "-t", sha)[1] == "commit" else None

    def is_ancestor(self, repo: str, sha: str) -> bool:
        return bool(COMMIT_RX.match(sha or "")) and self.git(repo, "cat-file", "-t", sha)[1] == "commit" \
            and self.git(repo, "merge-base", "--is-ancestor", sha, "HEAD")[0] == 0


def search(rx: str, text: str | None) -> bool:
    return text is not None and re.search(rx, text, re.M) is not None


def ledger_section_8(ctx: Ctx) -> str:
    text = ctx.disk("soul", LEDGER_8) or ""
    start = text.find("## 八、")
    if start < 0:
        return ""
    end = text.find("\n## ", start + 1)
    return text[start:] if end < 0 else text[start:end]


def check_item(item: dict, ctx: Ctx, sec8: str) -> tuple[list[str], str | None]:
    """Return (errors, commit). Empty errors means VERIFIED."""
    errs: list[str] = []
    iid, repo, disp = item.get("id"), item.get("repo"), item.get("disposition")
    target = item.get("target_file") or ""
    if repo not in ctx.roots:
        return [f"unknown repo {repo}"], None
    expected = "REJECTED_WITH_PROOF" if iid in REJECTED else "DEFERRED_W2_LEDGER" if iid in DEFERRED else "FIXED"
    if disp != expected:
        errs.append(f"disposition {disp} != {expected}")
    commit = None
    # P1 git history
    if iid == "SANBAO-47":
        rc, tracked = ctx.git(repo, "ls-files", ".scratch")
        rc0, base_tracked = ctx.git(repo, "ls-tree", "-r", "--name-only", BASE, "--", ".scratch")
        if rc != 0 or tracked or rc0 != 0 or not base_tracked:
            errs.append("P1 .scratch/** must be tracked at v0.3.0 and untracked at HEAD")
        commit = ctx.commit_for(repo, ".scratch")
    elif expected == "FIXED":
        if target not in ctx.diff(repo):
            errs.append(f"P1 {target} not in git diff --name-only {BASE}..HEAD")
        commit = ctx.commit_for(repo, target)
    else:
        commit = ctx.commit_for(repo, target, since_base=False)
    if commit is None:
        errs.append("P1 no verifiable commit (git log + cat-file)")
    # P2 source feature
    if iid != "SANBAO-47":
        text, base = ctx.disk(repo, target), ctx.base_text(repo, target)
        must, must_not = item.get("must_contain_regex"), item.get("must_not_contain_regex")
        if text is None or not text.strip():
            errs.append(f"P2 {target} missing or empty on disk")
        if not must and not must_not:
            errs.append("P2 no source predicate")
        bad_rx = False
        for rx in (r for r in (must, must_not) if r):
            if len(rx) < 6 or TRIVIAL_RX.match(rx):
                errs.append(f"P2 trivial regex {rx!r}")
            try:
                re.compile(rx)
            except re.error as exc:
                bad_rx = True
                errs.append(f"P2 invalid regex {rx!r}: {exc}")
        if not bad_rx:
            if must and not search(must, text):
                errs.append("P2 must_contain_regex misses HEAD")
            if must and expected == "FIXED" and search(must, base):
                errs.append("P2 must_contain_regex already hit v0.3.0 (not a new feature)")
            if must_not and search(must_not, text):
                errs.append("P2 must_not_contain_regex still hits HEAD")
            if must_not and expected == "FIXED" and not search(must_not, base):
                errs.append("P2 must_not_contain_regex never hit v0.3.0 (nothing removed)")
    # P3 guard
    guard, grx = item.get("guard_test_file") or "", item.get("guard_test_regex") or ""
    gtext = ctx.disk(repo, guard)
    if gtext is None or not gtext.strip():
        errs.append(f"P3 guard {guard or '<absent>'} missing or empty")
    elif not grx or len(grx) < 6:
        errs.append("P3 guard_test_regex absent or trivial")
    else:
        try:
            if not search(grx, gtext):
                errs.append("P3 guard_test_regex misses guard file")
        except re.error as exc:
            errs.append(f"P3 invalid guard regex: {exc}")
    if expected == "DEFERRED_W2_LEDGER" and not re.search(rf"^\| `{re.escape(iid)}` \|", sec8, re.M):
        errs.append("P3 not registered in ledger section 八 Wave 2 table")
    return errs, commit


def check_runtime(xstack: dict | None, drills: dict | None, store_head: str, is_ancestor=None) -> tuple[list[str], dict]:
    errs: list[str] = []
    s = (xstack or {}).get("summary") or {}
    asserts = (xstack or {}).get("assertions") or {}
    if not (s.get("allPassed") is True and s.get("passed") == 8 and s.get("total") == 8):
        errs.append(f"P4 xstack summary passed={s.get('passed')} total={s.get('total')} allPassed={s.get('allPassed')}")
    if sorted(asserts) != [f"C{i}" for i in range(1, 9)] or not all(isinstance(v, dict) and v.get("pass") is True for v in asserts.values()):
        errs.append("P4 xstack C1..C8 assertions not all pass")
    xstack_head = ((xstack or {}).get("environment") or {}).get("sage20Head")
    if not (isinstance(xstack_head, str) and COMMIT_RX.match(xstack_head)):
        errs.append(f"P4 xstack sage20Head is not a valid 40-hex commit: {xstack_head!r}")
    elif xstack_head != store_head and not (callable(is_ancestor) and is_ancestor(xstack_head)):
        errs.append(f"P4 xstack sage20Head {xstack_head} is not bound to or an ancestor of Sage-2.0 HEAD {store_head}")
    mods = (((drills or {}).get("batch4_redteam_drills") or {}).get("modules")) or []
    tests = sum(int(m.get("tests", 0)) for m in mods)
    passed = sum(int(m.get("passed", 0)) for m in mods)
    if len(mods) != 3 or any(m.get("failed") != 0 or m.get("passed") != m.get("tests") or not m.get("tests") for m in mods):
        errs.append(f"P4 cloud red-team drills not all green ({passed}/{tests} over {len(mods)} modules)")
    gate = (drills or {}).get("gate_full") or {}
    if not (gate.get("ok") is True and gate.get("failed_steps") == 0 and gate.get("passed_steps") == gate.get("total_steps") == 22):
        errs.append("P4 cloud drills gate_full is not 22/22 ok")
    return errs, {"xstack": f"{s.get('passed')}/{s.get('total')}", "xstack_store_head": xstack_head,
                  "drill_modules": mods, "drills": f"{passed}/{tests}"}


def load_json(path: str | None) -> dict | None:
    try:
        return json.loads(Path(path).read_text(encoding="utf-8")) if path and Path(path).is_file() else None
    except (OSError, json.JSONDecodeError):
        return None


def audit_ids(audit: dict) -> dict[str, dict]:
    rows = [*audit["repo_isolated_actions"]["sage_native_soul"], *audit["repo_isolated_actions"]["sage_2_0"],
            *audit["repo_isolated_actions"]["sanbao"], *audit["cross_repo_coordinated_actions"]]
    return {r["id"]: r for r in rows}


def check_set(emap: dict, audit: dict) -> list[str]:
    ids = [i.get("id") for i in emap.get("items", [])]
    errs = []
    if len(ids) != len(set(ids)):
        errs.append("P0 duplicate ids in evidence map")
    want = set(audit_ids(audit)) | set(SUPPLEMENTARY)
    if set(ids) != want or len(audit_ids(audit)) != 136:
        errs.append(f"P0 id set drift: missing={sorted(want - set(ids))} extra={sorted(set(ids) - want)}")
    return errs


def verify(emap: dict, audit: dict, ctx: Ctx, xstack: dict | None, drills: dict | None) -> dict:
    sec8 = ledger_section_8(ctx)
    res = {"open": check_set(emap, audit), "items": {}, "surfaces": [], "followups": [], "commits": {}}
    for item in emap.get("items", []):
        errs, commit = check_item(item, ctx, sec8)
        res["items"][item["id"]] = {"errors": errs, "commit": commit}
        res["open"] += [f"{item['id']}: {e}" for e in errs]
    rt_errs, res["runtime"] = check_runtime(xstack, drills, ctx.head("store"), lambda sha: ctx.is_ancestor("store", sha))
    res["open"] += rt_errs
    verified = {k for k, v in res["items"].items() if not v["errors"]}
    for kind in ("surfaces", "followups"):
        for row in emap.get(kind, []):
            repo, anchor = row.get("repo"), row.get("anchor_file", "")
            errs = [] if repo in ctx.roots else [f"unknown repo {repo}"]
            text = ctx.disk(repo, anchor) if not errs else None
            if not errs and not search(row.get("anchor_regex") or "(?!)", text):
                errs.append(f"anchor {anchor} regex misses HEAD")
            upgraded = kind == "surfaces" and row.get("to_tier") != row.get("from_tier")
            if upgraded and (anchor not in ctx.diff(repo) or search(row["anchor_regex"], ctx.base_text(repo, anchor))):
                errs.append("tier upgrade lacks a new v0.3.0..HEAD feature")
            errs += [f"closing id {c} not VERIFIED" for c in row.get("closing_ids", []) if c not in verified]
            commit = ctx.commit_for(repo, anchor, since_base=False) if not errs else None
            if not errs and commit is None:
                errs.append("anchor has no verifiable commit")
            res[kind].append({"row": row, "errors": errs, "commit": commit})
            res["open"] += [f"{kind[:-1]} {row.get('surface') or row.get('id')}: {e}" for e in errs]
    for kind, want in (("surfaces", 19), ("followups", 16)):
        if len(emap.get(kind, [])) != want:
            res["open"].append(f"{kind}: {len(emap.get(kind, []))} rows (expected {want})")
    for key, ref in (emap.get("runtime_commits") or {}).items():
        repo, sha = ref.get("repo"), ref.get("commit", "")
        ok = repo in ctx.roots and ctx.is_ancestor(repo, sha)
        res["commits"][key] = sha if ok else None
        if not ok:
            res["open"].append(f"runtime commit {key} {sha} not an ancestor commit of {repo} HEAD")
    return res


def self_test(emap: dict, audit: dict, ctx: Ctx, xstack: dict | None, drills: dict | None) -> int:
    sec8 = ledger_section_8(ctx)
    fixed = next(i for i in emap["items"] if i["disposition"] == "FIXED" and i.get("must_contain_regex"))
    deferred = next(i for i in emap["items"] if i["disposition"] == "DEFERRED_W2_LEDGER")
    is_store_anc = lambda sha: ctx.is_ancestor("store", sha)
    probes = [
        ("tampered regex", lambda: check_item({**fixed, "must_contain_regex": r"ZZ_NEVER_PRESENT_\d{97}"}, ctx, sec8)[0]),
        ("trivial regex", lambda: check_item({**fixed, "must_contain_regex": ".*"}, ctx, sec8)[0]),
        ("target outside v0.3.0..HEAD diff", lambda: check_item({**fixed, "target_file": "no/such/file.py"}, ctx, sec8)[0]),
        ("missing guard test", lambda: check_item({**fixed, "guard_test_file": "no/such_tests.py"}, ctx, sec8)[0]),
        ("deferred id absent from section 八", lambda: check_item(deferred, ctx, sec8.replace(f"`{deferred['id']}`", "`X`"))[0]),
        ("xstack passed=7", lambda: check_runtime({**xstack, "summary": {**(xstack or {}).get("summary", {}), "passed": 7}}, drills, ctx.head("store"), is_store_anc)[0]),
        ("drill failed=1", lambda: check_runtime(xstack, _break_drill(drills), ctx.head("store"), is_store_anc)[0]),
        ("id set missing one item", lambda: check_set({**emap, "items": emap["items"][1:]}, audit)),
        ("xstack unbound sage20Head", lambda: check_runtime({**(xstack or {}), "environment": {**((xstack or {}).get("environment") or {}), "sage20Head": "f" * 40}}, drills, ctx.head("store"), is_store_anc)[0]),
    ]
    bad = [name for name, run in probes if not run()]
    for name, _ in probes:
        print(f"{'FAIL' if name in bad else 'PASS'} probe rejected: {name}")
    if bad:
        print(f"FAIL self-test: {len(bad)} tamper probe(s) slipped through", file=sys.stderr)
        return 1
    print(f"PASS self-test: {len(probes)}/{len(probes)} tamper probes rejected (non-zero OPEN)")
    return 0


def _break_drill(drills: dict | None) -> dict:
    broken = copy.deepcopy(drills or {})
    mods = (broken.get("batch4_redteam_drills") or {}).get("modules") or [{}]
    mods[0]["failed"] = 1
    return broken


def main(argv: list[str]) -> int:
    emap = json.loads(MAP_PATH.read_text(encoding="utf-8"))
    audit_path = os.environ.get("SAGE_AUDIT_R2_JSON") or next((p for p in AUDIT_CANDIDATES if Path(p).is_file()), None)
    audit = load_json(audit_path)
    if audit is None:
        print("[OPEN] audit-r2 05-segmented-findings-and-actions.json not found; clone "
              "https://github.com/lillian-maker/sage-audit.git to /private/tmp/sage-audit-verify", file=sys.stderr)
        return 1
    ctx = Ctx()
    xstack = load_json(os.environ.get("SAGE_XSTACK_EVIDENCE") or XSTACK_DEFAULT)
    drills = load_json(os.environ.get("SAGE_CLOUD_DRILLS_EVIDENCE") or DRILLS_DEFAULT)
    if "--self-test" in argv:
        return self_test(emap, audit, ctx, xstack, drills)
    res = verify(emap, audit, ctx, xstack, drills)
    items = emap["items"]
    core = [i for i in items if i["id"] not in SUPPLEMENTARY]
    ok_core = [i for i in core if not res["items"][i["id"]]["errors"]]
    ok_sup = [i for i in items if i["id"] in SUPPLEMENTARY and not res["items"][i["id"]]["errors"]]
    by = {d: sum(1 for i in ok_core if i["disposition"] == d) for d in ("FIXED", "REJECTED_WITH_PROOF", "DEFERRED_W2_LEDGER")}
    if "--verbose" in argv:
        for i in items:
            r = res["items"][i["id"]]
            print(f"[{'OPEN' if r['errors'] else 'VERIFIED'}] {i['id']} {i['repo']} {i['disposition']} {i.get('target_file')} @{r['commit']}")
    for line in res["open"]:
        print(f"[OPEN] {line}", file=sys.stderr)
    heads = " · ".join(f"{k} {ctx.head(k)}" for k in ("soul", "store", "sanbao"))
    print(f"Audit-R2 closure verifier — baseline {BASE}..HEAD · {heads}")
    print(f"surfaces {sum(1 for s in res['surfaces'] if not s['errors'])}/{len(res['surfaces'])} · "
          f"follow-ups {sum(1 for f in res['followups'] if not f['errors'])}/{len(res['followups'])} · "
          f"cloud red-team drills {res['runtime']['drills']} · runtime commits {sum(1 for v in res['commits'].values() if v)}/{len(res['commits'])}")
    print(f"{len(ok_core)}/136 + {len(ok_sup)}/5 VERIFIED ({by['FIXED']} FIXED · {by['REJECTED_WITH_PROOF']} REJECTED_WITH_PROOF · "
          f"{by['DEFERRED_W2_LEDGER']} DEFERRED_W2_LEDGER), xstack {res['runtime']['xstack']}, {len(res['open'])} OPEN")
    if res["open"]:
        return 1
    if "--write-ledger" in argv:
        from audit_r2_ledger_render import render_ledger  # noqa: PLC0415 - optional writer, same directory
        out = Path(argv[argv.index("--write-ledger") + 1])
        out.write_text(render_ledger(emap, audit_ids(audit), res, ctx), encoding="utf-8")
        print(f"ledger written: {out.name} ({len(out.read_text(encoding='utf-8').splitlines())} lines)")
    return 0


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    sys.exit(main(sys.argv[1:]))
