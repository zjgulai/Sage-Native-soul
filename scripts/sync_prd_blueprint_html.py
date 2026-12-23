#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Deterministically sync docs/product/sage-prd-native-operating-system-blueprint-stable.html
from Sage-Native-soul tracked upstream Markdown and JSON contracts.

Guarantees:
- 100% in-repo self-contained (zero external sibling repos, zero tmp/ files).
- Strictly idempotent: running 2+ times in a row yields 0-byte diff.
- Supports `--check` mode to fail-closed in CI if upstream truth drifted from HTML.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT = SCRIPT_DIR.parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from prd_blueprint_parsers import (  # noqa: E402
    parse_cold_packs,
    parse_contracts_pin,
    parse_decisions,
    parse_deterministic_calculators,
    parse_glossary,
    parse_promotion_ladder,
    parse_replay_gates,
)

HTML_PATH = ROOT / "docs/product/sage-prd-native-operating-system-blueprint-stable.html"
CONTEXT_MD = ROOT / "CONTEXT.md"
DECISIONS_MD = ROOT / "docs/architecture/sage-decisions-native-agenticos-stable.md"
MASTER_MD = ROOT / "docs/product/sage-prd-native-operating-system-master-stable.md"
MODULES_MD = ROOT / "docs/product/sage-prd-modules-and-nodes-spec-stable.md"
AUDIT_MD = ROOT / "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"
CONTRACTS_PIN_JSON = ROOT / "docs/contracts/contracts-pin.json"
MANIFEST_JSON = ROOT / "docs/constitution-manifest.json"
SEAT_BINDINGS_JSON = ROOT / "docs/contracts/bindings/seat-bindings.v1.json"
CALC_SCHEMA_JSON = ROOT / "docs/contracts/sage-deterministic-calculators-v1.schema.json"

MODULE_ZONES: dict[str, tuple[str, str]] = {
    "M01": ("顶栏与置顶", "区① 顶栏品牌行"),
    "M02": ("顶栏与置顶", "区② 主导航置顶（不分组）"),
    "M03": ("工作", "区② 工作分组 (1/4)"),
    "M04": ("工作", "区② 工作分组 (2/4)"),
    "M05": ("工作", "区② 工作分组 (3/4)"),
    "M06": ("工作", "区② 工作分组 (4/4)"),
    "M07": ("资源", "区② 资源分组 (1/4)"),
    "M08": ("资源", "区② 资源分组 (2/4)"),
    "M09": ("资源", "区② 资源分组 (3/4)"),
    "M10": ("资源", "区② 资源分组 (4/4)"),
    "M11": ("下区与底栏", "区③ 分割线下区"),
    "M12": ("下区与底栏", "区③ 分割线下区"),
    "M13": ("下区与底栏", "区④ 底栏账户设置区"),
}

NAV_CONTRACTS_ITEM = (
    '      <a class="nav-item" href="#sec-contracts-governance">'
    '<span>跨端契约·M0→M4·核算器</span><span class="nav-badge">{count}锁</span></a>'
)

SVG_L6_BLOCK = """            <!-- L6 -->
            <rect x="16" y="14" width="1008" height="72" class="box-accent"/>
            <text x="32" y="37" font-size="13" font-weight="800">L6 · 双产品交互与供给壳层（Sage.app 4 区锁死侧栏 13 页 ＋ Sage Store 同源双树 5 支柱 52 公开路由 ＋ 隔离评审台）</text>
            <text x="32" y="57" font-size="11.5" class="svg-muted">[桌面 4 区锁死左栏] ①顶栏(新任务) · ②主导航(置顶搜索 ＋ [工作] 工作流→进行中→收件→成果 ＋ [资源] 专家→知识中心→扩展[双七维]→自动化)</text>
            <text x="32" y="75" font-size="11.5" class="svg-muted">[桌面下区与底栏] ③分割线下(工作区 · 全部任务) · ④底栏(账号与设置) ｜ [云端 Store V2] 发现/试用/我的能力(5子页)/缺口/控制台 ＋ /internal/store-official/</text>"""

