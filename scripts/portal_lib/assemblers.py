"""Shard assemblers, lineage graph builder, SQLite FTS5 writer, and strict self-tests."""
from __future__ import annotations

import datetime
import hashlib
import json
import os
import re
import sqlite3
import tempfile
from collections import Counter
from pathlib import Path
from typing import Any
from urllib.parse import quote

from .extractors import (
    EXPECTED_PIN_SHA256,
    cjk_bigrams,
    portal_href_for,
    sanitize_obj,
    sanitize_text,
)
from .story_builders import augment_story_lineage, build_story_shards, verify_story_contracts
from .rd_vault_builders import build_rd_vault_data, verify_rd_vault_contracts
from .plain_language import enrich_shards_plain_language
from .product_extractors import attach_product_assets, extract_product_assets, verify_product_assets
from .governance_builders import attach_and_index_wave_p2, extract_governance_assets, verify_governance_assets
from .sdp_fabric_builders import attach_and_index_sdp_fabric, verify_sdp_fabric_assets

SHARD_NAMES = (
    "panorama.json",
    "pm-studio.json",
    "architecture.json",
    "rd-workbench.json",
    "catalog-index.json",
)
_BANNED_LITERALS = (
    "[" + "治理" + "]",
    "65" + " 项",
    "D-01～" + "D-65",
    "103" + " 项",
    "104" + " 项",
    "130" + " 全域错误码",
    "26" + " 锁",
    "14" + " → 18",
    "2026-" + "03-31",
    "dr" + "afts" + "/",
)
_D_NUM_RE = re.compile(r"\bD-(\d{2,4})\b")


