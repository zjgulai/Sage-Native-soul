---
title: Sage Native 经营系统｜全景架构与 PRD 总纲
doc_type: product
module: sage-native-soul
topic: native-operating-system-prd-master
status: stable
created: 2026-12-15
updated: 2026-12-19
owner: self
source: human+ai
---


> **正式标准入口（2026-12-18）**：[六类能力面向 Sage 的接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md)已按 D-12 E86～E99 定稿；具体能力参数、实际适配及运行验收仍由对应责任方完成，未据此提升证据态。
# Sage Native 经营系统｜全景架构与 PRD 总纲

本总纲固化 [决策总册（D-01～D-86 历史主册）](../architecture/sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](../decisions/D-87-constitution-unification.md)（共 87 项） 的全部架构、产品与治理决策，作为 **Sage 跨境品牌 Native AgenticOS** 的官方 PRD 总基准与工程开发参照。

> **定位与现行证据边界声明（对齐 86 项历史主册 D-01～D-86 ＋ 独立增量 D-87 共 87 项 · 106 项标准术语）**：Sage 不是聊天式 AI 助手，也不是单点运营插件，而是面向跨境电商品牌国际化经营的 **Native AgenticOS（原生智能经营系统）**。Sage 对一项经营工作的产品责任延伸至**经营结果复核与未结义务接续**（D-01、D-29）。按 D-12（E1～E99）及 [《六类能力面向 Sage 的接入与验收标准》](../api/sage-standard-six-type-access-and-acceptance-stable.md)，Sage Store 允许能力包多形态售卖，六类基础实现资产（工作流、工作台、Skill、知识库、扩展包、连接与工具服务）与席位级专家模板（D-85）统一通过版本化 `AccessPlan / AccessReceipt`（[跨产品契约真源](../contracts/README.md)）与桌面主场 `Sage.app` 交接，售卖权益、宿主装配与经营执行授权严格分离。**现行证据边界**：下游双产品仓（`Sage-2.0@5e46681c/abc5ce6` 与 `Sanbao@d8b04e2`）已完成壳层契约、Store V2 双树网关及 `ADR-0687` 五类资源挂载框架，`UD-29 / VAL-01..04` 商业定价、单位经济锚点与 `purchase-2026-12` 退款条款已正式冻结为 `FROZEN (2026-12-19 · purchase-2026-12)`（SaaS 套餐与点数包进入真钱开售、首批前台自助退款开关维持 `False`），但生产 8 条工作流仍维持 `preparing` 待 `store-official` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭，逐项治理追踪以 [《UD/GAP 与签认治理追踪台账》](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md) 为准。

[决策总册（D-01～D-86 历史主册）](../architecture/sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](../decisions/D-87-constitution-unification.md)（共 87 项） · [全模块与节点详案](sage-prd-modules-and-nodes-spec-stable.md) · [六仓 MECE 审计报告](../architecture/sage-audit-six-repo-mece-capabilities-stable.md) · [UD/GAP 与签认治理台账](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md) · [跨产品契约真源](../contracts/README.md) · [业务术语（106 项）](../../CONTEXT.md)

---

## 一、产品定位与十二条架构不变量（System Invariants）

任何前端界面、后台服务、Agent 运行时或插件扩展，若违背以下任一条不变量，门禁必须判红阻断：

1. **结果责任延伸（D-01 / D-29 / D-51）**：工单交付物 `accepted` 绝不等于经营事项 `completed`。事项必须经过观察期与经营结果复核，并诚实记录达标、未达标与未结义务。
2. **一条事实只有一个家（P-07 / D-51）**：经营事项与工单的权威状态只由事件溯源账本重放产生，前端视图与看板均为只读投影，禁止另建可变双真源。
3. **身份、能力、胜任与授权四分离（D-17 / D-26 / D-45 / D-53 / D-59 / D-60）**：行业标准目录（3+50）≠ 企业长期 AI 专家身份 ≠ 扩展工具准入 ≠ 当次动作执行权；职责槽（`DutySlot`）≠ 能力候选（`CapabilityCandidate`）≠ 胜任证据（`CompetencyEvidence`）≠ 经营授权；人格描述与目录展示永不授予任何权限。
4. **模型只提意图，控制永在模型外（D-18 / D-56）**：大模型仅产出结构化 `ActionIntent`；所有规则校验、额度核对、资源预留、防重幂等与凭据派发均由模型外 `Policy Gate + Execution Broker` 执行。
5. **复核独立性看四维，不看名字或模型（D-46）**：双专家结论一致或换模型重跑不构成独立复核；必须按风险分级核验权限隔离、权威原证据直查、确定性口径/异方法反证，并显式披露同源敞口。
6. **保障结论不可改写（D-47 / D-51）**：任何 AI 或真人均不得修改、覆盖或删除原始独立复核结论（`PASS / NEED_EVIDENCE / REJECT / FREEZE`）；AI 永远不得自解冻结。
7. **真人风险承接有界且必补证（D-47 / D-52）**：外部强制红线与越权严禁覆盖；算账错须先更正事实再按 D-33 走限期例外；仅证据缺口/同源敞口允许有权真人签发带敞口上限、止损线与补证时限的 `RiskAcceptanceRelease`。
8. **专家变更分轨接续，授权永不继承（D-48）**：专家拆分、合并或退任时，知识记忆按范围切片/隔离、胜任按覆盖边界复验、未结责任按 D-27 生效移交、账号授权与连接一律不自动继承并同步撤旧。
9. **平行未受控入口自动封顶 L1（D-42 / D-56）**：凡存在未纳入分域权威受理的外部平行写入口（如未受控人工后台或外部 ERP），该范围最高仅开放 L1（逐次审批），禁止升级 L2。按 D-56 补充，按业务范围共同受控、分范围推进，不要求所有操作经过 Sage；未纳管或共同约束尚未验证的范围不开放自主执行，逐次审批不消除并发风险。
10. **语义冻结与提案分离（D-22 / D-54）**：同名指标不得自由解释；指标公式与维度成员快照由独立治理权冻结，运行时强制核验版本与维度绑定。
11. **离线禁高危外部写（D-50）**：本机桌面工作台允许离线浏览、起草与只读工具运行，但在未连入企业权威控制面取得受理锁前，严禁发起任何高风险外部写动作。
12. **壳层稳定与卖家语义隔离（D-49）**：桌面壳层坚守 Stitch SageOS 2.7 十三页一级导航，不破坏 133 画板基线与门禁；卖家可见界面严禁裸露内部编号（`SCN-*`、`subId` 等）。按 D-49 产品形态补充，Sage 先统一经营闭环，专业操作允许跳转外部系统，交付与结果回到同一事项；不要求首发复制全部专业界面，分域受理与执行权限边界不变。

