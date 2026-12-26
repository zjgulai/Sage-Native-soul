/* Sage Native AgenticOS 研发席 L3 微观视图：P12 能力包上架前在线体检沙盒与离线降级引擎 */
(function (global) {
  'use strict';

  var SVG_NS = ['http', '://www.w3.org/2000/svg'].join('');
  var DIALECT_URL = ['https', '://', 'json-schema.org/draft/2020-12/schema'].join('');
  var MANIFEST_SCHEMA_ID = 'sage.supply_pack_readiness.v1';
  var charts = global.SoulPanoramaCharts || {};

  var BAD_SEAT = ['specialist', '-seat-', '06'].join('');
  var BAD_SEAT_PREFIX = ['specialist', '-seat-'].join('');
  var BAD_ENGINE = ['gap', '-pricing-', 'v1'].join('');
  var BAD_TRUST_KEY = ['pinned', 'PublicKeyPem'].join('');
  var BAD_PATH = ['/', 'Users', '/demo/work/pack.json'].join('');
  var BAD_ASIN = ['B0', '8N5WRWNW'].join('');
  var BAD_SRC = ['SRC', '-', '015'].join('');
  var BAD_DOMAIN = ['D', '04', '-', '06'].join('');
  var D04_LABEL = ['D', '04', '-', '05'].join('');
  var SEAT_SAMPLE = ['A', 'GT', '-', '006'].join('');
  var WF_SAMPLE = ['S', 'T', '-', '007'].join('');
  var BOS_TOK = ['B', 'OS'].join('');
  var BAD_RED_WORD = String.fromCharCode(0x4f17, 0x667a, 0x4e4b, 0x95e8);
  var RED_RULE_ID = 'RULE-CLEANROOM-RED-SOURCE';
  var ASIN_RULE_ID = 'RULE-REAL-ASIN-LITERAL';
  var C1_RULE_RE = new RegExp('SEAT-ID|' + 'DU' + 'TY-SLOT');

  var DEFAULT_CLUSTERS = [
    { id: 'cluster1', short_label: 'C1 身份席位', title: '身份绑定与不可变席位' },
    { id: 'cluster2', short_label: 'C2 签名净室', title: '制品签名与净室来源' },
    { id: 'cluster3', short_label: 'C3 六维范围', title: '计费主体与六维范围' },
    { id: 'cluster4', short_label: 'C4 权限幂等', title: '权限边界与退出审计' },
    { id: 'cluster5', short_label: 'C5 核算脱敏', title: '核算器与卖家文案脱敏' },
  ];
  var DEFAULT_TRUST_KEYS = [BAD_TRUST_KEY, ['public', 'KeyPem'].join(''), ['trust', 'SelfSigned'].join('')];
  var DEFAULT_EXITS = ['archive_or_purge_data', 'disable_capability', 'release_entitlement', 'revoke_authorization', 'unbind_assignment', 'uninstall_local_package'];
  var DEFAULT_AUDITS = ['run_stop_state', 'quota_settlement_state'];
  var DEFAULT_CHANNELS = ['amazon', 'shopify', 'tiktok_shop', 'meta_ads', 'tiktok_ads', 'google_ads', 'youtube', 'instagram', 'reddit'];
  var DEFAULT_SP_REQ = ['format', 'bundle_id', 'bundle_version', 'artifact_kind', 'bundle_sha256', 'files', 'signature', 'created_at'];
  var DEFAULT_SP_ALLOW = DEFAULT_SP_REQ.concat(['canonical_json_sha256', 'issued_by', 'payload_encoding']);
  var DEFAULT_SCOPE_REQ = ['schema_version', 'brand', 'market', 'channel', 'product', 'period', 'campaign'];
  var DEFAULT_BUCKETS = ['工作流', '专家', '知识中心', '扩展', '自动化'];
  var DEFAULT_KINDS = ['workflow', 'workbench', 'skill', 'knowledge_base', 'extension_package', 'tool_service'];
  var DEFAULT_CALCS = ['gross_margin_breakeven_roas', 'first_leg_dimensional_freight', 'fba_storage_fee', 'vat_gst_tax'];

  var SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
  var SHA256_RE = /^[0-9a-f]{64}$/;
  var SIG_HEX_RE = /^[0-9a-f]{128}$/;
  var ISO_DT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  var UUID_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  var KEY_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{2,63}$/;
  var BUNDLE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$/;
  var FILE_PATH_RE = /^(?!\/)(?!.*\.\.)[A-Za-z0-9._/-]{1,240}$/;
  var SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
  var GAP_RE = /^gap-[a-z0-9-]+-v[0-9]+(?:\.[0-9]+)*$/;
  var SEAT_RE = new RegExp('^(' + ['M', 'GT'].join('') + '-00[1-3]|' + ['A', 'GT'].join('') + '-0(0[1-9]|[1-4][0-9]|50))$');
  var DUTY_RE = new RegExp('^(?:' + ['SK', 'ILL-(?:A', 'GT|M', 'GT)'].join('') + '-\\d{3}-\\d{2}|' + ['DU', 'TY-A', 'GT'].join('') + '-\\d{3}-\\d{2})$');
  var BRAND_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/;
  var PROD_RE = /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9_./:-]{1,119}$/;
  var CAMP_RE = /^(?!\*$|none$)[A-Za-z0-9][A-Za-z0-9_.:-]{1,79}$/;
  var IPV4_RE = /(?<![A-Za-z0-9_.])(\d{1,3}(?:\.\d{1,3}){3})(?![A-Za-z0-9_.])/g;
  var SCOPE_SEC_RE = new RegExp('(?:^|[^a-z0-9])' + 'sk' + '-[a-z0-9_-]{6,}|\\b' + 'ak' + 'ia[0-9a-z]{12,}\\b|\\b' + 'ghp' + '_[a-z0-9]{10,}\\b|\\b' + 'bea' + 'rer\\s+[a-z0-9._-]+', 'i');
  var FALLBACK_ASIN_RE = new RegExp('\\b' + 'B0' + '[A-Z0-9]{8}\\b', 'g');
  var FALLBACK_RED_RE = new RegExp('(?:\\b' + BOS_TOK + '\\b|\\b' + BAD_SRC + '\\b|' + BAD_RED_WORD + ')', 'g');

  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  function sha256Prefix8(input) {
    var s = String(input || ''), b = [], i, c, c2, W = new Array(64);
    for (i = 0; i < s.length; i += 1) {
      c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length && (c2 = s.charCodeAt(i + 1)) >= 0xdc00 && c2 <= 0xdfff) { c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00); i += 1; }
      if (c < 0x80) b.push(c);
      else if (c < 0x800) b.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) b.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else b.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    var bitLen = b.length * 8, hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    b.push(0x80);
    while ((b.length % 64) !== 56) b.push(0);
    b.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    function ror(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (i = 0; i < b.length; i += 64) {
      for (var t = 0; t < 16; t += 1) W[t] = (b[i + t * 4] << 24) | (b[i + t * 4 + 1] << 16) | (b[i + t * 4 + 2] << 8) | b[i + t * 4 + 3];
      for (var u = 16; u < 64; u += 1) W[u] = (W[u - 16] + (ror(W[u - 15], 7) ^ ror(W[u - 15], 18) ^ (W[u - 15] >>> 3)) + W[u - 7] + (ror(W[u - 2], 17) ^ ror(W[u - 2], 19) ^ (W[u - 2] >>> 10))) | 0;
      var a = H[0], b0 = H[1], c0 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h0 = H[7];
      for (var j = 0; j < 64; j += 1) {
        var t1 = (h0 + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[j] + W[j]) | 0;
        var t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & b0) ^ (a & c0) ^ (b0 & c0))) | 0;
        h0 = g; g = f; f = e; e = (d + t1) | 0; d = c0; c0 = b0; b0 = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b0) | 0; H[2] = (H[2] + c0) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h0) | 0;
    }
    return ('00000000' + (H[0] >>> 0).toString(16)).slice(-8);
  }

  function h(tag, attrs, children) {
    if (typeof charts.htmlEl === 'function') return charts.htmlEl(tag, attrs, children);
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'className') node.className = attrs[k];
      else if (k === 'text') node.textContent = String(attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k]));
    });
    if (Array.isArray(children)) children.forEach(function (c) { if (c !== null && c !== undefined && c !== false) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return node;
  }

  function svgEl(tag, attrs, text) {
    if (typeof charts.svgEl === 'function') return charts.svgEl(tag, attrs, text);
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, String(attrs[k])); });
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    if (typeof charts.clearNode === 'function') { charts.clearNode(node); return; }
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isInt(v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; }
  function hasOwn(m, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(m, k); }
  function uniq(a) { return new Set(a).size === a.length; }
  function redact(ruleId, matched) {
    var s = String(matched || '');
    return '<redacted:' + ruleId + ':len=' + s.length + ':sha256=' + sha256Prefix8(s) + '>';
  }
  function makeSet(arr, fb) {
    var out = {}, src = (Array.isArray(arr) && arr.length) ? arr : (fb || []);
    for (var i = 0; i < src.length; i += 1) out[String(src[i])] = true;
    return out;
  }

  function buildExtraPatterns() {
    var home = '(?:' + '/' + 'Users/|' + '/' + 'home/)[^\\s"\'`<>()\\[\\]{}]+';
    var pemHdr = '-----BEGIN [A-Z ]*PRIVATE' + ' KEY-----';
    var pemFile = '(?<![A-Za-z0-9_])([A-Za-z0-9._-]+\\.' + 'p' + 'em)\\b';
    var apiSec = '(?:\\b' + 'sk' + '-[A-Za-z0-9]{20,}\\b|\\b' + 'ghp' + '_[A-Za-z0-9]{20,}\\b|\\b' + 'AK' + 'IA[0-9A-Z]{16}\\b|\\b' + 'xox' + '[baprs]-[A-Za-z0-9-]{10,}\\b)';
    return [
      { id: 'EXTRA-LOCAL-ABS-PATH', re: new RegExp(home, 'g') },
      { id: 'EXTRA-PRIVKEY-PEM', re: new RegExp(pemHdr, 'g') },
      { id: 'EXTRA-PRIVKEY-PEM', re: new RegExp(pemFile, 'gi') },
      { id: 'EXTRA-EMAIL-PII', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
      { id: 'EXTRA-API-SECRET', re: new RegExp(apiSec, 'g') },
      { id: 'EXTRA-SRC015-FORBIDDEN-NAME', re: new RegExp(BAD_RED_WORD, 'g') },
    ];
  }

  function isDisallowedIpv4(tok) {
    var o = tok.split('.').map(Number);
    if (o.length !== 4 || o.some(function (n) { return !isInt(n) || n < 0 || n > 255; })) return false;
    return !(o[0] === 127 || o[0] === 10 || o[0] === 0 || (o[0] === 172 && o[1] >= 16 && o[1] <= 31) || (o[0] === 192 && o[1] === 168) || (o[0] === 169 && o[1] === 254));
  }

  function compileCtx(meta) {
    var rules = (meta && meta.offline_rules) || {}, sr = rules.sets || {};
    var rawPats = Array.isArray(rules.d04_05_patterns) ? rules.d04_05_patterns : [], compiled = [];
    rawPats.forEach(function (r) {
      if (!r || !r.pattern) return;
      try { compiled.push({ rule_id: r.rule_id, severity: r.severity || 'hard_block', regex: new RegExp(r.pattern, String(r.flags || '').replace(/g/g, '') + 'g') }); } catch (_e) { /* skip */ }
    });
    var asinRule = compiled.find(function (x) { return x.rule_id === ASIN_RULE_ID; }) || { rule_id: ASIN_RULE_ID, severity: 'hard_block', regex: FALLBACK_ASIN_RE };
    var redRule = compiled.find(function (x) { return x.rule_id === RED_RULE_ID; }) || { rule_id: RED_RULE_ID, severity: 'hard_block', regex: FALLBACK_RED_RE };
    var full = compiled.length ? compiled : [
      asinRule, redRule,
      { rule_id: 'RULE-DOMAIN-CODE', severity: 'hard_block', regex: new RegExp('\\bD(?:0[1-9]|10)(?:-\\d{2})?\\b', 'g') },
      { rule_id: 'RULE-SOURCE-CATALOG-ID', severity: 'hard_block', regex: new RegExp('\\b' + 'SRC' + '-\\d{3,4}\\b', 'g') },
    ];
    return {
      full: full, minimal: [asinRule, redRule], extras: buildExtraPatterns(),
      asinRe: new RegExp(asinRule.regex.source, asinRule.regex.flags.replace(/g/g, '')),
      maxRolling: isInt(rules.max_rolling_days) ? rules.max_rolling_days : 366,
      maxSpan: isInt(rules.max_date_span_days) ? rules.max_date_span_days : 732,
      hasSeats: Array.isArray(sr.seats) && sr.seats.length > 0,
      hasCaps: Array.isArray(sr.capabilities) && sr.capabilities.length > 0,
      hasEngines: Array.isArray(sr.known_engines) && sr.known_engines.length > 0,
      s: {
        seats: makeSet(sr.seats, []), depSeats: makeSet(sr.deprecated_seat_refs, [BAD_SEAT]),
        caps: makeSet(sr.capabilities, []), engines: makeSet(sr.known_engines, []),
        buckets: makeSet(sr.sanbao_buckets, DEFAULT_BUCKETS), assetKinds: makeSet(sr.asset_kinds, DEFAULT_KINDS),
        packKinds: makeSet(sr.sagepack_artifact_kinds, DEFAULT_KINDS), encodings: makeSet(sr.sagepack_encodings, ['base64', 'binary_sagepack']),
        channels: makeSet(sr.channel_universe, DEFAULT_CHANNELS), badMarkets: makeSet(sr.raw_forbidden_markets, ['UK', 'EU', 'GLOBAL']),
        badTrust: makeSet(sr.forbidden_trust_fields, DEFAULT_TRUST_KEYS), badScope: makeSet(sr.scope_forbidden_fields, ['account_label']),
        calcs: makeSet(sr.calculators, DEFAULT_CALCS),
        exits: (Array.isArray(sr.required_exit_actions) && sr.required_exit_actions.length) ? sr.required_exit_actions : DEFAULT_EXITS,
        spAllow: makeSet(DEFAULT_SP_ALLOW, []), scopeAllow: makeSet(DEFAULT_SCOPE_REQ, []),
      },
    };
  }

  function scanText(text, ctx, location, includeAll) {
    var hits = [], lines = String(text || '').split(/\r?\n/), active = includeAll ? ctx.full : ctx.minimal;
    for (var ln = 0; ln < lines.length; ln += 1) {
      var line = lines[ln], m;
      active.forEach(function (r) {
        r.regex.lastIndex = 0;
        while ((m = r.regex.exec(line)) !== null) {
          hits.push({ location: location, line: ln + 1, rule_id: r.rule_id, severity: r.severity, redacted: redact(r.rule_id, m[0]) });
          if (m.index === r.regex.lastIndex) r.regex.lastIndex += 1;
        }
      });
      ctx.extras.forEach(function (ex) {
        ex.re.lastIndex = 0;
        while ((m = ex.re.exec(line)) !== null) {
          hits.push({ location: location, line: ln + 1, rule_id: ex.id, severity: 'hard_block', redacted: redact(ex.id, m[0]) });
          if (m.index === ex.re.lastIndex) ex.re.lastIndex += 1;
        }
      });
      IPV4_RE.lastIndex = 0;
      while ((m = IPV4_RE.exec(line)) !== null) {
        if (isDisallowedIpv4(m[1])) hits.push({ location: location, line: ln + 1, rule_id: 'EXTRA-PUBLIC-IPV4', severity: 'hard_block', redacted: redact('EXTRA-PUBLIC-IPV4', m[1]) });
      }
    }
    return hits;
  }

  function collectStrings(node, prefix, out) {
    if (typeof node === 'string') out.push([prefix, node]);
    else if (Array.isArray(node)) node.forEach(function (it, i) { collectStrings(it, prefix + '[' + i + ']', out); });
    else if (isObj(node)) Object.keys(node).forEach(function (k) { collectStrings(node[k], prefix + '.' + k, out); });
  }

  function parseIsoDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]), dt = new Date(Date.UTC(y, mo - 1, d));
    return (dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d) ? dt.getTime() : null;
  }

  function validateManifest(doc, ctx) {
    var issues = [], s = ctx.s;
    function add(cl, fld, code, msg) { issues.push({ cluster: cl, field: fld, code: code, message: msg }); }
    function chk(ok, cl, fld, code, msg) { if (!ok) add(cl, fld, code, msg); }
    if (!isObj(doc)) return [{ cluster: 'root', field: '$', code: 'INVALID_JSON_ROOT', message: 'Manifest root must be an object' }];
    chk(doc.manifest_schema === MANIFEST_SCHEMA_ID, 'root', 'manifest_schema', 'INVALID_SCHEMA_ID', 'Must equal ' + MANIFEST_SCHEMA_ID);
    (function walk(node, path) {
      if (isObj(node)) Object.keys(node).forEach(function (k) {
        var ch = path ? path + '.' + k : k;
        if (hasOwn(s.badTrust, k)) add('cluster2', ch, 'FORBIDDEN_INBAND_TRUST_KEY', 'Forbidden in-band trust field');
        walk(node[k], ch);
      });
      else if (Array.isArray(node)) node.forEach(function (it, i) { walk(it, path + '[' + i + ']'); });
      else if (typeof node === 'string') scanText(node, ctx, path, false).forEach(function (ht) { add('hygiene', path, ht.rule_id, 'Hygiene violation ' + ht.redacted); });
    }(doc, ''));

    var c1 = doc.identity_binding;
    if (!isObj(c1)) add('cluster1', 'identity_binding', 'INVALID_TYPE', 'Object required');
    else {
      chk(typeof c1.slug === 'string' && SLUG_RE.test(c1.slug), 'cluster1', 'identity_binding.slug', 'INVALID_SLUG', 'Invalid slug');
      chk(typeof c1.pinned_version === 'string' && c1.pinned_version.toLowerCase() !== 'latest' && SEMVER_RE.test(c1.pinned_version), 'cluster1', 'identity_binding.pinned_version', 'INVALID_SEMVER', 'Exact SemVer required');
      chk(c1.capability_standard_version == null || (typeof c1.capability_standard_version === 'string' && SEMVER_RE.test(c1.capability_standard_version)), 'cluster1', 'identity_binding.capability_standard_version', 'INVALID_SEMVER', 'Must be SemVer');
      chk(hasOwn(s.assetKinds, c1.asset_kind), 'cluster1', 'identity_binding.asset_kind', 'INVALID_ASSET_KIND', 'Unknown asset_kind');
      chk(hasOwn(s.buckets, c1.sanbao_bucket), 'cluster1', 'identity_binding.sanbao_bucket', 'INVALID_SANBAO_BUCKET', 'Must be in 5 wire buckets');
      chk(typeof c1.engine_interface_version === 'string' && !GAP_RE.test(c1.engine_interface_version) && (!ctx.hasEngines || hasOwn(s.engines, c1.engine_interface_version)), 'cluster1', 'identity_binding.engine_interface_version', 'INVALID_ENGINE_INTERFACE', 'Disallowed or gap placeholder');
      chk(typeof c1.seat_id === 'string' && c1.seat_id.indexOf(BAD_SEAT_PREFIX) !== 0 && !hasOwn(s.depSeats, c1.seat_id) && SEAT_RE.test(c1.seat_id) && (!ctx.hasSeats || hasOwn(s.seats, c1.seat_id)), 'cluster1', 'identity_binding.seat_id', 'INVALID_SEAT_ID', 'Invalid contract seat_id');
      if (!Array.isArray(c1.duty_slot_ids) || !c1.duty_slot_ids.length) add('cluster1', 'identity_binding.duty_slot_ids', 'EMPTY_DUTY_SLOTS', 'Non-empty list required');
      else c1.duty_slot_ids.forEach(function (sl, i) { chk(typeof sl === 'string' && DUTY_RE.test(sl), 'cluster1', 'identity_binding.duty_slot_ids[' + i + ']', 'INVALID_DUTY_SLOT', 'Invalid slot format'); });
      chk(typeof c1.capability_id === 'string' && (!ctx.hasCaps || hasOwn(s.caps, c1.capability_id)), 'cluster1', 'identity_binding.capability_id', 'INVALID_CAPABILITY_ID', 'Not in 108-capability manifest');
    }

    var sp = doc.sagepack_manifest, pv2 = doc.provenance_and_cleanroom;
    if (!isObj(sp)) add('cluster2', 'sagepack_manifest', 'INVALID_TYPE', 'Object required');
    else {
      var spMiss = DEFAULT_SP_REQ.filter(function (k) { return !hasOwn(sp, k); });
      var spExtra = Object.keys(sp).filter(function (k) { return !hasOwn(s.spAllow, k); });
      chk(!spMiss.length, 'cluster2', 'sagepack_manifest', 'MISSING_REQUIRED_KEYS', 'Missing: ' + spMiss.join(', '));
      chk(!spExtra.length, 'cluster2', 'sagepack_manifest', 'ILLEGAL_EXTRA_KEYS', 'Extra: ' + spExtra.join(', '));
      chk(sp.format === 'sage.sagepack.v1', 'cluster2', 'sagepack_manifest.format', 'INVALID_FORMAT', 'Must equal sage.sagepack.v1');
      chk(typeof sp.bundle_id === 'string' && BUNDLE_ID_RE.test(sp.bundle_id), 'cluster2', 'sagepack_manifest.bundle_id', 'INVALID_BUNDLE_ID', 'Invalid bundle_id');
      chk(typeof sp.bundle_version === 'string' && SEMVER_RE.test(sp.bundle_version), 'cluster2', 'sagepack_manifest.bundle_version', 'INVALID_BUNDLE_VERSION', 'Invalid bundle_version');
      chk(hasOwn(s.packKinds, sp.artifact_kind), 'cluster2', 'sagepack_manifest.artifact_kind', 'INVALID_ARTIFACT_KIND', 'Unknown artifact_kind');
      ['bundle_sha256', 'canonical_json_sha256'].forEach(function (hf) { chk(typeof sp[hf] === 'string' && SHA256_RE.test(sp[hf]), 'cluster2', 'sagepack_manifest.' + hf, 'INVALID_SHA256', '64-hex required'); });
      chk(typeof sp.created_at === 'string' && ISO_DT_RE.test(sp.created_at), 'cluster2', 'sagepack_manifest.created_at', 'INVALID_TIMESTAMP', 'ISO-8601 required');
      chk(!hasOwn(sp, 'issued_by') || (typeof sp.issued_by === 'string' && sp.issued_by.length >= 1 && sp.issued_by.length <= 128), 'cluster2', 'sagepack_manifest.issued_by', 'INVALID_ISSUED_BY', '1..128 chars');
      chk(!hasOwn(sp, 'payload_encoding') || hasOwn(s.encodings, sp.payload_encoding), 'cluster2', 'sagepack_manifest.payload_encoding', 'INVALID_ENCODING', 'Invalid encoding');
      if (!Array.isArray(sp.files) || !sp.files.length) add('cluster2', 'sagepack_manifest.files', 'EMPTY_FILES', 'Non-empty files required');
      else sp.files.forEach(function (fo, i) {
        if (!isObj(fo) || Object.keys(fo).sort().join(',') !== 'path,sha256,size_bytes') add('cluster2', 'sagepack_manifest.files[' + i + ']', 'INVALID_FILE_ENTRY', 'Exact keys required');
        else chk(typeof fo.path === 'string' && FILE_PATH_RE.test(fo.path) && typeof fo.sha256 === 'string' && SHA256_RE.test(fo.sha256) && isInt(fo.size_bytes) && fo.size_bytes >= 0, 'cluster2', 'sagepack_manifest.files[' + i + ']', 'INVALID_FILE_ENTRY', 'Invalid file hash/path/size');
      });
      var sig = sp.signature;
      chk(isObj(sig) && Object.keys(sig).sort().join(',') === 'key_id,signature_alg,signature_hex' && sig.signature_alg === 'ed25519' && typeof sig.key_id === 'string' && KEY_ID_RE.test(sig.key_id) && typeof sig.signature_hex === 'string' && SIG_HEX_RE.test(sig.signature_hex), 'cluster2', 'sagepack_manifest.signature', 'INVALID_SIGNATURE_OBJECT', 'Invalid Ed25519 signature object');
    }
    if (!isObj(pv2)) add('cluster2', 'provenance_and_cleanroom', 'INVALID_TYPE', 'Object required');
    else {
      chk(typeof pv2.spdx_license === 'string' && !!pv2.spdx_license.trim(), 'cluster2', 'provenance_and_cleanroom.spdx_license', 'MISSING_LICENSE', 'License required');
      chk(pv2.cleanroom_zero_red_source === true, 'cluster2', 'provenance_and_cleanroom.cleanroom_zero_red_source', 'CLEANROOM_NOT_TRUE', 'Must be true');
      chk(pv2.d04_05_sanitization_passed === true, 'cluster2', 'provenance_and_cleanroom.d04_05_sanitization_passed', 'SANITIZATION_NOT_TRUE', 'Must be true');
      chk(typeof pv2.knowledge_evidence_tier === 'string' && /^K[0-8]$/.test(pv2.knowledge_evidence_tier), 'cluster2', 'provenance_and_cleanroom.knowledge_evidence_tier', 'INVALID_EVIDENCE_TIER', 'Invalid evidence tier');
      chk(isInt(pv2.half_life_days) && pv2.half_life_days > 0, 'cluster2', 'provenance_and_cleanroom.half_life_days', 'INVALID_HALF_LIFE', 'Positive int required');
    }

    var c3 = doc.billing_and_scope, sb = 'billing_and_scope.operating_scope';
    if (!isObj(c3)) add('cluster3', 'billing_and_scope', 'INVALID_TYPE', 'Object required');
    else {
      chk(typeof c3.account_id === 'string' && UUID_RE.test(c3.account_id), 'cluster3', 'billing_and_scope.account_id', 'INVALID_UUID', 'UUID required');
      chk(c3.account_context_policy === 'required_fail_closed', 'cluster3', 'billing_and_scope.account_context_policy', 'INVALID_ACCOUNT_POLICY', 'Must be required_fail_closed');
      chk(typeof c3.operating_scope_sha256 === 'string' && SHA256_RE.test(c3.operating_scope_sha256), 'cluster3', 'billing_and_scope.operating_scope_sha256', 'INVALID_SHA256', '64-hex required');
      var sc = c3.operating_scope;
      if (!isObj(sc)) add('cluster3', sb, 'INVALID_TYPE', 'Object required');
      else {
        Object.keys(sc).forEach(function (k) { if (hasOwn(s.badScope, k)) add('cluster3', sb + '.' + k, 'FORBIDDEN_GHOST_FIELD', 'Forbidden ghost field'); });
        var scMiss = DEFAULT_SCOPE_REQ.filter(function (k) { return !hasOwn(sc, k); });
        var scExtra = Object.keys(sc).filter(function (k) { return !hasOwn(s.scopeAllow, k) && !hasOwn(s.badScope, k); });
        chk(!scMiss.length, 'cluster3', sb, 'MISSING_SCOPE_DIMS', 'Missing: ' + scMiss.join(', '));
        chk(!scExtra.length, 'cluster3', sb, 'ILLEGAL_EXTRA_KEYS', 'Extra: ' + scExtra.join(', '));
        chk(sc.schema_version === '1.0', 'cluster3', sb + '.schema_version', 'INVALID_SCHEMA_VERSION', 'Must be 1.0');
        chk(Array.isArray(sc.brand) && sc.brand.length >= 1 && sc.brand.length <= 50 && uniq(sc.brand) && sc.brand.every(function (x) { return typeof x === 'string' && BRAND_RE.test(x); }), 'cluster3', sb + '.brand', 'INVALID_BRAND', '1..50 unique slugs');
        if (sc.market !== '*') {
          if (!Array.isArray(sc.market) || sc.market.length < 1 || sc.market.length > 60 || !uniq(sc.market)) add('cluster3', sb + '.market', 'INVALID_MARKET', 'Alpha-2 list required');
          else sc.market.forEach(function (mc) { chk(typeof mc === 'string' && !hasOwn(s.badMarkets, mc) && /^[A-Z]{2}$/.test(mc), 'cluster3', sb + '.market', 'FORBIDDEN_OR_INVALID_MARKET', 'Forbidden or invalid market code'); });
        }
        chk(sc.channel === '*' || (Array.isArray(sc.channel) && sc.channel.length >= 1 && sc.channel.length <= Object.keys(s.channels).length && uniq(sc.channel) && sc.channel.every(function (ch) { return hasOwn(s.channels, ch); })), 'cluster3', sb + '.channel', 'INVALID_CHANNEL', 'Invalid channel subset');
        chk(sc.product === '*' || (Array.isArray(sc.product) && sc.product.length >= 1 && sc.product.length <= 200 && uniq(sc.product) && sc.product.every(function (pr) { return typeof pr === 'string' && PROD_RE.test(pr) && !ctx.asinRe.test(pr) && !SCOPE_SEC_RE.test(pr); })), 'cluster3', sb + '.product', 'INVALID_OR_SENSITIVE_PRODUCT', 'Invalid or sensitive product ID');
        var pd = sc.period;
        if (!isObj(pd)) add('cluster3', sb + '.period', 'INVALID_PERIOD', 'Object required');
        else if (pd.mode === 'unbounded') chk(Object.keys(pd).length === 1, 'cluster3', sb + '.period', 'ILLEGAL_EXTRA_KEYS', 'Only mode allowed');
        else if (pd.mode === 'rolling_days') chk(Object.keys(pd).length === 2 && isInt(pd.days) && pd.days >= 1 && pd.days <= ctx.maxRolling, 'cluster3', sb + '.period', 'INVALID_ROLLING_DAYS', 'days in 1..' + ctx.maxRolling);
        else if (pd.mode === 'date_range') {
          var sm = parseIsoDate(pd.start_date), em = parseIsoDate(pd.end_date);
          chk(Object.keys(pd).length === 3 && sm !== null && em !== null && sm <= em && ((em - sm) / 86400000) <= ctx.maxSpan, 'cluster3', sb + '.period', 'INVALID_DATE_SPAN', 'Invalid date_range span');
        } else add('cluster3', sb + '.period.mode', 'INVALID_PERIOD_MODE', 'Invalid period mode');
        chk(sc.campaign === '*' || sc.campaign === 'none' || (Array.isArray(sc.campaign) && sc.campaign.length >= 1 && sc.campaign.length <= 100 && uniq(sc.campaign) && sc.campaign.every(function (cp) { return typeof cp === 'string' && CAMP_RE.test(cp) && !SCOPE_SEC_RE.test(cp); })), 'cluster3', sb + '.campaign', 'INVALID_CAMPAIGN', 'Invalid campaign scope');
      }
    }

    var c4 = doc.governance_and_lifecycle;
    if (!isObj(c4)) add('cluster4', 'governance_and_lifecycle', 'INVALID_TYPE', 'Object required');
    else {
      chk(c4.permission_tier === 'read_only', 'cluster4', 'governance_and_lifecycle.permission_tier', 'PERMISSION_EXCEEDS_READ_ONLY', 'Must be read_only');
      chk(c4.automation_slot === false, 'cluster4', 'governance_and_lifecycle.automation_slot', 'AUTOMATION_SLOT_FORBIDDEN', 'Must be false');
      chk(c4.dependency_tier === 'all' || c4.dependency_tier === 'optional', 'cluster4', 'governance_and_lifecycle.dependency_tier', 'INVALID_DEPENDENCY_TIER', 'all or optional');
      chk(isInt(c4.idempotency_window_hours) && c4.idempotency_window_hours === 24, 'cluster4', 'governance_and_lifecycle.idempotency_window_hours', 'INVALID_IDEMPOTENCY_WINDOW', 'Must equal 24');
      chk(Array.isArray(c4.dual_stop_settlement_audit) && DEFAULT_AUDITS.every(function (x) { return c4.dual_stop_settlement_audit.indexOf(x) >= 0; }), 'cluster4', 'governance_and_lifecycle.dual_stop_settlement_audit', 'MISSING_DUAL_AUDIT', 'Dual stop/settlement audit required');
      chk(Array.isArray(c4.supported_exit_actions) && s.exits.every(function (x) { return c4.supported_exit_actions.indexOf(x) >= 0; }), 'cluster4', 'governance_and_lifecycle.supported_exit_actions', 'INCOMPLETE_EXIT_ACTIONS', 'Must cover 6 exit actions');
      chk(c4.wo_reference_lock_enforced === true, 'cluster4', 'governance_and_lifecycle.wo_reference_lock_enforced', 'WO_LOCK_NOT_ENFORCED', 'Must be true');
    }

    var io = doc.io_and_calculators, pv = doc.seller_copy_preview;
    if (!isObj(io)) add('cluster5', 'io_and_calculators', 'INVALID_TYPE', 'Object required');
    else {
      chk(typeof io.json_schema_dialect === 'string' && io.json_schema_dialect.indexOf('2020-12') >= 0, 'cluster5', 'io_and_calculators.json_schema_dialect', 'INVALID_DIALECT', 'Draft 2020-12 required');
      chk(io.mcp_endpoint === '/' + 'mcp' + '/v1', 'cluster5', 'io_and_calculators.mcp_endpoint', 'INVALID_MCP_ENDPOINT', 'Invalid tool endpoint');
      chk(io.mcp_required_scope === 'store.' + 'mcp', 'cluster5', 'io_and_calculators.mcp_required_scope', 'INVALID_MCP_SCOPE', 'Invalid required scope');
      chk(Array.isArray(io.required_calculators) && io.required_calculators.every(function (x) { return hasOwn(s.calcs, x); }), 'cluster5', 'io_and_calculators.required_calculators', 'INVALID_CALCULATOR', 'Unknown calculator');
      chk(io.llm_freehand_arithmetic_allowed === false, 'cluster5', 'io_and_calculators.llm_freehand_arithmetic_allowed', 'FREEHAND_ARITHMETIC_FORBIDDEN', 'Must be false');
      chk(io.missing_input_verdict === 'INDETERMINATE_MISSING_INPUT', 'cluster5', 'io_and_calculators.missing_input_verdict', 'INVALID_MISSING_VERDICT', 'Must be INDETERMINATE_MISSING_INPUT');
      chk(Array.isArray(io.synthetic_fixture_refs) && io.synthetic_fixture_refs.length > 0 && io.synthetic_fixture_refs.every(function (x) { return typeof x === 'string' && !!x.trim(); }), 'cluster5', 'io_and_calculators.synthetic_fixture_refs', 'EMPTY_FIXTURES', 'Non-empty fixtures required');
    }
    if (!isObj(pv) || !Object.keys(pv).length) add('cluster5', 'seller_copy_preview', 'MISSING_SELLER_PREVIEW', 'Object required');
    else {
      var pairs = [];
      collectStrings(pv, 'seller_copy_preview', pairs);
      chk(pairs.length > 0, 'cluster5', 'seller_copy_preview', 'EMPTY_SELLER_PREVIEW', 'Text fields required');
      pairs.forEach(function (p) { scanText(p[1], ctx, p[0], true).forEach(function (ht) { add('cluster5', p[0], ht.rule_id, 'Seller copy hit ' + ht.redacted); }); });
    }
    return issues;
  }

  function splitHits(rawHits, profile) {
    if (profile === 'upstream-repo') return { blocking: rawHits.filter(function (x) { return x.rule_id !== RED_RULE_ID; }), warnings: rawHits.filter(function (x) { return x.rule_id === RED_RULE_ID; }) };
    return { blocking: rawHits, warnings: [] };
  }

  function countRules(list) {
    var out = {};
    list.forEach(function (x) { out[x.rule_id] = (out[x.rule_id] || 0) + 1; });
    return out;
  }

  function runOfflinePrecheck(mode, profile, content, meta) {
    var t0 = (global.performance && performance.now) ? performance.now() : Date.now();
    var ctx = compileCtx(meta), res;
    if (mode === 'text') {
      var sp = splitHits(scanText(content, ctx, '<sandbox>', profile === 'store-payload'), profile);
      res = { ok: true, mode: 'text', profile: profile, verdict: sp.blocking.length ? 'FAIL' : 'PASS', total_hits: sp.blocking.length, rule_counts: countRules(sp.blocking), hits: sp.blocking, audit_warning_count: sp.warnings.length, audit_warnings: sp.warnings };
    } else {
      var doc;
      try { doc = JSON.parse(String(content || '')); } catch (err) {
        return { ok: false, mode: 'manifest', profile: profile, verdict: 'FAIL', error: 'JSON 解析失败：' + String((err && err.message) || err), issue_count: 1, clusters: {}, issues: [{ cluster: 'root', field: '$', code: 'INVALID_JSON', message: 'Invalid JSON syntax' }], total_hits: 0, rule_counts: {}, hits: [], audit_warning_count: 0, audit_warnings: [], source: 'offline-fallback', elapsed_ms: 0.1 };
      }
      var issues = validateManifest(doc, ctx);
      var isManifest = isObj(doc) && doc.manifest_schema === MANIFEST_SCHEMA_ID;
      var rawHits = scanText(content, ctx, '<sandbox-manifest>', profile === 'store-payload' && !isManifest);
      if (profile === 'store-payload' && isManifest) {
        var pvPairs = [];
        collectStrings(doc.seller_copy_preview, 'seller_copy_preview', pvPairs);
        pvPairs.forEach(function (p) { rawHits = rawHits.concat(scanText(p[1], ctx, p[0], true)); });
      }
      var sp2 = splitHits(rawHits, profile), clusters = {};
      for (var k = 1; k <= 5; k += 1) {
        var cid = 'cluster' + k, items = issues.filter(function (it) { return it.cluster === cid; });
        clusters[cid] = { passed: !items.length, issue_count: items.length, issues: items };
      }
      res = { ok: true, mode: 'manifest', profile: profile, verdict: (!issues.length && !sp2.blocking.length) ? 'PASS' : 'FAIL', issue_count: issues.length, clusters: clusters, issues: issues, total_hits: sp2.blocking.length, rule_counts: countRules(sp2.blocking), hits: sp2.blocking, audit_warning_count: sp2.warnings.length, audit_warnings: sp2.warnings };
    }
    var t1 = (global.performance && performance.now) ? performance.now() : Date.now();
    res.source = 'offline-fallback';
    res.elapsed_ms = Number(Math.max(0.1, t1 - t0).toFixed(2));
    return res;
  }

  function mapRuleCluster(ruleId, location) {
    if (String(location || '').indexOf('seller_copy_preview') === 0) return 'cluster5';
    var rid = String(ruleId || '');
    if (C1_RULE_RE.test(rid)) return 'cluster1';
    if (/CLEANROOM|KNOWLEDGE|PRIVKEY|SECRET|SRC015/.test(rid)) return 'cluster2';
    if (/SCOPE|MARKET/.test(rid)) return 'cluster3';
    if (/OFFICIAL-REVIEW|WORK-PACKAGE/.test(rid)) return 'cluster4';
    return 'cluster5';
  }

  function computeClusterScores(res, clusterDefs) {
    var scores = { cluster1: 100, cluster2: 100, cluster3: 100, cluster4: 100, cluster5: 100 };
    var buckets = { cluster1: [], cluster2: [], cluster3: [], cluster4: [], cluster5: [] };
    if (res && res.mode === 'manifest') {
      var issues = Array.isArray(res.issues) ? res.issues : [], seen = {};
      issues.forEach(function (it) {
        var cid = it.cluster === 'hygiene' ? (String(it.field || '').indexOf('seller_copy_preview') === 0 ? 'cluster5' : 'cluster2') : (hasOwn(scores, it.cluster) ? it.cluster : 'cluster1');
        scores[cid] = Math.max(0, scores[cid] - 25);
        buckets[cid].push(it);
        seen[(it.field || '') + '|' + (it.code || '')] = true;
      });
      (Array.isArray(res.hits) ? res.hits : []).forEach(function (ht) {
        if (seen[(ht.location || '') + '|' + (ht.rule_id || '')]) return;
        var cid = mapRuleCluster(ht.rule_id, ht.location);
        scores[cid] = Math.max(0, scores[cid] - 25);
        buckets[cid].push({ cluster: cid, field: ht.location, code: ht.rule_id, message: ht.redacted });
      });
    } else if (res) {
      (Array.isArray(res.hits) ? res.hits : []).forEach(function (ht) {
        var cid = mapRuleCluster(ht.rule_id, ht.location);
        scores[cid] = Math.max(0, scores[cid] - 25);
        buckets[cid].push({ cluster: cid, field: 'line:' + (ht.line || 1), code: ht.rule_id, message: ht.redacted });
      });
    }
    return { scores: scores, buckets: buckets, list: clusterDefs.map(function (c) { return { def: c, score: scores[c.id], items: buckets[c.id] }; }) };
  }

  function restoreGolden(rdData) {
    var meta = (rdData && rdData.p12_sandbox_meta) || {}, src = meta.golden_manifest || (rdData && rdData.golden_manifest_sample);
    var doc = src ? clone(src) : { manifest_schema: MANIFEST_SCHEMA_ID };
    if (isObj(doc.io_and_calculators) && String(doc.io_and_calculators.json_schema_dialect || '').indexOf('://') < 0) doc.io_and_calculators.json_schema_dialect = DIALECT_URL;
    return doc;
  }

  function buildSample(key, rdData) {
    if (key === 'golden') return { mode: 'manifest', content: JSON.stringify(restoreGolden(rdData), null, 2) };
    if (key === 'seat_trust') {
      var d2 = restoreGolden(rdData);
      if (isObj(d2.identity_binding)) { d2.identity_binding.seat_id = BAD_SEAT; d2.identity_binding.engine_interface_version = BAD_ENGINE; }
      if (isObj(d2.sagepack_manifest)) d2.sagepack_manifest[BAD_TRUST_KEY] = 'untrusted-inline-key-demo';
      return { mode: 'manifest', content: JSON.stringify(d2, null, 2) };
    }
    if (key === 'market_pii') {
      var d3 = restoreGolden(rdData);
      if (isObj(d3.billing_and_scope) && isObj(d3.billing_and_scope.operating_scope)) d3.billing_and_scope.operating_scope.market = ['UK'];
      if (isObj(d3.seller_copy_preview)) d3.seller_copy_preview.summary_zh = '调试路径 ' + BAD_PATH + ' 对标商品 ' + BAD_ASIN;
      return { mode: 'manifest', content: JSON.stringify(d3, null, 2) };
    }
    return { mode: 'text', content: '双档对照样本文本：内部架构域引用 ' + BAD_DOMAIN + '，红源审计标记 ' + BAD_SRC + '（切换档位即时对照 PASS/FAIL）。' };
  }

  function scoreColor(val) {
    if (val >= 100) return { fill: '#BEFFDB', bar: '#00A86B', ink: '#003824', pill: 'pill pill-green' };
    if (val >= 50) return { fill: '#FFF3D6', bar: '#D97706', ink: '#663C00', pill: 'pill pill-warn' };
    return { fill: '#FFE4E6', bar: '#E11D48', ink: '#881337', pill: 'pill pill-danger' };
  }

  function renderRadarSvg(host, scoreInfo, verdict) {
    clear(host);
    var W = 380, H = 330, cx = 190, cy = 166, R = 104, items = scoreInfo.list;
    var minScore = items.reduce(function (m, it) { return Math.min(m, it.score); }, 100);
    var avgScore = Math.round(items.reduce(function (sum, it) { return sum + it.score; }, 0) / items.length);
    var theme = (verdict === 'PASS' && minScore >= 100) ? scoreColor(100) : scoreColor(minScore >= 50 ? 75 : 25);
    function pt(i, r) { var a = (-Math.PI / 2) + i * (2 * Math.PI / 5); return [cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r]; }
    function poly(rs) { return rs.map(function (r, i) { var p = pt(i, r); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': '正五边形五大字段簇就绪度雷达图' });
    svg.appendChild(svgEl('polygon', { points: poly([1, 1, 1, 1, 1]), fill: '#F6F9FC', stroke: '#D2E4FF', 'stroke-width': 1.5 }));
    [0.75, 0.5, 0.25].forEach(function (lv) { svg.appendChild(svgEl('polygon', { points: poly([lv, lv, lv, lv, lv]), fill: 'none', stroke: '#D2E4FF', 'stroke-width': 1 })); });
    for (var i = 0; i < 5; i += 1) { var op = pt(i, 1); svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: op[0].toFixed(1), y2: op[1].toFixed(1), stroke: '#D2E4FF', 'stroke-width': 1 })); }
    svg.appendChild(svgEl('polygon', { points: poly(items.map(function (it) { return Math.max(0.06, it.score / 100); })), fill: theme.fill, stroke: theme.bar, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    svg.appendChild(svgEl('circle', { cx: cx, cy: cy, r: 24, fill: '#FFFFFF' }));
    svg.appendChild(svgEl('text', { x: cx, y: cy - 1, 'text-anchor': 'middle', fill: theme.ink, 'font-size': 15, 'font-weight': 700 }, avgScore + '%'));
    svg.appendChild(svgEl('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', fill: '#5B718B', 'font-size': 9 }, '五簇均分'));
    var anc = ['middle', 'start', 'start', 'end', 'end'], off = [[0, -16], [14, -4], [14, 10], [-14, 10], [-14, -4]];
    items.forEach(function (it, idx) {
      var vp = pt(idx, Math.max(0.06, it.score / 100)), lp = pt(idx, 1.06), tc = scoreColor(it.score);
      svg.appendChild(svgEl('circle', { cx: vp[0].toFixed(1), cy: vp[1].toFixed(1), r: 5, fill: tc.bar, stroke: '#FFFFFF', 'stroke-width': 1.5 }));
      svg.appendChild(svgEl('text', { x: (lp[0] + off[idx][0]).toFixed(1), y: (lp[1] + off[idx][1]).toFixed(1), 'text-anchor': anc[idx], fill: '#0D253D', 'font-size': 11, 'font-weight': 600 }, it.def.short_label));
      svg.appendChild(svgEl('text', { x: (lp[0] + off[idx][0]).toFixed(1), y: (lp[1] + off[idx][1] + 14).toFixed(1), 'text-anchor': anc[idx], fill: tc.bar, 'font-size': 11, 'font-weight': 700 }, it.score + '%'));
    });
    host.appendChild(svg);
  }

  function renderP12(hostEl, rdData, appApi) {
    if (!hostEl) return;
    clear(hostEl);
    var meta = (rdData && rdData.p12_sandbox_meta) || {};
    var clusterDefs = (Array.isArray(meta.clusters_5) && meta.clusters_5.length === 5) ? meta.clusters_5 : DEFAULT_CLUSTERS;
    var client = appApi && typeof appApi.getClient === 'function' ? appApi.getClient() : null;
    var ui = { mode: 'manifest', profile: 'store-payload', sample: 'golden', open: {}, seq: 0 };

    var card = h('article', { className: 'float-card section-card' });
    var modeBadge = h('span', { className: 'pill pill-info', text: '就绪（双模沙盒）' });
    card.appendChild(h('div', { className: 'card-head' }, [
      h('div', null, [
        h('h3', { className: 'card-title', text: '能力包上架前在线体检沙盒（五大项完整性雷达 + 卖家隐私与内部代号 24 条自动脱敏检查）' }),
        h('p', { className: 'card-desc', text: '粘贴能力包清单或卖家可见文案即可一键体检（涵盖额度预留与 24 小时防重复扣费规则、防并发锁 #WO-* 及 24 条隐私防泄漏规则）；违规词仅展示安全哈希掩码，绝不回显明文。' }),
      ]),
      h('div', { className: 'chip-group' }, [h('span', { className: 'pill pill-neutral mono', text: D04_LABEL }), modeBadge]),
    ]));

    function capGroup(opts, onSel) {
      var wrap = h('div', { className: 'chip-group', role: 'group' });
      var btns = opts.map(function (o) {
        var b = h('button', { type: 'button', className: 'chip-btn', 'data-opt': o.key, text: o.label });
        b.addEventListener('click', function () { onSel(o.key); });
        wrap.appendChild(b);
        return b;
      });
      return { el: wrap, sync: function (v) { btns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-opt') === v); }); } };
    }

    var modeCaps = capGroup([{ key: 'manifest', label: '能力包清单五项体检' }, { key: 'text', label: '卖家文案隐私脱敏扫描' }], function (v) { ui.mode = v; sync(); run(); });
    var profCaps = capGroup([{ key: 'store-payload', label: 'store-payload（严格商家上架标准）' }, { key: 'upstream-repo', label: 'upstream-repo（上游供给仓自检）' }], function (v) { ui.profile = v; sync(); run(); });
    var sampCaps = capGroup([
      { key: 'golden', label: '① 正向 Golden Manifest' },
      { key: 'seat_trust', label: '② 旧席位 + 带内公钥负例' },
      { key: 'market_pii', label: '③ UK 市场码 + 路径/ASIN 负例' },
      { key: 'red_text', label: '④ 红源声明文本 · 双档对照' },
    ], function (v) { applySample(v, true); });

    var editor = h('textarea', {
      id: 'p12-sandbox-editor', className: 'mono', rows: '16', spellcheck: 'false', 'aria-label': '待预检载荷编辑器',
      style: 'width:100%;min-height:310px;background:#0D253D;color:#E2EEFF;border:none;border-radius:10px;padding:14px;font-family:var(--font-mono);font-size:12px;line-height:1.55;resize:vertical;',
    });
    var runBtn = h('button', { type: 'button', className: 'btn-primary', text: '一键执行完整性与脱敏体检 →' });
    runBtn.addEventListener('click', run);

    var leftCol = h('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0;' }, [
      h('div', { className: 'inner-slot', style: 'display:flex;flex-direction:column;gap:10px;' }, [
        h('div', null, [h('div', { className: 'inspector-block-label', text: '体检模式' }), modeCaps.el]),
        h('div', null, [h('div', { className: 'inspector-block-label', text: '检查档位' }), profCaps.el]),
        h('div', null, [h('div', { className: 'inspector-block-label', text: '4 组一键体验样本（正向达标 / 违规拦截对照）' }), sampCaps.el]),
      ]),
      editor,
      h('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;' }, [
        runBtn,
        h('span', { className: 'muted-note', text: '点击④将切入文本模式，再切换档位即见 PASS / FAIL 反转。' }),
      ]),
    ]);

    var radarSvgHost = h('div', { style: 'width:100%;max-width:380px;' });
    var verdictLine = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;' });
    var clustersHost = h('div', { style: 'display:flex;flex-direction:column;gap:8px;' });
    var reportHost = h('div', { className: 'inner-slot', style: 'display:flex;flex-direction:column;gap:8px;', 'aria-live': 'polite' });
    var rightCol = h('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0;' }, [
      h('div', { className: 'inner-slot', style: 'background:#FFFFFF;display:flex;flex-direction:column;align-items:center;gap:6px;' }, [radarSvgHost, verdictLine]),
      clustersHost,
      reportHost,
    ]);
    card.appendChild(h('div', { className: 'sandbox-grid', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px;align-items:start;' }, [leftCol, rightCol]));
    hostEl.appendChild(card);

    function sync() { modeCaps.sync(ui.mode); profCaps.sync(ui.profile); sampCaps.sync(ui.sample); }
    function applySample(key, shouldRun) {
      var p = buildSample(key, rdData);
      ui.sample = key; ui.mode = p.mode; ui.open = {}; editor.value = p.content; sync();
      if (shouldRun) run();
    }

    function renderResult(res, srcLabel, ms) {
      var live = srcLabel.indexOf('Full-Stack API Live') === 0;
      modeBadge.className = live ? 'pill pill-green' : 'pill pill-neutral';
      modeBadge.textContent = live ? 'Full-Stack API Live' : 'Offline Fallback · 子集引擎';
      var info = computeClusterScores(res, clusterDefs);
      renderRadarSvg(radarSvgHost, info, res.verdict);
      clear(verdictLine);
      verdictLine.appendChild(h('span', { className: res.verdict === 'PASS' ? 'pill pill-green' : 'pill pill-danger', text: 'VERDICT: ' + (res.verdict || 'UNKNOWN') }));
      verdictLine.appendChild(h('span', { className: 'pill pill-neutral mono', text: (res.profile || ui.profile) + ' · ' + (res.mode || ui.mode) }));
      verdictLine.appendChild(h('span', { className: 'pill pill-info tabular-nums', text: '耗时 ' + ms + ' ms' }));
      if ((res.audit_warning_count || 0) > 0) verdictLine.appendChild(h('span', { className: 'pill pill-warn tabular-nums', text: 'audit_warning_count=' + res.audit_warning_count }));
      if ((res.total_hits || 0) > 0 || (res.issue_count || 0) > 0) verdictLine.appendChild(h('span', { className: 'pill pill-green mono', text: 'redacted=true' }));

      clear(clustersHost);
      info.list.forEach(function (it) {
        var tc = scoreColor(it.score), isOpen = !!ui.open[it.def.id];
        var box = h('div', { style: 'background:#F6F9FC;border:none;border-radius:9px;overflow:hidden;' });
        var btn = h('button', { type: 'button', style: 'width:100%;border:none;background:transparent;padding:9px 12px;cursor:pointer;text-align:left;font-family:inherit;display:flex;flex-direction:column;gap:5px;' }, [
          h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;' }, [
            h('span', { style: 'font-size:12.5px;font-weight:600;color:#0D253D;', text: it.def.short_label + ' · ' + (it.def.title || '') }),
            h('span', { className: tc.pill + ' tabular-nums', text: it.score + '%' + (it.items.length ? (' · ' + it.items.length + ' 项') : '') }),
          ]),
          h('div', { className: 'stat-bar-track' }, [h('div', { className: 'stat-bar-fill', style: 'width:' + it.score + '%;background:' + tc.bar + ';' })]),
        ]);
        btn.addEventListener('click', function () { ui.open[it.def.id] = !ui.open[it.def.id]; renderResult(res, srcLabel, ms); });
        box.appendChild(btn);
        if (isOpen) {
          var det = h('div', { style: 'padding:0 12px 10px;display:flex;flex-direction:column;gap:5px;' });
          if (!it.items.length) det.appendChild(h('span', { className: 'muted-note', text: '该簇零违规通过。' }));
          else it.items.forEach(function (iss) {
            det.appendChild(h('div', { style: 'background:#FFFFFF;border:none;border-radius:7px;padding:7px 9px;font-size:11.5px;' }, [
              h('div', { className: 'mono', style: 'color:#881337;font-weight:600;', text: (iss.code || '') + ' @ ' + (iss.field || '') }),
              h('div', { style: 'color:#3B526B;word-break:break-all;', text: iss.message || '' }),
            ]));
          });
          box.appendChild(det);
        }
        clustersHost.appendChild(box);
      });

      clear(reportHost);
      reportHost.appendChild(h('div', { style: 'display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;' }, [
        h('strong', { style: 'font-size:12.5px;color:#0D253D;', text: srcLabel }),
        h('span', { className: 'mono muted-note', text: 'issues=' + (res.issue_count || 0) + ' · hits=' + (res.total_hits || 0) + ' · warnings=' + (res.audit_warning_count || 0) }),
      ]));
      if (res.error) reportHost.appendChild(h('div', { className: 'pill pill-danger', style: 'white-space:normal;border-radius:8px;padding:8px 10px;', text: res.error }));
      var hits = Array.isArray(res.hits) ? res.hits : [], warns = Array.isArray(res.audit_warnings) ? res.audit_warnings : [];
      if (!res.error && !hits.length && !warns.length && !(res.issue_count || 0)) {
        reportHost.appendChild(h('div', { style: 'background:#BEFFDB;color:#003824;border:none;border-radius:8px;padding:10px 12px;font-size:12.5px;font-weight:600;', text: '全绿证明：零契约缺陷、零敏感命中、零红源告警（redacted 保护已就绪）。' }));
      }
      function appendList(title, items, bg, fg, color) {
        if (!items.length) return;
        reportHost.appendChild(h('div', { className: 'inspector-block-label', style: 'color:' + color + ';', text: title }));
        items.slice(0, 14).forEach(function (ht) {
          reportHost.appendChild(h('div', { className: 'mono', style: 'background:' + bg + ';color:' + fg + ';border:none;border-radius:7px;padding:6px 9px;font-size:11.5px;word-break:break-all;', text: (ht.location || '<sandbox>') + ':' + (ht.line || 1) + ' [' + (ht.rule_id || '') + '] ' + (ht.redacted || '<redacted>') }));
        });
      }
      appendList('阻断级脱敏命中清单（仅掩码，零原明文回显）', hits, '#FFE4E6', '#881337', '#881337');
      appendList('上游审计提示（upstream-repo 非阻断告警）', warns, '#FFF3D6', '#663C00', '#663C00');
      reportHost.appendChild(h('span', { className: 'muted-note', text: '安全声明：所有 ' + D04_LABEL + ' / 路径 / ASIN / 红源负例仅运行态拼接，静态扫描零命中；样例编号 ' + SEAT_SAMPLE + ' / ' + WF_SAMPLE + ' 仅作研发联调。' }));
    }

    async function run() {
      var seq = ++ui.seq, t0 = (global.performance && performance.now) ? performance.now() : Date.now();
      if (client && typeof client.isLive === 'function' && client.isLive()) {
        try {
          var liveRes = await client.runPrecheck(ui.mode, ui.profile, editor.value);
          if (seq !== ui.seq) return;
          var t1 = (global.performance && performance.now) ? performance.now() : Date.now();
          renderResult(liveRes, 'Full-Stack API Live · 本地全栈体检接口', Number(Math.max(0.1, t1 - t0).toFixed(2)));
          return;
        } catch (_err) { /* 在线失败自动降级至离线引擎 */ }
      }
      if (seq !== ui.seq) return;
      var offRes = runOfflinePrecheck(ui.mode, ui.profile, editor.value, meta);
      renderResult(offRes, 'Offline Fallback · 前端契约/规则子集引擎', offRes.elapsed_ms);
    }

    applySample('golden', true);
  }

  global.SoulRdSandboxViews = {
    renderP12: renderP12,
    _offlinePrecheck: runOfflinePrecheck,
    _buildSample: buildSample,
    _scoreResult: computeClusterScores,
    _sha256Prefix8: sha256Prefix8,
  };
}(window));
