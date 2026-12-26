/* Sage Native AgenticOS 架构师席 P07-P08：六仓归口与冲突裁决 / 成熟度与三视角 / 25 业务对象边界 / 9x8 双层流转状态机 */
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
  const arr = function (v) { return Array.isArray(v) ? v : (v ? [v] : []); };
  const slotBox = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };
  const addTitle = function (el, txt) { el.appendChild(svgEl('title', null, txt)); return el; };

  function lineageBtn(id, label, cls, appApi) {
    const btn = h('button', { type: 'button', className: cls || 'chip-btn', 'data-lineage-id': String(id), text: label || String(id) });
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (id && appApi && typeof appApi.openLineage === 'function') appApi.openLineage(String(id));
    });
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

  function kpiTile(label, value, sub) {
    return h('div', { className: 'float-card kpi-tile' }, [
      h('div', { className: 'kpi-label', text: label }),
      h('div', { className: 'kpi-value tabular-nums', text: String(value) }),
      h('div', { className: 'kpi-sub', text: sub || '' }),
    ]);
  }

  function buildP07ConvergenceSvg(stageHost, inspector, conv, archData, appApi) {
    const repos = arr(conv.six_repos);
    const conflicts = arr(conv.conflicts_8);
    const domains = arr(conv.domains_10 && conv.domains_10.length ? conv.domains_10 : archData.domains);
    const p2s = conv.p2s_mapping_stats || { total: 108, with_p_rows: 90, candidate: 13, supporting: 57, context: 20, none: 18 };
    const caps = arr(archData.capabilities);
    const W = 940, H = 560, topY = 48, usableH = H - topY - 18;
    const colX = [18, 344, 650], colW = [232, 232, 272];

    const repoNodes = repos.map(function (r, i) {
      const gap = 10, nh = Math.floor((usableH - gap * Math.max(0, repos.length - 1)) / Math.max(1, repos.length));
      const id = String(r.id || r.repo || r.name || ('REPO-' + (i + 1)));
      const isP2s = /paper/i.test(id + ' ' + (r.repo || r.name || ''));
      return {
        uid: 'R:' + id, rawId: r.id || r.repo || id, col: 0, kind: 'repo', data: r, isP2s: isP2s,
        x: colX[0], y: topY + i * (nh + gap), w: colW[0], h: nh, label: r.repo || r.name || id,
        sub: isP2s ? ('P · ' + p2s.with_p_rows + '行: cand ' + p2s.candidate + '/supp ' + p2s.supporting + '/ctx ' + p2s.context + '/none ' + p2s.none) : (r.role || r.subtitle || ''),
      };
    });
    const confNodes = conflicts.map(function (cf, i) {
      const gap = 8, nh = Math.floor((usableH - gap * Math.max(0, conflicts.length - 1)) / Math.max(1, conflicts.length));
      const id = String(cf.id || ('CON-0' + (i + 1)));
      return { uid: 'C:' + id, rawId: id, col: 1, kind: 'conflict', data: cf, x: colX[1], y: topY + i * (nh + gap), w: colW[1], h: nh, label: id, sub: cf.issue || cf.title || '' };
    });
    const domNodes = domains.map(function (dm, i) {
      const gap = 6, nh = Math.floor((usableH - gap * Math.max(0, domains.length - 1)) / Math.max(1, domains.length));
      const id = String(dm.id || ('D' + (i + 1 < 10 ? '0' : '') + (i + 1)));
      const subCnt = Array.isArray(dm.submodules) ? dm.submodules.length : (dm.submodule_count || 0);
      const capCnt = dm.capability_count !== undefined ? dm.capability_count : (dm.declared_count || 0);
      return {
        uid: 'D:' + id, rawId: id, col: 2, kind: 'domain', data: dm, x: colX[2], y: topY + i * (nh + gap), w: colW[2], h: nh,
        label: id + ' · ' + trunc(dm.name || '', 11),
        sub: subCnt + ' 子模块 · ' + capCnt + ' 能力' + (dm.p0_count !== undefined ? ' · P0=' + dm.p0_count : ''),
      };
    });

    const allNodes = repoNodes.concat(confNodes, domNodes);
    const byUid = {}, byRaw = {};
    allNodes.forEach(function (n) {
      byUid[n.uid] = n;
      byRaw[String(n.rawId)] = n;
      if (n.data.repo) byRaw[String(n.data.repo)] = n;
      if (n.data.name) byRaw[String(n.data.name)] = n;
    });
    function resolveNode(token, kind) {
      const key = String(token || '').trim();
      const pk = (kind === 'repo' ? 'R:' : (kind === 'conflict' ? 'C:' : 'D:')) + key;
      if (byUid[pk]) return byUid[pk];
      if (byRaw[key]) return byRaw[key];
      const low = key.toLowerCase();
      return allNodes.find(function (n) {
        if (kind && n.kind !== kind) return false;
        const hay = (n.rawId + ' ' + n.label + ' ' + (n.data.repo || '')).toLowerCase();
        return hay.indexOf(low) >= 0 || low.indexOf(String(n.rawId).toLowerCase()) >= 0;
      }) || null;
    }

    const edges = [];
    arr(conv.edges_repo_to_conflict).forEach(function (e) {
      const s = resolveNode(e.source || e.from || e.repo, 'repo');
      const t = resolveNode(e.target || e.to || e.conflict, 'conflict');
      if (s && t) edges.push({ src: s, dst: t, label: e.label || '冲突输入' });
    });
    arr(conv.edges_conflict_to_domain).forEach(function (e) {
      const s = resolveNode(e.source || e.from || e.conflict, 'conflict');
      const t = resolveNode(e.target || e.to || e.domain, 'domain');
      if (s && t) edges.push({ src: s, dst: t, label: e.label || '裁决约束' });
    });
    if (!edges.length && repoNodes.length && confNodes.length && domNodes.length) {
      confNodes.forEach(function (cn, ci) {
        const where = String(cn.data.where || cn.data.issue || '');
        repoNodes.forEach(function (rn) {
          if (where.indexOf(rn.label) >= 0 || (rn.isP2s && /paper|p仓|技能/i.test(where))) edges.push({ src: rn, dst: cn, label: '来源' });
        });
        edges.push({ src: cn, dst: domNodes[ci % domNodes.length], label: '裁决' });
      });
    }

    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '六个历史仓库能力归口与 8 项跨仓冲突裁决图' });
    [
      { x: colX[0], w: colW[0], text: '六来源仓（D-61 · 含 P 仓）' },
      { x: colX[1], w: colW[1], text: '8 项跨仓冲突裁决网关' },
      { x: colX[2], w: colW[2], text: 'D01–D10 · 36 子模块 / 108 能力' },
    ].forEach(function (hd) {
      svg.appendChild(svgEl('rect', { x: hd.x, y: 10, width: hd.w, height: 26, rx: 13, fill: '#EAF1FF' }));
      svg.appendChild(svgEl('text', { x: hd.x + hd.w / 2, y: 27, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11.5, 'font-weight': 600 }, hd.text));
    });

    const edgeRefs = edges.map(function (e) {
      const x0 = e.src.x + e.src.w, y0 = e.src.y + e.src.h / 2, x1 = e.dst.x, y1 = e.dst.y + e.dst.h / 2, mx = (x0 + x1) / 2;
      const p = svgEl('path', { d: 'M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' C ' + mx.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + y1.toFixed(1) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1), fill: 'none', stroke: '#DCE6F2', 'stroke-width': 1.5 });
      svg.appendChild(addTitle(p, e.src.rawId + ' → ' + e.dst.rawId + ' · ' + e.label));
      return { el: p, edge: e };
    });

    const nodeRefs = {};
    let lockedUid = (repoNodes[5] && repoNodes[5].uid) || (confNodes[0] && confNodes[0].uid) || (allNodes[0] && allNodes[0].uid);

    function renderInspector(node) {
      clear(inspector);
      if (!node) return;
      const d = node.data;
      const inE = edges.filter(function (e) { return e.dst.uid === node.uid; });
      const outE = edges.filter(function (e) { return e.src.uid === node.uid; });
      const kBadge = node.kind === 'repo' ? ['来源仓', 'pill pill-neutral'] : (node.kind === 'conflict' ? ['冲突裁决', 'pill pill-info'] : ['能力域', 'pill pill-green']);
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('span', { className: kBadge[1], text: kBadge[0] }),
        h('span', { className: 'pill pill-neutral tabular-nums', text: '入 ' + inE.length + ' · 出 ' + outE.length }),
      ]));
      inspector.appendChild(h('h4', { className: 'inspector-title', text: node.label }));
      if (node.kind === 'repo') {
        if (d.role) inspector.appendChild(h('p', { className: 'muted-note', text: '定位：' + d.role }));
        if (d.assets) inspector.appendChild(h('div', { style: slotBox('#FFFFFF', '10px 12px', 'font-size:12.5px;color:#0D253D;'), text: String(d.assets) }));
        if (node.isP2s) {
          inspector.appendChild(h('div', { style: slotBox('#FFF3D6', '10px 12px', 'font-size:12px;color:#663C00;'), className: 'tabular-nums', text: 'P 仓 ' + p2s.with_p_rows + ' 行引用：candidate=' + p2s.candidate + ' / supporting=' + p2s.supporting + ' / context=' + p2s.context + ' / none=' + p2s.none }));
        }
        if (d.boundary) inspector.appendChild(h('p', { className: 'muted-note', text: '诚实边界：' + d.boundary }));
        inspector.appendChild(lineageBtn(node.isP2s ? 'D-61' : node.rawId, '查看血缘与真源 →', 'btn-primary', appApi));
      } else if (node.kind === 'conflict') {
        inspector.appendChild(h('div', { style: slotBox('#FFFFFF', '10px 12px', 'font-size:12.5px;color:#0D253D;'), text: String(d.issue || d.title || '') }));
        if (d.where) inspector.appendChild(h('p', { className: 'muted-note', text: '涉及范围：' + d.where }));
        if (d.ruling) inspector.appendChild(h('div', { style: slotBox('#BEFFDB', '10px 12px', 'font-size:12.5px;color:#003824;'), text: '裁决：' + d.ruling }));
        inspector.appendChild(lineageBtn(node.rawId, '查看裁决血缘 →', 'btn-primary', appApi));
      } else {
        const domCaps = caps.filter(function (cp) { return cp.domain_id === node.rawId; });
        inspector.appendChild(h('div', { className: 'role-metric-chip tabular-nums', text: '子模块 ' + (Array.isArray(d.submodules) ? d.submodules.length : 0) + ' · 能力 ' + (d.capability_count || domCaps.length) + '（P0=' + (d.p0_count || 0) + ' / P1=' + (d.p1_count || 0) + ' / P2=' + (d.p2_count || 0) + '）' }));
        if (domCaps.length) {
          inspector.appendChild(h('div', { className: 'inspector-chip-wrap' }, domCaps.slice(0, 12).map(function (cp) {
            return lineageBtn(cp.id, cp.id + ' ' + cp.priority, 'chip-btn mono', appApi);
          })));
        }
        inspector.appendChild(lineageBtn(node.rawId, '查看域级血缘 →', 'btn-primary', appApi));
      }
      if (inE.length || outE.length) {
        const wrap = h('div', { className: 'inspector-chip-wrap' });
        inE.slice(0, 6).concat(outE.slice(0, 6)).forEach(function (e) {
          const isIn = e.dst.uid === node.uid;
          const target = isIn ? e.src : e.dst;
          const b = h('button', { type: 'button', className: 'chip-btn mono', text: (isIn ? '← ' : '→ ') + target.rawId });
          b.addEventListener('click', function () { lockedUid = target.uid; applyHighlight(lockedUid); });
          wrap.appendChild(b);
        });
        inspector.appendChild(h('div', null, [h('div', { className: 'inspector-block-label', text: '上下游节点跳转' }), wrap]));
      }
    }

    function applyHighlight(activeUid) {
      const conn = {};
      conn[activeUid] = true;
      edgeRefs.forEach(function (ref) {
        const hit = ref.edge.src.uid === activeUid || ref.edge.dst.uid === activeUid;
        if (hit) { conn[ref.edge.src.uid] = true; conn[ref.edge.dst.uid] = true; }
        ref.el.setAttribute('stroke', hit ? (ref.edge.src.uid === activeUid ? '#533AFD' : '#00A86B') : '#E4ECF5');
        ref.el.setAttribute('stroke-width', hit ? '2.6' : '1.1');
      });
      allNodes.forEach(function (n) {
        const r = nodeRefs[n.uid], isSel = n.uid === activeUid, isConn = Boolean(conn[n.uid]);
        const base = n.kind === 'repo' ? (n.isP2s ? '#24416A' : '#1E3A5F') : (n.kind === 'conflict' ? '#533AFD' : '#0D253D');
        r.rect.setAttribute('fill', isSel ? '#533AFD' : (isConn ? base : '#DCE7F4'));
        r.rect.setAttribute('stroke', isSel ? '#BEFFDB' : '#FFFFFF');
        r.rect.setAttribute('stroke-width', isSel ? '2.6' : '1');
        r.title.setAttribute('fill', isConn ? '#FFFFFF' : '#3B526B');
        r.sub.setAttribute('fill', isConn ? (n.kind === 'domain' ? '#BEFFDB' : '#DCE7FB') : '#5B718B');
      });
      renderInspector(byUid[activeUid]);
    }

    allNodes.forEach(function (n) {
      const g = svgEl('g', { role: 'button', tabindex: '0', 'data-lineage-id': n.rawId, style: 'cursor:pointer;', 'aria-label': n.label + ' ' + n.sub });
      const base = n.kind === 'repo' ? (n.isP2s ? '#24416A' : '#1E3A5F') : (n.kind === 'conflict' ? '#533AFD' : '#0D253D');
      const rect = svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 8, fill: base, stroke: '#FFFFFF', 'stroke-width': 1 });
      const title = svgEl('text', { x: n.x + 11, y: n.y + (n.h >= 50 ? 21 : 18), fill: '#FFFFFF', 'font-size': n.h >= 50 ? 12 : 11, 'font-weight': 600 }, trunc(n.label, 22));
      const sub = svgEl('text', { x: n.x + 11, y: n.y + (n.h >= 50 ? 39 : 33), fill: '#DCE7FB', 'font-size': 9.8 }, trunc(n.sub, n.isP2s ? 34 : 26));
      g.appendChild(rect); g.appendChild(title);
      if (n.h >= 38) g.appendChild(sub);
      addTitle(g, n.label + ' — ' + n.sub);
      g.addEventListener('click', function (ev) { ev.stopPropagation(); lockedUid = n.uid; applyHighlight(lockedUid); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); lockedUid = n.uid; applyHighlight(lockedUid); } });
      svg.appendChild(g);
      nodeRefs[n.uid] = { rect: rect, title: title, sub: sub };
    });

    clear(stageHost);
    stageHost.appendChild(svg);
    if (lockedUid) applyHighlight(lockedUid);
  }

  function buildPromotionLadder(container, ladder) {
    const items = arr(ladder);
    if (!items.length) { container.appendChild(h('p', { className: 'muted-note', text: '暂无晋级阶梯数据。' })); return; }
    const pal = [['#DCE7FB', '#0D253D'], ['#C2D5FA', '#0D253D'], ['#8AAEF7', '#0D253D'], ['#533AFD', '#FFFFFF'], ['#006B47', '#FFFFFF']];
    const W = 960, H = 104, gap = 8, stepW = Math.floor((W - 24 - gap * (items.length - 1)) / items.length);
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '能力五级成熟度认证阶梯（M0 至 M4）' });
    const detail = h('div', { className: 'inner-slot', style: 'margin-top:12px;' });
    const polys = [];

    function selectStep(idx) {
      const st = items[idx];
      polys.forEach(function (pl, i) { pl.setAttribute('stroke', i === idx ? '#0D253D' : '#FFFFFF'); pl.setAttribute('stroke-width', i === idx ? '2.5' : '1'); });
      clear(detail);
      detail.appendChild(h('div', { className: 'stack-item-head' }, [
        h('strong', { text: String(st.stage || st.id || ('M' + idx)) }),
        h('span', { className: idx === items.length - 1 ? 'pill pill-green' : 'pill pill-info', text: '阶梯 ' + (st.id || ('M' + idx)) }),
      ]));
      detail.appendChild(h('div', { className: 'three-col-grid', style: 'margin-top:10px;gap:10px;' }, [
        ['典型资产', st.assets], ['晋级硬门禁', st.gates], ['台账与呈现', st.ledger],
      ].map(function (pair) {
        return h('div', { style: slotBox('#FFFFFF', '10px 12px') }, [
          h('div', { className: 'inspector-block-label', text: pair[0] }),
          h('div', { style: 'font-size:12.5px;color:#0D253D;', text: String(pair[1] || '—') }),
        ]);
      })));
    }

    items.forEach(function (st, i) {
      const x = 12 + i * (stepW + gap), c = pal[i % pal.length], yT = 30 - i * 4, yB = 92, yM = Math.round((yT + yB) / 2);
      const pts = [x + ',' + yT, (x + stepW - 12) + ',' + yT, (x + stepW) + ',' + yM, (x + stepW - 12) + ',' + yB, x + ',' + yB, (x + (i === 0 ? 0 : 10)) + ',' + yM].join(' ');
      const g = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': String(st.stage || st.id) });
      const pl = svgEl('polygon', { points: pts, fill: c[0], stroke: '#FFFFFF', 'stroke-width': 1 });
      g.appendChild(pl);
      g.appendChild(svgEl('text', { x: x + stepW / 2, y: yT + 26, 'text-anchor': 'middle', fill: c[1], 'font-size': 13, 'font-weight': 700 }, String(st.id || ('M' + i))));
      g.appendChild(svgEl('text', { x: x + stepW / 2, y: yT + 44, 'text-anchor': 'middle', fill: c[1], 'font-size': 10.5 }, trunc(String(st.stage || '').replace(/^M\d\s*/, ''), 12)));
      g.addEventListener('click', function () { selectStep(i); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectStep(i); } });
      svg.appendChild(g);
      polys.push(pl);
    });
    container.appendChild(h('div', { className: 'svg-host' }, [svg]));
    container.appendChild(detail);
    selectStep(0);
  }

  function buildThreeDenominatorsSvg(container, denominators) {
    const sets = arr(denominators);
    const colors = { 'IMPL-GATE': '#006B47', 'IMPL-PART': '#00A86B', partial: '#00A86B', 'SPEC-ONLY': '#533AFD', planned_wave4: '#D97706', DESIGN: '#7B93B5', GAP: '#E11D48', gap: '#E11D48', METHOD: '#DCE7FB' };
    const legendMap = {
      'IMPL-GATE': '已接门禁 IMPL-GATE', 'IMPL-PART': '部分实现 IMPL-PART', 'SPEC-ONLY': '仅规范 SPEC-ONLY',
      DESIGN: '设计态 DESIGN', GAP: '缺口 GAP', METHOD: '方法卡 METHOD',
      partial: '部分接线 partial', planned_wave4: '四波待建 planned_wave4', gap: '待补缺口 gap',
    };
    container.appendChild(h('div', { style: slotBox('#FFF3D6', '10px 14px', 'margin-bottom:14px;font-size:13px;color:#663C00;') }, [
      h('strong', { text: '统计口径铁律：' }),
      document.createTextNode('三套统计（Σ=108）各自独立口径，严禁跨表相减、折算或混比；历史六仓审计中 METHOD=0，绝不把卡片数或设计稿冒充为已跑通能力。'),
    ]));
    const W = 940, rowH = 96, H = 20 + sets.length * rowH, labelW = 246, barW = 620, barH = 30;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '三套 Σ=108 独立口径分段对比条形图' });
    sets.forEach(function (ds, ri) {
      const y = 18 + ri * rowH, total = Math.max(1, Number(ds.total) || 108);
      svg.appendChild(svgEl('text', { x: 12, y: y + 19, fill: '#0D253D', 'font-size': 12.5, 'font-weight': 600 }, String(ds.label || ds.id)));
      svg.appendChild(svgEl('text', { x: 12, y: y + 36, fill: '#5B718B', 'font-size': 10.5 }, trunc(ds.note || ('Σ=' + total), 32)));
      let cx = labelW, lx = labelW, ly = y + 45;
      arr(ds.segments).forEach(function (sg) {
        const key = String(sg.key || sg.label || sg.name || sg.status || ''), cnt = Math.max(0, Number(sg.count) || 0);
        const fill = sg.color || colors[key] || '#5B718B';
        const disp = legendMap[key] || key;
        if (cnt > 0) {
          const w = (cnt / total) * barW;
          svg.appendChild(addTitle(svgEl('rect', { x: cx.toFixed(1), y: y + 4, width: Math.max(1.5, w).toFixed(1), height: barH, fill: fill, stroke: '#FFFFFF', 'stroke-width': 1 }), ds.label + ' · ' + disp + ': ' + cnt + '/' + total + ' (' + ((cnt / total) * 100).toFixed(1) + '%)'));
          if (w >= 46) svg.appendChild(svgEl('text', { x: cx + w / 2, y: y + 23, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 10.5, 'font-weight': 600 }, cnt + ' (' + Math.round((cnt / total) * 100) + '%)'));
          cx += w;
        }
        const lt = disp + ' ' + cnt;
        const stepW = Math.max(106, lt.length * 8.0 + 18);
        if (lx > labelW && lx + stepW > W - 8) { lx = labelW; ly += 18; }
        svg.appendChild(svgEl('rect', { x: lx, y: ly, width: 9, height: 9, rx: 2, fill: fill }));
        svg.appendChild(svgEl('text', { x: lx + 13, y: ly + 8, fill: '#3B526B', 'font-size': 10 }, lt));
        lx += stepW;
      });
      svg.appendChild(svgEl('text', { x: labelW + barW + 10, y: y + 23, fill: '#0D253D', 'font-size': 11.5, 'font-weight': 700 }, 'Σ=' + total));
    });
    container.appendChild(h('div', { className: 'svg-host' }, [svg]));
  }

  function renderP07(hostEl, archData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = archData || {}, conv = data.p07_convergence || {}, sum = data.summary || {};
    const ps = sum.priority_split || { P0: 69, P1: 36, P2: 3 };
    const p2s = conv.p2s_mapping_stats || { with_p_rows: 90, candidate: 13, supporting: 57, context: 20, none: 18 };
    hostEl.appendChild(h('div', { className: 'kpi-strip' }, [
      kpiTile('六个历史来源仓 (D-61)', (conv.six_repos || []).length || 6, '含 P 仓 ' + p2s.with_p_rows + ' 行引用'),
      kpiTile('跨仓冲突裁决', (conv.conflicts_8 || []).length || 8, 'CON-01 至 CON-08'),
      kpiTile('标准规划能力总量', sum.capabilities_count || 108, (sum.domains_count || 10) + ' 域 · ' + (sum.submodules_count || 36) + ' 子模块'),
      kpiTile('优先级分层', 'P0=' + ps.P0, 'P1=' + ps.P1 + ' · P2=' + ps.P2 + ' · METHOD=0'),
    ]));
    const netCard = cardShell('六个历史仓库能力归口与 8 项跨仓冲突裁决图', '点击左侧仓库、中间冲突网关或右侧十大能力域，看清历史资产如何收敛为 108 项标准能力，并在右侧查看证据边界与上下游关联。', h('span', { className: 'pill pill-info tabular-nums', text: '6 仓 · 8 裁决 · 10 域 · 108 能力' }));
    const stageHost = h('div', { className: 'svg-host' });
    const inspector = h('div', { className: 'inner-slot', style: slotBox('#F3EEFF', '16px', 'display:flex;flex-direction:column;gap:10px;') });
    netCard.appendChild(h('div', { className: 'sankey-layout' }, [h('div', { className: 'sankey-stage' }, [stageHost]), inspector]));
    hostEl.appendChild(netCard);
    buildP07ConvergenceSvg(stageHost, inspector, conv, data, appApi);
    const ladCard = cardShell('能力五级成熟度认证（M0 原始素材 → M1 合规重写 → M2 模拟验证 → M3 官方准入 → M4 实战胜任）', '文献蒸馏素材与早期草案须逐级通过质量关审核，严禁跳过验证直接算作可用覆盖。', h('span', { className: 'pill pill-green mono', text: 'M0 → M4' }));
    buildPromotionLadder(ladCard, conv.promotion_ladder);
    hostEl.appendChild(ladCard);
    const denCard = cardShell('108 项规划能力的三种进度视角（① 历史代码积累厚度 vs ② 跨端代码校验接通率 vs ③ 规范文档完备度）', '三套统计（Σ=108）各自独立口径、绝不跨表相减混比，直接源自六仓审计与跨端代码校验台账。', h('span', { className: 'pill pill-warn mono', text: 'CTM trace_status' }));
    buildThreeDenominatorsSvg(denCard, conv.evidence_denominators_3);
    hostEl.appendChild(denCard);
  }

  function buildP08ErSvg(stageHost, inspector, ont, appApi) {
    const contexts = arr(ont.bounded_contexts), entities = arr(ont.entities_25), relations = arr(ont.er_relations);
    const W = 960, H = 680;
    const boxes = [
      { x: 14, y: 14, w: 460, h: 320, bg: '#EAF1FF', accent: '#1E3A5F' },
      { x: 486, y: 14, w: 460, h: 320, bg: '#F3EEFF', accent: '#533AFD' },
      { x: 14, y: 346, w: 460, h: 320, bg: '#EDFBF3', accent: '#006B47' },
      { x: 486, y: 346, w: 460, h: 320, bg: '#FFF7E6', accent: '#B45309' },
    ];
    const ctxMap = {};
    (contexts.length ? contexts : [{ id: 'CTX-01', title: '租户与配置' }, { id: 'CTX-02', title: '事项与工单' }, { id: 'CTX-03', title: '复核与执行' }, { id: 'CTX-04', title: '胜任与知识' }]).forEach(function (cx, i) {
      ctxMap[String(cx.id)] = { ctx: cx, box: boxes[i % 4], entities: [] };
    });
    const ctxKeys = Object.keys(ctxMap);
    entities.forEach(function (e, i) {
      const cid = String(e.context_id || ctxKeys[Math.min(3, Math.floor((e.num || i + 1) / 7))]);
      (ctxMap[cid] || ctxMap[ctxKeys[i % ctxKeys.length]]).entities.push(e);
    });
    const nodePos = {};
    ctxKeys.forEach(function (cid) {
      const g = ctxMap[cid], b = g.box, list = g.entities, cols = list.length > 6 ? 3 : 2, rows = Math.max(1, Math.ceil(list.length / cols));
      const nw = Math.floor((b.w - 28 - 10 * (cols - 1)) / cols), nh = Math.min(62, Math.floor((b.h - 74 - 12 * (rows - 1)) / rows));
      list.forEach(function (e, idx) {
        nodePos[e.num] = { entity: e, x: b.x + 14 + (idx % cols) * (nw + 10), y: b.y + 58 + Math.floor(idx / cols) * (nh + 12), w: nw, h: nh };
      });
    });

    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '25 个核心业务数据对象与四大业务边界关系图' });
    ctxKeys.forEach(function (cid) {
      const g = ctxMap[cid], b = g.box, cx = g.ctx;
      svg.appendChild(svgEl('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 12, fill: cx.color_bg || b.bg }));
      svg.appendChild(svgEl('rect', { x: b.x + 12, y: b.y + 12, width: 6, height: 32, rx: 3, fill: cx.color_accent || b.accent }));
      svg.appendChild(svgEl('text', { x: b.x + 26, y: b.y + 26, fill: '#0D253D', 'font-size': 12.5, 'font-weight': 700 }, cid + ' · ' + trunc(cx.title || '', 22)));
      svg.appendChild(svgEl('text', { x: b.x + 26, y: b.y + 42, fill: '#3B526B', 'font-size': 10 }, trunc(cx.subtitle || ('实体 ' + g.entities.length + ' 项'), 42)));
      if (cid === 'CTX-01') {
        svg.appendChild(svgEl('rect', { x: b.x + b.w - 166, y: b.y + 14, width: 154, height: 22, rx: 11, fill: '#533AFD' }));
        svg.appendChild(svgEl('text', { x: b.x + b.w - 89, y: b.y + 29, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 9.8, 'font-weight': 600 }, 'D-70: Tenant ≢ Billing'));
      }
    });

    const relRefs = relations.map(function (rel) {
      const sn = rel.source_num !== undefined ? rel.source_num : rel.source;
      const tn = rel.target_num !== undefined ? rel.target_num : rel.target;
      const a = nodePos[sn], b = nodePos[tn];
      if (!a || !b) return null;
      const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2, mx = (ax + bx) / 2, my = (ay + by) / 2;
      const path = svgEl('path', { d: 'M ' + ax.toFixed(1) + ' ' + ay.toFixed(1) + ' L ' + mx.toFixed(1) + ' ' + ay.toFixed(1) + ' L ' + mx.toFixed(1) + ' ' + by.toFixed(1) + ' L ' + bx.toFixed(1) + ' ' + by.toFixed(1), fill: 'none', stroke: '#CBD7E8', 'stroke-width': 1.2 });
      const bg = svgEl('rect', { x: mx - 15, y: my - 8, width: 30, height: 15, rx: 4, fill: '#FFFFFF' });
      const lb = svgEl('text', { x: mx, y: my + 3, 'text-anchor': 'middle', fill: '#3B526B', 'font-size': 9, 'font-weight': 600 }, String(rel.cardinality || '1:N'));
      svg.appendChild(addTitle(path, '#' + sn + ' → #' + tn + ' (' + (rel.cardinality || '') + ') ' + (rel.label || '')));
      svg.appendChild(bg); svg.appendChild(lb);
      return { sn: sn, tn: tn, rel: rel, path: path, bg: bg, lb: lb };
    }).filter(Boolean);

    const nodeRefs = {};
    let selectedNum = entities.find(function (e) { return e.num === 23; }) ? 23 : (entities[0] ? entities[0].num : 1);

    function renderEntityInspector(num) {
      clear(inspector);
      const p = nodePos[num];
      if (!p) return;
      const e = p.entity, isTriad = Boolean(e.is_d60_triad || e.num >= 23), isDec = Boolean(e.is_tenant_decoupled || e.name === 'Tenant');
      const badges = [h('span', { className: 'pill pill-neutral tabular-nums', text: '实体 #' + e.num + ' · ' + (e.context_id || '') })];
      if (isTriad) badges.push(h('span', { className: 'pill pill-green', text: 'D-60 物理分域 · 0002 M2' }));
      if (isDec) badges.push(h('span', { className: 'pill pill-info', text: 'D-70 账务解耦' }));
      inspector.appendChild(h('div', { className: 'inspector-chip-wrap' }, badges));
      inspector.appendChild(h('h4', { className: 'inspector-title mono', text: e.name || '' }));
      inspector.appendChild(h('div', { style: slotBox('#FFFFFF', '8px 12px', 'font-size:12.5px;') }, [h('span', { className: 'muted-note', text: '主键 PK：' }), h('code', { text: String(e.pk || '—') })]));
      const fts = String(e.fields || '').split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (fts.length) inspector.appendChild(h('div', { className: 'inspector-chip-wrap' }, fts.map(function (ft) { return h('span', { className: 'pill pill-neutral mono', text: ft }); })));
      inspector.appendChild(h('div', { style: slotBox(isTriad ? '#BEFFDB' : '#FFFFFF', '10px 12px', 'font-size:12.5px;color:' + (isTriad ? '#003824' : '#0D253D') + ';'), text: String(e.rule || '—') }));
      const conn = relRefs.filter(function (r) { return r.sn === num || r.tn === num; });
      if (conn.length) {
        const wrap = h('div', { className: 'inspector-chip-wrap' });
        conn.forEach(function (r) {
          const other = r.sn === num ? r.tn : r.sn;
          const b = h('button', { type: 'button', className: 'chip-btn mono', text: (r.sn === num ? '→ ' : '← ') + '#' + other + ' ' + (nodePos[other] ? nodePos[other].entity.name : '') + ' (' + (r.rel.cardinality || '1:N') + ')' });
          b.addEventListener('click', function () { selectedNum = other; applySel(other); });
          wrap.appendChild(b);
        });
        inspector.appendChild(h('div', null, [h('div', { className: 'inspector-block-label', text: '关联实体（点击跳转）' }), wrap]));
      }
      inspector.appendChild(lineageBtn(isTriad ? 'D-60' : (isDec ? 'D-70' : e.name), '查看实体血缘 →', 'btn-primary', appApi));
    }

    function applySel(num) {
      relRefs.forEach(function (r) {
        const hit = r.sn === num || r.tn === num;
        r.path.setAttribute('stroke', hit ? '#533AFD' : '#CBD7E8');
        r.path.setAttribute('stroke-width', hit ? '2.4' : '1.1');
        r.bg.setAttribute('fill', hit ? '#533AFD' : '#FFFFFF');
        r.lb.setAttribute('fill', hit ? '#FFFFFF' : '#3B526B');
      });
      Object.keys(nodeRefs).forEach(function (k) {
        nodeRefs[k].setAttribute('stroke', Number(k) === num ? '#533AFD' : '#FFFFFF');
        nodeRefs[k].setAttribute('stroke-width', Number(k) === num ? '3' : '1');
      });
      renderEntityInspector(num);
    }

    entities.forEach(function (e) {
      const p = nodePos[e.num];
      if (!p) return;
      const isTriad = Boolean(e.is_d60_triad || e.num >= 23), isDec = Boolean(e.is_tenant_decoupled || e.name === 'Tenant');
      const g = svgEl('g', { role: 'button', tabindex: '0', 'data-lineage-id': e.name, style: 'cursor:pointer;', 'aria-label': '实体 ' + e.num + ' ' + e.name });
      const rect = svgEl('rect', { x: p.x, y: p.y, width: p.w, height: p.h, rx: 7, fill: isTriad ? '#0D253D' : '#FFFFFF', stroke: '#FFFFFF', 'stroke-width': 1 });
      g.appendChild(rect);
      g.appendChild(svgEl('rect', { x: p.x, y: p.y, width: 5, height: p.h, rx: 2, fill: isTriad ? '#00A86B' : (isDec ? '#533AFD' : '#94A9C7') }));
      g.appendChild(svgEl('text', { x: p.x + 10, y: p.y + 18, fill: isTriad ? '#FFFFFF' : '#0D253D', 'font-size': 10.3, 'font-weight': 700 }, '#' + e.num + ' ' + trunc(e.name, 14)));
      g.appendChild(svgEl('text', { x: p.x + 10, y: p.y + 33, fill: isTriad ? '#BEFFDB' : '#5B718B', 'font-size': 9.2 }, 'PK: ' + trunc(e.pk || '', 15)));
      if ((isTriad || isDec) && p.h >= 48) {
        g.appendChild(svgEl('text', { x: p.x + 10, y: p.y + 46, fill: isTriad ? '#BEFFDB' : '#533AFD', 'font-size': 8.4, 'font-weight': 600 }, isTriad ? 'Store 0002 M2' : 'D-70 解耦'));
      }
      g.addEventListener('click', function (ev) { ev.stopPropagation(); selectedNum = e.num; applySel(e.num); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectedNum = e.num; applySel(e.num); } });
      svg.appendChild(g);
      nodeRefs[e.num] = rect;
    });
    clear(stageHost);
    stageHost.appendChild(svg);
    applySel(selectedNum);
  }

  function buildDualStateMachine(container, dsm, archData, appApi) {
    const sm = archData.state_machine || {};
    const matters = arr(dsm.matter_states_9 && dsm.matter_states_9.length ? dsm.matter_states_9 : sm.canonical_matter_states).filter(function (s) {
      return (typeof s === 'string' ? s : (s.id || s.state)) !== 'legacy_delivery_completed';
    }).slice(0, 9);
    const stages = arr(dsm.case_stages_8 && dsm.case_stages_8.length ? dsm.case_stages_8 : sm.canonical_case_stages).slice(0, 8);
    const exceptions = arr(dsm.exception_states_3 && dsm.exception_states_3.length ? dsm.exception_states_3 : sm.case_exception_states).filter(function (x) {
      return (typeof x === 'string' ? x : (x.id || x.state)) !== 'none';
    });
    const rgList = arr(dsm.replay_gates_7 && dsm.replay_gates_7.length ? dsm.replay_gates_7 : sm.replay_gates);
    const rtList = arr(dsm.runtime_gates_5 && dsm.runtime_gates_5.length ? dsm.runtime_gates_5 : sm.runtime_admission_gates);
    const obsDays = sm.observation_window_default_days || 14;
    const W = 960, H = 312;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '9态经营事项与8阶段经营工单双泳道耦合状态机' });
    const defs = svgEl('defs');
    [['sm-arr', '#533AFD'], ['sm-arr-w', '#D97706']].forEach(function (pair) {
      const mk = svgEl('marker', { id: pair[0], markerWidth: 7, markerHeight: 7, refX: 6, refY: 3.5, orient: 'auto' });
      mk.appendChild(svgEl('path', { d: 'M0,0 L7,3.5 L0,7 Z', fill: pair[1] }));
      defs.appendChild(mk);
    });
    svg.appendChild(defs);
    svg.appendChild(svgEl('rect', { x: 10, y: 12, width: W - 20, height: 108, rx: 12, fill: '#F3EEFF' }));
    svg.appendChild(svgEl('text', { x: 24, y: 34, fill: '#0D253D', 'font-size': 12.5, 'font-weight': 700 }, '上泳道 · 经营事项权威状态机（BusinessMatter · 9 态 · INV-01 唯一结果复核权威）'));
    svg.appendChild(svgEl('rect', { x: 10, y: 170, width: W - 20, height: 130, rx: 12, fill: '#EAF1FF' }));
    svg.appendChild(svgEl('text', { x: 24, y: 192, fill: '#0D253D', 'font-size': 12.5, 'font-weight': 700 }, '下泳道 · 经营工单执行状态机（OperatingCase · 8 阶段 STG-01..STG-08 + 3 异常态）'));
    const caption = h('div', { className: 'inner-slot', style: slotBox('#F6F9FC', '10px 14px', 'margin-top:10px;font-size:12.5px;color:#0D253D;'), text: '点击任意状态或阶段查看耦合说明：STG-07/08 仅触发 delivery_accepted，须经历 ' + obsDays + 'd 观察期并完成 outcome_verified 后方可结案（INV-01）。' });

    const mGap = 6, mW = Math.floor((W - 48 - mGap * Math.max(0, matters.length - 1)) / Math.max(1, matters.length));
    matters.forEach(function (st, i) {
      const id = typeof st === 'string' ? st : (st.id || st.state || ('M' + i)), label = typeof st === 'string' ? st : (st.label || id);
      const x = 24 + i * (mW + mGap), isObs = /observ/i.test(id), isClose = /settled|closed/i.test(id);
      const g = svgEl('g', { style: 'cursor:pointer;', role: 'button', tabindex: '0', 'data-lineage-id': 'INV-01' });
      g.appendChild(svgEl('rect', { x: x, y: 48, width: mW, height: 50, rx: 8, fill: isObs ? '#FFF3D6' : (isClose ? '#BEFFDB' : '#FFFFFF') }));
      g.appendChild(svgEl('text', { x: x + mW / 2, y: 70, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 9.4, 'font-weight': 600 }, trunc(label, 14)));
      g.appendChild(svgEl('text', { x: x + mW / 2, y: 86, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 8.4 }, 'M' + (i + 1)));
      if (i < matters.length - 1) svg.appendChild(svgEl('line', { x1: x + mW, y1: 73, x2: x + mW + mGap, y2: 73, stroke: '#533AFD', 'stroke-width': 1.4, 'marker-end': 'url(#sm-arr)' }));
      g.addEventListener('click', function (ev) {
        ev.stopPropagation();
        caption.textContent = '事项态 ' + id + '：' + (isObs ? '进入 ' + obsDays + 'd 观察期，严禁跳过直接结案。' : (isClose ? '仅在 outcome_verified 后允许结案或带义务结案（INV-01）。' : '遵循双层状态机迁移并保留不可变事件摘要（RG-01/07）。'));
      });
      svg.appendChild(g);
    });

    const sGap = 8, sW = Math.floor((W - 48 - sGap * Math.max(0, stages.length - 1)) / Math.max(1, stages.length));
    stages.forEach(function (sg, i) {
      const id = typeof sg === 'string' ? sg : (sg.id || sg.stage || ('STG-0' + (i + 1))), label = typeof sg === 'string' ? sg : (sg.label || sg.name || id);
      const x = 24 + i * (sW + sGap), isEnd = /07|08/.test(id);
      const g = svgEl('g', { style: 'cursor:pointer;', role: 'button', tabindex: '0', 'data-lineage-id': id });
      g.appendChild(svgEl('rect', { x: x, y: 206, width: sW, height: 48, rx: 8, fill: isEnd ? '#0D253D' : '#FFFFFF' }));
      g.appendChild(svgEl('text', { x: x + sW / 2, y: 226, 'text-anchor': 'middle', fill: isEnd ? '#FFFFFF' : '#0D253D', 'font-size': 10.2, 'font-weight': 700 }, id));
      g.appendChild(svgEl('text', { x: x + sW / 2, y: 242, 'text-anchor': 'middle', fill: isEnd ? '#BEFFDB' : '#5B718B', 'font-size': 8.6 }, trunc(label, 12)));
      if (i < stages.length - 1) svg.appendChild(svgEl('line', { x1: x + sW, y1: 230, x2: x + sW + sGap, y2: 230, stroke: '#533AFD', 'stroke-width': 1.4, 'marker-end': 'url(#sm-arr)' }));
      g.addEventListener('click', function (ev) {
        ev.stopPropagation();
        caption.textContent = '工单阶段 ' + id + '：' + (isEnd ? '仅触发 delivery_accepted → ' + obsDays + 'd 观察期 → outcome_verified 方可结案（INV-01）。' : '与上泳道事项异步解耦，异常可置 waiting / rework_required / frozen。');
      });
      svg.appendChild(g);
    });

    const exLabels = { waiting: '等待外部 · waiting', rework_required: '退回返工 · rework_required', frozen: '异常冻结 · frozen' };
    svg.appendChild(svgEl('text', { x: 24, y: 279, fill: '#3B526B', 'font-size': 10.5, 'font-weight': 600 }, '异常旁路态（3）：'));
    exceptions.slice(0, 3).forEach(function (ex, idx) {
      const exId = typeof ex === 'string' ? ex : (ex.id || ex.state), bx = 132 + idx * 156;
      svg.appendChild(svgEl('rect', { x: bx, y: 264, width: 148, height: 22, rx: 11, fill: exId === 'frozen' ? '#FFE4E6' : '#FFF3D6' }));
      svg.appendChild(svgEl('text', { x: bx + 74, y: 279, 'text-anchor': 'middle', fill: exId === 'frozen' ? '#881337' : '#663C00', 'font-size': 9.5, 'font-weight': 600 }, exLabels[exId] || String(exId)));
    });

    const tx7 = 24 + Math.max(0, stages.length - 2) * (sW + sGap) + sW / 2;
    const tx8 = 24 + Math.max(0, stages.length - 1) * (sW + sGap) + sW / 2;
    const targetX = 24 + Math.min(3, Math.max(0, matters.length - 1)) * (mW + mGap) + mW / 2;
    svg.appendChild(svgEl('path', { d: 'M ' + tx7 + ' 206 L ' + tx7 + ' 148 M ' + tx8 + ' 206 L ' + tx8 + ' 148 L ' + targetX + ' 148 L ' + targetX + ' 102', fill: 'none', stroke: '#D97706', 'stroke-width': 2.2, 'stroke-dasharray': '5,4', 'marker-end': 'url(#sm-arr-w)' }));
    svg.appendChild(svgEl('rect', { x: 446, y: 132, width: 344, height: 26, rx: 13, fill: '#FFF3D6' }));
    svg.appendChild(svgEl('text', { x: 618, y: 149, 'text-anchor': 'middle', fill: '#663C00', 'font-size': 10.3, 'font-weight': 700 }, 'STG-07/08 → delivery_accepted → ' + obsDays + 'd 观察期 → outcome_verified'));

    container.appendChild(h('div', { className: 'svg-host' }, [svg]));
    container.appendChild(caption);
    container.appendChild(h('div', { className: 'dual-grid', style: 'margin-top:14px;margin-bottom:0;' }, [
      h('div', { className: 'inner-slot', style: slotBox('#F3EEFF', '14px') }, [
        h('div', { className: 'inspector-block-label', text: 'RG-01..RG-07 七大回放门禁（点击查血缘）' }),
        h('div', { className: 'inspector-chip-wrap', style: 'margin-top:8px;' }, rgList.map(function (rg) {
          const gid = rg.gate_id || rg.id;
          return lineageBtn(gid, gid + ' · ' + trunc(rg.name || '', 14), 'chip-btn mono', appApi);
        })),
      ]),
      h('div', { className: 'inner-slot', style: slotBox('#EDFBF3', '14px') }, [
        h('div', { className: 'inspector-block-label', text: 'RT-01..RT-05 五大运行时准入门禁（点击查血缘）' }),
        h('div', { className: 'inspector-chip-wrap', style: 'margin-top:8px;' }, rtList.map(function (rt) {
          const gid = rt.gate_id || rt.id;
          return lineageBtn(gid, gid + (rt.legacy_rg_alias ? ' (' + rt.legacy_rg_alias + ')' : '') + ' · ' + trunc(rt.name || '', 12), 'chip-btn mono', appApi);
        })),
      ]),
    ]));
  }

  function renderP08(hostEl, archData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = archData || {}, ont = data.p08_ontology || {};
    const erCard = cardShell('25 个核心业务数据对象与四大业务边界关系图', '深海蓝标出企业实战胜任三表（23 DutySlot / 24 CapabilityCandidate / 25 CompetencyEvidence）与云端商城模拟台账物理分库（D-60 · Store 0002 M2），紫色标出企业组织租户与付款账户解耦（D-70）。', h('div', { className: 'inspector-chip-wrap' }, [h('span', { className: 'pill pill-green', text: '23-25 D-60 物理分库' }), h('span', { className: 'pill pill-info', text: 'D-70 租户与付款解耦' })]));
    const erHost = h('div', { className: 'svg-host' });
    const erInspector = h('div', { className: 'inner-slot', style: slotBox('#F3EEFF', '16px', 'display:flex;flex-direction:column;gap:10px;') });
    erCard.appendChild(h('div', { className: 'sankey-layout' }, [h('div', { className: 'sankey-stage' }, [erHost]), erInspector]));
    hostEl.appendChild(erCard);
    buildP08ErSvg(erHost, erInspector, ont, appApi);
    const smCard = cardShell('业务事项 9 步流转与执行工单 8 步追踪（含防并发冲突锁 #WO-* 与 7 道历史回放校验 RG-01..07）', '工单交货验收（STG-07/08）不等于业务目标达标，必须经过 14 天效果观察期与结果复核才可结案（INV-01）；同时涵盖 3 种异常状态与 5 道运行准入检查（RT-01..05）。', h('span', { className: 'pill pill-warn', text: 'INV-01 观察期红线' }));
    buildDualStateMachine(smCard, ont.dual_state_machine || {}, data, appApi);
    hostEl.appendChild(smCard);
  }

  global.SoulArchMacroViews = { renderP07: renderP07, renderP08: renderP08 };
}(window));
