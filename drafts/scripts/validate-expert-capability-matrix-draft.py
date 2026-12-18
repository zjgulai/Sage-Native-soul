#!/usr/bin/env python3
"""Mechanical consistency checks for the expert capability matrix draft."""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MD_PATH = ROOT / 'drafts/analysis/analysis-expert-capability-matrix-draft-20261215.md'
JSON_PATH = ROOT / 'drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json'


def fail(msg: str, errors: list[str]) -> None:
    errors.append(msg)


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []
    md = MD_PATH.read_text(encoding='utf-8')
    data = json.loads(JSON_PATH.read_text(encoding='utf-8'))
    summary = data['summary']

    # Metadata and required framing.
    header = md.split('---', 2)[1]
    for required in [
        'title: 53席专家能力矩阵草稿',
        'status: draft',
        'doc_type: analysis',
        'source: human+ai',
    ]:
        if required not in header:
            fail(f'metadata missing: {required}', errors)

    for required in [
        '证据链只按卡片 frontmatter 的 `source` arXiv ID 关联',
        '30 张 E3 全部是 L2 fixture/dry-run',
        'E3 表示证据边界最干净，不表示技术证据最强',
        'exact-ID 重叠为 0',
        'PRD 版本演进缺口',
        '__MIGRATED_TO_AI_NLP_VOC__',
        'external_migrated',
    ]:
        if required not in md:
            fail(f'required framing missing: {required}', errors)

    # Count rendered rows in their own sections.
    sec4 = md.split('## 4. 53 席总览', 1)[1].split('## 5. 逐职责槽矩阵', 1)[0]
    seat_rows = re.findall(r'^\| `(?:AGT|MGT)-\d{3}` ', sec4, re.M)
    slot_rows = re.findall(r'^\| `SKILL-(?:AGT|MGT)-\d{3}-\d{2}` ', md, re.M)
    sec8 = md.split('## 8. 全量显式专家卡索引', 1)[1].split('## 9. missing lookup', 1)[0]
    card_rows = re.findall(r'^\| `Skill-[^`]+` \|', sec8, re.M)
    for name, actual, expected in [
        ('seat rows', len(seat_rows), 53),
        ('slot rows', len(slot_rows), 167),
        ('card rows', len(card_rows), 250),
    ]:
        if actual != expected:
            fail(f'{name}: {actual} != {expected}', errors)

    # JSON object counts and closed sums.
    if len(data['seats']) != 53:
        fail('json seats != 53', errors)
    if len(data['slots']) != 167:
        fail('json slots != 167', errors)
    if len(data['cards']) != 250:
        fail('json cards != 250', errors)
    if len({r['slot_id'] for r in data['slots']}) != 167:
        fail('duplicate slot ids', errors)
    if len({c['id'] for c in data['cards']}) != 250:
        fail('duplicate card ids', errors)
    for key, expected in [
        ('slot_status', 167),
        ('direct_coverage', 167),
        ('evidence_tiers', 250),
        ('card_recommendations', 250),
    ]:
        if sum(summary[key].values()) != expected:
            fail(f'{key} sum != {expected}', errors)

    # Cross-link integrity.
    cards = {c['id']: c for c in data['cards']}
    for row in data['slots']:
        for cand in row['candidates']:
            card = cards.get(cand['id'])
            if not card:
                fail(f"unknown candidate {cand['id']} in {row['slot_id']}", errors)
                continue
            if row['seat'] not in card['seats']:
                fail(f"seat mismatch {row['seat']} / {cand['id']}", errors)

    # Evidence tier consistency.
    for card in data['cards']:
        if card['tier'] == 'E3' and not card['business_boundary']:
            fail(f"E3 without business boundary: {card['id']}", errors)
        if card['tier'] in {'E2', 'E3'} and not card['local_repro']:
            fail(f"{card['tier']} without local repro: {card['id']}", errors)
        if card['tier'] == 'E0' and (card['claim_files'] or card['verification_files']):
            fail(f"E0 with evidence files: {card['id']}", errors)

    # The known contamination guard: related-work arXiv IDs must not be evidence.
    cross = cards.get('Skill-Crossborder-Shop-Arena-Long-Horizon-Eval')
    if cross and cross['tier'] in {'E2', 'E3'}:
        fail('Crossborder Shop Arena regressed to local-repro evidence tier', errors)

    # Detailed Markdown table shape: five cells means six unescaped pipes.
    def unescaped_pipes(line: str) -> int:
        return len(re.findall(r'(?<!\\)\|', line))
    bad = [
        line[:120]
        for line in md.splitlines()
        if re.match(r'^\| `SKILL-(?:AGT|MGT)-', line) and unescaped_pipes(line) != 6
    ]
    if bad:
        fail(f'bad detail table row shape: {bad[:3]}', errors)

    # Cross-surface facts that are easy to misread if config metadata is confused with orchestration evidence.
    selected = [c for c in data['cards'] if c['selected117']]
    if len(selected) != 21:
        fail(f'117-overlap card count {len(selected)} != 21', errors)
    direct_tags = sum(c['selected117'].count('direct-candidate') for c in selected)
    supporting_tags = sum(c['selected117'].count('supporting') for c in selected)
    if (direct_tags, supporting_tags) != (15, 9):
        fail(f'117 direct/supporting tags {(direct_tags, supporting_tags)} != (15, 9)', errors)
    for key in ['workflowRefs', 'playbookRefs', 'riskRefs', 'agentRefs']:
        total = sum(c[key] for c in data['cards'])
        if total != 0:
            fail(f'{key} total {total} != 0', errors)
    pool_only = sorted(c['id'] for c in data['cards'] if c['seat_pool_only'])
    if pool_only != ['Skill-EviBench-Missing-Conflicting-Evidence', 'Skill-LiveThinking-Realtime-Reasoning-RL']:
        fail(f'unexpected pool-only cards {pool_only}', errors)
    gaps = sorted(r['slot_id'] for r in data['slots'] if r['status'] == 'GAP')
    if gaps != ['SKILL-AGT-014-02', 'SKILL-AGT-027-03']:
        fail(f'unexpected hard gaps {gaps}', errors)

    # Input snapshot hashes should stay attached and match current source files.
    import hashlib
    project_root = ROOT.parent.parent if ROOT.parent.name == 'Sage_hub' else ROOT.parent
    p2s_root = Path(os.environ.get('PAPER_TO_SKILLS_ROOT', str(project_root / 'paper_to_skills'))).expanduser().resolve()
    sage_product_root = Path(os.environ.get('SAGE_PRODUCT_ROOT', str(ROOT.parent / 'Sage'))).expanduser().resolve()
    hash_paths = {
        'orgmap_sha256_12': p2s_root / 'paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json',
        'sage_html_sha256_12': ROOT / 'docs/product/sage-prd-native-operating-system-blueprint-stable.html',
        'product_registry_sha256_12': sage_product_root / 'apps/sage-shell/src/product/expert-registry.generated.ts',
    }
    for key, path in hash_paths.items():
        if not summary['inputs'].get(key):
            fail(f'missing input hash {key}', errors)
        elif path.exists():
            actual = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
            if actual != summary['inputs'][key]:
                warnings.append(f'input drift after dated snapshot {key}: current {actual} != snapshot {summary["inputs"][key]}')
        else:
            warnings.append(f'input path unavailable for drift check {key}: {path}')

    result = {
        'ok': not errors,
        'errors': errors,
        'warnings': warnings,
        'counts': {
            'seat_rows': len(seat_rows),
            'slot_rows': len(slot_rows),
            'card_rows': len(card_rows),
            'markdown_lines': len(md.splitlines()),
        },
        'summary': {
            'slot_status': summary['slot_status'],
            'direct_coverage': summary['direct_coverage'],
            'evidence_tiers': summary['evidence_tiers'],
            'card_recommendations': summary['card_recommendations'],
            'local_repro_grade_by_tier': summary.get('local_repro_grade_by_tier'),
        },
    }
    if '--write-tmp' in sys.argv:
        out = ROOT / 'tmp/expert-capability-matrix-validation.json'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == '__main__':
    sys.exit(main())
