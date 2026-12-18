#!/usr/bin/env python3
"""Deterministic HTML & Markdown section renderers for build-dual-product-atlas-draft.py.

Uses only existing CSS classes in sage-design-dual-product-atlas-draft-20261216.html
(zero external assets, zero new CSS rules, zero CSS gradients).
"""
from __future__ import annotations

import html


def esc(val: object) -> str:
    return html.escape(str(val), quote=True)


def render_atlas_baseline_sections(baseline: dict[str, object]) -> str:
    counts = baseline["constitutional_counts"]  # type: ignore[index]
    state = baseline["dual_product_verified_state"]  # type: ignore[index]
    desk = state["sage_desktop"]  # type: ignore[index]
    store = state["sage_store"]  # type: ignore[index]
    gates = baseline["dual_seven_dim_gates"]  # type: ignore[index]
    adm = gates["supply_admission_gate"]  # type: ignore[index]
    run = gates["runtime_readiness_gate"]  # type: ignore[index]
    rulings = baseline["resolved_rulings_a_to_g"]  # type: ignore[index]
    bundles = baseline["cold_start_bundles_summary"]  # type: ignore[index]
    wrt = baseline["wave_roadmap_and_train"]  # type: ignore[index]

    ruling_rows = "".join(
        f"<tr><td><strong>{esc(r['code'])}</strong></td>"
        f"<td data-label=\"裁决依据\"><code>{esc(r['decision_ref'])}</code></td>"
        f"<td data-label=\"落定结论\">{esc(r['resolution'])}</td></tr>"
        for r in rulings
    )
    bundle_rows = "".join(
        f"<tr><td><strong>{esc(b['bundle_id'])}</strong> · {esc(b['name'])}</td>"
        f"<td data-label=\"核心必选\"><strong>{b['required_count']} 席（all）</strong>：<code>{esc(', '.join(b['required_seats']))}</code></td>"
        f"<td data-label=\"阶段二可选\"><code>{esc(', '.join(b['optional_seats']))}</code></td></tr>"
        for b in bundles
    )
    wave_rows = "".join(
        f"<tr><td><strong>{esc(w['wave'])}</strong></td>"
        f"<td data-label=\"核心范围\">{esc(w['focus'])}</td>"
        f"<td data-label=\"准出与边界\">{esc(w['gate'])}</td></tr>"
        for w in wrt["waves"]
    )
    train_items = "".join(f"<li>{esc(step)}</li>" for step in wrt["release_train_steps"])
    compat_items = "".join(f"<li>{esc(item)}</li>" for item in wrt["compatibility_highlights"])

    return f"""<!-- BEGIN AUTO-SYNC:DUAL-PRODUCT-BASELINE -->
<section class="section" id="store-rebuild" aria-labelledby="storeRebuildTitle">
<div class="section-head"><div><h2 id="storeRebuildTitle">双产品实态核验、原待裁项 A～G 收口与双七维门禁（{esc(baseline['baseline_date'])}）</h2><p>对齐正式宪法基线：<strong>{counts['decisions']} 项决策（{esc(counts['decision_range'])}）</strong>、<strong>{counts['glossary_terms']} 项标准经营术语</strong>（含 <code>专家模板</code>、<code>{esc(adm['name'])} [{esc(adm['code'])}]</code>、<code>{esc(run['name'])} [{esc(run['code'])}]</code>）、<strong>{counts['pinned_contracts']} 份受 <code>contracts-pin.json</code> SHA-256 锁定的跨端契约</strong>与 <strong><code>{esc(counts['cold_start_required_seats'])}</code> 三套冷启动行业包</strong>。</p></div></div>
<div class="note"><strong>证据与未解封边界：</strong>已合入 <code>D-01～D-86</code> 正式标准与双仓门禁基线；生产 8 条工作流仍维持 <code>preparing</code> 且未开人民币实扣（4 项 <code>BILLING_*_ENABLED=False</code>），后 5 类含 <code>explicit_gap</code> 硬拦截，官网公开下载页仍为 <code>0.2.7</code>。本图册由仓内受追踪基线 <code>drafts/analysis/dual-product-verified-baseline.json</code> 100% 自包含生成。</div>
<div class="grid2 seam">
<div class="card"><h3>云端供给站 · {esc(store['repo_name'])}</h3><ul>
<li><strong>同源双树与 92 画板</strong>：{esc(store['frontend_stack'])}；{esc(store['stitch_baseline'])}。</li>
<li><strong>5 支柱 52 公开路由</strong>：{esc(store['public_routes'])}。</li>
<li><strong>物理隔离官方评审台</strong>：{esc(store['internal_official_surface'])}。</li>
<li><strong>统一栈与工具端点</strong>：{esc(store['backend_stack'])}；暴露 <code>{esc(' / '.join(store['tool_endpoints']))}</code>。</li>
</ul></div>
<div class="card"><h3>桌面经营主场 · {esc(desk['repo_name'])}</h3><ul>
<li><strong>代码与分发基线</strong>：主干 <code>{esc(desk['verified_commit'])}</code>（{esc(desk['mainline_version'])}）；公开下载：{esc(desk['public_download_version'])}。</li>
<li><strong>4 区锁死侧栏</strong>：{esc(desk['shell_contract'])}。</li>
<li><strong>五桶挂载与回执</strong>：{esc(desk['access_plan_mount'])}。</li>
<li><strong>双七维门禁分立</strong>：<code>{esc(adm['code'])}</code>（{esc(adm['name'])}）产出准入 <code>approved</code> 事实；<code>{esc(run['code'])}</code>（{esc(run['name'])}）对宿主挂载实时独立求值 7 盏布尔灯。</li>
</ul></div>
</div>
<div class="table-wrap"><table><caption>原待裁项 A～G 架构裁决落定对照表（D-66～D-86 正式收口）</caption><thead><tr><th>原待裁项</th><th>权威决策锚点</th><th>已落定架构与工程边界</th></tr></thead><tbody>{ruling_rows}</tbody></table></div>
<div class="table-wrap"><table><caption>首发三套冷启动行业能力包（[5, 5, 6] 核心必选席位 · 对齐 seat-bindings.v1.json）</caption><thead><tr><th>冷启动包</th><th>核心必选席位（all）</th><th>阶段二可选扩展席位（optional）</th></tr></thead><tbody>{bundle_rows}</tbody></table></div>
</section>
<section class="section" id="wave-release-train" aria-labelledby="waveTrainTitle">
<div class="section-head"><div><h2 id="waveTrainTitle">Wave 1 → Wave 4 分波路线图、三仓锁步发版列车与兼容矩阵</h2><p>权威全文见 <a href="../../docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md">《双产品分波演进路线图、三仓锁步发版列车与跨端兼容宪法》</a> 及 <a href="../../docs/contracts/README.md"><code>docs/contracts/</code>（18 份 SHA-256 锁定契约）</a>。</p></div></div>
<div class="table-wrap"><table><caption>Wave 1 → Wave 4 分波准入与准出硬门禁</caption><thead><tr><th>演进波次</th><th>核心交付与三仓协同重点</th><th>硬准出门禁与未解封红线</th></tr></thead><tbody>{wave_rows}</tbody></table></div>
<div class="grid2">
<div class="card"><h3>三仓锁步发版列车（Constitution-First）</h3><ul>{train_items}</ul></div>
<div class="card"><h3>跨端版本与语义接口兼容要点（N / N-1）</h3><ul>{compat_items}</ul></div>
</div>
</section>
<!-- END AUTO-SYNC:DUAL-PRODUCT-BASELINE -->"""