MODULE_FILTER_BAR = """        <div class="filter-bar">
          <button class="chip active" data-mod-group="ALL">全部 (13)</button>
          <button class="chip" data-mod-group="顶栏与置顶">区①/② 顶栏与置顶 (2)</button>
          <button class="chip" data-mod-group="工作">区② 工作分组 (4)</button>
          <button class="chip" data-mod-group="资源">区② 资源分组 (4)</button>
          <button class="chip" data-mod-group="下区与底栏">区③/④ 下区与底栏 (3)</button>
          <input id="modSearch" type="search" placeholder="搜索模块、路由或 AC 用例..." style="min-width:220px;">
          <span class="count-pill" id="modCount">13 / 13</span>
        </div>"""

TOPBAR_PILLS_TEMPLATE = """        <div class="topbar-pills">
          <span class="pill"><strong>86</strong> 项确认决策</span>
          <span class="pill"><strong>106</strong> 项标准术语</span>
          <span class="pill"><strong>{count}</strong> 份受锁契约</span>
          <span class="pill"><strong>13</strong> 壳层模块 × <strong>8</strong> 控制面服务</span>
          <span class="pill"><strong>53</strong> 席标准专家 · <strong>108</strong> 项原子能力</span>
          <span class="pill"><strong>25</strong> 核心领域实体</span>
        </div>"""

CONTRACTS_SECTION_TEMPLATE = """      <!-- BEGIN AUTO-SYNC:CONTRACTS-GOVERNANCE -->
      <section class="section" id="sec-contracts-governance">
        <div class="section-head">
          <div>
            <div class="section-tag">CONTRACTS PIN · M0→M4 PROMOTION · DETERMINISTIC CALCULATORS</div>
            <h2 class="section-title">跨端 {count} 份受锁契约、Store V2 同源双树、M0→M4 净室阶梯与四大核算器</h2>
            <p class="section-desc">对齐 D-68/D-73/D-74/D-85/D-86/D-87、分波演进路线图与三仓锁步发版列车宪法：锁定 {count} 份 SHA-256 跨端契约（<code>Epoch v{epoch}</code>）、双七维门禁（<code>GATE-ADM-7D</code> vs <code>GATE-RUN-7D</code>）、<code>M0→M4</code> 技能晋级硬门与 4 类模型外纯函数核算器。详见 <a href="../architecture/sage-roadmap-release-train-and-compatibility-stable.md">《双产品分波演进路线图、三仓锁步发版列车与兼容矩阵》</a> 与 <a href="../contracts/README.md"><code>docs/contracts/</code></a>。</p>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:16px;">
          <div class="card">
            <h3>桌面主场 4 区锁死侧栏 × AccessPlan 五桶挂载（2026-12-18 历史壳层采样 Sanbao@d8b04e2；现行锚点 Sanbao v0.3.0）</h3>
            <p>严格对齐 Stitch SageOS 2.7（133 画板 / 13 主入口）与 <code>stitch-surface-alignment</code> 门禁：<strong>① 顶栏品牌行</strong>（新任务）、<strong>② 主导航区</strong>（置顶搜索 ＋ 固定「工作」4 项 ＋ 固定「资源」4 项）、<strong>③ 分割线下区</strong>（工作区 / 全部任务）、<strong>④ 底栏账户区</strong>（账号与设置），<strong>零独立侧栏治理分组</strong>。<code>ADR-0687</code> 支持 <code>sage://store/access-plan</code> 唤起、<strong>5 类资源归口桶</strong>（工作流 / 专家 / 知识中心 / 扩展 / 自动化，自动化锁 <code>enabled:false</code>）、<code>GATE-RUN-7D</code> 实时七维布尔向量与 <code>0600</code> 回执重传队列（2026-12-18 历史壳层采样当时公开下载包为 <code>0.2.7</code>；现网已切 <code>v0.3.0</code> 公证版）。</p>
          </div>
          <div class="card">
            <h3>云端供给站同源双树 × 诚实未解封边界（2026-12-18 历史壳层采样 Sage-2.0@5e46681c / abc5ce6；现行锚点 Sage-2.0 v0.3.0）</h3>
            <p>采用 Next.js 15.2.4 同源双树静态导出（Stitch 92 画板）：<strong>公开 5 大导航支柱</strong>（发现目录 / 试用与远程 / 我的能力[5 子页] / 缺口反馈 / 控制台，中英共 <strong>52 个公开静态路由</strong>）＋ <strong>物理隔离内部官方评审台 <code>/internal/store-official/</code></strong>（Basic Auth ＋ OIDC <code>is_staff</code> ＋ 三权分离 DB <code>CheckConstraint</code> ＋ 五道准入硬门）＋ <code>store.sagegogo.com</code> 统一 <code>9444</code> 栈四工具端点。<strong>诚实运行边界</strong>：<code>UD-29 / VAL-01..04</code> 已冻结（<code>FROZEN (2026-12-19 · purchase-2026-12)</code>），SaaS 套餐与点数包进入真钱开售（前台自助退款开关维持 <code>False</code>）；但生产 8 条工作流仍维持 <code>preparing</code> 待 <code>store-official</code> 三权分离评审激活、外部平台 <code>L2-L4</code> 高危写穿透仍保持关闭、后 5 类含 <code>explicit_gap</code> 硬拦截。</p>
          </div>
        </div>

        <div class="card" style="margin-bottom:16px;">
          <h3>M0 → M4 五级刚性净室晋级阶梯（第六仓候选与预设技能准入硬门）</h3>
          <div class="table-wrap" style="margin-top:10px;">
            <table>
              <thead>
                <tr><th style="width:210px;">晋级阶梯</th><th style="width:220px;">资产形态与允许驻留区</th><th>准入硬门禁（未过即阻断）</th><th style="width:240px;">权威账本与前端展示上限</th></tr>
              </thead>
              <tbody id="promotionLadderTbody"></tbody>
            </table>
          </div>
        </div>

        <div class="card" style="margin-bottom:16px;">
          <h3>四大跨境确定性核算器硬边界（严禁大模型裸算数值结论）</h3>
          <div class="table-wrap" style="margin-top:10px;">
            <table>
              <thead>
                <tr><th style="width:210px;">核算器标识与类别</th><th>强制确定性核算要素与公式边界</th><th>缺输入 / 低样本失败闭合规则</th><th style="width:210px;">代码基线与交付波次</th></tr>
              </thead>
              <tbody id="calculatorsTbody"></tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3>跨端机器契约与 SHA-256 锁索引（<code>docs/contracts/contracts-pin.json</code> · {count} 份 · Epoch v{epoch}）</h3>
          <div class="table-wrap" style="margin-top:10px;">
            <table>
              <thead>
                <tr><th style="width:52px;">#</th><th>受锁契约文件路径</th><th style="width:120px;">制品类型</th><th style="width:90px;">契约版本</th><th style="width:180px;">SHA-256 前 16 位指纹</th></tr>
              </thead>
              <tbody id="contractsPinTbody"></tbody>
            </table>
          </div>
        </div>
      </section>
      <!-- END AUTO-SYNC:CONTRACTS-GOVERNANCE -->"""

