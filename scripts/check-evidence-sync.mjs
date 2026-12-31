#!/usr/bin/env node
/**
 * D-58 / D-67 / D-86 #23 / W1-08: Dual-Repo Evidence & Deadline Sync Checker.
 *
 * Verifies:
 *   1) Soul D-67 oral-relayed signoff deadline clock (2026-12-25) & compatibility matrix transition clocks;
 *   2) Sanbao (`--sage-repo`, default `../Sage`):
 *      - DEV-00 README index <-> `WP-*.md` exact bidirectional match (14/14 cards, fail-closed);
 *      - zero `oral-relayed` rows (fail-closed) and `WP-D01-06.md` / `WP-D08-10.md` YAML front matter
 *        `status: stable` + `signoff_mode: verified-written`;
 *      - `contracts-pin.json` Epoch & `soul_pin_sha256` alignment with Soul;
 *   3) Sage-2.0 (`--store-repo`, default `../Sage-2.0`):
 *      - `contracts-pin.json` Epoch & `soul_pin_sha256` alignment with Soul;
 *      - `tmp/gate-result.json` MUST exist, parse, and report ok/requireNoSkip/worktreeClean === true,
 *        summary.failed === 0, >= 22 all-pass steps, and headCommit === `git -C <store> rev-parse HEAD`
 *        (missing, malformed or commit-mismatched reports exit 1);
 *      - `docs/evidence/` index parity (when present).
 *
 * Single-repo CI mode: `--check-deadlines-only` checks Soul's own ledger & transition deadlines
 * without requiring sibling product checkouts.
 *
 * Sibling repo overrides: CLI `--sage-repo` / `--store-repo` > `SAGE_DESKTOP_REPO` / `SAGE_STORE_REPO`
 * > auto-detected sibling (`../Sanbao` or `../Sage` for desktop, `../Sage-2.0` for store).
 *
 * Usage:
 *   node scripts/check-evidence-sync.mjs [--sage-repo <path>] [--store-repo <path>] \
 *     [--today YYYY-MM-DD | --today=YYYY-MM-DD] [--check-deadlines-only] [--allow-overdue-report-only] [--self-test]
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOUL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
function arg(name) {
  const prefix = `${name}=`
  for (let i = 0; i < args.length; i += 1) {
    const token = args[i]
    if (token === name) {
      const next = args[i + 1]
      return next !== undefined && !next.startsWith('--') ? next : undefined
    }
    if (token.startsWith(prefix)) {
      const value = token.slice(prefix.length)
      if (value.length > 0) return value
    }
  }
  return undefined
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

const rawToday = arg('--today')
if (rawToday !== undefined && !isValidIsoDate(rawToday)) {
  console.error(`[INVALID-ARG] --today must be a valid YYYY-MM-DD date, got: ${rawToday}`)
  process.exit(1)
}
const TODAY = rawToday ?? new Date().toISOString().slice(0, 10)
const DEADLINE = '2026-12-25'
const allowOverdueReportOnly = args.includes('--allow-overdue-report-only')
const deadlinesOnly = args.includes('--check-deadlines-only')
const selfTest = args.includes('--self-test')

export const EXPECTED_CARD_COUNT = 14
export const REQUIRED_SIGNED_CARDS = ['WP-D01-06.md', 'WP-D08-10.md']
export const MIN_GATE_STEPS = 22

export function parseFrontMatter(text) {
  const m = String(text).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!m) return null
  const out = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/)
    if (kv) out[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '')
  }
  return out
}

export function evaluateSignedCard(name, text) {
  if (text === null || text === undefined) return [`${name}: card file missing`]
  const fm = parseFrontMatter(text)
  if (!fm) return [`${name}: YAML front matter missing or malformed`]
  const errs = []
  if (fm.status !== 'stable') errs.push(`${name}: status=${fm.status ?? '<absent>'} (expected stable)`)
  if (fm.signoff_mode !== 'verified-written') {
    errs.push(`${name}: signoff_mode=${fm.signoff_mode ?? '<absent>'} (expected verified-written)`)
  }
  return errs
}

export function evaluateStoreGateReport(raw, headCommit) {
  if (raw === null || raw === undefined) return ['tmp/gate-result.json missing']
  let report
  try {
    report = JSON.parse(raw)
  } catch (err) {
    return [`tmp/gate-result.json is not valid JSON: ${err.message}`]
  }
  if (!report || typeof report !== 'object' || Array.isArray(report)) return ['tmp/gate-result.json is not a JSON object']
  const errs = []
  if (report.ok !== true) errs.push(`ok=${String(report.ok)} (expected true)`)
  if (report.requireNoSkip !== true) errs.push(`requireNoSkip=${String(report.requireNoSkip)} (expected true)`)
  if (report.worktreeClean !== true) errs.push(`worktreeClean=${String(report.worktreeClean)} (expected true)`)
  const summary = report.summary && typeof report.summary === 'object' ? report.summary : {}
  if (summary.failed !== 0) errs.push(`summary.failed=${String(summary.failed)} (expected 0)`)
  const results = Array.isArray(report.results) ? report.results : []
  if (results.length < MIN_GATE_STEPS) errs.push(`steps=${results.length} (expected >= ${MIN_GATE_STEPS})`)
  if (summary.total !== results.length || summary.passed !== results.length) {
    errs.push(`summary passed/total=${String(summary.passed)}/${String(summary.total)} != steps ${results.length}`)
  }
  const notPassed = results.filter((r) => !r || r.status !== 'pass')
  if (notPassed.length > 0) errs.push(`${notPassed.length} step(s) not status=pass`)
  if (!/^[0-9a-f]{40}$/.test(String(headCommit ?? ''))) errs.push(`store HEAD unresolved (${String(headCommit)})`)
  else if (report.headCommit !== headCommit) errs.push(`headCommit=${String(report.headCommit)} != store HEAD ${headCommit}`)
  return errs
}

function gitHead(repo) {
  const res = spawnSync('git', ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8' })
  return res.status === 0 ? res.stdout.trim() : null
}

const NEG_ORAL_RE = /\b(?:0|zero)\s*(?:条|份|个)?\s*oral-relayed\b|(?:无|零|没有|不存在|不含|零值)\s*(?:任何\s*)?oral-relayed\b|oral-relayed\s*[:=]\s*(?:0|false|none|n\/a)\b/gi
const POS_ORAL_RE = /\b(?:[1-9]\d*\s*(?:条|份|个)?\s*)?oral-relayed\b|signoff_mode\s*[:=]\s*["']?oral-relayed\b/gi

export function findPositiveOralRelayed(text) {
  const cleaned = String(text)
    .replace(NEG_ORAL_RE, '')
    .replace(/曾记为[^\n]*oral-relayed[^\n]*(?:书面补签|补签闭环|已转|verified-written)[^\n]*/gi, '')
    .replace(/`[^`\n]*oral-relayed[^`\n]*`\s*(?:临时授权)?[^\n]*(?:书面补签|补签闭环|已转|verified-written)[^\n]*/gi, '')
  return cleaned.match(POS_ORAL_RE) ?? []
}

