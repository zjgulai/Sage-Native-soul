#!/usr/bin/env node
/**
 * D-58 / D-86 #23: evidence index sync check.
 * Reads Sage DEV-00 README index and verifies:
 *   1) every linked WP-*.md exists;
 *   2) every WP-*.md file is indexed;
 *   3) oral-relayed signoffs are reported (D-67 deadline 2026-12-25).
 * Usage: node scripts/check-evidence-sync.mjs [--sage-repo <path>] [--today YYYY-MM-DD]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOUL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
function arg(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const SAGE = resolve(arg('--sage-repo') ?? join(SOUL_ROOT, '..', 'Sage'))
const TODAY = arg('--today') ?? new Date().toISOString().slice(0, 10)
const DIR = join(SAGE, 'docs/evidence/dev-00')
const README = join(DIR, 'README.md')
const DEADLINE = '2026-12-25'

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
let failed = 0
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
  console.warn(`oral-relayed ${row.wp}: 需在 ${DEADLINE} 前补签（D-67）；today=${TODAY}${TODAY > DEADLINE ? ' [OVERDUE]' : ''}`)
}
if (failed > 0) {
  console.error(`evidence sync: FAIL (${failed})`)
  process.exit(1)
}
console.log(`evidence sync: PASS — ${rows.length} indexed / ${actual.length} files / ${oral.length} oral-relayed`)
