#!/usr/bin/env python3
"""Wave DL-2A: SDP-01 Data Substrate & Evidence Fabric Candidate Contract Gate."""
from __future__ import annotations

import argparse, ast, copy, hashlib, json, re, sys, tempfile  # noqa: E401
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[2]
_SCRIPTS_DIR = str(ROOT / "scripts")
if _SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, _SCRIPTS_DIR)

import check_supply_pack_readiness as readiness  # noqa: E402
import compile_supply_to_sagepack as compiler  # noqa: E402
import sagepack_connector_lib as conn_lib  # noqa: E402

SPEC_MD, SELF_PATH = ROOT / "docs/specs/sage-data-substrate-evidence-fabric-v1.md", Path(__file__).resolve()
SCHEMA_DIR, OLD_SPEC_SCHEMA_DIR = ROOT / "docs/contracts/schemas", ROOT / "docs/specs/data-substrate-v1"
EPOCH14_PIN_SHA256 = "ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c"
EPOCH15_PIN_SHA256 = "f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a"

SCHEMA_SPECS = {
    "resolve": (SCHEMA_DIR / "sage-data-resolve-or-collect-v1.schema.json", "urn:sage:contracts:data-substrate:resolve-or-collect:v1"),
    "gold": (SCHEMA_DIR / "sage-gold-dataset-slice-v1.schema.json", "urn:sage:contracts:data-substrate:gold-dataset-slice:v1"),
    "inbound": (SCHEMA_DIR / "sage-inbound-signal-envelope-v1.schema.json", "urn:sage:contracts:data-substrate:inbound-signal-envelope:v1"),
    "outcome": (SCHEMA_DIR / "sage-outcome-feedback-v1.schema.json", "urn:sage:contracts:data-substrate:outcome-feedback:v1"),
}
PROMOTED_SCHEMA_RELS = tuple(sorted(f"docs/contracts/schemas/{p.name}" for p, _ in SCHEMA_SPECS.values()))
PROMOTED_EPOCH16_CONTRACTS = ("docs/contracts/desktop-identity-provisioning-v2.md", "docs/contracts/fixtures/identity-provisioning/contract-v2.fixtures.json", "docs/contracts/schemas/sage-identity-provisioning-v2.schema.json")
DESKTOP_EPOCH14_SUBSET_DIFF = tuple(sorted((*PROMOTED_SCHEMA_RELS, *PROMOTED_EPOCH16_CONTRACTS)))
SLICE_KINDS = ("ReviewSlice", "ViralContentSlice", "CompetitorListingSlice", "AdCreativeSignalSlice", "TrendBenchmarkSlice")
LOGICAL_WORKFLOW_PROFILES = ("voc_opportunity_chain", "content_compliance_audit", "ad_creative_diagnosis", "product_storyboard_pack", "viral_remake_pack")
OFFICIAL_STORE_WORKFLOW_SLUGS = ("content-review", "storyboard", "data-collect", "ad-diagnosis", "viral-remake", "user-sentiment-analysis", "voc-opportunity-insight", "voc-nps-estimation")
FORBIDDEN_GAP_WORKFLOW_SLUG = "cross-site-pricing-retrospective"
EXPECTED_CONNECTOR_ROSTER = {"voc-review-radar": ("AGT-006", "D06-11", "K7", 75), "viral-content-benchmark": ("AGT-030", "D06-06", "K7", 75), "competitor-listing-sentinel": ("AGT-030", "D04-09", "K6", 135), "ad-creative-benchmark": ("AGT-023", "D06-08", "K7", 75), "category-trend-thermometer": ("AGT-006", "D04-06", "K5", 135)}
EXPECTED_KNOWLEDGE_ROSTER = {"viral-mechanism-saturation-benchmark": ("AGT-030", "D06-06", "K6", 135), "crossborder-voc-taxonomy-baseline": ("AGT-006", "D06-06", "K5", 135)}
EXPECTED_SUPPLY_ROSTER = {**EXPECTED_CONNECTOR_ROSTER, **EXPECTED_KNOWLEDGE_ROSTER}
DOWNSTREAM_TOKENS = ("扩展", "知识中心", "tool_service", "knowledge_base", "svc-collector-v1", "sage-pack-v1")
MONEY_HINTS = ("cost", "amount", "price", "budget", "cpm", "fee", "cny", "usd")

# Dynamically concatenated patterns so this gate file itself holds zero forbidden literals.
FORBIDDEN_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("decision_ge_89", re.compile(r"\bD" + r"-(?:89|9\d|[1-9]\d{2,})\b")),
    ("svc_ge_09", re.compile(r"\bSVC" + r"-(?:09|[1-9]\d)\b")),
    ("d02_ge_10", re.compile(r"\bD02" + r"-(?:[1-9]\d)\b")),
    ("module_ge_14", re.compile(r"\bM" + r"(?:1[4-9]|[2-9]\d)\b")),
    ("expert_ge_51", re.compile(r"\bAGT" + r"-(?:05[1-9]|0[6-9]\d|[1-9]\d{2})\b")),
    ("d04_05_micros", re.compile(r"cost" + r"_micros")),
    ("asin_literal", re.compile(r"\bB" + r"0[A-Z0-9]{8}\b")),
    ("alpha_synth_tenant", re.compile(r"\bSYN-TENANT" + r"-[A-Za-z]")),
    ("draft_path", re.compile(r"dra" + r"fts/")),
    ("local_user_path", re.compile(r"/Us" + r"ers/|/ho" + r"me/")),
    ("public_ipv4", re.compile(r"(?<![0-9.])(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?![0-9.])")),
]

UUID_A, UUID_B = "11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"
UUID_C, UUID_D = "33333333-3333-4333-8333-333333333333", "44444444-4444-4444-8444-444444444444"
SHA_A, SHA_B = "a" * 64, "b" * 64
ISO_T1, ISO_T2 = "2026-12-26T08:00:00Z", "2026-12-27T08:00:00Z"


def _base_scope() -> dict[str, Any]:
    return {
        "schema_version": "1.0", "brand": ["sage-demo-brand"], "market": ["US", "DE"],
        "channel": ["amazon", "tiktok_shop"], "product": ["SKU-SYNTH-01", "SKU-SYNTH-02"],
        "period": {"mode": "rolling_days", "days": 30}, "campaign": "none",
    }


def _walk_schema(node: Any, path: str, errors: list[str]) -> None:
    if isinstance(node, dict):
        if "$ref" in node and (not isinstance(node["$ref"], str) or not node["$ref"].startswith("#/")):
            errors.append(f"{path}: external or invalid $ref={node['$ref']!r}")
        if node.get("type") == "object" and node.get("additionalProperties") is not False:
            errors.append(f"{path}: object schema missing additionalProperties=false")
        props = node.get("properties")
        if isinstance(props, dict):
            for k, v in props.items():
                if isinstance(v, dict) and any(h in k.lower() for h in MONEY_HINTS) and v.get("type") in ("number", "float"):
                    errors.append(f"{path}.properties.{k}: money/cost field forbids float/number")
        for k, v in node.items():
            _walk_schema(v, f"{path}.{k}", errors)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            _walk_schema(item, f"{path}[{i}]", errors)


def _check_newline_and_forbidden(files: list[Path]) -> list[str]:
    errors: list[str] = []
    for fp in files:
        raw = fp.read_bytes()
        if not raw.endswith(b"\n") or raw.endswith(b"\n\n"):
            errors.append(f"{fp.relative_to(ROOT)}: must end with a single LF newline")
        text = raw.decode("utf-8")
        for name, pat in FORBIDDEN_PATTERNS:
            m = pat.search(text)
            if m:
                errors.append(f"{fp.relative_to(ROOT)}: forbidden pattern {name} matched {m.group(0)!r}")
    return errors