def _build_lineage(bundle: dict[str, Any]) -> dict[str, dict[str, Any]]:
    lineage: dict[str, dict[str, Any]] = {}

    def ensure(eid: str, etype: str, title: str, subtitle: str) -> dict[str, Any]:
        node = lineage.get(eid)
        if node is None:
            node = {
                "entity_id": eid,
                "entity_type": etype,
                "title": title,
                "subtitle": subtitle,
                "links": {
                    "decisions": [],
                    "capabilities": [],
                    "experts": [],
                    "duty_slots": [],
                    "contracts": [],
                    "workflows": [],
                    "code_anchors": [],
                },
            }
            lineage[eid] = node
        return node

    def add_link(eid: str, bucket: str, target: str) -> None:
        if eid in lineage and target and target not in lineage[eid]["links"][bucket]:
            lineage[eid]["links"][bucket].append(target)

    for d in bundle["decisions"]:
        ensure(d["id"], "decision", f"{d['id']} {d['title']}", d["group"])
    for e in bundle["experts"]:
        ensure(e["id"], "expert", f"{e['id']} {e['alias']} · {e['title']}", e["plane"])
    for c in bundle["caps_info"]["capabilities"]:
        ensure(c["id"], "capability", f"{c['id']} {c['name']}", f"{c['domain_id']} · {c['priority']} · {c['audit_evidence_status']}")
    for s in bundle["duty_slots"]:
        ensure(s["slot_id"], "duty_slot", f"{s['slot_id']} {s['title']}", s["seat_id"])
        add_link(s["slot_id"], "experts", s["seat_id"])
        add_link(s["seat_id"], "duty_slots", s["slot_id"])
    for ct in bundle["pin"]["contracts"]:
        ensure(ct["file"], "contract", Path(ct["file"]).name, f"{ct['kind']} · v{ct['contract_version']}")
    ensure("docs/contracts/contracts-pin.json", "contract", "contracts-pin.json", f"Epoch {bundle['pin']['contract_epoch']} · {bundle['pin']['count']} 份契约锁")
    for w in bundle["supply"]["store_workflows"]:
        ensure(w["id"], "workflow", f"{w['id']} {w['slug']}", f"{w['batch']} · {w['price_label']}")
    for w in bundle["supply"]["l0_workflows"]:
        ensure(w["id"], "workflow", f"{w['id']} {w['title']}", f"{w['kind']} · {w['target_wave']}")
    for g in bundle["glossary"]:
        gid = f"glossary:{g['term']}"
        ensure(gid, "glossary", g["term"], g["group"])
    for doc in bundle["docs"]:
        ensure(doc["path"], "doc", doc["title"], f"{doc['group']} · {doc['doc_type']}")

    # Cross-link capabilities ↔ decisions / contracts / code_anchors
    for c in bundle["caps_info"]["capabilities"]:
        cid = c["id"]
        for dref in c["decision_refs"]:
            add_link(cid, "decisions", dref)
            add_link(dref, "capabilities", cid)
        for cf in c["contracts"]:
            add_link(cid, "contracts", cf)
            add_link(cf, "capabilities", cid)
        for af in [*c["symbol_files"], *c["gate_files"], *c["test_files"]]:
            add_link(cid, "code_anchors", af)

    # Cross-link Store workflows ↔ capabilities / experts / duty_slots / contracts
    for w in bundle["supply"]["store_workflows"]:
        wid = w["id"]
        if w["capability_id"]:
            add_link(wid, "capabilities", w["capability_id"])
            add_link(w["capability_id"], "workflows", wid)
        for sid in w["seat_ids"]:
            add_link(wid, "experts", sid)
            add_link(sid, "workflows", wid)
        for sl in w["duty_slot_ids"]:
            add_link(wid, "duty_slots", sl)
            add_link(sl, "workflows", wid)
        for cf in ("docs/contracts/bindings/capability-binding.v1.json", "docs/contracts/sage-access-plan-v1.schema.json"):
            add_link(wid, "contracts", cf)
            add_link(cf, "workflows", wid)

    # Cross-link L0 workflows ↔ capabilities / experts / store workflows
    for w in bundle["supply"]["l0_workflows"]:
        wid = w["id"]
        for cid in w["capability_ids"]:
            add_link(wid, "capabilities", cid)
            add_link(cid, "workflows", wid)
        for sid in w["seat_ids"]:
            add_link(wid, "experts", sid)
            add_link(sid, "workflows", wid)
        for sref in w["store_refs"]:
            add_link(wid, "workflows", sref)
            add_link(sref, "workflows", wid)

    # Cross-link cold start bundles to experts & pin to key decisions
    for b in bundle["cold_start_bundles"]:
        for sid in b["required_seat_ids"]:
            add_link(sid, "contracts", "docs/contracts/bindings/seat-bindings.v1.json")
    for did in ("D-68", "D-87", "D-88"):
        add_link("docs/contracts/contracts-pin.json", "decisions", did)
        add_link(did, "contracts", "docs/contracts/contracts-pin.json")
    for ct in bundle["pin"]["contracts"]:
        add_link("docs/contracts/contracts-pin.json", "contracts", ct["file"])
        add_link(ct["file"], "contracts", "docs/contracts/contracts-pin.json")
    for c in bundle["caps_info"]["capabilities"]:
        if c["id"] == "D04-05":
            add_link("D04-05", "contracts", "docs/contracts/sage-d04-05-seller-sanitization-v1.json")
            add_link("docs/contracts/sage-d04-05-seller-sanitization-v1.json", "capabilities", "D04-05")
    for m_id in ("D-88",):
        for cf in (
            "docs/contracts/schemas/sage-operating-scope-v1.schema.json",
            "docs/contracts/schemas/sage-artifact-bundle-v1.schema.json",
            "docs/contracts/registries/sage-mcp-tools-v1.json",
            "docs/contracts/registries/sage-compatibility-matrix-v1.json",
        ):
            add_link(m_id, "contracts", cf)
            add_link(cf, "decisions", m_id)
    for cl in bundle["supply"]["t_rulings"]:
        ensure(cl["id"], "decision", f"{cl['id']} {cl['target']}", "创始人 T 裁定")
    return lineage