def render_atlas_md_section11(baseline: dict[str, object]) -> str:
    counts = baseline["constitutional_counts"]  # type: ignore[index]
    rulings = baseline["resolved_rulings_a_to_g"]  # type: ignore[index]
    wrt = baseline["wave_roadmap_and_train"]  # type: ignore[index]

    lines = [
        "<a id=\"store-rebuild\"></a>",
        f"## 11. 双产品实态核验、原待裁项 A～G 收口与分波发版列车（{baseline['baseline_date']} 同步）",
        "",
        f"> **权威真源**：[决策总册（{counts['decision_range']}，共 {counts['decisions']} 项）](../../docs/architecture/sage-decisions-native-agenticos-stable.md) · "
        f"[标准经营术语表（{counts['glossary_terms']} 项）](../../CONTEXT.md) · "
        f"[分波演进路线图、发版列车与兼容矩阵](../../docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md) · "
        f"[跨端机器契约锁（{counts['pinned_contracts']} 份）](../../docs/contracts/README.md)。",
        "> **诚实运行边界**：已合入 `D-01～D-86` 正式标准与双仓门禁基线；生产 8 条工作流仍维持 `preparing` 且未开人民币实扣（4 项 `BILLING_*_ENABLED=False`），官网公开下载页仍为 `0.2.7`。",
        "",
        "- **云端供给站（`Sage-2.0@5e46681c` / 台账 `abc5ce6`）**：后端保留 Django 5.2 + PostgreSQL 16 + Gunicorn（`store.sagegogo.com` 统一收口 `9444` 主站栈）；前端升级为 `web-store/` Next.js 15.2.4 同源双树静态导出（Stitch `SageWeb_Store` **92 张画板**），导出 **5 大公开导航支柱、52 个公开静态路由** ＋ 物理隔离内部评审台 **`/internal/store-official/`**（Basic Auth ＋ OIDC `is_staff` ＋ 三权分离 DB `CheckConstraint` ＋ 五道准入硬门）。",
        "- **桌面经营主场（`Sanbao@d8b04e2` · `v0.2.10` + `ADR-0681/0682/0687`）**：锁死 Stitch SageOS 2.7 四区左侧栏（零独立侧栏治理分组）；落地 `sage://store/access-plan` 协议防火墙、**5 类资源归口挂载协调器**（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）、双七维门禁分立（`GATE-ADM-7D` 供给准入七维门禁 vs `GATE-RUN-7D` 运行就绪七维门禁）与 `0600` 回执重传队列；冷启动三包锁定 **`[5, 5, 6]`** 核心必选席位。",
        "",
        "| 原待裁项 | 权威决策锚点 | 落定结论 |",
        "| :--- | :--- | :--- |",
    ]
    for r in rulings:
        lines.append(f"| **{r['code']}** | `{r['decision_ref']}` | {r['resolution']} |")
    lines.extend([
        "",
        "**Wave 1 → Wave 4 分波演进与锁步发版摘要**（详见[正式路线图与兼容宪法](../../docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md)）：",
    ])
    for w in wrt["waves"]:
        lines.append(f"- **{w['wave']}**：{w['focus']}（门禁/边界：{w['gate']}）。")
    return "\n".join(lines) + "\n"


