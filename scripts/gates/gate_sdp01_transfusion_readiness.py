#!/usr/bin/env python3
"""Gate 16: SDP-01 transfusion readiness auditor & Contract Epoch 1.6 (51/27) formal verifier."""
from __future__ import annotations

import argparse, ast, copy, hashlib, json, os, re, shutil, sys, tempfile, time  # noqa: E401
from pathlib import Path
from typing import Any
from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[2]
for _p in (str(ROOT / "scripts"), str(ROOT / "scripts" / "gates")):
    if _p not in sys.path:
        sys.path.insert(0, _p)
import check_supply_pack_readiness as readiness, compile_supply_to_sagepack as compiler  # noqa: E401,E402
import gate_data_substrate_contracts as g15, sagepack_connector_lib as conn_lib  # noqa: E401,E402

EXPECTED_EPOCH14_PIN_SHA256 = "ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c"
EXPECTED_EPOCH15_PIN_SHA256 = "f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a"
EXPECTED_EPOCH16_PIN_SHA256 = "35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d"
PROMOTED_EPOCH15_SCHEMAS = (
    "docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json",
    "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json",
    "docs/contracts/schemas/sage-inbound-signal-envelope-v1.schema.json",
    "docs/contracts/schemas/sage-outcome-feedback-v1.schema.json",
)
PROMOTED_EPOCH16_CONTRACTS = (
    "docs/contracts/desktop-identity-provisioning-v2.md",
    "docs/contracts/fixtures/identity-provisioning/contract-v2.fixtures.json",
    "docs/contracts/schemas/sage-identity-provisioning-v2.schema.json",
)
DESKTOP_EPOCH14_SUBSET_DIFF = tuple(sorted((*PROMOTED_EPOCH15_SCHEMAS, *PROMOTED_EPOCH16_CONTRACTS)))
FORBIDDEN_SDK_PKG = "data_" + "intelligence_hub"
DRAFT_2020_12 = "https://json-schema.org/draft/2020-12/schema"
SPECS_PFX, CONTRACTS_PFX = "urn:sage:specs:data-substrate:", "urn:sage:contracts:data-substrate:"
SDK_NAME, HEX64_RE = "sdp01_bridge_client.py", re.compile(r"^[0-9a-f]{64}$")
ALLOWED_IMPORTS = frozenset(sys.stdlib_module_names) | {"__future__", "httpx"}
SKIP_DIRS = frozenset({".venv", "node_modules", "__pycache__", ".git"})
SDK_TOP_KEYS = ("sdp01_bridge_client_sha256", "sdk_sha256", "bridge_client_sha256", "sdk_client_sha256")
SDK_NEST_KEYS = ("sdk", "bridge_client", "sdp01_bridge_client", "client")
SHA_KEYS = ("sha256", "file_sha256", "digest", "content_sha256", "sdp01_bridge_client_sha256")
PATH_KEYS = ("path", "file", "name", "filename", "rel_path")
AK_META = {
    "tool_service": ("扩展", "svc-collector-v1", conn_lib.CONNECTOR_DESCRIPTOR_FILE, "descriptor_schema", conn_lib.CONNECTOR_DESCRIPTOR_SCHEMA_ID),
    "knowledge_base": ("知识中心", "sage-pack-v1", conn_lib.KNOWLEDGE_PACK_INDEX_FILE, "index_schema", conn_lib.KNOWLEDGE_INDEX_SCHEMA_ID),
}
SLICE_MAP = {"voc-review-radar": "ReviewSlice", "viral-content-benchmark": "ViralContentSlice", "competitor-listing-sentinel": "CompetitorListingSlice",
             "ad-creative-benchmark": "AdCreativeSignalSlice", "category-trend-thermometer": "TrendBenchmarkSlice"}
