/* Sage Native AgenticOS 架构师席 P09：知识权限 6x4 / 保鲜期衰减模拟 / 16 工作包排期依赖 / 三人分权审核 / 88 决策与 12 底线 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const C = global.SoulPanoramaCharts || {};
  const h = C.htmlEl || function (t, a, cs) {
    const e = document.createElement(t);
    Object.keys(a || {}).forEach(function (k) {
      if (k === 'className') e.className = a[k];
      else if (k === 'text') e.textContent = String(a[k]);
      else if (a[k] !== null && a[k] !== undefined) e.setAttribute(k, String(a[k]));
    });
    (cs || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };
  const svgEl = C.svgEl || function (t, a, txt) {
    const e = document.createElementNS(SVG_NS, t);
    Object.keys(a || {}).forEach(function (k) { if (a[k] !== null && a[k] !== undefined) e.setAttribute(k, String(a[k])); });
    if (txt !== undefined && txt !== null) e.textContent = String(txt);
    return e;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const trunc = C.truncateLabel || function (s, m) { const x = String(s || ''); return x.length <= m ? x : x.slice(0, m - 1) + '…'; };
  const pickBadge = C.pickSealBadge || function (s) { return { cls: 'pill pill-info', text: String(s || '未标注') }; };
  const slotBox = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };
  const fireLineage = function (id, appApi) { if (id && appApi && typeof appApi.openLineage === 'function') appApi.openLineage(String(id)); };

  function lineageBtn(id, label, cls, appApi) {
    const btn = h('button', { type: 'button', className: cls || 'chip-btn', 'data-lineage-id': String(id), text: label || String(id) });
    btn.addEventListener('click', function (ev) { ev.stopPropagation(); fireLineage(id, appApi); });
    return btn;
  }

  function cardShell(title, desc, rightNode) {
    return h('div', { className: 'float-card section-card' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [h('h3', { className: 'card-title', text: title }), desc ? h('p', { className: 'card-desc', text: desc }) : null]),
        rightNode || null,
      ]),
    ]);
  }

  function buildKnowledgeMatrix(card, kData, appApi) {
    const k = kData || {};
    const domains = Array.isArray(k.domains) && k.domains.length ? k.domains : [
      { id: 'personal', label: 'personal（my）' }, { id: 'org', label: 'org' },
      { id: 'business_domain', label: 'business_domain' }, { id: 'business_scenario', label: 'business_scenario' },
      { id: 'company', label: 'company' }, { id: 'sage_pack', label: 'sage_pack 只读' },
    ];
    const levels = Array.isArray(k.levels) && k.levels.length ? k.levels : [
      { id: 'L1', label: 'D-54 · 原始线索' }, { id: 'L2', label: 'D-54 · 候选核验' },
      { id: 'L3', label: 'D-54 · 组织沉淀' }, { id: 'L4', label: 'D-54 · 权威固化' },
    ];
    const cellMap = {};
    (k.cells || []).forEach(function (c) { cellMap[String(c.domain_id) + '|' + String(c.level_id)] = c; });

    const grid = h('div', { style: 'display:grid;grid-template-columns:138px repeat(' + domains.length + ',minmax(112px,1fr));gap:6px;min-width:820px;' });
    const inspector = h('div', { className: 'inner-slot', style: slotBox('#F3EEFF', '14px', 'margin-top:12px;') });
    const cellEls = [];

    grid.appendChild(h('div', { style: slotBox('#EAF1FF', '10px', 'font-size:11.5px;font-weight:700;color:#0D253D;'), text: '成熟度 \\ 归属域' }));
    domains.forEach(function (d) {
      const id = d.id || d, isRo = id === 'sage_pack';
      grid.appendChild(h('div', { style: slotBox(isRo ? '#FFE4E6' : '#EAF1FF', '10px', 'font-size:11px;font-weight:700;color:' + (isRo ? '#881337' : '#0D253D') + ';text-align:center;') }, [
        h('div', { className: 'mono', text: String(id) }),
        h('div', { style: 'font-size:9.5px;margin-top:2px;' + (isRo ? '' : 'color:#5B718B;font-weight:500;'), text: isRo ? '403 只读硬锁' : String(d.label || '') }),
      ]));
    });

    function showDetail(dObj, lObj, cObj, activeBtn) {
      const did = dObj.id || dObj, lid = lObj.id || lObj, isRo = did === 'sage_pack';
      cellEls.forEach(function (it) { it.btn.style.background = it.ro ? '#FFF1F2' : it.bg; it.btn.style.color = it.ro ? '#881337' : '#0D253D'; });
      activeBtn.style.background = isRo ? '#E11D48' : '#533AFD';
      activeBtn.style.color = '#FFFFFF';
      clear(inspector);
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('strong', { className: 'mono', text: did + ' × ' + (lObj.label || lid) }),
        isRo ? h('span', { className: 'pill pill-danger mono', text: 'HTTP 403 knowledge-sage-pack-read-only' }) : h('span', { className: 'pill pill-info', text: 'D-54 权限与来源隔离' }),
      ]));
      const text = (cObj && (cObj.content || cObj.summary)) || (isRo
        ? '官方 .sagepack 规则包只读归档，任何写/改范围请求硬返回 403 knowledge-sage-pack-read-only。'
        : '受六层 ownershipScope 权属校验保护，跨作用域检索拒 403 knowledge-scope-denied。');
      inspector.appendChild(h('p', { style: 'margin:8px 0;font-size:13px;color:#0D253D;', text: String(text) }));
      inspector.appendChild(lineageBtn('D-54', '查看知识治理决策 D-54 →', 'chip-btn', appApi));
    }

    let firstSel = null;
    levels.forEach(function (lv, rIdx) {
      const lid = lv.id || lv;
      grid.appendChild(h('div', { style: slotBox('#F6F9FC', '10px', 'font-size:11.5px;font-weight:600;color:#0D253D;'), text: String(lv.label || lid) }));
      domains.forEach(function (dm) {
        const did = dm.id || dm, isRo = did === 'sage_pack', cObj = cellMap[String(did) + '|' + String(lid)];
        const bg = rIdx % 2 === 0 ? '#FFFFFF' : '#F6F9FC';
        const btn = h('button', {
          type: 'button', 'data-lineage-id': 'D-54', text: cObj && cObj.content ? trunc(cObj.content, 18) : (isRo ? '只读 · 403' : '作用域受控'),
          style: slotBox(isRo ? '#FFF1F2' : bg, '9px 8px', 'cursor:pointer;text-align:left;font-family:inherit;font-size:11px;color:' + (isRo ? '#881337' : '#0D253D') + ';line-height:1.35;'),
        });
        btn.addEventListener('click', function (ev) { ev.stopPropagation(); showDetail(dm, lv, cObj, btn); });
        cellEls.push({ btn: btn, ro: isRo, bg: bg });
        if (!firstSel && isRo && rIdx === 3) firstSel = { dm: dm, lv: lv, cObj: cObj, btn: btn };
        grid.appendChild(btn);
      });
    });
    card.appendChild(h('div', { style: 'overflow-x:auto;' }, [grid]));
    card.appendChild(inspector);
    if (firstSel) showDetail(firstSel.dm, firstSel.lv, firstSel.cObj, firstSel.btn);
  }

  function decayWeight(t, halfLife) { return Math.pow(0.5, t / halfLife); }

  function buildHalfLifeChart(card, hlData) {
    const hl = hlData || {};
    const curves = Array.isArray(hl.curves) && hl.curves.length ? hl.curves : [
      { id: 'K0-K2', label: 'Tier 1 官方红线与平台条款', range_days: '90-180', half_life_days: 180, color: '#533AFD', rule: '超期硬阻断作为高风险合规/税务放行唯一依据' },
      { id: 'K3-K4', label: 'Tier 2 经验证方法与归因框架', range_days: '180-365', half_life_days: 270, color: '#00A86B', rule: '标记复核提示，允许只读参考但禁作新版本默认签发' },
      { id: 'K5-K6', label: 'Tier 3 行业经营剧本切片', range_days: '90-180', half_life_days: 135, color: '#0A7CFF', rule: '须随季度平台算法变动复验刷新 expires_at' },
      { id: 'K7-K8', label: 'Tier 4 论文/社区待验原矿', range_days: '60-90', half_life_days: 75, color: '#D97706', rule: '仅限内部研发参考，严禁直接作为卖家结论依据' },
    ];
    const pal = ['#533AFD', '#00A86B', '#0A7CFF', '#D97706'];
    const fallbackDays = [180, 270, 135, 75];
    const presets = Array.isArray(hl.sample_days) && hl.sample_days.length ? hl.sample_days : [0, 30, 60, 75, 90, 135, 180, 270, 365];
    const threshold = typeof hl.threshold === 'number' ? hl.threshold : 0.5;
    const degradedLabel = hl.degraded_state || 'stale_requires_reverification';
    const maxDay = 365;

    const dayBadge = h('span', { className: 'pill pill-info tabular-nums mono', text: 't = 90 天' });
    const slider = h('input', { type: 'range', min: '0', max: String(maxDay), step: '1', value: '90', 'aria-label': '选择经过天数 t', style: 'flex:1 1 200px;accent-color:#533AFD;' });
    const presetWrap = h('div', { className: 'chip-group' });
    const presetBtns = [];
    card.appendChild(h('div', { style: 'display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px;' }, [
      h('span', { style: 'font-size:12.5px;font-weight:600;color:#0D253D;', text: '时间游标 (0–365d)' }), slider, dayBadge, presetWrap,
    ]));

    const W = 880, H = 310, ml = 58, mr = 28, mt = 24, mb = 44, pw = W - ml - mr, ph = H - mt - mb;
    const xOf = function (d) { return ml + (d / maxDay) * pw; };
    const yOf = function (w) { return mt + (1 - w) * ph; };
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'K0 至 K8 知识置信度半衰期衰减曲线' });
    svg.appendChild(svgEl('rect', { x: ml, y: mt, width: pw, height: ph, fill: '#FFFFFF', rx: 6 }));
    [0, 0.25, 0.5, 0.75, 1].forEach(function (yv) {
      svg.appendChild(svgEl('line', { x1: ml, y1: yOf(yv), x2: W - mr, y2: yOf(yv), stroke: '#E5ECF5', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: ml - 10, y: yOf(yv) + 4, 'text-anchor': 'end', fill: '#5B718B', 'font-size': 10.5 }, yv.toFixed(2)));
    });
    [0, 30, 60, 75, 90, 135, 180, 270, 365].forEach(function (dv) {
      svg.appendChild(svgEl('line', { x1: xOf(dv), y1: mt, x2: xOf(dv), y2: H - mb, stroke: '#F0F4FA', 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: xOf(dv), y: H - mb + 18, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 10 }, dv + 'd'));
    });

    const thY = yOf(threshold);
    svg.appendChild(svgEl('line', { x1: ml, y1: thY, x2: W - mr, y2: thY, stroke: '#E11D48', 'stroke-width': 1.8, 'stroke-dasharray': '6,4' }));
    svg.appendChild(svgEl('rect', { x: W - mr - 270, y: thY - 22, width: 266, height: 18, rx: 4, fill: '#FFE4E6' }));
    svg.appendChild(svgEl('text', { x: W - mr - 137, y: thY - 10, 'text-anchor': 'middle', fill: '#881337', 'font-size': 9.8, 'font-weight': 600 }, '0.50 阈值 · ' + degradedLabel));

    const meta = curves.map(function (cv, i) {
      const hlDays = Number(cv.half_life_days || cv.t_half || fallbackDays[i % fallbackDays.length]);
      const color = cv.color || pal[i % pal.length];
      const pts = [];
      for (let d = 0; d <= maxDay; d += 5) pts.push(xOf(d).toFixed(1) + ',' + yOf(decayWeight(d, hlDays)).toFixed(1));
      pts.push(xOf(maxDay).toFixed(1) + ',' + yOf(decayWeight(maxDay, hlDays)).toFixed(1));
      svg.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: color, 'stroke-width': 2.6 }));
      return { cv: cv, hl: hlDays, color: color };
    });

    const cursorLine = svgEl('line', { x1: xOf(90), y1: mt, x2: xOf(90), y2: H - mb, stroke: '#0D253D', 'stroke-width': 1.5, 'stroke-dasharray': '3,3' });
    svg.appendChild(cursorLine);
    const cursorDots = meta.map(function (m) {
      const dot = svgEl('circle', { cx: xOf(90), cy: yOf(decayWeight(90, m.hl)), r: 5.5, fill: m.color, stroke: '#FFFFFF', 'stroke-width': 2 });
      svg.appendChild(dot);
      return dot;
    });
    svg.appendChild(svgEl('text', { x: ml + pw / 2, y: H - 8, 'text-anchor': 'middle', fill: '#3B526B', 'font-size': 11, 'font-weight': 600 }, '经过天数 t（天） · 公式 w(t) = 0.5^(t / T₁/₂)'));
    card.appendChild(h('div', { className: 'svg-host' }, [svg]));
    const readouts = h('div', { className: 'half-life-grid' });
    card.appendChild(readouts);

    function updateDay(raw) {
      const d = Math.max(0, Math.min(maxDay, Math.round(Number(raw) || 0)));
      slider.value = String(d);
      dayBadge.textContent = 't = ' + d + ' 天';
      presetBtns.forEach(function (pb) { pb.btn.classList.toggle('is-active', pb.day === d); });
      cursorLine.setAttribute('x1', xOf(d).toFixed(1));
      cursorLine.setAttribute('x2', xOf(d).toFixed(1));
      clear(readouts);
      meta.forEach(function (m, i) {
        const w = decayWeight(d, m.hl), stale = w < threshold, edge = !stale && w <= threshold + 0.05;
        cursorDots[i].setAttribute('cx', xOf(d).toFixed(1));
        cursorDots[i].setAttribute('cy', yOf(w).toFixed(1));
        const rangeTxt = m.cv.range_days ? ('区间 ' + m.cv.range_days + 'd · ') : '';
        const ruleTxt = m.cv.rule || m.cv.degrade_rule || '';
        readouts.appendChild(h('div', { style: slotBox('#F6F9FC', '12px 14px', 'display:flex;flex-direction:column;gap:6px;') }, [
          h('div', { className: 'stack-item-head' }, [
            h('span', { style: 'display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:12px;color:#0D253D;' }, [
              h('span', { style: 'width:10px;height:10px;border-radius:50%;background:' + m.color + ';display:inline-block;flex-shrink:0;' }),
              document.createTextNode(String(m.cv.id || '') + ' · ' + String(m.cv.label || '')),
            ]),
          ]),
          h('div', { className: 'muted-note tabular-nums mono', text: rangeTxt + 'T₁/₂=' + m.hl + 'd' }),
          h('div', { className: 'stack-item-head' }, [
            h('strong', { className: 'tabular-nums', style: 'font-size:22px;font-weight:300;color:#0D253D;', text: (w * 100).toFixed(1) + '%' }),
            h('span', { className: stale ? 'pill pill-danger mono' : (edge ? 'pill pill-warn' : 'pill pill-green'), text: stale ? degradedLabel : (edge ? '临近半衰期' : '有效置信') }),
          ]),
          h('div', { className: 'muted-note tabular-nums mono', text: 'w(' + d + ') = ' + w.toFixed(4) }),
          ruleTxt ? h('div', { style: 'font-size:11.5px;color:#3B526B;line-height:1.4;', text: '降级：' + String(ruleTxt) }) : null,
        ]));
      });
    }

    presets.forEach(function (dv) {
      const btn = h('button', { type: 'button', className: 'chip-btn tabular-nums', text: dv + 'd' });
      btn.addEventListener('click', function () { updateDay(dv); });
      presetBtns.push({ day: Number(dv), btn: btn });
      presetWrap.appendChild(btn);
    });
    slider.addEventListener('input', function (ev) { updateDay(ev.target.value); });
    updateDay(90);
  }

  function computeDagLayout(nodes, edges) {
    const byId = {}, inMap = {}, outMap = {}, layers = {}, cols = {}, order = {};
    nodes.forEach(function (n) { byId[n.id] = n; inMap[n.id] = []; outMap[n.id] = []; });
    edges.forEach(function (e) { if (byId[e.source] && byId[e.target]) { outMap[e.source].push(e.target); inMap[e.target].push(e.source); } });
    if (nodes.every(function (n) { return typeof n.layer === 'number'; })) {
      nodes.forEach(function (n) { layers[n.id] = n.layer; });
    } else {
      const deg = {}, q = [];
      nodes.forEach(function (n) { deg[n.id] = inMap[n.id].length; layers[n.id] = 0; if (deg[n.id] === 0) q.push(n.id); });
      while (q.length) {
        const u = q.shift();
        outMap[u].forEach(function (v) { layers[v] = Math.max(layers[v], layers[u] + 1); deg[v] -= 1; if (deg[v] === 0) q.push(v); });
      }
    }
    let maxLayer = 0;
    nodes.forEach(function (n) { const lv = layers[n.id] || 0; maxLayer = Math.max(maxLayer, lv); (cols[lv] = cols[lv] || []).push(n); });
    for (let lv = 0; lv <= maxLayer; lv += 1) (cols[lv] || []).forEach(function (n, idx) { order[n.id] = idx; });
    const sortPass = function (lv, mapRef) {
      (cols[lv] || []).sort(function (a, b) {
        const avg = function (id) { const xs = mapRef[id]; return xs.length ? xs.reduce(function (s, p) { return s + order[p]; }, 0) / xs.length : 0; };
        return avg(a.id) - avg(b.id) || String(a.id).localeCompare(String(b.id));
      }).forEach(function (n, idx) { order[n.id] = idx; });
    };
    for (let lv = 1; lv <= maxLayer; lv += 1) sortPass(lv, inMap);
    for (let lv = maxLayer - 1; lv >= 0; lv -= 1) sortPass(lv, outMap);
    return { cols: cols, maxLayer: maxLayer, inMap: inMap, outMap: outMap };
  }

  function buildDev10Dag(card, dagData, appApi) {
    const dag = dagData || {}, nodes = dag.nodes || [], edges = dag.edges || [];
    if (!nodes.length) { card.appendChild(h('p', { className: 'muted-note', text: '暂无 DEV-10 DAG 数据。' })); return; }
    const lay = computeDagLayout(nodes, edges);
    const W = 960, H = 430, colCnt = lay.maxLayer + 1;
    const nodeW = Math.min(156, Math.floor((W - 44 - (colCnt - 1) * 34) / Math.max(1, colCnt)));
    const colSpan = colCnt > 1 ? (W - 44 - nodeW) / (colCnt - 1) : 0;
    const pos = {};
    for (let lv = 0; lv <= lay.maxLayer; lv += 1) {
      const list = lay.cols[lv] || [], nh = 54, gap = 14, startY = 46 + Math.max(0, (H - 64 - (list.length * nh + Math.max(0, list.length - 1) * gap)) / 2);
      list.forEach(function (n, i) { pos[n.id] = { node: n, x: 22 + lv * colSpan, y: startY + i * (nh + gap), w: nodeW, h: nh }; });
    }
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'DEV-10 分层有向无环图' });
    const defs = svgEl('defs');
    [['dag-b', '#9FB3CC'], ['dag-u', '#00A86B'], ['dag-d', '#D97706']].forEach(function (m) {
      const mk = svgEl('marker', { id: m[0], markerWidth: 7, markerHeight: 7, refX: 6.5, refY: 3.5, orient: 'auto' });
      mk.appendChild(svgEl('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: m[1] }));
      defs.appendChild(mk);
    });
    svg.appendChild(defs);
    for (let lv = 0; lv <= lay.maxLayer; lv += 1) {
      const x = 22 + lv * colSpan;
      svg.appendChild(svgEl('rect', { x: x, y: 12, width: nodeW, height: 24, rx: 12, fill: '#EAF1FF' }));
      svg.appendChild(svgEl('text', { x: x + nodeW / 2, y: 28, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11, 'font-weight': 600 }, 'Layer ' + lv + '（' + ((lay.cols[lv] || []).length) + '）'));
    }
    const edgeRefs = edges.map(function (e) {
      const s = pos[e.source], t = pos[e.target];
      if (!s || !t) return null;
      const x0 = s.x + s.w, y0 = s.y + s.h / 2, x1 = t.x, y1 = t.y + t.h / 2, mx = (x0 + x1) / 2;
      const p = svgEl('path', { d: 'M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' C ' + mx.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + y1.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1), fill: 'none', stroke: '#CBD7E8', 'stroke-width': 1.4, 'marker-end': 'url(#dag-b)' });
      svg.appendChild(p);
      return { edge: e, el: p };
    }).filter(Boolean);

    const inspector = h('div', { className: 'inner-slot', style: slotBox('#F3EEFF', '14px', 'margin-top:12px;') });
    const nodeRefs = {};
    let lockedId = pos['P-02'] ? 'P-02' : nodes[0].id;

    function renderDetail(id) {
      const p = pos[id];
      if (!p) return;
      const n = p.node, ups = lay.inMap[id] || [], dns = lay.outMap[id] || [], sb = pickBadge(n.status);
      clear(inspector);
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [h('strong', { className: 'mono', text: n.id + ' · ' + (n.name || '') }), h('span', { className: sb.cls, text: sb.text })]),
        lineageBtn(n.id, '查看全链路血缘 →', 'btn-primary', appApi),
      ]));
      inspector.appendChild(h('div', { className: 'three-col-grid', style: 'margin-top:10px;gap:10px;' }, [
        ['负责人 / 波次', [n.dri, n.owner_role, n.wave].filter(Boolean).join(' · ') || '—'],
        ['DDL / 阶段', [n.ddl, n.phase].filter(Boolean).join(' · ') || '—'],
        ['准入门禁', String(n.entry_gate || n.evidence || '—')],
      ].map(function (pair) {
        return h('div', { style: slotBox('#FFFFFF', '9px 11px', 'font-size:12.5px;') }, [h('div', { className: 'inspector-block-label', text: pair[0] }), h('div', { className: 'tabular-nums', text: pair[1] })]);
      })));
      const depRow = h('div', { className: 'inspector-chip-wrap', style: 'margin-top:10px;' });
      depRow.appendChild(h('span', { className: 'pill pill-green tabular-nums', text: '上游依赖 ' + ups.length }));
      ups.forEach(function (uid) {
        const b = h('button', { type: 'button', className: 'chip-btn mono', text: '← ' + uid });
        b.addEventListener('click', function () { lockedId = uid; applyHi(uid); });
        depRow.appendChild(b);
      });
      depRow.appendChild(h('span', { className: 'pill pill-warn tabular-nums', text: '下游受阻 ' + dns.length }));
      dns.forEach(function (did) {
        const b = h('button', { type: 'button', className: 'chip-btn mono', text: '→ ' + did });
        b.addEventListener('click', function () { lockedId = did; applyHi(did); });
        depRow.appendChild(b);
      });
      inspector.appendChild(depRow);
    }

    function applyHi(activeId) {
      const ups = lay.inMap[activeId] || [], dns = lay.outMap[activeId] || [];
      edgeRefs.forEach(function (r) {
        const isUp = r.edge.target === activeId, isDn = r.edge.source === activeId;
        r.el.setAttribute('stroke', isUp ? '#00A86B' : (isDn ? '#D97706' : '#DCE6F2'));
        r.el.setAttribute('stroke-width', (isUp || isDn) ? '2.5' : '1.1');
        r.el.setAttribute('marker-end', isUp ? 'url(#dag-u)' : (isDn ? 'url(#dag-d)' : 'url(#dag-b)'));
      });
      nodes.forEach(function (n) {
        const nr = nodeRefs[n.id], isSel = n.id === activeId, isUp = ups.indexOf(n.id) >= 0, isDn = dns.indexOf(n.id) >= 0;
        nr.rect.setAttribute('fill', isSel ? '#533AFD' : (isUp ? '#BEFFDB' : (isDn ? '#FFF3D6' : '#FFFFFF')));
        nr.rect.setAttribute('stroke', isSel ? '#0D253D' : (isUp ? '#00A86B' : (isDn ? '#D97706' : '#D2E4FF')));
        nr.rect.setAttribute('stroke-width', isSel ? '2.4' : '1.2');
        nr.t1.setAttribute('fill', isSel ? '#FFFFFF' : '#0D253D');
        nr.t2.setAttribute('fill', isSel ? '#E9E3FF' : '#5B718B');
      });
      renderDetail(activeId);
    }

    nodes.forEach(function (n) {
      const p = pos[n.id];
      const g = svgEl('g', { role: 'button', tabindex: '0', 'data-lineage-id': n.id, style: 'cursor:pointer;', 'aria-label': n.id + ' ' + n.name });
      const rect = svgEl('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 8, fill: '#FFFFFF', stroke: '#D2E4FF', 'stroke-width': 1.2 });
      const t1 = svgEl('text', { x: p.x + 10, y: p.y + 21, fill: '#0D253D', 'font-size': 11, 'font-weight': 700 }, n.id + ' · ' + trunc(n.status || '', 8));
      const t2 = svgEl('text', { x: p.x + 10, y: p.y + 39, fill: '#5B718B', 'font-size': 10 }, trunc(n.name || '', 13));
      g.appendChild(rect); g.appendChild(t1); g.appendChild(t2);
      g.addEventListener('mouseenter', function () { applyHi(n.id); });
      g.addEventListener('mouseleave', function () { applyHi(lockedId); });
      g.addEventListener('click', function (ev) { ev.stopPropagation(); lockedId = n.id; applyHi(lockedId); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); lockedId = n.id; applyHi(lockedId); } });
      svg.appendChild(g);
      nodeRefs[n.id] = { rect: rect, t1: t1, t2: t2 };
    });
    card.appendChild(h('div', { className: 'svg-host' }, [svg]));
    card.appendChild(inspector);
    applyHi(lockedId);
  }

  function buildRaciEuler(card, raciEuler, raciFb, appApi) {
    const r = raciFb || {};
    const rp = (raciEuler && raciEuler.repo_plane) || { left_set: r.interface_owners || ['person:founder-soul-maintainer', 'person:zhou-jian'], right_set: r.independent_verifiers || ['person:li-liang'], disjoint: true };
    const sod = (raciEuler && raciEuler.store_sod_triad) || {
      endpoint: r.endpoint || '/internal/store-official/', blocked_on_human_input: Boolean(r.blocked_on_human_input),
      slots: Object.keys(r.staff_slots || {}).map(function (k) { return { slot: k, display_name: r.staff_slots[k].display_name }; }),
    };

    const leftSvg = svgEl('svg', { viewBox: '0 0 430 236', role: 'img', 'aria-label': '仓级职责零交集欧拉图' });
    leftSvg.appendChild(svgEl('circle', { cx: 112, cy: 118, r: 88, fill: '#EAF1FF' }));
    leftSvg.appendChild(svgEl('circle', { cx: 318, cy: 118, r: 88, fill: '#BEFFDB' }));
    leftSvg.appendChild(svgEl('text', { x: 112, y: 78, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11.5, 'font-weight': 700 }, 'interface_owners'));
    (rp.left_set || []).forEach(function (m, i) { leftSvg.appendChild(svgEl('text', { x: 112, y: 110 + i * 22, 'text-anchor': 'middle', fill: '#1E3A5F', 'font-size': 10.2 }, trunc(String(m), 22))); });
    leftSvg.appendChild(svgEl('text', { x: 318, y: 78, 'text-anchor': 'middle', fill: '#003824', 'font-size': 11.5, 'font-weight': 700 }, 'independent_verifiers'));
    (rp.right_set || []).forEach(function (m, i) { leftSvg.appendChild(svgEl('text', { x: 318, y: 118 + i * 22, 'text-anchor': 'middle', fill: '#003824', 'font-size': 10.5 }, trunc(String(m), 20))); });
    leftSvg.appendChild(svgEl('rect', { x: 181, y: 100, width: 68, height: 34, rx: 17, fill: '#533AFD' }));
    leftSvg.appendChild(svgEl('text', { x: 215, y: 121, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 12.5, 'font-weight': 700 }, '交集 = ∅'));
    leftSvg.appendChild(svgEl('text', { x: 215, y: 222, 'text-anchor': 'middle', fill: '#3B526B', 'font-size': 10.5 }, 'D-87.4 独立复核分离 · disjoint_verified = ' + String(rp.disjoint)));

    const rightSvg = svgEl('svg', { viewBox: '0 0 430 236', role: 'img', 'aria-label': 'Store 官方三权五门互斥三角' });
    const tri = [
      { x: 215, y: 52, bg: '#EAF1FF', ink: '#0D253D', slot: 'submitted_by', name: '职音' },
      { x: 96, y: 176, bg: '#BEFFDB', ink: '#003824', slot: 'verified_by', name: '李梁' },
      { x: 334, y: 176, bg: '#F3EEFF', ink: '#533AFD', slot: 'decided_by', name: '周健' },
    ];
    (sod.slots || []).forEach(function (s, i) { if (tri[i]) { tri[i].slot = s.slot || tri[i].slot; tri[i].name = s.display_name || tri[i].name; } });
    [[0, 1, 140, 108], [0, 2, 290, 108], [1, 2, 215, 182]].forEach(function (ln) {
      rightSvg.appendChild(svgEl('line', { x1: tri[ln[0]].x, y1: tri[ln[0]].y, x2: tri[ln[1]].x, y2: tri[ln[1]].y, stroke: '#533AFD', 'stroke-width': 2, 'stroke-dasharray': '5,4' }));
      rightSvg.appendChild(svgEl('circle', { cx: ln[2], cy: ln[3], r: 12, fill: '#FFFFFF' }));
      rightSvg.appendChild(svgEl('text', { x: ln[2], y: ln[3] + 4, 'text-anchor': 'middle', fill: '#E11D48', 'font-size': 13, 'font-weight': 700 }, '≠'));
    });
    tri.forEach(function (nd) {
      rightSvg.appendChild(svgEl('rect', { x: nd.x - 66, y: nd.y - 26, width: 132, height: 52, rx: 10, fill: nd.bg }));
      rightSvg.appendChild(svgEl('text', { x: nd.x, y: nd.y - 5, 'text-anchor': 'middle', fill: nd.ink, 'font-size': 10.5, 'font-weight': 700 }, nd.slot));
      rightSvg.appendChild(svgEl('text', { x: nd.x, y: nd.y + 14, 'text-anchor': 'middle', fill: nd.ink, 'font-size': 12.5, 'font-weight': 600 }, nd.name));
    });
    rightSvg.appendChild(svgEl('text', { x: 215, y: 222, 'text-anchor': 'middle', fill: '#3B526B', 'font-size': 10.5 }, String(sod.endpoint || '/internal/store-official/') + ' · 三权互斥'));

    card.appendChild(h('div', { className: 'dual-grid', style: 'margin-bottom:12px;' }, [
      h('div', { className: 'inner-slot', style: slotBox('#F6F9FC', '12px') }, [h('div', { className: 'inspector-block-label', text: '仓库研发/验收分权图（零交集）' }), h('div', { className: 'svg-host' }, [leftSvg])]),
      h('div', { className: 'inner-slot', style: slotBox('#F6F9FC', '12px') }, [h('div', { className: 'inspector-block-label', text: '官方上架三人分权互斥审核（/internal/store-official/）' }), h('div', { className: 'svg-host' }, [rightSvg])]),
    ]));
    card.appendChild(h('div', { style: slotBox('#FFF3D6', '11px 14px', 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:12.5px;color:#663C00;') }, [
      h('div', null, [h('strong', { className: 'mono', text: 'PENDING_PRE_CUTOVER_PROVISIONING' }), document.createTextNode(' · 创始人 S-Q4 已锁定实名（职音 / 李梁 / 周健），生产 3 个 is_staff 账号待 Wave E 切流前开通（blocked_on_human_input=' + String(sod.blocked_on_human_input) + '）。')]),
      lineageBtn('P-15', '查看 P-15 血缘 →', 'chip-btn mono', appApi),
    ]));
  }

  function buildDecisionsAndInvariants(hostEl, decisions, invariants, appApi) {
    const invList = Array.isArray(invariants) ? invariants : [];
    const invCard = cardShell('12 条系统不可违背底线（INV-01..INV-12）', '任何架构设计与代码变更不得突破以下底线，点击卡片查看上下游关联与原文出处。', h('span', { className: 'pill pill-neutral tabular-nums', text: invList.length + ' 条底线' }));
    invCard.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px;' }, invList.map(function (iv) {
      return h('button', { type: 'button', 'data-lineage-id': iv.id, style: slotBox('#F6F9FC', '10px 12px', 'text-align:left;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:3px;') }, [
        h('div', { className: 'stack-item-head' }, [h('strong', { className: 'mono', style: 'font-size:12px;color:#533AFD;', text: iv.id }), h('span', { style: 'font-size:12px;font-weight:600;color:#0D253D;', text: iv.name || '' })]),
        h('div', { style: 'font-size:11.5px;color:#3B526B;line-height:1.4;', text: trunc(iv.constraint || '', 58) }),
      ]);
    })));
    invCard.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-lineage-id]') : null;
      if (btn) { ev.stopPropagation(); fireLineage(btn.getAttribute('data-lineage-id'), appApi); }
    });
    hostEl.appendChild(invCard);

    const decList = Array.isArray(decisions) ? decisions : [];
    const countPill = h('span', { className: 'pill pill-info tabular-nums', text: decList.length + ' / ' + decList.length + ' 项' });
    const decCard = cardShell('88 项已拍板决策速查表（D-01..D-88）', '支持按编号、标题、分组或正文关键词即时过滤，点击编号查看关联证据与原文。', countPill);
    const input = h('input', { type: 'search', placeholder: '筛选决策号 / 关键词 / 分组（如 D-70、计费、三权、净室）…', 'aria-label': '筛选 88 项决策', style: slotBox('#F6F9FC', '10px 14px', 'width:100%;max-width:460px;font-family:inherit;font-size:13.5px;color:#0D253D;margin-bottom:12px;') });
    const tableWrap = h('div', { className: 'table-wrap' });
    decCard.appendChild(input); decCard.appendChild(tableWrap);
    hostEl.appendChild(decCard);

    function renderRows(q) {
      const kw = String(q || '').trim().toLowerCase();
      const filtered = decList.filter(function (d) { return !kw || [d.id, d.title, d.group, d.decision].join(' ').toLowerCase().indexOf(kw) >= 0; });
      countPill.textContent = filtered.length + ' / ' + decList.length + ' 项';
      clear(tableWrap);
      const tbody = h('tbody');
      if (!filtered.length) tbody.appendChild(h('tr', null, [h('td', { colspan: '4', text: '无匹配决策条目。' })]));
      else filtered.forEach(function (d) {
        tbody.appendChild(h('tr', null, [
          h('td', { className: 'mono' }, [lineageBtn(d.id, d.id, 'chip-btn mono', appApi)]),
          h('td', { text: d.group || '—' }), h('td', { text: d.title || '—' }), h('td', { text: trunc(d.decision || '', 120) }),
        ]));
      });
      tableWrap.appendChild(h('table', { className: 'data-table' }, [
        h('thead', null, [h('tr', null, [h('th', { text: '决策号' }), h('th', { text: '分组' }), h('th', { text: '议题标题' }), h('th', { text: '裁决摘要' })])]),
        tbody,
      ]));
    }
    input.addEventListener('input', function (ev) { renderRows(ev.target.value); });
    renderRows('');
  }

  function renderP09(hostEl, archData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = archData || {}, gov = data.p09_governance || {};
    const kmCard = cardShell('6 类归属范围 × 4 层成熟度的知识权限矩阵（官方规则包强制只读防篡改）', '高亮官方规则包（sage_pack）强制只读防篡改保护（任何写入请求直接拒绝 403 knowledge-sage-pack-read-only），点击任意格子查看权限归属与读写边界。', h('span', { className: 'pill pill-danger mono', text: 'sage_pack: 403 只读' }));
    buildKnowledgeMatrix(kmCard, gov.knowledge_6x4, appApi);
    hostEl.appendChild(kmCard);
    const hlCard = cardShell('知识保鲜期衰减模拟器（随天数推移自动降级提醒复核）', '拖动时间滑块或点击预设天数，实时观测四类知识随天数推移的衰减变化与低于 0.50 阈值后的自动降级复核提醒（w(t) = 0.5^(t / T₁/₂)）。', h('span', { className: 'pill pill-info mono', text: 'K0–K8' }));
    buildHalfLifeChart(hlCard, gov.half_life_decay);
    hostEl.appendChild(hlCard);
    const dagRef = gov.dev10_dag || data.dev10_dag || {};
    const dagCard = cardShell('16 个平台底座工作包先后依赖关系图（无环排期）', '按先后依赖自左向右无环排布（' + (dagRef.nodes || []).length + ' 个工作包 / ' + (dagRef.edges || []).length + ' 条依赖），悬停或点击高亮直接前置依赖（绿）与后续受阻工作包（琥珀）。', h('span', { className: 'pill pill-green mono', text: 'DEV-10' }));
    buildDev10Dag(dagCard, dagRef, appApi);
    hostEl.appendChild(dagCard);
    const raciCard = cardShell('官方上架三人分权审核（提报：职音 → 复核：李梁 → 终裁：周健，互不兼任过五道质量关）与仓库研发/验收分权图', '左图验证仓库研发主责与独立验收零交集，右图呈现官方上架三人分权互斥审核流程（/internal/store-official/）与切流前 3 个生产账号待开通状态。', h('span', { className: 'pill pill-warn mono', text: 'SoD · is_staff' }));
    buildRaciEuler(raciCard, gov.raci_euler, data.raci, appApi);
    hostEl.appendChild(raciCard);
    buildDecisionsAndInvariants(hostEl, data.decisions, data.invariants, appApi);
    if (global.SoulArchGovernanceViews) global.SoulArchGovernanceViews.renderP09GovernanceLedger(hostEl, data, appApi);
  }

  global.SoulArchMicroViews = { renderP09: renderP09 };
}(window));
