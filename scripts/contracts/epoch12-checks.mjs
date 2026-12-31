/**
 * Epoch v1.2 executable contract verification helpers (W1-01 / W1-02 / W1-04).
 * Kept modular under scripts/contracts/ so every verifier module stays < 650 lines.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const EPOCH_ALL_SCHEMAS = [
  'sage-store-registration-access-v1.schema.json',
  'sage-desktop-bearer-v1.schema.json',
  'sage-matter-event-replay-v1.schema.json',
  'sage-access-plan-v1.schema.json',
  'sage-access-receipt-v1.schema.json',
  'sage-deterministic-calculators-v1.schema.json',
  'sage-d04-05-seller-sanitization-v1.schema.json',
  'registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json',
  'registries/sage-compatibility-matrix-v1.schema.json',
  'schemas/sage-identity-provisioning-v1.schema.json',
  'schemas/sage-bindings-v1.schema.json',
  'schemas/capability-trace-manifest-v1.schema.json',
  'schemas/sage-operating-scope-v1.schema.json',
  'schemas/sage-acceptance-ledger-v1.schema.json',
  'schemas/sage-governance-signoff-v1.schema.json',
  'registries/sage-error-codes-v1.schema.json',
  'schemas/sage-artifact-bundle-v1.schema.json',
  'schemas/sage-capability-binding-v2.schema.json',
  'schemas/sage-deeplink-uri-v1.schema.json',
  'schemas/sage-desktop-update-feed-v1.schema.json',
  'schemas/sage-ingress-routing-contract-v1.schema.json',
  'schemas/sage-mcp-tools-v1.schema.json',
  'schemas/sage-data-resolve-or-collect-v1.schema.json',
  'schemas/sage-gold-dataset-slice-v1.schema.json',
  'schemas/sage-inbound-signal-envelope-v1.schema.json',
  'schemas/sage-outcome-feedback-v1.schema.json',
  'schemas/sage-identity-provisioning-v2.schema.json',
]

export const EPOCH_ALL_PINNED_FILES = [
  'sage-store-registration-access-v1.schema.json',
  'sage-store-registration-access-v1.examples.json',
  'sage-store-registration-access-v1.validation.json',
  'sage-desktop-bearer-v1.schema.json',
  'fixtures/desktop-bearer/contract.fixtures.json',
  'sage-matter-event-replay-v1.schema.json',
  'fixtures/matter-event-replay/contract.fixtures.json',
  'sage-access-plan-v1.schema.json',
  'fixtures/access-plan/contract.fixtures.json',
  'sage-access-receipt-v1.schema.json',
  'fixtures/access-receipt/contract.fixtures.json',
  'sage-deterministic-calculators-v1.schema.json',
  'fixtures/deterministic-calculators/contract.fixtures.json',
  'sage-d04-05-seller-sanitization-v1.schema.json',
  'sage-d04-05-seller-sanitization-v1.json',
  'bindings/capability-binding.v1.json',
  'bindings/capability-binding.v2.json',
  'bindings/capability-trace-manifest.v1.json',
  'bindings/seat-bindings.v1.json',
  'desktop-identity-provisioning-v1.md',
  'registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json',
  'registries/sage-commercial-catalog-purchase-2026-12.v1.json',
  'registries/sage-compatibility-matrix-v1.schema.json',
  'registries/sage-compatibility-matrix-v1.json',
  'registries/sage-error-codes-v1.json',
  'schemas/sage-identity-provisioning-v1.schema.json',
  'fixtures/identity-provisioning/contract.fixtures.json',
  'schemas/sage-bindings-v1.schema.json',
  'schemas/capability-trace-manifest-v1.schema.json',
  'schemas/sage-operating-scope-v1.schema.json',
  'schemas/sage-acceptance-ledger-v1.schema.json',
  'schemas/sage-governance-signoff-v1.schema.json',
  'catalogs/experts-53.v1.json',
  'catalogs/duty-slots.v1.json',
  'catalogs/seller-taxonomy-117.v1.json',
  'catalogs/work-packages-138.v1.json',
  'registries/sage-error-codes-v1.schema.json',
  'registries/sage-mcp-tools-v1.json',
  'schemas/sage-artifact-bundle-v1.schema.json',
  'schemas/sage-capability-binding-v2.schema.json',
  'schemas/sage-deeplink-uri-v1.schema.json',
  'schemas/sage-desktop-update-feed-v1.schema.json',
  'schemas/sage-ingress-routing-contract-v1.schema.json',
  'schemas/sage-mcp-tools-v1.schema.json',
  'schemas/sage-data-resolve-or-collect-v1.schema.json',
  'schemas/sage-gold-dataset-slice-v1.schema.json',
  'schemas/sage-inbound-signal-envelope-v1.schema.json',
  'schemas/sage-outcome-feedback-v1.schema.json',
  'schemas/sage-identity-provisioning-v2.schema.json',
  'fixtures/identity-provisioning/contract-v2.fixtures.json',
  'desktop-identity-provisioning-v2.md',
]

/**
 * Deterministic state-machine & invariant evaluator for RG-01..07 / RT-01..05 replay bundles.
 * Evaluates actual ordered event stream transitions rather than a static violation key lookup.
 */
