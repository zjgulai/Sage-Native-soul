/* Sage Native AgenticOS 深链定位、章节聚焦、岗位导览路线与 15 页主线底栏引擎 */
(function (global) {
  'use strict';

  const SEATS = ['panorama', 'pm', 'architect', 'rd', 'catalog'];
  const LEVELS = ['l1', 'l2', 'l3'];
  const SEAT_ALIASES = { vault: 'catalog', library: 'catalog', knowledge: 'catalog', contracts: 'catalog', arch: 'architect', pano: 'panorama' };

  const PAGES_15 = [
    ['P01', 'panorama', 'l1', '生态全景 · 业务闭环与供给总览', '先看清 8 步经营闭环、能力转化漏斗与 12 条宪法红线，建立全站统一坐标。'],
    ['P02', 'panorama', 'l2', '分层系统屋 · 13 页面与 8 大服务', '理解客户端 13 个交互页面与平台 8 大后台服务如何各司其职、互不越界。'],
    ['P03', 'panorama', 'l3', '演进路线图 · 三仓发版与诚实边界', '明确四波演进准入准出与当前已就绪边界，严分设计规范与生产放行。'],
    ['P04', 'pm', 'l1', '经营价值导图 · 3 主链与 13 价值流', '顺着三条经营主链看懂客户需求如何转化为可复用的标准业务能力。'],
    ['P05', 'pm', 'l2', '能力矩阵 · 53 位数字专家与 52 验收场景', '逐格核对 10 域 108 项能力、53 位固定专家编制与 52 个真实经营验收场景。'],
    ['P06', 'pm', 'l3', '上架工厂 · 五步组装、定价与 18 工作包', '掌握五步上架流水线、UD-29 套餐定价试算与首批 18 个能力工作包进度。'],
    ['P07', 'architect', 'l1', '六仓收敛 · 108 能力与三口径消歧', '核清六大来源仓如何去重收敛为 108 项能力，严防三套统计分母混算。'],
    ['P08', 'architect', 'l2', '领域本体 · 25 实体与双层闭环状态机', '用 25 个核心实体与「9 态事项 + 8 阶段工单」状态机守住结果导向主线。'],
    ['P09', 'architect', 'l3', '治理矩阵 · 知识保鲜、DEV-10 与 54 项台账', '通盘跟踪 6×4 知识半衰期、16 个底座施工包与 UD/GAP/缓办全量治理台账。'],
    ['P10', 'rd', 'l1', '信任域网关 · 四区隔离与三路鉴权', '守牢桌面、云端、外网四重信任边界与三条隔离鉴权通道，杜绝越权穿透。'],
    ['P11', 'rd', 'l2', '全链路追溯 · 92 符号、131 错误码与 MCP', '一站核对跨端代码锚点、131 项全局错误码、四大确定性核算器与 11 个 MCP 工具。'],
    ['P12', 'rd', 'l3', '.sagepack 预检沙盒 · 五簇雷达校验', '提交能力包前跑通五簇字段与净室规则预检，把协议缺陷拦在提报之前。'],
    ['P13', 'catalog', 'l1', '联邦检索 · ⌘K 全库搜索与七维星系', '一键穿透检索决策、术语、能力、专家、契约、工作流与正式文档全部索引。'],
    ['P14', 'catalog', 'l2', '消歧矩阵 · 五组易混概念与 88 决策演进', '把五组最高频易混边界讲透，并按五阶段纵览 88 项核心裁决与 106 项术语。'],
    ['P15', 'catalog', 'l3', '三栏原文精读台 · 权威文档与跨端契约', '左选四层目录、中读原文与 Schema 结构、右联七维血缘，直达唯一真源。'],
  ];

  const TOUR_ROUTES = [
    {
      id: 'founder', role: '创始人 / 业务负责人', badge: '3 站速通',
      desc: '先看生意闭环、再看系统分工，直达上架定价试算。',
      stops: [['panorama', 'l1', 'P01 生态全景'], ['panorama', 'l2', 'P02 分层系统屋'], ['pm', 'l3', 'P06 上架与定价']],
    },
    {
      id: 'pm', role: '产品经理', badge: '4 站实战',
      desc: '从价值流导图、能力与专家编队到上架工厂与概念消歧。',
      stops: [['pm', 'l1', 'P04 价值导图'], ['pm', 'l2', 'P05 能力与编队'], ['pm', 'l3', 'P06 上架工厂'], ['catalog', 'l2', 'P14 消歧与决策']],
    },
    {
      id: 'architect', role: '系统与知识架构师', badge: '4 站深潜',
      desc: '深潜六仓收敛、25 实体状态机、治理矩阵与锁步发版。',
      stops: [['architect', 'l1', 'P07 六仓收敛'], ['architect', 'l2', 'P08 本体状态机'], ['architect', 'l3', 'P09 治理矩阵'], ['panorama', 'l3', 'P03 路线与发版']],
    },
    {
      id: 'rd', role: '全栈与 Agent 研发', badge: '4 站接入',
      desc: '穿透四重网关、代码错误码追溯、预检沙盒与协议精读台。',
      stops: [['rd', 'l1', 'P10 信任域网关'], ['rd', 'l2', 'P11 追溯与 MCP'], ['rd', 'l3', 'P12 预检沙盒'], ['catalog', 'l3', 'P15 原文精读台']],
    },
  ];

  const BARE_STATUS_MAP = {
    explicit_gap: '显式登记待建缺口 · explicit_gap',
    'explicit_gap 永久禁签': '显式登记待建缺口（永久禁签）· explicit_gap',
    wave2_plus: '二期规划占位锁 · wave2_plus',
    mvp: '首发核心流 · mvp',
    preparing: '准备中（暂未开放扣费）· preparing',
    listed: '已上架目录 · listed',
    read_only: '安全只读封顶 · read_only',
    active_transition: '过渡兼容窗口期内 · active_transition',
    'verified-written': '已书面独立复验 · verified-written',
    'oral-relayed': '口头转述待补签 · oral-relayed',
    partial: '部分接线待闭环 · partial',
    planned_wave4: '第四波规划待建 · planned_wave4',
    'dev00-gated': '待过启动门禁 · dev00-gated',
    DEFERRED_W2_LEDGER: '已入账二期战略缓办 · DEFERRED_W2_LEDGER',
    '架构缺口 · partial': '部分接线待闭环 · partial',
    'Wave 2 战略缓办 · DEFERRED_W2_LEDGER': '已入账二期战略缓办 · DEFERRED_W2_LEDGER',
  };
  const BARE_STATUS_CI = Object.create(null);
  Object.keys(BARE_STATUS_MAP).forEach(function (k) { BARE_STATUS_CI[k.toLowerCase()] = BARE_STATUS_MAP[k]; });

  const DOC = {
    constitution: 'CONSTITUTION.md',
    context: 'CONTEXT.md',
    d87: 'docs/decisions/D-87-constitution-unification.md',
    d88: 'docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md',
    decisions: 'docs/architecture/sage-decisions-native-agenticos-stable.md',
    ledger: 'docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md',
    modules: 'docs/product/sage-prd-modules-and-nodes-spec-stable.md',
    master: 'docs/product/sage-prd-native-operating-system-master-stable.md',
    mece: 'docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md',
    mvp: 'docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md',
    dev10: 'docs/workflows/sage-dev-10-platform-ledger-stable.md',
    binding: 'docs/contracts/bindings/capability-binding.v1.json',
    seats: 'docs/contracts/bindings/seat-bindings.v1.json',
    taxonomy: 'docs/contracts/catalogs/seller-taxonomy-117.v1.json',
    acceptance: 'docs/api/sage-standard-six-type-access-and-acceptance-stable.md',
    playbook: 'docs/product/pm-capability-rd-and-onboarding-playbook-stable.md',
    compat: 'docs/contracts/registries/sage-compatibility-matrix-v1.json',
    mcp: 'docs/contracts/registries/sage-mcp-tools-v1.json',
    sanitize: 'docs/contracts/sage-d04-05-seller-sanitization-v1.json',
    commercial: 'docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json',
    signoff: 'docs/governance/supply-admission-founder-signoff-2026-12-25.md',
  };

  let activeTour = null;
  let lastRouteDetail = null;

  function h(tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k];
      else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) {
      if (c !== null && c !== undefined && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  }
  function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }
  function mapSeat(raw) {
    const k = String(raw || '').trim().toLowerCase().replace(/^seat-/, '');
    const m = SEAT_ALIASES[k] || k;
    return SEATS.indexOf(m) >= 0 ? m : 'panorama';
  }
  function mapLevel(raw, fallback) {
    const k = String(raw || '').trim().toLowerCase();
    if (LEVELS.indexOf(k) >= 0) return k;
    const fb = String(fallback || 'l1').trim().toLowerCase();
    return LEVELS.indexOf(fb) >= 0 ? fb : 'l1';
  }
  function isReadablePath(p) { return Boolean(p && /\.(md|json)$/i.test(String(p).trim())); }

  function parseHash(hashStr, fallbackLevelMap) {
    const raw = String(hashStr || '').replace(/^#/, '');
    const qIdx = raw.indexOf('?');
    const segs = (qIdx >= 0 ? raw.slice(0, qIdx) : raw).trim().split('/').filter(Boolean);
    const seat = mapSeat(segs[0] || 'panorama');
    const fb = fallbackLevelMap && fallbackLevelMap[seat] ? fallbackLevelMap[seat] : 'l1';
    const level = segs[1] ? mapLevel(segs[1], fb) : mapLevel('', fb);
    const sp = qIdx >= 0 ? new URLSearchParams(raw.slice(qIdx + 1)) : null;
    const drawer = sp ? String(sp.get('drawer') || sp.get('lineage') || '').trim() : '';
    const params = {
      doc: sp ? String(sp.get('doc') || '').trim() : '',
      focus: sp ? String(sp.get('focus') || '').trim() : '',
      drawer: drawer,
      q: sp ? String(sp.get('q') || '').trim() : '',
    };
    return { seat: seat, level: level, params: params, lineageId: drawer };
  }

  function buildHash(seat, level, params) {
    const base = '#seat-' + mapSeat(seat) + '/' + mapLevel(level, 'l1');
    if (!params || typeof params !== 'object') return base;
    const sp = new URLSearchParams();
    ['doc', 'focus', 'drawer', 'q'].forEach(function (k) {
      const val = params[k] !== undefined && params[k] !== null ? String(params[k]).trim() : '';
      if (val) sp.set(k, val);
    });
    const qs = sp.toString();
    return qs ? (base + '?' + qs) : base;
  }

  function resolveEntityDoc(lineageRes, entityId) {
    const res = lineageRes && typeof lineageRes === 'object' ? lineageRes : {};
    const eid = String(res.entity_id || entityId || '').trim();
    const et = String(res.entity_type || '').toLowerCase();
    const cleanFocus = eid.indexOf('glossary:') === 0 ? eid.slice(9).trim() : eid;

    const direct = String(res.doc_path || res.source_path || res.path || '').trim();
    if (isReadablePath(direct)) return { doc: direct, focus: cleanFocus === direct ? '' : cleanFocus };
    if (isReadablePath(eid)) return { doc: eid, focus: '' };

    let doc = '';
    if (/^D-87$/i.test(eid)) doc = DOC.d87;
    else if (/^D-88$/i.test(eid)) doc = DOC.d88;
    else if (/^D-(?:0[1-9]|[1-7]\d|8[0-6])$/i.test(eid)) doc = DOC.decisions;
    else if (/^T0[1-4]$/i.test(eid)) doc = DOC.signoff;
    else if (/^INV-(?:0[1-9]|1[0-2])$/i.test(eid) || et === 'invariant') doc = DOC.constitution;
    else if (eid.indexOf('glossary:') === 0 || et === 'glossary') doc = DOC.context;
    else if (/^(?:UD-\d+|GAP-\d+|SOUL-2[67]|STORE-16|XREPO-0[26])$/i.test(eid) || et === 'ud_decision' || et === 'arch_gap' || et === 'wave2_deferred' || et === 'xrepo_split') doc = DOC.ledger;
    else if (/^(?:MGT-\d+|AGT-\d+|BVS-\d+|CVS-\d+|M(?:0[1-9]|1[0-3])|SVC-0[1-8]|WP-.+)$/i.test(eid) || et === 'expert' || et === 'desktop_module' || et === 'platform_service' || et === 'value_stream' || et === 'work_package') doc = DOC.modules;
    else if (/^(?:LOOP-0[1-8]|RG-0[1-7]|RT-0[1-5])$/i.test(eid) || et === 'operating_loop' || et === 'replay_gate' || et === 'runtime_gate') doc = DOC.master;
    else if (/^(?:D(?:0[1-9]|10)(?:-\d{2})?|CON-0[1-8])$/i.test(eid) || et === 'domain' || et === 'capability' || et === 'conflict') doc = DOC.mece;
    else if (/^(?:ST-00[1-9]|wf-.+)$/i.test(eid) || et === 'workflow') doc = DOC.mvp;
    else if (/^P-(?:0[1-9]|1[0-6])[a-z]?$/i.test(eid) || et === 'dev10_pkg') doc = DOC.dev10;
    else if (/^CB-/i.test(eid) || et === 'binding') doc = DOC.binding;
    else if (/^BUNDLE-COLD-/i.test(eid) || et === 'bundle') doc = DOC.seats;
    else if (/^SCN-/i.test(eid) || et === 'scenario') doc = DOC.taxonomy;
    else if (/^(?:C\d{2}|E2E\d{2})$/i.test(eid) || et === 'acceptance_scenario') doc = DOC.acceptance;
    else if (/^R(?:0[1-9]|10)$/i.test(eid) || et === 'redline') doc = DOC.playbook;
    else if (/^(?:TR-.+|R[1-4])$/i.test(eid) || et === 'clock' || et === 'rollback') doc = DOC.compat;
    else if (/^sage_/i.test(eid) || et === 'mcp_tool') doc = DOC.mcp;
    else if (/^RULE-/i.test(eid) || et === 'sanitization_rule') doc = DOC.sanitize;
    else if (/^purchase-2026-12$/i.test(eid) || /^(?:pro|pro_plus|ultra|teams|enterprise|credits_pack_.+)$/i.test(eid) || et === 'commercial' || et === 'commercial_sku') doc = DOC.commercial;
    else if (et === 'decision') doc = DOC.decisions;

    if (!doc) {
      const contracts = res.links && Array.isArray(res.links.contracts) ? res.links.contracts : [];
      const firstDoc = contracts.find(function (c) { return isReadablePath(c); });
      doc = firstDoc ? String(firstDoc).trim() : DOC.constitution;
    }
    return { doc: doc, focus: cleanFocus === doc ? '' : cleanFocus };
  }

  function openTermInReader(entry) {
    if (!entry || typeof entry !== 'object') return;
    const resolved = resolveEntityDoc(null, String(entry.lineage_id || entry.code || '').trim());
    const focus = resolved.focus || String(entry.code || '').replace(/^glossary:/, '').trim();
    if (global.SoulApp && typeof global.SoulApp.openReader === 'function') global.SoulApp.openReader(resolved.doc, focus);
  }

  function syncP15DocHash(docPath, focus) {
    const nextHash = buildHash('catalog', 'l3', { doc: String(docPath || '').trim(), focus: String(focus || '').trim() });
    if (global.location.hash !== nextHash) history.replaceState(null, '', global.location.search + nextHash);
    if (global.SoulApp && typeof global.SoulApp.syncLastHash === 'function') global.SoulApp.syncLastHash(global.location.hash || nextHash);
  }

  function buildFocusNeedles(rawFocus) {
    const clean = String(rawFocus || '').replace(/^glossary:/i, '').trim();
    if (!clean) return [];
    const list = [clean];
    const paren = clean.match(/[（(]([^（）()]{2,40})[）)]/);
    if (paren && paren[1]) list.push(paren[1].trim());
    const prefix = clean.split(/[（(]/)[0].trim();
    if (prefix && prefix.length >= 2 && list.indexOf(prefix) < 0) list.push(prefix);
    return list;
  }

  function textMatchesAny(txt, needles) {
    const low = String(txt || '').toLowerCase();
    if (!low) return false;
    for (let i = 0; i < needles.length; i += 1) {
      if (low.indexOf(needles[i].toLowerCase()) >= 0) return true;
    }
    return false;
  }

  function isTocElement(el) {
    return Boolean(el && el.closest && (el.classList.contains('sv-toc-btn') || el.closest('.sv-toc-btn')));
  }

  function findFocusMatch(stage, needles) {
    if (!stage || !needles.length) return null;
    const headings = stage.querySelectorAll('.sv-md-body h1, .sv-md-body h2, .sv-md-body h3, .sv-md-body h4');
    for (let i = 0; i < headings.length; i += 1) {
      if (!isTocElement(headings[i]) && textMatchesAny(headings[i].textContent, needles)) return headings[i];
    }
    const tableRows = stage.querySelectorAll('.sv-md-table tbody tr');
    for (let i = 0; i < tableRows.length; i += 1) {
      const firstCell = tableRows[i].querySelector('td:first-child, th:first-child');
      if (firstCell && textMatchesAny(firstCell.textContent, needles)) return tableRows[i];
    }
    const leadBlocks = stage.querySelectorAll('.sv-md-body li, .sv-md-body p');
    for (let i = 0; i < leadBlocks.length; i += 1) {
      const lead = leadBlocks[i].querySelector('strong, code');
      if (lead && textMatchesAny(lead.textContent, needles)) return leadBlocks[i];
    }
    const kvRows = stage.querySelectorAll('.kv-row');
    for (let i = 0; i < kvRows.length; i += 1) {
      if (textMatchesAny(kvRows[i].textContent, needles)) return kvRows[i];
    }
    const general = stage.querySelectorAll('.sv-md-body tr, .sv-md-table tbody tr, .sv-md-body li, .sv-md-body p, .sv-md-body blockquote, .kv-row');
    for (let i = 0; i < general.length; i += 1) {
      if (!isTocElement(general[i]) && textMatchesAny(general[i].textContent, needles)) return general[i];
    }
    const pre = stage.querySelector('pre.sv-code-dark');
    if (pre && textMatchesAny(pre.textContent, needles)) {
      if (pre.hidden && pre.parentElement) {
        const toggleBtn = pre.parentElement.querySelector('button');
        if (toggleBtn) toggleBtn.click();
      }
      const lines = String(pre.textContent || '').split('\n');
      const hitIdx = lines.findIndex(function (ln) { return textMatchesAny(ln, needles); });
      if (hitIdx >= 0) {
        clear(pre);
        if (hitIdx > 0) pre.appendChild(document.createTextNode(lines.slice(0, hitIdx).join('\n') + '\n'));
        const markEl = document.createElement('mark');
        markEl.textContent = lines[hitIdx];
        pre.appendChild(markEl);
        if (hitIdx < lines.length - 1) pre.appendChild(document.createTextNode('\n' + lines.slice(hitIdx + 1).join('\n')));
        return markEl;
      }
    }
    return null;
  }

  function handleP15Rendered(ev) {
    const detail = (ev && ev.detail) || {};
    const stage = detail.stage;
    const rawFocus = String(detail.focus || '').replace(/^glossary:/i, '').trim();
    const docPath = String(detail.path || '').trim();
    if (!stage || !rawFocus || rawFocus === docPath || rawFocus === docPath.split('/').pop()) return;
    const matchEl = findFocusMatch(stage, buildFocusNeedles(rawFocus));
    if (!matchEl) return;
    matchEl.classList.add('p15-focus-highlight');
    matchEl.setAttribute('data-focus-hit', rawFocus);
    stage.insertBefore(h('div', { className: 'p15-focus-banner', role: 'status', text: '已精准定位章节/词条：' + rawFocus }), stage.firstChild);
    if (typeof matchEl.scrollIntoView === 'function') matchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function getTourRoute(routeId) { return TOUR_ROUTES.find(function (r) { return r.id === routeId; }) || null; }

  function ensureTourBar() {
    let bar = document.getElementById('soul-tour-progress-bar');
    if (bar) return bar;
    const host = document.querySelector('.main-shell > .container') || document.body;
    bar = h('aside', { id: 'soul-tour-progress-bar', 'aria-label': '角色导览路线进度条' });
    bar.hidden = true;
    host.appendChild(bar);
    return bar;
  }

  function syncTourCardButtons() {
    const root = document.getElementById('p01-tour-root');
    if (!root) return;
    root.querySelectorAll('.tour-route-btn[data-tour-route]').forEach(function (btn) {
      const active = Boolean(activeTour && btn.getAttribute('data-tour-route') === activeTour.routeId);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderTourBar() {
    const bar = ensureTourBar();
    clear(bar);
    syncTourCardButtons();
    if (!activeTour) { bar.hidden = true; return; }
    const route = getTourRoute(activeTour.routeId);
    if (!route) { bar.hidden = true; return; }
    const idx = Math.max(0, Math.min(activeTour.stepIdx, route.stops.length - 1));
    const isLast = idx >= route.stops.length - 1;
    const nextStop = isLast ? null : route.stops[idx + 1];

    const left = h('div', { style: 'display:flex;align-items:center;flex-wrap:wrap;gap:8px;border:none;' }, [
      h('span', { className: 'pill pill-info', text: route.role }),
      h('span', { className: 'pill pill-neutral tabular-nums', text: '第 ' + (idx + 1) + ' / ' + route.stops.length + ' 站' }),
    ]);
    route.stops.forEach(function (st, i) {
      const pill = h('button', { type: 'button', className: 'chip-btn tour-step-pill' + (i === idx ? ' is-active' : ''), text: (i + 1) + '. ' + st[2] });
      pill.addEventListener('click', function () {
        activeTour.stepIdx = i;
        renderTourBar();
        if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate(st[0], st[1]);
      });
      left.appendChild(pill);
    });

    const nextBtn = h('button', {
      type: 'button', id: 'tour-next-step-btn', className: 'btn-primary', 'data-tour-next': 'true',
      text: isLast ? '完成导览 · 返回生态全景 →' : ('下一站：' + nextStop[2] + ' →'),
    });
    nextBtn.addEventListener('click', function () {
      if (isLast) {
        activeTour = null; renderTourBar();
        if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate('panorama', 'l1');
        return;
      }
      activeTour.stepIdx = idx + 1; renderTourBar();
      if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate(nextStop[0], nextStop[1]);
    });
    const exitBtn = h('button', { type: 'button', id: 'tour-exit-btn', className: 'chip-btn', text: '退出导览' });
    exitBtn.addEventListener('click', function () { activeTour = null; renderTourBar(); });

    bar.appendChild(left);
    bar.appendChild(h('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;border:none;' }, [nextBtn, exitBtn]));
    bar.hidden = false;
  }

  function startTour(routeId) {
    const route = getTourRoute(routeId);
    if (!route || !route.stops.length) return;
    activeTour = { routeId: route.id, stepIdx: 0 };
    renderTourBar();
    const first = route.stops[0];
    if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate(first[0], first[1]);
  }

  function mountP01TourCard() {
    let host = document.getElementById('p01-tour-root');
    if (!host) {
      const pane = document.getElementById('pane-panorama-l1');
      if (!pane) return;
      host = h('div', { id: 'p01-tour-root' });
      pane.insertBefore(host, pane.firstChild);
    }
    if (host.querySelector('.tour-quick-card')) { syncTourCardButtons(); return; }
    clear(host);
    const grid = h('div', { className: 'tour-route-grid' }, TOUR_ROUTES.map(function (r) {
      const btn = h('button', { type: 'button', className: 'tour-route-btn', 'data-tour-route': r.id, 'aria-pressed': 'false' }, [
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;border:none;' }, [
          h('strong', { style: 'font-size:14px;color:#0D253D;border:none;', text: r.role }),
          h('span', { className: 'pill pill-info tabular-nums', text: r.badge }),
        ]),
        h('div', { style: 'font-size:12.5px;color:#3B526B;line-height:1.5;border:none;', text: r.desc }),
        h('div', { className: 'muted-note', style: 'font-size:11.5px;border:none;', text: r.stops.map(function (s) { return s[2]; }).join(' → ') }),
      ]);
      btn.addEventListener('click', function () { startTour(r.id); });
      return btn;
    }));
    host.appendChild(h('section', { className: 'float-card section-card tour-quick-card', 'aria-label': '按岗位选择 3 分钟导览路线' }, [
      h('div', { className: 'card-head', style: 'margin-bottom:12px;' }, [
        h('div', null, [
          h('h2', { className: 'card-title', text: '按岗位选择 3 分钟主线导览（15 页无迷路速通）' }),
          h('p', { className: 'card-desc', text: '点选你的角色路线，底部进度条将按业务主线带你逐站浏览关键页面，随时可切换或退出。' }),
        ]),
        h('span', { className: 'pill pill-green', text: '4 条角色路线' }),
      ]),
      grid,
    ]));
    syncTourCardButtons();
  }

  function mountStoryPedals() {
    PAGES_15.forEach(function (pg, idx) {
      const pane = document.getElementById('pane-' + pg[1] + '-' + pg[2]);
      if (!pane || pane.querySelector('.story-pedal[data-pedal-view="' + pg[0] + '"]')) return;
      const prev = PAGES_15[(idx - 1 + PAGES_15.length) % PAGES_15.length];
      const next = PAGES_15[(idx + 1) % PAGES_15.length];
      const prevBtn = h('button', { type: 'button', className: 'btn-secondary story-pedal-prev', text: '← 上一页：' + prev[3] });
      prevBtn.addEventListener('click', function () {
        if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate(prev[1], prev[2]);
      });
      const nextBtn = h('button', { type: 'button', className: 'btn-primary story-pedal-next', text: '下一页：' + next[3] + ' →' });
      nextBtn.addEventListener('click', function () {
        if (global.SoulApp && typeof global.SoulApp.navigate === 'function') global.SoulApp.navigate(next[1], next[2]);
      });
      pane.appendChild(h('nav', { className: 'story-pedal', 'data-pedal-view': pg[0], 'aria-label': pg[0] + ' 主线导览底栏' }, [
        h('div', { className: 'story-pedal-inner' }, [
          h('div', { className: 'story-pedal-conclusion' }, [
            h('span', { className: 'pill pill-info tabular-nums', text: pg[0] + ' / 15 · 本页核心结论' }),
            h('p', { className: 'muted-note', style: 'color:#0D253D;margin-top:4px;border:none;', text: pg[4] }),
          ]),
          h('div', { className: 'story-pedal-actions' }, [prevBtn, nextBtn]),
        ]),
      ]));
    });
  }

  function humanizeBareStatusBadges(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (!scope || !scope.querySelectorAll) return;
    const nodes = scope.querySelectorAll('.pill, td, .lineage-drawer .muted-note');
    for (let i = 0; i < nodes.length; i += 1) {
      const el = nodes[i];
      if (!el || el.children.length > 0) continue;
      if (el.closest && el.closest('pre, code, textarea, input, select, svg, #p15-reader-root .sv-md-body')) continue;
      const raw = (el.textContent || '').trim();
      if (!raw || raw.length > 48) continue;
      const mapped = BARE_STATUS_MAP[raw] || BARE_STATUS_CI[raw.toLowerCase()];
      if (mapped && el.textContent !== mapped) el.textContent = mapped;
    }
  }

  function onRouteSettled(detail) {
    const info = detail || {};
    lastRouteDetail = info;
    mountP01TourCard();
    mountStoryPedals();
    if (activeTour) {
      const route = getTourRoute(activeTour.routeId);
      if (route) {
        const hit = route.stops.findIndex(function (s) { return s[0] === info.seat && s[1] === info.level; });
        if (hit >= 0) activeTour.stepIdx = hit;
      }
      renderTourBar();
    }
    humanizeBareStatusBadges((info.seat && document.getElementById('seat-' + info.seat)) || document.body);
    const params = info.params || {};
    if (info.seat === 'catalog' && info.level === 'l1' && params.q && !info.skipAutoQuery && global.SoulVaultMacroViews && typeof global.SoulVaultMacroViews.focusSearch === 'function') {
      global.SoulVaultMacroViews.focusSearch(params.q, 'all');
    }
    if (info.seat === 'catalog' && info.level === 'l3' && params.doc && !info.skipAutoDoc && global.SoulVaultReaderViews && typeof global.SoulVaultReaderViews.selectFile === 'function') {
      global.SoulVaultReaderViews.selectFile(params.doc, params.focus || '', params.focus || '');
    }
    global.dispatchEvent(new CustomEvent('soul:route-changed', { detail: info }));
  }

  global.addEventListener('soul:p15-rendered', handleP15Rendered);

  global.SoulDeeplinkTour = {
    parseHash: parseHash, buildHash: buildHash, resolveEntityDoc: resolveEntityDoc,
    openTermInReader: openTermInReader, syncP15DocHash: syncP15DocHash,
    humanizeBareStatusBadges: humanizeBareStatusBadges, onRouteSettled: onRouteSettled,
    startTour: startTour, getLastRoute: function () { return lastRouteDetail; },
  };
}(window));