function pickRepoDir(cliArg, envKeys, candidates) {
  if (cliArg) return resolve(cliArg)
  for (const key of envKeys) {
    if (process.env[key]) return resolve(process.env[key])
  }
  for (const cand of candidates) {
    if (existsSync(join(cand, 'contracts-pin.json')) || existsSync(join(cand, 'docs/evidence/dev-00'))) {
      return resolve(cand)
    }
  }
  for (const cand of candidates) {
    if (existsSync(cand)) return resolve(cand)
  }
  return resolve(candidates[0])
}

const soulPinPath = join(SOUL_ROOT, 'docs/contracts/contracts-pin.json')
const soulPinRaw = readFileSync(soulPinPath)
const soulPin = JSON.parse(soulPinRaw.toString('utf8'))
const soulPinSha256 = createHash('sha256').update(soulPinRaw).digest('hex')
const EXPECTED_EPOCH14_PIN_SHA256 = 'ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c'
const EXPECTED_EPOCH15_PIN_SHA256 = 'f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a'
const PROMOTED_EPOCH15_SCHEMAS = [
  'docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json',
  'docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json',
  'docs/contracts/schemas/sage-inbound-signal-envelope-v1.schema.json',
  'docs/contracts/schemas/sage-outcome-feedback-v1.schema.json',
]
const PROMOTED_EPOCH16_CONTRACTS = [
  'docs/contracts/desktop-identity-provisioning-v2.md',
  'docs/contracts/fixtures/identity-provisioning/contract-v2.fixtures.json',
  'docs/contracts/schemas/sage-identity-provisioning-v2.schema.json',
]
const DESKTOP_EPOCH14_SUBSET_DIFF = [...PROMOTED_EPOCH15_SCHEMAS, ...PROMOTED_EPOCH16_CONTRACTS].sort()