---

## 二、六层全景技术与业务架构

```text
+------------------------------------------------------------------------------------------------+
| L6 · 双产品交互与供给壳层（桌面主场 Sage.app 4 区锁死导航 + 云端供给站 Sage Store 同源双树）   |
|  [桌面主场 · 顶栏与置顶] 新任务（顶栏品牌行） | 搜索（主导航置顶，不分组）                     |
|  [桌面主场 · 工作分组]   工作流 → 进行中 → 收件（四轨决策包） → 成果（交付/结果双态）          |
|  [桌面主场 · 资源分组]   专家（3+50目录+企业身份） → 知识中心 → 扩展（双七维门禁） → 自动化    |
|  [桌面主场 · 下区与底栏] 工作区（活跃事项树） | 全部任务 | 账号与设置（底部账户与委托设置区）  |
|  [云端供给 · 公开五支柱] 发现目录 | 试用与远程 | 我的能力(5子页) | 缺口反馈 | 控制台 (52路由)  |
|  [云端供给 · 隔离与端点] /internal/store-official/（三权五门） + store.sagegogo.com 四工具端点 |
+==================== Claim-Check 最小引用 + AccessPlan/Receipt + 离线禁写 ======================+
| L5 · 企业权威控制面（Cloud Managed control_plane / Private Deployment · 经营治理唯一真源）     |
|  SVC-01 事项与工单内核 | SVC-02 委托与 Policy Gate | SVC-03 Execution Broker & Outbox           |
|  SVC-04 外部 Case Control & Preset Resolver | SVC-05 独立复核与证伪引擎                         |
|  SVC-06 语义字典/四层知识/Hybrid RAG | SVC-07 企业专家与胜任生命周期 | SVC-08 同步/排程/审计重放  |
+------------------------------------------------------------------------------------------------+
| L4 · 组织与专家层（管理决策权平面 3 MGT + 四平面 50 行业标准专家 → 企业长期 AI 专家身份）         |
|  经营管理(5) | 业务运营(35) | 独立控制(5) | 数据与Agent平台(5)  —— 按工单受控 Lead/Worker 组队    |
+------------------------------------------------------------------------------------------------+
| L3 · 价值流与场景编排层                                                                          |
|  3 条经营主链(新品/持续/新市场) → 13 条 MECE 价值流(9 BVS + 4 CVS) → 20 核心场景 / 52 卖家细分    |
|  统一八阶段产物门禁协议(STG-01..08) + 4 项跨阶段治理机制(证伪/分歧/承接/配额)                      |
+------------------------------------------------------------------------------------------------+
| L2 · 经营语义、四层知识与证据底座                                                                 |
|  ① 权威指标口径与维度绑定字典 ② 正式经营知识库(D-44采用关系) ③ 经验候选池(四步晋级) ④ 范围化记忆  |
|  K0-K8 来源准入 + ReviewPacket v2 双人发布 + Hybrid RAG v4 / 六路径检索 + Claim-Check 证据血缘   |
+------------------------------------------------------------------------------------------------+
| L1 · 受控执行与外部商业连接层（DSH 0.2.2-rc.5 沙盒 + 独立 Service Identity + 商业 MCP 连接器）   |
|  Shopify Admin GraphQL | Amazon SP-API / Ads API | TikTok Shop | ERP / WMS / 3PL | 财务/税务/BI  |
+------------------------------------------------------------------------------------------------+
```

> **双端壳层治理不变量（D-49 / D-66）**：① `Sage.app` 严格锁死左侧栏「工作」4 项与「资源」4 项固定顺序及底部账户/设置区，**绝不增设独立的左侧栏治理分组**（治理动作内聚于 `收件` 四轨审批、事项详情、`工作区`、`账号与设置` 及后台服务 `SVC-01～SVC-08`）；② `Sage Store` 采用 Next.js 同源双树导出——公开 **5 大一级导航支柱**（含 `我的能力` 下 `owned / access / entitlements / version / exit` 5 子页治理横条，中英共 **52 个公开静态路由** `/store/*`）＋ **物理隔离内部供给评审台**（`/internal/store-official/`，三权分离 CheckConstraint ＋ 五道清洗硬门）＋ **子域名 `store.sagegogo.com` 四条工具端点**（`/mcp/v1`、`/oauth/device`、`/oauth/token`、`/install/market.md`）。

### 三流严格分离设计

| 通道 | 承载内容 | 主责组件 | 硬隔离要求 |
|---|---|---|---|
| **业务数据流** | 原始订单、结算单、评论、素材、商品资料 | 权威源系统＋Claim-Check 引用＋本机/企业沙盒 | 共享记录只存最小必要摘要与哈希引用，原件按企业驻留策略授权访问（D-15）。 |
| **编排控制流** | 信号、事项、工单、阶段产物、依赖就绪、排程 | `SVC-01` ＋ `SVC-04 Case Control` | 模型外确定性状态机驱动，禁止由多 Agent 自由对话协商改写状态（D-08）。 |
| **治理权限流** | 双轨委托、规则/例外、保障结论、风险承接、幂等锁 | `SVC-02 Policy Gate` ＋ `SVC-03 Broker` ＋ `SVC-05` | 凭据零落仓、仅写凭据桥、模型永远不可触碰真实 Service Identity（D-17/18/56）。 |

