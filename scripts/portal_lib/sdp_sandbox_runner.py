"""Thread-safe SDP-01 Data Substrate & Connector contract precheck runner."""
from __future__ import annotations

import copy, importlib.util, json, re, sys, tempfile, threading, time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

CONNECTOR_SCHEMA_ID = "sage.connector_descriptor.v1"
KNOWLEDGE_SCHEMA_ID = "sage.knowledge_pack_index.v1"
SUBKIND_ALIASES: dict[str, str] = {
    "auto": "auto", "resolve": "resolve", "slice": "slice", "gold": "slice",
    "signal": "signal", "inbound": "signal", "feedback": "feedback", "outcome": "feedback",
    "connector": "connector", "knowledge": "knowledge",
}
SCHEMA_FILES: dict[str, str] = {
    "resolve": "sage-data-resolve-or-collect-v1.schema.json",
    "slice": "sage-gold-dataset-slice-v1.schema.json",
    "signal": "sage-inbound-signal-envelope-v1.schema.json",
    "feedback": "sage-outcome-feedback-v1.schema.json",
}
PROFILES = frozenset({"store-payload", "upstream-repo"})
MAX_SCHEMA_ERRORS = 20


@dataclass(frozen=True)
class _RunnerBundle:
    root: Path
    gate: Any
    readiness: Any
    compiler: Any
    conn_lib: Any
    truth: Any
    contracts: Any
    validators: dict[str, Draft202012Validator]
    schema_ids: dict[str, str]
    micros_rx: re.Pattern[str]


_LOCK = threading.Lock()
_CACHE: dict[Path, _RunnerBundle] = {}


def _load_module(name: str, path: Path) -> Any:
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"cannot load module {name} from {path}")
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


def _load_bundle(root: Path) -> _RunnerBundle:
    resolved = root.resolve()
    if (cached := _CACHE.get(resolved)) is not None:
        return cached
    with _LOCK:
        if (cached := _CACHE.get(resolved)) is not None:
            return cached
        scripts_dir = resolved / "scripts"
        if str(scripts_dir) not in sys.path:
            sys.path.insert(0, str(scripts_dir))
        import check_supply_pack_readiness as readiness  # noqa: PLC0415
        import compile_supply_to_sagepack as compiler  # noqa: PLC0415
        import sagepack_connector_lib as conn_lib  # noqa: PLC0415

        gate = _load_module("portal_sdp01_gate", scripts_dir / "gates" / "gate_data_substrate_contracts.py")
        contracts = compiler.load_compiler_contracts(resolved)
        truth = contracts.truth
        micros_rx = next(r.regex for r in truth.d04_05_rules if r.rule_id == "RULE-INTERNAL-COST-MICROS")
        schema_dir = resolved / "docs" / "specs" / "data-substrate-v1"
        validators, schema_ids = {}, {}
        for kind, fname in SCHEMA_FILES.items():
            data = json.loads((schema_dir / fname).read_text(encoding="utf-8"))
            validators[kind] = Draft202012Validator(data, format_checker=FormatChecker())
            schema_ids[kind] = str(data.get("$id") or fname)
        bundle = _RunnerBundle(
            resolved, gate, readiness, compiler, conn_lib, truth, contracts, validators, schema_ids, micros_rx,
        )
        _CACHE[resolved] = bundle
        return bundle


def _detect_kind(doc: dict[str, Any]) -> str:
    if any(k in doc for k in ("record_type", "store_run_id", "quota_settlement_state", "bundle_id", "stored_merkle_sha256")):
        return "resolve"
    if any(k in doc for k in ("dataset_version_id", "untrusted_evidence_blocks", "provenance_passport")):
        return "slice"
    if any(k in doc for k in ("signal_id", "triage_boundary")):
        return "signal"
    if any(k in doc for k in ("feedback_id", "nmem_weight_delta", "telemetry_consent_gate")):
        return "feedback"
    if (doc.get("asset_kind") == "knowledge_base" or doc.get("sanbao_bucket") == "知识中心"
            or "curated_topics" in doc or "knowledge_domain" in doc):
        return "knowledge"
    if any(k in doc for k in ("bridge_endpoint", "engine_interface_version", "descriptor_schema", "slug")):
        return "connector"
    return "unknown"


def _scrub_text(msg: str, bundle: _RunnerBundle) -> str:
    out, r = msg, bundle.readiness
    for rule in bundle.truth.d04_05_rules:
        out = rule.regex.sub(f"<redacted:{rule.rule_id}>", out)
    extra_pats: tuple[tuple[str, re.Pattern[str]], ...] = (
        ("EXTRA-LOCAL-ABS-PATH", r.HOME_PATH_RE),
        ("EXTRA-PRIVKEY-PEM", r.PRIVKEY_HEADER_RE),
        ("EXTRA-PRIVKEY-PEM", r.PRIVKEY_FILE_RE),
        ("EXTRA-EMAIL-PII", r.EMAIL_PII_RE),
        ("EXTRA-API-SECRET", r.API_SECRET_RE),
        ("EXTRA-SRC015-FORBIDDEN-NAME", r.SRC015_FORBIDDEN_NAME_RE),
        *bundle.conn_lib.SELLER_EXTRA_RULES,
    )
    for rule_id, pat in extra_pats:
        out = pat.sub(f"<redacted:{rule_id}>", out)
    return r.IPV4_CANDIDATE_RE.sub(
        lambda m: "<redacted:EXTRA-PUBLIC-IPV4>" if r._is_disallowed_ipv4(m.group(1)) else m.group(0), out,
    )


