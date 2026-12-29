---
title: Sage Native AgenticOS｜SDP-01 鲜度感知双循环证据织网与数据底座工程规范 v1
doc_type: spec
module: sage-native-soul
topic: data-substrate-evidence-fabric
status: stable
created: 2026-12-26
updated: 2026-12-29
owner: self
source: human+ai
---

# SDP-01 鲜度感知双循环证据织网与数据底座工程规范 v1

> **正式受锁规范与宪法边界声明（`Contract Epoch 1.5`）**：本规范归属 `Sage-Native-soul` Layer 3 工程规范层，严格遵守 [CONSTITUTION.md](../../CONSTITUTION.md)（`INV-01..12`）、[CONTEXT.md](../../CONTEXT.md)（106 项标准术语）及 `D-01..D-88`（[D-87](../decisions/D-87-constitution-unification.md)、[D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)）。配套 4 份 `SDP-01` 数据底座 Schema 已正式晋升至 [docs/contracts/schemas/](../contracts/README.md)（`$id` 统一为 `urn:sage:contracts:data-substrate:*`、`contract_version: "1.5"`），由 [contracts-pin.json](../contracts/contracts-pin.json)（SHA-256 `f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a`）锁定 **`Contract Epoch 1.5`（48 份受锁契约 / 26 份 Schema）**，既有 `[0..43]` 44 份 `Epoch 1.4` 受锁契约保持**零字节改动**；`Sage-2.0`（`Store`）锁步消费 `Epoch 1.5 (48/48)`，桌面端 `Sanbao` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容过渡窗，且本规范与契约锁**不构成真钱实扣或企业 `M3/M4` 已胜任证据**。

---

## 一、控制面与数据面物理分离定位（`SDP-01`）

### 1.1 分层拓扑与宪法编制零膨胀原则

`SDP-01`（Sage Data Plane 01）坐镇 **1F 受控执行与数据底座**，专司外部公共信号的鲜度感知按需采集、湖内三层净化、不可变黄金切片分发、只读入站信号投递与脱敏成果权重回流五大工程职责。为防止架构概念蔓延，本规范立下四条不可动摇的物理分离铁律：

1. **控制面零膨胀**：**维持 `SVC-01..SVC-08` 八大核心服务封顶不变，统一用 `SDP-01` 标识 `1F` 受控数据平面**；同步锁死 25 个核心领域实体、108 项原子能力、106 项标准术语、`M01..M13` 桌面十三模块与 `3+50`（53 席）行业标准专家的现行宪法基线零新增。
2. **向上双向服务边界**：`SDP-01` 向上支撑 **2F 13 条价值流**（`BVS` / `CVS`）与 **3F 企业控制面 `SVC-06`（知识与证据治理）及 `SVC-08`（连接与数据接入治理）**。`SDP-01` 自身不裁决租户 RBAC 权限、不发起经营立项、不覆盖 `D-54` 正式知识库。
3. **单一商业账本锁死**：全部 Credits 预占、实扣、零扣释放、争议挂起与申诉退款的唯一权威账本锁死在 **`Sage-2.0` PostgreSQL**（Append-Only 交易账本与 `StoreRun` 主表）。`SDP-01` 仅上送结构化、幂等、可审计的 `StoreRunDataSettlementRecord`，严禁自建影子计费库或绕开主账本直接扣款。
4. **数据源主权与零私域凭据**：`SDP-01` 仅处理合规公开信号与广告透明库数据，硬锁 `seller_private_oauth_used: false`，严禁采集、托管或落盘卖家私有店铺商业 OAuth 凭据与私有后台订单明细。

### 1.2 四层物理职责与禁越界矩阵

| 架构层级 | 核心职责体 | 与 `SDP-01` 的物理交互 | 绝对禁越界红线 |
| :--- | :--- | :--- | :--- |
| **3F 企业控制面** | `SVC-01..SVC-08`（联动 `SVC-06 / SVC-08`） | 签发 6 维 `StoreExecutionScope`、配额预算与治理策略 | 严禁将 `SDP-01` 混编入 `SVC-01..SVC-08` 服务编号序列 |
| **2F 价值流与专家层** | 13 条价值流 × 53 席专家（`AGT-006/023/030/044..050`） | 仅消费黄金五类只读切片与 `WR-L0` 入站信号摘要 | 严禁直读青铜层原始响应或绕过 `G1..G4` 白银净化闸 |
| **1F 受控数据平面** | `SDP-01`（数据湖 + 白银四闸 + 鲜度路由） | 执行 `Resolve-or-Collect`、四道净化闸与黄金切片冻结 | 严禁自建影子账本、严禁落盘卖家私有店铺商业 OAuth |
| **商业账务权威面** | `Sage-2.0` PostgreSQL 主账本 | 唯一主写 `StoreRun` 配额预占、结算、退款与日终对账 | `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 前禁实扣真钱 |

### 1.3 外部采集源泛化路由规范

为解耦商业供应链依赖并避免规范绑定具体外部供应商，所有文档、Schema 枚举、日志与回执统一使用以下三类泛化路由标识：

| 抽象路由枚举 | 承载公开信号类别 | 典型映射切片 | 隔离与合规约束 |
| :--- | :--- | :--- | :--- |
| `upstream_social_provider` | 公开社媒短视频/帖子互动与评论原声 | `ReviewSlice`、`ViralContentSlice` | 仅取公开可见页，强制经 `G1/G2` 擦除用户句柄与注入串 |
| `upstream_actor_provider` | 公开商品页结构、评论分页与类目榜 | `ReviewSlice`、`CompetitorListingSlice`、`TrendBenchmarkSlice` | 严禁私有卖家后台抓包，夹具与日志严禁出现真实 ASIN |
| `upstream_ad_transparency_provider` | 官方公开广告透明库素材与投放状态 | `AdCreativeSignalSlice` | 强制 `transparency_library_verified: true`，无私域归因数据 |

### 1.4 与宪法不变量（`INV-01..12`）对齐核验

| 宪法不变量 | `SDP-01` 工程落点 | 机器守卫机制 |
| :--- | :--- | :--- |
| `INV-01` 经营事项权威性 | 入站信号仅投递观察轨，绝不自动建事项 | `auto_create_matter_allowed: false` + `requires_human_initiative_decision: true` |
| `INV-03` 唯一跨端契约真源 | 4 份 `SDP-01` Schema 正式晋升 `docs/contracts/schemas/` 标 `1.5` | `contracts-pin.json` 升级 `Epoch 1.5`（48 份受锁契约 / 26 份 Schema），既有 44 份 `Epoch 1.4` 零字节改动 |
| `INV-05` 卖家面物理零泄漏 | `G1` 净化闸与静脉脱敏清单对齐 `D04-05` 24 规则集 | `g1_pii_and_credentials_redacted: true` + `d04_05_ruleset_version` |
| `INV-09` 外部写封顶与未知对账 | 入站锁死 `WR-L0`；采集超时锁死待对账态 | `unknown_timeout -> held_pending_reconcile` + `reconciliation_required: true` |
| `INV-10` 确定性核算禁心算 | 所有金额与成本统一用十进制字符串，禁止二进制浮点 | `NonNegativeDecimalString` + `UnitCreditCostCeilingCny`（`<= ¥0.025/Cr`） |
| `INV-11` 三开关物理拆耦 | 尊重 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` | `live_charge_enabled: false` 时强制 `settled_amount_cny` 为零值串 |
| `INV-12` 净室与零遥测边界 | 静脉回流默认关闭，须 `M13` 显式同意且可随时撤销 | `zero_telemetry_default_preserved: true` + `revocable_at_m13: true` |

