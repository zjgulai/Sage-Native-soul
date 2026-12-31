#!/usr/bin/env node
/**
 * check-contracts.mjs — thin orchestrator for docs/contracts/ + docs/api/ verification.
 * Split under scripts/contracts/*.mjs (SOUL-15) so every verifier module stays < 650 lines
 * and has room for Epoch 1.4 additions.
 *
 * Usage:
 *   node scripts/check-contracts.mjs
 *   node scripts/check-contracts.mjs --self-test
 * Exit: 0 = all checks (and self-test probes when requested) passed; 1 = at least one failed.
 */
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { EPOCH_ALL_PINNED_FILES, EPOCH_ALL_SCHEMAS } from './contracts/epoch12-checks.mjs'
import {
  assert,
  canonicalJson,
  evaluateAccountContextCase,
  evaluateReplayGateSemanticViolation,
  localRefs,
  makeReadJson,
  runPythonJson,
  scanSellerText,
  sha256Hex,
} from './contracts/contract-helpers.mjs'
import { runSchemaBaselineChecks, runRegistryAndPinChecks } from './contracts/registry-schema-checks.mjs'
import { runRuntimeProtocolChecks } from './contracts/runtime-protocol-checks.mjs'
import { runEpoch14ContractChecks } from './contracts/epoch14-checks.mjs'
import { runEpoch15ContractChecks } from './contracts/epoch15-checks.mjs'
import { runEpoch16ContractChecks } from './contracts/epoch16-checks.mjs'
import { runSelfTestProbes } from './contracts/self-test-probes.mjs'

export {
  EPOCH_ALL_PINNED_FILES,
  EPOCH_ALL_SCHEMAS,
  assert,
  canonicalJson,
  evaluateAccountContextCase,
  evaluateReplayGateSemanticViolation,
  localRefs,
  scanSellerText,
  sha256Hex,
}

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = `${ROOT}/docs/contracts`
const SELF_TEST = process.argv.includes('--self-test')
const readJson = makeReadJson(DIR)
const failures = []

function check(label, fn) {
  try {
    const detail = fn()
    console.log(`  PASS  ${label}${detail ? ` (${detail})` : ''}`)
  } catch (err) {
    failures.push({ label, message: err?.message ?? String(err) })
    console.error(`  FAIL  ${label}\n        ${err?.message ?? String(err)}`)
  }
}

const ctx = {
  root: ROOT,
  dir: DIR,
  check,
  assert,
  readJson,
  runPythonJson,
  localRefs,
  canonicalJson,
  sha256Hex,
  evaluateAccountContextCase,
  evaluateReplayGateSemanticViolation,
  scanSellerText,
  ALL_PINNED_FILES: EPOCH_ALL_PINNED_FILES,
  ALL_SCHEMAS: EPOCH_ALL_SCHEMAS,
}

runSchemaBaselineChecks(ctx)
runRuntimeProtocolChecks(ctx)
runEpoch14ContractChecks(ctx)
runEpoch15ContractChecks(ctx)
runEpoch16ContractChecks(ctx)
runRegistryAndPinChecks(ctx)

if (SELF_TEST) {
  check('--self-test negative tamper probes (9 in-memory mutations must all be caught)', () => runSelfTestProbes(ctx))
}

console.log(failures.length === 0 ? `\ncontracts check${SELF_TEST ? ' (+ self-test)' : ''}: PASS` : `\ncontracts check: FAIL (${failures.length})`)
process.exit(failures.length === 0 ? 0 : 1)
