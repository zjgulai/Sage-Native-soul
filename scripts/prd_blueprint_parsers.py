#!/usr/bin/env python3
"""Pure deterministic parsers reading Sage-Native-soul upstream Markdown & JSON truth.

Used by scripts/sync_prd_blueprint_html.py to keep the formal offline HTML blueprint
100% derived from tracked repository truth without external or tmp/ dependencies.
"""
from __future__ import annotations

import json
import re
from pathlib import Path


def clean_md_inline(text: str) -> str:
    """Strip Markdown links/emphasis into clean plain prose for JSON embedding."""
    out = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    out = out.replace("**", "").replace("~~", "").replace("`", "")
    out = re.sub(r"<a\s+id=[\"'][^\"']+[\"']\s*></a>", "", out)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def clean_table_cell(cell: str) -> str:
    out = cell.replace("<br>", "；").replace("<br/>", "；").replace("<br />", "；")
    return clean_md_inline(out)


def decision_group_for(num: int) -> str:
    if 1 <= num <= 6:
        return "经营结果与交付"
    if 7 <= num <= 12 or num in (59, 60):
        return "组织能力与产品化"
    if 13 <= num <= 18:
        return "部署主权与委托授权"
    if 19 <= num <= 24:
        return "资源目标信号与证据"
    if 25 <= num <= 30:
        return "学习胜任接责与结案"
    if 31 <= num <= 36:
        return "决定规则例外与承诺"
    if 37 <= num <= 42:
        return "权利时限排程与并发"
    if 43 <= num <= 48:
        return "配置演进复核与专家生命周期"
    if (49 <= num <= 58) or num == 61:
        return "Sage产品落地与工程收口"
    if 62 <= num <= 84:
        return "首批施工与治理裁决"
    if 85 <= num <= 86:
        return "专家模板与首链落地"
    raise ValueError(f"unmapped decision number: D-{num:02d}")


def parse_glossary(context_md_path: Path) -> list[dict[str, str]]:
    text = context_md_path.read_text(encoding="utf-8")
    lines = text.splitlines()
    group = ""
    glossary: list[dict[str, str]] = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("## "):
            group = clean_md_inline(line[3:].strip())
        elif line.startswith("**") and "**：" in line:
            m = re.match(r"^\*\*([^*]+)\*\*：(.*)$", line)
            if m:
                term = clean_md_inline(m.group(1))
                desc = clean_md_inline(m.group(2))
                avoid = ""
                if i + 1 < len(lines) and lines[i + 1].strip().startswith("_避免混用_："):
                    avoid_raw = lines[i + 1].strip()[len("_避免混用_："):]
                    avoid = clean_md_inline(avoid_raw).rstrip("。")
                    i += 1
                glossary.append({
                    "group": group,
                    "term": term,
                    "desc": desc,
                    "avoid": avoid,
                })
        i += 1

    if len(glossary) != 106:
        raise AssertionError(f"expected 106 glossary terms in CONTEXT.md, got {len(glossary)}")
    term_names = {g["term"] for g in glossary}
    for required_term in (
        "专家模板",
        "供给准入七维门禁（GATE-ADM-7D）",
        "运行就绪七维门禁（GATE-RUN-7D）",
    ):
        if required_term not in term_names:
            raise AssertionError(f"missing required glossary term: {required_term}")
    return glossary


