/* Sage Native AgenticOS 产品经理席 L3 微观视图：P06 五步上架工厂、L0 41 流、单位经济试算瀑布图、6+2+1 定价与 R01..R10 红线 */
(function (global) {
  'use strict';

  const SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  const charts = global.SoulPanoramaCharts || {};

  const WORKFLOW_CANON = {
    'ST-001': { zh: '工业级内容审核', price: '10 Credits/图' },
    'ST-002': { zh: '商品分镜', price: 'Wave 2+ 占位锁' },
    'ST-003': { zh: '外部数据采集', price: '20 Credits/次' },
    'ST-004': { zh: '广告诊断', price: '200 Credits/次' },
    'ST-005': { zh: '爆款复刻', price: 'Wave 2+ 占位锁' },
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
    if (!node.getAttribute('title')) node.setAttribute('title', '查看血缘：' + id);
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

  function renderFactoryFunnel(hostEl, steps, appApi) {
    const card = h('div', { className: 'float-card section-card' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '五步上架标准工厂流水线（5-Step Factory SOP）' }),
        h('p', { className: 'card-desc', text: '点击任意步骤查看前置输入、标准 CLI/协议入口、必交产物、D-77 主责与 fail-closed 拦截码。' }),
      ]),
      h('span', { className: 'pill pill-info tabular-nums', text: steps.length + ' 道串行门禁' }),
    ]));

    if (!steps.length) {
      card.appendChild(h('p', { className: 'muted-note', text: '当前快照暂无五步流水线数据。' }));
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
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '五步上架标准工厂流水线漏斗' });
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
        h('strong', { style: 'font-size:15.5px;color:#0D253D;', text: 'Step ' + (st.step_num || idx + 1) + ' · ' + (st.title || '') }),
        h('span', { className: 'pill pill-neutral', text: '主责：' + (st.owner || 'PM / 研发') }),
      ]));
      if (st.subtitle) inspector.appendChild(h('p', { className: 'muted-note', style: 'margin-bottom:10px;color:#3B526B;', text: st.subtitle }));
      inspector.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;' }, [
        h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '前置输入' }),
          h('div', { style: 'font-size:12.5px;color:#0D253D;', text: Array.isArray(st.inputs) ? st.inputs.join(' · ') : (st.inputs || '—') }),
        ]),
        h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#5B718B;margin-bottom:4px;', text: '必交产物' }),
          h('div', { style: 'font-size:12.5px;color:#0D253D;', text: Array.isArray(st.deliverables) ? st.deliverables.join(' · ') : (st.deliverables || '—') }),
        ]),
        h('div', { style: 'background:#0D253D;color:#BEFFDB;border:none;border-radius:8px;padding:10px 12px;' }, [
          h('div', { style: 'font-size:11px;font-weight:700;color:#D2E4FF;margin-bottom:4px;', text: '标准 CLI / 协议入口' }),
          h('div', { className: 'mono', style: 'font-size:11.5px;word-break:break-all;', text: st.cli_entry || '—' }),
        ]),
      ]));
      if (codes.length) {
        inspector.appendChild(h('div', { style: 'margin-top:10px;' }, [
          h('div', { style: 'font-size:11.5px;font-weight:700;color:#881337;margin-bottom:5px;', text: '典型 Fail-Closed 拦截码' }),
          h('div', { className: 'chip-group' }, codes.map(function (c) {
            return h('span', { className: 'pill pill-danger mono', text: c });
          })),
        ]));
      }
      if (st.id) {
        inspector.appendChild(h('div', { style: 'margin-top:10px;' }, [lineageChip(st.id, '定位步骤血缘：' + st.id, 'chip-btn mono', appApi)]));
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
        h('h3', { className: 'card-title', text: 'L0 原矿 41 条工作流四色分段条（32 YAML + 9 MAS）' }),
        h('p', { className: 'card-desc', text: '点击任意分波色段查看 YAML / MAS 配比与推进前置门禁（R0 内部专用永久禁入卖家目录）。' }),
      ]),
      h('span', { className: 'pill pill-info tabular-nums', text: 'Σ = ' + total + '（' + yamlTotal + ' YAML + ' + masTotal + ' MAS）' }),
    ]));

    if (!batches.length) {
      card.appendChild(h('p', { className: 'muted-note', text: '暂无 L0 分波配平数据。' }));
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
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'L0 41 条工作流四色分段占比条' });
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
    const resetBtn = h('button', { type: 'button', className: 'btn-primary', text: '恢复默认首链试算' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: 'D-85 首链单位经济试算瀑布图（互动模拟器）' }),
        h('p', { className: 'card-desc', text: '按冻结 UD-29 口径（1 Credit = ¥0.10 标价，可变成本上限 ¥0.025/Credit = 25%，保底毛利率 75%）实时重绘纯色瀑布图。' }),
      ]),
      resetBtn,
    ]));

    // 控件面板
    const controls = h('div', { className: 'inner-slot', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-bottom:14px;' });
    const freqReadout = h('strong', { className: 'tabular-nums', style: 'color:#533AFD;font-size:15px;', text: freq + ' 轮/月' });
    const slider = h('input', {
      type: 'range', min: '1', max: '100', step: '1', value: String(freq),
      'aria-label': '每月运行轮次', style: 'width:100%;accent-color:#533AFD;cursor:pointer;',
    });
    const presetGroup = h('div', { className: 'chip-group' });
    const freqCol = h('div', { style: 'display:flex;flex-direction:column;gap:8px;' }, [
      h('div', { className: 'stack-item-head' }, [h('span', { style: 'font-size:12.5px;font-weight:700;color:#0D253D;', text: '调用频次（轮 / 月）' }), freqReadout]),
      slider,
      presetGroup,
    ]);

    const reqCol = h('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, [
      h('div', { style: 'font-size:12.5px;font-weight:700;color:#003824;', text: '必选首链（默认锁定）' }),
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

    // 实时 KPI 摘要条 + SVG 瀑布图容器
    const kpiBar = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;' });
    const svgHost = h('div', { className: 'svg-host' });
    card.appendChild(kpiBar);
    card.appendChild(svgHost);
    card.appendChild(h('div', {
      style: 'margin-top:12px;background:#FFF3D6;color:#663C00;border:none;border-radius:10px;padding:10px 14px;font-size:12.5px;',
      text: ue.honest_lock_note || '诚实锁声明：STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False（Wave 4 财税与写穿透闭环前零实扣，本图仅作单位经济模拟试算）。',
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
    // Store 6+2+1 精确中文命名与定价总表
    const pCard = h('div', { className: 'float-card section-card' });
    pCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: 'Store 6+2+1 工作流中文命名与正式 Credits 定价总表' }),
        h('p', { className: 'card-desc', text: '严格校准 ST-001 工业级内容审核、ST-004 广告诊断及 Wave 2+ 占位锁 / ST-009 explicit_gap 永久禁签。' }),
      ]),
      h('span', { className: 'pill pill-warn', text: 'Wave E 三权五门前维持 preparing' }),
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
        h('thead', null, [h('tr', null, ['编号', '中文名称 / Slug', '批次分级', '能力 / 绑定 / 席位', '正式定价', '成本红线', '生产态 / Wave E 动作'].map(function (t) { return h('th', { text: t }); }))]),
        tbody,
      ]),
    ]));
    hostEl.appendChild(pCard);

    // PM 十条一票否决红线核查表 (R01..R10)
    const rCard = h('div', { className: 'float-card section-card' });
    rCard.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: 'PM 准入评审十条一票否决红线（R01–R10）' }),
        h('p', { className: 'card-desc', text: '触发任一红线立即退回，零例外、零口头特批。' }),
      ]),
      h('span', { className: 'pill pill-danger tabular-nums', text: (redlines.length || 10) + ' 条 Fail-Closed 红线' }),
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
        h('thead', null, [h('tr', null, ['红线', '绝对禁止动作（一票否决）', '机器拦截码 / 门禁', '唯一合规做法'].map(function (t) { return h('th', { text: t }); }))]),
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

    // 顶部诚实锁横幅
    hostEl.appendChild(h('div', {
      style: 'background:#FFE4E6;color:#881337;border:none;border-radius:12px;padding:12px 16px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;',
    }, [
      h('strong', { style: 'font-size:13.5px;', text: 'STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False · Wave 4 财税与写穿透闭环前工作流零实扣' }),
      h('span', { className: 'pill pill-neutral', text: '与已开售 purchase-2026-12 物理隔离' }),
    ]));

    renderFactoryFunnel(hostEl, steps, appApi);
    renderL0WaveBars(hostEl, bars);
    renderUnitEconomicsWaterfall(hostEl, ue, sheet, appApi);
    renderPricingAndRedlines(hostEl, sheet, redlines, appApi);
  }

  global.SoulPmMicroViews = {
    renderP06: renderP06,
  };
}(window));
