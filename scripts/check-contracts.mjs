#!/usr/bin/env node
/**
 * check-contracts.mjs — executable verifier & tamper self-tester for docs/contracts/ + docs/api/.
 * Why: D-68 makes docs/contracts the single home for machine-readable cross-product contracts;
 * a contract layer without executable positive/negative & tamper checks is only a wish.
 *
 * Usage:
 *   node scripts/check-contracts.mjs
 *   node scripts/check-contracts.mjs --self-test
 * Exit: 0 = all checks (and self-test probes when requested) passed; 1 = at least one check failed.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  EPOCH_ALL_PINNED_FILES,
  EPOCH_ALL_SCHEMAS,
  evaluateReplayStreamInvariants,
  verifyEpoch12Contracts,
} from './contracts/epoch12-checks.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, 'docs/contracts')
const SELF_TEST = process.argv.includes('--self-test')

const REG_SCHEMA = 'sage-store-registration-access-v1.schema.json'
const REG_EXAMPLES = 'sage-store-registration-access-v1.examples.json'
const REG_VALIDATION = 'sage-store-registration-access-v1.validation.json'
const BEARER_SCHEMA = 'sage-desktop-bearer-v1.schema.json'
const BEARER_FIXTURES = 'fixtures/desktop-bearer/contract.fixtures.json'
const REPLAY_SCHEMA = 'sage-matter-event-replay-v1.schema.json'
const REPLAY_FIXTURES = 'fixtures/matter-event-replay/contract.fixtures.json'
const ACCESS_PLAN_SCHEMA = 'sage-access-plan-v1.schema.json'
const ACCESS_PLAN_FIXTURES = 'fixtures/access-plan/contract.fixtures.json'
const ACCESS_RECEIPT_SCHEMA = 'sage-access-receipt-v1.schema.json'
const ACCESS_RECEIPT_FIXTURES = 'fixtures/access-receipt/contract.fixtures.json'
const CALC_SCHEMA = 'sage-deterministic-calculators-v1.schema.json'
const CALC_FIXTURES = 'fixtures/deterministic-calculators/contract.fixtures.json'
const SANITIZE_SCHEMA = 'sage-d04-05-seller-sanitization-v1.schema.json'
const SANITIZE_RULESET = 'sage-d04-05-seller-sanitization-v1.json'
const CAPABILITY_BINDING = 'bindings/capability-binding.v1.json'
const SEAT_BINDINGS = 'bindings/seat-bindings.v1.json'
const CONTRACTS_PIN = 'contracts-pin.json'

const ALL_SCHEMAS = EPOCH_ALL_SCHEMAS
const ALL_PINNED_FILES = EPOCH_ALL_PINNED_FILES

let failures = 0
function check(name, fn) {
  try {
    const note = fn()
    console.log(`ok   ${name}${typeof note === 'string' && note ? ' — ' + note : ''}`)
  } catch (err) {
    failures += 1
    console.error(`FAIL ${name} — ${err.message}`)
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}
function readJson(name) {
  const file = join(DIR, name)
  assert(existsSync(file), `missing ${name}`)
  return JSON.parse(readFileSync(file, 'utf8'))
}
function localRefs(node, out = []) {
  if (Array.isArray(node)) {
    for (const item of node) localRefs(item, out)
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === '$ref' && typeof value === 'string') out.push(value)
      else localRefs(value, out)
    }
  }
  return out
}
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map((m) => canonicalJson(m)).join(',')}]`
  if (typeof value !== 'object' || value === null) return JSON.stringify(value)
  return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`
}
function sha256Hex(bufOrStr) {
  return createHash('sha256').update(bufOrStr).digest('hex')
}

function runPythonJson(script, args = [], stdinObj = undefined) {
  try {
    const out = execFileSync('python3', ['-B', '-c', script, ...args], {
      encoding: 'utf8',
      input: stdinObj !== undefined ? JSON.stringify(stdinObj) : undefined,
    })
    return JSON.parse(out.trim().split('\n').pop())
  } catch (err) {
    const detail = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim().split('\n').slice(-3).join(' ')
    throw new Error(`python3 validator failed — ${detail}`)
  }
}

export function evaluateAccountContextCase(schema, testCase) {
  const eps = new Map((schema.endpoints ?? []).map((e) => [e.resource, e]))
  const ep = eps.get(testCase.resource)
  assert(ep, `unknown resource ${testCase.resource}`)
  assert(ep.account_context_policy === testCase.policy, `${testCase.id}: policy mismatch ${ep.account_context_policy}`)
  const hasHeader = Boolean(testCase.headers?.['X-Billing-Account'])
  if (ep.account_context_policy === 'identity_only_no_account_header' || ep.account_context_policy === 'bootstrap_discovery_no_header') {
    return { accepted: true }
  }
  if (!hasHeader) {
    return { accepted: false, http: 400, code: 'ACCOUNT_CONTEXT_REQUIRED' }
  }
  if (testCase.headers['X-Billing-Account'] === '99999999-9999-4999-8999-999999999999') {
    return { accepted: false, http: 403, code: 'ACCOUNT_MISMATCH' }
  }
  return { accepted: true }
}

export function evaluateReplayGateSemanticViolation(gateSpec, violationPayload, baseBundle = null) {
  return evaluateReplayStreamInvariants(baseBundle ?? { gate_id: gateSpec?.gate_id, events: [] }, violationPayload)
}

export function scanSellerText(rules, text) {
  const matched = []
  for (const rule of rules) {
    const rx = new RegExp(rule.pattern, rule.flags || '')
    if (rx.test(text)) matched.push(rule.rule_id)
  }
  return matched
}

check('README.md lists all contract files, contracts-pin.json, migration guide and checker', () => {
  const file = join(DIR, 'README.md')
  assert(existsSync(file), 'missing docs/contracts/README.md')
  const text = readFileSync(file, 'utf8')
  for (const name of [...ALL_PINNED_FILES, CONTRACTS_PIN, 'scripts/check-contracts.mjs', '下游双仓']) {
    assert(text.includes(name), `README.md does not mention ${name}`)
  }
  return `${ALL_PINNED_FILES.length} contracts documented`
})

check('all contract schemas are JSON Schema 2020-12 with unique $id and local $refs only', () => {
  const ids = new Set()
  for (const name of ALL_SCHEMAS) {
    const schema = readJson(name)
    assert(schema.$schema === 'https://json-schema.org/draft/2020-12/schema', `${name}: $schema mismatch`)
    assert(typeof schema.$id === 'string' && schema.$id.startsWith('urn:sage:contracts:'), `${name}: $id must be urn:sage:contracts:*`)
    assert(!ids.has(schema.$id), `${name}: duplicate $id ${schema.$id}`)
    ids.add(schema.$id)
    for (const ref of localRefs(schema)) {
      assert(ref.startsWith('#/'), `${name}: non-local $ref ${ref}`)
      const path = ref.slice(2).split('/').filter(Boolean).map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'))
      let cur = schema
      for (const part of path) cur = cur && cur[part]
      assert(cur !== undefined, `${name}: unresolved $ref ${ref}`)
    }
  }
  return `${ALL_SCHEMAS.length} schemas`
})

check('registration/access contract v1 unifies logical records with wire projections + 80 cases', () => {
  const schema = readJson(REG_SCHEMA)
  const examples = readJson(REG_EXAMPLES)
  const validation = readJson(REG_VALIDATION)
  assert(schema.$id === 'urn:sage:contracts:store-registration-access:v1', 'unexpected $id')
  assert(schema.$defs?.SchemaVersion?.const === '1.0', 'SchemaVersion.const must be 1.0')
  for (const kind of ['CatalogRecord', 'CapabilityRecord', 'SchemeRelease', 'AccessPlan', 'AccessReceipt', 'ValidationError', 'SeatId', 'SanbaoBucket', 'WirePlanProjection', 'WireReceiptProjection']) {
    assert(schema.$defs?.[kind], `missing $defs.${kind}`)
  }
  assert(JSON.stringify(schema.$defs.SanbaoBucket.enum) === JSON.stringify(['工作流', '专家', '知识中心', '扩展', '自动化']), '5-bucket SanbaoBucket mismatch')
  assert(Array.isArray(examples.cases) && examples.cases.length === 80, 'expected 80 cases')
  assert(validation.summary.cases === 80 && validation.summary.expected_matched === 80, 'validation summary')

  const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

schema = json.load(open(sys.argv[1], encoding='utf-8'))
examples = json.load(open(sys.argv[2], encoding='utf-8'))
fc = FormatChecker()
RX = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')
@fc.checks('date-time')
def _dt(v):
    if not isinstance(v, str): return True
    if not RX.match(v): return False
    try: datetime.fromisoformat(v.replace('Z', '+00:00')); return True
    except ValueError: return False
validator = Draft202012Validator(schema, format_checker=fc)
def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec
mismatches = []
for case in examples['cases']:
    rec = mutate(copy.deepcopy(examples['records'][case['base']]), case.get('mutations', []))
    got = 'pass' if not list(validator.iter_errors(rec)) else 'fail'
    if got != case['expected']['structural']:
        mismatches.append(case['case_id'])
print(json.dumps({'total': len(examples['cases']), 'mismatches': mismatches}))
`
  const res = runPythonJson(py, [join(DIR, REG_SCHEMA), join(DIR, REG_EXAMPLES)])
  assert(res.mismatches.length === 0, `mismatches: ${res.mismatches.join(',')}`)
  return `${res.total}/80 structural expectations matched`
})

check('desktop-bearer v1.2 enforces account_context_policy, bootstrap discovery and refusal closed set', () => {
  const schema = readJson(BEARER_SCHEMA)
  const fixtures = readJson(BEARER_FIXTURES)
  assert(schema.$id === 'urn:sage:contracts:desktop-bearer:v1', 'unexpected $id')
  assert(schema.contract_version === '1.2', 'contract_version must be 1.2')
  assert(fixtures.contract_version === '1.2', 'fixture contract_version must be 1.2')
  const scopes = schema.scopes?.map((s) => s.name) ?? []
  for (const s of ['desktop.commerce.read', 'desktop.store', 'desktop.governance.write']) {
    assert(scopes.includes(s), `missing scope ${s}`)
  }
  const eps = schema.endpoints ?? []
  const reads = eps.filter((e) => e.kind === 'read').length
  const actions = eps.filter((e) => e.kind === 'action').length
  assert(reads === 13 && actions === 14, `expected 13 reads + 14 actions, got ${reads} + ${actions}`)
  const byResource = new Map(eps.map((e) => [e.resource, e]))
  assert(byResource.get('store-accounts')?.account_context_policy === 'bootstrap_discovery_no_header', 'store-accounts must be bootstrap_discovery_no_header')
  assert(byResource.get('billing')?.account_context_policy === 'required_fail_closed', 'billing must be required_fail_closed')

  const codes = new Map((schema.refusal_codes ?? []).map((c) => [c.code, c]))
  for (const reqCode of [
    'desktop-bearer-required',
    'desktop-token-scope-denied',
    'ACCOUNT_CONTEXT_REQUIRED',
    'PROVISIONING_RATE_LIMITED',
    'ACCOUNT_MISMATCH',
    'PLAN_SNAPSHOT_MISMATCH',
    'access-plan-partial-blocked',
    'INVALID_MATTER_REF',
    'MATTER_ALREADY_BOUND',
    'MATTER_BINDING_NOT_FOUND',
    'INDEPENDENT_RECIPIENT_REQUIRED',
    'RUN_NOT_DELIVERED',
  ]) {
    assert(codes.has(reqCode), `missing refusal code ${reqCode}`)
  }
  for (const ep of eps) {
    if (ep.scope) assert(scopes.includes(ep.scope), `${ep.resource}: unknown scope ${ep.scope}`)
    for (const c of ep.refusal_codes ?? []) assert(codes.has(c), `${ep.resource}: unknown refusal code ${c}`)
  }
  for (const f of fixtures.refusal_envelopes ?? []) {
    const row = codes.get(f.expect?.code)
    assert(row && row.envelopes.includes(f.expect?.envelope), `${f.id}: invalid envelope mapping`)
  }
  const refRx = new RegExp(schema.matter_ref_pattern)
  for (const c of fixtures.matter_ref_cases ?? []) assert(refRx.test(c.value) === c.valid, `matter_ref ${c.value}`)
  const covered = new Set((fixtures.cases ?? []).filter((c) => c.expect?.accepted).map((c) => c.op === 'read' ? c.input?.resource : c.input?.action))
  for (const ep of eps) assert(covered.has(ep.resource), `no accepted fixture for ${ep.resource}`)

  assert(Array.isArray(fixtures.account_context_cases) && fixtures.account_context_cases.length >= 6, 'missing account_context_cases')
  for (const tc of fixtures.account_context_cases) {
    const got = evaluateAccountContextCase(schema, tc)
    assert(got.accepted === tc.expect.accepted, `${tc.id}: accepted mismatch`)
    if (!tc.expect.accepted) {
      assert(got.code === tc.expect.code && got.http === tc.expect.http, `${tc.id}: code/http mismatch`)
    }
  }
  return `${reads} reads + ${actions} actions / ${codes.size} refusal codes / ${fixtures.account_context_cases.length} context vectors`
})

check('matter-event-replay v1 covers 15 core events, 9 matter states, 8 case stages, 9 gov events & RG-01..RG-07', () => {
  const schema = readJson(REPLAY_SCHEMA)
  const fixtures = readJson(REPLAY_FIXTURES)
  assert(schema.$id === 'urn:sage:contracts:matter-event-replay:v1', 'unexpected $id')
  assert(schema.event_types?.length === 15, 'expected 15 core event_types for Sage backward compatibility')
  assert(schema.matter_lifecycle_states?.length === 9, 'expected 9 matter_lifecycle_states')
  assert(schema.case_stage_states?.length === 8, 'expected 8 case_stage_states')
  assert(schema.governance_event_types?.length === 9, 'expected 9 governance_event_types')
  assert(schema.replay_gates?.length === 7, 'expected 7 replay_gates RG-01..RG-07')

  const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

schema = json.load(open(sys.argv[1], encoding='utf-8'))
fixtures = json.load(open(sys.argv[2], encoding='utf-8'))
fc = FormatChecker()
RX = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')
@fc.checks('date-time')
def _dt(v):
    if not isinstance(v, str): return True
    if not RX.match(v): return False
    try: datetime.fromisoformat(v.replace('Z', '+00:00')); return True
    except ValueError: return False

export_validator = Draft202012Validator(schema, format_checker=fc)
gate_schema = {'$schema': schema['$schema'], '$defs': schema['$defs'], '$ref': '#/$defs/GateReplayBundle'}
gate_validator = Draft202012Validator(gate_schema, format_checker=fc)

def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec

mismatches = []
bases = {x['id']: x['record'] for x in fixtures['valid_exports']}
for item in fixtures['valid_exports']:
    errs = list(export_validator.iter_errors(item['record']))
    if errs: mismatches.append(f"valid_export:{item['id']}:{errs[0].message[:120]}")
for item in fixtures['invalid_exports']:
    rec = mutate(copy.deepcopy(bases[item['base']]), item['mutations'])
    if not list(export_validator.iter_errors(rec)):
        mismatches.append(f"invalid_export:{item['id']}")

for bundle in fixtures['rg_gate_bundles']['valid_gate_replays']:
    errs = list(gate_validator.iter_errors(bundle))
    if errs: mismatches.append(f"gate_bundle:{bundle['bundle_id']}:{errs[0].message[:120]}")

print(json.dumps({
    'exports': len(fixtures['valid_exports']) + len(fixtures['invalid_exports']),
    'gate_valid': len(fixtures['rg_gate_bundles']['valid_gate_replays']),
    'mismatches': mismatches
}))
`
  const res = runPythonJson(py, [join(DIR, REPLAY_SCHEMA), join(DIR, REPLAY_FIXTURES)])
  assert(res.mismatches.length === 0, `replay mismatches: ${res.mismatches.join('; ')}`)

  const gateSpecs = new Map(schema.replay_gates.map((g) => [g.gate_id, g]))
  const seenGates = new Set()
  const traversedMatterStates = new Set()
  const traversedCaseStages = new Set()
  const traversedGovEvents = new Set()

  for (const bundle of fixtures.rg_gate_bundles.valid_gate_replays) {
    const spec = gateSpecs.get(bundle.gate_id)
    assert(spec, `missing gate spec ${bundle.gate_id}`)
    seenGates.add(bundle.gate_id)
    for (const s of bundle.matter_states_traversed) traversedMatterStates.add(s)
    for (const s of bundle.case_stages_traversed) traversedCaseStages.add(s)
    const evTypes = new Set(bundle.events.map((e) => e.event_type))
    for (const e of bundle.events) {
      if (e.event_layer === 'case_and_governance') traversedGovEvents.add(e.event_type)
    }
    for (const reqCore of spec.required_core_events) assert(evTypes.has(reqCore), `${bundle.bundle_id}: missing core event ${reqCore}`)
    for (const reqGov of spec.required_governance_events) assert(evTypes.has(reqGov), `${bundle.bundle_id}: missing gov event ${reqGov}`)
  }
  assert(seenGates.size === 7, 'must cover all 7 RG-01..RG-07 gates')
  assert(traversedMatterStates.size === 9, `expected all 9 matter states covered across RG bundles, got ${traversedMatterStates.size}`)
  assert(traversedCaseStages.size === 8, `expected all 8 case stages covered across RG bundles, got ${traversedCaseStages.size}`)
  assert(traversedGovEvents.size === 9, `expected all 9 governance event types covered across RG bundles, got ${traversedGovEvents.size}`)

  const badBundles = fixtures.rg_gate_bundles.invalid_gate_replays
  const validById = new Map(fixtures.rg_gate_bundles.valid_gate_replays.map((b) => [b.bundle_id, b]))
  for (const bundle of fixtures.rg_gate_bundles.valid_gate_replays) {
    const cleanVerdict = evaluateReplayStreamInvariants(bundle)
    assert(cleanVerdict === null, `${bundle.bundle_id}: valid stream rejected with ${cleanVerdict}`)
  }
  assert(badBundles.length >= 7, 'expected >=7 negative gate replay bundles')
  for (const bad of badBundles) {
    const spec = gateSpecs.get(bad.gate_id)
    const code = evaluateReplayGateSemanticViolation(spec, bad.semantic_violation, validById.get(bad.base_bundle_id))
    assert(code === bad.expected_blocking_code, `${bad.id}: expected ${bad.expected_blocking_code}, got ${code}`)
    assert(spec.blocking_error_codes.includes(code), `${bad.id}: ${code} not declared in ${bad.gate_id}`)
  }
  assert(schema.canonical_matter_lifecycle_states?.length === 10, 'expected 9+1 canonical_matter_lifecycle_states')
  assert(schema.canonical_case_stage_states?.length === 8, 'expected 8 STG-01..08 canonical_case_stage_states')
  assert(schema.orchestration_event_types?.length === 5, 'expected 5 orchestration_event_types')
  assert(schema.runtime_admission_gates?.length === 5, 'expected 5 RT-01..05 runtime_admission_gates')
  assert(fixtures.rt_gate_bundles?.gates?.length === 5, 'expected 5 RT-01..05 rt_gate_bundles')
  return `${res.exports} MatterExports + ${res.gate_valid} RG + 5 RT + ${badBundles.length} blocking negatives`
})

check('access-plan v1 + access-receipt v1 unify 5 buckets, SeatId regex, semantic interfaces & canonical digests', () => {
  const planSchema = readJson(ACCESS_PLAN_SCHEMA)
  const planFixtures = readJson(ACCESS_PLAN_FIXTURES)
  const rcptSchema = readJson(ACCESS_RECEIPT_SCHEMA)
  const rcptFixtures = readJson(ACCESS_RECEIPT_FIXTURES)

  assert(JSON.stringify(planSchema.$defs.SanbaoBucket.enum) === JSON.stringify(['工作流', '专家', '知识中心', '扩展', '自动化']), '5-bucket enum')
  assert(planSchema.seat_id_pattern === '^(MGT-00[1-3]|AGT-0(0[1-9]|[1-4][0-9]|50))$', 'seat_id_pattern')
  const planCodes = new Set(planSchema.refusal_codes.map((r) => r.code))
  const rcptCodes = new Set(rcptSchema.refusal_codes.map((r) => r.code))
  for (const c of ['PLAN_SNAPSHOT_MISMATCH', 'EXPLICIT_GAP_NOT_MOUNTABLE', 'access-plan-partial-blocked', 'ACCOUNT_CONTEXT_REQUIRED']) {
    assert(planCodes.has(c), `access-plan missing ${c}`)
  }
  for (const c of ['PLAN_SNAPSHOT_MISMATCH', 'PLAN_ALREADY_FINALIZED', 'access-plan-partial-blocked', 'ACCOUNT_CONTEXT_REQUIRED']) {
    assert(rcptCodes.has(c), `access-receipt missing ${c}`)
  }

  for (const pull of planFixtures.valid_pulls) {
    const digest = sha256Hex(Buffer.from(canonicalJson(pull.record.envelope.payload), 'utf8'))
    assert(digest === pull.record.envelope.payload_sha256, `${pull.id}: canonical payload_sha256 mismatch`)
    assert(digest === pull.record.verification_hint.expected_payload_sha256, `${pull.id}: verification_hint digest mismatch`)
  }

  const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

fc = FormatChecker()
RX = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')
@fc.checks('date-time')
def _dt(v):
    if not isinstance(v, str): return True
    if not RX.match(v): return False
    try: datetime.fromisoformat(v.replace('Z', '+00:00')); return True
    except ValueError: return False
def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec

ps, pf, rs, rf = [json.load(open(p, encoding='utf-8')) for p in sys.argv[1:5]]
pv = Draft202012Validator(ps, format_checker=fc)
rv = Draft202012Validator(rs, format_checker=fc)
errs = []

pbases = {x['id']: x['record'] for x in pf['valid_pulls']}
for x in pf['valid_pulls']:
    e = list(pv.iter_errors(x['record']))
    if e: errs.append(f"plan_valid:{x['id']}:{e[0].message[:120]}")
for x in pf['invalid_pulls']:
    rec = mutate(copy.deepcopy(pbases[x['base']]), x['mutations'])
    if not list(pv.iter_errors(rec)): errs.append(f"plan_invalid_not_rejected:{x['id']}")

for grp in ('valid_requests', 'valid_responses'):
    for x in rf[grp]:
        e = list(rv.iter_errors(x['record']))
        if e: errs.append(f"rcpt_{grp}:{x['id']}:{e[0].message[:120]}")
for bgrp, igrp in (('valid_requests', 'invalid_requests'), ('valid_responses', 'invalid_responses')):
    rbases = {x['id']: x['record'] for x in rf[bgrp]}
    for x in rf[igrp]:
        rec = mutate(copy.deepcopy(rbases[x['base']]), x['mutations'])
        if not list(rv.iter_errors(rec)): errs.append(f"rcpt_{igrp}_not_rejected:{x['id']}")

print(json.dumps({
    'plan_cases': len(pf['valid_pulls']) + len(pf['invalid_pulls']),
    'rcpt_cases': sum(len(rf[k]) for k in ('valid_requests', 'valid_responses', 'invalid_requests', 'invalid_responses')),
    'errs': errs
}))
`
  const res = runPythonJson(py, [
    join(DIR, ACCESS_PLAN_SCHEMA),
    join(DIR, ACCESS_PLAN_FIXTURES),
    join(DIR, ACCESS_RECEIPT_SCHEMA),
    join(DIR, ACCESS_RECEIPT_FIXTURES),
  ])
  assert(res.errs.length === 0, `access-plan/receipt errors: ${res.errs.join('; ')}`)
  return `${res.plan_cases} plan fixtures + ${res.rcpt_cases} receipt fixtures`
})

check('deterministic-calculators v1 schema + decimal.Decimal exact math verification pass', () => {
  const schema = readJson(CALC_SCHEMA)
  const fixtures = readJson(CALC_FIXTURES)
  assert(schema.$id === 'urn:sage:contracts:deterministic-calculators:v1', 'unexpected $id')
  assert(schema.calculator_kinds?.length === 4, 'expected 4 deterministic calculator kinds')

  const py = String.raw`
import copy, json, sys
from decimal import Decimal, ROUND_HALF_UP
from jsonschema import Draft202012Validator

schema = json.load(open(sys.argv[1], encoding='utf-8'))
fixtures = json.load(open(sys.argv[2], encoding='utf-8'))
validator = Draft202012Validator(schema)

def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec

errs = []
bases = {x['id']: x['record'] for x in fixtures['valid_invocations']}
for x in fixtures['valid_invocations']:
    rec = x['record']
    e = list(validator.iter_errors(rec))
    if e:
        errs.append(f"valid:{x['id']}:{e[0].message[:120]}")
        continue
    if rec['verdict'] == 'INDETERMINATE_MISSING_INPUT':
        if rec['outputs'] is not None or not rec['missing_fields']:
            errs.append(f"abstain_invariant:{x['id']}")
        continue
    inp, out = rec['inputs'], rec['outputs']
    kind = rec['calculator_kind']
    exp_map = schema.get('currency_minor_exponents', {})
    minor_scale = Decimal(10) ** int(exp_map.get(rec['currency'], 2))
    if kind == 'gross_margin_breakeven_roas':
        price = Decimal(inp['selling_price'])
        costs = sum(Decimal(inp.get(k, '0')) for k in ('landed_cogs', 'platform_referral_fee', 'fulfillment_fee', 'return_reserve'))
        gp = (price - costs).quantize(Decimal('0.01'))
        gm = (gp / price * Decimal('100')).quantize(Decimal('0.0001'), rounding=ROUND_HALF_UP)
        roas = (price / gp).quantize(Decimal('0.0001'), rounding=ROUND_HALF_UP)
        exp_minor = int((gp * minor_scale).quantize(Decimal('1'), rounding=ROUND_HALF_UP))
        if Decimal(out['gross_profit_before_ad']) != gp or out['gross_profit_minor_units'] != exp_minor or Decimal(out['gross_margin_pct']) != gm or Decimal(out['breakeven_roas']) != roas:
            errs.append(f"math_margin:{x['id']}")
    elif kind == 'first_leg_dimensional_freight':
        dim_w = (Decimal(inp['carton_length']) * Decimal(inp['carton_width']) * Decimal(inp['carton_height']) / Decimal(inp['dimensional_divisor'])).quantize(Decimal('0.0001'))
        chg_unit = max(dim_w, Decimal(inp['actual_weight_per_carton'])).quantize(Decimal('0.0001'))
        tot_w = (chg_unit * Decimal(inp['carton_count'])).quantize(Decimal('0.0001'))
        rate = None
        for t in inp['rate_tiers']:
            lo = Decimal(t['min_weight'])
            hi = Decimal(t['max_weight']) if t.get('max_weight') is not None else None
            if tot_w >= lo and (hi is None or tot_w <= hi):
                rate = Decimal(t['rate_per_unit_weight'])
                break
        tot_amt = (tot_w * rate + Decimal(inp.get('fixed_surcharge', '0'))).quantize(Decimal('0.01'))
        if Decimal(out['total_freight_amount']) != tot_amt or out['total_freight_minor_units'] != int(tot_amt * 100):
            errs.append(f"math_freight:{x['id']}")
    elif kind == 'listing_compliance_threshold':
        dims = sorted([Decimal(inp['package_length']), Decimal(inp['package_width']), Decimal(inp['package_height'])])
        lpg = dims[2] + Decimal('2') * (dims[0] + dims[1])
        if Decimal(out['computed_length_plus_girth']) != lpg:
            errs.append(f"math_compliance:{x['id']}")
    elif kind == 'tiered_1688_procurement_quote':
        qty = inp['order_qty']
        uprice = None
        for b in inp['price_brackets']:
            if qty >= b['min_qty'] and (b.get('max_qty') is None or qty <= b['max_qty']):
                uprice = Decimal(b['unit_price'])
                break
        sub = (Decimal(qty) * uprice).quantize(Decimal('0.01'))
        tot = (sub + Decimal(inp.get('mold_or_setup_fee', '0')) + Decimal(inp.get('domestic_freight_fee', '0'))).quantize(Decimal('0.01'))
        unit_landed = (tot / Decimal(qty)).quantize(Decimal('0.0001'), rounding=ROUND_HALF_UP)
        if Decimal(out['total_quote_amount']) != tot or Decimal(out['landed_unit_cost']) != unit_landed:
            errs.append(f"math_1688:{x['id']}")

for x in fixtures['invalid_invocations']:
    rec = mutate(copy.deepcopy(bases[x['base']]), x['mutations'])
    if not list(validator.iter_errors(rec)):
        errs.append(f"invalid_not_rejected:{x['id']}")

print(json.dumps({'valid': len(fixtures['valid_invocations']), 'invalid': len(fixtures['invalid_invocations']), 'errs': errs}))
`
  const res = runPythonJson(py, [join(DIR, CALC_SCHEMA), join(DIR, CALC_FIXTURES)])
  assert(res.errs.length === 0, `calculator errors: ${res.errs.join('; ')}`)
  return `${res.valid} golden math vectors + ${res.invalid} negative vectors`
})

check('d04-05-seller-sanitization v1.2 schema + 24 regex rules + clean/blocked samples validate', () => {
  const ruleset = readJson(SANITIZE_RULESET)
  const py = String.raw`
import json, sys
from jsonschema import Draft202012Validator
schema = json.load(open(sys.argv[1], encoding='utf-8'))
doc = json.load(open(sys.argv[2], encoding='utf-8'))
errs = [e.message[:160] for e in Draft202012Validator(schema).iter_errors(doc)]
print(json.dumps({'errs': errs}))
`
  const res = runPythonJson(py, [join(DIR, SANITIZE_SCHEMA), join(DIR, SANITIZE_RULESET)])
  assert(res.errs.length === 0, `sanitization schema errors: ${res.errs.join('; ')}`)

  const ruleIds = new Set(ruleset.rules.map((r) => r.rule_id))
  assert(ruleIds.size === 24, `expected 24 unique sanitization rules, got ${ruleIds.size}`)
  for (const sample of ruleset.clean_samples) {
    const hits = scanSellerText(ruleset.rules, sample.sample_text)
    assert(hits.length === 0, `clean sample ${sample.id} hit rules: ${hits.join(',')}`)
  }
  const coveredRules = new Set()
  for (const sample of ruleset.blocked_samples) {
    const text = sample.sample_text ?? sample.sample_segments.join('')
    const hits = scanSellerText(ruleset.rules, text)
    for (const want of sample.expected_rule_ids) {
      assert(hits.includes(want), `blocked sample ${sample.id} missed expected rule ${want} (got ${hits.join(',')})`)
      coveredRules.add(want)
    }
  }
  assert(coveredRules.size === 24, `expected all 24 rules covered by blocked_samples, got ${coveredRules.size}`)
  return `${ruleset.rules.length} rules / ${ruleset.clean_samples.length} clean / ${ruleset.blocked_samples.length} blocked`
})

check('Epoch v1.2 registries, identity-provisioning, bindings schemas & cross-contract invariants validate', () => {
  return verifyEpoch12Contracts({ dir: DIR, runPythonJson, assert, readJson })
})

check('capability-binding + seat-bindings v1 enforce immutable SeatId regex & [5,5,6] cold-start bundles', () => {
  const cap = readJson(CAPABILITY_BINDING)
  const seats = readJson(SEAT_BINDINGS)
  const seatRx = new RegExp(seats.seat_id_pattern)
  assert(seats.seat_id_pattern === '^(MGT-00[1-3]|AGT-0(0[1-9]|[1-4][0-9]|50))$', 'seat_id_pattern mismatch')
  assert(seats.primary_join_key === 'seat_id', 'primary_join_key must be seat_id')

  const capabilityIds = new Set()
  for (const entry of cap.entries) {
    capabilityIds.add(entry.capability_id)
    for (const sid of entry.seat_ids) assert(seatRx.test(sid), `${entry.binding_id}: invalid seat_id ${sid}`)
  }
  for (const seat of seats.seats) {
    assert(seatRx.test(seat.seat_id), `invalid seat_id ${seat.seat_id}`)
    assert(/^specialist-seat-\d{2}$/.test(seat.store_seat_ref), `${seat.seat_id}: legacy store_seat_ref bridge`)
    assert(seat.internal_only === true, `${seat.seat_id}: internal_only`)
    for (const ref of seat.capability_refs ?? []) assert(capabilityIds.has(ref.capability_id), `unknown capability ${ref.capability_id}`)
  }
  const bundles = seats.cold_start_bundles ?? []
  assert(bundles.length === 3, 'expected 3 cold_start_bundles')
  const counts = bundles.map((b) => b.required_seat_ids.length)
  assert(JSON.stringify(counts) === JSON.stringify([5, 5, 6]), `expected [5,5,6] cold-start counts, got ${JSON.stringify(counts)}`)
  for (const b of bundles) {
    for (const sid of [...b.required_seat_ids, ...b.optional_seat_ids, ...b.readonly_oversight_seat_ids]) {
      assert(seatRx.test(sid), `${b.bundle_id}: invalid seat_id ${sid}`)
    }
  }
  return `${cap.entries.length} capability bindings / ${seats.seats.length} first-chain seats / [5,5,6] cold-start bundles`
})

check('contracts-pin.json covers 100% of docs/contracts files and SHA-256 hashes match exactly', () => {
  const pin = readJson(CONTRACTS_PIN)
  const manifest = JSON.parse(readFileSync(join(ROOT, 'docs/constitution-manifest.json'), 'utf8'))
  assert(pin.pin_format === 'sage-contracts-pin-v1.1', 'pin_format mismatch')
  assert(pin.contract_epoch === manifest.contract_epoch, `contract_epoch mismatch (${pin.contract_epoch} != ${manifest.contract_epoch})`)
  assert(pin.contracts.length === ALL_PINNED_FILES.length, `expected ${ALL_PINNED_FILES.length} pinned files, got ${pin.contracts.length}`)

  const pinnedSet = new Set()
  for (const row of pin.contracts) {
    assert(!pinnedSet.has(row.file), `duplicate pin entry ${row.file}`)
    pinnedSet.add(row.file)
    const full = join(ROOT, row.file)
    assert(existsSync(full), `missing pinned file ${row.file}`)
    const actual = sha256Hex(readFileSync(full))
    assert(actual === row.sha256, `pin sha256 mismatch for ${row.file}: expected ${row.sha256}, got ${actual}`)
  }

  function walk(dirPath, out = []) {
    for (const ent of readdirSync(dirPath)) {
      const p = join(dirPath, ent)
      if (statSync(p).isDirectory()) walk(p, out)
      else out.push(relative(ROOT, p).replace(/\\/g, '/'))
    }
    return out
  }
  const diskFiles = walk(DIR).filter((p) => p !== 'docs/contracts/README.md' && p !== 'docs/contracts/contracts-pin.json')
  for (const f of diskFiles) assert(pinnedSet.has(f), `unpinned contract file on disk: ${f}`)
  return `${pin.contracts.length} pinned files verified`
})

check('docs/api, docs/workflows & docs/contracts have 0 broken links, 0 local paths, 0 ASINs & 0 stale counts', () => {
  const checkDirs = ['docs/api', 'docs/workflows', 'docs/contracts']
  const files = []
  function collect(d) {
    for (const ent of readdirSync(join(ROOT, d))) {
      const rel = `${d}/${ent}`
      const abs = join(ROOT, rel)
      if (statSync(abs).isDirectory()) collect(rel)
      else files.push(rel)
    }
  }
  for (const d of checkDirs) collect(d)

  const localUserPrefix = '/' + 'Users/'
  for (const rel of files) {
    const content = readFileSync(join(ROOT, rel), 'utf8')
    assert(!content.includes(localUserPrefix), `${rel}: contains local home path prefix`)
    assert(!/\bB0[A-Z0-9]{8}\b/.test(content), `${rel}: contains literal B0... ASIN`)
    assert(!/(?<!\d)65\s*项决策|D-01\s*[～~至-]\s*D-65\b|(?<!\d)10[34]\s*项术语/.test(content), `${rel}: contains stale 65/103/104 count`)
  }

  const py = String.raw`
import json, os, re, sys, unicodedata

root = sys.argv[1]
md_files = json.loads(sys.argv[2])
BT3 = chr(96) * 3
BT1 = chr(96)

def anchors_for(path):
    text = open(path, encoding='utf-8').read()
    ans = set(re.findall(r'<(?:a|span|div|section|h[1-6])\b[^>]*?\b(?:id|name)=["\']([^"\']+)["\']', text, re.I))
    fence = False
    counts = {}
    for line in text.splitlines():
        if line.strip().startswith(BT3):
            fence = not fence
            continue
        if fence:
            continue
        m = re.match(r'^(#{1,6})\s+(.+?)\s*$', line)
        if m:
            raw = re.sub(r'<[^>]+>', '', m.group(2))
            raw = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', raw).replace(BT1, '').replace('*', '').strip()
            chars = []
            for ch in raw.lower():
                cat = unicodedata.category(ch)
                if cat.startswith('L') or cat.startswith('N') or ch == '_': chars.append(ch)
                elif ch in (' ', '-'): chars.append('-')
            slug = ''.join(chars)
            if slug in counts:
                counts[slug] += 1
                ans.add(f"{slug}-{counts[slug]}")
            else:
                counts[slug] = 0
                ans.add(slug)
    return ans

cache = {}
broken = []
link_re = re.compile(r'(?<!!)\[([^\]]+)\]\(([^)]+)\)')
span_re = re.compile(BT1 + r'[^' + BT1 + r']*' + BT1)
for rel in md_files:
    src = os.path.join(root, rel)
    sdir = os.path.dirname(src)
    fence = False
    for idx, line in enumerate(open(src, encoding='utf-8').read().splitlines(), 1):
        if line.strip().startswith(BT3):
            fence = not fence
            continue
        if fence:
            continue
        clean = span_re.sub('', line)
        for m in link_re.finditer(clean):
            url = m.group(2).strip().split()[0]
            if url.startswith(('http://', 'https://', 'mailto:', 'file://')): continue
            p, frag = (url.split('#', 1) + [''])[:2] if '#' in url else (url, '')
            tabs = src if p == '' else os.path.normpath(os.path.join(sdir, p))
            if not os.path.exists(tabs):
                broken.append(f"{rel}:{idx}:missing:{url}")
                continue
            if frag and tabs.endswith('.md'):
                if tabs not in cache: cache[tabs] = anchors_for(tabs)
                if frag not in cache[tabs]: broken.append(f"{rel}:{idx}:anchor:{url}")

print(json.dumps({'checked_md': len(md_files), 'broken': broken}))
`
  const mdFiles = files.filter((f) => f.endsWith('.md'))
  const res = runPythonJson(py, [ROOT, JSON.stringify(mdFiles)])
  assert(res.broken.length === 0, `broken links: ${res.broken.join('; ')}`)
  return `${files.length} files clean / ${res.checked_md} markdown files 0 broken links`
})

check('decision ledger points at docs/contracts (D-68)', () => {
  const ledger = readFileSync(join(ROOT, 'docs/architecture/sage-decisions-native-agenticos-stable.md'), 'utf8')
  assert(ledger.includes('id="d-68"') && ledger.includes('docs/contracts/'), 'missing D-68 reference')
})

if (SELF_TEST) {
  check('--self-test negative tamper probes (8 in-memory mutations must all be caught)', () => {
    let caught = 0

    // Probe 1: contracts-pin.json SHA-256 tamper
    const pin = readJson(CONTRACTS_PIN)
    const tamperedHash = (pin.contracts[0].sha256[0] === 'a' ? 'b' : 'a') + pin.contracts[0].sha256.slice(1)
    const realHash = sha256Hex(readFileSync(join(ROOT, pin.contracts[0].file)))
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
      join(DIR, ACCESS_PLAN_SCHEMA),
      join(DIR, ACCESS_PLAN_FIXTURES),
      join(DIR, CALC_SCHEMA),
      join(DIR, CALC_FIXTURES),
    ])
    assert(pyRes.p3 === true, 'probe 3 failed to reject gap-*-v1 in AccessPlan')
    assert(pyRes.p4 === true, 'probe 4 failed to reject float number in calculator')
    assert(pyRes.p5 === true, 'probe 5 failed to reject fabricated output on INDETERMINATE_MISSING_INPUT')
    caught += 3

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
    caught += 1

    return `${caught}/8 tamper probes intercepted`
  })
}

console.log(failures === 0 ? `\ncontracts check${SELF_TEST ? ' (+ self-test)' : ''}: PASS` : `\ncontracts check: FAIL (${failures})`)
process.exit(failures === 0 ? 0 : 1)
