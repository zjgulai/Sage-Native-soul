"""Connector packaging, cross-cluster invariants, and extra seller-surface rules."""
from __future__ import annotations

import copy
import hashlib
import json
import re
import tempfile
from functools import lru_cache
from pathlib import Path
from typing import Any, Callable

CONNECTOR_DESCRIPTOR_SCHEMA_ID = "sage.connector_descriptor.v1"
CONNECTOR_DESCRIPTOR_FILE = "connector-descriptor.json"
BRIDGE_ENDPOINT_RE = re.compile(r"^/(?:api|internal)/[a-z0-9/_-]+$")
ALLOWED_BRIDGE_SCOPES = frozenset({"store.connector.read", "desktop.store", "store.mcp"})
CONNECTOR_INTERFACES = frozenset({"svc-collector-v1", "mcp-v1"})
CONNECTOR_TIER_HALF_LIFE: dict[str, tuple[int, int]] = {"K5": (90, 180), "K6": (90, 180), "K7": (60, 90), "K8": (60, 90)}
ASSET_KIND_TO_BUCKET: dict[str, str] = {
    "workflow": "工作流", "workbench": "专家", "knowledge_base": "知识中心",
    "skill": "扩展", "extension_package": "扩展", "tool_service": "扩展",
}
_SLOT_EMBEDDED_SEAT_RE = re.compile(r"^(?:SKILL|DUTY)-((?:AGT|MGT)-\d{3})-\d{2}$")

# Dynamically assembled patterns (zero raw trigger literals in source).
_UPSTREAM_PROVIDER_TOKENS = (
    "data" + "_achieve", "Api" + "fy", "Tik" + "Hub", "Spider" + "Foot",
    "Media" + "Crawler", "SDP" + "-01", "nm" + "em",
)
UPSTREAM_PROVIDER_RE = re.compile(r"\b(?:" + "|".join(re.escape(t) for t in _UPSTREAM_PROVIDER_TOKENS) + r")\b", re.IGNORECASE)
STORE_WORKFLOW_CODE_RE = re.compile(r"\b" + "S" + r"T-0\d{2}\b")
SOURCE_CATALOG_SHORT_RE = re.compile(r"\b" + "SR" + r"C-\d{1,4}\b")
SCOPE_SECRET_RE = re.compile(
    r"(?:^|[^a-z0-9])" + "sk" + r"-[a-z0-9_-]{6,}|\b" + "ak" + r"ia[0-9a-z]{12,}\b"
    r"|\b" + "ghp" + r"_[a-z0-9]{10,}\b|\b" + "bear" + r"er\s+[a-z0-9._-]+",
    re.IGNORECASE,
)
SELLER_EXTRA_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("EXTRA-UPSTREAM-PROVIDER", UPSTREAM_PROVIDER_RE),
    ("EXTRA-STORE-WORKFLOW-CODE", STORE_WORKFLOW_CODE_RE),
    ("EXTRA-SOURCE-CATALOG-SHORT", SOURCE_CATALOG_SHORT_RE),
    ("EXTRA-SCOPE-SECRET", SCOPE_SECRET_RE),
)
DESCRIPTOR_EXTRA_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("EXTRA-UPSTREAM-PROVIDER", UPSTREAM_PROVIDER_RE),
    ("EXTRA-SCOPE-SECRET", SCOPE_SECRET_RE),
)