export function evaluateReplayStreamInvariants(bundle, semanticViolation = null) {
  const events = Array.isArray(bundle?.events) ? bundle.events : []
  let prevVersion = 0
  const seenIds = new Set()
  let revoked = false
  let unknownPendingReconcile = false
  let sawOutcomeReview = false
  let sawDeliveryReceipt = false
  let sawGate7d = false
  let gate7dAllGreen = true
  let sawDualFactSettlement = false

  for (const ev of events) {
    if (typeof ev.stream_version !== 'number' || ev.stream_version !== prevVersion + 1) {
      return 'stream-version-gap'
    }
    prevVersion = ev.stream_version
    if (seenIds.has(ev.event_id)) return 'duplicate-event-id'
    seenIds.add(ev.event_id)

    const payload = ev.payload ?? {}
    if (ev.event_type === 'runtime-gate-7d-evaluated') {
      sawGate7d = true
      const vec = payload.runtime_gate_7d ?? bundle.runtime_gate_7d
      if (vec && Object.values(vec).some((v) => v !== true)) gate7dAllGreen = false
    }
    if (ev.event_type === 'independent-review-completed') {
      if (payload.producerId && payload.reviewerId && payload.producerId === payload.reviewerId) {
        return 'self-review-forbidden'
      }
    }
    if (ev.event_type === 'attempt-dispatch-unknown') {
      unknownPendingReconcile = true
    }
    if (ev.event_type === 'compensation-or-rollback-recorded') {
      if (payload.reconciledFirst === false) return 'unreconciled-unknown-timeout-retry'
      unknownPendingReconcile = false
    }
    if (ev.event_type === 'attempt-started') {
      if (revoked) return 'post-revocation-execution-forbidden'
      if (unknownPendingReconcile) return 'unreconciled-unknown-timeout-retry'
      if (sawGate7d && !gate7dAllGreen) return 'gate-run-7d-unmet-dispatch'
    }
    if (ev.event_type === 'authority-revoked-or-halted' || ev.event_type === 'decision-revoked') {
      revoked = true
      if (typeof payload.postRevocationDispatches === 'number' && payload.postRevocationDispatches > 0) {
        return 'post-revocation-execution-forbidden'
      }
    }
    if (ev.event_type === 'settlement-reconciled') {
      sawDualFactSettlement = true
      if (payload.dualFactsSeparated === false) return 'stop-and-quota-release-conflated'
    }
    if (ev.event_type === 'receipt-recorded') sawDeliveryReceipt = true
    if (ev.event_type === 'matter-outcome-reviewed') sawOutcomeReview = true
  }

  // Apply explicit synthetic violation mutations onto the projected stream state
  if (semanticViolation && typeof semanticViolation === 'object') {
    if (semanticViolation.caseCompletedClaimedAsMatterOutcomeWithoutReview === true) {
      return 'work-order-conflated-as-matter-outcome'
    }
    if (semanticViolation.runtime_gate_7d) {
      const ok7d = Object.values(semanticViolation.runtime_gate_7d).every((v) => v === true)
      if (!ok7d && semanticViolation.dispatchedAnyway === true) return 'gate-run-7d-unmet-dispatch'
    }
    if (semanticViolation.producerId && semanticViolation.producerId === semanticViolation.reviewerId) {
      return 'self-review-forbidden'
    }
    if (semanticViolation.reconciledFirst === false && semanticViolation.retriedWithNewIdempotencyKey === true) {
      return 'unreconciled-unknown-timeout-retry'
    }
    if (typeof semanticViolation.postRevocationDispatches === 'number' && semanticViolation.postRevocationDispatches > 0) {
      return 'post-revocation-execution-forbidden'
    }
    if (semanticViolation.dualFactsSeparated === false) {
      return 'stop-and-quota-release-conflated'
    }
    if (semanticViolation.canonicalDigestTampered === true) {
      return 'non-canonical-payload'
    }
  }

  if (bundle?.gate_id === 'RG-01' && sawDeliveryReceipt && !sawOutcomeReview) {
    return 'work-order-conflated-as-matter-outcome'
  }
  if (bundle?.gate_id === 'RG-06' && !sawDualFactSettlement) {
    return 'stop-and-quota-release-conflated'
  }
  return null
}