---

## 三、端云协同与部署架构规范（D-13 / D-14 / D-15 / D-50）

### 3.1 三种部署形态与唯一真源边界

| 形态 | 控制面位置 | 适用企业阶段 | 能力边界 |
|---|---|---|---|
| **单机离线/个人试用态** | 本机 `$SAGE_ROOT`（SQLite + 原子 JSON） | 个人验证、冷启动只读评估 | 允许草稿、本地文件分析、只读拉数与 L0/L1 手动确认；不支持多人共治与跨设备 7×24 续做。 |
| **托管企业控制面（默认推荐）** | 云端多租户隔离控制面＋本机桌面工作台 | 成长型至多品牌跨境企业 | 权威事项/工单/审批/幂等锁/组织策略在云端；本机承载桌面壳、本地工具、敏感附件与低延迟预览。按 D-57 补充，首批先服务一家真实企业，验证多团队、多品牌经营闭环后再扩展多企业销售，多租户隔离架构不变；首条经营验收主线为持续经营，先用 VOC 改善在售商品的商品说明与使用指引，由有权真人在外部系统采用并回填实际版本、时间与证据，首个载体为 Shopify 独立站商品页，首轮经营验收限单店、单市场、少量在售商品，首要目标为提升商品页转化，采用改版前后比较，只读连接优先、缺失数据上传补齐，VOC 结合本店客户反馈与跨平台评论并保留来源差异，投诉、退货与宣称风险保留为护栏，不缩减单期全量开发范围；质量或安全问题分流调查，不能靠改文案掩盖。 |
| **完整私有化部署（企业版）** | 客户自管 VPC/内网控制面＋桌面工作台 | 集团型、强数据合规与内网 ERP 客户 | 全部经营记录、知识库、模型路由与控制面留在客户自有边界，架构与托管版同构。 |

### 3.2 端云同步、乐观锁与离线硬边界

1. **同步协议**：本机缓存企业事项与决策包投影（带 `revision` 逻辑时钟与 `event_seq` 单调游标）；在线时通过 WebSocket/SSE 订阅控制面增量事件，离线期间本地仅可写 `LocalDraft`（归 `draft-custody-admission` 保管）。
2. **冲突解决**：联网重连后，涉及共享事项状态、审批结论、资源预留的变更一律以控制面权威事件为准；本地未提交草稿触发三方对比合并，不得静默覆盖他人操作。
3. **离线禁写硬闸**：当 `controlPlaneStatus !== 'CONNECTED_VERIFIED'` 时，`SVC-02` 本地守卫自动拒绝所有 `L1` 以上外部写动作意图与 `ActionIntent` 派发，仅返回 `BLOCKED_OFFLINE_AUTHORITY_REQUIRED`。
4. **跨主体数据根保护（BR-02）**：遵循 Sage `ADR-0543` 与 `2026-11-26-sage-root-ownership-spec.md`，单数据根强绑定租户与主体身份；账号切换或登出时先本地失效会话令牌，防止跨租户本地缓存污染。

### 3.3 端云双账本主权与双层胜任台账物理隔离（D-15 / D-60 / D-70 / D-85）

- **本地 `$SAGE_ROOT` SQLite 事件账本主权**：独占承载本机经营事项（`BusinessMatter`）、经营工单（`OperatingCase`）、本地文件与表格 Diff 回写草稿（`edit-drafts / excel-diff`）、`GATE-RUN-7D` 实时挂载事实及企业职责胜任本机投影；在企业权威控制面 `control_plane` 迁入完成前，首链以本机事项账本为唯一事项状态权威。
- **云端 PostgreSQL 账本主权**：在 Store 侧承载六类供给目录、受控试跑 Credits 预留与结算、`StoreRunMatterBinding` 脱敏短码引用（`^#?([A-Z]{1,4}-\d{1,6})$`）、`AccessPlan / AccessReceipt` 签名交接记录，以及**云端供给侧准入与技术门禁凭证台账**（`desktop_governance.0002_ud04_capability_ledger`，仅记录资产通过 `/internal/store-official/` 五道硬门达 `M2` 供给上架就绪）；在 `control_plane` 独立模块内承载治理租户（`Tenant / TenantMembership / OrgUnit / CrossTenantGrant`）与**企业经营控制面职责胜任三实体**（`DutySlot / CapabilityCandidate / CompetencyEvidence`，按 `OperatingScope` 评定 `M3→M4` 胜任力）。
- **跨端协同铁律**：端云双账本物理隔离、禁止双向裸写数据库；跨端仅通过 **Claim-Check 最小脱敏引用**（运行单号、事项短码、内容 SHA-256 摘要、签名 `AccessPlan` 与四态分项 `AccessReceipt`）协同，绝不把云端供给门禁通过凭证当作企业职责槽胜任或动作授权。

---

## 四、核心领域对象模型与 Schema 规范（25 个标准实体）

所有后端表结构、事件载荷与前端投影 TypeScript 类型必须以以下 **25 个权威实体** 为基准（D-60 在原有 22 个之上新增 `DutySlot`、`CapabilityCandidate`、`CompetencyEvidence` 三个独立核心实体）：

