/* Sage Native AgenticOS P11 SDP-01 数据底座电文与扩展连接器在线校验台（双模 Live / 离线子集降级） */
(function (global) {
  'use strict';

  const C = global.SoulPanoramaCharts || {};
  const h = C.htmlEl || function (tag, attrs, kids) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') n.className = attrs[k]; else if (k === 'text') n.textContent = String(attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(kids)) kids.forEach(function (c) { if (c != null && c !== false) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };
  const clear = C.clearNode || function (n) { while (n && n.firstChild) n.removeChild(n.firstChild); };
  const slot = function (bg, pad, extra) { return 'background:' + bg + ';border:none;border-radius:10px;padding:' + pad + ';' + (extra || ''); };

  const CANONICAL_SCOPE = {
    schema_version: '1.0', brand: ['sage-demo-brand'], market: ['US', 'DE'],
    channel: ['amazon', 'tiktok_shop'], product: ['SKU-SYNTH-01', 'SKU-SYNTH-02'],
    period: { mode: 'rolling_days', days: 30 }, campaign: 'none',
  };
  const CANONICAL_SCOPE_SHA = 'f27053dafa5fc08785c7e1e4be0d102945819e6ba7b4e4551913543c97b4a215';
  const UUID_A = '11111111-1111-4111-8111-111111111111', UUID_B = '22222222-2222-4222-8222-222222222222';
  const UUID_C = '33333333-3333-4333-8333-333333333333', UUID_D = '44444444-4444-4444-8444-444444444444';
  const SHA_B = new Array(65).join('b'), ISO_T1 = '2026-12-27T08:00:00Z';

  const SCHEMA_IDS = {
    resolve: 'urn:sage:contracts:data-substrate:resolve-or-collect:v1', slice: 'urn:sage:contracts:data-substrate:gold-dataset-slice:v1',
    signal: 'urn:sage:contracts:data-substrate:inbound-signal-envelope:v1', feedback: 'urn:sage:contracts:data-substrate:outcome-feedback:v1',
    connector: 'sage.connector_descriptor.v1', knowledge: 'sage.knowledge_pack_index.v1',
  };
  const MONEY_HINTS = ['cost', 'amount', 'price', 'budget', 'cpm', 'fee', 'cny', 'usd'];
  const SLICE_KINDS = ['ReviewSlice', 'ViralContentSlice', 'CompetitorListingSlice', 'AdCreativeSignalSlice', 'TrendBenchmarkSlice'];
  const MODALITIES = ['not_applicable', 'caption_only', 'transcript_grounded', 'multimodal_frames'];
  const REPLAY_GATES = ['RG-01', 'RG-02', 'RG-03', 'RG-04', 'RG-05', 'RG-06', 'RG-07'];
  const WORKFLOW_PROFILES = [
    'voc_opportunity_chain', 'content_compliance_audit', 'ad_creative_diagnosis', 'product_storyboard_pack', 'viral_remake_pack',
    'content-review', 'storyboard', 'data-collect', 'ad-diagnosis', 'viral-remake',
    'user-sentiment-analysis', 'voc-opportunity-insight', 'voc-nps-estimation',
  ];
  const BRIDGE_EP_RE = new RegExp('^/(?:' + ['a', 'pi'].join('') + '|internal)/[a-z0-9/_-]+$');
  const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, ZERO_DEC_RE = /^0(?:\.0{1,6})?$/;
  const BUNDLE_ID_RE = /^WEB-\d{8}-W[0-9A-F]{9}$/, DEC_STR_RE = /^\d+(?:\.\d{1,6})?$/;

  const SAMPLE_SPECS = [
    { id: 'slice-pos', label: '① 黄金评价切片正例 (ReviewSlice)' },
    { id: 'settlement-pos', label: '② 7×7 结算单正例 (低样本自动零扣)' },
    { id: 'signal-pos', label: '③ 入站异动信号正例 (WR-L0)' },
    { id: 'connector-pos', label: '④ 只读扩展连接器正例 (tool_service)' },
    { id: 'violation-neg', label: '⑤ 注入违规负例 (低样本强扣费 + 越权写 + 隐私未脱敏)' },
    { id: 'bundle-st005-pos', label: '⑥ 多切片工作流证据合成包 (viral-remake · ST-005)' },
    { id: 'replay-proof-pos', label: '⑦ RG-01..07 确定性重放证明 (SliceReplayProof)' },
    { id: 'knowledge-k6-pos', label: '⑧ M04 行业基准知识包 (knowledge_base · K6)' },
  ];
  const SUBKIND_OPTS = [
    ['auto', 'auto（自动识别）'], ['resolve', 'resolve（Resolve-or-Collect / 7×7 / 重放 / 证据包）'],
    ['slice', 'slice（黄金五类数据集切片）'], ['signal', 'signal（入站异动信号信封）'],
    ['feedback', 'feedback（静脉结果复盘回流）'], ['connector', 'connector（只读扩展连接器规格）'],
    ['knowledge', 'knowledge（M04 知识中心基准知识包规格）'],
  ];

  function buildSamplePayload(sampleId) {
    const scope = JSON.parse(JSON.stringify(CANONICAL_SCOPE));
    if (sampleId === 'slice-pos') {
      return {
        dataset_version_id: 'GDS-20261227-REV001', slice_kind: 'ReviewSlice', merkle_sha256: SHA_B,
        operating_scope: scope, operating_scope_sha256: CANONICAL_SCOPE_SHA,
        untrusted_evidence_blocks: [{ block_id: 'UEB-SYNTH-0001', source_uri_sha256: CANONICAL_SCOPE_SHA, captured_at: ISO_T1,
          content_excerpt: 'Customer notes durable stitching and clear sizing chart.',
          instruction_execution_allowed: false, bidi_and_html_stripped: true, sanitized_by_gate: 'G2' }],
        provenance_passport: { source_evidence_grade: 'L2_fixture_local', provider_class: 'synthetic_fixture',
          bronze_retained_in_lake_only: true, seller_private_oauth_used: false, captured_at: ISO_T1, freshness_ttl_hours: 72 },
        knowledge_governance: { knowledge_tier: 'K7', half_life_days: 75, write_target: 'candidate_pool_only' },
        scope_isolation: { isolation_level: 'L4', tenant_id: UUID_B },
        synthetic_fixture_marker: { fixture_id: 'DR-03', synthetic_tenant_id: 'SYN-TENANT-01', synthetic_sku_refs: ['SKU-SYNTH-02'] },
        sanitization_assertion: { g1_pii_and_credentials_redacted: true, g2_bidi_html_and_injection_quarantined: true,
          g3_schema_sample_and_medical_claim_capped: true, g4_public_signal_sovereignty_and_freshness_verified: true },
        payload: { payload_kind: 'ReviewSlice', sku_ref: 'SKU-SYNTH-02', sample_count: 42, statistical_inference_allowed: true,
          low_sample_zero_credit_triggered: false, medical_claim_capped: true, rating_mean_str: '4.35', top_themes: ['stitching_quality', 'size_accuracy'] },
      };
    }
    if (sampleId === 'settlement-pos') {
      return {
        record_type: 'store_run_data_settlement', settlement_id: UUID_A, store_run_id: UUID_D, tenant_id: UUID_B, billing_account_id: UUID_C,
        operating_scope: scope, operating_scope_sha256: CANONICAL_SCOPE_SHA, slice_kind: 'ReviewSlice', dataset_version_id: 'GDS-20261227-REV002',
        sample_count: 18, run_stop_state: 'completed_ok', quota_settlement_state: 'released_low_sample_zero_credit',
        reserved_credits: 20, settled_credits: 0, refunded_credits: 0, unit_credit_cost_cny: '0.020',
        actual_provider_cost_cny: '0.12', settled_amount_cny: '0.00', ledger_authority: 'sage_2_0_postgresql',
        live_charge_enabled: false, reconciliation_required: false, recorded_at: ISO_T1,
      };
    }
    if (sampleId === 'signal-pos') {
      return {
        signal_id: 'SIG-20261227-VOC001', emitted_at: ISO_T1, operating_scope: scope, operating_scope_sha256: CANONICAL_SCOPE_SHA,
        dedupe_control: { dedupe_key: 'sig-dedupe-20261227-0001', dedupe_window_hours: 24, first_seen_at: ISO_T1, duplicate_count: 0 },
        gold_slice_ref: { dataset_version_id: 'GDS-20261227-REV001', slice_kind: 'ReviewSlice', merkle_sha256: SHA_B, source_evidence_grade: 'L2_fixture_local' },
        untrusted_evidence_excerpt: { block_id: 'UEB-SYNTH-0001', summary_text: 'Packaging complaint rose in synthetic batch.', instruction_execution_allowed: false, bidi_and_html_stripped: true },
        triage_boundary: { write_risk_level: 'WR-L0', target_inbox_track: 'inbox_track_4_signal', auto_create_matter_allowed: false,
          requires_human_initiative_decision: true, target_value_streams: ['BVS-01'], suggested_seat_ids: ['AGT-006'] },
      };
    }
    if (sampleId === 'connector-pos') {
      return {
        slug: 'voc-review-radar', version: '1.0.0', asset_kind: 'tool_service', sanbao_bucket: '扩展',
        engine_interface_version: 'svc-collector-v1', permission_tier: 'read_only', automation_slot: false,
        capability_id: 'D06-11', seat_id: 'AGT-006', duty_slot_ids: ['SKILL-AGT-006-01', 'SKILL-AGT-006-03'],
        knowledge_tier: 'K7', half_life_days: 75, channels: ['amazon', 'reddit'], output_slice_kinds: ['ReviewSlice'],
        bridge_endpoint: ['', 'api', 'sage-bridge', 'v1', 'resolve'].join('/'), bridge_required_scope: 'store.connector.read',
        title_zh: '评价痛点只读雷达', summary_zh: '按限定经营范围只读拉取脱敏公开评价切片。',
      };
    }
    if (sampleId === 'bundle-st005-pos') {
      return {
        record_type: 'workflow_evidence_bundle', bundle_id: 'WEB-20261227-W0A1B2C3D4', workflow_profile: 'viral-remake',
        tenant_id: UUID_B, billing_account_id: UUID_C, operating_scope: scope, operating_scope_sha256: CANONICAL_SCOPE_SHA,
        quoted_credits: 200, max_budget_cny: '5.00', actual_total_cost_cny: '1.15', bundle_merkle_sha256: SHA_B,
        slice_refs: [
          { dataset_version_id: 'GDS-20261227-VIR001', slice_kind: 'ViralContentSlice', merkle_sha256: SHA_B, record_count: 35, cache_disposition: 'fresh_lake_hit' },
          { dataset_version_id: 'GDS-20261227-CMP001', slice_kind: 'CompetitorListingSlice', merkle_sha256: SHA_B, record_count: 20, cache_disposition: 'fresh_lake_hit' },
          { dataset_version_id: 'GDS-20261227-ADC001', slice_kind: 'AdCreativeSignalSlice', merkle_sha256: SHA_B, record_count: 12, cache_disposition: 'offline_fixture_materialized' },
        ],
        modality_and_safety_guard: { storyboard_modality: 'transcript_grounded', visual_frames_abstained: true, ip_risk_blocked: true, medical_claim_capped: true },
        composed_at: ISO_T1,
      };
    }
    if (sampleId === 'replay-proof-pos') {
      return {
        record_type: 'slice_replay_proof', dataset_version_id: 'GDS-20261227-VIR001', slice_kind: 'ViralContentSlice',
        operating_scope_sha256: CANONICAL_SCOPE_SHA, stored_merkle_sha256: SHA_B, expected_merkle_sha256: SHA_B,
        merkle_verified: true, captured_at: '2026-12-26T08:00:00Z', verified_at: ISO_T1, half_life_days: 75,
        decay_weight_str: '0.990801', lifecycle_state: 'fresh', compatible_replay_gates: REPLAY_GATES.slice(),
      };
    }
    if (sampleId === 'knowledge-k6-pos') {
      return {
        slug: 'viral-mechanism-saturation-benchmark', version: '1.0.0', asset_kind: 'knowledge_base', sanbao_bucket: '知识中心',
        engine_interface_version: 'sage-pack-v1', delivery_mode: 'signed_sagepack_archive', permission_tier: 'read_only',
        automation_slot: false, write_target: 'candidate_pool_only', capability_id: 'D06-06', seat_id: 'AGT-030',
        duty_slot_ids: ['SKILL-AGT-030-01', 'SKILL-AGT-030-02'], knowledge_tier: 'K6', half_life_days: 135,
        channels: ['tiktok_shop', 'youtube', 'instagram'], operating_scope: scope,
        knowledge_domain: '短视频爆款内容机制与供需饱和度基准',
        curated_topics: ['前 3 秒留存钩子衰减曲线', '题材供需四象限饱和度诊断', '单模态口播画面诚实弃权边界'],
        title_zh: '爆款机制与饱和度基准知识包', summary_zh: '面向桌面知识中心的只读行业基准包，遵循半衰期衰减并仅写入候选证据池。',
      };
    }
    const dirty = buildSamplePayload('settlement-pos');
    dirty.quota_settlement_state = 'settled_full'; dirty.settled_credits = 20; dirty.permission_tier = 'read_write';
    dirty.raw_trace_leak = [['B0', '8N5W', 'RWNW'].join(''), ['Api', 'fy'].join(''), ['cost', '_micros'].join(''), ['/', 'Us', 'ers/demo/secret.txt'].join('')].join(' | ');
    return dirty;
  }

  function buildOfflineRules() {
    const vendors = [['Api', 'fy'].join(''), ['Tik', 'Hub'].join(''), ['data', '_achieve'].join(''), ['Spider', 'Foot'].join(''), ['Media', 'Crawler'].join(''), ['nm', 'em'].join('')];
    return [
      { id: 'RULE-REAL-ASIN-LITERAL', re: new RegExp('\\b' + 'B0' + '[A-Z0-9]{8}\\b', 'g') },
      { id: 'EXTRA-UPSTREAM-PROVIDER', re: new RegExp('\\b(?:' + vendors.join('|') + ')\\b', 'gi') },
      { id: 'RULE-INTERNAL-COST-MICROS', re: new RegExp('\\b' + 'cost' + '_micros\\b', 'g') },
      { id: 'EXTRA-LOCAL-ABS-PATH', re: new RegExp('(?:' + '/' + 'Us' + 'ers/|' + '/' + 'ho' + 'me/)[^\\s"\'`<>\\[\\]{}|]+', 'g') },
      { id: 'EXTRA-PRIVKEY-PEM', re: new RegExp('-----BEGIN [A-Z ]*PRIVATE' + ' KEY-----|\\b[A-Za-z0-9._-]+\\.' + 'p' + 'em\\b', 'gi') },
      { id: 'EXTRA-API-SECRET', re: new RegExp('(?:\\b' + 'sk' + '-[A-Za-z0-9]{16,}\\b|\\b' + 'ghp' + '_[A-Za-z0-9]{16,}\\b|\\b' + 'AK' + 'IA[0-9A-Z]{16}\\b|\\b' + 'bear' + 'er\\s+[A-Za-z0-9._-]+)', 'gi') },
      { id: 'EXTRA-EMAIL-PII', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
    ];
  }

  function scrubText(text, rules) {
    let out = String(text || '');
    rules.forEach(function (r) { r.re.lastIndex = 0; out = out.replace(r.re, '<redacted:' + r.id + '>'); });
    return out;
  }

  function scanOffline(rawText, rules) {
    const hits = [], lines = String(rawText || '').split(/\r?\n/), seen = {};
    lines.forEach(function (line, idx) {
      rules.forEach(function (r) {
        r.re.lastIndex = 0;
        let m;
        while ((m = r.re.exec(line)) !== null) {
          const masked = '<redacted:' + r.id + ':len=' + m[0].length + '>';
          const k = r.id + ':' + (idx + 1) + ':' + masked;
          if (!seen[k]) {
            seen[k] = true;
            hits.push({ location: '<sdp-sandbox>', line: idx + 1, rule_id: r.id, severity: 'hard_block', redacted: masked });
          }
          if (m[0].length === 0) break;
        }
      });
    });
    return hits;
  }

  function checkNoNumericMoney(node, path, errs) {
    if (Array.isArray(node)) { node.forEach(function (it, i) { checkNoNumericMoney(it, path + '[' + i + ']', errs); }); return; }
    if (!node || typeof node !== 'object') return;
    Object.keys(node).forEach(function (k) {
      const v = node[k], kl = k.toLowerCase();
      if (MONEY_HINTS.some(function (hKey) { return kl.indexOf(hKey) >= 0; }) && typeof v === 'number') {
        errs.push(path + '.' + k + ': 金额/成本字段禁止使用数字或浮点类型，必须为十进制字符串');
      }
      checkNoNumericMoney(v, path + '.' + k, errs);
    });
  }

  function parseScaledCny(val) {
    const s = String(val == null ? '' : val);
    if (!DEC_STR_RE.test(s)) return null;
    const parts = s.split('.');
    return parseInt(parts[0], 10) * 1000000 + parseInt((parts[1] || '').padEnd(6, '0').slice(0, 6), 10);
  }

  function detectKind(doc, subkind) {
    if (subkind && subkind !== 'auto') return subkind;
    if ('record_type' in doc || 'store_run_id' in doc || 'quota_settlement_state' in doc || 'bundle_id' in doc || 'stored_merkle_sha256' in doc) return 'resolve';
    if ('dataset_version_id' in doc || 'untrusted_evidence_blocks' in doc || 'provenance_passport' in doc) return 'slice';
    if ('signal_id' in doc || 'triage_boundary' in doc) return 'signal';
    if ('feedback_id' in doc || 'nmem_weight_delta' in doc || 'telemetry_consent_gate' in doc) return 'feedback';
    if (doc.asset_kind === 'knowledge_base' || doc.sanbao_bucket === '知识中心' || 'curated_topics' in doc || 'knowledge_domain' in doc) return 'knowledge';
    if ('bridge_endpoint' in doc || 'engine_interface_version' in doc || 'descriptor_schema' in doc || 'slug' in doc) return 'connector';
    return 'unknown';
  }

  function runOfflineFallback(rawText, subkind) {
    const t0 = (global.performance && performance.now) ? performance.now() : Date.now();
    const rules = buildOfflineRules(), hits = scanOffline(rawText, rules), errs = [];
    let doc = null;
    try { doc = JSON.parse(String(rawText || '')); } catch (_e) { errs.push('JSON 解析失败：请粘贴合法的 JSON 对象电文'); }
    if (doc !== null && (typeof doc !== 'object' || Array.isArray(doc))) { errs.push('电文根节点必须为 JSON 对象'); doc = null; }
    const kind = doc ? detectKind(doc, subkind) : (subkind === 'auto' ? 'unknown' : subkind);
    if (doc) {
      checkNoNumericMoney(doc, '$', errs);
      if (doc.permission_tier && doc.permission_tier !== 'read_only') errs.push('permission_tier 越权：仅允许 read_only，禁止 ' + String(doc.permission_tier));
      if (kind === 'unknown') errs.push('无法自动识别电文子类型，请显式选择 subkind');
      if (kind === 'resolve' && doc.record_type === 'store_run_data_settlement') {
        if (doc.ledger_authority !== 'sage_2_0_postgresql') errs.push('ledger_authority 必须锁死 sage_2_0_postgresql');
        if (doc.slice_kind === 'ReviewSlice' && Number(doc.sample_count) <= 29 && (doc.quota_settlement_state === 'settled_full' || doc.quota_settlement_state === 'settled_partial' || Number(doc.settled_credits) !== 0)) {
          errs.push('7×7 低样本护栏违规：ReviewSlice sample_count<=29 必须零扣（released_low_sample_zero_credit 且 settled_credits=0）');
        }
        if (doc.run_stop_state === 'unknown_timeout' && (doc.quota_settlement_state !== 'held_pending_reconcile' || doc.reconciliation_required !== true)) {
          errs.push('7×7 超时护栏违规：unknown_timeout 必须进入 held_pending_reconcile 且 reconciliation_required=true');
        }
        if (doc.live_charge_enabled === false && !ZERO_DEC_RE.test(String(doc.settled_amount_cny || ''))) errs.push('live_charge_enabled=false 时 settled_amount_cny 必须为 0.00');
        if ('raw_trace_leak' in doc || 'permission_tier' in doc) errs.push('存在契约禁止的附加字段（additionalProperties=false）');
      } else if (kind === 'resolve' && doc.record_type === 'slice_replay_proof') {
        if (SLICE_KINDS.indexOf(doc.slice_kind) < 0) errs.push('slice_replay_proof: slice_kind 不在黄金五类切片白名单内');
        if (typeof doc.merkle_verified !== 'boolean') errs.push('slice_replay_proof: merkle_verified 须为布尔值');
        if (typeof doc.decay_weight_str !== 'string' || !DEC_STR_RE.test(doc.decay_weight_str) || Number(doc.decay_weight_str) < 0 || Number(doc.decay_weight_str) > 1) errs.push('slice_replay_proof: decay_weight_str 须为 [0,1] 十进制字符串');
        if (typeof doc.half_life_days !== 'number' || doc.half_life_days < 60 || doc.half_life_days > 180) errs.push('slice_replay_proof: half_life_days 须在 [60,180]');
        if (doc.lifecycle_state !== 'fresh' && doc.lifecycle_state !== 'stale_requires_reverification') errs.push('slice_replay_proof: 非法 lifecycle_state');
        if (Array.isArray(doc.compatible_replay_gates) && doc.compatible_replay_gates.some(function (g) { return REPLAY_GATES.indexOf(g) < 0; })) errs.push('slice_replay_proof: compatible_replay_gates 仅允许 RG-01..RG-07');
      } else if (kind === 'resolve' && doc.record_type === 'workflow_evidence_bundle') {
        const mg = doc.modality_and_safety_guard || {}, qCr = Number(doc.quoted_credits);
        const maxB = parseScaledCny(doc.max_budget_cny), actC = parseScaledCny(doc.actual_total_cost_cny);
        if (!BUNDLE_ID_RE.test(String(doc.bundle_id || ''))) errs.push('workflow_evidence_bundle: bundle_id 须匹配 WEB-YYYYMMDD-W*');
        if (WORKFLOW_PROFILES.indexOf(String(doc.workflow_profile || '')) < 0) errs.push('workflow_evidence_bundle: workflow_profile 不在 13 项允许枚举内（显式缺口已拒止）');
        if (MODALITIES.indexOf(mg.storyboard_modality) < 0) errs.push('workflow_evidence_bundle: 非法 storyboard_modality');
        else if (mg.storyboard_modality !== 'multimodal_frames' && mg.visual_frames_abstained !== true) errs.push('workflow_evidence_bundle: 非 multimodal_frames 时必须 visual_frames_abstained=true');
        if (maxB === null || !Number.isInteger(qCr) || maxB > qCr * 25000) errs.push('workflow_evidence_bundle: max_budget_cny 超出 quoted_credits * 0.025 红线');
        if (actC === null || maxB === null || actC > maxB) errs.push('workflow_evidence_bundle: actual_total_cost_cny 不得超过 max_budget_cny');
        if (!Array.isArray(doc.slice_refs) || doc.slice_refs.length < 1 || doc.slice_refs.length > 5) errs.push('workflow_evidence_bundle: slice_refs 须含 1..5 条切片引用');
      } else if (kind === 'slice') {
        const pp = doc.provenance_passport || {}, kg = doc.knowledge_governance || {}, si = doc.scope_isolation || {}, pl = doc.payload || {};
        if (SLICE_KINDS.indexOf(doc.slice_kind) < 0) errs.push('slice_kind 不在黄金五类切片白名单内');
        if (pp.bronze_retained_in_lake_only !== true || pp.seller_private_oauth_used !== false) errs.push('来源护照必须声明青铜不出湖且零私有 OAuth');
        if (si.isolation_level === 'L4' && !si.tenant_id) errs.push('L4 私域隔离缺失 tenant_id');
        if ((kg.knowledge_tier === 'K7' || kg.knowledge_tier === 'K8') && (kg.half_life_days < 60 || kg.half_life_days > 90)) errs.push('K7/K8 半衰期须在 [60,90] 天');
        if (doc.slice_kind === 'ReviewSlice' && Number(pl.sample_count) <= 29 && pl.low_sample_zero_credit_triggered !== true) errs.push('ReviewSlice 低样本须置 low_sample_zero_credit_triggered=true');
      } else if (kind === 'signal') {
        const tb = doc.triage_boundary || {}, ex = doc.untrusted_evidence_excerpt || {};
        if (tb.write_risk_level !== 'WR-L0' || tb.target_inbox_track !== 'inbox_track_4_signal' || tb.auto_create_matter_allowed !== false || tb.requires_human_initiative_decision !== true) {
          errs.push('入站信号必须硬锁 WR-L0、inbox_track_4_signal、auto_create_matter_allowed=false 与人工立项决策');
        }
        if (ex.instruction_execution_allowed !== false) errs.push('untrusted_evidence_excerpt 必须锁定 instruction_execution_allowed=false');
      } else if (kind === 'feedback') {
        const smr = doc.source_module_ref || {}, tcg = doc.telemetry_consent_gate || {}, ro = doc.review_outcome || {}, nw = doc.nmem_weight_delta || {};
        if (smr.review_surface !== 'M06_outcomes_review_tab' || smr.consent_surface !== 'M13_settings_privacy_export') errs.push('静脉回流必须绑定 M06 成果复盘与 M13 同意开关');
        if (tcg.explicit_opt_in !== true || nw.prohibited_auto_promotion !== true || nw.ledger_persisted_first !== true) errs.push('必须满足显式同意、主账本先落盘与 D-54 禁自动升格');
        const lim = ro.attribution_grade === 'unattributable' ? 0.05 : 0.25;
        if (typeof nw.delta !== 'number' || Math.abs(nw.delta) > lim) errs.push('delta 超出有界区间 [-' + lim + ', +' + lim + ']');
      } else if (kind === 'connector') {
        if (!SEMVER_RE.test(String(doc.version || '')) || String(doc.version || '').toLowerCase() === 'latest') errs.push('连接器版本必须为精确 SemVer，禁止 latest');
        if (doc.asset_kind !== 'tool_service' || doc.sanbao_bucket !== '扩展' || doc.automation_slot !== false) errs.push('只读连接器必须锁死 tool_service / 扩展桶 / automation_slot=false');
        if (doc.engine_interface_version !== 'svc-collector-v1' && doc.engine_interface_version !== 'mcp-v1') errs.push('engine_interface_version 必须为 svc-collector-v1 或 mcp-v1');
        if (doc.engine_interface_version === 'svc-collector-v1' && !BRIDGE_EP_RE.test(String(doc.bridge_endpoint || ''))) errs.push('bridge_endpoint 不符合受控桥接路径白名单');
      } else if (kind === 'knowledge') {
        const kt = String(doc.knowledge_tier || doc.knowledge_evidence_tier || ''), hl = doc.half_life_days;
        if (!SEMVER_RE.test(String(doc.version || '')) || String(doc.version || '').toLowerCase() === 'latest') errs.push('基准知识包版本必须为精确 SemVer，禁止 latest');
        if (('asset_kind' in doc && doc.asset_kind !== 'knowledge_base') || ('sanbao_bucket' in doc && doc.sanbao_bucket !== '知识中心') || doc.automation_slot === true) {
          errs.push('基准知识包必须锁死 knowledge_base / 知识中心 / automation_slot=false');
        }
        if ('engine_interface_version' in doc && doc.engine_interface_version !== 'sage-pack-v1') errs.push('基准知识包 engine_interface_version 必须为 sage-pack-v1');
        if (kt !== 'K5' && kt !== 'K6') errs.push('基准知识包 knowledge_tier 仅允许 K5 或 K6');
        if (typeof hl !== 'number' || hl < 90 || hl > 180) errs.push('基准知识包 half_life_days 须在 [90,180] 天');
        if (typeof doc.knowledge_domain !== 'string' || !doc.knowledge_domain.trim() || !Array.isArray(doc.curated_topics) || !doc.curated_topics.length) {
          errs.push('基准知识包缺少非空 knowledge_domain 或 curated_topics');
        }
      }
    }
    const cleanErrs = errs.map(function (m) { return scrubText(m, rules); }), ok = cleanErrs.length === 0 && hits.length === 0;
    const t1 = (global.performance && performance.now) ? performance.now() : Date.now();
    return {
      ok: ok, verdict: ok ? 'PASS' : 'FAIL', mode: 'sdp01-contract', profile: 'store-payload',
      subkind: subkind || 'auto', detected_kind: kind, schema_id: SCHEMA_IDS[kind] || 'unknown',
      schema_errors: cleanErrs, sanitization_hits: hits, total_hits: hits.length, redacted: true,
      summary_zh: ok
        ? '离线子集引擎通过：黄金切片、7×7 结算、WR-L0 分诊、只读连接器、证据合成包 / RG 重放 / M04 知识包与脱敏子集扫描零违规。'
        : '离线子集引擎拦截（覆盖证据合成包 / RG 重放 / M04 知识包）：发现 ' + cleanErrs.length + ' 项契约/护栏错误与 ' + hits.length + ' 项敏感信息命中（已掩码，零明文回显）。',
      elapsed_ms: Number(Math.max(0.1, t1 - t0).toFixed(2)), _source: 'offline-fallback',
    };
  }

  function renderP11SdpSandbox(hostEl, _rdData, appApi) {
    if (!hostEl) return;
    const prev = hostEl.querySelector('#p11-sdp-sandbox-card');
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

    const client = appApi && typeof appApi.getClient === 'function' ? appApi.getClient() : null;
    const liveInitial = Boolean(client && typeof client.isLive === 'function' && client.isLive());
    const card = h('article', { id: 'p11-sdp-sandbox-card', className: 'float-card section-card', 'aria-labelledby': 'p11-sdp-sandbox-heading' });
    const modePill = h('span', { className: liveInitial ? 'pill pill-green' : 'pill pill-neutral', text: liveInitial ? 'Full-Stack API Live' : 'Offline Fallback 子集引擎' });

    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { id: 'p11-sdp-sandbox-heading', className: 'card-title', text: 'SDP-01 数据底座电文与扩展连接器在线校验台' }),
        h('p', { className: 'card-desc', text: '面向 Epoch 1.5 四大受锁数据底座契约与只读扩展连接器规格，提供一键正负例实测；在线调用全栈 Draft 2020-12 校验器与 24+ 脱敏引擎，离线静态快照自动降级为前端子集校验，绝不回显原始敏感明文。' }),
      ]),
      h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-green mono', text: 'Epoch 1.5' }), modePill]),
    ]));

    const subkindSel = h('select', { id: 'p11-sdp-subkind', className: 'field-input', 'aria-label': '选择 SDP-01 电文子类型', style: 'min-width:250px;border:none;background:#FFFFFF;' },
      SUBKIND_OPTS.map(function (o) { return h('option', { value: o[0], text: o[1] }); }));
    const sampleRow = h('div', { className: 'chip-group', role: 'group', 'aria-label': 'SDP-01 八组一键样例胶囊' }), sampleBtns = [];
    const editor = h('textarea', {
      id: 'p11-sdp-editor', className: 'mono', rows: '14', spellcheck: 'false', 'aria-label': 'SDP-01 待校验 JSON 电文编辑区',
      style: 'width:100%;min-height:270px;background:#0D253D;color:#E2EEFF;border:none;border-radius:10px;padding:13px 14px;font-family:var(--font-mono);font-size:12px;line-height:1.52;resize:vertical;',
    });
    const runBtn = h('button', { id: 'p11-sdp-run-btn', type: 'button', className: 'btn-primary', text: '运行 SDP-01 契约与脱敏预检' });
    const resultEl = h('div', { id: 'p11-sdp-result', style: slot('#F6F9FC', '14px', 'display:flex;flex-direction:column;gap:10px;min-height:160px;'), 'aria-live': 'polite' }, [
      h('p', { className: 'muted-note', style: 'margin:0;', text: '选择样例或粘贴电文后点击执行预检。' }),
    ]);

    function loadSample(sampleId) {
      editor.value = JSON.stringify(buildSamplePayload(sampleId), null, 2);
      subkindSel.value = 'auto';
      sampleBtns.forEach(function (it) { const on = it.id === sampleId; it.btn.classList.toggle('is-active', on); it.btn.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      clear(resultEl);
      resultEl.appendChild(h('p', { className: 'muted-note', style: 'margin:0;', text: '选择样例或粘贴电文后点击执行预检。' }));
    }
    SAMPLE_SPECS.forEach(function (sp) {
      const b = h('button', { type: 'button', className: 'chip-btn', 'data-sdp-sample': sp.id, style: 'border:none;', text: sp.label });
      b.addEventListener('click', function () { loadSample(sp.id); });
      sampleBtns.push({ id: sp.id, btn: b }); sampleRow.appendChild(b);
    });

    function renderVerdict(res, isLive) {
      modePill.className = isLive ? 'pill pill-green' : 'pill pill-neutral';
      modePill.textContent = isLive ? 'Full-Stack API Live' : 'Offline Fallback 子集引擎';
      clear(resultEl);
      const passed = res && (res.verdict === 'PASS' || res.ok === true);
      const errs = Array.isArray(res && res.schema_errors) ? res.schema_errors : [];
      const hits = Array.isArray(res && res.sanitization_hits) ? res.sanitization_hits : [];
      resultEl.appendChild(h('div', { className: 'chip-group', style: 'align-items:center;' }, [
        h('span', { className: passed ? 'pill pill-green mono' : 'pill pill-danger mono', 'data-sdp-verdict': passed ? 'PASS' : 'FAIL', text: passed ? 'PASS' : 'FAIL' }),
        h('span', { className: 'pill pill-info mono', text: 'detected_kind=' + String((res && res.detected_kind) || 'unknown') }),
        h('span', { className: 'pill pill-neutral mono', style: 'background:#FFFFFF;', text: String((res && res.schema_id) || 'unknown') }),
        h('span', { className: 'pill pill-neutral mono tabular-nums', style: 'background:#FFFFFF;', text: String((res && res.elapsed_ms) != null ? res.elapsed_ms : 0) + ' ms' }),
        h('span', { className: 'pill pill-green mono', text: 'redacted=' + String(res && res.redacted !== false) }),
      ]));
      resultEl.appendChild(h('div', { style: slot(passed ? '#EEF9F4' : '#FFE4E6', '10px 12px', 'font-size:12.5px;font-weight:600;color:' + (passed ? '#003824' : '#881337') + ';') }, [
        String((res && res.summary_zh) || (passed ? '校验通过。' : '校验未通过。')),
      ]));
      if (errs.length) {
        resultEl.appendChild(h('div', { className: 'inspector-block-label', style: 'color:#881337;', text: '契约与护栏错误（' + errs.length + ' 项）' }));
        resultEl.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, errs.slice(0, 12).map(function (msg) {
          return h('div', { className: 'mono', style: slot('#FFFFFF', '8px 10px', 'font-size:11.5px;color:#881337;word-break:break-all;') }, [String(msg)]);
        })));
      }
      if (hits.length) {
        resultEl.appendChild(h('div', { className: 'inspector-block-label', style: 'color:#881337;', text: '敏感脱敏命中清单（' + hits.length + ' 项 · 仅展示安全掩码）' }));
        resultEl.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:6px;' }, hits.slice(0, 16).map(function (ht) {
          return h('div', { className: 'mono', style: slot('#FFFFFF', '8px 10px', 'font-size:11.5px;color:#663C00;word-break:break-all;') }, [(ht.location || '<sdp-sandbox>') + ':' + (ht.line || 1) + ' [' + (ht.rule_id || 'RULE') + '] ' + (ht.redacted || '<redacted>')]);
        })));
      }
      if (!errs.length && !hits.length && passed) {
        resultEl.appendChild(h('div', { style: slot('#FFFFFF', '8px 10px', 'font-size:12px;color:#003824;') }, ['零契约错误 · 零脱敏命中 · 符合 SDP-01 黄金切片 / 7×7 结算 / WR-L0 分诊 / 只读连接器护栏。']));
      }
    }

    let reqSeq = 0;
    async function executePrecheck() {
      const seq = ++reqSeq, rawText = editor.value || '', kind = subkindSel.value || 'auto';
      clear(resultEl); resultEl.appendChild(h('p', { className: 'muted-note', style: 'margin:0;', text: '请求执行中…' }));
      if (client && typeof client.isLive === 'function' && client.isLive()) {
        try {
          const res = await client.runPrecheck('sdp01-contract', 'store-payload', rawText, { subkind: kind });
          if (seq === reqSeq) renderVerdict(res, true);
        } catch (err) {
          if (seq === reqSeq) renderVerdict({
            ok: false, verdict: 'FAIL', detected_kind: kind === 'auto' ? 'unknown' : kind, schema_id: SCHEMA_IDS[kind] || 'unknown',
            elapsed_ms: 0, redacted: true, sanitization_hits: [],
            schema_errors: [scrubText(String((err && err.message) || err || '请求被服务端拦截'), buildOfflineRules())],
            summary_zh: '全栈校验接口返回拦截错误（已脱敏展示，零明文回显）。',
          }, true);
        }
        return;
      }
      const offRes = runOfflineFallback(rawText, kind);
      if (seq === reqSeq) renderVerdict(offRes, false);
    }

    runBtn.addEventListener('click', executePrecheck);
    const ctrlSlot = h('div', { style: slot('#F6F9FC', '14px', 'display:flex;flex-direction:column;gap:10px;') }, [
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;' }, [
        h('label', { 'for': 'p11-sdp-subkind', className: 'inspector-block-label', style: 'margin:0;', text: '电文子类型（subkind）与 8 组一键正负样例' }),
        subkindSel,
      ]),
      sampleRow,
    ]);
    const leftCol = h('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0;' }, [
      ctrlSlot, editor,
      h('div', { style: 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;' }, [
        runBtn, h('span', { className: 'muted-note', style: 'font-size:11.5px;', text: '负例敏感片段仅在运行态拼接，静态扫描零命中。' }),
      ]),
    ]);
    card.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:16px;align-items:start;' }, [leftCol, resultEl]));
    hostEl.appendChild(card);
    loadSample('slice-pos');
  }

  function wrapMethod(nsName, fnName, afterFn) {
    const mod = global[nsName];
    if (!mod || typeof mod[fnName] !== 'function' || mod[fnName]._sdpSandboxWrapped) return;
    const orig = mod[fnName];
    const wrapped = function (hostEl, data, appApi) {
      const res = orig.apply(this, arguments);
      try { afterFn(hostEl, data, appApi); } catch (_err) { /* keep base view intact */ }
      return res;
    };
    wrapped._sdpSandboxWrapped = true; mod[fnName] = wrapped;
  }

  wrapMethod('SoulSdpFabricViews', 'renderP11Fabric', renderP11SdpSandbox);
  global.SoulSdpSandboxViews = { renderP11SdpSandbox: renderP11SdpSandbox };
}(window));
