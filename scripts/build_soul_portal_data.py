#!/usr/bin/env python3
"""Build Sage-Native-soul portal JSON shards and SQLite FTS5 knowledge index.

Pure Python 3.12 standard library. Reads tracked repository truth dynamically
with zero fabricated records and zero mutations to docs/contracts/.
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import sys
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[1]
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from portal_lib import (  # noqa: E402
    EXPECTED_PIN_SHA256,
    assemble_all_shards,
    collect_source_bundle,
    load_repo_parsers,
    verify_shards_and_db,
    write_outputs,
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Compile Sage-Native-soul portal shards and SQLite FTS5 index.")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT, help="Repository root path")
    parser.add_argument("--db-out", type=Path, default=None, help="Override SQLite FTS5 output path")
    parser.add_argument("--today", default=None, help="Override clock date YYYY-MM-DD")
    parser.add_argument("--check", action="store_true", help="Verify existing generated shards and SQLite index")
    parser.add_argument("--self-test", action="store_true", help="Build into repo outputs and execute full assertion suite")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit JSON summary")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    root = args.root.resolve()
    raw_db_out = args.db_out or (Path(p) if (p := os.environ.get("SAGE_PORTAL_DB_PATH", "").strip()) else None)
    db_out = (
        (root / raw_db_out).resolve()
        if (raw_db_out is not None and not raw_db_out.is_absolute())
        else (raw_db_out.resolve() if raw_db_out is not None else None)
    )
    today = datetime.date.fromisoformat(args.today) if args.today else datetime.date.today()

    if args.check:
        parsers = load_repo_parsers(root)
        sp_mod = parsers["sp"]
        truth = sp_mod.load_contract_truth(root)
        report = verify_shards_and_db(root, sp_mod, truth, check_disk=True, db_path=db_out)
        if args.as_json:
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            print(f"PASS build_soul_portal_data --check · counts={report['entity_counts']} · drafts_leaked={report['drafts_leaked']} · scan_hits={report['scan_total_hits']}")
        return 0

    bundle = collect_source_bundle(root, today)
    shards, build_meta = assemble_all_shards(bundle, root=root)
    sizes = write_outputs(root, shards, build_meta, db_path=db_out)

    if args.self_test:
        report = verify_shards_and_db(root, bundle["sp_mod"], bundle["sanitization_truth"], check_disk=True, db_path=db_out)
        report["sizes_bytes"] = sizes
        p07 = shards["architecture.json"]["p07_convergence"]["evidence_denominators_3"]
        p09 = shards["architecture.json"]["p09_governance"]["dev10_dag"]
        k0k8 = len(shards["architecture.json"]["p09_governance"]["half_life_decay"]["curves"])
        p06 = shards["pm-studio.json"]["p06_onboarding"]["l0_wave_bars"]
        rd_s = shards["rd-workbench.json"]["p11_trace_hub"]
        cat_s = shards["catalog-index.json"]
        pano_s = shards["panorama.json"]
        pm_s = shards["pm-studio.json"]
        p09_g = shards["architecture.json"]["p09_governance"]
        if args.as_json:
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            print(f"PASS build_soul_portal_data --self-test · pin={EXPECTED_PIN_SHA256[:16]}... · counts={report['entity_counts']}")
            print(f"     denominators={[d['total'] for d in p07]} · dev10={len(p09['nodes'])}/{len(p09['edges'])}/acyclic={p09['acyclic']} · l0={[b['total'] for b in p06['batches']]} · k0k8={k0k8}")
            print(f"     p11=anchors:{rd_s['four_col_lineage']['stats']['files']}/{rd_s['four_col_lineage']['stats']['symbols']},errs:{rd_s['error_treemap']['total_http_codes']}+{rd_s['error_treemap']['total_outcome_codes']},mcp:{rd_s['mcp_inspector']['total_tools']} · p13={cat_s['p13_galaxy']['total_items']} · p15={cat_s['p15_reader_tree']['total_docs']}+{cat_s['p15_reader_tree']['total_contracts']}")
            print(f"     wave_p2=loop:{len(pano_s['operating_loop'])},mods:{len(pano_s['p02_house']['desktop_modules'])},svcs:{len(pano_s['p02_house']['platform_services'])},wps:{len(pm_s['p06_onboarding']['initial_work_packages'])},scn:{len(pm_s['p05_matrix']['acceptance_scenarios_52'])},seg:{len(pm_s['p05_matrix']['seller_segments_52'])},plans:{len(pm_s['p06_onboarding']['commercial_catalog']['plans'])}+{len(pm_s['p06_onboarding']['commercial_catalog']['credit_packs'])},gov:{len(p09_g['ud_items'])}/{len(p09_g['gap_items'])}/{len(p09_g['wave2_deferred'])},glossary:{cat_s['plain_glossary_count']}")
            print(f"     drafts_leaked={report['drafts_leaked']} · scan_hits={report['scan_total_hits']} · scan_warnings={report['scan_warnings']} · fts={report['fts_hits']}")
            print(f"     sizes_bytes={sizes}")
        return 0

    out = {"ok": True, "entity_counts": shards["panorama.json"]["entity_counts"], "sizes_bytes": sizes}
    if args.as_json:
        print(json.dumps(out, ensure_ascii=False, indent=2))
    else:
        print(f"OK build_soul_portal_data · counts={out['entity_counts']} · sizes_bytes={sizes}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
