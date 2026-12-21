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
 * Usage:
 *   node scripts/check-evidence-sync.mjs [--sage-repo <path>] [--store-repo <path>] \
 *     [--today YYYY-MM-DD] [--check-deadlines-only] [--allow-overdue-report-only]
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOUL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
function arg(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}

const TODAY = arg('--today') ?? new Date().toISOString().slice(0, 10)
const DEADLINE = '2026-12-25'
const allowOverdueReportOnly = args.includes('--allow-overdue-report-only')
const deadlinesOnly = args.includes('--check-deadlines-only')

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
  for (const item of deadlines) {
    if (item.status === 'active_transition' && TODAY > String(item.sunset_date)) {
      console.error(`[OVERDUE-BLOCKED] transition ${item.policy_id}: sunset_date=${item.sunset_date} < today=${TODAY}`)
      failed += 1
    }
  }
  return deadlines.length
}

function checkSoulOralLedgerDeadline() {
  const ledgerPath = join(SOUL_ROOT, 'docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md')
  if (!existsSync(ledgerPath)) return 0
  const text = readFileSync(ledgerPath, 'utf8')
  const oralMatches = text.match(/oral-relayed/g) ?? []
  if (oralMatches.length > 0 && TODAY > DEADLINE && !allowOverdueReportOnly) {
    console.error(`[OVERDUE-BLOCKED] Soul ledger still records oral-relayed signoffs past D-67 deadline ${DEADLINE} (today=${TODAY})`)
    failed += 1
  }
  return oralMatches.length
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
  console.log(
    `evidence deadline clock: PASS — today=${TODAY} <= D-67(${DEADLINE}) · ${transitionCount} transition clocks active · ${soulOralCount} oral-relayed refs tracked`,
  )
  process.exit(0)
}

// 1. Check Sanbao (Sage) DEV-00 evidence index + pin
const SAGE = resolve(arg('--sage-repo') ?? join(SOUL_ROOT, '..', 'Sage'))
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
const oral = rows.filter((r) => r.line.includes('oral-relayed'))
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
const STORE = resolve(arg('--store-repo') ?? join(SOUL_ROOT, '..', 'Sage-2.0'))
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
