#!/usr/bin/env node
/**
 * W2-05. Strict = both consumers, 108 IDs, minimum 85% by default.
 * Five independent checks: pinned contract, declared source symbol, direct
 * import + use in a test, comment annotation, EVD matching both Git heads.
 * --repo or --manifest-only is a scoped check, never a coverage certificate.
 * Requires Python 3 and the consumer's locked TypeScript install for TS/TSX.
 * Usage: node scripts/check-trace-chain.mjs --soul . --sage ../Sage --store ../Sage-2.0 --json
 *        node "$SOUL/scripts/check-trace-chain.mjs" --repo . --kind sage --soul "$SOUL"
 *        node scripts/check-trace-chain.mjs --manifest-only --json
 *        node scripts/check-trace-chain.mjs --self-test --json
 *        node scripts/check-trace-chain.mjs --verify-live-anchors   (Wave-1 anchor truth, not a coverage certificate)
 *        (strict dual mode auto-detects ../Sanbao or ../Sage and ../Sage-2.0; env override
 *         SAGE_DESKTOP_REPO / SAGE_STORE_REPO; CLI --sage / --store always wins)
 * Exit 0 = scoped checks pass, 1 = gate failed, 2 = invalid invocation.
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyLiveAnchors } from './trace-live-anchors.mjs'

const SELF = fileURLToPath(import.meta.url)
const PIN = 'docs/contracts/contracts-pin.json'
const MANIFEST = 'docs/contracts/bindings/capability-trace-manifest.v1.json'
const SCHEMA = 'docs/contracts/schemas/capability-trace-manifest-v1.schema.json'
const RULES = 'docs/contracts/sage-d04-05-seller-sanitization-v1.json'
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
const SYMBOL_NAME_RE = /^[A-Za-z_$][0-9A-Za-z_$]*$/
const TOTAL = 108
const MIN = 0.85
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const sameSet = (xs, ys) => xs.length === ys.length && new Set(xs).size === xs.length && xs.every(x => ys.includes(x))
const isCommit = s => /^[0-9a-f]{40}$/.test(s) && !/^0+$/.test(s)
const check = (condition, msg) => { if (!condition) throw new Error(msg) }
const domainSizes = [11, 9, 12, 13, 12, 11, 10, 11, 10, 9]
const pad = i => String(i + 1).padStart(2, '0')
const ids = domainSizes.flatMap((n, domain) => Array.from({ length: n }, (_, i) => `D${pad(domain)}-${pad(i)}`))

export function options(argv) {
  const o = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    check(/^--(?:json|self-test|manifest-only|verify-live-anchors|soul|repo|kind|sage|store|min-coverage)$/.test(arg), `unknown option ${arg}`)
    const key = arg.slice(2)
    check(!Object.hasOwn(o, key), `duplicate ${arg}`)
    if (['json','manifest-only','self-test','verify-live-anchors'].includes(key)) o[key] = true
    else {
      const value = argv[++i]
      check(value && !value.startsWith('--'), `missing value for ${arg}`)
      o[key] = value
    }
  }
  o.soul = realpathSync(o.soul ?? resolve(dirname(SELF), '..'))
  if (o['self-test']) {
    check(Object.keys(o).every(k => ['soul','json','self-test'].includes(k)), '--self-test only accepts --soul and --json')
    return { ...o, mode: 'self-test' }
  }
  const live = Boolean(o['verify-live-anchors'])
  check(!live || (!o['manifest-only'] && !o.repo && !o.kind && !o['min-coverage']), '--verify-live-anchors only accepts --soul, --sage, --store and --json')
  o.mode = live ? 'live-anchors' : o['manifest-only'] ? 'manifest-only' : o.repo ? 'single-repo' : 'strict-dual'
  o.roots = {}
  if (o.mode === 'strict-dual' || live) {
    const soulRoot = resolve(dirname(SELF), '..')
    const desktopCandidates = [resolve(soulRoot, '..', 'Sanbao'), resolve(soulRoot, '..', 'Sage')]
    const autoDesktop = desktopCandidates.find(c => existsSync(join(c, 'apps/sage-shell/src')) || existsSync(join(c, 'contracts-pin.json'))) || desktopCandidates[1]
    o.sage = o.sage ?? process.env.SAGE_DESKTOP_REPO ?? process.env.SAGE_SANBAO_REPO ?? autoDesktop
    o.store = o.store ?? process.env.SAGE_STORE_REPO ?? resolve(soulRoot, '..', 'Sage-2.0')
    check(o.sage && o.store && !o.kind, 'strict mode requires --sage and --store (or SAGE_DESKTOP_REPO / SAGE_STORE_REPO)')
    if (!live) {
      o.threshold = Number(o['min-coverage'] ?? MIN)
      check(o.threshold >= MIN && o.threshold <= 1, '--min-coverage must be in [0.85,1]')
    }
    o.roots = { sanbao: realpathSync(o.sage), store: realpathSync(o.store) }
  } else {
    check(!o.sage && !o.store && !o['min-coverage'], 'single-repo/manifest-only cannot set dual options')
    if (o.repo) {
      check(!o['manifest-only'], '--repo conflicts with --manifest-only')
      const kind = o.kind ?? (existsSync(join(o.repo, 'apps/sage-shell/src')) ? 'sage' : 'store')
      check(['sage','store'].includes(kind), 'invalid --kind')
      o.roots[kind === 'sage' ? 'sanbao' : 'store'] = realpathSync(o.repo)
    } else check(!o.kind, '--kind requires --repo')
  }
  for (const [repo, root] of Object.entries(o.roots)) {
    check(existsSync(join(root, repo === 'store' ? 'backend' : 'apps/sage-shell/src')), `wrong ${repo} root`)
  }
  return o
}

function validPath(file) {
  return typeof file === 'string' && !/[\\\x00]/.test(file) && !file.split('/').some(x => ['', '.', '..'].includes(x))
}
function read(root, file) {
  check(validPath(file), `invalid path ${file}`)
  let path = root
  for (const part of file.split('/')) {
    path = join(path, part)
    check(!lstatSync(path).isSymbolicLink(), `symlink not allowed: ${file}`)
  }
  check(lstatSync(path).isFile(), `not a regular file: ${file}`)
  return readFileSync(path)
}
function* walk(root, dir, match) {
  const path = join(root, dir)
  if (!existsSync(path)) return
  check(!lstatSync(path).isSymbolicLink(), `symlink: ${dir}`)
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (['.git','node_modules','.venv','__pycache__','.next'].includes(entry.name)) continue
    const file = `${dir}/${entry.name}`
    check(!entry.isSymbolicLink(), `symlink: ${file}`)
    if (entry.isDirectory()) yield* walk(root, file, match)
    else if (entry.isFile() && match.test(file)) yield file
  }
}
function git(root, ...args) {
  const p = spawnSync('git', ['-C', root, ...args], { maxBuffer: 32 * 1024 * 1024 })
  return p.status === 0 ? p.stdout : null
}
function head(root) {
  return git(root, 'rev-parse', 'HEAD')?.toString().trim() ?? null
}
// A consumer pin is reproducible when its soul_commit is an ancestor of Soul HEAD whose committed
// canonical pin hashes to the consumer's soul_pin_sha256 (the pin may outlive later doc-only commits).
export function consumerPinReproducible(soul, consumer) {
  const commit = String(consumer?.soul_commit ?? '')
  if (!isCommit(commit)) return `soul_commit ${commit || '<absent>'} is not a 40-hex commit`
  if (spawnSync('git', ['-C', soul, 'merge-base', '--is-ancestor', commit, 'HEAD']).status !== 0) {
    return `soul_commit ${commit} is not an ancestor of Soul HEAD`
  }
  const blob = git(soul, 'show', `${commit}:${PIN}`)
  if (!blob || sha(blob) !== consumer.soul_pin_sha256) return `soul_commit ${commit} does not reproduce soul_pin_sha256`
  return null
}
export function rowMatchesSoul(cRow, sRow) {
  if (!cRow || !sRow) return false
  for (const k of ['file', 'kind', 'contract_version', 'sha256']) if (cRow[k] !== sRow[k]) return false
  return cRow.schema_ref === undefined || cRow.schema_ref === sRow.schema_ref
}
export function verifyConsumerPinAlignment(repo, consumer, consumerRoot, soulRoot, soulRows, pin) {
  const rows = Array.isArray(consumer?.contracts) ? consumer.contracts : []
  const cFiles = new Set(rows.map(r => r?.file).filter(Boolean))
  if (consumer?.pin_state !== 'pinned' || consumer?.pin_format !== pin.format || cFiles.size !== rows.length) {
    return { ok: false, mode: 'INVALID_HEADER', reason: 'pin_state/pin_format/duplicate rows drift' }
  }
  const hasMirror = Boolean(consumerRoot && existsSync(join(consumerRoot, 'docs/contracts')))
  const checkDisk = () => rows.every(r => {
    try {
      if (sha(read(soulRoot, r.file)) !== r.sha256) return false
      return !hasMirror || sha(read(consumerRoot, r.file)) === r.sha256
    } catch { return false }
  })
  const soulFiles = new Set(soulRows.map(r => r.file))
  if (repo === 'sanbao' && pin.epoch === '1.6' && soulRows.length === 51 && consumer.contract_epoch === '1.4') {
    if (consumer.consumer && !['Sage', 'Sanbao', 'desktop'].includes(consumer.consumer)) {
      return { ok: false, mode: 'ROLE_MISMATCH', reason: `invalid desktop consumer=${consumer.consumer}` }
    }
    const diff = [...soulFiles].filter(f => !cFiles.has(f)).sort(), extra = [...cFiles].filter(f => !soulFiles.has(f))
    if (rows.length !== 44 || consumer.soul_pin_sha256 !== EXPECTED_EPOCH14_PIN_SHA256 || extra.length
      || JSON.stringify(diff) !== JSON.stringify(DESKTOP_EPOCH14_SUBSET_DIFF)
      || !rows.every((r, i) => rowMatchesSoul(r, soulRows[i])) || !checkDisk()) {
      return { ok: false, mode: 'SUBSET_DRIFT', reason: 'Sanbao 44/51 Epoch 1.4 subset or disk hash drift' }
    }
    return { ok: true, mode: 'EPOCH14_SUBSET_TRANSITION_WINDOW', matched: 44 }
  }
  if (repo === 'store' && pin.epoch === '1.6' && soulRows.length === 51 && consumer.contract_epoch === '1.5') {
    if (consumer.consumer && !['Store', 'Sage-2.0', 'store'].includes(consumer.consumer)) {
      return { ok: false, mode: 'ROLE_MISMATCH', reason: `invalid store consumer=${consumer.consumer}` }
    }
    const diff = [...soulFiles].filter(f => !cFiles.has(f)).sort(), extra = [...cFiles].filter(f => !soulFiles.has(f))
    if (rows.length !== 48 || consumer.soul_pin_sha256 !== EXPECTED_EPOCH15_PIN_SHA256 || extra.length
      || JSON.stringify(diff) !== JSON.stringify(PROMOTED_EPOCH16_CONTRACTS)
      || !rows.every((r, i) => rowMatchesSoul(r, soulRows[i])) || !checkDisk()) {
      return { ok: false, mode: 'HANDOFF_DRIFT', reason: 'Store 48/51 Epoch 1.5 handoff or disk hash drift' }
    }
    return { ok: true, mode: 'EPOCH15_LOCKSTEP_HANDOFF_WINDOW', matched: 48 }
  }
  if (consumer.contract_epoch !== pin.epoch || consumer.soul_pin_sha256 !== pin.sha256
    || rows.length !== soulRows.length || !rows.every((r, i) => rowMatchesSoul(r, soulRows[i])) || !checkDisk()) {
    return { ok: false, mode: 'FULL_DRIFT', reason: `consumer pin drift vs Soul ${pin.epoch} (${soulRows.length})` }
  }
  return { ok: true, mode: 'EPOCH16_FULL', matched: rows.length }
}
export function inspectPin(root) {
  const raw = read(root, PIN), pin = JSON.parse(raw)
  const { contracts: rows } = pin
  check(pin.pin_format === 'sage-contracts-pin-v1.1' && pin.contract_epoch === '1.6', 'wrong pin format or epoch')
  const files = [...walk(root, 'docs/contracts', /[.]json$/)].filter(f => f !== PIN)
  files.push('docs/contracts/desktop-identity-provisioning-v1.md', 'docs/contracts/desktop-identity-provisioning-v2.md')
  check(rows.length === 51 && sameSet(rows.map(x => x.file), files), 'pin must match actual 49 JSON + 2 provisioning MD')
  check(rows.find(x => x.file.endsWith('/sage-desktop-bearer-v1.schema.json'))?.contract_version === '1.2', 'wrong bearer version')
  for (const file of [MANIFEST, SCHEMA]) check(rows.find(x => x.file === file)?.contract_version === '1.4', `not pinned: ${file}`)
  for (const file of PROMOTED_EPOCH15_SCHEMAS) check(rows.find(x => x.file === file)?.contract_version === '1.5', `not pinned v1.5: ${file}`)
  for (const file of PROMOTED_EPOCH16_CONTRACTS) check(rows.find(x => x.file === file)?.contract_version === '2.0', `not pinned v2.0: ${file}`)
  const disk = [], committed = [], good = new Set(), commit = head(root)
  const blob = git(root, 'show', `HEAD:${PIN}`)
  for (const row of rows) {
    check(row.kind && row.contract_version && /^[a-f0-9]{64}$/.test(row.sha256), `invalid pin row ${row.file}`)
    if (sha(read(root, row.file)) === row.sha256) good.add(row.file)
    else disk.push(row.file)
    const bytes = git(root, 'show', `HEAD:${row.file}`)
    if (!bytes || sha(bytes) !== row.sha256) committed.push({ file: row.file, reason: bytes ? 'hash' : 'missing' })
  }
  return { good, rows, result: { sha256: sha(raw), format: pin.pin_format, epoch: pin.contract_epoch,
    contracts_count: rows.length, worktree_sha_matched: !disk.length, verified: good.size, mismatches: disk,
    head: commit, head_pin_sha256: blob && sha(blob), head_pin_count: blob && JSON.parse(blob).contracts?.length,
    commit_reproducible: Boolean(isCommit(commit) && blob?.equals(raw) && !committed.length), commit_mismatches: committed } }
}

// Supported constraints of this pinned schema. Unknown/new keywords need a checker update.
function validate(node, value, schema, path = 'manifest') {
  const assert = ok => check(ok, `schema mismatch: ${path}`)
  if (node.$ref) return validate(schema.$defs[node.$ref.split('/').at(-1)], value, schema, path)
  if (node.enum) assert(node.enum.includes(value))
  if ('const' in node) assert(node.const === value)
  if (node.type === 'array') {
    assert(Array.isArray(value) && value.length >= (node.minItems ?? 0) && value.length <= (node.maxItems ?? Infinity))
    if (node.uniqueItems) assert(new Set(value).size === value.length)
    value.forEach((item, i) => validate(node.items, item, schema, `${path}[${i}]`))
  } else if (node.type === 'object') {
    assert(value && typeof value === 'object' && !Array.isArray(value))
    for (const key of node.required ?? []) assert(Object.hasOwn(value, key))
    for (const [key, item] of Object.entries(value)) {
      if (node.properties && Object.hasOwn(node.properties, key)) validate(node.properties[key], item, schema, `${path}.${key}`)
      else assert(node.additionalProperties !== false)
    }
  } else if (node.type === 'string') {
    assert(typeof value === 'string' && value.length >= (node.minLength ?? 0))
    if (node.pattern) assert(new RegExp(node.pattern).test(value))
  }
}
export function validateManifest(data, schema, pinned) {
  validate(schema, data, schema)
  for (const [name, key] of [['SymbolAnchor','names'],['TestAnchor','referenced_symbols']]) {
    check(schema.$defs?.[name]?.properties?.[key]?.items?.pattern === SYMBOL_NAME_RE.source, `incompatible trace schema: missing or invalid ${name}.${key} pattern`)
  }
  check(data.total_capabilities === TOTAL && sameSet(data.entries.map(e => e.capability_id), ids), 'expected 108 distinct official IDs')
  for (const e of data.entries) {
    const id = e.capability_id, state = e.trace_status
    check(id.startsWith(`${e.domain}-`) && e.impl_gap_note.trim(), `${id}: domain or note`)
    const all = [...e.symbols, ...e.test_files, ...e.gate_files, ...e.evidence_anchors]
    const key = { wired: 'IMPL-FULL', partial: 'IMPL-PART', gap: 'SPEC-ONLY', planned_wave4: 'SPEC-ONLY' }[state]
    check(e.evidence_status === key || state === 'gap' && e.evidence_status === 'GAP', `${id}: evidence status`)
    if (state === 'wired' || state === 'partial') check(e.symbols.length && e.test_files.length, `${id}: empty mapping`)
    else check(!all.length && !e.contracts.length, `${id}: gap has anchors`)
    for (const c of e.contracts) check(pinned.has(c) && ![MANIFEST, SCHEMA].includes(c), `${id}: invalid contract ${c}`)
    for (const repo of ['sanbao','store']) {
      const src = e.symbols.filter(s => s.repo === repo)
      check(sameSet(src.map(s => s.file), e[`${repo}_files`]), `${id}: ${repo} source index`)
      const names = src.flatMap(s => s.names)
      check(new Set(names).size === names.length, `${id}: ambiguous symbols`)
      for (const t of e.test_files.filter(t => t.repo === repo)) {
        check(t.referenced_symbols.every(n => names.includes(n)), `${id}: undeclared test reference`)
        check(repo === 'sanbao' ? /^apps\/sage-shell\/test\/.+\.spec\.tsx?$/.test(t.file) : /^(backend|tests|web-store\/tests)\/.+(?:_tests\.py|\.spec\.tsx?)$/.test(t.file), `${id}: test path ${t.file}`)
      }
      for (const s of src) check(repo === 'sanbao' ? /^apps\/sage-shell\/src\/.+\.tsx?$/.test(s.file)
        : /^(backend\/.+\.py|web-store\/src\/.+\.tsx?)$/.test(s.file) && !s.file.endsWith('_tests.py'), `${id}: source path ${s.file}`)
    }
    const seen = new Set()
    for (const a of all) {
      check(validPath(a.file) && !seen.has(`${a.repo}:${a.file}`), `${id}: unsafe or repeated path ${a.file}`)
      check(e.symbols.some(s => s.repo === a.repo), `${id}: orphan repo ${a.repo}`)
      seen.add(`${a.repo}:${a.file}`)
      for (const name of a.names ?? a.symbols ?? a.referenced_symbols ?? []) check(SYMBOL_NAME_RE.test(name), `${id}: invalid symbol ${name}`)
    }
  }
}

// Never import application modules. Inspect Python statements using the stdlib parser.
const PYTHON = String.raw`
import ast, io, json, sys, tokenize
text = sys.stdin.read()
tree = ast.parse(text)
declared, imports, used, all_used, comments, rules = [], [], set(), set(), [], []
for node in tree.body:
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
        declared.append(node.name)
    if isinstance(node, (ast.Assign, ast.AnnAssign)) and node.value is not None:
        for target in node.targets if isinstance(node, ast.Assign) else [node.target]:
            if isinstance(target, ast.Name):
                declared.append(target.id)
                if target.id == 'D04_05_SELLER_SANITIZATION_RULES':
                    rules = [item.elts[0].value for item in node.value.elts]
# Only imports in the file scope form cross-module evidence. Evaluate uses in
# test functions, excluding parameters and local bindings shadowing an import.
for node in tree.body:
    if isinstance(node, ast.ImportFrom):
        for x in node.names:
            imports.append([node.level, node.module or '', x.name, x.asname or x.name])
    if isinstance(node, ast.Import):
        for x in node.names:
            imports.append([0, x.name, '*', x.asname or x.name])
class References(ast.NodeVisitor):
    blocked = set()
    in_test = False
    def visit_FunctionDef(self, node):
        prior, active = self.blocked, self.in_test
        self.in_test = active or getattr(node, 'name', '').startswith('test_')
        params = node.args
        args = [*params.posonlyargs, *params.args, *params.kwonlyargs, params.vararg, params.kwarg]
        local = {a.arg for a in args if a}
        # Conservative when a local store appears in a nested scope.
        for part in ast.walk(node):
            if isinstance(part, ast.Name) and isinstance(part.ctx, (ast.Store, ast.Del)):
                local.add(part.id)
            if isinstance(part, ast.alias):
                local.add(part.asname or part.name.split('.')[0])
        self.blocked = prior | local
        self.generic_visit(node)
        self.blocked, self.in_test = prior, active
    visit_AsyncFunctionDef = visit_Lambda = visit_FunctionDef
    def visit_Name(self, node):
        if isinstance(node.ctx, ast.Load) and node.id not in self.blocked:
            all_used.add(node.id)
            if self.in_test:
                used.add(node.id)
    def visit_Attribute(self, node):
        name = ast.unparse(node)
        if isinstance(node.ctx, ast.Load) and name.split('.')[0] not in self.blocked:
            all_used.add(name)
            if self.in_test:
                used.add(name)
        self.generic_visit(node)
References().visit(tree)
body = tree.body[1:] if ast.get_docstring(tree, clean=False) is not None else tree.body
first = body[0].lineno if body else float('inf')
for token in tokenize.generate_tokens(io.StringIO(text).readline):
    if token.type == tokenize.COMMENT and token.start[0] < first and not token.line[:token.start[1]].strip():
        comments.append([token.start[0], token.string])
print(json.dumps(dict(declared=declared, imports=imports, used=list(used), all_used=list(all_used), comments=comments, rules=rules)))
`
export function parsePython(file, text) {
  const p = spawnSync('python3', ['-I', '-c', PYTHON], { input: text, encoding: 'utf8' })
  check(p.status === 0, `${file}: Python AST: ${p.error ?? p.stderr}`)
  const info = JSON.parse(p.stdout)
  const extract = used => {
    const refs = []
    for (const [level, module, name, local] of info.imports) {
      const base = level ? posix.join(posix.dirname(file), '../'.repeat(level - 1)) : ''
      const path = posix.join(base, module.replaceAll('.', '/'))
      if (name !== '*' && used.includes(local)) refs.push(`${path}.py:${name}`)
      for (const use of used.filter(u => u.startsWith(`${local}.`))) {
        const target = name === '*' ? path : posix.join(path, name)
        refs.push(`${target}.py:${use.slice(local.length + 1)}`)
      }
    }
    return refs
  }
  info.refs = extract(info.used)
  info.weak_refs = extract(info.all_used)
  delete info.all_used
  return info
}
export function resolveRelativeImport(root, file, spec) {
  check(validPath(file) && /^\.\.?\//.test(spec) && !/[\\\x00]/.test(spec), `invalid relative import ${spec}`)
  const path = posix.join(posix.dirname(file), spec).replace(/\.js$/, '')
  check(validPath(path), `import escapes repository: ${spec}`)
  let current = root
  for (const part of path.split('/')) {
    current = join(current, part)
    const stat = lstatSync(current, { throwIfNoEntry: false })
    if (!stat) break
    check(!stat.isSymbolicLink(), `symlink in import: ${spec}`)
  }
  return path
}
export function parseTS(ts, file, text) {
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  check(!tree.parseDiagnostics.length, `${file}: invalid TypeScript syntax`)
  const declared = [], refs = [], weak_refs = [], comments = []
  const bindings = new Map(), helpers = new Map(), tests = new Set()
  // Bind a single in-memory file; never ask TypeScript to resolve dependencies.
  const opts = { noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.Latest }
  const host = { ...ts.createCompilerHost(opts), getCurrentDirectory: () => '/',
    getSourceFile: f => f === file ? tree : undefined, fileExists: f => f === file,
    readFile: f => f === file ? text : undefined, directoryExists: () => false, getDirectories: () => [] }
  const checker = ts.createProgram([file], opts, host).getTypeChecker()
  for (const n of tree.statements) {
    if (n.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isVariableStatement(n)) {
        for (const d of n.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) declared.push(d.name.text)
      } else if (n.name && (ts.isFunctionDeclaration(n) && n.body || ts.isClassDeclaration(n) || ts.isTypeAliasDeclaration(n)
        || ts.isInterfaceDeclaration(n) || ts.isEnumDeclaration(n))) declared.push(n.name.text)
    }
    if (ts.isImportDeclaration(n)) {
      const spec = n.moduleSpecifier.text, named = n.importClause?.namedBindings
      if (!named || !ts.isNamedImports(named)) continue
      const path = spec.startsWith('.') ? resolveRelativeImport(ts.repoRoot, file, spec) : null
      for (const element of named.elements) {
        const symbol = checker.getSymbolAtLocation(element.name), name = (element.propertyName ?? element.name).text
        if (!symbol) continue
        if (path) bindings.set(symbol, [path, name])
        if (['vitest','node:test','@jest/globals'].includes(spec) && ['test','it'].includes(name)) tests.add(symbol)
      }
    }
  }
  // Resolve reachable fixtures declared inside describe callbacks as well as at module scope.
  // Symbol identity keeps shadowed locals separate; only following test callbacks makes them direct.
  const indexHelpers = n => {
    if (ts.isImportDeclaration(n)) return
    if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)
      || ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isEnumDeclaration(n))
      && n.name && ts.isIdentifier(n.name)) {
      const symbol = checker.getSymbolAtLocation(n.name)
      if (symbol) helpers.set(symbol, n)
    }
    ts.forEachChild(n, indexHelpers)
  }
  indexHelpers(tree)
  // Follow only actual test callbacks and transitively referenced local fixtures/helpers.
  // Top-level uses and unreachable helpers are weak references, never direct proof.
  const used = new Set(), allUsed = new Set(), visited = new Set()
  const symbolOf = n => {
    if (!ts.isIdentifier(n) || ts.isPropertyAccessExpression(n.parent) && n.parent.name === n
      || ts.isPropertyAssignment(n.parent) && n.parent.name === n) return null
    return ts.isShorthandPropertyAssignment(n.parent)
      ? checker.getShorthandAssignmentValueSymbol(n.parent) : checker.getSymbolAtLocation(n)
  }
  const follow = n => {
    if (visited.has(n)) return
    visited.add(n)
    const symbol = symbolOf(n)
    if (symbol) {
      used.add(symbol)
      if (helpers.has(symbol)) follow(helpers.get(symbol))
    }
    ts.forEachChild(n, follow)
  }
  const isTest = callee => {
    if (ts.isCallExpression(callee)) return ts.isPropertyAccessExpression(callee.expression)
      && callee.expression.name.text === 'each' && isTest(callee.expression.expression)
    if (ts.isPropertyAccessExpression(callee)) return ['only','concurrent','sequential'].includes(callee.name.text) && isTest(callee.expression)
    if (!ts.isIdentifier(callee)) return false
    const symbol = checker.getSymbolAtLocation(callee)
    return symbol ? tests.has(symbol) : ['test','it'].includes(callee.text)
  }
  const visit = n => {
    if (ts.isImportDeclaration(n)) return
    const symbol = symbolOf(n)
    if (symbol) allUsed.add(symbol)
    if (ts.isCallExpression(n) && isTest(n.expression)) {
      for (const arg of n.arguments.slice(1)) {
        if (ts.isArrowFunction(arg) || ts.isFunctionExpression(arg) || ts.isIdentifier(arg)) follow(arg)
      }
    }
    ts.forEachChild(n, visit)
  }
  if (bindings.size) visit(tree)
  for (const [local, [path, name]] of bindings) if (allUsed.has(local)) {
    for (const ext of ['', '.ts', '.tsx']) {
      const stat = lstatSync(join(ts.repoRoot, path + ext), { throwIfNoEntry: false })
      check(!stat?.isSymbolicLink(), `symlink in import: ${path}${ext}`)
      if (stat?.isFile()) {
        weak_refs.push(`${path}${ext}:${name}`)
        if (used.has(local)) refs.push(`${path}${ext}:${name}`)
        break
      }
    }
  }
  // Only file-header comments can certify a source; strings are never comments.
  for (const c of ts.getLeadingCommentRanges(text, 0) ?? []) {
    const line = tree.getLineAndCharacterOfPosition(c.pos).line + 1
    text.slice(c.pos, c.end).split('\n').forEach((s, i) => comments.push([line + i, s]))
  }
  return { declared, refs, weak_refs, comments }
}
export function parser(repo, root) {
  const cache = new Map()
  let ts
  return file => {
    if (cache.has(file)) return cache.get(file)
    const text = read(root, file).toString('utf8')
    if (!file.endsWith('.py') && !ts) {
      const packageFile = join(root, repo === 'sanbao' ? 'apps/sage-shell' : 'web-store', 'package.json')
      const compiler = createRequire(packageFile)('typescript')
      ts = Object.assign(Object.create(compiler), { repoRoot: root })
    }
    const result = file.endsWith('.py') ? parsePython(file, text) : parseTS(ts, file, text)
    cache.set(file, result)
    return result
  }
}

const TAG = /@sage-(?:trace|test)/g
export function annotations(text, comments, file, repo, entries) {
  const valid = new Set(), found = []
  for (const [line, comment] of comments) {
    if (!comment.match(TAG)) continue
    const m = comment.match(/^\s*(?:\/\/|\/\*+|\*|#)\s*@sage-(trace|test)\s+((?:D[0-9]{2}-[0-9]{2})(?:[\s,]+D[0-9]{2}-[0-9]{2})*)\s*(?:\*\/)?\s*$/)
    check(m, `${file}:${line}: malformed trace comment`)
    for (const id of m[2].split(/[\s,]+/)) {
      const e = entries.find(x => x.capability_id === id)
      const anchors = m[1] === 'trace' ? e?.symbols : e?.test_files
      check(anchors?.some(a => a.repo === repo && a.file === file), `${file}:${line}: unknown or unbound ${id}`)
      const key = `${m[1]}:${id}`
      check(!valid.has(key), `${file}:${line}: duplicate ${id}`)
      valid.add(key)
    }
    found.push(line)
  }
  check((text.match(TAG) ?? []).length === found.length, `${file}: trace tag outside allowed comments (possible leak)`)
  return valid
}
export function scan(repo, root, parse, entries, fail) {
  const src = repo === 'sanbao' ? ['apps/sage-shell/src', 'apps/sage-shell/test'] : ['backend','web-store/src','web-store/tests','tests']
  const generated = repo === 'sanbao' ? ['apps/sage-shell/dist','apps/sage-shell/lib'] : ['web-store/out','web-store/out-internal','dist']
  const tags = new Map(), stats = { source_files: 0, generated_files: 0, bindings: 0, errors: 0 }
  for (const dir of [...src, ...generated]) {
    const built = generated.includes(dir)
    const pattern = built ? /\.(?:[cm]?js|json|html)$/ : /\.(?:tsx?|[cm]?js|jsx|py|json)$/
    for (const file of walk(root, dir, pattern)) {
      stats[built ? 'generated_files' : 'source_files']++
      const text = read(root, file).toString('utf8')
      if (!text.match(TAG)) continue
      try {
        check(!built && !file.endsWith('.json'), `${file}: tag leaked to generated code or JSON`)
        const keys = annotations(text, parse(file).comments, file, repo, entries)
        stats.bindings += keys.size
        tags.set(file, keys)
      } catch (error) { stats.errors++; fail(error.message) }
    }
  }
  return { tags, stats }
}

function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])]))
  return v
}
const slug = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '')
export function verifyEvidence(bundle, anchor, pin, commit, consumerPin = null, transitionMode = null) {
  const { bundle_sha256: digest, ...body } = bundle
  check(digest === sha(JSON.stringify(canonical(body))), 'bundle_sha256 mismatch')
  const date = new Date(body.generated_at).toISOString().slice(0,10).replaceAll('-', '')
  const repo = slug(body.repo)
  check((anchor.repo === 'sanbao' ? ['SANBAO'] : ['SAGE20','STORE']).includes(repo), 'wrong EVD repo')
  check(body.schema_version === 'sage-evidence-bundle-v1' && slug(body.wave) && body.bundle_id === anchor.bundle_id
    && body.bundle_id === `EVD-${date}-${repo}-${slug(body.wave)}`, 'wrong EVD identity')
  const sanbaoSubsetEvd = anchor.repo === 'sanbao' && transitionMode === 'EPOCH14_SUBSET_TRANSITION_WINDOW' && consumerPin
    && body.soul_commit === consumerPin.soul_commit && body.contract_epoch === '1.4'
    && body.soul_pin_sha256 === EXPECTED_EPOCH14_PIN_SHA256 && body.pinned_contracts_count === 44
  const storeHandoffEvd = anchor.repo === 'store' && transitionMode === 'EPOCH15_LOCKSTEP_HANDOFF_WINDOW' && consumerPin
    && body.soul_commit === consumerPin.soul_commit && body.contract_epoch === '1.5'
    && body.soul_pin_sha256 === EXPECTED_EPOCH15_PIN_SHA256 && body.pinned_contracts_count === 48
  if (sanbaoSubsetEvd || storeHandoffEvd) {
    check(isCommit(commit) && isCommit(body.soul_commit) && body.repo_commit === commit, 'EVD commit mismatch')
  } else {
    check(isCommit(commit) && isCommit(pin.head) && body.repo_commit === commit && body.soul_commit === pin.head, 'EVD commit mismatch')
    check(body.contract_epoch === pin.epoch && body.soul_pin_sha256 === pin.sha256 && body.pinned_contracts_count === pin.contracts_count, 'EVD pin mismatch')
  }
  check(body.skipped_contract_tests === 0 && body.gate_summary?.ok === true && body.gate_summary.require_no_skip === true, 'EVD failed or skipped tests')
}

export function evaluate(e, contexts, pin, pinned, fail) {
  const id = e.capability_id
  const stages = { contract: e.contracts.length > 0 && e.contracts.every(c => pinned.has(c)),
    source_symbol: true, direct_test: true, annotation: true, evidence: true }
  const sources = e.symbols.filter(a => contexts[a.repo])
  if (!sources.length) return null
  const attempt = (stage, a, fn) => {
    try { fn() } catch (err) {
      stages[stage] = false
      fail(`${id}/${stage}: ${a.repo}:${a.file}: ${err.message}`)
    }
  }
  const tested = new Set(), proved = new Set()
  for (const a of [...sources, ...e.gate_files.filter(a => contexts[a.repo])]) {
    const ctx = contexts[a.repo]
    attempt('source_symbol', a, () => {
      const info = ctx.parse(a.file)
      for (const name of a.names ?? a.symbols) check(info.declared.includes(name), `missing declaration ${name}`)
    })
    if (a.names && !ctx.tags.get(a.file)?.has(`trace:${id}`)) stages.annotation = false
  }
  for (const a of e.test_files.filter(a => contexts[a.repo])) {
    const ctx = contexts[a.repo]
    const direct = a.strength === 'direct'
    if (direct && !ctx.tags.get(a.file)?.has(`test:${id}`)) stages.annotation = false
    attempt('direct_test', a, () => {
      const info = ctx.parse(a.file)
      for (const name of a.referenced_symbols) {
        const source = sources.find(s => s.repo === a.repo && s.names.includes(name))
        const refs = direct ? info.refs : (info.weak_refs ?? info.refs)
        check(source && refs.includes(`${source.file}:${name}`), `missing import + use of ${name} from ${source?.file}`)
        if (direct) tested.add(`${a.repo}:${name}`)
      }
    })
  }
  for (const a of e.evidence_anchors.filter(a => contexts[a.repo])) {
    const ctx = contexts[a.repo]
    attempt('evidence', a, () => {
      verifyEvidence(JSON.parse(read(ctx.root, a.file)), a, pin, ctx.head, ctx.consumerPin, ctx.transitionMode)
      for (const anchor of [...sources, ...e.test_files, ...e.gate_files].filter(s => s.repo === a.repo)) {
        if (ctx.verifyCommitted) ctx.verifyCommitted(anchor.file)
      }
      proved.add(a.repo)
    })
  }
  for (const s of sources) {
    if (!proved.has(s.repo)) stages.evidence = false
    for (const n of s.names) if (!tested.has(`${s.repo}:${n}`)) stages.direct_test = false
  }
  if (e.test_files.some(a => a.strength === 'direct' && contexts[a.repo]) && !stages.direct_test) fail(`${id}: direct tests do not cover all mapped symbols`)
  const complete = Object.values(stages).every(Boolean)
  if (e.trace_status === 'wired' && !complete) fail(`${id}: wired declaration lacks five-stage proof`)
  return { capability_id: id, stages, mapped: complete && e.trace_status === 'wired' && sources.length === e.symbols.length }
}

export function inspectRules(soul, manifest, contexts) {
  const info = manifest.d04_05_rule_coverage, spec = JSON.parse(read(soul, RULES))
  const ids = spec.rules.map(r => r.rule_id)
  const e = manifest.entries.find(e => e.capability_id === 'D04-05')
  check(info.ruleset_contract === RULES && e.contracts.includes(RULES) && e.contracts.includes(RULES.replace('.json','.schema.json'))
    && info.ruleset_contract_version === spec.contract_version && info.contract_rule_count === ids.length
    && ids.length === 24 && spec.blocked_samples.length === 24 && spec.clean_samples.length === 15, 'invalid D04-05 rule metadata')
  const observed = { contract_count: ids.length }
  if (contexts.store) {
    const a = info.cloud_serializer
    const rules = contexts.store.parse(a.file).rules
    check(sameSet(rules, ids) && a.rule_count === rules.length && a.hard_strip_rule_count === 23, 'D04-05 Cloud ID drift')
    observed.cloud_rule_ids = rules.length
  }
  if (contexts.sanbao) {
    const a = info.desktop_static_gate
    const gate = read(contexts.sanbao.root, a.file).toString('utf8')
    const rules = parseGateRules(gate)
    const sampleText = sample => typeof sample.sample_text === 'string' ? sample.sample_text
      : Array.isArray(sample.sample_segments) && sample.sample_segments.every(part => typeof part === 'string') ? sample.sample_segments.join('')
        : (() => { throw new Error('D04-05 sample must contain sample_text or string sample_segments') })()
    const matches = sample => rules.filter(([, rx]) => rx.test(sampleText(sample))).map(([id]) => id)
    const expected = spec.blocked_samples.filter(s => s.expected_rule_ids.every(id => matches(s).includes(id))).length
    const any = spec.blocked_samples.filter(s => matches(s).length).length
    const clean = spec.clean_samples.filter(s => matches(s).length).length
    const missing = ids.filter(id => !rules.some(([r]) => r === id))
    const flags = {}
    for (const [,rx] of rules) flags[rx.flags] = (flags[rx.flags] ?? 0) + 1
    check(rules.length === a.rule_count && sameSet(missing, a.missing_rule_ids) && `${expected}/24` === a.blocked_expected_matches
      && `${any}/24` === a.blocked_any_matches && `${clean}/15` === a.clean_matches
      && JSON.stringify(canonical(flags)) === JSON.stringify(canonical(a.regex_flags)), 'D04-05 desktop gate drift; update static baseline independently of runtime proof')
    check(info.desktop_runtime_full_24_coverage === true && info.build_residue_excluded.includes('seller-sanitization-pipeline.ts') && info.build_residue_excluded.includes('seller-sanitization-pipeline.js'), 'invalid desktop runtime coverage claim')
    check(/^\d{4}-\d{2}-\d{2}$/.test(a.snapshot_date) && isCommit(a.snapshot_source_commit), 'invalid D04-05 desktop gate snapshot anchor')
    Object.assign(observed, { desktop_static_rule_ids: rules.length, expected, any, clean, flags, missing, desktop_runtime_full_24_coverage: true })
  }
  return observed
}

export function parseGateRules(gate) {
  return [...gate.matchAll(/\{ id: '(RULE-[A-Z0-9-]+)',(?: severity: '(?:hard_block|ui_warning)',)? pattern: \/(.+?)\/([iu]+) \}/g)]
    .map(m => [m[1], new RegExp(m[2], m[3])])
}

export function selfTest(root) {
  const probes = []
  function rejects(name, expected, exercise) {
    let actual = 'unexpected success', ok = false
    try { exercise() } catch (err) { actual = err.message; ok = expected.test(actual) }
    probes.push({ name, ok, expected: expected.source, actual })
  }
  const invalidManifest = mutate => () => {
    const data = JSON.parse(read(root, MANIFEST))
    const pinned = new Set(JSON.parse(read(root, PIN)).contracts.map(c => c.file))
    const schema = JSON.parse(read(root, SCHEMA))
    validateManifest(data, schema, pinned)
    mutate(data)
    validateManifest(data, schema, pinned)
  }
  rejects('no-worktree', /unknown option --worktree/, () => options(['--worktree']))
  rejects('no-threshold-downgrade', /must be in/, () => options(['--sage',root,'--store',root,'--min-coverage','0.84']))
  rejects('no-mixed-mode', /only accepts/, () => options(['--self-test','--manifest-only']))
  rejects('no-live-anchor-downgrade', /only accepts/, () => options(['--verify-live-anchors','--min-coverage','0.9']))
  // Positive parser probe expressed as a rejection: only a correct 2-rule parse raises the sentinel.
  rejects('severity-gate-rules', /parsed 2\/2 gate rules/, () => {
    const r = parseGateRules("{ id: 'RULE-A', severity: 'hard_block', pattern: /\\bX\\b/u },\n{ id: 'RULE-B', pattern: /y/iu }")
    check(r.length !== 2, 'parsed 2/2 gate rules')
    throw new Error(`gate parser drift: parsed ${r.length}/2 rules`)
  })
  rejects('consumer-pin-unreproducible', /not a 40-hex commit|not an ancestor/, () => {
    const why = consumerPinReproducible(root, { soul_commit: 'f'.repeat(40), soul_pin_sha256: 'x' })
    check(!why, why)
  })
  rejects('wrong-denominator', /schema mismatch: manifest.total_capabilities/, invalidManifest(d => { d.total_capabilities = 107 }))
  rejects('duplicate-id', /108 distinct/, invalidManifest(d => { d.entries[1].capability_id = d.entries[0].capability_id }))
  rejects('empty-mapping', /empty mapping/, invalidManifest(d => {
    Object.assign(d.entries[0], { trace_status: 'partial', evidence_status: 'IMPL-PART', symbols: [] })
  }))
  rejects('unbound-tag', /unknown or unbound/, () => annotations('# @sage-trace D99-99', [[1, '# @sage-trace D99-99']], 'x.py','store',[]))
  rejects('leaked-tag', /outside allowed comments/, () => annotations('"@sage-trace D01-01"', [], 'x.py','store',[]))
  rejects('outside-import', /escapes repository/, () => resolveRelativeImport(root, 'src/x.ts', '../../other'))
  rejects('altered-evd', /bundle_sha256 mismatch/, () => verifyEvidence({ bundle_sha256: 'invalid' }, {}, {}, null))
  rejects('shadowed-python-import', /no unshadowed use/, () => {
    const py = parsePython('backend/example_tests.py', 'from backend.example import value\ndef test_value(value):\n    return value()\n')
    check(py.refs.includes('backend/example.py:value'), 'no unshadowed use')
  })
  rejects('sanbao-subset-role-and-tamper-guard', /subset guard verified/, () => {
    const { rows, result: p } = inspectPin(root)
    const sub = { pin_format: p.format, contract_epoch: '1.4', consumer: 'Sage', pin_state: 'pinned',
      soul_pin_sha256: EXPECTED_EPOCH14_PIN_SHA256,
      contracts: rows.slice(0, 44).map(r => ({ file: r.file, kind: r.kind, contract_version: r.contract_version, sha256: r.sha256 })) }
    check(verifyConsumerPinAlignment('sanbao', sub, null, root, rows, p).mode === 'EPOCH14_SUBSET_TRANSITION_WINDOW', 'sanbao subset rejected')
    check(!verifyConsumerPinAlignment('store', { ...sub, consumer: 'Store' }, null, root, rows, p).ok, 'store role leaked subset')
    const stHandoff = { ...sub, contract_epoch: '1.5', consumer: 'Store', soul_pin_sha256: EXPECTED_EPOCH15_PIN_SHA256,
      contracts: rows.slice(0, 48).map(r => ({ file: r.file, kind: r.kind, contract_version: r.contract_version, sha256: r.sha256 })) }
    check(verifyConsumerPinAlignment('store', stHandoff, null, root, rows, p).mode === 'EPOCH15_LOCKSTEP_HANDOFF_WINDOW', 'store handoff rejected')
    check(!verifyConsumerPinAlignment('sanbao', { ...stHandoff, consumer: 'Sage' }, null, root, rows, p).ok, 'sanbao leaked store handoff')
    const bad = structuredClone(sub)
    bad.contracts[0].sha256 = (bad.contracts[0].sha256[0] === 'a' ? 'b' : 'a') + bad.contracts[0].sha256.slice(1)
    check(!verifyConsumerPinAlignment('sanbao', bad, null, root, rows, p).ok, '1-byte tamper leaked')
    throw new Error('subset guard verified')
  })
  const failures = probes.filter(p => !p.ok).map(p => `${p.name}: ${p.actual}`)
  return { mode: 'self-test', ok: !failures.length, synthetic: true, executed: probes.length,
    passed: probes.length - failures.length, failed: failures.length, probes, failures,
    coverage: { evaluated: false, certified: false } }
}

export function run(o) {
  if (o.mode === 'self-test') return selfTest(o.soul)
  if (o.mode === 'live-anchors') {
    return verifyLiveAnchors(o, { inspectPin, read, git, parser, validateManifest, inspectRules, consumerPinReproducible, verifyConsumerPinAlignment, PIN, MANIFEST, SCHEMA })
  }
  const failures = [], fail = message => failures.push(message)
  const strict = o.mode === 'strict-dual'
  const report = { mode: o.mode, ok: false, pin: null, manifest: null, repos: {}, failures,
    coverage: { evaluated: false, certified: false, total_capabilities: TOTAL, threshold: o.threshold ?? null } }
  try {
    const { result: pin, good, rows: soulRows } = inspectPin(o.soul)
    report.pin = pin
    if (!pin.worktree_sha_matched) fail('canonical worktree pin hash mismatch')
    if (!pin.commit_reproducible) fail('Soul HEAD does not reproduce the canonical pin and all 51 blobs')
    const raw = read(o.soul, MANIFEST), manifest = JSON.parse(raw)
    report.baselines = {
      canonical_worktree: { pin_sha256: pin.sha256, verified: pin.verified, matched: pin.worktree_sha_matched },
      candidate: { pin_sha256: pin.sha256, manifest_sha256: sha(raw), schema_sha256: sha(read(o.soul, SCHEMA)) },
      head_commit: { commit: pin.head, pin_sha256: pin.head_pin_sha256, contracts: pin.head_pin_count, reproducible: pin.commit_reproducible }
    }
    validateManifest(manifest, JSON.parse(read(o.soul, SCHEMA)), good)
    report.manifest = { sha256: sha(raw), entries: manifest.entries.length, structural_ok: true }
    const contexts = {}
    for (const [repo, root] of Object.entries(o.roots)) {
      const parse = parser(repo, root), commit = head(root)
      const { stats, tags } = scan(repo, root, parse, manifest.entries, fail)
      const verifyCommitted = file => check(git(root, 'show', `HEAD:${file}`)?.equals(read(root, file)), `uncommitted proof input: ${file}`)
      const consumerBytes = read(root, 'contracts-pin.json'), consumer = JSON.parse(consumerBytes)
      const align = verifyConsumerPinAlignment(repo, consumer, root, o.soul, soulRows, pin)
      contexts[repo] = { parse, tags, root, head: commit, verifyCommitted, consumerPin: consumer, transitionMode: align.mode }
      report.repos[repo] = { head: commit, annotation_scan: stats }
      if (!isCommit(commit)) fail(`${repo} HEAD not resolved`)
      report.repos[repo].consumer_pin = { sha256: sha(consumerBytes), pin_state: consumer.pin_state,
        soul_commit: consumer.soul_commit, soul_pin_sha256: consumer.soul_pin_sha256,
        contract_epoch: consumer.contract_epoch, contracts: consumer.contracts?.length,
        transition_mode: align.mode,
        committed: Boolean(git(root, 'show', 'HEAD:contracts-pin.json')?.equals(consumerBytes)) }
      if (!report.repos[repo].consumer_pin.committed || consumerPinReproducible(o.soul, consumer) || !align.ok) {
        fail(`${repo}: consumer pin does not match Soul HEAD (${align.reason ?? 'uncommitted or unreproducible'})`)
      }
    }
    const candidates = manifest.entries.map(e => evaluate(e, contexts, pin, good, fail)).filter(Boolean)
    report.candidates = candidates
    if (strict) {
      const n = candidates.filter(c => c.mapped).length
      const ratio = n / TOTAL, threshold_met = ratio >= o.threshold
      const stage_counts = {}
      for (const stage of ['contract','source_symbol','direct_test','annotation','evidence']) {
        stage_counts[stage] = candidates.filter(c => c.stages[stage]).length
      }
      Object.assign(report.coverage, { evaluated: true, stage_counts, five_stage_mapped: n,
        strict_coverage_pct: Number((ratio * 100).toFixed(2)), threshold_met })
      if (!threshold_met) fail(`strict coverage ${n}/${TOTAL} (${(100 * ratio).toFixed(1)}%) < ${100 * o.threshold}%`)
    }
    report.d04_05 = inspectRules(o.soul, manifest, contexts)
    report.ok = !failures.length
    report.coverage.certified = strict && report.ok
  } catch (e) { fail(e.message) }
  return report
}

function isMainModule() {
  try {
    if (!process.argv[1]) return false;
    return realpathSync(process.argv[1]) === realpathSync(SELF)
  } catch {
    return false
  }
}
if (isMainModule()) {
  try {
    const argv = process.argv.slice(2)
    if (argv.length === 1 && argv[0] === '--help') {
      console.log('check-trace-chain.mjs [--soul DIR] [--json] (--self-test | --manifest-only | --verify-live-anchors [--sage DIR --store DIR] | --repo DIR [--kind sage|store] | --sage DIR --store DIR [--min-coverage 0.85])')
    } else {
      const o = options(argv), result = run(o)
      if (o.json) console.log(JSON.stringify(result, null, 2))
      else console.log([`${result.ok ? 'PASS' : 'FAIL'} ${o.mode}`, JSON.stringify(result.coverage),
        ...(result.probes ?? []).map(p => `${p.ok ? 'PASS' : 'FAIL'} ${p.name}: ${p.actual}`), ...(result.lines ?? []), ...result.failures].join('\n'))
      if (!result.ok) process.exitCode = 1
    }
  } catch (e) {
    if (process.argv.slice(2).includes('--json')) console.log(JSON.stringify({ mode: null, ok: false, error: e.message, failures: [e.message] }))
    else console.error(e.message)
    process.exitCode = 2
  }
}