def _check_spec_md() -> list[str]:
    if not SPEC_MD.is_file():
        return [f"missing spec doc: {SPEC_MD.relative_to(ROOT)}"]
    errors: list[str] = []
    text = SPEC_MD.read_text(encoding="utf-8")
    lines = text.splitlines()
    if len(lines) >= 580:
        errors.append(f"{SPEC_MD.name}: line count {len(lines)} >= 580")
    req_fm = (
        "title: Sage Native AgenticOS｜SDP-01 鲜度感知双循环证据织网与数据底座工程规范 v1",
        "doc_type: spec", "module: sage-native-soul", "topic: data-substrate-evidence-fabric",
        "created: 2026-12-26", "owner: self", "source: human+ai",
    )
    fm_block = "\n".join(lines[:15])
    errors.extend(f"{SPEC_MD.name}: missing frontmatter line {item!r}" for item in req_fm if item not in fm_block)
    if not re.search(r"^status:\s*(?:stable|candidate)$", fm_block, re.M): errors.append(f"{SPEC_MD.name}: status must be stable or candidate")
    if not re.search(r"^updated:\s*202[67]-\d{2}-\d{2}$", fm_block, re.M): errors.append(f"{SPEC_MD.name}: updated must be ISO date in 2026/2027")
    errors.extend(f"{SPEC_MD.name}: missing SliceKind literal {sk}" for sk in SLICE_KINDS if sk not in text)

    in_fence, expected_cols = False, None
    for idx, line in enumerate(lines, start=1):
        s = line.strip()
        if s.startswith("```"):
            in_fence, expected_cols = not in_fence, None
            continue
        if in_fence:
            continue
        if s.startswith("|") and s.endswith("|"):
            cols = len(re.split(r"(?<!\\)\|", s.strip("|")))
            if expected_cols is None:
                expected_cols = cols
            elif cols != expected_cols:
                errors.append(f"{SPEC_MD.name}:L{idx} table cols={cols} expected={expected_cols}")
        else:
            expected_cols = None
        for m in re.finditer(r"\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)", line):
            target = m.group(1).strip()
            if not target.startswith(("http://", "https://", "mailto:")) and not (SPEC_MD.parent / target).resolve().exists():
                errors.append(f"{SPEC_MD.name}:L{idx} broken relative link {target!r}")
    return errors


def _build_positive_samples() -> list[tuple[str, str, dict[str, Any]]]:
    p01 = {"record_type": "resolve_or_collect_request", "request_id": UUID_A, "idempotency_key": "idem-resolve-20261226-0001", "idempotency_window_hours": 24, "tenant_id": UUID_B, "billing_account_id": UUID_C, "execution_mode": "offline", "slice_kind": "ReviewSlice", "operating_scope": _base_scope(), "operating_scope_sha256": SHA_A, "max_staleness_hours": 72, "min_sample_count": 30, "max_budget_cny": "5.00", "max_unit_credit_cost_cny": "0.025", "provider_route": "lake_cache_only", "offline_fixture_ref": {"fixture_id": "DR-01", "synthetic_tenant_id": "SYN-TENANT-01", "synthetic_sku_refs": ["SKU-SYNTH-01"]}}
    p02 = {"record_type": "resolve_or_collect_sync_hit", "http_status": 200, "request_id": UUID_A, "idempotency_key": "idem-resolve-20261226-0002", "cache_disposition": "fresh_lake_hit", "dataset_version_id": "GDS-20261226-REV001", "slice_kind": "ReviewSlice", "merkle_sha256": SHA_B, "operating_scope_sha256": SHA_A, "sample_count": 48, "age_hours": 6, "resolved_at": ISO_T1, "estimated_cost_cny": "0.00", "live_charge_enabled": False}
    p03 = {"record_type": "resolve_or_collect_async_accepted", "http_status": 202, "request_id": UUID_A, "idempotency_key": "idem-resolve-20261226-0003", "idempotency_expires_at": ISO_T2, "store_run_id": UUID_D, "job_state": "queued", "provider_route": "upstream_social_provider", "reserved_credits": 20, "estimated_cost_cny": "0.40", "poll_after_seconds": 15, "live_charge_enabled": False}
    p04 = {"record_type": "store_run_data_settlement", "settlement_id": UUID_A, "store_run_id": UUID_D, "tenant_id": UUID_B, "billing_account_id": UUID_C, "operating_scope": _base_scope(), "operating_scope_sha256": SHA_A, "slice_kind": "ReviewSlice", "dataset_version_id": "GDS-20261226-REV002", "sample_count": 25, "run_stop_state": "completed_ok", "quota_settlement_state": "released_low_sample_zero_credit", "reserved_credits": 20, "settled_credits": 0, "refunded_credits": 0, "unit_credit_cost_cny": "0.020", "actual_provider_cost_cny": "0.12", "settled_amount_cny": "0.00", "ledger_authority": "sage_2_0_postgresql", "live_charge_enabled": False, "reconciliation_required": False, "recorded_at": ISO_T1}
    p05 = {**copy.deepcopy(p04), "slice_kind": "ViralContentSlice", "sample_count": 0, "run_stop_state": "unknown_timeout",
           "quota_settlement_state": "held_pending_reconcile", "settled_credits": 0, "reconciliation_required": True}
    p06 = {
        "dataset_version_id": "GDS-20261226-REV003", "slice_kind": "ReviewSlice", "merkle_sha256": SHA_B, "operating_scope": _base_scope(), "operating_scope_sha256": SHA_A,
        "untrusted_evidence_blocks": [{"block_id": "UEB-SYNTH-0001", "source_uri_sha256": SHA_A, "captured_at": ISO_T1, "content_excerpt": "Customer notes durable stitching and clear sizing chart.", "instruction_execution_allowed": False, "bidi_and_html_stripped": True, "sanitized_by_gate": "G2"}],
        "provenance_passport": {"source_evidence_grade": "L2_fixture_local", "provider_class": "synthetic_fixture", "bronze_retained_in_lake_only": True, "seller_private_oauth_used": False, "captured_at": ISO_T1, "freshness_ttl_hours": 72},
        "knowledge_governance": {"knowledge_tier": "K7", "half_life_days": 75, "write_target": "candidate_pool_only"}, "scope_isolation": {"isolation_level": "L4", "tenant_id": UUID_B},
        "synthetic_fixture_marker": {"fixture_id": "DR-03", "synthetic_tenant_id": "SYN-TENANT-01", "synthetic_sku_refs": ["SKU-SYNTH-02"]},
        "sanitization_assertion": {"g1_pii_and_credentials_redacted": True, "g2_bidi_html_and_injection_quarantined": True, "g3_schema_sample_and_medical_claim_capped": True, "g4_public_signal_sovereignty_and_freshness_verified": True},
        "payload": {"payload_kind": "ReviewSlice", "sku_ref": "SKU-SYNTH-02", "sample_count": 42, "statistical_inference_allowed": True, "low_sample_zero_credit_triggered": False, "medical_claim_capped": True, "rating_mean_str": "4.35", "top_themes": ["stitching_quality", "size_accuracy"]},
    }
    p07 = {
        "signal_id": "SIG-20261226-VOC001", "emitted_at": ISO_T1, "operating_scope": _base_scope(), "operating_scope_sha256": SHA_A,
        "dedupe_control": {"dedupe_key": "sig-dedupe-20261226-0001", "dedupe_window_hours": 24, "first_seen_at": ISO_T1, "duplicate_count": 0},
        "gold_slice_ref": {"dataset_version_id": "GDS-20261226-REV003", "slice_kind": "ReviewSlice", "merkle_sha256": SHA_B, "source_evidence_grade": "L2_fixture_local"},
        "untrusted_evidence_excerpt": {"block_id": "UEB-SYNTH-0001", "summary_text": "Packaging complaint rose in synthetic batch.", "instruction_execution_allowed": False, "bidi_and_html_stripped": True},
        "triage_boundary": {"write_risk_level": "WR-L0", "target_inbox_track": "inbox_track_4_signal", "auto_create_matter_allowed": False, "requires_human_initiative_decision": True, "target_value_streams": ["BVS-01"], "suggested_seat_ids": ["AGT-006"]},
    }
    p08 = {
        "feedback_id": "OFB-20261226-MAT001", "matter_id": "MAT-2026-0001", "recorded_at": ISO_T1,
        "source_module_ref": {"review_surface": "M06_outcomes_review_tab", "consent_surface": "M13_settings_privacy_export"},
        "review_outcome": {"verdict": "met", "attribution_grade": "unattributable", "observation_window_days": 21, "reviewer_kind": "human", "reviewer_role": "brand_ops_lead"},
        "nmem_weight_delta": {"target_slice_kind": "ReviewSlice", "target_dataset_version_id": "GDS-20261226-REV003", "delta": 0.04, "ledger_authority": "sage_2_0_postgresql", "ledger_persisted_first": True, "prohibited_auto_promotion": True, "d54_target_tier": "candidate_pool_weight_only"},
        "deidentification_manifest": {"pii_stripped": True, "seller_internal_identifiers_stripped": True, "real_asin_stripped": True, "raw_bronze_excluded": True, "d04_05_ruleset_version": "1.4"},
        "telemetry_consent_gate": {"explicit_opt_in": True, "revocable_at_m13": True, "consent_recorded_at": ISO_T1, "zero_telemetry_default_preserved": True},
    }
    p09 = {
        "record_type": "slice_replay_proof", "dataset_version_id": "GDS-20261226-REV003", "slice_kind": "ReviewSlice", "operating_scope_sha256": SHA_A,
        "stored_merkle_sha256": SHA_B, "expected_merkle_sha256": SHA_B, "merkle_verified": True, "captured_at": ISO_T1, "verified_at": ISO_T2,
        "half_life_days": 75, "decay_weight_str": "0.990801", "lifecycle_state": "fresh", "compatible_replay_gates": ["RG-01", "RG-04", "RG-07"],
    }
    p10 = {
        "record_type": "workflow_evidence_bundle", "bundle_id": "WEB-20261227-W0A1B2C3D4", "workflow_profile": "product_storyboard_pack",
        "tenant_id": UUID_B, "billing_account_id": UUID_C, "operating_scope": _base_scope(), "operating_scope_sha256": SHA_A,
        "quoted_credits": 200, "max_budget_cny": "5.00", "actual_total_cost_cny": "1.20", "bundle_merkle_sha256": SHA_B,
        "slice_refs": [{"dataset_version_id": "GDS-20261226-REV003", "slice_kind": "ReviewSlice", "merkle_sha256": SHA_B, "record_count": 42, "cache_disposition": "fresh_lake_hit"}, {"dataset_version_id": "GDS-20261226-VIR001", "slice_kind": "ViralContentSlice", "merkle_sha256": SHA_A, "record_count": 35, "cache_disposition": "offline_fixture_materialized"}],
        "modality_and_safety_guard": {"storyboard_modality": "caption_only", "visual_frames_abstained": True, "ip_risk_blocked": True, "medical_claim_capped": True}, "composed_at": ISO_T2,
    }
    p11 = {
        **copy.deepcopy(p10), "bundle_id": "WEB-20261227-W0A1B2C3D5", "workflow_profile": "viral-remake", "actual_total_cost_cny": "1.15",
        "slice_refs": [{"dataset_version_id": "GDS-20261227-VIR001", "slice_kind": "ViralContentSlice", "merkle_sha256": SHA_A, "record_count": 35, "cache_disposition": "fresh_lake_hit"}, {"dataset_version_id": "GDS-20261227-CMP001", "slice_kind": "CompetitorListingSlice", "merkle_sha256": SHA_B, "record_count": 20, "cache_disposition": "fresh_lake_hit"}, {"dataset_version_id": "GDS-20261227-ADC001", "slice_kind": "AdCreativeSignalSlice", "merkle_sha256": SHA_A, "record_count": 12, "cache_disposition": "offline_fixture_materialized"}],
        "modality_and_safety_guard": {"storyboard_modality": "transcript_grounded", "visual_frames_abstained": True, "ip_risk_blocked": True, "medical_claim_capped": True},
    }
    return [("P01", "resolve", p01), ("P02", "resolve", p02), ("P03", "resolve", p03), ("P04", "resolve", p04), ("P05", "resolve", p05),
            ("P06", "gold", p06), ("P07", "inbound", p07), ("P08", "outcome", p08), ("P09", "resolve", p09), ("P10", "resolve", p10), ("P11", "resolve", p11)]


