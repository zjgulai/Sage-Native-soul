/**
 * Runtime protocol contract checks: bearer, replay/RT, access-plan/receipt,
 * deterministic calculators and D04-05 sanitization (SOUL-15 split).
 */
import { join } from 'node:path'
import { evaluateReplayStreamInvariants } from './epoch12-checks.mjs'
import {
  ACCESS_PLAN_FIXTURES,
  ACCESS_PLAN_SCHEMA,
  ACCESS_RECEIPT_FIXTURES,
  ACCESS_RECEIPT_SCHEMA,
  BEARER_FIXTURES,
  BEARER_SCHEMA,
  CALC_FIXTURES,
  CALC_SCHEMA,
  REPLAY_FIXTURES,
  REPLAY_SCHEMA,
  SANITIZE_RULESET,
  SANITIZE_SCHEMA,
  canonicalJson,
  evaluateAccountContextCase,
  evaluateReplayGateSemanticViolation,
  scanSellerText,
  sha256Hex,
} from './contract-helpers.mjs'

export function runRuntimeProtocolChecks(ctx) {
  const { dir, check, assert, readJson, runPythonJson } = ctx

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
    const res = runPythonJson(py, [join(dir, REPLAY_SCHEMA), join(dir, REPLAY_FIXTURES)])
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
      join(dir, ACCESS_PLAN_SCHEMA),
      join(dir, ACCESS_PLAN_FIXTURES),
      join(dir, ACCESS_RECEIPT_SCHEMA),
      join(dir, ACCESS_RECEIPT_FIXTURES),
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
    const res = runPythonJson(py, [join(dir, CALC_SCHEMA), join(dir, CALC_FIXTURES)])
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
    const res = runPythonJson(py, [join(dir, SANITIZE_SCHEMA), join(dir, SANITIZE_RULESET)])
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
}
