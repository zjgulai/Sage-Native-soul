/* Sage Native AgenticOS 全景深度视图：P02 分层系统屋 & P03 演进路线与锁步发版列车 */
(function (global) {
  'use strict';

  const C = global.SoulPanoramaCharts;
  const svgEl = C.svgEl;
  const h = C.htmlEl;
  const clear = C.clearNode;
  const trunc = C.truncateLabel;
  const resolveHref = function (href, repoPath) {
    return global.SoulPortalLinks ? global.SoulPortalLinks.resolvePortalHref(href, repoPath) : (href || '');
  };

  function normStrings(val) {
    if (!Array.isArray(val)) return [];
    return val.map(function (it) {
      if (typeof it === 'string') return it;
      if (it && typeof it === 'object') {
        return it.id ? (it.id + (it.name || it.title ? ' · ' + (it.name || it.title) : '')) : String(it.name || it.title || it.file || '');
      }
      return String(it);
    }).filter(Boolean);
  }

  function normIds(val, fallback) {
    const arr = Array.isArray(val) ? val : (val ? [val] : []);
    const out = arr.map(function (x) {
      return typeof x === 'string' ? x : (x && (x.id || x.lineage_id || x.file)) || '';
    }).filter(Boolean);
    return out.length ? out : (fallback ? [fallback] : []);
  }

  function renderP02(hostEl, panoData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const house = panoData && panoData.p02_house ? panoData.p02_house : null;
    if (!house) {
      hostEl.appendChild(h('article', { className: 'float-card section-card' }, [
        h('h3', { className: 'card-title', text: 'P02 分层系统屋' }),
        h('p', { className: 'muted-note', text: '当前快照尚未包含 p02_house 数据块，请执行编译器重建。' }),
      ]));
      return;
    }

    const roof = house.roof || {};
    const leftP = house.left_pillar || {};
    const rightP = house.right_pillar || {};
    const floors = Array.isArray(house.floors) ? house.floors : [];
    const foundations = Array.isArray(house.foundations) ? house.foundations : [];

    const parts = [];
    const roofId = roof.id || 'ROOF-CONST';
    parts.push({
      id: roofId, kind: 'roof', tag: roof.badge || '工程宪法屋顶',
      title: roof.title || 'INV-01..12 刚性屋顶', subtitle: '违背即阻断发版的最高架构红线',
      itemsLabel: '十二条不可违背不变量', items: normStrings(roof.invariants),
      contracts: normStrings(roof.contracts), lineageIds: normIds(roof.lineage_id || roof.lineage_ids, 'INV-01'),
      targetRoute: roof.target_route || '#seat-architect/l1', docPath: roof.doc_path || 'CONSTITUTION.md', portalHref: roof.portal_href || '',
    });
    parts.push({
      id: leftP.id || 'PILLAR-SYS', kind: 'pillar', tag: '左侧承重柱',
      title: leftP.title || '系统工程承重柱', subtitle: leftP.subtitle || '门禁、安全、SLA 与运维底座',
      itemsLabel: '核心支撑清单', items: normStrings(leftP.items || leftP.modules),
      contracts: normStrings(leftP.contracts), lineageIds: normIds(leftP.lineage_id || leftP.lineage_ids, leftP.id),
      targetRoute: leftP.target_route || '#seat-architect/l2', docPath: leftP.doc_path || '', portalHref: leftP.portal_href || '',
    });
    parts.push({
      id: rightP.id || 'PILLAR-KNOW', kind: 'pillar', tag: '右侧承重柱',
      title: rightP.title || '知识与治理承重柱', subtitle: rightP.subtitle || '术语、决策、半衰期与三权分离',
      itemsLabel: '核心治理清单', items: normStrings(rightP.items || rightP.modules),
      contracts: normStrings(rightP.contracts), lineageIds: normIds(rightP.lineage_id || rightP.lineage_ids, rightP.id),
      targetRoute: rightP.target_route || '#seat-architect/l3', docPath: rightP.doc_path || '', portalHref: rightP.portal_href || '',
    });
    floors.forEach(function (fl, i) {
      parts.push({
        id: fl.id || ('FLOOR-' + (4 - i) + 'F'), kind: 'floor', idx: i,
        tag: fl.arch_layer || ((4 - i) + 'F'), title: fl.title || '', subtitle: fl.subtitle || '',
        itemsLabel: '本层核心模块与能力', items: normStrings(fl.modules || fl.items),
        contracts: normStrings(fl.contracts), lineageIds: normIds(fl.lineage_ids || fl.lineage_id, fl.id),
        targetRoute: fl.target_route || '#seat-pm/l2', docPath: fl.doc_path || '', portalHref: fl.portal_href || '',
      });
    });
    foundations.forEach(function (fd, i) {
      parts.push({
        id: fd.id || ('FOUND-B' + (i + 1)), kind: 'foundation', idx: i,
        tag: fd.arch_layer || fd.layer || ('B' + (i + 1)), title: fd.title || '', subtitle: fd.subtitle || '',
        itemsLabel: '地基供给资产', items: normStrings(fd.items || fd.modules),
        contracts: normStrings(fd.contracts), lineageIds: normIds(fd.lineage_ids || fd.lineage_id, fd.id),
        targetRoute: fd.target_route || (i === 0 ? '#seat-pm/l3' : '#seat-architect/l1'), docPath: fd.doc_path || '', portalHref: fd.portal_href || '',
      });
    });

    const card = h('article', { className: 'float-card section-card', 'aria-labelledby': 'p02-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h2', { id: 'p02-heading', className: 'card-title', text: 'P02 · Sage Native AgenticOS 分层系统屋（L0 地基 → INV 屋顶）' }),
        h('p', { className: 'card-desc', text: '点击屋顶、左右承重柱、4F–1F 楼面或 B1/B2 双层地基，高亮构件并在右侧检查面板一键跳转对应席位。' }),
      ]),
      h('span', { className: 'pill pill-info', text: '原生 SVG · ' + parts.length + ' 构件' }),
    ]));

    const stage = h('div', { className: 'svg-stage', 'aria-label': '分层系统屋 SVG 画布' });
    const inspector = h('aside', { className: 'inner-slot house-inspector', 'aria-live': 'polite', 'aria-label': '系统屋构件明细面板' });
    const W = 760; const H = 500;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Sage 分层系统屋架构图' });
    const shapeMap = {};

    function registerPart(part, g, shape) {
      shapeMap[part.id] = { g: g, shape: shape, part: part };
      g.addEventListener('click', function () { selectPart(part.id); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectPart(part.id); }
      });
      svg.appendChild(g);
    }

    // 屋顶（深海蓝 #0D253D 梯形/山墙屋顶）
    const roofPart = parts[0];
    const roofG = svgEl('g', { class: 'house-part', role: 'button', tabindex: '0', 'aria-label': roofPart.title });
    const roofPoly = svgEl('polygon', { points: '380,14 696,118 64,118', fill: '#0D253D', stroke: '#FFFFFF', 'stroke-width': 2 });
    roofG.appendChild(roofPoly);
    roofG.appendChild(svgEl('text', { x: 380, y: 66, 'text-anchor': 'middle', fill: '#BEFFDB', 'font-size': 11.5, 'font-weight': 600 }, trunc(roofPart.tag, 26)));
    roofG.appendChild(svgEl('text', { x: 380, y: 90, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 16, 'font-weight': 600 }, trunc(roofPart.title, 26)));
    const invCount = roofPart.items.length || 12;
    for (let i = 0; i < Math.min(12, invCount); i += 1) {
      const ix = 178 + i * 34;
      roofG.appendChild(svgEl('rect', { x: ix, y: 100, width: 28, height: 12, rx: 4, fill: '#1C3A5B' }));
      roofG.appendChild(svgEl('text', { x: ix + 14, y: 109.5, 'text-anchor': 'middle', fill: '#D2E4FF', 'font-size': 8.2, 'font-weight': 600 }, (i < 9 ? '0' : '') + (i + 1)));
    }
    registerPart(roofPart, roofG, roofPoly);

    // 左承重柱 PILLAR-SYS
    const lp = parts[1];
    const lpG = svgEl('g', { class: 'house-part', role: 'button', tabindex: '0', 'aria-label': lp.title });
    const lpRect = svgEl('rect', { x: 74, y: 130, width: 118, height: 246, rx: 10, fill: '#24416A', stroke: '#FFFFFF', 'stroke-width': 2 });
    lpG.appendChild(lpRect);
    lpG.appendChild(svgEl('text', { x: 133, y: 158, 'text-anchor': 'middle', fill: '#D2E4FF', 'font-size': 10.5, 'font-weight': 600 }, trunc(lp.id, 14)));
    lpG.appendChild(svgEl('text', { x: 133, y: 184, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 13.5, 'font-weight': 600 }, trunc(lp.title, 10)));
    lpG.appendChild(svgEl('text', { x: 133, y: 206, 'text-anchor': 'middle', fill: '#C7DCFF', 'font-size': 10 }, trunc(lp.subtitle, 12)));
    lp.items.slice(0, 5).forEach(function (it, idx) {
      lpG.appendChild(svgEl('rect', { x: 86, y: 224 + idx * 28, width: 94, height: 21, rx: 5, fill: '#1A3152' }));
      lpG.appendChild(svgEl('text', { x: 133, y: 238 + idx * 28, 'text-anchor': 'middle', fill: '#EAF1FF', 'font-size': 9.8 }, trunc(it, 11)));
    });
    registerPart(lp, lpG, lpRect);

    // 右承重柱 PILLAR-KNOW
    const rp = parts[2];
    const rpG = svgEl('g', { class: 'house-part', role: 'button', tabindex: '0', 'aria-label': rp.title });
    const rpRect = svgEl('rect', { x: 568, y: 130, width: 118, height: 246, rx: 10, fill: '#006B47', stroke: '#FFFFFF', 'stroke-width': 2 });
    rpG.appendChild(rpRect);
    rpG.appendChild(svgEl('text', { x: 627, y: 158, 'text-anchor': 'middle', fill: '#BEFFDB', 'font-size': 10.5, 'font-weight': 600 }, trunc(rp.id, 14)));
    rpG.appendChild(svgEl('text', { x: 627, y: 184, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 13.5, 'font-weight': 600 }, trunc(rp.title, 10)));
    rpG.appendChild(svgEl('text', { x: 627, y: 206, 'text-anchor': 'middle', fill: '#DDFBE9', 'font-size': 10 }, trunc(rp.subtitle, 12)));
    rp.items.slice(0, 5).forEach(function (it, idx) {
      rpG.appendChild(svgEl('rect', { x: 580, y: 224 + idx * 28, width: 94, height: 21, rx: 5, fill: '#005136' }));
      rpG.appendChild(svgEl('text', { x: 627, y: 238 + idx * 28, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 9.8 }, trunc(it, 11)));
    });
    registerPart(rp, rpG, rpRect);

    // 中间 4 层楼面（4F -> 3F -> 2F -> 1F）
    const floorColors = [
      { bg: '#F3EEFF', tag: '#533AFD', tagInk: '#FFFFFF' },
      { bg: '#EAF1FF', tag: '#24416A', tagInk: '#FFFFFF' },
      { bg: '#E3ECFF', tag: '#0D253D', tagInk: '#FFFFFF' },
      { bg: '#E6F9EE', tag: '#006B47', tagInk: '#FFFFFF' },
    ];
    const floorParts = parts.filter(function (p) { return p.kind === 'floor'; });
    floorParts.forEach(function (fp, i) {
      const pal = floorColors[i % floorColors.length];
      const y = 130 + i * 64;
      const g = svgEl('g', { class: 'house-part', role: 'button', tabindex: '0', 'aria-label': fp.tag + ' ' + fp.title });
      const rect = svgEl('rect', { x: 204, y: y, width: 352, height: 54, rx: 9, fill: pal.bg, stroke: '#FFFFFF', 'stroke-width': 2 });
      g.appendChild(rect);
      g.appendChild(svgEl('rect', { x: 214, y: y + 11, width: 52, height: 32, rx: 7, fill: pal.tag }));
      g.appendChild(svgEl('text', { x: 240, y: y + 31.5, 'text-anchor': 'middle', fill: pal.tagInk, 'font-size': 12.5, 'font-weight': 700 }, trunc(fp.id, 6)));
      g.appendChild(svgEl('text', { x: 278, y: y + 25, fill: '#0D253D', 'font-size': 13.5, 'font-weight': 600 }, trunc(fp.title, 22)));
      g.appendChild(svgEl('text', { x: 278, y: y + 43, fill: '#3B526B', 'font-size': 10.8 }, trunc(fp.subtitle || fp.items.join(' · '), 30)));
      registerPart(fp, g, rect);
    });

    // 双层地基（B1 L1 / B2 L0）
    const foundColors = ['#1E3A5F', '#0D253D'];
    const foundParts = parts.filter(function (p) { return p.kind === 'foundation'; });
    foundParts.forEach(function (fd, i) {
      const y = 390 + i * 50;
      const g = svgEl('g', { class: 'house-part', role: 'button', tabindex: '0', 'aria-label': fd.tag + ' ' + fd.title });
      const rect = svgEl('rect', { x: 66, y: y, width: 628, height: 42, rx: 8, fill: foundColors[i % foundColors.length], stroke: '#FFFFFF', 'stroke-width': 2 });
      g.appendChild(rect);
      g.appendChild(svgEl('rect', { x: 78, y: y + 9, width: 72, height: 24, rx: 6, fill: i === 0 ? '#533AFD' : '#006B47' }));
      g.appendChild(svgEl('text', { x: 114, y: y + 25, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 11, 'font-weight': 600 }, trunc(fd.id, 8)));
      g.appendChild(svgEl('text', { x: 166, y: y + 26, fill: '#FFFFFF', 'font-size': 13, 'font-weight': 600 }, trunc(fd.title, 28)));
      g.appendChild(svgEl('text', { x: 680, y: y + 25.5, 'text-anchor': 'end', fill: '#BEFFDB', 'font-size': 10.5 }, trunc(fd.subtitle, 28)));
      registerPart(fd, g, rect);
    });

    function selectPart(partId) {
      const entry = shapeMap[partId];
      if (!entry) return;
      Object.keys(shapeMap).forEach(function (k) {
        const active = k === partId;
        shapeMap[k].shape.setAttribute('stroke', active ? '#533AFD' : '#FFFFFF');
        shapeMap[k].shape.setAttribute('stroke-width', active ? '4' : '2');
        shapeMap[k].g.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const p = entry.part;
      clear(inspector);
      inspector.appendChild(h('div', { className: 'stack-item-head' }, [
        h('span', { className: 'pill pill-neutral mono', text: p.id }),
        h('span', { className: 'pill pill-info', text: p.tag }),
      ]));
      inspector.appendChild(h('h3', { className: 'inspector-title', text: p.title }));
      if (p.subtitle) inspector.appendChild(h('p', { className: 'muted-note', text: p.subtitle }));
      if (p.items.length) {
        inspector.appendChild(h('div', null, [
          h('div', { className: 'inspector-block-label', text: p.itemsLabel + '（' + p.items.length + '）' }),
          h('ul', { className: 'inspector-list' }, p.items.slice(0, 12).map(function (it) { return h('li', { text: it }); })),
        ]));
      }
      if (p.contracts.length) {
        inspector.appendChild(h('div', null, [
          h('div', { className: 'inspector-block-label', text: '关联核心契约' }),
          h('div', { className: 'inspector-chip-wrap' }, p.contracts.map(function (ct) {
            const key = String(ct).split('/').pop().split(' ')[0];
            return h('button', { type: 'button', className: 'pill pill-neutral mono', 'data-lineage-id': key, text: trunc(ct, 32) });
          })),
        ]));
      }
      if (p.lineageIds.length) {
        inspector.appendChild(h('div', null, [
          h('div', { className: 'inspector-block-label', text: '实时血缘入口' }),
          h('div', { className: 'inspector-chip-wrap' }, p.lineageIds.slice(0, 8).map(function (lid) {
            return h('button', { type: 'button', className: 'chip-btn mono', 'data-lineage-id': lid, text: lid });
          })),
        ]));
      }
      const actions = h('div', { className: 'chip-group' });
      const jumpBtn = h('button', { type: 'button', className: 'btn-primary', text: '一键跳往对应席位 →' });
      jumpBtn.addEventListener('click', function () {
        if (appApi && typeof appApi.navigate === 'function') appApi.navigate(p.targetRoute);
      });
      actions.appendChild(jumpBtn);
      const href = resolveHref(p.portalHref, p.docPath);
      if (href) actions.appendChild(h('a', { className: 'btn-secondary', href: href, text: '打开真源 →' }));
      inspector.appendChild(actions);
    }

    stage.appendChild(svg);
    card.appendChild(h('div', { className: 'split-inspector' }, [stage, inspector]));
    hostEl.appendChild(card);
    selectPart(roofPart.id);
  }

  function renderP03(hostEl, panoData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const rm = panoData && panoData.p03_roadmap ? panoData.p03_roadmap : null;
    if (!rm) {
      hostEl.appendChild(h('article', { className: 'float-card section-card' }, [
        h('h3', { className: 'card-title', text: 'P03 演进路线与发版列车' }),
        h('p', { className: 'muted-note', text: '当前快照尚未包含 p03_roadmap 数据块，请执行编译器重建。' }),
      ]));
      return;
    }

    const waves = Array.isArray(rm.waves) ? rm.waves : [];
    const laws = Array.isArray(rm.wave4_iron_laws) ? rm.wave4_iron_laws : [];
    const train = rm.release_train || {};
    const stations = Array.isArray(train.stations) ? train.stations : [];
    const rollbacks = Array.isArray(train.rollback_tiers) ? train.rollback_tiers : [];
    const compat = Array.isArray(rm.compatibility_matrix) ? rm.compatibility_matrix : [];

    // 卡片 1：Wave 1..4 x 三仓泳道矩阵 + Wave 4 五项前置铁律
    const waveCard = h('article', { className: 'float-card section-card', 'aria-labelledby': 'p03-waves-heading' });
    waveCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h2', { id: 'p03-waves-heading', className: 'card-title', text: 'P03 · Wave 1–4 × 三仓演进泳道与 Wave 4 五项前置铁律' }),
        h('p', { className: 'card-desc', text: '分立呈现 Soul、Store、Sanbao 三仓任务范围、商业计费边界与 Wave 4 计费/写穿透解封锁状态。' }),
      ]),
      h('span', { className: 'pill pill-info', text: waves.length + ' 波次 · 5 铁律' }),
    ]));
    const laneGrid = h('div', { className: 'wave-lanes-grid' });
    waves.forEach(function (w) {
      const lanes = w.lanes || {};
      const badgeTxt = String(w.status_badge || w.id || '');
      const badgeCls = /已闭环|冻结|FROZEN|DONE|封版/i.test(badgeTxt) ? 'pill pill-green' : (/解封|锁|LOCK|Wave 4/i.test(w.id + badgeTxt) ? 'pill pill-warn' : 'pill pill-info');
      laneGrid.appendChild(h('div', { className: 'wave-card-row' }, [
        h('div', { className: 'stack-item-head' }, [
          h('strong', { text: (w.id || '') + ' · ' + (w.theme || '') }),
          h('span', { className: badgeCls, text: badgeTxt }),
        ]),
        h('div', { className: 'wave-lane-cols' }, [
          h('div', { className: 'wave-lane-cell' }, [h('div', { className: 'inspector-block-label', text: 'Sage-Native-soul' }), h('div', { text: lanes.soul || '—' })]),
          h('div', { className: 'wave-lane-cell' }, [h('div', { className: 'inspector-block-label', text: 'Sage-2.0 (Store)' }), h('div', { text: lanes.store || '—' })]),
          h('div', { className: 'wave-lane-cell' }, [h('div', { className: 'inspector-block-label', text: 'Sanbao (Sage.app)' }), h('div', { text: lanes.sanbao || '—' })]),
        ]),
        h('div', { className: 'kv-row' }, [
          h('span', { className: 'kv-key', text: '计费与写边界' }),
          h('span', { className: 'kv-val', text: w.billing_write_boundary || '—' }),
        ]),
        w.exit_gates ? h('div', { className: 'muted-note', text: '准出硬门禁：' + (Array.isArray(w.exit_gates) ? w.exit_gates.join(' · ') : String(w.exit_gates)) }) : null,
      ]));
    });
    waveCard.appendChild(laneGrid);

    if (laws.length) {
      waveCard.appendChild(h('div', { className: 'inspector-block-label', style: 'margin-top:16px', text: 'Wave 4 解封五项前置铁律（铁律 1–2 FROZEN 已满足 · 铁律 3–5 LOCKED 持续锁定）' }));
      waveCard.appendChild(h('div', { className: 'iron-law-grid' }, laws.map(function (law, idx) {
        const isFrozen = String(law.status || '').toUpperCase() === 'FROZEN';
        const cardCls = isFrozen ? 'iron-law-card is-frozen' : (idx >= 3 ? 'iron-law-card is-hard-lock' : 'iron-law-card is-locked');
        const pillCls = isFrozen ? 'pill pill-green' : (idx >= 3 ? 'pill pill-danger' : 'pill pill-warn');
        return h('div', { className: cardCls }, [
          h('div', { className: 'stack-item-head' }, [
            h('strong', { className: 'mono', text: '铁律 ' + (law.num || (idx + 1)) }),
            h('span', { className: pillCls, text: law.status_label || law.status || 'LOCKED' }),
          ]),
          h('strong', { text: law.title || '' }),
          h('span', { text: law.summary || '' }),
          law.decision_ref ? h('button', { type: 'button', className: 'chip-btn mono', 'data-lineage-id': String(law.decision_ref).split(' ')[0], text: law.decision_ref }) : null,
        ]);
      })));
    }
    hostEl.appendChild(waveCard);

    // 卡片 2：D-84 五站锁步发版列车 SVG 时序轨道图 + R1..R4 分级回滚表
    const trainCard = h('article', { className: 'float-card section-card', 'aria-labelledby': 'p03-train-heading' });
    trainCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p03-train-heading', className: 'card-title', text: (train.decision_ref || 'D-84') + ' · ' + (train.title || '五站锁步发版列车与 R1–R4 分级回滚') }),
        h('p', { className: 'card-desc', text: '点击任意发版站点查看动作、门禁判据与关联血缘；下方并列 R1–R4 回滚 RTO 矩阵。' }),
      ]),
      h('button', { type: 'button', className: 'chip-btn mono', 'data-lineage-id': train.decision_ref || 'D-84', text: (train.decision_ref || 'D-84') + ' 血缘' }),
    ]));

    if (stations.length) {
      const stage = h('div', { className: 'svg-stage', 'aria-label': 'D-84 发版列车 SVG 时序轨道图' });
      const TW = 920; const TH = 182;
      const svg = svgEl('svg', { viewBox: '0 0 ' + TW + ' ' + TH, role: 'img', 'aria-label': '五站锁步发版列车时序图' });
      const startX = 96; const endX = TW - 96;
      const stepX = stations.length > 1 ? (endX - startX) / (stations.length - 1) : 0;
      const railY = 86;
      svg.appendChild(svgEl('rect', { x: startX, y: railY - 4, width: endX - startX, height: 8, rx: 4, fill: '#D2E4FF' }));
      for (let i = 0; i < stations.length - 1; i += 1) {
        const ax = startX + i * stepX + stepX * 0.5;
        svg.appendChild(svgEl('polygon', { points: (ax - 5) + ',' + (railY - 9) + ' ' + (ax + 7) + ',' + railY + ' ' + (ax - 5) + ',' + (railY + 9), fill: '#533AFD' }));
      }
      const stColors = ['#0D253D', '#533AFD', '#24416A', '#1E3A5F', '#006B47'];
      const stInspector = h('div', { className: 'inner-slot', style: 'margin-top:12px;background:#F3EEFF', 'aria-live': 'polite' });
      const stEls = [];

      function selectStation(idx) {
        const st = stations[idx]; if (!st) return;
        stEls.forEach(function (el, i) {
          const active = i === idx;
          el.rect.setAttribute('stroke', active ? '#533AFD' : '#FFFFFF');
          el.rect.setAttribute('stroke-width', active ? '4' : '2');
          el.g.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        clear(stInspector);
        stInspector.appendChild(h('div', { className: 'stack-item-head' }, [
          h('strong', { text: '第 ' + (idx + 1) + ' 站 · ' + (st.id || '') + ' · ' + (st.title || '') }),
          h('span', { className: 'pill pill-info mono', text: st.repo || '' }),
        ]));
        if (st.summary) stInspector.appendChild(h('p', { className: 'muted-note', style: 'margin-top:6px;color:#0D253D', text: st.summary }));
        stInspector.appendChild(h('div', { className: 'chip-group', style: 'margin-top:10px' }, [
          st.gate ? h('span', { className: 'pill pill-neutral', text: '门禁：' + st.gate }) : null,
          h('button', { type: 'button', className: 'btn-secondary', 'data-lineage-id': st.lineage_id || train.decision_ref || 'D-84', text: '查看站点血缘 →' }),
        ]));
      }

      stations.forEach(function (st, idx) {
        const cx = startX + idx * stepX;
        const g = svgEl('g', { class: 'train-station', role: 'button', tabindex: '0', 'aria-label': (st.id || ('S' + (idx + 1))) + ' ' + (st.title || '') });
        const rect = svgEl('rect', { x: cx - 72, y: 26, width: 144, height: 120, rx: 12, fill: stColors[idx % stColors.length], stroke: '#FFFFFF', 'stroke-width': 2 });
        g.appendChild(rect);
        g.appendChild(svgEl('circle', { cx: cx, cy: 48, r: 12, fill: '#BEFFDB' }));
        g.appendChild(svgEl('text', { x: cx, y: 52.5, 'text-anchor': 'middle', fill: '#003824', 'font-size': 11, 'font-weight': 700 }, String(idx + 1)));
        g.appendChild(svgEl('text', { x: cx, y: 80, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 12.2, 'font-weight': 600 }, trunc(st.title || st.id || '', 12)));
        g.appendChild(svgEl('text', { x: cx, y: 102, 'text-anchor': 'middle', fill: '#D2E4FF', 'font-size': 10 }, trunc(st.repo || '', 16)));
        g.appendChild(svgEl('text', { x: cx, y: 128, 'text-anchor': 'middle', fill: '#BEFFDB', 'font-size': 9.6 }, trunc(st.gate || '', 16)));
        g.addEventListener('click', function () { selectStation(idx); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); selectStation(idx); } });
        svg.appendChild(g); stEls.push({ g: g, rect: rect });
      });
      stage.appendChild(svg); trainCard.appendChild(stage); trainCard.appendChild(stInspector); selectStation(0);
    }

    if (rollbacks.length) {
      trainCard.appendChild(h('div', { className: 'inspector-block-label', style: 'margin-top:16px', text: 'R1–R4 分级回滚与紧急止损矩阵' }));
      const rbRows = rollbacks.map(function (r) {
        return h('tr', null, [
          h('td', { className: 'mono' }, [h('span', { className: 'pill pill-warn', text: r.id || '' })]),
          h('td', { text: r.trigger || '—' }),
          h('td', { text: r.action || '—' }),
          h('td', { className: 'mono tabular-nums', text: r.rto || '—' }),
          h('td', { text: r.invariant || '—' }),
        ]);
      });
      trainCard.appendChild(h('div', { className: 'table-wrap' }, [
        h('table', { className: 'data-table' }, [
          h('thead', null, [h('tr', null, ['层级', '触发判据', '回滚 / 止损动作', 'RTO 目标', '安全不变量'].map(function (t) { return h('th', { text: t }); }))]),
          h('tbody', null, rbRows),
        ]),
      ]));
    }
    hostEl.appendChild(trainCard);

    // 卡片 3：7 项跨端协议兼容矩阵表
    const compatCard = h('article', { className: 'float-card section-card', 'aria-labelledby': 'p03-compat-heading' });
    compatCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p03-compat-heading', className: 'card-title', text: '跨端协议兼容矩阵（' + compat.length + ' 项纪元与阻断规则）' }),
        h('p', { className: 'card-desc', text: '覆盖 Legacy 至现行 Epoch v1.4 及显式缺口族 fail-closed 硬阻断判定。' }),
      ]),
      h('button', { type: 'button', className: 'btn-secondary', text: '前往契约注册表 →' }),
    ]));
    compatCard.querySelector('.btn-secondary').addEventListener('click', function () {
      if (appApi && typeof appApi.navigate === 'function') appApi.navigate('rd', 'l2');
    });
    const cpRows = compat.map(function (cm) {
      const verdict = String(cm.verdict || '');
      const vCls = /完全兼容|VERIFIED|PASS/i.test(verdict) ? 'pill pill-green' : (/阻断|禁|FAIL|HARD/i.test(verdict) ? 'pill pill-danger' : 'pill pill-warn');
      return h('tr', null, [
        h('td', { className: 'mono', text: cm.epoch || cm.id || '—' }),
        h('td', { text: cm.store_api || '—' }),
        h('td', { text: cm.desktop_version || '—' }),
        h('td', { text: cm.engine_interfaces || '—' }),
        h('td', null, [h('span', { className: vCls, text: trunc(verdict || '—', 24) })]),
        h('td', { text: cm.fail_closed_rule || '—' }),
      ]);
    });
    compatCard.appendChild(h('div', { className: 'table-wrap' }, [
      h('table', { className: 'data-table' }, [
        h('thead', null, [h('tr', null, ['契约纪元', 'Store API 版本', '桌面版本', '引擎接口族', '兼容判定', 'Fail-Closed 行为'].map(function (t) { return h('th', { text: t }); }))]),
        h('tbody', null, cpRows),
      ]),
    ]));
    hostEl.appendChild(compatCard);
  }

  global.SoulPanoramaDeepViews = { renderP02: renderP02, renderP03: renderP03 };
}(window));
