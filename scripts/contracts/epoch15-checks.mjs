/**
 * Epoch v1.5 contract checks (Wave E2-Soul / SDP-01 Data Substrate Promotion):
 * Validates the 4 promoted SDP-01 data-substrate schemas under docs/contracts/schemas/,
 * domain invariants (5 gold slices, G1..G4 silver gates, 7x7 settlement & <=29 zero-deduction,
 * WR-L0 inbound signal envelope, M06+M13 venous outcome feedback), and legacy spec dir removal.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const EPOCH15_PROMOTED_SCHEMA_SPECS = [
  ['schemas/sage-data-resolve-or-collect-v1.schema.json', 'urn:sage:contracts:data-substrate:resolve-or-collect:v1'],
  ['schemas/sage-gold-dataset-slice-v1.schema.json', 'urn:sage:contracts:data-substrate:gold-dataset-slice:v1'],
  ['schemas/sage-inbound-signal-envelope-v1.schema.json', 'urn:sage:contracts:data-substrate:inbound-signal-envelope:v1'],
  ['schemas/sage-outcome-feedback-v1.schema.json', 'urn:sage:contracts:data-substrate:outcome-feedback:v1'],
]

const EXPECTED_SLICE_KINDS = [
  'ReviewSlice',
  'ViralContentSlice',
  'CompetitorListingSlice',
  'AdCreativeSignalSlice',
  'TrendBenchmarkSlice',
]

const EXPECTED_STOP_STATES = [
  'running',
  'completed_ok',
  'stopped_by_user_pre_dispatch',
  'stopped_by_user_mid_flight',
  'aborted_upstream_error',
  'aborted_quality_gate',
  'unknown_timeout',
]

const EXPECTED_QUOTA_STATES = [
  'reserved_locked',
  'held_pending_reconcile',
  'settled_full',
  'settled_partial',
  'released_zero_credit',
  'released_low_sample_zero_credit',
  'refunded_post_appeal',
]

export function runEpoch15ContractChecks(ctx) {
  const { root, dir, check, assert, readJson, runPythonJson, localRefs } = ctx

  check('Epoch 1.5 four promoted SDP-01 schemas: Draft 2020-12, data-substrate URNs, v1.5, zero 1.5-rc & all $defs refs resolve', () => {
    const legacyDir = join(root, 'docs/specs/data-substrate-v1')
    if (existsSync(legacyDir)) {
      const residual = readdirSync(legacyDir).filter((f) => f.endsWith('.schema.json'))
      assert(residual.length === 0, `legacy docs/specs/data-substrate-v1 still has schemas: ${residual.join(', ')}`)
      assert(false, 'legacy directory docs/specs/data-substrate-v1 must not exist after Epoch 1.5 promotion')
    }

    let resolvedRefs = 0
    for (const [relPath, expectedId] of EPOCH15_PROMOTED_SCHEMA_SPECS) {
      const absPath = join(dir, relPath)
      assert(existsSync(absPath), `missing promoted Epoch 1.5 schema ${relPath}`)
      const rawText = readFileSync(absPath, 'utf8')
      assert(!rawText.includes('1.5-rc'), `${relPath}: residual 1.5-rc marker found`)
      assert(!rawText.includes('urn:sage:specs:data-substrate:'), `${relPath}: residual specs URN found`)
      assert(!rawText.includes('尚未晋升'), `${relPath}: residual candidate wording found`)

      const doc = readJson(relPath)
      assert(doc.$schema === 'https://json-schema.org/draft/2020-12/schema', `${relPath}: Draft 2020-12 $schema required`)
      assert(typeof doc.$id === 'string' && doc.$id.startsWith('urn:sage:contracts:data-substrate:'), `${relPath}: bad $id prefix`)
      assert(doc.$id === expectedId, `${relPath}: $id expected ${expectedId}, got ${doc.$id}`)
      assert(doc.contract_version === '1.5', `${relPath}: contract_version expected 1.5, got ${doc.contract_version}`)

      for (const ref of localRefs(doc)) {
        assert(ref.startsWith('#/$defs/'), `${relPath}: $ref must target #/$defs/*, got ${ref}`)
        const tokens = ref.slice(2).split('/').map((t) => t.replace(/~1/g, '/').replace(/~0/g, '~'))
        let cur = doc
        for (const tok of tokens) cur = cur?.[tok]
        assert(cur !== undefined, `${relPath}: unresolved $ref ${ref}`)
        resolvedRefs += 1
      }
    }
    assert(resolvedRefs >= 87, `expected >= 87 internal #/$defs/* references across 4 schemas, got ${resolvedRefs}`)

    const pin = readJson('contracts-pin.json')
    const topKeys = Object.keys(pin).sort()
    assert(
      JSON.stringify(topKeys) === JSON.stringify(['compatibility_matrix_ref', 'contract_epoch', 'contracts', 'generated_at', 'pin_format']),
      `contracts-pin.json must retain strictly 5 top-level keys, got ${topKeys.join(',')}`,
    )
    assert(pin.contract_epoch === '1.6' && pin.contracts.length === 51, 'contracts-pin.json must lock Epoch 1.6 with 51 entries')
    const tail = pin.contracts.slice(44, 48)
    assert(
      JSON.stringify(tail.map((r) => r.file)) === JSON.stringify(EPOCH15_PROMOTED_SCHEMA_SPECS.map(([rel]) => `docs/contracts/${rel}`)),
      'contracts-pin.json [44..47] must match the 4 sorted promoted SDP-01 schema paths',
    )
    assert(tail.every((r) => r.kind === 'schema' && r.contract_version === '1.5'), 'contracts-pin.json [44..47] metadata drift')
    return `4 promoted schemas / ${resolvedRefs} #/$defs/* refs resolved / legacy dir absent`
  })

  check('Epoch 1.5 domain rules: 5 gold slices, G1..G4 silver gates, 7x7 settlement & <=29 zero-deduction, WR-L0 inbound & M06+M13 venous feedback', () => {
    const resolve = readJson('schemas/sage-data-resolve-or-collect-v1.schema.json')
    const gold = readJson('schemas/sage-gold-dataset-slice-v1.schema.json')
    const inbound = readJson('schemas/sage-inbound-signal-envelope-v1.schema.json')
    const outcome = readJson('schemas/sage-outcome-feedback-v1.schema.json')

    for (const [label, got] of [
      ['resolve.SliceKind', resolve.$defs?.SliceKind?.enum],
      ['gold.slice_kind', gold.properties?.slice_kind?.enum],
      ['inbound.GoldSliceRef.slice_kind', inbound.$defs?.GoldSliceRef?.properties?.slice_kind?.enum],
      ['outcome.NmemWeightDelta.target_slice_kind', outcome.$defs?.NmemWeightDelta?.properties?.target_slice_kind?.enum],
    ]) {
      assert(JSON.stringify(got) === JSON.stringify(EXPECTED_SLICE_KINDS), `${label}: 5 gold slice enum drift`)
    }

    const gates = gold.$defs?.SanitizationAssertion
    for (const gKey of [
      'g1_pii_and_credentials_redacted',
      'g2_bidi_html_and_injection_quarantined',
      'g3_schema_sample_and_medical_claim_capped',
      'g4_public_signal_sovereignty_and_freshness_verified',
    ]) {
      assert(gates?.required?.includes(gKey) && gates?.properties?.[gKey]?.const === true, `Gold silver gate ${gKey} const=true missing`)
    }
    const ueb = gold.$defs?.UntrustedEvidenceBlock?.properties
    assert(ueb?.instruction_execution_allowed?.const === false && ueb?.bidi_and_html_stripped?.const === true && ueb?.sanitized_by_gate?.const === 'G2', 'UntrustedEvidenceBlock G2 guard drift')
    const revLowRule = (gold.$defs?.ReviewSlicePayload?.allOf ?? []).find((r) => r.if?.properties?.sample_count?.maximum === 29)
    assert(revLowRule?.then?.properties?.low_sample_zero_credit_triggered?.const === true, 'Gold ReviewSlice <=29 low-sample rule missing')

    const settle = resolve.$defs?.StoreRunDataSettlementRecord
    assert(JSON.stringify(settle?.properties?.run_stop_state?.enum) === JSON.stringify(EXPECTED_STOP_STATES), '7x7 run_stop_state enum drift')
    assert(JSON.stringify(settle?.properties?.quota_settlement_state?.enum) === JSON.stringify(EXPECTED_QUOTA_STATES), '7x7 quota_settlement_state enum drift')
    assert(settle?.properties?.ledger_authority?.const === 'sage_2_0_postgresql', 'settlement ledger_authority must be sage_2_0_postgresql')
    const lowSettle = (settle?.allOf ?? []).find((r) => r.if?.properties?.slice_kind?.const === 'ReviewSlice' && r.if?.properties?.sample_count?.maximum === 29)
    assert(
      lowSettle?.then?.properties?.settled_credits?.const === 0
        && JSON.stringify(lowSettle?.then?.properties?.quota_settlement_state?.not?.enum) === JSON.stringify(['settled_full', 'settled_partial']),
      'settlement <=29 zero-deduction rule drift',
    )

    const triage = inbound.$defs?.TriageBoundary?.properties
    assert(triage?.write_risk_level?.const === 'WR-L0' && triage?.target_inbox_track?.const === 'inbox_track_4_signal', 'inbound WR-L0 / track_4 lock drift')
    assert(triage?.auto_create_matter_allowed?.const === false && triage?.requires_human_initiative_decision?.const === true, 'inbound auto_create_matter_allowed=false lock drift')

    const srcMod = outcome.$defs?.SourceModuleRef?.properties
    const nmem = outcome.$defs?.NmemWeightDelta?.properties
    const consent = outcome.$defs?.TelemetryConsentGate?.properties
    assert(srcMod?.review_surface?.const === 'M06_outcomes_review_tab' && srcMod?.consent_surface?.const === 'M13_settings_privacy_export', 'outcome M06+M13 surface lock drift')
    assert(nmem?.ledger_persisted_first?.const === true && nmem?.prohibited_auto_promotion?.const === true && nmem?.d54_target_tier?.const === 'candidate_pool_weight_only', 'outcome venous ledger/promotion lock drift')
    assert(consent?.explicit_opt_in?.const === true && consent?.revocable_at_m13?.const === true && consent?.zero_telemetry_default_preserved?.const === true, 'outcome M13 consent gate drift')

    const py = String.raw`
import copy, json, sys
from jsonschema import Draft202012Validator, FormatChecker

res_s, gold_s, in_s, out_s = [json.load(open(p, encoding='utf-8')) for p in sys.argv[1:5]]
fc, errs = FormatChecker(), []
for label, s in [('resolve', res_s), ('gold', gold_s), ('inbound', in_s), ('outcome', out_s)]:
    Draft202012Validator.check_schema(s)

def expect_valid(label, s, doc, want):
    ok = not list(Draft202012Validator(s, format_checker=fc).iter_errors(doc))
    if ok != want: errs.append(f"{label}: expected {want}, got {ok}")

u1, u2, u3, h1, h2, t1 = '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', '33333333-3333-4333-8333-333333333333', 'a' * 64, 'b' * 64, '2026-12-29T00:00:00Z'
scope = {'schema_version': '1.0', 'brand': ['sage-demo'], 'market': ['US'], 'channel': ['amazon'], 'product': ['SKU-SYNTH-01'], 'period': {'mode': 'rolling_days', 'days': 30}, 'campaign': 'none'}
settle_ok = {'record_type': 'store_run_data_settlement', 'settlement_id': u1, 'store_run_id': u2, 'tenant_id': u3, 'billing_account_id': u1, 'operating_scope': scope, 'operating_scope_sha256': h1, 'slice_kind': 'ReviewSlice', 'dataset_version_id': 'GDS-20261229-REV001', 'sample_count': 25, 'run_stop_state': 'completed_ok', 'quota_settlement_state': 'released_low_sample_zero_credit', 'reserved_credits': 20, 'settled_credits': 0, 'refunded_credits': 0, 'unit_credit_cost_cny': '0.020', 'actual_provider_cost_cny': '0.10', 'settled_amount_cny': '0.00', 'ledger_authority': 'sage_2_0_postgresql', 'live_charge_enabled': False, 'reconciliation_required': False, 'recorded_at': t1}
expect_valid('settle_ok', res_s, settle_ok, True)
m = copy.deepcopy(settle_ok); m.update({'quota_settlement_state': 'settled_full', 'settled_credits': 20}); expect_valid('settle_le29_charged', res_s, m, False)
m = copy.deepcopy(settle_ok); m.update({'run_stop_state': 'running', 'quota_settlement_state': 'settled_full', 'sample_count': 40}); expect_valid('settle_7x7_illegal', res_s, m, False)

gold_ok = {'dataset_version_id': 'GDS-20261229-REV001', 'slice_kind': 'ReviewSlice', 'merkle_sha256': h2, 'operating_scope': scope, 'operating_scope_sha256': h1, 'untrusted_evidence_blocks': [{'block_id': 'UEB-SYNTH-01', 'source_uri_sha256': h1, 'captured_at': t1, 'content_excerpt': 'Clean excerpt.', 'instruction_execution_allowed': False, 'bidi_and_html_stripped': True, 'sanitized_by_gate': 'G2'}], 'provenance_passport': {'source_evidence_grade': 'L2_fixture_local', 'provider_class': 'synthetic_fixture', 'bronze_retained_in_lake_only': True, 'seller_private_oauth_used': False, 'captured_at': t1, 'freshness_ttl_hours': 72}, 'knowledge_governance': {'knowledge_tier': 'K7', 'half_life_days': 75, 'write_target': 'candidate_pool_only'}, 'scope_isolation': {'isolation_level': 'L4', 'tenant_id': u3}, 'synthetic_fixture_marker': {'fixture_id': 'DR-01', 'synthetic_tenant_id': 'SYN-TENANT-01', 'synthetic_sku_refs': ['SKU-SYNTH-01']}, 'sanitization_assertion': {'g1_pii_and_credentials_redacted': True, 'g2_bidi_html_and_injection_quarantined': True, 'g3_schema_sample_and_medical_claim_capped': True, 'g4_public_signal_sovereignty_and_freshness_verified': True}, 'payload': {'payload_kind': 'ReviewSlice', 'sku_ref': 'SKU-SYNTH-01', 'sample_count': 40, 'statistical_inference_allowed': True, 'low_sample_zero_credit_triggered': False, 'medical_claim_capped': True, 'rating_mean_str': '4.40', 'top_themes': ['fit']}}
expect_valid('gold_ok', gold_s, gold_ok, True)
m = copy.deepcopy(gold_ok); m['sanitization_assertion']['g2_bidi_html_and_injection_quarantined'] = False; expect_valid('gold_g2_bypass', gold_s, m, False)

in_ok = {'signal_id': 'SIG-20261229-VOC001', 'emitted_at': t1, 'operating_scope': scope, 'operating_scope_sha256': h1, 'dedupe_control': {'dedupe_key': 'sig-dedupe-20261229-0001', 'dedupe_window_hours': 24, 'first_seen_at': t1, 'duplicate_count': 0}, 'gold_slice_ref': {'dataset_version_id': 'GDS-20261229-REV001', 'slice_kind': 'ReviewSlice', 'merkle_sha256': h2, 'source_evidence_grade': 'L2_fixture_local'}, 'untrusted_evidence_excerpt': {'block_id': 'UEB-SYNTH-01', 'summary_text': 'Signal summary.', 'instruction_execution_allowed': False, 'bidi_and_html_stripped': True}, 'triage_boundary': {'write_risk_level': 'WR-L0', 'target_inbox_track': 'inbox_track_4_signal', 'auto_create_matter_allowed': False, 'requires_human_initiative_decision': True, 'target_value_streams': ['BVS-01'], 'suggested_seat_ids': ['AGT-006']}}
expect_valid('in_ok', in_s, in_ok, True)
m = copy.deepcopy(in_ok); m['triage_boundary']['auto_create_matter_allowed'] = True; expect_valid('in_auto_matter', in_s, m, False)

out_ok = {'feedback_id': 'OFB-20261229-MAT001', 'matter_id': 'MAT-2026-0001', 'recorded_at': t1, 'source_module_ref': {'review_surface': 'M06_outcomes_review_tab', 'consent_surface': 'M13_settings_privacy_export'}, 'review_outcome': {'verdict': 'met', 'attribution_grade': 'unattributable', 'observation_window_days': 21, 'reviewer_kind': 'human', 'reviewer_role': 'ops_lead'}, 'nmem_weight_delta': {'target_slice_kind': 'ReviewSlice', 'target_dataset_version_id': 'GDS-20261229-REV001', 'delta': 0.04, 'ledger_authority': 'sage_2_0_postgresql', 'ledger_persisted_first': True, 'prohibited_auto_promotion': True, 'd54_target_tier': 'candidate_pool_weight_only'}, 'deidentification_manifest': {'pii_stripped': True, 'seller_internal_identifiers_stripped': True, 'real_asin_stripped': True, 'raw_bronze_excluded': True, 'd04_05_ruleset_version': '1.4'}, 'telemetry_consent_gate': {'explicit_opt_in': True, 'revocable_at_m13': True, 'consent_recorded_at': t1, 'zero_telemetry_default_preserved': True}}
expect_valid('out_ok', out_s, out_ok, True)
m = copy.deepcopy(out_ok); m['nmem_weight_delta']['prohibited_auto_promotion'] = False; expect_valid('out_auto_promote', out_s, m, False)
print(json.dumps({'errs': errs}))
`
    const res = runPythonJson(py, EPOCH15_PROMOTED_SCHEMA_SPECS.map(([rel]) => join(dir, rel)))
    assert(res.errs.length === 0, `Epoch 1.5 validator errors: ${res.errs.join('; ')}`)
    return '5 slices / G1..G4 / 7x7 & <=29 0-credit / WR-L0 / M06+M13 venous loop + 9 vectors'
  })
}