def _build_negative_probes(pos: dict[str, dict[str, Any]]) -> list[tuple[str, str, str, dict[str, Any]]]:
    def mut(base_key: str, fn: Any) -> dict[str, Any]:
        doc = copy.deepcopy(pos[base_key])
        fn(doc)
        return doc

    return [
        ("N01", "resolve", "ReviewSlice sample_count=25 marked settled_full", mut("P04", lambda d: d.update({"quota_settlement_state": "settled_full", "settled_credits": 20}))),
        ("N02", "resolve", "unknown_timeout marked released_zero_credit", mut("P05", lambda d: d.update({"quota_settlement_state": "released_zero_credit"}))),
        ("N03", "gold", "L4 isolation missing tenant_id", mut("P06", lambda d: d["scope_isolation"].pop("tenant_id"))),
        ("N04", "gold", "K7 half_life_days=180 exceeds [60,90]", mut("P06", lambda d: d["knowledge_governance"].update({"half_life_days": 180}))),
        ("N05", "outcome", "unattributable delta=+0.20 exceeds [-0.05,+0.05]", mut("P08", lambda d: d["nmem_weight_delta"].update({"delta": 0.20}))),
        ("N06", "outcome", "missing M13 telemetry explicit_opt_in", mut("P08", lambda d: d["telemetry_consent_gate"].update({"explicit_opt_in": False}))),
        ("N07", "resolve", "float cost field rejected", mut("P04", lambda d: d.update({"actual_provider_cost_cny": 0.12}))),
        ("N08", "resolve", "illegal 7x7 running + settled_full", mut("P04", lambda d: d.update({"run_stop_state": "running", "quota_settlement_state": "settled_full", "sample_count": 50}))),
        ("N09", "gold", "UntrustedEvidenceBlock instruction_execution_allowed=true", mut("P06", lambda d: d["untrusted_evidence_blocks"][0].update({"instruction_execution_allowed": True}))),
        ("N10", "gold", "invalid synthetic_tenant_id format", mut("P06", lambda d: d["synthetic_fixture_marker"].update({"synthetic_tenant_id": "SYN-TENANT-1"}))),
        ("N11", "inbound", "write_risk_level WR-L2 forbidden", mut("P07", lambda d: d["triage_boundary"].update({"write_risk_level": "WR-L2"}))),
        ("N12", "outcome", "prohibited_auto_promotion=false forbidden", mut("P08", lambda d: d["nmem_weight_delta"].update({"prohibited_auto_promotion": False}))),
        ("N13", "resolve", "caption_only requires visual_frames_abstained=true", mut("P10", lambda d: d["modality_and_safety_guard"].update({"storyboard_modality": "caption_only", "visual_frames_abstained": False}))),
        ("N14", "resolve", "actual_total_cost_cny exceeds max_budget_cny", mut("P10", lambda d: d.update({"actual_total_cost_cny": "5.50"}))),
        ("N15", "resolve", "explicit_gap cross-site-pricing-retrospective rejected", mut("P10", lambda d: d.update({"workflow_profile": FORBIDDEN_GAP_WORKFLOW_SLUG}))),
    ]


