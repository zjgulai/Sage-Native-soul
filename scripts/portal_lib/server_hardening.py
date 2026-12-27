"""Production hardening helpers for `scripts/serve_soul_portal.py` (pure Python stdlib)."""
from __future__ import annotations

import contextlib
import copy
import http.client
import json
import os
import signal
import socket
import sqlite3
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable
from urllib.parse import quote, urlencode

SHARD_FILES: tuple[str, ...] = (
    "panorama.json",
    "pm-studio.json",
    "architecture.json",
    "rd-workbench.json",
    "catalog-index.json",
)
ROOT_INDEX_TARGETS: tuple[str, ...] = (
    "CONSTITUTION.md",
    "CONTEXT.md",
    "README.md",
    "AGENTS.md",
    "LICENSE",
    "docs/",
)
DEFAULT_MAX_BODY_BYTES = 262_144
DEFAULT_SOCKET_TIMEOUT = 10.0
DEFAULT_SANDBOX_CONCURRENCY = 8
DEFAULT_MAX_JSON_DEPTH = 32
DEFAULT_REQUEST_QUEUE_SIZE = 128


def _env_bool(name: str, default: bool = False) -> bool:
    raw = os.environ.get(name)
    if raw is None or not raw.strip():
        return default
    return raw.strip().lower() in ("1", "true", "yes", "on")


def _env_int(name: str, default: int, minimum: int) -> int:
    raw = os.environ.get(name)
    if raw is None or not raw.strip():
        return default
    try:
        return max(minimum, int(raw.strip()))
    except ValueError:
        return default


def _env_float(name: str, default: float, minimum: float) -> float:
    raw = os.environ.get(name)
    if raw is None or not raw.strip():
        return default
    try:
        return max(minimum, float(raw.strip()))
    except ValueError:
        return default


@dataclass(frozen=True)
class HardeningConfig:
    db_path: Path
    db_immutable: bool = False
    no_rebuild: bool = False
    max_body_bytes: int = DEFAULT_MAX_BODY_BYTES
    socket_timeout: float = DEFAULT_SOCKET_TIMEOUT
    sandbox_concurrency: int = DEFAULT_SANDBOX_CONCURRENCY
    max_json_depth: int = DEFAULT_MAX_JSON_DEPTH
    request_queue_size: int = DEFAULT_REQUEST_QUEUE_SIZE

    @classmethod
    def from_env(
        cls,
        root: Path,
        *,
        db_path: Path | None = None,
        no_rebuild: bool | None = None,
    ) -> HardeningConfig:
        r = root.resolve()
        raw_db = db_path or (Path(p) if (p := os.environ.get("SAGE_PORTAL_DB_PATH", "").strip()) else None)
        if raw_db is None:
            resolved_db = r / "tmp" / "soul-portal" / "soul_portal.sqlite3"
        elif raw_db.is_absolute():
            resolved_db = raw_db.resolve()
        else:
            resolved_db = (r / raw_db).resolve()
        eff_no_rebuild = _env_bool("SAGE_PORTAL_NO_REBUILD", False) if no_rebuild is None else bool(no_rebuild)
        return cls(
            db_path=resolved_db,
            db_immutable=_env_bool("SAGE_PORTAL_DB_IMMUTABLE", False),
            no_rebuild=eff_no_rebuild,
            max_body_bytes=_env_int("SAGE_PORTAL_MAX_BODY_BYTES", DEFAULT_MAX_BODY_BYTES, 1024),
            socket_timeout=_env_float("SAGE_PORTAL_SOCKET_TIMEOUT", DEFAULT_SOCKET_TIMEOUT, 1.0),
            sandbox_concurrency=_env_int("SAGE_PORTAL_SANDBOX_CONCURRENCY", DEFAULT_SANDBOX_CONCURRENCY, 1),
            max_json_depth=_env_int("SAGE_PORTAL_MAX_JSON_DEPTH", DEFAULT_MAX_JSON_DEPTH, 4),
            request_queue_size=DEFAULT_REQUEST_QUEUE_SIZE,
        )


