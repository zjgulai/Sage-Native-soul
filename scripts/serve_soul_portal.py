#!/usr/bin/env python3
"""Zero-dependency full-stack local API & static server for Sage-Native-soul Portal."""
from __future__ import annotations

import argparse, contextlib, html, importlib.util, json, re, sqlite3, subprocess, sys, threading, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from typing import Any
from urllib.error import HTTPError
from urllib.parse import parse_qs, unquote, urlencode, urlsplit
from urllib.request import Request, urlopen

DEFAULT_ROOT = Path(__file__).resolve().parents[1]
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path: sys.path.insert(0, str(SCRIPT_DIR))
from portal_lib import sdp_sandbox_runner as _sdp_sbx, server_hardening as _sh  # noqa: E402
MAX_PRECHECK_BODY_BYTES, DEFAULT_SEARCH_LIMIT, MAX_SEARCH_LIMIT = 262_144, 30, 100
DOCS_SUBDIRS = frozenset({
    "api", "architecture", "contracts", "decisions", "governance",
    "integration", "knowledge", "portal", "product", "specs", "workflows",
})
ROOT_STATIC_FILES = frozenset({"CONSTITUTION.md", "CONTEXT.md", "README.md", "AGENTS.md", "LICENSE"})
DOCUMENT_ALLOWED_EXTS = frozenset({".md", ".json"})
FORBIDDEN_SUBSTRINGS = ("dr" + "afts", "tmp", "_site")
CATEGORY_ALIASES = {
    "all": "all", "decision": "decision", "decisions": "decision",
    "glossary": "glossary", "glossaries": "glossary", "term": "glossary", "terms": "glossary",
    "capability": "capability", "capabilities": "capability", "expert": "expert", "experts": "expert",
    "contract": "contract", "contracts": "contract", "workflow": "workflow", "workflows": "workflow",
    "doc": "doc", "docs": "doc", "document": "doc", "documents": "doc",
}
ROLE_FILES = {
    "/api/v1/panorama": "panorama.json", "/api/v1/role/pm": "pm-studio.json",
    "/api/v1/role/architect": "architecture.json", "/api/v1/role/rd": "rd-workbench.json",
}
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8", ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8", ".md": "text/markdown; charset=utf-8",
    ".txt": "text/plain; charset=utf-8", ".yaml": "text/yaml; charset=utf-8", ".yml": "text/yaml; charset=utf-8",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2",
}
ASCII_TOKEN_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]*")
CJK_RUN_RE = re.compile(r"[\u4e00-\u9fff]+")
WINDOWS_DRIVE_RE = re.compile(r"^[A-Za-z]:")
FRONTMATTER_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---\r?\n", re.S)


@dataclass(frozen=True)
class PortalConfig:
    root: Path; docs_dir: Path; data_dir: Path; db_path: Path; builder_script: Path; checker_script: Path; hardening: _sh.HardeningConfig

    @classmethod
    def from_root(cls, root: Path, *, db_path: Path | None = None, no_rebuild: bool | None = None) -> PortalConfig:
        r, d = root.resolve(), root.resolve() / "docs"
        h = _sh.HardeningConfig.from_env(r, db_path=db_path, no_rebuild=no_rebuild)
        return cls(r, d, d / "portal" / "data", h.db_path, r / "scripts" / "build_soul_portal_data.py", r / "scripts" / "check_supply_pack_readiness.py", h)


def _decode_rounds(raw: str, max_rounds: int = 3) -> list[str]:
    seen, cur = [raw], raw
    for _ in range(max_rounds):
        nxt = unquote(cur)
        if nxt == cur:
            break
        seen.append(nxt); cur = nxt
    return seen


def has_forbidden_path_token(raw: str) -> str | None:
    """Fail-closed check against raw and multi-decoded path strings."""
    for variant in _decode_rounds(raw):
        if "\x00" in variant:
            return "null byte rejected"
        if "\\" in variant:
            return "backslash rejected"
        if ".." in variant:
            return "parent traversal rejected"
        low = variant.lower()
        for bad in FORBIDDEN_SUBSTRINGS:
            if bad in low:
                return f"forbidden segment '{bad}' rejected"
        if any(seg.startswith(".") and seg != ".well-known" for seg in variant.split("/")):
            return "hidden path segment rejected"
    return None


def _is_within(target: Path, base: Path) -> bool:
    try:
        target.relative_to(base); return True
    except ValueError:
        return False


def _checked_file(candidate: Path, base: Path) -> tuple[str, Path | str]:
    target = candidate.resolve()
    if not _is_within(target, base):
        return ("forbidden", "symlink escape rejected")
    return ("file", target) if target.is_file() else ("not_found", "file not found")


def _raw_query_values(raw_query: str, name: str) -> list[str]:
    return [v if sep else "" for pair in raw_query.split("&") if pair
            for k, sep, v in [pair.partition("=")] if unquote(k) == name]


