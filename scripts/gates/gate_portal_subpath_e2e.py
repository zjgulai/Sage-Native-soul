#!/usr/bin/env python3
"""Gate 14: GitHub Pages subpath (/Sage-Native-soul/) + 3-viewport 15-view Playwright E2E gate."""
from __future__ import annotations

import functools, json, os, re, shutil, socket, subprocess, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit
from urllib.request import urlopen

SCRIPT_PATH = Path(__file__).resolve()
REPO_ROOT = SCRIPT_PATH.parents[2]
HUB_ROOT = SCRIPT_PATH.parents[3]
LOADING_TOKENS = ("读取中", "正在加载", "校验中", "加载索引中")
EXPECTED_NAV = ("生态全景", "产品经理台", "架构师图谱", "研发与沙盒", "知识与契约库")
SEAT_LEVELS: tuple[tuple[str, str, str], ...] = (
    ("panorama", "l1", "P01"), ("panorama", "l2", "P02"), ("panorama", "l3", "P03"),
    ("pm", "l1", "P04"), ("pm", "l2", "P05"), ("pm", "l3", "P06"),
    ("architect", "l1", "P07"), ("architect", "l2", "P08"), ("architect", "l3", "P09"),
    ("rd", "l1", "P10"), ("rd", "l2", "P11"), ("rd", "l3", "P12"),
    ("catalog", "l1", "P13"), ("catalog", "l2", "P14"), ("catalog", "l3", "P15"),
)
FORBIDDEN_CI = ("gradient(", "http://", "https://", "opacity", "innerhtml", "dr" + "afts/")
FORBIDDEN_EXACT = ("五席", "贝塞尔", "原生 SVG", "零外部 CDN", "单主按钮")
ROOT_SLASH_API_RE = re.compile(r"""['"`]/api/""")
EXPECTED_SHOTS = (
    "p1_panorama_1440.png", "p1_panorama_768.png", "p1_panorama_390.png",
    "p1_glossary_hover.png", "p1_pm_l1.png", "p1_arch_l1.png",
    "p1_rd_l3.png", "p1_reader_constitution.png",
    "p2_p01_business_loop.png", "p2_p02_modules_services.png",
    "p2_p06_pricing_workpackages.png", "p2_p09_ud_gap_governance.png",
)
MODULE_CAPS = {
    "product_extractors.py": 580, "governance_builders.py": 580,
    "views-business-loop.js": 560, "views-pm-catalog.js": 620, "views-arch-governance.js": 580,
    "plain_language.py": 550, "plain-glossary.js": 550, "portal-deeplink-tour.js": 560,
    "svg-lightbox.js": 460, "gate_portal_subpath_e2e.py": 620,
}
REQUIRED_MODULES = (
    "docs/portal/js/plain-glossary.js", "scripts/portal_lib/plain_language.py",
    "scripts/portal_lib/product_extractors.py", "scripts/portal_lib/governance_builders.py",
    "docs/portal/js/views-business-loop.js", "docs/portal/js/views-pm-catalog.js",
    "docs/portal/js/views-arch-governance.js", "docs/portal/js/portal-deeplink-tour.js",
    "docs/portal/js/svg-lightbox.js",
)


def _bootstrap_playwright_venv() -> None:
    try:
        import playwright.sync_api  # noqa: F401
        return
    except ImportError:
        pass
    if os.environ.get("SAGE_PORTAL_E2E_REEXEC") == "1":
        raise SystemExit("FAIL playwright not available after sibling venv bootstrap")
    venv_py = HUB_ROOT / "AD-Growth" / ".venv" / "bin" / "python"
    if not venv_py.is_file():
        raise SystemExit(f"FAIL sibling playwright python not found: {venv_py}")
    os.environ["SAGE_PORTAL_E2E_REEXEC"] = "1"
    os.execv(str(venv_py), [str(venv_py), *sys.argv])


