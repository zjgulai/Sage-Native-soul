/* Sage Native AgenticOS SDP-01 双循环证据织网六视图无侵入挂载器（P01 / P02 / P06 / P09 / P10 / P11） */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const C = global.SoulPanoramaCharts || {};
  const svgEl = C.svgEl || function (tag, attrs, text) {
    const n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, String(attrs[k])); });
    if (text != null) n.textContent = String(text);
    return n;
  };
  const h = C.htmlEl || function (tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k]; else if (k === 'text') n.textContent = String(attrs[k]); else if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const arr = function (v) { return Array.isArray(v) ? v.filter(Boolean) : []; };
  const trunc = function (s, m) { const t = String(s || ''); return t.length <= m ? t : t.slice(0, m - 1) + '…'; };
  const slot = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };

  function removeExisting(hostEl, id) {
    const prev = hostEl && id ? hostEl.querySelector('#' + id) : null;
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
  }

  function lChip(id, label, cls, appApi, extraStyle) {
    const key = String(id || '').trim();
    const btn = h('button', {
      type: 'button', className: cls || 'chip-btn mono', 'data-lineage-id': key, 'data-glossary-key': key,
      text: label || key, style: 'padding:4px 9px;font-size:11.5px;border:none;cursor:pointer;' + (extraStyle || ''),
    });
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(key);
    });
    return btn;
  }

  function openSchemaLink(scPath, label, appApi) {
    const p = String(scPath || '').trim();
    const a = h('a', {
      className: 'btn-secondary',
      href: '#seat-catalog/l3?doc=' + p,
      'data-sdp-schema-doc': p,
      style: 'padding:5px 10px;font-size:12px;text-decoration:none;display:inline-flex;align-items:center;',
      text: label || '在三栏阅读器精读 Schema →',
    });
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (appApi && typeof appApi.openReader === 'function') appApi.openReader(p, '');
      else global.location.hash = '#seat-catalog/l3?doc=' + p;
    });
    return a;
  }

  function renderP01SdpFabric(panoData, appApi) {
    const hostEl = document.getElementById('p01-sdp-fabric-root');
    const dual = panoData && panoData.sdp01_dual_loop ? panoData.sdp01_dual_loop : null;
    if (!hostEl || !dual) return;
    clear(hostEl);

    const slices = arr(dual.artery_slices), vein = dual.vein_loop || {};
    const card = h('article', { id: 'p01-sdp-dual-loop-card', className: 'float-card section-card', 'aria-labelledby': 'p01-sdp-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h2', { id: 'p01-sdp-heading', className: 'card-title', text: 'SDP-01 双循环数据血脉：动脉五类切片供血 × 静脉 M06 复盘回流' }),
        h('p', { className: 'card-desc', text: '动脉端把公域评论、爆款内容、竞品页、广告创意与趋势基准洗净成五类黄金切片供血；静脉端仅在 M13 显式同意与 M06 人工复盘后做有界权重微调，严禁直写正式知识库。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        lChip('SDP-01', 'SDP-01', 'pill pill-info mono', appApi),
        lChip('Epoch 1.5', 'Epoch 1.5', 'pill pill-green mono', appApi),
        lChip('Resolve-or-Collect', 'Resolve-or-Collect', 'pill pill-green mono', appApi),
      ]),
    ]));

    const svg = svgEl('svg', { viewBox: '0 0 960 236', role: 'img', 'aria-label': 'SDP-01 双循环数据血脉动脉五类切片与静脉复盘回流图' });
    svg.appendChild(svgEl('rect', { x: 10, y: 12, width: 940, height: 118, rx: 12, fill: '#F6F9FC' }));
    svg.appendChild(svgEl('text', { x: 24, y: 34, fill: '#0D253D', 'font-size': 12, 'font-weight': 700 }, '动脉供血主干：青铜不出湖 → 白银四闸 (G1..G4) → 黄金五类标准切片'));
    svg.appendChild(svgEl('rect', { x: 746, y: 18, width: 192, height: 22, rx: 11, fill: '#EAF1FF' }));
    svg.appendChild(svgEl('text', { x: 842, y: 33, 'text-anchor': 'middle', fill: '#533AFD', 'font-size': 10.5, 'font-weight': 700 }, 'WR-L0 只读 · 零私有 OAuth'));

    slices.slice(0, 5).forEach(function (sl, idx) {
      const x = 22 + idx * 186;
      const g = svgEl('g', { role: 'button', tabindex: '0', 'data-lineage-id': sl.slice_kind, 'data-glossary-key': sl.slice_kind, style: 'cursor:pointer;' });
      g.appendChild(svgEl('rect', { x: x, y: 48, width: 172, height: 68, rx: 10, fill: '#FFFFFF' }));
      g.appendChild(svgEl('rect', { x: x, y: 48, width: 172, height: 5, rx: 2, fill: idx % 2 === 0 ? '#533AFD' : '#00A86B' }));
      g.appendChild(svgEl('text', { x: x + 10, y: 71, fill: '#0D253D', 'font-size': 11, 'font-weight': 700 }, trunc(sl.slice_kind, 22)));
      g.appendChild(svgEl('text', { x: x + 10, y: 89, fill: '#3B526B', 'font-size': 10.5 }, trunc(sl.zh_name, 13)));
      g.appendChild(svgEl('text', { x: x + 10, y: 105, fill: '#5B718B', 'font-size': 9.5 }, trunc(arr(sl.downstream_workflows).join('/') + ' · ' + (sl.ttl_window || ''), 24)));
      g.addEventListener('click', function (ev) { ev.stopPropagation(); if (appApi && appApi.openLineage) appApi.openLineage(sl.slice_kind); });
      svg.appendChild(g);
    });

    svg.appendChild(svgEl('rect', { x: 10, y: 144, width: 940, height: 80, rx: 12, fill: '#EEF9F4' }));
    svg.appendChild(svgEl('text', { x: 24, y: 166, fill: '#003824', 'font-size': 12, 'font-weight': 700 }, '静脉回流闭环：M06 成果 Tab 2 人工复盘 (≥14天观察窗) × M13 显式同意开关 → Sage-2.0 PG 主账本 → 有界权重校准'));
    [
      ['M06 Tab 2', '人工结论 met/missed', '#FFFFFF', '#003824'],
      ['M13 同意门', 'explicit_opt_in 可撤回', '#FFFFFF', '#003824'],
      ['PG 主账本', 'ledger_persisted_first', '#FFFFFF', '#0D253D'],
      ['有界校准', '[-0.25,+0.25] / 弱归因 ±0.05', '#FFF3D6', '#663C00'],
      ['D-54 红线', '禁直写正式知识库', '#FFE4E6', '#881337'],
    ].forEach(function (vb, i) {
      const bx = 22 + i * 186;
      svg.appendChild(svgEl('rect', { x: bx, y: 176, width: 172, height: 38, rx: 8, fill: vb[2] }));
      svg.appendChild(svgEl('text', { x: bx + 86, y: 192, 'text-anchor': 'middle', fill: vb[3], 'font-size': 10.5, 'font-weight': 700 }, vb[0]));
      svg.appendChild(svgEl('text', { x: bx + 86, y: 207, 'text-anchor': 'middle', fill: vb[3], 'font-size': 9.5 }, vb[1]));
      if (i < 4) {
        const ax = bx + 174;
        svg.appendChild(svgEl('line', { x1: ax, y1: 195, x2: ax + 9, y2: 195, stroke: '#006B47', 'stroke-width': 2 }));
        svg.appendChild(svgEl('polygon', { points: (ax + 11) + ',195 ' + (ax + 6) + ',191 ' + (ax + 6) + ',199', fill: '#006B47' }));
      }
    });

    card.appendChild(h('div', { className: 'svg-stage', 'aria-label': 'SDP-01 双循环数据血脉矢量图' }, [svg]));
    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:12px;' }, [
      h('div', { style: slot('#F6F9FC', '12px 14px') }, [
        h('div', { className: 'inspector-block-label', text: '入站分诊硬边界（WR-L0 只读）' }),
        h('p', { style: 'margin:4px 0 0;font-size:12.5px;color:#0D253D;line-height:1.55;', text: '所有外部信号仅进入 inbox_track_4_signal，强制 auto_create_matter_allowed=false，必须由真人决定是否立项。' }),
      ]),
      h('div', { style: slot('#F6F9FC', '12px 14px') }, [
        h('div', { className: 'inspector-block-label', text: '静脉复盘与主账本纪律' }),
        h('p', { style: 'margin:4px 0 0;font-size:12.5px;color:#0D253D;line-height:1.55;', text: (vein.ledger_anchor || 'Sage-2.0 PG 主账本') + '；观察窗 ≥ ' + String(vein.observation_window_days || 14) + ' 天，禁自动升格正式知识库。' }),
      ]),
      h('div', { style: slot('#EAF1FF', '12px 14px') }, [
        h('div', { className: 'inspector-block-label', text: '核心代号血缘快检' }),
        h('div', { className: 'chip-group', style: 'margin-top:6px;' }, [
          lChip('UntrustedEvidenceBlock', 'UntrustedEvidenceBlock', 'pill pill-info mono', appApi, 'background:#FFFFFF;'),
          lChip('ProvenancePassport', 'ProvenancePassport', 'pill pill-info mono', appApi, 'background:#FFFFFF;'),
          lChip('ReviewSlice', 'ReviewSlice', 'pill pill-green mono', appApi),
        ]),
      ]),
    ]));
    hostEl.appendChild(card);
  }

  function renderP02CrossLayer(hostEl, panoData, appApi) {
    removeExisting(hostEl, 'p02-sdp-cross-layer-card');
    const cl = panoData && panoData.p02_house ? panoData.p02_house.sdp01_cross_layer : null;
    if (!hostEl || !cl) return;

    const card = h('article', { id: 'p02-sdp-cross-layer-card', className: 'float-card section-card', style: 'margin-top:20px;', 'aria-labelledby': 'p02-sdp-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p02-sdp-heading', className: 'card-title', text: '1F 受控数据底座 SDP-01 ➔ 2F 价值流 ➔ 3F 控制面 SVC-06/SVC-08 跨层咬合面板' }),
        h('p', { className: 'card-desc', text: cl.service_cap_rule || '维持 SVC-01..SVC-08 八大控制面服务封顶不变，统一以 SDP-01 承接 1F 受控数据平面。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        lChip('SDP-01', '1F SDP-01', 'pill pill-info mono', appApi),
        lChip('SVC-06', 'SVC-06', 'pill pill-neutral mono', appApi),
        lChip('SVC-08', 'SVC-08', 'pill pill-neutral mono', appApi),
      ]),
    ]));

    const pal = ['#EAF1FF', '#F3EEFF', '#EEF9F4'];
    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;' }, arr(cl.layers).map(function (ly, i) {
      return h('div', { style: slot(pal[i % pal.length], '14px', 'display:flex;flex-direction:column;gap:8px;') }, [
        h('span', { className: 'pill pill-info mono', style: 'background:#0D253D;color:#FFFFFF;border:none;align-self:flex-start;', text: String(ly.floor || '') + ' · ' + String(ly.code || '') }),
        h('strong', { style: 'font-size:14px;color:#0D253D;', text: ly.title || '' }),
        h('p', { style: 'margin:0;font-size:12.5px;color:#3B526B;line-height:1.55;', text: ly.summary || '' }),
        h('div', { className: 'chip-group' }, arr(ly.anchors).map(function (aid) { return lChip(aid, aid, 'pill pill-neutral mono', appApi, 'background:#FFFFFF;'); })),
      ]);
    })));
    card.appendChild(h('div', { style: slot('#FFF3D6', '10px 14px', 'margin-top:12px;color:#663C00;font-size:12.5px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;') }, [
      h('span', { text: '单一账本铁律：' + (cl.single_ledger_rule || '商业扣费账本锁死 Sage-2.0 PostgreSQL。') }),
      h('div', { className: 'chip-group' }, arr(cl.decision_refs).map(function (d) { return lChip(d, d, 'pill pill-neutral mono', appApi, 'background:#FFFFFF;color:#663C00;'); })),
    ]));
    hostEl.appendChild(card);
  }

  function renderP06FreshnessEcon(hostEl, pmData, appApi) {
    removeExisting(hostEl, 'p06-sdp-freshness-card');
    const econ = pmData && pmData.p06_onboarding ? pmData.p06_onboarding.sdp01_freshness_economics : null;
    if (!hostEl || !econ) return;

    const price = Number(econ.credit_price_cny) || 0.10, cap = Number(econ.cost_cap_per_credit_cny) || 0.025;
    const coldVar = Number(econ.cold_variable_cost_per_credit_cny) || 0.020, fixedCost = Number(econ.fixed_verify_cost_per_credit_cny) || 0.004;
    const floorPct = Number(econ.gross_margin_floor_pct) || 75.0, wf = econ.sample_workflow || { id: 'ST-007', credits: 200 };
    const wfCredits = Number(wf.credits) || 200, presets = arr(econ.presets_pct).length ? arr(econ.presets_pct) : [0, 25, 50, 65, 80];
    let hitPct = Number.isFinite(Number(econ.default_hit_rate_pct)) ? Number(econ.default_hit_rate_pct) : 50;

    const card = h('article', { id: 'p06-sdp-freshness-card', className: 'float-card section-card', 'aria-labelledby': 'p06-sdp-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p06-sdp-heading', className: 'card-title', text: 'Resolve-or-Collect 鲜度缓存命中率（0%–80%）对单轮采集成本与毛利率抬升试算条' }),
        h('p', { className: 'card-desc', text: '拖动缓存命中率滑块或切换预设档位，观测 0.10 元/Cr 标价与 <= ¥0.025/Cr 采集成本红线下的单轮成本降幅与 75% 保底毛利安全垫。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        lChip('Resolve-or-Collect', 'Resolve-or-Collect', 'pill pill-info mono', appApi),
        h('span', { className: 'pill pill-danger mono', text: 'LIVE_CHARGE=False' }),
      ]),
    ]));

    const slider = h('input', {
      id: 'p06-sdp-hit-slider', type: 'range', min: String(econ.hit_rate_min_pct || 0), max: String(econ.hit_rate_max_pct || 80),
      step: '5', value: String(hitPct), 'aria-label': '鲜度缓存命中率百分比', style: 'width:100%;accent-color:#533AFD;cursor:pointer;',
    });
    const hitBadge = h('span', { id: 'p06-sdp-hit-val', className: 'pill pill-info mono tabular-nums', text: hitPct + '% 命中率' });
    const presetRow = h('div', { className: 'chip-group' }), presetBtns = [];
    const kpiHost = h('div', { id: 'p06-sdp-econ-readout', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-top:12px;' });
    const barCost = h('div', { style: 'background:#533AFD;height:100%;' }), barMargin = h('div', { style: 'background:#00A86B;height:100%;' });
    const barTrack = h('div', { style: 'height:14px;border-radius:7px;background:#EAF1FF;overflow:hidden;display:flex;margin-top:12px;' }, [barCost, barMargin]);

    function syncReadout() {
      const costPerCr = fixedCost + coldVar * (1 - hitPct / 100), marginPct = ((price - costPerCr) / price) * 100;
      const runCost = wfCredits * costPerCr, savedRun = wfCredits * (fixedCost + coldVar) - runCost;
      hitBadge.textContent = hitPct + '% 命中率';
      slider.value = String(hitPct);
      presetBtns.forEach(function (it) {
        it.btn.className = it.val === hitPct ? 'chip-btn is-active tabular-nums' : 'chip-btn tabular-nums';
        it.btn.setAttribute('aria-pressed', it.val === hitPct ? 'true' : 'false');
      });
      barCost.style.width = Math.min(100, (costPerCr / price) * 100).toFixed(1) + '%';
      barMargin.style.width = Math.max(0, marginPct).toFixed(1) + '%';
      clear(kpiHost);
      [
        ['单 Credit 采集+核验成本', '¥' + costPerCr.toFixed(4) + ' / Cr', '硬顶 <= ¥' + cap.toFixed(3) + '/Cr · 标价 ¥' + price.toFixed(2) + '/Cr', costPerCr <= cap ? '#EEF9F4' : '#FFE4E6'],
        ['实时毛利率（保底 ' + floorPct.toFixed(0) + '%）', marginPct.toFixed(1) + '%', '高于保底红线 +' + (marginPct - floorPct).toFixed(1) + ' pct', '#EEF9F4'],
        [wf.id + ' 单轮成本（' + wfCredits + ' Cr）', '¥' + runCost.toFixed(2), '相比 0% 冷采集节省 ¥' + savedRun.toFixed(2) + ' / 轮', '#F6F9FC'],
        ['单轮标价口径（实扣关闭）', '¥' + (wfCredits * price).toFixed(2), 'STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False', '#FFF3D6'],
      ].forEach(function (it) {
        kpiHost.appendChild(h('div', { style: slot(it[3], '12px 14px') }, [
          h('div', { className: 'muted-note', style: 'font-size:11.5px;', text: it[0] }),
          h('div', { className: 'mono tabular-nums', style: 'font-size:19px;font-weight:700;color:#0D253D;margin:4px 0;', text: it[1] }),
          h('div', { style: 'font-size:11.5px;color:#3B526B;', text: it[2] }),
        ]));
      });
    }

    presets.forEach(function (p) {
      const val = Number(p) || 0;
      const b = h('button', { type: 'button', className: 'chip-btn tabular-nums', 'data-sdp-hit': String(val), style: 'border:none;', text: val + '%' });
      b.addEventListener('click', function () { hitPct = val; syncReadout(); });
      presetBtns.push({ val: val, btn: b });
      presetRow.appendChild(b);
    });
    slider.addEventListener('input', function (ev) { hitPct = Number(ev.target.value) || 0; syncReadout(); });

    card.appendChild(h('div', { style: slot('#F6F9FC', '14px 16px') }, [
      h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('strong', { style: 'font-size:13.5px;color:#0D253D;', text: '鲜度缓存命中率调节（200 同步命中 vs 202 异步受理）' }),
        h('div', { className: 'chip-group' }, [hitBadge, presetRow]),
      ]),
      slider, barTrack, kpiHost,
    ]));
    card.appendChild(h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;' }, [
      h('span', { className: 'pill pill-green', text: 'Wave M-3 300Cr 正式上架：ST-002 / ST-005（8/8 全线就绪）' }),
      lChip('ST-002', 'ST-002', 'pill pill-info mono', appApi),
      lChip('ST-005', 'ST-005', 'pill pill-info mono', appApi),
      lChip('ST-009', 'ST-009 永久 explicit_gap', 'pill pill-warn mono', appApi),
      h('span', { className: 'muted-note', style: 'font-size:12px;', text: econ.low_sample_guard || '' }),
    ]));
    hostEl.appendChild(card);
    syncReadout();
  }

  function renderP09VeinGuard(hostEl, archData, appApi) {
    removeExisting(hostEl, 'p09-sdp-vein-card');
    const vg = archData && archData.p09_governance ? archData.p09_governance.sdp01_vein_guard : null;
    if (!hostEl || !vg) return;

    const bounds = vg.vein_bounds || {};
    const card = h('article', { id: 'p09-sdp-vein-card', className: 'float-card section-card', 'aria-labelledby': 'p09-sdp-vein-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p09-sdp-vein-heading', className: 'card-title', text: 'K5–K8 自动造血源与有界静脉权重回流防护卡' }),
        h('p', { className: 'card-desc', text: '不改四条半衰期衰减基准曲线，叠加 SDP-01 自动造血源半衰期区间硬锁、有界权重校准上限与 D-54 禁直写正式知识库防线。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        lChip('SDP-01', 'SDP-01', 'pill pill-info mono', appApi),
        lChip('D-54', 'D-54 禁直写', 'pill pill-danger mono', appApi),
      ]),
    ]));

    const leftBox = h('div', { style: slot('#F6F9FC', '14px', 'display:flex;flex-direction:column;gap:8px;') }, [
      h('div', { className: 'inspector-block-label', text: 'K5–K8 半衰期区间硬锁' }),
    ].concat(arr(vg.half_life_locks).map(function (lk) {
      return h('div', { style: slot('#FFFFFF', '10px 12px') }, [
        h('div', { className: 'stack-item-head' }, [
          h('strong', { style: 'font-size:13px;color:#0D253D;', text: (lk.tier || '') + ' · ' + (lk.label || '') }),
          h('span', { className: 'pill pill-info mono tabular-nums', text: '[' + arr(lk.range_days).join('–') + ' 天]' }),
        ]),
        h('p', { style: 'margin:5px 0 0;font-size:12px;color:#3B526B;line-height:1.5;', text: lk.rule || '' }),
      ]);
    })));

    const rightBox = h('div', { style: slot('#FFF3D6', '14px', 'color:#663C00;display:flex;flex-direction:column;gap:8px;') }, [
      h('div', { className: 'inspector-block-label', style: 'color:#663C00;', text: '有界静脉权重回流阈值（M06 Tab 2 + M13 显式同意）' }),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill mono tabular-nums', style: 'background:#FFFFFF;color:#0D253D;border:none;', text: '对照归因 delta: [-0.25, +0.25]' }),
        h('span', { className: 'pill mono tabular-nums', style: 'background:#FFFFFF;color:#881337;border:none;', text: 'unattributable: [-0.05, +0.05]' }),
        h('span', { className: 'pill mono tabular-nums', style: 'background:#FFFFFF;color:#003824;border:none;', text: '观察窗 >= ' + String(bounds.observation_window_days || 14) + 'd · human' }),
      ]),
      h('div', { style: slot('#FFFFFF', '10px 12px', 'color:#0D253D;font-size:12px;line-height:1.55;') }, [
        h('div', { text: '复盘入口：' + (bounds.review_surface || 'M06 成果 Tab 2') + ' ｜ 同意入口：' + (bounds.consent_surface || 'M13 账号与设置') }),
        h('div', { style: 'margin-top:4px;font-weight:600;color:#881337;', text: 'ledger_persisted_first=true · prohibited_auto_promotion=true（严禁自动升格入正式知识库）' }),
      ]),
    ]);

    card.appendChild(h('div', { className: 'dual-grid', style: 'margin-bottom:12px;' }, [leftBox, rightBox]));
    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;' }, arr(vg.guardrails).map(function (r) {
      return h('div', { style: slot('#F6F9FC', '10px 12px', 'font-size:12px;color:#0D253D;line-height:1.55;') }, [String(r)]);
    })));
    hostEl.appendChild(card);
  }

  function buildDualTrackBanner(dt, appApi) {
    if (!dt) return null;
    const mounted = arr(dt.mounted_artifacts);
    const south = h('div', { 'data-track': 'cloud_core_loop', style: slot('#EEF9F4', '12px 14px', 'display:flex;flex-direction:column;gap:6px;') }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:12.5px;color:#003824;', text: '南向 cloud_core_loop（云端核心输血闭环）' }),
        h('span', { className: 'pill pill-green mono', text: (dt.cloud_core_wired || '12/12') + ' WIRED' }),
      ]),
      h('p', { style: 'margin:0;font-size:12px;color:#0D253D;line-height:1.5;', text: dt.cloud_detail || '' }),
      h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-info mono', style: 'background:#FFFFFF;', text: 'ST-026..032' })].concat(
        mounted.map(function (c) { return h('span', { className: 'pill pill-green mono', style: 'background:#FFFFFF;', text: c }); })
      )),
    ]);
    const north = h('div', { 'data-track': 'desktop_northbound_track', style: slot('#EAF1FF', '12px 14px', 'display:flex;flex-direction:column;gap:6px;') }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:12.5px;color:#0D253D;', text: '北向 desktop_northbound_track（桌面解耦演进轨）' }),
        h('span', { className: 'pill pill-info mono', text: 'D-84 Epoch 1.4 (44/44) 过渡窗 · ' + (dt.desktop_northbound_wired || '2/2') + ' WIRED · ' + (dt.desktop_track_mode || 'DECOUPLED_CLIENT_TRACK') }),
      ]),
      h('p', { style: 'margin:0;font-size:12px;color:#3B526B;line-height:1.5;', text: dt.desktop_detail || '' }),
    ]);
    return h('div', { 'data-sdp-dual-track': 'true', style: slot('#F6F9FC', '12px 14px', 'margin:12px 0;display:flex;flex-direction:column;gap:10px;') }, [
      h('div', { className: 'stack-item-head' }, [h('strong', { style: 'font-size:13px;color:#0D253D;', text: dt.headline || '' }), lChip('SDP-01', 'SDP-01', 'pill pill-info mono', appApi, 'background:#FFFFFF;')]),
      h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;' }, [south, north]),
    ]);
  }

  function renderP03DualTrack(hostEl, panoData, appApi) {
    removeExisting(hostEl, 'p03-sdp-dual-track-card');
    const dt = panoData && panoData.p03_roadmap ? panoData.p03_roadmap.sdp01_dual_track : null;
    if (!hostEl || !dt) return;
    const card = h('article', { id: 'p03-sdp-dual-track-card', className: 'float-card section-card', style: 'margin-top:16px;', 'aria-labelledby': 'p03-sdp-dual-track-heading' }, [
      h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h3', { id: 'p03-sdp-dual-track-heading', className: 'card-title', text: 'SDP-01 南北向双轨解耦与云端先行激活态' }),
          h('p', { className: 'card-desc', text: '南向云端数据闭环独立达成 12/12 就绪并对齐 Epoch 1.5（48/48）；北向桌面端处于 D-84 Epoch 1.4（44/44）子集过渡窗，零改动直享云端活水与 7 款制品。' }),
        ]),
        h('div', { className: 'chip-group' }, [
          lChip('SDP-01', 'SDP-01', 'pill pill-info mono', appApi),
          h('span', { className: 'pill pill-green mono', text: (dt.cloud_core_wired || '12/12') + ' WIRED' }),
        ]),
      ]),
      buildDualTrackBanner(dt, appApi),
    ]);
    hostEl.appendChild(card);
  }

  function renderP10Zone5Extension(hostEl, rdData, appApi) {
    removeExisting(hostEl, 'p10-sdp-zone5-card');
    const z5 = rdData && rdData.p10_gateway ? rdData.p10_gateway.sdp01_zone5_extension : null;
    if (!hostEl || !z5) return;

    const card = h('article', { id: 'p10-sdp-zone5-card', className: 'float-card section-card', 'aria-labelledby': 'p10-sdp-zone5-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p10-sdp-zone5-heading', className: 'card-title', text: 'Zone 4 egress:3128 单域收敛 ➔ Zone 5 SDP-01 受控数据平面与四道白银净化闸' }),
        h('p', { className: 'card-desc', text: '既有四重信任域拓扑保持 4 区不变；出站采集经 egress:3128 单域收口进入 Zone 5 受控数据平面，过 G1..G4 四道白银闸后仅放行五类黄金切片。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        lChip('SDP-01', 'ZONE-5 · SDP-01', 'pill pill-info mono', appApi),
        lChip('Epoch 1.5', '4 份受锁 Schema', 'pill pill-green mono', appApi),
      ]),
    ]));
    const dtBanner = buildDualTrackBanner(z5.dual_track_status, appApi);
    if (dtBanner) card.appendChild(dtBanner);

    const svg = svgEl('svg', { viewBox: '0 0 980 236', role: 'img', 'aria-label': 'Zone 4 egress 3128 单域收敛到 Zone 5 SDP-01 与四道白银净化闸示意图' });
    svg.appendChild(svgEl('rect', { x: 10, y: 14, width: 170, height: 208, rx: 12, fill: '#EEF3FF' }));
    svg.appendChild(svgEl('rect', { x: 10, y: 14, width: 170, height: 6, rx: 3, fill: '#533AFD' }));
    svg.appendChild(svgEl('text', { x: 22, y: 39, fill: '#533AFD', 'font-size': 11, 'font-weight': 700 }, 'ZONE-4 出站收敛'));
    svg.appendChild(svgEl('rect', { x: 22, y: 54, width: 146, height: 64, rx: 8, fill: '#FFFFFF' }));
    svg.appendChild(svgEl('text', { x: 95, y: 79, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 11.5, 'font-weight': 700 }, 'egress:3128'));
    svg.appendChild(svgEl('text', { x: 95, y: 98, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 9.8 }, '单域白名单 + 3 跳防 SSRF'));
    svg.appendChild(svgEl('rect', { x: 22, y: 132, width: 146, height: 74, rx: 8, fill: '#FFF3D6' }));
    svg.appendChild(svgEl('text', { x: 95, y: 155, 'text-anchor': 'middle', fill: '#663C00', 'font-size': 10.5, 'font-weight': 700 }, '青铜层不出湖'));
    svg.appendChild(svgEl('text', { x: 95, y: 173, 'text-anchor': 'middle', fill: '#663C00', 'font-size': 9.3 }, 'bronze_retained_in_lake'));
    svg.appendChild(svgEl('text', { x: 95, y: 190, 'text-anchor': 'middle', fill: '#881337', 'font-size': 9.3, 'font-weight': 700 }, '零私有店铺 OAuth'));

    svg.appendChild(svgEl('line', { x1: 184, y1: 118, x2: 206, y2: 118, stroke: '#533AFD', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl('polygon', { points: '212,118 203,113 203,123', fill: '#533AFD' }));
    svg.appendChild(svgEl('rect', { x: 214, y: 14, width: 534, height: 208, rx: 12, fill: '#F6F9FC' }));
    svg.appendChild(svgEl('rect', { x: 214, y: 14, width: 534, height: 6, rx: 3, fill: '#00A86B' }));
    svg.appendChild(svgEl('text', { x: 228, y: 39, fill: '#006B47', 'font-size': 11.5, 'font-weight': 700 }, 'ZONE-5 · SDP-01 受控数据平面：白银四道串联净化闸 (G1..G4)'));
    arr(z5.silver_gates).slice(0, 4).forEach(function (gt, i) {
      const gx = 228 + i * 128;
      svg.appendChild(svgEl('rect', { x: gx, y: 54, width: 116, height: 152, rx: 10, fill: '#FFFFFF' }));
      svg.appendChild(svgEl('rect', { x: gx + 8, y: 64, width: 42, height: 20, rx: 6, fill: i === 1 ? '#E11D48' : '#0D253D' }));
      svg.appendChild(svgEl('text', { x: gx + 29, y: 78, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 10.5, 'font-weight': 700 }, gt.id || ('G' + (i + 1))));
      svg.appendChild(svgEl('text', { x: gx + 10, y: 104, fill: '#0D253D', 'font-size': 11, 'font-weight': 700 }, trunc(gt.title || '', 10)));
      svg.appendChild(svgEl('text', { x: gx + 10, y: 126, fill: '#3B526B', 'font-size': 9.5 }, trunc(gt.rule || '', 14)));
      svg.appendChild(svgEl('text', { x: gx + 10, y: 144, fill: '#3B526B', 'font-size': 9.5 }, trunc(String(gt.rule || '').slice(14), 14)));
      svg.appendChild(svgEl('text', { x: gx + 10, y: 192, fill: '#006B47', 'font-size': 9.5, 'font-weight': 700 }, 'const: true'));
      if (i < 3) {
        const ax = gx + 117;
        svg.appendChild(svgEl('line', { x1: ax, y1: 128, x2: ax + 7, y2: 128, stroke: '#00A86B', 'stroke-width': 2 }));
        svg.appendChild(svgEl('polygon', { points: (ax + 10) + ',128 ' + (ax + 5) + ',124 ' + (ax + 5) + ',132', fill: '#00A86B' }));
      }
    });

    svg.appendChild(svgEl('line', { x1: 752, y1: 118, x2: 774, y2: 118, stroke: '#00A86B', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl('polygon', { points: '780,118 771,113 771,123', fill: '#00A86B' }));
    svg.appendChild(svgEl('rect', { x: 782, y: 14, width: 188, height: 208, rx: 12, fill: '#EEF9F4' }));
    svg.appendChild(svgEl('rect', { x: 782, y: 14, width: 188, height: 6, rx: 3, fill: '#006B47' }));
    svg.appendChild(svgEl('text', { x: 796, y: 39, fill: '#003824', 'font-size': 11, 'font-weight': 700 }, '黄金五类标准切片'));
    arr(z5.gold_slices).slice(0, 5).forEach(function (sl, i) {
      const sy = 50 + i * 33;
      const g = svgEl('g', { role: 'button', tabindex: '0', 'data-lineage-id': sl.slice_kind, 'data-glossary-key': sl.slice_kind, style: 'cursor:pointer;' });
      g.appendChild(svgEl('rect', { x: 794, y: sy, width: 164, height: 26, rx: 6, fill: '#FFFFFF' }));
      g.appendChild(svgEl('text', { x: 804, y: sy + 17, fill: '#0D253D', 'font-size': 10, 'font-weight': 600 }, trunc(sl.slice_kind, 22)));
      g.addEventListener('click', function (ev) { ev.stopPropagation(); if (appApi && appApi.openLineage) appApi.openLineage(sl.slice_kind); });
      svg.appendChild(g);
    });

    card.appendChild(h('div', { className: 'svg-stage', 'aria-label': 'Zone 4 到 Zone 5 SDP-01 白银净化闸拓扑图' }, [svg]));
    card.appendChild(h('div', { className: 'inspector-block-label', style: 'margin-top:14px;', text: 'Epoch 1.5 数据底座受锁 Schema 清单（已晋升 docs/contracts/schemas/ · 纳入 48 锁 / 26 份 Schema）' }));
    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;' }, arr(z5.candidate_schemas).map(function (sc) {
      return h('div', { style: slot('#F6F9FC', '11px 13px', 'display:flex;flex-direction:column;gap:6px;') }, [
        h('div', { className: 'stack-item-head' }, [
          lChip(sc.path, trunc(sc.name || sc.path, 30), 'pill pill-info mono', appApi),
          h('span', { className: sc.on_disk ? 'pill pill-green mono' : 'pill pill-warn mono', text: sc.on_disk ? ('v' + (sc.contract_version || '1.5')) : '待落盘' }),
        ]),
        h('strong', { style: 'font-size:12.5px;color:#0D253D;', text: sc.title || '' }),
        h('span', { className: 'muted-note', style: 'font-size:11.5px;line-height:1.45;', text: trunc(sc.description || '', 64) }),
        h('div', { style: 'margin-top:auto;padding-top:4px;' }, [openSchemaLink(sc.path, '在三栏阅读器精读 Schema →', appApi)]),
      ]);
    })));
    hostEl.appendChild(card);
  }

  function renderP11Fabric(hostEl, rdData, appApi) {
    removeExisting(hostEl, 'p11-sdp-fabric-card');
    const p11Lin = (rdData && rdData.p11_lineage) || {};
    const schemas = arr(p11Lin.sdp01_candidate_schemas).length
      ? arr(p11Lin.sdp01_candidate_schemas)
      : arr(rdData && rdData.p10_gateway && rdData.p10_gateway.sdp01_zone5_extension && rdData.p10_gateway.sdp01_zone5_extension.candidate_schemas);
    const conn = p11Lin.connector_spec || {};
    if (!hostEl || !schemas.length) return;

    const card = h('article', { id: 'p11-sdp-fabric-card', className: 'float-card section-card', 'aria-labelledby': 'p11-sdp-fabric-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p11-sdp-fabric-heading', className: 'card-title', text: 'Epoch 1.5 数据底座四大受锁机器契约与只读连接器规范卡' }),
        h('p', { className: 'card-desc', text: '集中呈现 SDP-01 已晋升入锁的四份机器契约元数据、SHA-256 指纹与只读扩展桶连接器映射；点击即可直达三栏阅读器精读原文，既有 44 份受锁契约保持零字节改动（总计 48 份受锁契约 / 26 份 Schema）。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-green', text: p11Lin.status_badge || '云端闭环 12/12 就绪 (ST-026..032) · Epoch 1.5 (48/48) · Sanbao 44/44 过渡窗' }),
        lChip('SDP-01', 'SDP-01', 'pill pill-info mono', appApi),
        openSchemaLink('docs/specs/sage-data-substrate-evidence-fabric-v1.md', '精读 SDP-01 规范 →', appApi),
      ]),
    ]));
    const p11Banner = buildDualTrackBanner(p11Lin.dual_track_status, appApi);
    if (p11Banner) card.appendChild(p11Banner);

    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;' }, schemas.map(function (sc) {
      const shapeTxt = sc.property_count
        ? ('属性 ' + sc.property_count + ' · 必填 ' + sc.required_count)
        : ('oneOf ' + (sc.one_of_count || 4) + ' 分支');
      return h('div', { style: slot('#F6F9FC', '13px 14px', 'display:flex;flex-direction:column;gap:8px;') }, [
        h('div', { className: 'stack-item-head' }, [
          lChip(sc.path, sc.name || sc.path, 'pill pill-info mono', appApi),
          h('span', { className: 'pill pill-green mono', text: 'Epoch 1.5 已入锁' }),
        ]),
        h('strong', { style: 'font-size:13.5px;color:#0D253D;', text: sc.title || '' }),
        sc.schema_id ? h('div', { className: 'muted-note mono', style: 'font-size:11.5px;word-break:break-all;', text: sc.schema_id }) : null,
        h('div', { className: 'chip-group' }, [
          h('span', { className: 'pill pill-neutral mono tabular-nums', style: 'background:#FFFFFF;', text: shapeTxt }), h('span', { className: 'pill pill-neutral mono tabular-nums', style: 'background:#FFFFFF;', text: '$defs ' + (sc.defs_count || 0) }),
          h('span', { className: 'pill pill-neutral mono tabular-nums', style: 'background:#FFFFFF;', text: (sc.size_bytes || 0) + ' B' }), h('span', { className: 'pill pill-neutral mono tabular-nums', style: 'background:#FFFFFF;', text: 'sha256 ' + (sc.sha256_16 || sc.sha256_short || '') }),
        ]),
        h('div', { style: 'margin-top:auto;padding-top:4px;' }, [openSchemaLink(sc.path, '在三栏阅读器精读 Schema →', appApi)]),
      ]);
    })));

    const bktRaw = String(conn.bucket || '扩展'), bktTxt = bktRaw.indexOf('桶') >= 0 ? bktRaw : (bktRaw + ' 桶');
    const connRefs = ['D06-11', 'D06-04', 'D02-01', 'AGT-006', 'AGT-046', 'AGT-047', 'M06', 'M13'];
    arr(conn.lineage_refs).forEach(function (r) { if (connRefs.indexOf(r) < 0) connRefs.push(r); });
    const stdConns = arr(p11Lin.standard_connectors_5), stdKpacks = arr(p11Lin.standard_knowledge_packs_2);
    card.appendChild(h('div', { style: slot('#F6F9FC', '12px 14px', 'margin-top:12px;display:flex;flex-direction:column;gap:8px;') }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:13px;color:#0D253D;', text: '只读扩展桶连接器映射（svc-collector-v1 · 5 款标准连接器）' }),
        h('span', { className: 'pill pill-green mono', text: conn.half_life_summary || 'K5/K6 [90,180]d · K7/K8 [60,90]d' }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-info mono', text: conn.id || conn.service_id || 'svc-collector-v1' }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: conn.kind || conn.capability_type || 'tool_service' }),
        h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;', text: bktTxt }), h('span', { className: 'pill pill-green mono', text: conn.mode || conn.access_mode || 'read_only' }),
        h('span', { className: 'pill pill-warn mono', text: 'automation_slot=' + String(conn.automation_slot === true) }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: conn.route || conn.endpoint_pattern || '/internal/connectors/<slug>' }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: conn.descriptor || conn.manifest_file || 'connector-descriptor.json' }),
      ]),
      stdConns.length ? h('div', { id: 'p11-sdp-connectors-5', className: 'chip-group' }, stdConns.map(function (c) {
        return lChip(c.slug, (c.store_ticket_code ? c.store_ticket_code + ' · ' : '') + c.slug + ' · ' + (c.knowledge_tier || '') + ' ' + String(c.half_life_days || '') + 'd', 'pill pill-info mono', appApi, 'background:#FFFFFF;');
      })) : null,
      h('div', { className: 'chip-group' }, connRefs.map(function (id) {
        return lChip(id, id, 'pill pill-neutral mono', appApi, 'background:#FFFFFF;');
      })),
    ]));
    if (stdKpacks.length) {
      card.appendChild(h('div', { id: 'p11-sdp-knowledge-packs-2', style: slot('#EEF9F4', '12px 14px', 'margin-top:10px;display:flex;flex-direction:column;gap:8px;') }, [
        h('div', { className: 'stack-item-head' }, [
          h('strong', { style: 'font-size:13px;color:#003824;', text: 'Sanbao M04 知识中心基准知识包（sage-pack-v1 · 2 款签名只读包）' }),
          h('span', { className: 'pill pill-green mono', text: 'signed_sagepack_archive · K5/K6 135d' }),
        ]),
        h('div', { className: 'chip-group' }, [
          h('span', { className: 'pill pill-info mono', text: 'sage-pack-v1' }), h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: 'knowledge_base' }),
          h('span', { className: 'pill pill-neutral', style: 'background:#FFFFFF;', text: '知识中心 桶' }), h('span', { className: 'pill pill-green mono', text: 'read_only' }),
          h('span', { className: 'pill pill-warn mono', text: 'automation_slot=false' }), h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: 'candidate_pool_only' }),
        ]),
        h('div', { className: 'chip-group' }, stdKpacks.map(function (kp) {
          return lChip(kp.slug, (kp.store_ticket_code ? kp.store_ticket_code + ' · ' : '') + kp.slug + ' · ' + (kp.seat_id || '') + ' · ' + (kp.knowledge_tier || '') + ' ' + String(kp.half_life_days || '') + 'd', 'pill pill-green mono', appApi, 'background:#FFFFFF;');
        })),
      ]));
    }
    hostEl.appendChild(card);
  }

  function wrapMethod(nsName, fnName, afterFn) {
    const mod = global[nsName];
    if (!mod || typeof mod[fnName] !== 'function' || mod[fnName]._sdpWrapped) return;
    const orig = mod[fnName];
    const wrapped = function (hostEl, data, appApi) {
      const res = orig.apply(this, arguments);
      try { afterFn(hostEl, data, appApi); } catch (_err) { /* keep base view intact */ }
      return res;
    };
    wrapped._sdpWrapped = true;
    mod[fnName] = wrapped;
  }

  wrapMethod('SoulBusinessLoopViews', 'renderP01Loop', function (_h, data, appApi) { renderP01SdpFabric(data, appApi); });
  wrapMethod('SoulPanoramaDeepViews', 'renderP02', renderP02CrossLayer);
  wrapMethod('SoulPanoramaDeepViews', 'renderP03', renderP03DualTrack);
  wrapMethod('SoulPmMicroViews', 'renderP06', renderP06FreshnessEcon);
  wrapMethod('SoulArchMicroViews', 'renderP09', renderP09VeinGuard);
  wrapMethod('SoulRdMacroViews', 'renderP10', renderP10Zone5Extension);

  global.SoulSdpFabricViews = {
    renderP01SdpFabric: renderP01SdpFabric, renderP02CrossLayer: renderP02CrossLayer, renderP03DualTrack: renderP03DualTrack,
    renderP06FreshnessEcon: renderP06FreshnessEcon, renderP09VeinGuard: renderP09VeinGuard,
    renderP10Zone5Extension: renderP10Zone5Extension, renderP11Fabric: renderP11Fabric,
  };
}(window));
