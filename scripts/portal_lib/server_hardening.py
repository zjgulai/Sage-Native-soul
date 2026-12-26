"""Production hardening helpers for `scripts/serve_soul_portal.py` (pure Python stdlib)."""
from __future__ import annotations

import contextlib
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
    if payload.get("mode") == "manifest" and isinstance(payload.get("content"), str):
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
    finally:
        conn.close()