REQUIRED_RESOLVE_TYPES = frozenset({"resolve_or_collect_request", "resolve_or_collect_sync_hit", "resolve_or_collect_async_accepted", "store_run_data_settlement"})
UNIT_CREDIT_CEILING_CNY = Decimal("0.025")


def validate_semantic_invariants(key: str, doc: dict[str, Any]) -> list[str]:
    errs: list[str] = []
    if key == "resolve" and isinstance(doc, dict) and doc.get("record_type") == "workflow_evidence_bundle":
        qc, mb, ac = doc.get("quoted_credits"), doc.get("max_budget_cny"), doc.get("actual_total_cost_cny")
        if isinstance(qc, int) and not isinstance(qc, bool) and isinstance(mb, str) and isinstance(ac, str):
            try:
                budget_d, actual_d = Decimal(mb), Decimal(ac)
            except InvalidOperation:
                return ["invalid decimal string in max_budget_cny or actual_total_cost_cny"]
            ceiling_d = Decimal(qc) * UNIT_CREDIT_CEILING_CNY
            if budget_d > ceiling_d:
                errs.append(f"max_budget_cny ({mb}) exceeds quoted_credits ({qc}) * 0.025 ({ceiling_d})")
            if actual_d > budget_d:
                errs.append(f"actual_total_cost_cny ({ac}) exceeds max_budget_cny ({mb})")
    return errs


def _check_no_float_money(node: Any, path: str, errors: list[str]) -> None:
    if isinstance(node, dict):
        for k, v in node.items():
            if any(h in k.lower() for h in MONEY_HINTS) and (isinstance(v, float) or (isinstance(v, int) and not isinstance(v, bool))):
                errors.append(f"{path}.{k}: numeric money/cost value forbidden")
            _check_no_float_money(v, f"{path}.{k}", errors)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            _check_no_float_money(item, f"{path}[{i}]", errors)