def check_static_redlines(root: Path) -> tuple[list[str], dict[str, Any]]:
    errors: list[str] = []
    portal_dir = root / "docs" / "portal"
    portal_src = sorted(p for p in portal_dir.rglob("*") if p.is_file() and p.suffix.lower() in (".html", ".css", ".js"))
    lib_py = sorted(p for p in (root / "scripts" / "portal_lib").rglob("*.py") if "__pycache__" not in p.parts)
    for fp in (*portal_src, *lib_py, root / "scripts" / "serve_soul_portal.py", SCRIPT_PATH):
        if not fp.is_file():
            errors.append(f"missing required source file: {fp.relative_to(root)}")
            continue
        lines = len(fp.read_text(encoding="utf-8").splitlines())
        cap = MODULE_CAPS.get(fp.name, 695)
        if lines >= cap:
            errors.append(f"{fp.relative_to(root).as_posix()}: {lines} lines (limit < {cap})")

    for req_rel in REQUIRED_MODULES:
        if not (root / req_rel).is_file():
            errors.append(f"missing required module: {req_rel}")

    for fp in portal_src:
        rel = fp.relative_to(root).as_posix()
        for lineno, line in enumerate(fp.read_text(encoding="utf-8").splitlines(), 1):
            low = line.lower()
            for tok in FORBIDDEN_CI:
                if tok in low:
                    errors.append(f"{rel}:{lineno}: forbidden token {tok!r}")
            for tok in FORBIDDEN_EXACT:
                if tok in line:
                    errors.append(f"{rel}:{lineno}: forbidden copy token {tok!r}")
            if ROOT_SLASH_API_RE.search(line):
                errors.append(f"{rel}:{lineno}: forbidden root-slash '/api/' literal")

    cat_path = portal_dir / "data" / "catalog-index.json"
    glossary_count = 0
    if not cat_path.is_file():
        errors.append("missing docs/portal/data/catalog-index.json")
    else:
        pg = json.loads(cat_path.read_text(encoding="utf-8")).get("plain_glossary")
        if not isinstance(pg, dict):
            errors.append("catalog-index.json missing dict key 'plain_glossary'")
        else:
            glossary_count = len(pg)
            if glossary_count < 490:
                errors.append(f"plain_glossary count {glossary_count} < 490")
            pg_upper = {str(k).upper(): v for k, v in pg.items()}
            pm_path = portal_dir / "data" / "pm-studio.json"
            wp_ids = [w["wp_id"] for w in json.loads(pm_path.read_text(encoding="utf-8")).get("p06_onboarding", {}).get("initial_work_packages", [])] if pm_path.is_file() else []
            if len(wp_ids) != 18:
                errors.append(f"pm-studio.json initial_work_packages count {len(wp_ids)} != 18")
            required_keys = (
                [f"INV-{i:02d}" for i in range(1, 13)] + [f"D{i:02d}" for i in range(1, 11)]
                + [f"K{i}" for i in range(9)] + [f"M{i}" for i in range(5)]
                + [f"ST-{i:03d}" for i in range(1, 10)] + [f"MGT-{i:03d}" for i in range(1, 4)]
                + [f"AGT-{i:03d}" for i in range(1, 51)] + ["GATE-ADM-7D", "GATE-RUN-7D"]
                + [f"RG-{i:02d}" for i in range(1, 8)] + [f"RT-{i:02d}" for i in range(1, 6)]
                + [f"LOOP-{i:02d}" for i in range(1, 9)] + [f"M{i:02d}" for i in range(1, 14)]
                + [f"SVC-{i:02d}" for i in range(1, 9)] + [f"UD-{i:02d}" for i in range(1, 31)]
                + [f"GAP-{i:02d}" for i in range(1, 21)] + ["SOUL-26", "SOUL-27", "STORE-16", "XREPO-02", "XREPO-06"]
                + [w.upper() for w in wp_ids]
            )
            missing = [k for k in required_keys if k not in pg_upper]
            if missing:
                errors.append(f"plain_glossary missing {len(missing)} required codes: {missing[:12]}")
            ctx_terms = sum(1 for v in pg.values() if isinstance(v, dict) and str(v.get("lineage_id", "")).startswith("glossary:"))
            if ctx_terms < 106:
                errors.append(f"plain_glossary CONTEXT.md glossary terms {ctx_terms} < 106")
    return errors, {"portal_src_files": len(portal_src), "plain_glossary_count": glossary_count}


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return


def _start_static_server(directory: Path) -> tuple[ThreadingHTTPServer, int]:
    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_QuietHandler, directory=str(directory)))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, int(srv.server_address[1])


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _wait_http_200(url: str, timeout_s: float = 12.0) -> None:
    deadline = time.monotonic() + timeout_s
    last_err: Exception | None = None
    while time.monotonic() < deadline:
        try:
            with urlopen(url, timeout=2.0) as resp:
                if resp.status == 200:
                    return
        except Exception as exc:
            last_err = exc
        time.sleep(0.15)
    raise RuntimeError(f"server did not become ready at {url}: {last_err}")


