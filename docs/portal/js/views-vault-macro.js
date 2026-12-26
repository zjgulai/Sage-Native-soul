/* Sage Native AgenticOS 知识与契约库 L1/L2：P13 全站全文搜索与七类资产星系图 + P14 易混概念对照与决策术语速查 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const C = global.SoulPanoramaCharts || {};
  const h = C.htmlEl || function (tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };
  const svgEl = C.svgEl || function (tag, attrs, text) {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
    });
    if (text !== null && text !== undefined) n.textContent = String(text);
    return n;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const trunc = function (s, m) { const t = String(s || ''); return t.length <= m ? t : t.slice(0, m - 1) + '…'; };
  const arr = function (v) { return Array.isArray(v) ? v : []; };

  const TYPE_LABELS = {
    all: '全部', decision: '决策', glossary: '术语', capability: '能力',
    expert: '专家', contract: '契约', workflow: '工作流', doc: '文档',
  };
  const CLUSTER_SPECS = [
    ['decision', 'decisions', '#533AFD', '#FFFFFF', 'D-01～D-88 架构与经营裁决'],
    ['glossary', 'glossary', '#00A86B', '#FFFFFF', 'CONTEXT.md 标准术语与消歧'],
    ['capability', 'capabilities', '#0A7CFF', '#FFFFFF', '10 域 36 子模块原子能力'],
    ['expert', 'experts', '#0D253D', '#FFFFFF', '3 MGT + 50 行业专家席位'],
    ['contract', 'contracts', '#D97706', '#FFFFFF', 'Epoch v1.4 受锁机器契约'],
    ['workflow', 'workflows', '#4F46E5', '#FFFFFF', 'Store + L0 YAML/MAS 工作流'],
    ['doc', 'docs', '#006B47', '#FFFFFF', '四层正式权威文档'],
  ];
  const SEARCH_PH = '输入关键词：如 ' + ['D', '-88'].join('') + '、GATE-ADM-7D、' + ['D', '04', '-', '05'].join('') + '、' + ['AG', 'T', '-', '006'].join('') + '、contracts-pin.json…';

  let p13Ctrl = null;

  function ensureStyles() {
    if (document.getElementById('soul-vault-macro-styles')) return;
    const st = document.createElement('style');
    st.id = 'soul-vault-macro-styles';
    st.textContent = [
      '.sv-p13-split{display:grid;grid-template-columns:minmax(340px,0.96fr) minmax(0,1.34fr);gap:18px;align-items:start}',
      '.sv-p14-pair-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
      '.sv-p14-card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:12px}',
      '.sv-borderless-table{width:100%;border-collapse:separate;border-spacing:0 2px;font-size:13px;font-variant-numeric:tabular-nums}',
      '.sv-borderless-table th{text-align:left;padding:9px 12px;font-size:12px;font-weight:600;color:#3B526B;background:#EAF1FF;border:none;white-space:nowrap}',
      '.sv-borderless-table td{padding:9px 12px;background:#FFFFFF;color:#0D253D;border:none;vertical-align:top}',
      '.sv-borderless-table tbody tr:nth-child(even) td{background:#F6F9FC}',
      '.sv-mark{background:#BEFFDB;color:#003824;padding:0 3px;border-radius:3px;font-weight:600}',
      '.sv-hit-card{background:#F6F9FC;border:none;border-radius:10px;padding:13px 14px;display:flex;flex-direction:column;gap:6px}',
      '.sv-hit-card:hover{background:#EAF1FF}',
      '.sv-mini-btn{appearance:none;border:none;border-radius:9999px;padding:5px 11px;font-size:12px;font-weight:600;font-family:inherit;cursor:pointer;background:#FFFFFF;color:#0D253D}',
      '.sv-mini-btn:hover{background:#EAE3FF;color:#533AFD}',
      '.sv-mini-btn.is-accent{background:#F3EEFF;color:#533AFD}',
      '.sv-mini-btn.is-accent:hover{background:#533AFD;color:#FFFFFF}',
      '@media(max-width:1060px){.sv-p13-split,.sv-p14-pair-grid{grid-template-columns:1fr}}',
    ].join('\n');
    document.head.appendChild(st);
  }

  function decodeEntities(s) {
    return String(s || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  }

  function appendSafeMarked(target, rawText) {
    String(rawText || '').split(/(<mark>[\s\S]*?<\/mark>)/gi).forEach(function (part) {
      if (!part) return;
      if (/^<mark>[\s\S]*<\/mark>$/i.test(part)) target.appendChild(h('mark', { className: 'sv-mark', text: decodeEntities(part.slice(6, -7)) }));
      else target.appendChild(document.createTextNode(decodeEntities(part)));
    });
  }

  function openLineageSafe(appApi, rawId, entityType) {
    const id = String(rawId || '').trim();
    if (!id) return;
    const key = (entityType === 'glossary' && id.indexOf('glossary:') !== 0) ? ('glossary:' + id) : id;
    if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(key);
  }

  function openReaderSafe(appApi, repoPath, entityId) {
    const rp = String(repoPath || '').trim();
    if (!rp) return;
    if (appApi && typeof appApi.openReader === 'function') { appApi.openReader(rp, entityId || rp); return; }
    if (appApi && typeof appApi.navigate === 'function') {
      appApi.navigate('catalog', 'l3').then(function () {
        if (global.SoulVaultReaderViews && typeof global.SoulVaultReaderViews.selectFile === 'function') {
          global.SoulVaultReaderViews.selectFile(rp, entityId || rp);
        }
      });
    }
  }

  function makeLineageChip(label, lineageId, cls, appApi, entityType) {
    const btn = h('button', { type: 'button', className: cls, 'data-lineage-id': lineageId, text: label });
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openLineageSafe(appApi, lineageId, entityType || '');
    });
    return btn;
  }

  function normalizeGalaxy(catalogData) {
    const raw = (catalogData && catalogData.p13_galaxy) || {};
    const counts = (catalogData && catalogData.counts) || {};
    const center = raw.center || { id: 'CONSTITUTION.md', title: 'CONSTITUTION.md', sub: '12 条工程宪法不变量' };
    let clusters = arr(raw.clusters).map(function (c) {
      return {
        id: String(c.id || ''), label: String(c.label || TYPE_LABELS[c.id] || c.id || ''),
        count: Number(c.count || 0), color: String(c.color || '#533AFD'),
        ink: String(c.ink || '#FFFFFF'), desc: String(c.desc || ''),
      };
    }).filter(function (c) { return !!c.id; });
    if (!clusters.length) {
      clusters = CLUSTER_SPECS.map(function (sp) {
        return { id: sp[0], label: TYPE_LABELS[sp[0]], count: Number(counts[sp[1]] || 0), color: sp[2], ink: sp[3], desc: sp[4] };
      });
    }
    const total = Number(raw.total_items || clusters.reduce(function (s, c) { return s + c.count; }, 0));
    return { center: center, total: total, clusters: clusters, edges: arr(raw.cross_edges).filter(function (e) { return e && e.source && e.target; }) };
  }

  function renderGalaxySvg(stageEl, detailEl, galaxy, active, onSelectCluster, appApi) {
    clear(stageEl);
    const W = 520, H = 468, cx = 260, cy = 232, rx = 166, ry = 152;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '七维知识资产星系图' });
    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 10, fill: '#F6F9FC' }));
    svg.appendChild(svgEl('ellipse', { cx: cx, cy: cy, rx: rx, ry: ry, fill: 'none', stroke: '#D2E4FF', 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }));
    svg.appendChild(svgEl('ellipse', { cx: cx, cy: cy, rx: 94, ry: 88, fill: 'none', stroke: '#E2ECFA', 'stroke-width': 1.2 }));

    const pos = {};
    const maxCnt = galaxy.clusters.reduce(function (m, c) { return Math.max(m, c.count || 1); }, 1);
    galaxy.clusters.forEach(function (c, i) {
      const ang = (-Math.PI / 2) + (i * 2 * Math.PI / Math.max(1, galaxy.clusters.length));
      pos[c.id] = { x: Math.round(cx + Math.cos(ang) * rx), y: Math.round(cy + Math.sin(ang) * ry), r: Math.round(33 + Math.sqrt((c.count || 1) / maxCnt) * 10), data: c };
    });

    galaxy.edges.forEach(function (e) {
      const a = pos[e.source]; const b = pos[e.target];
      if (!a || !b) return;
      const hit = active !== 'all' && (e.source === active || e.target === active);
      const w = Number(e.weight || 1);
      const stroke = hit ? ((pos[active] && pos[active].data.color) || '#533AFD') : (active === 'all' ? '#CBDDF7' : '#E6EEF9');
      const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
      const qx = mx + (cx - mx) * 0.24; const qy = my + (cy - my) * 0.24;
      const path = svgEl('path', {
        d: 'M ' + a.x + ' ' + a.y + ' Q ' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + b.x + ' ' + b.y,
        fill: 'none', stroke: stroke, 'stroke-width': (hit ? 3.2 : Math.max(1.2, Math.min(3.4, 0.9 + Math.log(w + 1) * 0.65))).toFixed(2), 'stroke-linecap': 'round',
      });
      path.appendChild(svgEl('title', null, (a.data.label || e.source) + ' ↔ ' + (b.data.label || e.target) + '：' + w + ' 条跨团关联'));
      svg.appendChild(path);
    });

    galaxy.clusters.forEach(function (c) {
      const p = pos[c.id]; const isAct = active === c.id;
      svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: p.x, y2: p.y, stroke: isAct ? c.color : (active === 'all' ? '#C7DAF7' : '#E6EEF9'), 'stroke-width': isAct ? 3 : 1.4 }));
    });

    const coreG = svgEl('g', { tabindex: '0', role: 'button', 'aria-label': '重置筛选至全部 ' + galaxy.total + ' 项' });
    coreG.style.cursor = 'pointer';
    if (active === 'all') coreG.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 58, fill: '#EAE3FF' }));
    coreG.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 50, fill: '#0D253D', stroke: active === 'all' ? '#533AFD' : '#1D4168', 'stroke-width': active === 'all' ? 3.5 : 2 }));
    coreG.appendChild(svgEl('text', { x: cx, y: cy - 10, 'text-anchor': 'middle', fill: '#BEFFDB', 'font-size': 9.5, 'font-weight': 700, 'font-family': 'var(--font-mono)' }, 'CONSTITUTION.md'));
    coreG.appendChild(svgEl('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 20, 'font-weight': 400 }, String(galaxy.total)));
    coreG.appendChild(svgEl('text', { x: cx, y: cy + 25, 'text-anchor': 'middle', fill: '#D2E4FF', 'font-size': 10.5 }, '全部知识资产'));
    coreG.appendChild(svgEl('title', null, galaxy.center.title + ' · ' + (galaxy.center.sub || '') + '（点击恢复全库视图）'));
    const resetAll = function () { onSelectCluster('all'); };
    coreG.addEventListener('click', resetAll);
    coreG.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); resetAll(); } });
    svg.appendChild(coreG);

    galaxy.clusters.forEach(function (c) {
      const p = pos[c.id]; const isAct = active === c.id;
      const g = svgEl('g', { tabindex: '0', role: 'button', 'aria-label': c.label + ' ' + c.count + ' 项' });
      g.style.cursor = 'pointer';
      if (isAct) g.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: p.r + 7, fill: '#EAE3FF' }));
      g.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: p.r, fill: c.color, stroke: isAct ? '#0D253D' : '#FFFFFF', 'stroke-width': isAct ? 3.2 : 2.5 }));
      g.appendChild(svgEl('text', { x: p.x, y: p.y - 4, 'text-anchor': 'middle', fill: c.ink, 'font-size': 12.5, 'font-weight': 700 }, c.label));
      g.appendChild(svgEl('text', { x: p.x, y: p.y + 15, 'text-anchor': 'middle', fill: c.ink, 'font-size': 14, 'font-weight': 500 }, String(c.count)));
      g.appendChild(svgEl('title', null, c.label + '（' + c.count + '）' + (c.desc ? ' · ' + c.desc : '')));
      const pick = function () { onSelectCluster(c.id === active ? 'all' : c.id); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
      svg.appendChild(g);
    });
    stageEl.appendChild(svg);

    clear(detailEl);
    if (active === 'all') {
      detailEl.appendChild(h('div', { className: 'stack-item-head' }, [
        h('strong', { text: '星核：' + galaxy.center.title }),
        h('span', { className: 'pill pill-info tabular-nums', text: '7 簇 · ' + galaxy.total + ' 项' }),
      ]));
      detailEl.appendChild(h('p', { className: 'muted-note', text: (galaxy.center.sub || '12 条工程宪法不变量') + '。点击卫星星团同步筛选右侧命中流并高亮跨团连线。' }));
      const openConst = h('button', { type: 'button', className: 'sv-mini-btn is-accent', style: 'margin-top:8px;', text: '精读 CONSTITUTION.md →' });
      openConst.addEventListener('click', function () { openReaderSafe(appApi, 'CONSTITUTION.md', 'CONSTITUTION.md'); });
      detailEl.appendChild(openConst);
      return;
    }
    const picked = galaxy.clusters.find(function (x) { return x.id === active; });
    if (!picked) return;
    detailEl.appendChild(h('div', { className: 'stack-item-head' }, [
      h('strong', { text: '已聚焦星团：' + picked.label }),
      h('span', { className: 'pill pill-green tabular-nums', text: picked.count + ' 项' }),
    ]));
    if (picked.desc) detailEl.appendChild(h('p', { className: 'muted-note', text: picked.desc }));
    const relEdges = galaxy.edges.filter(function (e) { return e.source === active || e.target === active; })
      .sort(function (a, b) { return Number(b.weight || 0) - Number(a.weight || 0); }).slice(0, 5);
    if (relEdges.length) {
      detailEl.appendChild(h('div', { className: 'chip-group', style: 'margin-top:8px;' }, relEdges.map(function (e) {
        const peerId = e.source === active ? e.target : e.source;
        const peer = galaxy.clusters.find(function (x) { return x.id === peerId; });
        const chip = h('button', { type: 'button', className: 'sv-mini-btn tabular-nums', text: (peer ? peer.label : peerId) + ' · ' + e.weight });
        chip.addEventListener('click', function () { onSelectCluster(peerId); });
        return chip;
      })));
    }
  }

  function renderP13(hostEl, catalogData, appApi) {
    if (!hostEl) return;
    ensureStyles(); clear(hostEl);
    const client = appApi && typeof appApi.getClient === 'function' ? appApi.getClient() : null;
    const galaxy = normalizeGalaxy(catalogData || {});
    const st = { query: '', category: 'all', seq: 0, timer: null };

    const enginePill = h('span', { className: 'pill pill-neutral', text: '索引就绪' });
    const elapsedPill = h('span', { className: 'pill pill-info tabular-nums', text: '— ms' });
    const countPill = h('span', { className: 'pill pill-green tabular-nums', text: galaxy.total + ' 项' });
    const searchInput = h('input', { type: 'search', id: 'p13-search-input', className: 'field-input field-grow', placeholder: SEARCH_PH, 'aria-label': '全库联邦检索关键词' });
    const submitBtn = h('button', { type: 'submit', className: 'btn-primary', text: '检索全库' });
    const clearBtn = h('button', { type: 'button', className: 'btn-secondary', text: '清空' });
    const form = h('form', { className: 'inline-form' }, [searchInput, submitBtn, clearBtn]);

    const facetBar = h('div', { className: 'chip-group', role: 'tablist', 'aria-label': '七维资产分面筛选' });
    const facetBtns = {};
    [{ id: 'all', label: '全部', count: galaxy.total }].concat(galaxy.clusters).forEach(function (f) {
      const btn = h('button', {
        type: 'button', role: 'tab', className: 'chip-btn tabular-nums' + (f.id === st.category ? ' is-active' : ''),
        'data-p13-cat': f.id, 'aria-selected': f.id === st.category ? 'true' : 'false', text: f.label + ' ' + f.count,
      });
      btn.addEventListener('click', function () { selectCategory(f.id, true); });
      facetBtns[f.id] = btn; facetBar.appendChild(btn);
    });

    hostEl.appendChild(h('div', { className: 'float-card section-card' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h3', { className: 'card-title', text: '全站知识与协议全文搜索（支持 ⌘K 快捷呼出）' }),
          h('p', { className: 'card-desc', text: '一次输入即可同时搜遍决策记录、标准术语、规划能力、专家席位、机器协议、工作流与权威文档，一键定位原文与上下游关联。' }),
        ]),
        h('div', { className: 'chip-group' }, [enginePill, elapsedPill, countPill]),
      ]),
      form, facetBar,
    ]));

    const galaxyStage = h('div', { className: 'svg-stage', style: 'padding:6px;' });
    const galaxyDetail = h('div', { className: 'inner-slot', style: 'margin-top:12px;' });
    const streamMeta = h('span', { className: 'muted-note tabular-nums', text: '默认展示精选与全库条目' });
    const resultsHost = h('div', { style: 'display:flex;flex-direction:column;gap:10px;max-height:610px;overflow-y:auto;padding-right:2px;' });

    hostEl.appendChild(h('div', { className: 'sv-p13-split' }, [
      h('div', { className: 'float-card' }, [
        h('div', { className: 'card-head' }, [h('div', null, [
          h('h3', { className: 'card-title', text: '七类核心资产关联星系图' }),
          h('p', { className: 'card-desc', text: '以工程宪法为核心向外辐射七大类资产，点击左侧任意分类圆球即可一键过滤右侧结果并高亮跨类关联。' }),
        ])]),
        galaxyStage, galaxyDetail,
      ]),
      h('div', { className: 'float-card' }, [
        h('div', { className: 'card-head' }, [h('div', null, [h('h3', { className: 'card-title', text: '实时检索结果' }), streamMeta])]),
        resultsHost,
      ]),
    ]));

    function syncFacets() {
      Object.keys(facetBtns).forEach(function (k) {
        const active = k === st.category;
        facetBtns[k].classList.toggle('is-active', active);
        facetBtns[k].setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function renderHits(payload) {
      clear(resultsHost);
      const isLive = payload.source && payload.source !== 'static-snapshot';
      enginePill.className = isLive ? 'pill pill-green' : 'pill pill-neutral';
      enginePill.textContent = isLive ? '全栈实时检索索引' : '离线内置快速检索';
      elapsedPill.textContent = (payload.elapsed_ms !== undefined ? payload.elapsed_ms : '0') + ' ms';
      countPill.textContent = Number(payload.count || 0) + ' 条命中';
      const items = arr(payload.results);
      streamMeta.textContent = (st.query ? ('关键词 “' + st.query + '” · ') : '全库浏览 · ') + '分面：' + (TYPE_LABELS[st.category] || st.category) + ' · 展示前 ' + items.length + ' / ' + Number(payload.count || 0) + ' 条';
      if (!items.length) {
        resultsHost.appendChild(h('div', { className: 'inner-slot' }, [h('p', { className: 'muted-note', text: '未命中记录，请尝试缩短关键词或点击星核切换为「全部」。' })]));
        return;
      }
      items.forEach(function (it) {
        const snipEl = h('div', { className: 'muted-note', style: 'color:#3B526B;line-height:1.55;' });
        appendSafeMarked(snipEl, it.snippet || it.subtitle || '');
        const actions = h('div', { className: 'chip-group', style: 'margin-top:4px;' });
        const lBtn = h('button', { type: 'button', className: 'sv-mini-btn', text: '查看上下游关联' });
        lBtn.addEventListener('click', function () { openLineageSafe(appApi, it.entity_id, it.entity_type); });
        actions.appendChild(lBtn);
        if (it.path) {
          const rBtn = h('button', { type: 'button', className: 'sv-mini-btn is-accent', text: '在精读台打开原文' });
          rBtn.addEventListener('click', function () { openReaderSafe(appApi, it.path, it.entity_id); });
          actions.appendChild(rBtn);
        }
        const badges = [h('span', { className: 'pill pill-neutral', text: TYPE_LABELS[it.entity_type] || it.entity_type })];
        if (st.query && it.score !== undefined) badges.push(h('span', { className: 'pill pill-info tabular-nums', text: '权重 ' + it.score }));
        resultsHost.appendChild(h('div', { className: 'sv-hit-card' }, [
          h('div', { className: 'stack-item-head' }, [h('strong', { style: 'font-size:14px;color:#0D253D;', text: it.title || it.entity_id }), h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;' }, badges)]),
          h('div', { className: 'mono muted-note', style: 'font-size:11.5px;word-break:break-all;', text: [it.entity_id, it.subtitle, it.path].filter(Boolean).join(' · ') }),
          snipEl, actions,
        ]));
      });
    }

    async function runSearch() {
      const seq = ++st.seq;
      if (!client || typeof client.search !== 'function') { renderHits({ source: 'static-snapshot', elapsed_ms: 0, count: 0, results: [] }); return; }
      try {
        const res = await client.search(st.query, st.category, 60);
        if (seq === st.seq) renderHits(res || { source: 'static-snapshot', elapsed_ms: 0, count: 0, results: [] });
      } catch (err) {
        if (seq !== st.seq) return;
        clear(resultsHost);
        resultsHost.appendChild(h('div', { className: 'inner-slot alert-slot' }, [h('p', { className: 'muted-note', style: 'color:#881337;', text: '检索失败：' + String((err && err.message) || err) })]));
      }
    }

    function selectCategory(cat, doSearch) {
      st.category = facetBtns[cat] ? cat : 'all';
      syncFacets();
      renderGalaxySvg(galaxyStage, galaxyDetail, galaxy, st.category, function (c) { selectCategory(c, true); }, appApi);
      if (doSearch) runSearch();
    }

    searchInput.addEventListener('input', function () {
      st.query = searchInput.value;
      if (st.timer) clearTimeout(st.timer);
      st.timer = setTimeout(runSearch, 180);
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); if (st.timer) clearTimeout(st.timer); st.query = searchInput.value; runSearch(); });
    clearBtn.addEventListener('click', function () { if (st.timer) clearTimeout(st.timer); searchInput.value = ''; st.query = ''; selectCategory('all', true); searchInput.focus(); });

    p13Ctrl = {
      focus: function (query, category) {
        if (st.timer) clearTimeout(st.timer);
        if (query !== undefined && query !== null) { st.query = String(query); searchInput.value = st.query; }
        if (category !== undefined && category !== null && category !== '') st.category = facetBtns[category] ? String(category) : 'all';
        syncFacets();
        renderGalaxySvg(galaxyStage, galaxyDetail, galaxy, st.category, function (c) { selectCategory(c, true); }, appApi);
        runSearch(); searchInput.focus();
        if (searchInput.value && typeof searchInput.select === 'function') searchInput.select();
      },
    };
    if (appApi && typeof appApi.registerCmdKHandler === 'function') appApi.registerCmdKHandler(focusSearch);
    renderGalaxySvg(galaxyStage, galaxyDetail, galaxy, st.category, function (c) { selectCategory(c, true); }, appApi);
    runSearch();
  }

  function focusSearch(query, category) {
    if (p13Ctrl) { p13Ctrl.focus(query, category); return; }
    const el = document.getElementById('p13-search-input');
    if (el) { if (query !== undefined && query !== null) el.value = String(query); el.focus(); }
  }

  function renderDisambigCard(pair, idx, appApi) {
    const refTag = String(pair.invariant_or_decision || '');
    const m = refTag.match(/(?:INV|D)-\d+/);
    const card = h('div', { style: 'background:#F6F9FC;border:none;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px;' }, [
      h('div', { className: 'stack-item-head' }, [
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
          h('span', { className: 'pill pill-neutral tabular-nums', text: '对照 ' + String(idx + 1).padStart(2, '0') }),
          h('strong', { style: 'font-size:15.5px;color:#0D253D;', text: pair.title || pair.id }),
        ]),
        refTag ? makeLineageChip(refTag, m ? m[0] : refTag, 'pill pill-info mono', appApi) : null,
      ]),
      h('div', { className: 'sv-p14-pair-grid' }, [
        h('div', { style: 'background:#EAF1FF;border:none;border-radius:10px;padding:12px 14px;' }, [
          h('div', { className: 'inspector-block-label', style: 'color:#1E3A5F;', text: '概念 A · 左翼口径' }),
          h('div', { style: 'font-size:14.5px;font-weight:700;color:#0D253D;', text: pair.left_concept || '' }),
        ]),
        h('div', { style: 'background:#F3EEFF;border:none;border-radius:10px;padding:12px 14px;' }, [
          h('div', { className: 'inspector-block-label', style: 'color:#4229E8;', text: '概念 B · 右翼口径' }),
          h('div', { style: 'font-size:14.5px;font-weight:700;color:#0D253D;', text: pair.right_concept || '' }),
        ]),
      ]),
    ]);
    const rows = arr(pair.rows);
    if (rows.length) {
      card.appendChild(h('div', { style: 'overflow-x:auto;border-radius:8px;' }, [
        h('table', { className: 'sv-borderless-table' }, [
          h('thead', null, [h('tr', null, [
            h('th', { text: '消歧维度' }), h('th', { text: trunc(pair.left_concept || '左概念', 28) }), h('th', { text: trunc(pair.right_concept || '右概念', 28) }),
          ])]),
          h('tbody', null, rows.map(function (r) {
            return h('tr', null, [
              h('td', { style: 'font-weight:600;color:#3B526B;width:20%;white-space:nowrap;', text: r.dimension || '' }),
              h('td', { style: 'width:40%;', text: r.left_val || '' }), h('td', { style: 'width:40%;', text: r.right_val || '' }),
            ]);
          })),
        ]),
      ]));
    }
    if (pair.redline_ban) card.appendChild(h('div', { style: 'background:#FFE4E6;color:#881337;border:none;border-radius:8px;padding:9px 12px;font-size:12.5px;font-weight:600;', text: '红线禁令：' + pair.redline_ban }));
    const foot = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;' });
    arr(pair.refusal_codes).forEach(function (rc) { foot.appendChild(makeLineageChip('拒绝码 ' + rc, rc, 'pill pill-warn mono', appApi)); });
    arr(pair.lineage_ids).forEach(function (lid) { foot.appendChild(makeLineageChip(lid, lid, 'sv-mini-btn mono', appApi)); });
    if (foot.firstChild) card.appendChild(foot);
    return card;
  }

  function renderEvolutionSvg(stageEl, detailEl, phases, activePhaseId, onPickPhase) {
    clear(stageEl); clear(detailEl);
    if (!phases.length) { stageEl.appendChild(h('p', { className: 'muted-note', text: '暂无五阶段演进里程碑数据。' })); return; }
    const W = 980, H = 128, boxW = 164, gap = 30, startX = 20, boxY = 18, boxH = 88;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'D-01 至 D-88 五阶段演进里程碑图谱' });
    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 10, fill: '#F6F9FC' }));
    phases.forEach(function (ph, i) {
      const x = startX + i * (boxW + gap); const isAct = activePhaseId === ph.id;
      const g = svgEl('g', { tabindex: '0', role: 'button', 'aria-label': (ph.label || ph.id) + ' ' + (ph.range || '') + ' 共 ' + ph.count + ' 项' });
      g.style.cursor = 'pointer';
      if (isAct) g.appendChild(svgEl('rect', { x: x - 4, y: boxY - 4, width: boxW + 8, height: boxH + 8, rx: 13, fill: '#EAE3FF' }));
      g.appendChild(svgEl('rect', { x: x, y: boxY, width: boxW, height: boxH, rx: 10, fill: ph.color || '#533AFD', stroke: isAct ? '#0D253D' : '#FFFFFF', 'stroke-width': isAct ? 3 : 2 }));
      g.appendChild(svgEl('text', { x: x + 14, y: boxY + 24, fill: '#FFFFFF', 'font-size': 11.5, 'font-weight': 700, 'font-family': 'var(--font-mono)' }, ph.range || ph.id));
      g.appendChild(svgEl('text', { x: x + boxW - 14, y: boxY + 26, 'text-anchor': 'end', fill: '#FFFFFF', 'font-size': 22, 'font-weight': 400 }, String(ph.count || 0)));
      g.appendChild(svgEl('text', { x: x + 14, y: boxY + 52, fill: '#FFFFFF', 'font-size': 13, 'font-weight': 600 }, trunc(ph.label || '', 11)));
      g.appendChild(svgEl('text', { x: x + 14, y: boxY + 72, fill: '#E2EEFF', 'font-size': 10.5 }, trunc(ph.theme || '', 14)));
      g.appendChild(svgEl('title', null, (ph.label || ph.id) + ' · ' + (ph.range || '') + '（' + ph.count + ' 项）'));
      const pick = function () { onPickPhase(isAct ? 'all' : ph.id); };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
      svg.appendChild(g);
      if (i < phases.length - 1) {
        const ax1 = x + boxW + 4; const ax2 = x + boxW + gap - 6; const ay = boxY + boxH / 2;
        svg.appendChild(svgEl('line', { x1: ax1, y1: ay, x2: ax2 - 4, y2: ay, stroke: '#5B718B', 'stroke-width': 2 }));
        svg.appendChild(svgEl('polygon', { points: ax2 + ',' + ay + ' ' + (ax2 - 7) + ',' + (ay - 5) + ' ' + (ax2 - 7) + ',' + (ay + 5), fill: '#5B718B' }));
      }
    });
    stageEl.appendChild(svg);
    if (activePhaseId === 'all') {
      const total = phases.reduce(function (s, p) { return s + Number(p.count || 0); }, 0);
      detailEl.appendChild(h('p', { className: 'muted-note', text: '点击上方任一阶段色块（共 5 阶段 · ' + total + ' 项决策）展开阶段要旨并联动筛选下方决策速查卡片。' }));
      return;
    }
    const picked = phases.find(function (p) { return p.id === activePhaseId; });
    if (!picked) return;
    detailEl.appendChild(h('div', { className: 'stack-item-head' }, [
      h('strong', { text: (picked.range || picked.id) + ' · ' + (picked.label || '') }),
      h('span', { className: 'pill pill-info tabular-nums', text: picked.count + ' 项决策' }),
    ]));
    if (picked.theme) detailEl.appendChild(h('p', { className: 'muted-note', style: 'color:#0D253D;margin-top:4px;', text: picked.theme }));
    if (arr(picked.highlights).length) detailEl.appendChild(h('div', { className: 'chip-group', style: 'margin-top:8px;' }, arr(picked.highlights).map(function (t) { return h('span', { className: 'pill pill-neutral', text: String(t) }); })));
  }

  function renderP14(hostEl, catalogData, appApi) {
    if (!hostEl) return;
    ensureStyles(); clear(hostEl);
    const data = catalogData || {}; const dis = data.p14_disambiguation || {};
    const pairs = arr(dis.pairs_5); const phases = arr(dis.evolution_phases_5);
    const decisions = arr(dis.decisions_digest); const glossary = arr(data.glossary);

    const pairSwitch = h('div', { className: 'chip-group', style: 'margin-bottom:14px;' });
    const pairBody = h('div', { style: 'display:flex;flex-direction:column;gap:14px;' });
    let activePair = 'all'; const pairBtns = {};
    function paintPairs() {
      clear(pairBody);
      Object.keys(pairBtns).forEach(function (k) { pairBtns[k].classList.toggle('is-active', k === activePair); });
      if (!pairs.length) { pairBody.appendChild(h('div', { className: 'inner-slot' }, [h('p', { className: 'muted-note', text: '当前快照暂无消歧矩阵数据。' })])); return; }
      (activePair === 'all' ? pairs : pairs.filter(function (p) { return p.id === activePair; })).forEach(function (p) {
        pairBody.appendChild(renderDisambigCard(p, Math.max(0, pairs.indexOf(p)), appApi));
      });
    }
    const allPairBtn = h('button', { type: 'button', className: 'chip-btn is-active', text: '展开全部 ' + pairs.length + ' 组' });
    allPairBtn.addEventListener('click', function () { activePair = 'all'; paintPairs(); });
    pairBtns.all = allPairBtn; pairSwitch.appendChild(allPairBtn);
    pairs.forEach(function (p, i) {
      const btn = h('button', { type: 'button', className: 'chip-btn', text: String(i + 1).padStart(2, '0') + ' ' + trunc(p.title || p.id, 14) });
      btn.addEventListener('click', function () { activePair = p.id; paintPairs(); });
      pairBtns[p.id] = btn; pairSwitch.appendChild(btn);
    });
    hostEl.appendChild(h('div', { className: 'float-card section-card' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h3', { className: 'card-title', text: '5 组最易混淆的核心概念对照表（含商城上架七项准入检查 GATE-ADM-7D vs 客户端运行前七项环境检查 GATE-RUN-7D）' }),
          h('p', { className: 'card-desc', text: '逐组划清最容易混用的核心边界：商城上架准入检查与运行环境检查、付款账户与企业租户、实战与模拟胜任台账、停机态与结算态、原始素材与合规资产。' }),
        ]),
        h('span', { className: 'pill pill-info tabular-nums', text: pairs.length + ' 组核心对照' }),
      ]),
      pairSwitch, pairBody,
    ]));
    paintPairs();

    const evoStage = h('div', { className: 'svg-stage', style: 'padding:6px;' });
    const evoDetail = h('div', { className: 'inner-slot', style: 'margin:10px 0 16px;' });
    const bSt = { tab: 'decisions', phase: 'all', group: 'all', q: '' };
    const tabDecBtn = h('button', { type: 'button', className: 'chip-btn is-active tabular-nums', text: decisions.length + ' 项决策演进' });
    const tabGloBtn = h('button', { type: 'button', className: 'chip-btn tabular-nums', text: glossary.length + ' 项标准术语' });
    const browserCount = h('span', { className: 'pill pill-neutral tabular-nums', text: '—' });
    const filterInput = h('input', { type: 'search', id: 'p14-browser-filter', className: 'field-input field-grow', placeholder: '瞬时过滤决策编号、标题、要旨或术语定义…' });
    const subChips = h('div', { className: 'chip-group', style: 'margin:10px 0 12px;' });
    const cardsHost = h('div', { className: 'sv-p14-card-grid', style: 'max-height:560px;overflow-y:auto;padding-right:2px;' });

    hostEl.appendChild(h('div', { className: 'float-card section-card' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h3', { className: 'card-title', text: '88 项核心决策五阶段演进脉络与 106 项标准术语速查台' }),
          h('p', { className: 'card-desc', text: '点击任意演进阶段卡片即可联动筛选对应决策；切换下方标签按分组与关键词即时查找全部 88 项核心决策与 106 项标准术语。' }),
        ]),
        h('span', { className: 'pill pill-green tabular-nums', text: decisions.length + ' 决策 · ' + glossary.length + ' 术语' }),
      ]),
      evoStage, evoDetail,
      h('div', { className: 'stack-item-head', style: 'margin-bottom:10px;' }, [h('div', { className: 'chip-group' }, [tabDecBtn, tabGloBtn]), browserCount]),
      h('div', { className: 'inline-form', style: 'margin-bottom:6px;' }, [filterInput]),
      subChips, cardsHost,
    ]));

    const collectGroups = function (items, key) {
      const out = []; items.forEach(function (it) { const g = String(it[key] || '').trim(); if (g && out.indexOf(g) < 0) out.push(g); }); return out;
    };
    const decGroups = collectGroups(decisions, 'group');
    const gloGroups = collectGroups(glossary, 'group');
    const phaseMap = {}; phases.forEach(function (p) { phaseMap[p.id] = p; });

    function paintSubChips() {
      clear(subChips);
      const isDec = bSt.tab === 'decisions';
      const allB = h('button', { type: 'button', className: 'chip-btn' + (bSt.group === 'all' && (!isDec || bSt.phase === 'all') ? ' is-active' : ''), text: (isDec ? '全部 ' + decisions.length : '全部分组 ' + glossary.length) });
      allB.addEventListener('click', function () { bSt.phase = 'all'; bSt.group = 'all'; syncAll(); });
      subChips.appendChild(allB);
      (isDec ? decGroups : gloGroups).forEach(function (g) {
        const b = h('button', { type: 'button', className: 'chip-btn' + (bSt.group === g ? ' is-active' : ''), text: g });
        b.addEventListener('click', function () { bSt.group = bSt.group === g ? 'all' : g; syncAll(); });
        subChips.appendChild(b);
      });
    }

    function paintCards() {
      clear(cardsHost);
      const q = bSt.q.trim().toLowerCase();
      tabDecBtn.classList.toggle('is-active', bSt.tab === 'decisions');
      tabGloBtn.classList.toggle('is-active', bSt.tab === 'glossary');
      if (bSt.tab === 'decisions') {
        const rows = decisions.filter(function (d) {
          if (bSt.phase !== 'all' && d.phase_id !== bSt.phase) return false;
          if (bSt.group !== 'all' && d.group !== bSt.group) return false;
          return !q || (String(d.id || '') + ' ' + String(d.title || '') + ' ' + String(d.decision_summary || '') + ' ' + String(d.group || '')).toLowerCase().indexOf(q) >= 0;
        });
        browserCount.textContent = rows.length + ' / ' + decisions.length + ' 项';
        if (!rows.length) { cardsHost.appendChild(h('p', { className: 'muted-note', text: '无匹配决策条目。' })); return; }
        rows.forEach(function (d) {
          const ph = phaseMap[d.phase_id]; const lid = d.lineage_id || d.id;
          cardsHost.appendChild(h('div', { className: 'sv-hit-card' }, [
            h('div', { className: 'stack-item-head' }, [
              makeLineageChip(d.id, lid, 'pill pill-info mono', appApi, 'decision'),
              ph ? h('span', { className: 'pill pill-neutral tabular-nums', style: 'background:' + (ph.color || '#EAF1FF') + ';color:#FFFFFF;', text: ph.range || ph.id }) : null,
            ]),
            h('strong', { style: 'font-size:13.5px;color:#0D253D;', text: d.title || d.id }),
            h('p', { className: 'muted-note', style: 'color:#3B526B;font-size:12.5px;', text: d.decision_summary || '' }),
            h('div', { className: 'stack-item-head', style: 'margin-top:auto;' }, [
              h('span', { className: 'muted-note', style: 'font-size:11.5px;', text: [d.group, d.status].filter(Boolean).join(' · ') }),
              makeLineageChip('血缘 →', lid, 'sv-mini-btn', appApi, 'decision'),
            ]),
          ]));
        });
      } else {
        const rows = glossary.filter(function (g) {
          if (bSt.group !== 'all' && g.group !== bSt.group) return false;
          return !q || (String(g.term || '') + ' ' + String(g.desc || '') + ' ' + String(g.avoid || '') + ' ' + String(g.group || '')).toLowerCase().indexOf(q) >= 0;
        });
        browserCount.textContent = rows.length + ' / ' + glossary.length + ' 项';
        if (!rows.length) { cardsHost.appendChild(h('p', { className: 'muted-note', text: '无匹配术语。' })); return; }
        rows.forEach(function (g) {
          cardsHost.appendChild(h('div', { className: 'sv-hit-card' }, [
            h('div', { className: 'stack-item-head' }, [h('strong', { style: 'font-size:14px;color:#0D253D;', text: g.term || '' }), h('span', { className: 'pill pill-neutral', text: g.group || '通用' })]),
            h('p', { className: 'muted-note', style: 'color:#3B526B;font-size:12.5px;', text: g.desc || '' }),
            g.avoid ? h('span', { className: 'pill pill-warn', style: 'white-space:normal;', text: '避免混用：' + g.avoid }) : null,
            h('div', { style: 'margin-top:auto;' }, [makeLineageChip('血缘 →', 'glossary:' + g.term, 'sv-mini-btn', appApi, 'glossary')]),
          ]));
        });
      }
    }

    function syncAll() {
      renderEvolutionSvg(evoStage, evoDetail, phases, bSt.phase, function (pid) { bSt.phase = pid; bSt.tab = 'decisions'; syncAll(); });
      paintSubChips(); paintCards();
    }
    tabDecBtn.addEventListener('click', function () { bSt.tab = 'decisions'; bSt.group = 'all'; syncAll(); });
    tabGloBtn.addEventListener('click', function () { bSt.tab = 'glossary'; bSt.group = 'all'; bSt.phase = 'all'; syncAll(); });
    filterInput.addEventListener('input', function () { bSt.q = filterInput.value; paintCards(); });
    syncAll();
  }

  global.SoulVaultMacroViews = { renderP13: renderP13, renderP14: renderP14, focusSearch: focusSearch };
}(window));