def _build_search_corpus(bundle: dict[str, Any]) -> list[dict[str, Any]]:
    corpus: list[dict[str, Any]] = []
    for d in bundle["decisions"]:
        body = " ".join(x for x in (d.get("decision", ""), d.get("scheme", ""), d.get("case", ""), d.get("pending", "")) if x)
        corpus.append({
            "entity_type": "decision",
            "entity_id": d["id"],
            "title": f"{d['id']} {d['title']}",
            "subtitle": d["group"],
            "body": body,
            "tags": f"decision {d['id']} {d['group']}",
            "path": d.get("file", "docs/architecture/sage-decisions-native-agenticos-stable.md"),
            "url_hash": f"#architect/{d['id']}",
        })
    for g in bundle["glossary"]:
        body = g["desc"] + (f" 避免混用：{g['avoid']}" if g["avoid"] else "")
        corpus.append({
            "entity_type": "glossary",
            "entity_id": g["term"],
            "title": g["term"],
            "subtitle": g["group"],
            "body": body,
            "tags": f"glossary {g['group']}",
            "path": "CONTEXT.md",
            "url_hash": "#library/glossary",
        })
    for c in bundle["caps_info"]["capabilities"]:
        corpus.append({
            "entity_type": "capability",
            "entity_id": c["id"],
            "title": f"{c['id']} {c['name']}",
            "subtitle": f"{c['domain_id']} · {c['priority']} · {c['audit_evidence_status']}",
            "body": f"来源：{c['sources']} 决策：{' '.join(c['decision_refs'])} 追溯：{c['trace_status']} 契约：{' '.join(c['contracts'])}",
            "tags": f"capability {c['domain_id']} {c['priority']} {c['audit_evidence_status']}",
            "path": "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md",
            "url_hash": f"#architect/{c['id']}",
        })
    for e in bundle["experts"]:
        slots = [s["slot_id"] for s in bundle["duty_slots"] if s["seat_id"] == e["id"]]
        corpus.append({
            "entity_type": "expert",
            "entity_id": e["id"],
            "title": f"{e['id']} {e['alias']} · {e['title']}",
            "subtitle": f"{e['plane']} · {e['sub_group']}",
            "body": f"席位 {e['id']}（{e['alias']}）担任 {e['title']}，槽位 {e['slot']}，绑定职责槽：{' '.join(slots)}",
            "tags": f"expert {e['id']} {e['plane']} {' '.join(slots)}",
            "path": "docs/contracts/catalogs/experts-53.v1.json",
            "url_hash": f"#pm/{e['id']}",
        })
    for ct in bundle["pin"]["contracts"]:
        corpus.append({
            "entity_type": "contract",
            "entity_id": ct["file"],
            "title": Path(ct["file"]).name,
            "subtitle": f"{ct['kind']} · v{ct['contract_version']}",
            "body": f"受锁契约 {ct['file']}，类型 {ct['kind']}，版本 {ct['contract_version']}，SHA-256 {ct['sha256']}",
            "tags": f"contract {ct['kind']} epoch-{bundle['pin']['contract_epoch']}",
            "path": ct["file"],
            "url_hash": f"#rd/{Path(ct['file']).name}",
        })
    for w in bundle["supply"]["store_workflows"]:
        corpus.append({
            "entity_type": "workflow",
            "entity_id": w["id"],
            "title": f"{w['id']} {w['slug']}",
            "subtitle": f"{w['batch']} · {w['price_label']}",
            "body": f"Store 工作流 {w['slug']}，绑定 {w['binding_id']}，能力 {w['capability_id']}，席位 {' '.join(w['seat_ids'])}，{w['wave_e_action']}",
            "tags": f"workflow store {w['tier']} {w['slug']} {' '.join(w['seat_ids'])}",
            "path": "docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md",
            "url_hash": f"#pm/{w['id']}",
        })
    for w in bundle["supply"]["l0_workflows"]:
        corpus.append({
            "entity_type": "workflow",
            "entity_id": w["id"],
            "title": f"{w['id']} {w['title']}",
            "subtitle": f"L0 {w['kind'].upper()} · {w['target_wave']}",
            "body": f"{w['source_ref']} 能力 {' '.join(w['capability_ids'])} 席位 {' '.join(w['seat_ids'])} 桶 {w['sanbao_bucket']} 改造 {w['refactor_level']}",
            "tags": f"workflow l0 {w['kind']} {' '.join(w['seat_ids'])}",
            "path": "docs/product/pm-capability-rd-and-onboarding-playbook-stable.md",
            "url_hash": f"#pm/{w['id']}",
        })
    for doc in bundle["docs"]:
        heads = " ".join(h["text"] for h in doc["headings"][:20])
        corpus.append({
            "entity_type": "doc",
            "entity_id": doc["path"],
            "title": doc["title"],
            "subtitle": f"{doc['group']} · {doc['doc_type']} · {doc['updated']}",
            "body": f"{doc['excerpt']} {heads}".strip(),
            "tags": f"doc {doc['group']} {doc['doc_type']} {doc['status']}",
            "path": doc["path"],
            "url_hash": f"#library/doc",
        })
    return corpus


