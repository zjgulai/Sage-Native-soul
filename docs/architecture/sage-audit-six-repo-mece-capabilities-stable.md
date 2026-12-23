---
title: Sage Native 经营系统｜六仓 MECE 能力规划抽取与一致性/完整性审计报告
doc_type: architecture
module: sage-native-soul
topic: six-repo-mece-capability-audit
status: stable
created: 2026-12-15
updated: 2026-12-19
owner: self
source: human+ai
---


> **正式标准入口（2026-12-18）**：[六类能力面向 Sage 的接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md)已按 D-12 E86～E99 定稿；具体能力参数、实际适配及运行验收仍由对应责任方完成，未据此提升证据态。
# Sage Native 经营系统｜六仓 MECE 能力规划抽取与一致性/完整性审计报告

本报告以 [决策、案例与方案总册（D-01～D-86 历史主册）](sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](../decisions/D-87-constitution-unification.md)（共 87 项：`D-01～D-86` 历史主册＋独立增量 `D-87`）与 [标准经营术语表（106 项）](../../CONTEXT.md) 为最高裁决基准，对 `Career`、`VOA`、`Native-ai-organ`、`AI组织变革`、`Sage`、`paper_to_skills` 六个来源仓库中与 Sage 经营系统直接相关的全部能力规划进行 **MECE（相互独立、完全穷尽）抽取**，并完成跨仓一致性冲突裁决、三维完整性校验、`paper_to_skills` `M0→M4` 净室晋级阶梯定锚与 P0/P1/P2 工程路线分级。