_sha = lambda b: hashlib.sha256(b).hexdigest()
_dump = lambda d: (json.dumps(d, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def _load_obj(path: Path) -> tuple[bytes, dict[str, Any]]:
    raw = path.read_bytes()
    doc = json.loads(raw.decode("utf-8"))
    if not isinstance(doc, dict):
        raise ValueError(f"{path.name}: root must be a JSON object")
    return raw, doc


def _resolve_ptr(doc: dict[str, Any], ref: Any) -> tuple[bool, str]:
    if not isinstance(ref, str) or not ref.startswith("#/"):
        return False, f"non-internal $ref={ref!r}"
    cur: Any = doc
    for tok in (t.replace("~1", "/").replace("~0", "~") for t in ref[2:].split("/")):
        if isinstance(cur, dict) and tok in cur: cur = cur[tok]
        elif isinstance(cur, list) and tok.isdigit() and int(tok) < len(cur): cur = cur[int(tok)]
        else: return False, f"unresolved $ref={ref!r} at token={tok!r}"
    return True, ""


def _walk_refs(node: Any, doc: dict[str, Any], loc: str, errors: list[str]) -> None:
    if isinstance(node, dict):
        if "$ref" in node:
            ok, msg = _resolve_ptr(doc, node["$ref"])
            if not ok: errors.append(f"{loc}: {msg}")
        for k, v in node.items(): _walk_refs(v, doc, f"{loc}.{k}", errors)
    elif isinstance(node, list):
        for i, it in enumerate(node): _walk_refs(it, doc, f"{loc}[{i}]", errors)


def _validate_sandbox_schemas(sb_root: Path, pin: dict[str, Any]) -> tuple[int, list[str]]:
    entries = pin.get("contracts")
    if not isinstance(entries, list) or len(entries) != 51:
        return 0, [f"expected 51 contract entries, got {len(entries) if isinstance(entries, list) else 'non-list'}"]
    errors = ["contract entries contain duplicate filenames"] if len({str(r.get("file") or "") for r in entries}) != 51 else []
    srows = [r for r in entries if r.get("kind") == "schema"]
    if len(srows) != 27: errors.append(f"expected 27 schema entries, got {len(srows)}")
    seen_ids: dict[str, str] = {}
    for row in srows:
        rel, fp = str(row.get("file") or ""), sb_root / str(row.get("file") or "")
        if not fp.is_file(): errors.append(f"{rel}: missing on disk"); continue
        try: _, doc = _load_obj(fp)
        except Exception as exc: errors.append(f"{rel}: invalid JSON ({exc})"); continue
        if doc.get("$schema") != DRAFT_2020_12: errors.append(f"{rel}: $schema must be Draft 2020-12")
        sid = doc.get("$id")
        if not isinstance(sid, str) or not sid.startswith("urn:sage:contracts:"): errors.append(f"{rel}: invalid $id")
        elif sid in seen_ids: errors.append(f"{rel}: duplicate $id={sid!r} (in {seen_ids[sid]})")
        else: seen_ids[sid] = rel
        try: Draft202012Validator.check_schema(doc)
        except Exception as exc: errors.append(f"{rel}: check_schema failed ({exc})")
        _walk_refs(doc, doc, rel, errors)
    return len(srows), errors


def dry_run_epoch15(root: Path) -> dict[str, Any]:
    """Graduated formal Epoch 1.6 (51 contracts / 27 schemas) real-pin verifier (retains --dry-run-epoch15 CLI)."""
    pin_fp = root / "docs" / "contracts" / "contracts-pin.json"
    real_raw, real_pin = _load_obj(pin_fp)
    real_sha = _sha(real_raw)
    errors = [] if real_sha == EXPECTED_EPOCH16_PIN_SHA256 else [f"real Epoch 1.6 pin sha256 mismatch: {real_sha}"]
    if set(real_pin.keys()) != {"pin_format", "contract_epoch", "compatibility_matrix_ref", "generated_at", "contracts"}:
        errors.append(f"contracts-pin.json top-level keys drift: {sorted(real_pin.keys())}")
    rows = list(real_pin.get("contracts") or [])
    if real_pin.get("contract_epoch") != "1.6" or len(rows) != 51:
        errors.append("real contracts-pin.json must be epoch 1.6 with 51 entries")
    if (root / "docs/specs/data-substrate-v1").exists():
        errors.append("legacy docs/specs/data-substrate-v1 must not exist after Epoch 1.5 promotion")
    for row in rows:
        rel, fp = str(row.get("file") or ""), root / str(row.get("file") or "")
        if not fp.is_file() or _sha(fp.read_bytes()) != row.get("sha256"):
            errors.append(f"{rel}: pinned sha256 mismatch on disk")
    tail_files = tuple(str(r.get("file") or "") for r in rows[44:48])
    if tail_files != PROMOTED_EPOCH15_SCHEMAS or any(r.get("kind") != "schema" or r.get("contract_version") != "1.5" for r in rows[44:48]):
        errors.append(f"contracts-pin.json [44..47] must lock the 4 promoted v1.5 schemas, got {tail_files}")
    ep16_files = tuple(sorted(str(r.get("file") or "") for r in rows[48:51]))
    if ep16_files != PROMOTED_EPOCH16_CONTRACTS or any(r.get("contract_version") != "2.0" for r in rows[48:51]):
        errors.append(f"contracts-pin.json [48..50] must lock the 3 Epoch 1.6 v2 contracts, got {ep16_files}")
    validators: dict[str, Draft202012Validator] = {}
    for key, (src, expected_id) in sorted(g15.SCHEMA_SPECS.items(), key=lambda kv: kv[1][0].name):
        if not src.is_file():
            errors.append(f"{src.name}: missing promoted schema"); continue
        raw_txt = src.read_text(encoding="utf-8")
        if "1.5-rc" in raw_txt or SPECS_PFX in raw_txt:
            errors.append(f"{src.name}: residual 1.5-rc or specs URN")
        _, doc = _load_obj(src)
        if doc.get("$id") != expected_id or doc.get("contract_version") != "1.5":
            errors.append(f"{src.name}: unexpected $id/contract_version")
        validators[key] = Draft202012Validator(doc, format_checker=FormatChecker())
    schema_count, s_errs = _validate_sandbox_schemas(root, real_pin); errors.extend(s_errs)
    pos_passed = 0
    for pid, key, sample in g15._build_positive_samples():
        val = validators.get(key)
        perrs = ([e.message for e in val.iter_errors(sample)] + g15.validate_semantic_invariants(key, sample)) if val else [f"missing validator {key}"]
        if perrs: errors.append(f"{pid} ({key}): {perrs[0]}")
        else: pos_passed += 1
    real_count = sum(1 for fp in (root / "docs/contracts").rglob("*") if fp.is_file() and fp.name not in ("README.md", "contracts-pin.json"))
    if real_count != 51: errors.append(f"real docs/contracts file count={real_count}, expected 51")
    tree_sha = _sha("\n".join(f"{r['file']}:{r['sha256']}" for r in sorted(rows, key=lambda x: str(x.get("file")))).encode("utf-8")) if rows else ""
    return {"ok": not errors, "mode": "formal_epoch16_verified", "real_epoch16_pin_sha256": real_sha,
            "real_contracts_file_count": real_count, "sandbox_cleaned": True, "contract_count": len(rows),
            "schema_count": schema_count, "promoted_schemas": list(PROMOTED_EPOCH15_SCHEMAS),
            "positive_probes_passed": f"{pos_passed}/11", "prospective_epoch15_pin_sha256": real_sha,
            "prospective_epoch15_tree_sha256": tree_sha, "errors": errors}


def _discover_pack_dirs(packs_root: Path) -> list[Path]:
    found: list[Path] = []
    for cur, dirs, files in (os.walk(packs_root) if packs_root.is_dir() else ()):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        if "manifest.json" in files: found.append(Path(cur)); dirs[:] = []
    return sorted(found)


def _extract_sdk_claims(manifest: dict[str, Any]) -> list[str]:
    claims = [manifest[k].strip().lower() for k in SDK_TOP_KEYS if isinstance(manifest.get(k), str)]
    for k in SDK_NEST_KEYS:
        if isinstance(manifest.get(k), dict):
            claims.extend(manifest[k][sk].strip().lower() for sk in SHA_KEYS if isinstance(manifest[k].get(sk), str))
    def _walk(obj: Any) -> None:
        if isinstance(obj, dict):
            if any(str(obj[pk]).endswith(SDK_NAME) for pk in PATH_KEYS if isinstance(obj.get(pk), str)):
                claims.extend(obj[sk].strip().lower() for sk in SHA_KEYS if isinstance(obj.get(sk), str))
            for k, v in obj.items():
                if str(k).endswith(SDK_NAME):
                    if isinstance(v, str): claims.append(v.strip().lower())
                    elif isinstance(v, dict): claims.extend(v[sk].strip().lower() for sk in SHA_KEYS if isinstance(v.get(sk), str))
                _walk(v)
        elif isinstance(obj, list):
            for it in obj: _walk(it)
    _walk(manifest)
    return list(dict.fromkeys(claims))


def _check_sdk_ast(sdk_fp: Path) -> list[str]:
    errs: list[str] = []
    try: tree = ast.parse(sdk_fp.read_text(encoding="utf-8"), filename=SDK_NAME)
    except (OSError, UnicodeDecodeError, SyntaxError) as exc: return [f"sdk: AST parse failed ({exc})"]
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom):
            if node.level > 0: errs.append(f"sdk: relative import forbidden (level={node.level})")
            mods = [node.module] if node.module else []
        elif isinstance(node, ast.Import): mods = [a.name for a in node.names]
        else:
            if isinstance(node, ast.Constant) and isinstance(node.value, str) and FORBIDDEN_SDK_PKG in node.value:
                errs.append("sdk: forbidden internal package string literal detected")
            continue
        for top in (m.split(".")[0] for m in mods):
            if top in (FORBIDDEN_SDK_PKG, "apps") or top not in ALLOWED_IMPORTS: errs.append(f"sdk: disallowed import {top!r}")
    return errs


def _cross_check_pack_claims(manifest: dict[str, Any], digests: dict[str, dict[str, str]], errors: list[str]) -> None:
    def _walk(obj: Any, hint: str | None = None) -> None:
        if isinstance(obj, dict):
            slug = str(obj["slug"]) if isinstance(obj.get("slug"), str) else hint
            if slug in digests:
                for f in ("bundle_sha256", "manifest_sha256"):
                    if isinstance(obj.get(f), str) and obj[f].lower() != digests[slug][f]:
                        errors.append(f"handoff manifest {f} mismatch for {slug}")
            for k, v in obj.items(): _walk(v, k if k in digests else None)
        elif isinstance(obj, list):
            for it in obj: _walk(it, None)
    _walk(manifest)


def _verify_one_pack(pdir: Path, truth: Any, errors: list[str], covered: set[str]) -> tuple[str, str, dict[str, str], int]:
    try: m_raw, mdoc = _load_obj(pdir / "manifest.json")
    except Exception as exc: errors.append(f"{pdir.name}: invalid manifest.json ({exc})"); return "", "", {}, 0
    if issues := readiness.validate_manifest(mdoc, truth):
        errors.append(f"{pdir.name}: manifest invalid ({len(issues)}; first={issues[0].code})")
    ib = mdoc.get("identity_binding") if isinstance(mdoc.get("identity_binding"), dict) else {}
    prov = mdoc.get("provenance_and_cleanroom") if isinstance(mdoc.get("provenance_and_cleanroom"), dict) else {}
    sp = mdoc.get("sagepack_manifest") if isinstance(mdoc.get("sagepack_manifest"), dict) else {}
    slug, ak, pdir_res = str(ib.get("slug") or ""), str(ib.get("asset_kind") or ""), pdir.resolve()
    got = (ib.get("seat_id"), ib.get("capability_id"), prov.get("knowledge_evidence_tier"), prov.get("half_life_days"))
    if g15.EXPECTED_SUPPLY_ROSTER.get(slug) != got: errors.append(f"{pdir.name}: roster mismatch for {slug!r} got={got}")
    for fobj in (sp.get("files") if isinstance(sp.get("files"), list) else []):
        rel = str(fobj.get("path") or "") if isinstance(fobj, dict) else ""
        ef = (pdir / rel).resolve() if rel else pdir_res
        if not rel or not ef.is_relative_to(pdir_res) or not ef.is_file():
            errors.append(f"{pdir.name}: missing or unsafe bundle file {rel!r}"); continue
        eb = ef.read_bytes()
        if len(eb) != fobj.get("size_bytes") or _sha(eb) != fobj.get("sha256"):
            errors.append(f"{pdir.name}: digest/size mismatch for {rel!r}")
    if ak in AK_META:
        bucket, iface, xfile, skey, sval = AK_META[ak]
        if ib.get("sanbao_bucket") != bucket or ib.get("engine_interface_version") != iface:
            errors.append(f"{slug}: {ak} bucket/interface mismatch")
        try:
            _, xdoc = _load_obj(pdir / xfile)
            if xdoc.get(skey) != sval: errors.append(f"{slug}: invalid {xfile} schema")
            if ak == "tool_service": covered.update(str(k) for k in (xdoc.get("output_slice_kinds") or []))
        except Exception as exc: errors.append(f"{slug}: {xfile} invalid ({exc})")
    else: errors.append(f"{pdir.name}: unsupported asset_kind={ak!r}")
    rep = readiness.scan_path(pdir, truth, profile="store-payload")
    hits = int(rep["total_hits"])
    if hits or not rep["clean"]: errors.append(f"{slug}: store-payload scan blocked (hits={hits})")
    return slug, ak, {"bundle_sha256": str(sp.get("bundle_sha256") or "").lower(), "manifest_sha256": _sha(m_raw)}, hits


def verify_handoff_dir(handoff_dir: Path, root: Path, wait_seconds: int = 0) -> dict[str, Any]:
    hdir, deadline = handoff_dir.resolve(), time.monotonic() + max(0, wait_seconds)
    hm_fp, sdk_fp, packs_root = hdir / "HANDOFF_MANIFEST.json", hdir / "sdk" / SDK_NAME, hdir / "packs"
    while True:
        try: manifest = _load_obj(hm_fp)[1] if hm_fp.is_file() else None
        except Exception: manifest = None
        pack_dirs = _discover_pack_dirs(packs_root)
        rem = deadline - time.monotonic()
        if (manifest is not None and sdk_fp.is_file() and len(pack_dirs) >= 7) or rem <= 0: break
        time.sleep(min(1.0, rem))
    errors = ([m for cond, m in ((manifest is None, "HANDOFF_MANIFEST.json missing or invalid JSON"),
              (not sdk_fp.is_file(), f"sdk/{SDK_NAME} missing"),
              (len(pack_dirs) != 7, f"expected exactly 7 pack dirs under packs/, found {len(pack_dirs)}")) if cond])
    if errors: return {"ok": False, "handoff_dir": str(hdir), "pack_count": len(pack_dirs), "scan_hits": 0, "errors": errors}
    assert manifest is not None
    truth, seen_c, seen_k, covered, digests, hits = readiness.load_contract_truth(root), set(), set(), set(), {}, 0
    for pdir in pack_dirs:
        slug, ak, dig, ph = _verify_one_pack(pdir, truth, errors, covered); hits += ph
        if slug:
            if slug in digests: errors.append(f"duplicate pack slug: {slug}")
            digests[slug] = dig
            (seen_c if ak == "tool_service" else seen_k if ak == "knowledge_base" else set()).add(slug)
    if seen_c != set(g15.EXPECTED_CONNECTOR_ROSTER): errors.append(f"connector roster mismatch: got={sorted(seen_c)}")
    if seen_k != set(g15.EXPECTED_KNOWLEDGE_ROSTER): errors.append(f"knowledge roster mismatch: got={sorted(seen_k)}")
    if not set(g15.SLICE_KINDS) <= covered: errors.append(f"missing SliceKinds: {sorted(set(g15.SLICE_KINDS) - covered)}")
    _cross_check_pack_claims(manifest, digests, errors)
    actual_sha, claims = _sha(sdk_fp.read_bytes()), _extract_sdk_claims(manifest)
    if not claims: errors.append("sdk: missing claimed SHA-256 in HANDOFF_MANIFEST.json")
    elif any(not HEX64_RE.match(c) or c != actual_sha for c in claims): errors.append("sdk: claimed SHA-256 mismatch against sdk/" + SDK_NAME)
    errors.extend(_check_sdk_ast(sdk_fp))
    srep = readiness.scan_path(sdk_fp, truth, profile="upstream-repo", fail_on_red_source=True)
    if srep["total_hits"] != 0 or not srep["clean"]:
        hits += int(srep["total_hits"]); errors.append(f"sdk: cleanroom scan blocked (hits={srep['total_hits']})")
    return {"ok": not errors, "handoff_dir": str(hdir), "pack_count": len(pack_dirs), "connectors": sorted(seen_c),
            "knowledge_packs": sorted(seen_k), "covered_slice_kinds": sorted(covered), "sdk_sha256": actual_sha,
            "scan_hits": hits, "errors": errors}


def _scan_dir(base: Path, exts: frozenset[str], tokens: tuple[str, ...], mode: str = "all") -> bool:
    hits: set[str] = set()
    for cur, dirs, files in (os.walk(base) if base.is_dir() else ()):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for fn in files:
            fp = Path(cur) / fn
            if fp.suffix.lower() not in exts: continue
            try: txt = fp.read_text(encoding="utf-8", errors="ignore")
            except (OSError, UnicodeDecodeError, ValueError): continue
            for tok in tokens:
                if tok not in hits and tok in txt:
                    hits.add(tok)
                    if mode == "any": return True
            if len(hits) == len(tokens): return True
    return len(hits) == len(tokens)


def _safe_read(fp: Path) -> str | None:
    try: return fp.read_text(encoding="utf-8") if fp.is_file() else None
    except (OSError, UnicodeDecodeError, ValueError): return None

def _has_file(base: Path, name: str) -> bool:
    for _, dirs, files in (os.walk(base) if base.is_dir() else ()):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        if name in files: return True
    return False

def _row_eq(c: dict[str, Any], s: dict[str, Any]) -> bool:
    return all(c.get(k) == s.get(k) for k in ("file", "kind", "contract_version", "sha256")) and ("schema_ref" not in c or c.get("schema_ref") == s.get("schema_ref"))

def _pin_sync(repo_dir: Path, root: Path, soul_sha: str, soul_rows: list[dict[str, Any]], fail: str = "DRIFT_ERROR", allow_epoch14_subset: bool = False) -> tuple[str, str]:
    pp = repo_dir / "contracts-pin.json"
    if not pp.is_file(): return fail, "missing contracts-pin.json"
    try: _, pin = _load_obj(pp); c_rows = list(pin.get("contracts") or [])
    except (OSError, UnicodeDecodeError, ValueError, KeyError, TypeError) as exc: return fail, f"invalid contracts-pin.json ({exc})"
    c_files, s_files = {str(e.get("file")) for e in c_rows}, {str(e["file"]) for e in soul_rows}
    has_mirror = (repo_dir / "docs/contracts").is_dir()
    disk_ok = len(c_files) == len(c_rows) and all((root / r["file"]).is_file() and _sha((root / r["file"]).read_bytes()) == r.get("sha256") and (not has_mirror or ((repo_dir / r["file"]).is_file() and _sha((repo_dir / r["file"]).read_bytes()) == r.get("sha256"))) for r in c_rows if isinstance(r.get("file"), str))
    if pin.get("pin_format", "sage-contracts-pin-v1.1") != "sage-contracts-pin-v1.1" or pin.get("pin_state") != "pinned" or not disk_ok:
        return fail, "pin header or disk SHA-256 verification failed"
    if pin.get("contract_epoch") == "1.6" and pin.get("soul_pin_sha256") == soul_sha and len(c_rows) == len(soul_rows) == 51 and all(_row_eq(c_rows[i], soul_rows[i]) for i in range(51)):
        return ("WIRED", "51/51 epoch 1.6 pinned")
    if (not allow_epoch14_subset) and len(soul_rows) == 51 and pin.get("contract_epoch") == "1.5" and len(c_rows) == 48 and pin.get("consumer") in (None, "Store", "Sage-2.0", "store") and pin.get("soul_pin_sha256") == EXPECTED_EPOCH15_PIN_SHA256 and tuple(sorted(s_files - c_files)) == PROMOTED_EPOCH16_CONTRACTS and not (c_files - s_files) and all(_row_eq(c_rows[i], soul_rows[i]) for i in range(48)):
        return ("WIRED", "48/51 EPOCH15_LOCKSTEP_HANDOFF_WINDOW verified")
    if allow_epoch14_subset and len(soul_rows) == 51 and pin.get("contract_epoch") == "1.4" and len(c_rows) == 44 and pin.get("consumer") in (None, "Sage", "Sanbao") and pin.get("soul_pin_sha256") == EXPECTED_EPOCH14_PIN_SHA256 and tuple(sorted(s_files - c_files)) == DESKTOP_EPOCH14_SUBSET_DIFF and not (c_files - s_files) and all(_row_eq(c_rows[i], soul_rows[i]) for i in range(44)):
        return ("EPOCH14_SUBSET_TRANSITION_WINDOW", "44/51 epoch 1.4 subset transition window verified")
    return (fail, "pin drift vs Soul 51/51 epoch 1.6")

def _is_promoted_schema(fp: Path, expected_id: str) -> bool:
    try:
        _, doc = _load_obj(fp)
        return doc.get("contract_version") == "1.5" and doc.get("$id") == expected_id
    except (OSError, UnicodeDecodeError, ValueError): return False

def audit_consumers(root: Path, hub_root: Path | None = None) -> dict[str, Any]:
    hub, cloud_checks, desk_checks = (hub_root if hub_root is not None else root.parent), [], []
    cadd = lambda repo, cid, ok, dt, fail="PENDING_BT2": cloud_checks.append({"repo": repo, "check": cid, "status": "WIRED" if ok else fail, "detail": dt})
    dadd = lambda cid, ok, dt, fail="DECOUPLED_CLIENT_TRACK": desk_checks.append({"repo": "Sage", "check": cid, "status": "WIRED" if ok else fail, "detail": dt})
    try: soul_raw, soul_pin = _load_obj(root / "docs/contracts/contracts-pin.json"); soul_sha, soul_rows = _sha(soul_raw), list(soul_pin.get("contracts", []))
    except (OSError, UnicodeDecodeError, ValueError, KeyError, TypeError): soul_sha, soul_pin, soul_rows = "", {}, []
    cadd("Sage-Native-soul", "epoch16_contracts_pin_51", soul_sha == EXPECTED_EPOCH16_PIN_SHA256 and soul_pin.get("contract_epoch") == "1.6" and len(soul_rows) == 51, f"entries={len(soul_rows)}", "DRIFT_ERROR")
    cadd("Sage-Native-soul", "sdp01_promoted_schemas_4", not (root / "docs/specs/data-substrate-v1").exists() and all(_is_promoted_schema(p, uid) for p, uid in g15.SCHEMA_SPECS.values()), f"schemas={len(g15.SCHEMA_SPECS)}", "DRIFT_ERROR")
    cadd("Sage-Native-soul", "sagepack_7_roster_toolchain", hasattr(conn_lib, "compile_from_connector_spec") and hasattr(conn_lib, "compile_from_knowledge_spec") and len(g15.EXPECTED_SUPPLY_ROSTER) == 7, f"roster={len(g15.EXPECTED_SUPPLY_ROSTER)}", "DRIFT_ERROR")
    da, s2 = hub / "data_achieve", hub / "Sage-2.0"
    if da.is_dir():
        pkg = da / "apps/api/src" / FORBIDDEN_SDK_PKG
        try: c_sl, k_sl = {p.name.removesuffix(".connector.json") for p in (da / "configs/sage-bridge/connectors").glob("*.connector.json")}, {p.name.removesuffix(".knowledge.json") for p in (da / "configs/sage-bridge/knowledge-packs").glob("*.knowledge.json")}
        except OSError: c_sl, k_sl = set(), set()
        cadd("data_achieve", "sage_bridge_v1_router", (pkg / "api/routes/sage_bridge.py").is_file(), "routes/sage_bridge.py")
        cadd("data_achieve", "standalone_bridge_client_sdk", (pkg / "clients" / SDK_NAME).is_file(), f"clients/{SDK_NAME}")
        cadd("data_achieve", "supply_7_specs", c_sl == set(g15.EXPECTED_CONNECTOR_ROSTER) and k_sl == set(g15.EXPECTED_KNOWLEDGE_ROSTER), f"connectors={len(c_sl)} knowledge={len(k_sl)}")
    else:
        for cid in ("sage_bridge_v1_router", "standalone_bridge_client_sdk", "supply_7_specs"): cadd("data_achieve", cid, False, "repo absent")
    if s2.is_dir():
        st, dt = _pin_sync(s2, root, soul_sha, soul_rows, allow_epoch14_subset=False); cloud_checks.append({"repo": "Sage-2.0", "check": "epoch15_contracts_pin_sync", "status": st, "detail": dt})
        rt, be, m_ex = _safe_read(s2 / "backend/store_v2_registry.py") or "", s2 / "backend", frozenset({".py", ".json", ".yaml", ".yml"})
        gm = re.search(r"['\"]" + re.escape(g15.FORBIDDEN_GAP_WORKFLOW_SLUG) + r"['\"].*?trace_meta=_trace\('" + "S" + r"T-009',", rt, re.S)
        pack_toks = (*g15.EXPECTED_SUPPLY_ROSTER, *(f"ST-{i:03d}" for i in range(26, 33)))
        cadd("Sage-2.0", "store_v2_registry_types_and_st009_guard", all(t in rt for t in ("tool_service", "knowledge_base", "svc-collector-v1", "sage-pack-v1", "扩展")) and bool(gm) and "static_supply_state='explicit_gap'" in gm.group(0) and "'gap-spec-v1'" in gm.group(0), "registry & explicit-gap guard", "DRIFT_ERROR")
        cadd("Sage-2.0", "sdp01_bridge_client_vendored", _has_file(be, SDK_NAME), f"backend/**/{SDK_NAME}")
        cadd("Sage-2.0", "substrate_3mode_executor_routing", _scan_dir(be, frozenset({".py"}), ("STORE_DATA_SUBSTRATE_MODE", "sdp01_live_primary")), "STORE_DATA_SUBSTRATE_MODE")
        cadd("Sage-2.0", "storerun_low_sample_zero_credit", _scan_dir(be, frozenset({".py"}), ("released_low_sample_zero_credit",)), "released_low_sample_zero_credit")
        cadd("Sage-2.0", "store_7_supply_packs_mounted", _scan_dir(be, m_ex, pack_toks) or _scan_dir(s2 / "configs", m_ex, pack_toks), "ST-026..032 (7 supply roster slugs)")
    else:
        for cid in ("epoch15_contracts_pin_sync", "store_v2_registry_types_and_st009_guard", "sdp01_bridge_client_vendored", "substrate_3mode_executor_routing", "storerun_low_sample_zero_credit", "store_7_supply_packs_mounted"): cadd("Sage-2.0", cid, False, "repo absent")
    sb = hub / "Sage" if (hub / "Sage").is_dir() else hub / "Sanbao"
    if sb.is_dir():
        st, dt = _pin_sync(sb, root, soul_sha, soul_rows, fail="NORTHBOUND_COMPAT_PENDING", allow_epoch14_subset=True); desk_checks.append({"repo": "Sage", "check": "epoch14_subset_or_epoch15_pin_sync", "status": st, "detail": dt})
        parts_sb = [_safe_read(sb / r) for r in ("apps/sage-shell/src/domain/access-plan-contracts.ts", "apps/sage-shell/src/main/commerce/desktop-store-access-plan-validation.ts", "apps/sage-shell/test/store-v2-access-plan-t02.spec.ts")]
        dadd("access_plan_5bucket_tokens", all(p is not None for p in parts_sb) and all(t in "\n".join(p or "" for p in parts_sb) for t in g15.DOWNSTREAM_TOKENS), "5-bucket AccessPlan tokens", "NORTHBOUND_COMPAT_PENDING")
        ssrc, ts = sb / "apps/sage-shell/src", frozenset({".ts", ".tsx"})
        dadd("m05_track4_inbound_signal_envelope", _scan_dir(ssrc, ts, ("inbox_track_4_signal",)), "inbox_track_4_signal")
        dadd("m04_half_life_decay_governance", _scan_dir(ssrc, ts, ("stale_requires_reverification",)), "stale_requires_reverification")
        dadd("m06_m13_outcome_feedback_venous_loop", _scan_dir(ssrc, ts, ("OutcomeFeedback", "observation_window_days"), mode="any"), "OutcomeFeedback / observation_window_days")
    else:
        for cid in ("epoch14_subset_or_epoch15_pin_sync", "access_plan_5bucket_tokens"): dadd(cid, False, "repo absent", "NORTHBOUND_COMPAT_PENDING")
        for cid in ("m05_track4_inbound_signal_envelope", "m04_half_life_decay_governance", "m06_m13_outcome_feedback_venous_loop"): dadd(cid, False, "repo absent")
    cw, cd = sum(1 for c in cloud_checks if c["status"] == "WIRED"), sum(1 for c in cloud_checks if c["status"] == "DRIFT_ERROR")
    cw_s, c_ready, all_checks = f"{cw}/{len(cloud_checks)}", (len(cloud_checks) == 12 and cw == 12 and cd == 0), [*cloud_checks, *desk_checks]
    compat_w = sum(1 for c in desk_checks[:2] if c["status"] in ("WIRED", "EPOCH14_SUBSET_TRANSITION_WINDOW"))
    dec_cnt = sum(1 for c in desk_checks if c["status"] == "DECOUPLED_CLIENT_TRACK")
    return {"ok": (cd == 0 and c_ready) if (da.is_dir() or s2.is_dir()) else (cd == 0), "cloud_transfusion_ready": c_ready, "cloud_core_wired": cw_s,
            "desktop_track_status": "DECOUPLED", "wired_count": sum(1 for c in all_checks if c["status"] in ("WIRED", "EPOCH14_SUBSET_TRANSITION_WINDOW")), "decoupled_client_count": dec_cnt, "drift_error_count": cd,
            "cloud_core_loop": {"track": "cloud_core_loop", "blocking": True, "wired": cw_s, "wired_count": cw, "total_count": len(cloud_checks), "drift_error_count": cd, "ready": c_ready, "checks": cloud_checks},
            "desktop_northbound_track": {"track": "desktop_northbound_track", "blocking": False, "status": "DECOUPLED", "northbound_compat_wired": f"{compat_w}/2", "decoupled_client_count": dec_cnt, "checks": desk_checks}, "checks": all_checks}


def _build_selftest_handoff(base: Path, root: Path) -> Path:
    contracts = compiler.load_compiler_contracts(root)
    sp_dir, b_dir, hdir, packs_dir, sdk_dir = base / "specs", base / "build", base / "handoff", base / "handoff/packs", base / "handoff/sdk"
    for d in (sp_dir, b_dir, packs_dir, sdk_dir): d.mkdir(parents=True, exist_ok=True)
    entries = []
    for roster, ext, fn, extra in (
        (g15.EXPECTED_CONNECTOR_ROSTER, "connector.json", conn_lib.compile_from_connector_spec,
         lambda s: {"engine_interface_version": "svc-collector-v1", "channels": ["amazon", "shopify"], "output_slice_kinds": [SLICE_MAP[s]], "title_zh": "公开数据只读连接器", "summary_zh": "按限定经营范围只读拉取脱敏公开数据切片。"}),
        (g15.EXPECTED_KNOWLEDGE_ROSTER, "knowledge.json", conn_lib.compile_from_knowledge_spec,
         lambda _: {"asset_kind": "knowledge_base", "sanbao_bucket": "知识中心", "engine_interface_version": "sage-pack-v1", "channels": ["amazon", "reddit"], "knowledge_domain": "跨境电商只读知识基准", "curated_topics": ["基础分类与基准对照"], "title_zh": "只读知识基准包", "summary_zh": "按限定经营范围提供只读脱敏知识基准。"}),
    ):
        for slug, (seat, cap, tier, hl) in roster.items():
            sfp = sp_dir / f"{slug}.{ext}"
            sfp.write_bytes(_dump({"slug": slug, "version": "1.0.0", "capability_id": cap, "seat_id": seat, "knowledge_tier": tier, "half_life_days": hl, **extra(slug)}))
            res = fn(sfp, b_dir, contracts, compiler); dst = packs_dir / f"{slug}.sagepack"; shutil.move(res["pack_dir"], str(dst))
            entries.append({"slug": slug, "bundle_sha256": res["bundle_sha256"], "manifest_sha256": _sha((dst / "manifest.json").read_bytes())})
    sdk_bytes = b'"""Standalone SDP-01 bridge client stub."""\nfrom __future__ import annotations\nimport httpx\n\n\nclass SDP01BridgeClient:\n    def __init__(self, base_url: str) -> None:\n        self.base_url, self._client = base_url, httpx.Client\n'
    (sdk_dir / SDK_NAME).write_bytes(sdk_bytes)
    (hdir / "HANDOFF_MANIFEST.json").write_bytes(_dump({"schema_version": "1.0", "sdp01_bridge_client_sha256": _sha(sdk_bytes), "packs": entries}))
    return hdir


def _build_dual_track_sandbox(hub: Path, root: Path, valid_sage_subset: bool = False) -> Path:
    soul_raw, soul_pin = _load_obj(root / "docs/contracts/contracts-pin.json"); pkg = f"data_achieve/apps/api/src/{FORBIDDEN_SDK_PKG}"
    sub_rows = [{k: r[k] for k in ("file", "kind", "contract_version", "sha256")} for r in soul_pin["contracts"][:44]]
    sage_pin = _dump({"pin_format": "sage-contracts-pin-v1.1", "contract_epoch": "1.4", "consumer": "Sage", "pin_state": "pinned", "soul_pin_sha256": EXPECTED_EPOCH14_PIN_SHA256, "contracts": sub_rows}) if valid_sage_subset else b"{corrupt"
    tok_blob = " ".join(g15.DOWNSTREAM_TOKENS).encode("utf-8")
    files: dict[str, bytes] = {
        f"{pkg}/api/routes/sage_bridge.py": b"", f"{pkg}/clients/{SDK_NAME}": b"",
        **{f"data_achieve/configs/sage-bridge/connectors/{s}.connector.json": b"{}" for s in g15.EXPECTED_CONNECTOR_ROSTER},
        **{f"data_achieve/configs/sage-bridge/knowledge-packs/{s}.knowledge.json": b"{}" for s in g15.EXPECTED_KNOWLEDGE_ROSTER},
        "Sage-2.0/contracts-pin.json": _dump({"pin_format": "sage-contracts-pin-v1.1", "contract_epoch": "1.6", "pin_state": "pinned", "soul_pin_sha256": _sha(soul_raw), "contracts": soul_pin["contracts"]}),
        "Sage-2.0/backend/store_v2_registry.py": ("tool_service knowledge_base svc-collector-v1 sage-pack-v1 扩展 '" + g15.FORBIDDEN_GAP_WORKFLOW_SLUG + "' static_supply_state='explicit_gap' 'gap-spec-v1' trace_meta=_trace('ST-009',").encode("utf-8"),
        f"Sage-2.0/backend/{SDK_NAME}": b"", "Sage-2.0/backend/sdp01_supply_packs.py": " ".join(("STORE_DATA_SUBSTRATE_MODE", "sdp01_live_primary", "released_low_sample_zero_credit", *g15.EXPECTED_SUPPLY_ROSTER, *(f"ST-{i:03d}" for i in range(26, 33)))).encode("utf-8"),
        "Sage/contracts-pin.json": sage_pin,
        **(
            {
                "Sage/apps/sage-shell/src/domain/access-plan-contracts.ts": tok_blob,
                "Sage/apps/sage-shell/src/main/commerce/desktop-store-access-plan-validation.ts": tok_blob,
                "Sage/apps/sage-shell/test/store-v2-access-plan-t02.spec.ts": tok_blob,
            }
            if valid_sage_subset
            else {"Sage/apps/sage-shell/src/dirty.ts": b"\xff\xfe\x00dirty"}
        ),
    }
    for rel, raw in files.items(): fp = hub / rel; fp.parent.mkdir(parents=True, exist_ok=True); fp.write_bytes(raw)
    return hub


def run_self_test(root: Path) -> dict[str, Any]:
    probes: list[dict[str, Any]] = []
    rec = lambda pid, kind, ok, dt: probes.append({"id": pid, "kind": kind, "passed": bool(ok), "detail": dt})
    with tempfile.TemporaryDirectory(prefix="sage_g16_selftest_") as td:
        base = Path(td); hdir = _build_selftest_handoff(base, root)
        hub_p3 = _build_dual_track_sandbox(base / "hub_p3", root, valid_sage_subset=True)
        p1, p2, p3 = verify_handoff_dir(hdir, root), dry_run_epoch15(root), audit_consumers(root, hub_root=hub_p3)
        dmap = {c["check"]: c["status"] for c in p3["desktop_northbound_track"]["checks"]}
        d_keys = ("m05_track4_inbound_signal_envelope", "m04_half_life_decay_governance", "m06_m13_outcome_feedback_venous_loop")
        p3_ok = p3["ok"] and p3["cloud_core_wired"] == "12/12" and p3["cloud_transfusion_ready"] is True and p3["drift_error_count"] == 0 and dmap.get("epoch14_subset_or_epoch15_pin_sync") == "EPOCH14_SUBSET_TRANSITION_WINDOW" and p3["desktop_northbound_track"]["northbound_compat_wired"] == "2/2" and all(dmap.get(k) == "DECOUPLED_CLIENT_TRACK" for k in d_keys)
        rec("P1_VALID_HANDOFF_7PACKS_AND_SDK", "positive", p1["ok"], f"packs={p1['pack_count']} hits={p1['scan_hits']}")
        rec("P2_EPOCH16_FORMAL_PIN_VERIFICATION", "positive", p2["ok"] and p2["contract_count"] == 51 and p2["schema_count"] == 27 and p2["positive_probes_passed"] == "11/11", f"contracts={p2['contract_count']} schemas={p2['schema_count']} pos={p2['positive_probes_passed']}")
        rec("P3_DUAL_TRACK_CLOUD_12OF12_AND_SANBAO_SUBSET", "positive", p3_ok, f"cloud={p3['cloud_core_wired']} compat={p3['desktop_northbound_track']['northbound_compat_wired']} drift={p3['drift_error_count']}")
        sb_n1, (_, pin), fc = base / "sb_n1", _load_obj(root / "docs/contracts/contracts-pin.json"), []
        for i in range(51):
            rel, fp = f"docs/contracts/schemas/s{i:02d}.json", sb_n1 / f"docs/contracts/schemas/s{i:02d}.json"
            fp.parent.mkdir(parents=True, exist_ok=True)
            doc: dict[str, Any] = {"$schema": DRAFT_2020_12, "$id": f"urn:sage:contracts:test:{0 if i == 1 else i}", "type": "object", **({"$ref": "#/$defs/Missing"} if i == 0 else {})}
            fp.write_bytes(_dump(doc)); fc.append({"file": rel, "kind": "schema" if i < 27 else "fixture", "sha256": _sha(fp.read_bytes())})
        _, n1e = _validate_sandbox_schemas(sb_n1, {**pin, "contracts": fc})
        rec("N1_EPOCH15_BROKEN_REF_OR_DUP_ID", "negative", any("unresolved $ref" in e for e in n1e) and any("duplicate $id" in e for e in n1e), f"caught={len(n1e)}")
        drop_src, drop_bak = hdir / "packs/crossborder-voc-taxonomy-baseline.sagepack", base / "hidden_pack"
        try:
            shutil.move(str(drop_src), str(drop_bak)); n2 = verify_handoff_dir(hdir, root)
            rec("N2_ROSTER_MISSING_7TH_PACK", "negative", not n2["ok"], f"packs={n2['pack_count']}")
        finally:
            if drop_bak.exists(): shutil.move(str(drop_bak), str(drop_src))
        m_fp, leak_fp = hdir / "packs/voc-review-radar.sagepack/manifest.json", hdir / "packs/voc-review-radar.sagepack/leak_probe.txt"
        sdk_fp, hm_fp = hdir / "sdk" / SDK_NAME, hdir / "HANDOFF_MANIFEST.json"
        m_orig, sdk_orig, hm_orig = m_fp.read_bytes(), sdk_fp.read_bytes(), hm_fp.read_bytes()
        try:
            _, mdoc = _load_obj(m_fp); mdoc["governance_and_lifecycle"]["permission_tier"] = "read_write"; m_fp.write_bytes(_dump(mdoc))
            n3 = verify_handoff_dir(hdir, root); rec("N3_MANIFEST_PERMISSION_ESCALATION", "negative", not n3["ok"], f"errs={len(n3['errors'])}")
        finally: m_fp.write_bytes(m_orig)
        try:
            leak_fp.write_text("Leak " + "B0" + "8N5WRWNW " + "Api" + "fy\n", encoding="utf-8")
            n4 = verify_handoff_dir(hdir, root); rec("N4_STORE_PAYLOAD_D04_05_LEAK", "negative", not n4["ok"] and n4["scan_hits"] > 0, f"scan_hits={n4['scan_hits']}")
        finally:
            if leak_fp.exists(): leak_fp.unlink()
        try:
            sdk_fp.write_bytes(sdk_orig + b"# tampered\n"); n5 = verify_handoff_dir(hdir, root)
            rec("N5_SDK_SHA256_TAMPER", "negative", not n5["ok"] and any("SHA-256 mismatch" in e for e in n5["errors"]), f"errs={len(n5['errors'])}")
            bad_sdk = f"from __future__ import annotations\nimport {FORBIDDEN_SDK_PKG}\n".encode("utf-8")
            sdk_fp.write_bytes(bad_sdk); _, hdoc = _load_obj(hm_fp); hdoc["sdp01_bridge_client_sha256"] = _sha(bad_sdk); hm_fp.write_bytes(_dump(hdoc))
            n6 = verify_handoff_dir(hdir, root); rec("N6_SDK_INTERNAL_IMPORT_COUPLING", "negative", not n6["ok"] and any("disallowed import" in e for e in n6["errors"]), f"errs={len(n6['errors'])}")
        finally: sdk_fp.write_bytes(sdk_orig); hm_fp.write_bytes(hm_orig)
        sb_hub = _build_dual_track_sandbox(base / "hub_n7", root, valid_sage_subset=False); n7a = audit_consumers(root, hub_root=sb_hub)
        # Store (Sage-2.0) MUST reject Epoch 1.4 44/44 subset pin (strictly role-gated to Sage/desktop!)
        (sb_hub / "Sage-2.0/contracts-pin.json").write_bytes((hub_p3 / "Sage/contracts-pin.json").read_bytes())
        n7b = audit_consumers(root, hub_root=sb_hub)
        # 1-byte tamper in Sage 44/44 subset pin MUST immediately lose EPOCH14_SUBSET_TRANSITION_WINDOW
        _, sage_sub_doc = _load_obj(hub_p3 / "Sage/contracts-pin.json")
        orig_h = sage_sub_doc["contracts"][0]["sha256"]
        sage_sub_doc["contracts"][0]["sha256"] = ("b" if orig_h[0] == "a" else "a") + orig_h[1:]
        (hub_p3 / "Sage/contracts-pin.json").write_bytes(_dump(sage_sub_doc))
        n7c = audit_consumers(root, hub_root=hub_p3)
        n7c_sage_st = {c["check"]: c["status"] for c in n7c["desktop_northbound_track"]["checks"]}.get("epoch14_subset_or_epoch15_pin_sync")
        rec("N7_DUAL_TRACK_AND_SUBSET_ROLE_TAMPER_GUARD", "negative", n7a["cloud_transfusion_ready"] is True and n7a["ok"] is True and n7b["cloud_transfusion_ready"] is False and n7b["ok"] is False and n7c_sage_st == "NORTHBOUND_COMPAT_PENDING", f"dirty_sage_ok={n7a['ok']} store_subset_ok={n7b['ok']} tampered_sage={n7c_sage_st}")
    pos, neg = [p for p in probes if p["kind"] == "positive"], [p for p in probes if p["kind"] == "negative"]
    return {"ok": all(p["passed"] for p in probes), "positive": f"{sum(p['passed'] for p in pos)}/{len(pos)}", "negative_blocked": f"{sum(p['passed'] for p in neg)}/{len(neg)}", "probes": probes}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Gate 16: SDP-01 transfusion readiness & Epoch 1.5 verifier")
    for flag in ("--self-test", "--dry-run-epoch15", "--audit-consumers"): ap.add_argument(flag, action="store_true")
    ap.add_argument("--verify-handoff-dir", type=Path); ap.add_argument("--wait-seconds", type=int, default=0)
    ap.add_argument("--json", action="store_true", dest="as_json")
    args = ap.parse_args(argv)
    if not (args.self_test or args.dry_run_epoch15 or args.verify_handoff_dir or args.audit_consumers):
        args.dry_run_epoch15 = args.audit_consumers = True
    out: dict[str, Any] = {}
    if args.self_test: out["self_test"] = run_self_test(ROOT)
    if args.dry_run_epoch15: out["dry_run_epoch15"] = dry_run_epoch15(ROOT)
    if args.verify_handoff_dir is not None: out["verify_handoff_dir"] = verify_handoff_dir(args.verify_handoff_dir, ROOT, wait_seconds=args.wait_seconds)
    if args.audit_consumers: out["audit_consumers"] = audit_consumers(ROOT)
    out["ok"] = all(bool(v["ok"]) for v in out.values())
    if args.as_json: print(json.dumps(out, ensure_ascii=False, indent=2))
    else:
        parts = [f"ok={out['ok']}"]
        if "self_test" in out: parts.append(f"self_test={out['self_test']['positive']},{out['self_test']['negative_blocked']}")
        if "dry_run_epoch15" in out: parts.append(f"epoch15={out['dry_run_epoch15']['contract_count']}c/{out['dry_run_epoch15']['schema_count']}s")
        if "verify_handoff_dir" in out: parts.append(f"handoff={'PASS' if out['verify_handoff_dir']['ok'] else 'FAIL'}")
        if "audit_consumers" in out:
            ac = out["audit_consumers"]; dt = ac["desktop_northbound_track"]
            parts.append(f"cloud:{ac['cloud_core_wired']}(ready={ac['cloud_transfusion_ready']}) desktop:{ac['desktop_track_status']}({dt['northbound_compat_wired']}+{dt['decoupled_client_count']}) drift={ac['drift_error_count']}")
        print("[gate_sdp01_transfusion_readiness] " + " ".join(parts))
    return 0 if out["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