def verify_exchange_dir(exchange_dir: Path, validators: dict[str, Draft202012Validator], min_connectors: int = 3, min_knowledge_packs: int = 0) -> dict[str, Any]:
    if not exchange_dir.is_dir():
        return {"ok": False, "exchange_dir": str(exchange_dir), "counts": {}, "desensitization_hits": 0, "errors": [f"exchange_dir not found: {exchange_dir}"]}
    errors, desens_hits = [], 0
    contracts = compiler.load_compiler_contracts(ROOT)
    truth = contracts.truth
    micros_rx = next(r.regex for r in truth.d04_05_rules if r.rule_id == "RULE-INTERNAL-COST-MICROS")
    slice_extra = (*conn_lib.SELLER_EXTRA_RULES, ("RULE-INTERNAL-COST-MICROS", micros_rx))

    def load_group(sub: str, vkey: str, min_cnt: int, check_scope: bool) -> tuple[int, list[tuple[Path, str, str, dict[str, Any]]]]:
        d = exchange_dir / sub
        files = sorted(d.glob("*.json")) if d.is_dir() else []
        if len(files) < min_cnt:
            errors.append(f"{sub}: require >= {min_cnt} .json files, found {len(files)}")
        items: list[tuple[Path, str, str, dict[str, Any]]] = []
        for fp in files:
            rel = f"{sub}/{fp.name}"
            try:
                raw = fp.read_text(encoding="utf-8")
                doc = json.loads(raw)
            except (OSError, UnicodeDecodeError, ValueError) as exc:
                errors.append(f"{rel}: invalid JSON ({exc})")
                continue
            if not isinstance(doc, dict):
                errors.append(f"{rel}: JSON root must be an object")
                continue
            _check_no_float_money(doc, rel, errors)
            errs = [e.message for e in validators[vkey].iter_errors(doc)] + validate_semantic_invariants(vkey, doc)
            if errs:
                errors.append(f"{rel}: schema error: {errs[0]}")
            if check_scope and isinstance(doc.get("operating_scope"), dict) and conn_lib.compute_operating_scope_sha256(doc["operating_scope"]) != doc.get("operating_scope_sha256"):
                errors.append(f"{rel}: operating_scope_sha256 canonical mismatch")
            items.append((fp, rel, raw, doc))
        return len(files), items

    n_res, res_items = load_group("resolve", "resolve", 4, True)
    seen_rt = {d["record_type"] for _, _, _, d in res_items if isinstance(d.get("record_type"), str)}
    if not REQUIRED_RESOLVE_TYPES <= seen_rt:
        errors.append(f"resolve: missing record_types {sorted(REQUIRED_RESOLVE_TYPES - seen_rt)}")
    n_slc, slc_items = load_group("slices", "gold", 5, True)
    seen_sk = {d["slice_kind"] for _, _, _, d in slc_items if isinstance(d.get("slice_kind"), str)}
    for fp, rel, raw_text, doc in slc_items:
        doc_copy = copy.deepcopy(doc)
        if isinstance(doc_copy.get("knowledge_governance"), dict):
            doc_copy["knowledge_governance"].pop("knowledge_tier", None)
        hits = (readiness.scan_text(raw_text, truth, location=fp.name, include_d04_05=False, extra_rules=slice_extra)
                + readiness.scan_text(json.dumps(doc_copy, ensure_ascii=False), truth, location=fp.name, include_d04_05=True))
        if hits:
            desens_hits += len(hits)
            errors.append(f"{rel}: desensitization scan blocked ({len(hits)} hits; rules={','.join(sorted({h.rule_id for h in hits}))})")
    if not set(SLICE_KINDS) <= seen_sk:
        errors.append(f"slices: missing SliceKinds {sorted(set(SLICE_KINDS) - seen_sk)}")
    n_sig, sig_items = load_group("signals", "inbound", 1, True)
    for _, rel, _, doc in sig_items:
        tb = doc.get("triage_boundary") if isinstance(doc.get("triage_boundary"), dict) else {}
        if tb.get("write_risk_level") != "WR-L0" or tb.get("target_inbox_track") != "inbox_track_4_signal" or tb.get("auto_create_matter_allowed") is not False:
            errors.append(f"{rel}: triage_boundary must lock WR-L0, inbox_track_4_signal, auto_create_matter_allowed=false")
    n_fb, fb_items = load_group("feedback", "outcome", 1, False)
    for _, rel, _, doc in fb_items:
        smr = doc.get("source_module_ref") if isinstance(doc.get("source_module_ref"), dict) else {}
        tcg = doc.get("telemetry_consent_gate") if isinstance(doc.get("telemetry_consent_gate"), dict) else {}
        ro = doc.get("review_outcome") if isinstance(doc.get("review_outcome"), dict) else {}
        nwd = doc.get("nmem_weight_delta") if isinstance(doc.get("nmem_weight_delta"), dict) else {}
        if smr.get("review_surface") != "M06_outcomes_review_tab" or smr.get("consent_surface") != "M13_settings_privacy_export":
            errors.append(f"{rel}: invalid source_module_ref surfaces")
        if tcg.get("explicit_opt_in") is not True:
            errors.append(f"{rel}: telemetry_consent_gate.explicit_opt_in must be true")
        if ro.get("attribution_grade") == "unattributable":
            delta = nwd.get("delta")
            if isinstance(delta, bool) or not isinstance(delta, (int, float)) or not (-0.05 <= float(delta) <= 0.05):
                errors.append(f"{rel}: unattributable delta must be in [-0.05, 0.05]")
    cd = exchange_dir / "connectors"
    conn_files = sorted(cd.glob("*.connector.json")) if cd.is_dir() else []
    if len(conn_files) < min_connectors:
        errors.append(f"connectors: require >= {min_connectors} .connector.json files, found {len(conn_files)}")
    distinct_slugs: set[str] = set()
    connector_slice_kinds: set[str] = set()
    kd = exchange_dir / "knowledge_packs"
    kp_files = sorted(kd.glob("*.knowledge.json")) if kd.is_dir() else []
    if len(kp_files) < min_knowledge_packs:
        errors.append(f"knowledge_packs: require >= {min_knowledge_packs} .knowledge.json files, found {len(kp_files)}")
    distinct_kp_slugs: set[str] = set()
    def _verify_packs(sub: str, files: list[Path], compile_fn: Any, roster: dict[str, tuple[str, str, str, int]], seen: set[str], tmp_dir: Path, pfx: str, is_conn: bool) -> int:
        hits_acc = 0
        for idx, spec_fp in enumerate(files):
            rel = f"{sub}/{spec_fp.name}"
            try:
                pack = compile_fn(spec_fp, tmp_dir / f"{pfx}{idx}", contracts, compiler)
            except Exception as exc:
                errors.append(f"{rel}: {sub} compile failed ({exc})"); continue
            pack_dir, slug = Path(pack["pack_dir"]), str(pack.get("slug") or "")
            seen.add(slug)
            got = (str(pack.get("seat_id")), str(pack.get("capability_id")), str(pack.get("knowledge_tier")), int(pack.get("half_life_days") or 0))
            if roster.get(slug) != got:
                errors.append(f"{rel}: {sub} roster drift for {slug!r} got={got} expected={roster.get(slug)}")
            if is_conn:
                desc = json.loads((pack_dir / conn_lib.CONNECTOR_DESCRIPTOR_FILE).read_text(encoding="utf-8"))
                connector_slice_kinds.update(str(k) for k in (desc.get("output_slice_kinds") or []))
            m_issues = readiness.validate_manifest(json.loads((pack_dir / "manifest.json").read_text(encoding="utf-8")), truth)
            if m_issues:
                errors.append(f"{rel}: manifest invalid ({len(m_issues)} issues; first={m_issues[0].code})")
            scan_rep = readiness.scan_path(pack_dir, truth, profile="store-payload")
            if scan_rep["total_hits"] != 0 or not scan_rep["clean"]:
                hits_acc += int(scan_rep["total_hits"])
                errors.append(f"{rel}: pack scan failed (hits={scan_rep['total_hits']}; rules={','.join(sorted(scan_rep.get('rule_counts', {})))})")
        return hits_acc

    with tempfile.TemporaryDirectory(prefix="sage_ex_conn_") as tmp_str:
        conn_desens_hits = _verify_packs("connectors", conn_files, conn_lib.compile_from_connector_spec, EXPECTED_CONNECTOR_ROSTER, distinct_slugs, Path(tmp_str), "c", True)
        desens_hits += conn_desens_hits
        if kp_files or min_knowledge_packs > 0:
            compile_kp = getattr(conn_lib, "compile_from_knowledge_spec", None)
            if compile_kp is None:
                errors.append("knowledge_packs: compile_from_knowledge_spec unavailable in sagepack_connector_lib")
            else:
                desens_hits += _verify_packs("knowledge_packs", kp_files, compile_kp, EXPECTED_KNOWLEDGE_ROSTER, distinct_kp_slugs, Path(tmp_str), "k", False)
    distinct_slugs.discard("")
    distinct_kp_slugs.discard("")
    if len(distinct_slugs) < min_connectors:
        errors.append(f"connectors: require >= {min_connectors} distinct slugs, found {len(distinct_slugs)}")
    if len(distinct_kp_slugs) < min_knowledge_packs:
        errors.append(f"knowledge_packs: require >= {min_knowledge_packs} distinct slugs, found {len(distinct_kp_slugs)}")
    conn_roster_ok = distinct_slugs == set(EXPECTED_CONNECTOR_ROSTER) if min_connectors >= 5 else True
    kp_roster_ok = distinct_kp_slugs == set(EXPECTED_KNOWLEDGE_ROSTER) if min_knowledge_packs >= 2 else True
    if not conn_roster_ok:
        errors.append(f"connectors: roster mismatch got={sorted(distinct_slugs)} expected={sorted(EXPECTED_CONNECTOR_ROSTER)}")
    if not kp_roster_ok:
        errors.append(f"knowledge_packs: roster mismatch got={sorted(distinct_kp_slugs)} expected={sorted(EXPECTED_KNOWLEDGE_ROSTER)}")
    if min_connectors >= 5:
        if not set(SLICE_KINDS) <= connector_slice_kinds:
            errors.append(f"connectors: min_connectors>=5 missing output_slice_kinds {sorted(set(SLICE_KINDS) - connector_slice_kinds)}")
        if conn_desens_hits != 0:
            errors.append(f"connectors: min_connectors>=5 requires 0 store-payload hits, found {conn_desens_hits}")
    bundle_profiles = sorted({str(d.get("workflow_profile")) for _, _, _, d in res_items if d.get("record_type") == "workflow_evidence_bundle" and isinstance(d.get("workflow_profile"), str)})
    official_bundles = sorted(set(OFFICIAL_STORE_WORKFLOW_SLUGS) & set(bundle_profiles))
    return {"ok": len(errors) == 0, "exchange_dir": str(exchange_dir), "desensitization_hits": desens_hits, "errors": errors,
            "roster_verified": conn_roster_ok and kp_roster_ok and len(errors) == 0, "workflow_bundle_profiles": bundle_profiles,
            "official_store_slug_bundles": official_bundles, "ready_beacon": (exchange_dir / "READY.json").is_file(),
            "counts": {"resolve": n_res, "slices": n_slc, "signals": n_sig, "feedback": n_fb,
                       "workflow_bundles": sum(1 for _, _, _, d in res_items if d.get("record_type") == "workflow_evidence_bundle"),
                       "connectors": len(conn_files), "distinct_connector_slugs": len(distinct_slugs),
                       "knowledge_packs": len(kp_files), "distinct_knowledge_slugs": len(distinct_kp_slugs)}}


