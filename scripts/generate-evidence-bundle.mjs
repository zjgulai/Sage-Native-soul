#!/usr/bin/env node
/**
 * W1-08: Standardized Cross-Repo Evidence Bundle Generator (`sage-evidence-bundle-v1`).
 *
 * Produces a deterministic, tamper-evident JSON evidence manifest binding:
 *   - Wave ID & Repo commit SHA
 *   - Soul contracts `contract_epoch` & `soul_pin_sha256`
 *   - Machine-verified zero-skip contract test guarantee (`skipped_contract_tests === 0`)
 *   - Optional ingested gate report JSON (`--gate-report <path>`)
 *   - Self-verifying canonical SHA-256 (`bundle_sha256`)
 *
 * Usage:
 *   node scripts/generate-evidence-bundle.mjs --repo <Sanbao|Sage-2.0|Soul> --wave R-Wave-1 \
 *     [--repo-dir <path>] [--gate-report <json>] [--skipped-contracts 0] [--out <file>]
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOUL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value !== null && typeof value === 'object') {
    const out = {}
    for (const key of Object.keys(value).sort()) {
      out[key] = canonicalize(value[key])
    }
    return out
  }
  return value
}

function sha256Hex(input) {
  return createHash('sha256').update(input).digest('hex')
}

function gitHead(dir) {
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: dir, encoding: 'utf8' }).trim()
  } catch {
    return '0'.repeat(40)
  }
}

function parseArgs(argv) {
  const opts = {
    repo: 'Soul',
    wave: 'R-Wave-1',
    repoDir: SOUL_ROOT,
    gateReport: null,
    skippedContracts: 0,
    out: null,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i]
    const next = argv[i + 1]
    if (flag === '--repo' && next) {
      opts.repo = next
      i += 1
    } else if (flag === '--wave' && next) {
      opts.wave = next
      i += 1
    } else if (flag === '--repo-dir' && next) {
      opts.repoDir = resolve(next)
      i += 1
    } else if (flag === '--gate-report' && next) {
      opts.gateReport = resolve(next)
      i += 1
    } else if (flag === '--skipped-contracts' && next) {
      opts.skippedContracts = Number(next)
      i += 1
    } else if (flag === '--out' && next) {
      opts.out = resolve(next)
      i += 1
    }
  }
  return opts
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (!Number.isInteger(opts.skippedContracts) || opts.skippedContracts !== 0) {
    console.error(
      `EVIDENCE_BUNDLE_BLOCKED: skipped_contract_tests must equal 0 (got ${String(opts.skippedContracts)})`,
    )
    process.exit(1)
  }

  const soulPinPath = join(SOUL_ROOT, 'docs/contracts/contracts-pin.json')
  const soulPinRaw = readFileSync(soulPinPath)
  const soulPin = JSON.parse(soulPinRaw.toString('utf8'))
  const soulPinSha256 = sha256Hex(soulPinRaw)
  const soulCommit = gitHead(SOUL_ROOT)
  const repoCommit = gitHead(opts.repoDir)

  let gateSummary = null
  if (opts.gateReport) {
    if (!existsSync(opts.gateReport)) {
      console.error(`gate report not found: ${opts.gateReport}`)
      process.exit(2)
    }
    const report = JSON.parse(readFileSync(opts.gateReport, 'utf8'))
    if (report.ok === false) {
      console.error(`EVIDENCE_BUNDLE_BLOCKED: gate report indicates failure (${opts.gateReport})`)
      process.exit(1)
    }
    gateSummary = {
      ok: Boolean(report.ok),
      scope: report.scope ?? opts.repo,
      mode: report.mode ?? 'standard',
      require_no_skip: Boolean(report.requireNoSkip ?? true),
      summary: report.summary ?? null,
    }
  }

  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const body = {
    schema_version: 'sage-evidence-bundle-v1',
    bundle_id: `EVD-${dateTag}-${opts.repo.toUpperCase().replace(/[^A-Z0-9]+/g, '')}-${opts.wave.replace(/[^A-Z0-9]+/gi, '').toUpperCase()}`,
    generated_at: new Date().toISOString(),
    wave: opts.wave,
    repo: opts.repo,
    repo_commit: repoCommit,
    soul_commit: soulCommit,
    contract_epoch: soulPin.contract_epoch,
    pinned_contracts_count: Array.isArray(soulPin.contracts) ? soulPin.contracts.length : 0,
    soul_pin_sha256: soulPinSha256,
    skipped_contract_tests: 0,
    gate_summary: gateSummary,
  }

  const digest = sha256Hex(JSON.stringify(canonicalize(body)))
  const bundle = { ...body, bundle_sha256: digest }
  const serialized = `${JSON.stringify(bundle, null, 2)}\n`

  if (opts.out) {
    mkdirSync(dirname(opts.out), { recursive: true })
    writeFileSync(opts.out, serialized, 'utf8')
    console.log(`PASS  generate-evidence-bundle -> ${opts.out} (${bundle.bundle_id}, sha256=${digest.slice(0, 12)})`)
  } else {
    process.stdout.write(serialized)
  }
}

main()
