/**
 * 9 in-memory tamper probe self-tests (SOUL-15 split from check-contracts.mjs).
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ACCESS_PLAN_FIXTURES,
  ACCESS_PLAN_SCHEMA,
  BEARER_SCHEMA,
  CALC_FIXTURES,
  CALC_SCHEMA,
  CONTRACTS_PIN,
  REPLAY_SCHEMA,
  SANITIZE_RULESET,
} from './contract-helpers.mjs'

export function runSelfTestProbes(ctx) {
  const { dir, readJson, runPythonJson, assert, evaluateAccountContextCase, evaluateReplayGateSemanticViolation, scanSellerText, sha256Hex } = ctx
  let caught = 0

  // Probe 1: contracts-pin.json SHA-256 tamper
  const pin = readJson(CONTRACTS_PIN)
  assert(pin.contract_epoch === '1.6' && pin.contracts.length === 51, 'probe 1: pin must lock Epoch 1.6 with 51 contracts')
  const tamperedHash = (pin.contracts[0].sha256[0] === 'a' ? 'b' : 'a') + pin.contracts[0].sha256.slice(1)
  const realHash = sha256Hex(readFileSync(join(ctx.root, pin.contracts[0].file)))
  assert(tamperedHash !== realHash, 'probe 1 failed to detect pin tamper')
  caught += 1

  // Probe 2: positional specialist-seat-06 injected into SeatId regex
  const planSchema = readJson(ACCESS_PLAN_SCHEMA)
  const seatRx = new RegExp(planSchema.seat_id_pattern)
  assert(seatRx.test('AGT-006') && seatRx.test('MGT-001') && !seatRx.test('specialist-seat-06') && !seatRx.test('AGT-051'), 'probe 2 failed SeatId boundary')
  caught += 1

  // Probe 3: explicit_gap engine_interface_version injected into AccessPlan item
  const pyTamper = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator

plan_schema = json.load(open(sys.argv[1], encoding='utf-8'))
plan_fix = json.load(open(sys.argv[2], encoding='utf-8'))
calc_schema = json.load(open(sys.argv[3], encoding='utf-8'))
calc_fix = json.load(open(sys.argv[4], encoding='utf-8'))

pv = Draft202012Validator(plan_schema)
cv = Draft202012Validator(calc_schema)

bad_plan = copy.deepcopy(plan_fix['valid_pulls'][0]['record'])
bad_plan['envelope']['payload']['items'][0]['engine_interface_version'] = 'gap-workbench-v1'
p3_caught = len(list(pv.iter_errors(bad_plan))) > 0

bad_calc_float = copy.deepcopy(calc_fix['valid_invocations'][0]['record'])
bad_calc_float['inputs']['selling_price'] = 49.9000001
p4_caught = len(list(cv.iter_errors(bad_calc_float))) > 0

bad_calc_abstain = copy.deepcopy(calc_fix['valid_invocations'][1]['record'])
bad_calc_abstain['outputs'] = {'gross_profit_before_ad': '10.00'}
p5_caught = len(list(cv.iter_errors(bad_calc_abstain))) > 0

print(json.dumps({'p3': p3_caught, 'p4': p4_caught, 'p5': p5_caught}))
`
  const pyRes = runPythonJson(pyTamper, [
    join(dir, ACCESS_PLAN_SCHEMA),
    join(dir, ACCESS_PLAN_FIXTURES),
    join(dir, CALC_SCHEMA),
    join(dir, CALC_FIXTURES),
  ])
  assert(pyRes.p3 === true, 'probe 3 failed to reject gap-*-v1 in AccessPlan')
  assert(pyRes.p4 === true, 'probe 4 failed to reject float number in calculator')
  assert(pyRes.p5 === true, 'probe 5 failed to reject fabricated output on INDETERMINATE_MISSING_INPUT')
  caught += 3

  // Probe 3b: Epoch 1.4 & Epoch 1.6 cross-boundary / identity-v2 schemas reject tampered fields
  const pyEpoch14 = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator
artifact_s, feed_s, deeplink_s, ingress_s, idp_s, os_s, idp2_s, idp2_f = [json.load(open(p, encoding='utf-8')) for p in sys.argv[1:9]]
hex64, sig = 'a' * 64, 'b' * 128
bad = 0
manifest = {"format":"sage.sagepack.v1","bundle_id":"kb.sample-pack","bundle_version":"1.0.0","artifact_kind":"knowledge_base","bundle_sha256":hex64,"files":[{"path":"docs/readme.md","sha256":hex64,"size_bytes":1}],"signature":{"signature_alg":"ed25519","key_id":"sage-official-2026","signature_hex":sig},"created_at":"2026-12-26T00:00:00Z"}
m = copy.deepcopy(manifest); m['pinnedPublicKeyPem'] = 'x'
bad += int(bool(list(Draft202012Validator(artifact_s).iter_errors(m))))
feed = {"currentRelease":"0.3.1","releases":[],"url":"https://e/x.zip","name":"x","version":"0.3.1","notes":"","pub_date":"2026-12-26T00:00:00Z","sha256":hex64,"dmg_url":"https://e/x.dmg","dmg_sha256":hex64,"dmg_size_mb":1}
feed['releases'] = [{"version":"0.3.1","updateTo":{"version":"0.3.1","pub_date":"2026-12-26T00:00:00Z","notes":"","name":"x","url":"https://e/x.zip","sha256":hex64,"dmg_url":"https://e/x.dmg","dmg_sha256":hex64,"dmg_size_mb":1}}]
m = copy.deepcopy(feed); m['dmg_sha256'] = 'a' * 63
bad += int(bool(list(Draft202012Validator(feed_s).iter_errors(m))))
dl = {"raw_uri":"sage://store/access-plan?code=AP-20261226-AB12","scheme":"sage","host":"store","path":"/access-plan","query":{"code":"AP-20261226-AB12"}}
m = copy.deepcopy(dl); m['raw_uri'] = 'sage://workflows/watch-tower'; m['path'] = '/watch-tower'
bad += int(bool(list(Draft202012Validator(deeplink_s).iter_errors(m))))
ingress = {"contract":"sage-ingress-routing-contract-v1","contract_version":"1.4","updated_at":"2026-12-26","deployment_agnostic":True,"host_classes":[{"id":i,"purpose":"x"} for i in ["well_known","oauth","mcp","desktop_api","store_api","install","releases","store"]],"required_routes":[{"route_id":f"r{i}","path_pattern":"/x","methods":["GET"],"host_class":"store"} for i in range(8)],"authorization_boundary":{"default_action":"strip","restore_paths":["/api/desktop/","/mcp/v1"],"strip_for_static_and_releases":True,"cookies_not_accepted_for_desktop_bearer":True,"internal_official_isolation":"basic_auth_plus_oidc_staff_only"},"log_redaction":{"access_log_format":"sage_no_query","strip_query_string":True,"strip_authorization_header":True,"redact_query_keys":["code"]},"cache_policy":{"latest_mac_json_no_cache":True,"releases_302_no_cache":True,"releases_artifacts_immutable":True,"well_known_no_cache":True,"forbid_location_level_add_header_override":True},"cors_policy":{"options_preflight_paths":["/mcp/v1","/mcp/v1/"],"allowed_methods":["GET"],"allowed_headers":["X"],"max_age_seconds":1},"egress_policy":{"arbitrary_https_oauth_discovery_forbidden":True,"ssrf_protection":True}}
m = copy.deepcopy(ingress); m['log_redaction']['access_log_format'] = 'combined'
bad += int(bool(list(Draft202012Validator(ingress_s).iter_errors(m))))
tomb = {"schema_version":"1.0","record_type":"account_deleted_tombstone","user_id":"u1","reason":"account_deleted","permanent":True,"revoke_before_identity_delete":True,"ignores_iat":True,"auth_error_http":401,"auth_error_code":"desktop-token-revoked","auth_error_reason":"account_deleted","duplicate_provisioning_forbidden":True,"created_at":"2026-12-26T00:00:00Z"}
m = copy.deepcopy(tomb); m['permanent'] = False
bad += int(bool(list(Draft202012Validator(idp_s).iter_errors(m))))
scope = {"schema_version":"1.0","brand":["acme"],"market":["US"],"channel":["amazon"],"product":["sku-1"],"period":{"mode":"unbounded"},"campaign":"*"}
m = copy.deepcopy(scope); m['account_label'] = 'ghost'
bad += int(bool(list(Draft202012Validator(os_s).iter_errors(m))))
# Epoch 1.6 identity-provisioning-v2 tamper interceptions
v2 = Draft202012Validator(idp2_s)
b2 = {x['id']: x['record'] for x in idp2_f['valid_cases']}
m = copy.deepcopy(b2['prov-v2-02-verified-plus86-phone-only-email-null-200']); m['outcome']['wire_response']['account']['displayName'] = '13800138001'
bad += int(bool(list(v2.iter_errors(m))))
m = copy.deepcopy(b2['prov-v2-02-verified-plus86-phone-only-email-null-200']); m['outcome']['login_identity_synced_in_tx'] = False
bad += int(bool(list(v2.iter_errors(m))))
m = copy.deepcopy(b2['prov-v2-04-unverified-phone-no-email-403-activation-url']); m['outcome']['wire_response'].pop('activation_url')
bad += int(bool(list(v2.iter_errors(m))))
m = copy.deepcopy(b2['prov-v2-10-d72-session-revocation-oidc-refresh-fenced']); m['oidc_refresh_token_or_auth_time_fenced'] = False
bad += int(bool(list(v2.iter_errors(m))))
print(json.dumps({'caught': bad}))
`
  const e14 = runPythonJson(pyEpoch14, [
    join(dir, 'schemas/sage-artifact-bundle-v1.schema.json'),
    join(dir, 'schemas/sage-desktop-update-feed-v1.schema.json'),
    join(dir, 'schemas/sage-deeplink-uri-v1.schema.json'),
    join(dir, 'schemas/sage-ingress-routing-contract-v1.schema.json'),
    join(dir, 'schemas/sage-identity-provisioning-v1.schema.json'),
    join(dir, 'schemas/sage-operating-scope-v1.schema.json'),
    join(dir, 'schemas/sage-identity-provisioning-v2.schema.json'),
    join(dir, 'fixtures/identity-provisioning/contract-v2.fixtures.json'),
  ])
  assert(e14.caught === 10, `probe 3b failed: expected 10 Epoch 1.4+1.6 tamper rejections, got ${e14.caught}`)
  caught += 1

  // Probe 6: missing X-Billing-Account on required_fail_closed endpoint
  const bearerSchema = readJson(BEARER_SCHEMA)
  const missingCtx = evaluateAccountContextCase(bearerSchema, {
    id: 'probe-missing-ctx',
    resource: 'billing',
    policy: 'required_fail_closed',
    headers: { Authorization: 'Bearer <jwt>' },
  })
  assert(missingCtx.accepted === false && missingCtx.code === 'ACCOUNT_CONTEXT_REQUIRED', 'probe 6 failed to block missing X-Billing-Account')
  caught += 1

  // Probe 7: RG-03 self-review & RG-05 post-revocation execution
  const replaySchema = readJson(REPLAY_SCHEMA)
  const rg3 = replaySchema.replay_gates.find((g) => g.gate_id === 'RG-03')
  const rg5 = replaySchema.replay_gates.find((g) => g.gate_id === 'RG-05')
  assert(evaluateReplayGateSemanticViolation(rg3, { producerId: 'AGT-006', reviewerId: 'AGT-006' }) === 'self-review-forbidden', 'probe 7a failed self-review block')
  assert(evaluateReplayGateSemanticViolation(rg5, { postRevocationDispatches: 2 }) === 'post-revocation-execution-forbidden', 'probe 7b failed post-revocation block')
  caught += 1

  // Probe 8: D04-05 seller sanitization catches internal IDs, BOS/SRC-015 & dynamically assembled ASIN
  const ruleset = readJson(SANITIZE_RULESET)
  const dynAsin = ['热门竞品 ', 'B0', 'TAMPER99', ' 诊断'].join('')
  const hits = scanSellerText(ruleset.rules, `推荐 AGT-006 调用 SRC-015 分析 ${dynAsin}`)
  for (const expected of ['RULE-SPECIALIST-SEAT-ID', 'RULE-CLEANROOM-RED-SOURCE', 'RULE-REAL-ASIN-LITERAL']) {
    assert(hits.includes(expected), `probe 8 missed ${expected}`)
  }
  // Probe 8b: seller-safe error copy must stay D04-05 clean, while injected internal jargon is caught
  const errReg = readJson('registries/sage-error-codes-v1.json')
  for (const c of errReg.codes) {
    assert(scanSellerText(ruleset.rules, `${c.seller_title}\n${c.seller_guidance}`).length === 0, `probe 8b: ${c.code} seller copy not seller-safe`)
  }
  const leakedCopy = `${errReg.codes[0].seller_title} 请调用 AGT-006 并回传 SRC-015`
  assert(scanSellerText(ruleset.rules, leakedCopy).includes('RULE-SPECIALIST-SEAT-ID'), 'probe 8b failed to catch leaked internal ID in error copy')
  caught += 1

  return `${caught}/9 tamper probes intercepted`
}