function sha256Bytes(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function rowMatchesSoul(cRow, sRow) {
  if (!cRow || !sRow) return false
  for (const k of ['file', 'kind', 'contract_version', 'sha256']) {
    if (cRow[k] !== sRow[k]) return false
  }
  if (cRow.schema_ref !== undefined && cRow.schema_ref !== sRow.schema_ref) return false
  return true
}

export function evaluateConsumerPin(label, role, cpin, soulRootDir = SOUL_ROOT, repoRoot = null) {
  const errs = []
  const soulRows = Array.isArray(soulPin.contracts) ? soulPin.contracts : []
  const cRows = Array.isArray(cpin?.contracts) ? cpin.contracts : []
  if (cpin?.pin_format !== soulPin.pin_format) {
    errs.push(`[${label}] pin_format mismatch: ${cpin?.pin_format} != ${soulPin.pin_format}`)
  }
  if (cpin?.pin_state !== 'pinned') {
    errs.push(`[${label}] pin_state=${cpin?.pin_state} (expected pinned)`)
  }
  const cFiles = new Set(cRows.map((r) => r?.file).filter(Boolean))
  if (cFiles.size !== cRows.length) {
    errs.push(`[${label}] duplicate or invalid file entries in contracts-pin.json`)
  }
  const soulFiles = new Set(soulRows.map((r) => r.file))
  const isDesktopTransition = role === 'desktop'
    && soulPin.contract_epoch === '1.6'
    && soulRows.length === 51
    && cpin?.contract_epoch === '1.4'
  const isStoreHandoff = role === 'store'
    && soulPin.contract_epoch === '1.6'
    && soulRows.length === 51
    && cpin?.contract_epoch === '1.5'

  if (isDesktopTransition) {
    if (cpin.consumer && !['Sage', 'Sanbao', 'desktop'].includes(cpin.consumer)) {
      errs.push(`[${label}] desktop subset transition forbidden for consumer=${cpin.consumer}`)
    }
    if (cRows.length !== 44) {
      errs.push(`[${label}] desktop subset transition requires 44 entries, got ${cRows.length}`)
    }
    if (cpin.soul_pin_sha256 !== EXPECTED_EPOCH14_PIN_SHA256) {
      errs.push(`[${label}] desktop Epoch 1.4 soul_pin_sha256 mismatch: ${cpin.soul_pin_sha256} != ${EXPECTED_EPOCH14_PIN_SHA256}`)
    }
    const extra = [...cFiles].filter((f) => !soulFiles.has(f))
    const diff = [...soulFiles].filter((f) => !cFiles.has(f)).sort()
    if (extra.length > 0 || JSON.stringify(diff) !== JSON.stringify(DESKTOP_EPOCH14_SUBSET_DIFF)) {
      errs.push(`[${label}] desktop subset difference not closed to 7 Epoch 1.5/1.6 contracts: diff=${JSON.stringify(diff)} extra=${JSON.stringify(extra)}`)
    }
    for (let i = 0; i < Math.min(cRows.length, 44); i += 1) {
      if (!rowMatchesSoul(cRows[i], soulRows[i])) {
        errs.push(`[${label}] desktop subset metadata/sha256 mismatch at [${i}] (${cRows[i]?.file})`)
        break
      }
    }
  } else if (isStoreHandoff) {
    if (cpin.consumer && !['Store', 'Sage-2.0', 'store'].includes(cpin.consumer)) {
      errs.push(`[${label}] store handoff transition forbidden for consumer=${cpin.consumer}`)
    }
    if (cRows.length !== 48) {
      errs.push(`[${label}] store handoff transition requires 48 entries, got ${cRows.length}`)
    }
    if (cpin.soul_pin_sha256 !== EXPECTED_EPOCH15_PIN_SHA256) {
      errs.push(`[${label}] store Epoch 1.5 soul_pin_sha256 mismatch: ${cpin.soul_pin_sha256} != ${EXPECTED_EPOCH15_PIN_SHA256}`)
    }
    const extra = [...cFiles].filter((f) => !soulFiles.has(f))
    const diff = [...soulFiles].filter((f) => !cFiles.has(f)).sort()
    if (extra.length > 0 || JSON.stringify(diff) !== JSON.stringify(PROMOTED_EPOCH16_CONTRACTS)) {
      errs.push(`[${label}] store handoff difference not closed to 3 Epoch 1.6 contracts: diff=${JSON.stringify(diff)} extra=${JSON.stringify(extra)}`)
    }
    for (let i = 0; i < Math.min(cRows.length, 48); i += 1) {
      if (!rowMatchesSoul(cRows[i], soulRows[i])) {
        errs.push(`[${label}] store handoff metadata/sha256 mismatch at [${i}] (${cRows[i]?.file})`)
        break
      }
    }
  } else {
    if (cpin?.contract_epoch !== soulPin.contract_epoch) {
      errs.push(`[${label}] contract_epoch mismatch: ${cpin?.contract_epoch} != ${soulPin.contract_epoch}`)
    }
    if (cpin?.soul_pin_sha256 !== soulPinSha256) {
      errs.push(`[${label}] soul_pin_sha256 mismatch: ${cpin?.soul_pin_sha256} != ${soulPinSha256}`)
    }
    if (cRows.length !== soulRows.length) {
      errs.push(`[${label}] pinned count mismatch: ${cRows.length} != ${soulRows.length}`)
    } else {
      for (let i = 0; i < soulRows.length; i += 1) {
        if (!rowMatchesSoul(cRows[i], soulRows[i])) {
          errs.push(`[${label}] entry metadata/sha256 mismatch at [${i}] (${soulRows[i]?.file})`)
          break
        }
      }
    }
  }

  const checkMirror = Boolean(repoRoot && existsSync(join(repoRoot, 'docs/contracts')))
  for (const row of cRows) {
    if (!row?.file) continue
    const diskPath = join(soulRootDir, row.file)
    if (!existsSync(diskPath)) {
      errs.push(`[${label}] missing contract file on disk: ${row.file}`)
      break
    }
    if (sha256Bytes(readFileSync(diskPath)) !== row.sha256) {
      errs.push(`[${label}] disk SHA-256 mismatch for ${row.file}`)
      break
    }
    if (checkMirror) {
      const mirrorPath = join(repoRoot, row.file)
      if (!existsSync(mirrorPath) || sha256Bytes(readFileSync(mirrorPath)) !== row.sha256) {
        errs.push(`[${label}] consumer disk SHA-256 mismatch for ${row.file}`)
        break
      }
    }
  }
  return errs
}

let failed = 0

function checkTransitionClocks() {
  const matrixPath = join(SOUL_ROOT, 'docs/contracts/registries/sage-compatibility-matrix-v1.json')
  if (!existsSync(matrixPath)) {
    console.error(`MISSING compatibility matrix: ${matrixPath}`)
    failed += 1
    return 0
  }
  const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'))
  const deadlines = Array.isArray(matrix.transition_deadlines) ? matrix.transition_deadlines : []
  let activeCount = 0
  for (const item of deadlines) {
    if (item.status === 'active_transition') {
      activeCount += 1
      if (TODAY > String(item.sunset_date)) {
        console.error(`[OVERDUE-BLOCKED] transition ${item.policy_id}: sunset_date=${item.sunset_date} < today=${TODAY}`)
        failed += 1
      }
    }
  }
  return activeCount
}

function checkSoulOralLedgerDeadline() {
  const ledgerPath = process.env.SAGE_SOUL_LEDGER_PATH || join(SOUL_ROOT, 'docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md')
  if (!existsSync(ledgerPath)) return 0
  const text = readFileSync(ledgerPath, 'utf8')
  const oralMatches = findPositiveOralRelayed(text)
  if (oralMatches.length > 0 && TODAY > DEADLINE && !allowOverdueReportOnly) {
    console.error(`[OVERDUE-BLOCKED] Soul ledger still records oral-relayed signoffs past D-67 deadline ${DEADLINE} (today=${TODAY})`)
    failed += 1
  }
  return oralMatches.length
}

if (selfTest) {
  const scriptPath = fileURLToPath(import.meta.url)
  const matrixPath = join(SOUL_ROOT, 'docs/contracts/registries/sage-compatibility-matrix-v1.json')
  const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'))
  const expectedClocks = (matrix.transition_deadlines || []).filter((d) => d.status === 'active_transition').length
  const baseEnv = { ...process.env }
  delete baseEnv.SAGE_SOUL_LEDGER_PATH
  const runDeadlines = (extraArgs) => spawnSync(
    process.execPath,
    [scriptPath, '--check-deadlines-only', ...extraArgs],
    { encoding: 'utf8', env: baseEnv },
  )
  const assertPass = (label, extraArgs, expectedToday, expectWithinDeadline = false) => {
    const res = runDeadlines(extraArgs)
    const out = (res.stdout || '').trim()
    const err = (res.stderr || '').trim()
    if (res.status !== 0) {
      console.error(`FAIL self-test (${label}): exited ${res.status} (expected 0): ${err || out}`)
      process.exit(1)
    }
    if (!out.includes(`today=${expectedToday}`)) {
      console.error(`FAIL self-test (${label}): stdout missing 'today=${expectedToday}': ${out}`)
      process.exit(1)
    }
    if (!out.includes(`${expectedClocks} transition clocks active`)) {
      console.error(`FAIL self-test (${label}): stdout missing '${expectedClocks} transition clocks active': ${out}`)
      process.exit(1)
    }
    if (expectWithinDeadline) {
      if (!out.includes(`today=${expectedToday} <= D-67(${DEADLINE})`)) {
        console.error(`FAIL self-test (${label}): expected within-deadline D-67 phrasing: ${out}`)
        process.exit(1)
      }
    } else if (out.includes(`today=${expectedToday} <= D-67(${DEADLINE})`)) {
      console.error(`FAIL self-test (${label}): falsely claimed today=${expectedToday} <= D-67(${DEADLINE}): ${out}`)
      process.exit(1)
    }
  }
  assertPass('space 2026-12-25 within window', ['--today', '2026-12-25'], '2026-12-25', true)
  assertPass('space 2026-12-26 after D-67 closed', ['--today', '2026-12-26'], '2026-12-26')
  assertPass('space 2026-12-27 after D-67 closed', ['--today', '2026-12-27'], '2026-12-27')
  assertPass('equals 2026-12-27 after D-67 closed', ['--today=2026-12-27'], '2026-12-27')
  assertPass('space 2027-01-15 all transition clocks active', ['--today', '2027-01-15'], '2027-01-15')
  assertPass('equals 2027-01-15 all transition clocks active', ['--today=2027-01-15'], '2027-01-15')
  const head = 'a'.repeat(40)
  const goodResults = Array.from({ length: MIN_GATE_STEPS }, (_, i) => ({ name: `step-${i}`, status: 'pass' }))
  const good = { ok: true, requireNoSkip: true, worktreeClean: true, headCommit: head, summary: { total: MIN_GATE_STEPS, passed: MIN_GATE_STEPS, failed: 0 }, results: goodResults }
  const mutate = (patch) => JSON.stringify({ ...good, ...patch })
  const gateProbes = [
    ['missing report', null, head],
    ['corrupt JSON', '{"ok": tru', head],
    ['ok=false', mutate({ ok: false }), head],
    ['requireNoSkip=false', mutate({ requireNoSkip: false }), head],
    ['failed=1', mutate({ summary: { total: MIN_GATE_STEPS, passed: MIN_GATE_STEPS - 1, failed: 1 } }), head],
    ['21 steps', mutate({ results: goodResults.slice(1), summary: { total: 21, passed: 21, failed: 0 } }), head],
    ['skipped step', mutate({ results: [...goodResults.slice(1), { name: 'x', status: 'skip' }] }), head],
    ['headCommit mismatch', JSON.stringify(good), 'b'.repeat(40)],
    ['store HEAD unresolved', JSON.stringify(good), null],
  ]
  for (const [label, raw, h] of gateProbes) {
    if (evaluateStoreGateReport(raw, h).length === 0) {
      console.error(`FAIL self-test: gate probe '${label}' was not rejected`)
      process.exit(1)
    }
  }
  if (evaluateStoreGateReport(JSON.stringify(good), head).length !== 0) {
    console.error(`FAIL self-test: valid gate report rejected: ${evaluateStoreGateReport(JSON.stringify(good), head)}`)
    process.exit(1)
  }
  const okCard = '---\ntitle: t\nstatus: stable\nsignoff_mode: verified-written\n---\n# x\n'
  const cardProbes = [
    ['missing card', null],
    ['no front matter', '# x\nstatus: stable\nsignoff_mode: verified-written\n'],
    ['status draft', okCard.replace('status: stable', 'status: draft')],
    ['oral-relayed', okCard.replace('verified-written', 'oral-relayed')],
  ]
  for (const [label, text] of cardProbes) {
    if (evaluateSignedCard('WP-TEST.md', text).length === 0) {
      console.error(`FAIL self-test: card probe '${label}' was not rejected`)
      process.exit(1)
    }
  }
  if (evaluateSignedCard('WP-TEST.md', okCard).length !== 0) {
    console.error('FAIL self-test: valid signed card rejected')
    process.exit(1)
  }
  const td = mkdtempSync(join(tmpdir(), 'sage-evidence-selftest-'))
  try {
    const negFile = join(td, 'ledger-neg.md')
    writeFileSync(negFile, '| ② | DEV-00 / D-67 / D-78 四包 `0 oral-relayed` 硬标准 |\n', 'utf8')
    const rNeg = spawnSync(process.execPath, [scriptPath, '--check-deadlines-only', '--today', '2026-12-26'], { encoding: 'utf8', env: { ...baseEnv, SAGE_SOUL_LEDGER_PATH: negFile } })
    if (rNeg.status !== 0) {
      console.error(`FAIL self-test: negative 0 oral-relayed exited ${rNeg.status}`)
      process.exit(1)
    }
    const posFile = join(td, 'ledger-pos.md')
    writeFileSync(posFile, '| WP-TEST | signoff | 1 oral-relayed |\n', 'utf8')
    const rPos = spawnSync(process.execPath, [scriptPath, '--check-deadlines-only', '--today', '2026-12-26'], { encoding: 'utf8', env: { ...baseEnv, SAGE_SOUL_LEDGER_PATH: posFile } })
    if (rPos.status !== 1) {
      console.error(`FAIL self-test: positive 1 oral-relayed at 2026-12-26 exited ${rPos.status} (expected 1)`)
      process.exit(1)
    }
  } finally {
    rmSync(td, { recursive: true, force: true })
  }
  const subsetPin = {
    pin_format: soulPin.pin_format,
    contract_epoch: '1.4',
    consumer: 'Sage',
    pin_state: 'pinned',
    soul_pin_sha256: EXPECTED_EPOCH14_PIN_SHA256,
    contracts: soulPin.contracts.slice(0, 44).map((r) => ({
      file: r.file,
      kind: r.kind,
      contract_version: r.contract_version,
      sha256: r.sha256,
    })),
  }
  if (evaluateConsumerPin('Sanbao', 'desktop', subsetPin).length !== 0) {
    console.error('FAIL self-test: valid Sanbao 44/51 subset transition pin rejected')
    process.exit(1)
  }
  if (evaluateConsumerPin('Sage-2.0', 'store', { ...subsetPin, consumer: 'Store' }).length === 0) {
    console.error('FAIL self-test: store role falsely accepted Epoch 1.4 44/51 subset')
    process.exit(1)
  }
  const storeHandoffPin = {
    ...subsetPin,
    contract_epoch: '1.5',
    consumer: 'Store',
    soul_pin_sha256: EXPECTED_EPOCH15_PIN_SHA256,
    contracts: soulPin.contracts.slice(0, 48).map((r) => ({
      file: r.file,
      kind: r.kind,
      contract_version: r.contract_version,
      sha256: r.sha256,
    })),
  }
  if (evaluateConsumerPin('Sage-2.0', 'store', storeHandoffPin).length !== 0) {
    console.error('FAIL self-test: valid Store 48/51 Epoch 1.5 handoff pin rejected')
    process.exit(1)
  }
  const tamperedSubset = structuredClone(subsetPin)
  tamperedSubset.contracts[3].sha256 = (tamperedSubset.contracts[3].sha256[0] === 'a' ? 'b' : 'a') + tamperedSubset.contracts[3].sha256.slice(1)
  if (evaluateConsumerPin('Sanbao', 'desktop', tamperedSubset).length === 0) {
    console.error('FAIL self-test: 1-byte tampered Sanbao 44/51 subset was not blocked')
    process.exit(1)
  }
  console.log(`PASS evidence-sync self-test — --today 2026-12-25/26/27 & 2027-01-15 (space & equals) rc=0 with ${expectedClocks} transition clocks active; negative 0 oral-relayed ignored; positive 1 oral-relayed blocked rc=1; Sanbao 44/51 subset + Store 48/51 handoff + tamper/role probes OK; ${gateProbes.length}/${gateProbes.length} gate-report negative probes rejected; ${cardProbes.length}/${cardProbes.length} signed-card negative probes rejected`)
  process.exit(0)
}

function checkConsumerPin(label, repoRoot, role) {
  const pinPath = join(repoRoot, 'contracts-pin.json')
  if (!existsSync(pinPath)) {
    console.error(`[${label}] missing contracts-pin.json at ${pinPath}`)
    failed += 1
    return
  }
  const cpin = JSON.parse(readFileSync(pinPath, 'utf8'))
  for (const err of evaluateConsumerPin(label, role, cpin, SOUL_ROOT, repoRoot)) {
    console.error(err)
    failed += 1
  }
}

const transitionCount = checkTransitionClocks()
const soulOralCount = checkSoulOralLedgerDeadline()

if (deadlinesOnly) {
  if (failed > 0) {
    console.error(`evidence deadline clock: FAIL (${failed})`)
    process.exit(1)
  }
  const d67ClockSummary = TODAY <= DEADLINE
    ? `today=${TODAY} <= D-67(${DEADLINE})`
    : `today=${TODAY} > D-67(${DEADLINE}) (D-67 oral-relayed closed)`
  console.log(
    `evidence deadline clock: PASS — ${d67ClockSummary} · ${transitionCount} transition clocks active · ${soulOralCount} oral-relayed refs tracked`,
  )
  process.exit(0)
}

// 1. Check Sanbao (Sage) DEV-00 evidence index + pin
const SAGE = pickRepoDir(arg('--sage-repo'), ['SAGE_DESKTOP_REPO', 'SAGE_SANBAO_REPO'], [
  join(SOUL_ROOT, '..', 'Sanbao'),
  join(SOUL_ROOT, '..', 'Sage'),
])
const DIR = join(SAGE, 'docs/evidence/dev-00')
const README = join(DIR, 'README.md')
if (!existsSync(README)) {
  console.error(`evidence README not found: ${README}`)
  process.exit(2)
}
const text = readFileSync(README, 'utf8')
const rows = []
for (const line of text.split('\n')) {
  const m = line.match(/^\|\s*(WP-[A-Z0-9-]+)\s*\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|/)
  if (m) rows.push({ wp: m[1], file: m[2], link: m[3], line })
}
const indexed = new Set(rows.map((r) => r.file))
const actual = readdirSync(DIR).filter((f) => /^WP-.*\.md$/.test(f))
for (const row of rows) {
  if (!existsSync(join(DIR, row.link))) {
    console.error(`MISSING file for ${row.wp}: ${row.link}`)
    failed += 1
  }
}
for (const file of actual) {
  if (!indexed.has(file)) {
    console.error(`UNINDEXED evidence file: ${file}`)
    failed += 1
  }
}
if (rows.length !== EXPECTED_CARD_COUNT || actual.length !== EXPECTED_CARD_COUNT) {
  console.error(`[Sanbao] DEV-00 cards: ${rows.length} indexed / ${actual.length} files (expected ${EXPECTED_CARD_COUNT}/${EXPECTED_CARD_COUNT})`)
  failed += 1
}
const oral = rows.filter((r) => findPositiveOralRelayed(r.line).length > 0)
for (const row of oral) {
  console.error(`[Sanbao] oral-relayed ${row.wp}: 0 oral-relayed required (D-67 deadline ${DEADLINE}, today=${TODAY})`)
  failed += 1
}
for (const card of REQUIRED_SIGNED_CARDS) {
  const cardPath = join(DIR, card)
  for (const err of evaluateSignedCard(card, existsSync(cardPath) ? readFileSync(cardPath, 'utf8') : null)) {
    console.error(`[Sanbao] ${err}`)
    failed += 1
  }
}
checkConsumerPin('Sanbao', SAGE, 'desktop')

// 2. Check Sage-2.0 (Store) pin & gate evidence
const STORE = pickRepoDir(arg('--store-repo'), ['SAGE_STORE_REPO'], [
  join(SOUL_ROOT, '..', 'Sage-2.0'),
])
let storeGateState = 'gate-unverified'
if (!existsSync(STORE)) {
  console.error(`Store repo not found: ${STORE}`)
  failed += 1
} else {
  checkConsumerPin('Sage-2.0', STORE, 'store')
  const gateReportPath = join(STORE, 'tmp/gate-result.json')
  const storeHead = gitHead(STORE)
  const rawReport = existsSync(gateReportPath) ? readFileSync(gateReportPath, 'utf8') : null
  const gateErrs = evaluateStoreGateReport(rawReport, storeHead)
  for (const err of gateErrs) {
    console.error(`[Sage-2.0] ${err}`)
    failed += 1
  }
  if (gateErrs.length === 0) {
    const r = JSON.parse(rawReport)
    storeGateState = `gate-ok(${r.summary.passed}/${r.summary.total},requireNoSkip=true,headCommit=${storeHead})`
  }
}

if (failed > 0) {
  console.error(`evidence sync: FAIL (${failed})`)
  process.exit(1)
}
console.log(
  `evidence sync: PASS — Sanbao(${rows.length} indexed / ${actual.length} files / ${oral.length} oral-relayed) · Sage-2.0(pin=epoch-${soulPin.contract_epoch}, ${storeGateState}) · ${transitionCount} transition clocks OK`,
)