def render_store_prd_section15(baseline: dict[str, object]) -> str:
    counts = baseline["constitutional_counts"]  # type: ignore[index]
    return "\n".join([
        "<a id=\"engineering-handover\"></a>",
        f"## 15. 工程化基线核验与分波演进对齐（{baseline['baseline_date']} 同步）",
        "",
        f"> 对齐 [决策总册（{counts['decision_range']}）](../../docs/architecture/sage-decisions-native-agenticos-stable.md)、[双产品设计总章 §11](sage-design-dual-product-atlas-draft-20261216.md#store-rebuild) 与 [分波演进路线图与发版列车宪法](../../docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md)。",
        "",
        "- **后端与同源主站栈**：保留 Django 5.2 + PostgreSQL 16 + Gunicorn，`store.sagegogo.com` 统一收口宿主机 `9444` 栈并暴露四条工具端点（`/mcp/v1`、`/oauth/device`、`/oauth/token`、`/install/market.md`）。",
        "- **前端同源双树静态导出**：已按 `D-66` 追认落地 `web-store/` Next.js 15.2.4 静态导出（Stitch `SageWeb_Store` **92 张画板**），覆盖 **5 大公开导航支柱、52 个公开静态路由** ＋ 物理隔离内部官方评审台 **`/internal/store-official/`**（三权分离 DB `CheckConstraint` ＋ 五道清洗硬门）。",
        "- **跨端契约与五桶接入**：由 `docs/contracts/contracts-pin.json` 锁定 **18 份**契约 SHA-256，配对 `Sanbao` `ADR-0687` 五类资源挂载桶（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）与双七维门禁（`GATE-ADM-7D` vs `GATE-RUN-7D`），冷启动三包锁定 `[5, 5, 6]` 核心必选席位。",
        "- **诚实运行边界**：已合入 `D-01～D-86` 正式标准与双仓门禁基线；生产 8 条工作流仍维持 `preparing`（`runnable=false`）、4 项 `BILLING_*_ENABLED=False` 未开人民币实扣、官网下载仍为 `0.2.7`，后续按 Wave 2～Wave 4 硬门禁逐波解封。",
        "",
    ])