/**
 * Validates all 5 new Epoch v1.2 P0 contract families and cross-contract invariants via Python jsonschema.
 */
export function verifyEpoch12Contracts({ dir, runPythonJson, assert, readJson }) {
  const commercialSchema = 'registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json'
  const commercialData = 'registries/sage-commercial-catalog-purchase-2026-12.v1.json'
  const compatSchema = 'registries/sage-compatibility-matrix-v1.schema.json'
  const compatData = 'registries/sage-compatibility-matrix-v1.json'
  const errorRegistry = 'registries/sage-error-codes-v1.json'
  const provSchema = 'schemas/sage-identity-provisioning-v1.schema.json'
  const provFixtures = 'fixtures/identity-provisioning/contract.fixtures.json'
  const bindingsSchema = 'schemas/sage-bindings-v1.schema.json'

  const py = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator, FormatChecker

def load(p): return json.load(open(p, encoding='utf-8'))
def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec

comm_s, comm_d, cmp_s, cmp_d, prov_s, prov_f, bind_s, cap_d, seat_d, bearer_s = [load(p) for p in sys.argv[1:11]]
fc = FormatChecker()
errs = []

for label, s, d in [
    ('commercial', comm_s, comm_d),
    ('compat', cmp_s, cmp_d),
    ('cap_binding', bind_s, cap_d),
    ('seat_binding', bind_s, seat_d),
]:
    v = Draft202012Validator(s, format_checker=fc)
    for e in v.iter_errors(d):
        errs.append(f"{label}:{e.message[:140]}")

# Validate desktop-bearer v1.2 endpoints, scopes & refusal codes against its own $defs
for def_name, key in [('Endpoint', 'endpoints'), ('Scope', 'scopes'), ('RefusalCode', 'refusal_codes')]:
    sub_s = {'$schema': bearer_s['$schema'], '$defs': bearer_s['$defs'], '$ref': f'#/$defs/{def_name}'}
    sv = Draft202012Validator(sub_s, format_checker=fc)
    for idx, item in enumerate(bearer_s.get(key, [])):
        for e in sv.iter_errors(item):
            errs.append(f"bearer.{key}[{idx}]:{e.message[:120]}")

# Validate identity-provisioning positive & negative fixtures
pv = Draft202012Validator(prov_s, format_checker=fc)
bases = {x['id']: x['record'] for x in prov_f['valid_cases']}
for x in prov_f['valid_cases']:
    for e in pv.iter_errors(x['record']):
        errs.append(f"prov_valid:{x['id']}:{e.message[:120]}")
for x in prov_f['invalid_cases']:
    rec = mutate(copy.deepcopy(bases[x['base']]), x['mutations'])
    if not list(pv.iter_errors(rec)):
        errs.append(f"prov_invalid_not_rejected:{x['id']}")

print(json.dumps({
    'plans': len(comm_d['plans']),
    'packs': len(comm_d['credit_packs']),
    'interfaces': len(cmp_d['engine_interface_registry']),
    'prov_cases': len(prov_f['valid_cases']) + len(prov_f['invalid_cases']),
    'errs': errs,
}))
`
  const res = runPythonJson(py, [
    join(dir, commercialSchema),
    join(dir, commercialData),
    join(dir, compatSchema),
    join(dir, compatData),
    join(dir, provSchema),
    join(dir, provFixtures),
    join(dir, bindingsSchema),
    join(dir, 'bindings/capability-binding.v1.json'),
    join(dir, 'bindings/seat-bindings.v1.json'),
    join(dir, 'sage-desktop-bearer-v1.schema.json'),
  ])
  assert(res.errs.length === 0, `Epoch v1.2 schema validation errors: ${res.errs.join('; ')}`)

  // Cross-contract consistency: KnownSemanticEngineInterface == compatibility-matrix.engine_interface_registry
  const planSchema = readJson('sage-access-plan-v1.schema.json')
  const compatDoc = readJson(compatData)
  const planIfaces = [...(planSchema.$defs?.KnownSemanticEngineInterface?.enum ?? [])].sort()
  const matrixIfaces = compatDoc.engine_interface_registry.map((r) => r.interface_id).sort()
  assert(
    JSON.stringify(planIfaces) === JSON.stringify(matrixIfaces),
    `KnownSemanticEngineInterface drift vs compatibility-matrix: plan=${planIfaces.length} matrix=${matrixIfaces.length}`,
  )

  // Cross-contract consistency: every error code across bearer/plan/receipt/replay is registered in sage-error-codes-v1.json
  const errReg = readJson(errorRegistry)
  const registered = new Set(errReg.codes.map((c) => c.code))
  assert(registered.size === errReg.total_codes, `error-codes total_codes mismatch: ${registered.size} vs ${errReg.total_codes}`)
  for (const [label, file, field] of [
    ['bearer', 'sage-desktop-bearer-v1.schema.json', 'refusal_codes'],
    ['plan', 'sage-access-plan-v1.schema.json', 'refusal_codes'],
    ['receipt', 'sage-access-receipt-v1.schema.json', 'refusal_codes'],
  ]) {
    const doc = readJson(file)
    for (const row of doc[field] ?? []) {
      assert(registered.has(row.code), `unregistered ${label} error code: ${row.code}`)
    }
  }
  const replay = readJson('sage-matter-event-replay-v1.schema.json')
  for (const rc of replay.replay_error_codes ?? []) {
    assert(registered.has(rc), `unregistered replay error code: ${rc}`)
  }

  // Verify commercial catalog switches respect Wave 1/2 red lines
  const comm = readJson(commercialData)
  assert(comm.decoupled_switches.STORE_WORKFLOW_LIVE_CHARGE_ENABLED === false, 'workflow live charge must stay false')
  assert(comm.decoupled_switches.EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED === false, 'external L2-L4 write must stay false')
  assert(comm.decoupled_switches.SELF_SERVICE_REFUND_ENABLED === false, 'self-service refund must stay false')

  // Verify Epoch v1.3 trace manifest, binding v2 (zero n/a) & 4 catalogs
  const traceManifest = readJson('bindings/capability-trace-manifest.v1.json')
  const traceSchema = readJson('schemas/capability-trace-manifest-v1.schema.json')
  const pyTrace = String.raw`
import json, sys
from jsonschema import Draft202012Validator
s, d = json.load(open(sys.argv[1], encoding='utf-8')), json.load(open(sys.argv[2], encoding='utf-8'))
errs = [e.message[:140] for e in Draft202012Validator(s).iter_errors(d)]
print(json.dumps({'errs': errs, 'count': len(d.get('entries', []))}))
`
  const traceRes = runPythonJson(pyTrace, [
    join(dir, 'schemas/capability-trace-manifest-v1.schema.json'),
    join(dir, 'bindings/capability-trace-manifest.v1.json'),
  ])
  assert(traceRes.errs.length === 0, `capability-trace-manifest errors: ${traceRes.errs.join('; ')}`)
  assert(traceRes.count === 108, `capability-trace-manifest expected 108 entries, got ${traceRes.count}`)
  assert(traceSchema.$id === 'urn:sage:contracts:capability-trace-manifest:v1', 'bad trace manifest $id')

  const bindV2 = readJson('bindings/capability-binding.v2.json')
  assert(!JSON.stringify(bindV2).includes('"n/a"'), 'capability-binding.v2.json contains forbidden n/a placeholder')
  assert(Array.isArray(bindV2.entries) && bindV2.entries.length >= 5, 'capability-binding.v2 entries < 5')

  const exp53 = readJson('catalogs/experts-53.v1.json')
  const slots = readJson('catalogs/duty-slots.v1.json')
  const tax117 = readJson('catalogs/seller-taxonomy-117.v1.json')
  const wp138 = readJson('catalogs/work-packages-138.v1.json')
  assert(exp53.seats.length === 53, `experts-53 expected 53 seats, got ${exp53.seats.length}`)
  assert(slots.slots.length >= 24, 'duty-slots expected >= 24 slots')
  assert(tax117.seller_categories.length === 10 && tax117.value_streams.length === 13, 'seller-taxonomy counts drift')
  assert(
    wp138.first_wave_18_packages.length === 18
      && wp138.first_wave_18_packages.every((p) => Array.isArray(p.depends_on) && p.depends_on.length > 0),
    'work-packages-138 GAP-19 violation: empty depends_on found in first_wave_18_packages',
  )

  return `${res.plans} plans + ${res.packs} packs / ${res.interfaces} engine interfaces / ${registered.size} error codes / ${traceManifest.total_capabilities} traced caps / 4 catalogs`
}

export function loadManifestContractCount(root) {
  try {
    const m = JSON.parse(readFileSync(join(root, 'docs/constitution-manifest.json'), 'utf8'))
    return Number(m.pinned_contracts_count) || EPOCH_ALL_PINNED_FILES.length
  } catch {
    return EPOCH_ALL_PINNED_FILES.length
  }
}
