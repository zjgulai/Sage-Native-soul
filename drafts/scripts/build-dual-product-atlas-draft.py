#!/usr/bin/env python3
"""100% in-repo self-contained deterministic builder for the Sage x Store Dual-Product Atlas.

Replaces any external `external-source-snapshots/` dependency with tracked repository truth:
- drafts/analysis/dual-product-verified-baseline.json
- CONTEXT.md (106 glossary terms)
- docs/architecture/sage-decisions-native-agenticos-stable.md (86 decisions, D-01..D-86)
- docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md (Wave 1..4)
- docs/contracts/contracts-pin.json (18 SHA-256 pinned contracts)
- docs/contracts/bindings/seat-bindings.v1.json ([5, 5, 6] cold-start bundles)
- drafts/docs/sage-design-dual-product-trace-draft-20261216.json (tracked sanitized trace corpus)

Updates in-place (preserving published GitHub Pages URLs):
- drafts/docs/sage-design-dual-product-trace-draft-20261216.json
- drafts/docs/sage-design-dual-product-atlas-draft-20261216.html
- drafts/docs/sage-design-dual-product-atlas-draft-20261216.md
- drafts/docs/sage-prd-store-ecosystem-draft-20261216.md
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parents[1]
SCRIPTS_ROOT = ROOT / "scripts"
for p in (SCRIPT_DIR, SCRIPTS_ROOT):
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from dual_product_atlas_sections import (  # noqa: E402
    render_atlas_baseline_sections,
    render_atlas_md_section11,
    render_store_prd_section15,
)
from prd_blueprint_parsers import (  # noqa: E402
    parse_contracts_pin,
    parse_decisions,
    parse_glossary,
)

BASELINE_JSON = ROOT / "drafts/analysis/dual-product-verified-baseline.json"
TRACE_JSON = ROOT / "drafts/docs/sage-design-dual-product-trace-draft-20261216.json"
ATLAS_HTML = ROOT / "drafts/docs/sage-design-dual-product-atlas-draft-20261216.html"
ATLAS_MD = ROOT / "drafts/docs/sage-design-dual-product-atlas-draft-20261216.md"
STORE_PRD_MD = ROOT / "drafts/docs/sage-prd-store-ecosystem-draft-20261216.md"

CONTEXT_MD = ROOT / "CONTEXT.md"
DECISIONS_MD = ROOT / "docs/architecture/sage-decisions-native-agenticos-stable.md"
ROADMAP_MD = ROOT / "docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md"
CONTRACTS_PIN_JSON = ROOT / "docs/contracts/contracts-pin.json"
SEAT_BINDINGS_JSON = ROOT / "docs/contracts/bindings/seat-bindings.v1.json"

SEAMS_DUAL_7D_NOTE = (
    '<div class="note"><strong>双七维门禁与席位模板硬边界（106 项标准术语 · D-73/D-74/D-85/D-86）：</strong>'
    '严格区分<strong>供给准入七维门禁（<code>GATE-ADM-7D</code>）</strong>（来源许可/官方签名版本锁/契约安全/独立验收/主体授权/运行依赖/活跃窗口，产出准入 <code>approved</code> 事实）'
    '与<strong>运行就绪七维门禁（<code>GATE-RUN-7D</code>）</strong>（<code>mounted / observed / enabled / approved / compatible / authorized / available</code> 七盏实时独立布尔灯，必选未全绿锁定 <code>partial_blocked</code>）。'
    '<strong>专家模板</strong>按不可变席位 ID（<code>MGT-001..003 / AGT-001..050</code>）与职责槽组合六类资产，首发三套冷启动包锁定 <code>[5, 5, 6]</code> 核心必选席位；图上的箭头、购买和挂载均不自动授予外部经营写权限。</div>'
)


def load_and_verify_baseline() -> dict[str, object]:
    if not ROADMAP_MD.exists():
        raise AssertionError(f"missing roadmap authority doc: {ROADMAP_MD}")
    baseline = json.loads(BASELINE_JSON.read_text(encoding="utf-8"))
    decisions = parse_decisions(DECISIONS_MD)
    glossary = parse_glossary(CONTEXT_MD)
    contracts_pin = parse_contracts_pin(CONTRACTS_PIN_JSON)
    seat_bindings = json.loads(SEAT_BINDINGS_JSON.read_text(encoding="utf-8"))
    cold_counts = [len(b["required_seat_ids"]) for b in seat_bindings.get("cold_start_bundles", [])]

    counts = baseline["constitutional_counts"]
    if len(decisions) != counts["decisions"] or decisions[-1]["id"] != "D-86":
        raise AssertionError("decisions count mismatch against dual-product-verified-baseline.json")
    if len(glossary) != counts["glossary_terms"]:
        raise AssertionError("glossary count mismatch against dual-product-verified-baseline.json")
    if contracts_pin["count"] != counts["pinned_contracts"]:
        raise AssertionError("pinned contracts count mismatch against dual-product-verified-baseline.json")
    if cold_counts != counts["cold_start_required_seats"]:
        raise AssertionError(f"cold-start seat counts mismatch: {cold_counts}")
    return baseline


def build_trace_payload(trace: dict[str, object], baseline: dict[str, object]) -> dict[str, object]:
    meta = dict(trace["metadata"])  # type: ignore[arg-type]
    meta["updated"] = baseline["baseline_date"]
    meta["schema_version"] = "design-trace-20261218"
    meta["in_repo_self_contained"] = True
    meta["verified_baseline_file"] = "drafts/analysis/dual-product-verified-baseline.json"
    for item in meta.get("lineage", []):  # type: ignore[union-attr]
        item["in_repo_corpus"] = "drafts/docs/sage-design-dual-product-trace-draft-20261216.json"
        item["verified_baseline"] = "drafts/analysis/dual-product-verified-baseline.json"

    meta["constitutional_alignment"] = {
        "baseline_date": baseline["baseline_date"],
        "counts": baseline["constitutional_counts"],
        "dual_product_verified_state": baseline["dual_product_verified_state"],
        "dual_seven_dim_gates": baseline["dual_seven_dim_gates"],
        "resolved_rulings_a_to_g": baseline["resolved_rulings_a_to_g"],
        "cold_start_bundles_summary": baseline["cold_start_bundles_summary"],
        "wave_roadmap_and_train": baseline["wave_roadmap_and_train"],
        "ud29_commercial_freeze": baseline["ud29_commercial_freeze"],
    }
    trace["metadata"] = meta

    for edge in trace.get("contributions", []):  # type: ignore[union-attr]
        asset = edge.get("asset")
        if isinstance(asset, str) and "103 项经营术语" in asset:
            edge["asset"] = asset.replace("103 项经营术语", "106 项标准经营术语（初审快照记录含 18 条 _避免混用_ 误用护栏）")
        elif isinstance(asset, str) and "（含 18 条 _避免混用_ 误用护栏）" in asset and "106 项标准经营术语" in asset:
            pass
    return trace


def build_atlas_html(raw_html: str, trace: dict[str, object], baseline: dict[str, object]) -> str:
    out = raw_html
    out = re.sub(
        r'<meta name="updated" content="[^"]+">',
        f'<meta name="updated" content="{baseline["baseline_date"]}">',
        out,
        count=1,
    )
    out = re.sub(
        r'<span class="status">设计草稿 · [^<]+</span>',
        f'<span class="status">设计草稿 · 已对齐 D-01～D-86 / 106 术语 / 18 契约锁 · {baseline["baseline_date"]}</span>',
        out,
        count=1,
    )

    # Sidebar links for verified baseline & Wave 1..4 release train
    nav_target = '<a class="nav-item" href="#six-type-standard"><span>六类接入与验收标准</span></a>'
    nav_extra = (
        '<a class="nav-item" href="#store-rebuild"><span>双产品实态与 A～G 裁决</span><span class="nav-badge">52+5</span></a>'
        '<a class="nav-item" href="#wave-release-train"><span>Wave 1→4 发版与兼容</span><span class="nav-badge">18锁</span></a>'
    )
    if 'href="#wave-release-train"' not in out:
        if nav_target not in out:
            raise AssertionError("missing six-type-standard nav anchor in Atlas HTML")
        out = out.replace(nav_target, nav_target + nav_extra, 1)

    # Update dual 7D gate note at end of #pages
    out, n_note = re.subn(
        r'<div class="note">(?:七维事实分别显示|<strong>双七维门禁与席位模板硬边界).*?</div>\n</section>',
        SEAMS_DUAL_7D_NOTE + "\n</section>",
        out,
        count=1,
        flags=re.S,
    )
    if n_note != 1:
        raise AssertionError("failed to update dual 7D gate note in Atlas HTML")

    # Replace #store-rebuild (+ #wave-release-train) with deterministic baseline sections
    rendered_sections = render_atlas_baseline_sections(baseline)
    if "<!-- BEGIN AUTO-SYNC:DUAL-PRODUCT-BASELINE -->" in out:
        out, n_sec = re.subn(
            r"<!-- BEGIN AUTO-SYNC:DUAL-PRODUCT-BASELINE -->.*?<!-- END AUTO-SYNC:DUAL-PRODUCT-BASELINE -->",
            rendered_sections,
            out,
            count=1,
            flags=re.S,
        )
    else:
        out, n_sec = re.subn(
            r'<section class="section" id="store-rebuild" aria-labelledby="storeRebuildTitle">.*?</section>',
            rendered_sections,
            out,
            count=1,
            flags=re.S,
        )
    if n_sec != 1:
        raise AssertionError("failed to update #store-rebuild baseline section in Atlas HTML")

    trace_str = json.dumps(trace, ensure_ascii=False, separators=(",", ":"))
    pages_str = json.dumps(trace["pages"], ensure_ascii=False, separators=(",", ":"))

    m_t = re.search(r'(<script id="design-trace-data" type="application/json">)(.*?)(</script>)', out, re.S)
    if not m_t:
        raise AssertionError("missing design-trace-data script block")
    out = out[:m_t.start()] + m_t.group(1) + trace_str + m_t.group(3) + out[m_t.end():]

    m_p = re.search(r'(<script id="page-design-data" type="application/json">)(.*?)(</script>)', out, re.S)
    if not m_p:
        raise AssertionError("missing page-design-data script block")
    out = out[:m_p.start()] + m_p.group(1) + pages_str + m_p.group(3) + out[m_p.end():]

    if not out.endswith("\n"):
        out += "\n"
    return out


def sync_companion_markdowns(baseline: dict[str, object]) -> tuple[str, str]:
    atlas_md = ATLAS_MD.read_text(encoding="utf-8")
    atlas_md = re.sub(r"(?m)^updated:\s*\d{4}-\d{2}-\d{2}$", f"updated: {baseline['baseline_date']}", atlas_md, count=1)
    idx_atlas = atlas_md.index('<a id="store-rebuild"></a>')
    new_atlas_md = atlas_md[:idx_atlas] + render_atlas_md_section11(baseline)

    store_md = STORE_PRD_MD.read_text(encoding="utf-8")
    store_md = re.sub(r"(?m)^updated:\s*\d{4}-\d{2}-\d{2}$", f"updated: {baseline['baseline_date']}", store_md, count=1)
    store_md = store_md.replace(
        "（2026-12-16 起正式决策已编至 D-65；本稿的 E 编号仍是 D-12 内的补充标识，不与之冲突。）",
        "（截至 2026-12-18 正式决策已编至 D-01～D-86 共 86 项；本稿的 E 编号仍是 D-12 内的补充标识，不与之冲突。）",
    )
    idx_store = store_md.index('<a id="engineering-handover"></a>')
    new_store_md = store_md[:idx_store] + render_store_prd_section15(baseline)
    return new_atlas_md, new_store_md


def write_if_changed(path: Path, content: str, check_only: bool, drifted: list[str]) -> bool:
    old = path.read_text(encoding="utf-8")
    if old == content:
        return False
    if check_only:
        drifted.append(str(path.relative_to(ROOT)))
        return True
    path.write_text(content, encoding="utf-8")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="100% in-repo deterministic Dual-Product Atlas builder.")
    parser.add_argument("--check", action="store_true", help="Verify outputs match without writing files.")
    args = parser.parse_args()

    baseline = load_and_verify_baseline()
    trace = json.loads(TRACE_JSON.read_text(encoding="utf-8"))
    updated_trace = build_trace_payload(trace, baseline)
    trace_json_text = json.dumps(updated_trace, ensure_ascii=False, separators=(",", ":")) + "\n"

    updated_html = build_atlas_html(ATLAS_HTML.read_text(encoding="utf-8"), updated_trace, baseline)
    updated_atlas_md, updated_store_md = sync_companion_markdowns(baseline)

    drifted: list[str] = []
    changes = {
        str(TRACE_JSON.relative_to(ROOT)): write_if_changed(TRACE_JSON, trace_json_text, args.check, drifted),
        str(ATLAS_HTML.relative_to(ROOT)): write_if_changed(ATLAS_HTML, updated_html, args.check, drifted),
        str(ATLAS_MD.relative_to(ROOT)): write_if_changed(ATLAS_MD, updated_atlas_md, args.check, drifted),
        str(STORE_PRD_MD.relative_to(ROOT)): write_if_changed(STORE_PRD_MD, updated_store_md, args.check, drifted),
    }
    if args.check:
        if drifted:
            print(f"FAIL: dual-product atlas outputs out of sync: {drifted}", file=sys.stderr)
            return 1
        print("OK: dual-product atlas outputs 100% in sync (0 byte drift).")
        return 0

    print(json.dumps({"ok": True, "baseline_date": baseline["baseline_date"], "changed": changes}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