def assemble_all_shards(bundle: dict[str, Any], root: Path | None = None) -> tuple[dict[str, Any], dict[str, str]]:
    """Assemble all 5 portal JSON shards and sanitize every exported string."""
    root_path = root or Path(__file__).resolve().parents[2]
    story = build_story_shards(root_path, bundle)
    manifest = bundle["constitution"]["manifest"]
    caps = bundle["caps_info"]["capabilities"]
    experts = bundle["experts"]
    pin = bundle["pin"]
    sw = bundle["supply"]["store_workflows"]
    lw = bundle["supply"]["l0_workflows"]
    entity_counts = {
        "decisions": len(bundle["decisions"]),
        "glossary": len(bundle["glossary"]),
        "capabilities": len(caps),
        "experts": len(experts),
        "contracts": pin["count"],
        "workflows": len(sw) + len(lw),
        "docs": len(bundle["docs"]),
    }
    generated_at = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    contract_epoch = str(manifest.get("contract_epoch", pin["contract_epoch"]))
    active_wave = str(manifest.get("active_wave", "R-Wave-2"))
    soul_pin_sha = pin["soul_pin_sha256"]

    p0_cnt = sum(1 for c in caps if c["priority"] == "P0")
    p1_cnt = sum(1 for c in caps if c["priority"] == "P1")
    p2_cnt = sum(1 for c in caps if c["priority"] == "P2")
    mgt_cnt = sum(1 for e in experts if e["id"].startswith("MGT-"))
    agt_cnt = sum(1 for e in experts if e["id"].startswith("AGT-"))
    by_kind = dict(sorted(Counter(ct["kind"] for ct in pin["contracts"]).items()))

    panorama = {
        "generated_at": generated_at,
        "contract_epoch": contract_epoch,
        "active_wave": active_wave,
        "soul_pin_sha256": soul_pin_sha,
        "entity_counts": entity_counts,
        "telemetry_cards": [
            {
                "id": "decisions",
                "label": "权威决策总册",
                "value": str(entity_counts["decisions"]),
                "sub": "86 主册 + D-87/D-88 独立裁决",
                "badge": "D-01..D-88",
                "target_seat": "architect",
                "details": ["历史主册 D-01～D-86（86 项）", "D-87 八项宪法统一条款", "D-88 Epoch 1.4 运行时契约裁决"],
            },
            {
                "id": "glossary",
                "label": "标准经营术语",
                "value": str(entity_counts["glossary"]),
                "sub": "含 GATE-ADM-7D / GATE-RUN-7D 消歧",
                "badge": "106 项闭表",
                "target_seat": "library",
                "details": ["权威真源 CONTEXT.md", "覆盖双层状态机、双七维门禁与专家模板", "全站支持中文二元全文检索"],
            },
            {
                "id": "capabilities",
                "label": "MECE 原子能力",
                "value": str(entity_counts["capabilities"]),
                "sub": f"10 域 · 36 子模块 · P0={p0_cnt}/P1={p1_cnt}/P2={p2_cnt}",
                "badge": f"追溯 {bundle['caps_info']['trace_files']}/{bundle['caps_info']['trace_symbols']}",
                "target_seat": "architect",
                "details": [f"优先级分布：P0 {p0_cnt} / P1 {p1_cnt} / P2 {p2_cnt}", f"实时锚点：{bundle['caps_info']['trace_files']} 文件 / {bundle['caps_info']['trace_symbols']} 符号", "三套证据态维度严禁跨表混比"],
            },
            {
                "id": "experts",
                "label": "不可变专家席位",
                "value": str(entity_counts["experts"]),
                "sub": f"{mgt_cnt} MGT 管理 + {agt_cnt} AGT 专家 · 24 职责槽",
                "badge": "[5, 5, 6] 冷启动",
                "target_seat": "pm",
                "details": ["MGT-001..003 管理平面只读聚合", "AGT-001..050 四平面执行席位", "严禁新增第 54 席或以漂移键作主键"],
            },
            {
                "id": "contracts",
                "label": "受锁机器契约",
                "value": f"{pin['count']}/{pin['count']}",
                "sub": f"Epoch v{contract_epoch} · SHA-256 零漂移",
                "badge": soul_pin_sha[:8],
                "target_seat": "rd",
                "details": [f"contracts-pin.json: {soul_pin_sha[:16]}...", f"{by_kind.get('schema', 27)} 份 Schema / 131 错误码 / 24 D04-05 规则", "11 MCP 工具（10 启用 + 1 stub）"],
            },
            {
                "id": "gates",
                "label": "双栈与宪法门禁",
                "value": "8/8 · 22/22",
                "sub": "GA 宪法 8/8 · PG16 门禁 22/22",
                "badge": "全绿校验基线",
                "target_seat": "rd",
                "details": ["12 条工程宪法不变量 INV-01..12", "Store PG16 全量门禁 22/22 PASS（记录锚点）", "DEV-10 DAG 16 节点 / 25 边无环"],
            },
        ],
        "sankey": bundle["supply"]["sankey"],
        "constitution_pyramid": {
            "layers": bundle["constitution"]["layers"],
            "invariants": bundle["constitution"]["invariants"],
        },
        "transition_clocks": bundle["transition_clocks"],
        "role_guides": [
            {"id": "guide-pm", "role": "产品经理", "target_seat": "pm", "title": "供给上架与排期作战台", "summary": "查看 ST-001..009 正式 Credits 定价、L0 41 条工作流分波归口、53 席与三权槽位实名边界。", "metrics": [f"{len(sw)} 条 Store 工作流", f"{len(lw)} 条 L0 归口", f"{len(bundle['supply']['l1_candidates'])} 个 L1 候选包"]},
            {"id": "guide-architect", "role": "架构师", "target_seat": "architect", "title": "宪法不变量与血缘图谱", "summary": "穿透 12 条不变量、88 项裁决、10 域 36 子模块 108 能力、DEV-10 DAG 与跨实体血缘关系。", "metrics": ["12 不变量", f"{entity_counts['decisions']} 裁决", "16 节点 / 25 边 DAG"]},
            {"id": "guide-rd", "role": "研发工程师", "target_seat": "rd", "title": "契约锁与脱敏预检沙盒", "summary": f"核查 {pin['count']} 份契约锁、131 错误码、11 MCP 工具、4 核算器、24 规则并在沙盒实测 .sagepack 预检。", "metrics": [f"{pin['count']} 契约锁", f"{len(bundle['error_codes'])} 错误码", f"{len(bundle['mcp_tools'])} MCP 工具"]},
        ],
        "p02_house": story["p02_house"],
        "p03_roadmap": story["p03_roadmap"],
    }

    pm_studio = {
        "summary": {
            "store_workflows_total": len(sw), "store_mvp_count": sum(1 for w in sw if w["tier"] == "mvp"),
            "store_wave2_count": sum(1 for w in sw if w["tier"] == "wave2_plus"), "store_gap_count": sum(1 for w in sw if w["tier"] == "explicit_gap"),
            "l0_workflows_total": len(lw), "l0_yaml_count": sum(1 for w in lw if w["kind"] == "yaml"), "l0_mas_count": sum(1 for w in lw if w["kind"] == "mas"),
            "l1_candidates_total": len(bundle["supply"]["l1_candidates"]), "experts_total": len(experts), "experts_mgt": mgt_cnt, "experts_agt": agt_cnt,
            "duty_slots_total": len(bundle["duty_slots"]), "blocked_on_human_input": bundle["raci"]["blocked_on_human_input"],
        },
        "store_workflows": sw, "l0_workflows": lw, "l0_wave_summary": bundle["supply"]["l0_wave_summary"],
        "l1_candidates": bundle["supply"]["l1_candidates"], "t_rulings": bundle["supply"]["t_rulings"],
        "cold_start_bundles": bundle["cold_start_bundles"], "experts": experts, "duty_slots": bundle["duty_slots"],
        "raci_sod": {"endpoint": bundle["raci"]["endpoint"], "disjoint_verified": bundle["raci"]["disjoint_verified"], "blocked_on_human_input": bundle["raci"]["blocked_on_human_input"], "human_blocker_note": bundle["raci"]["human_blocker_note"], "staff_slots": bundle["raci"]["staff_slots"]},
        "p04_mindmap": story["p04_mindmap"], "p05_matrix": story["p05_matrix"], "p06_onboarding": story["p06_onboarding"],
    }

    architecture = {
        "summary": {
            "invariants_count": len(bundle["constitution"]["invariants"]), "decisions_count": len(bundle["decisions"]),
            "domains_count": len(bundle["caps_info"]["domains"]), "submodules_count": len(bundle["caps_info"]["submodules"]),
            "capabilities_count": len(caps), "priority_split": {"P0": p0_cnt, "P1": p1_cnt, "P2": p2_cnt},
            "evidence_split": dict(sorted(Counter(c["audit_evidence_status"] for c in caps).items())),
            "trace_status_split": dict(sorted(Counter(c["trace_status"] for c in caps).items())),
            "trace_files": bundle["caps_info"]["trace_files"], "trace_symbols": bundle["caps_info"]["trace_symbols"],
            "dev10_nodes": len(bundle["dev10_dag"]["nodes"]), "dev10_edges": len(bundle["dev10_dag"]["edges"]),
        },
        "invariants": bundle["constitution"]["invariants"], "decisions": bundle["decisions"],
        "domains": bundle["caps_info"]["domains"], "submodules": bundle["caps_info"]["submodules"],
        "capabilities": caps, "dev10_dag": bundle["dev10_dag"], "raci": bundle["raci"], "state_machine": bundle["state_machine"],
        "p07_convergence": story["p07_convergence"], "p08_ontology": story["p08_ontology"], "p09_governance": story["p09_governance"],
    }

    golden = json.loads(json.dumps(bundle["golden_manifest_sample"]))
    io_cfg = golden.get("io_and_calculators")
    if isinstance(io_cfg, dict) and isinstance(io_cfg.get("json_schema_dialect"), str):
        io_cfg["json_schema_dialect"] = io_cfg["json_schema_dialect"].replace("https://", "").replace("http://", "")

    rd_workbench = {
        "summary": {
            "contracts_count": pin["count"], "contract_epoch": contract_epoch, "soul_pin_sha256": soul_pin_sha,
            "mcp_tools_total": bundle["mcp_meta"]["total_tools"], "mcp_enabled_tools": bundle["mcp_meta"]["enabled_tools"], "mcp_stub_tools": bundle["mcp_meta"]["stub_tools"],
            "calculators_count": len(bundle["calculators"]), "error_codes_count": len(bundle["error_codes"]),
            "calculator_outcome_codes_count": len(bundle["calculator_outcome_codes"]), "d04_05_rules_count": len(bundle["d04_05_rules"]),
        },
        "contracts_pin": {"pin_format": pin["pin_format"], "contract_epoch": pin["contract_epoch"], "soul_pin_sha256": soul_pin_sha, "count": pin["count"], "by_kind": by_kind, "contracts": [{**ct, "portal_href": portal_href_for(ct["file"])} for ct in pin["contracts"]]},
        "mcp_tools": bundle["mcp_tools"], "calculators": bundle["calculators"], "error_codes": bundle["error_codes"],
        "calculator_outcome_codes": bundle["calculator_outcome_codes"], "d04_05_rules": bundle["d04_05_rules"], "golden_manifest_sample": golden,
    }

    lineage = _build_lineage(bundle)
    augment_story_lineage(lineage, bundle, story)
    rv = build_rd_vault_data(root_path, bundle, story, lineage)
    rd_workbench.update(p10_gateway=rv["p10_gateway"], p11_trace_hub=rv["p11_trace_hub"], p12_sandbox_meta=rv["p12_sandbox_meta"])
    catalog_index = {
        "counts": entity_counts,
        "glossary": bundle["glossary"],
        "docs": bundle["docs"],
        "search_corpus": _build_search_corpus(bundle),
        "lineage": lineage,
        "p13_galaxy": rv["p13_galaxy"],
        "p14_disambiguation": rv["p14_disambiguation"],
        "p15_reader_tree": rv["p15_reader_tree"],
    }

    enrich_shards_plain_language(bundle, panorama, pm_studio, architecture, rd_workbench, catalog_index)
    product_assets = extract_product_assets(root_path, bundle)
    attach_product_assets(product_assets, panorama, pm_studio, rd_workbench)
    gov_assets = extract_governance_assets(root_path, bundle)
    attach_and_index_wave_p2(bundle, product_assets, gov_assets, panorama, pm_studio, architecture, rd_workbench, catalog_index)
    attach_and_index_sdp_fabric(root_path, bundle, panorama, pm_studio, architecture, rd_workbench, catalog_index)

    shards = sanitize_obj({
        "panorama.json": panorama,
        "pm-studio.json": pm_studio,
        "architecture.json": architecture,
        "rd-workbench.json": rd_workbench,
        "catalog-index.json": catalog_index,
    })
    build_meta = {
        "generated_at": generated_at,
        "contract_epoch": contract_epoch,
        "soul_pin_sha256": soul_pin_sha,
        "entity_counts_json": json.dumps(entity_counts, ensure_ascii=False, separators=(",", ":")),
    }
    return shards, build_meta


