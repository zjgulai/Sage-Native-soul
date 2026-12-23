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
 * 2. Optional `--check-consumers`: verifies sibling desktop (`SAGE_DESKTOP_REPO` / auto-detected
 *    `../Sanbao` or `../Sage`) and store (`SAGE_STORE_REPO` / `../Sage-2.0`) `contracts-pin.json`
 *    (or explicit `--consumer <path>`, highest priority) match Soul's `pin_format`, `contract_epoch`,
 *    `soul_pin_sha256`, and exact pinned file set.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, '..');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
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

export function checkReleaseTrain(root, consumerPaths = []) {
  const absRoot = path.resolve(root);
  const errors = [];

  const manifestPath = path.join(absRoot, 'docs/constitution-manifest.json');
  const pinPath = path.join(absRoot, 'docs/contracts/contracts-pin.json');
  const matrixPath = path.join(absRoot, 'docs/contracts/registries/sage-compatibility-matrix-v1.json');
  const errRegPath = path.join(absRoot, 'docs/contracts/registries/sage-error-codes-v1.json');
  const sanitPath = path.join(absRoot, 'docs/contracts/sage-d04-05-seller-sanitization-v1.json');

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
  let jsonOut = false;

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--root' && args[i + 1]) {
      root = args[++i];
    } else if (args[i] === '--check-consumers') {
      const desktopRoot = pickSiblingDir(['SAGE_DESKTOP_REPO', 'SAGE_SANBAO_REPO'], [
        path.resolve(root, '..', 'Sanbao'),
        path.resolve(root, '..', 'Sage'),
      ]);
      const storeRoot = pickSiblingDir(['SAGE_STORE_REPO'], [
        path.resolve(root, '..', 'Sage-2.0'),
      ]);
      consumers.push(path.join(desktopRoot, 'contracts-pin.json'));
      consumers.push(path.join(storeRoot, 'contracts-pin.json'));
    } else if (args[i] === '--consumer' && args[i + 1]) {
      consumers.push(args[++i]);
    } else if (args[i] === '--json') {
      jsonOut = true;
    }
  }

  const res = checkReleaseTrain(root, consumers);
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