---

## 二、青铜不出湖 → 白银四道净化闸 → 黄金五类标准切片

`SDP-01` 采用严格单向的三层湖仓证据织网（Medallion Evidence Fabric），确保每一条交付给工作流或专家上下文的外部信号都具备不可变哈希、来源护照与可审计净化证明。

```text
[外部纯公共信号源: upstream_social_provider / upstream_actor_provider / upstream_ad_transparency_provider]
        │  (仅公共页面与透明库信号；硬锁 seller_private_oauth_used = false)
        ▼
[Bronze 青铜层]  bronze_retained_in_lake_only = true（仅驻留受控数据湖，按留存策略自动清理，永不出湖）
        │
        ▼
[Silver 白银四道净化闸]
  ├─ G1：PII 与凭据擦除（邮箱 / 手机 / 令牌 / 密钥前缀 / D04-05 内部标识）
  ├─ G2：HTML / 控制符 / Unicode BiDi 剥离 + UntrustedEvidenceBlock 防提示词注入隔离
  ├─ G3：Schema 漂移检测 + ReviewSlice <= 29 低样本零扣 / < 8 拒统计推断 + 医疗宣称封顶
  └─ G4：纯公共信号源主权校验 + 鲜度 TTL 校核（禁卖家私有店铺 OAuth）
        │
        ▼
[Gold 黄金五类标准切片]
  ReviewSlice | ViralContentSlice | CompetitorListingSlice | AdCreativeSignalSlice | TrendBenchmarkSlice
        │  (dataset_version_id + merkle_sha256 + UntrustedEvidenceBlock + ProvenancePassport)
        ▼
[2F Store 工作流 / 专家消费]    &    [Sanbao 收件箱 Track 4 (WR-L0) 入站信号信封]
```

### 2.1 青铜不出湖（Bronze Retention Boundary）

1. **物理驻留铁律**：外部采集返回的原始 JSON、HTML 片段与原始分页快照仅写入湖内青铜对象存储分区，Schema 强制锁定 `bronze_retained_in_lake_only: true`。
2. **零出湖访问控制**：桌面端 `Sanbao`、Store 工作流输出、`SVC-06` 知识中心与全部专家 Prompt 模板均不具备青铜层读凭据；所有跨层读取必须通过黄金切片只读 API 并携带 `dataset_version_id` 与 `merkle_sha256`。
3. **留存与自动粉碎**：青铜分区遵循 [NFR、SLO 与数据留存合规规范](./nfr-slo-compliance-v1.md) 受控留存周期，到期由定时清理任务物理粉碎，不进入长期审计链或正式知识库。

### 2.2 白银四道净化闸（Silver Gates `G1..G4`）

待晋升黄金层的全部批次数据必须顺序穿过四道确定性净化闸；任一闸门失败即中止本次切片产出，并在 `StoreRun` 中落盘 `aborted_quality_gate`（强制零扣 Credits）：

| 闸门编号 | 闸门名称 | 强制净化与拦截规则 | 机器断言字段（`const: true`） |
| :--- | :--- | :--- | :--- |
| **`G1`** | **PII 与凭据擦除闸** | 清洗邮箱、电话、邮编地址、会话/Bearer 令牌、API 密钥前缀与 `D04-05` 24 项卖家禁用内部标识符；夹具与日志零真实 ASIN | `g1_pii_and_credentials_redacted` |
| **`G2`** | **结构净化与防提示词注入闸** | 剥离 HTML 标签、零宽/控制字符与 Unicode BiDi 双向控制字符；将全部外部原话封装为 `UntrustedEvidenceBlock`，硬锁禁止当作指令执行 | `g2_bidi_html_and_injection_quarantined`（配 `instruction_execution_allowed: false`、`bidi_and_html_stripped: true`） |
| **`G3`** | **Schema 漂移、低样本与医疗宣称闸** | 拦截上游字段结构漂移；`ReviewSlice` 样本量 `<= 29` 触发低样本自动零扣；样本量 `< 8` 极小样本拒出统计推断（`statistical_inference_allowed: false`）；医疗/疾病疗效绝对化宣称一律封顶拦截 | `g3_schema_sample_and_medical_claim_capped`（配 `medical_claim_capped: true`） |
| **`G4`** | **纯公共信号源主权与鲜度闸** | 核验来源仅限合规公开页面与广告透明库，硬锁 `seller_private_oauth_used: false`（严禁卖家私有店铺商业 OAuth 落盘数据面），并校核采集时间未超 `freshness_ttl_hours` | `g4_public_signal_sovereignty_and_freshness_verified`（配 `seller_private_oauth_used: false`） |

### 2.3 黄金五类标准切片（Gold Dataset Slices）

`SDP-01` 对外交付的黄金数据集切片严格封闭为以下 **5 个精确枚举名**（见 [sage-gold-dataset-slice-v1.schema.json](../contracts/schemas/sage-gold-dataset-slice-v1.schema.json) 的 `slice_kind` 与 `allOf if/then` 强类型 `payload` 校验）：

| 枚举名（精确锁定） | 业务证据定义 | 核心强类型载荷字段 | 强制业务护栏 |
| :--- | :--- | :--- | :--- |
| `ReviewSlice` | 商品公开评论与原声主题聚合切片 | `sku_ref`、`sample_count`、`rating_mean_str`、`top_themes` | `sample_count <= 29` 自动触发 `low_sample_zero_credit_triggered: true`；`< 8` 锁 `statistical_inference_allowed: false`；`medical_claim_capped: true` |
| `ViralContentSlice` | 社媒爆款内容结构与叙事钩子切片 | `platform`、`sample_count`、`hook_patterns`、`engagement_rate_median_str`、`estimated_media_cost_cny` | 仅取 `upstream_social_provider` 公开内容，成本字段使用 `NonNegativeDecimalString` 禁 float |
| `CompetitorListingSlice` | 公开竞品商品页卖点结构与价盘切片 | `sku_ref`、`currency`、`list_price_str`、`bullet_count`、`compliance_risk_flags` | 标价严格为十进制字符串，夹具与测试集统一使用 `SKU-SYNTH-01..05` |
| `AdCreativeSignalSlice` | 公开广告透明库创意素材与形式配比切片 | `ad_channel`、`active_creative_count`、`transparency_library_verified`、`estimated_cpm_str`、`format_mix` | 强制 `transparency_library_verified: true`，渠道限于 `meta_ads` / `tiktok_ads` / `google_ads` |
| `TrendBenchmarkSlice` | 类目趋势动量指数与价格带基准切片 | `category_slug`、`window_days`、`momentum_index_str`、`benchmark_price_median_str`、`signal_sample_count` | `window_days` 受 `7..366` 天公历窗约束，对齐 `StoreExecutionScope` |

### 2.4 来源护照、知识半衰期、隔离分级与合成夹具锚点