| # | 实体名 | 主键 | 关键必填字段 | 不可变性 / 真源规则 |
|---|---|---|---|---|
| 1 | `Tenant` | `tenant_id` | `name`, `governance_mode`, `data_residency_policy`, `legal_entities[]`, `status` | 企业独立治理单元（D-16），租户间硬隔离。 |
| 2 | `OperatingScope` | `scope_id` | `tenant_id`, `brand_ids[]`, `market_codes[]`, `channel_ids[]`, `object_refs[]`, `period`, `activity_types[]` | 多维组合键，供配置、授权、记忆、胜任统一引用（D-16/43）。 |
| 3 | `OperatingObjectArchive` | `archive_id` | `object_type(SKU/ASIN/Store/Market/Supplier)`, `canonical_id`, `external_id_map`, `matter_ids[]`, `commitment_ids[]` | 长期延续，不随单次事项结案终止（D-02）。 |
| 4 | `GoalAndPortfolio` | `goal_id` | `scope_id`, `period`, `kpi_bindings[]`, `hard_floors[]`, `priority_rank`, `allocated_quotas`, `matter_ids[]` | 目标须绑定权威口径字典版本（D-20/22）。 |
| 5 | `EffectiveOperatingConfig` | `config_snapshot_id` | `scope_id`, `effective_rules[]`, `chosen_bundles[]`, `decision_authority_map`, `resolved_at`, `hash` | 运行时按性质组合解析生成快照，供事后重放（D-43）。 |
| 6 | `IndustryAdoptionRelation` | `adoption_id` | `tenant_id`, `standard_asset_id`, `mode(FOLLOW/EXTEND/INDEPENDENT)`, `pinned_version`, `explicit_overrides[]`, `impact_audit_ref` | 同值不同依据独立保存，禁止自动覆盖企业显式选择（D-44）。 |
| 7 | `OperatingSignal` | `signal_id` | `source_channel`, `authority_level`, `observed_at`, `scope_id`, `payload_hash`, `dedupe_key`, `triage_outcome` | 信号只追加不删改；信号≠立项（D-21）。 |
| 8 | `BusinessMatter` | `matter_id` | `tenant_id`, `title`, `owner_id`, `scope_id`, `goal_ref`, `state(9态)`, `case_ids[]`, `observation_window`, `outcome_review`, `open_obligations[]` | 唯一状态真源为 `BusinessMatterEvent` 事件流（D-02/51）。 |
| 9 | `OperatingCase` | `case_id` | `matter_id`, `correlation_id`, `case_dedupe_key`, `primary_flow_ref`, `primary_scenario_ref`, `lead_expert_id`, `worker_ids[]`, `bundle_digest`, `stage(STG-01..08)`, `exception_state` | 一单唯一主价值流、唯一主场景、唯一 Lead、固定不可变 Bundle（D-08）。 |
| 10 | `ArtifactEnvelope` | `artifact_id` | `case_id`, `stage_id`, `producer_expert_id`, `schema_ver`, `content_hash`, `evidence_refs[]`, `known_unknowns[]`, `created_at` | 不可变；跨工单交接只认已验收 Envelope（D-06/08）。 |
| 11 | `StageAcceptanceRecord` | `acceptance_id` | `case_id`, `stage_id`, `artifact_ids[]`, `verdict(ACCEPT/REWORK/REJECT)`, `acceptor_id`, `checked_at` | 不可变；`ACCEPT` 是下游工单引用上游产物的硬前置条件。 |
| 12 | `AssuranceDecision` | `assurance_id` | `case_id`, `risk_tier(LOW/MED/HIGH)`, `reviewer_id`, `verdict(PASS/NEED_EVIDENCE/REJECT/FREEZE)`, `four_dim_checks`, `same_source_exposure`, `block_category` | **永久不可改写**；任何放行或例外只能追加新事件引用本记录（D-46/47）。 |
| 13 | `RuleException` | `exception_id` | `rule_id`, `rule_ver`, `scope_id`, `matter_id`, `corrected_fact_ref`, `approver_id`, `cap_limit`, `valid_until`, `exit_condition`, `status` | 严禁用于外部强制红线；到期自动失效（D-33/47）。 |
| 14 | `RiskAcceptanceRelease` | `release_id` | `assurance_id`, `matter_id`, `case_id`, `human_owner_id`, `max_exposure_cap`, `stop_loss_trigger`, `evidence_due_at`, `followup_status` | 仅适用证据缺口/同源敞口；超时或触止损自动转 D-40 受控中断（D-47）。 |
| 15 | `ActionIntent` | `intent_id` | `case_id`, `matter_id`, `proposer_id`, `action_type`, `target_object`, `params`, `control_level(L0..L4)`, `expected_impact`, `idempotency_key` | 模型唯一允许产出的动作请求对象，本身无执行力（D-18）。 |
| 16 | `PolicyDecision` | `policy_dec_id` | `intent_id`, `verdict(ALLOW/DENY/HOLD/NO_ACTION)`, `delegation_ref`, `combo_constraint_check`, `reservation_ref`, `parallel_entry_cap`, `decided_at` | 模型外 `Policy Gate` 签发，附完整判据快照（D-18/32/56）。 |
| 17 | `ExecutionAttemptAndOutbox` | `attempt_id` | `intent_id`, `policy_dec_id`, `service_identity_id`, `idempotency_key`, `outbox_state`, `external_receipt`, `object_state_verified`, `unknown_state_flag` | 本地事务提交 Outbox，外部回执与对象状态双轨核验（D-28/40/56）。 |
| 18 | `ResourceReservation` | `reservation_id` | `domain_authority`, `case_id`, `resource_type(INVENTORY/BUDGET/CAPACITY)`, `reserved_qty`, `consumed_qty`, `ttl`, `state(RESERVED/CONSUMED/RELEASED)` | 只属于单张工单；暂停任务不自动释放（D-19/40）。 |
| 19 | `BusinessCommitment` | `commitment_id` | `direction(OUTBOUND/INBOUND)`, `counterparty`, `scope_id`, `terms_hash`, `authority_ref`, `related_matter_ids[]`, `fulfillment_state`, `due_at` | 双向独立业务对象；发沟通消息不等于新增承诺（D-35/36）。 |
| 20 | `BusinessRight` | `right_id` | `right_type(CLAIM/PRICE_PROTECT/DISPUTE)`, `counterparty`, `basis_ref`, `exercise_deadline`, `estimated_value`, `disposition(EXERCISE/WAIVE/NEGOTIATE)`, `approver_id` | 独立识别与时限倒排，弃权须按经营影响授权（D-37/38）。 |
| 21 | `EnterpriseExpert` | `expert_id` | `tenant_id`, `standard_role_id(AGT-xxx)`, `display_name`, `responsible_scopes[]`, `asset_bindings`, `competency_evidence_ids[]`, `lifecycle_state(ACTIVE/SPLITTING/MERGING/RETIRING/ARCHIVED)` | 长期组织身份，独立于运行实例与会话；胜任证据引用独立实体 `CompetencyEvidence`（D-45/48/60）。 |
| 22 | `ReviewPacket` | `packet_id` | `track(REDLINE/APPROVAL/HANDOFF/SIGNAL)`, `priority`, `matter_id`, `case_id`, `source_refs[]`, `sla_due_at`, `escalation_chain[]`, `decision_event_ref` | 统一承载 `收件` 四轨真人介入，超时只升级不静默放行（D-52）。 |
| 23 | `DutySlot` | `duty_slot_id` | `seat_id(AGT/MGT-xxx)`, `duty_slot_id`, `name`, `version`, `standard_deliverable`, `acceptance_boundary`, `source_decision_ref`, `lifecycle_state(ACTIVE/DEPRECATED)` | **企业经营控制面职责胜任域**：行业标准职责槽只读版本化目录；绑定不可变席位 ID，不证明候选有效、专家胜任或授予执行权（D-59/60/86）。 |
| 24 | `CapabilityCandidate` | `candidate_id` | `candidate_id`, `source_type`, `source_ref`, `title`, `mapped_duty_slot_ids[]`, `fit_label(direct/partial/eval/context)`, `evidence_tier_snapshot`, `local_repro_grade`, `recommendation`, `review_status`, `version` | **企业经营控制面职责胜任域**：候选能力评估台账；与云端 Store 供给准入台账（`0002` 表）物理分域；禁止以 `role_fallback`、LLM 标签或卡片数量写成覆盖（D-59/60/86）。 |
| 25 | `CompetencyEvidence` | `evidence_id` | `enterprise_expert_id`, `scope_id`, `duty_slot_id`, `task_scope`, `method_version`, `support_conditions`, `independent_completion`, `human_corrections[]`, `failures_or_abstentions[]`, `version_snapshot`, `fixture_run_ref`, `reviewer_id`, `verdict`, `recorded_at` | **企业经营控制面职责胜任域**：按六维 `OperatingScope` 只追加留存 `M3→M4` 胜任证据；云端 Store `M2` 上架门禁凭证绝不等同于本记录；不构成授权、不跨范围继承（D-26/48/60/86）。 |

