#!/usr/bin/env node
// Verify a contracts-pin.json against the local contract home (D-86 #20 / W0-03a).
// Default consumer verification requires a reproducible pinned Git commit and exact disk hashes.
// Explicit --worktree is local-only and verifies disk hashes without claiming commit reproducibility.
// Usage: node scripts/dev/verify-pin.mjs <pin-file> [soul-root] [--worktree]
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const args = process.argv.slice(2)
const worktreeOnly = args.includes('--worktree')
const positional = args.filter((a) => a !== '--worktree')
const pinPath = positional[0]
const soulRoot = resolve(positional[1] ?? resolve(dirname(fileURLToPath(import.meta.url)), '../..'))
if (!pinPath || positional.length > 2 || !existsSync(pinPath)) {
  console.error('usage: verify-pin.mjs <contracts-pin.json> [soul-root] [--worktree]')
  process.exit(2)
}
if (worktreeOnly && (process.env.CI || process.env.GITHUB_ACTIONS)) {
  console.error('WORKTREE_MODE_FORBIDDEN_IN_CI: commit-reproducible verification is required')
  process.exit(1)
}

const resolvedPinPath = resolve(pinPath)
const soulPinPath = resolve(soulRoot, 'docs/contracts/contracts-pin.json')
if (!existsSync(soulPinPath)) {
  console.error(`SOUL_CONTRACTS_PIN_MISSING: ${soulPinPath}`)
  process.exit(2)
}

const pin = JSON.parse(readFileSync(resolvedPinPath, 'utf8'))
const soulPinRaw = readFileSync(soulPinPath)
const soulPin = JSON.parse(soulPinRaw.toString('utf8'))
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const actualSoulPinSha256 = sha256(soulPinRaw)
const isConsumerPin = resolvedPinPath !== soulPinPath
const SHA_RE = /^[0-9a-f]{40}$/
const CONTRACT_PATH_RE = /^docs\/contracts\//

let failed = 0
let commitVerified = false
const pinContracts = Array.isArray(pin.contracts) ? pin.contracts : []
const soulContracts = Array.isArray(soulPin.contracts) ? soulPin.contracts : []
function fail(message) {
  console.error(message)
  failed += 1
}
function validContractPath(file) {
  return typeof file === 'string' && CONTRACT_PATH_RE.test(file)
    && !file.split('/').some((part) => part === '..' || part === '.') && !file.includes('\\')
}
function git(args) {
  return spawnSync('git', ['-C', soulRoot, ...args], { maxBuffer: 32 * 1024 * 1024 })
}
function hasCommit(commit) {
  return typeof commit === 'string' && SHA_RE.test(commit)
    && git(['cat-file', '-e', `${commit}^{commit}`]).status === 0
}
function readCommitBlob(commit, file) {
  const result = git(['show', `${commit}:${file}`])
  if (result.status !== 0) {
    fail(`SOUL_COMMIT_BLOB_MISSING commit=${commit} file=${file}`)
    return null
  }
  return result.stdout
}

// 1. Check every entry hash against files in soulRoot.
const seenFiles = new Set()
for (const row of pinContracts) {
  if (!row || !validContractPath(row.file) || !/^[0-9a-f]{64}$/.test(String(row.sha256 ?? ''))) {
    fail('INVALID contract pin row (invalid file path or SHA-256)')
    continue
  }
  if (seenFiles.has(row.file)) fail(`DUPLICATE entry in pin: ${row.file}`)
  seenFiles.add(row.file)
  const target = resolve(soulRoot, row.file)
  if (!existsSync(target)) {
    fail(`MISSING ${row.file}`)
    continue
  }
  if (sha256(readFileSync(target)) !== row.sha256) fail(`HASH MISMATCH ${row.file}`)
}

// 2. Enforce exact file-set equality with Soul's canonical contracts-pin.json.
const soulFiles = new Set(soulContracts.map((r) => r.file))
for (const sf of soulFiles) if (!seenFiles.has(sf)) fail(`MISSING_FROM_CONSUMER_PIN ${sf}`)
for (const cf of seenFiles) if (!soulFiles.has(cf)) fail(`UNEXPECTED_IN_CONSUMER_PIN ${cf}`)

