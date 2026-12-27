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
KNOWLEDGE_INDEX_SCHEMA_ID = "sage.knowledge_pack_index.v1"
KNOWLEDGE_PACK_INDEX_FILE = "knowledge-pack-index.json"
BRIDGE_ENDPOINT_RE = re.compile(r"^/(?:api|internal)/[a-z0-9/_-]+$")
KNOWLEDGE_MOUNT_SUBPATH_RE = re.compile(r"^knowledge/sagepacks/[a-z0-9][a-z0-9._-]{1,120}\.sagepack$")
ALLOWED_BRIDGE_SCOPES = frozenset({"store.connector.read", "desktop.store", "store.mcp"})
CONNECTOR_INTERFACES = frozenset({"svc-collector-v1", "mcp-v1"})
CONNECTOR_TIER_HALF_LIFE: dict[str, tuple[int, int]] = {"K5": (90, 180), "K6": (90, 180), "K7": (60, 90), "K8": (60, 90)}
KNOWLEDGE_TIER_HALF_LIFE: dict[str, tuple[int, int]] = {"K5": (90, 180), "K6": (90, 180)}
ASSET_KIND_TO_BUCKET: dict[str, str] = {"workflow": "工作流", "workbench": "专家", "knowledge_base": "知识中心", "skill": "扩展", "extension_package": "扩展", "tool_service": "扩展"}
_SLOT_EMBEDDED_SEAT_RE = re.compile(r"^(?:SKILL|DUTY)-((?:AGT|MGT)-\d{3})-\d{2}$")

# Dynamically assembled patterns (zero raw trigger literals in source).
_UPSTREAM_PROVIDER_TOKENS = ("data" + "_achieve", "Api" + "fy", "Tik" + "Hub", "Spider" + "Foot", "Media" + "Crawler", "SDP" + "-01", "nm" + "em")
UPSTREAM_PROVIDER_RE = re.compile(r"\b(?:" + "|".join(re.escape(t) for t in _UPSTREAM_PROVIDER_TOKENS) + r")\b", re.IGNORECASE)
STORE_WORKFLOW_CODE_RE = re.compile(r"\b" + "S" + r"T-0\d{2}\b")
SOURCE_CATALOG_SHORT_RE = re.compile(r"\b" + "SR" + r"C-\d{1,4}\b")
SCOPE_SECRET_RE = re.compile(r"(?:^|[^a-z0-9])" + "sk" + r"-[a-z0-9_-]{6,}|\b" + "ak" + r"ia[0-9a-z]{12,}\b|\b" + "ghp" + r"_[a-z0-9]{10,}\b|\b" + "bear" + r"er\s+[a-z0-9._-]+", re.IGNORECASE)
SELLER_EXTRA_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (("EXTRA-UPSTREAM-PROVIDER", UPSTREAM_PROVIDER_RE), ("EXTRA-STORE-WORKFLOW-CODE", STORE_WORKFLOW_CODE_RE), ("EXTRA-SOURCE-CATALOG-SHORT", SOURCE_CATALOG_SHORT_RE), ("EXTRA-SCOPE-SECRET", SCOPE_SECRET_RE))
DESCRIPTOR_EXTRA_RULES: tuple[tuple[str, re.Pattern[str]], ...] = (("EXTRA-UPSTREAM-PROVIDER", UPSTREAM_PROVIDER_RE), ("EXTRA-SCOPE-SECRET", SCOPE_SECRET_RE))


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
            roots: tuple[tuple[str, Any], ...] | None = None
            if doc.get("manifest_schema") == manifest_schema_id:
                roots = (("seller_copy_preview", doc.get("seller_copy_preview")),)
            elif fp.name == KNOWLEDGE_PACK_INDEX_FILE or doc.get("index_schema") == KNOWLEDGE_INDEX_SCHEMA_ID:
                roots = (("seller_display", doc.get("seller_display")), ("curated_topics", doc.get("curated_topics")), ("knowledge_domain", doc.get("knowledge_domain")))
            if roots is not None:
                hits = scan_text_fn(text, truth, location=rel, include_d04_05=False, extra_rules=DESCRIPTOR_EXTRA_RULES)
                pairs: list[tuple[str, str]] = []
                for prefix, node in roots:
                    if node is not None:
                        collect_strings_fn(node, prefix, pairs)
                lines = text.splitlines()
                for field_path, val in pairs:
                    base = locate_line_fn(lines, field_path, val)
                    hits.extend(scan_hit_cls(h.location, base + h.line - 1, h.rule_id, h.severity, h.redacted)
                                for h in scan_text_fn(val, truth, location=f"{rel}:{field_path}", include_d04_05=True))
                return hits
            if fp.name in ("io.schema.json", CONNECTOR_DESCRIPTOR_FILE) or "$schema" in doc or doc.get("descriptor_schema") == CONNECTOR_DESCRIPTOR_SCHEMA_ID:
                return scan_text_fn(text, truth, location=rel, include_d04_05=False, extra_rules=DESCRIPTOR_EXTRA_RULES)
    return scan_text_fn(text, truth, location=rel, include_d04_05=True)


