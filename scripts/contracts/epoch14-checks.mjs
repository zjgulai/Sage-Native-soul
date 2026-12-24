/**
 * Epoch v1.4 contract checks (D-88 / Wave H2-Soul):
 * 5 new cross-boundary schemas, Track-2 closure, upgraded runtime & identity clusters.
 */
import { join } from 'node:path'
import { scanSellerText } from './contract-helpers.mjs'

const EXPECTED_MCP_TOOLS = [
  'sage_search',
  'sage_describe',
  'sage_upload',
  'sage_quote',
  'sage_run',
  'sage_provide_input',
  'sage_get_run',
  'sage_accept',
  'sage_appeal',
  'sage_balance',
  'sage_ad_diagnosis',
]

export function runEpoch14ContractChecks(ctx) {
  const { dir, check, assert, readJson, runPythonJson } = ctx

  check('Epoch 1.4 five new cross-boundary schemas accept valid shapes and reject tamper mutations', () => {
    const py = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator

artifact_s, feed_s, deeplink_s, ingress_s = [json.load(open(p, encoding='utf-8')) for p in sys.argv[1:5]]
hex64 = 'a' * 64
sig128 = 'b' * 128
errs = []

def check_doc(label, schema, doc, expect_valid):
    got = not list(Draft202012Validator(schema).iter_errors(doc))
    if got != expect_valid:
        errs.append(f"{label}: expected valid={expect_valid}, got {got}")

manifest = {
    "format": "sage.sagepack.v1",
    "bundle_id": "kb.sample-pack",
    "bundle_version": "1.0.0",
    "artifact_kind": "knowledge_base",
    "bundle_sha256": hex64,
    "files": [{"path": "docs/readme.md", "sha256": hex64, "size_bytes": 12}],
    "signature": {"signature_alg": "ed25519", "key_id": "sage-official-2026", "signature_hex": sig128},
    "created_at": "2026-12-26T00:00:00Z",
}
check_doc("artifact_manifest_ok", artifact_s, manifest, True)
m = copy.deepcopy(manifest); m["pinnedPublicKeyPem"] = "-----BEGIN PUBLIC KEY-----"
check_doc("artifact_response_pin_rejected", artifact_s, m, False)
m = copy.deepcopy(manifest); m["signature"]["signature_alg"] = "hmac-sha256"
check_doc("artifact_alg_rejected", artifact_s, m, False)
m = copy.deepcopy(manifest); m["signature"]["signature_hex"] = "abc"
check_doc("artifact_sig_len_rejected", artifact_s, m, False)
ver = {"bundle_id": "kb.sample-pack", "verified": True, "key_id": "sage-official-2026",
       "key_ring_source": "host_compiled_official_public_key_ring"}
check_doc("artifact_verify_ok", artifact_s, ver, True)

feed = {
    "currentRelease": "0.3.1",
    "releases": [{"version": "0.3.1", "updateTo": {
        "version": "0.3.1", "pub_date": "2026-12-26T00:00:00Z", "notes": "",
        "name": "Sage-0.3.1-mac.zip", "url": "https://sagegogo.com/releases/Sage-0.3.1-mac.zip",
        "sha256": hex64, "dmg_url": "https://sagegogo.com/releases/Sage-0.3.1-arm64.dmg",
        "dmg_sha256": hex64, "dmg_size_mb": 445.2}}],
    "url": "https://sagegogo.com/releases/Sage-0.3.1-mac.zip", "name": "Sage-0.3.1-mac.zip",
    "version": "0.3.1", "notes": "", "pub_date": "2026-12-26T00:00:00Z", "sha256": hex64,
    "dmg_url": "https://sagegogo.com/releases/Sage-0.3.1-arm64.dmg", "dmg_sha256": hex64,
    "dmg_size_mb": 445.2,
}
check_doc("feed_ok", feed_s, feed, True)
m = copy.deepcopy(feed); m["dmg_sha256"] = 'a' * 63
check_doc("feed_short_hash_rejected", feed_s, m, False)
m = copy.deepcopy(feed); m.pop("dmg_url")
check_doc("feed_missing_dmg_url_rejected", feed_s, m, False)
m = copy.deepcopy(feed); m["pinnedPublicKeyPem"] = "x"
check_doc("feed_extra_prop_rejected", feed_s, m, False)

dl = {"raw_uri": "sage://store/access-plan?code=AP-20261226-AB12", "scheme": "sage",
      "host": "store", "path": "/access-plan", "query": {"code": "AP-20261226-AB12"}}
check_doc("deeplink_ok", deeplink_s, dl, True)
m = copy.deepcopy(dl); m["raw_uri"] = "sage://workflows/watch-tower"; m["path"] = "/watch-tower"
check_doc("deeplink_workflows_rejected", deeplink_s, m, False)
m = copy.deepcopy(dl); m["query"]["token"] = "x"
check_doc("deeplink_extra_query_rejected", deeplink_s, m, False)
rej = {"accepted": False, "reason_code": "forbidden_legacy_workflows_route", "side_effects": "none"}
check_doc("deeplink_rejection_ok", deeplink_s, rej, True)

hcs = [{"id": i, "purpose": "route class"} for i in [
    "well_known", "oauth", "mcp", "desktop_api", "store_api", "install", "releases", "store"]]
routes = [
    {"route_id": "well-known", "path_pattern": "/.well-known/oauth-protected-resource*",
     "methods": ["GET", "OPTIONS"], "host_class": "well_known", "public": True,
     "must_not_404_or_redirect_for_probe": True, "cache_behavior": "no_cache"},
    {"route_id": "mcp-v1", "path_pattern": "/mcp/v1", "equivalent_paths": ["/mcp/v1/"],
     "methods": ["GET", "POST", "OPTIONS"], "host_class": "mcp", "trailing_slash_no_redirect": True,
     "cors_preflight_supported": True, "authorization_forwarding": "restore_to_upstream",
     "cache_behavior": "no_cache"},
    {"route_id": "oauth", "path_pattern": "/oauth/*", "methods": ["GET", "POST", "OPTIONS"],
     "host_class": "oauth", "cache_behavior": "no_cache"},
    {"route_id": "desktop-api", "path_pattern": "/api/desktop/*",
     "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], "host_class": "desktop_api",
     "authorization_forwarding": "restore_to_upstream"},
    {"route_id": "store-api", "path_pattern": "/api/store/v1/*",
     "methods": ["GET", "POST", "OPTIONS"], "host_class": "store_api"},
    {"route_id": "install", "path_pattern": "/install/*", "methods": ["GET"],
     "host_class": "install", "public": True},
    {"route_id": "releases", "path_pattern": "/releases*", "methods": ["GET", "HEAD"],
     "host_class": "releases", "cache_behavior": "302_no_cache"},
    {"route_id": "store", "path_pattern": "/store/*", "methods": ["GET"],
     "host_class": "store", "public": True},
]
ingress = {
    "contract": "sage-ingress-routing-contract-v1", "contract_version": "1.4",
    "updated_at": "2026-12-26", "deployment_agnostic": True, "host_classes": hcs,
    "required_routes": routes,
    "authorization_boundary": {"default_action": "strip",
        "restore_paths": ["/api/desktop/", "/mcp/v1"], "strip_for_static_and_releases": True,
        "cookies_not_accepted_for_desktop_bearer": True,
        "internal_official_isolation": "basic_auth_plus_oidc_staff_only"},
    "log_redaction": {"access_log_format": "sage_no_query", "strip_query_string": True,
        "strip_authorization_header": True, "redact_query_keys": ["code", "state", "token"]},
    "cache_policy": {"latest_mac_json_no_cache": True, "releases_302_no_cache": True,
        "releases_artifacts_immutable": True, "well_known_no_cache": True,
        "forbid_location_level_add_header_override": True},
    "cors_policy": {"options_preflight_paths": ["/mcp/v1", "/mcp/v1/"],
        "allowed_methods": ["GET", "POST", "OPTIONS"],
        "allowed_headers": ["Authorization", "Content-Type"], "max_age_seconds": 600},
    "egress_policy": {"arbitrary_https_oauth_discovery_forbidden": True, "ssrf_protection": True},
}
check_doc("ingress_ok", ingress_s, ingress, True)
m = copy.deepcopy(ingress); m["deployment_agnostic"] = False
check_doc("ingress_deploy_dep_rejected", ingress_s, m, False)
m = copy.deepcopy(ingress); m["log_redaction"]["access_log_format"] = "combined"
check_doc("ingress_log_tamper_rejected", ingress_s, m, False)
m = copy.deepcopy(ingress); m["extra"] = 1
check_doc("ingress_extra_rejected", ingress_s, m, False)

print(json.dumps({"errs": errs}))
`
    const res = runPythonJson(py, [
      join(dir, 'schemas/sage-artifact-bundle-v1.schema.json'),
      join(dir, 'schemas/sage-desktop-update-feed-v1.schema.json'),
      join(dir, 'schemas/sage-deeplink-uri-v1.schema.json'),
      join(dir, 'schemas/sage-ingress-routing-contract-v1.schema.json'),
    ])
    assert(res.errs.length === 0, `Epoch 1.4 cross-boundary schema errors: ${res.errs.join('; ')}`)

    const artifact = readJson('schemas/sage-artifact-bundle-v1.schema.json')
    assert(artifact.contract_version === '1.4' && artifact.$id === 'urn:sage:contracts:artifact-bundle:v1', 'artifact bundle metadata drift')
    assert(artifact.metadata.forbidden_response_trust_fields.includes('pinnedPublicKeyPem'), 'artifact bundle must forbid pinnedPublicKeyPem')
    assert(artifact.policy.verification_order.some((x) => x.includes('pinnedPublicKeyPem')), 'artifact bundle verification_order must reject response-supplied pin')
    assert(artifact.policy.verification_order.includes('reject_missing_rotated_revoked_or_not_yet_valid_kid'), 'artifact bundle must fail closed on unknown/revoked kid')

    const feed = readJson('schemas/sage-desktop-update-feed-v1.schema.json')
    assert(feed.contract_version === '1.4' && feed.redirect_policy.max_hops === 3, 'update feed redirect policy drift')
    for (const f of ['url', 'name', 'version', 'notes', 'pub_date', 'sha256', 'dmg_url', 'dmg_sha256', 'dmg_size_mb']) {
      assert(feed.required.includes(f), `update feed missing required ${f}`)
    }
    assert(feed.properties.sha256.pattern === '^[0-9a-f]{64}$' && feed.properties.dmg_sha256.pattern === '^[0-9a-f]{64}$', 'update feed 64-hex digest drift')

    const deeplink = readJson('schemas/sage-deeplink-uri-v1.schema.json')
    const dlRx = new RegExp(deeplink.metadata.allowed_route_pattern)
    assert(dlRx.test('sage://store/access-plan?code=AP-20261226-AB12'), 'deeplink allowed route rejected')
    assert(!dlRx.test('sage://workflows/watch-tower'), 'deeplink must reject sage://workflows/*')
    assert(deeplink.metadata.max_uri_length === 256 && deeplink.metadata.forbidden_route_prefixes.includes('sage://workflows/'), 'deeplink limits drift')

    const ingress = readJson('schemas/sage-ingress-routing-contract-v1.schema.json')
    assert(ingress.contract_version === '1.4' && ingress.properties.deployment_agnostic.const === true, 'ingress routing contract drift')
    assert(ingress.properties.log_redaction.properties.access_log_format.const === 'sage_no_query', 'ingress log redaction drift')
    return '4 schemas / 19 positive+tamper vectors'
  })

  check('Epoch 1.4 error-code seller copy, MCP 11-tool registry and capability-binding v2 validate', () => {
    const py = String.raw`
import json, sys
from jsonschema import Draft202012Validator

pairs = [
    ('error_codes', sys.argv[1], sys.argv[2]),
    ('mcp_tools', sys.argv[3], sys.argv[4]),
    ('capability_binding_v2', sys.argv[5], sys.argv[6]),
]
errs = []
counts = {}
for label, sp, dp in pairs:
    s = json.load(open(sp, encoding='utf-8'))
    d = json.load(open(dp, encoding='utf-8'))
    e = [x.message[:120] for x in Draft202012Validator(s).iter_errors(d)]
    errs.extend(f"{label}:{m}" for m in e)
    counts[label] = len(d.get('codes', d.get('tools', d.get('entries', []))))
print(json.dumps({'errs': errs, 'counts': counts}))
`
    const res = runPythonJson(py, [
      join(dir, 'registries/sage-error-codes-v1.schema.json'),
      join(dir, 'registries/sage-error-codes-v1.json'),
      join(dir, 'schemas/sage-mcp-tools-v1.schema.json'),
      join(dir, 'registries/sage-mcp-tools-v1.json'),
      join(dir, 'schemas/sage-capability-binding-v2.schema.json'),
      join(dir, 'bindings/capability-binding.v2.json'),
    ])
    assert(res.errs.length === 0, `Epoch 1.4 registry errors: ${res.errs.join('; ')}`)
    assert(res.counts.error_codes === 131 && res.counts.mcp_tools === 11, 'Epoch 1.4 registry counts drift')

    const errReg = readJson('registries/sage-error-codes-v1.json')
    const rules = readJson('sage-d04-05-seller-sanitization-v1.json').rules
    assert(errReg.total_codes === 131 && errReg.codes.length === 131, 'HTTP refusal closure must remain 131')
    for (const c of errReg.codes) {
      assert(c.code_class && c.seller_title && c.seller_guidance, `${c.code}: missing seller-safe copy or code_class`)
      const hits = scanSellerText(rules, `${c.seller_title}\n${c.seller_guidance}`)
      assert(hits.length === 0, `${c.code}: seller copy hits D04-05 rules ${hits.join(',')}`)
    }
    const ofr = errReg.codes.find((c) => c.code === 'OFFICIAL_REVIEW_PUBLISH_REQUIRED')
    assert(ofr && ofr.http === 409 && ofr.semantic_class === 'governance_gate_block' && ofr.code_class === 'governance_gate', 'OFFICIAL_REVIEW_PUBLISH_REQUIRED semantic classification drift')
    const calcCodes = errReg.calculator_outcome_codes.map((c) => c.code)
    assert(JSON.stringify(calcCodes) === JSON.stringify(['OK', 'NEED_INPUT', 'MOQ_NOT_MET', 'COMPLIANCE_RULE_BREACHED']), 'calculator_outcome_codes drift')
    assert(errReg.calculator_outcome_codes.every((c) => c.http === null && c.code_class === 'calculator_outcome'), 'calculator outcomes must stay non-HTTP')
    assert(!errReg.codes.some((c) => c.code === 'OK'), 'calculator outcome OK must not enter HTTP refusal closure')

    const mcp = readJson('registries/sage-mcp-tools-v1.json')
    const names = mcp.tools.map((t) => t.name)
    assert(JSON.stringify(names) === JSON.stringify(EXPECTED_MCP_TOOLS), 'MCP tool name set drift')
    assert(mcp.total_tools === 11 && mcp.enabled_tools === 10, 'MCP tool counts drift')
    assert(JSON.stringify(mcp.stub_tools) === JSON.stringify(['sage_provide_input']), 'MCP stub_tools drift')
    const stub = mcp.tools.find((t) => t.name === 'sage_provide_input')
    assert(stub.stub === true && stub.hidden_from_default_tools_list === true && stub.enabled_in_sanbao === false, 'sage_provide_input stub marker drift')
    assert(mcp.tools.every((t) => t.input_schema_summary?.properties && t.required_scope && t.auth), 'MCP tool input/auth metadata incomplete')

    const bindV2 = readJson('bindings/capability-binding.v2.json')
    assert(!JSON.stringify(bindV2).includes('"n/a"'), 'capability-binding.v2 contains n/a')
    assert(bindV2.schema_version === '2.0' && bindV2.entries.length >= 5, 'capability-binding.v2 schema_version/entries drift')
    return '131 HTTP codes + 4 outcomes / 11 MCP tools (10 enabled + 1 stub) / capability-binding.v2'
  })

  check('Epoch 1.4 StoreExecutionScope, AccessPlan/Receipt transitions, automation_slot & wire digest lock verify', () => {
    const ap = readJson('sage-access-plan-v1.schema.json')
    const ar = readJson('sage-access-receipt-v1.schema.json')
    const os = readJson('schemas/sage-operating-scope-v1.schema.json')
    assert(ap.contract_version === '1.4' && ar.contract_version === '1.4' && os.contract_version === '1.4', 'Epoch 1.4 access cluster versions drift')
    assert(JSON.stringify(ap.$defs.StoreExecutionScope) === JSON.stringify(os.$defs.StoreExecutionScope), 'StoreExecutionScope drift between AccessPlan and OperatingScope')

    const scope = os.$defs.StoreExecutionScope
    assert(scope.additionalProperties === false, 'StoreExecutionScope must stay closed')
    assert(!('account_label' in scope.properties), 'account_label ghost field must not exist')
    for (const dim of ['schema_version', 'brand', 'market', 'channel', 'product', 'period', 'campaign']) {
      assert(scope.required.includes(dim), `StoreExecutionScope missing required dim ${dim}`)
    }
    const channels = scope.properties.channel.oneOf.find((x) => x.items)?.items?.enum ?? []
    assert(channels.length === 9 && !channels.includes('multi_channel'), 'StoreExecutionScope channel universe drift')
    assert(os.metadata.max_date_span_days === 732 && os.metadata.channel_universe.length === 9, 'OperatingScope metadata limits drift')
    assert(os.metadata.forbidden_fields.includes('account_label'), 'OperatingScope forbidden_fields must list account_label')

    const itemProps = ap.$defs.PlanItem.properties
    assert('automation_slot' in itemProps && itemProps.automation_slot.type === 'boolean', 'automation_slot schema field missing')
    assert(ap.$defs.PlanItem.additionalProperties === false, 'PlanItem must stay closed')
    assert(ap.bucket_ownership['自动化'].schema_field === 'automation_slot', 'automation bucket ownership drift')
    assert(ap.dependency_availability_policy.http_status === 422 && ap.dependency_availability_policy.error_code === 'REQUIRED_DEPENDENCY_UNAVAILABLE', 'REQUIRED_DEPENDENCY_UNAVAILABLE policy drift')
    assert(ap.dependency_availability_policy.registered_in_131_error_closure === false, 'REQUIRED_DEPENDENCY_UNAVAILABLE must not alter 131 closure')
    assert(ap.digest_policy.forbid_dual_hash_resign_without_seat_id === true, 'dual-hash re-sign ban missing')
    assert(Array.isArray(ap.refusal_codes) && ap.refusal_codes.some((r) => r.code === 'OFFICIAL_REVIEW_PUBLISH_REQUIRED'), 'AccessPlan missing OFFICIAL_REVIEW_PUBLISH_REQUIRED')
    const apFrom = ap.overall_state_transition_table.map((r) => r.from).sort()
    const arFrom = ar.overall_state_transition_table.map((r) => r.from).sort()
    const expectedStates = ['failed', 'partial_blocked', 'pending', 'succeeded', 'unknown']
    assert(JSON.stringify(apFrom) === JSON.stringify(expectedStates) && JSON.stringify(arFrom) === JSON.stringify(expectedStates), 'overallState 5-state transition table drift')
    assert(JSON.stringify(ar.$defs.HostSignatureVerificationState.enum) === JSON.stringify(['verified', 'unverified', 'invalid', 'missing']), 'host signature verification state drift')
    assert(ar.host_signature_policy.default_when_absent === 'unverified' && ar.host_signature_policy.plan_sha256_must_equal_wire_payload_sha256_including_seat_id === true, 'host signature / wire digest policy drift')

    const planFix = readJson('fixtures/access-plan/contract.fixtures.json')
    const rcptFix = readJson('fixtures/access-receipt/contract.fixtures.json')
    assert(planFix.contract_version === '1.4' && rcptFix.contract_version === '1.4', 'access fixture versions must be 1.4')

    const py = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator

s = json.load(open(sys.argv[1], encoding='utf-8'))
errs = []
def check_doc(label, doc, expect_valid):
    got = not list(Draft202012Validator(s).iter_errors(doc))
    if got != expect_valid:
        errs.append(f"{label}: expected valid={expect_valid}, got {got}")
ok = {"schema_version": "1.0", "brand": ["acme"], "market": ["US", "GB"],
      "channel": ["amazon", "shopify"], "product": ["sku-1"],
      "period": {"mode": "date_range", "start_date": "2026-01-01", "end_date": "2027-01-01"},
      "campaign": "*"}
check_doc("scope_ok", ok, True)
m = copy.deepcopy(ok); m["account_label"] = "ghost"; check_doc("scope_account_label_rejected", m, False)
m = copy.deepcopy(ok); m["market"] = ["UK"]; check_doc("scope_raw_uk_rejected", m, False)
m = copy.deepcopy(ok); m["channel"] = ["multi_channel"]; check_doc("scope_multi_channel_rejected", m, False)
m = copy.deepcopy(ok); m["period"] = {"mode": "rolling_days", "days": 367}; check_doc("scope_days_overflow_rejected", m, False)
m = copy.deepcopy(ok); m["campaign"] = ["*", "launch"]; check_doc("scope_campaign_star_mixed_rejected", m, False)
print(json.dumps({"errs": errs}))
`
    const res = runPythonJson(py, [join(dir, 'schemas/sage-operating-scope-v1.schema.json')])
    assert(res.errs.length === 0, `StoreExecutionScope tamper errors: ${res.errs.join('; ')}`)
    return '6-dim StoreExecutionScope / 5-state AP+AR tables / automation_slot / wire digest + host_signature'
  })

  check('Epoch 1.4 identity provisioning enforces email-only, phone_number_verified & permanent account_deleted tombstone', () => {
    const schema = readJson('schemas/sage-identity-provisioning-v1.schema.json')
    const fixtures = readJson('fixtures/identity-provisioning/contract.fixtures.json')
    assert(schema.contract_version === '1.4' && fixtures.contract_version === '1.4', 'identity cluster versions must be 1.4')
    assert(fixtures.valid_cases.length === 8 && fixtures.invalid_cases.length === 9, 'identity fixture coverage drift')
    const claimsProps = schema.$defs.IdpClaims.properties
    assert('phone_number_verified' in claimsProps && !('phone_verified' in claimsProps), 'must use standard phone_number_verified only')
    assert(claimsProps.phone_number.pattern === '^\\+[0-9]{7,20}$', 'phone_number E.164 pattern drift')
    assert(!schema.$defs.IdpClaims.required.includes('phone_verified'), 'legacy phone_verified claim must not be required/allowed')
    const tomb = schema.$defs.AccountDeletionTombstone
    for (const f of ['reason', 'permanent', 'revoke_before_identity_delete', 'ignores_iat', 'auth_error_http', 'auth_error_code', 'auth_error_reason', 'duplicate_provisioning_forbidden']) {
      assert(tomb.required.includes(f), `tombstone missing required ${f}`)
    }
    assert(tomb.properties.reason.const === 'account_deleted' && tomb.properties.permanent.const === true, 'tombstone reason/permanent drift')
    assert(tomb.properties.revoke_before_identity_delete.const === true && tomb.properties.ignores_iat.const === true, 'tombstone ordering/iat bypass drift')
    assert(tomb.properties.auth_error_http.const === 401 && tomb.properties.auth_error_code.const === 'desktop-token-revoked' && tomb.properties.auth_error_reason.const === 'account_deleted', 'tombstone 401 reason drift')
    assert(schema.account_erasure_policy.revoke_before_external_identity_delete === true && schema.account_erasure_policy.tombstone_ignores_iat === true, 'account_erasure_policy drift')

    const py = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator

s = json.load(open(sys.argv[1], encoding='utf-8'))
f = json.load(open(sys.argv[2], encoding='utf-8'))
v = Draft202012Validator(s)
bases = {x['id']: x['record'] for x in f['valid_cases']}
bases.setdefault('tombstone', next(x['record'] for x in f['valid_cases'] if x['record'].get('record_type') == 'account_deleted_tombstone'))
errs = []
def rejected(label, rec):
    if not list(v.iter_errors(rec)):
        errs.append(f"{label}: mutation was not rejected")

m = copy.deepcopy(bases['prov-first-login-verified-email-silent-create']); m['claims']['email_verified'] = False
rejected('email_only_silent_create', m)
m = copy.deepcopy(bases['prov-first-login-verified-email-silent-create']); m['claims']['phone_verified'] = True
rejected('legacy_phone_ver_claim', m)
m = copy.deepcopy(bases['prov-email-verified-phone-e164-auxiliary-link']); m['claims']['phone_number'] = ''.join(['1','3','8','0','0','1','3','8','0','0','0'])
rejected('phone_missing_plus_e164', m)
t = bases['tombstone']
for label, fn in [
    ('tombstone_not_permanent', lambda x: x.__setitem__('permanent', False)),
    ('tombstone_wrong_reason', lambda x: x.__setitem__('reason', 'user_requested')),
    ('tombstone_revoke_after_delete', lambda x: x.__setitem__('revoke_before_identity_delete', False)),
    ('tombstone_wrong_auth_reason', lambda x: x.__setitem__('auth_error_reason', 'revoked')),
]:
    m = copy.deepcopy(t); fn(m); rejected(label, m)
print(json.dumps({"errs": errs}))
`
    const res = runPythonJson(py, [
      join(dir, 'schemas/sage-identity-provisioning-v1.schema.json'),
      join(dir, 'fixtures/identity-provisioning/contract.fixtures.json'),
    ])
    assert(res.errs.length === 0, `identity tamper errors: ${res.errs.join('; ')}`)
    return '8 valid + 9 invalid fixtures / phone_number_verified / permanent tombstone + 7 negative tamper vectors'
  })

  check('Epoch 1.4 Track-2 closure (SOUL-16..22,28..30), compatibility matrix clock, and 44-file pin metadata verify', () => {
    const wp = readJson('catalogs/work-packages-138.v1.json')
    const pkgs = wp.first_wave_18_packages
    const w1 = pkgs.filter((p) => p.wave === 'W1').length
    const w2 = pkgs.filter((p) => p.wave === 'W2').length
    assert(pkgs.length === 18 && w1 === 13 && w2 === 5, `work-packages wave split drift: W1=${w1} W2=${w2}`)
    assert(pkgs.find((p) => p.wp_id === 'WP-D03-02')?.wave === 'W2', 'WP-D03-02 must be W2')
    assert(pkgs.every((p) => Array.isArray(p.depends_on) && p.depends_on.length > 0), 'every first-wave package needs non-empty depends_on')
    assert(wp.summary.dev10_platform_packages === 16 && wp.summary.first_chain_concurrent_packages === 7 && wp.summary.total_tracked === 138, 'work-packages summary drift')

    const ds = readJson('catalogs/duty-slots.v1.json')
    assert(ds.d59_confirmed_slot_count === 6 && ds.total_slots === 24 && ds.slots.length === 24, 'duty-slots summary drift')
    const tax = readJson('catalogs/seller-taxonomy-117.v1.json')
    assert(tax.total_tasks === 117 && tax.total_segments === 52 && typeof tax.granularity_note === 'string', 'seller-taxonomy summary drift')

    const comm = readJson('registries/sage-commercial-catalog-purchase-2026-12.v1.json')
    assert(comm.plans.length === 5 && comm.credit_packs.length === 4 && Object.keys(comm.sales_runtime_template).length === 8, 'commercial catalog base shape drift')
    assert(comm.sellable_sku_count === 12 && comm.custom_offline_plan_count === 1 && /12/.test(comm.sku_expansion_formula), 'commercial sku expansion fields drift')
    assert(comm.decoupled_switches.STORE_WORKFLOW_LIVE_CHARGE_ENABLED === false && comm.decoupled_switches.EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED === false && comm.decoupled_switches.SELF_SERVICE_REFUND_ENABLED === false, 'Wave-4 switch locks broken')

    const seat = readJson('bindings/seat-bindings.v1.json')
    assert(seat.deprecated_sunset_date === '2027-03-21' && typeof seat.store_seat_ref_policy === 'string', 'seat-bindings deprecated_sunset_date drift')

    const san = readJson('sage-d04-05-seller-sanitization-v1.json')
    const sanSchema = readJson('sage-d04-05-seller-sanitization-v1.schema.json')
    assert(san.contract_version === '1.4' && san.rules.length === 24 && san.clean_samples.length === 15 && san.blocked_samples.length === 24, 'D04-05 counts drift')
    assert(san.rules.filter((r) => r.severity === 'hard_block').length === 23 && san.rules.filter((r) => r.severity === 'ui_warning').length === 1, 'D04-05 severity split drift')
    assert(san.rules.slice(0, 23).every((r) => r.severity === 'hard_block'), 'D04-05 rules #1..#23 must be hard_block')
    assert(sanSchema.$defs.SanitizationRule.required.includes('severity'), 'D04-05 Schema must require severity')
    assert(sanSchema.properties.rules.minItems === 24 && sanSchema.properties.clean_samples.minItems === 15, 'D04-05 Schema minItems drift')

    const ctm = readJson('bindings/capability-trace-manifest.v1.json')
    const cov = ctm.d04_05_rule_coverage
    const gate = cov.desktop_static_gate
    assert(ctm.contract_version === '1.4' && ctm.contract_epoch === '1.4' && ctm.total_capabilities === 108, 'CTM epoch/total drift')
    assert(cov.ruleset_contract_version === '1.4' && cov.contract_rule_count === 24 && cov.desktop_runtime_full_24_coverage === true, 'CTM coverage flags drift')
    assert(gate.rule_count === 24 && gate.missing_rule_ids.length === 0 && gate.blocked_expected_matches === '24/24' && gate.blocked_any_matches === '24/24' && gate.clean_matches === '0/15', 'CTM desktop_static_gate drift')
    assert(cov.build_residue_excluded.includes('seller-sanitization-pipeline.ts') && cov.build_residue_excluded.includes('seller-sanitization-pipeline.js'), 'CTM build residue description must distinguish tracked TS vs ignored JS')
    assert(/^\d{4}-\d{2}-\d{2}$/.test(gate.snapshot_date) && /^[0-9a-f]{40}$/.test(gate.snapshot_source_commit), 'CTM snapshot anchor drift')

    const matrix = readJson('registries/sage-compatibility-matrix-v1.json')
    assert(matrix.contract_version === '1.4' && matrix.contract_epoch === '1.4', 'compatibility matrix epoch drift')
    assert(matrix.version_floor.desktop_min_version === '0.2.11' && matrix.version_floor.min_supported_contract_epoch === '1.1', 'compatibility version_floor drift')
    const deadlines = new Map(matrix.transition_deadlines.map((d) => [d.policy_id, d]))
    assert(deadlines.get('TR-EPOCH14-MIN-VERSION-WINDOW')?.sunset_date === '2027-01-31' && deadlines.get('TR-EPOCH14-MIN-VERSION-WINDOW')?.status === 'active_transition', 'TR-EPOCH14-MIN-VERSION-WINDOW drift')
    assert(deadlines.get('TR-D71-GOV-WRITE-SCOPE')?.sunset_date === '2027-03-21' && deadlines.get('TR-D71-GOV-WRITE-SCOPE')?.status === 'active_transition', 'TR-D71-GOV-WRITE-SCOPE drift')

    const pin = readJson('contracts-pin.json')
    assert(pin.contract_epoch === '1.4' && pin.generated_at === '2026-12-26' && pin.contracts.length === 44, 'contracts-pin epoch/count drift')
    const rows = new Map(pin.contracts.map((c) => [c.file, c]))
    const pinned = new Set(rows.keys())
    for (const row of pin.contracts) {
      if (row.schema_ref) assert(pinned.has(row.schema_ref), `${row.file}: schema_ref not pinned (${row.schema_ref})`)
    }
    const expectedSchemaRefs = {
      'docs/contracts/bindings/capability-binding.v2.json': 'docs/contracts/schemas/sage-capability-binding-v2.schema.json',
      'docs/contracts/registries/sage-error-codes-v1.json': 'docs/contracts/registries/sage-error-codes-v1.schema.json',
      'docs/contracts/registries/sage-mcp-tools-v1.json': 'docs/contracts/schemas/sage-mcp-tools-v1.schema.json',
    }
    for (const [file, ref] of Object.entries(expectedSchemaRefs)) {
      assert(rows.get(file)?.schema_ref === ref, `${file}: missing expected schema_ref ${ref}`)
    }
    const expectedVersions = {
      'docs/contracts/bindings/capability-trace-manifest.v1.json': '1.4',
      'docs/contracts/schemas/capability-trace-manifest-v1.schema.json': '1.4',
      'docs/contracts/sage-access-plan-v1.schema.json': '1.4',
      'docs/contracts/fixtures/access-plan/contract.fixtures.json': '1.4',
      'docs/contracts/sage-access-receipt-v1.schema.json': '1.4',
      'docs/contracts/fixtures/access-receipt/contract.fixtures.json': '1.4',
      'docs/contracts/schemas/sage-identity-provisioning-v1.schema.json': '1.4',
      'docs/contracts/fixtures/identity-provisioning/contract.fixtures.json': '1.4',
      'docs/contracts/desktop-identity-provisioning-v1.md': '1.4',
      'docs/contracts/schemas/sage-bindings-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-operating-scope-v1.schema.json': '1.4',
      'docs/contracts/registries/sage-error-codes-v1.json': '1.4',
      'docs/contracts/registries/sage-error-codes-v1.schema.json': '1.4',
      'docs/contracts/registries/sage-compatibility-matrix-v1.json': '1.4',
      'docs/contracts/registries/sage-compatibility-matrix-v1.schema.json': '1.4',
      'docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json': '1.4',
      'docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json': '1.4',
      'docs/contracts/registries/sage-mcp-tools-v1.json': '1.4',
      'docs/contracts/schemas/sage-mcp-tools-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-artifact-bundle-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-desktop-update-feed-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-deeplink-uri-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-ingress-routing-contract-v1.schema.json': '1.4',
      'docs/contracts/schemas/sage-capability-binding-v2.schema.json': '2.0',
      'docs/contracts/sage-d04-05-seller-sanitization-v1.json': '1.4',
      'docs/contracts/sage-d04-05-seller-sanitization-v1.schema.json': '1.4',
      'docs/contracts/catalogs/work-packages-138.v1.json': '1.4',
      'docs/contracts/catalogs/duty-slots.v1.json': '1.4',
      'docs/contracts/catalogs/seller-taxonomy-117.v1.json': '1.4',
      'docs/contracts/sage-desktop-bearer-v1.schema.json': '1.2',
    }
    for (const [file, ver] of Object.entries(expectedVersions)) {
      assert(rows.get(file)?.contract_version === ver, `${file}: pinned version expected ${ver}, got ${rows.get(file)?.contract_version}`)
    }
    return '18/18 W138 (W1=13/W2=5) / D04-05 v1.4 24/15 / CTM 24/24 / compat clocks / 44-file pin metadata'
  })
}