| 治理维度 | 字段路径 | 机器锁定规则 | 工程含义 |
| :--- | :--- | :--- | :--- |
| **切片身份与完整性** | `dataset_version_id`、`merkle_sha256` | `GDS-YYYYMMDD-XXXXXX` 正则 + 64 位小写 SHA-256 | 不可变内容寻址，防止下游重放篡改 |
| **来源证据等级** | `provenance_passport.source_evidence_grade` | `L2_fixture_local` / `L3_live_single` / `L4_authorized_live` | 严格区分离线合成夹具与单路/授权实采证据 |
| **知识层级半衰期** | `knowledge_governance` | `K5` / `K6` 锁 `[90, 180]` 天；`K7` / `K8` 锁 `[60, 90]` 天；`write_target: "candidate_pool_only"` | 防止过时市场信号污染推理，遵循 `D-54` 严禁直写正式知识库 |
| **范围隔离分级** | `scope_isolation` | `isolation_level` 为 `L2` / `L3` / `L4`；当 `L4` 时**强制必填 `tenant_id`**（UUID） | 杜绝私域隔离切片跨租户泄漏 |
| **离线合成夹具锚点** | `synthetic_fixture_marker` | 当 `source_evidence_grade == "L2_fixture_local"` 时必填：`fixture_id`（`DR-01..DR-17`）、`synthetic_tenant_id`（`SYN-TENANT-01..99`）、`synthetic_sku_refs`（`SKU-SYNTH-01..05`） | 保障离线回归测试零外网、零真实商户数据 |

正则精确形态锁定于受锁 Schema：`dataset_version_id` 为 `^GDS-\d{8}-[A-Z0-9]{6,12}$`，`fixture_id` 为 `^DR-(?:0[1-9]|1[0-7])$`，`synthetic_tenant_id` 为 `^SYN-TENANT-\d{2}$`（严禁字母后缀租户名），`synthetic_sku_refs` 每项为 `^SKU-SYNTH-0[1-5]$`。

### 2.5 `UntrustedEvidenceBlock` 消费沙箱与 `G1..G4` 阻断处置

所有来自外部网页、评论、帖子标题或广告文案的自由文本，进入 `Sanbao` 展示层或专家推理上下文前必须遵守以下防注入约定：

1. **强制结构化封装**：外部原话不得与系统指令拼接在同一文本段，必须装入 `untrusted_evidence_blocks[]` 数组，且每块均显式携带 `instruction_execution_allowed: false`、`bidi_and_html_stripped: true` 与 `sanitized_by_gate: "G2"`。
2. **闸门失败闭环**：若批次命中 `G1` 不可清洗凭据泄漏、`G2` 恶意结构畸形、`G3` 严重 Schema 漂移或 `G4` 非公开私域 OAuth 污染，管线必须立刻终止切片冻结，将对应 `StoreRun` 标记为 `aborted_quality_gate` 并以 `released_zero_credit` 释放全部预占配额。

---

## 三、`Resolve-or-Collect` 鲜度经济飞轮与 `7×7` 结算闭表

### 3.1 鲜度优先路由与单位经济红线

为消除同一经营范围的重复抓取、保障单位经济模型持续健康，所有数据消费入口统一经由 [sage-data-resolve-or-collect-v1.schema.json](../contracts/schemas/sage-data-resolve-or-collect-v1.schema.json) 执行 **`Resolve-or-Collect`** 鲜度经济飞轮：

1. **单位成本硬顶（`<= ¥0.025/Cr`）**：请求侧 `max_unit_credit_cost_cny` 与结算侧 `unit_credit_cost_cny` 通过 `UnitCreditCostCeilingCny` 正则硬锁不超过 `0.025` 人民币/Credit（对齐冻结 `UD-29` 商业目录红线）。全部金额、预算、成本、价格字段一律使用 **`NonNegativeDecimalString`**（`^(?:0|[1-9]\d*)(?:\.\d{1,6})?$`），严禁任何二进制浮点 `float` 参与序列化或结算。
2. **双态响应契约（`200` 同步命中 vs `202` 异步受理）**：
   - **`200` 同步命中（`resolve_or_collect_sync_hit`）**：基于 `operating_scope_sha256` 与 `slice_kind` 检索湖内黄金分区；若存在 `age_hours <= max_staleness_hours` 且 `sample_count >= min_sample_count` 的有效切片，直接返回 `cache_disposition: "fresh_lake_hit"`、`dataset_version_id` 与 `merkle_sha256`，零外部采集成本。
   - **`202` 异步受理（`resolve_or_collect_async_accepted`）**：湖内未命中或已过鲜度窗时，要求请求携带 **24 小时幂等键**（`idempotency_key` + `idempotency_window_hours: 24`），在 `Sage-2.0` PostgreSQL 预占 `reserved_credits` 后签发 `store_run_id`，按 `provider_route` 异步调度外部采集任务并返回 `poll_after_seconds`。
3. **身份与六维范围双锁**：
   - `tenant_id`（企业治理租户 UUID）与 `billing_account_id`（商业计费主体 UUID，D-70）物理分列，支持同租户多计费主体结算对账而不混淆治理权限。
   - 内嵌 6 维 `StoreExecutionScope`（与 [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) 精确对齐：`schema_version: "1.0"`、`brand`、`market` [ISO-3166 alpha-2 禁原始 `UK/EU/GLOBAL`]、`channel` [9 渠道全集]、`product`、`period`、`campaign`，禁幽灵字段 `account_label`）及其 canonical 摘要 `operating_scope_sha256`。
4. **当前实扣开关与离线确定性回放**：
   - 依据 [月底 MVP 6+2 施工档案](../integration/mvp-store-workflows-assembly-dossier-2026-12-25.md)，`Sage-2.0` 生产与沙盒现行仍硬锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**；Schema 内建约束当 `live_charge_enabled: false` 时 `settled_amount_cny` 必须恒为零值十进制串（`"0"` / `"0.00"`），仅驱动状态机演练、绝不实扣真钱。
   - 当 `execution_mode == "offline"` 时，Schema 强制要求提供 `offline_fixture_ref`（绑定 `DR-01..17` + `SYN-TENANT-01` + `SKU-SYNTH-01..05`，参见 [合成测试数据登记模板](../governance/dr-01-17-template.md)），确保本地与 CI 在无外网、无密钥状态下实现字节级可复现回放。

### 3.2 `StoreRun` `7×7` `run_stop_state × quota_settlement_state` 双事实结算闭表

为彻底根除「任务失败仍扣费」「超时盲重跑双扣」「低样本评论照常全扣」三类资金事故，`StoreRunDataSettlementRecord` 将 **7 种运行停跑事实（`run_stop_state`）** 与 **7 种配额结算事实（`quota_settlement_state`）** 交叉锁定为闭表矩阵（`Y` = 契约允许、`N` = Draft 2020-12 `allOf if/then` 硬拦截）：

| `run_stop_state` \ `quota_settlement_state` | `reserved_locked` | `held_pending_reconcile` | `settled_full` | `settled_partial` | `released_zero_credit` | `released_low_sample_zero_credit` | `refunded_post_appeal` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `running` | **Y** | N | N | N | N | N | N |
| `completed_ok` | N | N | **Y** | **Y** | N | **Y** | **Y** |
| `stopped_by_user_pre_dispatch` | N | N | N | N | **Y** | N | N |
| `stopped_by_user_mid_flight` | N | N | N | **Y** | **Y** | **Y** | **Y** |
| `aborted_upstream_error` | N | N | N | N | **Y** | N | N |
| `aborted_quality_gate` | N | N | N | N | **Y** | **Y** | N |
| `unknown_timeout` | N | **Y** | N | N | N | N | N |

