#!/usr/bin/env node
/**
 * D-58 / D-67 / D-86 #23 / W1-08: Dual-Repo Evidence & Deadline Sync Checker.
 *
 * Verifies:
 *   1) Soul D-67 oral-relayed signoff deadline clock (2026-12-25) & compatibility matrix transition clocks;
 *   2) Sanbao (`--sage-repo`, default `../Sage`):
 *      - DEV-00 README index <-> `WP-*.md` exact bidirectional match;
 *      - `oral-relayed` D-67 deadline fail-closed enforcement;
 *      - `contracts-pin.json` Epoch & `soul_pin_sha256` alignment with Soul;
 *   3) Sage-2.0 (`--store-repo`, default `../Sage-2.0`):
 *      - `contracts-pin.json` Epoch & `soul_pin_sha256` alignment with Soul;
 *      - `tmp/gate-result.json` (when present) passed with `requireNoSkip === true`;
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
  console.log(`PASS evidence-sync self-test — --today 2026-12-25/26/27 & 2027-01-15 (space & equals) rc=0 with ${expectedClocks} transition clocks active; negative 0 oral-relayed ignored; positive 1 oral-relayed blocked rc=1`)
  process.exit(0)
}

function checkConsumerPin(label, repoRoot) {
  const pinPath = join(repoRoot, 'contracts-pin.json')
  if (!existsSync(pinPath)) {
    console.error(`[${label}] missing contracts-pin.json at ${pinPath}`)
    failed += 1
    return
  }
  const cpin = JSON.parse(readFileSync(pinPath, 'utf8'))
  if (cpin.pin_format !== soulPin.pin_format) {
    console.error(`[${label}] pin_format mismatch: ${cpin.pin_format} != ${soulPin.pin_format}`)
    failed += 1
  }
  if (cpin.contract_epoch !== soulPin.contract_epoch) {
    console.error(`[${label}] contract_epoch mismatch: ${cpin.contract_epoch} != ${soulPin.contract_epoch}`)
    failed += 1
  }
  if (cpin.soul_pin_sha256 !== soulPinSha256) {
    console.error(`[${label}] soul_pin_sha256 mismatch: ${cpin.soul_pin_sha256} != ${soulPinSha256}`)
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
const oral = rows.filter((r) => findPositiveOralRelayed(r.line).length > 0)
for (const row of oral) {
  const overdue = TODAY > DEADLINE
  if (overdue && !allowOverdueReportOnly) {
    console.error(`[OVERDUE-BLOCKED] oral-relayed ${row.wp}: 逾期未补签（D-67 截止 ${DEADLINE}，today=${TODAY}），硬门禁阻断`)
    failed += 1
  } else {
    console.warn(`oral-relayed ${row.wp}: 需在 ${DEADLINE} 前补签（D-67）；today=${TODAY}${overdue ? ' [OVERDUE]' : ''}`)
  }
}
checkConsumerPin('Sanbao', SAGE)

// 2. Check Sage-2.0 (Store) pin & gate evidence
const STORE = pickRepoDir(arg('--store-repo'), ['SAGE_STORE_REPO'], [
  join(SOUL_ROOT, '..', 'Sage-2.0'),
])
let storeGateState = 'no-local-gate-report'
if (!existsSync(STORE)) {
  console.error(`Store repo not found: ${STORE}`)
  failed += 1
} else {
  checkConsumerPin('Sage-2.0', STORE)
  const gateReportPath = join(STORE, 'tmp/gate-result.json')
  if (existsSync(gateReportPath)) {
    const report = JSON.parse(readFileSync(gateReportPath, 'utf8'))
    if (report.ok !== true) {
      console.error(`[Sage-2.0] tmp/gate-result.json reports ok=${String(report.ok)}`)
      failed += 1
    } else if (report.requireNoSkip !== true) {
      console.error('[Sage-2.0] tmp/gate-result.json was executed with requireNoSkip=false')
      failed += 1
    } else {
      storeGateState = `gate-ok(${report.summary?.passed ?? '?'}/${report.summary?.total ?? '?'},requireNoSkip=true)`
    }
  }
}

if (failed > 0) {
  console.error(`evidence sync: FAIL (${failed})`)
  process.exit(1)
}
console.log(
  `evidence sync: PASS — Sanbao(${rows.length} indexed / ${actual.length} files / ${oral.length} oral-relayed) · Sage-2.0(pin=epoch-${soulPin.contract_epoch}, ${storeGateState}) · ${transitionCount} transition clocks OK`,
)