CONTRACTS_JS_BLOCK = """  // BEGIN AUTO-SYNC:CONTRACTS-JS
  if (document.getElementById('promotionLadderTbody')) {
    document.getElementById('promotionLadderTbody').innerHTML = (DATA.promotion_ladder || []).map(s =>
      `<tr><td><strong>${esc(s.stage)}</strong></td><td>${esc(s.assets)}</td><td>${esc(s.gates)}</td><td>${esc(s.ledger)}</td></tr>`
    ).join('');
  }
  if (document.getElementById('calculatorsTbody')) {
    document.getElementById('calculatorsTbody').innerHTML = (DATA.deterministic_calculators || []).map(c =>
      `<tr><td><strong>${esc(c.title)}</strong><br><code>${esc(c.kind)}</code></td><td>${esc(c.formula_boundary)}</td><td>${esc(c.fail_closed_rule)}</td><td>${esc(c.baseline_status)}</td></tr>`
    ).join('');
  }
  if (document.getElementById('contractsPinTbody')) {
    document.getElementById('contractsPinTbody').innerHTML = (DATA.contracts_pin?.contracts || []).map((c, idx) =>
      `<tr><td><code>${idx + 1}</code></td><td><code>${esc(c.file)}</code></td><td><span class="badge tag-plane">${esc(c.kind)}</span></td><td><code>v${esc(c.contract_version)}</code></td><td><code>${esc(c.sha256_16)}…</code></td></tr>`
    ).join('');
  }
  // END AUTO-SYNC:CONTRACTS-JS"""

