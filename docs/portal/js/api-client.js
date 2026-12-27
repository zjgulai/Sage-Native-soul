/* Sage Native AgenticOS 全景工作台双模数据客户端（相对基准解析 + 零 404 探测） */
(function (global) {
  'use strict';

  function computePortalBaseUrl() {
    try {
      const cs = typeof document !== 'undefined' ? document.currentScript : null;
      if (cs && cs.src) return new URL('../', cs.src);
    } catch (_e) { /* 回退至 location 规范化 */ }
    const rawHref = String((global.location && global.location.href) || 'index.html');
    const u = new URL(rawHref);
    u.hash = '';
    u.search = '';
    if (/\/portal$/i.test(u.pathname)) u.pathname += '/';
    else if (!u.pathname.endsWith('/')) {
      const idx = u.pathname.lastIndexOf('/');
      u.pathname = idx >= 0 ? u.pathname.slice(0, idx + 1) : '/';
    }
    return new URL('./', u.href);
  }

  const PORTAL_BASE_URL = computePortalBaseUrl();
  const ROLE_API_PATHS = { pm: 'role/pm', architect: 'role/architect', rd: 'role/rd' };
  const STATIC_FILES = {
    panorama: 'panorama.json',
    pm: 'pm-studio.json',
    architect: 'architecture.json',
    rd: 'rd-workbench.json',
    catalog: 'catalog-index.json',
  };
  const CATEGORY_ALIASES = {
    all: 'all', decision: 'decision', decisions: 'decision', glossary: 'glossary', term: 'glossary', terms: 'glossary',
    capability: 'capability', capabilities: 'capability', expert: 'expert', experts: 'expert',
    contract: 'contract', contracts: 'contract', workflow: 'workflow', workflows: 'workflow', doc: 'doc', docs: 'doc',
  };
  const DR_SEG = ['dr', 'afts'].join('');
  const FORBIDDEN_SEGS = [DR_SEG, 'tmp', '_site', '.git', 'scripts'];
  const ALLOWED_ROOT_FILES = ['CONSTITUTION.md', 'CONTEXT.md', 'README.md', 'AGENTS.md'];
  const ALLOWED_DOCS_DIRS = ['api', 'architecture', 'contracts', 'decisions', 'governance', 'integration', 'knowledge', 'portal', 'product', 'specs', 'workflows'];
  const LINEAGE_DIM_KEYS = ['decisions', 'capabilities', 'experts', 'duty_slots', 'contracts', 'workflows', 'code_anchors'];
  const DEFAULT_TIMEOUT_MS = 20000;

  function isHoistedPortalRoute() {
    const path = String((PORTAL_BASE_URL && PORTAL_BASE_URL.pathname) || '');
    return path.indexOf('/portal/') >= 0 && path.indexOf('/docs/portal/') < 0;
  }

  const API_BASE_URL = new URL((isHoistedPortalRoute() ? '../' : '../../') + 'api/v1/', PORTAL_BASE_URL);

  function dataUrl(fileName) {
    return new URL('data/' + String(fileName || ''), PORTAL_BASE_URL).href;
  }
  function apiUrl(subPath) {
    return new URL(String(subPath || '').replace(/^\/+/, ''), API_BASE_URL).href;
  }
  function normalizeCategory(cat) {
    return CATEGORY_ALIASES[String(cat || 'all').trim().toLowerCase()] || 'all';
  }
  function fetchWithTimeout(url, options, timeoutMs) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;
    const reqOptions = Object.assign({}, options || {});
    if (controller) reqOptions.signal = controller.signal;
    return fetch(url, reqOptions).finally(function () { if (timer) clearTimeout(timer); });
  }
  async function fetchWithRetry(url, options, timeoutMs) {
    const ms = timeoutMs || DEFAULT_TIMEOUT_MS;
    let lastErr = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const reqOpts = Object.assign({ headers: { Accept: 'application/json' } }, options || {});
      if (attempt > 0) reqOpts.cache = 'no-cache';
      try {
        const res = await fetchWithTimeout(url, reqOpts, ms);
        if (res && res.ok) return res;
        lastErr = new Error('HTTP ' + (res ? res.status : '0') + ' (' + url + ')');
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('网络请求失败 (' + url + ')');
  }
  function escapeRegExp(str) { return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function makeSafeSnippet(text, query) {
    const source = String(text || '').replace(/\s+/g, ' ').trim();
    if (!source) return '';
    if (!query) return source.slice(0, 140) + (source.length > 140 ? '…' : '');
    const idx = source.toLowerCase().indexOf(query.toLowerCase());
    let slice = source;
    if (idx >= 0) {
      const start = Math.max(0, idx - 36);
      const end = Math.min(source.length, idx + query.length + 72);
      slice = (start > 0 ? '…' : '') + source.slice(start, end) + (end < source.length ? '…' : '');
    } else if (source.length > 140) slice = source.slice(0, 140) + '…';
    const escaped = slice.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const re = new RegExp('(' + escapeRegExp(query.replace(/</g, '&lt;').replace(/>/g, '&gt;')) + ')', 'ig');
    return escaped.replace(re, '<mark>$1</mark>');
  }

  function validateDocumentPath(rawInput) {
    const raw = String(rawInput || '').trim();
    const deny = function (msg) { return { ok: false, status: 403, error: msg, path: raw }; };
    if (!raw) return deny('文档路径不能为空（403）');
    if (raw.charAt(0) === '/' || raw.indexOf('\\') >= 0 || raw.indexOf('\0') >= 0) {
      return deny('该路径含非法前缀或分隔符，已被 Fail-Closed 守卫拦截（403）');
    }
    if (raw.indexOf('://') >= 0 || raw.indexOf(':') >= 0) return deny('禁止跨协议路径读取（403）');
    const low = raw.toLowerCase();
    if (low.indexOf('..') >= 0 || low.indexOf(DR_SEG + '/') >= 0 || low === DR_SEG) {
      return deny('该路径命中隔离目录或越界片段，已被 Fail-Closed 守卫拦截（403）');
    }
    const segs = raw.split('/');
    for (let i = 0; i < segs.length; i += 1) {
      const seg = segs[i].trim().toLowerCase();
      if (!seg || seg === '.' || seg === '..' || FORBIDDEN_SEGS.indexOf(seg) >= 0) {
        return deny('该路径包含受限目录段，已被 Fail-Closed 守卫拦截（403）');
      }
    }
    if (!/\.(md|json)$/i.test(raw)) return deny('仅允许读取白名单内的 .md 或 .json 正式文件（403）');
    const isAllowedRoot = segs.length === 1 && ALLOWED_ROOT_FILES.indexOf(raw) >= 0;
    const isAllowedDocs = segs.length >= 3 && segs[0] === 'docs' && ALLOWED_DOCS_DIRS.indexOf(segs[1]) >= 0;
    if (!isAllowedRoot && !isAllowedDocs) {
      return deny('该路径不在白名单允许范围内，已被 Fail-Closed 守卫拦截（403）');
    }
    return { ok: true, path: raw };
  }

  function parseFrontmatter(mdText) {
    const src = String(mdText || '').replace(/\r\n/g, '\n');
    if (src.indexOf('---\n') !== 0) return { frontmatter: {}, body: src };
    const endIdx = src.indexOf('\n---\n', 4);
    if (endIdx < 0) return { frontmatter: {}, body: src };
    const fm = {};
    let curKey = '';
    src.slice(4, endIdx).split('\n').forEach(function (line) {
      if (!line.trim() || line.trim().charAt(0) === '#') return;
      const lm = line.match(/^\s+-\s+(.*)$/);
      if (lm && curKey) {
        if (!Array.isArray(fm[curKey])) fm[curKey] = fm[curKey] ? [fm[curKey]] : [];
        fm[curKey].push(lm[1].trim().replace(/^['"]|['"]$/g, ''));
        return;
      }
      const sep = line.indexOf(':');
      if (sep <= 0) return;
      const key = line.slice(0, sep).trim();
      const val = line.slice(sep + 1).trim();
      curKey = key;
      if (val.charAt(0) === '[' && val.charAt(val.length - 1) === ']') {
        const inner = val.slice(1, -1).trim();
        fm[key] = inner ? inner.split(',').map(function (x) { return x.trim().replace(/^['"]|['"]$/g, ''); }).filter(Boolean) : [];
      } else fm[key] = val.replace(/^['"]|['"]$/g, '');
    });
    return { frontmatter: fm, body: src.slice(endIdx + 5) };
  }

  function resolveSingleStaticLineage(map, keys, target) {
    if (!target) return null;
    if (Object.prototype.hasOwnProperty.call(map, target)) return map[target];
    const lower = target.toLowerCase();
    const baseLower = target.replace(/\\/g, '/').split('/').pop().toLowerCase();
    let ciExact = null; let rootDoc = null; let docHit = null; let contractHit = null;
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i]; const entry = map[k];
      if (!entry || typeof entry !== 'object') continue;
      if (k.toLowerCase() === lower) { ciExact = entry; break; }
      const kb = k.split('/').pop().toLowerCase();
      const et = String(entry.entity_type || '').toLowerCase();
      if (kb === baseLower && (et === 'doc' || et === 'contract' || et === 'sdp_schema')) {
        if (et === 'doc' && k.indexOf('/') < 0) rootDoc = rootDoc || entry;
        else if (et === 'doc') docHit = docHit || entry;
        else contractHit = contractHit || entry;
      }
    }
    return ciExact || rootDoc || docHit || contractHit;
  }

  function resolvePortalHref(href, repoPath) {
    const raw = String(href || '').trim();
    const hoisted = isHoistedPortalRoute();
    const rootFiles = ['CONSTITUTION.md', 'CONTEXT.md', 'README.md', 'AGENTS.md', 'LICENSE'];
    let rel = '';
    if (raw) {
      if (raw.charAt(0) === '#') return raw;
      if (hoisted && raw.indexOf('../../') === 0) {
        const tail = raw.slice(6);
        for (let i = 0; i < rootFiles.length; i += 1) {
          if (tail === rootFiles[i] || tail.indexOf(rootFiles[i] + '#') === 0) {
            rel = '../' + tail;
            break;
          }
        }
      }
      if (!rel && (raw.indexOf('../') === 0 || raw.indexOf('./') === 0)) rel = raw;
    }
    if (!rel) {
      const rp = String(repoPath || '').replace(/^\/+/, '');
      if (!rp) return '';
      rel = rp.indexOf('docs/') === 0 ? ('../' + rp.slice(5)) : ((hoisted ? '../' : '../../') + rp);
    }
    return new URL(rel, PORTAL_BASE_URL).href;
  }

  class SoulPortalClient {
    constructor() { this.mode = 'detecting'; this.health = null; this.cache = {}; this.initPromise = null; }
    clearCache(key) {
      if (key) delete this.cache[key];
      else this.cache = {};
    }
    init() {
      if (this.initPromise) return this.initPromise;
      this.initPromise = this._detectMode();
      return this.initPromise;
    }
    async _detectMode() {
      const loc = global.location || {};
      const proto = String(loc.protocol || '');
      const host = String(loc.hostname || '').toLowerCase();
      if (proto === 'file:' || host.endsWith('.github.io')) {
        this.mode = 'static-snapshot';
        return { mode: this.mode, health: null };
      }
      try {
        const res = await fetchWithRetry(dataUrl(STATIC_FILES.panorama), { headers: { Accept: 'application/json' } }, DEFAULT_TIMEOUT_MS);
        const headerMode = res.headers ? String(res.headers.get('X-Sage-Portal-Mode') || '') : '';
        this.cache.panorama = await res.json();
        if (headerMode === 'fullstack-live') {
          try {
            const hRes = await fetchWithTimeout(apiUrl('health'), { headers: { Accept: 'application/json' } }, DEFAULT_TIMEOUT_MS);
            if (hRes && hRes.ok) {
              const hData = await hRes.json();
              if (hData && hData.ok === true && hData.mode === 'fullstack-live') {
                this.mode = 'fullstack-live';
                this.health = hData;
                return { mode: this.mode, health: hData };
              }
            }
          } catch (_hErr) { /* 健康接口异常时退回静态快照模式 */ }
        }
      } catch (_err) { /* 留待 getPanorama 触发显式错误边界 */ }
      this.mode = 'static-snapshot';
      return { mode: this.mode, health: null };
    }
    isLive() { return this.mode === 'fullstack-live'; }
    async _fetchJson(url) {
      const res = await fetchWithRetry(url, { headers: { Accept: 'application/json' } }, DEFAULT_TIMEOUT_MS);
      return res.json();
    }
    async getPanorama() {
      await this.init();
      if (this.cache.panorama) return this.cache.panorama;
      const data = await this._fetchJson(this.isLive() ? apiUrl('panorama') : dataUrl(STATIC_FILES.panorama));
      this.cache.panorama = data;
      return data;
    }
    async getRoleData(role) {
      await this.init();
      const key = String(role || '');
      if (!Object.prototype.hasOwnProperty.call(ROLE_API_PATHS, key)) throw new Error('未知角色视图: ' + key);
      if (this.cache[key]) return this.cache[key];
      const data = await this._fetchJson(this.isLive() ? apiUrl(ROLE_API_PATHS[key]) : dataUrl(STATIC_FILES[key]));
      this.cache[key] = data;
      return data;
    }
    async getCatalogIndex() {
      if (this.cache.catalog) return this.cache.catalog;
      const data = await this._fetchJson(dataUrl(STATIC_FILES.catalog));
      this.cache.catalog = data;
      return data;
    }
    async search(query, category, limit) {
      await this.init();
      const q = String(query || '').trim();
      const cat = normalizeCategory(category);
      const maxItems = Math.max(1, Math.min(Number(limit) || 40, 120));
      const started = performance && performance.now ? performance.now() : Date.now();
      if (this.isLive() && q) {
        try {
          const params = new URLSearchParams({ q: q, category: cat, limit: String(maxItems) });
          const payload = await this._fetchJson(apiUrl('search?' + params.toString()));
          if (payload && payload.ok) return payload;
        } catch (_err) { /* 回退至静态内存索引 */ }
      }
      const catalog = await this.getCatalogIndex();
      const corpus = Array.isArray(catalog.search_corpus) ? catalog.search_corpus : [];
      const tokens = q ? q.toLowerCase().split(/\s+/).filter(Boolean) : [];
      const matched = [];
      for (let i = 0; i < corpus.length; i += 1) {
        const item = corpus[i]; const itemType = normalizeCategory(item.entity_type);
        if (cat !== 'all' && itemType !== cat) continue;
        const idText = String(item.entity_id || ''), titleText = String(item.title || '');
        const subText = String(item.subtitle || ''), bodyText = String(item.body || '');
        const tagText = Array.isArray(item.tags) ? item.tags.join(' ') : String(item.tags || '');
        const hay = (idText + ' ' + titleText + ' ' + subText + ' ' + bodyText + ' ' + tagText).toLowerCase();
        let score = 0;
        if (!tokens.length) score = 1;
        else {
          let allHit = true;
          for (let t = 0; t < tokens.length; t += 1) {
            const tok = tokens[t];
            if (hay.indexOf(tok) < 0) { allHit = false; break; }
            if (idText.toLowerCase() === tok) score += 20;
            else if (idText.toLowerCase().indexOf(tok) >= 0) score += 10;
            if (titleText.toLowerCase().indexOf(tok) >= 0) score += 7;
            if (subText.toLowerCase().indexOf(tok) >= 0) score += 4;
            if (tagText.toLowerCase().indexOf(tok) >= 0) score += 3;
            score += 1;
          }
          if (!allHit) continue;
        }
        matched.push({
          entity_type: itemType, entity_id: idText, title: titleText, subtitle: subText,
          snippet: makeSafeSnippet(bodyText || subText || titleText, tokens[0] || ''),
          score: score, path: String(item.path || ''), url_hash: String(item.url_hash || ''),
        });
      }
      matched.sort(function (a, b) { return b.score !== a.score ? b.score - a.score : a.entity_id.localeCompare(b.entity_id); });
      const finished = performance && performance.now ? performance.now() : Date.now();
      return {
        ok: true, query: q, category: cat, count: matched.length,
        elapsed_ms: Number((finished - started).toFixed(2)), results: matched.slice(0, maxItems), source: 'static-snapshot',
      };
    }
    async getLineage(entityId) {
      await this.init();
      const target = String(entityId || '').trim();
      if (!target) return null;
      if (this.isLive()) {
        const res = await fetchWithTimeout(apiUrl('lineage?id=' + encodeURIComponent(target)), { headers: { Accept: 'application/json' } }, DEFAULT_TIMEOUT_MS);
        if (res.ok) return res.json();
        if (res.status === 404) return null;
      }
      const catalog = await this.getCatalogIndex();
      const map = catalog && catalog.lineage ? catalog.lineage : {};
      const keys = Object.keys(map);
      const hit = resolveSingleStaticLineage(map, keys, target);
      if (hit) return hit;
      if (target.indexOf('/') >= 0 && !/\.(md|json|ya?ml|py|mjs|ts|tsx)$/i.test(target)) {
        const rawParts = target.split('/').map(function (s) { return s.trim(); }).filter(Boolean);
        const parts = rawParts.filter(function (s, idx) { return rawParts.indexOf(s) === idx; });
        if (parts.length >= 2) {
          const resolved = []; const merged = {};
          LINEAGE_DIM_KEYS.forEach(function (dk) { merged[dk] = []; });
          for (let i = 0; i < parts.length; i += 1) {
            const sub = resolveSingleStaticLineage(map, keys, parts[i]);
            if (!sub) continue;
            resolved.push({ entity_id: sub.entity_id || parts[i], entity_type: sub.entity_type || 'entity', title: sub.title || '' });
            const sl = sub.links || {};
            LINEAGE_DIM_KEYS.forEach(function (dk) {
              const vals = Array.isArray(sl[dk]) ? sl[dk] : [];
              for (let j = 0; j < vals.length; j += 1) {
                if (merged[dk].indexOf(vals[j]) < 0) merged[dk].push(vals[j]);
              }
            });
          }
          if (resolved.length) {
            return {
              ok: true, entity_id: target, entity_type: 'composite', title: target + '（复合引用）',
              subtitle: '聚合 ' + resolved.length + '/' + parts.length + ' 项子节点血缘', parts: resolved, links: merged,
            };
          }
        }
      }
      return null;
    }
    async getDocument(repoPath) {
      await this.init();
      const check = validateDocumentPath(repoPath);
      if (!check.ok) return check;
      const rel = check.path;
      if (this.isLive()) {
        const res = await fetchWithTimeout(apiUrl('document?path=' + encodeURIComponent(rel)), { headers: { Accept: 'application/json' } }, DEFAULT_TIMEOUT_MS);
        if (!res.ok) {
          const msg = res.status === 403 ? '该路径已被服务端 Fail-Closed 白名单拦截（403）' : '读取文档失败（HTTP ' + res.status + '）';
          return { ok: false, status: res.status, error: msg, path: rel };
        }
        return res.json();
      }
      if (String((global.location && global.location.protocol) || '') === 'file:') {
        return { ok: false, offline: true, path: rel, error: '当前为 file:// 离线协议，受浏览器限制无法直接拉取磁盘原文；请启动本地服务阅览。' };
      }
      try {
        const res = await fetchWithTimeout(resolvePortalHref('', rel), { headers: { Accept: 'text/plain, application/json, */*' } }, DEFAULT_TIMEOUT_MS);
        if (!res.ok) return { ok: false, status: res.status, error: '静态同源读取失败（HTTP ' + res.status + '）', path: rel };
        const content = await res.text();
        const trimmed = content.endsWith('\n') ? content.slice(0, -1) : content;
        const lineCount = trimmed ? trimmed.split(/\r?\n/).length : 0;
        const sizeBytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(content).length : content.length;
        const parsed = /\.md$/i.test(rel) ? parseFrontmatter(content) : { frontmatter: {}, body: content };
        return { ok: true, source: 'static-fetch', path: rel, line_count: lineCount, size_bytes: sizeBytes, frontmatter: parsed.frontmatter, content: content };
      } catch (err) {
        return { ok: false, offline: true, path: rel, error: '静态同源读取异常：' + String((err && err.message) || err) };
      }
    }
    async runPrecheck(mode, profile, content, extra) {
      await this.init();
      if (!this.isLive()) throw new Error('offline');
      const body = Object.assign(
        { mode: String(mode || 'manifest'), profile: String(profile || 'store-payload'), content: String(content || '') },
        extra && typeof extra === 'object' ? extra : {},
      );
      const res = await fetchWithTimeout(apiUrl('sandbox/precheck'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      }, DEFAULT_TIMEOUT_MS);
      const data = await res.json();
      if (!res.ok) throw new Error((data && data.error) || ('HTTP ' + res.status));
      return data;
    }
  }

  global.SoulPortalClient = SoulPortalClient;
  global.SoulPortalLinks = {
    PORTAL_BASE_URL: PORTAL_BASE_URL,
    resolvePortalHref: resolvePortalHref,
    isHoistedPortalRoute: isHoistedPortalRoute,
    normalizeCategory: normalizeCategory,
    dataUrl: dataUrl,
    apiUrl: apiUrl,
  };
}(window));
