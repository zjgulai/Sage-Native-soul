/**
 * Wave-1 live anchor verification for `check-trace-chain.mjs --verify-live-anchors`.
 *
 * Honest scope: this proves that the anchors the manifest already declares are real on the
 * sibling checkouts' disks. It is NOT a Wave-4 coverage certificate; the default strict-dual
 * mode keeps the fail-closed 85% `wired` threshold.
 *   1) Three-repo 44/44 contract SHA-256 zero drift (Soul disk + HEAD, both consumer pins,
 *      reproducible consumer `soul_commit`).
 *   2) Every declared non-empty `symbols` / `test_files` / `gate_files` file exists on the
 *      sibling disk; declared names are AST declarations; test references are identifier hits.
 *   3) Sanbao `gate-ui-terminology.mjs` 24/24 rules, 24/24 blocked samples, 15/15 clean samples
 *      with zero false positives, plus the Cloud serializer 24/24 rule IDs.
 * Dependencies are injected by check-trace-chain.mjs to avoid a circular import.
 */
const EXPECTED_CONTRACTS = 44
const TRACE_STATES = ['wired', 'partial', 'gap', 'planned_wave4']
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function verifyContracts(o, d, fail) {
  const { result: pin, good } = d.inspectPin(o.soul)
  if (!pin.worktree_sha_matched || pin.verified !== EXPECTED_CONTRACTS) {
    fail(`soul: ${pin.verified}/${EXPECTED_CONTRACTS} pinned files match disk (${pin.mismatches.join(', ') || 'count'})`)
  }
  if (!pin.commit_reproducible) fail('soul: HEAD does not reproduce the canonical pin and all 44 blobs')
  const soulRows = new Map(JSON.parse(d.read(o.soul, d.PIN)).contracts.map(r => [r.file, r.sha256]))
  const counts = { soul: pin.verified }
  for (const [repo, root] of Object.entries(o.roots)) {
    const bytes = d.read(root, 'contracts-pin.json')
    const consumer = JSON.parse(bytes)
    const rows = Array.isArray(consumer.contracts) ? consumer.contracts : []
    const same = rows.filter(r => soulRows.get(r.file) === r.sha256).length
    if (rows.length !== EXPECTED_CONTRACTS || same !== EXPECTED_CONTRACTS || new Set(rows.map(r => r.file)).size !== rows.length) {
      fail(`${repo}: consumer pin rows ${same}/${rows.length} match Soul (expected ${EXPECTED_CONTRACTS}/${EXPECTED_CONTRACTS})`)
    }
    if (consumer.pin_state !== 'pinned' || consumer.soul_pin_sha256 !== pin.sha256 || consumer.contract_epoch !== pin.epoch
      || consumer.pin_format !== pin.format) fail(`${repo}: consumer pin header drift (state/epoch/format/soul_pin_sha256)`)
    const why = d.consumerPinReproducible(o.soul, consumer)
    if (why) fail(`${repo}: ${why}`)
    if (!d.git(root, 'show', 'HEAD:contracts-pin.json')?.equals(bytes)) fail(`${repo}: contracts-pin.json differs from its HEAD`)
    counts[repo] = same
  }
  return { pin, good, counts }
}

function verifyManifestAnchors(o, d, manifest, parsers, fail) {
  const tally = { files: 0, filesOk: 0, symbols: 0, symbolsOk: 0 }
  for (const e of manifest.entries) {
    const id = e.capability_id
    for (const a of [...e.symbols, ...e.gate_files, ...e.test_files]) {
      tally.files++
      const root = o.roots[a.repo]
      if (!root) { fail(`${id}: unknown repo ${a.repo}`); continue }
      let text, info
      try {
        text = d.read(root, a.file).toString('utf8')
        if (!text.trim()) throw new Error('empty file')
        info = parsers[a.repo](a.file)
        tally.filesOk++
      } catch (err) {
        fail(`${id}: ${a.repo}:${a.file}: ${err.message}`)
        continue
      }
      for (const name of a.names ?? a.symbols ?? []) {
        tally.symbols++
        if (info.declared.includes(name)) tally.symbolsOk++
        else fail(`${id}: ${a.repo}:${a.file}: missing declaration ${name}`)
      }
      for (const name of a.referenced_symbols ?? []) {
        tally.symbols++
        if (new RegExp(`(?<![\\w$])${escapeRe(name)}(?![\\w$])`).test(text)) tally.symbolsOk++
        else fail(`${id}: ${a.repo}:${a.file}: referenced symbol ${name} not found`)
      }
    }
  }
  return tally
}

export function verifyLiveAnchors(o, d) {
  const failures = [], lines = [], fail = m => failures.push(m)
  const report = { mode: 'live-anchors', ok: false, failures, lines,
    coverage: { evaluated: false, certified: false, total_capabilities: 108, wave4_threshold: 'tracked separately (default strict-dual)' } }
  try {
    for (const repo of ['sanbao', 'store']) if (!o.roots[repo]) fail(`live anchors require the ${repo} sibling checkout`)
    const { pin, good, counts } = verifyContracts(o, d, fail)
    lines.push(`① contracts SHA-256 zero drift: soul ${counts.soul}/44 · sanbao ${counts.sanbao ?? 0}/44 · store ${counts.store ?? 0}/44 · pin ${pin.sha256}`)
    const manifest = JSON.parse(d.read(o.soul, d.MANIFEST))
    d.validateManifest(manifest, JSON.parse(d.read(o.soul, d.SCHEMA)), good)
    const parsers = Object.fromEntries(Object.entries(o.roots).map(([repo, root]) => [repo, d.parser(repo, root)]))
    const t = verifyManifestAnchors(o, d, manifest, parsers, fail)
    if (t.files === 0) fail('manifest declares no live anchors')
    lines.push(`② manifest declared anchors on sibling disk: files ${t.filesOk}/${t.files} · symbols ${t.symbolsOk}/${t.symbols}`)
    const contexts = Object.fromEntries(Object.entries(o.roots).map(([repo, root]) => [repo, { root, parse: parsers[repo] }]))
    const r = d.inspectRules(o.soul, manifest, contexts)
    const cleanOk = 15 - r.clean
    if (r.desktop_static_rule_ids !== 24 || r.expected !== 24 || r.any !== 24 || r.clean !== 0 || r.missing.length) {
      fail(`D04-05 desktop gate: rules ${r.desktop_static_rule_ids}/24, blocked ${r.expected}/24, clean false-positives ${r.clean}/15`)
    }
    if (r.cloud_rule_ids !== 24) fail(`D04-05 cloud serializer: ${r.cloud_rule_ids}/24 rule IDs`)
    lines.push(`③ Sanbao gate-ui-terminology.mjs: rules ${r.desktop_static_rule_ids}/24 · blocked ${r.expected}/24 · clean ${cleanOk}/15 (0 false-positive drift) · cloud serializer ${r.cloud_rule_ids}/24`)
    const states = Object.fromEntries(TRACE_STATES.map(s => [s, manifest.entries.filter(e => e.trace_status === s).length]))
    lines.push(`Wave-1 trace_status baseline: wired=${states.wired}, partial=${states.partial}, gap=${states.gap}, planned_wave4=${states.planned_wave4} (Wave-4 85% threshold tracked separately)`)
    report.trace_status = states
    report.anchors = t
    report.contracts = counts
  } catch (err) { fail(err.message) }
  report.ok = !failures.length
  return report
}