def sqlite_ro_uri(db_path: Path, immutable: bool = False) -> str:
    suffix = "?mode=ro&immutable=1" if immutable else "?mode=ro"
    return f"file:{quote(str(db_path))}{suffix}"


def assert_prebuilt_artifacts(data_dir: Path, db_path: Path) -> None:
    missing = [f"docs/portal/data/{name}" for name in SHARD_FILES if not (data_dir / name).is_file()]
    if not db_path.is_file():
        missing.append(str(db_path))
    if missing:
        raise FileNotFoundError(f"prebuilt portal artifacts missing (no-rebuild mode): {', '.join(missing)}")


def warmup_sqlite_fts(db_path: Path, immutable: bool = False) -> int:
    uri = sqlite_ro_uri(db_path, immutable)
    with contextlib.closing(sqlite3.connect(uri, uri=True, timeout=5.0, check_same_thread=False)) as conn:
        row = conn.execute("SELECT count(*) FROM portal_fts").fetchone()
        count = int(row[0]) if row else 0
    if count <= 0:
        raise RuntimeError(f"SQLite FTS5 warmup failed: empty portal_fts at {db_path}")
    return count


def append_query(location: str, raw_query: str) -> str:
    return f"{location}?{raw_query}" if raw_query else location


def rewrite_root_index_html(html_text: str) -> str:
    """Hoist root-bound relative links when `docs/index.html` is served at `/index.html`."""
    out = html_text
    for target in ROOT_INDEX_TARGETS:
        out = out.replace(f'href="../{target}', f'href="/{target}')
        out = out.replace(f"href='../{target}", f"href='/{target}")
    return out


def check_json_depth(text: str, max_depth: int) -> bool:
    """Linear-time bracket nesting guard that prevents CPython JSON RecursionError bombs."""
    depth = 0
    in_string = False
    escaped = False
    for ch in text:
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
            continue
        if ch == '"':
            in_string = True
        elif ch in "{[":
            depth += 1
            if depth > max_depth:
                return False
        elif ch in "}]":
            depth = max(0, depth - 1)
    return True


def read_precheck_payload(
    handler: Any,
    cfg: HardeningConfig,
) -> tuple[dict[str, Any] | None, tuple[int, str, bool] | None]:
    """Fail-closed HTTP/1.1 body reader & parser for POST /api/v1/sandbox/precheck."""
    if handler.headers.get_all("Transfer-Encoding"):
        return (None, (400, "Transfer-Encoding not supported", True))
    cl_vals = handler.headers.get_all("Content-Length") or []
    if len(cl_vals) == 0:
        return (None, (411, "Content-Length required", True))
    if len(cl_vals) > 1:
        return (None, (400, "duplicate Content-Length header", True))
    raw_cl = cl_vals[0].strip()
    if not raw_cl or not raw_cl.isascii() or not raw_cl.isdigit():
        return (None, (400, "invalid Content-Length", True))
    length = int(raw_cl)
    if length > cfg.max_body_bytes:
        return (None, (413, f"request body exceeds {cfg.max_body_bytes} byte limit", True))

    chunks: list[bytes] = []
    remaining = length
    try:
        while remaining > 0:
            part = handler.rfile.read(remaining)
            if not part:
                break
            chunks.append(part)
            remaining -= len(part)
    except (TimeoutError, socket.timeout, OSError):
        return (None, (408, "request timeout while reading body", True))
    raw_bytes = b"".join(chunks)
    if len(raw_bytes) != length:
        return (None, (400, "incomplete request body", True))

    try:
        text = raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return (None, (400, "invalid UTF-8 JSON body", False))
    if not check_json_depth(text, cfg.max_json_depth):
        return (None, (400, f"JSON nesting exceeds max depth {cfg.max_json_depth}", False))
    try:
        payload = json.loads(text)
    except (ValueError, RecursionError):
        return (None, (400, "invalid UTF-8 JSON body", False))
    if not isinstance(payload, dict):
        return (None, (400, "request JSON must be an object", False))
    if payload.get("mode") in ("manifest", "sdp01-contract") and isinstance(payload.get("content"), str):
        if not check_json_depth(payload["content"], cfg.max_json_depth):
            return (None, (400, f"manifest JSON nesting exceeds max depth {cfg.max_json_depth}", False))
    return (payload, None)


