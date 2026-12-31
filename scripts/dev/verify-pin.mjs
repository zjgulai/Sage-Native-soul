#!/usr/bin/env node
// Verify a contracts-pin.json against the local contract home (D-84 / D-86 #20 / W0-03a).
// Default consumer verification requires a reproducible pinned Git commit and exact disk hashes.
// Supports --consumer-role {store,desktop} so desktop/Sanbao may verify under the strict 6-assertion
// EPOCH14_SUBSET_TRANSITION_WINDOW (44/51) while store/Sage-2.0 verifies under Epoch 1.6 (51/51)
// or the strict EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51).
// Usage: node scripts/dev/verify-pin.mjs [<pin-file>] [soul-root] [--consumer-role {store,desktop}] [--worktree]
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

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

const rawArgs = process.argv.slice(2)
let worktreeOnly = false
let consumerRole = null
const positional = []
for (let i = 0; i < rawArgs.length; i += 1) {
  const tok = rawArgs[i]
  if (tok === '--worktree') {
    worktreeOnly = true
  } else if (tok === '--consumer-role') {
    consumerRole = rawArgs[++i] ?? ''
  } else if (tok.startsWith('--consumer-role=')) {
    consumerRole = tok.slice('--consumer-role='.length)
  } else if (tok.startsWith('--')) {
    console.error(`unknown option: ${tok}`)
    process.exit(2)
  } else {
    positional.push(tok)
  }
}
if (consumerRole !== null && consumerRole !== 'store' && consumerRole !== 'desktop') {
  console.error(`invalid --consumer-role: ${consumerRole} (expected store or desktop)`)
  process.exit(2)
}

const defaultSoulRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
function autoConsumerPin(role, baseSoulRoot) {
  const envKeys = role === 'desktop' ? ['SAGE_DESKTOP_REPO', 'SAGE_SANBAO_REPO'] : ['SAGE_STORE_REPO']
  for (const k of envKeys) {
    if (process.env[k]) return resolve(process.env[k], 'contracts-pin.json')
  }
  const cands = role === 'desktop'
    ? [resolve(baseSoulRoot, '..', 'Sanbao'), resolve(baseSoulRoot, '..', 'Sage')]
    : [resolve(baseSoulRoot, '..', 'Sage-2.0')]
  for (const c of cands) {
    if (existsSync(join(c, 'contracts-pin.json'))) return join(c, 'contracts-pin.json')
  }
  return join(cands[0], 'contracts-pin.json')
}

const soulRoot = resolve(positional[1] ?? defaultSoulRoot)
const pinPath = positional[0] ?? (consumerRole ? autoConsumerPin(consumerRole, soulRoot) : null)
if (!pinPath || positional.length > 2 || !existsSync(pinPath)) {
  console.error('usage: verify-pin.mjs [<contracts-pin.json>] [soul-root] [--consumer-role {store,desktop}] [--worktree]')
  process.exit(2)
}
if (worktreeOnly && (process.env.CI || process.env.GITHUB_ACTIONS)) {
  console.error('WORKTREE_MODE_FORBIDDEN_IN_CI: commit-reproducible verification is required')
  process.exit(1)
}

const resolvedPinPath = resolve(pinPath)
const consumerRoot = dirname(resolvedPinPath)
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
let transitionWindowMode = null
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
function git(gitArgs) {
  return spawnSync('git', ['-C', soulRoot, ...gitArgs], { maxBuffer: 32 * 1024 * 1024 })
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
function rowMatchesSoul(cRow, sRow) {
  if (!cRow || !sRow) return false
  for (const k of ['file', 'kind', 'contract_version', 'sha256']) {
    if (cRow[k] !== sRow[k]) return false
  }
  if (cRow.schema_ref !== undefined && cRow.schema_ref !== sRow.schema_ref) return false
  return true
}

// 1. Check every entry hash against files on disk in soulRoot (and consumerRoot mirror if present).
const seenFiles = new Set()
const checkConsumerMirror = isConsumerPin && existsSync(join(consumerRoot, 'docs/contracts'))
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
  if (checkConsumerMirror) {
    const mirrorTarget = resolve(consumerRoot, row.file)
    if (!existsSync(mirrorTarget)) fail(`MISSING_IN_CONSUMER_DISK ${row.file}`)
    else if (sha256(readFileSync(mirrorTarget)) !== row.sha256) fail(`CONSUMER_DISK_HASH_MISMATCH ${row.file}`)
  }
}

const soulFiles = new Set(soulContracts.map((r) => r.file))
const isDesktopEpoch14Candidate = isConsumerPin
  && consumerRole === 'desktop'
  && soulPin.contract_epoch === '1.6'
  && soulContracts.length === 51
  && pin.contract_epoch === '1.4'
const isStoreEpoch15HandoffCandidate = isConsumerPin
  && consumerRole === 'store'
  && soulPin.contract_epoch === '1.6'
  && soulContracts.length === 51
  && pin.contract_epoch === '1.5'