### 3.3 结算状态机四条强制不变量（机器可验证）

| 不变量编号 | 触发前置条件 | 强制机器约束 | 对应风险防线 |
| :--- | :--- | :--- | :--- |
| **`SDP-SET-01`** | `run_stop_state == "unknown_timeout"` | 仅允许 `quota_settlement_state: "held_pending_reconcile"`，强制 `settled_credits: 0` 且 `reconciliation_required: true` | 落实 `INV-09`：超时未知态先对账、严禁盲重试与误释/误扣 |
| **`SDP-SET-02`** | `slice_kind == "ReviewSlice"` 且 `sample_count <= 29` | 严禁 `settled_full` 或 `settled_partial`，强制 `settled_credits: 0`（正常落 `released_low_sample_zero_credit`） | 保障低样本评论不向卖家收取无效推理费用 |
| **`SDP-SET-03`** | 处于 `reserved_locked`、`held_pending_reconcile`、`released_zero_credit`、`released_low_sample_zero_credit` | 强制 `settled_credits: 0` 且 `settled_amount_cny` 符合 `ZeroDecimalString` | 杜绝非结算态出现账实不符的幽灵扣款 |
| **`SDP-SET-04`** | `live_charge_enabled == false` | 强制 `settled_amount_cny` 符合 `ZeroDecimalString`，且 `ledger_authority: "sage_2_0_postgresql"` | 守住 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 物理隔离锁 |

### 3.4 24 小时幂等键与离线确定性回放约定

1. **24 小时幂等重放**：同一 `(tenant_id, billing_account_id, idempotency_key)` 在 24 小时窗内重复提交且 `operating_scope_sha256` 一致时，直接复用原 `store_run_id` 或原 `200` 命中结果，零二次扣费；若键相同而 `operating_scope_sha256` 不同，服务端须拒绝并提示幂等冲突。
2. **离线夹具映射纪律**：`offline` 模式严禁发起任何外部 HTTP 请求，必须命中本地 `DR-01..17` 合成夹具包（合成租户限定 `SYN-TENANT-01` 等两位数字后缀，合成商品限定 `SKU-SYNTH-01..05`），确保 CI 零网络、零费用、零真客数据通过。

---

## 四、双动脉激活矩阵（动脉入站 + 静脉回流）

`SDP-01` 在全系统中构成「动脉供给外部鲜活证据 + 静脉回流人工复盘成果」的双循环证据织网：动脉向 Store 工作流与桌面收件箱只读输血，静脉经 `M06` / `M13` 人工与隐私双闸向候选池权重温和校准。

### 4.1 动脉激活矩阵（Store `ST-001..009`、Wave 2 排期流与能力/席位归口）

| Store 工作流 / 批次 | Canonical Slug / 覆盖范围 | 消费黄金切片类型 | 归口能力域（封顶守卫） | 核心服务专家席位 | 阶段状态与 `SDP-01` 激活价值 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ST-001`（MVP-P1） | `content-review` | `CompetitorListingSlice`、`ReviewSlice` | `D06-05`、`D02-04` | `AGT-030`（叙事） | 提供结构化竞品卖点与医疗宣称封顶对照底盘 |
| `ST-002`（Wave 2+） | `storyboard` | `ViralContentSlice`、`CompetitorListingSlice` | `D06-06`、`D02-05` | `AGT-030`（叙事） | **解锁 `ST-002` 声明式预览缺口**，补齐真实分镜钩子切片 |
| `ST-003`（MVP-P0） | `data-collect` | 全部 5 类标准切片 | `D06-11`、`D06-01..10` | `AGT-006`（听澜） | 充当 `SDP-01` 统一按需采集与鲜度命中主入口 |
| `ST-004`（MVP-P1） | `ad-diagnosis` | `AdCreativeSignalSlice`、`TrendBenchmarkSlice` | `D06-08`、`D02-07` | `AGT-023`（自航） | 注入广告透明库公开素材配比与类目动量基准 |
| `ST-005`（Wave 2+） | `viral-remake` | `ViralContentSlice`、`AdCreativeSignalSlice` | `D06-07`、`D02-06` | `AGT-030`、`AGT-044..046` | **解锁 `ST-005` 声明式预览缺口**，补齐爆款复刻结构样本 |
| `ST-006`（MVP-P0） | `user-sentiment-analysis` | `ReviewSlice` | `D02-01`、`D06-02` | `AGT-006`（听澜） | 提供去注入评论原声与 `<= 29` 低样本自动零扣保障 |
| `ST-007`（MVP-P0） | `voc-opportunity-insight` | `ReviewSlice`、`TrendBenchmarkSlice` | `D02-02`、`D06-03` | `AGT-006`（听澜） | 支撑 VOC 机会点路线图与 `UntrustedEvidenceBlock` 溯源 |
| `ST-008`（MVP-P1） | `voc-nps-estimation` | `ReviewSlice` | `D02-03`、`D06-04` | `AGT-006`（听澜） | 执行 `< 8` 极小样本拒出统计推断的诚实统计边界 |
| `ST-009`（永久阻断） | `cross-site-pricing-retrospective` | 无（永久不供给） | `explicit_gap` | 未签发 | **永久 `explicit_gap`**，严禁签入 `AccessPlan` |
| Wave 2 18 条 L0 排期流 | 覆盖 `2F` 13 条价值流扩展场景 | 5 类切片按需组合 | `D06-01..11`、`D02-01..09` | `AGT-006`、`AGT-023`、`AGT-030`、`AGT-044..050` | 复用统一鲜度缓存湖，避免 18 条排期流重复建烟囱采集器 |

> **能力域与席位封顶守卫**：本规范全部归口严格限定于既有 `D06-01..11` 与 `D02-01..09`（`D02` 仅 9 项，零新增能力号）；全部专家席位严格落在现行 53 席编制内（`AGT-006 / AGT-023 / AGT-030 / AGT-044..050`）。

### 4.2 入站信号护栏（`sage-inbound-signal-envelope-v1.schema.json`）

当 `SDP-01` 从黄金切片检测到显著趋势异动、差评激增或竞品上新并向 `Sanbao` 推送入站信号时，必须经由 [入站信号信封 Schema](../contracts/schemas/sage-inbound-signal-envelope-v1.schema.json) 施加四重不可绕过的只读安全锁：

| 护栏字段 | 锁定常值 / 规则 | 架构安全意图 |
| :--- | :--- | :--- |
| `triage_boundary.write_risk_level` | `"WR-L0"` | 严禁入站信号携带任何写操作权限或触发 `WR-L1..L4` 升级 |
| `triage_boundary.target_inbox_track` | `"inbox_track_4_signal"` | 固定路由至桌面收件箱第 4 轨（外部观察信号轨），与人工审批与正式工单隔离 |
| `triage_boundary.auto_create_matter_allowed` | `false` | 绝对禁止外部信号自动创建 `BusinessMatter`（捍卫 `INV-01`） |
| `triage_boundary.requires_human_initiative_decision` | `true` | 任何信号转为正式经营事项必须由真人在工作台显式发起立项决策 |
| `dedupe_control` | `dedupe_key` + `dedupe_window_hours`（`1..720`） | 防止同范围高频信号刷爆收件箱 |
| `untrusted_evidence_excerpt` | `instruction_execution_allowed: false`、`bidi_and_html_stripped: true` | 保障摘要展示区免疫间接提示词注入 |

### 4.3 静脉回流闭环（`sage-outcome-feedback-v1.schema.json`）

经营事项完结复盘后，若用户希望将「某类证据切片是否真正帮助达成经营目标」反哺给数据底座的检索排序权重，必须严格沿以下四段式受控静脉回流（契约见 [经营成果静脉回流 Schema](../contracts/schemas/sage-outcome-feedback-v1.schema.json)）：

```text
[M06 成果 Tab 2 人工复盘 (observation_window_days >= 14, reviewer_kind = human)]
        │
        ▼
