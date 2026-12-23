#!/usr/bin/env node
/**
 * W1-04 / GATE_8.6 / SOUL-12: Physical Drafts Isolation Checker (`docs/ ↛ drafts/`).
 *
 * Enforces:
 * 1. Formal constitutional & specification docs (`CONSTITUTION.md`, `README.md`, `AGENTS.md`,
 *    `README.md`, `docs/index.html`, and all `docs/**`) contain ZERO relative Markdown/HTML
 *    links and ZERO GitHub `blob/main/drafts/...` absolute URLs pointing into `drafts/`.
 * 2. When `--site <dir>` is given, asserts `<site>/drafts` does not exist.
 * 3. `--self-test` runs isolated negative probes for relative paths, GitHub drafts URLs and site leak.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const DRAFT_LINK_RE = /(?:\]\(|(?:href|src)=["'])(?:\.\.\/)*drafts\/[^\s"'`)<>\]]+/g;
const GITHUB_DRAFTS_URL_RE = /https?:\/\/github\.com\/[^/\s"'<>`]+\/[^/\s"'<>`]+\/blob\/(?:main|master|HEAD)\/drafts\/[^\s"'<>`)\]]+/g;

function walkFormalDocs(root) {
  const files = [];
  for (const name of ['CONSTITUTION.md', 'README.md', 'AGENTS.md', 'CONTEXT.md']) {
    const p = path.join(root, name);
    if (fs.existsSync(p)) files.push(p);
  }
  const docsDir = path.join(root, 'docs');
  if (fs.existsSync(docsDir)) {
    const stack = [docsDir];
    while (stack.length > 0) {
      const cur = stack.pop();
      for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === '__pycache__') continue;
        const full = path.join(cur, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.html'))) {
          files.push(full);
        }
      }
    }
  }
  files.sort();
  return files;
}

export function checkDraftIsolation(root, siteDir = null) {
  const absRoot = path.resolve(root);
  const errors = [];
  const warnings = [];
  const files = walkFormalDocs(absRoot);

  for (const file of files) {
    const rel = path.relative(absRoot, file).split(path.sep).join('/');
    const raw = fs.readFileSync(file, 'utf8');
    const rawNoFence = file.endsWith('.md') ? raw.replace(/```[\s\S]*?```/g, '') : raw;
    let scanText = raw;
    if (file.endsWith('.md')) {
      scanText = raw.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
    } else {
      scanText = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    }
    const relMatches = scanText.match(DRAFT_LINK_RE) || [];
    if (relMatches.length > 0) {
      errors.push(`${rel}: forbidden relative link(s) to drafts/ -> ${relMatches.slice(0, 3).join(', ')}`);
    }
    const absMatches = rawNoFence.match(GITHUB_DRAFTS_URL_RE) || [];
    if (absMatches.length > 0) {
      errors.push(`${rel}: forbidden GitHub drafts/ URL(s) -> ${absMatches.slice(0, 3).join(', ')}`);
    }
  }

  if (siteDir) {
    const absSite = path.resolve(siteDir);
    if (fs.existsSync(path.join(absSite, 'drafts'))) {
      errors.push(`site ${absSite}: forbidden drafts/ directory present in published Pages artifact`);
    }
  }

  return {
    ok: errors.length === 0,
    checked_files: files.length,
    errors,
    warnings,
  };
}

function runSelfTest(root) {
  const results = [];
  const td = fs.mkdtempSync(path.join(os.tmpdir(), 'sage-draft-isolation-selftest-'));
  try {
    const docsDir = path.join(td, 'docs');
    const siteDir = path.join(td, '_site');
    fs.mkdirSync(docsDir, { recursive: true });
    fs.mkdirSync(siteDir, { recursive: true });
    fs.writeFileSync(path.join(docsDir, 'clean.md'), '# clean\n[ok](../contracts/README.md)\n', 'utf8');
    fs.writeFileSync(
      path.join(docsDir, 'bad-rel.md'),
      '# bad\n[leak](../../drafts/docs/leaked.md)\n',
      'utf8',
    );
    fs.writeFileSync(
      path.join(docsDir, 'bad-abs.md'),
      '# bad\n[leak](https://github.com/example/demo-repo/blob/main/drafts/docs/leaked.md)\n',
      'utf8',
    );
    const r = checkDraftIsolation(td, null);
    const relCaught = r.errors.some((e) => e.includes('bad-rel.md') && e.includes('relative link'));
    const absCaught = r.errors.some((e) => e.includes('bad-abs.md') && e.includes('GitHub drafts/ URL'));
    const cleanOk = !r.errors.some((e) => e.includes('clean.md'));
    results.push({ ok: relCaught && absCaught && cleanOk && r.ok === false, error: r.errors });

    fs.mkdirSync(path.join(siteDir, 'drafts'), { recursive: true });
    const cleanOnly = path.join(td, 'docs-clean');
    fs.mkdirSync(cleanOnly, { recursive: true });
    const siteLeak = checkDraftIsolation(cleanOnly, siteDir);
    results.push({ ok: !siteLeak.ok && siteLeak.errors.some((e) => e.includes('forbidden drafts/ directory')), error: siteLeak.errors });
  } finally {
    fs.rmSync(td, { recursive: true, force: true });
  }
  const ok = results.every((x) => x.ok);
  console.log(ok
    ? 'PASS  check-draft-isolation --self-test — relative link, GitHub blob/main/drafts URL & _site/drafts all blocked'
    : `FAIL  check-draft-isolation --self-test: ${JSON.stringify(results)}`);
  process.exit(ok ? 0 : 1);
}

function main() {
  const args = process.argv.slice(2);
  let root = DEFAULT_ROOT;
  let siteDir = null;
  let jsonOut = false;

  if (args.includes('--self-test')) {
    runSelfTest(root);
    return;
  }

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--root' && args[i + 1]) {
      root = args[++i];
    } else if (args[i] === '--site' && args[i + 1]) {
      siteDir = args[++i];
    } else if (args[i] === '--json') {
      jsonOut = true;
    }
  }

  const result = checkDraftIsolation(root, siteDir);
  if (jsonOut) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(`PASS  check-draft-isolation — ${result.checked_files} formal docs scanned, 0 forbidden drafts/ backlinks`);
    for (const w of result.warnings) console.log(`NOTE  ${w}`);
  } else {
    console.error(`FAIL  check-draft-isolation (${result.errors.length} error(s)):`);
    for (const e of result.errors) console.error(`      - ${e}`);
  }
  process.exit(result.ok ? 0 : 1);
}

function isMainModule() {
  try {
    if (!process.argv[1]) return false;
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMainModule()) {
  main();
}
