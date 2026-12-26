/* Sage Native AgenticOS 治理与诚实边界视图：P03 发版边界锚点 & P09 XREPO-02 拆分 / Wave 2 缓办 / 54 项治理追踪台 */
(function (global) {
  'use strict';

  const C = global.SoulPanoramaCharts || {};
  const h = C.htmlEl || function (tag, attrs, kids) {
    const el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'className') el.className = attrs[k];
      else if (k === 'text') el.textContent = String(attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) el.setAttribute(k, String(attrs[k]));
    });
    (kids || []).forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const trunc = C.truncateLabel || function (s, m) { const t = String(s || ''); return t.length <= m ? t : t.slice(0, m - 1) + '…'; };
  const slotStyle = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };
  const TD_STYLE = 'border:none;vertical-align:top;';

  function fireLineage(id, appApi) {
    const target = String(id || '').trim();
    if (target && appApi && typeof appApi.openLineage === 'function') {
      appApi.openLineage(target);
      return true;
    }
    return false;
  }

  function lineageChip(id, label, cls, appApi, extraStyle) {
    const attrs = { type: 'button', className: cls || 'chip-btn mono', 'data-lineage-id': String(id), text: label || String(id) };
    if (extraStyle) attrs.style = extraStyle;
    const btn = h('button', attrs);
    btn.addEventListener('click', function (ev) { if (fireLineage(id, appApi)) ev.stopPropagation(); });
    return btn;
  }

  function removeExisting(hostEl, id) {
    if (!hostEl || !id) return;
    const old = hostEl.querySelector('#' + id);
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function extractEntityIds(explicitLists, textBlob) {
    const seen = {};
    const out = [];
    const pushId = function (raw) {
      const s = String(raw || '').trim();
      if (!s || seen[s]) return;
      seen[s] = true;
      out.push(s);
    };
    (explicitLists || []).forEach(function (list) {
      if (Array.isArray(list)) list.forEach(pushId);
      else if (typeof list === 'string') pushId(list);
    });
    const re = /\b(?:UD-\d{2}|GAP-\d{2}|SOUL-\d{2}|STORE-\d{2}|XREPO-\d{2}|D-\d{2}|WP-[A-Z0-9-]+|SVC-\d{2}|M(?:0[1-9]|1[0-3])|AGT-\d{3}|MGT-\d{3})\b/g;
    const text = String(textBlob || '');
    let m = re.exec(text);
    while (m) { pushId(m[0]); m = re.exec(text); }
    return out;
  }

  function normalizeXrepo(raw) {
    const x = raw && typeof raw === 'object' ? raw : {};
    const vCnt = typeof x.verified_count === 'number' ? x.verified_count : 6;
    const pCnt = typeof x.partial_count === 'number' ? x.partial_count : 16;
    const gCnt = typeof x.gap_count === 'number' ? x.gap_count : 0;
    const tot = typeof x.total_criteria === 'number' ? x.total_criteria : 22;
    return {
      artifact_valid: x.artifact_valid !== undefined ? Boolean(x.artifact_valid) : true,
      stapler_validated: x.stapler_validated !== undefined ? Boolean(x.stapler_validated) : true,
      keychain_mode: String(x.keychain_mode || 'system'),
      mock_keychain: x.mock_keychain !== undefined ? Boolean(x.mock_keychain) : false,
      verified_count: vCnt,
      partial_count: pCnt,
      gap_count: gCnt,
      total_criteria: tot,
      criteria_label: String(x.criteria_label || (vCnt + '/' + tot + ' verified / ' + pCnt + '/' + tot + ' partial / ' + gCnt + ' gap')),
      release_verified: x.release_verified !== undefined ? Boolean(x.release_verified) : false,
      passed: x.passed !== undefined ? Boolean(x.passed) : false,
      audit_r2_verdict: String(x.audit_r2_verdict || '136/136 + 5/5 VERIFIED (0 OPEN)'),
      plain_summary: String(
        x.plain_summary ||
        '桌面安装包已通过 Apple 双公证与真机系统钥匙串校验（artifact_valid=true），但 22 项跨端根因核验矩阵中仍有 16 项处于部分闭环，因此诚实保持 release_verified=false 与 passed=false，不将安装包签名有效等同于全矩阵放行。'
      ),
      decision_refs: Array.isArray(x.decision_refs) && x.decision_refs.length ? x.decision_refs : ['D-84', 'D-88'],
    };
  }

  function classifyState(kind, rawStatus) {
    const k = String(kind || '').toLowerCase();
    const s = String(rawStatus || '');
    if (k === 'deferred' || /缓办|DEFERRED/i.test(s)) return { bucket: 'deferred', cls: 'pill pill-warn', label: '战略缓办' };
    if (k === 'frozen' || (/FROZEN|冻结/i.test(s) && !/待|未关闭|部分闭环/.test(s))) return { bucket: 'closed', cls: 'pill pill-green', label: '已冻结' };
    if (k === 'closed') return { bucket: 'closed', cls: 'pill pill-green', label: '已闭环' };
    if (k === 'open' || /^未关闭/.test(s)) return { bucket: 'partial', cls: 'pill pill-danger', label: '未关闭 · 待编码' };
    return { bucket: 'partial', cls: 'pill pill-warn', label: '部分闭环 / 待实证' };
  }

  function renderP03HonestBoundaries(hostEl, panoData, appApi) {
    if (!hostEl) return;
    const rm = (panoData && panoData.p03_roadmap) || {};
    const vc = rm.version_clarity || (panoData && panoData.version_clarity) || null;
    const xrepo = normalizeXrepo(rm.xrepo_02_split);
    const deferred = Array.isArray(rm.wave2_deferred) ? rm.wave2_deferred : [];

    removeExisting(hostEl, 'p03-version-clarity-slot');
    if (vc && global.SoulBusinessLoopViews && typeof global.SoulBusinessLoopViews.renderVersionClarityBanner === 'function') {
      const vcSlot = h('div', { id: 'p03-version-clarity-slot', style: 'border:none;' });
      global.SoulBusinessLoopViews.renderVersionClarityBanner(vcSlot, vc, appApi);
      if (hostEl.firstChild) hostEl.insertBefore(vcSlot, hostEl.firstChild);
      else hostEl.appendChild(vcSlot);
    }

    removeExisting(hostEl, 'p03-honest-boundary-card');
    const card = h('article', { id: 'p03-honest-boundary-card', className: 'float-card section-card', 'aria-labelledby': 'p03-honest-boundary-heading' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p03-honest-boundary-heading', className: 'card-title', text: 'Wave 1 / Wave 2 发版诚实边界锚点：公证真包拆分与二期战略缓办' }),
        h('p', { className: 'card-desc', text: '把「安装真包公证有效」与「22 项矩阵全量放行」清楚拆开，并将四项二期战略缓办如实挂账，绝不拿协议封典冒充生产开闸。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-neutral mono', text: 'XREPO-02 · ' + (deferred.length || 4) + ' 项战略缓办' }),
        lineageChip('XREPO-02', 'XREPO-02 血缘', 'chip-btn mono', appApi),
      ]),
    ]));

    card.appendChild(h('div', { className: 'inner-slot', style: slotStyle('#F6F9FC', '14px 16px') }, [
      h('div', { className: 'stack-item-head', style: 'margin-bottom:8px;' }, [
        h('div', { className: 'chip-group' }, [
          h('span', { className: 'pill pill-green mono', text: '安装包双公证有效 · artifact_valid=' + String(xrepo.artifact_valid) }),
          h('span', { className: 'pill pill-warn mono tabular-nums', text: '已闭环 ' + xrepo.verified_count + ' / 部分闭环 ' + xrepo.partial_count + ' / 缺口 ' + xrepo.gap_count + ' · ' + xrepo.criteria_label }),
          h('span', { className: 'pill pill-warn mono', text: '全矩阵放行未开闸 · release_verified=' + String(xrepo.release_verified) }),
          h('span', { className: 'pill pill-warn mono', text: '终验总闸保持拦停 · passed=' + String(xrepo.passed) }),
        ]),
        lineageChip('XREPO-02', '查看 XREPO-02 拆分依据 →', 'chip-btn mono', appApi, 'background:#FFFFFF;border:none;'),
      ]),
      h('p', { className: 'muted-note', style: 'color:#0D253D;line-height:1.6;', text: xrepo.plain_summary }),
    ]));

    if (deferred.length) {
      card.appendChild(h('div', { className: 'inspector-block-label', style: 'margin-top:14px;', text: '四项已入账 Wave 2 战略缓办清单（点击编号查看 7 维血缘）' }));
      const row = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;' });
      deferred.forEach(function (item) {
        const chipCard = h('button', {
          type: 'button',
          'data-lineage-id': String(item.id || ''),
          style: slotStyle('#F6F9FC', '11px 13px', 'text-align:left;cursor:pointer;font-family:inherit;display:flex;flex-direction:column;gap:5px;color:#0D253D;'),
        }, [
          h('div', { className: 'stack-item-head' }, [
            h('span', { className: 'pill pill-info mono', text: String(item.id || '') }),
            h('span', { className: 'pill pill-warn', text: '二期缓办' }),
          ]),
          h('strong', { style: 'font-size:12.5px;line-height:1.45;color:#0D253D;', text: trunc(item.scope || item.id || '', 44) }),
          h('span', { className: 'muted-note', style: 'font-size:11.5px;', text: trunc(item.unlock_window_and_gates || '待 Wave 2/4 解锁门禁', 38) }),
        ]);
        chipCard.addEventListener('click', function (ev) { if (fireLineage(item.id, appApi)) ev.stopPropagation(); });
        row.appendChild(chipCard);
      });
      card.appendChild(row);
    }

    const navBtn = h('button', { type: 'button', className: 'btn-secondary', text: '前往架构师治理台账详查 UD/GAP →' });
    navBtn.addEventListener('click', function () {
      if (appApi && typeof appApi.navigate === 'function') appApi.navigate('architect', 'l3');
    });
    card.appendChild(h('div', { className: 'stack-item-head', style: 'margin-top:14px;' }, [
      h('span', { className: 'muted-note', text: '如需按状态和关键词深查全量 30 项 UD 裁定、20 项 GAP 缺口与 4 项缓办，请进入架构师 L3 治理台账。' }),
      navBtn,
    ]));
    hostEl.appendChild(card);
  }

  function buildXrepoDeferredCard(gov, appApi) {
    const xrepo = normalizeXrepo(gov.xrepo_02_split);
    const deferred = Array.isArray(gov.wave2_deferred) ? gov.wave2_deferred : [];
    const card = h('article', { id: 'p09-xrepo-deferred-card', className: 'float-card section-card', 'aria-labelledby': 'p09-xrepo-heading' });

    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p09-xrepo-heading', className: 'card-title', text: '公证真包有效性与 Wave 2 战略缓办诚实边界卡' }),
        h('p', { className: 'card-desc', text: '将「安装包通过 Apple 双公证」与「22 项跨端验收矩阵全量放行」明确解绑，并完整登记四项 Audit-R2 确认入账二期的战略缓办。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-green mono', text: 'XREPO-02 · Audit-R2 ' + xrepo.audit_r2_verdict }),
      ]),
    ]));

    const leftSlot = h('div', { style: slotStyle('#BEFFDB', '16px', 'color:#003824;display:flex;flex-direction:column;gap:10px;') }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:14.5px;color:#003824;', text: '安装包公证真态已验签通过' }),
        h('span', { className: 'pill mono', style: 'background:#FFFFFF;color:#003824;border:none;', text: '安装包双公证有效 · artifact_valid=' + String(xrepo.artifact_valid) }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill', style: 'background:#FFFFFF;color:#003824;border:none;', text: 'Apple 双公证 stapler 验签通过' }),
        h('span', { className: 'pill mono', style: 'background:#FFFFFF;color:#003824;border:none;', text: 'keychainMode=' + xrepo.keychain_mode }),
        h('span', { className: 'pill mono', style: 'background:#FFFFFF;color:#003824;border:none;', text: 'mockKeychain=' + String(xrepo.mock_keychain) }),
      ]),
      h('p', { style: 'margin:0;font-size:13px;line-height:1.6;color:#003824;', text: '桌面成品包已完成 Developer ID 签发、Apple 双公证装订及真机系统钥匙串探针校验，证明安装介质字节完整、签名链可信。' }),
      h('div', { className: 'chip-group' }, [
        lineageChip('XREPO-02', 'XREPO-02 血缘', 'chip-btn mono', appApi, 'background:#FFFFFF;color:#003824;border:none;'),
      ].concat(xrepo.decision_refs.map(function (ref) {
        return lineageChip(ref, ref, 'chip-btn mono', appApi, 'background:#FFFFFF;color:#003824;border:none;');
      }))),
    ]);

    const rightSlot = h('div', { style: slotStyle('#FFF3D6', '16px', 'color:#663C00;display:flex;flex-direction:column;gap:10px;') }, [
      h('div', { className: 'stack-item-head' }, [
        h('strong', { style: 'font-size:14.5px;color:#663C00;', text: '全矩阵放行诚实边界（严禁越界宣称）' }),
        h('div', { className: 'chip-group' }, [
          h('span', { className: 'pill mono', style: 'background:#FFFFFF;color:#663C00;border:none;', text: '全矩阵放行未开闸 · release_verified=' + String(xrepo.release_verified) }),
          h('span', { className: 'pill mono', style: 'background:#FFFFFF;color:#663C00;border:none;', text: '终验总闸保持拦停 · passed=' + String(xrepo.passed) }),
        ]),
      ]),
      h('div', { style: slotStyle('#FFFFFF', '10px 12px', 'color:#663C00;') }, [
        h('div', { className: 'mono tabular-nums', style: 'font-size:13px;font-weight:700;color:#663C00;', text: '已闭环 ' + xrepo.verified_count + ' / 部分闭环 ' + xrepo.partial_count + ' / 缺口 ' + xrepo.gap_count + ' · ' + xrepo.criteria_label }),
        h('div', { style: 'font-size:12px;margin-top:4px;color:#663C00;', text: '实测已闭环 ' + xrepo.verified_count + ' 项 · 部分闭环 ' + xrepo.partial_count + ' 项 · 硬缺口 ' + xrepo.gap_count + ' 项（共 ' + xrepo.total_criteria + ' 项根因核验）' }),
      ]),
      h('p', { style: 'margin:0;font-size:13px;line-height:1.6;color:#663C00;', text: '为什么安装包公证有效不等于 22 项矩阵全量放行？双公证只证明二进制分发安全，而 16 项跨端真机/云端联合条件仍属部分闭环，因此严格维持 release_verified=false 与 passed=false，杜绝把单点签名验绿美化成全量上线通过。' }),
    ]);
    card.appendChild(h('div', { className: 'dual-grid', style: 'margin-bottom:14px;' }, [leftSlot, rightSlot]));

    card.appendChild(h('div', { className: 'inspector-block-label', text: 'Audit-R2 确认入账 Wave 2 的四项战略缓办（不计作已实现证据，不提前解封 Wave 4 扣费/写锁）' }));
    const defGrid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;' });
    if (!deferred.length) {
      defGrid.appendChild(h('div', { style: slotStyle('#F6F9FC', '14px') }, [h('p', { className: 'muted-note', text: '当前数据快照暂未包含 Wave 2 战略缓办清单。' })]));
    } else {
      deferred.forEach(function (item) {
        const refs = extractEntityIds([item.decision_refs], item.owner_and_anchor);
        const refBtns = [lineageChip(item.id, '查看 ' + item.id + ' 血缘 →', 'chip-btn mono', appApi, 'background:#FFFFFF;border:none;')];
        refs.forEach(function (r) { if (r !== item.id) refBtns.push(lineageChip(r, r, 'chip-btn mono', appApi, 'background:#EAF1FF;border:none;')); });
        defGrid.appendChild(h('div', { style: slotStyle('#F6F9FC', '14px', 'display:flex;flex-direction:column;gap:8px;justify-content:space-between;') }, [
          h('div', { style: 'display:flex;flex-direction:column;gap:8px;' }, [
            h('div', { className: 'stack-item-head' }, [
              lineageChip(item.id, String(item.id || ''), 'pill pill-info mono', appApi),
              h('span', { className: 'pill pill-warn', text: '战略缓办' }),
            ]),
            h('strong', { style: 'font-size:13.5px;line-height:1.45;color:#0D253D;', text: String(item.scope || item.id || '') }),
            h('div', { style: slotStyle('#FFFFFF', '8px 10px', 'font-size:12px;color:#3B526B;line-height:1.5;') }, [
              h('div', { style: 'font-weight:700;color:#0D253D;margin-bottom:2px;', text: '缓办原因与当前处理' }),
              h('div', { text: String(item.reason_and_current || '—') }),
            ]),
            h('div', { style: slotStyle('#FFFFFF', '8px 10px', 'font-size:12px;color:#3B526B;line-height:1.5;') }, [
              h('div', { style: 'font-weight:700;color:#0D253D;margin-bottom:2px;', text: '解锁窗口与前置关卡' }),
              h('div', { text: String(item.unlock_window_and_gates || '—') }),
            ]),
            h('div', { style: slotStyle('#EAF1FF', '7px 10px', 'font-size:11.5px;color:#0D253D;line-height:1.45;') }, [
              h('strong', { text: '责任仓与锚点：' }),
              document.createTextNode(String(item.owner_and_anchor || '—')),
            ]),
          ]),
          h('div', { className: 'chip-group', style: 'margin-top:2px;' }, refBtns),
        ]));
      });
    }
    card.appendChild(defGrid);
    return card;
  }

  function buildUnifiedRecords(gov) {
    const records = [];
    const udList = Array.isArray(gov.ud_items) ? gov.ud_items : [];
    const gapList = Array.isArray(gov.gap_items) ? gov.gap_items : [];
    const defList = Array.isArray(gov.wave2_deferred) ? gov.wave2_deferred : [];

    udList.forEach(function (it) {
      const st = classifyState(it.state_kind, it.honest_boundary);
      const refs = extractEntityIds([it.decision_refs], [it.ruling_summary, it.downstream_status, it.honest_boundary].join(' '));
      records.push({
        id: String(it.id || ''), type: 'ud', typeLabel: '待决/已裁 UD',
        metaLine: [it.category, it.priority].filter(Boolean).join(' · '),
        title: String(it.title || it.id || ''), detail: String(it.ruling_summary || ''),
        refIds: refs.filter(function (r) { return r !== it.id; }), refNote: '',
        downstream: String(it.downstream_status || '—'), honestStatus: String(it.honest_boundary || st.label),
        stateBucket: st.bucket, stateCls: st.cls, stateLabel: st.label,
        haystack: [it.id, it.category, it.priority, it.title, it.ruling_summary, (it.decision_refs || []).join(' '), it.downstream_status, it.honest_boundary].join(' ').toLowerCase(),
      });
    });

    gapList.forEach(function (it) {
      const st = classifyState(it.state_kind, it.closure_status);
      const refs = extractEntityIds([it.module_ids, it.wp_ids, it.capability_ids], [it.related_refs, it.close_criteria, it.downstream_progress].join(' '));
      records.push({
        id: String(it.id || ''), type: 'gap', typeLabel: '架构缺口 GAP',
        metaLine: '架构实现缺口',
        title: String(it.title || it.id || ''), detail: String(it.close_criteria || ''),
        refIds: refs.filter(function (r) { return r !== it.id; }), refNote: String(it.related_refs || ''),
        downstream: String(it.downstream_progress || '—'), honestStatus: String(it.closure_status || st.label),
        stateBucket: st.bucket, stateCls: st.cls, stateLabel: st.label,
        haystack: [it.id, it.title, it.related_refs, (it.module_ids || []).join(' '), (it.wp_ids || []).join(' '), it.close_criteria, it.downstream_progress, it.closure_status].join(' ').toLowerCase(),
      });
    });

    defList.forEach(function (it) {
      const st = classifyState('deferred', it.disposition || '战略缓办');
      const refs = extractEntityIds([it.decision_refs], [it.scope, it.reason_and_current, it.unlock_window_and_gates, it.owner_and_anchor].join(' '));
      records.push({
        id: String(it.id || ''), type: 'deferred', typeLabel: '二期战略缓办',
        metaLine: '已入账二期战略缓办 · ' + String(it.disposition || 'DEFERRED_W2_LEDGER'),
        title: String(it.scope || it.id || ''), detail: String(it.reason_and_current || ''),
        refIds: refs.filter(function (r) { return r !== it.id; }), refNote: String(it.owner_and_anchor || ''),
        downstream: String(it.unlock_window_and_gates || '—'), honestStatus: '战略缓办（已入账 Wave 2，未实现）',
        stateBucket: 'deferred', stateCls: st.cls, stateLabel: st.label,
        haystack: [it.id, it.scope, it.reason_and_current, it.unlock_window_and_gates, it.owner_and_anchor, (it.decision_refs || []).join(' '), '战略缓办'].join(' ').toLowerCase(),
      });
    });

    return { records: records, udCount: udList.length, gapCount: gapList.length, defCount: defList.length };
  }

  function buildUdGapTrackerCard(gov, appApi) {
    const built = buildUnifiedRecords(gov);
    const records = built.records;
    const countPill = h('span', { id: 'p09-udgap-count', className: 'pill pill-info tabular-nums', text: records.length + ' / ' + records.length + ' 项' });
    const card = h('article', { id: 'p09-ud-gap-tracker-card', className: 'float-card section-card', 'aria-labelledby': 'p09-tracker-heading' });

    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p09-tracker-heading', className: 'card-title', text: '架构待决裁定与缺口闭环追踪台' }),
        h('p', { className: 'card-desc', text: '统一追踪全部 54 项治理事项（30 项 UD 裁定 + 20 项 GAP 缺口 + 4 项二期缓办），支持按类别、闭环状态与关键词实时过滤，点击任意编号可直达 7 维血缘抽屉。' }),
      ]),
      h('div', { className: 'chip-group' }, [
        h('span', { className: 'pill pill-neutral mono', text: 'UD-01～30 · GAP-01～20 · ' + built.defCount + ' 项缓办' }),
        countPill,
      ]),
    ]));

    let activeType = 'all';
    let activeState = 'all';
    let searchQuery = '';
    const typeBtns = [];
    const stateBtns = [];

    const typeRow = h('div', { className: 'chip-group', role: 'tablist', 'aria-label': '按治理条目类型筛选' });
    [
      ['all', '全部 (' + records.length + ')'],
      ['ud', '待决与已裁 UD (' + built.udCount + ')'],
      ['gap', '架构实现缺口 GAP (' + built.gapCount + ')'],
      ['deferred', '二期战略缓办 (' + built.defCount + ')'],
    ].forEach(function (sp) {
      const btn = h('button', {
        type: 'button', role: 'tab', className: 'chip-btn tabular-nums' + (sp[0] === activeType ? ' is-active' : ''),
        'data-gov-type': sp[0], 'aria-selected': sp[0] === activeType ? 'true' : 'false', text: sp[1],
      });
      btn.addEventListener('click', function () { activeType = sp[0]; syncFilters(); });
      typeBtns.push(btn);
      typeRow.appendChild(btn);
    });

    const stateRow = h('div', { className: 'chip-group', role: 'group', 'aria-label': '按闭环状态筛选' });
    [
      ['all', '全部状态'], ['closed', '已冻结 / 已闭环'], ['partial', '部分闭环 / 待编码'], ['deferred', '战略缓办'],
    ].forEach(function (sp) {
      const btn = h('button', {
        type: 'button', className: 'chip-btn' + (sp[0] === activeState ? ' is-active' : ''),
        'data-gov-state': sp[0], 'aria-pressed': sp[0] === activeState ? 'true' : 'false', text: sp[1],
      });
      btn.addEventListener('click', function () { activeState = sp[0]; syncFilters(); });
      stateBtns.push(btn);
      stateRow.appendChild(btn);
    });

    const searchInput = h('input', {
      id: 'p09-udgap-search', type: 'search',
      placeholder: '筛选编号或关键词，如 UD-29、GAP-01、SOUL-26、计费、净室…',
      'aria-label': '筛选待决裁定与缺口闭环条目',
      style: slotStyle('#FFFFFF', '9px 13px', 'flex:1 1 280px;font-family:inherit;font-size:13.5px;color:#0D253D;'),
    });
    const resetBtn = h('button', { type: 'button', className: 'chip-btn', style: 'background:#EAF1FF;color:#0D253D;border:none;', text: '清空筛选' });
    resetBtn.addEventListener('click', function () {
      activeType = 'all'; activeState = 'all'; searchQuery = ''; searchInput.value = ''; syncFilters();
    });
    searchInput.addEventListener('input', function (ev) { searchQuery = String(ev.target.value || ''); renderTable(); });

    card.appendChild(h('div', { style: slotStyle('#F6F9FC', '12px 14px', 'margin-bottom:14px;display:flex;flex-direction:column;gap:10px;') }, [
      typeRow,
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;' }, [
        stateRow,
        h('div', { style: 'display:flex;flex:1 1 300px;gap:8px;align-items:center;' }, [searchInput, resetBtn]),
      ]),
    ]));

    const tbody = h('tbody');
    card.appendChild(h('div', { className: 'table-wrap', style: 'border:none;' }, [
      h('table', { className: 'data-table', style: 'border:none;' }, [
        h('thead', null, [h('tr', null, ['编号与类型', '白话议题与核心要求', '裁决归宿与关联实体', '下游双仓实态与诚实状态'].map(function (col) {
          return h('th', { style: 'border:none;', text: col });
        }))]),
        tbody,
      ]),
    ]));

    function renderTable() {
      const kw = searchQuery.trim().toLowerCase();
      const matched = records.filter(function (r) {
        if (activeType !== 'all' && r.type !== activeType) return false;
        if (activeState !== 'all' && r.stateBucket !== activeState) return false;
        return !kw || r.haystack.indexOf(kw) >= 0;
      });
      countPill.textContent = matched.length + ' / ' + records.length + ' 项';
      clear(tbody);
      if (!matched.length) {
        tbody.appendChild(h('tr', null, [
          h('td', { colspan: '4', style: TD_STYLE + 'text-align:center;color:#5B718B;padding:18px;', text: '当前筛选条件下暂无匹配治理条目，可清空关键词或切换分类查看全部。' }),
        ]));
        return;
      }

      matched.forEach(function (r) {
        const typeCls = r.type === 'ud' ? 'pill pill-info' : (r.type === 'gap' ? 'pill pill-neutral' : 'pill pill-warn');
        const refWrap = h('div', { className: 'inspector-chip-wrap' }, r.refIds.slice(0, 8).map(function (rid) {
          return lineageChip(rid, rid, 'pill pill-neutral mono', appApi);
        }));
        tbody.appendChild(h('tr', null, [
          h('td', { style: TD_STYLE + 'min-width:136px;' }, [
            h('div', { style: 'display:flex;flex-direction:column;align-items:flex-start;gap:5px;' }, [
              lineageChip(r.id, r.id, 'chip-btn mono', appApi),
              h('span', { className: typeCls, style: 'font-size:11px;padding:3px 9px;', text: r.typeLabel }),
              r.metaLine ? h('span', { className: 'muted-note', style: 'font-size:11px;', text: r.metaLine }) : null,
            ]),
          ]),
          h('td', { style: TD_STYLE + 'min-width:240px;' }, [
            h('div', { style: 'font-weight:600;color:#0D253D;margin-bottom:4px;line-height:1.45;', text: r.title }),
            r.detail ? h('div', { style: 'font-size:12px;color:#3B526B;line-height:1.5;', text: trunc(r.detail, 138) }) : null,
          ]),
          h('td', { style: TD_STYLE + 'min-width:185px;' }, [
            r.refIds.length ? refWrap : h('span', { className: 'muted-note', text: '见右侧实态说明' }),
            r.refNote ? h('div', { className: 'muted-note', style: 'font-size:11.5px;margin-top:5px;line-height:1.45;', text: trunc(r.refNote, 76) }) : null,
          ]),
          h('td', { style: TD_STYLE + 'min-width:240px;' }, [
            h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:5px;' }, [
              h('span', { className: r.stateCls, text: r.stateLabel }),
              h('span', { style: 'font-size:12px;font-weight:600;color:#0D253D;', text: trunc(r.honestStatus, 68) }),
            ]),
            h('div', { style: 'font-size:12px;color:#3B526B;line-height:1.5;', text: trunc(r.downstream, 138) }),
          ]),
        ]));
      });
    }

    function syncFilters() {
      typeBtns.forEach(function (b) {
        const active = b.getAttribute('data-gov-type') === activeType;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      stateBtns.forEach(function (b) {
        const active = b.getAttribute('data-gov-state') === activeState;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderTable();
    }

    renderTable();
    return card;
  }

  function renderP09GovernanceLedger(hostEl, archData, appApi) {
    if (!hostEl) return;
    const gov = (archData && archData.p09_governance) || {};
    removeExisting(hostEl, 'p09-xrepo-deferred-card');
    removeExisting(hostEl, 'p09-ud-gap-tracker-card');
    hostEl.appendChild(buildXrepoDeferredCard(gov, appApi));
    hostEl.appendChild(buildUdGapTrackerCard(gov, appApi));
  }

  global.SoulArchGovernanceViews = {
    renderP03HonestBoundaries: renderP03HonestBoundaries,
    renderP09GovernanceLedger: renderP09GovernanceLedger,
  };
}(window));