---

## 五、双层闭环状态机与不可变事件规范（D-51）

### 5.1 事项层状态机（`BusinessMatter` · 9 态）

彻底替换现有 `business-matter.ts` 第 1002–1019 行 `accepted → completed` 单跳逻辑：

```text
  [draft] ──(立项确认)──▶ [initiated] ──(首张工单受理)──▶ [in_progress]
                                                               │
                                         (全部必选工单 STG-08 交付验收通过)
                                                               ▼
                                                   [delivered_observing]
                                                    (观察期/等待完整结算)
                                                      │              │
                                         (复核达标且无违底线)   (复核未达标/触底线)
                                                      ▼              ▼
                                          [outcome_reviewed_met] [outcome_reviewed_missed]
                                                      │              │
                                           ┌──────────┴──────────────┴──────────┐
                                           │(存在未结承诺/对账/整改义务)          │(全部义务清零)
                                           ▼                                    ▼
                               [closed_with_obligations] ──(义务全部清结)──▶ [fully_settled]
                                           │                                    │
                                           └──────────(晚到证据/数据更正)────────┘
                                                               │
                                                               ▼
                                                         [reopened] ──(核定范围)──▶ [in_progress]
```

**关键守卫规则**：
- `in_progress → delivered_observing`：仅当所有必填关联工单的 `StageAcceptanceRecord` 为 `ACCEPT` 且无未解除 `FREEZE`；此时工单可收尾释放运行实例，但事项严禁标为完成。
- `delivered_observing → outcome_reviewed_*`：必须由经营主责对照原 `GoalAndPortfolio`、观察期止日与权威结果证据触发 `MatterOutcomeReviewedEvent`，写明目标值、实际值、偏差、增量归因状态（有对照 / 无法归因）。
- `closed_with_obligations`：允许事项阶段性结案，同时把未结义务（如 30 天退货复核、在途索赔、风险承接补证）挂入强制追踪队列；未清零前不得销档（D-29）。
- `reopened`：仅当晚到数据更正改变原达标判断或触发重大未结义务时由有权主责受控重开；原决定与原证据永久冻结保留，仅追加更正事件；若已演化为独立新目标，则按 D-30 另立新事项并建 `related_matter_ref`。

### 5.2 工单层状态机（`OperatingCase` · 8 阶段＋3 异常态）

- **主路径**：`STG-01 接收信号` → `STG-02 范围与建单` → `STG-03 装配上下文与固定 Bundle` → `STG-04 证据与诊断` → `STG-05 方案与产物` → `STG-06 独立保障` → `STG-07 受控动作（或 NoActionRecord）` → `STG-08 动作核验与工单收尾`。
- **三类运行异常态**：
  - `waiting`：等待上游跨工单 `ArtifactEnvelope`、真人 `ReviewPacket` 批复或外部定时窗口；须记 `REC-CASE-EXCEPTION` 含等待条件与超时升级链。
  - `rework_required`：`STG-06` 给出 `NEED_EVIDENCE` 或 `REJECT`（可修正缺陷），退回 `STG-04/05` 补证或纠偏。
  - `frozen`：触发外部红线、越权、外部结果未知（D-40）、`RoleReleaseBundle` 被 `Quarantined` 或风险承接触发止损；在权威对账完成且解除条件通过前，严禁 `STG-07` 重放或新发动作。

### 5.3 岗位发布包生命周期（`RoleReleaseBundle` · 7 态）

