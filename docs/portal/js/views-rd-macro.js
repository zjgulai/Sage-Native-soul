/* Sage Native AgenticOS 研发席 P10（四道安全隔离网关流向）与 P11（92符号四级追踪 / 135报错码词典 / 11商城工具检视台） */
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
  const arr = function (v) { return Array.isArray(v) ? v : []; };
  const slot = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };
  const openLin = function (id, appApi) { if (id && appApi && typeof appApi.openLineage === 'function') appApi.openLineage(String(id)); };

  function card(title, desc, rightNode) {
    return h('article', { className: 'float-card section-card' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [h('h3', { className: 'card-title', text: title }), desc ? h('p', { className: 'card-desc', text: desc }) : null]),
        rightNode || null,
      ]),
    ]);
  }

  function flowColor(flow) {
    const act = String((flow && (flow.header_action || flow.kind)) || '').toLowerCase();
    if (act.indexOf('strip') >= 0 || act.indexOf('deny') >= 0 || act.indexOf('block') >= 0) return '#E11D48';
    if (act.indexOf('restore') >= 0) return '#00A86B';
    if (act.indexOf('egress') >= 0 || act.indexOf('allow') >= 0 || act.indexOf('oidc') >= 0) return '#533AFD';
    return '#6D86A6';
  }

  function addMarkers(svg, defsList) {
    const defs = svgEl('defs');
    defsList.forEach(function (pair) {
      const mk = svgEl('marker', { id: pair[0], markerWidth: 7, markerHeight: 7, refX: 6.2, refY: 3.5, orient: 'auto' });
      mk.appendChild(svgEl('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: pair[1] }));
      defs.appendChild(mk);
    });
    svg.appendChild(defs);
  }

  function renderP10(hostEl, rdData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const p10 = (rdData && rdData.p10_gateway) || {};
    const kpis = arr(p10.kpis);
    const zones = arr(p10.zones);
    const flows = arr(p10.flows);
    const authPaths = arr(p10.d72_auth_paths);
    if (global.SoulBusinessLoopViews && p10.version_clarity) global.SoulBusinessLoopViews.renderVersionClarityBanner(hostEl, p10.version_clarity, appApi);

    if (kpis.length) {
      hostEl.appendChild(h('div', { className: 'kpi-strip' }, kpis.map(function (k) {
        return h('div', { className: 'float-card kpi-tile' }, [
          h('div', { className: 'kpi-label', text: k.label || '' }),
          h('div', { className: 'kpi-value tabular-nums', text: String(k.value !== undefined ? k.value : '—') }),
          h('div', { className: 'kpi-sub', text: k.sub || '' }),
        ]);
      })));
    }

    const dfdCard = card(
      '四道安全隔离网关与请求流向图（桌面端 → 入口网关 → 云端控制面 → 出站代理）',
      '请求按 ZONE-1 桌面端 → ZONE-2 入口网关 9444 → ZONE-3 云端控制面 → ZONE-4 出站代理逐级隔离；外部店铺高风险自动修改权限默认关闭（如自动改预算/改商品价，仅开放安全只读分析）WR-L2..L4。悬停预览链路，点击组件查看关联证据。',
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-danger mono', text: 'default: strip' }),
        h('span', { className: 'pill pill-green mono', text: ['restore: /', 'api/desktop/ · /mcp/v1'].join('') }),
      ])
    );

    if (!zones.length) {
      dfdCard.appendChild(h('p', { className: 'muted-note', text: '当前数据快照暂未包含 p10_gateway 信任域拓扑。' }));
      hostEl.appendChild(dfdCard);
      return;
    }

    const W = 1120, H = 472, padX = 20, gapX = 48;
    const zCount = Math.max(1, zones.length);
    const zW = Math.floor((W - padX * 2 - gapX * (zCount - 1)) / zCount);
    const nodePos = {};
    const allNodes = [];
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '四道安全隔离网关与请求流向图' });
    addMarkers(svg, [['gw-base', '#CBD7E8'], ['gw-red', '#E11D48'], ['gw-green', '#00A86B'], ['gw-blue', '#533AFD'], ['gw-slate', '#6D86A6']]);

    zones.forEach(function (z, zi) {
      const zx = padX + zi * (zW + gapX);
      const zBg = z.color_bg || (zi % 2 === 0 ? '#F6F9FC' : '#EEF3FF');
      const zAcc = z.color_accent || '#533AFD';
      svg.appendChild(svgEl('rect', { x: zx, y: 14, width: zW, height: H - 28, rx: 12, fill: zBg }));
      svg.appendChild(svgEl('rect', { x: zx, y: 14, width: zW, height: 6, rx: 3, fill: zAcc }));
      svg.appendChild(svgEl('text', { x: zx + 12, y: 39, fill: zAcc, 'font-size': 10.5, 'font-weight': 700 }, String(z.code || z.id || ('ZONE-' + (zi + 1)))));
      svg.appendChild(svgEl('text', { x: zx + 12, y: 57, fill: '#0D253D', 'font-size': 12.5, 'font-weight': 600 }, trunc(z.title || '', 17)));
      svg.appendChild(svgEl('text', { x: zx + 12, y: 73, fill: '#5B718B', 'font-size': 10 }, trunc(z.subtitle || '', 24)));

      const zNodes = arr(z.nodes);
      const innerTop = 88, innerH = H - innerTop - 28, nGap = 12;
      const nH = zNodes.length ? Math.min(72, Math.floor((innerH - nGap * Math.max(0, zNodes.length - 1)) / zNodes.length)) : 60;
      const startY = innerTop + Math.max(0, (innerH - (zNodes.length * nH + Math.max(0, zNodes.length - 1) * nGap)) / 2);
      zNodes.forEach(function (n, ni) {
        const entry = { node: n, zone: z, zIdx: zi, x: zx + 12, y: startY + ni * (nH + nGap), w: zW - 24, h: nH };
        nodePos[n.id] = entry;
        allNodes.push(entry);
      });
    });

    const edgeRefs = flows.map(function (fl) {
      const s = nodePos[fl.source], t = nodePos[fl.target];
      if (!s || !t) return null;
      const col = flowColor(fl);
      const mk = col === '#E11D48' ? 'gw-red' : (col === '#00A86B' ? 'gw-green' : (col === '#533AFD' ? 'gw-blue' : 'gw-slate'));
      let d = '', lx = 0, ly = 0;
      if (s.zIdx === t.zIdx) {
        const x0 = s.x + s.w, y0 = s.y + s.h / 2, y1 = t.y + t.h / 2;
        d = 'M ' + x0 + ' ' + y0 + ' C ' + (x0 + 28) + ' ' + y0 + ' ' + (x0 + 28) + ' ' + y1 + ' ' + x0 + ' ' + y1;
        lx = x0 + 22; ly = (y0 + y1) / 2;
      } else {
        const fwd = s.zIdx < t.zIdx;
        const x0 = fwd ? s.x + s.w : s.x, x1 = fwd ? t.x : t.x + t.w;
        const y0 = s.y + s.h / 2, y1 = t.y + t.h / 2, mx = (x0 + x1) / 2;
        d = 'M ' + x0 + ' ' + y0 + ' C ' + mx + ' ' + y0 + ' ' + mx + ' ' + y1 + ' ' + x1 + ' ' + y1;
        lx = mx; ly = (y0 + y1) / 2;
      }
      const p = svgEl('path', { d: d, fill: 'none', stroke: col, 'stroke-width': 1.7, 'marker-end': 'url(#' + mk + ')' });
      p.appendChild(svgEl('title', null, [fl.label, fl.header_action, arr(fl.refusal_codes).join(', ')].filter(Boolean).join(' · ')));
      svg.appendChild(p);
      const badgeTxt = fl.header_action ? trunc(fl.header_action, 14) : (arr(fl.refusal_codes)[0] || trunc(fl.label || '', 12));
      const tagG = svgEl('g', { 'aria-hidden': 'true' });
      const tw = Math.max(46, Math.min(108, badgeTxt.length * 6.5 + 12));
      const tagRect = svgEl('rect', { x: lx - tw / 2, y: ly - 9, width: tw, height: 18, rx: 9, fill: '#FFFFFF' });
      const tagText = svgEl('text', { x: lx, y: ly + 3.5, 'text-anchor': 'middle', fill: col, 'font-size': 8.8, 'font-weight': 700 }, badgeTxt);
      tagG.appendChild(tagRect); tagG.appendChild(tagText);
      svg.appendChild(tagG);
      return { flow: fl, el: p, col: col, mk: mk, tagRect: tagRect, tagText: tagText };
    }).filter(Boolean);

    const inspector = h('div', { className: 'inner-slot', style: slot('#F3EEFF', '15px', 'margin-top:12px;') });
    const nodeRefs = {};
    let lockedId = allNodes[0] ? allNodes[0].node.id : '';

    function renderInspector(nid) {
      const entry = nodePos[nid]; if (!entry) return;
      const n = entry.node;
      clear(inspector);
      const linBtn = h('button', { type: 'button', className: 'btn-secondary', text: '在血缘抽屉定位 →' });
      linBtn.addEventListener('click', function () { openLin(n.lineage_id || n.id, appApi); });
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
          h('span', { className: 'pill pill-info mono', text: entry.zone.code || entry.zone.id || '' }),
          h('strong', { className: 'mono', text: n.id + ' · ' + (n.label || '') }),
          n.badge ? h('span', { className: 'pill pill-neutral', text: n.badge }) : null,
        ]),
        linBtn,
      ]));
      if (n.sub) inspector.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;', text: n.sub }));
      const cols = h('div', { className: 'dual-grid', style: 'margin-top:10px;margin-bottom:0;gap:12px;' });
      cols.appendChild(h('div', { style: slot('#FFFFFF', '11px 13px') }, [
        h('div', { className: 'inspector-block-label', text: '协议边界与实现要点' }),
        arr(n.details).length
          ? h('ul', { className: 'inspector-list' }, arr(n.details).map(function (dt) { return h('li', { text: String(dt) }); }))
          : h('p', { className: 'muted-note', text: '暂无补充说明。' }),
      ]));
      const relFlows = flows.filter(function (f) { return f.source === nid || f.target === nid; });
      cols.appendChild(h('div', { style: slot('#FFFFFF', '11px 13px') }, [
        h('div', { className: 'inspector-block-label', text: '拒绝码与相邻链路 (' + relFlows.length + ')' }),
        arr(n.refusal_codes).length
          ? h('div', { className: 'inspector-chip-wrap', style: 'margin-bottom:8px;' }, arr(n.refusal_codes).map(function (rc) {
            return h('span', { className: 'pill pill-danger mono', text: String(rc) });
          }))
          : null,
        h('div', { style: 'display:flex;flex-direction:column;gap:5px;' }, relFlows.map(function (rf) {
          const dir = rf.source === nid ? ('→ ' + rf.target) : ('← ' + rf.source);
          return h('div', { style: slot('#F6F9FC', '6px 9px', 'font-size:11.5px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;') }, [
            h('span', { className: 'mono', text: dir + ' · ' + (rf.label || '') }),
            rf.header_action ? h('span', { className: 'pill pill-warn mono', text: rf.header_action }) : null,
          ]);
        })),
      ]));
      inspector.appendChild(cols);
    }

    function applyHighlight(activeId) {
      const linked = {};
      edgeRefs.forEach(function (er) {
        const hit = er.flow.source === activeId || er.flow.target === activeId;
        if (hit) { linked[er.flow.source] = true; linked[er.flow.target] = true; }
        er.el.setAttribute('stroke', hit ? er.col : '#DCE6F2');
        er.el.setAttribute('stroke-width', hit ? '2.8' : '1.1');
        er.el.setAttribute('marker-end', hit ? ('url(#' + er.mk + ')') : 'url(#gw-base)');
        er.tagRect.setAttribute('fill', hit ? '#FFFFFF' : '#F6F9FC');
        er.tagText.setAttribute('fill', hit ? er.col : '#9FB3CC');
      });
      allNodes.forEach(function (en) {
        const nr = nodeRefs[en.node.id];
        const isSel = en.node.id === activeId;
        const isNbr = Boolean(linked[en.node.id]) && !isSel;
        nr.rect.setAttribute('fill', isSel ? '#533AFD' : (isNbr ? '#EAF1FF' : '#FFFFFF'));
        nr.rect.setAttribute('stroke', isSel ? '#0D253D' : (isNbr ? (en.zone.color_accent || '#533AFD') : '#D2E4FF'));
        nr.rect.setAttribute('stroke-width', isSel ? '2.4' : (isNbr ? '1.8' : '1.1'));
        nr.t1.setAttribute('fill', isSel ? '#FFFFFF' : '#0D253D');
        nr.t2.setAttribute('fill', isSel ? '#E6DFFF' : '#5B718B');
      });
      renderInspector(activeId);
    }

    allNodes.forEach(function (en) {
      const n = en.node;
      const g = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': n.id + ' ' + (n.label || '') });
      const rect = svgEl('rect', { x: en.x, y: en.y, width: en.w, height: en.h, rx: 9, fill: '#FFFFFF', stroke: '#D2E4FF', 'stroke-width': 1.1 });
      const t1 = svgEl('text', { x: en.x + 10, y: en.y + 22, fill: '#0D253D', 'font-size': 11, 'font-weight': 700 }, trunc(n.label || n.id, 18));
      const t2 = svgEl('text', { x: en.x + 10, y: en.y + 40, fill: '#5B718B', 'font-size': 9.6 }, trunc(n.sub || n.badge || '', 23));
      g.appendChild(rect); g.appendChild(t1); g.appendChild(t2);
      if (en.h >= 58 && n.badge) {
        g.appendChild(svgEl('text', { x: en.x + 10, y: en.y + en.h - 10, fill: en.zone.color_accent || '#533AFD', 'font-size': 8.8, 'font-weight': 700 }, trunc(n.badge, 24)));
      }
      g.addEventListener('mouseenter', function () { applyHighlight(n.id); });
      g.addEventListener('mouseleave', function () { applyHighlight(lockedId); });
      g.addEventListener('click', function (ev) { ev.stopPropagation(); lockedId = n.id; applyHighlight(lockedId); openLin(n.lineage_id || n.id, appApi); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); lockedId = n.id; applyHighlight(lockedId); openLin(n.lineage_id || n.id, appApi); }
      });
      svg.appendChild(g);
      nodeRefs[n.id] = { rect: rect, t1: t1, t2: t2 };
    });

    dfdCard.appendChild(h('div', { className: 'svg-stage' }, [svg]));
    dfdCard.appendChild(inspector);
    hostEl.appendChild(dfdCard);

    if (authPaths.length) {
      const authCard = card('三条独立登录凭证通道（桌面登录态 / 网页会话 / 工具密钥互不混用，支持秒级踢下线）D-72', '桌面端登录态（Bearer）、工具调用密钥（MCP API Key）与官方审核网页会话物理隔离、严禁混用，支持按凭证维度秒级吊销下线。', h('span', { className: 'pill pill-info', text: authPaths.length + ' 条隔离通道' }));
      authCard.appendChild(h('div', { className: 'p10-zone-strip' }, authPaths.map(function (ap) {
        const stLow = String(ap.status || '').toLowerCase();
        const badgeCls = stLow.indexOf('active') >= 0 || stLow.indexOf('live') >= 0 || stLow.indexOf('locked') >= 0 || stLow.indexOf('enabled') >= 0 ? 'pill pill-green' : 'pill pill-warn';
        return h('div', { className: 'auth-path-card' }, [
          h('div', { className: 'stack-item-head' }, [h('strong', { text: ap.title || ap.id || '' }), h('span', { className: badgeCls, text: ap.status || '受控' })]),
          h('div', { className: 'kv-row' }, [h('span', { className: 'kv-key', text: '凭证类型' }), h('span', { className: 'kv-val mono', text: ap.credential || '—' })]),
          h('div', { className: 'kv-row' }, [h('span', { className: 'kv-key', text: '入口端点' }), h('span', { className: 'kv-val mono', text: ap.endpoint || '—' })]),
          h('div', { className: 'kv-row' }, [h('span', { className: 'kv-key', text: '绑定范围' }), h('span', { className: 'kv-val', text: ap.binding || '—' })]),
          h('div', { className: 'kv-row' }, [h('span', { className: 'kv-key', text: '吊销机制' }), h('span', { className: 'kv-val', text: ap.revocation || '—' })]),
          ap.note ? h('p', { className: 'muted-note', text: ap.note }) : null,
        ]);
      })));
      hostEl.appendChild(authCard);
    }
    if (lockedId) applyHighlight(lockedId);
  }

  function buildFourColLineage(hostCard, fc, appApi) {
    const domains = arr(fc.domains).length ? arr(fc.domains) : ['ALL', 'D04', 'D09', 'EPOCH-1.4'];
    const stats = fc.stats || {};
    const chipRow = h('div', { className: 'chip-group', style: 'margin-bottom:12px;' });
    const svgBox = h('div', { className: 'svg-stage', style: 'max-height:520px;overflow-y:auto;' });
    const insp = h('div', { className: 'inner-slot', style: slot('#F3EEFF', '14px', 'margin-top:12px;') });
    const statsBar = h('div', { className: 'inspector-chip-wrap', style: 'margin-bottom:10px;' }, [
      h('span', { className: 'pill pill-neutral tabular-nums', text: '决策 ' + (stats.decisions !== undefined ? stats.decisions : arr(fc.decisions).length) }),
      h('span', { className: 'pill pill-info tabular-nums', text: '能力 ' + (stats.capabilities !== undefined ? stats.capabilities : arr(fc.capabilities).length) }),
      h('span', { className: 'pill pill-neutral tabular-nums', text: '契约 ' + (stats.contracts !== undefined ? stats.contracts : arr(fc.contracts).length) }),
      h('span', { className: 'pill pill-green tabular-nums', text: '锚点文件 ' + (stats.files !== undefined ? stats.files : arr(fc.code_anchors).length) }),
      h('span', { className: 'pill pill-green tabular-nums', text: '真实符号 ' + (stats.symbols !== undefined ? stats.symbols : 92) }),
    ]);
    hostCard.appendChild(statsBar);
    hostCard.appendChild(chipRow);
    hostCard.appendChild(svgBox);
    hostCard.appendChild(insp);

    function matchDom(obj, dom) {
      if (dom === 'ALL') return true;
      if (String(obj.domain_id || '') === dom) return true;
      return arr(obj.domain_ids).indexOf(dom) >= 0;
    }

    function drawDomain(dom) {
      clear(svgBox); clear(insp);
      const rawEdges = arr(fc.edges).filter(function (e) { return dom === 'ALL' || String(e.domain_id || '') === dom; });
      const activeIds = {};
      rawEdges.forEach(function (e) { activeIds[e.source] = true; activeIds[e.target] = true; });
      const keep = function (it, idKey) { return dom === 'ALL' || matchDom(it, dom) || Boolean(activeIds[it[idKey]]); };
      const col0 = arr(fc.decisions).filter(function (x) { return keep(x, 'id'); });
      const col1 = arr(fc.capabilities).filter(function (x) { return keep(x, 'id'); });
      const col2 = arr(fc.contracts).filter(function (x) { return keep(x, 'id'); });
      const col3 = arr(fc.code_anchors).filter(function (x) { return keep(x, 'anchor_id'); });
      const cols = [
        { label: '1 · 决策', items: col0, key: 'id', title: function (x) { return x.id; }, sub: function (x) { return x.label || ''; }, col: '#0D253D' },
        { label: '2 · 能力', items: col1, key: 'id', title: function (x) { return x.id; }, sub: function (x) { return x.name || ''; }, col: '#533AFD' },
        { label: '3 · 契约', items: col2, key: 'id', title: function (x) { return trunc(x.name || x.id, 24); }, sub: function (x) { return x.sha256_16 ? x.sha256_16.slice(0, 12) : ''; }, col: '#0A7CFF' },
        { label: '4 · 代码锚点', items: col3, key: 'anchor_id', title: function (x) { return trunc(String(x.file || x.anchor_id).split('/').pop(), 23); }, sub: function (x) { return (x.repo || '') + ' · ' + (x.symbol_count || 0) + ' 符号'; }, col: '#00A86B' },
      ];
      const maxLen = Math.max(1, col0.length, col1.length, col2.length, col3.length);
      const rowH = maxLen > 18 ? 32 : (maxLen > 10 ? 38 : 46);
      const rowGap = 6;
      const W = 1100, H = Math.max(260, 56 + maxLen * (rowH + rowGap) + 18);
      const colW = 228, spanX = (W - 36 - colW) / 3;
      const posByKey = {}, nodesAll = [];

      const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '四列决策至代码符号血缘图' });
      cols.forEach(function (cMeta, ci) {
        const cx = 18 + ci * spanX;
        svg.appendChild(svgEl('rect', { x: cx, y: 8, width: colW, height: 24, rx: 12, fill: '#EAF1FF' }));
        svg.appendChild(svgEl('text', { x: cx + colW / 2, y: 24, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11, 'font-weight': 700 }, cMeta.label + '（' + cMeta.items.length + '）'));
        const usedH = cMeta.items.length * rowH + Math.max(0, cMeta.items.length - 1) * rowGap;
        const startY = 44 + Math.max(0, (H - 58 - usedH) / 2);
        cMeta.items.forEach(function (it, ri) {
          const uid = ci + ':' + String(it[cMeta.key] || ri);
          const rec = { uid: uid, col: ci, rawId: String(it[cMeta.key] || ''), data: it, meta: cMeta, x: cx, y: startY + ri * (rowH + rowGap), w: colW, h: rowH };
          posByKey[uid] = rec;
          posByKey['id:' + rec.rawId] = posByKey['id:' + rec.rawId] || rec;
          if (it.name) posByKey['id:' + it.name] = posByKey['id:' + it.name] || rec;
          nodesAll.push(rec);
        });
      });

      const resolveEnd = function (val, colIdx) {
        if (colIdx !== undefined && posByKey[colIdx + ':' + val]) return posByKey[colIdx + ':' + val];
        return posByKey['id:' + val] || null;
      };
      const adjOut = {}, adjIn = {}, edgeRefs = [];
      rawEdges.forEach(function (e) {
        const s = resolveEnd(e.source, e.from_col), t = resolveEnd(e.target, e.to_col);
        if (!s || !t) return;
        (adjOut[s.uid] = adjOut[s.uid] || []).push(t.uid);
        (adjIn[t.uid] = adjIn[t.uid] || []).push(s.uid);
        const x0 = s.x + s.w, y0 = s.y + s.h / 2, x1 = t.x, y1 = t.y + t.h / 2, mx = (x0 + x1) / 2;
        const path = svgEl('path', { d: 'M ' + x0 + ' ' + y0 + ' C ' + mx + ' ' + y0 + ' ' + mx + ' ' + y1 + ' ' + x1 + ' ' + y1, fill: 'none', stroke: '#DCE6F2', 'stroke-width': 1.1 });
        svg.appendChild(path);
        edgeRefs.push({ s: s.uid, t: t.uid, el: path });
      });

      const nodeRefs = {};
      function collectChain(startUid) {
        const hit = {}; hit[startUid] = true;
        const walk = function (mapRef) {
          const q = [startUid], seen = {}; seen[startUid] = true;
          while (q.length) {
            const cur = q.shift();
            arr(mapRef[cur]).forEach(function (nx) {
              if (!seen[nx]) { seen[nx] = true; hit[nx] = true; q.push(nx); }
            });
          }
        };
        walk(adjOut); walk(adjIn);
        return hit;
      }

      function selectNode(rec) {
        const chain = collectChain(rec.uid);
        edgeRefs.forEach(function (er) {
          const on = Boolean(chain[er.s] && chain[er.t]);
          er.el.setAttribute('stroke', on ? '#533AFD' : '#E3EAF4');
          er.el.setAttribute('stroke-width', on ? '2.2' : '0.9');
        });
        nodesAll.forEach(function (nr) {
          const ref = nodeRefs[nr.uid];
          const isSel = nr.uid === rec.uid;
          const on = Boolean(chain[nr.uid]) && !isSel;
          ref.rect.setAttribute('fill', isSel ? nr.meta.col : (on ? '#F3EEFF' : '#FFFFFF'));
          ref.rect.setAttribute('stroke', isSel ? '#0D253D' : (on ? '#533AFD' : '#D2E4FF'));
          ref.rect.setAttribute('stroke-width', isSel ? '2' : (on ? '1.5' : '0.9'));
          ref.t1.setAttribute('fill', isSel ? '#FFFFFF' : '#0D253D');
          if (ref.t2) ref.t2.setAttribute('fill', isSel ? '#E6DFFF' : '#5B718B');
        });
        clear(insp);
        const it = rec.data;
        const linBtn = h('button', { type: 'button', className: 'btn-secondary', text: '打开 7 维血缘抽屉 →' });
        linBtn.addEventListener('click', function () { openLin(rec.col === 3 ? (it.capability_id || it.file) : (it.name || rec.rawId), appApi); });
        insp.appendChild(h('div', { className: 'stack-item-head' }, [
          h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
            h('span', { className: 'pill pill-info', text: rec.meta.label }),
            h('strong', { className: 'mono', text: rec.col === 3 ? String(it.file || rec.rawId) : String(it.name || it.id || rec.rawId) }),
          ]),
          linBtn,
        ]));
        if (rec.col === 3) {
          insp.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;', text: ['仓库：' + (it.repo || '—'), '类型：' + (it.kind || '—'), '能力：' + (it.capability_id || '—'), '符号数：' + (it.symbol_count || 0)].join(' · ') }));
          insp.appendChild(h('div', { className: 'inspector-chip-wrap', style: 'margin-top:8px;' }, arr(it.symbols).map(function (sym) {
            return h('span', { className: 'pill pill-green mono', text: String(sym) });
          })));
        } else if (rec.col === 2) {
          insp.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;', text: 'SHA-256 前 16 位：' + (it.sha256_16 || '—') + ' · 所属域：' + arr(it.domain_ids).join(', ') }));
        } else if (rec.col === 1) {
          insp.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;', text: [it.name || '', '优先级：' + (it.priority || '—'), '契约：' + arr(it.contracts).length, '锚点：' + arr(it.anchor_ids).length].filter(Boolean).join(' · ') }));
        } else {
          insp.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;', text: (it.label || '') + (arr(it.domain_ids).length ? (' · 关联域：' + arr(it.domain_ids).join(', ')) : '') }));
        }
      }

      nodesAll.forEach(function (rec) {
        const g = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;' });
        const rect = svgEl('rect', { x: rec.x, y: rec.y, width: rec.w, height: rec.h, rx: 7, fill: '#FFFFFF', stroke: '#D2E4FF', 'stroke-width': 0.9 });
        const t1 = svgEl('text', { x: rec.x + 8, y: rec.y + (rec.h >= 36 ? 15 : 13), fill: '#0D253D', 'font-size': 10, 'font-weight': 700 }, trunc(rec.meta.title(rec.data), 25));
        let t2 = null;
        if (rec.h >= 32) {
          t2 = svgEl('text', { x: rec.x + 8, y: rec.y + rec.h - 7, fill: '#5B718B', 'font-size': 8.6 }, trunc(rec.meta.sub(rec.data), 28));
        }
        g.appendChild(rect); g.appendChild(t1); if (t2) g.appendChild(t2);
        g.addEventListener('click', function (ev) { ev.stopPropagation(); selectNode(rec); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectNode(rec); } });
        svg.appendChild(g);
        nodeRefs[rec.uid] = { rect: rect, t1: t1, t2: t2 };
      });
      svgBox.appendChild(svg);
      if (nodesAll.length) selectNode(col3[0] ? posByKey['3:' + col3[0].anchor_id] || nodesAll[0] : nodesAll[0]);
    }

    domains.forEach(function (dm, i) {
      const btn = h('button', { type: 'button', className: 'chip-btn mono' + (i === 0 ? ' is-active' : ''), text: dm });
      btn.addEventListener('click', function () {
        chipRow.querySelectorAll('.chip-btn').forEach(function (x) { x.classList.remove('is-active'); });
        btn.classList.add('is-active');
        drawDomain(dm);
      });
      chipRow.appendChild(btn);
    });
    drawDomain(domains[0]);
  }

  function layoutTreemap(groups, x, y, w, hBox, out) {
    if (!groups.length) return;
    if (groups.length === 1) { out.push({ group: groups[0], x: x, y: y, w: w, h: hBox }); return; }
    const total = groups.reduce(function (s, g) { return s + Math.max(1, Number(g.count) || 0); }, 0);
    let acc = 0, split = 1;
    for (let i = 0; i < groups.length - 1; i += 1) {
      acc += Math.max(1, Number(groups[i].count) || 0);
      split = i + 1;
      if (acc >= total / 2) break;
    }
    const left = groups.slice(0, split), right = groups.slice(split);
    const ratio = acc / total;
    if (w >= hBox) {
      const lw = Math.round(w * ratio);
      layoutTreemap(left, x, y, lw, hBox, out);
      layoutTreemap(right, x + lw, y, w - lw, hBox, out);
    } else {
      const lh = Math.round(hBox * ratio);
      layoutTreemap(left, x, y, w, lh, out);
      layoutTreemap(right, x, y + lh, w, hBox - lh, out);
    }
  }

  function buildErrorTreemapCard(tm) {
    const totalHttp = tm.total_http_codes !== undefined ? tm.total_http_codes : 131;
    const totalOut = tm.total_outcome_codes !== undefined ? tm.total_outcome_codes : 4;
    const totalAll = tm.total !== undefined ? tm.total : (totalHttp + totalOut);
    const tmCard = card(totalAll + ' 个标准报错码与卖家友好提示词典（含额度预留结算账本与 24 小时防重复扣费保护）', '按报错数量面积切分 6 大报错分类（131 个接口状态码 + 4 个结果码）；点击任意色块查看触发条件与面向卖家的友好提示文案。', h('span', { className: 'pill pill-info tabular-nums', text: totalHttp + ' HTTP + ' + totalOut + ' 结果码' }));
    const groups = arr(tm.groups).slice().sort(function (a, b) { return (Number(b.count) || 0) - (Number(a.count) || 0); });
    if (!groups.length) { tmCard.appendChild(h('p', { className: 'muted-note', text: '暂无报错码分类数据。' })); return tmCard; }

    const W = 560, H = 264, rects = [];
    layoutTreemap(groups, 4, 4, W - 8, H - 8, rects);
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '135 个标准报错码分类面积图' });
    const filterInp = h('input', { type: 'search', className: 'field-input field-grow', placeholder: '筛选错误码 / HTTP / 卖家安全指引…', 'aria-label': '筛选当前错误域错误码' });
    const listHead = h('div', { className: 'stack-item-head', style: 'margin:10px 0 6px;' });
    const listBox = h('div', { className: 'err-scroll' });
    const rectEls = {};
    let activeGroup = groups[0];

    function renderCodes() {
      const q = String(filterInp.value || '').trim().toLowerCase();
      const codes = arr(activeGroup.codes).filter(function (cd) {
        return !q || [cd.code, cd.http, cd.code_class, cd.seller_title, cd.seller_guidance, cd.when].join(' ').toLowerCase().indexOf(q) >= 0;
      });
      clear(listHead); clear(listBox);
      listHead.appendChild(h('strong', { text: (activeGroup.label || activeGroup.id) + '（' + codes.length + '/' + arr(activeGroup.codes).length + '）' }));
      if (activeGroup.desc) listHead.appendChild(h('span', { className: 'muted-note', text: trunc(activeGroup.desc, 40) }));
      if (!codes.length) { listBox.appendChild(h('p', { className: 'muted-note', text: '无匹配错误码。' })); return; }
      codes.forEach(function (cd) {
        const httpTxt = cd.http !== null && cd.http !== undefined && cd.http !== '' ? ('HTTP ' + cd.http) : '结果码';
        listBox.appendChild(h('div', { className: 'err-row' }, [
          h('div', { className: 'stack-item-head' }, [
            h('strong', { className: 'mono', text: cd.code || '' }),
            h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;' }, [
              h('span', { className: cd.http >= 400 ? 'pill pill-warn tabular-nums' : 'pill pill-green tabular-nums', text: httpTxt }),
              cd.code_class ? h('span', { className: 'pill pill-neutral', text: cd.code_class }) : null,
            ]),
          ]),
          cd.seller_title ? h('div', { style: 'font-weight:600;color:#0D253D;', text: cd.seller_title }) : null,
          cd.seller_guidance ? h('div', { style: 'color:#3B526B;', text: cd.seller_guidance }) : null,
          cd.when ? h('div', { className: 'muted-note', text: '触发：' + cd.when }) : null,
        ]));
      });
    }

    function selectGroup(grp) {
      activeGroup = grp;
      rects.forEach(function (r) {
        const sel = r.group.id === grp.id;
        rectEls[r.group.id].setAttribute('stroke', sel ? '#0D253D' : '#FFFFFF');
        rectEls[r.group.id].setAttribute('stroke-width', sel ? '3.2' : '2');
      });
      renderCodes();
    }

    rects.forEach(function (r) {
      const g = r.group;
      const node = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': (g.label || g.id) + ' ' + g.count + ' 条' });
      const rect = svgEl('rect', { x: r.x, y: r.y, width: Math.max(8, r.w), height: Math.max(8, r.h), rx: 6, fill: g.color || '#533AFD', stroke: '#FFFFFF', 'stroke-width': 2 });
      node.appendChild(rect);
      if (r.w >= 72 && r.h >= 40) {
        node.appendChild(svgEl('text', { x: r.x + 10, y: r.y + 21, fill: g.ink || '#FFFFFF', 'font-size': 11, 'font-weight': 700 }, trunc(g.label || g.id, Math.max(5, Math.floor((r.w - 16) / 11)))));
        node.appendChild(svgEl('text', { x: r.x + 10, y: r.y + 38, fill: g.ink || '#FFFFFF', 'font-size': 13, 'font-weight': 700 }, String(g.count || 0) + ' 条'));
      }
      node.appendChild(svgEl('title', null, (g.label || g.id) + ' · ' + g.count + ' 条'));
      node.addEventListener('click', function () { selectGroup(g); });
      node.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectGroup(g); } });
      svg.appendChild(node);
      rectEls[g.id] = rect;
    });

    filterInp.addEventListener('input', renderCodes);
    tmCard.appendChild(h('div', { className: 'treemap-stage' }, [svg]));
    tmCard.appendChild(h('div', { className: 'inline-form', style: 'margin-top:10px;margin-bottom:0;' }, [filterInp]));
    tmCard.appendChild(listHead);
    tmCard.appendChild(listBox);
    selectGroup(groups[0]);
    return tmCard;
  }

  function buildMcpInspectorCard(mcp) {
    const tools = arr(mcp.tools);
    const enabledCnt = mcp.enabled_tools !== undefined ? mcp.enabled_tools : tools.filter(function (t) { return !t.stub; }).length;
    const stubList = arr(mcp.stub_tools);
    const mcpCard = card('11 个商城标准工具接口（MCP）参数与调用示例检视台（10 个已开放 + 1 个隐藏空桩）', '清晰区分 ' + enabledCnt + ' 个已开放调用的标准工具与唯一隐藏空桩（' + (stubList.join(', ') || 'sage_provide_input') + '），支持检视参数说明与调用示例。', h('div', { className: 'chip-group' }, [
      h('span', { className: 'pill pill-green tabular-nums', text: enabledCnt + ' 已开放' }),
      h('span', { className: 'pill pill-warn tabular-nums', text: stubList.length + ' 隐藏空桩' }),
    ]));
    if (!tools.length) { mcpCard.appendChild(h('p', { className: 'muted-note', text: '暂无 MCP 工具目录。' })); return mcpCard; }

    const listEl = h('div', { className: 'mcp-list' });
    const detailEl = h('div', { className: 'inner-slot', style: slot('#F3EEFF', '13px', 'margin-top:10px;') });
    const btnRefs = [];

    function selectTool(tool, activeBtn) {
      btnRefs.forEach(function (b) { b.classList.toggle('is-selected', b === activeBtn); });
      clear(detailEl);
      detailEl.appendChild(h('div', { className: 'stack-item-head' }, [
        h('strong', { className: 'mono', text: tool.name || '' }),
        tool.stub
          ? h('span', { className: 'pill pill-warn', text: '隐藏空桩 stub · 默认从 tools/list 隐藏' })
          : h('span', { className: 'pill pill-green', text: tool.enabled_in_sanbao ? '已启用 · Sanbao 开放' : '已启用 · Store 开放' }),
      ]));
      detailEl.appendChild(h('p', { style: 'margin:6px 0;font-size:12.5px;color:#0D253D;', text: tool.description || '' }));
      detailEl.appendChild(h('div', { className: 'inspector-chip-wrap', style: 'margin-bottom:8px;' }, [
        h('span', { className: 'pill pill-neutral mono', text: 'scope: ' + (tool.required_scope || 'store.mcp') }),
        h('span', { className: tool.read_only ? 'pill pill-green' : 'pill pill-info', text: tool.read_only ? '只读 read_only' : '可写/动作' }),
        tool.long_running ? h('span', { className: 'pill pill-info', text: '长任务轮询（sage_get_run）' }) : null,
        tool.idempotent ? h('span', { className: 'pill pill-green tabular-nums', text: tool.idempotency_window_hours ? (tool.idempotency_window_hours + 'h 幂等窗口') : '幂等' }) : h('span', { className: 'pill pill-neutral', text: '非幂等' }),
      ]));

      const schema = tool.input_schema_summary || {};
      const props = schema.properties || {};
      const reqs = arr(schema.required);
      const propKeys = Object.keys(props);
      if (propKeys.length) {
        detailEl.appendChild(h('div', { className: 'inspector-block-label', text: 'Input Schema 参数摘要' }));
        detailEl.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:4px;margin-bottom:8px;' }, propKeys.map(function (pk) {
          const pd = props[pk] || {};
          return h('div', { style: slot('#FFFFFF', '6px 9px', 'font-size:11.5px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;') }, [
            h('span', { className: 'mono', style: 'font-weight:600;', text: pk + (reqs.indexOf(pk) >= 0 ? ' *' : '') + ' (' + (pd.type || 'any') + ')' }),
            h('span', { className: 'muted-note', text: pd.description || '' }),
          ]);
        })));
      }
      const reqObj = tool.sample_request || { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool.name, arguments: {} } };
      const resObj = tool.sample_response || { jsonrpc: '2.0', id: 1, result: { status: tool.stub ? 'TOOL_STUB_INPUT_NOT_NEEDED' : 'SYNTHETIC_SAMPLE' } };
      detailEl.appendChild(h('div', { className: 'inspector-block-label', text: '合成 JSON-RPC 2.0 请求 / 响应信封' }));
      detailEl.appendChild(h('pre', { className: 'code-dark', text: JSON.stringify({ request: reqObj, response: resObj }, null, 2) }));
    }

    tools.forEach(function (t, i) {
      const btn = h('button', { type: 'button', className: 'mcp-item' + (i === 0 ? ' is-selected' : '') }, [
        h('div', { style: 'min-width:0;' }, [
          h('strong', { className: 'mono', style: 'font-size:12.5px;', text: t.name || '' }),
          h('div', { className: 'muted-note', style: 'font-size:11px;', text: trunc(t.description || '', 34) }),
        ]),
        h('span', { className: t.stub ? 'pill pill-warn' : 'pill pill-green', text: t.stub ? '空桩 stub' : (t.long_running ? '长任务' : '已启用') }),
      ]);
      btn.addEventListener('click', function () { selectTool(t, btn); });
      btnRefs.push(btn);
      listEl.appendChild(btn);
    });

    const tp = mcp.transport || {};
    mcpCard.appendChild(h('p', { className: 'muted-note', style: 'margin-bottom:8px;', text: '传输：' + (tp.protocol || 'jsonrpc-2.0') + ' · ' + (tp.endpoint || '/mcp/v1') + ' · 鉴权：' + (tp.auth || 'store-mcp-api-key') }));
    mcpCard.appendChild(listEl);
    mcpCard.appendChild(detailEl);
    selectTool(tools[0], btnRefs[0]);
    return mcpCard;
  }

  function renderP11(hostEl, rdData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const p11 = (rdData && rdData.p11_trace_hub) || {};
    const fc = p11.four_col_lineage || {};
    const calcDetail = p11.calculators_detail || {};
    const calcItems = arr(calcDetail.items).length ? arr(calcDetail.items) : arr(rdData && rdData.calculators);

    const fcCard = card('从业务决策到真实代码函数的四级定位追踪图（27 个代码文件 / 92 个真实符号）', '按域切换 ALL / D04 / D09 / EPOCH-1.4，点击任意节点高亮完整四级定位链并查看对应真实代码文件与函数符号。', h('span', { className: 'pill pill-green tabular-nums', text: '27 文件 · 92 符号真源' }));
    if (arr(fc.decisions).length || arr(fc.code_anchors).length) buildFourColLineage(fcCard, fc, appApi);
    else fcCard.appendChild(h('p', { className: 'muted-note', text: '暂无四级定位追踪数据。' }));
    hostEl.appendChild(fcCard);

    if (calcItems.length) {
      const zeroCur = arr(calcDetail.zero_minor_currencies);
      const calcCard = card('四大精确财务/合规计算器（毛利保本 ROAS、头尾程运费、Listing 合规、1688 采购报价——强制调用专用程序计算，缺参数直接提示补全，严禁 AI 瞎猜心算）', '全部财务与合规金额采用精确十进制字符串或最小货币整数（' + (calcDetail.rounding_mode || 'ROUND_HALF_UP') + '），缺必填参数直接提示补全并严格弃权，严禁 AI 自由心算。', h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-info mono', text: 'INV-10 · INDETERMINATE_MISSING_INPUT' }),
        zeroCur.length ? h('span', { className: 'pill pill-neutral mono', text: '0 小数币种: ' + zeroCur.join('/') }) : null,
      ]));
      if (arr(calcDetail.reason_codes).length) {
        calcCard.appendChild(h('div', { className: 'inspector-chip-wrap', style: 'margin-bottom:10px;' }, arr(calcDetail.reason_codes).map(function (rc) {
          return h('span', { className: 'pill pill-neutral mono', text: String(rc) });
        })));
      }
      calcCard.appendChild(h('div', { className: 'calc-grid' }, calcItems.map(function (ci) {
        return h('div', { className: 'calc-card' }, [
          h('div', { className: 'stack-item-head' }, [
            h('strong', { text: ci.title || ci.kind || '' }),
            h('span', { className: 'pill pill-info mono', text: ci.formula_version_hint || ci.kind || '' }),
          ]),
          ci.formula ? h('pre', { className: 'code-dark', text: ci.formula }) : null,
          arr(ci.required_inputs).length ? h('div', { className: 'muted-note', text: '必填输入：' + arr(ci.required_inputs).join(', ') }) : null,
          arr(ci.outputs).length ? h('div', { className: 'muted-note', text: '核心输出：' + arr(ci.outputs).join(', ') }) : null,
          (ci.abstain_rule || ci.fail_closed_rule) ? h('div', { style: 'color:#663C00;font-size:12px;', text: '弃权规则：' + (ci.abstain_rule || ci.fail_closed_rule) }) : null,
        ]);
      })));
      hostEl.appendChild(calcCard);
    }

    const lower = h('div', { className: 'trace-split' }, [
      buildErrorTreemapCard(p11.error_treemap || {}),
      buildMcpInspectorCard(p11.mcp_inspector || { tools: arr(rdData && rdData.mcp_tools) }),
    ]);
    hostEl.appendChild(lower);
    if (global.SoulSdpFabricViews && typeof global.SoulSdpFabricViews.renderP11Fabric === 'function') global.SoulSdpFabricViews.renderP11Fabric(hostEl, rdData, appApi);
  }

  global.SoulRdMacroViews = { renderP10: renderP10, renderP11: renderP11 };
}(window));