> **证据声明**：本报告严格区分「源码已实现」「设计契约」「规划蓝图」与「待建缺口」。任何静态目录、设计合同、本地演示或未接通门禁的骨架均不构成生产就绪证据。逐项未决与缺口追踪见 [《UD/GAP 与签认治理追踪台账》](sage-governance-ud-gap-signoff-ledger-stable.md)。本报告不授予代码修改、发布或真实经营动作权限。
> **2026-12-18 标准补充**：D-12 E86～E88 确认六类新旧能力过渡、实际 Sage 接入验收及六组交付材料；[执行规范](../api/sage-standard-six-type-access-and-acceptance-stable.md)与[声明规则](../governance/sage-acceptance-store-access-matrix-stable.md#developer-signoff)已成文。E89～E94 六类最低专项已确认，见[第15章](../api/sage-standard-six-type-access-and-acceptance-stable.md)，E95～E98 已确认组合、判据、责任和参数规则，见[第16～17章](../api/sage-standard-six-type-access-and-acceptance-stable.md)，六类标准已由E99确认定稿，尚无新增实跑证据。该补充不改变108项能力、优先级或证据状态，不把标准认可视为实现通过。
> **2026-12-19 D-66～D-86 全量对齐注记**：跨仓基线有条件追认（[D-66](sage-decisions-native-agenticos-stable.md#d-66)）、DEV-00 口头补签（[D-67](sage-decisions-native-agenticos-stable.md#d-67)）、跨产品契约真源（[D-68](sage-decisions-native-agenticos-stable.md#d-68)）、桌面静默建档与治理租户鉴权收敛（[D-69](sage-decisions-native-agenticos-stable.md#d-69)～[D-72](sage-decisions-native-agenticos-stable.md#d-72)）、目录绑定与 `AccessPlan` 五桶四态交接（[D-73](sage-decisions-native-agenticos-stable.md#d-73)～[D-74](sage-decisions-native-agenticos-stable.md#d-74)）、功能判据与净室测试门（[D-75](sage-decisions-native-agenticos-stable.md#d-75)～[D-80](sage-decisions-native-agenticos-stable.md#d-80)）、`DEV-10` 平台运营合规底座 `P-01～P-15`（[D-81](sage-decisions-native-agenticos-stable.md#d-81)～[D-84](sage-decisions-native-agenticos-stable.md#d-84)）及席位级专家模板与首链 7 包收口（[D-85](sage-decisions-native-agenticos-stable.md#d-85)～[D-86](sage-decisions-native-agenticos-stable.md#d-86)）已全部纳入 §5.1 覆盖检验（86/86），10 大域、36 子模块、108 项原子能力与 P0 69 / P1 36 / P2 3 基数保持稳定不变。

[决策总册（D-01～D-86）](sage-decisions-native-agenticos-stable.md) · [PRD 总纲](../product/sage-prd-native-operating-system-master-stable.md) · [全模块与节点详案](../product/sage-prd-modules-and-nodes-spec-stable.md) · [UD/GAP 与签认治理台账](sage-governance-ud-gap-signoff-ledger-stable.md) · [业务术语（106 项）](../../CONTEXT.md)

---

## 一、证据分级标尺与六仓真实资产基线

### 1.1 六级证据状态定义（全套 PRD 统一口径）

| 标记 | 含义 | 可否宣称已上线 |
|---|---|---|
| `IMPL-GATE` | Sage 源码已实现且已有自动化门禁或单测覆盖 | 仅本机/受控内测 |
| `IMPL-PART` | Sage 源码已有局部实现或单机版，未覆盖企业控制面 | 否（存在闭环缺口） |
| `SPEC-ONLY` | 仓库已有正式技术规格或 ADR，尚未实装代码 | 否 |
| `DESIGN` | 跨仓已冻结设计契约/清单/蓝图（如 `DESIGN_ONLY`） | 否（未导入运行态） |
| `METHOD` | 方法论蒸馏、读书笔记或公开合成演示参考 | 否（仅方法输入） |
| `GAP` | D-01～D-86 已确认需求但六仓均缺可执行企业控制面闭环实现 | 否（待建） |

> **三套证据态口径维度消歧（SOUL-24）**：上述 6 级定义中 `METHOD` 仅在定义行出现 1 次（108 行实计数为 `0`），108 项原子能力实际落入五态。全仓并行存在三套互不等价的统计维度，**严禁跨表相减或混比**：

| 统计维度 | 来源真源 | 分布读数 | 使用边界 |
| :--- | :--- | :--- | :--- |
| ① 六仓供给盘点态 | 本报告 §1.1 / §三 / §5.3 | `IMPL-GATE` 8 / `IMPL-PART` 27 / `SPEC-ONLY` 6 / `DESIGN` 39 / `GAP` 28 = 108（`METHOD` = 0）；优先级 `P0 69 / P1 36 / P2 3` | 规划盘点口径；不因契约/标准冻结自动上调 |
| ② CTM `trace_status` | `docs/contracts/bindings/capability-trace-manifest.v1.json`（受锁） | `gap` 97 / `partial` 8 / `planned_wave4` 3 = 108 | 五段机器追溯链覆盖状态 |
| ③ CTM `evidence_status` | 同上（`scripts/check-trace-chain.mjs` 机械映射） | `SPEC-ONLY` 99 / `IMPL-PART` 8 / `GAP` 1 = 108 | 由 `trace_status` 派生（`wired→IMPL-FULL`、`partial→IMPL-PART`、`gap→SPEC-ONLY/GAP`、`planned_wave4→SPEC-ONLY`），禁止与①混比或跨表相减 |

### 1.2 六仓真实资产盘点（2026-12-15 实测快照）

| 仓库 | 在 Sage 中的角色 | 核心可复用资产（实测核对） | 严禁推定的边界 |
|---|---|---|---|
| `Career` | 经营逻辑与能力底座 | 3 条经营主链、20 经营网络节点、5 语义对照面、12 能力包（B01–B12）、C-001～C-376、53 席跨步映射、4 项试点治理机制 | 候选能力包与 3D 组织图不等于可执行 Skill 或已签认生产角色 |
| `VOA` | 知识闭环与人审工程 | 55 场景骨架（47 基础＋8 ERP 增强）、K0–K8 知识入库路线（10,418 Candidate / 12,914 excluded）、ReviewPacket v2（Migration 128）、Metric/Dimension Binding、六路径检索骨架 | `Published=0`、`Callable=0`、`Production=0/55`；Pages 仅公开合成演示 |
| `Native-ai-organ` | 理论、本体与 Agent 工程 | 《AI Native 组织》16 章、品牌增长、本体驱动数据管理、深入理解 AI Agent、Agent Playbook（N0–N10 含 DSH 解剖）、Agent Field Guide、语义底座全景、Sage 产品层规划 v5 | 读书蒸馏与产品规划 v5 均为设计输入，非企业实测或上线承诺 |
| `AI组织变革` | 3+50 角色与受控协作 | 3 MGT＋50 AGT 四平面（5/35/5/5）、13 条 MECE 价值流（9 BVS＋4 CVS）、20 场景（SCN-001～020）、15 份 ADR、五契约与不可变 Release Bundle、八阶段协议、FLOW-07 保护通道、Shopify 六域十产物 | Preset Manifest 为 `design_only_not_importable`；未实例化 Case 或生产授权 |
| `Sage` | 桌面产品壳与本地内核 | Stitch SageOS 2.7（13 一级页 / 133 原型基线）、105 条 `/.sage/*` 路由（`route-skeleton.ts`）、53 席展示目录（`design_only`）、10 类/52 细分/117 任务目录、事件溯源 `BusinessMatter`、`appservice` 17 准入模块、Hybrid RAG v4 规格、`security` 23 模块、`persistence` 9 存储 | 单机本机优先工作台；`BusinessMatter` 交付验收即 `completed`；未建企业权威控制面与跨入口 Broker |
| `paper_to_skills` | 论文与方法蒸馏、Skill/Playbook/专家能力供给仓 | 1,660 Skill 页 / 25 领域（build-report 2026-12-13 快照）、37 套 Playbook、32 条业务工作流 YAML、53 席专家组织图（167 legacy 职责槽 / 250 张显式专家卡历史快照）、117 项工作深挖快照（484 索引卡 / 330 入选卡 / 69 Playbook 引用） | 所有 Skill/Playbook/工作流/专家卡均为方法候选与历史种子；MAS 执行不可用；不证明 Sage 已实现、企业已验证或生产可用；不使用卡片数量或 LLM 标签提高覆盖 |

---

## 二、MECE 十大能力域划分原则

为确保六仓内容「**相互独立（无归属重叠）、完全穷尽（无体系盲区）**」，不按仓库目录照搬，也不按传统部门拼盘，而是围绕 **Sage Native AgenticOS 的经营闭环责任轴** 切分为 **10 个正交一级能力域（D01–D10）**，覆盖 **36 个二级能力子模块** 与 **108 项三级原子能力**：

| 域 ID | 一级能力域（L1） | 唯一职责边界（与其他域互斥判据） | 原子项 |
|---|---|---|---|
| `D01` | 企业租户、主体、多维配置与目标组合 | 管「企业是谁、经营什么对象、按什么配置与目标做取舍」 | 11 |
| `D02` | 经营信号感知、去重受理与主动立项 | 管「变化如何被发现、去重、巡检与受控进入正式工作」 | 9 |
| `D03` | 经营事项内核与双层闭环状态机 | 管「事项与工单的生命周期、八阶段门禁、依赖与排程」 | 12 |
| `D04` | 业务价值流与经营场景专业能力引擎 | 管「跨境电商具体怎么经营：主链、价值流、场景与专业包」 | 13 |
| `D05` | 3+50 专家目录、企业身份与受控组队 | 管「谁长期担责、怎么建/拆/合/退专家、怎么组队与评胜任」 | 12 |
| `D06` | 经营语义、指标口径与四层知识记忆 | 管「名词与指标怎么算、知识怎么入库检索、记忆怎么隔离」 | 11 |
| `D07` | 独立复核、规则例外、风险承接与收件 | 管「怎么独立查真伪、拦停怎么分轨处置、真人如何介入」 | 10 |
| `D08` | 分域权威受理、执行网关与能力准入 | 管「外部写动作怎么控权防重、工具/MCP 怎么登记准入」 | 11 |
| `D09` | 结果复核、增量归因、承诺权利与审计 | 管「动作后怎么核真态、算增量、管承诺/权利与重放审计」 | 10 |
| `D10` | 端云控制面、桌面壳层与商业化冷启动 | 管「Stitch 13 页承载、端云同步、运行时安全与客户爬坡」 | 9 |

**MECE 互斥检核结论**：
- `D01`（静态/长期边界与配置）≠ `D03`（一次事项运行态状态机）≠ `D04`（行业专业方法内容）。
- `D05`（专家主体与组织身份）≠ `D08`（工具/MCP 装备与执行网关授权）≠ `D07`（独立保障与真人审批决策）。
- `D06`（知识、语义与记忆供给）≠ `D09`（单次事项结果核验、增量归因与承诺权利台账）。
- `D02`（事发前信号与保护触发）≠ `D03`（立项后工单编排推进）≠ `D10`（承载上述九域的端云壳层与冷启动交付）。

---

## 三、六仓 MECE 能力规划全量抽取矩阵（10 域 · 36 子模块 · 108 原子能力）

> 列说明：`能力 ID`｜`原子能力`｜`六仓来源（缩写：C=Career, V=VOA, N=Native-ai-organ, O=AI组织变革, S=Sage, P=paper_to_skills）`｜`决策依据`｜`证据态`｜`优先级`。
>
> **D-61 六仓来源口径**：`P(候选:...)` / `P(支撑:...)` / `P(场景:...)` 仅表示 paper_to_skills 的候选/支撑/场景供给线索，不改变证据态、优先级、108 项原子能力或 D-59/D-60 职责槽基线；逐项映射台账见 [六仓能力映射台账（D-61 正式基线）](../specs/sage-six-repo-capability-mapping-stable.md)。映射统计：`candidate` 13 / `supporting` 57 / `context` 20 / `none` 18；有 P 引用 90 行，`none` 行不强行补 P。

### D01｜企业租户、主体、多维配置与目标组合（11 项）

**子模块 D01.1 租户、经营主体与数据主权** · **D01.2 经营对象主数据与档案** · **D01.3 多维经营配置与决定权** · **D01.4 目标体系与经营组合**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D01-01` | 企业租户独立治理单元与多品牌/法人/经营主体映射 | S(identity-policy), O(Shopify六域), C(C-323) | D-16 | `IMPL-PART` | P0 |
| `D01-02` | 本地数据根归属绑定与跨主体访问隔离（BR-02） | S(ADR-0543, root-ownership-spec) | D-15,D-16 | `SPEC-ONLY` | P0 |
| `D01-03` | 最小必要共享记录＋Claim-Check 证据引用与数据驻留策略 | S(data-governance), V(BOS2.0§4), N(book3), P(支撑:22-数据采集工程/Skill-Privacy-Safe-Identity-Resolution) | D-15 | `SPEC-ONLY` | P0 |
| `D01-04` | 长期经营对象主数据与身份跨跳映射（ASIN/SKU/站点/店铺） | C(C-318..320), O(AGT-045), S(commerce), P(支撑:24-标签工程/Skill-Competitor-SKU-Ontology) | D-02,D-22 | `DESIGN` | P0 |
| `D01-05` | 经营对象跨事项长期档案（历史决策、行动、结果时间线） | C(CONTEXT), S(business-matter) | D-02,D-30 | `GAP` | P0 |
| `D01-06` | 多维经营范围模型（品牌×市场×渠道×商品×期间×活动） | C(LENS-01), V(DimensionBinding), S(workspace), P(支撑:24-标签工程/Skill-Multi-Market-Compliance-Matrix-Ontology) | D-16,D-43 | `DESIGN` | P0 |
| `D01-07` | 多维配置按性质组合引擎（底线取严/参数选配/方案成组） | S(deterministic-merger), O(MDC/GOC) | D-32,D-43 | `IMPL-PART` | P0 |
| `D01-08` | 按经营问题路由决定权与冲突升级（禁止单一全局覆盖序） | O(ADR-0014, ENFORCEMENT), C(C-300) | D-43 | `DESIGN` | P1 |
| `D01-09` | 企业经营目标体系（GMV/利润率/现金流/品牌资产双层口径） | O(FLOW-09 Dual-KPI, SCN-001), N(book2), P(支撑:23-运营财务/Skill-Forecast-to-PL-Bridge) | D-20 | `DESIGN` | P1 |
| `D01-10` | 跨事项经营组合权衡与资源配额重分配（CEO/CGO/CGOv 视图） | O(MGT-001..003, ADR-0014), C(OM-01/05), P(支撑:15-营销投放分析/wf-aa-多渠道协同增长/Skill-Multi-Objective-Budget-Allocation) | D-19,D-20 | `DESIGN` | P1 |
| `D01-11` | 经营规则分类（红线/底线/默认）与版本化受控切换引擎 | O(G1P-03 Ruleset), S(workspace-rules), P(支撑:21-合规决策/Skill-Compliance-Scored-Guardrail-Orchestration/Skill-Agent-Safety-Guardrails) | D-33,D-34 | `IMPL-PART` | P0 |

### D02｜经营信号感知、去重受理与主动立项（9 项）

**子模块 D02.1 信号采集与归一化** · **D02.2 信号去重与事项归并** · **D02.3 巡检调度与确定性保护电路**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D02-01` | 外部平台/ERP/舆情/人工多通道经营信号接入与标准化 | V(Signal层), S(main/inbox, patrol-sqlite), P(候选:22-数据采集工程/07-NLP-VOC/wf-e-review监控) | D-21 | `IMPL-PART` | P0 |
| `D02-02` | 信号真伪、新鲜度与权威源身份校验（防伪造与脏信号触发） | V(BOS2.0§6), O(STG-01), C(C-320), P(支撑:19-风控反欺诈/Skill-VOC-Fraud-Review-Detection/Skill-Click-Fraud-Detection) | D-21,D-23 | `DESIGN` | P0 |
| `D02-03` | `case_dedupe_key` 幂等去重与 `correlation_id` 跨流关联 | O(ADR-0007, COLLABORATION-GRAPH), P(支撑:24-标签工程/Skill-Cross-System-Data-Reconciliation) | D-21 | `DESIGN` | P0 |
| `D02-04` | 受影响在途事项检索：追加原事项 vs 新立项分流器 | S(inbox-message-store, ADR-0464) | D-21,D-30 | `IMPL-PART` | P0 |
| `D02-05` | 主动建议与预授权范围内的受控自主立项（立项≠授权执行） | O(AGT-002, CaseControl), S(automation), P(支撑:00-项目管理/wf-e-review监控) | D-21,D-55 | `DESIGN` | P1 |
| `D02-06` | 定时巡检调度引擎（暂停/恢复/退出安全与巡检台账） | S(automation-scheduler, patrol-sqlite) | D-55 | `IMPL-GATE` | P0 |
| `D02-07` | 模型外确定性保护电路（FLOW-07 Emergency Guard 互斥规则） | O(ADR-0008, FLOW-07), P(支撑:21-合规决策/Skill-Amazon-ToS-Compliance-Guardrail/Skill-Compliance-Scored-Guardrail-Orchestration…) | D-55 | `DESIGN` | P1 |
| `D02-08` | 建单前歧义保护：`Pre-Case Exception` 冻结受影响信号范围 | O(ADR-0008), P(场景:19-风控反欺诈/Skill-Compliance-Violation-Auto-Escalation) | D-40,D-55 | `DESIGN` | P1 |
| `D02-09` | 保护动作原子建单 `Outbox` 与强制补走 STG-03～08 审计链 | O(ADR-0008, ADR-0010) | D-55 | `DESIGN` | P1 |

### D03｜经营事项内核与双层闭环状态机（12 项）

**子模块 D03.1 双层事件溯源内核** · **D03.2 八阶段协同与交接契约** · **D03.3 业务依赖与联合排程** · **D03.4 结案、接责与事后重开**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D03-01` | 只追加事件溯源账本与确定性严格重放引擎 | S(business-matter.ts, event-store.ts) | D-02,D-51 | `IMPL-GATE` | P0 |
| `D03-02` | 「事项层＋工单层」双层状态机（拆分交付验收与结果复核） | S(待升级 business-matter), O(CaseContract) | D-01,D-29,D-51 | `GAP` | P0 |
| `D03-03` | 事项观察期计时器、结果复核事件与未结义务台账 | C(C-329), S(待扩 event schema), P(场景:23-运营财务/Skill-Financial-Evidence-Graph-Reconciliation-Trace) | D-01,D-29,D-51 | `GAP` | P0 |
| `D03-04` | 不可变领域事件：`AssuranceDecision` / `RuleException` / `RiskRelease` | O(STG-06, ADR-0014), S(ledger-sqlite), P(支撑:21-合规决策/Skill-Audit-Trail-Variance-Narrative-Generator) | D-33,D-47,D-51 | `GAP` | P0 |
| `D03-05` | 八阶段产物门禁协同协议（STG-01～08）与三类异常态 | O(ADR-0006, COLLABORATION-GRAPH), P(支撑:16-智能体工程/wf-i-智能体工程/10-MAS) | D-05,D-55 | `DESIGN` | P0 |
| `D03-06` | `ArtifactEnvelope` ＋ `StageAcceptanceRecord` 跨工单交接验签 | O(ADR-0007, case-record-contract), P(场景:00-项目管理/wf-i-智能体工程) | D-06,D-08 | `DESIGN` | P0 |
| `D03-07` | 按具体用途核验的业务依赖就绪检查（步骤完成≠业务就绪） | C(LENS-04, C-327), S(playbook-store), P(场景:00-项目管理/16-智能体工程) | D-06,D-28 | `IMPL-PART` | P0 |
| `D03-08` | 节点工作流三模式运行（标准/受控调整/探索）与计划版本留痕 | S(playbook-store, collaboration), P(支撑:16-智能体工程/wf-i-智能体工程/10-MAS) | D-05 | `IMPL-PART` | P1 |
| `D03-09` | 跨事项时限动态倒排、未决风险预警与预授权应急预案 | O(MECH-04), N(agent-field), P(支撑:19-风控反欺诈/wf-k-全域风险防御) | D-38 | `GAP` | P1 |
| `D03-10` | 跨事项联合排程与真实容量约束（真人审阅/仓容/资金配额） | C(C-358), O(ENFORCEMENT), P(支撑:04-供应链/wf-a-智能补货/Skill-Supplier-Capacity-Planning) | D-39 | `GAP` | P2 |
| `D03-11` | 按范围确认接责＋前置条件生效＋跨时区交班责任续接 | S(inbox, collaboration-store), C(C-329), P(场景:00-项目管理/wf-c-客服分诊) | D-11,D-27 | `IMPL-PART` | P0 |
| `D03-12` | 结案后晚到证据/数据更正受控重开与关联新立项分流 | C(C-329), S(ADR-0227 仅归档), P(支撑:23-运营财务/09-DataAgent-LLM/Skill-Cross-System-Data-Reconciliation) | D-30,D-51 | `GAP` | P1 |

### D04｜业务价值流与经营场景专业能力引擎（13 项）

**子模块 D04.1 主链与价值流模板** · **D04.2 场景目录与卖家映射** · **D04.3 跨境核心专业能力包（B01–B07）**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D04-01` | 三大经营主链相交/接续编排与五语义对照面（LENS-01..05） | C(chain-01..03, capability-inventory), P(支撑:06-增长模型/wf-d-选品扫描) | D-03 | `DESIGN` | P0 |
| `D04-02` | 九条业务经营流（BVS-01～09）端到端模板与分支定义 | O(e2e-value-streams.json, PB-001..009), P(支撑:06-增长模型/wf-d-选品扫描/wf-a-智能补货) | D-03,D-05 | `DESIGN` | P0 |
| `D04-03` | 四条正交能力供应流（CVS-01～04，含岗位与场景产品化）模板与版本供应治理 | O(ADR-0011, e2e-value-streams.json), P(支撑:16-智能体工程/wf-i-智能体工程/专家组织图53席) | D-10,D-12,D-59 | `DESIGN` | P1 |
| `D04-04` | 20 核心场景（SCN-001～020）× 10 类/52 细分/117 任务双向映射 | S(business-scenarios-catalog.ts), O(SCN), V(55场景), P(场景:00-项目管理/07-NLP-VOC) | D-03,D-49 | `IMPL-GATE` | P0 |
| `D04-05` | 卖家 UI 命名隔离（隐藏内部 `SCN-*`/`subId`，按平台标签筛选） | S(ADR-0659, WP13.5/C4) | D-49 | `IMPL-GATE` | P0 |
| `D04-06` | B01 机会洞察与商业论证能力包（VOC/竞品/需求证据/反证） | C(B01 254可竞聘, C-340..347), V(K3闭环), P(候选:04-供应链/06-增长模型/07-NLP-VOC…) | D-04,D-57 | `DESIGN` | P0 |
| `D04-07` | B02 新品定义、工程实现与质量验证能力包（实物回执分离） | C(B02 91可竞聘), O(FLOW-02, AGT-008..013), P(支撑:wf-m-新品上市全链路/10-MAS/16-智能体工程) | D-04,D-28 | `DESIGN` | P1 |
| `D04-08` | B03 市场准入、合规隐私与新市场上市能力包（五问闭合） | C(B03 146可竞聘, C-314..352), O(FLOW-04), P(候选:21-合规决策/23-运营财务/wf-s-跨境数据合规…) | D-04,D-57 | `DESIGN` | P1 |
| `D04-09` | B04 品牌定位、内容创意、社媒达人与投放转化能力包 | C(B04 242可竞聘), O(FLOW-09, AGT-029..033), N(book2), P(候选:13-广告分析/15-营销投放分析/20-AI视频生成…) | D-04,D-57 | `DESIGN` | P0 |
| `D04-10` | B05 定价、促销组合、折扣叠加与经营经济性能力包 | C(B05 103可竞聘), O(SCN-010, AGT-026/041), P(候选:17-价格优化/02-A_B实验/23-运营财务…) | D-32,D-43 | `DESIGN` | P0 |
| `D04-11` | B06 需求预测、补货供需、库存分配与跨境履约联动能力包 | C(B06 183可竞聘, C-353..374), O(FLOW-03), P(候选:04-供应链/03-时间序列/18-物流履约…) | D-19,D-57 | `DESIGN` | P0 |
| `D04-12` | B07 经营监测、增长实验、增量诊断与客服留存复购能力包 | C(B07 254可竞聘), O(FLOW-05, AGT-034..039), P(候选:01-因果推断/02-A_B实验/14-用户分析…) | D-24 | `DESIGN` | P1 |
| `D04-13` | 跨渠道实战治理基座（Shopify 六域十产物 / Amazon / TikTok） | O(Shopify治理/绿地路线), S(commerce, 15平台细分), P(候选:21-合规决策/22-数据采集工程/13-广告分析…) | D-56,D-57 | `DESIGN` | P1 |

### D05｜3+50 行业标准专家、企业身份与受控组队（12 项）

**子模块 D05.1 行业标准目录与管理平面** · **D05.2 企业专家身份与生命周期** · **D05.3 受控组队与 Preset 编译** · **D05.4 胜任力评价与爬坡**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D05-01` | 3+50 行业标准专家目录（3 MGT＋四平面 50 AGT，权威中文名号）与 D-59 职责槽基线 | S(expert-registry.generated.ts), O(ROSTER), C(C-354), P(支撑:专家组织图53席/16-智能体工程/wf-i-智能体工程) | D-07,D-53,D-59 | `IMPL-PART` | P0 |
| `D05-02` | 管理决策权平面（1 CEO＋2 官，只读聚合/不入 Case/无写权）与 MGT P0 补证边界 | O(ADR-0014, MGT-001..003, ENFORCEMENT), P(场景:专家组织图53席) | D-07,D-20,D-59 | `DESIGN` | P1 |
| `D05-03` | 企业 AI 专家长期身份库（同标多专、一专多域、独立于会话/模型） | S(待建 enterprise-expert store), O(ADR-0012), P(场景:16-智能体工程/专家组织图53席) | D-45,D-53 | `GAP` | P0 |
| `D05-04` | 企业专家长期资产归属（Soul 偏好/企业 SOP/知识绑定/工作视图） | O(role-playbooks, souls), S(expert-bindings), P(支撑:16-智能体工程/09-DataAgent-LLM/Skill-Long-Term-Preference-Memory) | D-45,D-53 | `IMPL-PART` | P0 |
| `D05-05` | 专家生命周期变更引擎（拆分切片/合并隔离/退任三阶段封存） | C(C-311), O(AGENT-LIFECYCLE) | D-48 | `GAP` | P1 |
| `D05-06` | 五份版本化契约与不可变 `RoleReleaseBundle` 七态发布门禁 | O(ADR-0004, ADR-0005), P(场景:16-智能体工程/wf-i-智能体工程) | D-10,D-44,D-59 | `DESIGN` | P0 |
| `D05-07` | 模型外 `Case Control` 受控组队（唯一 Lead＋有限 Worker＋禁互聊） | O(ADR-0012, ADR-0013), S(collaboration.ts), P(场景:10-MAS/wf-i-智能体工程) | D-08,D-53,D-59 | `IMPL-PART` | P0 |
| `D05-08` | 独立 `Preset Resolver`（工单期版本绑定，DSH 仅作运行载体） | O(ADR-0013, MAGPIE-RP-M2), S(dsh-package-identities), P(场景:16-智能体工程/10-MAS) | D-45,D-53 | `SPEC-ONLY` | P0 |
| `D05-09` | 专家运行实例弹性调度与并发配额上限（MECH-04，不绕防重） | C(MECH-04), O(CAPACITY-AND-COST) | D-42,D-45 | `DESIGN` | P1 |
| `D05-10` | 按「范围＋方法＋支持条件」分域胜任力台账（禁止跨站伪继承） | O(SHADOW-VERIFICATION), N(agent-field/af-eval), P(场景:专家组织图53席/02-A_B实验) | D-26,D-48,D-59 | `GAP` | P0 |
| `D05-11` | 四阶胜任爬坡门禁（L0 观察 → 影子对照 → L1 审批 → L2 自主） | O(ORG-G0..G5, PILOT-G0..G4), S(evo-admission), P(场景:专家组织图53席/02-A_B实验) | D-26,D-57 | `DESIGN` | P1 |
| `D05-12` | 行业专家能力版本升级的「采用关系」与受控接续评估器 | O(ADR-0005), C(C-363/367 版本权威边界), P(支撑:16-智能体工程/00-项目管理) | D-44,D-59 | `GAP` | P1 |

### D06｜经营语义、指标口径与四层知识记忆（11 项）

**子模块 D06.1 权威口径与语义本体** · **D06.2 K0–K8 入库与人审发布** · **D06.3 正式知识与经验晋级** · **D06.4 范围化记忆与 Hybrid RAG**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D06-01` | 权威指标与经营口径字典（提案权与冻结权分离，防口径漂移） | O(FLOW-09 Dual-KPI, AGT-045), V(MetricDef), N(semantic), P(支撑:23-运营财务/24-标签工程/Skill-Financial-Evidence-Graph-Reconciliation-Trace) | D-22,D-54 | `DESIGN` | P0 |
| `D06-02` | 维度成员快照、币种与时间粒度绑定（Dimension Binding） | V(DimensionBinding 9维度, 0/321 complete), P(支撑:24-标签工程/Skill-Cross-System-Data-Reconciliation/Skill-Financial-Evidence-Graph-Reconciliation-Trace) | D-22,D-54 | `SPEC-ONLY` | P0 |
| `D06-03` | 运行时语义一致性校验与跨版本口径回放对照 | N(ch04-zhishi-bianma, book3), O(SEMANTIC-LAYER), P(支撑:08-知识图谱/12-ML基础/Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop) | D-22,D-44 | `GAP` | P1 |
| `D06-04` | K0–K8 来源准入、SHA-256 锚定、解析清洗与多模态隔离管线 | V(K0-K8方案, 10,418 Candidate), C(FOUND-001), P(候选:08-知识图谱/09-DataAgent-LLM/wf-i-智能体工程…) | D-09,D-54,D-59 | `IMPL-PART` | P1 |
| `D06-05` | 知识候选双人审核原子发布链（`ReviewPacket v2` / Migration 128） | V(ReviewPacket v2, source-knowledge-review), P(支撑:08-知识图谱/09-DataAgent-LLM/Skill-Audit-Trail-Variance-Narrative-Generator) | D-09,D-54 | `IMPL-PART` | P1 |
| `D06-06` | 正式经营知识与方法库（版本、适用边界、行业采用关系、核验态） | S(knowledge/bases, playbook-store), C(B09), P(候选:08-知识图谱/09-DataAgent-LLM/Skill-GraphRAG-Knowledge-Enhanced-Retrieval…) | D-09,D-44,D-54 | `IMPL-PART` | P0 |
| `D06-07` | 经营经验候选池与四步分离晋级（候选→整理→验证→使用决定） | C(C-050..055), V(Experience层), N(book4-ch09), P(支撑:01-因果推断/08-知识图谱/Skill-Causal-Attribution-Bridge) | D-25,D-54,D-59 | `DESIGN` | P1 |
| `D06-08` | 按经营范围打标的专家经营记忆（支持切片、逻辑隔离、封存） | S(main/memory, recall-index-sqlite), C(memory-graph), P(支撑:16-智能体工程/14-用户分析/Skill-Long-Term-Preference-Memory…) | D-09,D-48,D-54 | `IMPL-PART` | P0 |
| `D06-09` | 本地 Hybrid RAG v4 与六路径检索（exact/struct/fts/vec/rrf/rerank） | S(2026-12-07 RAG spec), V(Stage3 六路径骨架), P(候选:08-知识图谱/Skill-GraphRAG-Knowledge-Enhanced-Retrieval/Skill-CausalRAG-Knowledge-Retrieval…) | D-54 | `SPEC-ONLY` | P0 |
| `D06-10` | 外部 MCP 知识库双形态索引、专家绑定覆盖与安全上下文注入 | S(2026-12-01 MCP-KB-binding spec, NA-04), P(支撑:09-DataAgent-LLM/16-智能体工程/Skill-AgentRouter-KG-Guided) | D-53,D-54 | `SPEC-ONLY` | P0 |
| `D06-11` | 数据质量保障与按判断用途的证据充分性分级校验 | V(requiredData gap), O(AGT-046), C(C-340..373), P(支撑:24-标签工程/23-运营财务/Skill-Cross-System-Data-Reconciliation…) | D-23 | `DESIGN` | P0 |

### D07｜独立复核、规则例外、风险承接与收件治理（10 项）

**子模块 D07.1 结构化独立复核与反证** · **D07.2 例外与风险承接** · **D07.3 收件四轨决策包与 SLA**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D07-01` | 按场景风险分级的四维独立复核引擎（权限/原证据/口径/同源） | O(AGT-005, ADR-0014, STG-06), C(MECH-01), P(支撑:21-合规决策/19-风控反欺诈/Skill-Compliance-ML-Risk-Scoring…) | D-46 | `DESIGN` | P0 |
| `D07-02` | 证据血缘追踪与「同源敞口」显式自动披露器 | V(lineage-guard), C(FOUND-001), P(支撑:23-运营财务/09-DataAgent-LLM/Skill-Financial-Evidence-Graph-Reconciliation-Trace…) | D-46,D-59 | `GAP` | P0 |
| `D07-03` | 证伪门禁（Falsification Gate）与跨专业分歧记录（Conflict Record） | C(MECH-01, MECH-02, CAP-006 反例检索), P(支撑:01-因果推断/19-风控反欺诈/wf-e-review监控…) | D-23,D-46,D-59 | `DESIGN` | P1 |
| `D07-04` | 保障结论不可篡改守卫（禁任何 AI 或真人改写原 `HOLD/REJECT`） | O(ADR-0014), S(待加 ledger 守卫), P(支撑:21-合规决策/16-智能体工程/Skill-Agent-Safety-Guardrails) | D-47,D-51 | `GAP` | P0 |
| `D07-05` | 三类拦停分流器（外部红线硬拒 / 算账错先纠偏 / 敞口可承接） | O(AGT-005, STG-06), P(支撑:21-合规决策/19-风控反欺诈/wf-k-全域风险防御…) | D-47 | `GAP` | P0 |
| `D07-06` | 限定经营规则例外引擎（限对象/限期/限额/退出条件＋审计） | O(G1P-03), S(workspace-rules), P(支撑:21-合规决策/17-价格优化/Skill-Compliance-Scored-Guardrail-Orchestration…) | D-33,D-47 | `GAP` | P0 |
| `D07-07` | 真人「风险承接放行」签发、止损触发与事后强制补证监控 | S(action-confirmations 待扩展), P(支撑:19-风控反欺诈/wf-k-全域风险防御/Skill-Compliance-Violation-Auto-Escalation) | D-47,D-52 | `GAP` | P0 |
| `D07-08` | `收件` 四轨分轨决策包（红线拦停/审批例外/交班接责/信号复核） | S(main/inbox, reviews), V(ReviewPacket v2), P(支撑:10-MAS/wf-c-客服分诊/Skill-MAS-Customer-Service-Intelligent-Escalation) | D-52 | `IMPL-PART` | P0 |
| `D07-09` | 决策包强制超时升级路由（绝不静默通过、防聊天框混批） | S(notifications, attention), O(ENFORCEMENT), P(支撑:19-风控反欺诈/Skill-Chargeback-Alert-Preemption-Router) | D-38,D-52 | `GAP` | P0 |
| `D07-10` | 高频特批/高频风险承接自动触发独立治理审计机制 | O(AGT-005), N(agent-field/af-discipline), P(支撑:09-DataAgent-LLM/21-合规决策/Skill-Audit-Trail-Variance-Narrative-Generator) | D-33,D-47 | `GAP` | P2 |

### D08｜分域权威受理、执行网关与能力准入（11 项）

**子模块 D08.1 权限委托与策略门禁** · **D08.2 执行网关与跨入口防重** · **D08.3 能力登记准入与商业连接器**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D08-01` | 双轨授权模型（个人委托 vs 企业委托）与即时撤权失效 | S(identity-policy, approval-grants), O(AGT-050), P(场景:21-合规决策/Skill-Agent-Safety-Guardrails) | D-17,D-59 | `IMPL-PART` | P0 |
| `D08-02` | L0–L4 五级行动控制分级与预授权参数白名单核验 | O(ADR-0010), S(protected-effect-admission), P(支撑:21-合规决策/Skill-Compliant-Dynamic-Pricing-Guard/Skill-Amazon-ToS-Compliance-Guardrail) | D-18,D-56 | `IMPL-PART` | P0 |
| `D08-03` | 模型外 `Policy Gate`（`ALLOW / DENY / HOLD / NO_ACTION`） | O(ADR-0010, STG-07), S(tool-authorization), P(支撑:21-合规决策/16-智能体工程/Skill-Compliance-Scored-Guardrail-Orchestration…) | D-18,D-56 | `IMPL-PART` | P0 |
| `D08-04` | 跨事项组合约束校验（折扣叠加/累计额度/多动作联合底线） | S(deterministic-merger), O(GOC), P(支撑:17-价格优化/15-营销投放分析/wf-ac-因果定价决策…) | D-31,D-32 | `IMPL-PART` | P0 |
| `D08-05` | 分域权威受理与资源预留/消耗/释放账本（`REC-RESERVATION`） | O(ADR-0007, ENFORCEMENT), C(C-358) | D-19,D-42 | `DESIGN` | P0 |
| `D08-06` | `Execution Broker` 独立 Service Identity 派发与幂等 `Outbox` | O(ADR-0010, FLOW-09 ServiceIdentity), S(mcp-audit), P(场景:16-智能体工程/Skill-Agent-Observability-Tracing) | D-42,D-56 | `IMPL-PART` | P0 |
| `D08-07` | 平行未受控写入口探测与该范围 L1 自动封顶守卫 | S(待建 parallel-entry guard) | D-42,D-56,D-59 | `GAP` | P0 |
| `D08-08` | 外部结果未知态按经营影响受控中断＋停止与释资源分核 | S(protected-effect-admission, session-channel), P(支撑:19-风控反欺诈/wf-k-全域风险防御/Skill-Compliance-Violation-Auto-Escalation) | D-40 | `IMPL-PART` | P0 |
| `D08-09` | 经营缺口统一核算与「先行补救」独立风险授权＋联合复核 | S(待建 gap-remediation ledger), P(场景:21-合规决策/Skill-Chargeback-Dispute-Evidence-Scoring) | D-41 | `GAP` | P1 |
| `D08-10` | 能力登记七维独立事实治理与扩展市场官方源准入（Skills/MCP） | S(security/capability-registry*, evo-admission), P(支撑:16-智能体工程/10-MAS/wf-i-智能体工程…) | D-10,D-53 | `IMPL-GATE` | P0 |
| `D08-11` | 跨境商业连接器适配层（Shopify/Amazon/TikTok/Ads/ERP/WMS）与幂等回执适配 | S(commerce-mcp-server, cloud-commerce), O(BVS数据契约), P(支撑:22-数据采集工程/18-物流履约/wf-j-独立站增长…) | D-56,D-59 | `IMPL-PART` | P0 |

### D09｜结果复核、增量归因、承诺权利与审计重放（10 项）

**子模块 D09.1 核验与结果复核** · **D09.2 增量归因与管理分摊** · **D09.3 双向承诺与权利台账** · **D09.4 全链路审计重放**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D09-01` | 业务动作回执与经营对象真实状态双轨核验（回执≠现态） | O(STG-08, NoActionRecord), S(acceptance), P(支撑:23-运营财务/24-标签工程/Skill-Cross-System-Data-Reconciliation…) | D-28 | `IMPL-PART` | P0 |
| `D09-02` | 经营事项整体结果复核（对照原目标/约束/观察期与偏差记录） | S(成果页待扩复核视图), C(LENS-05), P(支撑:23-运营财务/00-项目管理/Skill-Agentic-PnL-Analyst…) | D-01,D-29 | `GAP` | P0 |
| `D09-03` | 经营结果独立核算（严禁由单一渠道报表直接顶替全盘利润） | O(AGT-040/041/003), C(C-351), P(支撑:23-运营财务/Skill-Agentic-PnL-Analyst/Skill-TwoLedger-Agentic-Cost-Reconciliation) | D-24 | `DESIGN` | P1 |
| `D09-04` | 有对照证据的增量贡献评估与「无法归因」诚实保留 | O(AGT-035, FLOW-09 Dual-KPI), C(B07), P(候选:01-因果推断/02-A_B实验/Skill-Causal-Attribution-Bridge…) | D-24 | `DESIGN` | P1 |
| `D09-05` | 财务/绩效管理分摊单独记录（严禁与因果增量混账） | O(AGT-003/040), P(支撑:23-运营财务/18-物流履约/Skill-Logistics-Cost-PL-Attribution…) | D-24 | `GAP` | P1 |
| `D09-06` | 双向「经营承诺」独立业务对象与跨事项履约关联台账 | O(AGT-015/037/043), P(支撑:04-供应链/18-物流履约/21-合规决策…) | D-35 | `GAP` | P1 |
| `D09-07` | 对外沟通权与经营承诺权分离（标准预授权 vs 非标复批） | S(tool-authorization 待扩承诺分级), P(场景:21-合规决策/11-AI人文) | D-36 | `GAP` | P1 |
| `D09-08` | 企业经营权利识别（索赔/保价/拒付举证）与行使时限监控 | O(AGT-015/023/043), P(候选:19-风控反欺诈/23-运营财务/Skill-Chargeback-Dispute-Evidence-Scoring…) | D-37,D-38 | `GAP` | P2 |
| `D09-09` | 全链路血缘追踪（信号→知识调用→策略→执行→回执→复核） | V(KnowledgeCall trace), S(run-log, ledger-sqlite), P(支撑:09-DataAgent-LLM/23-运营财务/Skill-Agent-Observability-Tracing…) | D-01,D-28 | `IMPL-PART` | P0 |
| `D09-10` | 合规审计导出与历史决定在原口径/原证据下的完整重放 | S(diagnostics/export, business-matter-codec), P(支撑:09-DataAgent-LLM/21-合规决策/Skill-Audit-Trail-Variance-Narrative-Generator…) | D-30,D-51 | `IMPL-PART` | P1 |

### D10｜端云控制面、桌面壳层、运行时与商业化冷启动（9 项）

**子模块 D10.1 Stitch 2.7 壳层承载** · **D10.2 端云同步与部署** · **D10.3 DSH 运行时与观测** · **D10.4 商业化包与冷启动**

| ID | 原子能力 | 六仓来源 | 决策 | 证据态 | 级别 |
|---|---|---|---|---|---|
| `D10-01` | Stitch SageOS 2.7 13 页壳层＋三级对象投影（事项→工单→会话） | S(stitch-27-surface-contract, 2026-12-14 spec) | D-49 | `IMPL-GATE` | P0 |
| `D10-02` | 企业权威控制面服务（托管云＋私有化双部署拓扑） | S(cloud-commerce-contracts, billing-accounts), N(pb-n7) | D-13,D-14,D-50 | `GAP` | P0 |
| `D10-03` | 端云双向增量同步、乐观锁与离线禁高危外部写守卫 | S(local-system-admission, draft-custody) | D-13,D-50 | `GAP` | P0 |
| `D10-04` | DSH `0.2.2-rc.5` 运行时适配、Seatbelt 沙盒与凭据仅写桥 | S(2026-12-01 spec, ADR-0008), N(pb-n5c DSH解剖), P(场景:16-智能体工程/wf-i-智能体工程/Skill-Agent-Safety-Guardrails) | D-10,D-53 | `IMPL-GATE` | P0 |
| `D10-05` | 上下文工程、前缀缓存治理与模型能力感知路由（托管＋BYOK） | S(2026-11-22 spec, model-config), N(book4-ch02/08), P(支撑:09-DataAgent-LLM/16-智能体工程/Skill-AgentRouter-KG-Guided) | D-14 | `IMPL-PART` | P1 |
| `D10-06` | 统一产物交付工作台（文档/表格 Diff/图表预览/写回确认） | S(artifacts/*, edit-drafts/*, excel-diff/*), P(场景:09-DataAgent-LLM/Skill-Data-to-Dashboard-Multi-Agent-Visualization) | D-04,D-49 | `IMPL-GATE` | P0 |
| `D10-07` | Agent 全链路可观测性、离线评测集与 Skill 盲测回归门禁 | N(af-eval, book4-ch07), V(Stage3 120用例), C(blind-tests), P(支撑:16-智能体工程/02-A_B实验/Skill-Agent-Observability-Tracing…) | D-25,D-26,D-59 | `DESIGN` | P1 |
| `D10-08` | 三级产品化交付（行业预设包＋企业受控配置＋企业专属扩展） | S(evo-registry), N(product.json v5 四档), C(B01-B11), P(场景:00-项目管理/wf-i-智能体工程) | D-12,D-44 | `DESIGN` | P1 |
| `D10-09` | 单主线冷启动引导与 3 套标准首发行业包（增长/新品/新市场） | O(Shopify/FLOW-09试点章程), C(FLOW-02四席试点), P(支撑:06-增长模型/04-供应链/wf-d-选品扫描…) | D-57 | `DESIGN` | P1 |

---

## 四、跨仓一致性审计与 8 项冲突/漂移正式裁决

本次抽取消除了六仓之间长期隐含的 **8 处核心冲突与口径漂移**，以下裁决作为 Sage PRD 与开发的唯一标准：

| 编号 | 跨仓冲突 / 漂移现象 | 涉及仓库与确切位置 | 权威裁决（按 D-01～D-86） |
|---|---|---|---|
| `CON-01` | 价值流与场景数量四套口径（3主链 / 13流20场景 / 10类52细分117任务 / 55场景） | `Career` vs `AI组织变革` vs `Sage(business-scenarios-catalog.ts)` vs `VOA(scenario-registry)` | **分层投影，禁止相加**：顶层 3 主链 → 端到端 13 条 MECE 价值流（9 BVS＋4 CVS）→ 20 核心场景/网络节点 → 卖家 UI 10 类 52 细分（117 任务）与 BOS 55 评测用例。 |
| `CON-02` | 单 Case Agent vs 独立分身受控组队文案残留 | `AI组织变革/e2e-value-streams.json` `runtime_rule` 仍写旧 D-020「单 Case Agent」，与 D-053 / ADR-0012 冲突 | **以 D-08 + D-53 + ADR-0012 为准**：50 岗位为独立数字分身，模型外 `Case Control` 实行「唯一 Lead ＋ 有限 Worker ＋ ArtifactEnvelope 交接 ＋ 禁自由互聊」。 |
| `CON-03` | 后置 HITL vs 商业化分层审批/风险承接 | `AI组织变革/ADR-0002` 主张初始无常规 HITL，与 Sage D-18 / D-47 / D-52 / D-57 冲突 | **内核无常规阻塞节点，商业默认 L0→L1→L2 爬坡**：企业通过胜任证据开放 L2；红线拦停、规则例外与风险承接强制进入 `收件` 四轨决策包由有权真人签发。 |
| `CON-04` | Sage 桌面视觉主权威历史切换残留 | `Sage/docs/specs/2026-11-22` 写 Figma 主权威；早年文档提 `sanbao_ui`；`2026-12-12` 改为 Stitch 2.7 | **以 ADR-0653 + D-49 为唯一权威**：Stitch SageOS 2.7（13 页 / 133 原型基线）为唯一视觉与一级导航真源；`sanbao_ui` 与旧 Figma 契约均已退役归档。 |
| `CON-05` | `Sage` 路由数量文档与源码漂移 | `Sage/docs/architecture.md` 记 91/99 条路由；实测 `route-skeleton.ts` 已有 **105 条** `/.sage/*` 端点 | **以源码实测（105 条）为现状基线**：在 PRD 中按前缀分组列出全部实存端点，并要求 Sage 仓库同步收敛 `architecture.md` 计数。 |
| `CON-06` | `BusinessMatter` 交付验收即结案跳步 | `Sage/src/domain/business-matter.ts:1002-1019` 收到 `accepted` 即置 `conclusion='completed'` | **列为 P0 级架构缺陷修补（D-51）**：升级为事项层＋工单层双层状态机，引入「交付已验收（观察期）→ 结果已复核（达标/未达标）→ 带未结义务结案」。 |
| `CON-07` | 两套「L0–L4」分级体系易混用 | `AI组织变革/ADR-0014` 管理决策级（L0/L1-G/L1-V/L2/L2b/L3/L4）vs D-18 行动执行控制级（L0–L4）vs `Native-ai-organ` L0–L3 | **强制命名隔离，禁止换算**：文档与代码分别命名为 `ManagementDecisionTier`（决策权阶梯）与 `ActionControlLevel`（执行控制级）。 |
| `CON-08` | 53 席专家静态目录与企业长期身份混淆 | `Sage/expert-registry.generated.ts` 与 `AI组织变革/manifest.json` 均为 `design_only`，易被误认为已实例化企业专家 | **严格四层分离（D-45/D-53）**：行业标准目录（3+50）≠ 企业 AI 专家长期身份 ≠ 经营范围 ≠ 专家运行实例；`Preset` 仅作工单期底层编译载体。 |

> **D-12 六类能力生态与跨产品契约汇总（E1～E99 / D-68 / D-74 / D-85）**：Store 允许六类基础资产（工作流、工作台、Skill、知识库、扩展包、连接与工具服务）及席位级专家模板多形态供给，按「经营问题 → 专业能力 → 实现资产 → 使用接口」四层主干组织，共用接入验收标准见 [《六类能力面向 Sage 的接入与验收标准》](../api/sage-standard-six-type-access-and-acceptance-stable.md)，跨端 JSON Schema 与 SHA-256 锁见 [《跨产品契约之家》](../contracts/README.md)。商品目录登记、商业权益、宿主五类归口挂载（`GATE-RUN-7D`）与企业经营执行授权严格四分离，不因标准与契约冻结而自动上调本报告 108 项原子能力的证据状态。

> **D-61 六仓接入说明**：`paper_to_skills` 按仓库路径名作为来源标识；既有五类来源与新增第六仓统一为“六仓”口径；其 Skill/Playbook/工作流/专家卡只作候选供给层，证据态沿用原审计口径，不因来源增加而上调。

> **D-49 产品形态补充（2026-12-15）**：Sage 先统一经营闭环，专业操作允许跳转外部系统，交付与结果回到同一事项；不要求首发复制全部专业界面。此为既有决策的边界补充，不新增原子能力，不改变证据态或优先级，也不证明外部系统已接入。

> **D-57 首批服务对象补充（2026-12-15）**：先服务一家真实企业，验证多团队、多品牌经营闭环后再扩展多企业销售；既定租户隔离架构不变。首条经营验收主线为持续经营，先用 VOC 改善在售商品的商品说明与使用指引，由有权真人在外部系统采用并回填实际版本、时间与证据，首个载体为 Shopify 独立站商品页，首轮经营验收限单店、单市场、少量在售商品，首要目标为提升商品页转化，采用改版前后比较，只读连接优先、缺失数据上传补齐，VOC 结合本店客户反馈与跨平台评论并保留来源差异，投诉、退货与宣称风险保留为护栏，不缩减附件单期全量开发范围，报告交付或回填不等于经营结果复核；质量或安全问题分流调查，不能靠改文案掩盖。此为交付范围确认，不新增原子能力、不提升证据态，也不证明已完成真实企业验证。

> **D-56 共同受控范围补充（2026-12-15）**：按业务范围共同受控、分范围推进，不要求所有操作经过 Sage；未纳管或共同约束尚未验证的范围不开放自主执行，逐次审批不消除并发风险。此为控制边界确认，不新增原子能力、不提升证据态，也不证明已完成接入、纳管或经营授权。

---

## 五、三维完整性验证记分卡

### 5.1 维度一：D-01～D-86 历史主册（86 项）＋独立增量 D-87（共 87 项）决策覆盖检验

| 决策区间 | 主题 | 映射能力域 | 覆盖状态 |
|---|---|---|---|
| D-01～D-06 | 产品责任、事项档案、分支、节点、工作流、依赖 | `D01` `D03` `D04` `D09` | **6/6 (100%)** |
| D-07～D-12 | 专家目录、工作小队、知识记忆、能力体系、持续任务、产品化 | `D04` `D05` `D06` `D08` `D10` | **6/6 (100%)** |
| D-13～D-18 | 共享体系、部署、数据主权、租户、双轨委托、五级行动控制 | `D01` `D08` `D10` | **6/6 (100%)** |
| D-19～D-24 | 资源治理、目标组合、信号立项、语义、证据充分性、增量归因 | `D01` `D02` `D06` `D08` `D09` | **6/6 (100%)** |
| D-25～D-30 | 持续学习、胜任、接责、实际核验、分层结案、结案后变化 | `D03` `D05` `D06` `D09` | **6/6 (100%)** |
| D-31～D-36 | 决定适用、组合约束、例外、版本切换、双向承诺、承诺权 | `D01` `D07` `D08` `D09` | **6/6 (100%)** |
| D-37～D-42 | 权利处置、时限倒排、联合排程、受控中断、先行补救、权威受理 | `D03` `D08` `D09` | **6/6 (100%)** |
| D-43～D-48 | 多维配置、行业采用、企业专家、独立复核、风险承接、专家变更 | `D01` `D05` `D06` `D07` | **6/6 (100%)** |
| D-49～D-58 | 壳层映射、端云控制面、双层状态机、收件、解耦、知识、自动化、网关、冷启动、PRD | `D02` `D03` `D05` `D06` `D07` `D08` `D10` | **10/10 (100%)** |
| D-59～D-61 | 职责槽基线、fixture 评测、企业胜任三实体与第六仓 `paper_to_skills` 供给层 | `D01`～`D10`（全十域） | **3/3 (100%)** |
| D-62～D-65 | 首批 18 包分波、来源许可三查、四方治理验收与跨租户协作双向授权 | `D01` `D03` `D04` `D06` `D08` `D10` | **4/4 (100%)** |
| D-66～D-74 | 跨仓追认、口头补签、契约真源、桌面静默建档、治理租户、scope 三分、鉴权收敛、目录绑定与 `AccessPlan` 五桶交接 | `D01` `D03` `D05` `D08` `D10` | **9/9 (100%)** |
| D-75～D-80 | `UD-29` 功能判据先行、被测物冻结、四项验收责任、`SRC-015` 净室、Store CI 与公开可复现 | `D01` `D04` `D07` `D08` `D09` `D10` | **6/6 (100%)** |
| D-81～D-86 | `DEV-10` 平台底座（`P-01～P-15`）、跨租户落点、迁移与零遥测、三仓拓扑、专家模板与首链 7 包 24 项收口 | `D01`～`D10` ＋ `DEV-10` 横切底座 | **6/6 (100%)** |

**总计：86 / 86 项历史主册（D-01～D-86）＋独立增量 D-87（共 87 项，`D-01～D-87`）全部落入 MECE 能力域与平台治理底座，零遗漏。**

D-59 不新增第 109 项原子能力；它在 15 个现有能力项上确认专家职责槽基线、候选证据边界与 9 个 MGT P0 治理补证槽。证据状态与 P0/P1/P2 数量不因该决策自动改善。`DUTY-AGT-004-01` 组织能力供需研判与 `DUTY-AGT-049-02` 接管恢复目前没有独立的 108 项原子能力直接承接，保留为后续能力谱系裁定点；不得用相邻能力行或职责名称伪装覆盖。MGT P0 槽是专家候选胜任证据缺口，不因映射到管理能力平面而关闭。

D-60 不新增第 109 项原子能力，不改变 108 项原子能力、其证据状态与 P0/P1/P2 数量（P0 69 / P1 36 / P2 3）。D-60 确认 167 个 legacy 职责槽基线处置、16 槽 68 个 fixture 任务、9 个 MGT P0 证据规格，并将 `DutySlot`、`CapabilityCandidate`、`CompetencyEvidence` 设为独立核心领域实体（22→25）。能力承接裁定：`DUTY-AGT-004-01` 组织能力供需研判暂保留职责缺口；`DUTY-AGT-049-02` 接管恢复仅登记为既有局部步骤映射（`D05-06` 门禁、`D08-08` 受控中断、`D03-05` 异常态、`D03-11` 接责交接、`D09-01` 真态核验、`D10-07` 观测/盲测），非组合能力、不构成覆盖、不提升证据态。MGT P0 槽仍是专家候选胜任证据缺口。

| 职责槽 | D-60 路径 | 既有原子能力（仅局部步骤映射，非覆盖） |
|---|---|---|
| `DUTY-AGT-004-01` 组织能力供需研判 | 保留职责缺口（不新增原子能力） | 无；`D04-03` / `D05-03` / `D05-09` / `D05-10` / `D05-11` 仅相邻，不作为覆盖 |
| `DUTY-AGT-049-02` 接管恢复 | 既有局部步骤映射（非组合能力、不构成覆盖、不提升证据态） | `D05-06`、`D08-08`、`D03-05`、`D03-11`、`D09-01`、`D10-07` |

D-61 将 `paper_to_skills` 纳入为第六仓关联能力来源与候选供给层（来源缩写 `P`），不新增第 109 项原子能力，不改变 108 项原子能力、证据态、优先级与 P0/P1/P2 数量（证据态 IMPL-GATE 8 / IMPL-PART 27 / SPEC-ONLY 6 / DESIGN 39 / GAP 28；P0 69 / P1 36 / P2 3）。六仓能力映射共 108 行：`candidate` 13、`supporting` 57、`context` 20、`none` 18；有 P 引用 90 行，未映射 18 行不强行补 P。`P(...)` 仅作候选/支撑/场景供给线索，不证明 Sage 已实现、专家已胜任或生产可用，不关闭现有实施差距。官方报告更名为《六仓 MECE 能力规划抽取与一致性/完整性审计报告》，文件名 `docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md`；原报告历史内容由本报告的六仓基线承接，D-59/D-60 职责槽与能力映射不受影响。D-62～D-64 为施工调度、来源许可与治理验收裁决，不新增第 109 项原子能力、不改变 108 项能力计数；D-65 为跨租户治理边界成文，同不改能力计数。

### 5.2 维度二：产品壳层 × 组织资产 × 能力包覆盖统计

| 核对对象 | 分母 | 已映射数 | 备注 |
|---|---|---|---|
| Stitch SageOS 2.7 一级页面 | 13 | 13 (100%) | 全量落位至《全模块与节点详案》Part A |
| 企业权威控制面核心服务 | 8 | 8 (100%) | 全量落位至《全模块与节点详案》Part B |
| 经营主链 / MECE 价值流 / 核心场景 | 3 / 13 / 20 | 3 / 13 / 20 (100%) | 含 `BVS-01..09` 与 `CVS-01..04` |
| Sage 卖家场景分类 / 细分 / 任务 | 10 / 52 / 117 | 10 / 52 / 117 (100%) | 与 `business-scenarios-catalog.ts` 一致 |
| 行业标准专家（MGT＋四平面 AGT） | 3＋50 (53) | 53 (100%) | 全量逐席建档于《全模块与节点详案》Part D |
| Career 能力包（有效业务包 B01–B11） | 11（另 B12 待提炼） | 11 (100%) | B12（2,404 待提炼素材）显式保留为待筛池 |

### 5.3 维度三：证据状态分布与诚实未决清单

> **三套口径再次锚定（SOUL-24）**：本小节 8 / 27 / 6 / 39 / 28 为「六仓供给盘点态」；CTM `trace_status`（97 / 8 / 3）与 CTM `evidence_status`（99 / 8 / 1，机械派生）见 §1.1 消歧表与 [契约 README](../contracts/README.md#108-项能力三套证据态口径维度消歧soul-24)。

- **108 项原子能力当前真实分布**（逐行精确核对）：
  - `IMPL-GATE`（源码已实现且门禁覆盖）：**8 项（7.4%）**
  - `IMPL-PART`（本地/局部已实现，缺企业控制面闭环）：**27 项（25.0%）**
  - `SPEC-ONLY`（正式技术规格已定，待编码）：**6 项（5.6%）**
  - `DESIGN`（跨仓设计契约已定，未导入运行态）：**39 项（36.1%）**
  - `GAP`（D-01～D-86 确认硬需求，六仓尚缺企业控制面闭环实现）：**28 项（25.9%）**
  - D-61 六仓来源映射仅增加 paper_to_skills 候选供给线索，不改变以上 108 项证据态分布与 P0/P1/P2 数量。
- **12 项须由客户/实施阶段补充的业务参数（严禁研发硬编码臆造）**：
  1. 企业具体法人/租户/店铺/资金主体映射表；2. 场景风险分级（低/中/高）具体阈值清单；3. 真人风险承接放行的层级敞口上限与强制补证时限；4. 高频特批触发治理审计的阈值；5. 规则例外（D-33）允许豁免与严禁豁免目录；6. 首批确定性保护电路（FLOW-07）规则白名单与 TTL；7. 各渠道平台（Amazon/Shopify/TikTok/ERP）幂等键与对账周期；8. 经营记忆范围标签最小颗粒度与退任档案法定留存期；9. 收件四轨决策包默认 SLA 升级阶梯；10. 首批 3 套冷启动行业包的达标晋级样本量门槛；11. 存量单机 `BusinessMatter` 事件向双层状态机的兼容迁移规则；12. 端云离线草稿合并冲突策略与私有化部署最小硬件规格。
- **知识库 `6×4` 跨仓映射（AUDIT-015 / `D-87.5`）**：横向 6 层归属域 × 纵向 `D-54` 四层治理成熟度对照表见 [NFR/SLO 规范 §三](../specs/nfr-slo-compliance-v1.md#knowledge-6x4)（不增删 `CONTEXT.md` 106 项术语计数）。
- **夹具计数消歧（AUDIT-026）**：`Sanbao` `docs/eval/pilot-seat-tasks.v1.json`（2026-12-02 四席 × 5 题 = **20 题**行为评测集）与 `D-86 #1` 首链 **9 槽 × 4 例 = 36 例** fixture 分属两套独立夹具，不得混比或互替；`W2-2a` 笔记 `6 正 + 7 反` → `7 正 + 7 反` 差异待下游修正。

---

## 六、P0 / P1 / P2 分阶段工程实施路线与验收门禁

| 阶段 | 范围（能力项数） | 核心交付里程碑 | 硬验收门禁（不接受口头验收） |
|---|---|---|---|
| **Phase 0（P0 底座与单主线闭环）** | **69 项 P0（63.9%）** | ① `BusinessMatter` 双层状态机＋观察期/不可变保障事件；② 企业权威控制面最小闭环＋端云同步与离线禁写守卫；③ `收件` 四轨决策包与超时升级；④ `专家` 企业长期身份＋`Preset Resolver`；⑤ 四层 `知识中心`（权威口径字典＋Hybrid RAG v4＋范围记忆）；⑥ `Policy Gate + Execution Broker` 幂等 Outbox 与平行入口 L1 封顶；⑦ 四维独立复核＋同源敞口披露＋真人风险承接。 | 1）重放 D-02/D-30 大促案例：两单验收后仍可判事项未达标并重开；2）重放 D-42 六种并发序：超额履约＝0；3）重放 D-46/D-47：改写原保障结论与 AI 自解冻结全部被阻断；4）离线断网发起外部写动作 100% 拦截；5）`pnpm run gate:full` 全绿。 |
| **Phase 1（P1 组织演进与全价值流）** | **36 项 P1（33.3%）** | ① 专家拆分/合并/退任分轨接续引擎（D-48）；② 行业标准采用关系与受控接续评估器（D-44）；③ FLOW-07 模型外确定性保护电路；④ K0–K8 知识入库＋`ReviewPacket v2` 双人审核发布＋经验候选四步晋级；⑤ 双向经营承诺台账＋沟通权/承诺权分离；⑥ 增量贡献评估与管理分摊分账；⑦ 首批 3 套冷启动行业包（存量增长/新品/新市场）与 L0→L2 爬坡。 | 1）重放 D-48 美德分拆：德国新专家禁承美国 L2、旧权秒撤；2）重放 D-44 同值异据升级：企业显式选择不被静默覆盖；3）重放 D-41 先行补救：原动作与补救联合复核闭环；4）3 套冷启动包完成真实只读 L0＋影子对照验收。 |
| **Phase 2（P2 全面自治与组合优化）** | **3 项 P2（2.8%）** | ① 跨事项真实容量联合排程引擎（D-39）；② 企业经营权利识别与索赔时限自动追踪（D-37/38）；③ 高频风险承接与特批自动治理审计（D-33/47）；④ 全 3+50 体系与 13 条 MECE 价值流完整规模化运行；⑤ 私有化企业版集群与多区域数据驻留。 | 1）重放 D-39 三组容量约束排程解与算例 1/0/0 完全一致；2）多品牌集团租户跨品牌零数据泄漏渗透测试通过；3）≥120 授权真实用例六路径检索评测达标。 |

---

<a id="p2s-cleanroom-promotion-ladder"></a>

## 七、第六仓 `paper_to_skills` 与预设技能 `M0 → M4` 净室晋级阶梯规范

### 7.1 候选池与宿主预设技能真实底数（严禁将卡片数量折算为可用覆盖）

经对第六仓 `paper_to_skills`（`P` 仓）与桌面宿主 `Sanbao`（`Sage@d8b04e2`）代码资产交叉审计，必须锚定以下三项基线事实：
1. **`P` 仓原料高噪声与断链特征**：`P` 仓 `1,660` 张方法卡中，**`99.88%`（`1,646 / 1,648`）为 LLM 自动打标**；`32` 条工作流 YAML 的 `562` 处去重引用中有 **`96` 处（`17.1%`）为未建卡断链**；显式绑定专家的 `250` 张卡中最高等级 `E3` 仅 **`30` 张**（且全部仅为离线合成脚本 dry-run），`167` 个 legacy 职责槽中有 **`87` 个（`52.1%`）零 `E1+` 直接候选**（含首链 `AGT-006/023/030` 9 槽中的 7 个 `C参考` 槽与 2 个 `E1` 论文概念槽）。
2. **`Sanbao` 预设技能正文与确定性工具覆盖现状**：桌面 `expert-skill-bundles.ts` 声明了 `250+` 个岗位技能 ID（`skill-sop-catalog-a/b.ts` 含 `202` 条 SOP 简介），但全仓仅 **`23` 个试点技能**（`assets/experts/pilot-skills/<id>/SKILL.md`）拥有可执行 `SKILL.md` 正文（其余均由 `EVO-R051` 诚实禁用）；全仓仅 **`1` 个纯确定性商业核算器**（`instant-clipper-calc.ts`）。
3. **双层台账边界**：任何候选卡通过离线合成夹具进入 Store 目录，仅代表供给侧 `M2` 准入，绝不写入企业控制面 `D-60` `CompetencyEvidence`。

### 7.2 `M0 → M4` 五级刚性净室晋级阶梯与门禁矩阵

所有源自 `paper_to_skills`、历史研究仓或预设声明的技能、知识包与工作流，必须按以下 **五级刚性阶梯** 逐级晋升，**严禁跳级、严禁带入受限历史仓污染**：

| 晋级阶梯 | 资产形态与允许驻留区 | 准入硬门禁（未过即阻断） | 写入的权威账本与前端展示上限 |
| :--- | :--- | :--- | :--- |
| **`M0` 文献与候选卡隔离池** | `P` 仓 `E0～E3` 论文蒸馏卡、断链 WF、`Sanbao` 无正文预设声明（`hasBody: false`） | 仅保留于离线审计快照与 `CapabilityCandidate` 规划线索池；**严禁直入 `Sage-2.0` 可挂载供给或开放桌面启用按钮** | 离线映射台账；桌面卡片强制标「筹备声明 · 不可启用」 |
| **`M1` 净室规格提取与确定性工具剥离** | 全新编写的标准 `SKILL.md`、`.sagepack` 条款草稿与纯函数核算器代码 | 1. **净室三查（`D-63 / D-78`）**：严禁读取或复制 `BOS`（`SRC-009/015/179`）与 `red` 仓任何源码、标识符或真实商品样本；<br>2. **确定性剥离**：毛利/ROAS、材积运费、合规像素/样本阈值、阶梯采购四类计算 100% 拆入纯函数核算器（单测 100% 覆盖）；<br>3. **安全与脱敏扫描**：通过 `scanSkillContentSecurity` AST 扫描、Ed25519 签名与 `D04-05` 全集禁词零命中 | 代码仓受控制品候选；未过官方评审前不进公开可装列表 |
| **`M2` 合成夹具离线盲测与供给上架线** | Store 官方准入候选包（绑定不可变 `MGT/AGT-xxx` 与 `DUTY-*` 槽位） | 1. 执行职责槽 4 类合成夹具（正常/缺证阻断/越界拒答/并发幂等），**硬门 `100%` ＋ 功能 `≥80%`**；<br>2. 通过 `/internal/store-official/` **三名互异 `is_staff` 三权分离五道清洗硬门**（签发 `ORV-*` 单）及宿主 **`GATE-ADM-7D` 准入七维核验** | 写入 `Sage-2.0` **云端供给准入与技术门禁凭证台账**（`0002_ud04_capability_ledger`）；获准在 Store 标为可挂载/可试跑供给 |
| **`M3` 企业影子对照与四维独立复核** | 企业工作区已按 `AccessPlan` 挂载的专家职责槽方案（满足 `GATE-RUN-7D`） | 1. 绑定企业具体六维 `OperatingScope` 连续 **2 轮影子对照（`L0 + NoActionRecord`）** 零红线违规；<br>2. 通过 `AGT-005`＋人类保障负责人**四维独立复核**（权限隔离/原账本直查/确定性重算/同源敞口披露）与证伪门禁 | 控制面影子评估记录；允许在该 `OperatingScope` 晋级 `L1`（逐次进 `收件` 轨②审批执行） |
| **`M4` 职责槽获准企业 SOP** | 企业特定 `OperatingScope` 下获准稳定承接的专家职责能力 | 经有权真人实际采用回填动作回执与对象真态，并在完整经营观察期后完成 `MatterOutcomeReviewedEvent` 结果复核且无触底线偏差 | 正式追加写入**企业经营控制面 `D-60` `CompetencyEvidence`**（只追加、不跨范围/跨站点继承）；无平行未受控写入口时方可按范围申请 `L2` |

[返回决策总册（D-01～D-86）](sage-decisions-native-agenticos-stable.md) · [阅读 PRD 总纲](../product/sage-prd-native-operating-system-master-stable.md) · [阅读全模块与节点详案](../product/sage-prd-modules-and-nodes-spec-stable.md) · [查阅 UD/GAP 与签认治理台账](sage-governance-ud-gap-signoff-ledger-stable.md)