def resolve_static_request(cfg: PortalConfig, raw_path: str) -> tuple[str, Path | str]:
    if reason := has_forbidden_path_token(raw_path):
        return ("forbidden", reason)
    decoded = unquote(raw_path)
    if not decoded.startswith("/"):
        return ("forbidden", "path must start with '/'")
    if decoded in ("/", "/portal"):
        return ("redirect", "/portal/")
    direct = {
        "/constitution-manifest.json": cfg.docs_dir / "constitution-manifest.json",
        "/docs/constitution-manifest.json": cfg.docs_dir / "constitution-manifest.json",
        "/index.html": cfg.docs_dir / "index.html",
        "/docs/index.html": cfg.docs_dir / "index.html",
    }
    if decoded in direct:
        return _checked_file(direct[decoded], cfg.docs_dir)
    rel = decoded.lstrip("/")
    if rel in ROOT_STATIC_FILES:
        return _checked_file(cfg.root / rel, cfg.root)
    parts = [p for p in rel.split("/") if p]
    if not parts:
        return ("redirect", "/portal/")
    if parts[0] == "docs":
        if len(parts) < 2 or parts[1] not in DOCS_SUBDIRS:
            return ("not_found", "path not whitelisted")
        sub_parts = parts[1:]
    elif parts[0] in DOCS_SUBDIRS:
        sub_parts = parts
    else:
        return ("forbidden", "forbidden segment 'scripts' rejected") if parts[0] == "scripts" else ("not_found", "path not whitelisted")
    candidate = cfg.docs_dir.joinpath(*sub_parts).resolve()
    if not _is_within(candidate, cfg.docs_dir):
        return ("forbidden", "symlink escape rejected")
    if candidate.is_dir():
        return ("redirect", decoded + "/") if not decoded.endswith("/") else _checked_file(candidate / "index.html", cfg.docs_dir)
    return ("file", candidate) if candidate.is_file() else ("not_found", "file not found")


def resolve_document_request(cfg: PortalConfig, raw_vals: list[str], decoded_val: str) -> tuple[str, Path | str, str]:
    for candidate in (*raw_vals, decoded_val):
        if reason := has_forbidden_path_token(candidate):
            return ("forbidden", reason, "")
    cleaned = decoded_val.strip()
    if not cleaned:
        return ("bad_request", "missing query parameter 'path'", "")
    if cleaned.startswith("/") or WINDOWS_DRIVE_RE.match(cleaned) or cleaned.endswith("/"):
        return ("forbidden", "absolute or directory path rejected", "")
    norm = PurePosixPath(cleaned).as_posix()
    if norm in ROOT_STATIC_FILES:
        status, tgt = _checked_file(cfg.root / norm, cfg.root)
        return (status, tgt, norm)
    parts = norm.split("/")
    if len(parts) < 3 or parts[0] != "docs" or parts[1] not in DOCS_SUBDIRS:
        return ("forbidden", "path outside document whitelist", "")
    if PurePosixPath(parts[-1]).suffix.lower() not in DOCUMENT_ALLOWED_EXTS:
        return ("forbidden", "document extension not allowed", "")
    status, tgt = _checked_file(cfg.root / norm, cfg.docs_dir)
    return (status, tgt, norm)


def parse_simple_frontmatter(text: str) -> dict[str, Any]:
    """Minimal stdlib YAML frontmatter parser for `.md` headers."""
    match = FRONTMATTER_RE.match(text)
    if not match:
        return {}
    out: dict[str, Any] = {}
    list_key: str | None = None
    for raw_line in match.group(1).splitlines():
        line = raw_line.rstrip()
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if line.startswith(("  - ", "- ")) and list_key:
            out.setdefault(list_key, []).append(line.split("-", 1)[1].strip().strip("\"'"))
            continue
        if ":" not in line:
            continue
        key, _, val = line.partition(":")
        key, val = key.strip(), val.strip()
        if not val:
            list_key, out[key] = key, []
        elif val.lower() in ("true", "false"):
            list_key, out[key] = None, val.lower() == "true"
        elif val.startswith("[") and val.endswith("]"):
            list_key, out[key] = None, [x.strip().strip("\"'") for x in val[1:-1].split(",") if x.strip()]
        else:
            list_key, out[key] = None, val.strip("\"'")
    return out