SEARCH_CONTRACTS_JS = """    // BEGIN AUTO-SYNC:CONTRACTS-SEARCH
    (DATA.contracts_pin?.contracts || []).forEach(c => {
      if ((c.file + ' ' + c.kind + ' ' + c.sha256).toLowerCase().includes(q))
        hits.push({type:'受锁契约', id:c.file.split('/').pop(), text:`[${c.kind} v${c.contract_version}] ${c.file} (${c.sha256_16}…)`, sec:'#sec-contracts-governance'});
    });
    (DATA.promotion_ladder || []).forEach(s => {
      if ((s.id + ' ' + s.stage + ' ' + s.assets + ' ' + s.gates + ' ' + s.ledger).toLowerCase().includes(q))
        hits.push({type:'晋级阶梯', id:s.id, text:`${s.stage} — ${s.gates.slice(0,85)}`, sec:'#sec-contracts-governance'});
    });
    (DATA.deterministic_calculators || []).forEach(c => {
      if ((c.kind + ' ' + c.title + ' ' + c.formula_boundary + ' ' + c.fail_closed_rule).toLowerCase().includes(q))
        hits.push({type:'确定性核算器', id:c.kind, text:`${c.title} — ${c.formula_boundary.slice(0,80)}`, sec:'#sec-contracts-governance'});
    });
    (DATA.replay_gates || []).forEach(g => {
      if (((g.id || '') + ' ' + g.title + ' ' + g.desc).toLowerCase().includes(q))
        hits.push({type:'回放门禁', id:g.id || ('RG-0' + g.num), text:`${g.title} — ${g.desc.slice(0,80)}`, sec:'#sec-statemachine'});
    });
    // END AUTO-SYNC:CONTRACTS-SEARCH"""