`Draft` → `Evaluated` → `Shadow` → `Limited` → `Production`；异常触发 `Quarantined`（阻断新接单与下一动作边界冻结，已发动作另查实态）；停用转 `Retired`；回退须选历史已知健康包并从 `Shadow` 受控重验（D-44、ADR-0005）。

### 5.4 `BusinessMatterEvent` 升级事件集与存量迁移

在 Sage 现有单机 15 类事项事件集（已含 `matter-outcome-reviewed`）基础上只增不改，完整覆盖事项 9 态、工单 8 阶段与九大治理/补偿/结算领域事件：
- **事项与工单编排事件**：`CaseLinkedEvent`、`CaseStageAcceptedEvent`、`MatterObservationStartedEvent`、`ObligationUpdatedEvent`、`MatterReopenedEvent`；
- **九类核心治理、风险、生命周期与结算对账不可变事件**：
  1. `AssuranceDecisionRecordedEvent`（独立复核结论落账，永久不可覆写）
  2. `RuleExceptionGrantedEvent`（事实纠偏后的限期限定规则例外）
  3. `RiskAcceptanceReleasedEvent`（证据缺口/同源敞口真人限时风险承接放行）
  4. `StopLossTriggeredEvent`（超时未补证或触及敞口止损线自动冻结中断）
  5. `CompensationRollbackRecordedEvent`（受控取消、部分失败独占新增组件撤销或补偿回退核验记录）
  6. `ExpertLifecycleTransitionedEvent`（企业专家拆分、合并、退任三阶段封存与旧范围秒撤权记录）
  7. `ResourceReservationReconciledEvent`（分域权威受理预留、消耗、并发幂等防重与平行入口 L1 封顶快照）
  8. `SettlementReconciledEvent`（外部动作回执、对象真态与结算单/Credits 清结双轨对账记录）
  9. `MatterOutcomeReviewedEvent`（观察期满对照目标与底线的经营结果复核结论：`met / missed` 及因果归因状态）

**存量迁移**：历史单机事件流中 `receipt-recorded(accepted) → completed` 的旧事项，重放器按 `schema_version < 2` 标记为 `legacy_delivery_completed`（只读留存），禁止自动伪造 `outcome_reviewed_met`；旧版客户端（`<=0.2.11`）读取 `schema_version >= 2` 账本必须失败闭合（`unsupported-schema`）。

---

## 六、治理、授权、独立复核与风险承接完整规则矩阵

### 6.1 两套级别严格防混用矩阵（解决 CON-07）

| 体系 | 枚举名 | 分级内容 | 回答的问题 |
|---|---|---|---|
| **行动执行控制级**（D-18） | `ActionControlLevel` | `L0` 只读洞察 / `L1` 审批后执行 / `L2` 预授权边界内自主 / `L3` 组合授权内自主协调 / `L4` 战略边界内高度自治（远期） | **本次具体经营动作**由谁放行、是否允许自动派发？ |
| **管理决策权阶梯**（ADR-0014） | `ManagementDecisionTier` | `L0` 已发布规则 / `L1-G` CGO / `L1-V` CGOv / `L2` CEO / `L2b` 利益避嫌交真人 / `L3` CEO 建议真人批 / `L4` 真人保留 | **跨事项取舍、配额与标准争议**归哪一级裁决？ |

### 6.2 双轨授权（D-17）与组合约束（D-32 / D-42 / D-56）

- **个人委托**：特定真人将自己权限范围内的事项委托给指定企业 AI 专家；委托人离职、降权或撤权时，授权**毫秒级失效**，在途未派发意图自动转 `HOLD`。
- **企业委托**：企业管理员按 `OperatingScope` + `ActionType` + 额度上限 + 有效期间向企业 AI 专家签发长期委托；不受单一员工日常离岗影响，但专家发生拆分/合并/退任时**一律不自动继承**（D-48）。
- **组合约束与平行入口守卫**：每次 `Policy Gate` 评估 `ActionIntent` 时，必须同步核算：① 同对象/同窗口叠加后是否突破底线（如多重折扣叠加后净贡献率 < 15%）；② 租户/品牌/渠道累计预算与库存预留是否越界；③ 该范围是否存在未受共同受理约束的平行写入口——若存在，直接强制 `effective_max_level = L1`。

### 6.3 风险分级独立复核矩阵（D-46）

| 风险级别 | 典型业务场景 | 权限隔离 | 证据链要求 | 方法与口径 | 同源敞口处理 |
|---|---|---|---|---|---|
| **低风险** | 常规日报、只读诊断、无外部影响草稿 | 发起者可自检＋抽检 | 允许引用已核验台账 | 确定性格式与字段校验 | 记录数据快照版本 |
| **中风险** | 常规预算微调（边界内）、可逆内部方案、站内文案 | 必须独立企业专家身份 | 抽查核心原始记录 | 模型外确定性口径公式重算 | 若依赖单一未审计表须标注 |
| **高风险 / 触底线** | 大额扩量、定价触底线、资金调拨、对外承诺、合规上架 | 强制权限隔离（`AGT-005`/独立控制平面直达高层，禁压后改写） | 必须跳过上游摘要直查权威原账本/结算单 | 确定性口径重算＋异方法反证（Falsification Gate） | 唯一权威源强制显式披露 `same_source_exposure`，不得宣称已排除源头错 |

### 6.4 三类拦停分级处置与真人风险承接状态机（D-47）