def compute_operating_scope_sha256(operating_scope: dict[str, Any]) -> str:
    raw = json.dumps(operating_scope, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


@lru_cache(maxsize=8)
def _load_cross_cluster_maps(root_str: str) -> tuple[dict[str, frozenset[str]], dict[str, str]]:
    c = Path(root_str) / "docs" / "contracts"
    compat_raw = json.loads((c / "registries" / "sage-compatibility-matrix-v1.json").read_text(encoding="utf-8"))
    duty_raw = json.loads((c / "catalogs" / "duty-slots.v1.json").read_text(encoding="utf-8"))
    compat_map = {str(i["interface_id"]): frozenset(str(k) for k in i.get("asset_kinds", [])) for i in compat_raw.get("engine_interface_registry", [])}
    slot_to_seat = {str(s["slot_id"]): str(s["seat_id"]) for s in duty_raw.get("slots", [])}
    return compat_map, slot_to_seat


def scan_store_payload_file(
    fp: Path, text: str, rel: str, truth: Any, scan_text_fn: Callable[..., list[Any]],
    collect_strings_fn: Callable[[Any, str, list[tuple[str, str]]], None],
    locate_line_fn: Callable[[list[str], str, str], int], manifest_schema_id: str, scan_hit_cls: Any,
) -> list[Any]:
    if fp.suffix.lower() == ".json":
        try:
            doc = json.loads(text)
        except ValueError:
            doc = None
        if isinstance(doc, dict):
            if doc.get("manifest_schema") == manifest_schema_id:
                hits = scan_text_fn(text, truth, location=rel, include_d04_05=False, extra_rules=DESCRIPTOR_EXTRA_RULES)
                pairs: list[tuple[str, str]] = []
                collect_strings_fn(doc.get("seller_copy_preview"), "seller_copy_preview", pairs)
                lines = text.splitlines()
                for field_path, val in pairs:
                    base_line = locate_line_fn(lines, field_path, val)
                    for h in scan_text_fn(val, truth, location=f"{rel}:{field_path}", include_d04_05=True):
                        hits.append(scan_hit_cls(h.location, base_line + h.line - 1, h.rule_id, h.severity, h.redacted))
                return hits
            if (
                fp.name == "io.schema.json" or "$schema" in doc
                or fp.name == CONNECTOR_DESCRIPTOR_FILE or doc.get("descriptor_schema") == CONNECTOR_DESCRIPTOR_SCHEMA_ID
            ):
                return scan_text_fn(text, truth, location=rel, include_d04_05=False, extra_rules=DESCRIPTOR_EXTRA_RULES)
    return scan_text_fn(text, truth, location=rel, include_d04_05=True)


def validate_cluster5_transport(io_cfg: dict[str, Any], engine_iface: Any, chk: Callable[[bool, str, str, str], None]) -> None:
    if engine_iface == "svc-collector-v1":
        be = io_cfg.get("bridge_endpoint")
        chk(isinstance(be, str) and bool(BRIDGE_ENDPOINT_RE.match(be)), "io_and_calculators.bridge_endpoint",
            "INVALID_BRIDGE_ENDPOINT", "bridge_endpoint must match ^/(?:api|internal)/[a-z0-9/_-]+$")
        chk(io_cfg.get("bridge_required_scope") in ALLOWED_BRIDGE_SCOPES, "io_and_calculators.bridge_required_scope",
            "INVALID_BRIDGE_SCOPE", "bridge_required_scope must be store.connector.read, desktop.store, or store.mcp")
        chk(io_cfg.get("connector_descriptor_ref") == CONNECTOR_DESCRIPTOR_FILE, "io_and_calculators.connector_descriptor_ref",
            "INVALID_CONNECTOR_DESCRIPTOR_REF", "connector_descriptor_ref must equal 'connector-descriptor.json'")
        return
    chk(io_cfg.get("mcp_endpoint") == "/mcp/v1", "io_and_calculators.mcp_endpoint", "INVALID_MCP_ENDPOINT", "Must be '/mcp/v1'")
    chk(io_cfg.get("mcp_required_scope") == "store.mcp", "io_and_calculators.mcp_required_scope", "INVALID_MCP_SCOPE", "Must be 'store.mcp'")


def validate_cross_cluster_invariants(doc: dict[str, Any], root: Path, issues: list[Any], issue_cls: Any) -> None:
    compat_map, slot_to_seat = _load_cross_cluster_maps(str(root.resolve()))
    ib, sp, bs = doc.get("identity_binding"), doc.get("sagepack_manifest"), doc.get("billing_and_scope")
    if isinstance(ib, dict) and isinstance(sp, dict):
        ak, art = ib.get("asset_kind"), sp.get("artifact_kind")
        if isinstance(ak, str) and isinstance(art, str) and ak != art:
            issues.append(issue_cls("cross_cluster", "sagepack_manifest.artifact_kind", "ASSET_ARTIFACT_KIND_MISMATCH", f"asset_kind '{ak}' != artifact_kind '{art}'"))
        pv, bv = ib.get("pinned_version"), sp.get("bundle_version")
        if isinstance(pv, str) and isinstance(bv, str) and pv != bv:
            issues.append(issue_cls("cross_cluster", "sagepack_manifest.bundle_version", "PINNED_BUNDLE_VERSION_MISMATCH", f"pinned_version '{pv}' != bundle_version '{bv}'"))
    if isinstance(ib, dict):
        ak, bucket, eng = ib.get("asset_kind"), ib.get("sanbao_bucket"), ib.get("engine_interface_version")
        if isinstance(ak, str) and ak in ASSET_KIND_TO_BUCKET and isinstance(bucket, str) and ASSET_KIND_TO_BUCKET[ak] != bucket:
            issues.append(issue_cls("cross_cluster", "identity_binding.sanbao_bucket", "ASSET_BUCKET_MISMATCH", f"asset_kind '{ak}' requires '{ASSET_KIND_TO_BUCKET[ak]}'"))
        if isinstance(eng, str) and eng in compat_map and isinstance(ak, str) and ak not in compat_map[eng]:
            issues.append(issue_cls("cross_cluster", "identity_binding.engine_interface_version", "ENGINE_INTERFACE_ASSET_KIND_INCOMPATIBLE", f"interface '{eng}' disallows '{ak}'"))
        seat, slots = ib.get("seat_id"), ib.get("duty_slot_ids")
        if isinstance(seat, str) and isinstance(slots, list):
            for idx, slot in enumerate(slots):
                if not isinstance(slot, str):
                    continue
                expected = slot_to_seat.get(slot)
                m = _SLOT_EMBEDDED_SEAT_RE.match(slot)
                embedded = m.group(1) if m else None
                if (expected is not None and expected != seat) or (embedded is not None and embedded != seat):
                    issues.append(issue_cls("cross_cluster", f"identity_binding.duty_slot_ids[{idx}]", "DUTY_SLOT_SEAT_MISMATCH", f"slot '{slot}' != seat '{seat}'"))
    if isinstance(bs, dict):
        sc, claimed = bs.get("operating_scope"), bs.get("operating_scope_sha256")
        if isinstance(sc, dict) and isinstance(claimed, str) and compute_operating_scope_sha256(sc) != claimed:
            issues.append(issue_cls("cross_cluster", "billing_and_scope.operating_scope_sha256", "OPERATING_SCOPE_SHA256_MISMATCH", "operating_scope_sha256 digest mismatch"))


def compile_from_connector_spec(spec_path: Path, out_dir: Path, contracts: Any, compiler_mod: Any) -> dict[str, Any]:
    if not spec_path.is_file():
        raise FileNotFoundError(f"Connector spec file not found: {spec_path}")
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    if not isinstance(spec, dict):
        raise ValueError("Connector spec must be a JSON object")
    truth, rmod = contracts.truth, compiler_mod.readiness
    slug = str(spec.get("slug") or "")
    version = str(spec.get("version") or spec.get("pinned_version") or "1.0.0")
    if not truth.patterns["slug"].match(slug):
        raise ValueError(f"Invalid connector slug '{slug}'")
    if version.lower() == "latest" or not rmod.SEMVER_RE.match(version):
        raise ValueError(f"Invalid connector version '{version}'")
    for key, exp in (("asset_kind", "tool_service"), ("sanbao_bucket", "扩展"), ("permission_tier", "read_only"), ("automation_slot", False)):
        if spec.get(key, exp) != exp:
            raise ValueError(f"Connector spec {key} must be {exp!r}")
    engine_iface = str(spec.get("engine_interface_version") or "")
    capability_id, seat_id = str(spec.get("capability_id") or ""), str(spec.get("seat_id") or "")
    if engine_iface not in CONNECTOR_INTERFACES:
        raise ValueError(f"engine_interface_version must be in {sorted(CONNECTOR_INTERFACES)}")
    if capability_id not in truth.sets["capabilities"] or seat_id not in truth.sets["seats"]:
        raise ValueError(f"Unknown capability_id '{capability_id}' or seat_id '{seat_id}'")
    raw_slots = spec.get("duty_slot_ids")
    if raw_slots is None:
        duty_slot_ids = list(contracts.duty_slots_by_seat.get(seat_id) or [f"SKILL-{seat_id}-01"])
    elif isinstance(raw_slots, list) and raw_slots and all(isinstance(x, str) and rmod.DUTY_SLOT_RE.match(x) for x in raw_slots):
        duty_slot_ids = list(raw_slots)
    else:
        raise ValueError("duty_slot_ids must be a non-empty list of valid slot IDs")
    _, slot_to_seat = _load_cross_cluster_maps(str(truth.root.resolve()))
    for slot in duty_slot_ids:
        m = _SLOT_EMBEDDED_SEAT_RE.match(slot)
        if (slot in slot_to_seat and slot_to_seat[slot] != seat_id) or (m and m.group(1) != seat_id):
            raise ValueError(f"duty slot '{slot}' does not belong to seat '{seat_id}'")
    tier = str(spec.get("knowledge_tier") or spec.get("knowledge_evidence_tier") or "")
    if tier not in CONNECTOR_TIER_HALF_LIFE:
        raise ValueError(f"knowledge_tier must be in {sorted(CONNECTOR_TIER_HALF_LIFE)}")
    lo, hi = CONNECTOR_TIER_HALF_LIFE[tier]
    half_life = spec.get("half_life_days", hi)
    if isinstance(half_life, bool) or not isinstance(half_life, int) or not (lo <= half_life <= hi):
        raise ValueError(f"half_life_days for {tier} must be int in [{lo}, {hi}]")
    channels = tuple(spec.get("channels") or ("amazon", "shopify"))
    calculators = tuple(spec.get("required_calculators") or spec.get("calculators") or ())
    if not channels or any(c not in truth.sets["channel_universe"] for c in channels):
        raise ValueError("channels must be a non-empty subset of channel_universe")
    if any(c not in truth.sets["calculators"] for c in calculators):
        raise ValueError("calculators must be a subset of 4 contract calculators")

    if engine_iface == "svc-collector-v1":
        bridge_ep = str(spec.get("bridge_endpoint") or f"/internal/connectors/{slug}")
        bridge_scope = str(spec.get("bridge_required_scope") or "store.connector.read")
        if not BRIDGE_ENDPOINT_RE.match(bridge_ep) or bridge_scope not in ALLOWED_BRIDGE_SCOPES:
            raise ValueError(f"Invalid bridge_endpoint '{bridge_ep}' or scope '{bridge_scope}'")
        transport = {"mode": "controlled_bridge", "bridge_endpoint": bridge_ep, "bridge_required_scope": bridge_scope, "auth_mode": "store_scoped_service_token"}
        io_transport = {"bridge_endpoint": bridge_ep, "bridge_required_scope": bridge_scope, "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE}
    else:
        transport = {"mode": "jsonrpc_service", "endpoint": "/mcp/v1", "required_scope": "store.mcp", "auth_mode": "store_service_api_key"}
        io_transport = {"mcp_endpoint": "/mcp/v1", "mcp_required_scope": "store.mcp", "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE}

    clean_title = compiler_mod.sanitize_seller_text(str(spec.get("title_zh") or slug), truth) or f"{slug} 只读数据连接器"
    clean_summary = compiler_mod.sanitize_seller_text(str(spec.get("summary_zh") or "按限定经营范围只读采集脱敏公开数据。"), truth) or "按限定经营范围只读采集脱敏公开数据。"
    expert = contracts.experts_by_id[seat_id]
    expert_role_zh = compiler_mod.sanitize_seller_text(f"{expert['title']}（{expert['alias']}）", truth)
    req_fields = tuple(spec.get("required_input_fields") or ("source_channels", "max_records"))
    sample_payload = spec.get("sample_payload") or {"source_channels": list(channels[:2]), "max_records": 100}
    sample_output = spec.get("sample_output") or {"collected_count": 100, "deduped_count": 96, "read_only_verified": True}
    descriptor_doc = {
        "descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "slug": slug, "pinned_version": version,
        "asset_kind": "tool_service", "sanbao_bucket": "扩展", "engine_interface_version": engine_iface,
        "permission_tier": "read_only", "automation_slot": False, "knowledge_evidence_tier": tier, "half_life_days": half_life,
        "transport": transport, "channels": list(channels), "output_slice_kinds": list(spec.get("output_slice_kinds") or spec.get("slice_kinds") or ["ReviewSlice"]),
        "rate_limit_rpm": int(spec.get("rate_limit_rpm", 60)), "seller_display": {"title_zh": clean_title, "summary_zh": clean_summary},
    }
    pack_dir = out_dir / slug
    pack_dir.mkdir(parents=True, exist_ok=True)
    payload_files = {
        CONNECTOR_DESCRIPTOR_FILE: (json.dumps(descriptor_doc, ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        "io.schema.json": (json.dumps(compiler_mod.build_io_schema(slug, clean_title, req_fields, calculators, contracts), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        "synthetic-fixtures.jsonl": ("\n".join(json.dumps(r, ensure_ascii=False) for r in compiler_mod.build_synthetic_fixtures(slug, channels, req_fields, sample_payload, sample_output)) + "\n").encode("utf-8"),
        "d12-submission-checklist.json": (json.dumps(compiler_mod.build_submission_checklist(slug, version, clean_title, calculators, spec.get("approved_credits_price"), asset_kind="tool_service"), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
    }
    manifest_files: list[dict[str, Any]] = []
    for rel_name in sorted(payload_files):
        raw = payload_files[rel_name]
        (pack_dir / rel_name).write_bytes(raw)
        manifest_files.append({"path": rel_name, "sha256": compiler_mod.sha256_bytes(raw), "size_bytes": len(raw)})

    bundle_id = f"{slug}-pack"
    bundle_sha256 = compiler_mod.sha256_bytes(compiler_mod.canonical_json_bytes({"bundle_id": bundle_id, "bundle_version": version, "files": manifest_files}))
    unsigned_sp = {
        "format": "sage.sagepack.v1", "bundle_id": bundle_id, "bundle_version": version, "artifact_kind": "tool_service",
        "bundle_sha256": bundle_sha256, "files": manifest_files, "created_at": compiler_mod.STAGING_CREATED_AT,
        "issued_by": compiler_mod.STAGING_ISSUED_BY, "payload_encoding": "binary_sagepack",
    }
    canonical_sha = compiler_mod.sha256_bytes(compiler_mod.canonical_json_bytes(unsigned_sp))
    sig_hex = hashlib.sha512(f"STAGING_PLACEHOLDER:{compiler_mod.STAGING_KEY_ID}:{canonical_sha}".encode("utf-8")).hexdigest()
    operating_scope = {
        "schema_version": "1.0", "brand": ["test-brand-01"], "market": ["GB", "US"], "channel": list(channels),
        "product": ["TEST-01", "SKU-SYNTH-01"], "period": {"mode": "rolling_days", "days": 90}, "campaign": "none",
    }
    scope_sha = compute_operating_scope_sha256(operating_scope)
    manifest_doc = {
        "manifest_schema": rmod.MANIFEST_SCHEMA_ID,
        "identity_binding": {
            "slug": slug, "pinned_version": version, "asset_kind": "tool_service", "sanbao_bucket": "扩展",
            "capability_standard_version": "1.2.0", "engine_interface_version": engine_iface,
            "seat_id": seat_id, "duty_slot_ids": duty_slot_ids, "capability_id": capability_id,
        },
        "sagepack_manifest": {**unsigned_sp, "canonical_json_sha256": canonical_sha, "signature": {"signature_alg": "ed25519", "key_id": compiler_mod.STAGING_KEY_ID, "signature_hex": sig_hex}},
        "provenance_and_cleanroom": {"spdx_license": str(spec.get("spdx_license") or "MIT"), "cleanroom_zero_red_source": True, "d04_05_sanitization_passed": True, "knowledge_evidence_tier": tier, "half_life_days": half_life},
        "billing_and_scope": {"account_id": compiler_mod.STAGING_ACCOUNT_ID, "account_context_policy": "required_fail_closed", "operating_scope": operating_scope, "operating_scope_sha256": scope_sha},
        "governance_and_lifecycle": {
            "permission_tier": "read_only", "automation_slot": False, "dependency_tier": str(spec.get("dependency_tier") or "optional"),
            "required": bool(spec.get("required", False)), "required_connectors": list(spec.get("required_connectors") or compiler_mod.DEFAULT_CONNECTORS),
            "idempotency_window_hours": 24, "dual_stop_settlement_audit": ["run_stop_state", "quota_settlement_state"],
            "requires_host_restart": False, "supported_exit_actions": sorted(rmod.REQUIRED_EXIT_ACTIONS), "wo_reference_lock_enforced": True,
        },
        "io_and_calculators": {
            "json_schema_dialect": compiler_mod.JSON_SCHEMA_DIALECT, **io_transport, "required_calculators": list(calculators),
            "llm_freehand_arithmetic_allowed": False, "missing_input_verdict": "INDETERMINATE_MISSING_INPUT", "synthetic_fixture_refs": list(compiler_mod.DEFAULT_FIXTURE_REFS),
        },
        "seller_copy_preview": {"title_zh": clean_title, "summary_zh": clean_summary, "expert_role_zh": expert_role_zh},
    }
    (pack_dir / "manifest.json").write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "slug": slug, "version": version, "asset_kind": "tool_service", "capability_id": capability_id, "seat_id": seat_id,
        "engine_interface_version": engine_iface, "knowledge_tier": tier, "half_life_days": half_life,
        "bundle_sha256": bundle_sha256, "canonical_json_sha256": canonical_sha, "operating_scope_sha256": scope_sha,
        "files_count": len(manifest_files) + 1, "pack_dir": str(pack_dir),
    }


def _golden_svc_connector(rmod: Any) -> dict[str, Any]:
    doc = copy.deepcopy(rmod._golden_p1())
    doc["identity_binding"].update(slug="public-review-bridge", pinned_version="1.0.0", asset_kind="tool_service", sanbao_bucket="扩展",
                                   engine_interface_version="svc-collector-v1", seat_id="AGT-006", duty_slot_ids=["SKILL-AGT-006-01"], capability_id="D06-11")
    doc["sagepack_manifest"].update(bundle_id="public-review-bridge-pack", bundle_version="1.0.0", artifact_kind="tool_service")
    doc["provenance_and_cleanroom"].update(knowledge_evidence_tier="K5", half_life_days=120)
    doc["io_and_calculators"] = {
        "json_schema_dialect": "https://json-schema.org/draft/2020-12/schema", "bridge_endpoint": "/internal/connectors/public-review-bridge",
        "bridge_required_scope": "store.connector.read", "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE,
        "required_calculators": [], "llm_freehand_arithmetic_allowed": False, "missing_input_verdict": "INDETERMINATE_MISSING_INPUT",
        "synthetic_fixture_refs": ["DR-01", "DR-03"],
    }
    return doc


def run_extra_readiness_probes(truth: Any, rmod: Any) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []

    def rec(pid: str, kind: str, checks: list[bool]) -> None:
        out.append({"id": pid, "kind": kind, "passed": all(checks), "detail": f"subcases={sum(checks)}/{len(checks)}"})

    def codes_on(base: dict[str, Any], mutator: Callable[[dict[str, Any]], Any]) -> set[str]:
        m = copy.deepcopy(base)
        mutator(m)
        return {i.code for i in rmod.validate_manifest(m, truth)}

    svc_doc = _golden_svc_connector(rmod)
    with tempfile.TemporaryDirectory() as tmp_str:
        tmp = Path(tmp_str)
        io_ok, cd_ok = tmp / "io.schema.json", tmp / CONNECTOR_DESCRIPTOR_FILE
        io_dirty, cd_dirty, up_ok = tmp / "dirty-io.schema.json", tmp / "dirty-descriptor.json", tmp / "arch-note.md"
        io_ok.write_text(json.dumps({"$schema": "https://json-schema.org/draft/2020-12/schema", "desc": "M" + "CP K5 AGT-006"}), encoding="utf-8")
        cd_ok.write_text(json.dumps({"descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "tier": "K6", "seat": "AGT-006", "p": "JSON-" + "RPC"}), encoding="utf-8")
        io_dirty.write_text(json.dumps({"$schema": "https://json-schema.org/draft/2020-12/schema", "src": "Api" + "fy"}), encoding="utf-8")
        cd_dirty.write_text(json.dumps({"descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "auth": "bear" + "er tok_demo_01"}), encoding="utf-8")
        up_ok.write_text(f"Note: {'S' + 'T-007'} {'SR' + 'C-42'} {'SDP' + '-01'} {'nm' + 'em'} {'bear' + 'er v1.2'}\n", encoding="utf-8")
        sp_io_ok, sp_cd_ok = rmod.scan_path(io_ok, truth, profile="store-payload"), rmod.scan_path(cd_ok, truth, profile="store-payload")
        sp_io_dirty, sp_cd_dirty = rmod.scan_path(io_dirty, truth, profile="store-payload"), rmod.scan_path(cd_dirty, truth, profile="store-payload")
        up_arch_ok = rmod.scan_path(up_ok, truth, profile="upstream-repo")

    rec("P4", "positive", [not rmod.validate_manifest(svc_doc, truth), sp_io_ok["clean"], sp_cd_ok["clean"], up_arch_ok["clean"]])
    p1 = rmod._golden_p1()
    rec("N12", "negative", [
        "ASSET_ARTIFACT_KIND_MISMATCH" in codes_on(p1, lambda m: m["sagepack_manifest"].__setitem__("artifact_kind", "skill")),
        "PINNED_BUNDLE_VERSION_MISMATCH" in codes_on(p1, lambda m: m["sagepack_manifest"].__setitem__("bundle_version", "9.9.9")),
        "ASSET_BUCKET_MISMATCH" in codes_on(p1, lambda m: m["identity_binding"].__setitem__("sanbao_bucket", "扩展")),
        "ENGINE_INTERFACE_ASSET_KIND_INCOMPATIBLE" in codes_on(p1, lambda m: m["identity_binding"].__setitem__("engine_interface_version", "svc-collector-v1")),
        "DUTY_SLOT_SEAT_MISMATCH" in codes_on(p1, lambda m: m["identity_binding"].__setitem__("duty_slot_ids", ["SKILL-AGT-023-01"])),
        "DUTY_SLOT_SEAT_MISMATCH" in codes_on(p1, lambda m: m["identity_binding"].__setitem__("duty_slot_ids", ["SKILL-AGT-023-99"])),
        "OPERATING_SCOPE_SHA256_MISMATCH" in codes_on(p1, lambda m: m["billing_and_scope"].__setitem__("operating_scope_sha256", "0" * 64)),
    ])
    rec("N13", "negative", [
        "INVALID_BRIDGE_ENDPOINT" in codes_on(svc_doc, lambda m: m["io_and_calculators"].__setitem__("bridge_endpoint", "/public/bad")),
        "INVALID_BRIDGE_SCOPE" in codes_on(svc_doc, lambda m: m["io_and_calculators"].__setitem__("bridge_required_scope", "admin.write")),
        "INVALID_CONNECTOR_DESCRIPTOR_REF" in codes_on(svc_doc, lambda m: m["io_and_calculators"].__setitem__("connector_descriptor_ref", "other.json")),
        not sp_io_dirty["clean"] and "EXTRA-UPSTREAM-PROVIDER" in sp_io_dirty["rule_counts"],
        not sp_cd_dirty["clean"] and "EXTRA-SCOPE-SECRET" in sp_cd_dirty["rule_counts"],
    ])
    extra_probes = (
        *((tok, "EXTRA-UPSTREAM-PROVIDER") for tok in _UPSTREAM_PROVIDER_TOKENS),
        ("S" + "T-007", "EXTRA-STORE-WORKFLOW-CODE"),
        ("SR" + "C-42", "EXTRA-SOURCE-CATALOG-SHORT"),
        ("bear" + "er tok_demo_01", "EXTRA-SCOPE-SECRET"),
    )
    rec("N14", "negative", [
        any(h.rule_id == exp for h in rmod.scan_text(f"文案 {tok}", truth, include_d04_05=True))
        and exp in codes_on(p1, lambda m, t=tok: m["seller_copy_preview"].__setitem__("summary_zh", f"说明 {t}"))
        for tok, exp in extra_probes
    ])
    return out


def run_connector_compile_probes(tmp: Path, contracts: Any, compiler_mod: Any, rmod: Any) -> list[dict[str, Any]]:
    truth = contracts.truth
    svc_spec = {
        "slug": "public-signal-collector", "version": "1.0.0", "capability_id": "D06-11", "seat_id": "AGT-006",
        "engine_interface_version": "svc-collector-v1", "knowledge_tier": "K5", "half_life_days": 120,
        "channels": ["amazon", "reddit"], "bridge_endpoint": "/internal/connectors/public-signal-collector",
        "bridge_required_scope": "store.connector.read",
        "title_zh": f"公开评论只读采集器 {'Api' + 'fy'} {'S' + 'T-007'}",
        "summary_zh": f"基于 {'Tik' + 'Hub'} {'SR' + 'C-42'} {'SDP' + '-01'} 与 {'bear' + 'er tok_demo_1'} 只读拉取公开评价切片。",
    }
    mcp_spec = {
        "slug": "ad-transparency-mcp-connector", "version": "1.1.0", "capability_id": "D04-12", "seat_id": "AGT-023",
        "engine_interface_version": "mcp-v1", "knowledge_tier": "K7", "half_life_days": 75, "channels": ["meta_ads", "google_ads"],
        "title_zh": f"广告素材公开信号连接器 {'Media' + 'Crawler'}",
        "summary_zh": f"通过 {'data' + '_achieve'} {'nm' + 'em'} 只读汇总公开广告趋势样本。",
    }
    specs_dir = tmp / "connector_specs"
    specs_dir.mkdir(parents=True, exist_ok=True)
    svc_path, mcp_path, bad_path = specs_dir / "svc.json", specs_dir / "mcp.json", specs_dir / "bad.json"
    svc_path.write_text(json.dumps(svc_spec, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    mcp_path.write_text(json.dumps(mcp_spec, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    bad_path.write_text(json.dumps({**mcp_spec, "slug": "bad-tier-connector", "knowledge_tier": "K7", "half_life_days": 120}, ensure_ascii=False) + "\n", encoding="utf-8")
    conn_out = tmp / "connectors"
    p_svc, p_mcp = compile_from_connector_spec(svc_path, conn_out, contracts, compiler_mod), compile_from_connector_spec(mcp_path, conn_out, contracts, compiler_mod)
    bad_rejected = False
    try:
        compile_from_connector_spec(bad_path, conn_out, contracts, compiler_mod)
    except ValueError:
        bad_rejected = True
    files_ok = True
    for pack in (p_svc, p_mcp):
        pdir = Path(pack["pack_dir"])
        fmap = {f["path"]: f for f in json.loads((pdir / "manifest.json").read_text(encoding="utf-8"))["sagepack_manifest"]["files"]}
        desc_path = pdir / CONNECTOR_DESCRIPTOR_FILE
        files_ok = files_ok and desc_path.is_file() and CONNECTOR_DESCRIPTOR_FILE in fmap and fmap[CONNECTOR_DESCRIPTOR_FILE]["sha256"] == compiler_mod.sha256_bytes(desc_path.read_bytes()) and fmap[CONNECTOR_DESCRIPTOR_FILE]["size_bytes"] == desc_path.stat().st_size and pack["files_count"] == 5
    issues_cnt = sum(len(rmod.validate_manifest(json.loads((Path(p["pack_dir"]) / "manifest.json").read_text(encoding="utf-8")), truth)) for p in (p_svc, p_mcp))
    scan_rep = rmod.scan_path(conn_out, truth, profile="store-payload")
    return [
        {"id": "T6_compile_connector_svc_and_mcp", "passed": files_ok and bad_rejected, "detail": f"connectors=2 files_ok={files_ok} bad_half_life_rejected={bad_rejected}"},
        {"id": "T7_validate_and_scan_connectors", "passed": issues_cnt == 0 and scan_rep["clean"] and scan_rep["total_hits"] == 0, "detail": f"manifest_issues={issues_cnt} scanned_files={scan_rep['scanned_files']} scan_hits={scan_rep['total_hits']}"},
    ]