[M13 账号与设置 显式遥测同意门控 (explicit_opt_in = true, revocable_at_m13 = true)]
        │
        ▼
[D04-05 脱敏清单校验] ─▶ [Sage-2.0 PostgreSQL 主账本先行落盘 (ledger_persisted_first = true)]
        │
        ▼
[SDP-01 候选池权重有界微调]
  ├─ controlled-comparison：delta ∈ [-0.25, +0.25]
  ├─ unattributable       ：delta ∈ [-0.05, +0.05]（自动收紧）
  └─ D-54 隔离硬锁         ：prohibited_auto_promotion = true / d54_target_tier = candidate_pool_weight_only
```

| 静脉控制环节 | 锚定表面 / 权威组件 | 硬性工程约束 | 违背拦截结果 |
| :--- | :--- | :--- | :--- |
| **1. 人工复盘门槛** | `M06 成果` Tab 2（`M06_outcomes_review_tab`） | `verdict` 为 `met` 或 `missed`；`attribution_grade` 为 `controlled-comparison` 或 `unattributable`；`observation_window_days >= 14`；`reviewer_kind: "human"` | 观察期不足 14 天或模型自动评定直接拒收 |
| **2. 零遥测同意门控** | `M13 账号与设置`（`M13_settings_privacy_export`） | 坚守 `INV-12` 30s 冷启动零遥测默认态（`zero_telemetry_default_preserved: true`）；仅当 `explicit_opt_in: true` 且 `revocable_at_m13: true` 方可发送 | 未显式开启或用户在 `M13` 撤回后物理阻断出站 |
| **3. 脱敏与账本先写** | `D04-05` 24 规则集 + `Sage-2.0` PostgreSQL | `pii_stripped`、`seller_internal_identifiers_stripped`、`real_asin_stripped`、`raw_bronze_excluded` 全为 `true`；主账本先写后回流（`ledger_persisted_first: true`） | 任一脱敏断言失败或未落 PG 账本即丢弃 |
| **4. 有界权重与 `D-54` 红线** | `nmem_weight_delta` | 默认 `delta` 锁定 **`[-0.25, +0.25]`**；`unattributable` 自动收紧至 **`[-0.05, +0.05]`**；硬锁 **`prohibited_auto_promotion: true`** 与 `d54_target_tier: "candidate_pool_weight_only"` | 超界权重或试图直写正式知识库直接 Schema 判红 |

### 4.4 `M13` 隐私撤回与审计可追溯约束

1. **撤回即停**：用户随时可在 `Sanbao` `M13 账号与设置` 关闭成果权重回流开关；关闭后客户端即刻阻断新增回流外发，且本地已保存复盘记录保持 100% 本地可用。
2. **账本溯源不可篡改**：已通过显式同意并先写 `Sage-2.0` PostgreSQL 的回流记录以 `feedback_id` 关联脱敏摘要，绝不含原始评论 PII 或青铜层载荷；若后续触发 DSR 擦除请求，遵循 [NFR 与 GDPR/DSR 规范](./nfr-slo-compliance-v1.md) 仅对个人标识执行假名化。

---

## 五、`Contract Epoch 1.5` 正式晋升资产与 `D-84` 三仓锁步过渡矩阵

### 5.1 正式晋升受锁资产与验证探针全表（48 份受锁契约 / 26 份 Schema）

| 资产文件 | 类型 | `$id` / 验收定位 | 纪元版本 |
| :--- | :--- | :--- | :--- |
| [sage-data-resolve-or-collect-v1.schema.json](../contracts/schemas/sage-data-resolve-or-collect-v1.schema.json) | Pinned Schema | `urn:sage:contracts:data-substrate:resolve-or-collect:v1` | `1.5` |
| [sage-gold-dataset-slice-v1.schema.json](../contracts/schemas/sage-gold-dataset-slice-v1.schema.json) | Pinned Schema | `urn:sage:contracts:data-substrate:gold-dataset-slice:v1` | `1.5` |
| [sage-inbound-signal-envelope-v1.schema.json](../contracts/schemas/sage-inbound-signal-envelope-v1.schema.json) | Pinned Schema | `urn:sage:contracts:data-substrate:inbound-signal-envelope:v1` | `1.5` |
| [sage-outcome-feedback-v1.schema.json](../contracts/schemas/sage-outcome-feedback-v1.schema.json) | Pinned Schema | `urn:sage:contracts:data-substrate:outcome-feedback:v1` | `1.5` |
| `scripts/gates/gate_data_substrate_contracts.py` + `scripts/contracts/epoch15-checks.mjs` | Executable Gate | Draft 2020-12 体检 + 11 正（`P01–P11`）+ 15 反（`N01–N15`）+ 7 件名册锁 + `EX-N01..09` + `--verify-downstream-consumers` | `1.5` |

### 5.2 门禁正反向探针清单（11 正 `P01–P11` + 15 反 `N01–N15`）

| 探针组 | 编号 | 目标 Schema | 校验语义与预期结果 |
| :--- | :--- | :--- | :--- |
| 正向黄金 | `P01` | `resolve-or-collect` | `offline` 请求 + `DR-01` + `SYN-TENANT-01` + `SKU-SYNTH-01` + `<= 0.025`（通过） |
| 正向黄金 | `P02` | `resolve-or-collect` | `http_status: 200` + `fresh_lake_hit` 同步命中（通过） |
| 正向黄金 | `P03` | `resolve-or-collect` | `http_status: 202` + 24h 幂等 + `upstream_social_provider` 异步受理（通过） |
| 正向黄金 | `P04` | `resolve-or-collect` | `completed_ok` + `ReviewSlice` 样本 25 + `released_low_sample_zero_credit` 零扣（通过） |
| 正向黄金 | `P05` | `resolve-or-collect` | `unknown_timeout` + `held_pending_reconcile` + `reconciliation_required: true`（通过） |
| 正向黄金 | `P06` | `gold-dataset-slice` | `ReviewSlice` + `L2_fixture_local` + `K7`（75 天）+ `L4`（含 `tenant_id`）+ `G1..G4` 全绿（通过） |
| 正向黄金 | `P07` | `inbound-signal-envelope` | `WR-L0` + `inbox_track_4_signal` + `auto_create_matter_allowed: false`（通过） |
| 正向黄金 | `P08` | `outcome-feedback` | `M06` + `M13` 同意 + `unattributable`（`delta: 0.04`）+ 禁直写正式知识库（通过） |
| 正向黄金 | `P09` | `resolve-or-collect` | `slice_replay_proof` + `merkle_verified: true` + `RG-01/04/07` + `decay_weight_str`（通过） |
| 正向黄金 | `P10` | `resolve-or-collect` | `workflow_evidence_bundle`（`product_storyboard_pack`）+ `caption_only` 弃权（通过） |
| 正向黄金 | `P11` | `resolve-or-collect` | `workflow_evidence_bundle`（`viral-remake`）+ 3 切片 + `transcript_grounded` 弃权；全 13 枚举均验通 |
| 负向篡改 | `N01` | `resolve-or-collect` | `ReviewSlice` 样本 25 强标 `settled_full`（必拦截） |
| 负向篡改 | `N02` | `resolve-or-collect` | `unknown_timeout` 强标 `released_zero_credit`（必拦截） |
| 负向篡改 | `N03` | `gold-dataset-slice` | `L4` 私域隔离缺失 `tenant_id`（必拦截） |
| 负向篡改 | `N04` | `gold-dataset-slice` | `K7` 知识层级半衰期填 `180` 天超 `[60, 90]` 上限（必拦截） |
| 负向篡改 | `N05` | `outcome-feedback` | `unattributable` 权重 `delta` 填 `+0.20` 超 `[-0.05, +0.05]`（必拦截） |
| 负向篡改 | `N06` | `outcome-feedback` | `M13` 遥测同意 `explicit_opt_in: false`（必拦截） |
| 负向篡改 | `N07` | `resolve-or-collect` | 金额成本字段写入二进制 `float` `0.12`（必拦截） |
| 负向篡改 | `N08` | `resolve-or-collect` | 非法 `7×7` 组合 `running` + `settled_full`（必拦截） |
| 负向篡改 | `N09` | `gold-dataset-slice` | `UntrustedEvidenceBlock` 开启 `instruction_execution_allowed: true`（必拦截） |
| 负向篡改 | `N10` | `gold-dataset-slice` | 非法合成租户格式违反两位数字正则（必拦截） |
| 负向篡改 | `N11` | `inbound-signal-envelope` | 入站信号越权升级为 `WR-L2`（必拦截） |
| 负向篡改 | `N12` | `outcome-feedback` | 篡改 `prohibited_auto_promotion: false` 试图直写正式知识库（必拦截） |
| 负向篡改 | `N13` | `resolve-or-collect` | `caption_only` 置 `visual_frames_abstained: false` 试图幻觉分镜（必拦截） |
| 负向篡改 | `N14` | `resolve-or-collect` | `actual_total_cost_cny` 超 `max_budget_cny` 或预算超 `credits * 0.025`（必拦截） |
| 负向篡改 | `N15` | `resolve-or-collect` | `workflow_profile` 注入 `ST-009` `cross-site-pricing-retrospective`（必拦截） |

### 5.3 `Contract Epoch 1.5` 晋升核验与 `D-84` `Sanbao` 子集过渡窗矩阵

依据 `D-84` 与 [三仓锁步发版列车与兼容矩阵](../architecture/sage-roadmap-release-train-and-compatibility-stable.md)，本规范及 4 份 `SDP-01` Schema 已于 `2026-12-29` 完成正式晋升（`48 份受锁契约` / `26 份 Schema`），并对桌面端 `Sanbao` 设立受严格 6 项机器断言保护的 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗口：

| 准入项 | 责任仓 | 硬性验收判据 | 当前状态 |
| :--- | :--- | :--- | :--- |
| **1. 决策签认与清单同步** | `Sage-Native-soul` | 正式签认 `SDP-01`、`7×7` 结算语义与 `M13` 遥测同意边界，同步更新 [CONSTITUTION.md](../../CONSTITUTION.md) 与 [constitution-manifest.json](../constitution-manifest.json)（`contract_epoch: "1.5"`、`pinned_contracts_count: 48`、`schemas_count: 26`） | 已完成（`2026-12-29`） |
| **2. 门禁 26/26 与跨仓对拍全绿** | `Sage-Native-soul` | `gate_data_substrate_contracts.py --self-test`（26/26、`EX-N01..09`、7 件名册锁）与 `check-contracts.mjs --self-test`（`48 pinned files verified` + `9/9 tamper probes intercepted`）全绿返回 `rc=0` | 已验证（`Epoch 1.5`） |
| **3. 契约迁入与锁升级** | `Sage-Native-soul` | 4 份 Schema 正式迁入 [docs/contracts/schemas/](../contracts/README.md)（`$id` 统一为 `urn:sage:contracts:data-substrate:*`、`contract_version: "1.5"`，原候选 Schema 子目录物理移除），重算 [contracts-pin.json](../contracts/contracts-pin.json) 至 `Epoch 1.5`（`48/48`），既有 `[0..43]` 44 份 `Epoch 1.4` 零字节改动 | 已晋升（`48/48`） |
| **4. 服务端账本与路由接线** | `Sage-2.0` | 落地 `Resolve-or-Collect`、PostgreSQL `StoreRun` `7×7` 状态机、24h 幂等窗、`Stage 3: sdp01_live_primary` 5/5 `L3_live_single` 主供血与 15 项资产上架，锁步消费 `Epoch 1.5 (48/48)` 并维持 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` | 生产主供血就绪 · 锁步 `48/48` |
| **5. 桌面端 `D-84` 子集过渡与异步演进** | `Sanbao` | 按 `D-84` 处于 **`EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`** 严格子集过渡窗（`[0..43]` 44 份契约元数据与磁盘 SHA-256 100% 相等、闭集差集严格为 4 份 `SDP-01` Schema，1 字节篡改即判红），零改动直享云端活水与 7 款制品；`M04/M05/M06-M13` 原生 UI 在 `DECOUPLED_CLIENT_TRACK` 异步演进 | `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` |
| **6. 三仓锁步门禁与回滚守卫** | 三仓联合 | 6 项跨仓校验脚本强制 `Sage-2.0`（`store`）对齐 `Epoch 1.5 (48/48)` 全集锁、仅对 `Sanbao`（`desktop`）开放 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 角色门控断言，保持 `SAGE_REQUIRE_CONTRACTS=1` 零跳过全绿 | 门禁已固化 |

