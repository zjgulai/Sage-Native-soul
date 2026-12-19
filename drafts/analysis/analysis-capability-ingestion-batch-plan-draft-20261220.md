---
title: 114 仓外源池能力接入分批规划与首批 SOP（草稿）
doc_type: analysis
module: capability-ingestion
topic: repo-batch-ingestion-sop
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# 114 仓外源池能力接入分批规划与首批 SOP（草稿）

> 目的：把 114 仓蒸馏卡池从「静态草稿设计态来源清单」推进为可治理、可验收的能力输入管道。本稿只定**分批判据、首批清单、SOP 与门禁接线**，不新增 D 编号（GATE_3 禁止 ≥87）、不并仓入六仓、不宣称任何能力已施工或已验收。

## 0. 用户已拍板决策（2026-12-20）

| # | 决策 | 内容 |
|---|---|---|
| 1 | voc-workbench 许可 | 补 MIT（由仓 owner 落 LICENSE 文件后，许可门从 `needs_license_review` 转「可抽」；落 LICENSE 前维持待授权） |
| 2 | 首批范围 | 10 个快赢仓 + voc-workbench 工作台样例；**后续批次（P2/P3/P4）必须在首批形成完整经验与 SOP 并复盘后才能启动** |

## 1. 背景与分母基线

来源事实全部取自 [追溯底稿](../docs/sage-design-dual-product-trace-draft-20261216.json) 与 [六仓审计](../../docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md)，不在本稿重复正文：

- 114 卡（T1 31 / T2 35 / T3 48）；verdict：contribute 67 / reference 24 / archive 23；贡献级：candidate 42 / supporting 25 / context 24 / none 23。
- 筛选矩阵 62 仓入、52 仓 `not_in_selected_matrix`（不并入首批 18 包，D-63）。
- 风险标签：brand-specific 70 / stale-history 54 / license 48 / mock-only 46 / pii 25。
- `adoption_status` 全部 `not_decided`、`source_revision` 全缺、`adopted_sources=0`、`executed_runtime_scenarios=0`。
- 116 工作包（108 原子 + 8 Store 附加）；首批 18 包见底稿 `first_batch`。

## 2. 分层口径与平台形态