def _write_sqlite(db_path: Path, catalog: dict[str, Any], build_meta: dict[str, str]) -> int:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=".soul_portal_", suffix=".sqlite3", dir=str(db_path.parent))
    os.close(fd)
    tmp_path = Path(tmp_name)
    try:
        conn = sqlite3.connect(str(tmp_path))
        try:
            cur = conn.cursor()
            cur.execute("CREATE VIRTUAL TABLE portal_fts USING fts5(entity_type, entity_id, title, subtitle, body, tags, cjk_grams, path, url_hash, tokenize=\"unicode61 tokenchars '-_.'\")")
            cur.execute("CREATE TABLE entities_meta (entity_type TEXT, entity_id TEXT, title TEXT, subtitle TEXT, meta_json TEXT, PRIMARY KEY (entity_type, entity_id))")
            cur.execute("CREATE TABLE lineage_index (entity_id TEXT PRIMARY KEY, entity_type TEXT, payload_json TEXT)")
            cur.execute("CREATE TABLE build_meta (key TEXT PRIMARY KEY, value TEXT)")

            fts_rows = []
            meta_rows = []
            for row in catalog["search_corpus"]:
                grams = cjk_bigrams(f"{row['title']} {row['subtitle']} {row['body']}")
                fts_rows.append((
                    row["entity_type"], row["entity_id"], row["title"], row["subtitle"],
                    row["body"], row["tags"], grams, row["path"], row["url_hash"],
                ))
                meta_rows.append((
                    row["entity_type"], row["entity_id"], row["title"], row["subtitle"],
                    json.dumps({"path": row["path"], "url_hash": row["url_hash"], "tags": row["tags"]}, ensure_ascii=False, separators=(",", ":")),
                ))
            cur.executemany("INSERT INTO portal_fts VALUES (?,?,?,?,?,?,?,?,?)", fts_rows)
            cur.executemany("INSERT OR REPLACE INTO entities_meta VALUES (?,?,?,?,?)", meta_rows)

            lin_rows = [
                (eid, payload["entity_type"], json.dumps(payload, ensure_ascii=False, separators=(",", ":")))
                for eid, payload in catalog["lineage"].items()
            ]
            cur.executemany("INSERT OR REPLACE INTO lineage_index VALUES (?,?,?)", lin_rows)
            cur.executemany("INSERT OR REPLACE INTO build_meta VALUES (?,?)", list(build_meta.items()))
            conn.commit()
        finally:
            conn.close()
        os.chmod(tmp_path, 0o644)
        os.replace(tmp_path, db_path)
    finally:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)
    return db_path.stat().st_size


