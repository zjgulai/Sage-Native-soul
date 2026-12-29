/* Sage Native AgenticOS 产品经理台 L3：P06 上架五步流水线、41 条工作流改造进度、毛利试算器、定价与十条红线 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const charts = global.SoulPanoramaCharts || {};

  const WORKFLOW_CANON = {
    'ST-001': { zh: '工业级内容审核', price: '10 Credits/图' },
    'ST-002': { zh: '商品分镜', price: '300 Credits/次' },
    'ST-003': { zh: '外部数据采集', price: '20 Credits/次' },
    'ST-004': { zh: '广告诊断', price: '200 Credits/次' },
    'ST-005': { zh: '爆款复刻', price: '300 Credits/次' },
    'ST-006': { zh: '用户情绪分析', price: '200 Credits/次' },
    'ST-007': { zh: 'VOC 机会点洞察', price: '200 Credits/次' },
    'ST-008': { zh: 'VOC NPS 测算', price: '150 Credits/次' },
    'ST-009': { zh: '跨站定价复盘', price: 'explicit_gap 永久禁签' },
  };

  function svgEl(tag, attrs, text) {
    if (typeof charts.svgEl === 'function') return charts.svgEl(tag, attrs, text);
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function h(tag, attrs, children) {
    if (typeof charts.htmlEl === 'function') return charts.htmlEl(tag, attrs, children);
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'text') node.textContent = String(attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  function clear(node) {
    if (typeof charts.clearNode === 'function') { charts.clearNode(node); return; }
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function pickSealBadge(status) {
    if (typeof charts.pickSealBadge === 'function') return charts.pickSealBadge(status);
    return { cls: 'pill pill-neutral', text: String(status || '未标注') };
  }

  function trunc(text, maxChars) {
    if (typeof charts.truncateLabel === 'function') return charts.truncateLabel(text, maxChars);
    const s = String(text || '');
    return s.length <= maxChars ? s : s.slice(0, maxChars - 1) + '…';
  }

  function bindLineage(node, lineageId, appApi) {
    if (!node || !lineageId) return node;
    const id = String(lineageId).trim();
    if (!id) return node;
    node.setAttribute('data-lineage-id', id);
    if (!node.getAttribute('title')) node.setAttribute('title', '查看上下游关联：' + id);
    node.style.cursor = 'pointer';
    node.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(id);
    });
    return node;
  }

  function lineageChip(id, label, cls, appApi) {
    const btn = h('button', {
      type: 'button',
      className: cls || 'chip-btn mono',
      text: label || id,
      style: 'padding:4px 9px;font-size:11.5px;border:none;',
    });
    return bindLineage(btn, id, appApi);
  }

  function cleanList(val) {
    if (Array.isArray(val)) return val.filter(Boolean);
    if (typeof val === 'string' && val.trim()) return val.split(/[、,，;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    return [];
  }

  function fmtCny(val) {
    const num = Number(val) || 0;
    return '¥' + num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderSectionError(hostEl, title, err) {
    if (!hostEl) return;
    hostEl.appendChild(h('div', { className: 'float-card section-card', role: 'alert' }, [
      h('h3', { className: 'card-title', text: title || '模块渲染受阻' }),
      h('p', { className: 'muted-note', text: (err && err.message) ? String(err.message) : '数据格式异常，请稍后刷新。' }),
    ]));
  }

  function renderFactoryFunnel(hostEl, steps, appApi) {
    const card = h('div', { className: 'float-card section-card' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '能力包从素材到商城上架的五步标准流水线' }),
        h('p', { className: 'card-desc', text: '点击每步查看输入、工具命令、交付件与拦截码。' }),
      ]),
      h('span', { className: 'pill pill-info tabular-nums', text: steps.length + ' 道串行关卡' }),
    ]));

    if (!steps.length) {
      card.appendChild(h('p', { className: 'muted-note', text: '当前数据快照暂无五步标准流水线数据。' }));
      hostEl.appendChild(card);
      return;
    }

    const svgHost = h('div', { className: 'svg-host' });
    const inspector = h('div', { style: 'margin-top:12px;background:#F3EEFF;border:none;border-radius:10px;padding:14px 16px;' });
    const W = 900;
    const H = 136;
    const stepW = 166;
    const gap = 10;
    const startX = 15;
    const fills = ['#0D253D', '#24416A', '#3D54A0', '#533AFD', '#006B47'];
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '能力包从素材到商城上架五步标准流水线' });
    const shapes = [];
    let selected = 0;

    function updateInspector(idx) {
      selected = idx;
      const st = steps[idx];
      shapes.forEach(function (item, i) {
        item.poly.setAttribute('stroke', i === idx ? '#BEFFDB' : '#FFFFFF');
        item.poly.setAttribute('stroke-width', i === idx ? '3' : '1.5');
        item.g.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      });
      clear(inspector);
      const codes = cleanList(st.fail_closed_codes);
      inspector.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('strong', { style: 'font-size:15.5px;color:#0D253D;', text: '第 ' + (st.step_num || idx + 1) + ' 步 · ' + (st.title || '') }),
        h('span', { className: 'pill pill-neutral', text: '主责：' + (st.owner || '产品 / 研发') }),
      ]));
      if (st.subtitle) inspector.appendChild(h('p', { className: 'muted-note', style: 'margin-bottom:10px;color:#3B526B;', text: st.subtitle }));
      inspector.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;' }, [
        h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '本步输入' }),
          h('div', { style: 'font-size:12.5px;color:#0D253D;', text: Array.isArray(st.inputs) ? st.inputs.join(' · ') : (st.inputs || '—') }),
        ]),
        h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '必交交付件' }),
          h('div', { style: 'font-size:12.5px;color:#0D253D;', text: Array.isArray(st.deliverables) ? st.deliverables.join(' · ') : (st.deliverables || '—') }),
        ]),
        h('div', { style: 'background:#0D253D;color:#BEFFDB;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11px;font-weight:700;color:#D2E4FF;margin-bottom:4px;', text: '工具命令 / 协议入口' }),
          h('div', { className: 'mono', style: 'font-size:11.5px;word-break:break-all;', text: st.cli_entry || '—' }),
        ]),
      ]));
      if (codes.length) {
        inspector.appendChild(h('div', { style: 'margin-top:10px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#881337;margin-bottom:5px;', text: '不满足时自动退回的拦截码' }),
          h('div', { className: 'chip-group' }, codes.map(function (c) {
            return h('span', { className: 'pill pill-danger mono', text: c });
          })),
        ]));
      }
      if (st.id) {
        inspector.appendChild(h('div', { style: 'margin-top:10px;' }, [lineageChip(st.id, '查看本步关联：' + st.id, 'chip-btn mono', appApi)]));
      }
    }

    steps.forEach(function (st, idx) {
      const x = startX + idx * (stepW + gap);
      const shrinkTop = idx * 5;
      const shrinkBot = (idx + 1) * 5;
      const y0 = 14 + shrinkTop;
      const y1 = 122 - shrinkTop;
      const yn0 = 14 + shrinkBot;
      const yn1 = 122 - shrinkBot;
      const tip = idx < steps.length - 1 ? 14 : 0;
      const indent = idx > 0 ? 12 : 0;
      const pts = [
        x + ',' + y0,
        (x + stepW - tip) + ',' + yn0,
        (x + stepW) + ',' + Math.round((yn0 + yn1) / 2),
        (x + stepW - tip) + ',' + yn1,
        x + ',' + y1,
        (x + indent) + ',' + Math.round((y0 + y1) / 2),
      ].join(' ');

      const g = svgEl('g', { role: 'button', tabindex: '0', style: 'cursor:pointer;', 'aria-label': 'Step ' + (st.step_num || idx + 1) + ' ' + (st.title || '') });
      const poly = svgEl('polygon', { points: pts, fill: fills[idx % fills.length], stroke: '#FFFFFF', 'stroke-width': 1.5 });
      g.appendChild(poly);
      g.appendChild(svgEl('text', { x: x + stepW / 2, y: 48, 'text-anchor': 'middle', fill: '#BEFFDB', 'font-size': 10.5, 'font-weight': 700 }, 'STEP 0' + (st.step_num || idx + 1)));
      g.appendChild(svgEl('text', { x: x + stepW / 2, y: 72, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 13, 'font-weight': 600 }, trunc(st.title || '', 10)));
      g.appendChild(svgEl('text', { x: x + stepW / 2, y: 92, 'text-anchor': 'middle', fill: '#D2E4FF', 'font-size': 10 }, trunc(st.owner || '', 14)));
      g.addEventListener('click', function () { updateInspector(idx); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); updateInspector(idx); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); updateInspector((idx + 1) % steps.length); shapes[(idx + 1) % steps.length].g.focus(); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); updateInspector((idx - 1 + steps.length) % steps.length); shapes[(idx - 1 + steps.length) % steps.length].g.focus(); }
      });
      svg.appendChild(g);
      shapes.push({ g: g, poly: poly });
    });

    svgHost.appendChild(svg);
    card.appendChild(svgHost);
    card.appendChild(inspector);
    hostEl.appendChild(card);
    updateInspector(selected);
  }

  function renderL0WaveBars(hostEl, barsData) {
    const card = h('div', { className: 'float-card section-card' });
    const batches = Array.isArray(barsData.batches) ? barsData.batches : [];
    const total = Number(barsData.total) || batches.reduce(function (a, b) { return a + (Number(b.total) || 0); }, 0) || 41;
    const yamlTotal = Number(barsData.yaml_total) || 32;
    const masTotal = Number(barsData.mas_total) || 9;

    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '41 条原始工作流分批改造进度（32 条流程编排 + 9 条多智能体协作）' }),
        h('p', { className: 'card-desc', text: '点击任意色段查看该批次的流程编排与多智能体配比，以及上线前必须满足的审核条件（内部工具不向卖家开放）。' }),
      ]),
      h('span', { className: 'pill pill-info tabular-nums', text: '共 ' + total + ' 条（' + yamlTotal + ' YAML + ' + masTotal + ' MAS）' }),
    ]));

    if (!batches.length) {
      card.appendChild(h('p', { className: 'muted-note', text: '当前数据快照暂无分批改造进度数据。' }));
      hostEl.appendChild(card);
      return;
    }

    const palette = ['#00A86B', '#533AFD', '#2B4C7E', '#D97706'];
    const svgHost = h('div', { className: 'svg-host' });
    const detailSlot = h('div', { style: 'margin-top:10px;background:#F6F9FC;border:none;border-radius:10px;padding:12px 14px;' });
    const W = 860;
    const H = 92;
    const trackX = 16;
    const trackW = W - 32;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '41 条原始工作流分批改造进度条' });
    const rects = [];
    let cursor = trackX;

    function selectBatch(idx) {
      const b = batches[idx];
      rects.forEach(function (r, i) {
        r.setAttribute('stroke', i === idx ? '#0D253D' : '#FFFFFF');
        r.setAttribute('stroke-width', i === idx ? '3' : '1.5');
      });
      clear(detailSlot);
      const pct = ((Number(b.total) || 0) / total * 100).toFixed(1);
      detailSlot.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:4px;' }, [
        h('strong', { style: 'color:#0D253D;', text: b.label || b.wave || ('批次 ' + (idx + 1)) }),
        h('span', { className: 'pill pill-neutral tabular-nums', text: (b.total || 0) + ' 条 [' + (b.yaml_count || 0) + '+' + (b.mas_count || 0) + '] · ' + pct + '%' }),
      ]));
      detailSlot.appendChild(h('p', { className: 'muted-note', text: b.gate_note || '' }));
    }

    batches.forEach(function (b, idx) {
      const cnt = Number(b.total) || 0;
      const segW = Math.max(36, Math.round((cnt / total) * trackW));
      const actualW = idx === batches.length - 1 ? Math.max(28, (trackX + trackW) - cursor) : segW;
      const rect = svgEl('rect', {
        x: cursor, y: 20, width: actualW, height: 42, rx: 6,
        fill: palette[idx % palette.length], stroke: '#FFFFFF', 'stroke-width': 1.5, style: 'cursor:pointer;',
      });
      rect.addEventListener('click', function () { selectBatch(idx); });
      svg.appendChild(rect);
      svg.appendChild(svgEl('text', {
        x: cursor + actualW / 2, y: 46, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 12.5, 'font-weight': 700, style: 'pointer-events:none;',
      }, String(cnt) + (actualW > 86 ? (' [' + (b.yaml_count || 0) + '+' + (b.mas_count || 0) + ']') : '')));
      svg.appendChild(svgEl('text', {
        x: cursor + actualW / 2, y: 80, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 10.2,
      }, trunc((b.label || b.wave || '').replace(/ ·.*/, ''), Math.max(6, Math.floor(actualW / 12)))));
      rects.push(rect);
      cursor += actualW;
    });

    svgHost.appendChild(svg);
    card.appendChild(svgHost);
    card.appendChild(h('div', { className: 'sankey-legend', style: 'margin-top:10px;' }, batches.map(function (b, idx) {
      return h('button', {
        type: 'button', className: 'legend-item',
        style: 'border:none;background:#F6F9FC;border-radius:9999px;padding:4px 10px;cursor:pointer;font-size:12px;color:#0D253D;',
      }, [
        h('span', { className: 'legend-swatch', style: 'background:' + palette[idx % palette.length] }),
        h('span', { className: 'tabular-nums', text: (b.label || b.wave || '') + '：' + (b.total || 0) + ' [' + (b.yaml_count || 0) + '+' + (b.mas_count || 0) + ']' }),
      ]);
    }).map(function (btn, idx) {
      btn.addEventListener('click', function () { selectBatch(idx); });
      return btn;
    })));
    card.appendChild(detailSlot);
    hostEl.appendChild(card);
    selectBatch(0);
  }

  function renderUnitEconomicsWaterfall(hostEl, ue, sheet, appApi) {
    const sheetMap = {};
    (sheet || []).forEach(function (r) { if (r && r.id) sheetMap[r.id] = r; });

    const faceCny = Number(ue.credit_face_cny) || 0.10;
    const costPerCr = Number(ue.cost_ceiling_per_credit_cny) || 0.025;
    const presetFreqs = Array.isArray(ue.preset_frequencies) && ue.preset_frequencies.length ? ue.preset_frequencies : [1, 10, 30, 100];

    function normItems(rawList, fallbackIds) {
      if (Array.isArray(rawList) && rawList.length) {
        return rawList.map(function (it) {
          const id = it.id || it.workflow_id || '';
          const ref = sheetMap[id] || {};
          const canon = WORKFLOW_CANON[id] || {};
          return {
            id: id,
            zh: it.zh_name || ref.zh_name || canon.zh || id,
            credits: Number(it.credits !== undefined ? it.credits : (it.formal_credits !== undefined ? it.formal_credits : ref.formal_credits)) || 0,
            unit: it.unit || ref.unit || (id === 'ST-001' ? '图' : '次'),
          };
        });
      }
      return fallbackIds.map(function (id) {
        const ref = sheetMap[id] || {};
        const canon = WORKFLOW_CANON[id] || {};
        return {
          id: id, zh: ref.zh_name || canon.zh || id,
          credits: Number(ref.formal_credits) || (id === 'ST-003' ? 20 : id === 'ST-001' ? 10 : id === 'ST-008' ? 150 : 200),
          unit: ref.unit || (id === 'ST-001' ? '图' : '次'),
        };
      });
    }

    const reqItems = normItems(ue.required_chain, ['ST-003', 'ST-006', 'ST-007']);
    const optItems = normItems(ue.supporting_addons, ['ST-008', 'ST-001', 'ST-004']);

    let freq = Number(ue.default_frequency) || 1;
    const selectedOpt = {};

    const card = h('div', { className: 'float-card section-card' });
    const resetBtn = h('button', { type: 'button', className: 'btn-primary', text: '恢复默认试算' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '首条业务链营收、成本上限与 75% 保底毛利互动试算器' }),
        h('p', { className: 'card-desc', text: '滑动调用轮次或勾选辅助流，实时测算标价营收、25% 成本上限与 75% 保底毛利（按 1 Credit = ¥0.10 标价口径）。' }),
      ]),
      resetBtn,
    ]));

    // 控件面板
    const controls = h('div', { className: 'inner-slot', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-bottom:14px;' });
    const freqReadout = h('strong', { className: 'tabular-nums', style: 'color:#533AFD;font-size:15px;', text: freq + ' 轮/月' });
    const slider = h('input', {
      type: 'range', min: '1', max: '100', step: '1', value: String(freq),
      'aria-label': '每月调用轮次', style: 'width:100%;accent-color:#533AFD;cursor:pointer;',
    });
    const presetGroup = h('div', { className: 'chip-group' });
    const freqCol = h('div', { style: 'display:flex;flex-direction:column;gap:8px;' }, [
      h('div', { className: 'stack-item-head' }, [h('span', { style: 'font-size:12.5px;font-weight:700;color:#0D253D;', text: '每月调用轮次' }), freqReadout]),
      slider,
      presetGroup,
    ]);

    const reqCol = h('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
      h('div', { style: 'font-size:12.5px;font-weight:700;color:#003824;', text: '必选核心流（默认计入）' }),
      h('div', { className: 'chip-group' }, reqItems.map(function (it) {
        return lineageChip(it.id, it.id + ' ' + it.zh + ' ' + it.credits + 'Cr/' + it.unit, 'pill pill-green tabular-nums', appApi);
      })),
    ]);

    const optWrap = h('div', { style: 'display:flex;flex-direction:column;gap:6px;' });
    const optChecks = [];
    optItems.forEach(function (it) {
      const cb = h('input', { type: 'checkbox', 'aria-label': '勾选 ' + it.id + ' ' + it.zh, style: 'accent-color:#533AFD;cursor:pointer;' });
      cb.addEventListener('change', function () { selectedOpt[it.id] = cb.checked; redraw(); });
      optChecks.push({ id: it.id, cb: cb });
      optWrap.appendChild(h('label', {
        style: 'display:flex;align-items:center;gap:8px;background:#FFFFFF;border:none;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:12.5px;color:#0D253D;',
      }, [
        cb,
        h('span', { className: 'mono', style: 'font-weight:600;', text: it.id }),
        h('span', { style: 'flex:1;', text: it.zh }),
        h('span', { className: 'tabular-nums pill pill-neutral', text: '+' + it.credits + ' Cr/' + it.unit }),
      ]));
    });
    const optCol = h('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
      h('div', { style: 'font-size:12.5px;font-weight:700;color:#0D253D;', text: '可选勾选辅助流（按单轮叠加）' }),
      optWrap,
    ]);

    controls.appendChild(freqCol);
    controls.appendChild(reqCol);
    controls.appendChild(optCol);
    card.appendChild(controls);

    // 实时 KPI 摘要条 + 瀑布图容器
    const kpiBar = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;' });
    const svgHost = h('div', { className: 'svg-host' });
    card.appendChild(kpiBar);
    card.appendChild(svgHost);
    card.appendChild(h('div', {
      style: 'margin-top:12px;background:#FFF3D6;color:#663C00;border:none;border-radius:10px;padding:10px 14px;font-size:12.5px;',
      text: ue.honest_lock_note || '保护锁提示：工作流按次实扣默认关闭（STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False），本图仅用于营收与毛利试算。',
    }));
    hostEl.appendChild(card);

    function syncPresetChips() {
      presetGroup.querySelectorAll('.chip-btn').forEach(function (el) {
        el.classList.toggle('is-active', Number(el.getAttribute('data-freq')) === freq);
      });
    }

    function redraw() {
      freqReadout.textContent = freq + ' 轮/月';
      slider.value = String(freq);
      syncPresetChips();

      const perRunCredits = reqItems.reduce(function (a, it) { return a + it.credits; }, 0) +
        optItems.reduce(function (a, it) { return a + (selectedOpt[it.id] ? it.credits : 0); }, 0);
      const totalCredits = perRunCredits * freq;
      const revCents = Math.round(totalCredits * Math.round(faceCny * 1000) / 10);
      const costCents = Math.round(totalCredits * (costPerCr * 100));
      const profitCents = revCents - costCents;
      const rev = revCents / 100;
      const cost = costCents / 100;
      const profit = profitCents / 100;
      const marginPct = rev > 0 ? ((profit / rev) * 100).toFixed(1) : '75.0';

      clear(kpiBar);
      [
        ['单轮点数', perRunCredits.toLocaleString('zh-CN') + ' Credits', fmtCny(perRunCredits * faceCny) + ' / 轮'],
        ['月度总点数', totalCredits.toLocaleString('zh-CN') + ' Credits', freq + ' 轮 × ' + perRunCredits + ' Cr'],
        ['总标价营收', fmtCny(rev), '+100% 标价基准', '#533AFD'],
        ['可变成本上限', '-' + fmtCny(cost), '-¥' + costPerCr.toFixed(3) + '/Cr (-25.0%)', '#D97706'],
        ['保底毛利额', fmtCny(profit), '= ' + marginPct + '% 保底毛利', '#006B47'],
      ].forEach(function (t) {
        kpiBar.appendChild(h('div', { style: 'background:#F6F9FC;border:none;border-radius:10px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:600;color:#5B718B;', text: t[0] }),
          h('div', { className: 'tabular-nums', style: 'font-size:19px;font-weight:600;color:' + (t[3] || '#0D253D') + ';margin:2px 0;', text: t[1] }),
          h('div', { style: 'font-size:11px;color:#5B718B;', text: t[2] }),
        ]));
      });

      clear(svgHost);
      const W = 860;
      const H = 290;
      const padL = 86;
      const padR = 40;
      const padT = 36;
      const padB = 54;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const maxVal = Math.max(rev * 1.15, 10);

      function yOf(v) { return padT + plotH - (v / maxVal) * plotH; }

      const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'D-85 首链单位经济瀑布图' });

      // 背景水平参考线（纯色无虚幻渐变）
      for (let t = 0; t <= 4; t += 1) {
        const val = (maxVal * t) / 4;
        const y = yOf(val);
        svg.appendChild(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: t === 0 ? '#0D253D' : '#E2EAF4', 'stroke-width': t === 0 ? 1.5 : 1 }));
        svg.appendChild(svgEl('text', { x: padL - 10, y: y + 4, 'text-anchor': 'end', fill: '#5B718B', 'font-size': 10.5 }, fmtCny(val)));
      }

      const barW = 136;
      const centers = [padL + plotW * 0.2, padL + plotW * 0.5, padL + plotW * 0.8];
      const y0 = yOf(0);
      const yRev = yOf(rev);
      const yProfit = yOf(profit);

      // 连接虚线
      svg.appendChild(svgEl('line', { x1: centers[0] + barW / 2, y1: yRev, x2: centers[1] - barW / 2, y2: yRev, stroke: '#9BB4D1', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }));
      svg.appendChild(svgEl('line', { x1: centers[1] + barW / 2, y1: yProfit, x2: centers[2] - barW / 2, y2: yProfit, stroke: '#9BB4D1', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }));

      const bars = [
        { cx: centers[0], y: yRev, h: Math.max(4, y0 - yRev), fill: '#533AFD', top: '+' + fmtCny(rev), label: '总标价营收', sub: totalCredits.toLocaleString('zh-CN') + ' Credits' },
        { cx: centers[1], y: yRev, h: Math.max(4, yProfit - yRev), fill: '#D97706', top: '-' + fmtCny(cost), label: '可变成本上限', sub: '-¥' + costPerCr.toFixed(3) + '/Cr (-25%)' },
        { cx: centers[2], y: yProfit, h: Math.max(4, y0 - yProfit), fill: '#00A86B', top: fmtCny(profit), label: '保底毛利额', sub: marginPct + '% 保底毛利' },
      ];

      bars.forEach(function (b) {
        svg.appendChild(svgEl('rect', { x: b.cx - barW / 2, y: b.y, width: barW, height: b.h, rx: 8, fill: b.fill }));
        svg.appendChild(svgEl('text', { x: b.cx, y: Math.max(18, b.y - 10), 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 13, 'font-weight': 700 }, b.top));
        svg.appendChild(svgEl('text', { x: b.cx, y: H - 28, 'text-anchor': 'middle', fill: '#0D253D', 'font-size': 12.5, 'font-weight': 600 }, b.label));
        svg.appendChild(svgEl('text', { x: b.cx, y: H - 10, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 10.5 }, b.sub));
      });

      svgHost.appendChild(svg);
    }

    presetFreqs.forEach(function (fVal) {
      const btn = h('button', { type: 'button', className: 'chip-btn tabular-nums', 'data-freq': String(fVal), text: fVal + ' 轮/月' });
      btn.addEventListener('click', function () { freq = Number(fVal); redraw(); });
      presetGroup.appendChild(btn);
    });
    slider.addEventListener('input', function () { freq = Number(slider.value) || 1; redraw(); });
    resetBtn.addEventListener('click', function () {
      freq = 1;
      optChecks.forEach(function (x) { x.cb.checked = false; selectedOpt[x.id] = false; });
      redraw();
    });

    redraw();
  }

  function renderPricingAndRedlines(hostEl, sheet, redlines, appApi) {
    // 商城 9 条工作流中文命名、点数定价与三人分权审核状态表
    const pCard = h('div', { className: 'float-card section-card' });
    pCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '商城 9 条工作流中文命名、点数定价与三人分权审核状态表' }),
        h('p', { className: 'card-desc', text: '逐条列明 ST-001 至 ST-009 的正式中文名、点数定价与成本上限；8/8 工作流已过三权五门上架（ST-009 永久缺口，LIVE_CHARGE=False）。' }),
      ]),
      h('span', { className: 'pill pill-green', text: '8/8 已过三权五门上架 · LIVE_CHARGE=False' }),
    ]));

    const tbody = h('tbody');
    sheet.forEach(function (r) {
      const canon = WORKFLOW_CANON[r.id] || {};
      const zh = r.zh_name || canon.zh || r.slug || '—';
      const priceText = r.unit_price_label || canon.price || (r.formal_credits !== null && r.formal_credits !== undefined ? (r.formal_credits + ' Credits/' + (r.unit || '次')) : '—');
      const stateBadge = pickSealBadge(r.prod_state || r.tier);
      const seatArr = cleanList(r.seat_ids);
      tbody.appendChild(h('tr', null, [
        h('td', null, [lineageChip(r.id, r.id, 'chip-btn mono', appApi)]),
        h('td', null, [
          h('strong', { style: 'color:#0D253D;', text: zh }),
          h('div', { className: 'muted-note mono', text: r.slug || '—' }),
        ]),
        h('td', null, [h('span', { className: r.tier === 'mvp' ? 'pill pill-green' : (r.tier === 'explicit_gap' ? 'pill pill-danger' : 'pill pill-warn'), text: r.batch || r.tier || '—' })]),
        h('td', null, [
          h('div', { className: 'chip-group' }, [
            r.capability_id ? lineageChip(r.capability_id, r.capability_id, 'chip-btn mono', appApi) : null,
            r.binding_id ? lineageChip(r.binding_id, r.binding_id, 'chip-btn mono', appApi) : null,
          ].concat(seatArr.map(function (s) { return lineageChip(s, s, 'chip-btn mono', appApi); }))),
        ]),
        h('td', { className: 'tabular-nums' }, [
          h('strong', { style: 'color:#0D253D;', text: priceText }),
          r.placeholder_credits !== null && r.placeholder_credits !== undefined ? h('div', { className: 'muted-note', text: '原占位：' + r.placeholder_credits }) : null,
        ]),
        h('td', { className: 'tabular-nums', text: r.cost_ceiling || '—' }),
        h('td', null, [
          h('span', { className: stateBadge.cls, text: stateBadge.text }),
          r.wave_e_action ? h('div', { className: 'muted-note', style: 'margin-top:4px;', text: r.wave_e_action }) : null,
        ]),
      ]));
    });

    pCard.appendChild(h('div', { className: 'table-wrap' }, [
      h('table', { className: 'data-table' }, [
        h('thead', null, [h('tr', null, ['编号', '中文名称 / 英文标识', '上线批次', '能力 / 绑定 / 专家', '正式点数定价', '成本上限', '审核状态与上线动作'].map(function (t) { return h('th', { text: t }); }))]),
        tbody,
      ]),
    ]));
    hostEl.appendChild(pCard);

    // 产品上架评审十条一票否决红线（R01–R10）
    const rCard = h('div', { className: 'float-card section-card' });
    rCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '产品上架评审十条一票否决红线（R01–R10）' }),
        h('p', { className: 'card-desc', text: '上架评审触碰任一红线立即退回，零例外、零口头特批。' }),
      ]),
      h('span', { className: 'pill pill-danger tabular-nums', text: (redlines.length || 10) + ' 条一票否决红线' }),
    ]));

    const rTbody = h('tbody');
    redlines.forEach(function (rl) {
      const codes = cleanList(rl.intercept_codes);
      rTbody.appendChild(h('tr', null, [
        h('td', null, [h('span', { className: 'pill pill-danger mono', text: rl.id || '—' })]),
        h('td', { style: 'font-weight:500;color:#0D253D;', text: rl.forbidden_action || '—' }),
        h('td', null, [h('div', { className: 'chip-group' }, codes.map(function (c) { return h('code', { className: 'mono', text: c }); }))]),
        h('td', { style: 'color:#3B526B;', text: rl.compliant_practice || '—' }),
      ]));
    });
    rCard.appendChild(h('div', { className: 'table-wrap' }, [
      h('table', { className: 'data-table' }, [
        h('thead', null, [h('tr', null, ['红线编号', '绝对禁止行为（一票否决）', '系统拦截码 / 关卡', '唯一合规做法'].map(function (t) { return h('th', { text: t }); }))]),
        rTbody,
      ]),
    ]));
    hostEl.appendChild(rCard);
  }

  function renderP06(hostEl, pmData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    const data = pmData || {};
    const p06 = data.p06_onboarding || {};
    const steps = Array.isArray(p06.factory_steps) ? p06.factory_steps : [];
    const bars = p06.l0_wave_bars || {};
    const sheet = Array.isArray(p06.store_pricing_sheet) && p06.store_pricing_sheet.length ? p06.store_pricing_sheet : (data.store_workflows || []);
    const ue = p06.unit_economics || {};
    const redlines = Array.isArray(p06.pm_redlines) ? p06.pm_redlines : [];

    // 顶部保护锁横幅
    hostEl.appendChild(h('div', {
      style: 'background:#FFE4E6;color:#881337;border:none;border-radius:12px;padding:12px 16px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;',
    }, [
      h('strong', { style: 'font-size:13.5px;', text: '当前阶段保护锁：工作流按次真实扣费默认关闭（待第四阶段财税与高风险写权限验收后再开启实扣）' }),
      h('span', { className: 'pill pill-neutral mono', text: 'STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False' }),
    ]));

    [
      ['五步标准流水线渲染受阻', function () { renderFactoryFunnel(hostEl, steps, appApi); }],
      ['41 条工作流改造进度渲染受阻', function () { renderL0WaveBars(hostEl, bars); }],
      ['毛利互动试算器渲染受阻', function () { renderUnitEconomicsWaterfall(hostEl, ue, sheet, appApi); }],
      ['商业套餐与 18 工作包渲染受阻', function () { if (global.SoulPmCatalogViews) global.SoulPmCatalogViews.renderP06CommercialAndWorkPackages(hostEl, data, appApi); }],
      ['定价与红线表渲染受阻', function () { renderPricingAndRedlines(hostEl, sheet, redlines, appApi); }],
    ].forEach(function (item) {
      try { item[1](); } catch (err) { renderSectionError(hostEl, item[0], err); }
    });
  }

  global.SoulPmMicroViews = {
    renderP06: renderP06,
  };
}(window));