def _run_exchange_self_test(pos_map: dict[str, dict[str, Any]], validators: dict[str, Draft202012Validator], errors: list[str]) -> dict[str, str]:
    scope_sha = conn_lib.compute_operating_scope_sha256(_base_scope())

    def wj(path: Path, doc: dict[str, Any]) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    with tempfile.TemporaryDirectory(prefix="sage_ex_selftest_") as tmp_str:
        ex = Path(tmp_str)
        for name, key in (("req.json", "P01"), ("sync_hit.json", "P02"), ("async_acc.json", "P03"),
                          ("settlement.json", "P04"), ("replay_proof.json", "P09"), ("evidence_bundle.json", "P10")):
            d = copy.deepcopy(pos_map[key])
            if "operating_scope_sha256" in d:
                d["operating_scope_sha256"] = scope_sha
            wj(ex / "resolve" / name, d)
        slice_specs = (
            ("review.json", "ReviewSlice", "GDS-20261226-REV003", copy.deepcopy(pos_map["P06"]["payload"])),
            ("viral.json", "ViralContentSlice", "GDS-20261226-VIR001", {"payload_kind": "ViralContentSlice", "platform": "tiktok_shop", "sample_count": 35, "hook_patterns": ["unboxing_contrast"], "engagement_rate_median_str": "0.082", "estimated_media_cost_cny": "0.00"}),
            ("competitor.json", "CompetitorListingSlice", "GDS-20261226-CMP001", {"payload_kind": "CompetitorListingSlice", "sku_ref": "SKU-SYNTH-02", "currency": "USD", "list_price_str": "39.90", "bullet_count": 5, "compliance_risk_flags": []}),
            ("ad_creative.json", "AdCreativeSignalSlice", "GDS-20261226-ADC001", {"payload_kind": "AdCreativeSignalSlice", "ad_channel": "meta_ads", "active_creative_count": 12, "transparency_library_verified": True, "estimated_cpm_str": "14.50", "format_mix": ["video_15s", "static_card"]}),
            ("trend.json", "TrendBenchmarkSlice", "GDS-20261226-TRD001", {"payload_kind": "TrendBenchmarkSlice", "category_slug": "travel-drinkware", "window_days": 30, "momentum_index_str": "1.24", "benchmark_price_median_str": "34.50", "signal_sample_count": 64}),
        )
        for fname, skind, dvid, payload in slice_specs:
            d = copy.deepcopy(pos_map["P06"])
            d.update({"dataset_version_id": dvid, "slice_kind": skind, "operating_scope_sha256": scope_sha, "payload": payload})
            wj(ex / "slices" / fname, d)
        sig = copy.deepcopy(pos_map["P07"])
        sig["operating_scope_sha256"] = scope_sha
        wj(ex / "signals/sig_01.json", sig)
        wj(ex / "feedback/fb_01.json", copy.deepcopy(pos_map["P08"]))
        std_conns = (
            ("voc-review-radar", "D06-11", "AGT-006", ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "K7", 75, ["amazon", "reddit"], "ReviewSlice", "消费者评价只读雷达"),
            ("viral-content-benchmark", "D06-06", "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02"], "K7", 75, ["tiktok_shop", "youtube"], "ViralContentSlice", "爆款内容结构对标连接器"),
            ("competitor-listing-sentinel", "D04-09", "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02", "SKILL-AGT-030-03"], "K6", 135, ["amazon", "shopify"], "CompetitorListingSlice", "竞品商品页变动哨兵"),
            ("ad-creative-benchmark", "D06-08", "AGT-023", ["SKILL-AGT-023-01", "SKILL-AGT-023-03"], "K7", 75, ["meta_ads", "google_ads"], "AdCreativeSignalSlice", "公开广告创意基准连接器"),
            ("category-trend-thermometer", "D04-06", "AGT-006", ["SKILL-AGT-006-02"], "K5", 135, ["amazon", "shopify"], "TrendBenchmarkSlice", "类目趋势温度计连接器"),
        )
        for slug, cap, seat, slots, tier, hl, chs, sk, title_zh in std_conns:
            wj(ex / f"connectors/{slug}.connector.json", {
                "slug": slug, "version": "1.0.0", "capability_id": cap, "seat_id": seat, "duty_slot_ids": slots,
                "engine_interface_version": "svc-collector-v1", "knowledge_tier": tier, "half_life_days": hl,
                "channels": chs, "bridge_endpoint": f"/internal/connectors/{slug}",
                "bridge_required_scope": "store.connector.read", "permission_tier": "read_only", "automation_slot": False,
                "output_slice_kinds": [sk], "title_zh": title_zh, "summary_zh": "按限定经营范围只读拉取脱敏公开数据切片。",
            })
        has_kp = hasattr(conn_lib, "compile_from_knowledge_spec")
        if has_kp:
            std_kps = (
                ("viral-mechanism-saturation-benchmark", "D06-06", "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02"], "K6", 135, ["tiktok_shop", "youtube"], "爆款内容机制饱和度基准", ["首三秒钩子衰减曲线", "演示节奏饱和度对照"], "爆款机制饱和度基准知识包"),
                ("crossborder-voc-taxonomy-baseline", "D06-06", "AGT-006", ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "K5", 135, ["amazon", "reddit"], "跨境消费者评价分类基线", ["退货归因标准标签", "尺码与材质口碑分层"], "跨境消费者评价分类基线知识包"),
            )
            for slug, cap, seat, slots, tier, hl, chs, domain, topics, title_zh in std_kps:
                wj(ex / f"knowledge_packs/{slug}.knowledge.json", {
                    "slug": slug, "version": "1.0.0", "asset_kind": "knowledge_base", "sanbao_bucket": "知识中心",
                    "engine_interface_version": "sage-pack-v1", "capability_id": cap, "seat_id": seat, "duty_slot_ids": slots,
                    "knowledge_tier": tier, "half_life_days": hl, "permission_tier": "read_only", "automation_slot": False,
                    "channels": chs, "knowledge_domain": domain, "curated_topics": topics,
                    "title_zh": title_zh, "summary_zh": "按限定经营范围提供只读脱敏知识基线。",
                })
        min_kp = 2 if has_kp else 0
        pos_res = verify_exchange_dir(ex, validators, min_connectors=5, min_knowledge_packs=min_kp)
        pos_ok = 1 if pos_res["ok"] else 0
        if not pos_res["ok"]:
            errors.append(f"exchange self-test positive failed: {pos_res['errors'][:2]}")

        def probe(pid: str, rel: str, mut: Any, extra_check: Any = None) -> bool:
            fp = ex / rel
            orig = fp.read_text(encoding="utf-8")
            try:
                doc = json.loads(orig)
                mut(doc)
                wj(fp, doc)
                res = verify_exchange_dir(ex, validators, min_connectors=5, min_knowledge_packs=min_kp)
                ok_blk = (not res["ok"]) and (extra_check(res) if extra_check else True)
                if not ok_blk:
                    errors.append(f"exchange self-test {pid} was not blocked")
                return ok_blk
            finally:
                fp.write_text(orig, encoding="utf-8")

        dirty = f"Leak {'Api' + 'fy'} {'B0' + '8N5WRWNW'} {'cost' + '_micros'}"
        drop_fp = ex / "connectors/category-trend-thermometer.connector.json"
        drop_bak = drop_fp.read_text(encoding="utf-8")
        try:
            drop_fp.unlink()
            less5_blk = not verify_exchange_dir(ex, validators, min_connectors=5, min_knowledge_packs=min_kp)["ok"]
            if not less5_blk:
                errors.append("exchange self-test EX-N05 (<5 connectors) was not blocked")
        finally:
            drop_fp.write_text(drop_bak, encoding="utf-8")
        neg_probes = [
            probe("EX-N01", "resolve/req.json", lambda d: d.__setitem__("operating_scope_sha256", "0" * 64)),
            probe("EX-N02", "slices/review.json", lambda d: d["untrusted_evidence_blocks"][0].__setitem__("content_excerpt", dirty), lambda r: r["desensitization_hits"] > 0),
            probe("EX-N03", "feedback/fb_01.json", lambda d: d["nmem_weight_delta"].__setitem__("delta", 0.20)),
            probe("EX-N04", "connectors/voc-review-radar.connector.json", lambda d: d.__setitem__("permission_tier", "read_write")),
            less5_blk,
            probe("EX-N06", "connectors/category-trend-thermometer.connector.json", lambda d: d.__setitem__("output_slice_kinds", ["ReviewSlice"])),
            probe("EX-N08", "connectors/competitor-listing-sentinel.connector.json", lambda d: d.__setitem__("knowledge_tier", "K5")),
        ]
        if has_kp:
            neg_probes.append(probe("EX-N07", "knowledge_packs/viral-mechanism-saturation-benchmark.knowledge.json", lambda d: d.__setitem__("permission_tier", "read_write")))
            neg_probes.append(probe("EX-N09", "knowledge_packs/viral-mechanism-saturation-benchmark.knowledge.json", lambda d: d.__setitem__("knowledge_tier", "K5")))
        neg_ok = sum(neg_probes)
    return {"positive": f"{pos_ok}/1", "negative_blocked": f"{neg_ok}/{len(neg_probes)}"}


