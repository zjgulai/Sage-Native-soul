#!/usr/bin/env python3
"""Deterministic GitHub Pages full-asset site assembler for Sage-Native-soul.

Assembles all public constitutional documents, pinned contracts, interactive offline
HTML blueprints, and public planning/analysis drafts into `--out <target_dir>` while
supporting BOTH:
  1. Repository-root relative paths (`docs/...`, `drafts/...`, `CONTEXT.md`, `README.md`)
  2. Portal-root & historical Pages relative paths (`index.html`, `product/...`, `api/...`,
     `architecture/...`, `contracts/...`, `workflows/...`, `integration/...`)

Strictly excludes volatile/local noise (`tmp/`, `.impeccable/`, `__pycache__/`,
`*.pyc`, `.DS_Store`, `Thumbs.db`) and writes `.nojekyll`.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[1]

ROOT_FILES: tuple[str, ...] = (
    "CONSTITUTION.md",
    "CONTEXT.md",
    "README.md",
    "AGENTS.md",
    "LICENSE",
)

DOCS_SUBDIRS: tuple[str, ...] = (
    "api",
    "architecture",
    "contracts",
    "decisions",
    "governance",
    "integration",
    "knowledge",
    "portal",
    "product",
    "specs",
    "workflows",
)

DOCS_TOP_FILES: tuple[str, ...] = (
    "constitution-manifest.json",
)

ARCHIVE_DRAFTS_BASE = "https://github.com/zjgulai/Sage-Native-soul/blob/main/drafts/"

EXCLUDED_NAMES: frozenset[str] = frozenset({
    "tmp",
    ".impeccable",
    "__pycache__",
    ".DS_Store",
    "Thumbs.db",
    ".git",
    ".kiro",
    "_site",
    "node_modules",
    ".venv",
})

EXCLUDED_SUFFIXES: tuple[str, ...] = (".pyc", ".pyo", ".pyd")

ROOT_BOUND_TARGETS: tuple[str, ...] = (
    "CONSTITUTION.md",
    "CONTEXT.md",
    "README.md",
    "AGENTS.md",
    "LICENSE",
    "docs/",
)


def is_excluded(rel_parts: tuple[str, ...]) -> bool:
    for part in rel_parts:
        if part in EXCLUDED_NAMES:
            return True
    if rel_parts and rel_parts[-1].endswith(EXCLUDED_SUFFIXES):
        return True
    return False


def iter_clean_files(base_dir: Path) -> list[Path]:
    if not base_dir.is_dir():
        raise FileNotFoundError(f"required source directory missing: {base_dir}")
    files: list[Path] = []
    for candidate in sorted(base_dir.rglob("*")):
        rel = candidate.relative_to(base_dir)
        if is_excluded(rel.parts):
            continue
        if candidate.is_file():
            files.append(candidate)
    return files


def rewrite_portal_root_links(html_text: str) -> str:
    """Adapt `docs/index.html` links when hoisted one directory up to `<site>/index.html`."""
    out = html_text
    for target in ROOT_BOUND_TARGETS:
        out = out.replace(f'href="../{target}', f'href="{target}')
        out = out.replace(f"href='../{target}", f"href='{target}")
    return out


def rewrite_archived_drafts_links(text: str) -> str:
    """Convert any residual relative `drafts/` links inside emitted Pages docs to archive URLs."""
    text = re.sub(
        r"(\]\()(?:\.\./)*drafts/([^)#\s]+)(#[^)\s]*)?(\))",
        lambda m: f"{m.group(1)}{ARCHIVE_DRAFTS_BASE}{m.group(2)}{m.group(3) or ''}{m.group(4)}",
        text,
    )
    text = re.sub(
        r"""(\b(?:href|src)=["'])(?:\.\./)*drafts/([^"'#\s]+)(#[^"'\s]*)?(["'])""",
        lambda m: f"{m.group(1)}{ARCHIVE_DRAFTS_BASE}{m.group(2)}{m.group(3) or ''}{m.group(4)}",
        text,
    )
    return text


def rewrite_hoisted_docs_links(text: str, depth_under_docs: int) -> str:
    """Adapt `../../<root_target>` links when `docs/<subdir>/...` is mirrored at `<site>/<subdir>/...`."""
    old_prefix = "../" * (depth_under_docs + 1)
    new_prefix = "../" * depth_under_docs
    targets_alt = "|".join(re.escape(t) for t in ROOT_BOUND_TARGETS)
    md_pat = re.compile(r"(\]\()" + re.escape(old_prefix) + f"({targets_alt})")
    html_pat = re.compile(r"""(\b(?:href|src)=["'])""" + re.escape(old_prefix) + f"({targets_alt})")
    out = md_pat.sub(r"\1" + new_prefix + r"\2", text)
    out = html_pat.sub(r"\1" + new_prefix + r"\2", out)
    return rewrite_archived_drafts_links(out)


def validate_output_path(root: Path, out_dir: Path) -> None:
    resolved_root = root.resolve()
    resolved_out = out_dir.resolve()
    if resolved_out in (resolved_root, Path("/"), resolved_root / ".git", resolved_root / "docs"):
        raise ValueError(f"refusing unsafe --out target directory: {resolved_out}")
    if resolved_root in resolved_out.parents and resolved_out.parent == resolved_root:
        if resolved_out.name in ("docs", "drafts", "scripts", ".git", ".github"):
            raise ValueError(f"refusing to overwrite tracked directory: {resolved_out}")


def build_site(root: Path, out_dir: Path) -> dict[str, object]:
    root = root.resolve()
    out_dir = out_dir.resolve()
    validate_output_path(root, out_dir)

    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    copied_count = 0
    total_bytes = 0

    def write_bytes(dest: Path, payload: bytes) -> None:
        nonlocal copied_count, total_bytes
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(payload)
        copied_count += 1
        total_bytes += len(payload)

    def copy_verbatim(src: Path, dest: Path) -> None:
        write_bytes(dest, src.read_bytes())

    # 1. Root constitutional entry files
    for fname in ROOT_FILES:
        src = root / fname
        if not src.is_file():
            raise FileNotFoundError(f"missing required root file: {src}")
        copy_verbatim(src, out_dir / fname)

    # 2. Portal homepage at both `<site>/docs/index.html` (verbatim) and `<site>/index.html` (hoisted)
    portal_src = root / "docs" / "index.html"
    if not portal_src.is_file():
        raise FileNotFoundError(f"missing portal index: {portal_src}")
    portal_text = portal_src.read_text(encoding="utf-8")
    write_bytes(out_dir / "docs" / "index.html", portal_text.encode("utf-8"))
    write_bytes(out_dir / "index.html", rewrite_portal_root_links(portal_text).encode("utf-8"))

    # 2b. Top-level docs JSON manifests (e.g. constitution-manifest.json)
    for fname in DOCS_TOP_FILES:
        src = root / "docs" / fname
        if src.is_file():
            copy_verbatim(src, out_dir / "docs" / fname)
            copy_verbatim(src, out_dir / fname)

    # 3. All `docs/<subdir>/**` at both `<site>/docs/<subdir>/**` and `<site>/<subdir>/**` (hoisted)
    # Note: `docs/contracts/**` is always copied verbatim to preserve contracts-pin.json SHA-256 100%.
    for subdir in DOCS_SUBDIRS:
        src_base = root / "docs" / subdir
        for src_file in iter_clean_files(src_base):
            rel_in_subdir = src_file.relative_to(src_base)
            if subdir != "contracts" and src_file.suffix in (".md", ".html"):
                raw_text = src_file.read_text(encoding="utf-8")
                write_bytes(
                    out_dir / "docs" / subdir / rel_in_subdir,
                    rewrite_archived_drafts_links(raw_text).encode("utf-8"),
                )
            else:
                copy_verbatim(src_file, out_dir / "docs" / subdir / rel_in_subdir)

            # Hoisted compatibility mirror under `<site>/<subdir>/...`
            hoisted_dest = out_dir / subdir / rel_in_subdir
            if src_file.suffix in (".md", ".html"):
                depth_under_docs = len(rel_in_subdir.parts)
                adapted = rewrite_hoisted_docs_links(
                    src_file.read_text(encoding="utf-8"),
                    depth_under_docs=depth_under_docs,
                )
                write_bytes(hoisted_dest, adapted.encode("utf-8"))
            else:
                copy_verbatim(src_file, hoisted_dest)

    # 4. Physical isolation (W1-03): `drafts/` is intentionally NOT copied into public Pages `_site`.

    # 5. Disable Jekyll processing on GitHub Pages
    write_bytes(out_dir / ".nojekyll", b"")

    html_files = sorted(str(p.relative_to(out_dir)) for p in out_dir.rglob("*.html"))
    md_files = sorted(str(p.relative_to(out_dir)) for p in out_dir.rglob("*.md"))
    json_files = sorted(str(p.relative_to(out_dir)) for p in out_dir.rglob("*.json"))

    return {
        "out_dir": str(out_dir),
        "total_files": copied_count,
        "total_bytes": total_bytes,
        "html_count": len(html_files),
        "md_count": len(md_files),
        "json_count": len(json_files),
    }


def verify_assembled_site(root: Path, site_dir: Path) -> int:
    import importlib.util
    script = root / "scripts" / "soul_gate_checks.py"
    spec = importlib.util.spec_from_file_location("soul_gate_checks_pages_verify", script)
    if spec is None or spec.loader is None:
        print(f"FAIL cannot load {script}", file=sys.stderr)
        return 1
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    errors, summary = mod.gate_6_repo_and_pages_zero_deadlinks(root, site_dir)
    if errors:
        print(f"FAIL build_pages_site --verify-site ({len(errors)} error(s)):", file=sys.stderr)
        for err in errors[:20]:
            print(f"  - {err}", file=sys.stderr)
        return 1
    print(f"PASS build_pages_site --verify-site — {summary}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Assemble or verify Sage-Native-soul GitHub Pages artifact directory.")
    parser.add_argument("--out", default=None, help="Target output directory (e.g. _site)")
    parser.add_argument("--verify-site", default=None, help="Verify an assembled Pages site directory for zero deadlinks & isolation")
    parser.add_argument("--root", default=str(DEFAULT_ROOT), help="Repository root directory")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    if args.verify_site:
        return verify_assembled_site(root, Path(args.verify_site))
    if not args.out:
        parser.error("--out is required unless --verify-site is given")

    summary = build_site(root, Path(args.out))
    print(json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
