/**
 * Shared helpers and contract file name constants for scripts/check-contracts.mjs.
 * Split under scripts/contracts/ (SOUL-15) so every verifier module stays < 650 lines.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { evaluateReplayStreamInvariants } from './epoch12-checks.mjs'

export const REG_SCHEMA = 'sage-store-registration-access-v1.schema.json'
export const REG_EXAMPLES = 'sage-store-registration-access-v1.examples.json'
export const REG_VALIDATION = 'sage-store-registration-access-v1.validation.json'
export const BEARER_SCHEMA = 'sage-desktop-bearer-v1.schema.json'
export const BEARER_FIXTURES = 'fixtures/desktop-bearer/contract.fixtures.json'
export const REPLAY_SCHEMA = 'sage-matter-event-replay-v1.schema.json'
export const REPLAY_FIXTURES = 'fixtures/matter-event-replay/contract.fixtures.json'
export const ACCESS_PLAN_SCHEMA = 'sage-access-plan-v1.schema.json'
export const ACCESS_PLAN_FIXTURES = 'fixtures/access-plan/contract.fixtures.json'
export const ACCESS_RECEIPT_SCHEMA = 'sage-access-receipt-v1.schema.json'
export const ACCESS_RECEIPT_FIXTURES = 'fixtures/access-receipt/contract.fixtures.json'
export const CALC_SCHEMA = 'sage-deterministic-calculators-v1.schema.json'
export const CALC_FIXTURES = 'fixtures/deterministic-calculators/contract.fixtures.json'
export const SANITIZE_SCHEMA = 'sage-d04-05-seller-sanitization-v1.schema.json'
export const SANITIZE_RULESET = 'sage-d04-05-seller-sanitization-v1.json'
export const CAPABILITY_BINDING = 'bindings/capability-binding.v1.json'
export const SEAT_BINDINGS = 'bindings/seat-bindings.v1.json'
export const CONTRACTS_PIN = 'contracts-pin.json'

export function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

export function makeReadJson(dir) {
  return function readJson(name) {
    const file = join(dir, name)
    assert(existsSync(file), `missing ${name}`)
    return JSON.parse(readFileSync(file, 'utf8'))
  }
}

export function localRefs(node, out = []) {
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

export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map((m) => canonicalJson(m)).join(',')}]`
  if (typeof value !== 'object' || value === null) return JSON.stringify(value)
  return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`
}

export function sha256Hex(bufOrStr) {
  return createHash('sha256').update(bufOrStr).digest('hex')
}

export function runPythonJson(script, args = [], stdinObj = undefined) {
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
