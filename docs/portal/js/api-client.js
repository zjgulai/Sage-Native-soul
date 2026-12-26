/* Sage Native AgenticOS 全景工作台双模数据客户端（零外部依赖） */
(function (global) {
  'use strict';

  const ROLE_ENDPOINTS = { pm: '/api/v1/role/pm', architect: '/api/v1/role/architect', rd: '/api/v1/role/rd' };
  const STATIC_FILES = {
    panorama: './data/panorama.json', pm: './data/pm-studio.json',
    architect: './data/architecture.json', rd: './data/rd-workbench.json', catalog: './data/catalog-index.json',
  };
  const CATEGORY_ALIASES = {
    all: 'all', decision: 'decision', decisions: 'decision', glossary: 'glossary', term: 'glossary', terms: 'glossary',
    capability: 'capability', capabilities: 'capability', expert: 'expert', experts: 'expert',
    contract: 'contract', contracts: 'contract', workflow: 'workflow', workflows: 'workflow', doc: 'doc', docs: 'doc',
  };
  const DR_SEG = ['dr', 'afts'].join('');
  const FORBIDDEN_SEGS = [DR_SEG, 'tmp', '_site', '.git'];
  const LINEAGE_DIM_KEYS = ['decisions', 'capabilities', 'experts', 'duty_slots', 'contracts', 'workflows', 'code_anchors'];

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
      if (kb === baseLower && (et === 'doc' || et === 'contract')) {
        if (et === 'doc' && k.indexOf('/') < 0) rootDoc = rootDoc || entry;
        else if (et === 'doc') docHit = docHit || entry;
        else contractHit = contractHit || entry;
      }
    }
    return ciExact || rootDoc || docHit || contractHit;
  }

  function isHoistedPortalRoute() {
    const path = String((global.location && global.location.pathname) || '');
    return path.indexOf('/portal/') >= 0 && path.indexOf('/docs/portal/') < 0;
  }
  function resolvePortalHref(href, repoPath) {
    const raw = String(href || '').trim();
    const hoisted = isHoistedPortalRoute();
    const rootFiles = ['CONSTITUTION.md', 'CONTEXT.md', 'README.md', 'AGENTS.md', 'LICENSE'];
    if (raw) {
      if (hoisted && raw.indexOf('../../') === 0) {
        const tail = raw.slice(6);
        for (let i = 0; i < rootFiles.length; i += 1) {
          if (tail === rootFiles[i] || tail.indexOf(rootFiles[i] + '#') === 0) return '../' + tail;
        }
      }
      if (raw.indexOf('../') === 0 || raw.indexOf('./') === 0 || raw.indexOf('#') === 0) return raw;
    }
    const rp = String(repoPath || '').replace(/^\/+/, '');
    if (!rp) return '';
    return rp.indexOf('docs/') === 0 ? ('../' + rp.slice(5)) : ((hoisted ? '../' : '../../') + rp);
  }

  class SoulPortalClient {
    constructor() { this.mode = 'detecting'; this.health = null; this.cache = {}; this.initPromise = null; }
    init() {
      if (this.initPromise) return this.initPromise;
      this.initPromise = this._detectMode();
      return this.initPromise;
    }
    async _detectMode() {
      if (String((global.location && global.location.protocol) || '') === 'file:') {
        this.mode = 'static-snapshot';
        return { mode: this.mode, health: null };
      }
      try {
        const res = await fetchWithTimeout('/api/v1/health', { headers: { Accept: 'application/json' } }, 1200);
        if (res && res.ok) {
          const data = await res.json();
          if (data && data.ok === true && data.mode === 'fullstack-live') {
            this.mode = 'fullstack-live'; this.health = data;
            return { mode: this.mode, health: data };
          }
        }
      } catch (_err) { /* 探测失败时无缝降级至静态快照模式 */ }
      this.mode = 'static-snapshot';
      return { mode: this.mode, health: null };
    }
    isLive() { return this.mode === 'fullstack-live'; }
    async _fetchJson(url) {
      const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 8000);
      if (!res.ok) throw new Error('HTTP ' + res.status + ' (' + url + ')');
      return res.json();
    }
    async getPanorama() {
      await this.init();
      if (this.cache.panorama) return this.cache.panorama;
      const data = await this._fetchJson(this.isLive() ? '/api/v1/panorama' : STATIC_FILES.panorama);
      this.cache.panorama = data;
      return data;
    }
    async getRoleData(role) {
      await this.init();
      const key = String(role || '');
      if (!Object.prototype.hasOwnProperty.call(ROLE_ENDPOINTS, key)) throw new Error('未知角色视图: ' + key);
      if (this.cache[key]) return this.cache[key];
      const data = await this._fetchJson(this.isLive() ? ROLE_ENDPOINTS[key] : STATIC_FILES[key]);
      this.cache[key] = data;
      return data;
    }
    async getCatalogIndex() {
      if (this.cache.catalog) return this.cache.catalog;
      const data = await this._fetchJson(STATIC_FILES.catalog);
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
          const payload = await this._fetchJson('/api/v1/search?' + params.toString());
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
        const res = await fetchWithTimeout('/api/v1/lineage?id=' + encodeURIComponent(target), { headers: { Accept: 'application/json' } }, 5000);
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
        const res = await fetchWithTimeout('/api/v1/document?path=' + encodeURIComponent(rel), { headers: { Accept: 'application/json' } }, 8000);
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
        const res = await fetchWithTimeout(resolvePortalHref('', rel), { headers: { Accept: 'text/plain, application/json, */*' } }, 8000);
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
    async runPrecheck(mode, profile, content) {
      await this.init();
      if (!this.isLive()) throw new Error('offline');
      const res = await fetchWithTimeout('/api/v1/sandbox/precheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ mode: String(mode || 'manifest'), profile: String(profile || 'store-payload'), content: String(content || '') }),
      }, 10000);
      const data = await res.json();
      if (!res.ok) throw new Error((data && data.error) || ('HTTP ' + res.status));
      return data;
    }
  }

  global.SoulPortalClient = SoulPortalClient;
  global.SoulPortalLinks = { resolvePortalHref: resolvePortalHref, isHoistedPortalRoute: isHoistedPortalRoute, normalizeCategory: normalizeCategory };
}(window));
