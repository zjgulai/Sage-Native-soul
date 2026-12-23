/**
 * Registry, pin, schema and documentation-link checks (SOUL-15 split from check-contracts.mjs).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { verifyEpoch12Contracts } from './epoch12-checks.mjs'
import {
  CAPABILITY_BINDING,
  CONTRACTS_PIN,
  REG_EXAMPLES,
  REG_SCHEMA,
  REG_VALIDATION,
  SEAT_BINDINGS,
} from './contract-helpers.mjs'

export function runSchemaBaselineChecks(ctx) {
  const { dir, check, assert, readJson, runPythonJson, localRefs, ALL_SCHEMAS, ALL_PINNED_FILES } = ctx

  check('README.md lists all contract files, contracts-pin.json, migration guide and checker', () => {
    const file = join(dir, 'README.md')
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
    const res = runPythonJson(py, [join(dir, REG_SCHEMA), join(dir, REG_EXAMPLES)])
    assert(res.mismatches.length === 0, `mismatches: ${res.mismatches.join(',')}`)
    return `${res.total}/80 structural expectations matched`
  })
}

export function runRegistryAndPinChecks(ctx) {
  const { root, dir, check, assert, readJson, runPythonJson, sha256Hex, ALL_PINNED_FILES } = ctx

  check('Epoch v1.2 registries, identity-provisioning, bindings schemas & cross-contract invariants validate', () => {
    return verifyEpoch12Contracts({ dir, runPythonJson, assert, readJson })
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
    const manifest = JSON.parse(readFileSync(join(root, 'docs/constitution-manifest.json'), 'utf8'))
    assert(pin.pin_format === 'sage-contracts-pin-v1.1', 'pin_format mismatch')
    assert(pin.contract_epoch === manifest.contract_epoch, `contract_epoch mismatch (${pin.contract_epoch} != ${manifest.contract_epoch})`)
    assert(pin.contracts.length === ALL_PINNED_FILES.length, `expected ${ALL_PINNED_FILES.length} pinned files, got ${pin.contracts.length}`)

    const pinnedSet = new Set()
    for (const row of pin.contracts) {
      assert(!pinnedSet.has(row.file), `duplicate pin entry ${row.file}`)
      pinnedSet.add(row.file)
      const full = join(root, row.file)
      assert(existsSync(full), `missing pinned file ${row.file}`)
      const actual = sha256Hex(readFileSync(full))
      assert(actual === row.sha256, `pin sha256 mismatch for ${row.file}: expected ${row.sha256}, got ${actual}`)
    }

    function walk(dirPath, out = []) {
      for (const ent of readdirSync(dirPath)) {
        const p = join(dirPath, ent)
        if (statSync(p).isDirectory()) walk(p, out)
        else out.push(relative(root, p).replace(/\\/g, '/'))
      }
      return out
    }
    const diskFiles = walk(dir).filter((p) => p !== 'docs/contracts/README.md' && p !== 'docs/contracts/contracts-pin.json')
    for (const f of diskFiles) assert(pinnedSet.has(f), `unpinned contract file on disk: ${f}`)
    return `${pin.contracts.length} pinned files verified`
  })

  check('docs/api, docs/workflows & docs/contracts have 0 broken links, 0 local paths, 0 ASINs & 0 stale counts', () => {
    const checkDirs = ['docs/api', 'docs/workflows', 'docs/contracts']
    const files = []
    function collect(d) {
      for (const ent of readdirSync(join(root, d))) {
        const rel = `${d}/${ent}`
        const abs = join(root, rel)
        if (statSync(abs).isDirectory()) collect(rel)
        else files.push(rel)
      }
    }
    for (const d of checkDirs) collect(d)

    const localUserPrefix = '/' + 'Users/'
    for (const rel of files) {
      const content = readFileSync(join(root, rel), 'utf8')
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
    const res = runPythonJson(py, [root, JSON.stringify(mdFiles)])
    assert(res.broken.length === 0, `broken links: ${res.broken.join('; ')}`)
    return `${files.length} files clean / ${res.checked_md} markdown files 0 broken links`
  })

  check('decision ledger points at docs/contracts (D-68)', () => {
    const ledger = readFileSync(join(root, 'docs/architecture/sage-decisions-native-agenticos-stable.md'), 'utf8')
    assert(ledger.includes('id="d-68"') && ledger.includes('docs/contracts/'), 'missing D-68 reference')
  })
}
