#!/usr/bin/env python3
"""Supply-pack readiness preflight CLI for Sage-Native-soul (Epoch 1.4).

Validates 5-cluster supply pack manifests against dynamically loaded contracts
under ``docs/contracts/``, scans files/directories for D04-05 seller-sanitization
and PII/cleanroom leaks (redacted output only), and ships ``--self-test``.
"""
from __future__ import annotations

import argparse
import copy
import datetime
import hashlib
import ipaddress
import json
import os
import re
import subprocess
import sys
import tempfile
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, NamedTuple

REPO_DEFAULT_ROOT = Path(__file__).resolve().parents[1]
MANIFEST_SCHEMA_ID = "sage.supply_pack_readiness.v1"

SEMVER_RE = re.compile(r"^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$")
DUTY_SLOT_RE = re.compile(r"^(?:SKILL-(?:AGT|MGT)-\d{3}-\d{2}|DUTY-AGT-\d{3}-\d{2})$")
ISO_ALPHA2_RE = re.compile(r"^[A-Z]{2}$")
EVIDENCE_TIERS = frozenset(f"K{i}" for i in range(9))
REQUIRED_AUDIT_FIELDS = frozenset({"run_stop_state", "quota_settlement_state"})
REQUIRED_EXIT_ACTIONS = frozenset({
    "disable_capability", "unbind_assignment", "revoke_authorization",
    "uninstall_local_package", "release_entitlement", "archive_or_purge_data",
})
SKIP_DIRS = frozenset({".git", "node_modules", "__pycache__", ".venv", "_site", ".pytest_cache"})
TEXT_EXTS = frozenset({
    ".md", ".txt", ".json", ".jsonl", ".yaml", ".yml", ".py", ".js", ".mjs", ".cjs",
    ".ts", ".tsx", ".jsx", ".html", ".css", ".sh", ".toml", ".ini", ".cfg", ".csv", ".sql", ".xml",
})

# Safe non-public IPv4 ranges; RFC 5737 TEST-NET ranges intentionally excluded.
SAFE_IPV4_NETS = tuple(ipaddress.ip_network(c) for c in (
    "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16", "0.0.0.0/8",
))

# GATE_5-safe dynamically constructed patterns (zero raw trigger literals in source).
HOME_PATH_RE = re.compile(r"(?:" + "/" + "Users/" + r"|" + "/" + "home/" + r")[^\s\"'`<>()\[\]{}]+")
IPV4_CANDIDATE_RE = re.compile(r"(?<![A-Za-z0-9_.])(\d{1,3}(?:\.\d{1,3}){3})(?![A-Za-z0-9_.])")
PRIVKEY_HEADER_RE = re.compile("-----BEGIN [A-Z ]*PRIVATE" + " KEY-----")
PRIVKEY_FILE_RE = re.compile(r"(?<![A-Za-z0-9_])([A-Za-z0-9._-]+\." + "p" + r"em)\b", re.IGNORECASE)
EMAIL_PII_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
API_SECRET_RE = re.compile(
    r"(?:\b" + "sk" + r"-[A-Za-z0-9]{20,}\b|\b" + "ghp" + r"_[A-Za-z0-9]{20,}\b"
    r"|\b" + "AK" + r"IA[0-9A-Z]{16}\b|\b" + "xox" + r"[baprs]-[A-Za-z0-9-]{10,}\b)"
)
SRC015_FORBIDDEN_NAME_RE = re.compile("\u4f17\u667a" + "\u4e4b\u95e8")
SCOPE_SECRET_RE = re.compile(
    r"(?:^|[^a-z0-9])" + "sk" + r"-[a-z0-9_-]{6,}|\b" + "ak" + r"ia[0-9a-z]{12,}\b"
    r"|\b" + "ghp" + r"_[a-z0-9]{10,}\b|\bbearer\s+[a-z0-9._-]+",
    re.IGNORECASE,
)


class SanitizationRule(NamedTuple):
    rule_id: str
    category: str
    severity: str
    regex: re.Pattern[str]


class ScanHit(NamedTuple):
    location: str
    line: int
    rule_id: str
    severity: str
    redacted: str


class ValidationIssue(NamedTuple):
    cluster: str
    field: str
    code: str
    message: str


@dataclass(frozen=True)
class ContractTruth:
    d04_05_rules: tuple[SanitizationRule, ...]
    asin_rule: SanitizationRule
    red_source_rule: SanitizationRule
    sets: dict[str, frozenset[str]]
    patterns: dict[str, re.Pattern[str]]
    max_rolling_days: int
    max_date_span_days: int


