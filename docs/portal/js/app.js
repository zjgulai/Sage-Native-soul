/* Sage Native AgenticOS 5x3 全景工作台主控制器（路由、全局血缘抽屉、按需挂载、⌘K 联动） */
(function (global) {
  'use strict';

  const SEATS = ['panorama', 'pm', 'architect', 'rd', 'catalog'];
  const LEVELS = ['l1', 'l2', 'l3'];
  const SEAT_ALIASES = { vault: 'catalog', library: 'catalog', knowledge: 'catalog', contracts: 'catalog', arch: 'architect', pano: 'panorama' };
  const LINEAGE_SAMPLES = ['AGT-006', 'D-88', 'INV-01', 'ST-007', 'P-07/P-08', 'contracts-pin.json'];
  const LINEAGE_DIMS = [
    ['decisions', '关联决策'], ['capabilities', '原子能力'], ['experts', '专家席位'],
    ['duty_slots', '职责槽'], ['contracts', '机器契约'], ['workflows', '工作流'], ['code_anchors', '代码锚点'],
  ];

  const charts = global.SoulPanoramaCharts;
  const h = charts.htmlEl;
  const clear = charts.clearNode;
  const resolveHref = function (href, repoPath) {
    return global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(href, repoPath) : (href || '');
  };
  const client = new global.SoulPortalClient();
  const state = {
    activeSeat: 'panorama',
    activeLevel: { panorama: 'l1', pm: 'l1', architect: 'l1', rd: 'l1', catalog: 'l1' },
    loaded: { panorama: false, pm: false, architect: false, rd: false, catalog: false },
    mounted: {}, panoData: null, pmData: null, archData: null, rdData: null, catalogData: null,
    selectedTelemetryId: null,
  };
  let cmdKHandler = null;

  function $(id) { return document.getElementById(id); }
  function mapSeat(raw) {
    const k = String(raw || '').trim().toLowerCase().replace(/^seat-/, '');
    const m = SEAT_ALIASES[k] || k;
    return SEATS.indexOf(m) >= 0 ? m : 'panorama';
  }
  function mapLevel(raw) {
    const k = String(raw || '').trim().toLowerCase();
    return LEVELS.indexOf(k) >= 0 ? k : 'l1';
  }
  function parseRoute(inputHash) {
    const raw = String(inputHash || '').replace(/^#/, '');
    const qIdx = raw.indexOf('?');
    const segs = (qIdx >= 0 ? raw.slice(0, qIdx) : raw).trim().split('/').filter(Boolean);
    const seat = mapSeat(segs[0] || 'panorama');
    const level = mapLevel(segs[1] || state.activeLevel[seat] || 'l1');
    const lineageId = qIdx >= 0 ? (new URLSearchParams(raw.slice(qIdx + 1)).get('lineage') || '') : '';
    return { seat: seat, level: level, lineageId: lineageId };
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
  function showMountFallback(hostEl, title, msg) {
    if (!hostEl) return; clear(hostEl);
    hostEl.appendChild(h('article', { className: 'float-card section-card' }, [
      h('h3', { className: 'card-title', text: title }),
      h('p', { className: 'muted-note', text: msg }),
    ]));
  }
  function invokeView(key, hostId, globalName, fnName, data) {
    if (state.mounted[key]) return;
    const hostEl = $(hostId); if (!hostEl) return;
    const mod = global[globalName];
    if (!mod || typeof mod[fnName] !== 'function') {
      showMountFallback(hostEl, key.toUpperCase() + ' 视图待加载', '未检测到模块 ' + globalName + '.' + fnName + '，请确认全部视图脚本已就绪。');
      return;
    }
    try { mod[fnName](hostEl, data, SoulApp); state.mounted[key] = true; }
    catch (err) { showMountFallback(hostEl, key.toUpperCase() + ' 渲染异常', String((err && err.message) || err)); }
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

  function registerCmdKHandler(fn) {
    cmdKHandler = typeof fn === 'function' ? fn : null;
  }
  async function openSearch(query, category) {
    await navigate('catalog', 'l1');
    const q = query !== undefined && query !== null ? String(query) : '';
    const cat = category ? String(category) : 'all';
    if (cmdKHandler) {
      cmdKHandler(q, cat);
      return;
    }
    if (global.SoulVaultMacroViews && typeof global.SoulVaultMacroViews.focusSearch === 'function') {
      global.SoulVaultMacroViews.focusSearch(q, cat);
      return;
    }
    const inp = $('p13-search-input');
    if (inp) {
      if (q) inp.value = q;
      inp.focus();
    }
  }
  async function openReader(repoPath, entityId) {
    await navigate('catalog', 'l3');
    if (global.SoulVaultReaderViews && typeof global.SoulVaultReaderViews.selectFile === 'function') {
      global.SoulVaultReaderViews.selectFile(String(repoPath || ''), entityId ? String(entityId) : '');
    }
  }

  function closeLineage() { const d = $('global-lineage-drawer'); if (d) d.hidden = true; }
  async function openLineage(entityId) {
    const drawer = $('global-lineage-drawer'); const titleEl = $('lineage-drawer-title');
    const typeEl = $('lineage-drawer-type'); const bodyEl = $('lineage-drawer-body'); const inputEl = $('lineage-drawer-input');
    if (!drawer || !bodyEl) return; drawer.hidden = false;
    const id = String(entityId || '').trim();
    if (inputEl) inputEl.value = id;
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
      const srcPath = resolveLineageSourcePath(res, id);
      const srcHref = srcPath ? resolveHref('', srcPath) : '';
      const isReadable = Boolean(srcPath && /\.(md|json)$/i.test(srcPath));
      if (srcHref || isReadable) {
        const actionRow = h('div', { className: 'chip-group' });
        if (srcHref) actionRow.appendChild(h('a', { className: 'btn-secondary', href: srcHref, text: '打开源文件：' + srcPath.split('/').pop() + ' →' }));
        if (isReadable) {
          const readBtn = h('button', { type: 'button', className: 'btn-secondary', text: '在 L3 三栏阅读器精读 →' });
          readBtn.addEventListener('click', function () { closeLineage(); openReader(srcPath, res.entity_id || id); });
          actionRow.appendChild(readBtn);
        }
        bodyEl.appendChild(actionRow);
      }
      if (res.entity_type === 'composite' && Array.isArray(res.parts) && res.parts.length) {
        bodyEl.appendChild(h('div', { className: 'lineage-bucket' }, [
          h('div', { className: 'inspector-block-label', text: '复合子节点 (' + res.parts.length + ')' }),
          h('div', { className: 'inspector-chip-wrap' }, res.parts.map(function (pt) {
            const pid = typeof pt === 'string' ? pt : String(pt.entity_id || pt.id || '');
            const pLabel = typeof pt === 'string' ? pt : (pid + (pt.title ? ' · ' + pt.title : ''));
            return h('button', { type: 'button', className: 'pill pill-info mono', 'data-lineage-id': pid, text: pLabel });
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
              const s = String(v); const shortKey = s.indexOf('/') >= 0 ? s.split('/').pop() : s;
              return h('button', { type: 'button', className: 'pill pill-neutral mono', 'data-lineage-id': shortKey, text: s });
            })
            : [h('span', { className: 'muted-note', text: '暂无直接关联' })]),
        ]);
      })));
    } catch (err) {
      clear(bodyEl);
      if (typeEl) { typeEl.className = 'pill pill-danger'; typeEl.textContent = '异常'; }
      bodyEl.appendChild(h('p', { className: 'muted-note', text: '血缘查询异常：' + String((err && err.message) || err) }));
    }
  }

  function renderTelemetry(cards) {
    const grid = $('telemetry-grid'); const detail = $('telemetry-detail');
    if (!grid || !detail) return; clear(grid); clear(detail); detail.hidden = true;
    (Array.isArray(cards) ? cards : []).forEach(function (c, idx) {
      const cardId = String(c.id || ('card-' + idx));
      const badgeTxt = String(c.badge || '');
      const badgeCls = /绿|PASS|锁|D-01|ea160fd2/.test(badgeTxt) ? 'pill pill-green' : 'pill pill-info';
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
        const jumpBtn = h('button', { type: 'button', className: 'btn-secondary', text: '跳转对应席位 →' });
        jumpBtn.addEventListener('click', function () { navigate(c.target_seat || 'panorama', 'l1'); });
        detail.appendChild(h('div', { className: 'telemetry-detail-head' }, [h('strong', { text: (c.label || '') + ' · 基线明细（' + (c.value || '') + '）' }), jumpBtn]));
        if (Array.isArray(c.details) && c.details.length) {
          detail.appendChild(h('ul', { className: 'telemetry-detail-list' }, c.details.map(function (d) { return h('li', { className: 'telemetry-detail-item', text: String(d) }); })));
        }
        detail.hidden = false;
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

  async function ensurePanorama() {
    if (state.loaded.panorama) return;
    const data = await client.getPanorama();
    state.panoData = data; state.loaded.panorama = true;
    const epoch = data.contract_epoch || '1.4'; const pin = String(data.soul_pin_sha256 || '');
    const cCount = data.entity_counts ? data.entity_counts.contracts : 44;
    if ($('hero-epoch-badge')) $('hero-epoch-badge').textContent = 'Epoch v' + epoch + ' · ' + cCount + ' 份契约锁';
    if ($('hero-wave-badge')) $('hero-wave-badge').textContent = data.active_wave || 'R-Wave-2';
    if ($('anchor-epoch')) $('anchor-epoch').textContent = epoch;
    if ($('anchor-pin')) $('anchor-pin').textContent = pin ? pin.slice(0, 16) + '…' : '未提供';
    if ($('anchor-wave')) $('anchor-wave').textContent = data.active_wave || '—';
    if ($('anchor-generated')) $('anchor-generated').textContent = String(data.generated_at || '—').replace('T', ' ').slice(0, 19);
    renderTelemetry(data.telemetry_cards);
    charts.renderSankey($('sankey-svg-host'), $('sankey-legend'), $('sankey-inspector'), data.sankey);
    charts.renderPyramid($('pyramid-svg-host'), $('pyramid-inspector'), data.constitution_pyramid);
    charts.renderTransitionClocks($('clocks-list'), $('clocks-status-pill'), data.transition_clocks);
    renderRoleGuides(data.role_guides);
  }
  async function ensurePm() {
    if (state.loaded.pm) return;
    const data = await client.getRoleData('pm');
    state.pmData = data; state.loaded.pm = true; const s = data.summary || {};
    renderKpiStrip('pm-kpi-grid', [
      { label: 'Store 工作流', value: (data.store_workflows || []).length, sub: (s.store_mvp_count || 6) + ' MVP + ' + (s.store_wave2_count || 2) + ' Wave2+ + ' + (s.store_gap_count || 1) + ' Gap' },
      { label: 'L0 供给工作流', value: (data.l0_workflows || []).length, sub: (s.l0_yaml_count || 32) + ' YAML + ' + (s.l0_mas_count || 9) + ' MAS' },
      { label: 'L1 候选包', value: (data.l1_candidates || []).length, sub: 'D-M2-01..10 条件包' },
      { label: '专家与职责槽', value: (data.experts || []).length + ' / ' + (data.duty_slots || []).length, sub: (s.experts_mgt || 3) + ' MGT + ' + (s.experts_agt || 50) + ' AGT' },
    ]);
  }
  async function ensureArchitect() {
    if (state.loaded.architect) return;
    const data = await client.getRoleData('architect');
    state.archData = data; state.loaded.architect = true;
    const dag = data.dev10_dag || {}; const invs = Array.isArray(data.invariants) ? data.invariants : [];
    renderKpiStrip('arch-kpi-grid', [
      { label: '架构不变量', value: invs.length, sub: 'INV-01..12 刚性红线' },
      { label: '已采纳决策', value: (data.decisions || []).length, sub: 'D-01～D-86 + D-87/88' },
      { label: '域 / 子模块 / 能力', value: (data.domains || []).length + ' / ' + (data.submodules || []).length + ' / ' + (data.capabilities || []).length, sub: 'P0=69 · P1=36 · P2=3' },
      { label: 'DEV-10 DAG', value: (dag.nodes || []).length + ' / ' + (dag.edges || []).length, sub: '节点 / 依赖边（Kahn 无环）' },
    ]);
  }
  async function ensureRd() {
    if (state.loaded.rd) return;
    state.rdData = await client.getRoleData('rd');
    state.loaded.rd = true;
  }
  async function ensureCatalog() {
    if (state.loaded.catalog) return;
    const idx = await client.getCatalogIndex();
    state.catalogData = idx; state.loaded.catalog = true;
    const total = idx.counts ? Object.values(idx.counts).reduce(function (a, b) { return a + (Number(b) || 0); }, 0) : (idx.search_corpus || []).length;
    if ($('catalog-stats-pill')) $('catalog-stats-pill').textContent = '共 ' + total + ' 条索引';
  }

  function applyLevelUi(seat, level) {
    state.activeLevel[seat] = level; const panel = $('seat-' + seat); if (!panel) return;
    panel.querySelectorAll('.level-pill[data-seat="' + seat + '"]').forEach(function (btn) {
      const active = btn.getAttribute('data-level') === level;
      btn.classList.toggle('is-active', active); btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panel.querySelectorAll('.level-pane[data-level-pane]').forEach(function (pane) {
      pane.hidden = pane.getAttribute('data-level-pane') !== level;
    });
  }
  async function mountSeatLevel(seat, level) {
    if (seat === 'panorama') {
      await ensurePanorama();
      if (level === 'l2') invokeView('p02', 'p02-house-root', 'SoulPanoramaDeepViews', 'renderP02', state.panoData);
      else if (level === 'l3') invokeView('p03', 'p03-roadmap-root', 'SoulPanoramaDeepViews', 'renderP03', state.panoData);
    } else if (seat === 'pm') {
      await ensurePm();
      if (level === 'l1') invokeView('p04', 'p04-mindmap-root', 'SoulPmMacroViews', 'renderP04', state.pmData);
      else if (level === 'l2') invokeView('p05', 'p05-matrix-root', 'SoulPmMacroViews', 'renderP05', state.pmData);
      else if (level === 'l3') invokeView('p06', 'p06-onboarding-root', 'SoulPmMicroViews', 'renderP06', state.pmData);
    } else if (seat === 'architect') {
      await ensureArchitect();
      if (level === 'l1') invokeView('p07', 'p07-convergence-root', 'SoulArchMacroViews', 'renderP07', state.archData);
      else if (level === 'l2') invokeView('p08', 'p08-ontology-root', 'SoulArchMacroViews', 'renderP08', state.archData);
      else if (level === 'l3') invokeView('p09', 'p09-governance-root', 'SoulArchMicroViews', 'renderP09', state.archData);
    } else if (seat === 'rd') {
      await ensureRd();
      if (level === 'l1') invokeView('p10', 'p10-gateway-root', 'SoulRdMacroViews', 'renderP10', state.rdData);
      else if (level === 'l2') invokeView('p11', 'p11-trace-root', 'SoulRdMacroViews', 'renderP11', state.rdData);
      else if (level === 'l3') invokeView('p12', 'p12-sandbox-root', 'SoulRdSandboxViews', 'renderP12', state.rdData);
    } else if (seat === 'catalog') {
      await ensureCatalog();
      if (level === 'l1') invokeView('p13', 'p13-federated-root', 'SoulVaultMacroViews', 'renderP13', state.catalogData);
      else if (level === 'l2') invokeView('p14', 'p14-disambig-root', 'SoulVaultMacroViews', 'renderP14', state.catalogData);
      else if (level === 'l3') invokeView('p15', 'p15-reader-root', 'SoulVaultReaderViews', 'renderP15', state.catalogData);
    }
  }
  async function navigate(seatOrRoute, levelArg, lineageId) {
    const parsed = (typeof seatOrRoute === 'string' && (seatOrRoute.indexOf('#') >= 0 || seatOrRoute.indexOf('/') >= 0))
      ? parseRoute(seatOrRoute)
      : { seat: mapSeat(seatOrRoute), level: mapLevel(levelArg || state.activeLevel[mapSeat(seatOrRoute)] || 'l1'), lineageId: lineageId || '' };
    const seat = parsed.seat; const level = parsed.level; state.activeSeat = seat;
    document.querySelectorAll('.nav-btn[data-seat]').forEach(function (el) {
      const active = el.getAttribute('data-seat') === seat; el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    document.querySelectorAll('.seat-panel[data-seat-panel]').forEach(function (el) {
      const active = el.getAttribute('data-seat-panel') === seat; el.classList.toggle('is-active', active); el.hidden = !active;
    });
    applyLevelUi(seat, level);
    const nextHash = '#seat-' + seat + '/' + level;
    if (global.location.hash !== nextHash) history.replaceState(null, '', global.location.search + nextHash);
    try { await mountSeatLevel(seat, level); }
    catch (err) { const box = $('global-alert'); if (box) { box.hidden = false; box.textContent = '加载视图数据失败：' + String((err && err.message) || err); } }
    const lid = lineageId || parsed.lineageId; if (lid) await openLineage(lid);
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
      if ((ev.metaKey || ev.ctrlKey) && String(ev.key || '').toLowerCase() === 'k') {
        ev.preventDefault(); openSearch('', 'all'); return;
      }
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
    if ($('hero-cta-lineage')) $('hero-cta-lineage').addEventListener('click', function () { openLineage('AGT-006'); });
    if ($('hero-cta-search')) $('hero-cta-search').addEventListener('click', function () { openSearch('', 'all'); });
    if ($('topbar-cmdk-btn')) $('topbar-cmdk-btn').addEventListener('click', function () { openSearch('', 'all'); });
    global.addEventListener('hashchange', function () { const r = parseRoute(global.location.hash); navigate(r.seat, r.level, r.lineageId); });
  }

  const SoulApp = {
    openLineage: openLineage, closeLineage: closeLineage, navigate: navigate,
    openSearch: openSearch, openReader: openReader, registerCmdKHandler: registerCmdKHandler,
    getClient: function () { return client; }, getState: function () { return state; },
  };
  global.SoulApp = SoulApp;

  async function boot() {
    patchStaticRepoLinks(); bindEvents(); await client.init(); updateModeIndicators();
    const qs = new URLSearchParams(global.location.search || '');
    const parsed = parseRoute(global.location.hash || '#seat-panorama/l1');
    await navigate(parsed.seat, parsed.level, qs.get('lineage') || parsed.lineageId || '');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}(window));
