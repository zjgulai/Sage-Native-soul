#!/usr/bin/env node
/**
 * W1-04 / W1-08 / Wave E2-Soul: Release Train & Cross-Repo Epoch/Pin Alignment Checker.
 *
 * Verifies:
 * 1. Soul internal epoch alignment across constitution-manifest.json, contracts-pin.json,
 *    sage-compatibility-matrix-v1.json (allowing pinned v1.4 matrix under Soul Epoch 1.5/1.6
 *    provided its SHA-256 matches contracts-pin.json), error-codes, and sanitization ruleset.
 * 2. docs/governance/test-target-freeze.json anti-staleness alignment.
 * 3. Optional `--check-consumers`: enforces Epoch 1.6 (51/51) or strict `EPOCH15_LOCKSTEP_HANDOFF_WINDOW`
 *    (48/51) on Sage-2.0 (`store`), while allowing Sanbao (`desktop`) the strict 6-assertion
 *    `EPOCH14_SUBSET_TRANSITION_WINDOW` (44/51) with 100% metadata & on-disk SHA-256 verification.
 * 4. Optional `--self-test`: verifies baseline OK, Sanbao 44/51 subset & Store 48/51 handoff positive pass, and tamper probes.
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
const EXPECTED_EPOCH14_PIN_SHA256 = 'ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c';
const EXPECTED_EPOCH15_PIN_SHA256 = 'f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a';
const PROMOTED_EPOCH15_SCHEMAS = [
  'docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json',
  'docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json',
  'docs/contracts/schemas/sage-inbound-signal-envelope-v1.schema.json',
  'docs/contracts/schemas/sage-outcome-feedback-v1.schema.json',
];
const PROMOTED_EPOCH16_CONTRACTS = [
  'docs/contracts/desktop-identity-provisioning-v2.md',
  'docs/contracts/fixtures/identity-provisioning/contract-v2.fixtures.json',
  'docs/contracts/schemas/sage-identity-provisioning-v2.schema.json',
];
const DESKTOP_EPOCH14_SUBSET_DIFF = [...PROMOTED_EPOCH15_SCHEMAS, ...PROMOTED_EPOCH16_CONTRACTS].sort();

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

function rowMatchesSoul(cRow, sRow) {
  if (!cRow || !sRow) return false;
  for (const k of ['file', 'kind', 'contract_version', 'sha256']) {
    if (cRow[k] !== sRow[k]) return false;
  }
  if (cRow.schema_ref !== undefined && cRow.schema_ref !== sRow.schema_ref) return false;
  return true;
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

function resolveConsumerSpec(cp, options) {
  if (cp && typeof cp === 'object') {
    const absConsumer = path.resolve(cp.path);
    return { absConsumer, role: cp.role || 'store' };
  }
  const absConsumer = path.resolve(cp);
  const dir = path.dirname(absConsumer);
  const base = path.basename(dir);
  const explicitRole = options.consumerRoles?.[absConsumer] || options.defaultConsumerRole;
  if (explicitRole) return { absConsumer, role: explicitRole };
  if (options.desktopRoot && dir === path.resolve(options.desktopRoot)) {
    return { absConsumer, role: 'desktop' };
  }
  return { absConsumer, role: ['Sage', 'Sanbao'].includes(base) ? 'desktop' : 'store' };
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
  const soulRows = Array.isArray(pin.contracts) ? pin.contracts : [];
  const pinnedFiles = extractFileMap(pin);
  const pinnedCount = Object.keys(pinnedFiles).length;

  if (pin.contract_epoch !== soulEpoch) {
    errors.push(`contracts-pin.json contract_epoch (${pin.contract_epoch}) != manifest (${soulEpoch})`);
  }
  const matrixRel = SOUL_JSON_FILES[2];
  const matrixPinnedSha = pinnedFiles[matrixRel];
  const matrixDiskSha = sha256File(matrixPath);
  const matrixEpochAllowed = matrix.contract_epoch === soulEpoch
    || (['1.5', '1.6'].includes(soulEpoch) && matrix.contract_epoch === '1.4');
  if (!matrixEpochAllowed) {
    errors.push(`sage-compatibility-matrix-v1.json contract_epoch (${matrix.contract_epoch}) != manifest (${soulEpoch})`);
  }
  if (!matrixPinnedSha || matrixDiskSha !== matrixPinnedSha) {
    errors.push(`sage-compatibility-matrix-v1.json sha256 (${matrixDiskSha}) != contracts-pin (${matrixPinnedSha || 'unpinned'})`);
  }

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
    const { absConsumer, role } = resolveConsumerSpec(cp, options);
    const consumerDir = path.dirname(absConsumer);
    const label = path.basename(consumerDir);
    if (!fs.existsSync(absConsumer)) {
      errors.push(`consumer pin missing: ${absConsumer}`);
      continue;
    }
    const cpin = readJson(absConsumer);
    const cRows = Array.isArray(cpin.contracts) ? cpin.contracts : [];
    const cFiles = extractFileMap(cpin);
    const consumerKeys = Object.keys(cFiles).sort();
    const soulKeys = Object.keys(pinnedFiles).sort();
    const cErrors = [];
    let transitionMode = null;

    if (cpin.pin_format !== 'sage-contracts-pin-v1.1') {
      cErrors.push(`pin_format=${cpin.pin_format} (expected sage-contracts-pin-v1.1)`);
    }
    if (cRows.length !== consumerKeys.length) {
      cErrors.push(`duplicate or malformed contracts entries (${cRows.length} vs ${consumerKeys.length})`);
    }
    if (!/^[0-9a-f]{40}$/.test(String(cpin.soul_commit || ''))) {
      cErrors.push(`invalid 40-char soul_commit: ${cpin.soul_commit}`);
    }

    const isDesktopTransition = role === 'desktop'
      && soulEpoch === '1.6'
      && soulRows.length === 51
      && cpin.contract_epoch === '1.4';
    const isStoreHandoff = role === 'store'
      && soulEpoch === '1.6'
      && soulRows.length === 51
      && cpin.contract_epoch === '1.5';

    if (isDesktopTransition) {
      // Strict 6-assertion EPOCH14_SUBSET_TRANSITION_WINDOW predicate for Sanbao (desktop)
      if (cpin.consumer && !['Sage', 'Sanbao', 'desktop'].includes(cpin.consumer)) {
        cErrors.push(`desktop transition forbidden for consumer=${cpin.consumer}`);
      }
      if (cRows.length !== 44) {
        cErrors.push(`desktop transition requires 44 contracts, got ${cRows.length}`);
      }
      if (cpin.soul_pin_sha256 !== EXPECTED_EPOCH14_PIN_SHA256) {
        cErrors.push(`desktop Epoch 1.4 soul_pin_sha256 mismatch (${cpin.soul_pin_sha256} != ${EXPECTED_EPOCH14_PIN_SHA256})`);
      }
      const extraKeys = consumerKeys.filter((k) => !(k in pinnedFiles));
      const diffKeys = soulKeys.filter((k) => !(k in cFiles)).sort();
      if (extraKeys.length > 0 || JSON.stringify(diffKeys) !== JSON.stringify(DESKTOP_EPOCH14_SUBSET_DIFF)) {
        cErrors.push(`desktop subset difference not closed to 7 Epoch 1.5/1.6 contracts: diff=${JSON.stringify(diffKeys)} extra=${JSON.stringify(extraKeys)}`);
      }
      for (let i = 0; i < Math.min(cRows.length, 44); i += 1) {
        if (!rowMatchesSoul(cRows[i], soulRows[i])) {
          cErrors.push(`desktop subset metadata/sha256 mismatch at [${i}] (${cRows[i]?.file})`);
          break;
        }
      }
      transitionMode = 'EPOCH14_SUBSET_TRANSITION_WINDOW';
    } else if (isStoreHandoff) {
      if (cpin.consumer && !['Store', 'Sage-2.0', 'store'].includes(cpin.consumer)) {
        cErrors.push(`store handoff forbidden for consumer=${cpin.consumer}`);
      }
      if (cRows.length !== 48) {
        cErrors.push(`store handoff requires 48 contracts, got ${cRows.length}`);
      }
      if (cpin.soul_pin_sha256 !== EXPECTED_EPOCH15_PIN_SHA256) {
        cErrors.push(`store Epoch 1.5 soul_pin_sha256 mismatch (${cpin.soul_pin_sha256} != ${EXPECTED_EPOCH15_PIN_SHA256})`);
      }
      const extraKeys = consumerKeys.filter((k) => !(k in pinnedFiles));
      const diffKeys = soulKeys.filter((k) => !(k in cFiles)).sort();
      if (extraKeys.length > 0 || JSON.stringify(diffKeys) !== JSON.stringify(PROMOTED_EPOCH16_CONTRACTS)) {
        cErrors.push(`store handoff difference not closed to 3 Epoch 1.6 contracts: diff=${JSON.stringify(diffKeys)} extra=${JSON.stringify(extraKeys)}`);
      }
      for (let i = 0; i < Math.min(cRows.length, 48); i += 1) {
        if (!rowMatchesSoul(cRows[i], soulRows[i])) {
          cErrors.push(`store handoff metadata/sha256 mismatch at [${i}] (${cRows[i]?.file})`);
          break;
        }
      }
      transitionMode = 'EPOCH15_LOCKSTEP_HANDOFF_WINDOW';
    } else {
      if (cpin.contract_epoch !== soulEpoch) {
        cErrors.push(`contract_epoch=${cpin.contract_epoch} (expected ${soulEpoch} for role=${role})`);
      }
      if (cpin.soul_pin_sha256 !== soulPinSha256) {
        cErrors.push(`soul_pin_sha256 mismatch (${cpin.soul_pin_sha256} != ${soulPinSha256})`);
      }
      if (JSON.stringify(soulKeys) !== JSON.stringify(consumerKeys)) {
        cErrors.push(`pinned file set mismatch (consumer=${consumerKeys.length}, soul=${soulKeys.length})`);
      } else {
        for (let i = 0; i < soulRows.length; i += 1) {
          if (!rowMatchesSoul(cRows[i], soulRows[i])) {
            cErrors.push(`file metadata/hash mismatch at [${i}] (${soulRows[i]?.file})`);
            break;
          }
        }
      }
    }

    // Assertion (5): Every pinned file must exist on disk and match actual SHA-256 (1-byte tamper fails!)
    const hasConsumerContractsDir = fs.existsSync(path.join(consumerDir, 'docs/contracts'));
    for (const row of cRows) {
      if (!row || typeof row.file !== 'string') continue;
      const soulDiskFile = path.join(absRoot, row.file);
      if (!fs.existsSync(soulDiskFile)) {
        cErrors.push(`disk file missing: ${row.file}`);
        break;
      }
      if (sha256File(soulDiskFile) !== row.sha256) {
        cErrors.push(`disk file sha256 tamper detected for ${row.file}`);
        break;
      }
      if (hasConsumerContractsDir) {
        const consumerDiskFile = path.join(consumerDir, row.file);
        if (!fs.existsSync(consumerDiskFile) || sha256File(consumerDiskFile) !== row.sha256) {
          cErrors.push(`consumer disk file missing or tampered for ${row.file}`);
          break;
        }
      }
    }

    if (cErrors.length > 0) {
      for (const ce of cErrors) errors.push(`[consumer:${label}] ${ce}`);
    } else {
      const modeTag = transitionMode ? `:mode=${transitionMode}` : ':pin_match=true';
      consumerSummaries.push(`${label}:epoch=${cpin.contract_epoch}:files=${consumerKeys.length}${modeTag}`);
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
  const realPin = readJson(path.join(realRoot, SOUL_JSON_FILES[1]));
  const allRels = new Set([...SOUL_JSON_FILES, ...(realPin.contracts || []).map((r) => r.file)]);
  for (const rel of allRels) {
    const dest = path.join(soulDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(realRoot, rel), dest);
  }
  const freezeDest = path.join(soulDir, FREEZE_REL_PATH);
  fs.mkdirSync(path.dirname(freezeDest), { recursive: true });
  fs.copyFileSync(path.join(realRoot, FREEZE_REL_PATH), freezeDest);
  return { soulDir, freezeDest };
}

function buildSanbaoSubsetPin(realPin) {
  return {
    pin_format: 'sage-contracts-pin-v1.1',
    contract_epoch: '1.4',
    consumer: 'Sage',
    soul_repo: 'Sage-Native-soul',
    soul_commit: 'c2233e45eb30f9ef6b41bb80fa38682ffac521c7',
    soul_pin_sha256: EXPECTED_EPOCH14_PIN_SHA256,
    pin_state: 'pinned',
    updated_at: '2026-12-24',
    contracts: realPin.contracts.slice(0, 44).map((r) => ({
      file: r.file,
      kind: r.kind,
      contract_version: r.contract_version,
      sha256: r.sha256,
    })),
  };
}

function buildStoreHandoffPin(realPin) {
  return {
    pin_format: 'sage-contracts-pin-v1.1',
    contract_epoch: '1.5',
    consumer: 'Store',
    soul_repo: 'Sage-Native-soul',
    soul_commit: '388f5cc6b8297ff68b78b09a7e7b7584a5a77bdf',
    soul_pin_sha256: EXPECTED_EPOCH15_PIN_SHA256,
    pin_state: 'pinned',
    updated_at: '2026-12-29',
    contracts: realPin.contracts.slice(0, 48).map((r) => ({
      file: r.file,
      kind: r.kind,
      contract_version: r.contract_version,
      sha256: r.sha256,
    })),
  };
}

function runSelfTest(root) {
  const absRoot = path.resolve(root);
  const baseline = checkReleaseTrain(absRoot);
  if (!baseline.ok) {
    console.error(`FAIL  check-release-train --self-test — baseline failed (${baseline.errors.length} error(s)):`);
    for (const e of baseline.errors) console.error(`      - ${e}`);
    return false;
  }

  const realPin = readJson(path.join(absRoot, SOUL_JSON_FILES[1]));
  const baseFreeze = readJson(path.join(absRoot, FREEZE_REL_PATH));
  const baseSanbaoVersion = baseFreeze.current_freeze.test_targets.sanbao.product_version;
  const driftedSanbaoVersion = baseSanbaoVersion === '0.3.0' ? '0.2.9' : '0.3.0';
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sage-release-train-selftest-'));
  const failures = [];

  try {
    // Positive probe: Sanbao 44/51 Epoch 1.4 subset + Store 48/51 Epoch 1.5 handoff pass cleanly
    {
      const { soulDir } = seedFixture(tmpRoot, 'p0-sanbao-subset-pass', absRoot);
      const sanbaoDir = path.join(tmpRoot, 'p0-sanbao-subset-pass', 'Sage');
      const sanbaoPinPath = path.join(sanbaoDir, 'contracts-pin.json');
      writeJson(sanbaoPinPath, buildSanbaoSubsetPin(realPin));
      writeJson(path.join(sanbaoDir, 'packaging-sage/product.json'), { version: baseSanbaoVersion });
      for (const r of realPin.contracts.slice(0, 44)) {
        const dst = path.join(sanbaoDir, r.file);
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(path.join(absRoot, r.file), dst);
      }
      const storeDir = path.join(tmpRoot, 'p0-sanbao-subset-pass', 'Sage-2.0');
      const storePinPath = path.join(storeDir, 'contracts-pin.json');
      writeJson(storePinPath, buildStoreHandoffPin(realPin));
      const posRes = checkReleaseTrain(
        soulDir,
        [{ path: sanbaoPinPath, role: 'desktop' }, { path: storePinPath, role: 'store' }],
        { desktopRoot: sanbaoDir },
      );
      if (!posRes.ok
        || !posRes.consumers_checked.some((s) => s.includes('EPOCH14_SUBSET_TRANSITION_WINDOW'))
        || !posRes.consumers_checked.some((s) => s.includes('EPOCH15_LOCKSTEP_HANDOFF_WINDOW'))) {
        failures.push(`Sanbao 44/51 subset + Store 48/51 handoff positive probe failed: ok=${posRes.ok} errors=${JSON.stringify(posRes.errors)}`);
      }
    }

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
      {
        name: 'Sanbao 44/44 subset 1-byte disk file tamper intercepted',
        expect: 'consumer disk file missing or tampered',
        run: () => {
          const { soulDir } = seedFixture(tmpRoot, 'p7-sanbao-disk-tamper', absRoot);
          const sanbaoDir = path.join(tmpRoot, 'p7-sanbao-disk-tamper', 'Sage');
          const sanbaoPinPath = path.join(sanbaoDir, 'contracts-pin.json');
          writeJson(sanbaoPinPath, buildSanbaoSubsetPin(realPin));
          for (const r of realPin.contracts.slice(0, 44)) {
            const dst = path.join(sanbaoDir, r.file);
            fs.mkdirSync(path.dirname(dst), { recursive: true });
            fs.copyFileSync(path.join(absRoot, r.file), dst);
          }
          const victim = path.join(sanbaoDir, realPin.contracts[7].file);
          const buf = fs.readFileSync(victim);
          buf[0] ^= 0x01;
          fs.writeFileSync(victim, buf);
          return checkReleaseTrain(soulDir, [{ path: sanbaoPinPath, role: 'desktop' }]);
        },
      },
      {
        name: 'Sanbao 44/44 subset 1-byte pin sha256 tamper intercepted',
        expect: 'desktop subset metadata/sha256 mismatch',
        run: () => {
          const { soulDir } = seedFixture(tmpRoot, 'p8-sanbao-pin-tamper', absRoot);
          const sanbaoDir = path.join(tmpRoot, 'p8-sanbao-pin-tamper', 'Sage');
          const sanbaoPinPath = path.join(sanbaoDir, 'contracts-pin.json');
          const pinDoc = buildSanbaoSubsetPin(realPin);
          const origSha = pinDoc.contracts[11].sha256;
          pinDoc.contracts[11].sha256 = (origSha[0] === 'a' ? 'b' : 'a') + origSha.slice(1);
          writeJson(sanbaoPinPath, pinDoc);
          return checkReleaseTrain(soulDir, [{ path: sanbaoPinPath, role: 'desktop' }]);
        },
      },
      {
        name: 'Store role rejects Epoch 1.4 44/51 subset',
        expect: 'expected 1.6 for role=store',
        run: () => {
          const { soulDir } = seedFixture(tmpRoot, 'p9-store-rejects-subset', absRoot);
          const storeDir = path.join(tmpRoot, 'p9-store-rejects-subset', 'Sage-2.0');
          const storePinPath = path.join(storeDir, 'contracts-pin.json');
          writeJson(storePinPath, { ...buildSanbaoSubsetPin(realPin), consumer: 'Store' });
          return checkReleaseTrain(soulDir, [{ path: storePinPath, role: 'store' }]);
        },
      },
      {
        name: 'Sanbao subset unclosed set difference intercepted',
        expect: 'desktop subset difference not closed',
        run: () => {
          const { soulDir } = seedFixture(tmpRoot, 'p10-sanbao-unclosed-diff', absRoot);
          const sanbaoDir = path.join(tmpRoot, 'p10-sanbao-unclosed-diff', 'Sage');
          const sanbaoPinPath = path.join(sanbaoDir, 'contracts-pin.json');
          const pinDoc = buildSanbaoSubsetPin(realPin);
          const promoted = realPin.contracts[44];
          pinDoc.contracts[43] = {
            file: promoted.file,
            kind: promoted.kind,
            contract_version: promoted.contract_version,
            sha256: promoted.sha256,
          };
          writeJson(sanbaoPinPath, pinDoc);
          return checkReleaseTrain(soulDir, [{ path: sanbaoPinPath, role: 'desktop' }]);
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
      console.error(`FAIL  check-release-train --self-test — ${failures.length} probe(s) failed:`);
      for (const f of failures) console.error(`      - ${f}`);
      return false;
    }
    console.log(`PASS  check-release-train --self-test — baseline OK + Sanbao 44/51 subset & Store 48/51 handoff OK + ${probes.length}/${probes.length} tamper probes rejected`);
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
  let defaultConsumerRole = null;
  let selfTest = false;
  let jsonOut = false;

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--root' && args[i + 1]) {
      root = args[++i];
    } else if (args[i] === '--check-consumers') {
      checkConsumers = true;
    } else if (args[i] === '--consumer' && args[i + 1]) {
      consumers.push(args[++i]);
    } else if (args[i] === '--consumer-role' && args[i + 1]) {
      defaultConsumerRole = args[++i];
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
    consumers.push({ path: path.join(desktopRoot, 'contracts-pin.json'), role: 'desktop' });
    consumers.push({ path: path.join(storeRoot, 'contracts-pin.json'), role: 'store' });
  }

  const opts = {};
  if (desktopRoot) opts.desktopRoot = desktopRoot;
  if (defaultConsumerRole) opts.defaultConsumerRole = defaultConsumerRole;
  const res = checkReleaseTrain(root, consumers, opts);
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