def _escape_like(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _fts_quote(token: str) -> str:
    return '"' + token.replace('"', '""') + '"'


def build_fts_query(keyword: str) -> str | None:
    """Compile mixed ASCII/hyphenated/CJK keywords into a safe FTS5 MATCH string."""
    clauses = [_fts_quote(tok) for tok in ASCII_TOKEN_RE.findall(keyword)]
    for seg in CJK_RUN_RE.findall(keyword):
        if len(seg) < 2:
            return None
        bg_expr = " AND ".join(_fts_quote(seg[i:i + 2]) for i in range(len(seg) - 1))
        clauses.append(f"(cjk_grams : ({bg_expr}) OR {_fts_quote(seg)})")
    return " AND ".join(clauses) if clauses else None


def _make_like_snippet(body: str, title: str, keyword: str) -> str:
    src = body or title or ""
    idx = src.lower().find(keyword.lower())
    if idx < 0:
        return html.escape(src[:160]) + ("…" if len(src) > 160 else "")
    start, end = max(0, idx - 36), min(len(src), idx + len(keyword) + 60)
    return (
        ("…" if start > 0 else "") + html.escape(src[start:idx])
        + f"<mark>{html.escape(src[idx:idx + len(keyword)])}</mark>"
        + html.escape(src[idx + len(keyword):end]) + ("…" if end < len(src) else "")
    )


def _row_to_result(r: sqlite3.Row, snippet: str, score: float) -> dict[str, Any]:
    return {
        "entity_type": r["entity_type"], "entity_id": r["entity_id"], "title": r["title"],
        "subtitle": r["subtitle"], "snippet": snippet, "score": score,
        "path": r["path"] or "", "url_hash": r["url_hash"] or "",
    }


def _clock_is_valid(clock: dict[str, Any]) -> bool:
    days = clock.get("days_remaining")
    return (str(clock.get("status", "")).lower() not in ("expired", "overdue", "invalid")
            and isinstance(days, (int, float)) and not isinstance(days, bool) and days >= 0)


class PortalStore:
    """Thread-safe read-only accessor over compiled JSON shards and SQLite FTS5."""

    def __init__(self, cfg: PortalConfig) -> None:
        self.cfg = cfg

    def _open_ro(self) -> sqlite3.Connection:
        conn = sqlite3.connect(_sh.sqlite_ro_uri(self.cfg.db_path, self.cfg.hardening.db_immutable), uri=True, timeout=5.0, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def warmup(self) -> int: return _sh.warmup_sqlite_fts(self.cfg.db_path, self.cfg.hardening.db_immutable)

    def read_json_bytes(self, filename: str) -> bytes:
        return (self.cfg.data_dir / filename).read_bytes()

    def health(self) -> dict[str, Any]:
        panorama = json.loads(self.read_json_bytes("panorama.json").decode("utf-8"))
        with contextlib.closing(self._open_ro()) as conn:
            meta = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM build_meta")}
        clocks = panorama.get("transition_clocks") or []
        return {
            "ok": True, "mode": "fullstack-live",
            "contract_epoch": meta.get("contract_epoch") or panorama.get("contract_epoch"),
            "soul_pin_sha256": meta.get("soul_pin_sha256") or panorama.get("soul_pin_sha256"),
            "entity_counts": panorama.get("entity_counts") or json.loads(meta.get("entity_counts_json", "{}")),
            "clocks": clocks, "clocks_all_valid": bool(clocks) and all(_clock_is_valid(c) for c in clocks),
        }

    def lookup_lineage(self, entity_id: str) -> dict[str, Any] | None:
        q = entity_id.strip()
        if not q:
            return None
        q_low = q.lower()
        q_base = PurePosixPath(q.replace("\\", "/")).name.lower()
        cands = [q] + [q[len(p):] for p in ("docs/contracts/", "contracts/") if q_low.startswith(p)]
        with contextlib.closing(self._open_ro()) as conn:
            for col in ("entity_id = ?", "LOWER(entity_id) = LOWER(?)"):
                for cand in cands:
                    if row := conn.execute(f"SELECT entity_id, entity_type, payload_json FROM lineage_index WHERE {col}", (cand,)).fetchone():
                        p = json.loads(row["payload_json"])
                        return {"ok": True, **p} if isinstance(p, dict) else {"ok": True, "entity_id": row["entity_id"], "entity_type": row["entity_type"], "data": p}
            matches: list[tuple[int, dict[str, Any]]] = []
            for row in conn.execute("SELECT entity_id, payload_json FROM lineage_index WHERE entity_type IN ('contract', 'doc', 'sdp_schema')"):
                p = json.loads(row["payload_json"])
                eid_low = str(row["entity_id"]).lower()
                vals = [eid_low, eid_low.split(":", 1)[-1], *(str(p.get(k, "")).lower() for k in ("path", "file", "rel_path", "contract_path"))]
                rank = 0 if any(v == q_low for v in vals if v) else (1 if eid_low == q_base else (2 if any(PurePosixPath(v).name == q_base for v in vals if v) else (3 if any(v.endswith("/" + q_low) for v in vals if v) else 9)))
                if rank < 9:
                    matches.append((rank, p))
            if matches:
                matches.sort(key=lambda x: (x[0], len(str(x[1].get("entity_id", ""))), str(x[1].get("entity_id", ""))))
                return {"ok": True, **matches[0][1]}
        if "/" in q and not q_low.endswith((".md", ".json", ".yaml", ".yml", ".py", ".mjs", ".ts", ".tsx")):
            parts = [x.strip() for x in q.split("/") if x.strip()]
            found = [res for part in parts if "/" not in part and (res := self.lookup_lineage(part))]
            if len(parts) >= 2 and found:
                agg = {k: list(dict.fromkeys(v for pt in found for v in (pt.get("links") or {}).get(k, []))) for k in ("decisions", "capabilities", "experts", "duty_slots", "contracts", "workflows", "code_anchors")}
                return {"ok": True, "entity_id": q, "entity_type": "composite", "title": " / ".join(str(pt.get("entity_id", "")) for pt in found), "subtitle": f"复合血缘聚合（{len(found)}/{len(parts)} 项命中）", "parts": found, "links": agg}
        return None

    def search(self, keyword: str, category: str, limit: int) -> dict[str, Any]:
        t0, q = time.perf_counter(), keyword.strip()
        if not q:
            return {"ok": True, "query": "", "category": category, "count": 0, "elapsed_ms": 0.0, "results": []}
        results: list[dict[str, Any]] = []
        fts_expr = build_fts_query(q)
        with contextlib.closing(self._open_ro()) as conn:
            if fts_expr:
                try:
                    results = self._run_fts(conn, fts_expr, category, limit)
                except sqlite3.OperationalError:
                    results = []
            if not results:
                results = self._run_like_fallback(conn, q, category, limit)
        return {
            "ok": True, "query": q, "category": category, "count": len(results),
            "elapsed_ms": round((time.perf_counter() - t0) * 1000.0, 2), "results": results,
        }

    @staticmethod
    def _run_fts(conn: sqlite3.Connection, match_expr: str, category: str, limit: int) -> list[dict[str, Any]]:
        cat_sql, params = (" AND entity_type = ?", [match_expr, category, limit]) if category != "all" else ("", [match_expr, limit])
        sql = ("SELECT entity_type, entity_id, title, subtitle, snippet(portal_fts, 4, '<mark>', '</mark>', '…', 24) AS snip, "
               f"bm25(portal_fts) AS rank, path, url_hash FROM portal_fts WHERE portal_fts MATCH ?{cat_sql} ORDER BY rank LIMIT ?")
        return [_row_to_result(r, r["snip"] or "", round(-float(r["rank"]), 4) if r["rank"] is not None else 0.0)
                for r in conn.execute(sql, params)]

    @staticmethod
    def _run_like_fallback(conn: sqlite3.Connection, q: str, category: str, limit: int) -> list[dict[str, Any]]:
        pat = f"%{_escape_like(q)}%"
        cat_sql, cat_args = (" AND entity_type = ?", [category]) if category != "all" else ("", [])
        sql = ("SELECT entity_type, entity_id, title, subtitle, body, path, url_hash FROM portal_fts "
               "WHERE (entity_id LIKE ? ESCAPE '\\' OR title LIKE ? ESCAPE '\\' OR subtitle LIKE ? ESCAPE '\\' "
               f"OR body LIKE ? ESCAPE '\\' OR tags LIKE ? ESCAPE '\\'){cat_sql} "
               "ORDER BY CASE WHEN entity_id LIKE ? ESCAPE '\\' THEN 0 WHEN title LIKE ? ESCAPE '\\' THEN 1 ELSE 2 END LIMIT ?")
        return [_row_to_result(r, _make_like_snippet(r["body"] or "", r["title"] or "", q), 1.0)
                for r in conn.execute(sql, [pat, pat, pat, pat, pat, *cat_args, pat, pat, limit])]


class SandboxService:
    """Thread-safe lazy loader over `scripts/check_supply_pack_readiness.py`."""

    def __init__(self, cfg: PortalConfig) -> None:
        self.cfg, self._lock, self._checker, self._truth = cfg, threading.Lock(), None, None

    def _ensure_loaded(self) -> tuple[Any, Any]:
        if self._checker is not None and self._truth is not None:
            return (self._checker, self._truth)
        with self._lock:
            if self._checker is None:
                spec = importlib.util.spec_from_file_location("portal_supply_checker", self.cfg.checker_script)
                if spec is None or spec.loader is None:
                    raise RuntimeError(f"cannot load {self.cfg.checker_script}")
                mod = importlib.util.module_from_spec(spec)
                sys.modules[spec.name] = mod
                spec.loader.exec_module(mod)
                self._checker, self._truth = mod, mod.load_contract_truth(self.cfg.root)
        return (self._checker, self._truth)

    @staticmethod
    def _split_hits(raw_hits: list[Any], profile: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        if profile == "upstream-repo":
            return ([h._asdict() for h in raw_hits if h.rule_id != "RULE-CLEANROOM-RED-SOURCE"],
                    [h._asdict() for h in raw_hits if h.rule_id == "RULE-CLEANROOM-RED-SOURCE"])
        return ([h._asdict() for h in raw_hits], [])

    def precheck_text(self, content: str, profile: str) -> dict[str, Any]:
        checker, truth = self._ensure_loaded()
        blocking, warnings = self._split_hits(checker.scan_text(content, truth, location="<sandbox>", include_d04_05=(profile == "store-payload")), profile)
        return {
            "ok": True, "mode": "text", "profile": profile, "verdict": "PASS" if not blocking else "FAIL",
            "total_hits": len(blocking), "rule_counts": dict(sorted(Counter(h["rule_id"] for h in blocking).items())),
            "hits": blocking, "audit_warning_count": len(warnings), "audit_warnings": warnings,
        }

    def precheck_manifest(self, content: str, profile: str) -> dict[str, Any]:
        checker, truth = self._ensure_loaded()
        doc = json.loads(content)
        issues = [i._asdict() for i in checker.validate_manifest(doc, truth)]
        is_manifest = isinstance(doc, dict) and doc.get("manifest_schema") == checker.MANIFEST_SCHEMA_ID
        raw_hits = checker.scan_text(content, truth, location="<sandbox-manifest>",
                                     include_d04_05=(profile == "store-payload" and not is_manifest))
        if profile == "store-payload" and is_manifest:
            pairs: list[tuple[str, str]] = []
            checker._collect_strings(doc.get("seller_copy_preview"), "seller_copy_preview", pairs)
            for field_path, val in pairs:
                raw_hits.extend(checker.scan_text(val, truth, location=field_path, include_d04_05=True))
        blocking, warnings = self._split_hits(raw_hits, profile)
        clusters = {
            f"cluster{k}": {"passed": not items, "issue_count": len(items), "issues": items}
            for k in range(1, 6) for items in [[i for i in issues if i["cluster"] == f"cluster{k}"]]
        }
        return {
            "ok": True, "mode": "manifest", "profile": profile,
            "verdict": "PASS" if (not issues and not blocking) else "FAIL",
            "issue_count": len(issues), "clusters": clusters, "issues": issues,
            "total_hits": len(blocking), "rule_counts": dict(sorted(Counter(h["rule_id"] for h in blocking).items())),
            "hits": blocking, "audit_warning_count": len(warnings), "audit_warnings": warnings,
        }


class PortalHTTPServer(ThreadingHTTPServer):
    allow_reuse_address, daemon_threads, request_queue_size = True, True, 128

    def __init__(self, server_address: tuple[str, int], cfg: PortalConfig, quiet: bool = False) -> None:
        self.cfg, self.hardening, self.quiet = cfg, cfg.hardening, quiet
        self.store, self.sandbox = PortalStore(cfg), SandboxService(cfg)
        self.sandbox_sem = threading.BoundedSemaphore(cfg.hardening.sandbox_concurrency)
        self.store.warmup(); self.sandbox._ensure_loaded()
        super().__init__(server_address, PortalHandler)


class PortalHandler(BaseHTTPRequestHandler):
    server: PortalHTTPServer
    protocol_version = "HTTP/1.1"

    def setup(self) -> None: super().setup(); self.request.settimeout(self.server.hardening.socket_timeout)
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        if not self.server.quiet: sys.stderr.write(f"[portal] {self.address_string()} - {format % args}\n")

    def _send(self, status: int, body: bytes, ctype: str, *, headers: dict[str, str] | None = None, cache: str = "no-store", content_length: int | None = None) -> None:
        self.send_response(status)
        clen = len(body) if content_length is None else content_length
        for k, v in (("Content-Type", ctype), ("Content-Length", str(clen)), ("X-Content-Type-Options", "nosniff"),
                     ("X-Frame-Options", "SAMEORIGIN"), ("Referrer-Policy", "no-referrer"), ("Cache-Control", cache), ("X-Sage-Portal-Mode", "fullstack-live"), *((headers or {}).items())):
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD" and body: self.wfile.write(body)

    def _json(self, status: int, payload: Any, *, headers: dict[str, str] | None = None) -> None:
        self._send(status, json.dumps(payload, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8", headers=headers)
    def _err(self, status: int, msg: str, *, headers: dict[str, str] | None = None, **extra: Any) -> None:
        self._json(status, {"ok": False, "error": msg, **extra}, headers=headers)
    def do_HEAD(self) -> None: self._dispatch_read()
    def do_GET(self) -> None: self._dispatch_read()
    def _reject_method(self) -> None: self._err(HTTPStatus.METHOD_NOT_ALLOWED, f"method {self.command} not allowed", headers={"Allow": "GET, HEAD, POST"})
    do_OPTIONS = do_PUT = do_DELETE = do_PATCH = _reject_method

    def _dispatch_read(self) -> None:
        parsed = urlsplit(self.path)
        if parsed.path == "/favicon.ico": return self._send(HTTPStatus.NO_CONTENT, b"", "image/x-icon")
        if parsed.path.startswith("/api/"): return self._handle_api_get(parsed.path, parsed.query)
        action, target = resolve_static_request(self.server.cfg, parsed.path)
        if action == "redirect":
            return self._send(HTTPStatus.FOUND, b"", "text/plain; charset=utf-8", headers={"Location": _sh.append_query(str(target), parsed.query)})
        if action != "file":
            return self._err(HTTPStatus.FORBIDDEN if action == "forbidden" else HTTPStatus.NOT_FOUND, f"Forbidden: {target}" if action == "forbidden" else str(target))
        fp, ctype = Path(target), CONTENT_TYPES.get(Path(target).suffix.lower(), "application/octet-stream")
        if parsed.path == "/index.html":
            return self._send(HTTPStatus.OK, _sh.rewrite_root_index_html(fp.read_text(encoding="utf-8")).encode("utf-8"), ctype, cache="no-cache")
        if self.command == "HEAD":
            return self._send(HTTPStatus.OK, b"", ctype, cache="no-cache", content_length=fp.stat().st_size)
        self._send(HTTPStatus.OK, fp.read_bytes(), ctype, cache="no-cache")

    def _handle_api_get(self, path: str, raw_query: str) -> None:
        if reason := has_forbidden_path_token(path):
            return self._err(HTTPStatus.FORBIDDEN, f"Forbidden: {reason}")
        qs = parse_qs(raw_query, keep_blank_values=True)
        try:
            if path == "/api/v1/health":
                return self._json(HTTPStatus.OK, self.server.store.health())
            if path in ROLE_FILES:
                return self._send(HTTPStatus.OK, self.server.store.read_json_bytes(ROLE_FILES[path]), "application/json; charset=utf-8")
            if path == "/api/v1/lineage":
                eid = (qs.get("id") or [""])[0]
                if not eid.strip():
                    return self._err(HTTPStatus.BAD_REQUEST, "missing query parameter 'id'")
                res = self.server.store.lookup_lineage(eid)
                return self._json(HTTPStatus.OK, res) if res else self._err(HTTPStatus.NOT_FOUND, "lineage entity not found", id=eid)
            if path == "/api/v1/search":
                raw_cat = (qs.get("category") or ["all"])[0].strip().lower() or "all"
                norm_cat = CATEGORY_ALIASES.get(raw_cat)
                if norm_cat is None:
                    return self._err(HTTPStatus.BAD_REQUEST, f"invalid category '{raw_cat}'")
                try:
                    limit = max(1, min(MAX_SEARCH_LIMIT, int((qs.get("limit") or [str(DEFAULT_SEARCH_LIMIT)])[0].strip())))
                except ValueError:
                    return self._err(HTTPStatus.BAD_REQUEST, "limit must be an integer")
                return self._json(HTTPStatus.OK, {**self.server.store.search((qs.get("q") or [""])[0], norm_cat, limit), "source": "fullstack-live"})
            if path == "/api/v1/document":
                status, target, norm_rel = resolve_document_request(self.server.cfg, _raw_query_values(raw_query, "path"), (qs.get("path") or [""])[0])
                if status != "file":
                    code = {"forbidden": HTTPStatus.FORBIDDEN, "bad_request": HTTPStatus.BAD_REQUEST, "not_found": HTTPStatus.NOT_FOUND}[status]
                    return self._err(code, f"Forbidden: {target}" if status == "forbidden" else str(target))
                fp = Path(target)
                raw_bytes = fp.read_bytes()
                text = raw_bytes.decode("utf-8")
                return self._json(HTTPStatus.OK, {
                    "ok": True, "source": "fullstack-live", "path": norm_rel, "size_bytes": len(raw_bytes), "line_count": len(text.splitlines()),
                    "frontmatter": parse_simple_frontmatter(text) if fp.suffix.lower() == ".md" else {}, "content": text,
                })
            return self._err(HTTPStatus.NOT_FOUND, "API endpoint not found")
        except FileNotFoundError as exc:
            return self._err(HTTPStatus.NOT_FOUND, str(exc))
        except Exception as exc:
            return self._err(HTTPStatus.INTERNAL_SERVER_ERROR, f"internal error: {type(exc).__name__}")

    def do_POST(self) -> None:
        raw_path = urlsplit(self.path).path
        if reason := has_forbidden_path_token(raw_path): return self._err(HTTPStatus.FORBIDDEN, f"Forbidden: {reason}")
        if raw_path != "/api/v1/sandbox/precheck": return self._err(HTTPStatus.NOT_FOUND, "API endpoint not found")
        payload, err = _sh.read_precheck_payload(self, self.server.hardening)
        if err is not None:
            code, msg, close_conn = err
            if close_conn: self.close_connection = True
            return self._err(code, msg, headers={"Connection": "close"} if close_conn else None)
        assert payload is not None
        mode, profile, content = payload.get("mode"), payload.get("profile", "store-payload"), payload.get("content")
        if mode not in ("text", "manifest", "sdp01-contract") or profile not in ("store-payload", "upstream-repo") or not isinstance(content, str):
            return self._err(HTTPStatus.BAD_REQUEST, "expected mode in (text, manifest, sdp01-contract), valid profile, and string content")
        if not self.server.sandbox_sem.acquire(blocking=False):
            return self._err(HTTPStatus.TOO_MANY_REQUESTS, "sandbox concurrency limit reached")
        try:
            if mode == "sdp01-contract":
                res = _sdp_sbx.run_sdp01_precheck(self.server.cfg.root, content, str(payload.get("subkind") or payload.get("subtype") or "auto"), profile)
            else:
                res = self.server.sandbox.precheck_text(content, profile) if mode == "text" else self.server.sandbox.precheck_manifest(content, profile)
            return self._json(HTTPStatus.OK, res)
        except ValueError as exc:
            return self._err(HTTPStatus.BAD_REQUEST, f"invalid manifest JSON: {exc}")
        except Exception as exc:
            return self._err(HTTPStatus.INTERNAL_SERVER_ERROR, f"sandbox error: {type(exc).__name__}")
        finally:
            self.server.sandbox_sem.release()


def ensure_data_built(cfg: PortalConfig, rebuild: bool = False) -> None:
    if cfg.hardening.no_rebuild: _sh.assert_prebuilt_artifacts(cfg.data_dir, cfg.db_path); return
    if rebuild or not (cfg.data_dir / "panorama.json").is_file() or not cfg.db_path.is_file():
        subprocess.run([sys.executable, str(cfg.builder_script), "--db-out", str(cfg.db_path)], cwd=cfg.root, check=True)


def _http_call(base_url: str, path: str, *, method: str = "GET", payload: dict[str, Any] | None = None) -> tuple[int, str, float]:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8") if payload is not None else None
    req = Request(f"{base_url}{path}", data=data, headers={"Content-Type": "application/json"} if data else {}, method=method)
    t0 = time.perf_counter()
    try:
        with urlopen(req, timeout=10.0) as resp:
            return (resp.status, resp.read().decode("utf-8"), round((time.perf_counter() - t0) * 1000.0, 2))
    except HTTPError as err:
        return (err.code, err.read().decode("utf-8"), round((time.perf_counter() - t0) * 1000.0, 2))


def run_self_test(cfg: PortalConfig) -> int:
    ensure_data_built(cfg, rebuild=False)
    server = PortalHTTPServer(("127.0.0.1", 0), cfg, quiet=True)
    base_url = f"http://127.0.0.1:{server.server_address[1]}"
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    notes, failures = [], []
    def expect(cond: bool, msg: str) -> None:
        (notes if cond else failures).append(f"{'PASS' if cond else 'FAIL'} {msg}")
    try:
        core = ["/api/v1/health", "/api/v1/panorama", "/api/v1/role/pm", "/api/v1/role/architect", "/api/v1/role/rd"]
        lin_ids = [
            "AGT-006", "D-88", "D04-06", "ST-007", "contracts-pin.json",
            "INV-01", "P-01a", "TR-EPOCH14-MIN-VERSION-WINDOW", "BVS-01", "CVS-04", "CB-FC-001", "CB-V2-005", "RG-07", "RT-05",
            "BUNDLE-COLD-01", "CON-01", "P-07", "P-08", "P-07/P-08", "nfr-slo-compliance-v1.md", "README.md", "sage_search", "RULE-CLEANROOM-RED-SOURCE",
            "SVC-01", "GAP-01", "M01", "LOOP-01", "WP-D03-01", "XREPO-02", "SOUL-26",
        ]
        s_terms = ["VOC", "GATE-ADM-7D", "AGT-006", "评论", '"()*:^', "M01", "UD-29", "SVC-03", "GAP-01", "WP-D03-01"]
        with ThreadPoolExecutor(max_workers=8) as pool:
            core_res = dict(zip(core, pool.map(lambda p: _http_call(base_url, p), core)))
            lin_res = dict(zip(lin_ids, pool.map(lambda i: _http_call(base_url, f"/api/v1/lineage?{urlencode({'id': i})}"), lin_ids)))
            s_res = dict(zip(s_terms, pool.map(lambda q: _http_call(base_url, f"/api/v1/search?{urlencode({'q': q})}"), s_terms)))
        h_code, h_body, h_ms = core_res["/api/v1/health"]
        health = json.loads(h_body) if h_code == 200 else {}
        c = health.get("entity_counts", {})
        expect(h_code == 200 and health.get("ok") is True and health.get("mode") == "fullstack-live", f"health 200 ({h_ms}ms)")
        expect(c.get("contracts") == 51 and c.get("experts") == 53 and c.get("capabilities") == 108 and c.get("decisions") == 88
               and c.get("glossary") == 106 and len(health.get("clocks", [])) == 4 and health.get("clocks_all_valid") is True,
               f"denominators={c} clocks={len(health.get('clocks', []))} valid={health.get('clocks_all_valid')}")
        for p in core[1:]:
            code, body, ms = core_res[p]
            expect(code == 200 and bool(json.loads(body)), f"{p} -> {code} ({ms}ms)")
        req_blocks = {
            "/api/v1/panorama": ("p02_house", "p03_roadmap"),
            "/api/v1/role/pm": ("p04_mindmap", "p05_matrix", "p06_onboarding"),
            "/api/v1/role/architect": ("p07_convergence", "p08_ontology", "p09_governance"),
            "/api/v1/role/rd": ("p10_gateway", "p11_trace_hub", "p12_sandbox_meta"),
        }
        rd_j = json.loads(core_res["/api/v1/role/rd"][1]) if core_res["/api/v1/role/rd"][0] == 200 else {}
        mi = (rd_j.get("p11_trace_hub") or {}).get("mcp_inspector") or {}
        et = (rd_j.get("p11_trace_hub") or {}).get("error_treemap") or {}
        expect(mi.get("total_tools") == 11 and et.get("total_http_codes") == 131 and et.get("total") == 135, f"p11 mcp={mi.get('total_tools')} errs={et.get('total_http_codes')}/{et.get('total')}")
        cat_j = json.loads((cfg.data_dir / "catalog-index.json").read_text(encoding="utf-8"))
        expect(cat_j.get("p13_galaxy", {}).get("total_items") == 456 + c.get("docs", 41) and len(cat_j.get("p14_disambiguation", {}).get("pairs_5", [])) == 5 and cat_j.get("p15_reader_tree", {}).get("total_files") == 51 + c.get("docs", 41), "p13-p15 denominators")
        comp = json.loads(lin_res["P-07/P-08"][1]) if lin_res["P-07/P-08"][0] == 200 else {}
        expect(comp.get("entity_type") == "composite" and len(comp.get("parts", [])) == 2, f"composite lineage P-07/P-08 -> {comp.get('entity_type')}")
        rm_j = json.loads(lin_res["README.md"][1]) if lin_res["README.md"][0] == 200 else {}
        expect(rm_j.get("entity_id") == "README.md", f"root README.md precedence -> {rm_j.get('entity_id')}")
        for ep, keys in req_blocks.items():
            payload = json.loads(core_res[ep][1]) if core_res[ep][0] == 200 else {}
            miss = [k for k in keys if not payload.get(k)]
            expect(not miss, f"{ep} story blocks={list(keys)} missing={miss}")
        pano_j = json.loads(core_res["/api/v1/panorama"][1]) if core_res["/api/v1/panorama"][0] == 200 else {}
        expect(len(pano_j.get("operating_loop", [])) == 8 and len(pano_j.get("p02_house", {}).get("desktop_modules", [])) == 13
               and len(pano_j.get("p02_house", {}).get("platform_services", [])) == 8 and cat_j.get("plain_glossary_count", 0) >= 490,
               f"wave_p2 loop={len(pano_j.get('operating_loop', []))} mods={len(pano_j.get('p02_house', {}).get('desktop_modules', []))} svcs={len(pano_j.get('p02_house', {}).get('platform_services', []))} glossary={cat_j.get('plain_glossary_count', 0)}")
        clock_ids = [x.get("policy_id") for x in pano_j.get("transition_clocks", [])]
        expect(clock_ids == ["TR-EPOCH14-MIN-VERSION-WINDOW", "TR-D71-GOV-WRITE-SCOPE", "TR-D70-ACCOUNT-REQUIRED-ALIAS", "TR-D87-LEGACY-STATE-PROJECTION"], f"clocks sorted={clock_ids}")
        for lid, (code, body, ms) in lin_res.items():
            expect(code == 200 and json.loads(body).get("ok") is True, f"lineage {lid} -> {code} ({ms}ms)")
        for term, (code, body, _) in s_res.items():
            data = json.loads(body) if code == 200 else {}
            expect((code == 200) if term == '"()*:^' else (code == 200 and data.get("count", 0) > 0),
                   f"search {term!r} count={data.get('count', 0)} elapsed_ms={data.get('elapsed_ms')}")
        blocked = "dr" + "afts" + "/secret.md"
        for url_p, exp, label in (
            (f"/api/v1/document?{urlencode({'path': blocked})}", 403, "api-doc-blocked-dir"),
            (f"/{blocked}", 403, "static-blocked-dir"),
            (f"/api/v1/document?{urlencode({'path': '../README.md'})}", 403, "api-doc-traversal"),
            ("/%2e%2e/README.md", 403, "static-encoded-traversal"),
            ("/docs/..%2fREADME.md", 403, "static-slash-encoded-traversal"),
            ("/api/v1/document?path=CONSTITUTION.md", 200, "api-doc-constitution"),
        ):
            code, _, ms = _http_call(base_url, url_p)
            expect(code == exp, f"sec {label} -> {code} (expected {exp}, {ms}ms)")
        checker, _ = server.sandbox._ensure_loaded()
        golden = json.dumps(checker._golden_p1(), ensure_ascii=False)
        p_code, p_body, p_ms = _http_call(base_url, "/api/v1/sandbox/precheck", method="POST",
                                          payload={"mode": "manifest", "profile": "store-payload", "content": golden})
        p_json = json.loads(p_body) if p_code == 200 else {}
        expect(p_code == 200 and p_json.get("verdict") == "PASS", f"sandbox golden manifest -> {p_json.get('verdict')} ({p_ms}ms)")
        synth_asin, synth_home, red_tok = "B0" + "8N5WRWNW", "/" + "Users/demo/secret.txt", "SRC-" + "015"
        n_code, n_body, n_ms = _http_call(base_url, "/api/v1/sandbox/precheck", method="POST",
                                          payload={"mode": "text", "profile": "store-payload", "content": f"sample {synth_asin} path={synth_home} code=D04-06"})
        n_json = json.loads(n_body) if n_code == 200 else {}
        no_echo = all(s not in n_body for s in (synth_asin, synth_home, "D04-06"))
        expect(n_code == 200 and n_json.get("verdict") == "FAIL" and no_echo,
               f"sandbox negative(store-payload) -> {n_json.get('verdict')} hits={n_json.get('total_hits')} redacted={no_echo} ({n_ms}ms)")
        u_code, u_body, u_ms = _http_call(base_url, "/api/v1/sandbox/precheck", method="POST",
                                          payload={"mode": "text", "profile": "upstream-repo", "content": f"D04-06 {red_tok}"})
        u_json = json.loads(u_body) if u_code == 200 else {}
        expect(u_code == 200 and u_json.get("verdict") == "PASS" and u_json.get("audit_warning_count", 0) >= 1,
               f"sandbox upstream-repo warn -> {u_json.get('verdict')} warnings={u_json.get('audit_warning_count')} ({u_ms}ms)")
        _sh.run_hardening_self_tests("127.0.0.1", server.server_address[1], cfg, cfg.hardening, expect)
    finally:
        server.shutdown(); server.server_close(); thread.join(timeout=5.0)
    for line in notes: print(line)
    for line in failures: print(line, file=sys.stderr)
    print(f"[self-test] passed={len(notes)} failed={len(failures)}")
    return 0 if not failures else 1


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Sage-Native-soul Portal local full-stack API & static server")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT, help="Repository root directory")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Bind port (default: 8765)")
    parser.add_argument("--db-path", type=Path, default=None, help="Override SQLite FTS5 database path")
    parser.add_argument("--no-rebuild", action="store_true", help="Disable auto-rebuild and fail-fast if artifacts missing")
    parser.add_argument("--rebuild", action="store_true", help="Force rebuild of portal JSON & SQLite index on startup")
    parser.add_argument("--self-test", action="store_true", help="Run concurrent end-to-end API & security self-test")
    args = parser.parse_args(argv)
    cfg = PortalConfig.from_root(args.root, db_path=args.db_path, no_rebuild=True if args.no_rebuild else None)
    if args.self_test:
        return run_self_test(cfg)
    ensure_data_built(cfg, rebuild=args.rebuild)
    server = PortalHTTPServer((args.host, args.port), cfg, quiet=False)
    _sh.install_shutdown_signals(server)
    print(f"[portal] serving Sage-Native-soul Portal at http://{server.server_address[0]}:{server.server_address[1]}/portal/")
    try: server.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt: print("\n[portal] shutting down")
    finally: server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
