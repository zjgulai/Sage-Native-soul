---
title: 六仓 MECE 能力供给映射（D-61 正式基线）
doc_type: analysis
module: sage-native-soul
topic: six-repo-capability-mapping
status: stable
created: 2026-12-15
updated: 2026-12-24
owner: self
source: human+ai
---

# 六仓 MECE 能力供给映射（D-61 正式基线）

> **状态**：随 D-61 正式落盘并冻结（源日期 2026-12-15；不再为草案）；已将 `paper_to_skills` 作为 Sage 第六个关联来源仓（来源缩写 `P`）纳入六仓基线。
> **严格边界**：`P` 仅表示 paper_to_skills 的候选/支撑/场景供给，不改变 108 项原子能力、证据态、优先级、D-59/D-60 职责槽基线，不新增第 109 项原子能力，不证明 Sage 已实现或生产可用。

## 1. paper_to_skills 当前快照（2026-12-15 只读核验）

| 项目 | 当前值 |
|---|---|
| Git HEAD | `6098b8cd6a4a2e69740b562a8ee9f217d1a9ae2e` |
| 工作区状态 | clean |
| build-report | `2026-12-13T06:45:22`；1660 Skill 页 / 25 领域 / 11879 边 / 37 Playbook |
| paper-workflow YAML | 32 个 |
| 专家组织图 | 53 席 |
| vault 领域目录 | 27 个（含 07-资源库等目录；按 build-report 业务领域 25 个口径） |
| p2s 深挖快照 | 117 项工作 / 484 索引卡 / 330 入选卡 / 576 引用 / 69 Playbook 引用（候选层） |
| 关键文件 SHA-256 前 12 位 | `playbook/build-report.json=c618e349afe9`, `paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json=e36596064188`, `paper2skills-skills/paper-workflow/definitions/wf-d-选品扫描.yaml=1e18e0876233` |

> 说明：build-report 的 provenance 记录生成时 commit 为 `8ecf532` 且 `dirty=true`，当前 HEAD 为 `6098b8c`；落盘前已在当前工作副本复核目录/工作流/组织图计数。Skill 卡、Playbook、工作流、专家卡与论文结论均是候选材料，不证明企业实测、生产可用或 Sage 已实现。

## 2. 六仓来源定义与边界

| 仓库 | 角色 | 允许的使用方式 | 禁止的推定 |
|---|---|---|---|
| `Career` / `VOA` / `Native-ai-organ` / `AI组织变革` / `Sage` | 维持既有五类来源 | 既有审计、实现与设计证据 | 既有边界不变 |
| `paper_to_skills`（`P`） | 论文与方法蒸馏、Skill/Playbook/专家能力供给仓 | 方法候选、Skill 候选、工作流/Playbook 参考、专家组织图历史种子 | 不写成 Sage 已实现、企业已验证 SOP、专家已胜任或生产授权；不使用 fallback/LLM 标签/卡片数量提高覆盖 |

## 3. 108 项能力映射汇总（不改证据态）

- 能力总数：108；`candidate` 13、`supporting` 57、`context` 20、`none` 18；有 P 引用 90 行。
- 证据态保持不变：`{'IMPL-GATE': 8, 'IMPL-PART': 27, 'SPEC-ONLY': 6, 'DESIGN': 39, 'GAP': 28}`。
- 优先级保持不变：`{'P0': 69, 'P1': 36, 'P2': 3}`。

## 4. 逐能力映射台账