def parse_decisions(decisions_md_path: Path) -> list[dict[str, object]]:
    text = decisions_md_path.read_text(encoding="utf-8")
    blocks = re.split(r"(?m)^(?=### D-\d{2}｜)", text)
    label_map = {
        "决定": "decision",
        "案例": "case",
        "案例与边界": "case",
        "方案": "scheme",
        "备选与取舍": "tradeoff",
        "待确认": "pending",
    }
    decisions: list[dict[str, object]] = []
    for block in blocks:
        if not block.startswith("### D-"):
            continue
        lines = block.splitlines()
        head = re.match(r"^### (D-(\d{2}))｜(.+)$", lines[0].strip())
        if not head:
            continue
        did, num_str, title = head.group(1), head.group(2), clean_md_inline(head.group(3))
        num = int(num_str)
        body_lines: list[str] = []
        for raw_line in lines[1:]:
            if raw_line.startswith("[返回索引](#index)") or raw_line.startswith("<!--"):
                break
            if raw_line.startswith("## "):
                break
            body_lines.append(raw_line)

        buckets: dict[str, list[str]] = {
            "decision": [],
            "case": [],
            "scheme": [],
            "tradeoff": [],
            "pending": [],
        }
        cur_key: str | None = None
        for raw_line in body_lines:
            s = raw_line.strip()
            if not s or s.startswith("<a id="):
                continue
            fm = re.match(r"^\*\*(决定|案例|案例与边界|方案|备选与取舍|待确认)\*\*(?:（[^）]*）)?：(.*)$", s)
            if fm:
                cur_key = label_map[fm.group(1)]
                rest = fm.group(2).strip()
                if rest:
                    buckets[cur_key].append(rest)
                continue
            if cur_key == "case" and re.match(r"^\d+\.\s+\*\*[^*]+\*\*：", s):
                cur_key = "decision"
            if cur_key:
                buckets[cur_key].append(s)

        decisions.append({
            "id": did,
            "num": num,
            "title": title,
            "group": decision_group_for(num),
            "decision": clean_md_inline(" ".join(buckets["decision"])),
            "case": clean_md_inline(" ".join(buckets["case"])),
            "scheme": clean_md_inline(" ".join(buckets["scheme"])),
            "tradeoff": clean_md_inline(" ".join(buckets["tradeoff"])),
            "pending": clean_md_inline(" ".join(buckets["pending"])),
        })

    decisions.sort(key=lambda d: int(d["num"]))
    expected_ids = [f"D-{i:02d}" for i in range(1, 87)]
    actual_ids = [str(d["id"]) for d in decisions]
    if actual_ids != expected_ids:
        raise AssertionError(f"decisions id sequence mismatch: got {len(actual_ids)} ({actual_ids[:3]}..{actual_ids[-3:]})")
    return decisions


def parse_cold_packs(
    seat_bindings_path: Path,
    modules_md_path: Path,
    experts: list[dict[str, object]],
) -> list[dict[str, object]]:
    bindings = json.loads(seat_bindings_path.read_text(encoding="utf-8"))
    bundles = bindings.get("cold_start_bundles", [])
    if [len(b["required_seat_ids"]) for b in bundles] != [5, 5, 6]:
        raise AssertionError("seat-bindings.v1.json cold_start_bundles must have [5, 5, 6] required seats")

    alias_by_id = {str(e["id"]): str(e["alias"]) for e in experts}
    modules_text = modules_md_path.read_text(encoding="utf-8")
    part_e = modules_text.split("### 首批三大标准冷启动行业能力包", 1)[1].split("## Part F｜", 1)[0]
    table_rows = [
        line for line in part_e.splitlines()
        if line.strip().startswith("| **包 ")
    ]
    if len(table_rows) != 3:
        raise AssertionError(f"expected 3 cold-start rows in Part E, got {len(table_rows)}")

    def fmt_seats(ids: list[str]) -> str:
        return "、".join(f"{sid} {alias_by_id.get(sid, '')}".strip() for sid in ids)

    cold_packs: list[dict[str, object]] = []
    for idx, (bundle, row) in enumerate(zip(bundles, table_rows), 1):
        cells = [c.strip() for c in row.strip().strip("|").split("|")]
        if len(cells) < 6:
            raise AssertionError(f"malformed cold-start table row {idx}: {row}")
        req_ids = list(bundle["required_seat_ids"])
        opt_ids = list(bundle["optional_seat_ids"])
        mgt_ids = list(bundle.get("readonly_oversight_seat_ids", []))
        oversight_note = f"（管理席 {'/'.join(mgt_ids)} 只读监督）" if mgt_ids else ""
        experts_summary = (
            f"核心必选 {len(req_ids)} 席（all）：{fmt_seats(req_ids)} ｜ "
            f"阶段二可选（optional）：{fmt_seats(opt_ids)}{oversight_note}"
        )
        cold_packs.append({
            "bundle_id": bundle["bundle_id"],
            "slug": bundle["slug"],
            "name": clean_table_cell(cells[0]),
            "flows": " + ".join(bundle["value_streams"]),
            "required_count": len(req_ids),
            "required_seat_ids": req_ids,
            "optional_seat_ids": opt_ids,
            "readonly_oversight_seat_ids": mgt_ids,
            "experts": experts_summary,
            "sources": clean_table_cell(cells[4]),
            "goal": clean_table_cell(cells[5]),
        })
    return cold_packs


