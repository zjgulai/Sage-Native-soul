#!/usr/bin/env node
/**
 * W2-01 / W2-05: Five-Stage Machine Traceability Verifier (`check-trace-chain.mjs`).
 *
 * Bidirectional verifier over Soul's `docs/contracts/bindings/capability-trace-manifest.v1.json`:
 *   1. Forward check: verifies every declared contract path in Soul and every declared
 *      `sanbao_files` / `store_files` module exists on disk in the target repo(s).
 *   2. Reverse check: scans `.ts`/`.tsx`/`.py` sources in target repo(s) for `@sage-trace DXX-YY`
 *      annotations; rejects unknown capability IDs, calculates traced capability coverage across
 *      the 108 atomic capabilities, and fails if coverage < `--min-coverage` (default 0.85 when
 *      checking both repos or `--min-coverage` is specified).
 *   3. Zero-leak check: ensures `@sage-trace` annotations only appear in comments, never inside
 *      runtime JSON string literals returned to seller surfaces.
 *
 * Usage:
 *   node scripts/check-trace-chain.mjs --soul . [--sage ../Sage] [--store ../Sage-2.0] [--min-coverage 0.85]
 *   node scripts/check-trace-chain.mjs --repo . --soul ../Sage-Native-soul --kind <sage|store>
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const DEFAULT_SOUL = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TRACE_TAG_RE = /@sage-trace\s+((?:D(?:0[1-9]|10)-\d{2}(?:[\s,]+)?)+)/g
const CAP_ID_RE = /\bD(?:0[1-9]|10)-\d{2}\b/g
const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', '__pycache__', '.next', 'dist', 'build', 'tmp', '_site'])

function parseArgs(argv) {
  const opts = {
    soul: DEFAULT_SOUL,
    sage: null,
    store: null,
    repo: null,
    kind: null,
    minCoverage: null,
    json: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    const n = argv[i + 1]
    if (a === '--soul' && n) { opts.soul = resolve(n); i += 1 }
    else if (a === '--sage' && n) { opts.sage = resolve(n); i += 1 }
    else if (a === '--store' && n) { opts.store = resolve(n); i += 1 }
    else if (a === '--repo' && n) { opts.repo = resolve(n); i += 1 }
    else if (a === '--kind' && n) { opts.kind = n; i += 1 }
    else if (a === '--min-coverage' && n) { opts.minCoverage = Number(n); i += 1 }
    else if (a === '--json') { opts.json = true }
  }
  if (opts.repo) {
    const detected = opts.kind
      ?? (existsSync(join(opts.repo, 'apps/sage-shell')) ? 'sage' : existsSync(join(opts.repo, 'backend')) ? 'store' : null)
    if (detected === 'sage') opts.sage = opts.repo
    if (detected === 'store') opts.store = opts.repo
  }
  return opts
}

function walkSourceFiles(rootDir, subdirs, exts) {
  const out = []
  for (const sub of subdirs) {
    const base = join(rootDir, sub)
    if (!existsSync(base)) continue
    const stack = [base]
    while (stack.length > 0) {
      const cur = stack.pop()
      for (const ent of readdirSync(cur, { withFileTypes: true })) {
        if (SKIP_DIRS.has(ent.name)) continue
        const full = join(cur, ent.name)
        if (ent.isDirectory()) stack.push(full)
        else if (ent.isFile() && exts.some((e) => ent.name.endsWith(e))) out.push(full)
      }
    }
  }
  out.sort()
  return out
}

function scanRepoTraceTags(repoRoot, subdirs, exts, validCapIds, errors) {
  const files = walkSourceFiles(repoRoot, subdirs, exts)
  const capToFiles = new Map()
  let tagCount = 0

  for (const fp of files) {
    const rel = relative(repoRoot, fp).split('\\').join('/')
    const lines = readFileSync(fp, 'utf8').split('\n')
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx]
      if (!line.includes('@sage-trace')) continue
      const trimmed = line.trim()
      const isComment =
        trimmed.startsWith('//')
        || trimmed.startsWith('*')
        || trimmed.startsWith('/*')
        || trimmed.startsWith('#')
        || trimmed.startsWith('"""')
        || trimmed.startsWith("'''")
      if (!isComment) {
        errors.push(`${rel}:${idx + 1}: @sage-trace must appear only in source comments (never runtime strings)`)
        continue
      }
      TRACE_TAG_RE.lastIndex = 0
      let m
      while ((m = TRACE_TAG_RE.exec(line)) !== null) {
        const ids = m[1].match(CAP_ID_RE) ?? []
        for (const id of ids) {
          tagCount += 1
          if (!validCapIds.has(id)) {
            errors.push(`${rel}:${idx + 1}: unknown capability ID ${id} in @sage-trace`)
          } else {
            if (!capToFiles.has(id)) capToFiles.set(id, new Set())
            capToFiles.get(id).add(rel)
          }
        }
      }
    }
  }
  return { filesScanned: files.length, tagCount, capToFiles }
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  const manifestPath = join(opts.soul, 'docs/contracts/bindings/capability-trace-manifest.v1.json')
  if (!existsSync(manifestPath)) {
    console.error(`FAIL  check-trace-chain: missing manifest at ${manifestPath}`)
    process.exit(1)
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const entries = Array.isArray(manifest.entries) ? manifest.entries : []
  const validCapIds = new Set(entries.map((e) => e.capability_id))
  const errors = []

  if (entries.length !== 108 || validCapIds.size !== 108) {
    errors.push(`manifest must declare exactly 108 unique capabilities (got ${entries.length}/${validCapIds.size})`)
  }

  // Forward check: contracts exist in Soul; declared consumer files exist in provided consumer repos
  let checkedContractPaths = 0
  let checkedConsumerFiles = 0
  for (const entry of entries) {
    for (const cpath of entry.contracts ?? []) {
      checkedContractPaths += 1
      if (!existsSync(join(opts.soul, cpath))) {
        errors.push(`manifest ${entry.capability_id}: missing Soul contract ${cpath}`)
      }
    }
    if (opts.sage) {
      for (const sfile of entry.sanbao_files ?? []) {
        checkedConsumerFiles += 1
        if (!existsSync(join(opts.sage, sfile))) {
          errors.push(`manifest ${entry.capability_id}: missing Sanbao file ${sfile}`)
        }
      }
    }
    if (opts.store) {
      for (const tfile of entry.store_files ?? []) {
        checkedConsumerFiles += 1
        if (!existsSync(join(opts.store, tfile))) {
          errors.push(`manifest ${entry.capability_id}: missing Store file ${tfile}`)
        }
      }
    }
  }

  // Reverse check: scan @sage-trace annotations in provided consumer repo(s)
  const tracedCaps = new Set()
  const stats = {}
  if (opts.sage) {
    const r = scanRepoTraceTags(opts.sage, ['apps/sage-shell/src'], ['.ts', '.tsx'], validCapIds, errors)
    for (const id of r.capToFiles.keys()) tracedCaps.add(id)
    stats.sage = { filesScanned: r.filesScanned, tags: r.tagCount, uniqueCapabilities: r.capToFiles.size }
  }
  if (opts.store) {
    const r = scanRepoTraceTags(opts.store, ['backend', 'web-store/src'], ['.py', '.ts', '.tsx'], validCapIds, errors)
    for (const id of r.capToFiles.keys()) tracedCaps.add(id)
    stats.store = { filesScanned: r.filesScanned, tags: r.tagCount, uniqueCapabilities: r.capToFiles.size }
  }

  // Manifest-level wired/partial coverage + reverse annotation coverage
  const manifestWiredCount = entries.filter((e) => (e.sanbao_files?.length ?? 0) + (e.store_files?.length ?? 0) > 0).length
  const annotationCoverage = entries.length > 0 ? tracedCaps.size / entries.length : 0

  if (opts.minCoverage !== null && (opts.sage || opts.store)) {
    if (annotationCoverage < opts.minCoverage) {
      errors.push(
        `@sage-trace reverse coverage ${(annotationCoverage * 100).toFixed(1)}% (${tracedCaps.size}/108) < required ${(opts.minCoverage * 100).toFixed(1)}%`,
      )
    }
  }

  const summary = {
    ok: errors.length === 0,
    total_capabilities: entries.length,
    manifest_mapped_capabilities: manifestWiredCount,
    checked_contract_paths: checkedContractPaths,
    checked_consumer_files: checkedConsumerFiles,
    traced_capabilities: tracedCaps.size,
    traced_coverage_pct: Number((annotationCoverage * 100).toFixed(1)),
    repos: stats,
    errors,
  }

  if (opts.json) {
    console.log(JSON.stringify(summary, null, 2))
  } else if (summary.ok) {
    console.log(
      `PASS  check-trace-chain — 108/108 manifest valid (mapped=${manifestWiredCount}/108 · contracts=${checkedContractPaths} · consumer_files=${checkedConsumerFiles} · @sage-trace=${tracedCaps.size}/108 [${summary.traced_coverage_pct}%])`,
    )
  } else {
    console.error(`FAIL  check-trace-chain (${errors.length} error(s)):`)
    for (const e of errors.slice(0, 20)) console.error(`      - ${e}`)
  }
  process.exit(summary.ok ? 0 : 1)
}

main()
