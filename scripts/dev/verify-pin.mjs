#!/usr/bin/env node
// Verify a contracts-pin.json against the local contract home (D-86 #20).
// Usage: node scripts/dev/verify-pin.mjs <pin-file> [soul-root]
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const pinPath = process.argv[2]
const soulRoot = resolve(process.argv[3] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../..'))
if (!pinPath || !existsSync(pinPath)) {
  console.error('usage: verify-pin.mjs <contracts-pin.json> [soul-root]')
  process.exit(2)
}
const pin = JSON.parse(readFileSync(pinPath, 'utf8'))
let failed = 0
for (const row of pin.contracts ?? []) {
  const target = resolve(soulRoot, row.file)
  if (!existsSync(target)) {
    console.error(`MISSING ${row.file}`)
    failed += 1
    continue
  }
  const actual = createHash('sha256').update(readFileSync(target)).digest('hex')
  if (actual !== row.sha256) {
    console.error(`HASH MISMATCH ${row.file}`)
    failed += 1
  }
}
if (pin.soul_commit === null || pin.soul_commit === undefined) {
  console.warn(`[verify-pin] ${pinPath}: soul_commit is not pinned (pin_state=${pin.pin_state ?? 'unknown'}); file hashes still checked`)
}
if (failed > 0) {
  console.error(`verify-pin: FAIL (${failed})`)
  process.exit(1)
}
console.log(`verify-pin: PASS — ${pin.contracts?.length ?? 0} files`)