def install_shutdown_signals(server: Any) -> None:
    """Register SIGTERM/SIGINT graceful shutdown via background thread (avoids serve_forever deadlock)."""
    triggered = threading.Event()

    def _on_signal(_signum: int, _frame: Any) -> None:
        if not triggered.is_set():
            triggered.set()
            threading.Thread(target=server.shutdown, daemon=True).start()

    for sig in (signal.SIGTERM, signal.SIGINT):
        with contextlib.suppress(ValueError, OSError):
            signal.signal(sig, _on_signal)


def _raw_http_probe(host: str, port: int, payload: bytes) -> tuple[int, dict[str, str], bytes]:
    with socket.create_connection((host, port), timeout=5.0) as sock:
        sock.sendall(payload)
        chunks: list[bytes] = []
        while True:
            try:
                data = sock.recv(8192)
            except socket.timeout:
                break
            if not data:
                break
            chunks.append(data)
            if b"\r\n\r\n" in b"".join(chunks):
                raw = b"".join(chunks)
                head, _, body = raw.partition(b"\r\n\r\n")
                hdr_lines = head.decode("iso-8859-1").split("\r\n")
                hdrs = {k.strip().lower(): v.strip() for line in hdr_lines[1:] if ":" in line for k, _, v in [line.partition(":")]}
                cl = int(hdrs["content-length"]) if hdrs.get("content-length", "").isdigit() else None
                if cl is not None and len(body) >= cl:
                    break
    raw = b"".join(chunks)
    head, _, body = raw.partition(b"\r\n\r\n")
    lines = head.decode("iso-8859-1").split("\r\n")
    status = int(lines[0].split()[1]) if lines and len(lines[0].split()) >= 2 else 0
    hdrs = {k.strip().lower(): v.strip() for line in lines[1:] if ":" in line for k, _, v in [line.partition(":")]}
    return (status, hdrs, body)