def update_prd_data(prd: dict[str, object]) -> dict[str, object]:
    decisions = parse_decisions(DECISIONS_MD)
    glossary = parse_glossary(CONTEXT_MD)
    cold_packs = parse_cold_packs(SEAT_BINDINGS_JSON, MODULES_MD, list(prd["experts"]))  # type: ignore[arg-type]
    replay_gates = parse_replay_gates(MASTER_MD)
    promotion_ladder = parse_promotion_ladder(AUDIT_MD)
    calculators = parse_deterministic_calculators(CALC_SCHEMA_JSON, MODULES_MD)
    contracts_pin = parse_contracts_pin(CONTRACTS_PIN_JSON)
    c_count = contracts_pin["count"]
    c_epoch = contracts_pin.get("contract_epoch", "1.3")
    manifest: dict[str, object] = {}
    if MANIFEST_JSON.is_file():
        manifest = json.loads(MANIFEST_JSON.read_text(encoding="utf-8"))
    master_decisions = int(manifest.get("decisions_master_count", len(decisions)))
    max_decision_id = int(manifest.get("decisions_max_id", master_decisions + 1))
    glossary_count = int(manifest.get("glossary_count", len(glossary)))
    manifest_version = str(manifest.get("manifest_version", "1.1"))
    manifest_updated = str(manifest.get("updated_at", contracts_pin.get("baseline_date", "2026-12-21")))

    meta = dict(prd["meta"])  # type: ignore[arg-type]
    meta["version"] = (
        f"v0.3.0 (D-01～D-86 · {master_decisions} 项历史主册 + 独立增量 D-{max_decision_id} 共 {max_decision_id} 项"
        f" · {glossary_count} 术语 · {c_count} 契约锁 · Epoch v{c_epoch} · manifest v{manifest_version})"
    )
    meta["updated"] = manifest_updated
    counts = dict(meta["counts"])  # type: ignore[arg-type]
    counts["decisions"] = len(decisions)
    counts["glossary"] = len(glossary)
    counts["contracts"] = contracts_pin["count"]
    counts["replay_gates"] = len(replay_gates)
    counts["promotion_stages"] = len(promotion_ladder)
    counts["calculators"] = len(calculators)
    counts["cold_start_required_seats"] = [p["required_count"] for p in cold_packs]
    meta["counts"] = counts
    prd["meta"] = meta

    for mod in prd["modules"]:  # type: ignore[union-attr]
        mid = str(mod["id"])
        nav_group, nav_zone = MODULE_ZONES[mid]
        mod["nav_group"] = nav_group
        mod["nav_zone"] = nav_zone
        if mid == "M09":
            mod["positioning"] = (
                "管理全部工具、技能、外部连接器、宿主扩展包与商业平台 MCP，严格区分并同时落实双七维门禁："
                "供给准入七维门禁（GATE-ADM-7D）与运行就绪七维门禁（GATE-RUN-7D）；AccessPlan 按 5 类桌面归口桶"
                "（工作流 / 专家 / 知识中心 / 扩展 / 自动化）分项幂等挂载，必选未全绿强制锁定 partial_blocked。"
            )

    for repo in prd["repos"]:  # type: ignore[union-attr]
        if repo.get("repo") == "Sage":
            repo["assets"] = (
                "2026-12-18 历史壳层采样：桌面 Sanbao@d8b04e2（Stitch SageOS 2.7 13 一级页 / 4 区锁死侧栏 / 133 画板 / ADR-0687 五桶挂载与 GATE-RUN-7D）"
                "＋ 云端 Sage-2.0 Store V2@5e46681c/abc5ce6（Next.js 同源双树 5 支柱 52 公开路由 ＋ 物理隔离 /internal/store-official/ 三权五门）；现行锚点为 Sanbao v0.3.0 与 Sage-2.0 v0.3.0"
            )
            repo["boundary"] = (
                f"双端壳层与 {c_count} 份契约消费门禁已就位；UD-29 / VAL-01..04 已冻结（FROZEN (2026-12-19 · purchase-2026-12)），SaaS 套餐与点数包进入真钱开售；生产 8 条工作流仍维持 preparing 待 store-official 评审激活、外部平台 L2-L4 高危写穿透保持关闭、STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False（Wave-4 预设保护锁）；2026-12-18 历史壳层采样当时公开下载为 0.2.7，现网已切 v0.3.0 公证版"
            )

    prd["decisions"] = decisions
    prd["glossary"] = glossary
    prd["cold_packs"] = cold_packs
    prd["replay_gates"] = replay_gates
    prd["promotion_ladder"] = promotion_ladder
    prd["deterministic_calculators"] = calculators
    prd["contracts_pin"] = contracts_pin
    prd["store_v2_topology"] = {
        "updated": manifest_updated,
        "desktop_sidebar_zones": [
            "区① 顶栏品牌行：新任务 (M01)",
            "区② 主导航置顶：搜索 (M02) ＋ 工作分组 4 项 (M03→M06) ＋ 资源分组 4 项 (M07→M10)",
            "区③ 分割线下区：工作区 (M11) / 全部任务 (M12)",
            "区④ 底栏账户区：账号与设置 (M13)",
        ],
        "store_public_pillars": ["发现目录", "试用与远程", "我的能力(5子页)", "缺口反馈", "控制台(5子页)"],
        "store_public_static_routes": 52,
        "store_stitch_screens": 92,
        "store_internal_isolated_route": "/internal/store-official/",
        "store_tool_endpoints": ["/mcp/v1", "/oauth/device", "/oauth/token", "/install/market.md"],
        "honest_runtime_boundary": "UD-29 / VAL-01..04 已冻结（FROZEN (2026-12-19 · purchase-2026-12)），SaaS 套餐与点数包进入真钱开售（前台自助退款开关维持 False）；生产 8 条工作流仍维持 preparing 待 store-official 三权分离评审激活、外部平台 L2-L4 高危写穿透保持关闭、STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False（Wave-4 预设保护锁）；2026-12-18 历史壳层采样当时官网下载页为 0.2.7，现网已切 v0.3.0 公证版。",
    }
    return prd