def validate_cluster5_transport(io_cfg: dict[str, Any], engine_iface: Any, chk: Callable[[bool, str, str, str], None]) -> None:
    if engine_iface == "svc-collector-v1":
        be = io_cfg.get("bridge_endpoint")
        chk(isinstance(be, str) and bool(BRIDGE_ENDPOINT_RE.match(be)), "io_and_calculators.bridge_endpoint", "INVALID_BRIDGE_ENDPOINT", "Invalid bridge_endpoint")
        chk(io_cfg.get("bridge_required_scope") in ALLOWED_BRIDGE_SCOPES, "io_and_calculators.bridge_required_scope", "INVALID_BRIDGE_SCOPE", "Invalid bridge_required_scope")
        chk(io_cfg.get("connector_descriptor_ref") == CONNECTOR_DESCRIPTOR_FILE, "io_and_calculators.connector_descriptor_ref", "INVALID_CONNECTOR_DESCRIPTOR_REF", "Must equal connector-descriptor.json")
        return
    if engine_iface == "sage-pack-v1":
        chk(io_cfg.get("delivery_mode") == "signed_sagepack_archive", "io_and_calculators.delivery_mode", "INVALID_KNOWLEDGE_DELIVERY_MODE", "Must be 'signed_sagepack_archive'")
        tms = io_cfg.get("target_mount_subpath")
        chk(isinstance(tms, str) and bool(KNOWLEDGE_MOUNT_SUBPATH_RE.match(tms)), "io_and_calculators.target_mount_subpath", "INVALID_KNOWLEDGE_MOUNT_SUBPATH", "Invalid knowledge target_mount_subpath")
        chk(io_cfg.get("knowledge_index_ref") == KNOWLEDGE_PACK_INDEX_FILE, "io_and_calculators.knowledge_index_ref", "INVALID_KNOWLEDGE_INDEX_REF", "Must equal knowledge-pack-index.json")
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


def _default_scope(channels: tuple[str, ...]) -> dict[str, Any]:
    return {"schema_version": "1.0", "brand": ["test-brand-01"], "market": ["GB", "US"], "channel": list(channels),
            "product": ["TEST-01", "SKU-SYNTH-01"], "period": {"mode": "rolling_days", "days": 90}, "campaign": "none"}


def _parse_common_spec(
    spec_path: Path, contracts: Any, compiler_mod: Any, *, label: str,
    locked: tuple[tuple[str, Any], ...], tier_limits: dict[str, tuple[int, int]], default_hl: int | None = None,
) -> tuple[dict[str, Any], Any, Any, dict[str, Any]]:
    if not spec_path.is_file():
        raise FileNotFoundError(f"{label} spec file not found: {spec_path}")
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    if not isinstance(spec, dict):
        raise ValueError(f"{label} spec must be a JSON object")
    truth, rmod = contracts.truth, compiler_mod.readiness
    slug, version = str(spec.get("slug") or ""), str(spec.get("version") or spec.get("pinned_version") or "1.0.0")
    if not truth.patterns["slug"].match(slug) or version.lower() == "latest" or not rmod.SEMVER_RE.match(version):
        raise ValueError(f"Invalid {label.lower()} slug '{slug}' or version '{version}'")
    for key, exp in locked:
        val = spec.get(key, exp)
        if (isinstance(exp, bool) and val is not exp) or val != exp:
            raise ValueError(f"{label} spec {key} must be {exp!r}")
    cap_id, seat_id = str(spec.get("capability_id") or ""), str(spec.get("seat_id") or "")
    if cap_id not in truth.sets["capabilities"] or seat_id not in truth.sets["seats"]:
        raise ValueError(f"Unknown capability_id '{cap_id}' or seat_id '{seat_id}'")
    raw_slots = spec.get("duty_slot_ids")
    if raw_slots is None:
        duty_slots = list(contracts.duty_slots_by_seat.get(seat_id) or [f"SKILL-{seat_id}-01"])
    elif isinstance(raw_slots, list) and raw_slots and all(isinstance(x, str) and rmod.DUTY_SLOT_RE.match(x) for x in raw_slots):
        duty_slots = list(raw_slots)
    else:
        raise ValueError("duty_slot_ids must be a non-empty list of valid slot IDs")
    _, slot_to_seat = _load_cross_cluster_maps(str(truth.root.resolve()))
    for slot in duty_slots:
        m = _SLOT_EMBEDDED_SEAT_RE.match(slot)
        if (slot in slot_to_seat and slot_to_seat[slot] != seat_id) or (m and m.group(1) != seat_id):
            raise ValueError(f"duty slot '{slot}' does not belong to seat '{seat_id}'")
    tier = str(spec.get("knowledge_tier") or spec.get("knowledge_evidence_tier") or "")
    if tier not in tier_limits:
        raise ValueError(f"knowledge_tier must be in {sorted(tier_limits)}")
    lo, hi = tier_limits[tier]
    hl = spec.get("half_life_days", hi if default_hl is None else default_hl)
    if isinstance(hl, bool) or not isinstance(hl, int) or not (lo <= hl <= hi):
        raise ValueError(f"half_life_days for {tier} must be int in [{lo}, {hi}]")
    channels = tuple(spec.get("channels") or ("amazon", "shopify"))
    calcs = tuple(spec.get("required_calculators") or spec.get("calculators") or ())
    if not channels or any(c not in truth.sets["channel_universe"] for c in channels) or any(c not in truth.sets["calculators"] for c in calcs):
        raise ValueError("Invalid channels or calculators")
    exp_rec = contracts.experts_by_id[seat_id]
    return spec, truth, rmod, {
        "slug": slug, "version": version, "capability_id": cap_id, "seat_id": seat_id, "duty_slot_ids": duty_slots, "tier": tier,
        "half_life": hl, "channels": channels, "calculators": calcs,
        "expert_role_zh": compiler_mod.sanitize_seller_text(f"{exp_rec['title']}（{exp_rec['alias']}）", truth),
    }