### 5.4 本地复验命令

```bash
python3 scripts/gates/gate_data_substrate_contracts.py --self-test --verify-exchange-dir /tmp/sage-bridge-exchange-v4 --min-connectors 5 --min-knowledge-packs 2 --verify-downstream-consumers --json
```

---

## 7. Wave DL-7 跨仓实弹对撞历史快照（2026-12-27 晋升前基线）

独立数据底座供给侧已完成四道白银净化闸（`G1..G4`）与受控异步物化校验，产出 **`v4` 共 37 份交付文件**（含 `READY.json` 信标共 38 项磁盘条目；`sdk/sdp01_bridge_client.py` 39,038 B），一次性通过第 15 门禁（`11/11` 正例、`15/15` 负例、`exchange_self_test` `1/1` + `9/9`、`roster_verified: true`、`desensitization_hits: 0`）与 `store-payload` 净室预检及跨四仓只读核验：

| 交换资产簇 | 实核份数 | 核心覆盖与确定性边界断言 | 门禁与净室结论 |
| :--- | :--- | :--- | :--- |
| `Resolve-or-Collect` 与结算/重放/异步电文 | `8/8` | 核心 `request`、`200 fresh_lake_hit`、`202` 异步受理（`03`）、`completed_ok × settled_full`（`04`）、低样本（18 条 `<= 29`）`released_low_sample_zero_credit` 零扣（`05`）、`live_controlled` `202→200` 异步物化结算（32 条 `settled_full` `20 Cr`，`06`）、受控 `202` 工作流异步受理（`15`，`40 Cr`）与 `RG-01..07` `SliceReplayProof`（`16`，`decay_weight_str="1.000000"`、`merkle_verified: true`） | `resolve/` 合计 16/16 全绿（`0` 浮点金额、`live_charge_enabled: false`） |
| 8 条 Store 官方 Slug `WorkflowEvidenceBundleResponse` | `8/8` | 全覆盖 `content-review`、`storyboard`、`data-collect`、`ad-diagnosis`、`viral-remake`、`user-sentiment-analysis`、`voc-opportunity-insight`、`voc-nps-estimation`；`storyboard`/`viral-remake`（2/3 切片）锁 `transcript_grounded` + `visual_frames_abstained: true`，`actual_total_cost_cny="0.000000"` 严格 `<= max_budget_cny <= credits * 0.025` | `8/8` 官方 Slug 直通入包；`ST-009` 双层 Fail-Closed 拒止（Schema 剔除 + `422`） |
| 黄金五类标准数据集切片（`DR-01..06` + 湖切片） | `9/9` | 6 份合成夹具（`DR-01..06`）+ 3 份湖内物化切片（`LAKE-A01/B01/B02`），全量覆盖 `ReviewSlice`、`ViralContentSlice`、`CompetitorListingSlice`、`AdCreativeSignalSlice`、`TrendBenchmarkSlice`；青铜不出湖、零私有店铺 OAuth、`UntrustedEvidenceBlock` 隔离 | 9/9 齐备 · 脱敏扫描 `0` 命中 |
| `WR-L0` 入站观察信号信封 | `2/2` | `SIG-01_review_anomaly` 与 `SIG-02_viral_breakout`，硬锁 `WR-L0`、`inbox_track_4_signal`、`auto_create_matter_allowed: false` 与真人立项门槛 | 2/2 边界锁死通过 |
| 静脉复盘与有界权重回流电文 | `2/2` | `OFB-01`（`met` / `controlled-comparison` / 30d / `+0.12`）与 `OFB-02`（`missed` / `unattributable` / 21d / `-0.04`）；硬锁 `M06/M13`、主账本先写与 `D-54` 禁直写正式知识库 | 2/2 阈值与隐私门通过 |
| 只读扩展桶连接器（`扩展` / `.sagepack`） | `5/5` | `voc-review-radar`（`AGT-006`/`D06-11`/`K7` 75d）、`viral-content-benchmark`（`AGT-030`/`D06-06`/`K7` 75d）、`ad-creative-benchmark`（`AGT-023`/`D06-08`/`K7` 75d）、`competitor-listing-sentinel`（`AGT-030`/`D04-09`/`K6` 135d）、`category-trend-thermometer`（`AGT-006`/`D04-06`/`K5` 135d）；统一 `tool_service` + `svc-collector-v1` + `read_only` | `EXPECTED_SUPPLY_ROSTER` 锁定 + `store-payload` `0` 命中、`clean=true` |
| `M04` 基准知识包（`知识中心` / `.sagepack`） | `2/2` | `viral-mechanism-saturation-benchmark`（`AGT-030`/`D06-06`/`K6` 135d）与 `crossborder-voc-taxonomy-baseline`（`AGT-006`/`D06-06`/`K5` 135d）；统一 `knowledge_base` + `sage-pack-v1` + `read_only` | `EXPECTED_SUPPLY_ROSTER` 锁定 + `store-payload` `0` 命中、`clean=true` |
| 跨四仓零阻抗只读核验与受血 SDK | `1/1` | 2026-12-27 历史快照：核验 `sdk/sdp01_bridge_client.py` 交付在位（`39,038 B`）；当时 `--verify-downstream-consumers` 只读核验三仓 `44/44` `Epoch 1.4` `contracts-pin.json`（历史快照 SHA-256 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`）零漂移、8 官方 Slug 齐备与 6 桌面契约词全对齐 | `downstream_consumers.ok: true`、`ST-009` 拒止 `EXPLICIT_GAP_NOT_MOUNTABLE` |

### 7.1 跨云生产切流、Wave M-3 15 项全量上架与方案 B 收官除根实绩（2026-12-27 → 2026-12-29）

| 生产基线维 | 2026-12-27 `Stage 2` 影子基线 | 2026-12-28 `Stage 3` / 方案 B 与 2026-12-29 Wave M-3 生产实绩 | 安全与诚实边界 |
| :--- | :--- | :--- | :--- |
| **控制面与数据面版本** | `Sage-2.0` **`a2144145`** × `SDP-01` Alembic **`202612270071`** | `Sage-2.0` 经 **`8225efbb`** 切入 **`Stage 3: sdp01_live_primary`**、**`d72aec0b`** 激活首批 13 项资产、**`4b68e104`**（开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1`）完成 **15 项资产**上架，并在 Wave E-3A 升级至 **`cd5bb065`**（锁步 `Epoch 1.5 48/48`、`K7/K8=168h` / `K5/K6=720h` 鲜度分层、隔离 PG16 `22/22 PASS`、`30/31` 容器零重启）× Wave E-3B `SDP-01` 数据底座升级至 **`8c44d15e`**（4 份正式 Schema 同步、每日 `05:15 CST` 自动保鲜、`87/87` 容器零重启） | `Contract Epoch 1.5` 升锁 **48 份受锁契约 / 26 份 Schema**，既有 `[0..43]` 44/44 `Epoch 1.4` 零字节改动 |
| **5/5 真实 `L3` 共享黄金池** | 跨云黄金池缓存命中与 Merkle 重放验真 RTT `101–113 ms` | 从生产 PG16 物理 `498 MB` / `458,621` 行存量真矿提炼并扩容至纯净 **5/5 类 `L3_live_single`（1,306 块、`0` 条 `L2`）**：`ReviewSlice 290` / `TrendBenchmarkSlice 200` / `ViralContentSlice 458` / `CompetitorListingSlice 200` / `AdCreativeSignalSlice 158`（`is_synthetic=false`，零真实 ASIN，零 `DR-*` 伪造），上线 Tier-1 精确目标 → Tier-2 `shared_sanitized_catalog` 零费用基准池路由 | 青铜层永不出湖；硬锁 `seller_private_oauth_used=false` |
| **跨云实测与低样本复验** | 异步旁路影子验真（`fail-open`），单域 443 隧道未授权外网 `403` | `8/8` Store 工作流（`ST-001..008`）在生产默认路径跨云 `egress:3128` **100% 命中 `L3_live_single`（`HTTP 200 · 成本 0.000000 CNY`）**；`DR-06` 显式低样本（18 条 `<= 29`）在单流与 300Cr 多切片包中均精准触发 **`released_low_sample_zero_credit`** 零扣释放 | 保持默认 `lake_cache_only` 零外采费用保护，支持秒级回退 `Stage 1` |
| **货架上架与实扣隔离** | 公网 `/api/store/v1/catalog` 挂载 32 项（含 `ST-026..032` `preparing`） | 继 `2026-12-28`（`d72aec0b`）首批 13 项上架后，**`2026-12-29` Wave M-3（`Sage-2.0 4b68e104`）** 完成 `ST-002 / ST-005`（各 `300 Cr`、`price_placeholder=false`）三权五门翻牌，三权五门已上架商业资产升至 **`8/8` Store 工作流 + `7` 款 `ST-026..032` = `15` 项已上架**；公网 `/api/store/v1/catalog` 32 项实测分布 **`19 runnable / 7 preparing / 6 explicit_gap`**（`0` 敏感词泄漏），`ST-009` 永久 `explicit_gap` | Gunicorn 恒锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（零真钱实扣；仅代表云端 `M2` 准入，非 `M3/M4`） |
| **Wave B-1B 双 `L3` 除根（`1a23efb6`）** | 历史预热残存 `L2` 合成夹具存在遮蔽 `L3` 真矿与排序截断风险 | 在 `live_controlled` 下对 Tier-1 精确查询、Tier-2 共享目录及 `workflow_composer` 实施 **SQL + Python 双层排斥 `is_synthetic=true` / `dr_id IS NOT NULL` / `L2_fixture_local`**，改为 SQL 层级 `L4 > L3` + `captured_at DESC` 排序消除截断风险，并收紧预热校验失败跳过落盘；生产 PG16（`202612270071`）已清空合成残留，保持纯净 **5/5 `L3_live_single`**（`ReviewSlice 290` / `TrendBenchmarkSlice 200` / `ViralContentSlice 458` / `CompetitorListingSlice 200` / `AdCreativeSignalSlice 158`，`0` 条 `L2`） | `offline` 回归仍完整保留 `DR-01..17` 确定性回放；`live_controlled` 物理零合成夹具污染 |
| **Wave B-1A 跨云复验（`d72aec0b`）** | 待排除 `L2` 样本倒挂后执行无痕跨云端到端复验 | 默认 `Stage 3: sdp01_live_primary` 路径下无痕实测 **`ST-007 (voc-opportunity-insight)` 达成 `delivered`**（精准命中双 `L3_live_single`：`ReviewSlice 290` + `TrendBenchmarkSlice 200`，`estimated_cost_cny="0.000000"`，`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`） | 方案 A → 方案 C → 方案 B 闭环；零真钱实扣与零外采费用保护不变 |
| **Wave M-3 多切片激活（`4b68e104`）** | `ST-002 / ST-005` 处于声明式预览与占位价锁（`preparing`） | `2026-12-29` 开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1` 经三权五门正式翻牌：**`ST-002`（`storyboard`，`300 Cr`）** 命中双 `L3_live_single`（`ViralContentSlice` + `CompetitorListingSlice`）并强锁 `visual_frames_abstained` 守卫；**`ST-005`（`viral-remake`，`300 Cr`）** 命中三 `L3_live_single`（`ViralContentSlice` + `AdCreativeSignalSlice` + `ReviewSlice`）并通过 `DR-06` 300Cr 低样本零扣穿透复验 `released_low_sample_zero_credit` | `8/8` 工作流全线 `listed / runnable`；`ST-009` 永久 `explicit_gap`；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` |
| **Wave E-3A 鲜度防悬崖（`cd5bb065`）** | 统一 24h 短窗跨日易触发鲜度悬崖与冷采回退风险 | `Sage-2.0` **`cd5bb065`** 锁步对齐 **`Epoch 1.5 (48/48)`**（隔离 PG16 `22/22 PASS`，`30/31` 容器零重启），按知识层级上线鲜度窗口分层防悬崖（**`K7/K8 = 168h`**、**`K5/K6 = 720h`**）；默认无参跨云实测 **`ST-001 / ST-002 / ST-005 / ST-007`** 全部 **`L3_live_single`** 零成本命中 | 严守 `K5–K8` 半衰期边界与 `LIVE_CHARGE=False`，根治 24h 鲜度悬崖且零外采费用新增 |
| **Wave E-3B 每日三段保鲜（`8c44d15e`）** | 生产黄金池依赖人工预热，缺乏定时三段门禁保鲜 | `SDP-01` 数据底座 **`8c44d15e`** 将 5 处 Schema 路径全切 `docs/contracts/schemas/`（`SAGE_REQUIRE_CONTRACTS=1` `0 skipped`），生产同步 4 份正式 Schema（SHA-256 100% 一致）、部署每日 **`05:15 CST`** 三段门禁（Pass 0 契约与环境预检 → Pass 1 `G1..G4` 净化刷新 → Pass 2 零 `L2` 残行与哈希终验）自动保鲜 Cron 与 Logrotate（`87/87` 容器零重启），实跑刷新 5/5 **`GDS-20261229-*`**（`0` 条 `L2` 残行） | Pass 0/1/2 任一非零即失败闭合中止覆盖；青铜不出湖、零真实 ASIN、零私有店铺 OAuth |

