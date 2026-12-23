#!/usr/bin/env node
/**
 * W1-04 / GATE_8.6: Physical Drafts Isolation Checker (`docs/ ↛ drafts/`).
 *
 * Enforces:
 * 1. Formal constitutional & specification docs (`CONSTITUTION.md`, `README.md`, `AGENTS.md`,
 *    `docs/index.html`, and all `docs/**` except explicitly exempted pointer logs) contain ZERO
 *    relative Markdown/HTML links pointing into `drafts/`.
 * 2. When `--site <dir>` is given, asserts `<site>/drafts` does not exist.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..');

// Pre-existing user-edited external-pool contribution pointer kept read-only by boundary rule.
const EXEMPT_REL_PATHS = new Set([
  'docs/integration/sage-repo-contribution-pointer-stable.md',
]);

const DRAFT_LINK_RE = /(?:\]\(|(?:href|src)=["'])(?:\.\.\/)*drafts\/[^\s"')<>]+/g;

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
    let scanText = raw;
    if (file.endsWith('.md')) {
      scanText = raw.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
    } else {
      scanText = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    }
    const matches = scanText.match(DRAFT_LINK_RE) || [];
    if (matches.length > 0) {
      if (EXEMPT_REL_PATHS.has(rel)) {
        warnings.push(`${rel}: ${matches.length} legacy drafts/ ref(s) in untouched pointer file (rewritten on Pages export)`);
      } else {
        errors.push(`${rel}: forbidden relative link(s) to drafts/ -> ${matches.slice(0, 3).join(', ')}`);
      }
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

function main() {
  const args = process.argv.slice(2);
  let root = DEFAULT_ROOT;
  let siteDir = null;
  let jsonOut = false;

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