def write_outputs(root: Path, shards: dict[str, Any], build_meta: dict[str, str], *, db_path: Path | None = None) -> dict[str, int]:
    """Write 5 compact single-line JSON shards + SQLite FTS5 index atomically."""
    out_dir = root / "docs/portal/data"
    out_dir.mkdir(parents=True, exist_ok=True)
    sizes: dict[str, int] = {}
    for name in SHARD_NAMES:
        payload = (json.dumps(shards[name], ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8")
        dest = out_dir / name
        tmp = dest.with_suffix(".json.tmp")
        tmp.write_bytes(payload)
        os.replace(tmp, dest)
        sizes[name] = len(payload)
    target_db = db_path.resolve() if db_path is not None else (root / "tmp/soul-portal/soul_portal.sqlite3")
    sizes["soul_portal.sqlite3"] = _write_sqlite(target_db, shards["catalog-index.json"], build_meta)
    return sizes


def verify_shards_and_db(root: Path, sp_mod: Any, truth: Any, *, check_disk: bool = True, db_path: Path | None = None) -> dict[str, Any]:
    """Run strict denominator, hygiene, link, SQLite, and readiness scan assertions."""
    data_dir = root / "docs/portal/data"
    target_db = db_path.resolve() if db_path is not None else (root / "tmp/soul-portal/soul_portal.sqlite3")
    for name in SHARD_NAMES:
        if not (data_dir / name).is_file():
            raise AssertionError(f"missing shard: docs/portal/data/{name}")
    if check_disk and not target_db.is_file():
        raise AssertionError(f"missing SQLite index: {target_db}")

    pano = json.loads((data_dir / "panorama.json").read_text(encoding="utf-8"))
    pm = json.loads((data_dir / "pm-studio.json").read_text(encoding="utf-8"))
    arch = json.loads((data_dir / "architecture.json").read_text(encoding="utf-8"))
    rd = json.loads((data_dir / "rd-workbench.json").read_text(encoding="utf-8"))
    cat = json.loads((data_dir / "catalog-index.json").read_text(encoding="utf-8"))

    pin_sha = hashlib.sha256((root / "docs/contracts/contracts-pin.json").read_bytes()).hexdigest()
    assert pin_sha == EXPECTED_PIN_SHA256, f"contracts-pin SHA drift: {pin_sha}"

    d_by_id = {d["id"]: d for d in arch["decisions"]}
    checks = {
        "decisions": len(arch["decisions"]) == 88,
        "d87_clauses": len(d_by_id.get("D-87", {}).get("clauses", [])) == 8,
        "d88_clauses": len(d_by_id.get("D-88", {}).get("clauses", [])) == 5,
        "glossary": len(cat["glossary"]) == 106,
        "invariants": len(arch["invariants"]) == 12,
        "domains": len(arch["domains"]) == 10,
        "submodules": len(arch["submodules"]) == 36,
        "capabilities": len(arch["capabilities"]) == 108,
        "cap_priority_split": arch["summary"]["priority_split"] == {"P0": 69, "P1": 36, "P2": 3},
        "experts": len(pm["experts"]) == 53,
        "experts_split": (pm["summary"]["experts_mgt"], pm["summary"]["experts_agt"]) == (3, 50),
        "duty_slots": len(pm["duty_slots"]) == 24,
        "contracts": rd["contracts_pin"]["count"] == 51,
        "error_codes": len(rd["error_codes"]) == 131,
        "mcp_tools": len(rd["mcp_tools"]) == 11,
        "calculators": len(rd["calculators"]) == 4,
        "d04_05_rules": len(rd["d04_05_rules"]) == 24,
        "store_workflows": len(pm["store_workflows"]) == 9,
        "l0_workflows": len(pm["l0_workflows"]) == 41,
        "dev10_nodes": len(arch["dev10_dag"]["nodes"]) == 16,
        "dev10_edges": len(arch["dev10_dag"]["edges"]) == 25,
        "transition_clocks": len(pano["transition_clocks"]) == 4,
        "trace_files": arch["summary"]["trace_files"] == 27,
        "trace_symbols": arch["summary"]["trace_symbols"] == 92,
    }
    failed = [k for k, ok in checks.items() if not ok]
    if failed:
        raise AssertionError(f"denominator assertions failed: {failed}")

    # Verify banned literals, out-of-range D-numbers, and drafts/ leak == 0
    drafts_leaked = 0
    portal_base = root / "docs/portal"
    for name in SHARD_NAMES:
        raw = (data_dir / name).read_text(encoding="utf-8")
        if ("drafts" + "/") in raw.lower():
            drafts_leaked += 1
        for tok in _BANNED_LITERALS:
            if tok in raw:
                raise AssertionError(f"banned literal {tok!r} leaked into {name}")
        for m in _D_NUM_RE.finditer(raw):
            if int(m.group(1)) > 88:
                raise AssertionError(f"out-of-range decision {m.group(0)} leaked into {name}")
        assert raw.endswith("\n"), f"{name} missing trailing newline"
        assert len(raw.splitlines()) < 720, f"{name} exceeds 720-line cap"
        for bad_ui in ("http" + "://", "https" + "://", "gradient(", "opacity"):
            assert bad_ui not in raw.lower(), f"{bad_ui!r} leaked into {name}"
    assert drafts_leaked == 0, f"drafts_leaked={drafts_leaked}"
    verify_story_contracts(pano, pm, arch, cat)
    verify_rd_vault_contracts(rd, cat, arch, root)
    verify_product_assets(pano, pm, rd)
    verify_governance_assets(pano, pm, arch, cat)
    verify_sdp_fabric_assets(pano, pm, arch, rd, cat)
    assert len(pano.get("plain_glossary_core", {})) >= 80, "plain_glossary_core too small"
    assert len(cat.get("plain_glossary", {})) >= 490 and cat.get("plain_glossary_count") == len(cat["plain_glossary"]), "plain_glossary count mismatch"
    assert not sp_mod.validate_manifest(rd["golden_manifest_sample"], truth), "normalized golden_manifest_sample failed validation"

    # Verify panorama portal_href targets resolve on disk
    for n in pano["sankey"]["nodes"]:
        href = n["portal_href"]
        if not (portal_base / href).resolve().is_file():
            raise AssertionError(f"broken sankey portal_href: {href}")
    for layer in pano["constitution_pyramid"]["layers"]:
        for dl in layer["doc_links"]:
            if not (portal_base / dl["href"]).resolve().is_file():
                raise AssertionError(f"broken pyramid portal_href: {dl['href']}")

    # Run upstream-repo sanitization scan via check_supply_pack_readiness
    scan_res = sp_mod.scan_path(data_dir, truth, profile="upstream-repo")
    if not scan_res["clean"] or scan_res["total_hits"] != 0:
        raise AssertionError(f"readiness scan failed: total_hits={scan_res['total_hits']} rules={scan_res['rule_counts']}")

    # Verify SQLite schema and FTS5 queryability
    fts_hits: dict[str, int] = {}
    conn = sqlite3.connect(f"file:{quote(str(target_db))}?mode=ro", uri=True)
    try:
        tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type IN ('table','view')")}
        for req in ("portal_fts", "entities_meta", "lineage_index", "build_meta"):
            assert req in tables, f"SQLite missing table {req}"
        for kw in ('"VOC"', '"GATE-ADM-7D"', '"AGT-006"'):
            fts_hits[kw] = conn.execute("SELECT count(*) FROM portal_fts WHERE portal_fts MATCH ?", (kw,)).fetchone()[0]
            assert fts_hits[kw] >= 1, f"FTS5 returned 0 hits for {kw}"
        for lid in ("AGT-006", "D-88", "D04-06", "ST-007", "docs/contracts/contracts-pin.json", "INV-01", "P-01a", "TR-EPOCH14-MIN-VERSION-WINDOW", "BVS-01", "CB-FC-001", "RG-07", "RT-05"):
            assert conn.execute("SELECT 1 FROM lineage_index WHERE entity_id = ?", (lid,)).fetchone(), f"missing lineage id {lid}"
    finally:
        conn.close()

    return {
        "ok": True,
        "entity_counts": pano["entity_counts"],
        "soul_pin_sha256": pin_sha,
        "drafts_leaked": drafts_leaked,
        "scan_total_hits": scan_res["total_hits"],
        "scan_warnings": scan_res["audit_warning_count"],
        "fts_hits": fts_hits,
    }
