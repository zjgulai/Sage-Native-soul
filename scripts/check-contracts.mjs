#!/usr/bin/env node
/**
 * check-contracts.mjs — executable check for the cross-product contract home.
 * Why: D-68 makes docs/contracts the single home for machine-readable contracts;
 * a contract layer without a runnable check is only a wish (one fact, one check).
 *
 * Usage: node scripts/check-contracts.mjs
 * Exit: 0 = all checks passed; 1 = at least one check failed.
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, 'docs/contracts')

const REG_SCHEMA = 'sage-store-registration-access-v1.schema.json'
const REG_EXAMPLES = 'sage-store-registration-access-v1.examples.json'
const REG_VALIDATION = 'sage-store-registration-access-v1.validation.json'
const BEARER_SCHEMA = 'sage-desktop-bearer-v1.schema.json'
const REPLAY_SCHEMA = 'sage-matter-event-replay-v1.schema.json'
const REPLAY_FIXTURES = 'fixtures/matter-event-replay/contract.fixtures.json'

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

check('README.md present and names both contracts and the checker', () => {
  const file = join(DIR, 'README.md')
  assert(existsSync(file), 'missing docs/contracts/README.md')
  const text = readFileSync(file, 'utf8')
  for (const name of [REG_SCHEMA, REG_EXAMPLES, REG_VALIDATION, BEARER_SCHEMA, REPLAY_SCHEMA, REPLAY_FIXTURES, 'scripts/check-contracts.mjs']) {
    assert(text.includes(name), `README.md does not mention ${name}`)
  }
})

check('all contract schemas are JSON Schema 2020-12 with local $refs only', () => {
  for (const name of [REG_SCHEMA, BEARER_SCHEMA, REPLAY_SCHEMA]) {
    const schema = readJson(name)
    assert(schema.$schema === 'https://json-schema.org/draft/2020-12/schema', `${name}: $schema mismatch`)
    assert(typeof schema.$id === 'string' && schema.$id.startsWith('urn:sage:contracts:'), `${name}: $id must be urn:sage:contracts:*`)
    const refs = localRefs(schema)
    for (const ref of refs) {
      assert(ref.startsWith('#/'), `${name}: non-local $ref ${ref}`)
      const path = ref.slice(2).split('/').filter(Boolean).map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'))
      let cur = schema
      for (const part of path) cur = cur && cur[part]
      assert(cur !== undefined, `${name}: unresolved $ref ${ref}`)
    }
    const ids = new Set()
    assert(typeof schema.$id === 'string' && !ids.has(schema.$id), `${name}: duplicate $id`)
    ids.add(schema.$id)
  }
  return '3 schemas'
})

check('registration/access contract is v1 stable with 6 record kinds', () => {
  const schema = readJson(REG_SCHEMA)
  assert(schema.$id === 'urn:sage:contracts:store-registration-access:v1', 'unexpected $id')
  assert(schema.$defs?.SchemaVersion?.const === '1.0', 'SchemaVersion.const must be 1.0')
  for (const kind of ['CatalogRecord', 'CapabilityRecord', 'SchemeRelease', 'AccessPlan', 'AccessReceipt', 'ValidationError']) {
    assert(schema.$defs?.[kind], `missing $defs.${kind}`)
  }
  assert(Array.isArray(schema.oneOf) && schema.oneOf.length === 6, 'oneOf must list the 6 record kinds')
  return 'schema_version 1.0'
})

check('registration/access examples + validation record are consistent', () => {
  const examples = readJson(REG_EXAMPLES)
  const validation = readJson(REG_VALIDATION)
  assert(examples.metadata?.schema_file === REG_SCHEMA, 'examples.metadata.schema_file')
  assert(validation.metadata?.schema_file === REG_SCHEMA, 'validation.metadata.schema_file')
  assert(validation.metadata?.examples_file === REG_EXAMPLES, 'validation.metadata.examples_file')
  const cases = examples.cases
  assert(Array.isArray(cases) && cases.length === 80, `expected 80 cases, got ${cases.length}`)
  const ids = cases.map((c) => c.case_id)
  assert(new Set(ids).size === 80, 'case_id must be unique')
  assert(ids.every((id) => typeof id === 'string' && id.length > 0), 'case_id must be non-empty')
  const failStructural = cases.filter((c) => c.expected?.structural === 'fail').length
  const semanticNegative = cases.filter((c) => (c.expected?.semantic_errors ?? []).length > 0).length
  const valid = cases.filter((c) => c.expected?.structural === 'pass' && (c.expected?.semantic_errors ?? []).length === 0).length
  const want = validation.summary
  assert(want.cases === 80 && want.expected_matched === 80, 'validation.summary.cases/expected_matched')
  assert(want.structural_negative === failStructural, `structural_negative ${want.structural_negative} != ${failStructural}`)
  assert(want.semantic_negative === semanticNegative, `semantic_negative ${want.semantic_negative} != ${semanticNegative}`)
  assert(want.valid_examples === valid, `valid_examples ${want.valid_examples} != ${valid}`)
  assert(Array.isArray(validation.results) && validation.results.length === 80, 'validation.results length')
  assert(validation.results.map((r) => r.case_id).join('|') === ids.join('|'), 'validation.results order differs from cases')
  assert(validation.results.every((r) => r.expected_matched === true), 'validation.results.expected_matched must all be true')
  return '80 cases / 23 structural negatives / 35 semantic negatives / 22 valid'
})

check('all 80 examples reconstruct and satisfy their structural expectation', () => {
  const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

schema_path, examples_path = sys.argv[1], sys.argv[2]
schema = json.load(open(schema_path, encoding='utf-8'))
examples = json.load(open(examples_path, encoding='utf-8'))

fc = FormatChecker()
RX = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')

@fc.checks('date-time')
def _date_time(value):
    if not isinstance(value, str):
        return True
    if not RX.match(value):
        return False
    try:
        datetime.fromisoformat(value.replace('Z', '+00:00'))
        return True
    except ValueError:
        return False

validator = Draft202012Validator(schema, format_checker=fc)

def apply_mutations(record, mutations):
    for m in mutations:
        cur = record
        for key in m['path'][:-1]:
            cur = cur[key]
        if m['op'] == 'set':
            cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove':
            cur.pop(m['path'][-1], None)
        else:
            raise SystemExit('unknown mutation op: ' + str(m['op']))
    return record

mismatches = []
for case in examples['cases']:
    rec = apply_mutations(copy.deepcopy(examples['records'][case['base']]), case.get('mutations', []))
    got = 'pass' if not list(validator.iter_errors(rec)) else 'fail'
    want = case['expected']['structural']
    if got != want:
        errs = list(validator.iter_errors(rec))
        mismatches.append({'case_id': case['case_id'], 'want': want, 'got': got, 'first_error': errs[0].message[:200] if errs else ''})

print(json.dumps({'total': len(examples['cases']), 'matched': len(examples['cases']) - len(mismatches), 'mismatches': mismatches}, ensure_ascii=False))
sys.exit(0 if not mismatches else 1)
`
  let out
  try {
    out = execFileSync('python3', ['-c', py, join(DIR, REG_SCHEMA), join(DIR, REG_EXAMPLES)], { encoding: 'utf8' })
  } catch (err) {
    const detail = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim().split('\n').slice(-2).join(' ')
    throw new Error(`python3 JSON Schema check failed — ${detail}`)
  }
  const result = JSON.parse(out.trim().split('\n').pop())
  assert(result.matched === result.total, `structural mismatches: ${JSON.stringify(result.mismatches)}`)
  return `${result.matched}/${result.total} structural expectations matched (strict date-time format)`
})

check('desktop-bearer v1.1 lists scopes, endpoints and refusal codes', () => {
  const schema = readJson(BEARER_SCHEMA)
  assert(schema.$id === 'urn:sage:contracts:desktop-bearer:v1', 'unexpected $id')
  assert(schema.contract_version === '1.1', 'contract_version must be 1.1')
  assert(schema.matter_ref_pattern === '^#?([A-Z]{1,4}-\\d{1,6})$', 'matter_ref_pattern mismatch')
  const scopes = schema.scopes?.map((s) => s.name) ?? []
  for (const s of ['desktop.commerce.read', 'desktop.store', 'desktop.governance.write']) {
    assert(scopes.includes(s), `missing scope ${s}`)
  }
  const eps = schema.endpoints ?? []
  const reads = eps.filter((e) => e.kind === 'read').length
  const actions = eps.filter((e) => e.kind === 'action').length
  assert(reads === 11, `expected 11 read resources, got ${reads}`)
  assert(actions === 13, `expected 13 actions, got ${actions}`)
  const resources = new Set(eps.map((e) => e.resource))
  for (const r of ['store-dataset-upload', 'store-matter-bind', 'store-matter-accept']) {
    assert(resources.has(r), `missing v1.1 action ${r}`)
  }
  const codes = schema.refusal_codes ?? []
  assert(codes.length >= 20, `expected refusal codes, got ${codes.length}`)
  const known = new Set(codes.map((c) => c.code))
  for (const c of ['desktop-bearer-required', 'desktop-token-scope-denied', 'desktop-account-not-linked', 'desktop-auth-unconfigured']) {
    assert(known.has(c), `missing refusal code ${c}`)
  }
  for (const c of ['INVALID_MATTER_REF', 'MATTER_ALREADY_BOUND', 'MATTER_BINDING_NOT_FOUND', 'INDEPENDENT_RECIPIENT_REQUIRED', 'RUN_NOT_DELIVERED']) {
    assert(known.has(c), `missing v1.1 refusal code ${c}`)
  }
  for (const ep of eps) {
    if (ep.scope) assert(scopes.includes(ep.scope), `${ep.resource ?? ep.path}: unknown scope ${ep.scope}`)
    for (const c of ep.refusal_codes ?? []) assert(known.has(c), `${ep.resource ?? ep.path}: unknown refusal code ${c}`)
  }
  return `${reads} reads + ${actions} actions / ${scopes.length} scopes / ${codes.length} refusal codes`
})

check('desktop-bearer shared fixtures align with the schema', () => {
  const schema = readJson(BEARER_SCHEMA)
  const fixtures = readJson('fixtures/desktop-bearer/contract.fixtures.json')
  assert(fixtures.contract === 'sage-desktop-bearer-v1', 'unexpected fixture contract')
  assert(fixtures.contract_version === schema.contract_version, 'fixture version differs from schema')
  const eps = schema.endpoints ?? []
  const byResource = new Map(eps.map((e) => [e.resource, e]))
  const codes = new Map((schema.refusal_codes ?? []).map((c) => [c.code, c]))
  for (const c of fixtures.cases ?? []) {
    if (!c.expect?.accepted) continue
    const name = c.op === 'read' ? c.input?.resource : c.input?.action
    const ep = byResource.get(name)
    assert(ep, `${c.id}: ${name} not in schema endpoints`)
    assert(ep.kind === c.op, `${c.id}: kind mismatch for ${name}`)
  }
  for (const f of fixtures.refusal_envelopes ?? []) {
    const row = codes.get(f.expect?.code)
    assert(row, `${f.id}: unknown refusal code ${f.expect?.code}`)
    assert(row.envelopes.includes(f.expect?.envelope), `${f.id}: envelope ${f.expect?.envelope} not allowed for ${f.expect?.code}`)
  }
  const refPattern = new RegExp(schema.matter_ref_pattern)
  for (const c of fixtures.matter_ref_cases ?? []) {
    assert(refPattern.test(c.value) === c.valid, `matter_ref case ${JSON.stringify(c.value)} expected ${c.valid}`)
  }
  const covered = new Set((fixtures.cases ?? []).filter((c) => c.expect?.accepted).map((c) => c.op === 'read' ? c.input?.resource : c.input?.action))
  for (const ep of eps) assert(covered.has(ep.resource), `no accepted fixture for ${ep.kind}:${ep.resource}`)
  return `${fixtures.cases.length} cases / ${fixtures.refusal_envelopes.length} envelopes / ${fixtures.matter_ref_cases?.length ?? 0} matter_ref cases`
})

check('matter-event-replay v1 schema + fixtures validate', () => {
  const schema = readJson(REPLAY_SCHEMA)
  const fixtures = readJson(REPLAY_FIXTURES)
  assert(schema.$id === 'urn:sage:contracts:matter-event-replay:v1', 'unexpected $id')
  assert(schema.contract_version === '1.0', 'contract_version must be 1.0')
  assert(schema.matter_ref_pattern === '^#?([A-Z]{1,4}-\\d{1,6})$', 'matter_ref_pattern mismatch')
  for (const name of ['MatterExport', 'MatterEventEnvelope', 'ObservationTimer', 'OutcomeReviewRecord', 'ReplayValidation', 'IdempotencyKey', 'MatterRef']) {
    assert(schema.$defs?.[name], `missing $defs.${name}`)
  }
  assert(Array.isArray(schema.event_types) && schema.event_types.length === 15, 'expected 15 event types')
  assert(Array.isArray(schema.replay_error_codes) && schema.replay_error_codes.length === 9, 'expected 9 replay error codes')
  assert(fixtures.contract === 'sage-matter-event-replay-v1', 'unexpected fixture contract')
  assert(fixtures.contract_version === schema.contract_version, 'fixture version differs from schema')
  const refPattern = new RegExp(schema.matter_ref_pattern)
  for (const c of fixtures.matter_ref_cases ?? []) {
    assert(refPattern.test(c.value) === c.valid, `matter_ref case ${JSON.stringify(c.value)} expected ${c.valid}`)
  }
  const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

schema_path, fixtures_path = sys.argv[1], sys.argv[2]
schema = json.load(open(schema_path, encoding='utf-8'))
fixtures = json.load(open(fixtures_path, encoding='utf-8'))
fc = FormatChecker()
RX = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')

@fc.checks('date-time')
def _date_time(value):
    if not isinstance(value, str):
        return True
    if not RX.match(value):
        return False
    try:
        datetime.fromisoformat(value.replace('Z', '+00:00'))
        return True
    except ValueError:
        return False

validator = Draft202012Validator(schema, format_checker=fc)

def apply_mutations(record, mutations):
    for m in mutations:
        cur = record
        for key in m['path'][:-1]:
            cur = cur[key]
        if m['op'] == 'set':
            cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove':
            cur.pop(m['path'][-1], None)
        else:
            raise SystemExit('unknown mutation op: ' + str(m['op']))
    return record

bases = {item['id']: item['record'] for item in fixtures['valid_exports']}
mismatches = []
for item in fixtures['valid_exports']:
    errs = list(validator.iter_errors(item['record']))
    if errs:
        mismatches.append({'id': item['id'], 'want': 'pass', 'got': 'fail', 'first_error': errs[0].message[:200]})
for item in fixtures['invalid_exports']:
    rec = apply_mutations(copy.deepcopy(bases[item['base']]), item['mutations'])
    errs = list(validator.iter_errors(rec))
    got = 'fail' if errs else 'pass'
    if got != item['expect']:
        mismatches.append({'id': item['id'], 'want': item['expect'], 'got': got})

print(json.dumps({'total': len(fixtures['valid_exports']) + len(fixtures['invalid_exports']), 'mismatches': mismatches}, ensure_ascii=False))
sys.exit(0 if not mismatches else 1)
`
  let out
  try {
    out = execFileSync('python3', ['-c', py, join(DIR, REPLAY_SCHEMA), join(DIR, REPLAY_FIXTURES)], { encoding: 'utf8' })
  } catch (err) {
    const detail = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim().split('\n').slice(-2).join(' ')
    throw new Error(`python3 JSON Schema replay check failed — ${detail}`)
  }
  const result = JSON.parse(out.trim().split('\n').pop())
  assert(result.mismatches.length === 0, `mismatches: ${JSON.stringify(result.mismatches.slice(0, 5))}`)
  return `${result.total} export samples matched (strict date-time format)`
})

check('decision ledger points at docs/contracts (D-68)', () => {
  const ledger = readFileSync(join(ROOT, 'docs/architecture/sage-decisions-native-agenticos-stable.md'), 'utf8')
  assert(ledger.includes('id="d-68"'), 'missing D-68 anchor')
  assert(ledger.includes('docs/contracts/'), 'D-68 does not mention docs/contracts/')
})

console.log(failures === 0 ? '\ncontracts check: PASS' : `\ncontracts check: FAIL (${failures})`)
process.exit(failures === 0 ? 0 : 1)
