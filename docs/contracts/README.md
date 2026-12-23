---
title: 跨产品契约之家
doc_type: api
module: integration
topic: cross-product-contracts
status: stable
created: 2026-12-18
updated: 2026-12-21
owner: self
source: human+ai
---

# 跨产品契约之家

[D-68](../architecture/sage-decisions-native-agenticos-stable.md#d-68) 与 [D-87](../decisions/D-87-constitution-unification.md) 裁定：`Sage.app`（`Sanbao`）、`Sage Store`（`Sage-2.0`）与灵魂仓（`Sage-Native-soul`）之间的跨产品机器契约，唯一真源在本目录。当前契约纪元：**`Epoch v1.3`**（`sage-contracts-pin-v1.1`）。散文标准、ADR 与产品仓实现代码仅作背景或消费端实现；发生冲突时一律以本目录的 JSON Schema、注册表、规则集、目录基线与黄金测试夹具为准。

本目录只冻结跨端接口形状、状态机枚举、身份与账务上下文策略、确定性核算 I/O、卖家脱敏规则、商业定价与兼容矩阵、五段机器追溯总账及全域错误码闭表，不构成生产运行证据，也不授予修改下游产品源码、生产发布或执行真实外部经营动作的权限。

## 文件清单（36 份受锁契约文件 + 契约锁清单）

| 文件 | 类型 | 内容与决策锚点 | 状态 |
|---|---|---|---|
| `sage-store-registration-access-v1.schema.json` | Schema | 注册/能力/方案发布/访问计划/回执/校验错误 6 类逻辑记录（JSON Schema 2020-12，`schema_version: "1.0"`），内建与线协议同源的 `WirePlanProjection` / `WireReceiptProjection`、5 类 `SanbaoBucket` 与 `SeatId` 正则 | stable，v1 |
| `sage-store-registration-access-v1.examples.json` | Fixture | 80 个合成用例、22 条基础记录，覆盖结构负例（23）与显式语义负例（35） | stable，v1 |
| `sage-store-registration-access-v1.validation.json` | Validation | 80 例逐条校验结果与覆盖边界说明；不含真实接入或生产签名运行证据 | stable，v1 |
| `sage-desktop-bearer-v1.schema.json` | Schema | `/api/desktop/*` 13 个读资源（含 `store-accounts` 引导枚举）、14 个动作、3 个 scope、4 类显式账务上下文策略（`account_context_policy`）与 96 个拒绝码闭表（含 `400 ACCOUNT_CONTEXT_REQUIRED`、`429 PROVISIONING_RATE_LIMITED`、`403 ACCOUNT_MISMATCH`）；对应 D-68/D-69/D-70/D-71/D-85/D-86 #24 | stable，v1.2 |
| `fixtures/desktop-bearer/contract.fixtures.json` | Fixture | 共享合成 fixture：请求/动作语法、拒绝信封、`matter_ref_cases` 短码正则与 `account_context_cases` 账务头失败闭合向量 | stable，v1.2 |
| `sage-matter-event-replay-v1.schema.json` | Schema | 双层事件导出与重放契约：保留本机 15 类核心 `BusinessMatterEvent` 向后兼容，扩展事项 9 态、工单 8 阶段、9 类治理/独立复核/风险承接/补偿回退/结算对账/即时撤权事件与 `RG-01～RG-07` 七大回放门禁（`$defs.GateReplayBundle`）及 `RT-01～RT-05` 运行时接入门禁 | stable，v1.2 |
| `fixtures/matter-event-replay/contract.fixtures.json` | Fixture | 3 个合法 `MatterExport`（含 15 核心事件全覆盖流）、14 个变异结构负例、9 个 `matter_ref` 用例，以及 `rg_gate_bundles`（`RG-01～RG-07` 7 条正向黄金事件流 + 7 条语义阻断负例）与 `rt_gate_bundles`（`RT-01～RT-05` 5 项运行时接入门禁） | stable，v1.2 |
| `sage-access-plan-v1.schema.json` | Schema | 逻辑与线协议合一的 `AccessPlan` 契约：签名信封 `sage.store.access_plan_envelope.v1` 包裹唯一逻辑载荷 `sage.store.access_plan.v1`、5 类桌面归口 `SanbaoBucket`、不可变 `SeatId` 正则、可挂载语义接口标识（禁 `gap-*-v1`）、`ArtifactDelivery` 描述符与 22 个拒绝码；对应 D-73/D-74/D-86 #10-#11 | stable，v1 |
| `fixtures/access-plan/contract.fixtures.json` | Fixture | `AccessPlan` 3 个合法拉取响应（含 `issued`、`claimed_pending` 与含 5 桶映射/席位/交付描述符的 `partial_blocked` 黄金快照）与 15 个变异负例 | stable，v1 |
| `sage-access-receipt-v1.schema.json` | Schema | `AccessReceipt` 上报与响应契约：幂等键、分项四态（`succeeded \| failed \| pending \| unknown`）、整单聚合态（必选未全绿强制锁 `partial_blocked`）、`retain_safe_components` 及 23 个拒绝码（含 `PLAN_SNAPSHOT_MISMATCH`、`PLAN_ALREADY_FINALIZED`、`access-plan-partial-blocked`） | stable，v1 |
| `fixtures/access-receipt/contract.fixtures.json` | Fixture | `AccessReceipt` 3 个合法请求（含全绿、全败与保留安全组件锁 `partial_blocked` + 扩展重启 `pending`）、2 个合法响应、8 个非法请求变异（含谎报 `staged` 拦截）与 3 个非法响应变异 | stable，v1 |
| `sage-deterministic-calculators-v1.schema.json` | Schema | 四大跨境确定性核算器契约（`gross_margin_breakeven_roas`、`first_leg_dimensional_freight`、`listing_compliance_threshold`、`tiered_1688_procurement_quote`）：显式币种/单位、精确十进制字符串或最小货币整数（禁二进制浮点）、公式版本戳与 `PASS \| FAIL \| INDETERMINATE_MISSING_INPUT` 三态裁决 | stable，v1.2 |
| `fixtures/deterministic-calculators/contract.fixtures.json` | Fixture | 四大核算器 7 个黄金正向测试向量（经 `decimal.Decimal` 精确验算，含缺依据弃权样例）与 7 个负向拦截向量（浮点精度违规、缺币种/单位、缺输入编造估算值、开启 LLM 心算等） | stable，v1.2 |
| `sage-d04-05-seller-sanitization-v1.schema.json` | Schema | `D04-05` 卖家视角禁用内部标识符机器规则集 Schema | stable，v1.2 |
| `sage-d04-05-seller-sanitization-v1.json` | Ruleset | 24 条扩展禁词正则闭表（含 `ST-01..06`、`D01..D10`、`SCN-`、`BVS-`、`CVS-`、`K0-K8`、`WP-`、`OperatingScope`、`AGT-\d+`、`MGT-\d+`、`DUTY-`、`P-\d+`、`UD-\d+`、`GAP-\d+`、`SV-Agent/AD Agent/AD-Growth`、`paper_to_skills`、`BOS/SRC-015/众智之门`、真实 ASIN `\bB0[A-Z0-9]{8}\b`）及 5 正 + 24 反测试样本 | stable，v1.2 |
| `bindings/capability-binding.v1.json` | Binding | 首链最小绑定集：AGT-006/023/030 9 槽、6 个可运行工作流、受控上传通道与 Shopify 只读连接，绑定不可变 `seat_id` 与 5 类归口桶 | stable，v1 |
| `bindings/seat-bindings.v1.json` | Binding | 首链席位绑定与三大冷启动行业包（`[5, 5, 6]` 核心必选 `all` + 阶段二 `optional` 席位）权威清单；锁定 `seat_id` 为唯一跨仓连接主键，`store_seat_ref` 标注为内部弃用兼容桥接键 | stable，v1 |
| `desktop-identity-provisioning-v1.md` | Prose | 桌面首登静默建档与身份/租户/账号合并契约（`contract_version: "1.0"`）；对应 D-69/D-70/D-86 #6-#7 | stable，v1 |
| `registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json` | Schema | `UD-29 / purchase-2026-12` 商业目录、单位经济与五开关拆耦 Schema（`Epoch v1.2`） | stable，v1.2 |
| `registries/sage-commercial-catalog-purchase-2026-12.v1.json` | Registry | 冻结 5 档 SaaS 套餐 + 4 档点数包、汇率 `7.30`、成本红线 `<= ¥0.025`、退款锁与 `decoupled_switches` 五开关键名冻结（权威映射见 D-87.3）与运行时配置模板 | stable，v1.2 |
| `registries/sage-compatibility-matrix-v1.schema.json` | Schema | 三仓版本兼容矩阵、可挂载引擎接口白名单与 90 天过渡时钟 Schema | stable，v1.3 |
| `registries/sage-compatibility-matrix-v1.json` | Registry | `Epoch 1.3` 最低桌面版本 `0.2.11`、14 个可挂载引擎接口白名单及 90 天过渡截止日（`TR-*`） | stable，v1.3 |
| `registries/sage-error-codes-v1.json` | Registry | 全域错误码闭表（131 码，合并桌面 Bearer、AccessPlan/Receipt、Replay、核算器与治理溢出码） | stable，v1.3 |
| `schemas/sage-identity-provisioning-v1.schema.json` | Schema | `D-69` 桌面首登静默建档与防滥用限流机器 Schema（IP 3/h·10/d、设备 2/d、已绑定稳态读豁免） | stable，v1.2 |
| `fixtures/identity-provisioning/contract.fixtures.json` | Fixture | `D-69` 静默建档 4 正 + 2 反黄金测试夹具（含 F5 已绑定稳态读豁免与 429 `Retry-After`） | stable，v1.2 |
| `schemas/sage-bindings-v1.schema.json` | Schema | 校验 `capability-binding.v1.json` 与 `seat-bindings.v1.json` 的 Draft 2020-12 Schema | stable，v1.2 |
| `schemas/capability-trace-manifest-v1.schema.json` | Schema | 五段机器追溯总账 Schema（108 项能力 × 契约 × 双仓模块 × 证据态） | stable，v1.3 |
| `bindings/capability-trace-manifest.v1.json` | Binding | 108 项原子能力五段机器追溯真源，由 `scripts/check-trace-chain.mjs` 双向验真 | stable，v1.3 |
| `bindings/capability-binding.v2.json` | Binding | 六类扩展资产（skill / knowledge_base / workbench / extension_package）机读绑定通道，清除 `n/a` 占位 | stable，v2.0 |
| `schemas/sage-operating-scope-v1.schema.json` | Schema | 六维经营范围元组 `OperatingScope` 机器 Schema（禁真实 ASIN） | stable，v1.3 |
| `schemas/sage-acceptance-ledger-v1.schema.json` | Schema | 端到端场景验收台账 Schema（区分自动沙盒验证态与真人独立验收签认态） | stable，v1.3 |
| `schemas/sage-governance-signoff-v1.schema.json` | Schema | `ORV-*` 三权五门官方评审单与 `DR-01..17` 合成测试数据集 Schema | stable，v1.3 |
| `catalogs/experts-53.v1.json` | Catalog | 3+50（53 席）行业标准专家机读名录 | stable，v1.3 |
| `catalogs/duty-slots.v1.json` | Catalog | 首链 9 槽、D-59 确认槽与 MGT P0 9 补证槽机读清单 | stable，v1.3 |
| `catalogs/seller-taxonomy-117.v1.json` | Catalog | 10 类卖家经营目录 × 13 条价值流 × 3 套冷启动包机读真源 | stable，v1.3 |
| `catalogs/work-packages-138.v1.json` | Catalog | 首批 18 工作包非空依赖图（解决 `GAP-19`）与 138 包总览 | stable，v1.3 |
| `contracts-pin.json` | Pin | 全部 36 份契约文件的版本、`schema_ref` 与精确 SHA-256 锁清单（`sage-contracts-pin-v1.1` / `Epoch 1.3`）；`Sage` 与 `Sage-2.0` 仓根各持一份同步 pin | stable，清单 |

可执行校验器：`scripts/check-contracts.mjs`（模块化编排于 `scripts/contracts/*.mjs`，支持 `--self-test` 内存篡改反向自测）与 `scripts/dev/dev-check.sh`。接口 owner：Sage 侧周健、Store 侧平台接口主责（依 `D-87.4` 与独立验收人李梁严格拆离，见 [raci-roster.yaml](../governance/raci-roster.yaml)）。

## 版本与向后兼容承诺

- 文件名中的 `v1` 是主版本。已发布的 `v1` / `v1.1` 文件仅采用**「保留既有文件名与必填形状 + 原位修补冲突枚举 + 加法扩展可选字段/新分组/新契约文件」**策略；破坏性变更必须另立 `v2`。
- `SchemaVersion.const`（`"1.0"`）与 `contract_version` 是消费端版本锚点；两端 consumer test 显式校验所 pin 的版本与 `contracts-pin.json` SHA-256，严禁浮动读取未锁版本。
- **两级版本层级区分**：文件级 `contract_version` / `SchemaVersion`（如 `1.0` / `1.2` / `1.3` / `2.0`）描述单份 Schema 形状版本，`contracts-pin.json` 的 `contract_epoch`（现行 `1.3`）标识三仓共同锁定的纪元基线；二者不可混写。

## 下游双仓（`Sage-2.0` & `Sanbao`）契约锁同步迁移指南

本次 Stage 3 升级严格遵循**既有消费单测零破坏（Zero-Breakage）**设计，下游活跃契约分支同步 `contracts-pin.json` 后的精确对齐点如下：

### 1. `contracts-pin.json` 清单历史迁移沿革（14 → 18 → 36 份受锁文件；2026-12-18 Stage 3 历史迁移记录）

> **历史迁移与现行基线说明**：本小节保留 2026-12-18 Stage 3（Epoch v1.1）从 14 份扩至 18 份的历史迁移记录；其后 Epoch v1.2 与 Epoch v1.3 继续加法扩展至现行 **36 份**受锁契约（见上方文件清单与 `contracts-pin.json` `contract_epoch: 1.3`）。全仓统一以现行 36 份与 `Epoch v1.3` 为基线。

- **既有 14 份路径 100% 保留**：
  - 未改动哈希（2 份）：`sage-store-registration-access-v1.examples.json`、`sage-store-registration-access-v1.validation.json`。
  - 原位加法增强并更新 SHA-256（12 份）：`sage-store-registration-access-v1.schema.json`、`sage-desktop-bearer-v1.schema.json`、`fixtures/desktop-bearer/contract.fixtures.json`、`sage-matter-event-replay-v1.schema.json`、`fixtures/matter-event-replay/contract.fixtures.json`、`sage-access-plan-v1.schema.json`、`fixtures/access-plan/contract.fixtures.json`、`sage-access-receipt-v1.schema.json`、`fixtures/access-receipt/contract.fixtures.json`、`bindings/capability-binding.v1.json`、`bindings/seat-bindings.v1.json`、`desktop-identity-provisioning-v1.md`。
- **新增受锁契约文件（4 份）**：
  - `docs/contracts/sage-deterministic-calculators-v1.schema.json`（`1.0`）
  - `docs/contracts/fixtures/deterministic-calculators/contract.fixtures.json`（`1.0`）
  - `docs/contracts/sage-d04-05-seller-sanitization-v1.schema.json`（`1.0`）
  - `docs/contracts/sage-d04-05-seller-sanitization-v1.json`（`1.0`）

### 2. `Sage-2.0`（`feat/contracts-matter-replay-tests:backend/desktop_contract_tests.py`）兼容性与增量接入点

- **既有断言 100% 零破坏兼容**：
  - `DesktopBearerContractTests`（历史迁移记录；现行 Epoch v1.3 下实测 Bearer `contract_version` 为 `"1.2"`）：`contract_version` 保持 `"1.1"`（Stage 3 历史）；新增读端点 `store-accounts` 对应已上线的 `/api/desktop/store/accounts`，在 Django `resolve()` 中直接命中 `desktop_store.store_api`；新增 `refusal_envelopes`（`ACCOUNT_CONTEXT_REQUIRED`、`PROVISIONING_RATE_LIMITED`、`ACCOUNT_MISMATCH`）完全符合 `classify()` 信封断言。
  - `AccessPlanContractTests` & `AccessReceiptContractTests`：`PlanState`、`PlanKind`、`ReceiptOverallState`、`ItemState` 枚举集合与 `StoreAccessPlan` / `StoreAccessReceipt` 模型 choices 保持精确相等；新增 `pull-partial-blocked` 携带精确 Canonical JSON `payload_sha256`。
  - `FirstChainBindingContractTests`：`seat-bindings.v1.json` 保留 `seats` 首链 3 席与 `store_seat_ref` 内部兼容桥接字段，新增顶层 `cold_start_bundles` 不影响既有 9 槽与目录顺序断言。
- **Wave 2 代码实现增量待办**：① 更新仓根 `contracts-pin.json`；② 按 `D-69 / D-70` 在 `desktop_auth.py` 与 `desktop_billing.py` 落地 `429 PROVISIONING_RATE_LIMITED` 与 `400 ACCOUNT_CONTEXT_REQUIRED`（消除 `transitional_personal_fallback`）；③ 在 `store_v2_serializers.py` 直接读取 `sage-d04-05-seller-sanitization-v1.json` 执行卖家公开响应剥离。

### 3. `Sanbao`（`feat/contracts-d86-access-plan-tests` & `feat/contracts-matter-replay-tests`）兼容性与增量接入点

- **既有断言 100% 零破坏兼容**：
  - `desktop-bearer-contract.spec.ts`：`store-accounts` 读样例标记 `"grammar": "desktop-bearer"`，自动跳过本地 `cloud-commerce` URLSearchParams 语法器同时满足 `coveredRead` 全端点覆盖断言。
  - `access-plan-contract.spec.ts`：`pull-partial-blocked` 的 `expires_at`（`2026-12-19T08:10:00Z`）晚于测试基准时间 `2026-12-18T08:30:00Z`，`payload_sha256` 与 `canonicalJson(payload)` 字节级一致，分项 `sanbao_bucket` 兼容现行 `ITEM_BUCKETS`，`verifyAndParsePulledAccessPlan`、`validateAccessReceiptReportRequest` 与 `parseDesktopAccessReceiptReportResponse` 全部原样通过。
  - `matter-event-replay-contract.spec.ts`：顶层 `event_types` 保持本机 15 类 `BusinessMatterEvent` 精确集合不变，新增的双层 9 治理事件与 `RG-01～RG-07` 黄金流通过 `governance_event_types`、`$defs.GateReplayBundle` 与 `rg_gate_bundles` 加法承载。
- **Wave 2 代码实现增量待办**：① 更新仓根 `contracts-pin.json`；② 若后续引入直挂 `自动化` 桶的独立计划项，将 `desktop-store-access-plan.ts` 的 `ITEM_BUCKETS` 同步扩为 5 桶；③ 在桌面回放门禁与技能核算器执行器中接入 `rg_gate_bundles`、四大确定性核算器契约及 `sage-d04-05-seller-sanitization-v1.json`。

## 108 项能力三套证据态口径维度消歧（SOUL-24）

| 统计维度 | 来源真源 | 分布 | 定义与使用边界 |
| :--- | :--- | :--- | :--- |
| 六仓供给盘点态 | [六仓 MECE 审计报告](../architecture/sage-audit-six-repo-mece-capabilities-stable.md) §1.1/§5.3 | `IMPL-GATE` 8 / `IMPL-PART` 27 / `SPEC-ONLY` 6 / `DESIGN` 39 / `GAP` 28 = 108（6 级定义中 `METHOD` 实为 0） | 规划盘点口径；优先级 `P0 69 / P1 36 / P2 3` |
| CTM `trace_status` | `bindings/capability-trace-manifest.v1.json`（受锁） | `gap` 97 / `partial` 8 / `planned_wave4` 3 = 108 | 五段机器追溯链覆盖状态 |
| CTM `evidence_status` | 同上（由 `scripts/check-trace-chain.mjs` 机械映射） | `SPEC-ONLY` 99 / `IMPL-PART` 8 / `GAP` 1 = 108 | 由 `trace_status` 派生（`wired→IMPL-FULL`、`partial→IMPL-PART`、`gap→SPEC-ONLY/GAP`、`planned_wave4→SPEC-ONLY`）；禁止与六仓供给盘点态跨表相减或混比 |

## 校验命令

```bash
node scripts/check-contracts.mjs
node scripts/check-contracts.mjs --self-test
bash scripts/dev/dev-check.sh
```

退出码 `0` 表示全部 Schema、正反黄金夹具、十进制核算公式、卖家脱敏规则、`contracts-pin.json` SHA-256 锁、内部链接及 `--self-test` 反向篡改拦截全部通过。