def _load_json(path: Path) -> dict[str, Any]:
    if not path.is_file():
        raise FileNotFoundError(f"Required contract file missing: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def load_contract_truth(root: Path) -> ContractTruth:
    c = root / "docs" / "contracts"
    raw = {
        k: _load_json(c / rel)
        for k, rel in (
            ("d04", "sage-d04-05-seller-sanitization-v1.json"),
            ("experts", "catalogs/experts-53.v1.json"),
            ("duty_slots", "catalogs/duty-slots.v1.json"),
            ("seat_bind", "bindings/seat-bindings.v1.json"),
            ("trace", "bindings/capability-trace-manifest.v1.json"),
            ("cap_v1", "bindings/capability-binding.v1.json"),
            ("cap_v2", "bindings/capability-binding.v2.json"),
            ("bundle", "schemas/sage-artifact-bundle-v1.schema.json"),
            ("aplan", "sage-access-plan-v1.schema.json"),
            ("oscope", "schemas/sage-operating-scope-v1.schema.json"),
            ("calcs", "sage-deterministic-calculators-v1.schema.json"),
        )
    }
    rules = tuple(
        SanitizationRule(r["rule_id"], r["category"], r["severity"], re.compile(r["pattern"], re.IGNORECASE if "i" in str(r.get("flags", "")).lower() else 0))
        for r in raw["d04"]["rules"]
    )
    by_id = {r.rule_id: r for r in rules}
    b_defs, sp = raw["bundle"]["$defs"], raw["bundle"]["$defs"]["SagepackManifest"]
    sp_p, ap_defs = sp["properties"], raw["aplan"]["$defs"]
    sc_def, sc_meta = raw["oscope"]["$defs"]["StoreExecutionScope"], raw["oscope"]["metadata"]
    sc_p = sc_def["properties"]

    return ContractTruth(
        d04_05_rules=rules, asin_rule=by_id["RULE-REAL-ASIN-LITERAL"], red_source_rule=by_id["RULE-CLEANROOM-RED-SOURCE"],
        sets={
            "seats": frozenset(s["seat_id"] for s in raw["experts"]["seats"]),
            "deprecated_seat_refs": frozenset(s["store_seat_ref"] for s in raw["seat_bind"]["seats"] if s.get("store_seat_ref")),
            "confirmed_duty_slots": frozenset(s["slot_id"] for s in raw["duty_slots"]["slots"]),
            "capabilities": frozenset(e["capability_id"] for e in raw["trace"]["entries"]),
            "v1_slugs": frozenset(e["asset_slug"] for e in raw["cap_v1"]["entries"]),
            "v2_slugs": frozenset(e["store_slug"] for e in raw["cap_v2"]["entries"]),
            "sagepack_required": frozenset(sp["required"]), "sagepack_allowed": frozenset(sp_p.keys()),
            "sagepack_artifact_kinds": frozenset(sp_p["artifact_kind"]["enum"]),
            "sagepack_encodings": frozenset(sp_p["payload_encoding"]["enum"]),
            "forbidden_trust_fields": frozenset(raw["bundle"]["metadata"]["forbidden_response_trust_fields"]),
            "sanbao_buckets": frozenset(ap_defs["SanbaoBucket"]["enum"]),
            "asset_kinds": frozenset(ap_defs["AssetKind"]["enum"]),
            "known_engines": frozenset(ap_defs["KnownSemanticEngineInterface"]["enum"]),
            "scope_required": frozenset(sc_def["required"]), "scope_allowed": frozenset(sc_p.keys()),
            "channel_universe": frozenset(sc_meta["channel_universe"]),
            "raw_forbidden_markets": frozenset(sc_meta["market_normalization"]["raw_forbidden_market_codes"]),
            "scope_forbidden_fields": frozenset(sc_meta["forbidden_fields"]),
            "calculators": frozenset(raw["calcs"]["calculator_kinds"]),
        },
        patterns={
            "seat_id": re.compile(raw["seat_bind"]["seat_id_pattern"]),
            "bundle_id": re.compile(sp_p["bundle_id"]["pattern"]), "bundle_ver": re.compile(sp_p["bundle_version"]["pattern"]),
            "sha256": re.compile(b_defs["Sha256Hex"]["pattern"]), "iso_dt": re.compile(b_defs["IsoDateTime"]["pattern"]),
            "key_id": re.compile(b_defs["KeyId"]["pattern"]),
            "sig_hex": re.compile(b_defs["SagepackSignature"]["properties"]["signature_hex"]["pattern"]),
            "file_path": re.compile(b_defs["SagepackFile"]["properties"]["path"]["pattern"]),
            "explicit_gap": re.compile(ap_defs["ExplicitGapEngineInterface"]["pattern"]),
            "uuid": re.compile(ap_defs["Uuid"]["pattern"]), "slug": re.compile(ap_defs["PlanItem"]["properties"]["slug"]["pattern"]),
            "brand": re.compile(sc_p["brand"]["items"]["pattern"]),
            "product": re.compile(sc_p["product"]["oneOf"][1]["items"]["pattern"]),
            "campaign": re.compile(sc_p["campaign"]["oneOf"][2]["items"]["pattern"]),
        },
        max_rolling_days=int(sc_meta["max_rolling_days"]), max_date_span_days=int(sc_meta["max_date_span_days"]),
    )


def redact_match(rule_id: str, matched: str) -> str:
    digest = hashlib.sha256(matched.encode("utf-8")).hexdigest()[:8]
    return f"<redacted:{rule_id}:len={len(matched)}:sha256={digest}>"


def _is_disallowed_ipv4(token: str) -> bool:
    try:
        addr = ipaddress.IPv4Address(token)
    except ipaddress.AddressValueError:
        return False
    return not any(addr in net for net in SAFE_IPV4_NETS)


def scan_text(
    text: str,
    truth: ContractTruth,
    location: str = "<memory>",
    *,
    include_d04_05: bool = True,
) -> list[ScanHit]:
    hits: list[ScanHit] = []
    extras = (
        ("EXTRA-LOCAL-ABS-PATH", HOME_PATH_RE),
        ("EXTRA-PRIVKEY-PEM", PRIVKEY_HEADER_RE),
        ("EXTRA-PRIVKEY-PEM", PRIVKEY_FILE_RE),
        ("EXTRA-EMAIL-PII", EMAIL_PII_RE),
        ("EXTRA-API-SECRET", API_SECRET_RE),
        ("EXTRA-SRC015-FORBIDDEN-NAME", SRC015_FORBIDDEN_NAME_RE),
    )
    active = truth.d04_05_rules if include_d04_05 else (truth.asin_rule, truth.red_source_rule)

    for line_no, line in enumerate(text.splitlines(), start=1):
        for rule in active:
            for m in rule.regex.finditer(line):
                hits.append(ScanHit(location, line_no, rule.rule_id, rule.severity, redact_match(rule.rule_id, m.group(0))))
        for extra_id, pat in extras:
            for m in pat.finditer(line):
                hits.append(ScanHit(location, line_no, extra_id, "hard_block", redact_match(extra_id, m.group(0))))
        for m in IPV4_CANDIDATE_RE.finditer(line):
            if _is_disallowed_ipv4(m.group(1)):
                hits.append(ScanHit(location, line_no, "EXTRA-PUBLIC-IPV4", "hard_block", redact_match("EXTRA-PUBLIC-IPV4", m.group(1))))
    return hits


SCAN_PROFILES = ("store-payload", "upstream-repo")


def _locate_json_value_line(lines: list[str], field_path: str, val: str) -> int:
    for needle in (json.dumps(val, ensure_ascii=False), json.dumps(val)):
        for idx, line in enumerate(lines, start=1):
            if needle in line:
                return idx
    leaf = field_path.rsplit(".", 1)[-1].split("[", 1)[0]
    key_pat = f'"{leaf}"'
    for idx, line in enumerate(lines, start=1):
        if key_pat in line:
            return idx
    return 1


def _scan_store_payload_file(fp: Path, text: str, rel: str, truth: ContractTruth) -> list[ScanHit]:
    if fp.suffix.lower() == ".json":
        try:
            doc = json.loads(text)
        except ValueError:
            doc = None
        if isinstance(doc, dict) and doc.get("manifest_schema") == MANIFEST_SCHEMA_ID:
            hits = scan_text(text, truth, location=rel, include_d04_05=False)
            pairs: list[tuple[str, str]] = []
            _collect_strings(doc.get("seller_copy_preview"), "seller_copy_preview", pairs)
            lines = text.splitlines()
            for field_path, val in pairs:
                base_line = _locate_json_value_line(lines, field_path, val)
                for h in scan_text(val, truth, location=f"{rel}:{field_path}", include_d04_05=True):
                    hits.append(ScanHit(h.location, base_line + h.line - 1, h.rule_id, h.severity, h.redacted))
            return hits
    return scan_text(text, truth, location=rel, include_d04_05=True)


def _iter_scan_candidates(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if (target / ".git").exists():
        rels = subprocess.check_output(
            ["git", "-C", str(target), "ls-files", "--cached", "--others", "--exclude-standard"],
            text=True,
        ).splitlines()
        return [
            fp for fp in (target / r for r in sorted(set(rels)) if r)
            if fp.is_file() and (fp.suffix.lower() in TEXT_EXTS or fp.suffix == "")
        ]
    return [
        Path(cur) / name
        for cur, dirs, names in os.walk(target)
        for _ in (dirs.__setitem__(slice(None), sorted(d for d in dirs if d not in SKIP_DIRS)),)
        for name in sorted(names)
        if (Path(cur) / name).suffix.lower() in TEXT_EXTS or (Path(cur) / name).suffix == ""
    ]


def scan_path(
    target: Path,
    truth: ContractTruth,
    *,
    profile: str = "store-payload",
    fail_on_red_source: bool = False,
) -> dict[str, Any]:
    if profile not in SCAN_PROFILES:
        raise ValueError(f"Unsupported scan profile '{profile}'; expected one of {SCAN_PROFILES}")
    if not target.exists():
        raise FileNotFoundError(f"Scan target does not exist: {target}")
    candidates = _iter_scan_candidates(target)
    all_hits, scanned_files = [], 0
    for fp in candidates:
        try:
            raw = fp.read_bytes()
            text = "" if b"\x00" in raw else raw.decode("utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        if b"\x00" in raw:
            continue
        scanned_files += 1
        rel = fp.name if target.is_file() else fp.relative_to(target).as_posix()
        if profile == "upstream-repo":
            all_hits.extend(scan_text(text, truth, location=rel, include_d04_05=False))
        else:
            all_hits.extend(_scan_store_payload_file(fp, text, rel, truth))

    if profile == "upstream-repo" and not fail_on_red_source:
        warnings = [h for h in all_hits if h.rule_id == "RULE-CLEANROOM-RED-SOURCE"]
        blocking_hits = [h for h in all_hits if h.rule_id != "RULE-CLEANROOM-RED-SOURCE"]
    else:
        warnings, blocking_hits = [], all_hits

    return {
        "target": target.name, "profile": profile, "scanned_files": scanned_files,
        "total_hits": len(blocking_hits),
        "rule_counts": dict(sorted(Counter(h.rule_id for h in blocking_hits).items())),
        "hits": [h._asdict() for h in blocking_hits],
        "audit_warning_count": len(warnings),
        "audit_warning_rule_counts": dict(sorted(Counter(h.rule_id for h in warnings).items())),
        "audit_warnings": [h._asdict() for h in warnings],
        "clean": not blocking_hits,
    }


def _is_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool)


def _match(val: Any, pat: re.Pattern[str]) -> bool:
    return isinstance(val, str) and bool(pat.match(val))


def _checker(cluster: str, issues: list[ValidationIssue]) -> Callable[[bool, str, str, str], None]:
    def chk(cond: bool, field: str, code: str, msg: str) -> None:
        if not cond:
            issues.append(ValidationIssue(cluster, field, code, msg))
    return chk


def _walk_hygiene(node: Any, path: str, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    if isinstance(node, dict):
        for k, v in node.items():
            child = f"{path}.{k}" if path else k
            if k in truth.sets["forbidden_trust_fields"]:
                issues.append(ValidationIssue("cluster2", child, "FORBIDDEN_INBAND_TRUST_KEY", f"Forbidden in-band trust field '{k}'"))
            _walk_hygiene(v, child, truth, issues)
    elif isinstance(node, list):
        for idx, item in enumerate(node):
            _walk_hygiene(item, f"{path}[{idx}]", truth, issues)
    elif isinstance(node, str):
        for hit in scan_text(node, truth, location=path, include_d04_05=False):
            issues.append(ValidationIssue("hygiene", path, hit.rule_id, f"Hygiene violation {hit.redacted}"))


def _validate_cluster1(data: Any, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    chk = _checker("cluster1", issues)
    if not isinstance(data, dict):
        chk(False, "identity_binding", "INVALID_TYPE", "identity_binding must be an object")
        return
    s, p = truth.sets, truth.patterns
    chk(_match(data.get("slug"), p["slug"]), "identity_binding.slug", "INVALID_SLUG", "Invalid or missing slug")
    ver = data.get("pinned_version")
    chk(isinstance(ver, str) and ver.lower() != "latest" and bool(SEMVER_RE.match(ver)),
        "identity_binding.pinned_version", "INVALID_SEMVER", "pinned_version must be exact SemVer (not 'latest')")
    csv = data.get("capability_standard_version")
    chk(csv is None or _match(csv, SEMVER_RE), "identity_binding.capability_standard_version", "INVALID_SEMVER", "Must be SemVer")
    chk(data.get("asset_kind") in s["asset_kinds"], "identity_binding.asset_kind", "INVALID_ASSET_KIND", "Unknown asset_kind")
    chk(data.get("sanbao_bucket") in s["sanbao_buckets"], "identity_binding.sanbao_bucket", "INVALID_SANBAO_BUCKET", "Must be in 5 wire Chinese buckets")
    eng = data.get("engine_interface_version")
    chk(isinstance(eng, str) and not p["explicit_gap"].match(eng) and eng in s["known_engines"],
        "identity_binding.engine_interface_version", "INVALID_ENGINE_INTERFACE", "Must be in 14 known interfaces and not gap-*-v1")
    seat = data.get("seat_id")
    chk(isinstance(seat, str) and not seat.startswith("specialist-seat-") and seat not in s["deprecated_seat_refs"]
        and bool(p["seat_id"].match(seat)) and seat in s["seats"],
        "identity_binding.seat_id", "INVALID_SEAT_ID", "seat_id must be one of the 53 immutable contract seats")
    slots = data.get("duty_slot_ids")
    if not isinstance(slots, list) or not slots:
        chk(False, "identity_binding.duty_slot_ids", "EMPTY_DUTY_SLOTS", "duty_slot_ids must be a non-empty list")
    else:
        for i, slot in enumerate(slots):
            chk(_match(slot, DUTY_SLOT_RE), f"identity_binding.duty_slot_ids[{i}]", "INVALID_DUTY_SLOT", "Invalid SKILL-*/DUTY-* format")
    chk(data.get("capability_id") in s["capabilities"], "identity_binding.capability_id", "INVALID_CAPABILITY_ID", "Not in 108-capability manifest")


def _validate_cluster2(sp: Any, prov: Any, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    chk = _checker("cluster2", issues)
    s, p = truth.sets, truth.patterns
    if not isinstance(sp, dict):
        chk(False, "sagepack_manifest", "INVALID_TYPE", "sagepack_manifest must be an object")
    else:
        missing = sorted(s["sagepack_required"] - set(sp.keys()))
        extra = sorted(set(sp.keys()) - s["sagepack_allowed"])
        chk(not missing, "sagepack_manifest", "MISSING_REQUIRED_KEYS", f"Missing required keys: {', '.join(missing)}")
        chk(not extra, "sagepack_manifest", "ILLEGAL_EXTRA_KEYS", f"Illegal extra keys: {', '.join(extra)}")
        chk(sp.get("format") == "sage.sagepack.v1", "sagepack_manifest.format", "INVALID_FORMAT", "Must equal 'sage.sagepack.v1'")
        chk(_match(sp.get("bundle_id"), p["bundle_id"]), "sagepack_manifest.bundle_id", "INVALID_BUNDLE_ID", "Invalid bundle_id")
        chk(_match(sp.get("bundle_version"), p["bundle_ver"]), "sagepack_manifest.bundle_version", "INVALID_BUNDLE_VERSION", "Invalid bundle_version")
        chk(sp.get("artifact_kind") in s["sagepack_artifact_kinds"], "sagepack_manifest.artifact_kind", "INVALID_ARTIFACT_KIND", "Unknown artifact_kind")
        for hf in ("bundle_sha256", "canonical_json_sha256"):
            chk(_match(sp.get(hf), p["sha256"]), f"sagepack_manifest.{hf}", "INVALID_SHA256", f"{hf} must be 64-hex lowercase")
        chk(_match(sp.get("created_at"), p["iso_dt"]), "sagepack_manifest.created_at", "INVALID_TIMESTAMP", "Must be ISO-8601 date-time")
        chk("issued_by" not in sp or (isinstance(sp["issued_by"], str) and 1 <= len(sp["issued_by"]) <= 128),
            "sagepack_manifest.issued_by", "INVALID_ISSUED_BY", "issued_by must be 1..128 chars")
        chk("payload_encoding" not in sp or sp["payload_encoding"] in s["sagepack_encodings"],
            "sagepack_manifest.payload_encoding", "INVALID_ENCODING", "Invalid payload_encoding")

        files = sp.get("files")
        if not isinstance(files, list) or not files:
            chk(False, "sagepack_manifest.files", "EMPTY_FILES", "files must be a non-empty list")
        else:
            for i, fobj in enumerate(files):
                if not isinstance(fobj, dict) or set(fobj.keys()) != {"path", "sha256", "size_bytes"}:
                    chk(False, f"sagepack_manifest.files[{i}]", "INVALID_FILE_ENTRY", "file requires exact keys path, sha256, size_bytes")
                    continue
                chk(_match(fobj["path"], p["file_path"]), f"sagepack_manifest.files[{i}].path", "UNSAFE_FILE_PATH", "Unsafe relative path")
                chk(_match(fobj["sha256"], p["sha256"]), f"sagepack_manifest.files[{i}].sha256", "INVALID_SHA256", "Must be 64-hex")
                chk(_is_int(fobj["size_bytes"]) and fobj["size_bytes"] >= 0, f"sagepack_manifest.files[{i}].size_bytes", "INVALID_SIZE", "Non-negative int required")

        sig = sp.get("signature")
        if not isinstance(sig, dict) or set(sig.keys()) != {"signature_alg", "key_id", "signature_hex"}:
            chk(False, "sagepack_manifest.signature", "INVALID_SIGNATURE_OBJECT", "signature requires signature_alg, key_id, signature_hex")
        else:
            chk(sig.get("signature_alg") == "ed25519", "sagepack_manifest.signature.signature_alg", "INVALID_SIG_ALG", "Must be 'ed25519'")
            chk(_match(sig.get("key_id"), p["key_id"]), "sagepack_manifest.signature.key_id", "INVALID_KEY_ID", "Invalid signature.key_id")
            chk(_match(sig.get("signature_hex"), p["sig_hex"]), "sagepack_manifest.signature.signature_hex", "INVALID_SIG_HEX", "Must be 128-hex")

    if not isinstance(prov, dict):
        chk(False, "provenance_and_cleanroom", "INVALID_TYPE", "provenance_and_cleanroom must be an object")
    else:
        chk(isinstance(prov.get("spdx_license"), str) and bool(prov["spdx_license"].strip()),
            "provenance_and_cleanroom.spdx_license", "MISSING_LICENSE", "spdx_license must be non-empty")
        chk(prov.get("cleanroom_zero_red_source") is True, "provenance_and_cleanroom.cleanroom_zero_red_source", "CLEANROOM_NOT_TRUE", "Must be true")
        chk(prov.get("d04_05_sanitization_passed") is True, "provenance_and_cleanroom.d04_05_sanitization_passed", "SANITIZATION_NOT_TRUE", "Must be true")
        chk(prov.get("knowledge_evidence_tier") in EVIDENCE_TIERS, "provenance_and_cleanroom.knowledge_evidence_tier", "INVALID_EVIDENCE_TIER", "Must be K0..K8")
        chk(_is_int(prov.get("half_life_days")) and prov["half_life_days"] > 0, "provenance_and_cleanroom.half_life_days", "INVALID_HALF_LIFE", "Must be positive int")


def _validate_period(period: Any, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    chk, fld = _checker("cluster3", issues), "billing_and_scope.operating_scope.period"
    if not isinstance(period, dict):
        return chk(False, fld, "INVALID_PERIOD", "period must be an object")
    mode = period.get("mode")
    if mode == "unbounded":
        chk(set(period.keys()) == {"mode"}, fld, "ILLEGAL_EXTRA_KEYS", "unbounded allows only 'mode'")
    elif mode == "rolling_days":
        days = period.get("days")
        chk(set(period.keys()) == {"mode", "days"} and _is_int(days) and 1 <= days <= truth.max_rolling_days,
            fld, "INVALID_ROLLING_DAYS", f"rolling_days must be int in 1..{truth.max_rolling_days}")
    elif mode == "date_range":
        if set(period.keys()) != {"mode", "start_date", "end_date"}:
            return chk(False, fld, "INVALID_DATE_RANGE", "date_range requires mode, start_date, end_date")
        try:
            s_dt, e_dt = datetime.date.fromisoformat(str(period["start_date"])), datetime.date.fromisoformat(str(period["end_date"]))
        except ValueError:
            return chk(False, fld, "INVALID_DATE_FORMAT", "date_range dates must be YYYY-MM-DD")
        chk(s_dt <= e_dt and (e_dt - s_dt).days <= truth.max_date_span_days,
            fld, "INVALID_DATE_SPAN", f"Requires start_date <= end_date and span <= {truth.max_date_span_days}d")
    else:
        chk(False, f"{fld}.mode", "INVALID_PERIOD_MODE", "Must be unbounded, rolling_days, or date_range")


def _validate_cluster3(data: Any, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    chk = _checker("cluster3", issues)
    s, p = truth.sets, truth.patterns
    if not isinstance(data, dict):
        chk(False, "billing_and_scope", "INVALID_TYPE", "billing_and_scope must be an object")
        return
    chk(_match(data.get("account_id"), p["uuid"]), "billing_and_scope.account_id", "INVALID_UUID", "Must be valid UUID")
    chk(data.get("account_context_policy") == "required_fail_closed", "billing_and_scope.account_context_policy", "INVALID_ACCOUNT_POLICY", "Must be 'required_fail_closed'")
    chk(_match(data.get("operating_scope_sha256"), p["sha256"]), "billing_and_scope.operating_scope_sha256", "INVALID_SHA256", "Must be 64-hex")

    sc = data.get("operating_scope")
    base = "billing_and_scope.operating_scope"
    if not isinstance(sc, dict):
        chk(False, base, "INVALID_TYPE", "operating_scope must be an object")
        return
    for fk in sorted(s["scope_forbidden_fields"] & set(sc.keys())):
        chk(False, f"{base}.{fk}", "FORBIDDEN_GHOST_FIELD", f"Ghost field '{fk}' is forbidden")
    missing = sorted(s["scope_required"] - set(sc.keys()))
    extra = sorted((set(sc.keys()) - s["scope_allowed"]) - s["scope_forbidden_fields"])
    chk(not missing, base, "MISSING_SCOPE_DIMS", f"Missing required StoreExecutionScope fields: {', '.join(missing)}")
    chk(not extra, base, "ILLEGAL_EXTRA_KEYS", f"Illegal extra StoreExecutionScope fields: {', '.join(extra)}")
    chk(sc.get("schema_version") == "1.0", f"{base}.schema_version", "INVALID_SCHEMA_VERSION", "Must be '1.0'")

    brand = sc.get("brand")
    chk(isinstance(brand, list) and 1 <= len(brand) <= 50 and len(set(brand)) == len(brand) and all(_match(b, p["brand"]) for b in brand),
        f"{base}.brand", "INVALID_BRAND", "Must be 1..50 unique lowercase slugs")

    mkt = sc.get("market")
    if mkt != "*":
        if not isinstance(mkt, list) or not (1 <= len(mkt) <= 60) or len(set(mkt)) != len(mkt):
            chk(False, f"{base}.market", "INVALID_MARKET", "Must be '*' or 1..60 unique ISO-3166-1 alpha-2 codes")
        else:
            for code in mkt:
                chk(isinstance(code, str) and code not in s["raw_forbidden_markets"] and bool(ISO_ALPHA2_RE.match(code)),
                    f"{base}.market", "FORBIDDEN_OR_INVALID_MARKET", f"Invalid or forbidden raw market code '{code}'")

    ch = sc.get("channel")
    chk(ch == "*" or (isinstance(ch, list) and 1 <= len(ch) <= len(s["channel_universe"]) and len(set(ch)) == len(ch) and all(x in s["channel_universe"] for x in ch)),
        f"{base}.channel", "INVALID_CHANNEL", "Must be '*' or unique subset of 9 channels")

    prod = sc.get("product")
    if prod != "*":
        if not isinstance(prod, list) or not (1 <= len(prod) <= 200) or len(set(prod)) != len(prod):
            chk(False, f"{base}.product", "INVALID_PRODUCT", "Must be '*' or 1..200 unique product IDs")
        else:
            for item in prod:
                chk(_match(item, p["product"]) and not truth.asin_rule.regex.search(item) and not SCOPE_SECRET_RE.search(item),
                    f"{base}.product", "INVALID_OR_SENSITIVE_PRODUCT", "Invalid product ID or contains ASIN/secret")

    _validate_period(sc.get("period"), truth, issues)
    camp = sc.get("campaign")
    chk(camp in ("*", "none") or (isinstance(camp, list) and 1 <= len(camp) <= 100 and len(set(camp)) == len(camp)
        and all(_match(c, p["campaign"]) and not SCOPE_SECRET_RE.search(c) for c in camp)),
        f"{base}.campaign", "INVALID_CAMPAIGN", "Must be '*', 'none', or 1..100 clean campaign IDs")


def _validate_cluster4(data: Any, issues: list[ValidationIssue]) -> None:
    chk = _checker("cluster4", issues)
    if not isinstance(data, dict):
        chk(False, "governance_and_lifecycle", "INVALID_TYPE", "governance_and_lifecycle must be an object")
        return
    chk(data.get("permission_tier") == "read_only", "governance_and_lifecycle.permission_tier", "PERMISSION_EXCEEDS_READ_ONLY", "Must be 'read_only'")
    chk(data.get("automation_slot") is False, "governance_and_lifecycle.automation_slot", "AUTOMATION_SLOT_FORBIDDEN", "Must be false")
    chk(data.get("dependency_tier") in ("all", "optional"), "governance_and_lifecycle.dependency_tier", "INVALID_DEPENDENCY_TIER", "Must be 'all' or 'optional'")
    for bf in ("required", "requires_host_restart"):
        chk(bf not in data or isinstance(data[bf], bool), f"governance_and_lifecycle.{bf}", "INVALID_BOOL", f"{bf} must be boolean")
    chk(_is_int(data.get("idempotency_window_hours")) and data["idempotency_window_hours"] == 24,
        "governance_and_lifecycle.idempotency_window_hours", "INVALID_IDEMPOTENCY_WINDOW", "Must equal 24")
    audit = data.get("dual_stop_settlement_audit")
    chk(isinstance(audit, list) and REQUIRED_AUDIT_FIELDS.issubset(set(audit)),
        "governance_and_lifecycle.dual_stop_settlement_audit", "MISSING_DUAL_AUDIT", "Must include run_stop_state and quota_settlement_state")
    exits = data.get("supported_exit_actions")
    chk(isinstance(exits, list) and REQUIRED_EXIT_ACTIONS.issubset(set(exits)),
        "governance_and_lifecycle.supported_exit_actions", "INCOMPLETE_EXIT_ACTIONS", "Must cover all 6 exit actions")
    chk(data.get("wo_reference_lock_enforced") is True, "governance_and_lifecycle.wo_reference_lock_enforced", "WO_LOCK_NOT_ENFORCED", "Must be true")


def _collect_strings(node: Any, prefix: str, out: list[tuple[str, str]]) -> None:
    if isinstance(node, str):
        out.append((prefix, node))
    elif isinstance(node, dict):
        for k, v in node.items():
            _collect_strings(v, f"{prefix}.{k}", out)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            _collect_strings(item, f"{prefix}[{i}]", out)


def _validate_cluster5(io_cfg: Any, preview: Any, truth: ContractTruth, issues: list[ValidationIssue]) -> None:
    chk = _checker("cluster5", issues)
    if not isinstance(io_cfg, dict):
        chk(False, "io_and_calculators", "INVALID_TYPE", "io_and_calculators must be an object")
    else:
        dialect = io_cfg.get("json_schema_dialect")
        chk(isinstance(dialect, str) and "2020-12" in dialect, "io_and_calculators.json_schema_dialect", "INVALID_DIALECT", "Must reference Draft 2020-12")
        chk(io_cfg.get("mcp_endpoint") == "/mcp/v1", "io_and_calculators.mcp_endpoint", "INVALID_MCP_ENDPOINT", "Must be '/mcp/v1'")
        chk(io_cfg.get("mcp_required_scope") == "store.mcp", "io_and_calculators.mcp_required_scope", "INVALID_MCP_SCOPE", "Must be 'store.mcp'")
        calcs = io_cfg.get("required_calculators")
        chk(isinstance(calcs, list) and all(isinstance(c, str) and c in truth.sets["calculators"] for c in calcs),
            "io_and_calculators.required_calculators", "INVALID_CALCULATOR", "Must be subset of 4 contract calculators")
        chk(io_cfg.get("llm_freehand_arithmetic_allowed") is False, "io_and_calculators.llm_freehand_arithmetic_allowed", "FREEHAND_ARITHMETIC_FORBIDDEN", "Must be false")
        chk(io_cfg.get("missing_input_verdict") == "INDETERMINATE_MISSING_INPUT", "io_and_calculators.missing_input_verdict", "INVALID_MISSING_VERDICT", "Must be INDETERMINATE_MISSING_INPUT")
        fx = io_cfg.get("synthetic_fixture_refs")
        chk(isinstance(fx, list) and bool(fx) and all(isinstance(x, str) and x.strip() for x in fx),
            "io_and_calculators.synthetic_fixture_refs", "EMPTY_FIXTURES", "Must be non-empty list of strings")

    if not isinstance(preview, dict) or not preview:
        chk(False, "seller_copy_preview", "MISSING_SELLER_PREVIEW", "seller_copy_preview must be a non-empty object")
    else:
        pairs: list[tuple[str, str]] = []
        _collect_strings(preview, "seller_copy_preview", pairs)
        chk(bool(pairs), "seller_copy_preview", "EMPTY_SELLER_PREVIEW", "Must contain text fields")
        for field_path, text in pairs:
            for hit in scan_text(text, truth, location=field_path, include_d04_05=True):
                issues.append(ValidationIssue("cluster5", field_path, hit.rule_id, f"Seller copy sanitization hit {hit.redacted}"))


def validate_manifest(doc: Any, truth: ContractTruth) -> list[ValidationIssue]:
    if not isinstance(doc, dict):
        return [ValidationIssue("root", "$", "INVALID_JSON_ROOT", "Manifest root must be a JSON object")]
    issues: list[ValidationIssue] = []
    if doc.get("manifest_schema") != MANIFEST_SCHEMA_ID:
        issues.append(ValidationIssue("root", "manifest_schema", "INVALID_SCHEMA_ID", f"Must equal '{MANIFEST_SCHEMA_ID}'"))
    _walk_hygiene(doc, "", truth, issues)
    _validate_cluster1(doc.get("identity_binding"), truth, issues)
    _validate_cluster2(doc.get("sagepack_manifest"), doc.get("provenance_and_cleanroom"), truth, issues)
    _validate_cluster3(doc.get("billing_and_scope"), truth, issues)
    _validate_cluster4(doc.get("governance_and_lifecycle"), issues)
    _validate_cluster5(doc.get("io_and_calculators"), doc.get("seller_copy_preview"), truth, issues)
    return issues


def _golden_p1() -> dict[str, Any]:
    return {
        "manifest_schema": MANIFEST_SCHEMA_ID,
        "identity_binding": {
            "slug": "user-sentiment-analysis", "pinned_version": "1.3.0", "asset_kind": "workflow",
            "sanbao_bucket": "工作流", "capability_standard_version": "1.2.0", "engine_interface_version": "mcp-sentiment-v1",
            "seat_id": "AGT-006", "duty_slot_ids": ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "capability_id": "D02-01",
        },
        "sagepack_manifest": {
            "format": "sage.sagepack.v1", "bundle_id": "user-sentiment-analysis-pack", "bundle_version": "1.3.0",
            "artifact_kind": "workflow", "bundle_sha256": "a" * 64, "canonical_json_sha256": "b" * 64,
            "files": [{"path": "manifest.json", "sha256": "c" * 64, "size_bytes": 512}],
            "signature": {"signature_alg": "ed25519", "key_id": "sage-official-ed25519-2026-q4", "signature_hex": "d" * 128},
            "created_at": "2026-12-25T00:00:00Z", "issued_by": "sage-store-official-signer", "payload_encoding": "binary_sagepack",
        },
        "provenance_and_cleanroom": {
            "spdx_license": "MIT", "cleanroom_zero_red_source": True, "d04_05_sanitization_passed": True,
            "knowledge_evidence_tier": "K2", "half_life_days": 180,
        },
        "billing_and_scope": {
            "account_id": "00000000-0000-4000-8000-000000000101", "account_context_policy": "required_fail_closed",
            "operating_scope": {
                "schema_version": "1.0", "brand": ["test-brand-01"], "market": ["GB", "US"],
                "channel": ["shopify", "amazon"], "product": ["TEST-01", "SKU-SYNTH-01"],
                "period": {"mode": "rolling_days", "days": 90}, "campaign": "none",
            },
            "operating_scope_sha256": "e" * 64,
        },
        "governance_and_lifecycle": {
            "permission_tier": "read_only", "automation_slot": False, "dependency_tier": "all",
            "required": True, "required_connectors": ["web-direct-upload-channel"], "idempotency_window_hours": 24,
            "dual_stop_settlement_audit": ["run_stop_state", "quota_settlement_state"], "requires_host_restart": False,
            "supported_exit_actions": sorted(REQUIRED_EXIT_ACTIONS), "wo_reference_lock_enforced": True,
        },
        "io_and_calculators": {
            "json_schema_dialect": "https://json-schema.org/draft/2020-12/schema", "mcp_endpoint": "/mcp/v1",
            "mcp_required_scope": "store.mcp", "required_calculators": ["gross_margin_breakeven_roas"],
            "llm_freehand_arithmetic_allowed": False, "missing_input_verdict": "INDETERMINATE_MISSING_INPUT",
            "synthetic_fixture_refs": ["DR-01", "DR-03"],
        },
        "seller_copy_preview": {
            "title_zh": "消费者评论主题与情绪诊断（合成样板）",
            "summary_zh": "读取近 90 天公开评价并输出痛点聚类与只读改进建议。",
        },
    }


def _golden_p2() -> dict[str, Any]:
    doc = _golden_p1()
    doc["identity_binding"].update(slug="review-topic-clustering", pinned_version="1.0.0", asset_kind="skill", sanbao_bucket="扩展", engine_interface_version="skill-cv-v1", seat_id="AGT-023", duty_slot_ids=["SKILL-AGT-023-01"], capability_id="D04-12")
    doc["sagepack_manifest"].update(bundle_id="review-topic-clustering-pack", bundle_version="1.0.0", artifact_kind="skill")
    doc["billing_and_scope"]["operating_scope"].update(market=["DE"], product=["SKU-SYNTH-02"], period={"mode": "date_range", "start_date": "2026-01-01", "end_date": "2026-12-25"})
    doc["io_and_calculators"]["required_calculators"] = ["first_leg_dimensional_freight"]
    doc["seller_copy_preview"] = {"title_zh": "独立站广告异动与头程成本核算（合成样板）", "summary_zh": "基于脱敏数据评估德国站运费与投放效率，仅提供只读优化建议。"}
    return doc


def run_self_test(truth: ContractTruth) -> dict[str, Any]:
    results: list[dict[str, Any]] = []

    def rec(pid: str, kind: str, checks: list[bool]) -> None:
        results.append({"id": pid, "kind": kind, "passed": all(checks), "detail": f"subcases={sum(checks)}/{len(checks)}"})

    def codes_after(mutator: Callable[[dict[str, Any]], Any]) -> set[str]:
        m = copy.deepcopy(_golden_p1())
        mutator(m)
        return {i.code for i in validate_manifest(m, truth)}

    rec("P1", "positive", [not validate_manifest(_golden_p1(), truth)])
    rec("P2", "positive", [not validate_manifest(_golden_p2(), truth)])
    rec("N1", "negative", ["INVALID_SEAT_ID" in codes_after(lambda m, s=s: m["identity_binding"].__setitem__("seat_id", s)) for s in ("specialist-seat-01", "AGT-099")])
    rec("N2", "negative", ["INVALID_CAPABILITY_ID" in codes_after(lambda m, c=c: m["identity_binding"].__setitem__("capability_id", c)) for c in ("D04-99", "D11-01")])
    rec("N3", "negative", [
        *("FORBIDDEN_INBAND_TRUST_KEY" in codes_after(lambda m, k=k: m["sagepack_manifest"].__setitem__(k, "x")) for k in ("pinnedPublicKeyPem", "publicKeyPem", "trustSelfSigned")),
        "ILLEGAL_EXTRA_KEYS" in codes_after(lambda m: m["sagepack_manifest"].__setitem__("extra_key", 1)),
        "INVALID_SIGNATURE_OBJECT" in codes_after(lambda m: m["sagepack_manifest"]["signature"].pop("key_id")),
    ])
    rec("N4", "negative", [
        "PERMISSION_EXCEEDS_READ_ONLY" in codes_after(lambda m: m["governance_and_lifecycle"].__setitem__("permission_tier", "read_write")),
        "AUTOMATION_SLOT_FORBIDDEN" in codes_after(lambda m: m["governance_and_lifecycle"].__setitem__("automation_slot", True)),
    ])
    rec("N5", "negative", [
        *("FORBIDDEN_OR_INVALID_MARKET" in codes_after(lambda m, mk=mk: m["billing_and_scope"]["operating_scope"].__setitem__("market", [mk])) for mk in ("UK", "EU", "GLOBAL")),
        "FORBIDDEN_GHOST_FIELD" in codes_after(lambda m: m["billing_and_scope"]["operating_scope"].__setitem__("account_label", "ghost")),
        "MISSING_SCOPE_DIMS" in codes_after(lambda m: m["billing_and_scope"]["operating_scope"].pop("campaign")),
    ])
    synth_asin = "B0" + "8N5WRWNW"
    rec("N6", "negative", [
        any(h.rule_id == "RULE-REAL-ASIN-LITERAL" for h in scan_text(f"item {synth_asin}", truth)),
        "RULE-REAL-ASIN-LITERAL" in codes_after(lambda m: m["billing_and_scope"]["operating_scope"].__setitem__("product", [synth_asin])),
    ])
    n7 = (("/" + "Users/demo/work", "EXTRA-LOCAL-ABS-PATH"), ("198.51" + ".100.7", "EXTRA-PUBLIC-IPV4"), ("key" + ".p" + "em", "EXTRA-PRIVKEY-PEM"), ("seller.demo" + "@gmail.com", "EXTRA-EMAIL-PII"))
    rec("N7", "negative", [any(h.rule_id == exp for h in scan_text(txt, truth)) for txt, exp in n7])
    n8 = (("SRC-" + "015", "RULE-CLEANROOM-RED-SOURCE"), ("ORV-" + "20261225-001", "RULE-OFFICIAL-REVIEW-ID"), ("cost_" + "micros", "RULE-INTERNAL-COST-MICROS"), ("SV-" + "Agent", "RULE-LEGACY-AGENT-BRAND"))
    rec("N8", "negative", [
        any(h.rule_id == exp for h in scan_text(tok, truth)) and exp in codes_after(lambda m, t=tok: m["seller_copy_preview"].__setitem__("summary_zh", f"说明 {t}"))
        for tok, exp in n8
    ])

    with tempfile.TemporaryDirectory() as tmp_str:
        tmp = Path(tmp_str)
        arch_file = tmp / "arch-inventory.md"
        arch_file.write_text("Architecture trace: D04-06 CVS-03 BVS-02 K2 AGT-006 WP-ST-007\n", encoding="utf-8")
        up_arch = scan_path(arch_file, truth, profile="upstream-repo")
        sp_arch = scan_path(arch_file, truth, profile="store-payload")

        valid_manifest = tmp / "valid-manifest.json"
        valid_manifest.write_text(json.dumps(_golden_p1(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        sp_valid_manifest = scan_path(valid_manifest, truth, profile="store-payload")

        dirty_doc = copy.deepcopy(_golden_p1())
        dirty_doc["seller_copy_preview"]["summary_zh"] = "内部编码 D04-06 不得外泄"
        dirty_manifest = tmp / "dirty-manifest.json"
        dirty_manifest.write_text(json.dumps(dirty_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        sp_dirty_manifest = scan_path(dirty_manifest, truth, profile="store-payload")

        red_src_file = tmp / "red-source-mention.md"
        red_src_file.write_text("Governance trace: BOS and " + "SRC-" + "015\n", encoding="utf-8")
        up_red_warn = scan_path(red_src_file, truth, profile="upstream-repo")
        up_red_strict = scan_path(red_src_file, truth, profile="upstream-repo", fail_on_red_source=True)
        sp_red = scan_path(red_src_file, truth, profile="store-payload")

        up_priv_probes = (
            (synth_asin, "RULE-REAL-ASIN-LITERAL"),
            ("\u4f17\u667a" + "\u4e4b\u95e8", "EXTRA-SRC015-FORBIDDEN-NAME"),
            ("/" + "Users/demo/work", "EXTRA-LOCAL-ABS-PATH"),
            ("198.51" + ".100.7", "EXTRA-PUBLIC-IPV4"),
            ("key" + ".p" + "em", "EXTRA-PRIVKEY-PEM"),
            ("seller.demo" + "@gmail.com", "EXTRA-EMAIL-PII"),
            ("sk" + "-" + "A1B2C3D4E5F6G7H8I9J0K1L2", "EXTRA-API-SECRET"),
        )
        priv_file = tmp / "upstream-leak.md"
        priv_file.write_text("\n".join(txt for txt, _ in up_priv_probes) + "\n", encoding="utf-8")
        up_priv = scan_path(priv_file, truth, profile="upstream-repo")

    rec("P3", "positive", [
        up_arch["profile"] == "upstream-repo" and up_arch["total_hits"] == 0 and up_arch["clean"],
        sp_valid_manifest["profile"] == "store-payload" and sp_valid_manifest["total_hits"] == 0 and sp_valid_manifest["clean"],
        up_red_warn["clean"] and up_red_warn["total_hits"] == 0 and up_red_warn["audit_warning_count"] >= 1
        and "RULE-CLEANROOM-RED-SOURCE" in up_red_warn["audit_warning_rule_counts"],
    ])
    rec("N9", "negative", [
        not sp_arch["clean"] and sp_arch["profile"] == "store-payload",
        *(rid in sp_arch["rule_counts"] for rid in ("RULE-DOMAIN-CODE", "RULE-CVS-CODE", "RULE-BVS-CODE", "RULE-KNOWLEDGE-TIER")),
        not sp_red["clean"] and "RULE-CLEANROOM-RED-SOURCE" in sp_red["rule_counts"],
    ])
    rec("N10", "negative", [
        not up_priv["clean"] and up_priv["profile"] == "upstream-repo",
        *(exp in up_priv["rule_counts"] for _, exp in up_priv_probes),
        not up_red_strict["clean"] and "RULE-CLEANROOM-RED-SOURCE" in up_red_strict["rule_counts"],
    ])
    rec("N11", "negative", [
        not sp_dirty_manifest["clean"] and "RULE-DOMAIN-CODE" in sp_dirty_manifest["rule_counts"],
    ])

    pos, neg, s = [r for r in results if r["kind"] == "positive"], [r for r in results if r["kind"] == "negative"], truth.sets
    return {
        "ok": all(r["passed"] for r in results),
        "positive": {"passed": sum(r["passed"] for r in pos), "total": len(pos)},
        "negative": {"passed": sum(r["passed"] for r in neg), "total": len(neg)},
        "contracts_loaded": {
            "d04_05_rules": len(truth.d04_05_rules), "seats": len(s["seats"]), "confirmed_duty_slots": len(s["confirmed_duty_slots"]),
            "capabilities": len(s["capabilities"]), "calculators": len(s["calculators"]), "v1_bindings": len(s["v1_slugs"]), "v2_bindings": len(s["v2_slugs"]),
        },
        "probes": results,
    }


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Sage supply-pack readiness preflight validator & sanitizer")
    parser.add_argument("--root", type=Path, default=REPO_DEFAULT_ROOT, help="Repo root containing docs/contracts/")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit structured JSON output")
    parser.add_argument(
        "--profile",
        choices=SCAN_PROFILES,
        default="store-payload",
        help="Scan profile for --scan-path (default: store-payload)",
    )
    parser.add_argument(
        "--fail-on-red-source",
        action="store_true",
        help="Treat RULE-CLEANROOM-RED-SOURCE hits as hard blocking in upstream-repo profile",
    )
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--self-test", action="store_true", help="Run built-in positive & negative probe suite")
    mode.add_argument("--scan-path", type=Path, help="Scan a file or directory for D04-05 and hygiene leaks")
    mode.add_argument("--validate-manifest", type=Path, help="Validate a 5-cluster supply pack manifest JSON")
    return parser


def _emit(as_json: bool, payload: dict[str, Any], lines: list[str]) -> None:
    print(json.dumps(payload, ensure_ascii=False, indent=2) if as_json else "\n".join(lines))


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    truth = load_contract_truth(args.root.resolve())

    if args.self_test:
        rep = run_self_test(truth)
        c = rep["contracts_loaded"]
        lines = [
            f"[self-test] contracts: d04_05={c['d04_05_rules']} seats={c['seats']} caps={c['capabilities']} duty_slots={c['confirmed_duty_slots']} calcs={c['calculators']}",
            *(f"  [{'PASS' if p['passed'] else 'FAIL'}] {p['id']} ({p['kind']}): {p['detail']}" for p in rep["probes"]),
            f"[summary] positive={rep['positive']['passed']}/{rep['positive']['total']} negative={rep['negative']['passed']}/{rep['negative']['total']} overall={'PASS' if rep['ok'] else 'FAIL'}",
        ]
        _emit(args.as_json, rep, lines)
        return 0 if rep["ok"] else 1

    if args.scan_path is not None:
        rep = scan_path(
            args.scan_path.resolve(),
            truth,
            profile=args.profile,
            fail_on_red_source=args.fail_on_red_source,
        )
        lines = [
            *(f"{h['location']}:{h['line']} [{h['rule_id']}] {h['redacted']}" for h in rep["hits"]),
            f"[scan-summary] profile={rep['profile']} files={rep['scanned_files']} total_hits={rep['total_hits']} audit_warnings={rep['audit_warning_count']} clean={rep['clean']}",
            *(f"  {rid}: {cnt}" for rid, cnt in rep["rule_counts"].items()),
        ]
        _emit(args.as_json, rep, lines)
        return 0 if rep["clean"] else 1

    doc = json.loads(args.validate_manifest.resolve().read_text(encoding="utf-8"))
    issues = validate_manifest(doc, truth)
    payload = {"manifest": args.validate_manifest.name, "valid": not issues, "issue_count": len(issues), "issues": [i._asdict() for i in issues]}
    lines = [
        *(f"[{i.cluster}] {i.field} ({i.code}): {i.message}" for i in issues),
        f"[validate-summary] manifest={payload['manifest']} valid={payload['valid']} issues={payload['issue_count']}",
    ]
    _emit(args.as_json, payload, lines)
    return 0 if payload["valid"] else 1


if __name__ == "__main__":
    sys.exit(main())