// 3. Consumer metadata must describe the exact disk pin and an honest source state.
if (isConsumerPin) {
  if (soulPin.pin_format && pin.pin_format !== soulPin.pin_format) {
    fail(`PIN_FORMAT_MISMATCH expected=${String(soulPin.pin_format)} actual=${String(pin.pin_format ?? '')}`)
  }
  if (soulPin.contract_epoch && pin.contract_epoch !== soulPin.contract_epoch) {
    fail(`CONTRACT_EPOCH_MISMATCH expected=${String(soulPin.contract_epoch)} actual=${String(pin.contract_epoch ?? '')}`)
  }
  if (typeof pin.soul_pin_sha256 !== 'string' || pin.soul_pin_sha256 !== actualSoulPinSha256) {
    fail(`SOUL_PIN_SHA256_MISMATCH expected=${actualSoulPinSha256} actual=${String(pin.soul_pin_sha256 ?? '')}`)
  }
  if (pin.pin_state === 'worktree_uncommitted') {
    if (pin.soul_commit !== null) fail('WORKTREE_SOUL_COMMIT_MUST_BE_NULL')
    if (!hasCommit(pin.soul_base_commit)) fail(`SOUL_BASE_COMMIT_INVALID ${String(pin.soul_base_commit ?? '')}`)
    if (!worktreeOnly) fail('SOUL_PIN_UNCOMMITTED: default verification requires pin_state=pinned and a reproducible commit')
  } else if (pin.pin_state === 'pinned') {
    if (Object.hasOwn(pin, 'soul_base_commit')) fail('PINNED_SOUL_BASE_COMMIT_FORBIDDEN')
    if (worktreeOnly) fail('WORKTREE_MODE_REQUIRES_UNCOMMITTED_STATE')
    if (!hasCommit(pin.soul_commit)) {
      fail(`SOUL_COMMIT_INVALID ${String(pin.soul_commit ?? '')}: expected an existing 40-char Git commit`)
    } else {
      // 4. Verify the commit's pin bytes, file set, and every pinned contract blob.
      const before = failed
      const commitPinRaw = readCommitBlob(pin.soul_commit, 'docs/contracts/contracts-pin.json')
      if (commitPinRaw) {
        if (sha256(commitPinRaw) !== pin.soul_pin_sha256) {
          fail(`SOUL_COMMIT_PIN_SHA256_MISMATCH commit=${pin.soul_commit} expected=${pin.soul_pin_sha256} actual=${sha256(commitPinRaw)}`)
        }
        let commitPin
        try { commitPin = JSON.parse(commitPinRaw.toString('utf8')) } catch { fail('SOUL_COMMIT_PIN_INVALID_JSON') }
        const commitRows = Array.isArray(commitPin?.contracts) ? commitPin.contracts : []
        const commitFiles = new Set(commitRows.map((r) => r.file))
        if (commitRows.length !== commitFiles.size || commitFiles.size !== seenFiles.size
            || [...seenFiles].some((file) => !commitFiles.has(file))) {
          fail(`SOUL_COMMIT_FILE_SET_MISMATCH commit=${pin.soul_commit}`)
        }
        for (const row of pinContracts) {
          if (!row || !validContractPath(row.file)) continue
          const blob = readCommitBlob(pin.soul_commit, row.file)
          if (blob && sha256(blob) !== row.sha256) fail(`SOUL_COMMIT_CONTRACT_HASH_MISMATCH ${row.file}`)
        }
      }
      commitVerified = failed === before
    }
  } else {
    fail(`PIN_STATE_INVALID ${String(pin.pin_state ?? '')}: expected pinned or worktree_uncommitted`)
  }
}

if (failed > 0) {
  console.error(`verify-pin: FAIL (${failed})`)
  process.exit(1)
}
const scope = !isConsumerPin ? 'canonical worktree hashes'
  : commitVerified ? `commit-reproducible ${pin.soul_commit.slice(0, 8)} + disk hashes`
  : 'WORKTREE_ONLY — commit reproducibility NOT verified; not release/CI acceptance'
console.log(`verify-pin: PASS — ${pinContracts.length}/${soulContracts.length} files (${scope})`)