def parse_replay_gates(master_md_path: Path) -> list[dict[str, object]]:
    text = master_md_path.read_text(encoding="utf-8")
    sec = text.split("### 7.2 研发上线总验收门禁清单", 1)[1].split("### 7.3 ", 1)[0] if "### 7.3 " in text else text.split("### 7.2 研发上线总验收门禁清单", 1)[1]
    gates: list[dict[str, object]] = []
    for m in re.finditer(r"(?m)^(\d+)\.\s+\*\*`(RG-0\d)`\s+([^*]+)\*\*：(.+)$", sec):
        gates.append({
            "num": int(m.group(1)),
            "id": m.group(2),
            "title": f"{m.group(2)}｜{clean_md_inline(m.group(3))}",
            "desc": clean_md_inline(m.group(4)),
        })
    if [g["id"] for g in gates] != [f"RG-0{i}" for i in range(1, 8)]:
        raise AssertionError(f"expected RG-01..RG-07 in master-stable.md, got {[g['id'] for g in gates]}")
    return gates


def parse_promotion_ladder(audit_md_path: Path) -> list[dict[str, str]]:
    text = audit_md_path.read_text(encoding="utf-8")
    sec = text.split("### 7.2 `M0 → M4` 五级刚性净室晋级阶梯与门禁矩阵", 1)[1]
    ladder: list[dict[str, str]] = []
    for line in sec.splitlines():
        s = line.strip()
        if not s.startswith("| **`M"):
            continue
        cells = [c.strip() for c in s.strip("|").split("|")]
        if len(cells) < 4:
            continue
        sm = re.search(r"`(M[0-4])`", cells[0])
        if not sm:
            continue
        ladder.append({
            "id": sm.group(1),
            "stage": clean_table_cell(cells[0]),
            "assets": clean_table_cell(cells[1]),
            "gates": clean_table_cell(cells[2]),
            "ledger": clean_table_cell(cells[3]),
        })
    if [x["id"] for x in ladder] != ["M0", "M1", "M2", "M3", "M4"]:
        raise AssertionError(f"expected M0..M4 promotion ladder, got {[x['id'] for x in ladder]}")
    return ladder


def parse_deterministic_calculators(calc_schema_path: Path, modules_md_path: Path) -> list[dict[str, object]]:
    schema = json.loads(calc_schema_path.read_text(encoding="utf-8"))
    kinds: list[str] = list(schema.get("calculator_kinds", []))
    if len(kinds) != 4:
        raise AssertionError(f"expected 4 calculator_kinds in schema, got {len(kinds)}")

    modules_text = modules_md_path.read_text(encoding="utf-8")
    sec = modules_text.split("### D.8 确定性核算器工具契约硬边界", 1)[1].split("## Part E｜", 1)[0]
    rows = [line for line in sec.splitlines() if re.match(r"^\|\s*\*\*[1-4]\.", line.strip())]
    if len(rows) != 4:
        raise AssertionError(f"expected 4 calculator rows in Part D.8, got {len(rows)}")

    calculators: list[dict[str, object]] = []
    for idx, (kind, row) in enumerate(zip(kinds, rows), 1):
        cells = [c.strip() for c in row.strip().strip("|").split("|")]
        calculators.append({
            "num": idx,
            "kind": kind,
            "title": clean_table_cell(cells[0]),
            "formula_boundary": clean_table_cell(cells[1]),
            "fail_closed_rule": clean_table_cell(cells[2]),
            "baseline_status": clean_table_cell(cells[3]),
        })
    return calculators


def parse_contracts_pin(contracts_pin_path: Path) -> dict[str, object]:
    pin = json.loads(contracts_pin_path.read_text(encoding="utf-8"))
    contracts = list(pin.get("contracts", []))
    manifest_path = contracts_pin_path.resolve().parents[2] / "docs" / "constitution-manifest.json"
    expected_count = 36
    if manifest_path.is_file():
        expected_count = int(json.loads(manifest_path.read_text(encoding="utf-8")).get("pinned_contracts_count", expected_count))
    if len(contracts) != expected_count:
        raise AssertionError(f"expected {expected_count} pinned contracts in contracts-pin.json, got {len(contracts)}")
    return {
        "pin_format": pin["pin_format"],
        "contract_epoch": pin.get("contract_epoch", "1.1"),
        "baseline_date": pin.get("generated_at", "2026-12-21"),
        "count": len(contracts),
        "contracts": [
            {
                "file": c["file"],
                "kind": c["kind"],
                "contract_version": c["contract_version"],
                "sha256": c["sha256"],
                "sha256_16": c["sha256"][:16],
            }
            for c in contracts
        ],
    }
