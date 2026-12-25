#!/usr/bin/env node
/**
 * W1-04 / W1-08: Release Train & Cross-Repo Epoch/Pin Alignment Checker.
 *
 * Verifies:
 * 1. Soul internal epoch alignment across:
 *    - docs/constitution-manifest.json
 *    - docs/contracts/contracts-pin.json
 *    - docs/contracts/registries/sage-compatibility-matrix-v1.json
 *    - docs/contracts/registries/sage-error-codes-v1.json
 *    - docs/contracts/sage-d04-05-seller-sanitization-v1.json
 * 2. docs/governance/test-target-freeze.json anti-staleness alignment (archive chain,
 *    current_freeze epoch/pin_sha256/count vs contracts-pin.json, non-empty sanbao version).
 * 3. Optional `--check-consumers`: verifies sibling desktop (`SAGE_DESKTOP_REPO` / auto-detected
 *    `../Sanbao` or `../Sage`) and store (`SAGE_STORE_REPO` / `../Sage-2.0`) `contracts-pin.json`
 *    (or explicit `--consumer <path>`, highest priority) match Soul's `pin_format`, `contract_epoch`,
 *    `soul_pin_sha256`, and exact pinned file set, plus desktop `packaging-sage/product.json` version.
 * 4. Optional `--self-test`: verifies baseline OK and runs 6 tamper probes in a temp directory.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const SOUL_JSON_FILES = [
  'docs/constitution-manifest.json',
  'docs/contracts/contracts-pin.json',
  'docs/contracts/registries/sage-compatibility-matrix-v1.json',
  'docs/contracts/registries/sage-error-codes-v1.json',
  'docs/contracts/sage-d04-05-seller-sanitization-v1.json',
];
const FREEZE_REL_PATH = 'docs/governance/test-target-freeze.json';

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function extractFileMap(pinObj) {
  const out = {};
  if (Array.isArray(pinObj.contracts)) {
    for (const item of pinObj.contracts) {
      if (item && typeof item.file === 'string') {
        out[item.file] = item.sha256;
      }
    }
    return out;
  }
  return pinObj.files || {};
}

function checkFreezeTarget(absRoot, expected, options, errors) {
  const freezePath = path.join(absRoot, FREEZE_REL_PATH);
  if (!fs.existsSync(freezePath)) {
    errors.push(`test-target-freeze.json missing: ${freezePath}`);
    return;
  }
  let freeze;
  try {
    freeze = readJson(freezePath);
  } catch (err) {
    errors.push(`test-target-freeze.json invalid JSON: ${err.message}`);
    return;
  }
  if (!freeze || typeof freeze !== 'object' || Array.isArray(freeze)) {
    errors.push('test-target-freeze.json must be a JSON object');
    return;
  }
  if (!Array.isArray(freeze.historical_freezes) || freeze.historical_freezes.length < 2) {
    const got = Array.isArray(freeze.historical_freezes) ? freeze.historical_freezes.length : typeof freeze.historical_freezes;
    errors.push(`test-target-freeze.json historical_freezes must have >= 2 archived entries (got ${got})`);
  }
  const cf = freeze.current_freeze;
  if (!cf || typeof cf !== 'object' || Array.isArray(cf)) {
    errors.push('test-target-freeze.json current_freeze missing or invalid');
    return;
  }
  const soulTarget = cf.test_targets?.soul;
  if (cf.contract_epoch !== expected.contract_epoch) {
    errors.push(`test-target-freeze.json current_freeze.contract_epoch (${cf.contract_epoch}) != contracts-pin (${expected.contract_epoch})`);
  }
  if (soulTarget?.contract_epoch !== expected.contract_epoch) {
    errors.push(`test-target-freeze.json current_freeze.test_targets.soul.contract_epoch (${soulTarget?.contract_epoch}) != contracts-pin (${expected.contract_epoch})`);
  }
  if (cf.pin_sha256 !== expected.soul_pin_sha256) {
    errors.push(`test-target-freeze.json current_freeze.pin_sha256 (${cf.pin_sha256}) != contracts-pin (${expected.soul_pin_sha256})`);
  }
  if (soulTarget?.pin_sha256 !== expected.soul_pin_sha256) {
    errors.push(`test-target-freeze.json current_freeze.test_targets.soul.pin_sha256 (${soulTarget?.pin_sha256}) != contracts-pin (${expected.soul_pin_sha256})`);
  }
  if (cf.pinned_contracts_count !== expected.pinned_contracts_count) {
    errors.push(`test-target-freeze.json current_freeze.pinned_contracts_count (${cf.pinned_contracts_count}) != pinned count (${expected.pinned_contracts_count})`);
  }
  if (soulTarget?.pinned_contracts_count !== expected.pinned_contracts_count) {
    errors.push(`test-target-freeze.json current_freeze.test_targets.soul.pinned_contracts_count (${soulTarget?.pinned_contracts_count}) != pinned count (${expected.pinned_contracts_count})`);
  }
  const sanbaoVersion = cf.test_targets?.sanbao?.product_version;
  if (typeof sanbaoVersion !== 'string' || sanbaoVersion.length === 0) {
    errors.push('test-target-freeze.json current_freeze.test_targets.sanbao.product_version missing or empty');
  }
  if (options.desktopRoot) {
    const productPath = path.join(path.resolve(options.desktopRoot), 'packaging-sage/product.json');
    if (!fs.existsSync(productPath)) {
      errors.push(`desktop packaging-sage/product.json missing: ${productPath}`);
      return;
    }
    let desktopProduct;
    try {
      desktopProduct = readJson(productPath);
    } catch (err) {
      errors.push(`desktop packaging-sage/product.json invalid JSON: ${err.message}`);
      return;
    }
    if (typeof desktopProduct?.version !== 'string' || desktopProduct.version.length === 0) {
      errors.push(`desktop packaging-sage/product.json version missing or empty: ${productPath}`);
    } else if (sanbaoVersion !== desktopProduct.version) {
      errors.push(`test-target-freeze.json sanbao.product_version (${sanbaoVersion}) != desktop packaging-sage/product.json version (${desktopProduct.version})`);
    }
  }
}

export function checkReleaseTrain(root, consumerPaths = [], options = {}) {
  const absRoot = path.resolve(root);
  const errors = [];

  const manifestPath = path.join(absRoot, SOUL_JSON_FILES[0]);
  const pinPath = path.join(absRoot, SOUL_JSON_FILES[1]);
  const matrixPath = path.join(absRoot, SOUL_JSON_FILES[2]);
  const errRegPath = path.join(absRoot, SOUL_JSON_FILES[3]);
  const sanitPath = path.join(absRoot, SOUL_JSON_FILES[4]);

  const manifest = readJson(manifestPath);
  const pin = readJson(pinPath);
  const matrix = readJson(matrixPath);
  const errReg = readJson(errRegPath);
  const sanit = readJson(sanitPath);

  const soulEpoch = manifest.contract_epoch;
  if (pin.contract_epoch !== soulEpoch) {
    errors.push(`contracts-pin.json contract_epoch (${pin.contract_epoch}) != manifest (${soulEpoch})`);
  }
  if (matrix.contract_epoch !== soulEpoch) {
    errors.push(`sage-compatibility-matrix-v1.json contract_epoch (${matrix.contract_epoch}) != manifest (${soulEpoch})`);
  }

  const pinnedFiles = extractFileMap(pin);
  const pinnedCount = Object.keys(pinnedFiles).length;
  if (pinnedCount !== manifest.pinned_contracts_count) {
    errors.push(`contracts-pin.json file count (${pinnedCount}) != manifest (${manifest.pinned_contracts_count})`);
  }
  if ((errReg.codes || []).length !== manifest.error_codes_count) {
    errors.push(`sage-error-codes-v1.json count (${(errReg.codes || []).length}) != manifest (${manifest.error_codes_count})`);
  }
  if ((sanit.rules || []).length !== manifest.sanitization_rules_count) {
    errors.push(`sage-d04-05-seller-sanitization-v1.json rules (${(sanit.rules || []).length}) != manifest (${manifest.sanitization_rules_count})`);
  }

  const soulPinSha256 = sha256File(pinPath);
  checkFreezeTarget(
    absRoot,
    {
      contract_epoch: pin.contract_epoch,
      pinned_contracts_count: pinnedCount,
      soul_pin_sha256: soulPinSha256,
    },
    options,
    errors,
  );
  const consumerSummaries = [];

  for (const cp of consumerPaths) {
    const absConsumer = path.resolve(cp);
    const label = path.basename(path.dirname(absConsumer));
    if (!fs.existsSync(absConsumer)) {
      errors.push(`consumer pin missing: ${absConsumer}`);
      continue;
    }
    const cpin = readJson(absConsumer);
    const cErrors = [];
    if (cpin.pin_format !== 'sage-contracts-pin-v1.1') {
      cErrors.push(`pin_format=${cpin.pin_format} (expected sage-contracts-pin-v1.1)`);
    }
    if (cpin.contract_epoch !== soulEpoch) {
      cErrors.push(`contract_epoch=${cpin.contract_epoch} (expected ${soulEpoch})`);
    }
    if (cpin.soul_pin_sha256 !== soulPinSha256) {
      cErrors.push(`soul_pin_sha256 mismatch (${cpin.soul_pin_sha256} != ${soulPinSha256})`);
    }
    const cFiles = extractFileMap(cpin);
    const soulKeys = Object.keys(pinnedFiles).sort();
    const consumerKeys = Object.keys(cFiles).sort();
    if (JSON.stringify(soulKeys) !== JSON.stringify(consumerKeys)) {
      cErrors.push(`pinned file set mismatch (consumer=${consumerKeys.length}, soul=${soulKeys.length})`);
    } else {
      for (const k of soulKeys) {
        if (cFiles[k] !== pinnedFiles[k]) {
          cErrors.push(`file hash mismatch for ${k}`);
          break;
        }
      }
    }
    if (!/^[0-9a-f]{40}$/.test(String(cpin.soul_commit || ''))) {
      cErrors.push(`invalid 40-char soul_commit: ${cpin.soul_commit}`);
    }
    if (cErrors.length > 0) {
      for (const ce of cErrors) errors.push(`[consumer:${label}] ${ce}`);
    } else {
      consumerSummaries.push(`${label}:epoch=${cpin.contract_epoch}:files=${consumerKeys.length}:pin_match=true`);
    }
  }

  return {
    ok: errors.length === 0,
    contract_epoch: soulEpoch,
    pinned_contracts_count: pinnedCount,
    soul_pin_sha256: soulPinSha256,
    consumers_checked: consumerSummaries,
    errors,
  };
}

function seedFixture(tmpRoot, caseName, realRoot) {
  const soulDir = path.join(tmpRoot, caseName, 'soul');
  for (const rel of SOUL_JSON_FILES) {
    const dest = path.join(soulDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(realRoot, rel), dest);
  }
  const freezeDest = path.join(soulDir, FREEZE_REL_PATH);
  fs.mkdirSync(path.dirname(freezeDest), { recursive: true });
  fs.copyFileSync(path.join(realRoot, FREEZE_REL_PATH), freezeDest);
  return { soulDir, freezeDest };
}

function runSelfTest(root) {
  const absRoot = path.resolve(root);
  const baseline = checkReleaseTrain(absRoot);
  if (!baseline.ok) {
    console.error(`FAIL  check-release-train --self-test — baseline failed (${baseline.errors.length} error(s)):`);
    for (const e of baseline.errors) console.error(`      - ${e}`);
    return false;
  }

  const baseFreeze = readJson(path.join(absRoot, FREEZE_REL_PATH));
  const baseSanbaoVersion = baseFreeze.current_freeze.test_targets.sanbao.product_version;
  const driftedSanbaoVersion = baseSanbaoVersion === '0.3.0' ? '0.2.9' : '0.3.0';
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sage-release-train-selftest-'));
  const failures = [];

  try {
    const probes = [
      {
        name: 'missing test-target-freeze.json',
        expect: 'test-target-freeze.json missing',
        run: () => {
          const { soulDir, freezeDest } = seedFixture(tmpRoot, 'p1-missing-freeze', absRoot);
          fs.unlinkSync(freezeDest);
          return checkReleaseTrain(soulDir);
        },
      },
      {
        name: 'current_freeze.contract_epoch drift',
        expect: 'current_freeze.contract_epoch',
        run: () => {
          const { soulDir, freezeDest } = seedFixture(tmpRoot, 'p2-epoch-drift', absRoot);
          const f = structuredClone(baseFreeze);
          f.current_freeze.contract_epoch = f.current_freeze.contract_epoch === '1.3' ? '1.2' : '1.3';
          writeJson(freezeDest, f);
          return checkReleaseTrain(soulDir);
        },
      },
      {
        name: 'current_freeze.pin_sha256 drift',
        expect: 'current_freeze.pin_sha256',
        run: () => {
          const { soulDir, freezeDest } = seedFixture(tmpRoot, 'p3-pin-drift', absRoot);
          const f = structuredClone(baseFreeze);
          f.current_freeze.pin_sha256 = '0'.repeat(64);
          writeJson(freezeDest, f);
          return checkReleaseTrain(soulDir);
        },
      },
      {
        name: 'current_freeze.pinned_contracts_count drift',
        expect: 'current_freeze.pinned_contracts_count',
        run: () => {
          const { soulDir, freezeDest } = seedFixture(tmpRoot, 'p4-count-drift', absRoot);
          const f = structuredClone(baseFreeze);
          f.current_freeze.pinned_contracts_count = 36;
          writeJson(freezeDest, f);
          return checkReleaseTrain(soulDir);
        },
      },
      {
        name: 'desktop product_version drift',
        expect: 'sanbao.product_version',
        run: () => {
          const { soulDir, freezeDest } = seedFixture(tmpRoot, 'p5-version-drift', absRoot);
          const f = structuredClone(baseFreeze);
          f.current_freeze.test_targets.sanbao.product_version = driftedSanbaoVersion;
          writeJson(freezeDest, f);
          const desktopDir = path.join(tmpRoot, 'p5-version-drift', 'desktop');
          writeJson(path.join(desktopDir, 'packaging-sage/product.json'), { version: baseSanbaoVersion });
          return checkReleaseTrain(soulDir, [], { desktopRoot: desktopDir });
        },
      },
      {
        name: 'missing desktop packaging-sage/product.json',
        expect: 'packaging-sage/product.json missing',
        run: () => {
          const { soulDir } = seedFixture(tmpRoot, 'p6-missing-product', absRoot);
          const desktopDir = path.join(tmpRoot, 'p6-missing-product', 'desktop');
          fs.mkdirSync(desktopDir, { recursive: true });
          return checkReleaseTrain(soulDir, [], { desktopRoot: desktopDir });
        },
      },
    ];

    for (const probe of probes) {
      const res = probe.run();
      if (res.ok || !res.errors.some((e) => e.includes(probe.expect))) {
        failures.push(`${probe.name}: expected ok=false matching "${probe.expect}", got ok=${res.ok} errors=${JSON.stringify(res.errors)}`);
      }
    }

    if (failures.length > 0) {
      console.error(`FAIL  check-release-train --self-test — ${failures.length}/${probes.length} probe(s) leaked:`);
      for (const f of failures) console.error(`      - ${f}`);
      return false;
    }
    console.log(`PASS  check-release-train --self-test — baseline OK + ${probes.length}/${probes.length} tamper probes rejected`);
    return true;
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function pickSiblingDir(envKeys, candidates) {
  for (const key of envKeys) {
    if (process.env[key]) return path.resolve(process.env[key]);
  }
  for (const cand of candidates) {
    if (fs.existsSync(path.join(cand, 'contracts-pin.json'))) return path.resolve(cand);
  }
  for (const cand of candidates) {
    if (fs.existsSync(cand)) return path.resolve(cand);
  }
  return path.resolve(candidates[0]);
}

function main() {
  const args = process.argv.slice(2);
  let root = DEFAULT_ROOT;
  const consumers = [];
  let checkConsumers = false;
  let selfTest = false;
  let jsonOut = false;

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--root' && args[i + 1]) {
      root = args[++i];
    } else if (args[i] === '--check-consumers') {
      checkConsumers = true;
    } else if (args[i] === '--consumer' && args[i + 1]) {
      consumers.push(args[++i]);
    } else if (args[i] === '--self-test') {
      selfTest = true;
    } else if (args[i] === '--json') {
      jsonOut = true;
    }
  }

  if (selfTest) {
    process.exit(runSelfTest(root) ? 0 : 1);
  }

  let desktopRoot = null;
  if (checkConsumers) {
    desktopRoot = pickSiblingDir(['SAGE_DESKTOP_REPO', 'SAGE_SANBAO_REPO'], [
      path.resolve(root, '..', 'Sanbao'),
      path.resolve(root, '..', 'Sage'),
    ]);
    const storeRoot = pickSiblingDir(['SAGE_STORE_REPO'], [
      path.resolve(root, '..', 'Sage-2.0'),
    ]);
    consumers.push(path.join(desktopRoot, 'contracts-pin.json'));
    consumers.push(path.join(storeRoot, 'contracts-pin.json'));
  }

  const res = checkReleaseTrain(root, consumers, desktopRoot ? { desktopRoot } : {});
  if (jsonOut) {
    console.log(JSON.stringify(res, null, 2));
  } else if (res.ok) {
    const suffix = res.consumers_checked.length > 0 ? ` · consumers=[${res.consumers_checked.join(', ')}]` : '';
    console.log(
      `PASS  check-release-train — epoch=${res.contract_epoch} · ${res.pinned_contracts_count} contracts · pin_sha256=${res.soul_pin_sha256.slice(0, 12)}${suffix}`,
    );
  } else {
    console.error(`FAIL  check-release-train (${res.errors.length} error(s)):`);
    for (const e of res.errors) console.error(`      - ${e}`);
  }
  process.exit(res.ok ? 0 : 1);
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