def _strip_binding_fields(doc: dict[str, Any], detected_kind: str) -> dict[str, Any]:
    doc_copy = copy.deepcopy(doc)
    if detected_kind == "slice" and isinstance(doc_copy.get("knowledge_governance"), dict):
        doc_copy["knowledge_governance"].pop("knowledge_tier", None)
    elif detected_kind == "signal" and isinstance(doc_copy.get("triage_boundary"), dict):
        doc_copy["triage_boundary"].pop("target_value_streams", None)
        doc_copy["triage_boundary"].pop("suggested_seat_ids", None)
    elif detected_kind in ("connector", "knowledge"):
        for key in ("capability_id", "seat_id", "duty_slot_ids", "knowledge_tier", "knowledge_evidence_tier"):
            doc_copy.pop(key, None)
    return doc_copy


def _validate_envelope(doc: dict[str, Any], kind: str, bundle: _RunnerBundle, errors: list[str]) -> str:
    val_errs = sorted(
        bundle.validators[kind].iter_errors(doc),
        key=lambda e: ([str(x) for x in e.absolute_path], e.message),
    )
    for err in val_errs[:MAX_SCHEMA_ERRORS]:
        loc = ".".join(str(x) for x in err.absolute_path) or "$"
        errors.append(f"{loc}: {err.message}")
    bundle.gate._check_no_float_money(doc, "$", errors)
    sem_fn = getattr(bundle.gate, "validate_semantic_invariants", None)
    if callable(sem_fn):
        errors.extend(sem_fn(kind, doc))
    if isinstance(doc.get("operating_scope"), dict) and "operating_scope_sha256" in doc:
        if doc.get("operating_scope_sha256") != bundle.conn_lib.compute_operating_scope_sha256(doc["operating_scope"]):
            errors.append("operating_scope_sha256: canonical SHA-256 mismatch with operating_scope")
    if kind == "signal":
        tb = doc.get("triage_boundary") if isinstance(doc.get("triage_boundary"), dict) else {}
        if (tb.get("write_risk_level") != "WR-L0" or tb.get("target_inbox_track") != "inbox_track_4_signal"
                or tb.get("auto_create_matter_allowed") is not False):
            errors.append("triage_boundary: must lock WR-L0, inbox_track_4_signal, auto_create_matter_allowed=false")
    elif kind == "feedback":
        smr = doc.get("source_module_ref") if isinstance(doc.get("source_module_ref"), dict) else {}
        tcg = doc.get("telemetry_consent_gate") if isinstance(doc.get("telemetry_consent_gate"), dict) else {}
        ro = doc.get("review_outcome") if isinstance(doc.get("review_outcome"), dict) else {}
        nwd = doc.get("nmem_weight_delta") if isinstance(doc.get("nmem_weight_delta"), dict) else {}
        if smr.get("review_surface") != "M06_outcomes_review_tab" or smr.get("consent_surface") != "M13_settings_privacy_export":
            errors.append("source_module_ref: must bind M06_outcomes_review_tab and M13_settings_privacy_export")
        if tcg.get("explicit_opt_in") is not True:
            errors.append("telemetry_consent_gate: explicit_opt_in must be true")
        if ro.get("attribution_grade") == "unattributable":
            delta = nwd.get("delta")
            if isinstance(delta, bool) or not isinstance(delta, (int, float)) or not (-0.05 <= float(delta) <= 0.05):
                errors.append("nmem_weight_delta.delta: unattributable delta must be in [-0.05, 0.05]")
    return bundle.schema_ids[kind]


def _validate_connector(doc: dict[str, Any], bundle: _RunnerBundle, errors: list[str]) -> str:
    bundle.gate._check_no_float_money(doc, "$", errors)
    with tempfile.TemporaryDirectory(prefix="sage_sdp_sbx_") as tmp_str:
        tmp = Path(tmp_str)
        spec_fp = tmp / "spec.connector.json"
        spec_fp.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        try:
            pack = bundle.conn_lib.compile_from_connector_spec(spec_fp, tmp / "out", bundle.contracts, bundle.compiler)
        except Exception as exc:
            errors.append(f"connector_compile: {exc}")
            return CONNECTOR_SCHEMA_ID
        m_doc = json.loads((Path(pack["pack_dir"]) / "manifest.json").read_text(encoding="utf-8"))
        for issue in bundle.readiness.validate_manifest(m_doc, bundle.truth)[:MAX_SCHEMA_ERRORS]:
            errors.append(f"{issue.cluster}.{issue.field} [{issue.code}]: {issue.message}")
    return CONNECTOR_SCHEMA_ID