def run_hardening_self_tests(
    host: str,
    port: int,
    cfg: Any,
    hardening: HardeningConfig,
    expect: Callable[[bool, str], None],
) -> None:
    """Execute independent-domain routing, DoS guard, and immutable SQLite self-tests."""
    for method in ("GET", "HEAD"):
        conn = http.client.HTTPConnection(host, port, timeout=5.0)
        try:
            conn.request(method, "/?drawer=INV-01")
            resp = conn.getresponse()
            resp.read()
            loc = resp.getheader("Location")
            nosniff = resp.getheader("X-Content-Type-Options")
            expect(resp.status == 302 and loc == "/portal/?drawer=INV-01" and nosniff == "nosniff",
                   f"hardening {method} /?drawer=INV-01 -> {resp.status} Location={loc}")
        finally:
            conn.close()

    conn = http.client.HTTPConnection(host, port, timeout=5.0)
    try:
        conn.request("GET", "/index.html")
        resp = conn.getresponse()
        idx_html = resp.read().decode("utf-8")
        expect(resp.status == 200 and 'href="/CONSTITUTION.md"' in idx_html and 'href="../CONSTITUTION.md"' not in idx_html,
               f"hardening /index.html root link rewrite -> {resp.status}")
        for rdoc in ("/CONSTITUTION.md", "/CONTEXT.md", "/README.md", "/AGENTS.md"):
            conn.request("GET", rdoc)
            r = conn.getresponse()
            r.read()
            expect(r.status == 200, f"hardening root doc {rdoc} -> {r.status}")
        bp_rel = "/product/sage-prd-native-operating-system-blueprint-stable.html"
        bp_size = (cfg.docs_dir / "product/sage-prd-native-operating-system-blueprint-stable.html").stat().st_size
        conn.request("HEAD", bp_rel)
        hr = conn.getresponse()
        hbody = hr.read()
        expect(hr.status == 200 and hbody == b"" and hr.getheader("Content-Length") == str(bp_size),
               f"hardening HEAD blueprint stat size -> {hr.status} cl={hr.getheader('Content-Length')}")
        conn.request("OPTIONS", "/api/v1/health")
        orr = conn.getresponse()
        obody = json.loads(orr.read().decode("utf-8"))
        expect(orr.status == 405 and obody.get("ok") is False and orr.getheader("Allow") == "GET, HEAD, POST",
               f"hardening OPTIONS -> {orr.status} Allow={orr.getheader('Allow')}")
    finally:
        conn.close()

    st413, h413, _ = _raw_http_probe(
        host, port,
        b"POST /api/v1/sandbox/precheck HTTP/1.1\r\nHost: 127.0.0.1\r\n"
        b"Content-Type: application/json\r\nContent-Length: 300000\r\n\r\n",
    )
    expect(st413 == 413 and h413.get("connection") == "close", f"hardening >256KiB -> {st413} conn={h413.get('connection')}")

    st_ch, h_ch, _ = _raw_http_probe(
        host, port,
        b"POST /api/v1/sandbox/precheck HTTP/1.1\r\nHost: 127.0.0.1\r\n"
        b"Content-Type: application/json\r\nTransfer-Encoding: chunked\r\n\r\n0\r\n\r\n",
    )
    expect(st_ch == 400 and h_ch.get("connection") == "close", f"hardening chunked -> {st_ch} conn={h_ch.get('connection')}")

    st411, h411, _ = _raw_http_probe(
        host, port,
        b"POST /api/v1/sandbox/precheck HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\n\r\n",
    )
    expect(st411 == 411 and h411.get("connection") == "close", f"hardening missing CL -> {st411} conn={h411.get('connection')}")

    st_dup, h_dup, _ = _raw_http_probe(
        host, port,
        b"POST /api/v1/sandbox/precheck HTTP/1.1\r\nHost: 127.0.0.1\r\n"
        b"Content-Length: 2\r\nContent-Length: 2\r\n\r\n{}",
    )
    expect(st_dup == 400 and h_dup.get("connection") == "close", f"hardening duplicate CL -> {st_dup} conn={h_dup.get('connection')}")

    deep = ("[" * 80 + "]" * 80).encode("utf-8")
    st_deep, _, _ = _raw_http_probe(
        host, port,
        f"POST /api/v1/sandbox/precheck HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\nContent-Length: {len(deep)}\r\nConnection: close\r\n\r\n".encode("ascii") + deep,
    )
    expect(st_deep == 400, f"hardening deep JSON bomb -> {st_deep}")

    fts_total = warmup_sqlite_fts(hardening.db_path, immutable=True)
    with contextlib.closing(sqlite3.connect(sqlite_ro_uri(hardening.db_path, immutable=True), uri=True)) as sconn:
        ud29_hits = sconn.execute('SELECT count(*) FROM portal_fts WHERE portal_fts MATCH \'"UD-29"\'').fetchone()[0]
    expect(fts_total > 0 and ud29_hits > 0, f"hardening sqlite mode=ro&immutable=1 rows={fts_total} ud29={ud29_hits}")

    fail_fast_ok = False
    try:
        assert_prebuilt_artifacts(cfg.data_dir, cfg.root / "tmp" / "nonexistent-failfast.sqlite3")
    except FileNotFoundError:
        fail_fast_ok = True
    expect(fail_fast_ok, "hardening no-rebuild fail-fast on missing sqlite")

    schema_names = (
        "sage-data-resolve-or-collect-v1.schema.json",
        "sage-gold-dataset-slice-v1.schema.json",
        "sage-inbound-signal-envelope-v1.schema.json",
        "sage-outcome-feedback-v1.schema.json",
    )
    conn = http.client.HTTPConnection(host, port, timeout=5.0)
    try:
        for sname in schema_names:
            rel = f"docs/specs/data-substrate-v1/{sname}"
            conn.request("GET", f"/api/v1/document?{urlencode({'path': rel})}")
            dr_resp = conn.getresponse()
            doc_j = json.loads(dr_resp.read().decode("utf-8")) if dr_resp.status == 200 else {}
            try:
                sc_obj = json.loads(doc_j.get("content", "")) if doc_j.get("ok") is True else {}
            except ValueError:
                sc_obj = {}
            expect(
                dr_resp.status == 200 and doc_j.get("ok") is True
                and sc_obj.get("contract_version") == "1.5-rc"
                and str(sc_obj.get("$id", "")).startswith("urn:sage:specs:data-substrate:"),
                f"hardening schema api doc {sname} -> {dr_resp.status}",
            )
            for sroute in (f"/specs/data-substrate-v1/{sname}", f"/docs/specs/data-substrate-v1/{sname}"):
                conn.request("GET", sroute)
                sr = conn.getresponse()
                sraw = sr.read().decode("utf-8")
                try:
                    sobj = json.loads(sraw) if sr.status == 200 else {}
                except ValueError:
                    sobj = {}
                expect(
                    sr.status == 200 and isinstance(sobj, dict) and sobj.get("contract_version") == "1.5-rc",
                    f"hardening schema static {sroute} -> {sr.status}",
                )
            for lid in (rel, sname):
                conn.request("GET", f"/api/v1/lineage?{urlencode({'id': lid})}")
                lr = conn.getresponse()
                lj = json.loads(lr.read().decode("utf-8")) if lr.status == 200 else {}
                expect(lr.status == 200 and lj.get("ok") is True, f"hardening schema lineage {lid} -> {lr.status}")

        blocked_dir = "dr" + "afts"
        for url_p, label in (
            (f"/api/v1/document?{urlencode({'path': f'{blocked_dir}/secret.md'})}", "api-blocked-dir"),
            (f"/{blocked_dir}/secret.md", "static-blocked-dir"),
            (f"/api/v1/document?{urlencode({'path': '../README.md'})}", "api-parent-traversal"),
            ("/../README.md", "static-parent-traversal"),
            (f"/api/v1/document?{urlencode({'path': 'scripts/serve_soul_portal.py'})}", "api-scripts"),
            ("/scripts/serve_soul_portal.py", "static-scripts"),
            (f"/api/v1/document?{urlencode({'path': 'tmp/soul-portal/soul_portal.sqlite3'})}", "api-tmp"),
            ("/tmp/soul-portal/soul_portal.sqlite3", "static-tmp"),
        ):
            conn.request("GET", url_p)
            fr = conn.getresponse()
            fr.read()
            expect(fr.status == 403, f"hardening fail-closed {label} -> {fr.status}")

        from portal_lib import sdp_sandbox_runner as sdp_sbx  # noqa: PLC0415

        bundle = sdp_sbx._load_bundle(cfg.root)
        pos_map = {pid: doc for pid, _, doc in bundle.gate._build_positive_samples()}
        scope_sha = bundle.conn_lib.compute_operating_scope_sha256(pos_map["P06"]["operating_scope"])

        def post_sdp(doc: dict[str, Any], subkind: str = "auto") -> tuple[int, str, dict[str, Any]]:
            body = json.dumps({
                "mode": "sdp01-contract", "profile": "store-payload", "subkind": subkind,
                "content": json.dumps(doc, ensure_ascii=False),
            }, ensure_ascii=False).encode("utf-8")
            conn.request("POST", "/api/v1/sandbox/precheck", body=body, headers={"Content-Type": "application/json", "Content-Length": str(len(body))})
            resp = conn.getresponse()
            raw = resp.read().decode("utf-8")
            return resp.status, raw, (json.loads(raw) if resp.status == 200 else {})

        slc_ok = {**copy.deepcopy(pos_map["P06"]), "operating_scope_sha256": scope_sha}
        st1, _, d1 = post_sdp(slc_ok, "auto")
        expect(st1 == 200 and d1.get("detected_kind") == "slice" and d1.get("ok") is True and d1.get("verdict") == "PASS" and "<redacted:" not in str(d1.get("summary_zh", "")),
               f"hardening sdp01-1 golden slice -> {st1} kind={d1.get('detected_kind')} verdict={d1.get('verdict')}")

        stl_ok = {**copy.deepcopy(pos_map["P04"]), "operating_scope_sha256": scope_sha}
        st2p, _, d2p = post_sdp(stl_ok, "auto")
        expect(st2p == 200 and d2p.get("detected_kind") == "resolve" and d2p.get("ok") is True and d2p.get("verdict") == "PASS" and "<redacted:" not in str(d2p.get("summary_zh", "")),
               f"hardening sdp01-2p low-sample zero-credit -> {st2p} kind={d2p.get('detected_kind')} verdict={d2p.get('verdict')}")

        stl_bad = {**copy.deepcopy(pos_map["P04"]), "operating_scope_sha256": scope_sha, "sample_count": 18, "quota_settlement_state": "settled_full", "settled_credits": 20}
        st2, _, d2 = post_sdp(stl_bad, "auto")
        expect(st2 == 200 and d2.get("detected_kind") == "resolve" and d2.get("ok") is False and d2.get("verdict") == "FAIL" and len(d2.get("schema_errors") or []) >= 1,
               f"hardening sdp01-2 low-sample settled_full -> {st2} kind={d2.get('detected_kind')} errs={len(d2.get('schema_errors') or [])}")

        sig_ok = {**copy.deepcopy(pos_map["P07"]), "operating_scope_sha256": scope_sha}
        st3, _, d3 = post_sdp(sig_ok, "signal")
        expect(st3 == 200 and d3.get("ok") is True and d3.get("verdict") == "PASS" and "<redacted:" not in str(d3.get("summary_zh", "")),
               f"hardening sdp01-3 golden signal -> {st3} verdict={d3.get('verdict')}")

        conn_ok = {
            "slug": "voc-review-radar", "version": "1.0.0", "capability_id": "D06-11", "seat_id": "AGT-006",
            "duty_slot_ids": ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "engine_interface_version": "svc-collector-v1",
            "knowledge_tier": "K7", "half_life_days": 75, "channels": ["amazon", "reddit"],
            "bridge_endpoint": "/internal/connectors/voc-review-radar", "bridge_required_scope": "store.connector.read",
            "permission_tier": "read_only", "automation_slot": False, "output_slice_kinds": ["ReviewSlice"],
            "title_zh": "消费者评价只读雷达", "summary_zh": "按限定经营范围只读拉取脱敏公开评价切片。",
        }
        st4, _, d4 = post_sdp(conn_ok, "auto")
        expect(st4 == 200 and d4.get("detected_kind") == "connector" and d4.get("ok") is True and d4.get("verdict") == "PASS" and "<redacted:" not in str(d4.get("summary_zh", "")),
               f"hardening sdp01-4 valid connector -> {st4} kind={d4.get('detected_kind')} verdict={d4.get('verdict')}")

        if "P09" in pos_map and "P10" in pos_map:
            rp_ok = {**copy.deepcopy(pos_map["P09"]), "compatible_replay_gates": [f"RG-0{i}" for i in range(1, 8)]}
            st_p9, _, d_p9 = post_sdp(rp_ok, "auto")
            expect(st_p9 == 200 and d_p9.get("detected_kind") == "resolve" and d_p9.get("ok") is True and d_p9.get("verdict") == "PASS" and "<redacted:" not in str(d_p9.get("summary_zh", "")),
                   f"hardening sdp01-p09 slice_replay_proof RG-01..07 -> {st_p9} verdict={d_p9.get('verdict')}")

            wb_sha = bundle.conn_lib.compute_operating_scope_sha256(pos_map["P10"]["operating_scope"])
            wb_ok = {**copy.deepcopy(pos_map["P10"]), "operating_scope_sha256": wb_sha}
            st_p10, _, d_p10 = post_sdp(wb_ok, "auto")
            expect(st_p10 == 200 and d_p10.get("detected_kind") == "resolve" and d_p10.get("ok") is True and d_p10.get("verdict") == "PASS" and "<redacted:" not in str(d_p10.get("summary_zh", "")),
                   f"hardening sdp01-p10 workflow_evidence_bundle -> {st_p10} verdict={d_p10.get('verdict')}")

            wb_3s = {
                **(copy.deepcopy(pos_map["P11"]) if "P11" in pos_map else copy.deepcopy(wb_ok)),
                "workflow_profile": "viral-remake", "operating_scope_sha256": wb_sha,
                "slice_refs": [
                    {"dataset_version_id": "GDS-20261227-VIR001", "slice_kind": "ViralContentSlice", "merkle_sha256": "b" * 64, "record_count": 35, "cache_disposition": "fresh_lake_hit"},
                    {"dataset_version_id": "GDS-20261227-CMP001", "slice_kind": "CompetitorListingSlice", "merkle_sha256": "b" * 64, "record_count": 20, "cache_disposition": "fresh_lake_hit"},
                    {"dataset_version_id": "GDS-20261227-ADC001", "slice_kind": "AdCreativeSignalSlice", "merkle_sha256": "b" * 64, "record_count": 12, "cache_disposition": "offline_fixture_materialized"},
                ],
                "modality_and_safety_guard": {"storyboard_modality": "transcript_grounded", "visual_frames_abstained": True, "ip_risk_blocked": True, "medical_claim_capped": True},
            }
            for w_slug in ("content-review", "storyboard", "data-collect", "ad-diagnosis", "viral-remake", "user-sentiment-analysis", "voc-opportunity-insight", "voc-nps-estimation"):
                st_ws, _, d_ws = post_sdp({**wb_3s, "workflow_profile": w_slug}, "auto")
                expect(st_ws == 200 and d_ws.get("detected_kind") == "resolve" and d_ws.get("ok") is True and d_ws.get("verdict") == "PASS" and "<redacted:" not in str(d_ws.get("summary_zh", "")),
                       f"hardening sdp01-slug {w_slug} -> {st_ws} verdict={d_ws.get('verdict')}")
            st_gap, _, d_gap = post_sdp({**wb_3s, "workflow_profile": "cross-site-pricing-retrospective"}, "auto")
            expect(st_gap == 200 and d_gap.get("ok") is False and d_gap.get("verdict") == "FAIL" and len(d_gap.get("schema_errors") or []) >= 1,
                   f"hardening sdp01-gap cross-site-pricing-retrospective -> {st_gap} errs={len(d_gap.get('schema_errors') or [])}")

            wb_n13 = copy.deepcopy(wb_ok)
            wb_n13["modality_and_safety_guard"].update({"storyboard_modality": "caption_only", "visual_frames_abstained": False})
            st_n13, _, d_n13 = post_sdp(wb_n13, "auto")
            expect(st_n13 == 200 and d_n13.get("detected_kind") == "resolve" and d_n13.get("ok") is False and d_n13.get("verdict") == "FAIL" and len(d_n13.get("schema_errors") or []) >= 1,
                   f"hardening sdp01-n13 caption_only non-abstained -> {st_n13} errs={len(d_n13.get('schema_errors') or [])}")

            wb_n14 = {**copy.deepcopy(wb_ok), "max_budget_cny": "5.00", "actual_total_cost_cny": "5.50"}
            st_n14, _, d_n14 = post_sdp(wb_n14, "auto")
            expect(st_n14 == 200 and d_n14.get("detected_kind") == "resolve" and d_n14.get("ok") is False and d_n14.get("verdict") == "FAIL" and len(d_n14.get("schema_errors") or []) >= 1,
                   f"hardening sdp01-n14 actual_cost exceeds max_budget -> {st_n14} errs={len(d_n14.get('schema_errors') or [])}")

        kb_ok = {
            "slug": "viral-mechanism-saturation-benchmark", "version": "1.0.0", "asset_kind": "knowledge_base", "sanbao_bucket": "知识中心",
            "engine_interface_version": "sage-pack-v1", "delivery_mode": "signed_sagepack_archive", "permission_tier": "read_only",
            "automation_slot": False, "write_target": "candidate_pool_only", "capability_id": "D06-06", "seat_id": "AGT-030",
            "duty_slot_ids": ["SKILL-AGT-030-01", "SKILL-AGT-030-02"], "knowledge_tier": "K6", "half_life_days": 135,
            "channels": ["tiktok_shop", "youtube", "instagram"], "operating_scope": copy.deepcopy(pos_map["P06"]["operating_scope"]),
            "knowledge_domain": "短视频爆款内容机制与供需饱和度基准",
            "curated_topics": ["前 3 秒留存钩子衰减曲线", "题材供需四象限饱和度诊断", "单模态口播画面诚实弃权边界"],
            "title_zh": "爆款机制与饱和度基准知识包", "summary_zh": "面向桌面知识中心的只读行业基准包，遵循半衰期衰减并仅写入候选证据池。",
        }
        st_kb, _, d_kb = post_sdp(kb_ok, "auto")
        expect(st_kb == 200 and d_kb.get("detected_kind") == "knowledge" and d_kb.get("schema_id") == "sage.knowledge_pack_index.v1" and d_kb.get("ok") is True and d_kb.get("verdict") == "PASS" and "<redacted:" not in str(d_kb.get("summary_zh", "")),
               f"hardening sdp01-8 knowledge_base K6 -> {st_kb} kind={d_kb.get('detected_kind')} verdict={d_kb.get('verdict')}")

        tok_asin, tok_vendor1, tok_micros = "B0" + "8N5WRWNW", "Api" + "fy", "cost" + "_micros"
        slc_dirty = copy.deepcopy(slc_ok)
        slc_dirty["untrusted_evidence_blocks"][0]["content_excerpt"] = f"Sample {tok_asin} from {tok_vendor1} {tok_micros}"
        st5, raw5, d5 = post_sdp(slc_dirty, "auto")
        no_leak5 = all(t not in raw5 for t in (tok_asin, tok_vendor1, tok_micros))
        expect(st5 == 200 and d5.get("ok") is False and d5.get("verdict") == "FAIL" and d5.get("redacted") is True and len(d5.get("sanitization_hits") or []) >= 3 and no_leak5,
               f"hardening sdp01-5 dirty slice -> {st5} hits={len(d5.get('sanitization_hits') or [])} no_leak={no_leak5}")

        tok_home, tok_vendor2 = "/" + "Users/demo/secret.txt", "Tik" + "Hub"
        conn_rogue = {**copy.deepcopy(conn_ok), "permission_tier": "read_write", "summary_zh": f"rogue {tok_vendor2} path {tok_home}"}
        st6, raw6, d6 = post_sdp(conn_rogue, "auto")
        no_leak6 = all(t not in raw6 for t in (tok_home, tok_vendor2))
        expect(st6 == 200 and d6.get("ok") is False and d6.get("verdict") == "FAIL" and d6.get("redacted") is True and len(d6.get("schema_errors") or []) >= 1 and len(d6.get("sanitization_hits") or []) >= 2 and no_leak6,
               f"hardening sdp01-6 rogue connector -> {st6} errs={len(d6.get('schema_errors') or [])} hits={len(d6.get('sanitization_hits') or [])} no_leak={no_leak6}")
    finally:
        conn.close()
