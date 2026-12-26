/* Sage Native AgenticOS 产品经理台目录视图（P05 52 验收场景与卖家细分矩阵 + P06 商业套餐换算器与首批 18 工作包看板） */
(function (global) {
  'use strict';

  const C = global.SoulPanoramaCharts || {};

  function h(tag, attrs, kids) {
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
  }

  function clear(node) {
    if (typeof C.clearNode === 'function') { C.clearNode(node); return; }
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function arr(v) { return Array.isArray(v) ? v.filter(Boolean) : []; }
  function fmtInt(n) { return (Number(n) || 0).toLocaleString('zh-CN'); }
  function fmtCny(n) { return '¥' + (Number(n) || 0).toLocaleString('zh-CN', { maximumFractionDigits: 0 }); }
  function pill(cls, text, extra) { return h('span', { className: cls, style: 'border:none;' + (extra || ''), text: text }); }

  function bindLineage(node, id, appApi) {
    const key = String(id || '').trim();
    if (!node || !key) return node;
    node.setAttribute('data-lineage-id', key);
    if (!node.getAttribute('title')) node.setAttribute('title', '查看上下游关联：' + key);
    node.style.cursor = 'pointer';
    node.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (appApi && typeof appApi.openLineage === 'function') appApi.openLineage(key);
    });
    return node;
  }

  function lChip(id, label, cls, appApi, extraStyle) {
    return bindLineage(h('button', {
      type: 'button', className: cls || 'chip-btn mono', text: label || id,
      style: 'padding:4px 9px;font-size:11.5px;border:none;' + (extraStyle || ''),
    }), id, appApi);
  }

  function removeIfPresent(hostEl, id) {
    const old = hostEl.querySelector('#' + id);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function renderErrorCard(hostEl, title, err) {
    if (!hostEl) return;
    hostEl.appendChild(h('article', { className: 'float-card section-card', role: 'alert' }, [
      h('h3', { className: 'card-title', text: title || '目录模块渲染受阻' }),
      h('p', { className: 'muted-note', text: (err && err.message) ? String(err.message) : '数据格式异常，请稍后刷新或重新编译快照。' }),
    ]));
  }

  function renderP05Scenarios(hostEl, pmData, appApi) {
    if (!hostEl) return;
    try {
      removeIfPresent(hostEl, 'p05-scenarios-card');
      const p05 = pmData && pmData.p05_matrix ? pmData.p05_matrix : {};
      const scenarios = arr(p05.acceptance_scenarios_52);
      const freeze = p05.d76_synthetic_freeze && typeof p05.d76_synthetic_freeze === 'object' ? p05.d76_synthetic_freeze : {};
      const segments = arr(p05.seller_segments_52);
      if (!scenarios.length && !segments.length) return;

      const card = h('article', { id: 'p05-scenarios-card', className: 'float-card section-card', 'aria-labelledby': 'p05-scenarios-heading' });
      const countPill = h('span', { id: 'p05-scenario-count', className: 'pill pill-info tabular-nums', text: '显示 ' + scenarios.length + ' / ' + scenarios.length + ' 项' });
      card.appendChild(h('div', { className: 'card-head' }, [
        h('div', null, [
          h('h3', { id: 'p05-scenarios-heading', className: 'card-title', text: '52 类卖家经营与跨端验收场景速查矩阵（含首批 8 大零费用优先合成验证场景）' }),
          h('p', { className: 'card-desc', text: '可在「跨端接入验收 52 场景」与「卖家 10 大类 52 经营细分」间一键切换；合成实测严守 ¥0 费用上限且绝不虚报通过。' }),
        ]),
        h('div', { className: 'chip-group' }, [lChip('D-76', '52 Scenarios · D-76', 'pill pill-neutral mono', appApi), countPill]),
      ]));

      const tenants = arr(freeze.synthetic_tenants).join(' / ') || 'SYN-TENANT-A / SYN-TENANT-B';
      const instances = arr(freeze.synthetic_instances).join(' · ') || 'TEST-01..03';
      const priority8 = arr(freeze.priority_8_ids).length ? arr(freeze.priority_8_ids) : ['C01', 'C10', 'C12', 'W01', 'W03', 'H02', 'H10', 'L02'];
      const execHonest = freeze.first_8_scenarios_executed ? '已执行' : '未执行';
      const drHonest = freeze.dr_01_17_filled ? '已填报' : '未填报';

      card.appendChild(h('div', { className: 'inner-slot', style: 'background:#EAF1FF;border:none;margin-bottom:14px;display:flex;flex-direction:column;gap:8px;' }, [
        h('div', { className: 'stack-item-head' }, [
          h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [
            pill('pill pill-info mono', freeze.freeze_id || 'FREEZE-D76-v0.3.4-20261226', 'background:#FFFFFF;color:#533AFD;'),
            h('strong', { style: 'font-size:13.5px;color:#0D253D;', text: 'D-76 零费用合成验收环境冻结摘要' }),
          ]),
          h('div', { className: 'chip-group' }, [
            pill('pill pill-green tabular-nums', '费用上限 ¥' + (Number(freeze.budget_cap_cny) || 0)),
            pill('pill pill-warn', '诚实状态：首批 8 场景' + execHonest + ' · ' + (freeze.dr_fixture_range || 'DR-01..17') + drHonest),
          ]),
        ]),
        h('div', { className: 'chip-group' }, [
          pill('pill pill-neutral mono', '合成租户：' + tenants, 'background:#FFFFFF;'),
          pill('pill pill-neutral mono', '测试实例：' + instances, 'background:#FFFFFF;'),
          pill('pill pill-neutral mono', '夹具范围：' + (freeze.dr_fixture_range || 'DR-01..17'), 'background:#FFFFFF;'),
          freeze.independent_verifier ? pill('pill pill-neutral', '独立复核人：' + freeze.independent_verifier, 'background:#FFFFFF;') : null,
          pill('pill pill-neutral', freeze.real_customer_data_allowed ? '允许脱敏客户数据' : '严禁真实客户数据', 'background:#FFFFFF;'),
        ]),
        h('div', { style: 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;' }, [
          h('span', { style: 'font-size:12px;font-weight:600;color:#3B526B;', text: '首批高价值优先 8 场景：' }),
        ].concat(priority8.map(function (pid) { return lChip(pid, pid, 'pill pill-info mono', appApi, 'background:#FFFFFF;color:#533AFD;'); }))),
      ]));

      let viewMode = 'acceptance', activeFilter = 'all', searchTerm = '';
      const modeRow = h('div', { className: 'chip-group', style: 'margin-bottom:10px;' });
      const filterRow = h('div', { className: 'chip-group', style: 'margin-bottom:10px;' });
      const searchInput = h('input', {
        type: 'search', id: 'p05-scenario-search', className: 'field-input field-grow',
        placeholder: '搜索场景编号、分组、触发条件或预期行为（如 C01、H10、VOC、合规…）', 'aria-label': '搜索 52 类验收场景或卖家经营细分',
      });
      const tableWrap = h('div', { className: 'table-wrap' });
      const catNames = [];
      segments.forEach(function (sg) { if (sg.category_name && catNames.indexOf(sg.category_name) < 0) catNames.push(sg.category_name); });

      function renderModeButtons() {
        clear(modeRow);
        [{ id: 'acceptance', label: '跨端接入验收 52 场景 (Acceptance)' }, { id: 'segments', label: '卖家 10 大类 52 经营细分 (Taxonomy)' }].forEach(function (m) {
          const act = m.id === viewMode;
          const btn = h('button', { type: 'button', className: act ? 'btn-primary' : 'btn-secondary', 'data-p05-mode': m.id, 'aria-pressed': act ? 'true' : 'false', style: 'padding:7px 13px;font-size:12.5px;', text: m.label });
          btn.addEventListener('click', function () { if (viewMode !== m.id) { viewMode = m.id; activeFilter = 'all'; renderModeButtons(); renderFilters(); renderTable(); } });
          modeRow.appendChild(btn);
        });
      }

      function renderFilters() {
        clear(filterRow);
        const defs = viewMode === 'acceptance'
          ? [
            { id: 'all', label: '全部 ' + scenarios.length }, { id: 'd76_priority', label: 'D-76 首批优先 8 项' },
            { id: 'common', label: '共用契约 C01-14' }, { id: 'handoff', label: '跨端交接 H01-10' },
            { id: 'type_specific', label: '六类专项 18 项' }, { id: 'lifecycle', label: '生命周期 L01-06' }, { id: 'e2e', label: '经营全链 E2E01-04' },
          ]
          : [{ id: 'all', label: '全部 ' + segments.length + ' 细分' }].concat(catNames.map(function (cn) {
            return { id: cn, label: cn + ' (' + segments.filter(function (s) { return s.category_name === cn; }).length + ')' };
          }));
        defs.forEach(function (d) {
          const btn = h('button', { type: 'button', className: d.id === activeFilter ? 'chip-btn is-active' : 'chip-btn', 'data-p05-filter': d.id, text: d.label });
          btn.addEventListener('click', function () { activeFilter = d.id; renderFilters(); renderTable(); });
          filterRow.appendChild(btn);
        });
      }

      function renderTable() {
        clear(tableWrap);
        const q = searchTerm.trim().toLowerCase();
        const tbl = h('table', { className: 'data-table' });
        const tbody = h('tbody');

        if (viewMode === 'acceptance') {
          const rows = scenarios.filter(function (sc) {
            if (activeFilter === 'd76_priority' && !sc.is_d76_priority) return false;
            if (activeFilter !== 'all' && activeFilter !== 'd76_priority' && sc.group_id !== activeFilter) return false;
            return !q || [sc.id, sc.group_label, sc.trigger_input, sc.expected_behavior, sc.evidence_required, sc.env_tier, sc.exec_status].join(' ').toLowerCase().indexOf(q) >= 0;
          });
          countPill.textContent = '显示 ' + rows.length + ' / ' + scenarios.length + ' 项';
          tbl.appendChild(h('thead', null, [h('tr', null, [
            h('th', { text: '场景编号与分组 (ID)' }), h('th', { text: '触发输入与环境档位 (Input / Env)' }),
            h('th', { text: '预期行为与验收留证 (Expected / Evidence)' }), h('th', { text: '当前实跑状态 (Status)' }),
          ])]));
          if (!rows.length) tbody.appendChild(h('tr', null, [h('td', { colSpan: '4', className: 'muted-note', text: '未匹配到符合条件的验收场景，请放宽筛选词。' })]));
          rows.forEach(function (sc) {
            const stRaw = String(sc.exec_status || '未执行');
            tbody.appendChild(h('tr', null, [
              h('td', null, [h('div', { style: 'display:flex;flex-direction:column;gap:5px;align-items:flex-start;' }, [
                lChip(sc.id, sc.id, 'pill pill-info mono', appApi),
                h('span', { style: 'font-size:12px;color:#3B526B;', text: sc.group_label || sc.group_id || '' }),
                sc.is_d76_priority ? pill('pill pill-green', 'D-76 首批优先', 'font-size:11px;') : null,
              ])]),
              h('td', null, [
                h('div', { style: 'font-size:12.5px;color:#0D253D;margin-bottom:5px;', text: sc.trigger_input || '—' }),
                sc.env_tier ? pill('pill pill-neutral mono', sc.env_tier, 'font-size:11px;') : null,
              ]),
              h('td', null, [
                h('div', { style: 'font-size:12.5px;color:#0D253D;', text: sc.expected_behavior || '—' }),
                sc.evidence_required ? h('div', { className: 'muted-note', style: 'margin-top:4px;font-size:11.5px;', text: '需留证：' + sc.evidence_required }) : null,
              ]),
              h('td', null, [pill(/已通过|PASS|VERIFIED/i.test(stRaw) ? 'pill pill-green' : 'pill pill-warn', stRaw)]),
            ]));
          });
        } else {
          const rows = segments.filter(function (sg) {
            if (activeFilter !== 'all' && sg.category_name !== activeFilter) return false;
            return !q || [sg.id, sg.category_name, sg.segment_name, arr(sg.scns).join(' '), arr(sg.flows).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
          });
          countPill.textContent = '显示 ' + rows.length + ' / ' + segments.length + ' 细分';
          tbl.appendChild(h('thead', null, [h('tr', null, [
            h('th', { text: '细分编号 (SEG-ID)' }), h('th', { text: '卖家十大经营大类 (Category)' }),
            h('th', { text: '具体业务细分场景 (Segment)' }), h('th', { text: '关联场景与价值流 (Scns / Flows)' }),
          ])]));
          if (!rows.length) tbody.appendChild(h('tr', null, [h('td', { colSpan: '4', className: 'muted-note', text: '未匹配到符合条件的卖家经营细分。' })]));
          rows.forEach(function (sg) {
            tbody.appendChild(h('tr', null, [
              h('td', null, [pill('pill pill-neutral mono', sg.id || 'SEG')]),
              h('td', { style: 'font-weight:600;color:#0D253D;', text: sg.category_name || '—' }),
              h('td', { text: sg.segment_name || '—' }),
              h('td', null, [h('div', { className: 'inspector-chip-wrap' }, arr(sg.scns).map(function (s) { return lChip(s, s, 'pill pill-info mono', appApi); })
                .concat(arr(sg.flows).map(function (fl) { return pill('pill pill-neutral', String(fl), 'background:#EAF1FF;font-size:11.5px;'); })))]),
            ]));
          });
        }
        tbl.appendChild(tbody);
        tableWrap.appendChild(tbl);
      }

      searchInput.addEventListener('input', function () { searchTerm = searchInput.value; renderTable(); });
      card.appendChild(modeRow);
      card.appendChild(filterRow);
      card.appendChild(h('div', { className: 'inline-form' }, [searchInput]));
      card.appendChild(tableWrap);
      hostEl.appendChild(card);
      renderModeButtons(); renderFilters(); renderTable();
    } catch (err) {
      renderErrorCard(hostEl, '52 验收场景与卖家细分矩阵渲染受阻', err);
    }
  }

  function normPlan(p) {
    const names = { pro: '个人专业版', pro_plus: '个人进阶版', ultra: '个人旗舰版', teams: '企业团队版', enterprise: '企业定制版' };
    return {
      code: String(p.code || ''), zh_name: p.zh_name || names[p.code] || p.code,
      account_kind: String(p.account_kind || 'personal'), pricing_mode: String(p.pricing_mode || 'fixed_term'),
      monthly_cny: p.monthly_price_cny != null ? Number(p.monthly_price_cny) : (p.monthly_price_minor != null ? Number(p.monthly_price_minor) / 100 : null),
      annual_cny: p.annual_price_cny != null ? Number(p.annual_price_cny) : (p.annual_price_minor != null ? Number(p.annual_price_minor) / 100 : null),
      credits: p.monthly_credits_per_seat != null ? Number(p.monthly_credits_per_seat) : null,
      min_seats: Number(p.min_seats) || 1,
    };
  }

  function normPack(pk) {
    const names = { credits_pack_1k: '个人 1,000 点数包', credits_pack_5k: '个人 5,000 点数包', credits_pack_10k_biz: '企业共享 10,000 点数包', credits_pack_50k_biz: '企业共享 50,000 点数包' };
    return {
      code: String(pk.code || ''), zh_name: pk.zh_name || names[pk.code] || pk.code,
      account_kind: String(pk.account_kind || 'personal'),
      price_cny: pk.price_cny != null ? Number(pk.price_cny) : (pk.price_minor != null ? Number(pk.price_minor) / 100 : 0),
      credits: Number(pk.credits) || 0, requires_active_business_plan: Boolean(pk.requires_active_business_plan),
    };
  }

  function computeRecommendation(accountKind, seatsInput, targetCredits, plans, packs) {
    const seats = accountKind === 'personal' ? 1 : Math.max(1, Math.min(20, Math.round(Number(seatsInput) || 1)));
    const target = Math.max(500, Math.min(40000, Number(targetCredits) || 2000));
    const kindPlans = plans.filter(function (p) { return p.account_kind === accountKind; });
    const fixedPlans = kindPlans.filter(function (p) { return p.pricing_mode === 'fixed_term' && p.monthly_cny != null && p.credits; });
    const kindPacks = packs.filter(function (pk) { return pk.account_kind === accountKind && pk.credits > 0; }).sort(function (a, b) { return a.credits - b.credits; });
    const smallPk = kindPacks[0] || null, largePk = kindPacks[kindPacks.length - 1] || smallPk;

    function solvePacks(deficit) {
      if (deficit <= 0 || !smallPk) return { cost: 0, credits: 0, items: [] };
      if (!largePk || largePk.code === smallPk.code) {
        const cnt = Math.ceil(deficit / smallPk.credits);
        return { cost: cnt * smallPk.price_cny, credits: cnt * smallPk.credits, items: cnt ? [{ pack: smallPk, qty: cnt }] : [] };
      }
      let best = null;
      for (let nl = 0; nl <= Math.ceil(deficit / largePk.credits); nl += 1) {
        const rem = Math.max(0, deficit - nl * largePk.credits);
        const ns = rem > 0 ? Math.ceil(rem / smallPk.credits) : 0;
        const cost = nl * largePk.price_cny + ns * smallPk.price_cny, cr = nl * largePk.credits + ns * smallPk.credits;
        if (!best || cost < best.cost || (cost === best.cost && cr > best.credits)) {
          const items = [];
          if (nl > 0) items.push({ pack: largePk, qty: nl });
          if (ns > 0) items.push({ pack: smallPk, qty: ns });
          best = { cost: cost, credits: cr, items: items };
        }
      }
      return best;
    }

    let bestFixed = null;
    fixedPlans.forEach(function (pl) {
      const baseCost = pl.monthly_cny * seats, baseCredits = pl.credits * seats;
      const pkSol = solvePacks(Math.max(0, target - baseCredits));
      const totalCost = baseCost + pkSol.cost, totalCredits = baseCredits + pkSol.credits;
      if (!bestFixed || totalCost < bestFixed.totalCost || (totalCost === bestFixed.totalCost && totalCredits > bestFixed.totalCredits)) {
        bestFixed = { plan: pl, seats: seats, baseCost: baseCost, baseCredits: baseCredits, packItems: pkSol.items, packCost: pkSol.cost, packCredits: pkSol.credits, totalCost: totalCost, totalCredits: totalCredits, isEnterprise: false };
      }
    });

    const entPlan = kindPlans.find(function (p) { return p.code === 'enterprise' || p.pricing_mode === 'custom_offline'; });
    if (accountKind === 'business' && entPlan && (seats >= 10 || (seats >= 5 && target >= 35000))) {
      return { plan: entPlan, seats: seats, baseCost: null, baseCredits: target, packItems: [], packCost: 0, packCredits: 0, totalCost: null, totalCredits: Math.max(target, seats * 8000), isEnterprise: true, referenceTeams: bestFixed };
    }
    return bestFixed;
  }

  function renderP06CommercialAndWorkPackages(hostEl, pmData, appApi) {
    if (!hostEl) return;
    try {
      removeIfPresent(hostEl, 'p06-commercial-card');
      removeIfPresent(hostEl, 'p06-workpackages-card');

      const p06 = pmData && pmData.p06_onboarding ? pmData.p06_onboarding : {};
      const catalog = p06.commercial_catalog && typeof p06.commercial_catalog === 'object' ? p06.commercial_catalog : null;
      const wps = arr(p06.initial_work_packages), startupConds = arr(p06.wp_startup_conditions_6), branchGroups = arr(p06.wp_branch_groups_5);

      if (catalog) {
        const plans = arr(catalog.plans).map(normPlan), packs = arr(catalog.credit_packs).map(normPack);
        const switches = catalog.decoupled_switches || {}, refund = catalog.refund_policy || {};
        const cardA = h('article', { id: 'p06-commercial-card', className: 'float-card section-card', 'aria-labelledby': 'p06-commercial-heading' });
        cardA.appendChild(h('div', { className: 'card-head' }, [
          h('div', null, [
            h('h3', { id: 'p06-commercial-heading', className: 'card-title', text: '商城正式商业套餐与工作流可执行次数智能换算器' }),
            h('p', { className: 'card-desc', text: '按账号形态、席位数与月度目标点数实时推荐「最优固定期套餐 + 最少加购点数包」，并换算核心工作流每月可执行次数。' }),
          ]),
          h('div', { className: 'chip-group' }, [
            lChip('UD-29', (catalog.terms_version || 'purchase-2026-12') + ' · UD-29', 'pill pill-green mono', appApi),
            pill('pill pill-neutral tabular-nums', (catalog.sellable_sku_count || 12) + ' 标准 SKU + ' + (catalog.custom_offline_plan_count || 1) + ' 定制档'),
          ]),
        ]));

        let accountKind = 'personal', seats = 1, targetCredits = 6000;
        const kindBtnsHost = h('div', { className: 'chip-group' });
        const seatsInput = h('input', { type: 'number', id: 'p06-seats-input', className: 'field-input tabular-nums', min: '1', max: '20', value: '1', disabled: true, style: 'width:82px;background:#EAF1FF;color:#7D92AF;', 'aria-label': '席位数' });
        const creditsSlider = h('input', { type: 'range', id: 'p06-credits-slider', min: '500', max: '40000', step: '500', value: String(targetCredits), style: 'flex:1 1 200px;accent-color:#533AFD;cursor:pointer;', 'aria-label': '月度目标点数滑块' });
        const creditsInput = h('input', { type: 'number', id: 'p06-credits-input', className: 'field-input tabular-nums', min: '500', max: '40000', step: '500', value: String(targetCredits), style: 'width:110px;background:#FFFFFF;', 'aria-label': '月度目标点数输入' });
        const presetHost = h('div', { className: 'chip-group' });
        const recHost = h('div', { id: 'p06-plan-recommendation', 'aria-live': 'polite', style: 'background:#F3EEFF;border:none;border-radius:10px;padding:16px;margin-top:12px;' });
        const plansGrid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(196px,1fr));gap:10px;margin-top:14px;' });
        const packsGrid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:12px;' });

        function renderKindToggle() {
          clear(kindBtnsHost);
          [{ id: 'personal', label: '个人卖家 personal' }, { id: 'business', label: '企业团队 business' }].forEach(function (k) {
            const act = accountKind === k.id;
            const btn = h('button', { type: 'button', className: act ? 'btn-primary' : 'btn-secondary', 'data-p06-kind': k.id, 'aria-pressed': act ? 'true' : 'false', style: 'padding:7px 12px;font-size:12.5px;', text: k.label });
            btn.addEventListener('click', function () {
              accountKind = k.id;
              const isPer = accountKind === 'personal';
              if (isPer) seats = 1;
              seatsInput.value = String(seats); seatsInput.disabled = isPer;
              seatsInput.style.background = isPer ? '#EAF1FF' : '#FFFFFF'; seatsInput.style.color = isPer ? '#7D92AF' : '#0D253D';
              renderKindToggle(); updateCalculator();
            });
            kindBtnsHost.appendChild(btn);
          });
        }

        function renderPresets() {
          clear(presetHost);
          [2000, 6000, 8000, 15000, 30000].forEach(function (val) {
            const act = Number(targetCredits) === val;
            const btn = h('button', {
              type: 'button', className: act ? 'chip-btn is-active tabular-nums' : 'chip-btn tabular-nums',
              style: 'background:' + (act ? '#533AFD' : '#FFFFFF') + ';color:' + (act ? '#FFFFFF' : '#0D253D') + ';', text: fmtInt(val) + ' Cr',
            });
            btn.addEventListener('click', function () { targetCredits = val; creditsSlider.value = String(val); creditsInput.value = String(val); renderPresets(); updateCalculator(); });
            presetHost.appendChild(btn);
          });
        }

        function updateCalculator() {
          const rec = computeRecommendation(accountKind, seats, targetCredits, plans, packs);
          clear(recHost);
          const recCode = rec && rec.plan ? rec.plan.code : '', recPacks = {};
          if (rec && rec.packItems) rec.packItems.forEach(function (it) { recPacks[it.pack.code] = it.qty; });

          if (rec) {
            const capCr = rec.totalCredits || targetCredits;
            const packTxt = rec.packItems.length ? rec.packItems.map(function (it) { return it.pack.zh_name + ' × ' + it.qty; }).join(' + ') : '无需额外加购点数包';
            const headline = rec.isEnterprise
              ? ('推荐方案：' + rec.plan.zh_name + '（enterprise · ' + rec.seats + ' 席，线下专属商务定制）')
              : ('推荐最优组合：' + rec.plan.zh_name + '（' + rec.plan.code + (rec.seats > 1 ? ' × ' + rec.seats + ' 席' : '') + '） + ' + packTxt);
            recHost.appendChild(h('div', { className: 'stack-item-head', style: 'margin-bottom:10px;' }, [
              h('div', null, [
                pill('pill pill-info', '智能最优推荐', 'background:#533AFD;color:#FFFFFF;margin-bottom:6px;'),
                h('div', { style: 'font-size:15.5px;font-weight:600;color:#0D253D;', text: headline }),
                rec.isEnterprise && rec.referenceTeams
                  ? h('div', { className: 'muted-note', text: '同规模按 Teams 标准价测算约 ' + fmtCny(rec.referenceTeams.totalCost) + '/月，建议走 Enterprise 享专属额度与席位折扣。' })
                  : h('div', { className: 'muted-note tabular-nums', text: '套餐内含 ' + fmtInt(rec.baseCredits) + ' Cr + 加购 ' + fmtInt(rec.packCredits) + ' Cr = 每月可用 ' + fmtInt(capCr) + ' Credits' }),
              ]),
              h('div', { style: 'text-align:right;' }, [
                h('div', { className: 'tabular-nums', style: 'font-size:24px;font-weight:600;color:#533AFD;line-height:1.15;', text: rec.isEnterprise ? '线下定制报价' : (fmtCny(rec.totalCost) + ' / 月') }),
                h('div', { className: 'muted-note tabular-nums', text: '合计 ' + fmtInt(capCr) + ' Credits / 月' }),
              ]),
            ]));
            recHost.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;' }, [
              ['完整 VOC 首链 (420 Cr/轮)', fmtInt(Math.floor(capCr / 420)) + ' 轮/月', 'ST-003 + ST-006 + ST-007'],
              ['商品合规审图 (10 Cr/张)', fmtInt(Math.floor(capCr / 10)) + ' 张/月', 'ST-001 工业级内容审核'],
              ['广告异动诊断 (200 Cr/次)', fmtInt(Math.floor(capCr / 200)) + ' 次/月', 'ST-004 广告诊断'],
              ['VOC NPS 测算 (150 Cr/次)', fmtInt(Math.floor(capCr / 150)) + ' 次/月', 'ST-008 口碑净推荐值'],
            ].map(function (cc) {
              return h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:10px 12px;' }, [
                h('div', { style: 'font-size:11.5px;color:#5B718B;font-weight:600;', text: cc[0] }),
                h('div', { className: 'tabular-nums', style: 'font-size:19px;font-weight:600;color:#0D253D;margin:2px 0;', text: cc[1] }),
                h('div', { className: 'mono', style: 'font-size:11px;color:#5B718B;', text: cc[2] }),
              ]);
            })));
          }

          clear(plansGrid);
          plans.forEach(function (pl) {
            const isRec = pl.code === recCode, isEnt = pl.pricing_mode === 'custom_offline';
            plansGrid.appendChild(h('div', { 'data-plan-code': pl.code, style: 'background:' + (isRec ? '#F3EEFF' : '#F6F9FC') + ';border:none;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:5px;' }, [
              h('div', { className: 'stack-item-head' }, [
                h('strong', { style: 'font-size:14px;color:#0D253D;', text: pl.zh_name }),
                isRec ? pill('pill', '当前推荐', 'background:#533AFD;color:#FFFFFF;font-size:11px;') : pill('pill pill-neutral mono', pl.code, 'background:#FFFFFF;font-size:11px;'),
              ]),
              h('div', { className: 'tabular-nums', style: 'font-size:18px;font-weight:600;color:#0D253D;', text: isEnt ? '线下定制报价' : (fmtCny(pl.monthly_cny) + (pl.account_kind === 'business' ? ' / 席 / 月' : ' / 月')) }),
              h('div', { className: 'muted-note tabular-nums', style: 'font-size:12px;', text: isEnt ? ('起购 ' + pl.min_seats + ' 席 · 专属企业额度与 SLA') : ('年付 ' + fmtCny(pl.annual_cny) + ' · 月含 ' + fmtInt(pl.credits) + ' Cr/席') }),
              !isEnt && pl.credits ? h('div', { className: 'tabular-nums', style: 'font-size:11.5px;color:#3B526B;', text: '约 ' + fmtInt(Math.floor(pl.credits / 420)) + ' 轮 VOC 首链 · ' + fmtInt(Math.floor(pl.credits / 10)) + ' 张审图' }) : null,
            ]));
          });

          clear(packsGrid);
          packs.forEach(function (pk) {
            const qty = recPacks[pk.code] || 0;
            packsGrid.appendChild(h('div', { 'data-pack-code': pk.code, style: 'background:' + (qty ? '#EAF1FF' : '#F6F9FC') + ';border:none;border-radius:10px;padding:11px 13px;display:flex;flex-direction:column;gap:4px;' }, [
              h('div', { className: 'stack-item-head' }, [
                h('strong', { style: 'font-size:13px;color:#0D253D;', text: pk.zh_name }),
                qty ? pill('pill pill-info tabular-nums', '建议 × ' + qty, 'background:#533AFD;color:#FFFFFF;font-size:11px;') : pill('pill pill-neutral mono', pk.code, 'background:#FFFFFF;font-size:10.5px;'),
              ]),
              h('div', { className: 'tabular-nums', style: 'font-size:15px;font-weight:600;color:#0D253D;', text: fmtCny(pk.price_cny) + ' · ' + fmtInt(pk.credits) + ' Credits' }),
              h('div', { className: 'muted-note', style: 'font-size:11.5px;', text: (pk.requires_active_business_plan ? '须生效企业订阅期内加购 · ' : '个人账户可直购 · ') + '1 个自然月有效' }),
            ]));
          });
        }

        seatsInput.addEventListener('input', function () { seats = Math.max(1, Math.min(20, Number(seatsInput.value) || 1)); updateCalculator(); });
        creditsSlider.addEventListener('input', function () { targetCredits = Number(creditsSlider.value) || 2000; creditsInput.value = String(targetCredits); renderPresets(); updateCalculator(); });
        creditsInput.addEventListener('input', function () { targetCredits = Math.max(500, Math.min(40000, Number(creditsInput.value) || 500)); creditsSlider.value = String(targetCredits); renderPresets(); updateCalculator(); });

        cardA.appendChild(h('div', { className: 'inner-slot', style: 'background:#F6F9FC;border:none;display:flex;flex-direction:column;gap:12px;' }, [
          h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;' }, [
            h('div', { style: 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;' }, [h('span', { style: 'font-size:12.5px;font-weight:600;color:#3B526B;', text: '账号形态：' }), kindBtnsHost]),
            h('div', { style: 'display:flex;align-items:center;gap:8px;' }, [h('label', { for: 'p06-seats-input', style: 'font-size:12.5px;font-weight:600;color:#3B526B;', text: '席位数 (1–20)：' }), seatsInput]),
          ]),
          h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;' }, [
            h('label', { for: 'p06-credits-slider', style: 'font-size:12.5px;font-weight:600;color:#3B526B;', text: '月度目标点数：' }),
            creditsSlider, creditsInput, h('span', { className: 'mono', style: 'font-size:12px;color:#5B718B;', text: 'Credits/月' }),
          ]),
          h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;' }, [h('span', { style: 'font-size:12px;color:#5B718B;', text: '常用档位快捷试算：' }), presetHost]),
        ]));
        cardA.appendChild(recHost); cardA.appendChild(plansGrid); cardA.appendChild(packsGrid);
        cardA.appendChild(h('div', { className: 'inner-slot', style: 'background:#FFF3D6;color:#663C00;border:none;margin-top:14px;display:flex;flex-direction:column;gap:6px;' }, [
          h('div', { className: 'stack-item-head' }, [
            h('strong', { style: 'font-size:13px;', text: '商业解耦保护锁与退款条款锚点 (purchase-2026-12)' }),
            h('div', { className: 'chip-group' }, [
              pill('pill mono', 'SELF_SERVICE_REFUND_ENABLED = ' + (switches.SELF_SERVICE_REFUND_ENABLED ? 'True' : 'False'), 'background:#FFFFFF;color:#663C00;font-size:11px;'),
              pill('pill mono', 'STORE_WORKFLOW_LIVE_CHARGE_ENABLED = ' + (switches.STORE_WORKFLOW_LIVE_CHARGE_ENABLED ? 'True' : 'False'), 'background:#FFFFFF;color:#663C00;font-size:11px;'),
            ]),
          ]),
          h('p', {
            style: 'margin:0;font-size:12.5px;line-height:1.55;',
            text: '固定期限出售、到期不自动续费（next-midnight-v1）；付款确认 ' + (refund.full_refund_window_hours || 24)
              + ' 小时内且 0 消耗可全额退，退费统一经人工客服与财务核验后原路退回；当前仅开放 SaaS 订阅收款，工作流实扣与外部高危写穿透继续锁关。',
          }),
        ]));
        hostEl.appendChild(cardA);
        renderKindToggle(); renderPresets(); updateCalculator();
      }

      if (wps.length) {
        const cardB = h('article', { id: 'p06-workpackages-card', className: 'float-card section-card', 'aria-labelledby': 'p06-wp-heading' });
        const wpCountPill = h('span', { id: 'p06-wp-count', className: 'pill pill-info tabular-nums', text: '显示 ' + wps.length + ' / ' + wps.length + ' 包' });
        cardB.appendChild(h('div', { className: 'card-head' }, [
          h('div', null, [
            h('h3', { id: 'p06-wp-heading', className: 'card-title', text: '首批 18 个工程工作包启动条件与独立验收看板' }),
            h('p', { className: 'card-desc', text: '汇总首批 18 个跨仓工作包的波次、主责仓、前置依赖与书面复验实态；0 份口头转述，WP-D03-02 按 D-66 冻结不扩面。' }),
          ]),
          h('div', { className: 'chip-group' }, [
            lChip('D-62', '18 WP-* · D-62', 'pill pill-neutral mono', appApi),
            lChip('D-66', 'D-66', 'pill pill-neutral mono', appApi),
            lChip('D-67', 'D-67', 'pill pill-neutral mono', appApi),
            wpCountPill,
          ]),
        ]));

        if (startupConds.length) {
          cardB.appendChild(h('div', { className: 'inner-slot', style: 'background:#EAF1FF;border:none;margin-bottom:12px;' }, [
            h('div', { className: 'inspector-block-label', style: 'color:#0D253D;margin-bottom:8px;', text: '首批 18 包六条硬启动前置条件 (DEV-00 Gate)' }),
            h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;' }, startupConds.map(function (sc, idx) {
              const txt = typeof sc === 'string' ? sc : (sc.text || sc.title || sc.rule || String(sc));
              return h('div', { style: 'background:#FFFFFF;border:none;border-radius:8px;padding:8px 10px;font-size:12px;color:#0D253D;line-height:1.5;' }, [
                h('strong', { className: 'mono', style: 'color:#533AFD;margin-right:6px;', text: '#' + (idx + 1) }), txt,
              ]);
            })),
          ]));
        }

        if (branchGroups.length) {
          cardB.appendChild(h('div', { className: 'chip-group', style: 'margin-bottom:12px;' }, branchGroups.map(function (bg) {
            return pill('pill pill-neutral', typeof bg === 'string' ? bg : ((bg.branch_id || bg.id || '') + ' · ' + (bg.branch_name || bg.name || bg.title || '')), 'background:#F6F9FC;');
          })));
        }

        let waveFilter = 'all', repoFilter = 'all', signoffFilter = 'all', wpQuery = '';
        const waveRow = h('div', { className: 'chip-group', style: 'margin-bottom:8px;' });
        const repoRow = h('div', { className: 'chip-group', style: 'margin-bottom:8px;' });
        const signoffRow = h('div', { className: 'chip-group', style: 'margin-bottom:10px;' });
        const wpSearch = h('input', {
          type: 'search', id: 'p06-wp-search', className: 'field-input field-grow',
          placeholder: '搜索工作包编号、标题、分组或依赖（如 WP-D03-02、B2、Sanbao、D-70…）', 'aria-label': '筛选首批 18 个工程工作包',
        });
        const wpTableWrap = h('div', { className: 'table-wrap' });

        function buildChipBar(host, label, defs, currentVal, onPick) {
          clear(host);
          host.appendChild(h('span', { style: 'font-size:12px;font-weight:600;color:#5B718B;align-self:center;', text: label }));
          defs.forEach(function (d) {
            const btn = h('button', { type: 'button', className: d.id === currentVal ? 'chip-btn is-active' : 'chip-btn', text: d.label });
            btn.addEventListener('click', function () { onPick(d.id); });
            host.appendChild(btn);
          });
        }

        function renderWpFilters() {
          buildChipBar(waveRow, '波次：', [{ id: 'all', label: '全部' }, { id: 'W1', label: 'W1' }, { id: 'W2', label: 'W2' }], waveFilter, function (v) { waveFilter = v; renderWpFilters(); renderWpTable(); });
          buildChipBar(repoRow, '主责仓：', [{ id: 'all', label: '全部' }, { id: 'Sanbao', label: 'Sanbao' }, { id: 'Sage-2.0', label: 'Sage-2.0' }, { id: 'tri-repo', label: 'tri-repo' }], repoFilter, function (v) { repoFilter = v; renderWpFilters(); renderWpTable(); });
          buildChipBar(signoffRow, '复验态：', [
            { id: 'all', label: '全部' }, { id: 'verified', label: '已书面独立复验' },
            { id: 'frozen', label: 'D-66 冻结不扩面' }, { id: 'dev00', label: '待过 DEV-00 启动门' },
          ], signoffFilter, function (v) { signoffFilter = v; renderWpFilters(); renderWpTable(); });
        }

        function renderWpTable() {
          clear(wpTableWrap);
          const q = wpQuery.trim().toLowerCase();
          const rows = wps.filter(function (wp) {
            if (waveFilter !== 'all' && String(wp.wave || '') !== waveFilter) return false;
            if (repoFilter !== 'all' && String(wp.owner_repo || '') !== repoFilter) return false;
            const isVer = wp.signoff_mode === 'verified-written' || String(wp.signoff_badge || '').indexOf('已书面独立复验') >= 0;
            const isFrz = Boolean(wp.frozen_no_expand) || String(wp.signoff_badge || '').indexOf('冻结不扩面') >= 0;
            if (signoffFilter === 'verified' && !isVer) return false;
            if (signoffFilter === 'frozen' && !isFrz) return false;
            if (signoffFilter === 'dev00' && isVer) return false;
            return !q || [wp.wp_id, wp.title, wp.wave, wp.owner_repo, wp.branch_id, wp.branch_name, wp.startup_gate_note, wp.signoff_badge, arr(wp.depends_on).join(' '), arr(wp.decision_refs).join(' ')].join(' ').toLowerCase().indexOf(q) >= 0;
          });
          wpCountPill.textContent = '显示 ' + rows.length + ' / ' + wps.length + ' 包';

          const tbl = h('table', { className: 'data-table' });
          tbl.appendChild(h('thead', null, [h('tr', null, [
            h('th', { text: '工作包与分支组 (WP / Wave)' }), h('th', { text: '交付目标与主责仓 (Title / Repo)' }),
            h('th', { text: '前置依赖与启动门 (Depends / Gate)' }), h('th', { text: '书面独立复验与关联决策 (Signoff)' }),
          ])]));
          const tbody = h('tbody');
          if (!rows.length) tbody.appendChild(h('tr', null, [h('td', { colSpan: '4', className: 'muted-note', text: '未匹配到符合条件的工作包。' })]));
          rows.forEach(function (wp) {
            const isFrz = Boolean(wp.frozen_no_expand), isVer = wp.signoff_mode === 'verified-written';
            const badgeCls = isFrz ? 'pill pill-warn' : (isVer ? 'pill pill-green' : 'pill pill-neutral');
            const deps = arr(wp.depends_on), refs = arr(wp.decision_refs);
            tbody.appendChild(h('tr', null, [
              h('td', null, [h('div', { style: 'display:flex;flex-direction:column;gap:4px;align-items:flex-start;' }, [
                lChip(wp.wp_id, wp.wp_id, 'pill pill-info mono', appApi),
                h('div', { className: 'chip-group' }, [pill('pill pill-neutral mono', wp.wave || 'W1', 'font-size:11px;'), wp.branch_id ? pill('pill pill-neutral mono', wp.branch_id, 'font-size:11px;') : null]),
                wp.branch_name ? h('span', { className: 'muted-note', style: 'font-size:11.5px;', text: wp.branch_name }) : null,
              ])]),
              h('td', null, [
                h('div', { style: 'font-weight:600;color:#0D253D;margin-bottom:5px;', text: wp.title || '' }),
                pill('pill pill-neutral mono', wp.owner_repo || 'tri-repo', 'background:#EAF1FF;font-size:11px;'),
              ]),
              h('td', null, [
                h('div', { className: 'inspector-chip-wrap', style: 'margin-bottom:4px;' }, deps.length
                  ? deps.map(function (dp) { return lChip(dp, dp, 'chip-btn mono', appApi); })
                  : [h('span', { className: 'muted-note', text: '无前置包依赖' })]),
                wp.startup_gate_note ? h('div', { className: 'muted-note', style: 'font-size:11.5px;', text: wp.startup_gate_note }) : null,
              ]),
              h('td', null, [h('div', { style: 'display:flex;flex-direction:column;gap:5px;align-items:flex-start;' }, [
                pill(badgeCls, wp.signoff_badge || (isVer ? '已书面独立复验' : '待过 DEV-00 启动门')),
                wp.verifier ? h('span', { className: 'muted-note', style: 'font-size:11.5px;', text: '独立复验：' + wp.verifier }) : null,
                refs.length ? h('div', { className: 'inspector-chip-wrap' }, refs.map(function (rf) { return lChip(rf, rf, 'pill pill-neutral mono', appApi); })) : null,
              ])]),
            ]));
          });
          tbl.appendChild(tbody);
          wpTableWrap.appendChild(tbl);
        }

        wpSearch.addEventListener('input', function () { wpQuery = wpSearch.value; renderWpTable(); });
        cardB.appendChild(waveRow); cardB.appendChild(repoRow); cardB.appendChild(signoffRow);
        cardB.appendChild(h('div', { className: 'inline-form' }, [wpSearch]));
        cardB.appendChild(wpTableWrap);
        hostEl.appendChild(cardB);
        renderWpFilters(); renderWpTable();
      }
    } catch (err) {
      renderErrorCard(hostEl, '商业套餐换算器与 18 工作包看板渲染受阻', err);
    }
  }

  global.SoulPmCatalogViews = {
    renderP05Scenarios: renderP05Scenarios,
    renderP06CommercialAndWorkPackages: renderP06CommercialAndWorkPackages,
  };
}(window));
