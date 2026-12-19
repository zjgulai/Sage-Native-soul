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

**+ voc-workbench（工作台样例）**：`https://github.com/lillian-maker/voc-workbench`，定位 `workbench`（E90），桌面归口「专家」，语义接口 `mcp-voc-insight-v1`；**不进 Store 售卖目录**，入口为官网产品下拉与专家详情深跳；计费随专家订阅 + 8 类报告按份扣 credits。已拍板补 MIT（用户 2026-12-20 原话「是补 MIT」），owner 落 LICENSE 前许可门维持待授权。

`voc-workbench` 登记前须先处置四处事实冲突，否则按错误名单接入会签发无效 `AccessPlan`：

1. **能力名单以代码为准**：`backend/api/server.py:94-104` 的 `VOC_CAPABILITIES` = `get_overview` / `list_findings` / `get_product_health` / `compare_competitors` / `query_voices` / `get_nps_report` / `get_risk_alerts` / `get_effect_review` / `get_report`，**无 `create_action`**。PRD §8.10 的九项中有七项（`search_evidence`、`get_theme_stats`、`list_opportunities`、`list_risks`、`get_phrases`、`create_action`、`get_action_effect`）在该仓代码零命中，仅两名重合；PRD 名单记 `spec_only_unimplemented`，不当已交付能力入契约。
2. **权限封顶**：`AccessPlan` item 的 `permission_tier` 为 `const read_only`。PRD 的 `create_action`（三级写）与之直接冲突，写需求只能走 `manual_handoff` 人工交接，不为其扩受控写契约。
3. **上游许可未闭合**：仓根补 MIT **不覆盖依赖**。`backend/nlp/themes_60_core.json` 标 `version: 7.5.1`，口径源自本地项目 `~/project/ai_nlp_voc/`（2026-12-20 用户指定为真源、不用 GitHub；本地分支 `codex/voc-api-candidate-ci` HEAD `764ca3b`，仓内无 LICENSE 文件，`configs/tag-dictionaries/releases/voc-v7.5.1-final/release-manifest.json` 记录 4,783 行字典及 SHA-256，证据等级 `L2-local-operator-instructed`）；真实公开采集在 `data_achieve`（DIH）侧。上游授权或 D-78 clean-room 重写完成前，首批演练证据上限锁 M2 以下合成 fixture。
4. **编号空间冲突（2026-12-20 已裁）**：voc 数据集码 `D01..D34` 与灵魂仓能力域 `D01..D10` 同号不同义，`D04-05` 卖家脱敏规则会误切字段。裁定：外源仓自有编号一律带仓前缀（`voc.dataset:D06`）进入映射层，Sage 侧无 prefix 的 `D01..D10` 为唯一权威域标识；`D04-05` 脱敏扫描只作用于 Sage 内部标识，改名由接入映射层负责。
5. **已落地（2026-12-20）**：owner 授权代落 MIT，`lillian-maker/voc-workbench@0430b5b` 新增 `LICENSE`，GitHub license 字段已识别为 MIT；本仓许可门转「开放许可可抽」，但源版本仍须冻结。

## 4b. 首批前置地基缺口（实测 2026-12-20，卡住 SOP 第 6 步）

- **绑定契约只覆盖两类资产**：[capability-binding.v1.json](../../docs/contracts/bindings/capability-binding.v1.json) 现有 8 条 = `workflow` 6 + `tool_service` 2；`skill` / `knowledge_base` / `workbench` / `extension_package` **绑定条目为 0**。即「paper_to_skills 给 53 席供 skill」当前**没有可机读绑定通道**，这是能力集成停在口号层的直接原因之一。
- **源版本全缺**：1102 条贡献边与 337 行矩阵的 `source_revision` 全空；337 行 `selection_status` 全为 `source_suggestion_not_adopted`；`adopted_sources=0`、`executed_runtime_scenarios=0`。按 D-63「缺版本不放行」，**今天没有任何一仓可直接进入上架流程**——首批先做 L1 合规可抽取，不直接冲上架。
- **候选口径分叉**：卡层 `candidate` 边 161 条 vs 矩阵层 `card_fit=candidate` 83 行，另有 78 条 candidate 边 `matrix_refs` 为空；差集未逐条裁定前不得把卡层数字当可施工范围。
- **证据态非机读**：矩阵 `evidence_state` 有 96 个自由文本值（如 `SPEC-ONLY / 源卡 verified（0/321 完成）`），须先归一化到 5 个主值，否则批次门禁无法自动判定。
- **双七维枚举有两套正文**：`GATE-ADM-7D` 七项维名在 [CONTEXT.md](../../CONTEXT.md) 与 [六类标准](../../docs/api/sage-standard-six-type-access-and-acceptance-stable.md) 不一致（后者含依赖闭包披露 / 离线盲测 / 退出策略，前者含独立验收签认 / 租户授权）。**已裁定并落地（2026-12-20）**：以 CONTEXT.md + M09 的七维为唯一真源（4 处一致且蓝图 HTML 已按此发布）；六类标准 §1.2 第 2 条已改为同名引用式，其并行表述中多出的执行细则（不越 `read_only` 上界、依赖闭包与显式缺口披露、离线盲测/合成夹具证据、撤权/退出策略可执行）明确归入 §4.1 六联单第 3/4/5/6 项，不再另立维名清单。理由：`docs/api` 不是蓝图派生输入，改它零重生成成本；改 `CONTEXT.md` 会触发 blueprint HTML 重生成与分母校验。
- **评审力量未确认**：SOP 第 6 步要求 `producer ≠ verifier ≠ publisher` 三名互异实名 `is_staff`。该账号在 `Sage-2.0` 评审台的实备数量本轮**未核**（不在本仓），首批演练前由有权方确认，否则五门评审空转。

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