class _PageTracker:
    def __init__(self, *, forbid_root_api: bool) -> None:
        self.forbid_root_api = forbid_root_api
        self.console_errors: list[str] = []; self.page_errors: list[str] = []
        self.bad_responses: list[str] = []; self.root_api_reqs: list[str] = []

    def attach(self, page: Any) -> None:
        page.on("console", lambda m: self.console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: self.page_errors.append(str(e)))
        page.on("response", lambda r: self.bad_responses.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        page.on("request", self._on_request)

    def _on_request(self, req: Any) -> None:
        if self.forbid_root_api and "/api/" in urlsplit(req.url).path:
            self.root_api_reqs.append(req.url)

    def collect(self, label: str) -> list[str]:
        out: list[str] = []
        for tag, items in (
            ("console.error", self.console_errors), ("pageerror", self.page_errors),
            ("HTTP 4xx/5xx", self.bad_responses), ("forbidden /api/ request", self.root_api_reqs),
        ):
            if items:
                out.append(f"[{label}] {tag} ({len(items)}): {items[:4]}")
        return out


WAIT_READY_JS = """([seat, level, bad]) => {
  const pin = (document.getElementById('anchor-pin')?.textContent || '').trim();
  if (!pin || bad.some(t => pin.includes(t))) return false;
  const sec = document.getElementById('seat-' + seat);
  const pane = document.getElementById('pane-' + seat + '-' + level);
  if (!sec || sec.hidden || !pane || pane.hidden) return false;
  const inner = document.body.innerText || '', full = document.body.textContent || '';
  if (bad.some(t => inner.includes(t) || full.includes(t))) return false;
  if (seat === 'catalog' && level === 'l3') {
    const r = document.getElementById('p15-reader-root');
    return !!(r && r.querySelector('.sv-md-body, .sv-md-table, .sv-code-dark') && (r.innerText || '').trim().length > 400);
  }
  return Array.from(pane.querySelectorAll('svg')).some(s => {
    const b = s.getBoundingClientRect();
    return b.width > 20 && b.height > 20 && s.querySelectorAll('*').length > 0;
  });
}"""

INSPECT_VIEW_JS = """([seat, level, bad]) => {
  const inner = document.body.innerText || '', full = document.body.textContent || '';
  const pane = document.getElementById('pane-' + seat + '-' + level);
  const svgs = pane ? Array.from(pane.querySelectorAll('svg')).filter(s => {
    const b = s.getBoundingClientRect();
    return b.width > 20 && b.height > 20 && s.querySelectorAll('*').length > 0;
  }).length : 0;
  const p15Text = (document.getElementById('p15-reader-root')?.innerText || '').trim();
  return {
    pin: (document.getElementById('anchor-pin')?.textContent || '').trim(),
    badge: (document.getElementById('runtime-mode-badge')?.textContent || '').trim(),
    hits: bad.filter(t => inner.includes(t) || full.includes(t)),
    svgs, p15Len: p15Text.length, p15HasConst: p15Text.includes('宪法') || p15Text.includes('Sage'),
  };
}"""

CHECK_NAV_JS = """(expected) => {
  const errs = [], sw = document.documentElement.scrollWidth, iw = window.innerWidth;
  if (sw > iw + 1) errs.push(`overflow scrollWidth=${sw} > innerWidth=${iw}`);
  const barR = document.querySelector('.topbar')?.getBoundingClientRect() || null;
  const navR = document.querySelector('.top-nav')?.getBoundingClientRect() || null;
  const btns = Array.from(document.querySelectorAll('.top-nav .nav-btn'));
  if (btns.length !== expected.length) return [...errs, `nav count=${btns.length}, expected ${expected.length}`];
  const rects = [];
  btns.forEach((btn, i) => {
    const txt = (btn.innerText || btn.textContent || '').trim(), r = btn.getBoundingClientRect();
    if (txt !== expected[i]) errs.push(`nav[${i}] label=${JSON.stringify(txt)}, expected ${JSON.stringify(expected[i])}`);
    if (btn.scrollWidth > btn.clientWidth + 1) errs.push(`nav[${i}] '${txt}' truncated (${btn.scrollWidth}>${btn.clientWidth})`);
    if (r.width <= 0 || r.height <= 0 || r.left < -1 || r.right > iw + 1) errs.push(`nav[${i}] '${txt}' out of viewport`);
    if (navR && (r.left < navR.left - 1 || r.right > navR.right + 1 || r.top < navR.top - 1 || r.bottom > navR.bottom + 1)) errs.push(`nav[${i}] '${txt}' clipped by .top-nav`);
    if (barR && (r.top < barR.top - 1 || r.bottom > barR.bottom + 1)) errs.push(`nav[${i}] '${txt}' clipped by .topbar`);
    rects.push({ txt, r });
  });
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i].r, b = rects[j].r;
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
      errs.push(`nav overlap: '${rects[i].txt}' & '${rects[j].txt}'`);
    }
  }
  return errs;
}"""


def _wait_settled(page: Any, seat: str, level: str, timeout_ms: int = 12000) -> dict[str, Any]:
    page.wait_for_function(WAIT_READY_JS, arg=[seat, level, list(LOADING_TOKENS)], timeout=timeout_ms)
    return page.evaluate(INSPECT_VIEW_JS, [seat, level, list(LOADING_TOKENS)])


def _scroll_section(page: Any, sec_id: str) -> None:
    page.evaluate(
        "(id) => { const el = document.getElementById(id); if (el) window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + window.scrollY - 76)); }",
        sec_id,
    )
    page.wait_for_timeout(120)


def _check_glossary_and_hero(page: Any, shots_dir: Path) -> list[str]:
    errs: list[str] = []
    page.set_viewport_size({"width": 1440, "height": 960})
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(120)

    anchor_borders = page.evaluate(
        "() => Array.from(document.querySelectorAll('.hero-anchor-panel .anchor-row')).map(el => getComputedStyle(el).borderTopWidth)"
    )
    if not anchor_borders or any(b != "0px" for b in anchor_borders):
        errs.append(f"Hero .anchor-row borderTopWidth violation: {anchor_borders}")

    target_box = page.evaluate(
        """() => {
          for (const el of document.querySelectorAll('[data-lineage-id], [data-glossary-key], .pill, .chip-btn, code, .mono')) {
            const t = (el.textContent || '').trim(), lid = el.getAttribute('data-lineage-id') || '', gk = el.getAttribute('data-glossary-key') || '';
            if (!(t.includes('Epoch 1.6') || t.includes('Epoch 1.5') || t.includes('INV-01') || lid === 'INV-01' || gk === 'INV-01' || gk === 'Epoch 1.6' || gk === 'Epoch 1.5')) continue;
            const r = el.getBoundingClientRect();
            if (r.width > 8 && r.height > 8 && r.top >= 0 && r.bottom <= window.innerHeight) return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: t || lid || gk };
          }
          return null;
        }"""
    )
    if not target_box:
        errs.append("no visible Epoch 1.6 / Epoch 1.5 / INV-01 pill found in viewport for glossary hover check")
    else:
        page.mouse.move(target_box["x"], target_box["y"])
        page.wait_for_timeout(320)
        try:
            page.wait_for_selector("#plain-glossary-popover:not([hidden])", timeout=3000)
        except Exception as exc:
            errs.append(f"#plain-glossary-popover did not appear on hover ({target_box['label']}): {exc}")
        else:
            pop = page.evaluate(
                """() => {
                  const el = document.getElementById('plain-glossary-popover');
                  if (!el || el.hidden) return null;
                  const r = el.getBoundingClientRect();
                  const badBorders = Array.from(el.querySelectorAll('*')).map(c => getComputedStyle(c).borderTopWidth).filter(b => b !== '0px');
                  return { visible: r.width > 40 && r.height > 40, text: (el.innerText || '').trim(), badBorders };
                }"""
            )
            if not pop or not pop["visible"]:
                errs.append("#plain-glossary-popover rendered with zero dimensions")
            else:
                if len(pop["text"]) < 20 or not any(k in pop["text"] for k in ("误区", "避免", "注意")):
                    errs.append(f"#plain-glossary-popover missing plain explanation/pitfall: {pop['text'][:120]!r}")
                if pop["badBorders"]:
                    errs.append(f"#plain-glossary-popover inner borderTopWidth violation: {pop['badBorders'][:6]}")
                page.screenshot(path=str(shots_dir / "p1_glossary_hover.png"), full_page=False)
        page.keyboard.press("Escape")
        page.mouse.move(4, 4)
        page.wait_for_timeout(120)

    page.locator("#hero-cta-lineage").click()
    page.wait_for_function(
        "() => { const d = document.getElementById('global-lineage-drawer'); const t = (d?.innerText || '').trim(); return !!(d && !d.hidden && t.includes('INV-01') && !t.includes('查询中') && !t.includes('正在检索')); }",
        timeout=8000,
    )
    page.locator("#lineage-drawer-close").click()
    page.wait_for_timeout(120)

    page.locator("#hero-cta-constitution").click()
    p15 = _wait_settled(page, "catalog", "l3")
    cur_hash = page.evaluate("() => window.location.hash")
    if not cur_hash.startswith("#seat-catalog/l3"):
        errs.append(f"Hero constitution CTA routed to {cur_hash!r}, expected #seat-catalog/l3")
    if not p15["p15HasConst"] or p15["p15Len"] <= 400:
        errs.append(f"P15 did not render CONSTITUTION.md body (len={p15['p15Len']})")
    _scroll_section(page, "seat-catalog")
    page.screenshot(path=str(shots_dir / "p1_reader_constitution.png"), full_page=False)
    return errs


def _check_wave_p2_view(page: Any, pid: str, shots_dir: Path) -> list[str]:
    errs: list[str] = []
    if pid == "P01":
        if page.locator("#p01-loop-root [data-loop-step]").count() != 8: errs.append("[P01] #p01-loop-root != 8 steps")
        before = page.locator("#p01-loop-detail").inner_text()
        page.locator('#p01-loop-root [data-loop-step="LOOP-04"]').click()
        after = page.locator("#p01-loop-detail").inner_text()
        if after == before or "LOOP-04" not in after: errs.append("[P01] clicking LOOP-04 did not update #p01-loop-detail")
        _scroll_section(page, "p01-operating-loop-card")
        page.screenshot(path=str(shots_dir / "p2_p01_business_loop.png"), full_page=False)
    elif pid == "P02":
        if page.locator("#p02-desktop-modules-card [data-module-id]").count() != 13: errs.append("[P02] expected 13 desktop modules")
        if page.locator("#p02-platform-services-card [data-service-id]").count() != 8: errs.append("[P02] expected 8 platform services")
        page.locator('#p02-desktop-modules-card [data-module-id="M05"]').click()
        if "M05" not in page.locator("#p02-module-detail").inner_text(): errs.append("[P02] clicking M05 did not update #p02-module-detail")
        _scroll_section(page, "p02-modules-services-grid")
        page.screenshot(path=str(shots_dir / "p2_p02_modules_services.png"), full_page=False)
    elif pid == "P03":
        txt = page.locator("#p03-honest-boundary-card").inner_text()
        errs.extend(f"[P03] #p03-honest-boundary-card missing {t}" for t in ("XREPO-02", "SOUL-26", "SOUL-27", "STORE-16", "XREPO-06") if t not in txt)
    elif pid == "P05":
        if page.locator("#p05-scenarios-card tbody tr").count() != 52: errs.append("[P05] expected 52 acceptance scenarios")
        page.locator('#p05-scenarios-card [data-p05-filter="d76_priority"]').click()
        if page.locator("#p05-scenarios-card tbody tr").count() != 8: errs.append("[P05] D-76 priority filter != 8 rows")
        page.locator('#p05-scenarios-card [data-p05-filter="all"]').click()
    elif pid == "P06":
        before = page.locator("#p06-plan-recommendation").inner_text()
        page.locator("#p06-credits-input").fill("18000"); page.locator("#p06-credits-input").dispatch_event("input")
        if page.locator("#p06-plan-recommendation").inner_text() == before: errs.append("[P06] #p06-credits-input did not update recommendation")
        if page.locator("#p06-workpackages-card tbody tr").count() != 18: errs.append("[P06] expected 18 WP-* rows")
        page.locator('#p06-workpackages-card button.chip-btn', has_text="已书面独立复验").click()
        if page.locator("#p06-workpackages-card tbody tr").count() != 5: errs.append("[P06] WP verified-written filter != 5 rows")
        page.locator('#p06-workpackages-card button.chip-btn', has_text="W1").click()
        if page.locator("#p06-workpackages-card tbody tr").count() < 1: errs.append("[P06] WP W1 filter returned 0 rows")
        _scroll_section(page, "p06-commercial-card")
        page.screenshot(path=str(shots_dir / "p2_p06_pricing_workpackages.png"), full_page=False)
    elif pid == "P09":
        for dtype, exp in (("ud", 30), ("gap", 20), ("deferred", 4), ("all", 54)):
            page.locator(f'#p09-ud-gap-tracker-card [data-gov-type="{dtype}"]').click()
            if (got := page.locator("#p09-ud-gap-tracker-card tbody tr").count()) != exp:
                errs.append(f"[P09] gov filter {dtype} rendered {got} rows, expected {exp}")
        _scroll_section(page, "p09-ud-gap-tracker-card")
        page.screenshot(path=str(shots_dir / "p2_p09_ud_gap_governance.png"), full_page=False)
    return errs


def _check_wave_p3_interactions(page: Any, mode_label: str) -> list[str]:
    errs: list[str] = []
    page.set_viewport_size({"width": 1440, "height": 960})
    _wait_settled(page, "panorama", "l1")

    page.locator('#pane-panorama-l1 .svg-expand-btn[data-svg-expand="true"]').first.click()
    page.wait_for_selector("#soul-svg-lightbox:not([hidden])", timeout=5000)
    b100 = page.locator("#soul-svg-lightbox .svg-lb-canvas svg").bounding_box()
    page.locator('#soul-svg-lightbox button[data-zoom-set="160"]').click()
    page.wait_for_timeout(120)
    zpct = page.locator("#soul-svg-lightbox").get_attribute("data-zoom-pct")
    b160 = page.locator("#soul-svg-lightbox .svg-lb-canvas svg").bounding_box()
    if zpct != "160": errs.append(f"[{mode_label}] lightbox data-zoom-pct={zpct!r}, expected '160'")
    if not b100 or not b160 or b160["width"] <= b100["width"] * 1.45:
        errs.append(f"[{mode_label}] lightbox 160% width invalid: b100={b100} b160={b160}")
    page.keyboard.press("Escape"); page.wait_for_timeout(120)
    if not page.locator("#soul-svg-lightbox").is_hidden(): errs.append(f"[{mode_label}] #soul-svg-lightbox did not hide on Escape")

    page.locator('#p01-tour-root button[data-tour-route="pm"]').click()
    _wait_settled(page, "pm", "l1")
    h4 = page.evaluate("() => window.location.hash")
    if not h4.startswith("#seat-pm/l1") or not page.locator("#pane-pm-l1").is_visible():
        errs.append(f"[{mode_label}] PM tour stop 1 did not settle at P04: hash={h4!r}")
    if page.locator("#soul-tour-progress-bar:not([hidden])").count() < 1:
        errs.append(f"[{mode_label}] #soul-tour-progress-bar hidden after starting PM tour")
    page.locator("#tour-next-step-btn").click()
    _wait_settled(page, "pm", "l2")
    h5 = page.evaluate("() => window.location.hash")
    if not h5.startswith("#seat-pm/l2") or not page.locator("#pane-pm-l2").is_visible():
        errs.append(f"[{mode_label}] PM tour next step did not settle at P05: hash={h5!r}")
    page.locator("#tour-exit-btn").click()
    if (pedals := page.evaluate("() => document.querySelectorAll('.story-pedal').length")) != 15:
        errs.append(f"[{mode_label}] expected 15 .story-pedal nodes, got {pedals}")

    page.locator('.top-nav .nav-btn[data-seat="pm"]').click()
    page.locator('#seat-pm .level-pill[data-seat="pm"][data-level="l3"]').click()
    _wait_settled(page, "pm", "l3")
    page.locator('#pane-pm-l3 [data-lineage-id="UD-29"]').first.click()
    read_btn = page.locator('#global-lineage-drawer button[data-lineage-read="true"]')
    read_btn.wait_for(state="visible", timeout=8000); read_btn.click()
    _wait_settled(page, "catalog", "l3")
    if "focus=UD-29" not in (h15 := page.evaluate("() => window.location.hash")):
        errs.append(f"[{mode_label}] P15 deep-link hash missing focus=UD-29: {h15!r}")
    try:
        page.wait_for_function(
            "() => { const el = document.querySelector('#p15-reader-root [data-focus-hit]'); if (!el || !el.classList.contains('p15-focus-highlight')) return false; const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const c = el.querySelector('td, th'); return getComputedStyle(el).backgroundColor === 'rgb(243, 238, 255)' || (!!c && getComputedStyle(c).backgroundColor === 'rgb(243, 238, 255)'); }",
            timeout=6000,
        )
    except Exception as exc:
        errs.append(f"[{mode_label}] P15 [data-focus-hit] highlight rgb(243, 238, 255) failed: {exc}")
    page.go_back(); _wait_settled(page, "pm", "l3")
    hback = page.evaluate("() => window.location.hash")
    if not hback.startswith("#seat-pm/l3") or not page.locator("#pane-pm-l3").is_visible():
        errs.append(f"[{mode_label}] page.go_back() did not restore #seat-pm/l3: hash={hback!r}")
    return errs


def _check_live_p2_apis(live_port: int) -> list[str]:
    errs: list[str] = []
    base = f"http://127.0.0.1:{live_port}"
    for ep, key in (("/api/v1/search?q=M01", "count"), ("/api/v1/search?q=UD-29", "count"),
                    ("/api/v1/lineage?id=SVC-01", "ok"), ("/api/v1/lineage?id=GAP-01", "ok")):
        try:
            with urlopen(f"{base}{ep}", timeout=5.0) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                ok = (body.get("count", 0) >= 1) if key == "count" else (body.get("ok") is True)
                if resp.status != 200 or not ok:
                    errs.append(f"[live-api] {ep} unexpected status={resp.status} body_ok={ok}")
        except Exception as exc:
            errs.append(f"[live-api] {ep} failed: {exc}")
    return errs


def run_browser_e2e(root: Path) -> tuple[list[str], dict[str, Any]]:
    from playwright.sync_api import sync_playwright

    errors: list[str] = []
    sim_root, shots_dir = root / "tmp" / "_gh_sim", root / "tmp" / "portal-walkthrough"
    shots_dir.mkdir(parents=True, exist_ok=True)
    static_srv, live_proc = None, None
    summary: dict[str, Any] = {"entries_passed": 0, "views_passed": 0, "screenshots": []}

    try:
        build = subprocess.run(
            [sys.executable, str(root / "scripts" / "build_pages_site.py"), "--out", str(sim_root / "Sage-Native-soul")],
            cwd=root, capture_output=True, text=True,
        )
        if build.returncode != 0:
            return [f"build_pages_site.py failed: {build.stderr or build.stdout}"], summary

        static_srv, static_port = _start_static_server(sim_root)
        static_base = f"http://127.0.0.1:{static_port}"
        live_port = _free_port()
        live_proc = subprocess.Popen(
            [sys.executable, str(root / "scripts" / "serve_soul_portal.py"), "--host", "127.0.0.1", "--port", str(live_port)],
            cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
        )
        _wait_http_200(f"http://127.0.0.1:{live_port}/api/v1/health")
        errors.extend(_check_live_p2_apis(live_port))

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, channel="chrome")
            try:
                entries = (
                    ("entry-no-slash", f"{static_base}/Sage-Native-soul/portal", "panorama", "l1", True),
                    ("entry-slash-hash", f"{static_base}/Sage-Native-soul/portal/#seat-panorama/l1", "panorama", "l1", True),
                    ("entry-index-html", f"{static_base}/Sage-Native-soul/portal/index.html#seat-panorama/l1", "panorama", "l1", True),
                    ("cold-pm-l1", f"{static_base}/Sage-Native-soul/portal/#seat-pm/l1", "pm", "l1", True),
                    ("cold-catalog-l3", f"{static_base}/Sage-Native-soul/portal/#seat-catalog/l3", "catalog", "l3", True),
                    ("live-mode", f"http://127.0.0.1:{live_port}/portal/#seat-panorama/l1", "panorama", "l1", False),
                )
                for label, url, seat, level, forbid_api in entries:
                    ctx = browser.new_context(viewport={"width": 1440, "height": 960})
                    page = ctx.new_page()
                    tr = _PageTracker(forbid_root_api=forbid_api)
                    tr.attach(page)
                    page.goto(url, wait_until="domcontentloaded", timeout=20000)
                    st = _wait_settled(page, seat, level)
                    if not st["pin"] or len(st["pin"]) < 8:
                        errors.append(f"[{label}] #anchor-pin missing real fingerprint: {st['pin']!r}")
                    if st["hits"]:
                        errors.append(f"[{label}] loading placeholders leaked: {st['hits']}")
                    if not forbid_api and "Full-Stack API Live" not in st["badge"]:
                        errors.append(f"[live-mode] #runtime-mode-badge={st['badge']!r}, expected Full-Stack API Live")
                    errors.extend(tr.collect(label))
                    summary["entries_passed"] += 1
                    ctx.close()

                ctx = browser.new_context(viewport={"width": 1440, "height": 960})
                page = ctx.new_page()
                walk_tr = _PageTracker(forbid_root_api=True)
                walk_tr.attach(page)
                page.goto(f"{static_base}/Sage-Native-soul/portal/#seat-panorama/l1", wait_until="domcontentloaded", timeout=20000)
                _wait_settled(page, "panorama", "l1")

                for vw, vh, fname in ((1440, 960, "p1_panorama_1440.png"), (768, 900, "p1_panorama_768.png"), (390, 844, "p1_panorama_390.png")):
                    page.set_viewport_size({"width": vw, "height": vh})
                    page.evaluate("window.scrollTo(0, 0)")
                    page.wait_for_timeout(160)
                    errors.extend(f"[viewport {vw}x{vh}] {e}" for e in page.evaluate(CHECK_NAV_JS, list(EXPECTED_NAV)))
                    page.screenshot(path=str(shots_dir / fname), full_page=False)

                errors.extend(_check_glossary_and_hero(page, shots_dir))

                page.set_viewport_size({"width": 1440, "height": 960})
                shot_map = {("pm", "l1"): ("seat-pm", "p1_pm_l1.png"), ("architect", "l1"): ("seat-architect", "p1_arch_l1.png"), ("rd", "l3"): ("seat-rd", "p1_rd_l3.png")}
                for seat, level, pid in SEAT_LEVELS:
                    page.locator(f'.top-nav .nav-btn[data-seat="{seat}"]').click()
                    page.locator(f'#seat-{seat} .level-pill[data-seat="{seat}"][data-level="{level}"]').click()
                    st = _wait_settled(page, seat, level)
                    if st["hits"]:
                        errors.append(f"[{pid} {seat}/{level}] loading placeholders leaked: {st['hits']}")
                    if seat == "catalog" and level == "l3":
                        if not st["p15HasConst"] or st["p15Len"] <= 400:
                            errors.append(f"[{pid}] P15 missing CONSTITUTION.md body (len={st['p15Len']})")
                    elif st["svgs"] < 1:
                        errors.append(f"[{pid} {seat}/{level}] no non-empty rendered <svg> in active pane")
                    if (seat, level) in shot_map:
                        sec_id, fname = shot_map[(seat, level)]
                        _scroll_section(page, sec_id)
                        page.screenshot(path=str(shots_dir / fname), full_page=False)
                    errors.extend(_check_wave_p2_view(page, pid, shots_dir))
                    summary["views_passed"] += 1

                errors.extend(walk_tr.collect("subpath-15-views"))
                ctx.close()

                for mode_label, p3_url, forbid_api in (
                    ("p3-static-subpath", f"{static_base}/Sage-Native-soul/portal/#seat-panorama/l1", True),
                    ("p3-live-fullstack", f"http://127.0.0.1:{live_port}/portal/#seat-panorama/l1", False),
                ):
                    p3_ctx = browser.new_context(viewport={"width": 1440, "height": 960})
                    p3_page = p3_ctx.new_page()
                    p3_tr = _PageTracker(forbid_root_api=forbid_api)
                    p3_tr.attach(p3_page)
                    p3_page.goto(p3_url, wait_until="domcontentloaded", timeout=20000)
                    errors.extend(_check_wave_p3_interactions(p3_page, mode_label))
                    errors.extend(p3_tr.collect(mode_label))
                    p3_ctx.close()
            finally:
                browser.close()

        for name in EXPECTED_SHOTS:
            sp = shots_dir / name
            if not sp.is_file() or sp.stat().st_size < 1024:
                errors.append(f"missing or empty screenshot: tmp/portal-walkthrough/{name}")
            else:
                summary["screenshots"].append(name)
    finally:
        if live_proc is not None:
            live_proc.terminate()
            try:
                live_proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                live_proc.kill()
        if static_srv is not None:
            static_srv.shutdown()
            static_srv.server_close()
        shutil.rmtree(sim_root, ignore_errors=True)
    return errors, summary


def main() -> int:
    _bootstrap_playwright_venv()
    static_errs, static_meta = check_static_redlines(REPO_ROOT)
    e2e_errs, e2e_meta = run_browser_e2e(REPO_ROOT)
    all_errs = [*static_errs, *e2e_errs]
    if all_errs:
        print(f"FAIL gate_portal_subpath_e2e ({len(all_errs)} error(s)):")
        for err in all_errs[:40]:
            print(f"  - {err}")
        return 1
    print(
        "PASS gate_portal_subpath_e2e — "
        f"static={static_meta['portal_src_files']} files / glossary={static_meta['plain_glossary_count']} · "
        f"entries={e2e_meta['entries_passed']}/6 · views={e2e_meta['views_passed']}/15 · "
        f"shots={len(e2e_meta['screenshots'])}/{len(EXPECTED_SHOTS)} · tmp/_gh_sim cleaned"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