三层分界已在正式层 [sage-repo-contribution-pointer-stable.md](../../docs/integration/sage-repo-contribution-pointer-stable.md#source-pool-tier) 载明：六仓基线（D-61）/ 外源候选池 / 三仓拓扑（D-84）。外源仓晋升进六仓基线须按 D-61 同规格另立 D 编号；本稿不改分层。

平台形态定为**能力接入与治理台（Capability Ingestion & Governance，CIG）**，内部生产服务，最小职责：

1. 外源仓登记与快照（仓库 SHA、LICENSE、风险标签、证据态、目标能力槽、owner）；
2. 能力化适配（贡献边 → 六类资产 candidate 包 + 六组交付材料 + 六联单；缺项即 `explicit_gap`）；
3. 门禁编排（D-63 三查 → M0→M4 净室晋级 → `GATE-ADM-7D`/`GATE-RUN-7D` → 四项签认 D-77 → `/internal/store-official/` 三权分离五道硬门）；
4. 发布与绑定（`capability-binding.v1.json` / `seat-bindings.v1.json` / `AccessPlan` / `contracts-pin.json`）；
5. 退出与回收（D08-08 六动作、`#WO-*` 共享依赖锁、撤权只读留痕）；
6. 验效分账（`OutcomeReviewRecord` 与技术接入/专业判据严格分立）。

红线：不建第二套专家目录、第二套事项执行、第二套 Store；不绕过 `store-official`；不跨租户出 PII。

## 3. 批次定义（后续批次的启动闸门）

| 批次 | 对象 | 判据 | 产出 | 止损 | 启动条件 |
|---|---|---|---|---|---|
| **P0 元数据体检** | 114 仓全部 | 只做卡面与元数据复核，不深读源码 | 逐仓 source-fit card（六类资产归属、风险、许可、目标能力槽、缺失字段） | 不把 T1/candidate 当可开工结论 | 已授权，随本稿启动 |
| **P1 首批快赢** | 10 仓 + voc-workbench（§4） | 有稳定贡献边、证据可核、风险可剥离、补 P0 能力空洞 | 2–3 个 M0→M2 净室包 + 正反黄金样例 + 六联单 + 1 个 workbench 样例演练 | 许可或 PII 任一未清即出队 | 已拍板启动 |
| P2 绑定型 | paper_to_skills、Career_map 等 | 与 53 席/行业包/工作流强绑定 | 专家模板/行业包候选 | Skill 通过 ≠ 专家 M4 胜任 | **P1 SOP 复盘冻结后** |
| P3 工作台与服务型 | 连接器/工作台类仓 | 独立部署 + 受控深跳 + 专家能力调用 | workbench/tool_service 包体与 MCP 契约 | 无独立复核/PII 硬剔除/401 即不入 | **P1 SOP 复盘冻结后** |
| P4 禁/待授权 | BOS、red、license=null 等 | 许可禁抽或风险不可控 | 归档理由与替代路径 | 禁止进净室包 | 随 P0 体检出清单 |

## 4. P1 首批清单（已拍板）

**10 快赢仓**（依 [贡献指针 Top-10](../../docs/integration/sage-repo-contribution-pointer-stable.md)）：`kb`、`audits`、`mas_router_method`、`Reddit_VOC`、`SV-Agent`、`data_achieve`、`pmo`、`kgraph`、`lute-dsh-platform`、`plugin_hub`。

**+ voc-workbench（工作台样例）**：`https://github.com/lillian-maker/voc-workbench`，定位 `workbench`（E90），桌面归口「专家」，语义接口 `mcp-voc-insight-v1`；9 项「连接专家」能力（`voc.search_evidence` / `get_theme_stats` / `list_opportunities` / `get_product_health` / `get_nps_report` / `list_risks` / `get_phrases` / `create_action` / `get_action_effect`）按 tool_service/MCP 描述符登记 M09；**不进 Store 售卖目录**，入口为官网产品下拉与专家详情深跳；计费随专家订阅 + 8 类报告按份扣 credits。已拍板补 MIT：owner 落 LICENSE 前许可门维持待授权，落卡时如实记录。

## 5. 首批 SOP（P1 执行骨架，逐仓可重放）

每仓七步，任何一步不过即出队并记录拒收原因码：

1. **快照**：`gh api` 取 HEAD SHA、LICENSE、目录树、最近提交；写 source-fit card。
2. **三查**（D-63）：许可 / 内容剥离（brand-specific、mock-only、pii、stale-history 五条剥离规则）/ 数据范围。
3. **贡献边复核**：对该仓 `contributions` 逐条复核 fit（依 sage_workflow 教训：原卡 candidate 可被复核降级为 none）；只保留 supporting 及以上。
4. **资产映射**：贡献边 → 六类资产 + 目标能力槽（`D01..D10` 原子能力）+ 目标工作包；填六组交付材料缺口表。
5. **净室抽取**：M0 候选卡 → M1 净室扫描（无 BOS/SRC-015、无 PII、D04-05 脱敏）→ M2 可上架；每产物标注源文件行号、许可、脱敏状态。
6. **准入演练**：六联单 → `GATE-ADM-7D` → `store-official` 三权分离（producer ≠ verifier ≠ publisher）→ `AccessPlan` → Sage.app 挂载四态回执 → `RG-01～RG-07` 回放 → 独立复验（D-76 冻结被测物、D-77 四项签认）。
7. **复盘冻结**：产出 SOP 修订与拒收原因码清单；P2/P3 启动以本步冻结为闸门。

## 6. 与现有治理的接线

- 本稿为草稿；晋升正式层的最小动作 = 正式层指针行 + 首批结果回填，不动宪法分母（86 决策 / 106 术语 / 108 能力 / 53 席 / 18 契约）。
- 佐证材料落 `drafts/analysis/` 与 `tmp/`；正式契约只落 `docs/contracts/` 并同步 pin。
- 与 UD/GAP 关联：D-63 来源三查、GAP-18、UD-29 商业冻结、D-67 补签（2026-12-25 截止）不因本稿改变。
