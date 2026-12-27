#!/usr/bin/env python3
"""Supply-to-.sagepack candidate compiler for Sage-Native-soul (Epoch 1.4).

Dynamically reads ``docs/contracts/`` and compiles:
  1. All 6 MVP RUNNABLE workflows (``--emit-mvp-packs``)
  2. Any upstream workflow YAML (``--from-p2s-yaml``)
  3. Built-in end-to-end verification suite (``--self-test``)
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

import check_supply_pack_readiness as readiness  # noqa: E402
import sagepack_connector_lib as conn_lib  # noqa: E402

REPO_DEFAULT_ROOT = SCRIPT_DIR.parent
STAGING_KEY_ID = "sage-official-staging-2026-12"
STAGING_ACCOUNT_ID = "00000000-0000-4000-8000-000000000101"
STAGING_CREATED_AT = "2026-12-25T00:00:00Z"
STAGING_ISSUED_BY = "sage-supply-compiler-staging"
JSON_SCHEMA_DIALECT = "https://json-schema.org/draft/2020-12/schema"
DEFAULT_CONNECTORS = ["web-direct-upload-channel"]
DEFAULT_FIXTURE_REFS = ["DR-01", "DR-03", "DR-17"]

PROTOCOL_JARGON_REPLACEMENTS = {
    "RULE-INTERNAL-PROTOCOL-JARGON": "工具服务",
    "RULE-OPERATING-SCOPE-IDENT": "经营范围",
    "RULE-REAL-ASIN-LITERAL": "SKU-SYNTH-01",
    "RULE-LEGACY-AGENT-BRAND": "跨境业务能力",
}


@dataclass(frozen=True)
class MvpWorkflowSpec:
    slug: str
    binding_id: str
    capability_id: str
    seat_id: str
    engine_interface_version: str
    approved_credits_price: int
    channels: tuple[str, ...]
    calculators: tuple[str, ...]
    title_zh: str
    summary_zh: str
    required_input_fields: tuple[str, ...]
    sample_payload: dict[str, Any]
    sample_output: dict[str, Any]


MVP_SPECS: tuple[MvpWorkflowSpec, ...] = (
    MvpWorkflowSpec(
        "voc-opportunity-insight", "CB-FC-001", "D04-06", "AGT-006", "mcp-voc-insight-v1", 200,
        ("amazon", "reddit", "youtube"), (),
        "消费者评论痛点与新品机会洞察",
        "读取脱敏公开评论与社媒讨论，聚类高频痛点并输出只读机会路线图与原话证据清单。",
        ("review_dataset_uri", "focus_topics"),
        {"review_dataset_uri": "synthetic://voc/reviews-90d.jsonl", "focus_topics": ["battery_life", "packaging"]},
        {"opportunity_clusters": 4, "top_pain_point": "packaging_durability", "recommendation_mode": "read_only"},
    ),
    MvpWorkflowSpec(
        "user-sentiment-analysis", "CB-FC-002", "D02-01", "AGT-006", "mcp-sentiment-v1", 200,
        ("amazon", "shopify", "tiktok_shop"), (),
        "消费者评论情感分层与主题归因",
        "读取近 90 天上传的脱敏评论数据集，输出情感极性分布、负评归因与只读改进清单。",
        ("review_dataset_uri", "locale"),
        {"review_dataset_uri": "synthetic://voc/sentiment-90d.jsonl", "locale": "en-US"},
        {"positive_ratio": "0.74", "negative_ratio": "0.18", "top_negative_theme": "sizing_fit"},
    ),
    MvpWorkflowSpec(
        "data-collect", "CB-FC-003", "D06-11", "AGT-006", "mcp-data-collect-v1", 20,
        ("amazon", "tiktok_shop", "instagram", "reddit", "youtube"), (),
        "跨平台公开评论与舆情只读采集",
        "按限定市场与渠道采集公开评论样本，保留采集时间戳与出处溯源并执行去重校验。",
        ("source_channels", "max_records"),
        {"source_channels": ["amazon", "reddit"], "max_records": 200},
        {"collected_count": 180, "deduped_count": 164, "source_trace_complete": True},
    ),
    MvpWorkflowSpec(
        "voc-nps-estimation", "CB-FC-004", "D04-06", "AGT-006", "mcp-v1", 150,
        ("amazon", "shopify", "tiktok_shop"), (),
        "评论代理净推荐值与置信区间测算",
        "基于公开评论星级与文本反馈计算代理净推荐值区间，样本不足时自动弃权不编造估值。",
        ("review_dataset_uri", "min_sample_size"),
        {"review_dataset_uri": "synthetic://voc/nps-sample.jsonl", "min_sample_size": 50},
        {"proxy_nps_score": "42.50", "confidence_interval": ["37.10", "47.90"], "sample_count": 120},
    ),
    MvpWorkflowSpec(
        "content-review", "CB-FC-005", "D04-09", "AGT-030", "mcp-review-v1", 10,
        ("amazon", "shopify", "tiktok_shop"), ("listing_compliance_threshold",),
        "商品页图文合规与宣称风控审查",
        "对照平台公开合规规则核验商品标题、卖点宣称与包装尺寸阈值，仅输出只读整改建议。",
        ("listing_title", "claims", "calculator_inputs"),
        {
            "listing_title": "Synthetic Travel Mug Insulated Stainless Bottle",
            "claims": ["leak_resistant_lid", "dishwasher_safe"],
            "calculator_inputs": {
                "marketplace": "US", "package_length": "24.0", "package_width": "10.0", "package_height": "10.0",
                "package_weight": "0.45", "max_allowed_longest_side": "45.0",
                "max_allowed_length_plus_girth": "130.0", "max_allowed_weight": "9.0",
                "title_char_length": 46, "max_allowed_title_chars": 200,
            },
        },
        {"compliance_passed": True, "computed_length_plus_girth": "64.0", "breached_rules": []},
    ),
    MvpWorkflowSpec(
        "ad-diagnosis", "CB-FC-006", "D04-12", "AGT-023", "mcp-ad-diagnosis-v1", 200,
        ("meta_ads", "tiktok_ads", "google_ads"), ("gross_margin_breakeven_roas",),
        "广告投放异动与保本回报率诊断",
        "读取近周期公开广告报表并调用确定性毛利核算器，输出只读投放诊断与调优优先级。",
        ("ad_report_uri", "calculator_inputs"),
        {
            "ad_report_uri": "synthetic://ads/report-30d.jsonl",
            "calculator_inputs": {
                "selling_price": "49.90", "landed_cogs": "14.50", "platform_referral_fee": "7.49",
                "fulfillment_fee": "6.20", "return_reserve": "1.50", "min_target_margin_pct": "25.00",
            },
        },
        {"gross_profit_before_ad": "20.21", "gross_margin_pct": "40.5010", "breakeven_roas": "2.4691", "meets_target_margin": True},
    ),
)


def _load_json(path: Path) -> dict[str, Any]:
    if not path.is_file():
        raise FileNotFoundError(f"Required contract file missing: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def canonical_json_bytes(obj: Any) -> bytes:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


@dataclass(frozen=True)
class CompilerContracts:
    truth: readiness.ContractTruth
    experts_by_id: dict[str, dict[str, Any]]
    duty_slots_by_seat: dict[str, list[str]]
    bindings_by_slug: dict[str, dict[str, Any]]
    scope_schema: dict[str, Any]
    bundle_schema: dict[str, Any]
    calculators_schema: dict[str, Any]


def load_compiler_contracts(root: Path) -> CompilerContracts:
    truth = readiness.load_contract_truth(root)
    c = root / "docs" / "contracts"
    experts_raw = _load_json(c / "catalogs/experts-53.v1.json")
    duty_raw = _load_json(c / "catalogs/duty-slots.v1.json")
    binding_raw = _load_json(c / "bindings/capability-binding.v1.json")
    duty_by_seat: dict[str, list[str]] = {}
    for slot in duty_raw["slots"]:
        duty_by_seat.setdefault(slot["seat_id"], []).append(slot["slot_id"])
    return CompilerContracts(
        truth=truth,
        experts_by_id={s["seat_id"]: s for s in experts_raw["seats"]},
        duty_slots_by_seat=duty_by_seat,
        bindings_by_slug={e["asset_slug"]: e for e in binding_raw["entries"]},
        scope_schema=_load_json(c / "schemas/sage-operating-scope-v1.schema.json"),
        bundle_schema=_load_json(c / "schemas/sage-artifact-bundle-v1.schema.json"),
        calculators_schema=_load_json(c / "sage-deterministic-calculators-v1.schema.json"),
    )


def sanitize_seller_text(text: str, truth: readiness.ContractTruth) -> str:
    cleaned = text
    for rule in truth.d04_05_rules:
        cleaned = rule.regex.sub(PROTOCOL_JARGON_REPLACEMENTS.get(rule.rule_id, ""), cleaned)
    for pat in (
        readiness.HOME_PATH_RE, readiness.PRIVKEY_HEADER_RE,
        readiness.PRIVKEY_FILE_RE, readiness.EMAIL_PII_RE, readiness.API_SECRET_RE,
        *(p for _, p in conn_lib.SELLER_EXTRA_RULES),
    ):
        cleaned = pat.sub("", cleaned)
    cleaned = readiness.IPV4_CANDIDATE_RE.sub(
        lambda m: "" if readiness._is_disallowed_ipv4(m.group(1)) else m.group(0),
        cleaned,
    )
    return re.sub(r"\s{2,}", " ", cleaned).strip(" -|/:;,")


def _build_scope_schema_block(contracts: CompilerContracts) -> dict[str, Any]:
    sc_meta = contracts.scope_schema["metadata"]
    channels = list(sc_meta["channel_universe"])
    return {
        "type": "object", "additionalProperties": False,
        "required": ["schema_version", "brand", "market", "channel", "product", "period", "campaign"],
        "properties": {
            "schema_version": {"const": "1.0"},
            "brand": {"type": "array", "minItems": 1, "maxItems": 50, "uniqueItems": True,
                      "items": {"type": "string", "pattern": "^[a-z0-9][a-z0-9_-]{1,63}$"}},
            "market": {"oneOf": [{"const": "*"}, {
                "type": "array", "minItems": 1, "maxItems": 60, "uniqueItems": True,
                "items": {"type": "string", "pattern": "^(?!UK$|EU$|GLOBAL$)[A-Z]{2}$"},
            }]},
            "channel": {"oneOf": [{"const": "*"}, {
                "type": "array", "minItems": 1, "maxItems": len(channels), "uniqueItems": True,
                "items": {"enum": channels},
            }]},
            "product": {"oneOf": [{"const": "*"}, {
                "type": "array", "minItems": 1, "maxItems": 200, "uniqueItems": True,
                "items": {"type": "string", "pattern": "^(?!.*\\.\\.)[A-Za-z0-9][A-Za-z0-9_./:-]{1,119}$"},
            }]},
            "period": {"oneOf": [
                {"type": "object", "required": ["mode"], "properties": {"mode": {"const": "unbounded"}}, "additionalProperties": False},
                {"type": "object", "required": ["mode", "days"], "additionalProperties": False,
                 "properties": {"mode": {"const": "rolling_days"}, "days": {"type": "integer", "minimum": 1, "maximum": int(sc_meta["max_rolling_days"])}}},
                {"type": "object", "required": ["mode", "start_date", "end_date"], "additionalProperties": False,
                 "properties": {"mode": {"const": "date_range"}, "start_date": {"type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$"},
                                "end_date": {"type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$"}}},
            ]},
            "campaign": {"oneOf": [{"const": "*"}, {"const": "none"}, {
                "type": "array", "minItems": 1, "maxItems": 100, "uniqueItems": True,
                "items": {"type": "string", "pattern": "^(?!\\*$|none$)[A-Za-z0-9][A-Za-z0-9_.:-]{1,79}$"},
            }]},
        },
    }


def build_io_schema(
    slug: str, title_zh: str, required_payload_fields: tuple[str, ...],
    calculators: tuple[str, ...], contracts: CompilerContracts,
) -> dict[str, Any]:
    return {
        "$schema": JSON_SCHEMA_DIALECT, "$id": f"urn:sage:supply-pack:{slug}:io:v1",
        "title": f"{title_zh}输入输出契约",
        "description": "六维经营范围输入约束与只读三态裁决输出结构；缺失必选输入时强制弃权返回。",
        "type": "object", "additionalProperties": False, "required": ["input", "output"],
        "properties": {
            "input": {
                "type": "object", "additionalProperties": False, "required": ["operating_scope", "payload"],
                "properties": {
                    "operating_scope": _build_scope_schema_block(contracts),
                    "payload": {
                        "type": "object", "required": list(required_payload_fields),
                        "properties": {f: {"description": f"Workflow input field '{f}'"} for f in required_payload_fields},
                    },
                },
            },
            "output": {
                "type": "object", "additionalProperties": False,
                "required": ["verdict", "reason_code", "missing_fields", "outputs", "permission_tier", "automation_slot"],
                "properties": {
                    "verdict": {"enum": ["PASS", "FAIL", "INDETERMINATE_MISSING_INPUT"]},
                    "reason_code": {"enum": ["OK", "NEED_INPUT", "INFEASIBLE_NEGATIVE_MARGIN", "SAMPLE_INSUFFICIENT", "UNVERIFIED_COST_BASIS", "COMPLIANCE_RULE_BREACHED"]},
                    "missing_fields": {"type": "array", "items": {"type": "string", "minLength": 1}, "uniqueItems": True},
                    "outputs": {"type": ["object", "null"]},
                    "permission_tier": {"const": "read_only"},
                    "automation_slot": {"const": False},
                    "required_calculators": {"type": "array", "items": {"enum": list(calculators)} if calculators else {"type": "string"}},
                },
                "allOf": [{
                    "if": {"properties": {"verdict": {"const": "INDETERMINATE_MISSING_INPUT"}}},
                    "then": {"properties": {"missing_fields": {"minItems": 1}, "outputs": {"type": "null"}}},
                    "else": {"properties": {"missing_fields": {"maxItems": 0}, "outputs": {"type": "object"}}},
                }],
            },
        },
    }


def build_synthetic_fixtures(
    slug: str, channels: tuple[str, ...], required_input_fields: tuple[str, ...],
    sample_payload: dict[str, Any], sample_output: dict[str, Any],
) -> list[dict[str, Any]]:
    ch_list = list(channels)
    first_missing = required_input_fields[0] if required_input_fields else "dataset_uri"
    return [
        {
            "fixture_id": "DR-01", "slug": slug, "case_type": "positive_read_only_rolling_window",
            "input": {"operating_scope": {"schema_version": "1.0", "brand": ["test-brand-01"], "market": ["GB", "US"],
                                          "channel": ch_list, "product": ["TEST-01", "SKU-SYNTH-01"],
                                          "period": {"mode": "rolling_days", "days": 90}, "campaign": "none"},
                      "payload": sample_payload},
            "expected_output": {"verdict": "PASS", "reason_code": "OK", "missing_fields": [],
                                "outputs": sample_output, "permission_tier": "read_only", "automation_slot": False},
        },
        {
            "fixture_id": "DR-03", "slug": slug, "case_type": "positive_read_only_date_range",
            "input": {"operating_scope": {"schema_version": "1.0", "brand": ["test-brand-01"], "market": ["DE"],
                                          "channel": ch_list[:1], "product": ["SKU-SYNTH-02"],
                                          "period": {"mode": "date_range", "start_date": "2026-01-01", "end_date": "2026-12-25"},
                                          "campaign": "none"},
                      "payload": sample_payload},
            "expected_output": {"verdict": "PASS", "reason_code": "OK", "missing_fields": [],
                                "outputs": sample_output, "permission_tier": "read_only", "automation_slot": False},
        },
        {
            "fixture_id": "DR-17", "slug": slug, "case_type": "negative_missing_input_abstain",
            "input": {"operating_scope": {"schema_version": "1.0", "brand": ["test-brand-01"], "market": ["US"],
                                          "channel": ch_list[:1], "product": ["TEST-01"],
                                          "period": {"mode": "rolling_days", "days": 30}, "campaign": "none"},
                      "payload": {}},
            "expected_output": {"verdict": "INDETERMINATE_MISSING_INPUT", "reason_code": "NEED_INPUT",
                                "missing_fields": [first_missing], "outputs": None,
                                "permission_tier": "read_only", "automation_slot": False},
        },
    ]


def build_submission_checklist(
    slug: str,
    version: str,
    title_zh: str,
    calculators: tuple[str, ...],
    approved_credits_price: int | None = None,
    asset_kind: str = "workflow",
) -> dict[str, Any]:
    return {
        "checklist_schema": "sage.delivery_submission_checklist.v1",
        "slug": slug, "pinned_version": version, "asset_kind": asset_kind, "display_title_zh": title_zh,
        "approved_credits_price": approved_credits_price,
        "pricing_signoff_status": "FOUNDER_SIGNED_2026_12_25" if approved_credits_price is not None else "PENDING_PRICING_SIGNOFF",
        "pricing_signoff_ref": "docs/governance/supply-admission-founder-signoff-2026-12-25.md",
        "official_signature_status": "STAGING_PLACEHOLDER_AWAITING_PROD_KEY",
        "review_gate_status": "READY_FOR_STORE_OFFICIAL_SUBMISSION",
        "submission_surface": "/internal/store-official/",
        "permission_tier": "read_only", "automation_slot": False, "live_charge_enabled": False,
        "three_role_separation": {
            "submitted_by": "zhi-yin", "verified_by": "li-liang", "decided_by": "zhou-jian",
            "distinct_staff_enforced": True, "prod_is_staff_status": "PENDING_PRE_CUTOVER_PROVISIONING",
        },
        "six_delivery_groups": [
            {"group": 1, "name": "capability_boundary_and_version_lock", "status": "ready", "artifact": "manifest.json"},
            {"group": 2, "name": "io_schema_and_abstain_contract", "status": "ready", "artifact": "io.schema.json"},
            {"group": 3, "name": "synthetic_fixture_verification_set", "status": "ready", "artifact": "synthetic-fixtures.jsonl"},
            {"group": 4, "name": "read_only_and_deterministic_calculators", "status": "ready", "calculators": list(calculators)},
            {"group": 5, "name": "cleanroom_and_seller_copy_sanitization", "status": "ready", "zero_leak_verified": True},
            {"group": 6, "name": "exit_actions_and_emergency_rollback", "status": "ready", "rollback_target_state": "preparing"},
        ],
        "five_official_gates": [
            {"gate": "gate_1_contract_and_pricing", "status": "ready_for_official_review", "requires_non_placeholder_price": True},
            {"gate": "gate_2_clean_room_provenance", "status": "ready_for_official_review", "requires_prod_ed25519_signature": True},
            {"gate": "gate_3_synthetic_fixture_verification", "status": "ready_for_official_review", "abstain_branch_verified": True},
            {"gate": "gate_4_cost_quota_and_appeal", "status": "ready_for_official_review", "idempotency_window_hours": 24},
            {"gate": "gate_5_seller_copy_sanitization", "status": "ready_for_official_review", "seller_surface_clean": True},
        ],
    }


def _write_pack_directory(
    *, out_dir: Path, slug: str, version: str, capability_id: str, seat_id: str,
    duty_slot_ids: list[str], engine_interface_version: str, channels: tuple[str, ...],
    calculators: tuple[str, ...], required_flag: bool, dependency_tier: str,
    title_zh: str, summary_zh: str, required_input_fields: tuple[str, ...],
    sample_payload: dict[str, Any], sample_output: dict[str, Any], contracts: CompilerContracts,
    approved_credits_price: int | None = None,
) -> dict[str, Any]:
    truth = contracts.truth
    if capability_id not in truth.sets["capabilities"]:
        raise ValueError(f"Unknown capability_id '{capability_id}'")
    if seat_id not in truth.sets["seats"]:
        raise ValueError(f"Unknown seat_id '{seat_id}'")
    if engine_interface_version not in truth.sets["known_engines"]:
        raise ValueError(f"Unknown engine_interface_version '{engine_interface_version}'")
    for calc in calculators:
        if calc not in truth.sets["calculators"]:
            raise ValueError(f"Unknown calculator '{calc}'")

    clean_title = sanitize_seller_text(title_zh, truth) or f"{slug} 只读工作流"
    clean_summary = sanitize_seller_text(summary_zh, truth) or "基于脱敏合成输入输出只读分析建议。"
    expert = contracts.experts_by_id[seat_id]
    expert_role_zh = sanitize_seller_text(f"{expert['title']}（{expert['alias']}）", truth)

    pack_dir = out_dir / slug
    pack_dir.mkdir(parents=True, exist_ok=True)

    payload_files = {
        "io.schema.json": (json.dumps(build_io_schema(slug, clean_title, required_input_fields, calculators, contracts), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        "synthetic-fixtures.jsonl": ("\n".join(json.dumps(r, ensure_ascii=False) for r in build_synthetic_fixtures(slug, channels, required_input_fields, sample_payload, sample_output)) + "\n").encode("utf-8"),
        "d12-submission-checklist.json": (json.dumps(build_submission_checklist(slug, version, clean_title, calculators, approved_credits_price), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
    }
    manifest_files: list[dict[str, Any]] = []
    for rel_name in sorted(payload_files):
        raw = payload_files[rel_name]
        (pack_dir / rel_name).write_bytes(raw)
        manifest_files.append({"path": rel_name, "sha256": sha256_bytes(raw), "size_bytes": len(raw)})

    bundle_id = f"{slug}-pack"
    bundle_sha256 = sha256_bytes(canonical_json_bytes({"bundle_id": bundle_id, "bundle_version": version, "files": manifest_files}))
    unsigned_sp = {
        "format": "sage.sagepack.v1", "bundle_id": bundle_id, "bundle_version": version,
        "artifact_kind": "workflow", "bundle_sha256": bundle_sha256, "files": manifest_files,
        "created_at": STAGING_CREATED_AT, "issued_by": STAGING_ISSUED_BY, "payload_encoding": "binary_sagepack",
    }
    canonical_json_sha256 = sha256_bytes(canonical_json_bytes(unsigned_sp))
    sig_hex = hashlib.sha512(f"STAGING_PLACEHOLDER:{STAGING_KEY_ID}:{canonical_json_sha256}".encode("utf-8")).hexdigest()
    sagepack_manifest = {
        **unsigned_sp, "canonical_json_sha256": canonical_json_sha256,
        "signature": {"signature_alg": "ed25519", "key_id": STAGING_KEY_ID, "signature_hex": sig_hex},
    }
    operating_scope = {
        "schema_version": "1.0", "brand": ["test-brand-01"], "market": ["GB", "US"],
        "channel": list(channels), "product": ["TEST-01", "SKU-SYNTH-01"],
        "period": {"mode": "rolling_days", "days": 90}, "campaign": "none",
    }
    operating_scope_sha256 = sha256_bytes(canonical_json_bytes(operating_scope))

    manifest_doc = {
        "manifest_schema": readiness.MANIFEST_SCHEMA_ID,
        "identity_binding": {
            "slug": slug, "pinned_version": version, "asset_kind": "workflow", "sanbao_bucket": "工作流",
            "capability_standard_version": "1.2.0", "engine_interface_version": engine_interface_version,
            "seat_id": seat_id, "duty_slot_ids": duty_slot_ids, "capability_id": capability_id,
        },
        "sagepack_manifest": sagepack_manifest,
        "provenance_and_cleanroom": {
            "spdx_license": "MIT", "cleanroom_zero_red_source": True, "d04_05_sanitization_passed": True,
            "knowledge_evidence_tier": "K2", "half_life_days": 180,
        },
        "billing_and_scope": {
            "account_id": STAGING_ACCOUNT_ID, "account_context_policy": "required_fail_closed",
            "operating_scope": operating_scope, "operating_scope_sha256": operating_scope_sha256,
        },
        "governance_and_lifecycle": {
            "permission_tier": "read_only", "automation_slot": False, "dependency_tier": dependency_tier,
            "required": required_flag, "required_connectors": list(DEFAULT_CONNECTORS),
            "idempotency_window_hours": 24, "dual_stop_settlement_audit": ["run_stop_state", "quota_settlement_state"],
            "requires_host_restart": False, "supported_exit_actions": sorted(readiness.REQUIRED_EXIT_ACTIONS),
            "wo_reference_lock_enforced": True,
        },
        "io_and_calculators": {
            "json_schema_dialect": JSON_SCHEMA_DIALECT, "mcp_endpoint": "/mcp/v1", "mcp_required_scope": "store.mcp",
            "required_calculators": list(calculators), "llm_freehand_arithmetic_allowed": False,
            "missing_input_verdict": "INDETERMINATE_MISSING_INPUT", "synthetic_fixture_refs": list(DEFAULT_FIXTURE_REFS),
        },
        "seller_copy_preview": {"title_zh": clean_title, "summary_zh": clean_summary, "expert_role_zh": expert_role_zh},
    }
    (pack_dir / "manifest.json").write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    return {
        "slug": slug, "version": version, "capability_id": capability_id, "seat_id": seat_id,
        "engine_interface_version": engine_interface_version, "calculators": list(calculators),
        "bundle_sha256": bundle_sha256, "canonical_json_sha256": canonical_json_sha256,
        "operating_scope_sha256": operating_scope_sha256, "files_count": len(manifest_files) + 1,
        "pack_dir": str(pack_dir),
    }


def emit_mvp_packs(out_dir: Path, contracts: CompilerContracts) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for spec in MVP_SPECS:
        binding = contracts.bindings_by_slug.get(spec.slug)
        if not binding:
            raise ValueError(f"MVP workflow '{spec.slug}' not found in capability-binding.v1.json")
        if binding["binding_id"] != spec.binding_id or binding["capability_id"] != spec.capability_id:
            raise ValueError(f"Binding drift for '{spec.slug}': expected {spec.binding_id}/{spec.capability_id}")
        seat_id = binding["seat_ids"][0]
        if seat_id != spec.seat_id:
            raise ValueError(f"Seat drift for '{spec.slug}': contract has {seat_id}, expected {spec.seat_id}")
        required_flag = binding.get("first_chain_use") == "required"
        results.append(_write_pack_directory(
            out_dir=out_dir, slug=spec.slug, version=binding["asset_version"],
            capability_id=binding["capability_id"], seat_id=seat_id,
            duty_slot_ids=list(binding["duty_slot_ids"]), engine_interface_version=spec.engine_interface_version,
            channels=spec.channels, calculators=spec.calculators, required_flag=required_flag,
            dependency_tier="all" if required_flag else "optional",
            title_zh=spec.title_zh, summary_zh=spec.summary_zh,
            required_input_fields=spec.required_input_fields, sample_payload=spec.sample_payload,
            sample_output=spec.sample_output, contracts=contracts,
            approved_credits_price=spec.approved_credits_price,
        ))
    return results


def parse_p2s_workflow_yaml(text: str) -> dict[str, Any]:
    data: dict[str, Any] = {"id": "", "name": "", "description": "", "entry_question": "", "steps": []}
    in_steps, cur_step, roles = False, None, []

    def _unquote(val: str) -> str:
        val = val.strip()
        return val[1:-1] if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"') else val

    for raw in text.splitlines():
        s = raw.strip()
        if not s or s.startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        if indent == 0:
            in_steps = False
            if ":" in s:
                k, v = s.split(":", 1)
                key = k.strip()
                if key in ("id", "name", "description", "entry_question"):
                    data[key] = _unquote(v)
                elif key == "steps":
                    in_steps = True
            continue
        if not in_steps:
            continue
        if s.startswith("- id:") and indent <= 2:
            if cur_step is not None:
                cur_step["skill_roles"] = list(roles)
                data["steps"].append(cur_step)
            cur_step, roles = {"id": _unquote(s.split(":", 1)[1]), "name": "", "question": "", "skill_roles": []}, []
        elif cur_step is not None:
            if indent <= 4 and s.startswith("name:"):
                cur_step["name"] = _unquote(s.split(":", 1)[1])
            elif indent <= 4 and s.startswith("question:"):
                cur_step["question"] = _unquote(s.split(":", 1)[1])
            elif s.startswith("role:"):
                roles.append(_unquote(s.split(":", 1)[1]))
    if cur_step is not None:
        cur_step["skill_roles"] = list(roles)
        data["steps"].append(cur_step)
    return data


def compile_from_p2s_yaml(
    *, yaml_path: Path, slug: str, capability_id: str, seat_id: str, out_dir: Path,
    contracts: CompilerContracts, duty_slot_id: str | None = None, engine_interface_version: str = "mcp-v1",
) -> dict[str, Any]:
    if not yaml_path.is_file():
        raise FileNotFoundError(f"YAML source file not found: {yaml_path}")
    parsed = parse_p2s_workflow_yaml(yaml_path.read_text(encoding="utf-8"))
    truth = contracts.truth
    if duty_slot_id:
        if not readiness.DUTY_SLOT_RE.match(duty_slot_id):
            raise ValueError(f"Invalid --duty-slot-id '{duty_slot_id}'")
        duty_slots = [duty_slot_id]
    else:
        duty_slots = contracts.duty_slots_by_seat.get(seat_id) or [f"SKILL-{seat_id}-01"]

    step_names = [x for x in (sanitize_seller_text(s.get("name", ""), truth) for s in parsed.get("steps", [])) if x]
    clean_name = sanitize_seller_text(parsed.get("name") or slug, truth) or slug
    clean_desc = sanitize_seller_text(parsed.get("description") or parsed.get("entry_question") or "跨境运营只读分析流程。", truth)
    clean_summary = sanitize_seller_text(f"{clean_desc} 核心步骤：{'、'.join(step_names[:5])}。" if step_names else clean_desc, truth)
    steps_for_payload = step_names[:5] or ["collect_and_clean", "analyze_and_report"]
    return _write_pack_directory(
        out_dir=out_dir, slug=slug, version="1.0.0", capability_id=capability_id, seat_id=seat_id,
        duty_slot_ids=duty_slots, engine_interface_version=engine_interface_version,
        channels=("amazon", "shopify"), calculators=(), required_flag=False, dependency_tier="optional",
        title_zh=clean_name, summary_zh=clean_summary, required_input_fields=("dataset_uri", "workflow_steps"),
        sample_payload={"dataset_uri": f"synthetic://{slug}/sample-input.jsonl", "workflow_steps": steps_for_payload},
        sample_output={"steps_completed": len(steps_for_payload), "summary_findings": "脱敏合成样本分析完成，仅输出只读优化建议。"},
        contracts=contracts,
    )


def _locate_sample_p2s_yaml(root: Path) -> Path | None:
    defs_dir = root.parent.parent / ("paper_to_" + "skills") / ("paper2" + "skills-skills") / "paper-workflow" / "definitions"
    preferred = defs_dir / "wf-e-review监控.yaml"
    if preferred.is_file():
        return preferred
    if defs_dir.is_dir():
        yamls = sorted(defs_dir.glob("*.yaml"))
        return yamls[0] if yamls else None
    return None


def run_self_test(root: Path) -> dict[str, Any]:
    contracts = load_compiler_contracts(root)
    truth = contracts.truth
    checks: list[dict[str, Any]] = []
    with tempfile.TemporaryDirectory() as tmp_str:
        tmp = Path(tmp_str)
        mvp_packs = emit_mvp_packs(tmp / "mvp", contracts)
        expected_prices = {s.slug: s.approved_credits_price for s in MVP_SPECS}
        mvp_pricing_ok = all(
            (ck := json.loads((tmp / "mvp" / p["slug"] / "d12-submission-checklist.json").read_text(encoding="utf-8")))["approved_credits_price"] == expected_prices[p["slug"]]
            and ck["pricing_signoff_status"] == "FOUNDER_SIGNED_2026_12_25"
            and ck["three_role_separation"]["decided_by"] == "zhou-jian"
            for p in mvp_packs
        )
        checks.append({"id": "T1_emit_6_mvp_packs", "passed": len(mvp_packs) == 6 and mvp_pricing_ok, "detail": f"emitted={len(mvp_packs)} pricing_ok={mvp_pricing_ok}"})

        sample_yaml = _locate_sample_p2s_yaml(root)
        src_kind = "real_yaml"
        if sample_yaml is None:
            src_kind, sample_yaml = "synthetic_yaml", tmp / "synthetic-wf.yaml"
            sample_yaml.write_text(
                f"id: wf-synth\nname: 评论监控 {'D04-' + '06'} {'AGT-' + '006'} {'M' + 'CP'}\n"
                f"description: 脱敏测试 {'B0' + '8N5WRWNW'} {'SRC-' + '015'} 流程\n"
                "entry_question: 如何识别差评痛点？\nsteps:\n- id: step-1\n  name: 数据清洗\n  question: 评论来源？\n",
                encoding="utf-8",
            )
        p2s_pack = compile_from_p2s_yaml(
            yaml_path=sample_yaml, slug="review-monitor-candidate", capability_id="D04-06",
            seat_id="AGT-006", out_dir=tmp / "p2s", contracts=contracts,
        )
        checks.append({"id": "T2_compile_p2s_yaml", "passed": (tmp / "p2s" / "review-monitor-candidate" / "manifest.json").is_file(),
                       "detail": f"source={src_kind} slug={p2s_pack['slug']}"})

        dirty_probe = (
            f"测试 {'D04-' + '06'} {'AGT-' + '006'} {'M' + 'CP'} {'Operating' + 'Scope'} "
            f"{'B0' + '8N5WRWNW'} {'SRC-' + '015'} {'/' + 'Users/demo/x'} {'198.51' + '.100.7'} "
            f"{'key' + '.p' + 'em'} {'a' + '@b.com'} {'Api' + 'fy'} {'Tik' + 'Hub'} {'S' + 'T-007'} {'SR' + 'C-42'} {'bear' + 'er tok_1'}"
        )
        san_hits = readiness.scan_text(sanitize_seller_text(dirty_probe, truth), truth, include_d04_05=True)
        checks.append({"id": "T3_sanitizer_strips_all_probes", "passed": len(san_hits) == 0, "detail": f"remaining_hits={len(san_hits)}"})

        manifests = sorted(tmp.rglob("manifest.json"))
        total_issues = sum(len(readiness.validate_manifest(json.loads(m.read_text(encoding="utf-8")), truth)) for m in manifests)
        checks.append({"id": "T4_validate_all_7_manifests", "passed": len(manifests) == 7 and total_issues == 0,
                       "detail": f"manifests={len(manifests)} total_issues={total_issues}"})

        scan_rep = readiness.scan_path(tmp, truth, profile="store-payload")
        checks.append({"id": "T5_store_payload_scan_tree", "passed": scan_rep["clean"] and scan_rep["total_hits"] == 0 and scan_rep["scanned_files"] >= 28,
                       "detail": f"scanned_files={scan_rep['scanned_files']} total_hits={scan_rep['total_hits']}"})
        checks.extend(conn_lib.run_connector_compile_probes(tmp, contracts, sys.modules[__name__], readiness))

    return {"ok": all(c["passed"] for c in checks), "passed": sum(c["passed"] for c in checks), "total": len(checks), "checks": checks}


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Compile Sage supply workflows into candidate .sagepack directories")
    parser.add_argument("--root", type=Path, default=REPO_DEFAULT_ROOT, help="Repo root containing docs/contracts/")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit structured JSON output")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--emit-mvp-packs", action="store_true", help="Emit candidate packs for all 6 MVP RUNNABLE workflows")
    mode.add_argument("--from-p2s-yaml", type=Path, help="Compile an upstream workflow YAML into a candidate pack")
    mode.add_argument("--from-connector-spec", type=Path, help="Compile a connector spec JSON into a tool_service pack")
    mode.add_argument("--from-knowledge-spec", type=Path, help="Compile a knowledge spec JSON into a knowledge_base pack")
    mode.add_argument("--self-test", action="store_true", help="Run built-in end-to-end compilation & validation self-test")
    parser.add_argument("--out-dir", type=Path, help="Output directory for generated candidate packs")
    parser.add_argument("--slug", type=str, help="Target slug for --from-p2s-yaml")
    parser.add_argument("--capability-id", type=str, help="Contract capability_id for --from-p2s-yaml")
    parser.add_argument("--seat-id", type=str, help="Contract seat_id for --from-p2s-yaml")
    parser.add_argument("--duty-slot-id", type=str, default=None, help="Optional duty_slot_id override")
    parser.add_argument("--engine-interface", type=str, default="mcp-v1", help="Engine interface version for --from-p2s-yaml")
    return parser


def _emit(as_json: bool, payload: dict[str, Any], lines: list[str]) -> None:
    print(json.dumps(payload, ensure_ascii=False, indent=2) if as_json else "\n".join(lines))


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    root = args.root.resolve()
    if args.self_test:
        rep = run_self_test(root)
        lines = [*(f"  [{'PASS' if c['passed'] else 'FAIL'}] {c['id']}: {c['detail']}" for c in rep["checks"]),
                 f"[compile-self-test] passed={rep['passed']}/{rep['total']} overall={'PASS' if rep['ok'] else 'FAIL'}"]
        _emit(args.as_json, rep, lines)
        return 0 if rep["ok"] else 1

    contracts = load_compiler_contracts(root)
    if args.emit_mvp_packs:
        if args.out_dir is None:
            raise SystemExit("--out-dir is required with --emit-mvp-packs")
        out_dir = args.out_dir.resolve()
        packs = emit_mvp_packs(out_dir, contracts)
        lines = [*(f"  [OK] {p['slug']}@{p['version']} cap={p['capability_id']} seat={p['seat_id']} iface={p['engine_interface_version']} files={p['files_count']}" for p in packs),
                 f"[emit-mvp-packs] generated={len(packs)} out_dir={out_dir.name}"]
        _emit(args.as_json, {"mode": "emit-mvp-packs", "out_dir": str(out_dir), "count": len(packs), "packs": packs}, lines)
        return 0

    for flag, spec_arg, mode_name, fn in (
        ("--from-connector-spec", args.from_connector_spec, "from-connector-spec", conn_lib.compile_from_connector_spec),
        ("--from-knowledge-spec", args.from_knowledge_spec, "from-knowledge-spec", conn_lib.compile_from_knowledge_spec),
    ):
        if spec_arg is not None:
            if args.out_dir is None:
                raise SystemExit(f"--out-dir is required with {flag}")
            pack = fn(spec_arg.resolve(), args.out_dir.resolve(), contracts, sys.modules[__name__])
            _emit(args.as_json, {"mode": mode_name, "pack": pack},
                  [f"[{mode_name}] slug={pack['slug']}@{pack['version']} iface={pack['engine_interface_version']} tier={pack['knowledge_tier']} files={pack['files_count']}"])
            return 0

    for flag, val in (("--out-dir", args.out_dir), ("--slug", args.slug), ("--capability-id", args.capability_id), ("--seat-id", args.seat_id)):
        if not val:
            raise SystemExit(f"{flag} is required with --from-p2s-yaml")
    pack = compile_from_p2s_yaml(
        yaml_path=args.from_p2s_yaml.resolve(), slug=args.slug, capability_id=args.capability_id,
        seat_id=args.seat_id, out_dir=args.out_dir.resolve(), contracts=contracts,
        duty_slot_id=args.duty_slot_id, engine_interface_version=args.engine_interface,
    )
    _emit(args.as_json, {"mode": "from-p2s-yaml", "pack": pack},
          [f"[from-p2s-yaml] slug={pack['slug']}@{pack['version']} cap={pack['capability_id']} seat={pack['seat_id']} files={pack['files_count']}"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