def _verify_consumer_pin(label: str, repo_dir: Path, soul_sha: str, soul_rows: list[dict[str, Any]], allow_subset: bool, errs: list[str]) -> str:
    ppath = repo_dir / "contracts-pin.json"
    if not ppath.is_file(): errs.append(f"{label}: missing contracts-pin.json"); return "MISSING"
    pin = json.loads(ppath.read_text(encoding="utf-8"))
    c_rows = pin.get("contracts") if isinstance(pin.get("contracts"), list) else []
    c_files, s_files, has_mirror = {str(e.get("file")) for e in c_rows}, {str(e["file"]) for e in soul_rows}, (repo_dir / "docs/contracts").is_dir()
    row_eq = lambda c, s: all(c.get(k) == s.get(k) for k in ("file", "kind", "contract_version", "sha256")) and ("schema_ref" not in c or c.get("schema_ref") == s.get("schema_ref"))
    disk_ok = len(c_files) == len(c_rows) and all((ROOT / r["file"]).is_file() and hashlib.sha256((ROOT / r["file"]).read_bytes()).hexdigest() == r.get("sha256") and (not has_mirror or ((repo_dir / r["file"]).is_file() and hashlib.sha256((repo_dir / r["file"]).read_bytes()).hexdigest() == r.get("sha256"))) for r in c_rows if isinstance(r.get("file"), str))
    if pin.get("pin_format") != "sage-contracts-pin-v1.1" or pin.get("pin_state") != "pinned" or not disk_ok:
        errs.append(f"{label}: contracts-pin.json header or disk SHA-256 verification failed"); return "DRIFT"
    if allow_subset and len(soul_rows) == 51 and pin.get("contract_epoch") == "1.4":
        ok_sub = pin.get("consumer") in (None, "Sage", "Sanbao") and pin.get("soul_pin_sha256") == EPOCH14_PIN_SHA256 and len(c_rows) == 44 and tuple(sorted(s_files - c_files)) == DESKTOP_EPOCH14_SUBSET_DIFF and not (c_files - s_files) and all(row_eq(c_rows[i], soul_rows[i]) for i in range(44))
        if not ok_sub: errs.append(f"{label}: Epoch 1.4 44/51 subset transition window assertion failed")
        return "EPOCH14_SUBSET_TRANSITION_WINDOW" if ok_sub else "DRIFT"
    if (not allow_subset) and len(soul_rows) == 51 and pin.get("contract_epoch") == "1.5":
        ok_h = pin.get("consumer") in (None, "Store", "Sage-2.0", "store") and pin.get("soul_pin_sha256") == EPOCH15_PIN_SHA256 and len(c_rows) == 48 and tuple(sorted(s_files - c_files)) == PROMOTED_EPOCH16_CONTRACTS and not (c_files - s_files) and all(row_eq(c_rows[i], soul_rows[i]) for i in range(48))
        if not ok_h: errs.append(f"{label}: Epoch 1.5 48/51 lockstep handoff window assertion failed")
        return "EPOCH15_LOCKSTEP_HANDOFF_WINDOW" if ok_h else "DRIFT"
    ok_full = pin.get("contract_epoch") == "1.6" and pin.get("soul_pin_sha256") == soul_sha and len(c_rows) == len(soul_rows) == 51 and all(row_eq(c_rows[i], soul_rows[i]) for i in range(51))
    if not ok_full: errs.append(f"{label}: contracts-pin.json drift against soul 51/51 epoch 1.6")
    return "EPOCH16_FULL_51" if ok_full else "DRIFT"


def verify_downstream_consumers(validators: dict[str, Draft202012Validator]) -> dict[str, Any]:
    hub = ROOT.parent
    s2, sb = hub / "Sage-2.0", hub / "Sage" if (hub / "Sage").is_dir() else hub / "Sanbao"
    if not s2.is_dir() or not sb.is_dir(): return {"ok": True, "skipped": True, "reason": "sibling repos absent"}
    errs, soul_raw = [], (ROOT / "docs/contracts/contracts-pin.json").read_bytes()
    soul_sha, soul_pin = hashlib.sha256(soul_raw).hexdigest(), json.loads(soul_raw.decode("utf-8"))
    soul_rows = list(soul_pin.get("contracts", []))
    soul_map = {str(e["file"]): str(e["sha256"]) for e in soul_rows}
    if soul_pin.get("contract_epoch") != "1.6" or len(soul_rows) != 51 or len(soul_map) != 51:
        errs.append("soul contracts-pin.json must be epoch 1.6 with 51 entries")
    pin_modes = {"Sage-2.0": _verify_consumer_pin("Sage-2.0", s2, soul_sha, soul_rows, False, errs), "Sage": _verify_consumer_pin("Sage", sb, soul_sha, soul_rows, True, errs)}
    compat = json.loads((ROOT / "docs/contracts/registries/sage-compatibility-matrix-v1.json").read_text(encoding="utf-8"))
    cmap = {str(r["interface_id"]): list(r.get("asset_kinds", [])) for r in compat.get("engine_interface_registry", [])}
    if cmap.get("svc-collector-v1") != ["tool_service"] or cmap.get("sage-pack-v1") != ["knowledge_base"]:
        errs.append("soul compatibility matrix mismatch for svc-collector-v1 / sage-pack-v1")
    ap_text = (ROOT / "docs/contracts/sage-access-plan-v1.schema.json").read_text(encoding="utf-8")
    miss_ap = [t for t in DOWNSTREAM_TOKENS if t not in ap_text]
    if miss_ap:
        errs.append(f"soul access-plan schema missing tokens: {miss_ap}")
    wf_enum = set(validators["resolve"].schema["$defs"]["WorkflowEvidenceBundleResponse"]["properties"]["workflow_profile"]["enum"])
    if not set(OFFICIAL_STORE_WORKFLOW_SLUGS) <= wf_enum or FORBIDDEN_GAP_WORKFLOW_SLUG in wf_enum:
        errs.append("resolve workflow_profile enum misaligned with official Store slugs")
    cat_fp, reg_fp = s2 / "backend/store_catalog.py", s2 / "backend/store_v2_registry.py"
    parsed_keys: dict[str, set[str]] = {}
    for node in ast.parse(cat_fp.read_text(encoding="utf-8"), filename=str(cat_fp)).body:
        name = node.targets[0].id if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name) else (node.target.id if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name) else None)
        if name in ("DETAILS", "PRICES") and isinstance(node.value, ast.Dict):
            parsed_keys[name] = {k.value for k in node.value.keys if isinstance(k, ast.Constant) and isinstance(k.value, str)}
    for name in ("DETAILS", "PRICES"):
        if parsed_keys.get(name) != set(OFFICIAL_STORE_WORKFLOW_SLUGS) or FORBIDDEN_GAP_WORKFLOW_SLUG in parsed_keys.get(name, set()):
            errs.append(f"Sage-2.0 store_catalog.{name} keys misaligned: {sorted(parsed_keys.get(name, set()))}")
    reg_text = reg_fp.read_text(encoding="utf-8")
    miss_reg = [x for x in (*OFFICIAL_STORE_WORKFLOW_SLUGS, *(f"ST-00{i}" for i in range(1, 9)), "tool_service", "knowledge_base", "svc-collector-v1", "sage-pack-v1", "扩展") if x not in reg_text]
    if miss_reg:
        errs.append(f"Sage-2.0 store_v2_registry missing: {miss_reg}")
    m_gap = re.search(r"['\"]" + re.escape(FORBIDDEN_GAP_WORKFLOW_SLUG) + r"['\"].*?trace_meta=_trace\('ST-009',", reg_text, re.S)
    if not m_gap or "static_supply_state='explicit_gap'" not in m_gap.group(0) or "'gap-spec-v1'" not in m_gap.group(0):
        errs.append("Sage-2.0 ST-009 explicit_gap/gap-spec-v1 guard missing")
    sb_rels = ("apps/sage-shell/src/domain/access-plan-contracts.ts", "apps/sage-shell/src/main/commerce/desktop-store-access-plan-validation.ts", "apps/sage-shell/test/store-v2-access-plan-t02.spec.ts")
    sb_text = "\n".join((sb / r).read_text(encoding="utf-8") for r in sb_rels if (sb / r).is_file())
    miss_sb = [t for t in DOWNSTREAM_TOKENS if t not in sb_text]
    if any(not (sb / r).is_file() for r in sb_rels) or miss_sb:
        errs.append(f"Sage desktop consumer missing files or tokens: {miss_sb}")
    return {"ok": len(errs) == 0, "skipped": False, "soul_pin_sha256": soul_sha, "contracts_count": len(soul_map), "consumer_pin_modes": pin_modes, "store_catalog_slugs": sorted(parsed_keys.get("DETAILS", set())), "desktop_tokens_verified": len(DOWNSTREAM_TOKENS) - len(miss_sb), "errors": errs}