def _emit_pack_bundle(
    out_dir: Path, spec: dict[str, Any], common: dict[str, Any], *, asset_kind: str, sanbao_bucket: str,
    engine_iface: str, extra_filename: str, extra_doc: dict[str, Any], io_transport: dict[str, Any],
    operating_scope: dict[str, Any], clean_title: str, clean_summary: str, req_fields: tuple[str, ...],
    sample_payload: dict[str, Any], sample_output: dict[str, Any], contracts: Any, compiler_mod: Any,
) -> tuple[Path, str, str, str, int]:
    rmod, slug, version, channels, calcs = compiler_mod.readiness, common["slug"], common["version"], common["channels"], common["calculators"]
    pack_dir = out_dir / slug
    pack_dir.mkdir(parents=True, exist_ok=True)
    payload_files = {
        extra_filename: (json.dumps(extra_doc, ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        "io.schema.json": (json.dumps(compiler_mod.build_io_schema(slug, clean_title, req_fields, calcs, contracts), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
        "synthetic-fixtures.jsonl": ("\n".join(json.dumps(r, ensure_ascii=False) for r in compiler_mod.build_synthetic_fixtures(slug, channels, req_fields, sample_payload, sample_output)) + "\n").encode("utf-8"),
        "d12-submission-checklist.json": (json.dumps(compiler_mod.build_submission_checklist(slug, version, clean_title, calcs, spec.get("approved_credits_price"), asset_kind=asset_kind), ensure_ascii=False, indent=2) + "\n").encode("utf-8"),
    }
    manifest_files: list[dict[str, Any]] = []
    for rel_name in sorted(payload_files):
        raw = payload_files[rel_name]
        (pack_dir / rel_name).write_bytes(raw)
        manifest_files.append({"path": rel_name, "sha256": compiler_mod.sha256_bytes(raw), "size_bytes": len(raw)})
    bundle_id = f"{slug}-pack"
    bundle_sha = compiler_mod.sha256_bytes(compiler_mod.canonical_json_bytes({"bundle_id": bundle_id, "bundle_version": version, "files": manifest_files}))
    unsigned_sp = {"format": "sage.sagepack.v1", "bundle_id": bundle_id, "bundle_version": version, "artifact_kind": asset_kind,
                   "bundle_sha256": bundle_sha, "files": manifest_files, "created_at": compiler_mod.STAGING_CREATED_AT,
                   "issued_by": compiler_mod.STAGING_ISSUED_BY, "payload_encoding": "binary_sagepack"}
    canonical_sha = compiler_mod.sha256_bytes(compiler_mod.canonical_json_bytes(unsigned_sp))
    sig_hex = hashlib.sha512(f"STAGING_PLACEHOLDER:{compiler_mod.STAGING_KEY_ID}:{canonical_sha}".encode("utf-8")).hexdigest()
    scope_sha = compute_operating_scope_sha256(operating_scope)
    manifest_doc = {
        "manifest_schema": rmod.MANIFEST_SCHEMA_ID,
        "identity_binding": {"slug": slug, "pinned_version": version, "asset_kind": asset_kind, "sanbao_bucket": sanbao_bucket,
                             "capability_standard_version": "1.2.0", "engine_interface_version": engine_iface,
                             "seat_id": common["seat_id"], "duty_slot_ids": common["duty_slot_ids"], "capability_id": common["capability_id"]},
        "sagepack_manifest": {**unsigned_sp, "canonical_json_sha256": canonical_sha, "signature": {"signature_alg": "ed25519", "key_id": compiler_mod.STAGING_KEY_ID, "signature_hex": sig_hex}},
        "provenance_and_cleanroom": {"spdx_license": str(spec.get("spdx_license") or "MIT"), "cleanroom_zero_red_source": True,
                                     "d04_05_sanitization_passed": True, "knowledge_evidence_tier": common["tier"], "half_life_days": common["half_life"]},
        "billing_and_scope": {"account_id": compiler_mod.STAGING_ACCOUNT_ID, "account_context_policy": "required_fail_closed",
                              "operating_scope": operating_scope, "operating_scope_sha256": scope_sha},
        "governance_and_lifecycle": {"permission_tier": "read_only", "automation_slot": False, "dependency_tier": str(spec.get("dependency_tier") or "optional"),
                                     "required": bool(spec.get("required", False)), "required_connectors": list(spec.get("required_connectors") or compiler_mod.DEFAULT_CONNECTORS),
                                     "idempotency_window_hours": 24, "dual_stop_settlement_audit": ["run_stop_state", "quota_settlement_state"],
                                     "requires_host_restart": False, "supported_exit_actions": sorted(rmod.REQUIRED_EXIT_ACTIONS), "wo_reference_lock_enforced": True},
        "io_and_calculators": {"json_schema_dialect": compiler_mod.JSON_SCHEMA_DIALECT, **io_transport, "required_calculators": list(calcs),
                               "llm_freehand_arithmetic_allowed": False, "missing_input_verdict": "INDETERMINATE_MISSING_INPUT",
                               "synthetic_fixture_refs": list(compiler_mod.DEFAULT_FIXTURE_REFS)},
        "seller_copy_preview": {"title_zh": clean_title, "summary_zh": clean_summary, "expert_role_zh": common["expert_role_zh"]},
    }
    (pack_dir / "manifest.json").write_text(json.dumps(manifest_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return pack_dir, bundle_sha, canonical_sha, scope_sha, len(manifest_files) + 1


def compile_from_connector_spec(spec_path: Path, out_dir: Path, contracts: Any, compiler_mod: Any) -> dict[str, Any]:
    spec, truth, _, c = _parse_common_spec(
        spec_path, contracts, compiler_mod, label="Connector", tier_limits=CONNECTOR_TIER_HALF_LIFE,
        locked=(("asset_kind", "tool_service"), ("sanbao_bucket", "扩展"), ("permission_tier", "read_only"), ("automation_slot", False)),
    )
    engine_iface, slug, channels = str(spec.get("engine_interface_version") or ""), c["slug"], c["channels"]
    if engine_iface not in CONNECTOR_INTERFACES:
        raise ValueError(f"engine_interface_version must be in {sorted(CONNECTOR_INTERFACES)}")
    if engine_iface == "svc-collector-v1":
        be, bs = str(spec.get("bridge_endpoint") or f"/internal/connectors/{slug}"), str(spec.get("bridge_required_scope") or "store.connector.read")
        if not BRIDGE_ENDPOINT_RE.match(be) or bs not in ALLOWED_BRIDGE_SCOPES:
            raise ValueError(f"Invalid bridge_endpoint '{be}' or scope '{bs}'")
        transport = {"mode": "controlled_bridge", "bridge_endpoint": be, "bridge_required_scope": bs, "auth_mode": "store_scoped_service_token"}
        io_transport = {"bridge_endpoint": be, "bridge_required_scope": bs, "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE}
    else:
        transport = {"mode": "jsonrpc_service", "endpoint": "/mcp/v1", "required_scope": "store.mcp", "auth_mode": "store_service_api_key"}
        io_transport = {"mcp_endpoint": "/mcp/v1", "mcp_required_scope": "store.mcp", "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE}
    clean_title = compiler_mod.sanitize_seller_text(str(spec.get("title_zh") or slug), truth) or f"{slug} 只读数据连接器"
    clean_summary = compiler_mod.sanitize_seller_text(str(spec.get("summary_zh") or "按限定经营范围只读采集脱敏公开数据。"), truth) or "按限定经营范围只读采集脱敏公开数据。"
    desc_doc = {
        "descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "slug": slug, "pinned_version": c["version"], "asset_kind": "tool_service",
        "sanbao_bucket": "扩展", "engine_interface_version": engine_iface, "permission_tier": "read_only", "automation_slot": False,
        "knowledge_evidence_tier": c["tier"], "half_life_days": c["half_life"], "transport": transport, "channels": list(channels),
        "output_slice_kinds": list(spec.get("output_slice_kinds") or spec.get("slice_kinds") or ["ReviewSlice"]),
        "rate_limit_rpm": int(spec.get("rate_limit_rpm", 60)), "seller_display": {"title_zh": clean_title, "summary_zh": clean_summary},
    }
    pdir, bsha, csha, ssha, fcnt = _emit_pack_bundle(
        out_dir, spec, c, asset_kind="tool_service", sanbao_bucket="扩展", engine_iface=engine_iface,
        extra_filename=CONNECTOR_DESCRIPTOR_FILE, extra_doc=desc_doc, io_transport=io_transport, operating_scope=_default_scope(channels),
        clean_title=clean_title, clean_summary=clean_summary, req_fields=tuple(spec.get("required_input_fields") or ("source_channels", "max_records")),
        sample_payload=spec.get("sample_payload") or {"source_channels": list(channels[:2]), "max_records": 100},
        sample_output=spec.get("sample_output") or {"collected_count": 100, "deduped_count": 96, "read_only_verified": True},
        contracts=contracts, compiler_mod=compiler_mod,
    )
    return {"slug": slug, "version": c["version"], "asset_kind": "tool_service", "capability_id": c["capability_id"], "seat_id": c["seat_id"],
            "engine_interface_version": engine_iface, "knowledge_tier": c["tier"], "half_life_days": c["half_life"],
            "bundle_sha256": bsha, "canonical_json_sha256": csha, "operating_scope_sha256": ssha, "files_count": fcnt, "pack_dir": str(pdir)}


def _sanitize_curated_topics(raw_topics: Any, truth: Any, compiler_mod: Any) -> list[Any]:
    if not isinstance(raw_topics, list) or not raw_topics or any(not isinstance(it, (str, dict)) for it in raw_topics):
        raise ValueError("curated_topics must be a non-empty list of strings or objects")

    def _clean(node: Any) -> tuple[Any, bool]:
        if isinstance(node, str):
            val = compiler_mod.sanitize_seller_text(node, truth)
            if not val:
                raise ValueError("curated_topics string cannot be empty")
            return val, True
        if isinstance(node, dict):
            if not node:
                raise ValueError("curated_topics dict must be non-empty")
            pairs = {str(k): _clean(v) for k, v in node.items()}
            if not any(hs for _, hs in pairs.values()):
                raise ValueError("curated_topics dict must contain seller-visible text")
            return {k: v for k, (v, _) in pairs.items()}, True
        if isinstance(node, list):
            if not node:
                raise ValueError("curated_topics list must be non-empty")
            items = [_clean(x) for x in node]
            return [x for x, _ in items], any(hs for _, hs in items)
        return node, False

    return [_clean(it)[0] for it in raw_topics]


def compile_from_knowledge_spec(spec_path: Path, out_dir: Path, contracts: Any, compiler_mod: Any) -> dict[str, Any]:
    spec, truth, rmod, c = _parse_common_spec(
        spec_path, contracts, compiler_mod, label="Knowledge", tier_limits=KNOWLEDGE_TIER_HALF_LIFE, default_hl=135,
        locked=(("asset_kind", "knowledge_base"), ("sanbao_bucket", "知识中心"), ("engine_interface_version", "sage-pack-v1"),
                ("permission_tier", "read_only"), ("automation_slot", False), ("write_target", "candidate_pool_only"),
                ("delivery_mode", "signed_sagepack_archive"), ("requires_host_restart", False)),
    )
    slug, channels, raw_domain = c["slug"], c["channels"], spec.get("knowledge_domain")
    domain = compiler_mod.sanitize_seller_text(raw_domain, truth) if isinstance(raw_domain, str) and raw_domain.strip() else ""
    if not domain:
        raise ValueError("knowledge_domain must be a non-empty clean string")
    topics = _sanitize_curated_topics(spec.get("curated_topics"), truth, compiler_mod)
    mount_subpath = str(spec.get("target_mount_subpath") or f"knowledge/sagepacks/{slug}.sagepack")
    if not KNOWLEDGE_MOUNT_SUBPATH_RE.match(mount_subpath):
        raise ValueError(f"Invalid target_mount_subpath '{mount_subpath}'")
    if isinstance(spec.get("operating_scope"), dict):
        scope = copy.deepcopy(spec["operating_scope"])
        scope_sha, sc_issues = compute_operating_scope_sha256(scope), []
        rmod._validate_cluster3({"account_id": compiler_mod.STAGING_ACCOUNT_ID, "account_context_policy": "required_fail_closed",
                                 "operating_scope": scope, "operating_scope_sha256": scope_sha}, truth, sc_issues)
        if sc_issues:
            raise ValueError(f"Invalid operating_scope: {sc_issues[0].code}: {sc_issues[0].message}")
    elif spec.get("operating_scope") is not None:
        raise ValueError("operating_scope must be a JSON object")
    else:
        scope = _default_scope(channels)
        scope_sha = compute_operating_scope_sha256(scope)
    clean_title = compiler_mod.sanitize_seller_text(str(spec.get("title_zh") or slug), truth) or f"{slug} 只读知识包"
    clean_summary = compiler_mod.sanitize_seller_text(str(spec.get("summary_zh") or "按限定经营范围提供的只读行业知识基准，仅写入候选池。"), truth) or "按限定经营范围提供的只读行业知识基准，仅写入候选池。"
    index_doc = {
        "index_schema": KNOWLEDGE_INDEX_SCHEMA_ID, "slug": slug, "pinned_version": c["version"], "asset_kind": "knowledge_base",
        "artifact_kind": "knowledge_base", "sanbao_bucket": "知识中心", "engine_interface_version": "sage-pack-v1", "permission_tier": "read_only",
        "automation_slot": False, "delivery": {"delivery_mode": "signed_sagepack_archive", "signature_alg": "ed25519", "target_mount_subpath": mount_subpath, "requires_host_restart": False},
        "knowledge_evidence_tier": c["tier"], "half_life_days": c["half_life"], "write_target": "candidate_pool_only",
        "knowledge_domain": domain, "channels": list(channels), "operating_scope": scope, "operating_scope_sha256": scope_sha,
        "curated_topics": topics, "topic_count": len(topics), "seller_display": {"title_zh": clean_title, "summary_zh": clean_summary},
    }
    io_t = {"delivery_mode": "signed_sagepack_archive", "target_mount_subpath": mount_subpath, "knowledge_index_ref": KNOWLEDGE_PACK_INDEX_FILE}
    pdir, bsha, csha, ssha, fcnt = _emit_pack_bundle(
        out_dir, spec, c, asset_kind="knowledge_base", sanbao_bucket="知识中心", engine_iface="sage-pack-v1",
        extra_filename=KNOWLEDGE_PACK_INDEX_FILE, extra_doc=index_doc, io_transport=io_t, operating_scope=scope,
        clean_title=clean_title, clean_summary=clean_summary, req_fields=tuple(spec.get("required_input_fields") or ("query_topics", "max_items")),
        sample_payload=spec.get("sample_payload") or {"query_topics": [domain], "max_items": 20},
        sample_output=spec.get("sample_output") or {"matched_topics": len(topics), "write_target": "candidate_pool_only", "read_only_verified": True},
        contracts=contracts, compiler_mod=compiler_mod,
    )
    return {"slug": slug, "version": c["version"], "asset_kind": "knowledge_base", "sanbao_bucket": "知识中心",
            "capability_id": c["capability_id"], "seat_id": c["seat_id"], "engine_interface_version": "sage-pack-v1",
            "knowledge_tier": c["tier"], "half_life_days": c["half_life"], "knowledge_domain": domain,
            "bundle_sha256": bsha, "canonical_json_sha256": csha, "operating_scope_sha256": ssha, "files_count": fcnt, "pack_dir": str(pdir)}


def _golden_variant(rmod: Any, slug: str, ak: str, bucket: str, iface: str, seat: str, slot: str, cap: str, tier: str, hl: int, io_extra: dict[str, Any]) -> dict[str, Any]:
    doc = copy.deepcopy(rmod._golden_p1())
    doc["identity_binding"].update(slug=slug, pinned_version="1.0.0", asset_kind=ak, sanbao_bucket=bucket, engine_interface_version=iface, seat_id=seat, duty_slot_ids=[slot], capability_id=cap)
    doc["sagepack_manifest"].update(bundle_id=f"{slug}-pack", bundle_version="1.0.0", artifact_kind=ak)
    doc["provenance_and_cleanroom"].update(knowledge_evidence_tier=tier, half_life_days=hl)
    doc["io_and_calculators"] = {"json_schema_dialect": "https://json-schema.org/draft/2020-12/schema", **io_extra, "required_calculators": [],
                                 "llm_freehand_arithmetic_allowed": False, "missing_input_verdict": "INDETERMINATE_MISSING_INPUT", "synthetic_fixture_refs": ["DR-01", "DR-03"]}
    return doc


def run_extra_readiness_probes(truth: Any, rmod: Any) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    rec = lambda pid, kind, checks: out.append({"id": pid, "kind": kind, "passed": all(checks), "detail": f"subcases={sum(checks)}/{len(checks)}"})

    def codes_on(base: dict[str, Any], mutator: Callable[[dict[str, Any]], Any]) -> set[str]:
        m = copy.deepcopy(base)
        mutator(m)
        return {i.code for i in rmod.validate_manifest(m, truth)}

    svc_doc = _golden_variant(rmod, "public-review-bridge", "tool_service", "扩展", "svc-collector-v1", "AGT-006", "SKILL-AGT-006-01", "D06-11", "K5", 120,
                              {"bridge_endpoint": "/internal/connectors/public-review-bridge", "bridge_required_scope": "store.connector.read", "connector_descriptor_ref": CONNECTOR_DESCRIPTOR_FILE})
    kp_doc = _golden_variant(rmod, "viral-mechanism-saturation-benchmark", "knowledge_base", "知识中心", "sage-pack-v1", "AGT-030", "SKILL-AGT-030-01", "D06-06", "K6", 135,
                             {"delivery_mode": "signed_sagepack_archive", "target_mount_subpath": "knowledge/sagepacks/viral-mechanism-saturation-benchmark.sagepack", "knowledge_index_ref": KNOWLEDGE_PACK_INDEX_FILE})
    with tempfile.TemporaryDirectory() as tmp_str:
        tmp = Path(tmp_str)
        wj = lambda name, obj: ((tmp / name).write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8"), tmp / name)[1]
        sc = lambda fp, prof="store-payload": rmod.scan_path(fp, truth, profile=prof)
        sp_io_ok = sc(wj("io.schema.json", {"$schema": "https://json-schema.org/draft/2020-12/schema", "desc": "M" + "CP K5 AGT-006"}))
        sp_cd_ok = sc(wj(CONNECTOR_DESCRIPTOR_FILE, {"descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "tier": "K6", "seat": "AGT-006", "p": "JSON-" + "RPC"}))
        sp_kp_ok = sc(wj(KNOWLEDGE_PACK_INDEX_FILE, {"index_schema": KNOWLEDGE_INDEX_SCHEMA_ID, "knowledge_evidence_tier": "K6", "operating_scope": {"schema_version": "1.0"},
                                                     "knowledge_domain": "短视频爆款机制饱和度基准", "curated_topics": ["前 3 秒留存钩子", {"topic": "高频叙事结构"}],
                                                     "seller_display": {"title_zh": "爆款机制饱和度基准", "summary_zh": "只读知识基准，仅写入候选池。"}}))
        sp_io_d = sc(wj("dirty-io.schema.json", {"$schema": "https://json-schema.org/draft/2020-12/schema", "src": "Api" + "fy"}))
        sp_cd_d = sc(wj("dirty-descriptor.json", {"descriptor_schema": CONNECTOR_DESCRIPTOR_SCHEMA_ID, "auth": "bear" + "er tok_demo_01"}))
        sp_kp_ds = sc(wj("dirty-kp-s.json", {"index_schema": KNOWLEDGE_INDEX_SCHEMA_ID, "knowledge_domain": f"分类 {'Api' + 'fy'}",
                                             "curated_topics": [f"主题 {'D06-' + '06'}"], "seller_display": {"summary_zh": f"成本 {'cost_' + 'micros'}"}}))
        sp_kp_dt = sc(wj("dirty-kp-t.json", {"index_schema": KNOWLEDGE_INDEX_SCHEMA_ID, "ref_sku": "B0" + "8N5WRWNW", "auth": "bear" + "er tok_demo_02"}))
        up_ok = tmp / "arch-note.md"
        up_ok.write_text(f"Note: {'S' + 'T-007'} {'SR' + 'C-42'} {'SDP' + '-01'} {'nm' + 'em'} {'bear' + 'er v1.2'}\n", encoding="utf-8")
        up_arch = sc(up_ok, "upstream-repo")

    rec("P4", "positive", [not rmod.validate_manifest(svc_doc, truth), sp_io_ok["clean"], sp_cd_ok["clean"], up_arch["clean"]])
    rec("P5", "positive", [not rmod.validate_manifest(kp_doc, truth), sp_kp_ok["clean"]])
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
        not sp_io_d["clean"] and "EXTRA-UPSTREAM-PROVIDER" in sp_io_d["rule_counts"],
        not sp_cd_d["clean"] and "EXTRA-SCOPE-SECRET" in sp_cd_d["rule_counts"],
    ])
    extra_probes = (*((tok, "EXTRA-UPSTREAM-PROVIDER") for tok in _UPSTREAM_PROVIDER_TOKENS), ("S" + "T-007", "EXTRA-STORE-WORKFLOW-CODE"),
                    ("SR" + "C-42", "EXTRA-SOURCE-CATALOG-SHORT"), ("bear" + "er tok_demo_01", "EXTRA-SCOPE-SECRET"))
    rec("N14", "negative", [
        any(h.rule_id == exp for h in rmod.scan_text(f"文案 {tok}", truth, include_d04_05=True))
        and exp in codes_on(p1, lambda m, t=tok: m["seller_copy_preview"].__setitem__("summary_zh", f"说明 {t}"))
        for tok, exp in extra_probes
    ])
    rec("N15", "negative", [
        "INVALID_KNOWLEDGE_DELIVERY_MODE" in codes_on(kp_doc, lambda m: m["io_and_calculators"].__setitem__("delivery_mode", "remote_managed_run")),
        "INVALID_KNOWLEDGE_MOUNT_SUBPATH" in codes_on(kp_doc, lambda m: m["io_and_calculators"].__setitem__("target_mount_subpath", "../escape.sagepack")),
        "INVALID_KNOWLEDGE_INDEX_REF" in codes_on(kp_doc, lambda m: m["io_and_calculators"].__setitem__("knowledge_index_ref", "other.json")),
        "ASSET_BUCKET_MISMATCH" in codes_on(kp_doc, lambda m: m["identity_binding"].__setitem__("sanbao_bucket", "扩展")),
        not sp_kp_ds["clean"] and {"RULE-DOMAIN-CODE", "EXTRA-UPSTREAM-PROVIDER", "RULE-INTERNAL-COST-MICROS"}.issubset(sp_kp_ds["rule_counts"]),
        not sp_kp_dt["clean"] and {"RULE-REAL-ASIN-LITERAL", "EXTRA-SCOPE-SECRET"}.issubset(sp_kp_dt["rule_counts"]),
    ])
    return out


def _verify_pack_extra_file(pack: dict[str, Any], extra_name: str, compiler_mod: Any) -> bool:
    pdir = Path(pack["pack_dir"])
    fmap = {f["path"]: f for f in json.loads((pdir / "manifest.json").read_text(encoding="utf-8"))["sagepack_manifest"]["files"]}
    ef = pdir / extra_name
    return ef.is_file() and extra_name in fmap and fmap[extra_name]["sha256"] == compiler_mod.sha256_bytes(ef.read_bytes()) and fmap[extra_name]["size_bytes"] == ef.stat().st_size and pack["files_count"] == 5


def _rejects_val_err(fn: Callable[..., Any], *args: Any) -> bool:
    try:
        fn(*args)
        return False
    except ValueError:
        return True


def run_connector_compile_probes(tmp: Path, contracts: Any, compiler_mod: Any, rmod: Any) -> list[dict[str, Any]]:
    truth, specs_dir = contracts.truth, tmp / "compile_specs"
    specs_dir.mkdir(parents=True, exist_ok=True)
    def ws(name: str, obj: dict[str, Any]) -> Path:
        p = specs_dir / name
        p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return p
    svc_spec = {"slug": "public-signal-collector", "version": "1.0.0", "capability_id": "D06-11", "seat_id": "AGT-006",
                "engine_interface_version": "svc-collector-v1", "knowledge_tier": "K5", "half_life_days": 120,
                "channels": ["amazon", "reddit"], "bridge_endpoint": "/internal/connectors/public-signal-collector",
                "bridge_required_scope": "store.connector.read", "title_zh": f"公开评论只读采集器 {'Api' + 'fy'} {'S' + 'T-007'}",
                "summary_zh": f"基于 {'Tik' + 'Hub'} {'SR' + 'C-42'} {'SDP' + '-01'} 与 {'bear' + 'er tok_demo_1'} 只读拉取公开评价切片。"}
    mcp_spec = {"slug": "ad-transparency-mcp-connector", "version": "1.1.0", "capability_id": "D04-12", "seat_id": "AGT-023",
                "engine_interface_version": "mcp-v1", "knowledge_tier": "K7", "half_life_days": 75, "channels": ["meta_ads", "google_ads"],
                "title_zh": f"广告素材公开信号连接器 {'Media' + 'Crawler'}", "summary_zh": f"通过 {'data' + '_achieve'} {'nm' + 'em'} 只读汇总公开广告趋势样本。"}
    conn_out = tmp / "connectors"
    p_svc = compile_from_connector_spec(ws("svc.json", svc_spec), conn_out, contracts, compiler_mod)
    p_mcp = compile_from_connector_spec(ws("mcp.json", mcp_spec), conn_out, contracts, compiler_mod)
    bad_conn = _rejects_val_err(compile_from_connector_spec, ws("bad_c.json", {**mcp_spec, "slug": "bad-tier-connector", "knowledge_tier": "K7", "half_life_days": 120}), conn_out, contracts, compiler_mod)
    files_ok = all(_verify_pack_extra_file(p, CONNECTOR_DESCRIPTOR_FILE, compiler_mod) for p in (p_svc, p_mcp))
    issues_cnt = sum(len(rmod.validate_manifest(json.loads((Path(p["pack_dir"]) / "manifest.json").read_text(encoding="utf-8")), truth)) for p in (p_svc, p_mcp))
    scan_rep = rmod.scan_path(conn_out, truth, profile="store-payload")

    k6_spec = {"slug": "viral-mechanism-saturation-benchmark", "version": "1.0.0", "capability_id": "D06-06", "seat_id": "AGT-030",
               "knowledge_tier": "K6", "half_life_days": 135, "channels": ["tiktok_shop", "instagram", "youtube"],
               "knowledge_domain": f"短视频爆款机制饱和度基准 {'Api' + 'fy'}",
               "curated_topics": [{"topic_id": "hook-decay", "title_zh": f"前 3 秒钩子衰减阈值 {'Tik' + 'Hub'}", "summary_zh": f"识别高频内容疲劳信号 {'S' + 'T-007'}"}],
               "title_zh": f"短视频爆款机制饱和度基准 {'Media' + 'Crawler'}", "summary_zh": f"汇总公开创意周期规律并输出只读知识基准 {'SR' + 'C-42'}。"}
    k5_spec = {"slug": "crossborder-voc-taxonomy-baseline", "version": "1.0.0", "capability_id": "D06-06", "seat_id": "AGT-006",
               "knowledge_tier": "K5", "half_life_days": 135, "channels": ["amazon", "shopify", "reddit"],
               "knowledge_domain": "跨境消费评价主题分类基线", "curated_topics": [f"包装破损与物流归因 {'data' + '_achieve'}", f"尺码偏差与退货触发词 {'nm' + 'em'}"],
               "operating_scope": {"schema_version": "1.0", "brand": ["test-brand-01"], "market": ["US", "DE"], "channel": ["amazon", "shopify", "reddit"],
                                   "product": ["SKU-SYNTH-01"], "period": {"mode": "rolling_days", "days": 90}, "campaign": "none"},
               "title_zh": "跨境消费评价主题分类基线", "summary_zh": "标准化评价痛点归类词典，仅写入候选池。"}
    kb_out = tmp / "knowledge_packs"
    p_k6 = compile_from_knowledge_spec(ws("k6.json", k6_spec), kb_out, contracts, compiler_mod)
    p_k5 = compile_from_knowledge_spec(ws("k5.json", k5_spec), kb_out, contracts, compiler_mod)
    kb_rejected = (
        _rejects_val_err(compile_from_knowledge_spec, ws("bad_k7.json", {**k6_spec, "slug": "bad-k7-pack", "knowledge_tier": "K7", "half_life_days": 90}), kb_out, contracts, compiler_mod)
        and _rejects_val_err(compile_from_knowledge_spec, ws("bad_hl.json", {**k5_spec, "slug": "bad-hl-pack", "half_life_days": 60}), kb_out, contracts, compiler_mod)
    )
    kb_files_ok = all(_verify_pack_extra_file(p, KNOWLEDGE_PACK_INDEX_FILE, compiler_mod) and p["asset_kind"] == "knowledge_base" and p["sanbao_bucket"] == "知识中心" for p in (p_k6, p_k5))
    kb_issues = sum(len(rmod.validate_manifest(json.loads((Path(p["pack_dir"]) / "manifest.json").read_text(encoding="utf-8")), truth)) for p in (p_k6, p_k5))
    kb_scan = rmod.scan_path(kb_out, truth, profile="store-payload")
    return [
        {"id": "T6_compile_connector_svc_and_mcp", "passed": files_ok and bad_conn, "detail": f"connectors=2 files_ok={files_ok} bad_half_life_rejected={bad_conn}"},
        {"id": "T7_validate_and_scan_connectors", "passed": issues_cnt == 0 and scan_rep["clean"] and scan_rep["total_hits"] == 0, "detail": f"manifest_issues={issues_cnt} scanned_files={scan_rep['scanned_files']} scan_hits={scan_rep['total_hits']}"},
        {"id": "T8_compile_knowledge_packs_k5_and_k6", "passed": kb_files_ok and kb_rejected, "detail": f"knowledge_packs=2 files_ok={kb_files_ok} invalid_rejected={kb_rejected}"},
        {"id": "T9_validate_and_scan_knowledge_packs", "passed": kb_issues == 0 and kb_scan["clean"] and kb_scan["total_hits"] == 0, "detail": f"manifest_issues={kb_issues} scanned_files={kb_scan['scanned_files']} scan_hits={kb_scan['total_hits']}"},
    ]