// 2. Enforce file-set & metadata equality (full 51/51, desktop 44/51 subset, or store 48/51 handoff).
if (isDesktopEpoch14Candidate) {
  if (pin.consumer && !['Sage', 'Sanbao', 'desktop'].includes(pin.consumer)) {
    fail(`DESKTOP_CONSUMER_IDENTITY_MISMATCH actual=${pin.consumer}`)
  }
  if (pinContracts.length !== 44 || seenFiles.size !== 44) {
    fail(`DESKTOP_SUBSET_COUNT_MISMATCH expected=44 actual=${pinContracts.length}`)
  }
  for (const cf of seenFiles) {
    if (!soulFiles.has(cf)) fail(`UNEXPECTED_IN_CONSUMER_PIN ${cf}`)
  }
  const diff = [...soulFiles].filter((f) => !seenFiles.has(f)).sort()
  if (JSON.stringify(diff) !== JSON.stringify(DESKTOP_EPOCH14_SUBSET_DIFF)) {
    fail(`DESKTOP_SUBSET_DIFF_NOT_CLOSED diff=${JSON.stringify(diff)}`)
  }
  for (let i = 0; i < Math.min(pinContracts.length, 44); i += 1) {
    if (!rowMatchesSoul(pinContracts[i], soulContracts[i])) {
      fail(`DESKTOP_SUBSET_METADATA_OR_HASH_MISMATCH index=${i} file=${pinContracts[i]?.file ?? '<none>'}`)
    }
  }
  if (pin.soul_pin_sha256 !== EXPECTED_EPOCH14_PIN_SHA256) {
    fail(`DESKTOP_EPOCH14_SOUL_PIN_SHA256_MISMATCH expected=${EXPECTED_EPOCH14_PIN_SHA256} actual=${String(pin.soul_pin_sha256 ?? '')}`)
  }
  if (failed === 0) transitionWindowMode = 'EPOCH14_SUBSET_TRANSITION_WINDOW'
} else if (isStoreEpoch15HandoffCandidate) {
  if (pin.consumer && !['Store', 'Sage-2.0', 'store'].includes(pin.consumer)) {
    fail(`STORE_CONSUMER_IDENTITY_MISMATCH actual=${pin.consumer}`)
  }
  if (pinContracts.length !== 48 || seenFiles.size !== 48) {
    fail(`STORE_HANDOFF_COUNT_MISMATCH expected=48 actual=${pinContracts.length}`)
  }
  for (const cf of seenFiles) {
    if (!soulFiles.has(cf)) fail(`UNEXPECTED_IN_CONSUMER_PIN ${cf}`)
  }
  const diff = [...soulFiles].filter((f) => !seenFiles.has(f)).sort()
  if (JSON.stringify(diff) !== JSON.stringify(PROMOTED_EPOCH16_CONTRACTS)) {
    fail(`STORE_HANDOFF_DIFF_NOT_CLOSED diff=${JSON.stringify(diff)}`)
  }
  for (let i = 0; i < Math.min(pinContracts.length, 48); i += 1) {
    if (!rowMatchesSoul(pinContracts[i], soulContracts[i])) {
      fail(`STORE_HANDOFF_METADATA_OR_HASH_MISMATCH index=${i} file=${pinContracts[i]?.file ?? '<none>'}`)
    }
  }
  if (pin.soul_pin_sha256 !== EXPECTED_EPOCH15_PIN_SHA256) {
    fail(`STORE_EPOCH15_SOUL_PIN_SHA256_MISMATCH expected=${EXPECTED_EPOCH15_PIN_SHA256} actual=${String(pin.soul_pin_sha256 ?? '')}`)
  }
  if (failed === 0) transitionWindowMode = 'EPOCH15_LOCKSTEP_HANDOFF_WINDOW'
} else {
  for (const sf of soulFiles) if (!seenFiles.has(sf)) fail(`MISSING_FROM_CONSUMER_PIN ${sf}`)
  for (const cf of seenFiles) if (!soulFiles.has(cf)) fail(`UNEXPECTED_IN_CONSUMER_PIN ${cf}`)
  if (isConsumerPin && pinContracts.length === soulContracts.length) {
    for (let i = 0; i < soulContracts.length; i += 1) {
      if (!rowMatchesSoul(pinContracts[i], soulContracts[i])) {
        fail(`CONSUMER_PIN_METADATA_OR_HASH_MISMATCH index=${i} file=${pinContracts[i]?.file ?? '<none>'}`)
      }
    }
  }
}

// 3. Consumer metadata & historical Git soul_commit reproducibility check.
if (isConsumerPin) {
  if (soulPin.pin_format && pin.pin_format !== soulPin.pin_format) {
    fail(`PIN_FORMAT_MISMATCH expected=${String(soulPin.pin_format)} actual=${String(pin.pin_format ?? '')}`)
  }
  if (!isDesktopEpoch14Candidate && !isStoreEpoch15HandoffCandidate) {
    if (soulPin.contract_epoch && pin.contract_epoch !== soulPin.contract_epoch) {
      fail(`CONTRACT_EPOCH_MISMATCH expected=${String(soulPin.contract_epoch)} actual=${String(pin.contract_epoch ?? '')}`)
    }
    if (typeof pin.soul_pin_sha256 !== 'string' || pin.soul_pin_sha256 !== actualSoulPinSha256) {
      fail(`SOUL_PIN_SHA256_MISMATCH expected=${actualSoulPinSha256} actual=${String(pin.soul_pin_sha256 ?? '')}`)
    }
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
const modePrefix = transitionWindowMode ? `${transitionWindowMode} · ` : ''
const scope = !isConsumerPin ? 'canonical worktree hashes'
  : commitVerified ? `${modePrefix}commit-reproducible ${pin.soul_commit.slice(0, 8)} + disk hashes`
  : `${modePrefix}WORKTREE_ONLY — commit reproducibility NOT verified; not release/CI acceptance`
console.log(`verify-pin: PASS — ${pinContracts.length}/${soulContracts.length} files (${scope})`)
