/* Sage Native AgenticOS PM 席 L1/L2：P04 经营价值思维导图 + D-85 首链；P05 13×10 矩阵 + 53 席 + 五桶连线 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const C = global.SoulPanoramaCharts || {};

  const svgEl = function (tag, attrs, text) {
    if (typeof C.svgEl === 'function') return C.svgEl(tag, attrs, text);
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, String(attrs[k])); });
    if (text != null) n.textContent = String(text);
    return n;
  };
  const h = function (tag, attrs, kids) {
    if (typeof C.htmlEl === 'function') return C.htmlEl(tag, attrs, kids);
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };
  const clear = function (n) {
    if (typeof C.clearNode === 'function') { C.clearNode(n); return; }
    while (n && n.firstChild) n.removeChild(n.firstChild);
  };
  const seal = function (s) { return typeof C.pickSealBadge === 'function' ? C.pickSealBadge(s) : { cls: 'pill pill-neutral', text: String(s || '未标注') }; };
  const trunc = function (s, m) {
    if (typeof C.truncateLabel === 'function') return C.truncateLabel(s, m);
    const t = String(s || '');
    return t.length <= m ? t : t.slice(0, m - 1) + '…';
  };
  const list = function (v) {
    if (Array.isArray(v)) return v.filter(Boolean);
    return typeof v === 'string' && v.trim() ? v.split(/[、,，/;\s]+/).filter(Boolean) : [];
  };
  const slot = function (bg, pad, kids, extra) {
    return h('div', { style: 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || '') }, kids);
  };

  function bindLineage(node, id, appApi) {
    const key = String(id || '').trim();
    if (!node || !key) return node;
    node.setAttribute('data-lineage-id', key);
    if (!node.getAttribute('title')) node.setAttribute('title', '查看血缘：' + key);
    node.style.cursor = 'pointer';
    const open = function (ev) {
      ev.stopPropagation();
      if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(key);
    };
    node.addEventListener('click', open);
    if (node.tagName && node.tagName.toLowerCase() === 'g') {
      node.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(ev); }
      });
    }
    return node;
  }

  function lChip(id, label, cls, appApi) {
    return bindLineage(h('button', {
      type: 'button', className: cls || 'chip-btn mono', text: label || id,
      style: 'padding:4px 9px;font-size:11.5px;border:none;',
    }), id, appApi);
  }

  function buildMaps(pmData) {
    const wfById = {}, wfBySlug = {}, expById = {}, capById = {};
    (pmData.store_workflows || []).forEach(function (w) { if (w && w.id) wfById[w.id] = w; if (w && w.slug) wfBySlug[w.slug] = w; });
    (pmData.experts || []).forEach(function (e) { if (e && e.id) expById[e.id] = e; });
    ((pmData.p05_matrix || {}).capability_catalog || []).forEach(function (c) { if (c && c.id) capById[c.id] = c; });
    return { wfById: wfById, wfBySlug: wfBySlug, expById: expById, capById: capById };
  }

  function bindingInfo(b) {
    return {
      id: b.binding_id || b.id || '—',
      slug: b.asset_slug || b.store_slug || b.slug || '',
      cap: b.capability_id || '',
      type: b.asset_type || b.asset_kind || '',
      seats: list(b.seat_ids || b.required_seat_ids),
      ver: b.asset_version || b.release_version || '',
      iface: b.engine_interface_version || '',
      state: b.prod_registry_state || b.store_registry_state || b.runtime_status || b.status || b.target_binding_state || '',
    };
  }

  function renderP04(hostEl, pmData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = pmData || {}, p04 = data.p04_mindmap || {}, root = p04.root || {};
    const streams = Array.isArray(p04.streams) ? p04.streams : [];
    const scenarios = Array.isArray(p04.scenarios_20) ? p04.scenarios_20 : [];
    const cats = Array.isArray(p04.seller_categories_10) ? p04.seller_categories_10 : [];
    const d85 = p04.first_chain_d85 || {};
    const maps = buildMaps(data);

    if (!streams.length) {
      hostEl.appendChild(h('div', { className: 'float-card section-card' }, [h('p', { className: 'muted-note', text: '当前快照暂无 P04 经营价值思维导图数据。' })]));
      return;
    }
    const scnById = {};
    scenarios.forEach(function (sc) { if (sc && sc.id) scnById[sc.id] = sc; });

    hostEl.appendChild(h('div', { className: 'kpi-strip', style: 'margin-bottom:16px;' }, [
      [root.chains_count || 3, '核心主链', 'BVS 业务主链 + CVS 公共流'],
      [root.value_streams_count || streams.length, 'MECE 价值流', 'BVS-01..09 / CVS-01..04'],
      [root.scenarios_count || scenarios.length, '核心场景', 'SCN 场景跨流协同'],
      [(root.segments_count || 52) + ' / ' + (root.tasks_count || 117), '细分 / 工作', '52 卖家细分 · 117 项标准工作'],
    ].map(function (t) {
      return h('div', { className: 'float-card kpi-tile' }, [
        h('div', { className: 'kpi-label', text: t[1] }),
        h('div', { className: 'kpi-value tabular-nums', text: String(t[0]) }),
        h('div', { className: 'kpi-sub', text: t[2] }),
      ]);
    })));

    // 主图 ①：三次贝塞尔横向树状 SVG 思维导图
    const mindCard = h('div', { className: 'float-card section-card' });
    mindCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '经营价值思维导图 · 3 主链 × 13 价值流 × 20 场景' }),
        h('p', { className: 'card-desc', text: '点击任意 BVS/CVS 分支高亮贝塞尔路径，刷新右侧场景、卖家目录、主责席位、门禁与能力血缘。' }),
      ]),
      bindLineage(h('button', { type: 'button', className: 'btn-primary', text: '查看 D-85 首链血缘' }), 'D-85', appApi),
    ]));

    const layout = h('div', { style: 'display:grid;grid-template-columns:minmax(0,1.72fr) minmax(285px,0.95fr);gap:16px;align-items:start;' });
    const svgHost = h('div', { className: 'svg-host', style: 'min-width:0;' });
    const inspector = h('aside', {
      style: 'background:#F3EEFF;border:none;border-radius:10px;padding:15px;display:flex;flex-direction:column;gap:11px;',
      'aria-label': '价值流明细检查面板',
    });

    const W = 900, step = 46, topPad = 42, H = topPad + streams.length * step + 20;
    const rX = 14, rW = 216, rH = 124, rY = Math.round((H - rH) / 2);
    const mX = 320, mW = 240, mH = 36, gX = 648, gW = 238, gH = 36;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Sage 经营价值体系横向思维导图' });
    [[rX, rW, '根节点 · 经营总纲'], [mX, mW, '中列 · 13 条价值流'], [gX, gW, '右列 · 核心场景 / Store 流']].forEach(function (col) {
      svg.appendChild(svgEl('rect', { x: col[0], y: 8, width: col[1], height: 24, rx: 12, fill: '#EAF1FF' }));
      svg.appendChild(svgEl('text', { x: col[0] + col[1] / 2, y: 24, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11, 'font-weight': 600 }, col[2]));
    });

    const edgeG = svgEl('g', { 'aria-hidden': 'true' }), nodeG = svgEl('g');
    const lEdges = [], rEdges = [], mBoxes = [], gBoxes = [];
    const rootG = svgEl('g', { role: 'button', tabindex: '0', 'aria-label': 'Sage 经营价值体系根节点' });
    rootG.appendChild(svgEl('rect', { x: rX, y: rY, width: rW, height: rH, rx: 12, fill: '#0D253D' }));
    rootG.appendChild(svgEl('text', { x: rX + 14, y: rY + 30, fill: '#BEFFDB', 'font-size': 10.8, 'font-weight': 600 }, 'L1 宏观 · 价值总图'));
    rootG.appendChild(svgEl('text', { x: rX + 14, y: rY + 56, fill: '#FFFFFF', 'font-size': 14.5, 'font-weight': 600 }, 'Sage 经营价值体系'));
    rootG.appendChild(svgEl('text', { x: rX + 14, y: rY + 80, fill: '#D2E4FF', 'font-size': 11 }, '3 主链 / 13 价值流 / 20 场景'));
    rootG.appendChild(svgEl('text', { x: rX + 14, y: rY + 100, fill: '#D2E4FF', 'font-size': 11 }, '52 细分 / 117 标准工作'));
    bindLineage(rootG, root.id || 'D-01', appApi);

    let activeId = streams[0].id;
    for (let i = 0; i < streams.length; i += 1) { if (list(streams[i].store_workflow_ids).length) { activeId = streams[i].id; break; } }

    function renderInspector(s) {
      clear(inspector);
      const isCvs = String(s.family || s.id).indexOf('CVS') >= 0;
      const wfIds = list(s.store_workflow_ids), capIds = list(s.capability_ids), seatIds = list(s.lead_seat_ids);
      const scIds = list(s.scenario_ids), sCats = list(s.seller_categories);
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('span', { className: isCvs ? 'pill pill-neutral' : 'pill pill-info', text: s.family || (isCvs ? 'CVS 公共流' : 'BVS 业务主链') }),
        h('span', { className: wfIds.length ? 'pill pill-green' : 'pill pill-neutral', text: wfIds.length ? (wfIds.length + ' 条 Store 流') : '未绑 Store' }),
      ]));
      inspector.appendChild(h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;' }, [
        h('h4', { style: 'margin:0;font-size:16px;font-weight:600;color:#0D253D;', text: s.id + ' · ' + (s.name || '') }),
        lChip(s.id, '查血缘', 'chip-btn mono', appApi),
      ]));
      inspector.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;' }, [
        ['细分', s.segment_count != null ? s.segment_count : '—'],
        ['标准工作', s.task_count != null ? s.task_count : '—'],
        ['卖家类目', (sCats.length || cats.length || 10) + '/' + (cats.length || 10)],
      ].map(function (p) {
        return slot('#FFFFFF', '8px 10px', [
          h('div', { style: 'font-size:11px;color:#5B718B;font-weight:600;', text: p[0] }),
          h('div', { className: 'tabular-nums', style: 'font-size:16px;font-weight:600;color:#0D253D;', text: String(p[1]) }),
        ]);
      })));
      if (s.gate) inspector.appendChild(slot('#FFFFFF', '9px 11px', [
        h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;margin-bottom:2px;', text: '门禁判据' }),
        h('div', { style: 'font-size:12px;color:#0D253D;', text: s.gate }),
      ]));
      inspector.appendChild(h('div', null, [
        h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '绑定主责席位（' + (s.lead || seatIds.length + ' 席') + '）' }),
        h('div', { className: 'chip-group' }, seatIds.length ? seatIds.map(function (sid) {
          const ex = maps.expById[sid];
          return lChip(sid, ex ? (sid + ' ' + ex.alias) : sid, 'chip-btn', appApi);
        }) : [h('span', { className: 'muted-note', text: '未标注' })]),
      ]));
      inspector.appendChild(h('div', null, [
        h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '关联核心场景（' + scIds.length + '）' }),
        h('div', { className: 'stack-list', style: 'gap:4px;' }, scIds.length ? scIds.map(function (scId) {
          const sc = scnById[scId];
          return slot('#FFFFFF', '5px 9px', [h('strong', { className: 'mono', style: 'font-size:11.5px;', text: scId }), sc && sc.name ? document.createTextNode(' · ' + sc.name) : null], 'font-size:12px;');
        }) : [h('span', { className: 'muted-note', text: '横贯全部核心场景（公共能力域）' })]),
      ]));
      if (wfIds.length) inspector.appendChild(h('div', null, [
        h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '代表 Store 工作流' }),
        h('div', { className: 'chip-group' }, wfIds.map(function (wid) {
          const wf = maps.wfById[wid];
          return lChip(wid, wf ? (wid + ' ' + (wf.zh_name || wf.slug || '')) : wid, 'pill pill-green', appApi);
        })),
      ]));
      inspector.appendChild(h('div', null, [
        h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '关联能力胶囊（' + capIds.length + '，点击查血缘）' }),
        h('div', { className: 'chip-group' }, capIds.slice(0, 18).map(function (cid) {
          const cObj = maps.capById[cid];
          return lChip(cid, cid, cObj && cObj.priority === 'P0' ? 'pill pill-info mono' : 'chip-btn mono', appApi);
        })),
      ]));
    }

    function applyActive(id) {
      activeId = id;
      const chosen = streams.find(function (x) { return x.id === id; }) || streams[0];
      lEdges.forEach(function (e) { const on = e.sid === id; e.el.setAttribute('stroke', on ? '#533AFD' : '#DCE6F3'); e.el.setAttribute('stroke-width', on ? '2.8' : '1.2'); });
      rEdges.forEach(function (e) { const on = e.sid === id; e.el.setAttribute('stroke', on ? '#00A86B' : '#E2EAF4'); e.el.setAttribute('stroke-width', on ? '2.6' : '1.1'); });
      mBoxes.forEach(function (m) {
        const on = m.s.id === id, isCvs = String(m.s.family || m.s.id).indexOf('CVS') >= 0;
        m.rect.setAttribute('fill', on ? '#533AFD' : (isCvs ? '#EAF1FF' : '#F6F9FC'));
        m.t1.setAttribute('fill', on ? '#FFFFFF' : '#0D253D');
        m.t2.setAttribute('fill', on ? '#E6DFFF' : '#5B718B');
        m.g.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      gBoxes.forEach(function (r) {
        const on = r.s.id === id;
        r.rect.setAttribute('fill', on ? '#BEFFDB' : '#F6F9FC');
        r.t1.setAttribute('fill', on ? '#003824' : '#3B526B');
      });
      renderInspector(chosen);
    }

    streams.forEach(function (s, i) {
      const my = topPad + i * step, cy = my + mH / 2;
      const rx0 = rX + rW, ry0 = rY + Math.round(rH * (0.14 + (0.72 * i) / Math.max(1, streams.length - 1))), mx0 = (rx0 + mX) / 2;
      const lp = svgEl('path', { d: 'M ' + rx0 + ' ' + ry0 + ' C ' + mx0 + ' ' + ry0 + ' ' + mx0 + ' ' + cy + ' ' + mX + ' ' + cy, fill: 'none', stroke: '#DCE6F3', 'stroke-width': 1.2 });
      const rp = svgEl('path', { d: 'M ' + (mX + mW) + ' ' + cy + ' C ' + ((mX + mW + gX) / 2) + ' ' + cy + ' ' + ((mX + mW + gX) / 2) + ' ' + cy + ' ' + gX + ' ' + cy, fill: 'none', stroke: '#E2EAF4', 'stroke-width': 1.1 });
      edgeG.appendChild(lp); edgeG.appendChild(rp);
      lEdges.push({ sid: s.id, el: lp }); rEdges.push({ sid: s.id, el: rp });

      const gM = svgEl('g', { role: 'button', tabindex: '0', 'aria-label': s.id + ' ' + (s.name || ''), style: 'cursor:pointer;' });
      const rectM = svgEl('rect', { x: mX, y: my, width: mW, height: mH, rx: 8, fill: '#F6F9FC' });
      const t1 = svgEl('text', { x: mX + 10, y: my + 15, fill: '#0D253D', 'font-size': 11.4, 'font-weight': 600 }, trunc(s.id + ' · ' + (s.name || ''), 21));
      const t2 = svgEl('text', { x: mX + 10, y: my + 29, fill: '#5B718B', 'font-size': 9.8 }, trunc('工作 ' + (s.task_count || 0) + ' · 能力 ' + list(s.capability_ids).length + ' · ' + (list(s.lead_seat_ids)[0] || '—'), 28));
      gM.appendChild(rectM); gM.appendChild(t1); gM.appendChild(t2);
      gM.addEventListener('click', function () { applyActive(s.id); });
      gM.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); applyActive(s.id); } });
      nodeG.appendChild(gM);
      mBoxes.push({ s: s, g: gM, rect: rectM, t1: t1, t2: t2 });

      const wfList = list(s.store_workflow_ids), scList = list(s.scenario_ids);
      const rTxt = wfList.length ? (wfList.slice(0, 2).join('/') + (scList.length ? ' · ' + scList[0] : '')) : (scList.length ? scList.slice(0, 2).join(' / ') : '公共治理支撑');
      const gR = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': s.id + ' 场景与工作流' });
      const rectR = svgEl('rect', { x: gX, y: my, width: gW, height: gH, rx: 8, fill: '#F6F9FC' });
      const rt1 = svgEl('text', { x: gX + 10, y: my + 22, fill: '#3B526B', 'font-size': 10.6, 'font-weight': 600 }, trunc(rTxt, 24));
      gR.appendChild(rectR); gR.appendChild(rt1);
      gR.addEventListener('click', function () { applyActive(s.id); });
      gR.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); applyActive(s.id); } });
      nodeG.appendChild(gR);
      gBoxes.push({ s: s, rect: rectR, t1: rt1 });
    });

    svg.appendChild(edgeG); svg.appendChild(nodeG); svg.appendChild(rootG);
    svgHost.appendChild(svg);
    layout.appendChild(svgHost); layout.appendChild(inspector);
    mindCard.appendChild(layout);
    if (cats.length) {
      mindCard.appendChild(slot('#F6F9FC', '11px 14px', [
        h('div', { style: 'font-size:11.5px;font-weight:700;color:#5B718B;margin-bottom:7px;', text: '10 类卖家目录覆盖（' + cats.length + ' 类）' }),
        h('div', { className: 'chip-group' }, cats.map(function (c) {
          return h('span', { className: 'pill pill-neutral', text: typeof c === 'string' ? c : [c.id, c.name || c.title || c.label].filter(Boolean).join(' ') });
        })),
      ], 'margin-top:14px;'));
    }
    hostEl.appendChild(mindCard);
    applyActive(activeId);

    // 副块 ②：D-85 首链闭环拆解卡片
    const d85Card = h('div', { className: 'float-card section-card' });
    d85Card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: 'D-85 首链闭环拆解 · 必选 3 + 辅助 3 + 2 工具 + 5 v2 扩展' }),
        h('p', { className: 'card-desc', text: d85.title || '显式拆分目标可运行态与生产库真实态（未过三权五门前维持 preparing）。' }),
      ]),
      h('span', { className: 'pill pill-warn', text: '36 例合成夹具 · 与 pilot-seat-tasks 20 题物理独立' }),
    ]));
    if (d85.fixture_rule) d85Card.appendChild(slot('#FFF3D6', '10px 14px', [h('span', { style: 'color:#663C00;font-size:12.5px;', text: d85.fixture_rule })], 'margin-bottom:12px;'));

    const bCard = function (raw, badgeText, badgeCls) {
      const f = bindingInfo(raw), wf = maps.wfBySlug[f.slug], st = seal(f.state);
      return slot('#FFFFFF', '11px 13px', [
        h('div', { className: 'stack-item-head' }, [lChip(f.id, f.id + (wf ? (' · ' + wf.id) : ''), 'chip-btn mono', appApi), h('span', { className: badgeCls, text: badgeText })]),
        h('div', { style: 'font-size:13px;font-weight:600;color:#0D253D;', text: (wf && wf.zh_name ? wf.zh_name + ' · ' : '') + (f.slug || f.type || '未命名') }),
        h('div', { className: 'muted-note mono', text: [f.ver ? ('v' + f.ver) : '', f.iface].filter(Boolean).join(' · ') || (f.type || '—') }),
        h('div', { className: 'chip-group' }, [f.cap ? lChip(f.cap, f.cap, 'pill pill-info mono', appApi) : null, h('span', { className: st.cls, text: st.text })].concat(f.seats.map(function (sid) { return lChip(sid, sid, 'chip-btn mono', appApi); }))),
      ], 'display:flex;flex-direction:column;gap:5px;');
    };

    const req = Array.isArray(d85.required_bindings) ? d85.required_bindings : [];
    const sup = Array.isArray(d85.supporting_bindings) ? d85.supporting_bindings : [];
    const tools = Array.isArray(d85.tool_bindings) ? d85.tool_bindings : [];
    const v2 = Array.isArray(d85.v2_extensions) ? d85.v2_extensions : [];

    d85Card.appendChild(h('div', { className: 'dual-grid', style: 'margin-bottom:12px;' }, [
      h('div', { className: 'inner-slot' }, [
        h('div', { style: 'font-size:12px;font-weight:700;color:#003824;margin-bottom:8px;', text: '必选 required（' + req.length + ' · CB-FC-001..003）' }),
        h('div', { className: 'stack-list' }, req.map(function (b) { return bCard(b, 'required', 'pill pill-green'); })),
      ]),
      h('div', { className: 'inner-slot' }, [
        h('div', { style: 'font-size:12px;font-weight:700;color:#0D253D;margin-bottom:8px;', text: '辅助 supporting（' + sup.length + ' · CB-FC-004..006）' }),
        h('div', { className: 'stack-list' }, sup.map(function (b) { return bCard(b, 'supporting', 'pill pill-info'); })),
      ]),
    ]));
    d85Card.appendChild(h('div', { className: 'inner-slot', style: 'margin-bottom:12px;' }, [
      h('div', { style: 'font-size:12px;font-weight:700;color:#0D253D;margin-bottom:8px;', text: '工具服务 tool_service（' + tools.length + ' · CB-FC-007 runnable / CB-FC-008 planned CSV 回落）' }),
      h('div', { className: 'dual-grid', style: 'margin-bottom:0;' }, tools.map(function (b) {
        const s = JSON.stringify(b).toLowerCase();
        const isRun = s.indexOf('runnable') >= 0 && s.indexOf('not_registered') < 0;
        return bCard(b, isRun ? 'runnable' : 'planned · CSV 回落', isRun ? 'pill pill-green' : 'pill pill-warn');
      })),
    ]));
    d85Card.appendChild(h('div', { className: 'inner-slot' }, [
      h('div', { style: 'font-size:12px;font-weight:700;color:#0D253D;margin-bottom:8px;', text: 'v2 扩展资产锁表（' + v2.length + ' · CB-V2-001..005）' }),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;' }, v2.map(function (b) {
        return bCard(b, bindingInfo(b).type || 'v2', 'pill pill-neutral');
      })),
    ]));
    hostEl.appendChild(d85Card);
  }

  function renderP05(hostEl, pmData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = pmData || {}, p05 = data.p05_matrix || {};
    const streamIds = Array.isArray(p05.stream_ids) ? p05.stream_ids : [];
    const domainIds = Array.isArray(p05.domain_ids) ? p05.domain_ids : [];
    const cells = Array.isArray(p05.cells) ? p05.cells : [];
    const catalog = Array.isArray(p05.capability_catalog) ? p05.capability_catalog : [];
    const formation = p05.formation_53 || {}, coldMap = p05.cold_packs_to_buckets || {};
    const maps = buildMaps(data);

    // 主图 ②：13 × 10 能力热力矩阵
    const matCard = h('div', { className: 'float-card section-card' });
    const filterBar = h('div', { className: 'chip-group', role: 'group', 'aria-label': '能力矩阵筛选' });
    const matHost = h('div', { style: 'overflow-x:auto;padding:4px 0;' });
    const detailSlot = slot('#F3EEFF', '13px 15px', [], 'margin-top:12px;');
    const totalBadge = h('span', { className: 'pill pill-info tabular-nums', text: '全部 108 项能力' });

    matCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '13 价值流 × D01–D10 能力热力矩阵' }),
        h('p', { className: 'card-desc', text: '纯色阶表达主归属密度（0 / 1 / 2-3 / 4+），绿点表示含 Store MVP 已解锁能力；点击单元格查看精确清单。' }),
      ]),
      totalBadge,
    ]));
    matCard.appendChild(h('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;' }, [
      filterBar,
      h('div', { className: 'sankey-legend' }, [['#F6F9FC', '0'], ['#EAF1FF', '1'], ['#D2E4FF', '2-3'], ['#533AFD', '4+'], ['#BEFFDB', 'MVP 命中']].map(function (sw) {
        return h('span', { className: 'legend-item' }, [h('span', { className: 'legend-swatch', style: 'background:' + sw[0] }), sw[1]]);
      })),
    ]));
    matCard.appendChild(matHost); matCard.appendChild(detailSlot);
    hostEl.appendChild(matCard);

    const cellMap = {};
    cells.forEach(function (c) { cellMap[c.stream_id + '|' + c.domain_id] = c; });
    let mode = 'all', selectedKey = '';

    function cellCaps(c) {
      if (!c) return [];
      const base = list(c.primary_capability_ids).length ? list(c.primary_capability_ids) : list(c.capability_ids);
      if (mode === 'mvp') return Array.from(new Set(list(c.store_mvp_ids)));
      return base.filter(function (cid) {
        const prio = maps.capById[cid] ? String(maps.capById[cid].priority || '') : '';
        return mode === 'p0' ? prio === 'P0' : mode === 'p12' ? (prio === 'P1' || prio === 'P2') : true;
      });
    }

    function renderDetail(key) {
      clear(detailSlot);
      if (!key || !cellMap[key]) { detailSlot.appendChild(h('p', { className: 'muted-note', text: '点击任意非空单元格查看精确能力清单与血缘。' })); return; }
      const c = cellMap[key], shown = cellCaps(c), refOnly = list(c.capability_ids).filter(function (x) { return shown.indexOf(x) < 0; });
      const mvpSet = {};
      list(c.store_mvp_ids).forEach(function (x) { mvpSet[x] = true; });
      detailSlot.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('strong', { style: 'color:#0D253D;', text: c.stream_id + ' × ' + c.domain_id + ' · 匹配 ' + shown.length + ' 项' }),
        h('div', { className: 'chip-group' }, [lChip(c.stream_id, c.stream_id, 'chip-btn mono', appApi), h('span', { className: 'pill pill-neutral tabular-nums', text: 'P0 ' + (c.p0_count || 0) + ' / P1 ' + (c.p1_count || 0) + ' / P2 ' + (c.p2_count || 0) })]),
      ]));
      if (!shown.length) detailSlot.appendChild(h('p', { className: 'muted-note', text: '当前筛选下该单元格无主归属能力；切换「全部 (108)」查看交叉引用。' }));
      else detailSlot.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;' }, shown.map(function (cid) {
        const obj = maps.capById[cid] || { id: cid }, wfs = list(obj.store_workflows), decs = list(obj.decision_refs);
        return slot('#FFFFFF', '9px 11px', [
          h('div', { className: 'stack-item-head' }, [lChip(cid, cid, 'chip-btn mono', appApi), h('div', { className: 'chip-group' }, [mvpSet[cid] ? h('span', { className: 'pill pill-green', text: 'MVP' }) : null, obj.priority ? h('span', { className: obj.priority === 'P0' ? 'pill pill-info' : 'pill pill-neutral', text: obj.priority }) : null])]),
          h('div', { style: 'font-size:12.5px;font-weight:600;color:#0D253D;', text: obj.name || '原子能力' }),
          obj.audit_evidence_status ? h('span', { className: 'muted-note', text: '证据态：' + obj.audit_evidence_status }) : null,
          (wfs.length || decs.length) ? h('div', { className: 'chip-group' }, wfs.map(function (w) { return lChip(w, w, 'pill pill-green mono', appApi); }).concat(decs.slice(0, 3).map(function (d) { return lChip(d, d, 'chip-btn mono', appApi); }))) : null,
        ], 'display:flex;flex-direction:column;gap:4px;');
      })));
      if (refOnly.length && mode === 'all') detailSlot.appendChild(h('div', { style: 'margin-top:8px;font-size:12px;color:#5B718B;' }, [document.createTextNode('交叉引用：'), h('span', { className: 'mono', text: refOnly.slice(0, 12).join(', ') + (refOnly.length > 12 ? ' …' : '') })]));
    }

    function renderGrid() {
      clear(matHost);
      const hitSet = {};
      const grid = h('div', { style: 'display:grid;grid-template-columns:84px repeat(' + domainIds.length + ',minmax(56px,1fr)) 52px;gap:4px;min-width:720px;' });
      grid.appendChild(h('div', { style: 'font-size:11px;font-weight:700;color:#5B718B;padding:6px 4px;', text: '流 \\ 域' }));
      domainIds.forEach(function (d) { grid.appendChild(h('div', { className: 'mono', style: 'text-align:center;font-size:11.5px;font-weight:700;background:#F6F9FC;border:none;border-radius:6px;padding:6px 2px;', text: d })); });
      grid.appendChild(h('div', { style: 'text-align:center;font-size:11px;font-weight:700;color:#5B718B;padding:6px 2px;', text: '小计' }));
      let firstHit = '', firstMvp = '';
      streamIds.forEach(function (sid) {
        grid.appendChild(bindLineage(h('button', { type: 'button', className: 'mono', text: sid, style: 'background:#EAF1FF;color:#0D253D;border:none;border-radius:6px;padding:6px 4px;font-size:11.5px;font-weight:600;cursor:pointer;' }), sid, appApi));
        let sum = 0;
        domainIds.forEach(function (did) {
          const key = sid + '|' + did, c = cellMap[key], hits = cellCaps(c), n = hits.length;
          hits.forEach(function (x) { hitSet[x] = true; });
          sum += n;
          const hasMvp = c && list(c.store_mvp_ids).length > 0;
          if (n > 0 && !firstHit) firstHit = key;
          if (n > 0 && hasMvp && !firstMvp) firstMvp = key;
          let bg = '#F6F9FC', fg = '#9BB4D1';
          if (mode === 'mvp' && n > 0) { bg = '#BEFFDB'; fg = '#003824'; }
          else if (n === 1) { bg = '#EAF1FF'; fg = '#0D253D'; }
          else if (n >= 2 && n <= 3) { bg = '#D2E4FF'; fg = '#0D253D'; }
          else if (n >= 4) { bg = '#533AFD'; fg = '#FFFFFF'; }
          const btn = h('button', {
            type: 'button', className: 'tabular-nums', 'aria-label': sid + ' ' + did + ' ' + n + ' 项',
            style: 'position:relative;border:none;border-radius:6px;padding:6px 2px;font-size:12px;font-weight:600;cursor:pointer;background:' + bg + ';color:' + fg + ';' + (selectedKey === key ? 'box-shadow:0 0 0 2px #0D253D;' : ''),
          }, [document.createTextNode(n > 0 ? String(n) : '·'), (hasMvp && mode !== 'mvp') ? h('span', { 'aria-hidden': 'true', style: 'position:absolute;top:3px;right:3px;width:6px;height:6px;border-radius:9999px;background:#00A86B;' }) : null]);
          btn.addEventListener('click', function () { selectedKey = key; renderGrid(); renderDetail(selectedKey); });
          grid.appendChild(btn);
        });
        grid.appendChild(h('div', { className: 'tabular-nums', style: 'text-align:center;font-size:11.5px;font-weight:600;color:#3B526B;background:#F6F9FC;border:none;border-radius:6px;padding:6px 2px;', text: String(sum) }));
      });
      matHost.appendChild(grid);
      const cnt = Object.keys(hitSet).length;
      totalBadge.textContent = ({ all: '全部 ' + cnt + ' / ' + (catalog.length || 108), mvp: 'MVP 命中 ' + cnt + ' 项', p0: 'P0 命中 ' + cnt + ' 项', p12: 'P1/P2 命中 ' + cnt + ' 项' })[mode] || String(cnt);
      if (!selectedKey || !cellMap[selectedKey]) selectedKey = firstMvp || firstHit;
      renderDetail(selectedKey);
    }

    [['all', '全部 (108)'], ['mvp', 'Store 已解锁 MVP'], ['p0', 'P0 (69)'], ['p12', 'P1/P2 (39)']].forEach(function (pair, i) {
      const btn = h('button', { type: 'button', className: 'chip-btn' + (i === 0 ? ' is-active' : ''), text: pair[1] });
      btn.addEventListener('click', function () {
        mode = pair[0]; selectedKey = '';
        filterBar.querySelectorAll('.chip-btn').forEach(function (el) { el.classList.remove('is-active'); });
        btn.classList.add('is-active'); renderGrid();
      });
      filterBar.appendChild(btn);
    });
    renderGrid();

    // 主图 ③：3 MGT + 50 AGT 8 域编队方阵图
    const formCard = h('div', { className: 'float-card section-card' });
    const searchInput = h('input', {
      type: 'search', placeholder: '搜索席位号 / 别名 / 职能（如 AGT-006、听澜、财务）', 'aria-label': '搜索 53 席编队',
      style: 'flex:1 1 260px;border:none;border-radius:8px;background:#F6F9FC;color:#0D253D;font-family:inherit;font-size:13px;padding:9px 12px;',
    });
    formCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '53 席专家编队方阵 · 3 MGT + 50 AGT（8 域）' }),
        h('p', { className: 'card-desc', text: '点击任意席位直达实时血缘抽屉。' }),
      ]),
      h('span', { className: 'pill pill-danger', text: formation.redline_ban || 'R01：永久禁止新增第 54 席' }),
    ]));
    formCard.appendChild(h('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px;' }, [
      searchInput, h('span', { className: 'pill pill-neutral tabular-nums', text: 'MGT ' + (formation.mgt_count || 3) + ' + AGT ' + (formation.agt_count || 50) + ' = ' + (formation.total || 53) }),
    ]));
    const groupsHost = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;' });
    const groups = Array.isArray(formation.groups) ? formation.groups : [];

    function renderGroups(qRaw) {
      clear(groupsHost);
      const q = String(qRaw || '').trim().toLowerCase();
      let shown = 0;
      groups.forEach(function (grp) {
        const seats = Array.isArray(grp.seats) && grp.seats.length ? grp.seats : list(grp.seat_ids).map(function (id) { return maps.expById[id] || { id: id }; });
        const hits = seats.filter(function (s) { return !q || JSON.stringify(s).toLowerCase().indexOf(q) >= 0 || String(grp.label || '').toLowerCase().indexOf(q) >= 0; });
        if (!hits.length) return;
        shown += hits.length;
        const isMgt = String(grp.plane || grp.label || '').indexOf('MGT') >= 0 || String(grp.label || '').indexOf('管理层') >= 0;
        groupsHost.appendChild(slot(isMgt ? '#0D253D' : '#F6F9FC', '11px', [
          h('div', { className: 'stack-item-head', style: 'margin-bottom:7px;' }, [
            h('strong', { style: 'font-size:12.8px;color:' + (isMgt ? '#FFFFFF' : '#0D253D') + ';', text: grp.label || grp.id }),
            h('span', { className: isMgt ? 'pill pill-green tabular-nums' : 'pill pill-neutral tabular-nums', text: hits.length + ' 席' }),
          ]),
          h('div', { style: 'display:flex;flex-wrap:wrap;gap:5px;' }, hits.map(function (ex) {
            return bindLineage(h('button', {
              type: 'button',
              style: 'background:' + (isMgt ? '#1C3A5B' : '#FFFFFF') + ';color:' + (isMgt ? '#FFFFFF' : '#0D253D') + ';border:none;border-radius:7px;padding:4px 8px;font-size:11.5px;cursor:pointer;',
            }, [h('strong', { className: 'mono', text: ex.id || '—' }), ex.alias ? document.createTextNode(' ' + ex.alias) : null]), ex.id, appApi);
          })),
        ]));
      });
      if (!shown) groupsHost.appendChild(h('p', { className: 'muted-note', text: '无匹配席位。' }));
    }
    searchInput.addEventListener('input', function () { renderGroups(searchInput.value); });
    renderGroups(''); formCard.appendChild(groupsHost); hostEl.appendChild(formCard);

    // 主图 ④：[5,5,6] 冷启动行业包 → AccessPlan 中文五桶原生贝塞尔 SVG 连线图
    const coldCard = h('div', { className: 'float-card section-card' });
    coldCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '[5, 5, 6] 冷启动行业包 → AccessPlan 中文五桶连线图' }),
        h('p', { className: 'card-desc', text: '悬停或点击左侧行业包高亮至右侧五桶的贝塞尔连线；自动化桶 Wave 1–3 恒锁定关闭。' }),
      ]),
      h('span', { className: 'pill pill-danger', text: '自动化桶恒锁关 (enabled: false)' }),
    ]));
    const buckets = Array.isArray(coldMap.buckets) && coldMap.buckets.length ? coldMap.buckets : [
      { id: '工作流', locked: false }, { id: '专家', locked: false }, { id: '知识中心', locked: false }, { id: '扩展', locked: false }, { id: '自动化', locked: true },
    ];
    const packs = Array.isArray(coldMap.packs) && coldMap.packs.length ? coldMap.packs : (data.cold_start_bundles || []);
    const coldSvgHost = h('div', { className: 'svg-host' });
    const coldInspector = slot('#F3EEFF', '13px 15px', [], 'margin-top:12px;');

    if (packs.length) {
      const cSvg = svgEl('svg', { viewBox: '0 0 860 306', role: 'img', 'aria-label': '冷启动行业包到 AccessPlan 五桶连线图' });
      const pX = 24, pW = 290, pH = 72, bX = 560, bW = 276, bH = 44;
      const bPos = {}, bNodes = {}, cEdges = [], pNodes = [];
      const mapped = function (pk) {
        const raw = pk.bucket_mappings, out = [];
        if (Array.isArray(raw)) raw.forEach(function (it) { const bid = typeof it === 'string' ? it : (it && (it.bucket_id || it.bucket || it.id)); if (bid && bid !== '自动化' && out.indexOf(bid) < 0) out.push(bid); });
        else if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (k) { if (raw[k] && k !== '自动化' && out.indexOf(k) < 0) out.push(k); });
        return out.length ? out : ['工作流', '专家', '知识中心', '扩展'];
      };
      buckets.forEach(function (bk, i) {
        const by = 20 + i * 55, locked = Boolean(bk.locked || bk.id === '自动化');
        bPos[bk.id] = by + bH / 2;
        const r = svgEl('rect', { x: bX, y: by, width: bW, height: bH, rx: 9, fill: locked ? '#FFE4E6' : '#EAF1FF' });
        cSvg.appendChild(r);
        cSvg.appendChild(svgEl('text', { x: bX + 14, y: by + 19, fill: locked ? '#881337' : '#0D253D', 'font-size': 12.2, 'font-weight': 600 }, bk.id + (locked ? ' [锁关]' : '')));
        cSvg.appendChild(svgEl('text', { x: bX + 14, y: by + 35, fill: locked ? '#881337' : '#5B718B', 'font-size': 10 }, trunc(bk.note || (Array.isArray(bk.asset_kinds) ? bk.asset_kinds.join(' / ') : ''), 32)));
        bNodes[bk.id] = { rect: r, locked: locked };
      });
      const edgeG = svgEl('g', { 'aria-hidden': 'true' }), nodeG = svgEl('g');
      let lockedPid = packs[0].bundle_id;
      const updateCold = function (pid) {
        const pk = packs.find(function (x) { return x.bundle_id === pid; }) || packs[0];
        const tg = mapped(pk);
        cEdges.forEach(function (e) { const on = e.pid === pid; e.el.setAttribute('stroke', on ? '#533AFD' : '#DCE6F3'); e.el.setAttribute('stroke-width', on ? '3' : '1.4'); });
        pNodes.forEach(function (p) { p.rect.setAttribute('fill', p.pid === pid ? '#533AFD' : '#0D253D'); });
        Object.keys(bNodes).forEach(function (bid) { if (!bNodes[bid].locked) bNodes[bid].rect.setAttribute('fill', tg.indexOf(bid) >= 0 ? '#BEFFDB' : '#EAF1FF'); });
        clear(coldInspector);
        const reqS = list(pk.required_seat_ids), optS = list(pk.optional_seat_ids), ovS = list(pk.oversight_seat_ids || pk.readonly_oversight_seat_ids);
        coldInspector.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:7px;' }, [
          h('strong', { style: 'color:#0D253D;', text: (pk.name || pk.bundle_id) + (pk.flows ? (' · ' + pk.flows) : '') }),
          lChip(pk.bundle_id, pk.bundle_id, 'chip-btn mono', appApi),
        ]));
        coldInspector.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:7px;' }, [
          h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-green', text: '必选 ' + reqS.length + ' 席' })].concat(reqS.map(function (id) { return lChip(id, id, 'chip-btn mono', appApi); }))),
          optS.length ? h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-info', text: '可选 ' + optS.length + ' 席' })].concat(optS.map(function (id) { return lChip(id, id, 'chip-btn mono', appApi); }))) : null,
          ovS.length ? h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-neutral', text: '只读监督 ' + ovS.length + ' 席' })].concat(ovS.map(function (id) { return lChip(id, id, 'chip-btn mono', appApi); }))) : null,
        ]));
      };
      packs.forEach(function (pk, i) {
        const py = 24 + i * 90, pmy = py + pH / 2, x0 = pX + pW, mx = (x0 + bX) / 2;
        mapped(pk).forEach(function (bid) {
          if (bPos[bid] === undefined) return;
          const p = svgEl('path', { d: 'M ' + x0 + ' ' + pmy + ' C ' + mx + ' ' + pmy + ' ' + mx + ' ' + bPos[bid] + ' ' + bX + ' ' + bPos[bid], fill: 'none', stroke: '#DCE6F3', 'stroke-width': 1.4 });
          edgeG.appendChild(p); cEdges.push({ pid: pk.bundle_id, el: p });
        });
        const g = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': pk.name || pk.bundle_id });
        const rect = svgEl('rect', { x: pX, y: py, width: pW, height: pH, rx: 10, fill: '#0D253D' });
        g.appendChild(rect);
        g.appendChild(svgEl('text', { x: pX + 14, y: py + 23, fill: '#BEFFDB', 'font-size': 10.4, 'font-weight': 600 }, pk.bundle_id + ' · 必选 ' + (pk.required_count || list(pk.required_seat_ids).length) + ' 席'));
        g.appendChild(svgEl('text', { x: pX + 14, y: py + 43, fill: '#FFFFFF', 'font-size': 12, 'font-weight': 600 }, trunc(pk.name || pk.bundle_id, 22)));
        g.appendChild(svgEl('text', { x: pX + 14, y: py + 60, fill: '#D2E4FF', 'font-size': 10 }, trunc(pk.flows || 'AccessPlan 五桶挂载', 30)));
        g.addEventListener('mouseenter', function () { updateCold(pk.bundle_id); });
        g.addEventListener('mouseleave', function () { updateCold(lockedPid); });
        g.addEventListener('click', function () { lockedPid = pk.bundle_id; updateCold(lockedPid); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); lockedPid = pk.bundle_id; updateCold(lockedPid); } });
        nodeG.appendChild(g); pNodes.push({ pid: pk.bundle_id, rect: rect });
      });
      cSvg.appendChild(edgeG); cSvg.appendChild(nodeG); coldSvgHost.appendChild(cSvg);
      updateCold(lockedPid);
    }
    coldCard.appendChild(coldSvgHost); coldCard.appendChild(coldInspector); hostEl.appendChild(coldCard);
  }

  global.SoulPmMacroViews = { renderP04: renderP04, renderP05: renderP05 };
}(window));
