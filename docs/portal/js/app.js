/* Sage Native AgenticOS 5x3 全景工作台主控制器（路由、全局血缘抽屉、按需挂载、错误边界、词典联动） */
(function (global) {
  'use strict';

  const SEATS = ['panorama', 'pm', 'architect', 'rd', 'catalog'];
  const LEVELS = ['l1', 'l2', 'l3'];
  const SEAT_ALIASES = { vault: 'catalog', library: 'catalog', knowledge: 'catalog', contracts: 'catalog', arch: 'architect', pano: 'panorama' };
  const LINEAGE_SAMPLES = ['AGT-006', 'D-88', 'INV-01', 'ST-007', 'P-07/P-08', 'M01', 'SVC-01', 'GAP-01', 'contracts-pin.json'];
  const LINEAGE_DIMS = [
    ['decisions', '关联决策'], ['capabilities', '原子能力'], ['experts', '专家角色'],
    ['duty_slots', '职责槽'], ['contracts', '机器契约'], ['workflows', '工作流'], ['code_anchors', '代码锚点'],
  ];
  const VIEW_SPECS = {
    'panorama:l2': ['p02', 'p02-house-root', 'SoulPanoramaDeepViews', 'renderP02', 'panoData'],
    'panorama:l3': ['p03', 'p03-roadmap-root', 'SoulPanoramaDeepViews', 'renderP03', 'panoData'],
    'pm:l1': ['p04', 'p04-mindmap-root', 'SoulPmMacroViews', 'renderP04', 'pmData'],
    'pm:l2': ['p05', 'p05-matrix-root', 'SoulPmMacroViews', 'renderP05', 'pmData'],
    'pm:l3': ['p06', 'p06-onboarding-root', 'SoulPmMicroViews', 'renderP06', 'pmData'],
    'architect:l1': ['p07', 'p07-convergence-root', 'SoulArchMacroViews', 'renderP07', 'archData'],
    'architect:l2': ['p08', 'p08-ontology-root', 'SoulArchMacroViews', 'renderP08', 'archData'],
    'architect:l3': ['p09', 'p09-governance-root', 'SoulArchMicroViews', 'renderP09', 'archData'],
    'rd:l1': ['p10', 'p10-gateway-root', 'SoulRdMacroViews', 'renderP10', 'rdData'],
    'rd:l2': ['p11', 'p11-trace-root', 'SoulRdMacroViews', 'renderP11', 'rdData'],
    'rd:l3': ['p12', 'p12-sandbox-root', 'SoulRdSandboxViews', 'renderP12', 'rdData'],
    'catalog:l1': ['p13', 'p13-federated-root', 'SoulVaultMacroViews', 'renderP13', 'catalogData'],
    'catalog:l2': ['p14', 'p14-disambig-root', 'SoulVaultMacroViews', 'renderP14', 'catalogData'],
    'catalog:l3': ['p15', 'p15-reader-root', 'SoulVaultReaderViews', 'renderP15', 'catalogData'],
  };

  const charts = global.SoulPanoramaCharts;
  const h = charts.htmlEl;
  const clear = charts.clearNode;
  const resolveHref = function (href, repoPath) { return global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(href, repoPath) : (href || ''); };
  const client = new global.SoulPortalClient();
  const inFlight = {};
  const state = {
    activeSeat: 'panorama',
    activeLevel: { panorama: 'l1', pm: 'l1', architect: 'l1', rd: 'l1', catalog: 'l1' },
    loaded: { panorama: false, pm: false, architect: false, rd: false, catalog: false },
    mounted: {}, panoData: null, pmData: null, archData: null, rdData: null, catalogData: null,
    selectedTelemetryId: null,
  };
  let cmdKHandler = null;
  let isBootNavigating = false;
  let lastAppliedHash = '';
  let currentParams = { doc: '', focus: '', drawer: '', q: '' };

  function $(id) { return document.getElementById(id); }
  function tour() { return global.SoulDeeplinkTour || null; }
  function mapSeat(raw) {
    const k = String(raw || '').trim().toLowerCase().replace(/^seat-/, '');
    const m = SEAT_ALIASES[k] || k;
    return SEATS.indexOf(m) >= 0 ? m : 'panorama';
  }
  function mapLevel(raw) { const k = String(raw || '').trim().toLowerCase(); return LEVELS.indexOf(k) >= 0 ? k : 'l1'; }
  function parseRoute(inputHash) {
    const t = tour();
    if (t && typeof t.parseHash === 'function') return t.parseHash(inputHash, state.activeLevel);
    const raw = String(inputHash || '').replace(/^#/, ''); const qIdx = raw.indexOf('?');
    const segs = (qIdx >= 0 ? raw.slice(0, qIdx) : raw).trim().split('/').filter(Boolean);
    const seat = mapSeat(segs[0] || 'panorama'); const level = mapLevel(segs[1] || state.activeLevel[seat] || 'l1');
    const sp = qIdx >= 0 ? new URLSearchParams(raw.slice(qIdx + 1)) : null;
    const drawer = sp ? (sp.get('drawer') || sp.get('lineage') || '') : '';
    return { seat: seat, level: level, params: { doc: sp ? (sp.get('doc') || '') : '', focus: sp ? (sp.get('focus') || '') : '', drawer: drawer, q: sp ? (sp.get('q') || '') : '' }, lineageId: drawer };
  }
  function buildRouteHash(seat, level, params) {
    const t = tour();
    return t && typeof t.buildHash === 'function' ? t.buildHash(seat, level, params) : ('#seat-' + seat + '/' + level);
  }
  function syncDrawerHash(drawerVal) {
    currentParams = Object.assign({}, currentParams, { drawer: drawerVal || '' });
    const nextHash = buildRouteHash(state.activeSeat, state.activeLevel[state.activeSeat], currentParams);
    if (global.location.hash !== nextHash) history.replaceState(null, '', global.location.search + nextHash);
    lastAppliedHash = global.location.hash || nextHash;
  }
  function ingestGlossary(map) {
    if (map && global.SoulPlainGlossary && typeof global.SoulPlainGlossary.ingest === 'function') global.SoulPlainGlossary.ingest(map);
  }
  function refreshGlossary(root) {
    if (global.SoulPlainGlossary && typeof global.SoulPlainGlossary.refresh === 'function') global.SoulPlainGlossary.refresh(root || document.body);
  }
  function renderErrorBoundary(hostEl, title, err, retryFn) {
    if (!hostEl) return;
    clear(hostEl);
    const nested = Boolean(hostEl.closest && hostEl.closest('.float-card'));
    const msg = String((err && err.message) || err || '数据请求未返回有效结果');
    const box = h('div', { className: nested ? 'inner-slot error-boundary-box' : 'float-card section-card error-boundary-card', role: 'alert' }, [
      h('span', { className: 'pill pill-danger', text: '数据加载异常' }),
      h('h3', { className: 'card-title', text: title || '视图加载失败' }),
      h('p', { className: 'muted-note', text: '诊断详情：' + msg }),
    ]);
    if (typeof retryFn === 'function') {
      const btn = h('button', { type: 'button', className: 'btn-secondary', text: '重新加载数据' });
      btn.addEventListener('click', function () { retryFn(); });
      box.appendChild(btn);
    }
    hostEl.appendChild(box);
  }
  function resetSeatState(seat) {
    client.clearCache(seat);
    state.loaded[seat] = false;
    Object.keys(VIEW_SPECS).forEach(function (k) { if (k.indexOf(seat + ':') === 0) delete state.mounted[VIEW_SPECS[k][0]]; });
  }
  function applyPanoramaErrorFallback(err) {
    const retry = function () {
      const alertBox = $('global-alert');
      if (alertBox) { alertBox.hidden = true; clear(alertBox); }
      resetSeatState('panorama');
      ensurePanorama().then(function () {
        if (state.activeSeat === 'panorama' && state.activeLevel.panorama !== 'l1') return mountSeatLevel('panorama', state.activeLevel.panorama);
        return null;
      }).catch(function (e) { applyPanoramaErrorFallback(e); });
    };
    if ($('anchor-pin')) $('anchor-pin').textContent = '加载失败';
    if ($('anchor-generated')) $('anchor-generated').textContent = '加载失败';
    if ($('clocks-status-pill')) { $('clocks-status-pill').className = 'pill pill-danger'; $('clocks-status-pill').textContent = '加载失败'; }
    renderErrorBoundary($('sankey-inspector'), '能力供给全景数据加载失败', err, retry);
    renderErrorBoundary($('pyramid-inspector'), '工程宪法分层数据加载失败', err, retry);
    const alertBox = $('global-alert');
    if (alertBox) { alertBox.hidden = false; renderErrorBoundary(alertBox, '全景基础数据未能载入', err, retry); }
  }
  function runSeatLoad(seat, taskFn) {
    if (state.loaded[seat]) return Promise.resolve();
    if (inFlight[seat]) return inFlight[seat];
    const p = Promise.resolve().then(taskFn).then(function () { state.loaded[seat] = true; }).finally(function () { delete inFlight[seat]; });
    inFlight[seat] = p;
    return p;
  }
  function renderKpiStrip(hostId, items) {
    const host = $(hostId); if (!host) return; clear(host);
    items.forEach(function (it) {
      host.appendChild(h('div', { className: 'float-card kpi-tile' }, [
        h('div', { className: 'kpi-label', text: it.label }),
        h('div', { className: 'kpi-value', text: String(it.value) }),
        h('div', { className: 'kpi-sub', text: it.sub || '' }),
      ]));
    });
  }
  function patchStaticRepoLinks() {
    document.querySelectorAll('a[data-repo-href]').forEach(function (lnk) {
      const next = resolveHref(lnk.getAttribute('data-repo-href'), '');
      if (next) lnk.setAttribute('href', next);
    });
  }
  function updateModeIndicators() {
    const live = client.isLive();
    const badge = $('runtime-mode-badge'); const footer = $('footer-mode-note');
    if (badge) { badge.className = live ? 'pill pill-green' : 'pill pill-neutral'; badge.textContent = live ? 'Full-Stack API Live' : 'Static Snapshot Mode'; }
    if (footer) footer.textContent = live ? 'Full-Stack API Live（SQLite FTS5 + 在线预检已启用）' : 'Static Snapshot Mode（离线 JSON 快照驱动）';
  }
  function invokeView(spec, seat) {
    const key = spec[0]; const hostId = spec[1]; const globalName = spec[2]; const fnName = spec[3]; const data = state[spec[4]];
    if (state.mounted[key]) return;
    const hostEl = $(hostId); if (!hostEl) return;
    const mod = global[globalName];
    const retry = function () { delete state.mounted[key]; if (seat) resetSeatState(seat); navigate(state.activeSeat, state.activeLevel[state.activeSeat]); };
    if (!mod || typeof mod[fnName] !== 'function') {
      renderErrorBoundary(hostEl, key.toUpperCase() + ' 视图待加载', '未检测到模块 ' + globalName + '.' + fnName + '，请检查脚本是否就绪。', retry);
      return;
    }
    try { mod[fnName](hostEl, data, SoulApp); state.mounted[key] = true; refreshGlossary(hostEl); }
    catch (err) { renderErrorBoundary(hostEl, key.toUpperCase() + ' 渲染异常', err, retry); }
  }
  function resolveLineageSourcePath(res, fallbackId) {
    if (res.doc_path || res.source_path || res.path) return String(res.doc_path || res.source_path || res.path);
    const eid = String(res.entity_id || fallbackId || '');
    if (eid.indexOf('/') >= 0 && /\.(md|json|ya?ml|py|mjs)$/i.test(eid)) return eid;
    if (String(res.entity_type || '').toLowerCase() === 'doc' && /\.(md|json)$/i.test(eid)) return eid;
    const cs = (res.links && Array.isArray(res.links.contracts)) ? res.links.contracts : [];
    const hit = cs.find(function (p) { return String(p).indexOf('/') >= 0 && String(p).split('/').pop() === eid; });
    return hit ? String(hit) : '';
  }

  function registerCmdKHandler(fn) { cmdKHandler = typeof fn === 'function' ? fn : null; }
  async function openSearch(query, category) {
    const q = query !== undefined && query !== null ? String(query).trim() : '';
    const cat = category ? String(category) : 'all';
    await navigate('catalog', 'l1', '', { params: q ? { q: q } : {}, skipAutoQuery: true });
    if (cmdKHandler) { cmdKHandler(q, cat); return; }
    if (global.SoulVaultMacroViews && typeof global.SoulVaultMacroViews.focusSearch === 'function') {
      global.SoulVaultMacroViews.focusSearch(q, cat); return;
    }
    const inp = $('p13-search-input');
    if (inp) { if (q) inp.value = q; inp.focus(); }
  }
  async function openReader(repoPath, focus) {
    const doc = String(repoPath || '').trim();
    const foc = focus ? String(focus).trim() : '';
    const reader = global.SoulVaultReaderViews;
    const preSelect = Boolean(!state.mounted.p15 && doc && reader && typeof reader.selectFile === 'function');
    if (preSelect) reader.selectFile(doc, foc, foc);
    await navigate('catalog', 'l3', '', { params: { doc: doc, focus: foc }, skipAutoDoc: true });
    if (!preSelect && reader && typeof reader.selectFile === 'function') reader.selectFile(doc, foc, foc);
  }

  function closeLineage(skipHistory) {
    const d = $('global-lineage-drawer'); if (d) d.hidden = true;
    if (!skipHistory && currentParams.drawer) syncDrawerHash('');
  }
  async function openLineage(entityId) {
    const drawer = $('global-lineage-drawer'); const titleEl = $('lineage-drawer-title');
    const typeEl = $('lineage-drawer-type'); const bodyEl = $('lineage-drawer-body'); const inputEl = $('lineage-drawer-input');
    if (!drawer || !bodyEl) return; drawer.hidden = false;
    const id = String(entityId || '').trim();
    if (inputEl) inputEl.value = id;
    if (id) syncDrawerHash(id);
    if (!id) {
      if (typeEl) { typeEl.className = 'pill pill-info'; typeEl.textContent = '实时血缘'; }
      if (titleEl) titleEl.textContent = '全局 7 维血缘追溯';
      clear(bodyEl); bodyEl.appendChild(h('p', { className: 'muted-note', text: '点击任意编号、时钟行、不变量或能力胶囊即可追溯 7 维关联。' }));
      return;
    }
    if (typeEl) { typeEl.className = 'pill pill-info'; typeEl.textContent = '查询中'; }
    if (titleEl) titleEl.textContent = id;
    clear(bodyEl); bodyEl.appendChild(h('p', { className: 'muted-note', text: '正在检索 ' + id + ' 的 7 维关联…' }));
    try {
      const res = await client.getLineage(id);
      clear(bodyEl);
      if (!res) {
        if (typeEl) { typeEl.className = 'pill pill-warn'; typeEl.textContent = '未收录'; }
        bodyEl.appendChild(h('p', { className: 'muted-note', text: '未找到实体 “' + id + '” 的直接血缘记录，可尝试快捷样例或在联邦检索中查询。' }));
        const jump = h('button', { type: 'button', className: 'btn-secondary', text: '在知识库联邦检索 “' + id + '” →' });
        jump.addEventListener('click', function () { closeLineage(); openSearch(id, 'all'); });
        bodyEl.appendChild(jump); return;
      }
      if (typeEl) { typeEl.className = res.entity_type === 'composite' ? 'pill pill-info' : 'pill pill-green'; typeEl.textContent = res.entity_type || 'entity'; }
      if (titleEl) titleEl.textContent = (res.entity_id || id) + ' · ' + (res.title || '');
      if (res.subtitle) bodyEl.appendChild(h('p', { className: 'muted-note', text: res.subtitle }));
      const directPath = resolveLineageSourcePath(res, id);
      const t = tour();
      const resolved = t && typeof t.resolveEntityDoc === 'function' ? t.resolveEntityDoc(res, id) : null;
      const srcPath = (directPath && /\.(md|json)$/i.test(directPath)) ? directPath : ((resolved && resolved.doc) || directPath || '');
      const cleanFocus = (resolved && resolved.focus !== undefined) ? resolved.focus : String(res.entity_id || id).replace(/^glossary:/, '');
      const srcHref = srcPath ? resolveHref('', srcPath) : '';
      const isReadable = Boolean(srcPath && /\.(md|json)$/i.test(srcPath));
      if (srcHref || isReadable) {
        const actionRow = h('div', { className: 'chip-group' });
        if (srcHref) actionRow.appendChild(h('a', { className: 'btn-secondary', href: srcHref, text: '打开源文件：' + srcPath.split('/').pop() + ' →' }));
        if (isReadable) {
          const readBtn = h('button', { type: 'button', className: 'btn-secondary', 'data-lineage-read': 'true', text: '在三栏阅读器精读 →' });
          readBtn.addEventListener('click', function () { closeLineage(); openReader(srcPath, cleanFocus); });
          actionRow.appendChild(readBtn);
        }
        bodyEl.appendChild(actionRow);
      }
      if (res.entity_type === 'composite' && Array.isArray(res.parts) && res.parts.length) {
        bodyEl.appendChild(h('div', { className: 'lineage-bucket' }, [
          h('div', { className: 'inspector-block-label', text: '复合子节点 (' + res.parts.length + ')' }),
          h('div', { className: 'inspector-chip-wrap' }, res.parts.map(function (pt) {
            const pid = typeof pt === 'string' ? pt : String(pt.entity_id || pt.id || '');
            return h('button', { type: 'button', className: 'pill pill-info mono', 'data-lineage-id': pid, text: typeof pt === 'string' ? pt : (pid + (pt.title ? ' · ' + pt.title : '')) });
          })),
        ]));
      }
      const links = res.links || {};
      bodyEl.appendChild(h('div', { className: 'lineage-grid' }, LINEAGE_DIMS.map(function (d) {
        const vals = Array.isArray(links[d[0]]) ? links[d[0]] : [];
        return h('div', { className: 'lineage-bucket' }, [
          h('div', { className: 'inspector-block-label', text: d[1] + ' (' + vals.length + ')' }),
          h('div', { className: 'inspector-chip-wrap' }, vals.length
            ? vals.map(function (v) {
              const s = String(v);
              return h('button', { type: 'button', className: 'pill pill-neutral mono', 'data-lineage-id': s.indexOf('/') >= 0 ? s.split('/').pop() : s, text: s });
            })
            : [h('span', { className: 'muted-note', text: '暂无直接关联' })]),
        ]);
      })));
      refreshGlossary(bodyEl);
      if (t && typeof t.humanizeBareStatusBadges === 'function') t.humanizeBareStatusBadges(bodyEl);
    } catch (err) {
      if (typeEl) { typeEl.className = 'pill pill-danger'; typeEl.textContent = '异常'; }
      renderErrorBoundary(bodyEl, '血缘查询异常', err, function () { openLineage(id); });
    }
  }

  function renderTelemetry(cards) {
    const grid = $('telemetry-grid'); const detail = $('telemetry-detail');
    if (!grid || !detail) return; clear(grid); clear(detail); detail.hidden = true;
    (Array.isArray(cards) ? cards : []).forEach(function (c, idx) {
      const cardId = String(c.id || ('card-' + idx));
      const badgeTxt = String(c.badge || '');
      const badgeCls = /绿|PASS|锁|D-01|^[0-9a-f]{8}$/.test(badgeTxt) ? 'pill pill-green' : 'pill pill-info';
      const btn = h('button', { type: 'button', className: 'float-card telemetry-card', role: 'listitem', 'data-telemetry-id': cardId, 'aria-expanded': 'false' }, [
        h('div', { className: 'telemetry-top' }, [h('span', { className: 'telemetry-label', text: c.label || '' }), badgeTxt ? h('span', { className: badgeCls, text: badgeTxt }) : null]),
        h('div', { className: 'telemetry-value', text: c.value !== undefined ? String(c.value) : '—' }),
        h('div', { className: 'telemetry-sub', text: c.sub || '' }),
      ]);
      btn.addEventListener('click', function () {
        const same = state.selectedTelemetryId === cardId; state.selectedTelemetryId = same ? null : cardId;
        grid.querySelectorAll('.telemetry-card').forEach(function (el) {
          const active = !same && el.getAttribute('data-telemetry-id') === cardId;
          el.classList.toggle('is-selected', active); el.setAttribute('aria-expanded', active ? 'true' : 'false');
        });
        clear(detail); if (same) { detail.hidden = true; return; }
        const jumpBtn = h('button', { type: 'button', className: 'btn-secondary', text: '前往对应角色工作台 →' });
        jumpBtn.addEventListener('click', function () { navigate(c.target_seat || 'panorama', 'l1'); });
        detail.appendChild(h('div', { className: 'telemetry-detail-head' }, [h('strong', { text: (c.label || '') + ' · 基线明细（' + (c.value || '') + '）' }), jumpBtn]));
        if (Array.isArray(c.details) && c.details.length) {
          detail.appendChild(h('ul', { className: 'telemetry-detail-list' }, c.details.map(function (d) { return h('li', { className: 'telemetry-detail-item', text: String(d) }); })));
        }
        detail.hidden = false; refreshGlossary(detail);
      });
      grid.appendChild(btn);
    });
  }
  function renderRoleGuides(guides) {
    const grid = $('role-guides-grid'); if (!grid) return; clear(grid);
    (Array.isArray(guides) ? guides : []).forEach(function (g) {
      const goBtn = h('button', { type: 'button', className: 'btn-secondary', text: '进入' + (g.role || '工作台') + ' →' });
      goBtn.addEventListener('click', function () { navigate(g.target_seat || 'pm', 'l1'); });
      grid.appendChild(h('article', { className: 'float-card role-card' }, [
        h('div', null, [
          h('span', { className: 'pill pill-info', text: g.role || '' }),
          h('h3', { className: 'card-title', style: 'margin-top:10px', text: g.title || '' }),
          h('p', { className: 'card-desc', text: g.summary || '' }),
        ]),
        h('div', { className: 'role-metrics' }, (g.metrics || []).map(function (m) { return h('span', { className: 'role-metric-chip', text: String(m) }); })),
        goBtn,
      ]));
    });
  }

  function ensurePanorama() {
    return runSeatLoad('panorama', async function () {
      const data = await client.getPanorama();
      state.panoData = data; ingestGlossary(data.plain_glossary_core);
      const epoch = data.contract_epoch || '1.5'; const pin = String(data.soul_pin_sha256 || '');
      const cCount = data.entity_counts ? data.entity_counts.contracts : 48; const waveCode = data.active_wave || 'R-Wave-2';
      if ($('hero-epoch-badge')) $('hero-epoch-badge').textContent = '跨端接口标准 v' + epoch + '（' + cCount + ' 份协议同步锁定）';
      if ($('hero-wave-badge')) $('hero-wave-badge').textContent = '当前阶段：首发核心链路已就绪（商业实扣保护中）';
      if ($('anchor-epoch')) $('anchor-epoch').textContent = epoch;
      if ($('anchor-pin')) $('anchor-pin').textContent = pin ? pin.slice(0, 16) + '…' : '未提供';
      if ($('anchor-wave')) $('anchor-wave').textContent = '首发核心链路已就绪 (' + waveCode + ')';
      if ($('anchor-generated')) $('anchor-generated').textContent = String(data.generated_at || '—').replace('T', ' ').slice(0, 19);
      renderTelemetry(data.telemetry_cards);
      if (global.SoulBusinessLoopViews) global.SoulBusinessLoopViews.renderP01Loop($('p01-loop-root'), data, SoulApp);
      charts.renderSankey($('sankey-svg-host'), $('sankey-legend'), $('sankey-inspector'), data.sankey);
      charts.renderPyramid($('pyramid-svg-host'), $('pyramid-inspector'), data.constitution_pyramid);
      charts.renderTransitionClocks($('clocks-list'), $('clocks-status-pill'), data.transition_clocks);
      renderRoleGuides(data.role_guides);
      refreshGlossary($('seat-panorama'));
    });
  }
  function ensurePm() {
    return runSeatLoad('pm', async function () {
      const data = await client.getRoleData('pm'); state.pmData = data; const s = data.summary || {};
      renderKpiStrip('pm-kpi-grid', [
        { label: 'Store 工作流', value: (data.store_workflows || []).length, sub: (s.store_mvp_count || 6) + ' MVP + ' + (s.store_wave2_count || 2) + ' Wave2+ + ' + (s.store_gap_count || 1) + ' Gap' },
        { label: 'L0 供给工作流', value: (data.l0_workflows || []).length, sub: (s.l0_yaml_count || 32) + ' YAML + ' + (s.l0_mas_count || 9) + ' MAS' },
        { label: 'L1 候选包', value: (data.l1_candidates || []).length, sub: 'D-M2-01..10 条件包' },
        { label: '专家与职责槽', value: (data.experts || []).length + ' / ' + (data.duty_slots || []).length, sub: (s.experts_mgt || 3) + ' MGT + ' + (s.experts_agt || 50) + ' AGT' },
      ]);
      refreshGlossary($('pm-kpi-grid'));
    });
  }
  function ensureArchitect() {
    return runSeatLoad('architect', async function () {
      const data = await client.getRoleData('architect'); state.archData = data;
      const dag = data.dev10_dag || {}; const invs = Array.isArray(data.invariants) ? data.invariants : [];
      renderKpiStrip('arch-kpi-grid', [
        { label: '架构不变量', value: invs.length, sub: 'INV-01..12 刚性红线' },
        { label: '已采纳决策', value: (data.decisions || []).length, sub: 'D-01～D-86 + D-87/88' },
        { label: '域 / 子模块 / 能力', value: (data.domains || []).length + ' / ' + (data.submodules || []).length + ' / ' + (data.capabilities || []).length, sub: 'P0=69 · P1=36 · P2=3' },
        { label: 'DEV-10 DAG', value: (dag.nodes || []).length + ' / ' + (dag.edges || []).length, sub: '节点 / 依赖边（Kahn 无环）' },
      ]);
      refreshGlossary($('arch-kpi-grid'));
    });
  }
  function ensureRd() { return runSeatLoad('rd', async function () { state.rdData = await client.getRoleData('rd'); }); }
  function ensureCatalog() {
    return runSeatLoad('catalog', async function () {
      const idx = await client.getCatalogIndex(); state.catalogData = idx; ingestGlossary(idx.plain_glossary);
      const total = idx.counts ? Object.values(idx.counts).reduce(function (a, b) { return a + (Number(b) || 0); }, 0) : (idx.search_corpus || []).length;
      if ($('catalog-stats-pill')) $('catalog-stats-pill').textContent = '共 ' + total + ' 条索引';
    });
  }

  const SEAT_LOADERS = { panorama: ensurePanorama, pm: ensurePm, architect: ensureArchitect, rd: ensureRd, catalog: ensureCatalog };
  function applyLevelUi(seat, level) {
    state.activeLevel[seat] = level; const panel = $('seat-' + seat); if (!panel) return;
    panel.querySelectorAll('.level-pill[data-seat="' + seat + '"]').forEach(function (btn) {
      const active = btn.getAttribute('data-level') === level;
      btn.classList.toggle('is-active', active); btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panel.querySelectorAll('.level-pane[data-level-pane]').forEach(function (pane) { pane.hidden = pane.getAttribute('data-level-pane') !== level; });
  }
  async function mountSeatLevel(seat, level) {
    if (SEAT_LOADERS[seat]) await SEAT_LOADERS[seat]();
    const spec = VIEW_SPECS[seat + ':' + level];
    if (spec) invokeView(spec, seat);
  }
  async function navigate(seatOrRoute, levelArg, lineageId, opts) {
    const parsed = (typeof seatOrRoute === 'string' && (seatOrRoute.indexOf('#') >= 0 || seatOrRoute.indexOf('/') >= 0))
      ? parseRoute(seatOrRoute)
      : { seat: mapSeat(seatOrRoute), level: mapLevel(levelArg || state.activeLevel[mapSeat(seatOrRoute)] || 'l1'), params: {}, lineageId: lineageId || '' };
    const seat = parsed.seat; const level = parsed.level;
    const params = Object.assign({ doc: '', focus: '', drawer: '', q: '' }, parsed.params || {}, (opts && opts.params) || {});
    if (lineageId && !params.drawer) params.drawer = String(lineageId);
    state.activeSeat = seat; currentParams = params;
    document.querySelectorAll('.nav-btn[data-seat]').forEach(function (el) {
      const active = el.getAttribute('data-seat') === seat; el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    document.querySelectorAll('.seat-panel[data-seat-panel]').forEach(function (el) {
      const active = el.getAttribute('data-seat-panel') === seat; el.classList.toggle('is-active', active); el.hidden = !active;
    });
    applyLevelUi(seat, level);
    const nextHash = buildRouteHash(seat, level, params);
    if (global.location.hash !== nextHash) {
      if (isBootNavigating || (opts && (opts.fromHistory || opts.replaceHistory))) history.replaceState(null, '', global.location.search + nextHash);
      else history.pushState(null, '', global.location.search + nextHash);
    }
    lastAppliedHash = global.location.hash || nextHash;
    if (seat === 'catalog' && level === 'l3' && params.doc && !state.mounted.p15 && !(opts && opts.skipAutoDoc) && global.SoulVaultReaderViews) {
      global.SoulVaultReaderViews.selectFile(params.doc, params.focus || '', params.focus || '');
    }
    if (!(opts && opts.skipLoad)) {
      try { await mountSeatLevel(seat, level); }
      catch (err) {
        if (seat === 'panorama') applyPanoramaErrorFallback(err);
        else {
          if (seat === 'catalog' && $('catalog-stats-pill')) $('catalog-stats-pill').textContent = '索引加载失败';
          const spec = VIEW_SPECS[seat + ':' + level];
          const targetHost = (spec && $(spec[1])) || $('global-alert');
          if (targetHost) {
            if (targetHost.id === 'global-alert') targetHost.hidden = false;
            renderErrorBoundary(targetHost, '工作台数据加载失败', err, function () { resetSeatState(seat); navigate(seat, level); });
          }
        }
      }
    }
    refreshGlossary($('seat-' + seat));
    const lid = params.drawer || '';
    if (lid) await openLineage(lid);
    else if (opts && opts.fromHistory) closeLineage(true);
    const t = tour();
    if (t && typeof t.onRouteSettled === 'function') {
      t.onRouteSettled({ seat: seat, level: level, params: Object.assign({}, currentParams), hash: lastAppliedHash, fromHistory: Boolean(opts && opts.fromHistory), skipAutoDoc: Boolean(opts && opts.skipAutoDoc), skipAutoQuery: Boolean(opts && opts.skipAutoQuery) });
    }
  }
  function bindEvents() {
    const navBtns = document.querySelectorAll('.nav-btn[data-seat]');
    navBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () { navigate(btn.getAttribute('data-seat'), state.activeLevel[mapSeat(btn.getAttribute('data-seat'))]); });
      btn.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
          ev.preventDefault(); const next = navBtns[(i + (ev.key === 'ArrowRight' ? 1 : -1) + navBtns.length) % navBtns.length];
          next.focus(); navigate(next.getAttribute('data-seat'));
        }
      });
    });
    document.querySelectorAll('.level-pill[data-seat][data-level]').forEach(function (pill) {
      pill.addEventListener('click', function () { navigate(pill.getAttribute('data-seat'), pill.getAttribute('data-level')); });
    });
    document.addEventListener('click', function (ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-lineage-id]') : null;
      if (!target) return; const lid = target.getAttribute('data-lineage-id');
      if (lid) { if (target.tagName !== 'A') ev.preventDefault(); openLineage(lid); }
    });
    document.addEventListener('keydown', function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && String(ev.key || '').toLowerCase() === 'k') { ev.preventDefault(); openSearch('', 'all'); return; }
      if (ev.key === 'Escape') { closeLineage(); return; }
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target && ev.target.getAttribute) {
        const tag = ev.target.tagName;
        if (tag !== 'BUTTON' && tag !== 'A' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
          const lid = ev.target.getAttribute('data-lineage-id'); if (lid) { ev.preventDefault(); openLineage(lid); }
        }
      }
    });
    const sampleHost = $('lineage-drawer-samples');
    if (sampleHost) { clear(sampleHost); LINEAGE_SAMPLES.forEach(function (sym) { sampleHost.appendChild(h('button', { type: 'button', className: 'chip-btn mono', 'data-lineage-id': sym, text: sym })); }); }
    if ($('lineage-drawer-close')) $('lineage-drawer-close').addEventListener('click', closeLineage);
    if ($('lineage-drawer-form')) $('lineage-drawer-form').addEventListener('submit', function (ev) { ev.preventDefault(); openLineage($('lineage-drawer-input') ? $('lineage-drawer-input').value : ''); });
    if ($('hero-cta-constitution')) $('hero-cta-constitution').addEventListener('click', function () { openReader('CONSTITUTION.md', 'CONSTITUTION.md'); });
    if ($('hero-cta-lineage')) $('hero-cta-lineage').addEventListener('click', function () { openLineage('INV-01'); });
    if ($('hero-cta-search')) $('hero-cta-search').addEventListener('click', function () { openSearch('', 'all'); });
    if ($('topbar-cmdk-btn')) $('topbar-cmdk-btn').addEventListener('click', function () { openSearch('', 'all'); });
    const onHistoryChange = function () {
      if (isBootNavigating) return;
      const cur = global.location.hash || '#seat-panorama/l1';
      if (cur !== lastAppliedHash) navigate(cur, null, null, { fromHistory: true });
    };
    global.addEventListener('popstate', onHistoryChange);
    global.addEventListener('hashchange', onHistoryChange);
  }

  const SoulApp = {
    openLineage: openLineage, closeLineage: closeLineage, navigate: navigate,
    openSearch: openSearch, openReader: openReader, registerCmdKHandler: registerCmdKHandler,
    renderErrorBoundary: renderErrorBoundary, getClient: function () { return client; }, getState: function () { return state; },
    syncLastHash: function (hStr) { lastAppliedHash = String(hStr || global.location.hash || ''); },
  };
  global.SoulApp = SoulApp;

  async function boot() {
    patchStaticRepoLinks(); bindEvents(); await client.init(); updateModeIndicators();
    const qs = new URLSearchParams(global.location.search || '');
    const parsed = parseRoute(global.location.hash || '#seat-panorama/l1');
    const initDrawer = qs.get('drawer') || qs.get('lineage') || parsed.lineageId || '';
    const initParams = Object.assign({}, parsed.params || {}, initDrawer ? { drawer: initDrawer } : {});
    let panoFailed = false;
    isBootNavigating = true;
    try {
      try { await ensurePanorama(); }
      catch (err) { panoFailed = true; applyPanoramaErrorFallback(err); }
      await navigate(parsed.seat, parsed.level, initDrawer, { skipLoad: panoFailed && parsed.seat === 'panorama', params: initParams });
    } finally { isBootNavigating = false; }
    ensureCatalog().then(function () { refreshGlossary(); }).catch(function () {
      if ($('catalog-stats-pill') && !state.loaded.catalog) $('catalog-stats-pill').textContent = '索引待重试';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}(window));
