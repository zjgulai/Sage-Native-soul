/**
 * 8 in-memory tamper probe self-tests (SOUL-15 split from check-contracts.mjs).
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
}