def run_gate(self_test: bool = False, exchange_dir: Path | None = None, min_connectors: int = 3, min_knowledge_packs: int = 0, verify_downstream: bool = False) -> dict[str, Any]:
    errors, validators, schema_ids = [], {}, {}
    if OLD_SPEC_SCHEMA_DIR.exists():
        errors.append("legacy directory exists: docs/specs/data-substrate-v1")
    if len(SELF_PATH.read_text(encoding="utf-8").splitlines()) >= 685:
        errors.append("gate_data_substrate_contracts.py exceeds 685 lines")
    for key, (path, expected_id) in SCHEMA_SPECS.items():
        if not path.is_file():
            errors.append(f"missing schema: {path.relative_to(ROOT)}"); continue
        raw_s = path.read_text(encoding="utf-8")
        lines = raw_s.splitlines()
        if len(lines) >= 450: errors.append(f"{path.name}: line count {len(lines)} >= 450")
        if "1.5-rc" in raw_s or "urn:sage:specs:data-substrate:" in raw_s: errors.append(f"{path.name}: residual 1.5-rc or specs URN")
        data = json.loads(raw_s)
        Draft202012Validator.check_schema(data)
        if data.get("$schema") != "https://json-schema.org/draft/2020-12/schema": errors.append(f"{path.name}: wrong $schema")
        if data.get("$id") != expected_id: errors.append(f"{path.name}: $id={data.get('$id')!r} != {expected_id!r}")
        if data.get("contract_version") != "1.5": errors.append(f"{path.name}: contract_version must be '1.5'")
        _walk_schema(data, path.name, errors)
        validators[key], schema_ids[key] = Draft202012Validator(data, format_checker=FormatChecker()), expected_id
    errors.extend(_check_spec_md())
    errors.extend(_check_newline_and_forbidden([SPEC_MD, SELF_PATH, *(p for p, _ in SCHEMA_SPECS.values())]))
    positives = _build_positive_samples()
    pos_map, pos_passed, neg_blocked = {pid: doc for pid, _, doc in positives}, 0, 0
    for pid, key, doc in positives:
        errs = [e.message for e in validators[key].iter_errors(doc)] + validate_semantic_invariants(key, doc)
        if errs:
            errors.append(f"{pid} ({key}) unexpectedly failed: {errs[0]}")
        else:
            pos_passed += 1
    for prof in (*LOGICAL_WORKFLOW_PROFILES, *OFFICIAL_STORE_WORKFLOW_SLUGS):
        perrs = [e.message for e in validators["resolve"].iter_errors({**copy.deepcopy(pos_map["P10"]), "workflow_profile": prof})]
        if perrs:
            errors.append(f"workflow_profile {prof!r} failed resolve schema: {perrs[0]}")
    negatives = _build_negative_probes(pos_map)
    for nid, key, desc, doc in negatives:
        if not ([e.message for e in validators[key].iter_errors(doc)] + validate_semantic_invariants(key, doc)):
            errors.append(f"{nid} ({key}: {desc}) unexpectedly PASSED")
        else:
            neg_blocked += 1
    ex_self, ex_verify, dc_res = None, None, None
    if self_test:
        probe_auto = copy.deepcopy(pos_map["P07"])
        probe_auto["triage_boundary"]["auto_create_matter_allowed"] = True
        if not list(validators["inbound"].iter_errors(probe_auto)):
            errors.append("self-test: auto_create_matter_allowed=true was not rejected")
        probe_n14_a = {**copy.deepcopy(pos_map["P10"]), "actual_total_cost_cny": "5.50", "max_budget_cny": "5.00"}
        probe_n14_b = {**copy.deepcopy(pos_map["P10"]), "quoted_credits": 200, "max_budget_cny": "5.01", "actual_total_cost_cny": "1.20"}
        if not validate_semantic_invariants("resolve", probe_n14_a):
            errors.append("self-test: N14 branch A (actual_total_cost_cny > max_budget_cny) was not rejected")
        if not validate_semantic_invariants("resolve", probe_n14_b):
            errors.append("self-test: N14 branch B (max_budget_cny > quoted_credits * 0.025) was not rejected")
        ex_self = _run_exchange_self_test(pos_map, validators, errors)
    if exchange_dir is not None:
        ex_verify = verify_exchange_dir(exchange_dir, validators, min_connectors=min_connectors, min_knowledge_packs=min_knowledge_packs)
        if not ex_verify["ok"]:
            errors.extend(ex_verify["errors"])
    if verify_downstream:
        dc_res = verify_downstream_consumers(validators)
        if not dc_res["ok"]:
            errors.extend(dc_res["errors"])
    out: dict[str, Any] = {"ok": len(errors) == 0, "schema_ids": schema_ids, "positive_passed": f"{pos_passed}/{len(positives)}", "negative_blocked": f"{neg_blocked}/{len(negatives)}", "self_test": self_test, "errors": errors}
    if ex_self is not None: out["exchange_self_test"] = ex_self
    if ex_verify is not None: out["exchange_verification"] = ex_verify
    if dc_res is not None: out["downstream_consumers"] = dc_res
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="SDP-01 candidate contract gate")
    parser.add_argument("--self-test", action="store_true", help="Run full gate + self-test probes")
    parser.add_argument("--verify-exchange-dir", type=Path, help="Verify cross-repo exchange fixture directory")
    parser.add_argument("--min-connectors", type=int, default=3, help="Minimum distinct connectors required in exchange dir")
    parser.add_argument("--min-knowledge-packs", type=int, default=0, help="Minimum distinct knowledge packs required in exchange dir")
    parser.add_argument("--verify-downstream-consumers", action="store_true", help="Read-only verify Soul/Sage-2.0/Sage alignment")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args()
    result = run_gate(self_test=args.self_test, exchange_dir=args.verify_exchange_dir, min_connectors=args.min_connectors,
                      min_knowledge_packs=args.min_knowledge_packs, verify_downstream=args.verify_downstream_consumers)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        status = "PASS" if result["ok"] else "FAIL"
        ex_s = f" ex_self={result['exchange_self_test']['positive']},{result['exchange_self_test']['negative_blocked']}" if "exchange_self_test" in result else ""
        ex_v = f" ex_dir={'PASS' if result['exchange_verification']['ok'] else 'FAIL'}" if "exchange_verification" in result else ""
        dc_v = f" dc={'SKIP' if result['downstream_consumers'].get('skipped') else ('PASS' if result['downstream_consumers']['ok'] else 'FAIL')}" if "downstream_consumers" in result else ""
        print(f"[gate_data_substrate_contracts] {status} | pos={result['positive_passed']} neg={result['negative_blocked']} schemas={len(result['schema_ids'])}{ex_s}{ex_v}{dc_v}")
        for err in result["errors"]:
            print(f"  ERROR: {err}", file=sys.stderr)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