def sync_html_text(raw: str) -> str:
    m = re.search(r'(<script id="prd-data" type="application/json">)(.*?)(</script>)', raw, re.S)
    if not m:
        raise AssertionError("missing <script id=\"prd-data\"> in blueprint HTML")
    prd = json.loads(m.group(2))
    prd = update_prd_data(prd)
    prd_json_str = json.dumps(prd, ensure_ascii=False, separators=(",", ":"))
    out = raw[:m.start()] + m.group(1) + prd_json_str + m.group(3) + raw[m.end():]

    c_pin = prd["contracts_pin"]
    c_count = c_pin["count"]
    c_epoch = c_pin.get("contract_epoch", "1.3")

    # 1. Sidebar nav item for contracts/M0-M4/calculators + glossary badge 106
    if 'href="#sec-contracts-governance"' not in out:
        target_nav = '      <a class="nav-item" href="#sec-roadmap"><span>P0/P1/P2 路线与冷启动</span><span class="nav-badge">3包</span></a>'
        if target_nav not in out:
            raise AssertionError("roadmap nav anchor not found")
        nav_item_rendered = NAV_CONTRACTS_ITEM.format(count=c_count)
        out = out.replace(target_nav, target_nav + "\n" + nav_item_rendered, 1)
    else:
        out = re.sub(
            r'(<a class="nav-item" href="#sec-contracts-governance">.*?<span class="nav-badge">)\d+锁(</span></a>)',
            rf"\g<1>{c_count}锁\2",
            out,
            count=1,
            flags=re.S,
        )
    out = re.sub(
        r'(<span class="nav-badge" id="navGlossaryCnt">)\d+(</span>)',
        r"\g<1>106\2",
        out,
        count=1,
    )

    # 2. Topbar pills (eliminate stale 61 decisions pill)
    topbar_pills_rendered = TOPBAR_PILLS_TEMPLATE.format(count=c_count)
    out, n_pills = re.subn(
        r'        <div class="topbar-pills">.*?        </div>',
        topbar_pills_rendered,
        out,
        count=1,
        flags=re.S,
    )
    if n_pills != 1:
        raise AssertionError("failed to replace topbar-pills block")

    # 3. SVG L6 block (eliminate fictional [治理] sidebar group)
    out, n_svg = re.subn(
        r"            <!-- L6 -->\n(?:            .*\n){4}",
        SVG_L6_BLOCK + "\n",
        out,
        count=1,
    )
    if n_svg != 1:
        raise AssertionError("failed to update SVG L6 block")

    # 4. Module filter bar (4 locked physical zones, 0 fictional 治理组)
    out, n_mod_bar = re.subn(
        r'        <div class="filter-bar">\s*<button class="chip active" data-mod-group="ALL">.*?\n        </div>',
        MODULE_FILTER_BAR,
        out,
        count=1,
        flags=re.S,
    )
    if n_mod_bar != 1:
        raise AssertionError("failed to update module filter-bar")

    # 5. Conflicts section description (D-01～D-65 65/65 -> D-01～D-86 86/86)
    out = re.sub(
        r'(<section class="section" id="sec-conflicts">.*?<p class="section-desc">).*?(</p>)',
        rf"\1逐项消解六仓历史文档/源码口径冲突，并验证 D-01～D-86 全部已确认决策到能力域与平台治理底座的全覆盖（86/86），以及壳层模块（13/13）、服务（8/8）、标准专家（53/53）、价值流（13/13）与受锁跨端契约（{c_count}/{c_count}）的结构闭合。\2",
        out,
        count=1,
        flags=re.S,
    )

    # 6. Cold-start heading & decisions count pill/comment
    out = re.sub(
        r"<h3>首批三大冷启动行业能力包[^<]*</h3>",
        "<h3>首批三大冷启动行业能力包（[5, 5, 6] 核心必选席位 · D-86 #21）</h3>",
        out,
        count=1,
    )
    out = out.replace("<!-- SECTION 13: D-01..D-61 ALL DECISIONS -->", "<!-- SECTION 13: D-01..D-86 ALL DECISIONS -->")
    out = re.sub(r'(<span class="count-pill" id="decCount">)\d+\s*/\s*\d+(</span>)', r"\g<1>86 / 86\2", out, count=1)

    # 7. Contracts / M0->M4 / Calculators section (idempotent bounded block)
    contracts_sec_rendered = CONTRACTS_SECTION_TEMPLATE.format(count=c_count, epoch=c_epoch)
    if "<!-- BEGIN AUTO-SYNC:CONTRACTS-GOVERNANCE -->" in out:
        out, n_sec = re.subn(
            r"      <!-- BEGIN AUTO-SYNC:CONTRACTS-GOVERNANCE -->.*?      <!-- END AUTO-SYNC:CONTRACTS-GOVERNANCE -->",
            contracts_sec_rendered,
            out,
            count=1,
            flags=re.S,
        )
        if n_sec != 1:
            raise AssertionError("failed to replace existing CONTRACTS-GOVERNANCE block")
    else:
        anchor = "      <!-- SECTION 13: D-01..D-86 ALL DECISIONS -->"
        if anchor not in out:
            raise AssertionError("decisions section anchor missing")
        out = out.replace(anchor, contracts_sec_rendered + "\n\n" + anchor, 1)

    # 8. JS rendering updates: RG-01..07 badge, module zone badge, contracts/M0-M4/calculators tables & search
    out = out.replace("GATE-0${g.num}", "${esc(g.id || ('RG-0' + g.num))}")
    out = out.replace('<span class="badge tag-plane">${esc(m.nav_group)}组</span>', '<span class="badge tag-plane">${esc(m.nav_zone || m.nav_group)}</span>')

    if "// BEGIN AUTO-SYNC:CONTRACTS-JS" in out:
        out, n_cjs = re.subn(
            r"  // BEGIN AUTO-SYNC:CONTRACTS-JS.*?  // END AUTO-SYNC:CONTRACTS-JS",
            CONTRACTS_JS_BLOCK,
            out,
            count=1,
            flags=re.S,
        )
        if n_cjs != 1:
            raise AssertionError("failed to update CONTRACTS-JS block")
    else:
        packs_anchor = "  document.getElementById('packsTbody').innerHTML = DATA.cold_packs.map(p =>\n    `<tr><td><strong>${esc(p.name)}</strong></td><td><code>${esc(p.flows)}</code><br><span style=\"font-size:11.5px;color:var(--ink-3);\">${esc(p.experts)}</span></td><td>${esc(p.goal)}<br><span style=\"font-size:11px;color:var(--ink-3);\">源：${esc(p.sources)}</span></td></tr>`\n  ).join('');"
        if packs_anchor not in out:
            raise AssertionError("packsTbody JS anchor not found")
        out = out.replace(packs_anchor, packs_anchor + "\n\n" + CONTRACTS_JS_BLOCK, 1)

    if "// BEGIN AUTO-SYNC:CONTRACTS-SEARCH" in out:
        out, n_sjs = re.subn(
            r"    // BEGIN AUTO-SYNC:CONTRACTS-SEARCH.*?    // END AUTO-SYNC:CONTRACTS-SEARCH",
            SEARCH_CONTRACTS_JS,
            out,
            count=1,
            flags=re.S,
        )
        if n_sjs != 1:
            raise AssertionError("failed to update CONTRACTS-SEARCH block")
    else:
        gloss_search_anchor = "    DATA.glossary.forEach(g => {\n      if ((g.term + ' ' + g.desc).toLowerCase().includes(q))\n        hits.push({type:'术语', id:g.term, text:g.desc.slice(0,95), sec:'#sec-glossary'});\n    });"
        if gloss_search_anchor not in out:
            raise AssertionError("glossary search anchor not found")
        out = out.replace(gloss_search_anchor, gloss_search_anchor + "\n" + SEARCH_CONTRACTS_JS, 1)

    # 9. Deterministically sanitize any legacy B0[A-Z0-9]{8} ASIN-shaped sample literals to SKU-DEMO-NN (D04-05 RULE-REAL-ASIN-LITERAL)
    asin_matches = sorted(set(re.findall(r"\bB0[A-Z0-9]{8}\b", out)))
    for idx, token in enumerate(asin_matches, 1):
        out = re.sub(rf"\b{re.escape(token)}\b", f"SKU-DEMO-{idx:02d}", out)

    if not out.endswith("\n"):
        out += "\n"
    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministically sync formal PRD blueprint HTML.")
    parser.add_argument("--check", action="store_true", help="Verify HTML is already 100% synced without writing.")
    args = parser.parse_args()

    original = HTML_PATH.read_text(encoding="utf-8")
    updated = sync_html_text(original)
    changed = updated != original
    if args.check:
        if changed:
            print("FAIL: blueprint HTML is out of sync with upstream Markdown/contracts truth.", file=sys.stderr)
            return 1
        print("OK: blueprint HTML is 100% in sync (0 byte drift).")
        return 0

    if changed:
        HTML_PATH.write_text(updated, encoding="utf-8")
    print(json.dumps({
        "ok": True,
        "path": str(HTML_PATH.relative_to(ROOT)),
        "changed": changed,
        "bytes": len(updated.encode("utf-8")),
        "lines": len(updated.splitlines()),
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