| 能力 ID | 原子能力 | 适配 | paper_to_skills 引用（`P`） | 依据 |
|---|---|---|---|---|
| `D01-01` | 企业租户独立治理单元与多品牌/法人/经营主体映射 | none | — | 平台级租户治理能力，paper_to_skills 未见明确对应方法资产。 |
| `D01-02` | 本地数据根归属绑定与跨主体访问隔离（BR-02） | none | — | 本地数据根与跨主体隔离属 Sage 平台实现，未见明确对应候选。 |
| `D01-03` | 最小必要共享记录＋Claim-Check 证据引用与数据驻留策略 | supporting | domain:22-数据采集工程; skill:Skill-Privacy-Safe-Identity-Resolution | 隐私安全身份解析与数据采集工程可作最小必要共享与数据驻留设计参考。 |
| `D01-04` | 长期经营对象主数据与身份跨跳映射（ASIN/SKU/站点/店铺） | supporting | domain:24-标签工程; skill:Skill-Competitor-SKU-Ontology | 标签工程与竞品 SKU 本体可支撑经营对象与身份映射设计参考。 |
| `D01-05` | 经营对象跨事项长期档案（历史决策、行动、结果时间线） | none | — | 跨事项长期档案属事项内核能力，未见 paper_to_skills 直接对应资产。 |
| `D01-06` | 多维经营范围模型（品牌×市场×渠道×商品×期间×活动） | supporting | domain:24-标签工程; skill:Skill-Multi-Market-Compliance-Matrix-Ontology | 标签体系与多市场合规矩阵本体可支撑多维经营范围建模参考。 |
| `D01-07` | 多维配置按性质组合引擎（底线取严/参数选配/方案成组） | none | — | 多维配置组合引擎属平台治理能力，未见明确对应候选。 |
| `D01-08` | 按经营问题路由决定权与冲突升级（禁止单一全局覆盖序） | none | — | 决定权路由与冲突升级属 Sage 治理规则，未见明确对应候选。 |
| `D01-09` | 企业经营目标体系（GMV/利润率/现金流/品牌资产双层口径） | supporting | domain:23-运营财务; skill:Skill-Forecast-to-PL-Bridge | 预测到损益桥接方法可支撑目标与 KPI 口径设计参考。 |
| `D01-10` | 跨事项经营组合权衡与资源配额重分配（CEO/CGO/CGOv 视图） | supporting | domain:15-营销投放分析; workflow:wf-aa-多渠道协同增长; skill:Skill-Multi-Objective-Budget-Allocation | 多渠道预算与多目标预算分配候选方法可支撑组合权衡与配额测算参考。 |
| `D01-11` | 经营规则分类（红线/底线/默认）与版本化受控切换引擎 | supporting | domain:21-合规决策; skill:Skill-Compliance-Scored-Guardrail-Orchestration; skill:Skill-Agent-Safety-Guardrails | 合规护栏编排与安全护栏可支撑规则分级与受控切换设计参考。 |
| `D02-01` | 外部平台/ERP/舆情/人工多通道经营信号接入与标准化 | candidate | domain:22-数据采集工程; domain:07-NLP-VOC; workflow:wf-e-review监控 | 多源数据采集与评论监控方法直接支撑多通道经营信号接入与标准化。 |
| `D02-02` | 信号真伪、新鲜度与权威源身份校验（防伪造与脏信号触发） | supporting | domain:19-风控反欺诈; skill:Skill-VOC-Fraud-Review-Detection; skill:Skill-Click-Fraud-Detection | 虚假评论/点击欺诈检测可支撑信号真伪与来源校验参考。 |
| `D02-03` | `case_dedupe_key` 幂等去重与 `correlation_id` 跨流关联 | supporting | domain:24-标签工程; skill:Skill-Cross-System-Data-Reconciliation | 跨系统数据对账可支撑去重键与跨流关联规则设计参考。 |
| `D02-04` | 受影响在途事项检索：追加原事项 vs 新立项分流器 | none | — | 受影响在途事项检索与分流属事项内核，未见明确对应候选。 |
| `D02-05` | 主动建议与预授权范围内的受控自主立项（立项≠授权执行） | supporting | domain:00-项目管理; workflow:wf-e-review监控 | 项目管理与监控工作流可支撑信号到建议/立项流转的参考。 |
| `D02-06` | 定时巡检调度引擎（暂停/恢复/退出安全与巡检台账） | none | — | 定时巡检调度引擎属平台运行能力，未见明确对应候选。 |
| `D02-07` | 模型外确定性保护电路（FLOW-07 Emergency Guard 互斥规则） | supporting | domain:21-合规决策; skill:Skill-Amazon-ToS-Compliance-Guardrail; skill:Skill-Compliance-Scored-Guardrail-Orchestration; workflow:wf-k-全域风险防御 | 平台规则护栏与全域风险防御可支撑保护条件与互斥规则候选参考。 |
| `D02-08` | 建单前歧义保护：`Pre-Case Exception` 冻结受影响信号范围 | context | domain:19-风控反欺诈; skill:Skill-Compliance-Violation-Auto-Escalation | 异常升级场景仅作建单前歧义保护背景，不含冻结实现。 |
| `D02-09` | 保护动作原子建单 `Outbox` 与强制补走 STG-03～08 审计链 | none | — | 保护动作原子建单 Outbox 与审计链属执行网关实现，未见明确对应候选。 |
| `D03-01` | 只追加事件溯源账本与确定性严格重放引擎 | none | — | 事件溯源账本属 Sage 内核，未见 paper_to_skills 直接对应资产。 |
| `D03-02` | 「事项层＋工单层」双层状态机（拆分交付验收与结果复核） | none | — | 双层状态机属 Sage 内核设计，未见直接对应候选。 |
| `D03-03` | 事项观察期计时器、结果复核事件与未结义务台账 | context | domain:23-运营财务; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 财务证据对账仅可作观察期与结果复核指标口径参考。 |
| `D03-04` | 不可变领域事件：`AssuranceDecision` / `RuleException` / `RiskRelease` | supporting | domain:21-合规决策; skill:Skill-Audit-Trail-Variance-Narrative-Generator | 审计留痕与差异叙事可支撑不可变事件展示与审计参考。 |
| `D03-05` | 八阶段产物门禁协同协议（STG-01～08）与三类异常态 | supporting | domain:16-智能体工程; workflow:wf-i-智能体工程; domain:10-MAS | 智能体工程与 MAS 流程方法可支撑阶段门禁与异常态设计参考。 |
| `D03-06` | `ArtifactEnvelope` ＋ `StageAcceptanceRecord` 跨工单交接验签 | context | domain:00-项目管理; workflow:wf-i-智能体工程 | 仅提供跨阶段协作场景参考，不含交接验签实现。 |
| `D03-07` | 按具体用途核验的业务依赖就绪检查（步骤完成≠业务就绪） | context | domain:00-项目管理; domain:16-智能体工程 | 项目管理/工程流程提供依赖与交接场景参考。 |
| `D03-08` | 节点工作流三模式运行（标准/受控调整/探索）与计划版本留痕 | supporting | domain:16-智能体工程; workflow:wf-i-智能体工程; domain:10-MAS | Agent 工作流方法可支撑节点工作流运行与版本留痕设计参考。 |
| `D03-09` | 跨事项时限动态倒排、未决风险预警与预授权应急预案 | supporting | domain:19-风控反欺诈; workflow:wf-k-全域风险防御 | 风险防御与告警方法可支撑时限倒排与未决风险预警参考。 |
| `D03-10` | 跨事项联合排程与真实容量约束（真人审阅/仓容/资金配额） | supporting | domain:04-供应链; workflow:wf-a-智能补货; skill:Skill-Supplier-Capacity-Planning | 供应链产能与补货优化方法可支撑容量约束与排程参考。 |
| `D03-11` | 按范围确认接责＋前置条件生效＋跨时区交班责任续接 | context | domain:00-项目管理; workflow:wf-c-客服分诊 | 交班/分诊场景仅作参考，不含接责生效机制。 |
| `D03-12` | 结案后晚到证据/数据更正受控重开与关联新立项分流 | supporting | domain:23-运营财务; domain:09-DataAgent-LLM; skill:Skill-Cross-System-Data-Reconciliation | 跨系统对账与异常分析可支撑晚到更正重核流程参考。 |
| `D04-01` | 三大经营主链相交/接续编排与五语义对照面（LENS-01..05） | supporting | domain:06-增长模型; workflow:wf-d-选品扫描 | 增长模型与选品扫描工作流可支撑主链与语义对照参考。 |
| `D04-02` | 九条业务经营流（BVS-01～09）端到端模板与分支定义 | supporting | domain:06-增长模型; workflow:wf-d-选品扫描; workflow:wf-a-智能补货 | 端到端工作流候选可支撑经营流模板与分支设计参考。 |
| `D04-03` | 四条正交能力供应流（CVS-01～04，含岗位与场景产品化）模板与版本供应治理 | supporting | domain:16-智能体工程; workflow:wf-i-智能体工程; orgmap:orgmap_experts_3plus50.json | 专家组织图与智能体工程资产可支撑岗位/能力供应流候选参考。 |
| `D04-04` | 20 核心场景（SCN-001～020）× 10 类/52 细分/117 任务双向映射 | context | domain:00-项目管理; domain:07-NLP-VOC | 项目与评论素材仅作场景背景，不替代 Sage 117 任务映射。 |
| `D04-05` | 卖家 UI 命名隔离（隐藏内部 `SCN-*`/`subId`，按平台标签筛选） | none | — | 卖家 UI 命名隔离属 Sage 产品规则，未见对应候选。 |
| `D04-06` | B01 机会洞察与商业论证能力包（VOC/竞品/需求证据/反证） | candidate | domain:04-供应链; domain:06-增长模型; domain:07-NLP-VOC; workflow:wf-d-选品扫描; skill:Skill-VOC-New-Product-Gap-Scoring; skill:Skill-Competitor-SKU-Ontology; skill:Skill-Bass-Diffusion-New-Product-Forecasting | VOC 机会评分、竞品本体与新品扩散预测直接对应机会洞察与商业论证候选方法。 |
| `D04-07` | B02 新品定义、工程实现与质量验证能力包（实物回执分离） | supporting | workflow:wf-m-新品上市全链路; domain:10-MAS; domain:16-智能体工程 | 新品上市工作流与智能体工程资产可支撑定义/实现/验证流程参考。 |
| `D04-08` | B03 市场准入、合规隐私与新市场上市能力包（五问闭合） | candidate | domain:21-合规决策; domain:23-运营财务; workflow:wf-s-跨境数据合规; workflow:wf-p-关税危机应对; workflow:wf-x-tiktok-shop冷启动; skill:Skill-Cross-Border-Compliance-Framework; skill:Skill-Cross-Border-Tax-Tariff-Modeling; skill:Skill-Cross-Border-Storefront-Compliance-Readiness | 跨境合规、关税与新市场冷启动资产直接对应市场准入与合规隐私候选方法。 |
| `D04-09` | B04 品牌定位、内容创意、社媒达人与投放转化能力包 | candidate | domain:13-广告分析; domain:15-营销投放分析; domain:20-AI视频生成; domain:11-AI人文; workflow:wf-b-广告优化; workflow:wf-l-内容营销增长; workflow:wf-ab-视频电商全链路; skill:Skill-AI-Content-Marketing-Growth; skill:Skill-Brand-Video-Generation; skill:Skill-Short-Video-Commerce-Attribution | 品牌内容、社媒与投放转化候选方法直接对应品牌与增长能力包。 |
| `D04-10` | B05 定价、促销组合、折扣叠加与经营经济性能力包 | candidate | domain:17-价格优化; domain:02-A_B实验; domain:23-运营财务; workflow:wf-f-动态定价; workflow:wf-ac-因果定价决策; skill:Skill-Bundle-Pricing-Strategy; skill:Skill-Dynamic-Pricing-Elasticity; skill:Skill-Compliant-Dynamic-Pricing-Guard; skill:Skill-Loss-Aversion-Promotion-Design | 动态定价、组合与促销实验候选方法直接对应定价/促销能力包。 |
| `D04-11` | B06 需求预测、补货供需、库存分配与跨境履约联动能力包 | candidate | domain:04-供应链; domain:03-时间序列; domain:18-物流履约; workflow:wf-a-智能补货; workflow:wf-n-库存危机响应; workflow:wf-w-退货根因修复; skill:Skill-Demand-Forecasting-Supply-Chain; skill:Skill-Forecast-Driven-Inventory; skill:Skill-FDC-RDC-Inventory-Allocation; skill:Skill-Multi-Channel-Inventory-Pooling | 需求预测、补货、库存分配与跨境履约候选方法直接对应供需能力包。 |
| `D04-12` | B07 经营监测、增长实验、增量诊断与客服留存复购能力包 | candidate | domain:01-因果推断; domain:02-A_B实验; domain:14-用户分析; domain:06-增长模型; workflow:wf-h-复购增长; workflow:wf-t-用户分层精细运营; workflow:wf-e-review监控; skill:Skill-AB-Experimental-Design; skill:Skill-Causal-Attribution-Bridge; skill:Skill-Customer-Churn-Prediction; skill:Skill-Cohort-Retention-Analysis | 因果归因、A/B 实验、留存复购候选方法直接对应监测与增长能力包。 |
| `D04-13` | 跨渠道实战治理基座（Shopify 六域十产物 / Amazon / TikTok） | candidate | domain:21-合规决策; domain:22-数据采集工程; domain:13-广告分析; domain:25-搜索流量工程; workflow:wf-j-独立站增长; workflow:wf-x-tiktok-shop冷启动; workflow:wf-r-amazon-seo优化; skill:Skill-Amazon-Compliance-Error-Auto-Resolver; skill:Skill-SEO-Organic-Ranking-Optimization | 跨渠道治理、合规与搜索优化候选方法直接对应跨渠道经营基座。 |
| `D05-01` | 3+50 行业标准专家目录（3 MGT＋四平面 50 AGT，权威中文名号）与 D-59 职责槽基线 | supporting | orgmap:orgmap_experts_3plus50.json; domain:16-智能体工程; workflow:wf-i-智能体工程 | 53 席专家组织图是 D-59/D-60 的历史种子候选池，不是 Sage 权威职责基线。 |
| `D05-02` | 管理决策权平面（1 CEO＋2 官，只读聚合/不入 Case/无写权）与 MGT P0 补证边界 | context | orgmap:orgmap_experts_3plus50.json | 组织图仅提供专家角色历史参考，不证明管理决策权或 P0 证据。 |
| `D05-03` | 企业 AI 专家长期身份库（同标多专、一专多域、独立于会话/模型） | context | domain:16-智能体工程; orgmap:orgmap_experts_3plus50.json | 智能体工程与专家组织图仅作长期身份设计背景。 |
| `D05-04` | 企业专家长期资产归属（Soul 偏好/企业 SOP/知识绑定/工作视图） | supporting | domain:16-智能体工程; domain:09-DataAgent-LLM; skill:Skill-Long-Term-Preference-Memory | 偏好记忆与 DataAgent 方法可支撑长期资产与知识绑定设计参考。 |
| `D05-05` | 专家生命周期变更引擎（拆分切片/合并隔离/退任三阶段封存） | none | — | 专家生命周期变更引擎属 Sage 身份平台，未见明确对应候选。 |
| `D05-06` | 五份版本化契约与不可变 `RoleReleaseBundle` 七态发布门禁 | context | domain:16-智能体工程; workflow:wf-i-智能体工程 | 智能体发布与流程治理仅作发布门禁设计背景。 |
| `D05-07` | 模型外 `Case Control` 受控组队（唯一 Lead＋有限 Worker＋禁互聊） | context | domain:10-MAS; workflow:wf-i-智能体工程 | MAS/智能体流程提供受控组队背景，不含 Case Control 实现。 |
| `D05-08` | 独立 `Preset Resolver`（工单期版本绑定，DSH 仅作运行载体） | context | domain:16-智能体工程; domain:10-MAS | 仅作运行装配场景参考，不提供 Preset Resolver 实现证据。 |
| `D05-09` | 专家运行实例弹性调度与并发配额上限（MECH-04，不绕防重） | none | — | 专家运行实例弹性调度与并发配额属平台运行能力。 |
| `D05-10` | 按「范围＋方法＋支持条件」分域胜任力台账（禁止跨站伪继承） | context | orgmap:orgmap_experts_3plus50.json; domain:02-A_B实验 | 组织图与实验方法仅作胜任评估背景，不提供胜任台账实现证据。 |
| `D05-11` | 四阶胜任爬坡门禁（L0 观察 → 影子对照 → L1 审批 → L2 自主） | context | orgmap:orgmap_experts_3plus50.json; domain:02-A_B实验 | 仅提供专家目录与实验方法参考。 |
| `D05-12` | 行业专家能力版本升级的「采用关系」与受控接续评估器 | supporting | domain:16-智能体工程; domain:00-项目管理 | 智能体工程与项目管理方法可支撑版本升级/接续流程参考。 |
| `D06-01` | 权威指标与经营口径字典（提案权与冻结权分离，防口径漂移） | supporting | domain:23-运营财务; domain:24-标签工程; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 财务口径与标签治理方法可支撑指标口径字典设计参考。 |
| `D06-02` | 维度成员快照、币种与时间粒度绑定（Dimension Binding） | supporting | domain:24-标签工程; skill:Skill-Cross-System-Data-Reconciliation; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 标签与跨系统对账方法可支撑维度/粒度一致性检查参考。 |
| `D06-03` | 运行时语义一致性校验与跨版本口径回放对照 | supporting | domain:08-知识图谱; domain:12-ML基础; skill:Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop | 本体引导的分析反馈闭环可支撑语义一致性校验参考。 |
| `D06-04` | K0–K8 来源准入、SHA-256 锚定、解析清洗与多模态隔离管线 | candidate | domain:08-知识图谱; domain:09-DataAgent-LLM; workflow:wf-i-智能体工程; skill:Skill-DocRE-Document-Level-Relation-Extraction; skill:Skill-KGQA-Question-Answering | 论文解析、知识图谱与 KGQA 候选方法可支撑 K0–K8 知识准入/清洗管线参考。 |
| `D06-05` | 知识候选双人审核原子发布链（`ReviewPacket v2` / Migration 128） | supporting | domain:08-知识图谱; domain:09-DataAgent-LLM; skill:Skill-Audit-Trail-Variance-Narrative-Generator | 知识图谱与审计叙事方法可支撑双人审核与留痕参考。 |
| `D06-06` | 正式经营知识与方法库（版本、适用边界、行业采用关系、核验态） | candidate | domain:08-知识图谱; domain:09-DataAgent-LLM; skill:Skill-GraphRAG-Knowledge-Enhanced-Retrieval; skill:Skill-CausalRAG-Knowledge-Retrieval; skill:Skill-KGQA-Question-Answering | 知识库资产与图谱检索方法直接对应正式方法库/检索候选。 |
| `D06-07` | 经营经验候选池与四步分离晋级（候选→整理→验证→使用决定） | supporting | domain:01-因果推断; domain:08-知识图谱; skill:Skill-Causal-Attribution-Bridge | 因果归因与知识图谱方法可支撑经验验证/晋级参考。 |
| `D06-08` | 按经营范围打标的专家经营记忆（支持切片、逻辑隔离、封存） | supporting | domain:16-智能体工程; domain:14-用户分析; skill:Skill-Long-Term-Preference-Memory; skill:Skill-User-Profile-Long-Memory | 长期偏好记忆与用户画像方法可支撑范围化记忆设计参考。 |
| `D06-09` | 本地 Hybrid RAG v4 与六路径检索（exact/struct/fts/vec/rrf/rerank） | candidate | domain:08-知识图谱; skill:Skill-GraphRAG-Knowledge-Enhanced-Retrieval; skill:Skill-CausalRAG-Knowledge-Retrieval; skill:Skill-KGQA-Question-Answering | GraphRAG/CausalRAG/KGQA 直接对应 RAG 检索与知识问答候选方法。 |
| `D06-10` | 外部 MCP 知识库双形态索引、专家绑定覆盖与安全上下文注入 | supporting | domain:09-DataAgent-LLM; domain:16-智能体工程; skill:Skill-AgentRouter-KG-Guided | Agent 路由与 DataAgent 方法可支撑知识注入与路由参考。 |
| `D06-11` | 数据质量保障与按判断用途的证据充分性分级校验 | supporting | domain:24-标签工程; domain:23-运营财务; skill:Skill-Cross-System-Data-Reconciliation; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 跨系统对账与证据图谱可支撑数据质量/证据充分性判断参考。 |
| `D07-01` | 按场景风险分级的四维独立复核引擎（权限/原证据/口径/同源） | supporting | domain:21-合规决策; domain:19-风控反欺诈; skill:Skill-Compliance-ML-Risk-Scoring; skill:Skill-Agent-Safety-Guardrails | 合规风险评分与安全护栏可作独立复核的评测/方法候选参考。 |
| `D07-02` | 证据血缘追踪与「同源敞口」显式自动披露器 | supporting | domain:23-运营财务; domain:09-DataAgent-LLM; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace; skill:Skill-Audit-Trail-Variance-Narrative-Generator | 财务证据图谱与审计叙事可支撑证据血缘/同源敞口披露参考。 |
| `D07-03` | 证伪门禁（Falsification Gate）与跨专业分歧记录（Conflict Record） | supporting | domain:01-因果推断; domain:19-风控反欺诈; workflow:wf-e-review监控; skill:Skill-Causal-Attribution-Bridge | 因果反事实与监控方法可支撑反例与替代解释检查参考。 |
| `D07-04` | 保障结论不可篡改守卫（禁任何 AI 或真人改写原 `HOLD/REJECT`） | supporting | domain:21-合规决策; domain:16-智能体工程; skill:Skill-Agent-Safety-Guardrails | 安全护栏与合规审计可作不可改写守卫的候选参考。 |
| `D07-05` | 三类拦停分流器（外部红线硬拒 / 算账错先纠偏 / 敞口可承接） | supporting | domain:21-合规决策; domain:19-风控反欺诈; workflow:wf-k-全域风险防御; skill:Skill-Compliance-Violation-Auto-Escalation | 合规升级与风险防御方法可支撑三类拦停分诊参考。 |
| `D07-06` | 限定经营规则例外引擎（限对象/限期/限额/退出条件＋审计） | supporting | domain:21-合规决策; domain:17-价格优化; skill:Skill-Compliance-Scored-Guardrail-Orchestration; skill:Skill-Compliant-Dynamic-Pricing-Guard | 合规护栏与动态定价合规护栏可支撑有限例外规则设计参考。 |
| `D07-07` | 真人「风险承接放行」签发、止损触发与事后强制补证监控 | supporting | domain:19-风控反欺诈; workflow:wf-k-全域风险防御; skill:Skill-Compliance-Violation-Auto-Escalation | 风险处置与升级流程可支撑风险承接/止损监控参考。 |
| `D07-08` | `收件` 四轨分轨决策包（红线拦停/审批例外/交班接责/信号复核） | supporting | domain:10-MAS; workflow:wf-c-客服分诊; skill:Skill-MAS-Customer-Service-Intelligent-Escalation | MAS 客服分级升级可支撑分轨决策包设计参考。 |
| `D07-09` | 决策包强制超时升级路由（绝不静默通过、防聊天框混批） | supporting | domain:19-风控反欺诈; skill:Skill-Chargeback-Alert-Preemption-Router | 异常前置路由可支撑超时升级路径设计参考。 |
| `D07-10` | 高频特批/高频风险承接自动触发独立治理审计机制 | supporting | domain:09-DataAgent-LLM; domain:21-合规决策; skill:Skill-Audit-Trail-Variance-Narrative-Generator | 审计叙事与合规评分可支撑高频治理审计候选参考。 |
| `D08-01` | 双轨授权模型（个人委托 vs 企业委托）与即时撤权失效 | context | domain:21-合规决策; skill:Skill-Agent-Safety-Guardrails | 合规/安全策略仅作双轨委托边界背景。 |
| `D08-02` | L0–L4 五级行动控制分级与预授权参数白名单核验 | supporting | domain:21-合规决策; skill:Skill-Compliant-Dynamic-Pricing-Guard; skill:Skill-Amazon-ToS-Compliance-Guardrail | 合规护栏与平台 ToS 规则可支撑分级与白名单参考。 |
| `D08-03` | 模型外 `Policy Gate`（`ALLOW / DENY / HOLD / NO_ACTION`） | supporting | domain:21-合规决策; domain:16-智能体工程; skill:Skill-Compliance-Scored-Guardrail-Orchestration; skill:Skill-Agent-Safety-Guardrails; skill:Skill-Amazon-ToS-Compliance-Guardrail | 策略护栏编排与安全护栏可提供 Policy Gate 方法候选参考。 |
| `D08-04` | 跨事项组合约束校验（折扣叠加/累计额度/多动作联合底线） | supporting | domain:17-价格优化; domain:15-营销投放分析; workflow:wf-ac-因果定价决策; skill:Skill-Bundle-Pricing-Strategy; skill:Skill-Multi-Objective-Budget-Allocation | 组合定价与多目标预算约束可支撑跨事项组合约束校验参考。 |
| `D08-05` | 分域权威受理与资源预留/消耗/释放账本（`REC-RESERVATION`） | none | — | 分域权威受理与资源预留账本属执行网关核心实现，未见直接对应候选。 |
| `D08-06` | `Execution Broker` 独立 Service Identity 派发与幂等 `Outbox` | context | domain:16-智能体工程; skill:Skill-Agent-Observability-Tracing | 可观测追踪仅作派发与 Outbox 审计背景。 |
| `D08-07` | 平行未受控写入口探测与该范围 L1 自动封顶守卫 | none | — | 平行未受控写入口探测属 Sage 执行网关能力，未见直接对应候选。 |
| `D08-08` | 外部结果未知态按经营影响受控中断＋停止与释资源分核 | supporting | domain:19-风控反欺诈; workflow:wf-k-全域风险防御; skill:Skill-Compliance-Violation-Auto-Escalation | 风险/异常升级与受控处置可支撑未知态中断设计参考。 |
| `D08-09` | 经营缺口统一核算与「先行补救」独立风险授权＋联合复核 | context | domain:21-合规决策; skill:Skill-Chargeback-Dispute-Evidence-Scoring | 争议证据评分仅作先行补救/索赔背景。 |
| `D08-10` | 能力登记七维独立事实治理与扩展市场官方源准入（Skills/MCP） | supporting | domain:16-智能体工程; domain:10-MAS; workflow:wf-i-智能体工程; skill:Skill-Agent-Safety-Guardrails | 智能体工程、安全护栏与 MAS 可支撑工具准入与能力目录治理参考。 |
| `D08-11` | 跨境商业连接器适配层（Shopify/Amazon/TikTok/Ads/ERP/WMS）与幂等回执适配 | supporting | domain:22-数据采集工程; domain:18-物流履约; workflow:wf-j-独立站增长; skill:Skill-Cross-Platform-Listing-Sync-Optimizer | 数据采集、物流与跨平台同步候选可支撑连接器/回执适配参考。 |
| `D09-01` | 业务动作回执与经营对象真实状态双轨核验（回执≠现态） | supporting | domain:23-运营财务; domain:24-标签工程; skill:Skill-Cross-System-Data-Reconciliation; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 跨系统对账与财务证据图谱可支撑回执/对象真态核验参考。 |
| `D09-02` | 经营事项整体结果复核（对照原目标/约束/观察期与偏差记录） | supporting | domain:23-运营财务; domain:00-项目管理; skill:Skill-Agentic-PnL-Analyst; skill:Skill-Forecast-to-PL-Bridge | 经营分析与损益桥接方法可支撑结果复核视图参考。 |
| `D09-03` | 经营结果独立核算（严禁由单一渠道报表直接顶替全盘利润） | supporting | domain:23-运营财务; skill:Skill-Agentic-PnL-Analyst; skill:Skill-TwoLedger-Agentic-Cost-Reconciliation | 经营损益分析与双账对账可支撑独立核算候选参考。 |
| `D09-04` | 有对照证据的增量贡献评估与「无法归因」诚实保留 | candidate | domain:01-因果推断; domain:02-A_B实验; skill:Skill-Causal-Attribution-Bridge; skill:Skill-AB-Experimental-Design; skill:Skill-Intelligent-Attribution-Causal-Forest | 因果归因、实验设计与归因模型直接对应增量贡献与反事实候选方法。 |
| `D09-05` | 财务/绩效管理分摊单独记录（严禁与因果增量混账） | supporting | domain:23-运营财务; domain:18-物流履约; skill:Skill-Logistics-Cost-PL-Attribution; skill:Skill-TwoLedger-Agentic-Cost-Reconciliation | 成本分摊与双账对账可支撑管理分摊单独记录参考。 |
| `D09-06` | 双向「经营承诺」独立业务对象与跨事项履约关联台账 | supporting | domain:04-供应链; domain:18-物流履约; domain:21-合规决策; skill:Skill-Supplier-Delivery-Quality-Rate-KPI; skill:Skill-MOQ-Payment-Terms-Optimization | 供应商履约与付款条款方法可支撑承诺/履约台账参考。 |
| `D09-07` | 对外沟通权与经营承诺权分离（标准预授权 vs 非标复批） | context | domain:21-合规决策; domain:11-AI人文 | 合规与沟通场景仅作沟通权/承诺权分离背景。 |
| `D09-08` | 企业经营权利识别（索赔/保价/拒付举证）与行使时限监控 | candidate | domain:19-风控反欺诈; domain:23-运营财务; skill:Skill-Chargeback-Dispute-Evidence-Scoring; skill:Skill-Chargeback-Alert-Preemption-Router; skill:Skill-Cross-Border-Tax-Tariff-Modeling | 拒付争议、索赔证据与税费方法直接对应经营权利识别与时限监控候选。 |
| `D09-09` | 全链路血缘追踪（信号→知识调用→策略→执行→回执→复核） | supporting | domain:09-DataAgent-LLM; domain:23-运营财务; skill:Skill-Agent-Observability-Tracing; skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace | 可观测追踪与证据图谱可支撑全链路血缘参考。 |
| `D09-10` | 合规审计导出与历史决定在原口径/原证据下的完整重放 | supporting | domain:09-DataAgent-LLM; domain:21-合规决策; skill:Skill-Audit-Trail-Variance-Narrative-Generator; skill:Skill-Compliance-ML-Risk-Scoring | 审计叙事与合规风险评分可支撑审计导出/重放参考。 |
| `D10-01` | Stitch SageOS 2.7 13 页壳层＋三级对象投影（事项→工单→会话） | none | — | Stitch SageOS 2.7 壳层属 Sage 产品实现，未见对应候选。 |
| `D10-02` | 企业权威控制面服务（托管云＋私有化双部署拓扑） | none | — | 企业权威控制面部署拓扑属 Sage 平台能力，未见直接对应候选。 |
| `D10-03` | 端云双向增量同步、乐观锁与离线禁高危外部写守卫 | none | — | 端云双向同步与离线守卫属 Sage 内核，未见直接对应候选。 |
| `D10-04` | DSH `0.2.2-rc.5` 运行时适配、Seatbelt 沙盒与凭据仅写桥 | context | domain:16-智能体工程; workflow:wf-i-智能体工程; skill:Skill-Agent-Safety-Guardrails | 智能体工程与安全护栏仅作运行时安全背景。 |
| `D10-05` | 上下文工程、前缀缓存治理与模型能力感知路由（托管＋BYOK） | supporting | domain:09-DataAgent-LLM; domain:16-智能体工程; skill:Skill-AgentRouter-KG-Guided | DataAgent 与知识路由可支撑上下文与模型路由候选参考。 |
| `D10-06` | 统一产物交付工作台（文档/表格 Diff/图表预览/写回确认） | context | domain:09-DataAgent-LLM; skill:Skill-Data-to-Dashboard-Multi-Agent-Visualization | 数据可视化与 Agent 产出仅作产物工作台背景。 |
| `D10-07` | Agent 全链路可观测性、离线评测集与 Skill 盲测回归门禁 | supporting | domain:16-智能体工程; domain:02-A_B实验; skill:Skill-Agent-Observability-Tracing; skill:Skill-LLM-as-Judge-Evaluator; skill:Skill-AB-Experimental-Design | Agent 观测、LLM 评测与实验设计可支撑评测集/盲测门禁参考。 |
| `D10-08` | 三级产品化交付（行业预设包＋企业受控配置＋企业专属扩展） | context | domain:00-项目管理; workflow:wf-i-智能体工程 | 项目管理/智能体工程仅作三级产品化交付背景。 |
| `D10-09` | 单主线冷启动引导与 3 套标准首发行业包（增长/新品/新市场） | supporting | domain:06-增长模型; domain:04-供应链; workflow:wf-d-选品扫描; workflow:wf-m-新品上市全链路; workflow:wf-x-tiktok-shop冷启动 | 选品、新品上市与新市场冷启动工作流可支撑行业包/冷启动路径参考。 |

## 5. D-61 已确认要点（原待确认收口）

1. 已将 `paper_to_skills` 作为第六仓关联来源与候选供给层，来源缩写 `P`；不改变 108 项原子能力、10 域、36 子模块、证据态与 P0/P1/P2。
2. 离线 HTML「六仓 MECE 能力规划全量抽取矩阵」、来源筛选、仓库基线卡片与审计报告/模块详案/AGENTS/决策总册已同步更新，D-61 已正式落盘。
3. 映射台账已按本表 108 行保存；`none` 行不强行补 P，`candidate/supporting/context` 仅作候选供给线索。

## 6. 未验证事项

- 未运行任何 paper_to_skills 技能、爬虫、MAS 工作流或外部平台连接；未重新生成 playbook 站点。
- p2s 深挖快照与专家矩阵是既有日期快照；本次只做当前仓库目录/文件级只读核验，不验证每张卡的内容质量、论文结论或商业 ROI。