def _validate_knowledge(doc: dict[str, Any], bundle: _RunnerBundle, errors: list[str]) -> str:
    bundle.gate._check_no_float_money(doc, "$", errors)
    compile_fn = getattr(bundle.conn_lib, "compile_from_knowledge_spec", None)
    if not callable(compile_fn):
        errors.append("knowledge_compile: compile_from_knowledge_spec is unavailable")
        return KNOWLEDGE_SCHEMA_ID
    with tempfile.TemporaryDirectory(prefix="sage_sdp_kbx_") as tmp_str:
        tmp = Path(tmp_str)
        spec_fp = tmp / "spec.knowledge.json"
        spec_fp.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        try:
            pack = compile_fn(spec_fp, tmp / "out", bundle.contracts, bundle.compiler)
        except Exception as exc:
            errors.append(f"knowledge_compile: {exc}")
            return KNOWLEDGE_SCHEMA_ID
        m_doc = json.loads((Path(pack["pack_dir"]) / "manifest.json").read_text(encoding="utf-8"))
        for issue in bundle.readiness.validate_manifest(m_doc, bundle.truth)[:MAX_SCHEMA_ERRORS]:
            errors.append(f"{issue.cluster}.{issue.field} [{issue.code}]: {issue.message}")
    return KNOWLEDGE_SCHEMA_ID


def run_sdp01_precheck(
    root: Path, content: str, subkind: str = "auto", profile: str = "store-payload",
) -> dict[str, Any]:
    t0 = time.perf_counter()
    norm_subkind = SUBKIND_ALIASES.get((subkind or "auto").strip().lower())
    if norm_subkind is None:
        raise ValueError(f"unsupported subkind '{subkind}'")
    if profile not in PROFILES:
        raise ValueError(f"unsupported profile '{profile}'")
    doc = json.loads(content)
    if not isinstance(doc, dict):
        raise ValueError("SDP-01 payload JSON must be an object")

    bundle = _load_bundle(root)
    detected_kind = _detect_kind(doc) if norm_subkind == "auto" else norm_subkind
    schema_errors: list[str] = []
    if detected_kind in bundle.validators:
        schema_id = _validate_envelope(doc, detected_kind, bundle, schema_errors)
    elif detected_kind == "connector":
        schema_id = _validate_connector(doc, bundle, schema_errors)
    elif detected_kind == "knowledge":
        schema_id = _validate_knowledge(doc, bundle, schema_errors)
    else:
        schema_id = "unknown"
        schema_errors.append("detected_kind: unable to infer SDP-01 envelope or connector kind")

    extra_rules = (*bundle.conn_lib.SELLER_EXTRA_RULES, ("RULE-INTERNAL-COST-MICROS", bundle.micros_rx))
    raw_hits = list(bundle.readiness.scan_text(
        content, bundle.truth, location="<sdp-sandbox>", include_d04_05=False, extra_rules=extra_rules,
    ))
    if profile == "store-payload":
        stripped_text = json.dumps(_strip_binding_fields(doc, detected_kind), ensure_ascii=False)
        raw_hits.extend(bundle.readiness.scan_text(
            stripped_text, bundle.truth, location="<sdp-sandbox:store-payload>", include_d04_05=True,
        ))

    seen_keys: set[tuple[str, int, str]] = set()
    hits_dicts: list[dict[str, Any]] = []
    for hit in raw_hits:
        key = (hit.rule_id, hit.line, hit.redacted)
        if key not in seen_keys:
            seen_keys.add(key)
            hits_dicts.append(hit._asdict())

    scrubbed_errors = [_scrub_text(msg, bundle) for msg in schema_errors]
    ok = (not scrubbed_errors) and (not hits_dicts)
    safe_kind = _scrub_text(str(detected_kind), bundle)
    summary_zh = (
        f"数据底座契约与净室预检通过（识别类型：{safe_kind}，0 项契约错误，0 项敏感命中）。"
        if ok else
        f"数据底座契约或脱敏预检未通过（识别类型：{safe_kind}，契约错误 {len(scrubbed_errors)} 项，脱敏拦截 {len(hits_dicts)} 项）。"
    )
    return {
        "ok": ok, "verdict": "PASS" if ok else "FAIL", "mode": "sdp01-contract", "profile": profile,
        "subkind": norm_subkind, "detected_kind": detected_kind, "schema_id": schema_id,
        "schema_errors": scrubbed_errors, "sanitization_hits": hits_dicts, "total_hits": len(hits_dicts),
        "redacted": True, "summary_zh": summary_zh,
        "elapsed_ms": round((time.perf_counter() - t0) * 1000.0, 2),
    }