> **阶段边界诚实声明**：截至 **`2026-12-29`**，已达成 **`Stage 3: sdp01_live_primary`** 纯净 **5/5 真实 `L3_live_single`**（1,306 块、`0` 条 `L2`，数据面 **`8c44d15e`**，每日 `05:15 CST` 三段门禁 Pass 0/1/2 自动保鲜刷新 `5/5 GDS-20261229-*`）生产主供血、`ST-001/002/005/007` 默认无参跨云 `L3_live_single` 零成本命中、`K7/K8 = 168h` 与 `K5/K6 = 720h` 鲜度分层防悬崖、`ST-007` 双 `L3` **`delivered`**、`ST-002` 双 `L3` + `visual_frames_abstained` 守卫、`ST-005` 三 `L3` + `DR-06` 300Cr 低样本 `released_low_sample_zero_credit` 零扣穿透复验、**`8/8` Store 工作流 + `7` 款 `ST-026..032` = `15` 项已上架**（控制面 **`Sage-2.0 cd5bb065`**、`STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1`，公网 `/api/store/v1/catalog` 32 项 **`19 runnable / 7 preparing / 6 explicit_gap`**）三权五门生产实绩，以及灵魂仓 **`Contract Epoch 1.5` 正式升锁（48 份受锁契约 / 26 份 Schema，既有 `[0..43]` 44 份 `Epoch 1.4` 受锁契约零字节改动）**：`Sage-2.0`（`Store`）锁步对齐 `Epoch 1.5 (48/48)`，桌面端 `Sanbao` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集过渡窗（北向零改动直享云端活水与 7 款制品，`M04/M05/M06-M13` 原生 UI 在 `DECOUPLED_CLIENT_TRACK` 异步演进）。全链路仍硬锁 `live_charge_enabled: false` / `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`、`ST-009` 永久 `explicit_gap`、`WR-L2..L4` 外部写穿透关闭，**绝不构成真钱实扣或企业 `M3/M4` 已胜任证据**。