| 拦停性质 | 代表情形 | 能否覆盖放行 | 强制执行路径 |
|---|---|---|---|
| **① 外部红线 / 越权 / 不可例外** | 违规医疗宣称、超委托调资金、侵犯知产 | **绝对禁止** | 硬阻断；只能消除违规或另走正式准入流程。 |
| **② 事实或算账错误致触底线** | 漏计 $8 退货损耗把 10% 算成 18% | **先正事实，再按例** | 必须先发布修正事实事件（利润率改为 10%），原 `AssuranceDecision` 永留；随后由有权真人评估是否按 D-33 签发限对象/限期/限额/有退出条件的 `RuleException`。 |
| **③ 证据缺口 / 同源敞口（时效紧迫）** | 上游退货结算接口延迟 2 小时无法核证 | **有权真人有条件承接** | 原 `AssuranceDecision(NEED_EVIDENCE/EXPOSURE)` 永久保留；有权真人通过 `收件` 轨①签发 `RiskAcceptanceRelease`（必填：承接人、敞口上限、止损触发条件、强制补证截止时间）；超时未补证或触发止损自动进入 D-40 受控中断。 |

---

## 七、非功能需求、安全红线与工程验收门禁

### 7.1 非功能与安全硬指标

| 维度 | 目标标准 | 强制工程机制 |
|---|---|---|
| **安全性** | 凭据零落仓、零明文进提示词、模型零直触外部写密钥 | 沿用 Sage `credentials/*` 仅写命名空间、Seatbelt 精准沙盒、独立 Service Identity Broker。 |
| **一致性** | 并发跨入口超额履约率 = **0**；保障结论篡改率 = **0** | 控制面数据库唯一幂等键（`idempotency_key`）＋ 本地事务 Outbox ＋ 追加型不可变账本。 |
| **可审计性** | 任意历史经营决定 100% 可按原口径版本、原证据哈希与原配置快照重放 | `EffectiveOperatingConfig` 快照 ＋ `RoleReleaseBundle` SHA-256 ＋ `KnowledgeCall` 血缘日志。 |
| **可用性与响应** | 桌面常规视图交互 < 200ms；控制面 `Policy Gate` P95 < 500ms；离线可读/可起草 100% 可用 | 本机投影缓存 ＋ 异步事件流同步 ＋ 本地离线守卫。 |
| **多语言与视觉** | 中英文全覆盖，严格对齐 Stitch SageOS 2.7（133 画板）与 WCAG 对比度基线 | `stitch-surface-alignment`、`i18n.english-pack`、`pitfalls-playbook` 自动化门禁。 |

### 7.2 研发上线总验收门禁清单（七大端到端回放 `RG-01～RG-07` 与事件契约映射矩阵）

1. **`RG-01` 大促双单达标但事项未达标回放（D-01/02/29/51）**：广告与补货工单均 `ACCEPT`，利润率 8% < 15%，事项必须能记录 `outcome_reviewed_missed` 而不被误标为 `completed`。
2. **`RG-02` 结案后晚到更正与结算重开回放（D-30/51）**：取消率与结算单更正后，原决定、原证据、对账差额与更正后受控重开记录均可分别追溯。
3. **`RG-03` 四维独立复核与漏项拦截回放（D-46）**：模拟漏计 $8 退货损耗，换壳复读与同源换模型均不得判为有效独立复核；直查原账本须拦截并暴露差额；单一权威源须显式带出 `same_source_exposure`。
4. **`RG-04` 三类拦停、风险承接与止损补偿回放（D-40/47/52）**：外部红线放行返回 `403/HARD_BLOCK`；AI 尝试改写 `AssuranceDecision` 被账本拒绝；证据延迟签发 `RiskAcceptanceRelease` 后模拟超时未补证，系统自动触发止损中断与补偿核验。
5. **`RG-05` 专家拆分/合并/退任分轨回放（D-48）**：品牌 A 美德拆分后，德国新专家无法读取美国站 80 条专属记忆、无法继承美国 L2 胜任、原专家德国账号权限秒撤；品牌 C 退任在途对账未清结前拒绝销毁档案。
6. **`RG-06` 六种并发交错防重与平行入口封顶回放（D-42/56）**：重放双仓补发 6 种到达顺序，超额履约数严格为 0；登记一个未受控人工后台写入口后，该范围自主上限自动锁定 L1。
7. **`RG-07` 离线高危写拦截与端云重连同步回放（D-50）**：拔网线后允许编辑本地草稿、发起外部调价/补发 100% 阻断；重连后冲突草稿进入合并视图，权威状态不被覆盖。

#### `RG-01～RG-07` 必需状态与不可变事件映射矩阵（Stage 3 机器契约扩展上游依据）

| 门禁 ID | 验证的事项状态（9 态） | 验证的工单阶段与异常态（8 阶段＋3 态） | 必需不可变事件类型 | 现行契约覆盖态（`sage-matter-event-replay-v1`） |
| :--- | :--- | :--- | :--- | :--- |
| `RG-01` | `initiated → in_progress → delivered_observing → outcome_reviewed_missed → closed_with_obligations`（及 `v1` `legacy_delivery_completed`） | `STG-05 → STG-08 (ACCEPT)` | `CaseLinkedEvent`、`CaseStageAcceptedEvent`、`MatterObservationStartedEvent`、`MatterOutcomeReviewedEvent`、`ObligationUpdatedEvent` | **单机事项级子集已覆盖**（15 事件含 `matter-outcome-reviewed`）；工单级 `Case*Event` 待 Stage 3 扩契约 |
| `RG-02` | `closed_with_obligations / fully_settled → reopened → in_progress` | `STG-04 / STG-08` 对账复验 | `SettlementReconciledEvent`、`MatterReopenedEvent`、`ObligationUpdatedEvent`、`MatterOutcomeReviewedEvent` | **待 Stage 3 扩契约** |
| `RG-03` | `in_progress`（阻断跃迁至 `delivered_observing`） | `STG-04 → STG-05 → STG-06` → `rework_required` | `AssuranceDecisionRecordedEvent`（含 `four_dim_checks` 与 `same_source_exposure` 快照） | **待 Stage 3 扩契约** |
| `RG-04` | `in_progress`（含止损中断冻结） | `STG-06 → STG-07` → `waiting / frozen` | `AssuranceDecisionRecordedEvent`、`RuleExceptionGrantedEvent`、`RiskAcceptanceReleasedEvent`、`StopLossTriggeredEvent`、`CompensationRollbackRecordedEvent` | **待 Stage 3 扩契约** |
| `RG-05` | 跨事项未结责任核查（`in_progress / closed_with_obligations`） | 在途工单 `waiting` 交班接责 | `ExpertLifecycleTransitionedEvent`、`SettlementReconciledEvent`、`ObligationUpdatedEvent` | **待 Stage 3 扩契约** |
| `RG-06` | `in_progress` | `STG-07 → STG-08`（幂等受理锁与 `L1` 封顶） | `ResourceReservationReconciledEvent`、`SettlementReconciledEvent`、`CompensationRollbackRecordedEvent` | **待 Stage 3 扩契约** |
| `RG-07` | 离线 `draft / in_progress` 本地草稿保管与重连三方合并 | `STG-07` 离线硬阻断（`BLOCKED_OFFLINE_AUTHORITY_REQUIRED`） | 本地草稿托管事件 ＋ 重连 `ResourceReservationReconciledEvent` 乐观锁对账 | **待 Stage 3 扩契约** |

