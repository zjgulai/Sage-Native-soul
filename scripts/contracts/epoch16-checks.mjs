/**
 * Epoch v1.6 contract checks (Wave Auth-2c / D-69.1 & D-72 identity-provisioning v2):
 * Validates [48..50] pin entries, sage-identity-provisioning-v2.schema.json (Draft 2020-12),
 * all 10 valid + 10 invalid golden fixtures across the 7 core scenarios + tombstone + D-72,
 * and desktop-identity-provisioning-v2.md while confirming v1 [19, 25, 26] stay frozen.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const EPOCH16_PROMOTED_CONTRACTS = [
  ['schemas/sage-identity-provisioning-v2.schema.json', 'schema', '2.0', undefined],
  [
    'fixtures/identity-provisioning/contract-v2.fixtures.json',
    'fixture',
    '2.0',
    'docs/contracts/schemas/sage-identity-provisioning-v2.schema.json',
  ],
  ['desktop-identity-provisioning-v2.md', 'prose', '2.0', undefined],
]

export function runEpoch16ContractChecks(ctx) {
  const { dir, check, assert, readJson, runPythonJson, localRefs } = ctx

  check('Epoch 1.6 [48..50] pin metadata, v2 schema Draft 2020-12, closed objects & #/$defs/* refs verify', () => {
    const pin = readJson('contracts-pin.json')
    assert(
      pin.contract_epoch === '1.6' && pin.generated_at === '2026-12-31' && pin.contracts.length === 51,
      `contracts-pin.json must lock Epoch 1.6 (2026-12-31) with 51 entries, got epoch=${pin.contract_epoch} len=${pin.contracts.length}`,
    )

    // Protect frozen v1 cluster at [19, 25, 26]
    assert(pin.contracts[19]?.file === 'docs/contracts/desktop-identity-provisioning-v1.md' && pin.contracts[19]?.contract_version === '1.4', 'frozen v1 prose [19] drifted')
    assert(pin.contracts[25]?.file === 'docs/contracts/schemas/sage-identity-provisioning-v1.schema.json' && pin.contracts[25]?.contract_version === '1.4', 'frozen v1 schema [25] drifted')
    assert(pin.contracts[26]?.file === 'docs/contracts/fixtures/identity-provisioning/contract.fixtures.json' && pin.contracts[26]?.contract_version === '1.4', 'frozen v1 fixtures [26] drifted')

    const tail = pin.contracts.slice(48)
    assert(tail.length === 3, `expected 3 Epoch 1.6 entries at [48..50], got ${tail.length}`)
    EPOCH16_PROMOTED_CONTRACTS.forEach(([rel, kind, ver, schemaRef], idx) => {
      const row = tail[idx]
      assert(row.file === `docs/contracts/${rel}`, `[${48 + idx}] file mismatch: ${row.file}`)
      assert(row.kind === kind && row.contract_version === ver, `[${48 + idx}] kind/version mismatch`)
      if (schemaRef) assert(row.schema_ref === schemaRef, `[${48 + idx}] schema_ref mismatch`)
    })

    const schemaRel = 'schemas/sage-identity-provisioning-v2.schema.json'
    const schemaAbs = join(dir, schemaRel)
    const schemaLines = readFileSync(schemaAbs, 'utf8').splitlines?.() ?? readFileSync(schemaAbs, 'utf8').split('\n')
    assert(schemaLines.length < 500, `${schemaRel} must stay < 500 lines`)

    const s = readJson(schemaRel)
    assert(s.$schema === 'https://json-schema.org/draft/2020-12/schema', 'v2 schema must be Draft 2020-12')
    assert(s.$id === 'urn:sage:contracts:identity-provisioning:v2', 'v2 schema $id mismatch')
    assert(s.contract_version === '2.0', 'v2 schema contract_version must be 2.0')
    assert(s.supersedes === 'docs/contracts/schemas/sage-identity-provisioning-v1.schema.json', 'v2 schema supersedes mismatch')
    assert(
      s.metadata?.status === 'stable' && s.metadata?.created === '2026-12-31' && s.metadata?.updated === '2026-12-31'
        && Array.isArray(s.metadata?.decisions) && s.metadata.decisions.includes('D-69.1') && s.metadata.decisions.includes('D-72'),
      'v2 schema metadata drift',
    )

    assert(s.e164_normalization_policy?.forbid_blind_plus86_prefix === true, 'e164_normalization_policy drift')
    assert(
      s.rate_limit_and_anti_split_policy?.sync_login_identity_in_same_tx === true
        && s.rate_limit_and_anti_split_policy?.silent_merge_forbidden === true
        && s.rate_limit_and_anti_split_policy?.rate_limited_http_status === 403,
      'rate_limit_and_anti_split_policy drift',
    )
    assert(
      s.d72_revocation_policy?.sync_oidc_refresh_token_or_auth_time_fenced === true
        && s.d72_revocation_policy?.triggers?.length === 4,
      'd72_revocation_policy drift',
    )

    const refs = localRefs(s)
    assert(refs.length >= 12, `expected >= 12 #/$defs/* refs in v2 schema, got ${refs.length}`)
    for (const ref of refs) {
      assert(ref.startsWith('#/$defs/'), `v2 schema $ref must start with #/$defs/, got ${ref}`)
      const key = ref.slice('#/$defs/'.length)
      assert(s.$defs?.[key] !== undefined, `v2 schema unresolved $ref ${ref}`)
    }

    for (const [name, def] of Object.entries(s.$defs ?? {})) {
      if (def.type === 'object') {
        assert(def.additionalProperties === false, `$defs.${name} must set additionalProperties: false`)
      }
    }
    assert(s.$defs.DesktopAccountReadWireResponse.properties.account.additionalProperties === false, 'wire account must stay closed')
    assert(!s.$defs.IdpClaims.required.includes('email'), 'IdpClaims must not require email (phone-only compatibility)')
    assert(!('phone_verified' in s.$defs.IdpClaims.properties), 'deprecated phone_verified must not be allowed in IdpClaims')
    assert(s.$defs.DesktopAccountReadWireResponse.properties.account.properties.email.type === 'string', 'wire account.email must be string')
    assert(
      JSON.stringify(s.$defs.DesktopRefused403WireResponse.required) === JSON.stringify(['state', 'code', 'activation_url']),
      'DesktopRefused403WireResponse required keys drift',
    )
    return `3 entries [48..50] / ${Object.keys(s.$defs).length} closed $defs / ${refs.length} #/$defs/* refs`
  })

  check('Epoch 1.6 v2 golden fixtures (10 valid + 10 invalid) & 7 core scenarios + tombstone + D-72 validate via Draft202012Validator', () => {
    const schemaRel = 'schemas/sage-identity-provisioning-v2.schema.json'
    const fixRel = 'fixtures/identity-provisioning/contract-v2.fixtures.json'
    const fix = readJson(fixRel)
    assert(fix.contract === 'sage-identity-provisioning-v2' && fix.contract_version === '2.0', 'v2 fixture header mismatch')
    assert(fix.supersedes === 'docs/contracts/fixtures/identity-provisioning/contract.fixtures.json', 'v2 fixture supersedes mismatch')
    assert(fix.valid_cases.length >= 10 && fix.invalid_cases.length >= 10, `expected >=10 valid & >=10 invalid cases, got ${fix.valid_cases.length}/${fix.invalid_cases.length}`)

    const py = String.raw`
import copy, json, re, sys
from datetime import datetime
from jsonschema import Draft202012Validator, FormatChecker

schema = json.load(open(sys.argv[1], encoding='utf-8'))
fix = json.load(open(sys.argv[2], encoding='utf-8'))
Draft202012Validator.check_schema(schema)

fc = FormatChecker()
rx_dt = re.compile(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$')
@fc.checks('date-time')
def _dt(v):
    if not isinstance(v, str): return True
    if not rx_dt.match(v): return False
    try: datetime.fromisoformat(v.replace('Z', '+00:00')); return True
    except ValueError: return False
@fc.checks('uri')
def _uri(v):
    if not isinstance(v, str): return True
    return bool(re.match(r'^https?://[^\s]+$', v))

v = Draft202012Validator(schema, format_checker=fc)
def mutate(rec, ms):
    for m in ms:
        cur = rec
        for k in m['path'][:-1]: cur = cur[k]
        if m['op'] == 'set': cur[m['path'][-1]] = m.get('value')
        elif m['op'] == 'remove': cur.pop(m['path'][-1], None)
    return rec

errs = []
bases = {x['id']: x['record'] for x in fix['valid_cases']}
for x in fix['valid_cases']:
    for e in v.iter_errors(x['record']):
        errs.append(f"valid:{x['id']}:{e.message[:140]}")
for x in fix['invalid_cases']:
    if x.get('expect') != 'fail':
        errs.append(f"invalid_expect:{x['id']}")
    rec = mutate(copy.deepcopy(bases[x['base']]), x['mutations'])
    if not list(v.iter_errors(rec)):
        errs.append(f"invalid_not_rejected:{x['id']}")

# Verify required scenario semantics across valid_cases
by_id = bases
c1 = by_id.get('prov-v2-01-verified-email-only-200', {})
c2 = by_id.get('prov-v2-02-verified-plus86-phone-only-email-null-200', {})
c3 = by_id.get('prov-v2-03-bare-861-normalized-to-plus861-email-omitted-200', {})
c4 = by_id.get('prov-v2-04-unverified-phone-no-email-403-activation-url', {})
c5 = by_id.get('prov-v2-05-rate-limit-gate-triggered-403-fail-closed', {})
c6 = by_id.get('prov-v2-06-dual-sub-login-identity-reuse-same-account-200', {})
c7 = by_id.get('prov-v2-07-multi-legacy-accounts-403-ambiguous-identity', {})
c8 = by_id.get('prov-v2-08-linked-steady-read-200-exempt', {})
tomb = next((r for r in by_id.values() if r.get('record_type') == 'account_deleted_tombstone'), None)
d72 = next((r for r in by_id.values() if r.get('record_type') == 'd72_session_revocation'), None)

if c1.get('outcome', {}).get('http_status') != 200 or not c1.get('claims', {}).get('email_verified'):
    errs.append('scenario1_verified_email_200_missing')
if c2.get('claims', {}).get('email', 'SENTINEL') is not None or c2.get('outcome', {}).get('wire_response', {}).get('account', {}).get('email') != '':
    errs.append('scenario2_phone_email_null_wire_empty_missing')
if 'email' in c3.get('claims', {}) or not str(c3.get('claims', {}).get('raw_phone_claim', '')).startswith('861') or not str(c3.get('claims', {}).get('normalized_phone_e164', '')).startswith('+861'):
    errs.append('scenario3_bare_861_email_omitted_missing')
if c4.get('outcome', {}).get('http_status') != 403 or not c4.get('outcome', {}).get('wire_response', {}).get('activation_url'):
    errs.append('scenario4_unverified_403_missing')
if c5.get('outcome', {}).get('decision') != 'rate_limited_browser_first' or c5.get('outcome', {}).get('http_status') != 403:
    errs.append('scenario5_rate_limit_403_missing')
if c6.get('outcome', {}).get('decision') != 'link_existing_login_identity' or c6.get('outcome', {}).get('reused_existing_user') is not True:
    errs.append('scenario6_dual_sub_reuse_missing')
if c7.get('outcome', {}).get('error_reason') != 'ambiguous-identity' or c7.get('outcome', {}).get('http_status') != 403:
    errs.append('scenario7_ambiguous_403_missing')
if c8.get('outcome', {}).get('decision') != 'allow_existing' or c8.get('outcome', {}).get('audit') is not None:
    errs.append('scenario8_steady_read_exempt_missing')
if not tomb or tomb.get('auth_error_http') != 401 or tomb.get('ignores_iat') is not True:
    errs.append('scenario9_tombstone_missing')
if not d72 or d72.get('oidc_refresh_token_or_auth_time_fenced') is not True:
    errs.append('scenario10_d72_revocation_missing')

print(json.dumps({'valid': len(fix['valid_cases']), 'invalid': len(fix['invalid_cases']), 'errs': errs}))
`
    const res = runPythonJson(py, [join(dir, schemaRel), join(dir, fixRel)])
    assert(res.errs.length === 0, `Epoch 1.6 fixture validation errors: ${res.errs.join('; ')}`)

    const prosePath = join(dir, 'desktop-identity-provisioning-v2.md')
    assert(existsSync(prosePath), 'missing docs/contracts/desktop-identity-provisioning-v2.md')
    const prose = readFileSync(prosePath, 'utf8')
    const proseLines = prose.split('\n').length - 1
    assert(prose.endsWith('\n') && proseLines < 180, `v2 prose line/EOF check failed (${proseLines} lines)`)
    for (const token of [
      'updated: 2026-12-31',
      'status: stable',
      'D-69.1',
      'D-72',
      'Contract Epoch 1.6',
      'Sage v0.4.1',
      'activation_url',
      'LoginIdentity',
      'ambiguous-identity',
      'DesktopTokenRevocation',
      'desktop-identity-provisioning-v1.md',
    ]) {
      assert(prose.includes(token), `desktop-identity-provisioning-v2.md missing required clause token: ${token}`)
    }
    return `${res.valid} valid + ${res.invalid} invalid fixtures / 7 scenarios + steady + tombstone + D-72 / v2 prose (${proseLines} lines)`
  })
}