D-59 不新增端到端重放门禁。职责槽、候选能力与胜任证据边界由 M07 `AC-M07-3`、SVC-07 职责边界和后续 fixture 评测验收：同一候选卡即使具备本地复现，也不能被标记为专家已胜任；必须展示任务范围、方法版本、支持条件、独立完成、关键纠正、失败/弃权与版本快照。9 个 MGT P0 治理缺口不得用概念卡或卡片数量填充。

D-60 不新增端到端重放门禁。D-60 确认 167 个 legacy 职责槽基线处置、16 槽 68 个 fixture 任务、9 个 MGT P0 证据规格与 `DutySlot` / `CapabilityCandidate` / `CompetencyEvidence` 三个独立核心领域实体（22→25），并裁定 `DUTY-AGT-004-01` 暂保留职责缺口、`DUTY-AGT-049-02` 仅登记既有局部步骤映射（非组合能力、不构成覆盖、不提升证据态）；不新增第 109 项原子能力，证据状态与 P0/P1/P2 数量不变，D-59/D-60 均不替代真实 Sage fixture 执行、影子对照与授权。

D-61 不新增端到端重放门禁。D-61 将 `paper_to_skills` 纳入为第六仓关联能力来源与候选供给层（来源缩写 `P`），保持 10 大域、36 子模块、108 项原子能力、证据态、优先级与 P0/P1/P2 数量不变；`P(...)` 仅作候选/支撑/场景供给线索，不证明 Sage 已实现、专家已胜任或生产可用；官方审计报告同步更名为《六仓 MECE 能力规划抽取与一致性/完整性审计报告》。

D-62～D-84 均不新增第八个端到端回放门禁：D-62 锁定首批 18 包两波切分；D-63/D-78 锁定首批 56 行来源三查、源版本冻结与 `WP-D01-06` 六维 `OperatingScope` 净室隔离签认；D-64/D-76/D-77 确立制作（周健）、接入（Sage 研发）、独立验收（李梁，禁自签/同会话）与发布（企业方）四项责任分离及纯合成被测环境（`Sanbao@d8b04e2` + `Sage-2.0@abc5ce6`，费用上限 0）；D-65/D-82 规定 `CrossTenantGrant` 双向签署与 30 天撤回清退；D-66/D-67 有条件追认双仓实现基线并将三份口头准入锁定 `2026-12-25` 书面补签死线；D-68/D-84 确立三仓独立与 `docs/contracts/` 契约 SHA-256 pin 机制；D-69～D-72 收敛桌面静默建档（限流 `429 PROVISIONING_RATE_LIMITED`）、`Tenant` 治理租户与账务上下文契约（绑定主体请求缺头返 `400 ACCOUNT_CONTEXT_REQUIRED`，枚举引导请求允许无头发现）、桌面三 scope 拆分与 `CredentialRegistry` 即时撤销；D-73 锁定不可变标准席位 ID（`MGT-001..003`、`AGT-001..050`）绑定规范；D-74 对齐双仓 `AccessPlan / AccessReceipt` 分项四态（`succeeded | failed | pending | unknown`）、聚合六态（必选未全绿强制锁 `partial_blocked`）与桌面 5 类资源归口（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）；D-75 明确 `UD-29` 首批功能判据先行（`UD-29 / VAL-01..04` 商业定价、单位经济与 `purchase-2026-12` 退款锁已于 2026-12-19 冻结为 `FROZEN (2026-12-19 · purchase-2026-12)`，单店经营收益基线仍采用前签署）；D-79/D-80 建立 Store 枚举式 CI 门禁与公开可复现锁；D-81/D-83 设立 `DEV-10`（`P-01～P-15`）平台运营合规底座、一次性数据迁移标准与严格零遥测诊断边界。

D-85 与 D-86 不新增端到端回放门禁：D-85 确立席位级专家模板、职责槽装配上架门槛与 VOC→Shopify 首链双层办成判据（无最低涨幅硬门）；D-86 一次性收口 24 项执行口径、首链 7 个并发工作包（`A～G`）、9 槽 36 例 fixture、三套首发冷启动包核心席位（5/5/6 席）及双层三实体分域规则（`control_plane` 企业胜任三实体 vs Store `0002` 云端供给门禁凭证台账）。六类能力接入共用与专项验收标准已由 [《六类能力面向 Sage 的接入与验收标准》](../api/sage-standard-six-type-access-and-acceptance-stable.md)（D-12 E86～E99）正式定稿；标准与契约冻结不折算运行场景实跑通过，亦不授予生产发布或真实经营写动作权限。

[决策总册（D-01～D-86 历史主册）](../architecture/sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](../decisions/D-87-constitution-unification.md)（共 87 项） · [全模块与节点详案](sage-prd-modules-and-nodes-spec-stable.md) · [六仓 MECE 审计报告](../architecture/sage-audit-six-repo-mece-capabilities-stable.md) · [UD/GAP 与签认治理台账](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md)
