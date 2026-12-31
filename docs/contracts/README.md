---
title: 跨产品契约之家
doc_type: api
module: integration
topic: cross-product-contracts
status: stable
created: 2026-12-18
updated: 2026-12-31
owner: self
source: human+ai
---

# 跨产品契约之家

[D-68](../architecture/sage-decisions-native-agenticos-stable.md#d-68)、[D-69.1](../architecture/sage-decisions-native-agenticos-stable.md#d-69-1)、[D-84](../architecture/sage-decisions-native-agenticos-stable.md#d-84)、[D-87](../decisions/D-87-constitution-unification.md) 与 [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) 裁定：`Sage.app`（`Sanbao`）、`Sage Store`（`Sage-2.0`）与灵魂仓（`Sage-Native-soul`）之间的跨产品机器契约，唯一真源在本目录。当前契约纪元：**`Epoch v1.6`**（`sage-contracts-pin-v1.1`，**51 份**受锁文件，含 **27 份 Schema**，`contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`；既有 `[0..47]` 48 份受锁契约保持 0 字节改动，`Sage-2.0` 经 `EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51)` 平滑切换至 `51/51` 全集消费，桌面端 `Sanbao` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容过渡窗）。散文标准、ADR 与产品仓实现代码仅作背景或消费端实现；发生冲突时一律以本目录的 JSON Schema、注册表、规则集、目录基线与黄金测试夹具为准。

本目录只冻结跨端接口形状、状态机枚举、身份与账务上下文策略、确定性核算 I/O、卖家脱敏规则、商业定价与兼容矩阵、五段机器追溯总账及全域错误码闭表，不构成生产运行证据，也不授予修改下游产品源码、生产发布或执行真实外部经营动作的权限。

## 文件清单（51 份受锁契约文件 + 契约锁清单）

| 文件 | 类型 | 内容与决策锚点 | 状态 |
|---|---|---|---|
| `sage-store-registration-access-v1.schema.json` | Schema | 注册/能力/方案发布/访问计划/回执/校验错误 6 类逻辑记录（JSON Schema 2020-12，`schema_version: "1.0"`），内建与线协议同源的 `WirePlanProjection` / `WireReceiptProjection`、5 类 `SanbaoBucket` 与 `SeatId` 正则 | stable, v1 |
| `sage-store-registration-access-v1.examples.json` | Fixture | 80 个合成用例、22 条基础记录，覆盖结构负例（23）与显式语义负例（35） | stable, v1 |
| `sage-store-registration-access-v1.validation.json` | Validation | 80 例逐条校验结果与覆盖边界说明；不含真实接入或生产签名运行证据 | stable, v1 |
| `sage-desktop-bearer-v1.schema.json` | Schema | `/api/desktop/*` 13 个读资源（含 `store-accounts` 引导枚举）、14 个动作、3 个 scope、4 类显式账务上下文策略（`account_context_policy`）与 96 个拒绝码闭表（含 `400 ACCOUNT_CONTEXT_REQUIRED`、`429 PROVISIONING_RATE_LIMITED`、`403 ACCOUNT_MISMATCH`）；Epoch 1.4 补齐显式 `properties` 白名单、`additionalProperties: false`（`implementation` 4 键、`ErrorEnvelope.error` 含可选 `field / reason_code / reason`）、`OFFICIAL_REVIEW_PUBLISH_REQUIRED` 标 `code_class: governance_gate` / `semantic_class: governance_gate_block`，并校正 `source_of_truth` 历史注记；对应 D-68/D-69/D-70/D-71/D-85/D-86 #24/D-88 | stable, v1.2 |
| `fixtures/desktop-bearer/contract.fixtures.json` | Fixture | 共享合成 fixture：请求/动作语法、拒绝信封、`matter_ref_cases` 短码正则与 `account_context_cases` 账务头失败闭合向量 | stable, v1.2 |
| `sage-matter-event-replay-v1.schema.json` | Schema | 双层事件导出与重放契约：保留本机 15 类核心 `BusinessMatterEvent` 向后兼容，扩展事项 9 态、工单 8 阶段、9 类治理/独立复核/风险承接/补偿回退/结算对账/即时撤权事件与 `RG-01～RG-07` 七大回放门禁（`$defs.GateReplayBundle`）及 `RT-01～RT-05` 运行时接入门禁；事件 `payload` 显式保持开放自由对象（SOUL-20） | stable, v1.2 |
| `fixtures/matter-event-replay/contract.fixtures.json` | Fixture | 3 个合法 `MatterExport`（含 15 核心事件全覆盖流）、14 个变异结构负例、9 个 `matter_ref` 用例，以及 `rg_gate_bundles`（`RG-01～RG-07` 7 条正向黄金事件流 + 7 条语义阻断负例）与 `rt_gate_bundles`（`RT-01～RT-05` 5 项运行时接入门禁） | stable, v1.2 |
| `sage-access-plan-v1.schema.json` | Schema | 逻辑与线协议合一的 `AccessPlan` 契约：签名信封 `sage.store.access_plan_envelope.v1` 包裹唯一逻辑载荷 `sage.store.access_plan.v1`、5 类归口 `SanbaoBucket`、不可变 `SeatId` 正则、可挂载语义接口标识（禁 `gap-*-v1`）、`ArtifactDelivery` 与 23 个拒绝码；Epoch 1.4 补齐 `$defs.StoreExecutionScope`（禁 `account_label` / 9 渠道 / 732 天）、`overallState` 5 态转移表、第 5 桶 `automation_slot`、唯一 `wire_payload_sha256`（禁剥离 `seat_id` 重签双哈希）、`422 REQUIRED_DEPENDENCY_UNAVAILABLE` 与 `409 OFFICIAL_REVIEW_PUBLISH_REQUIRED` 口径；对应 D-73/D-74/D-86 #10-#11/D-88 | stable, v1.4 |
| `fixtures/access-plan/contract.fixtures.json` | Fixture | `AccessPlan` 3 个合法拉取响应（含 `issued`、`claimed_pending` 与含 5 桶映射/席位/交付描述符的 `partial_blocked` 黄金快照）与 15 个变异负例；Epoch 1.4 迁至 `StoreExecutionScope` 六维范围 | stable, v1.4 |
| `sage-access-receipt-v1.schema.json` | Schema | `AccessReceipt` 上报与响应契约：幂等键、分项四态（`succeeded \| failed \| pending \| unknown`）、整单 5 态转移表（必选未全绿强制锁 `partial_blocked`）、`retain_safe_components`、`host_key_id / host_signature` 4 态验证与 24 个拒绝码（含 `PLAN_SNAPSHOT_MISMATCH`、`PLAN_ALREADY_FINALIZED`、`access-plan-partial-blocked`、`OFFICIAL_REVIEW_PUBLISH_REQUIRED`）；`plan_sha256` 必须等于含 `seat_id` 的唯一锁定 wire digest | stable, v1.4 |
| `fixtures/access-receipt/contract.fixtures.json` | Fixture | `AccessReceipt` 3 个合法请求（含全绿、全败与保留安全组件锁 `partial_blocked` + 扩展重启 `pending`）、2 个合法响应、8 个非法请求变异（含谎报 `staged` 拦截）与 3 个非法响应变异；含 `host_key_id` 与验证态样例 | stable, v1.4 |
| `sage-deterministic-calculators-v1.schema.json` | Schema | 四大跨境确定性核算器契约（`gross_margin_breakeven_roas`、`first_leg_dimensional_freight`、`listing_compliance_threshold`、`tiered_1688_procurement_quote`）：显式币种/单位、精确十进制字符串或最小货币整数（禁二进制浮点）、公式版本戳与 `PASS \| FAIL \| INDETERMINATE_MISSING_INPUT` 三态裁决 | stable, v1.2 |
| `fixtures/deterministic-calculators/contract.fixtures.json` | Fixture | 四大核算器 7 个黄金正向测试向量（经 `decimal.Decimal` 精确验算，含缺依据弃权样例）与 7 个负向拦截向量（浮点精度违规、缺币种/单位、缺输入编造估算值、开启 LLM 心算等） | stable, v1.2 |
| `sage-d04-05-seller-sanitization-v1.schema.json` | Schema | `D04-05` 卖家视角禁用内部标识符机器规则集 Schema；Epoch 1.4 将 `severity` 加入 `SanitizationRule.required`，`rules.minItems: 24`、`clean_samples.minItems: 15`、`blocked_samples.minItems: 24` | stable, v1.4 |
| `sage-d04-05-seller-sanitization-v1.json` | Ruleset | 24 条扩展禁词正则闭表（含 `ST-01..06`、`D01..D10`、`SCN-`、`BVS-`、`CVS-`、`K0-K8`、`WP-`、`OperatingScope`、`AGT-\d+`、`MGT-\d+`、`DUTY-`、`P-\d+`、`UD-\d+`、`GAP-\d+`、`SV-Agent/AD Agent/AD-Growth`、`paper_to_skills`、`BOS/SRC-015/众智之门`、真实 ASIN `\bB0[A-Z0-9]{8}\b`）；#1..#23 显式 `severity: hard_block`、#24 `UI_WARNING` 类 `ui_warning`，以及 15 条正当清洁样本 + 24 条阻断样本 | stable, v1.4 |
| `bindings/capability-binding.v1.json` | Binding | 首链最小绑定集：AGT-006/023/030 9 槽、6 个可运行工作流、受控上传通道与 Shopify 只读连接，绑定不可变 `seat_id` 与 5 类归口桶 | stable, v1 |
| `bindings/seat-bindings.v1.json` | Binding | 首链席位绑定与三大冷启动行业包（`[5, 5, 6]` 核心必选 `all` + 阶段二 `optional` 席位）权威清单；锁定 `seat_id` 为唯一跨仓连接主键，保留 `store_seat_ref` 内部弃用桥接键与字符串 `store_seat_ref_policy`，新增 `deprecated_sunset_date: "2027-03-21"`（SOUL-21 / D-88.5） | stable, v1 |
| `desktop-identity-provisioning-v1.md` | Prose | 桌面首登静默建档与身份/租户/账号合并契约；Epoch 1.4 升级 email-only 静默建号、标准 OIDC `phone_number_verified` + `+` E.164 辅助键、手机单轨 `403 desktop-account-not-linked`、注销前永久 `account_deleted` 墓碑与 `401 desktop-token-revoked` + `reason: "account_deleted"`；对应 D-69/D-70/D-86 #6-#7/D-88.3 | stable, v1.4 |
| `registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json` | Schema | `UD-29 / purchase-2026-12` 商业目录、单位经济与五开关拆耦 Schema（Epoch 1.4 含 `sellable_sku_count`、`custom_offline_plan_count`、`sku_expansion_formula` 与安全封闭属性） | stable, v1.4 |
| `registries/sage-commercial-catalog-purchase-2026-12.v1.json` | Registry | 冻结 5 档 SaaS 套餐 + 4 档点数包、`sellable_sku_count: 12`、`custom_offline_plan_count: 1`、`sku_expansion_formula`、汇率 `7.30`、成本红线 `<= ¥0.025`、退款锁与 `decoupled_switches` 五开关键名冻结（权威映射见 D-87.3）与 8 键运行时配置模板 | stable, v1.4 |
| `registries/sage-compatibility-matrix-v1.schema.json` | Schema | 三仓版本兼容矩阵、可挂载引擎接口白名单、兼容窗口与过渡时钟 Schema（Epoch 1.4） | stable, v1.4 |
| `registries/sage-compatibility-matrix-v1.json` | Registry | `Epoch 1.4` 最低桌面版本 `0.2.11` 与 `MIN_CONTRACT_EPOCH=1.1`（维持至 `2027-01-31` `TR-EPOCH14-MIN-VERSION-WINDOW`）、14 个可挂载引擎接口白名单、治理写 scope 旧回退 `2027-03-21` 日落（`TR-D71-GOV-WRITE-SCOPE`） | stable, v1.4 |
| `registries/sage-error-codes-v1.schema.json` | Schema | 全域错误码注册表 Schema：强制 131 条 HTTP 拒绝码闭表、4 个非 HTTP `calculator_outcome_codes` 与每条 `code_class` / `seller_title` / `seller_guidance` | stable, v1.4 |
| `registries/sage-error-codes-v1.json` | Registry | 全域错误码闭表：131 条 HTTP 拒绝码（`total_codes: 131` 不变）+ 4 个非 HTTP 核算结果码（`OK / NEED_INPUT / MOQ_NOT_MET / COMPLIANCE_RULE_BREACHED`）；全部 131 码补齐通过 24/24 `D04-05` 扫描的卖家安全 `seller_title` / `seller_guidance` 与 `code_class`，`OFFICIAL_REVIEW_PUBLISH_REQUIRED` 为 `409` + `semantic_class: governance_gate_block`（SOUL-19 / SOUL-30 / D-88） | stable, v1.4 |
| `registries/sage-mcp-tools-v1.json` | Registry | 单源锁定 `/mcp/v1` 11 个真实 MCP 工具名（`sage_search`..`sage_ad_diagnosis`）、入参摘要、认证/错误 envelope、长任务与幂等语义；10 启用 + `sage_provide_input` 显式 `stub: true`（默认隐藏）；`schema_ref` 指向 MCP Schema（XREPO-17） | stable, v1.4 |
| `schemas/sage-identity-provisioning-v1.schema.json` | Schema | `D-69` 桌面首登静默建档与防滥用限流（IP 3/h·10/d、设备 2/d、已绑定稳态读豁免）+ 标准 `phone_number_verified`、email-only 静默建号条件、永久 `AccountDeletionTombstone`（无视 `iat` 永拒幽灵复活）与 `401` reason 机器化（D-88.3 / XREPO-03 / XREPO-15） | stable, v1.4 |
| `fixtures/identity-provisioning/contract.fixtures.json` | Fixture | `D-69` 静默建档与注销 8 正 + 9 反黄金测试夹具（标准 `phone_number_verified`、手机单轨 `403`、E.164 辅助绑定、旧 `phone_verified` 拒绝、永久 `account_deleted` 墓碑与 `401` reason） | stable, v1.4 |
| `schemas/sage-bindings-v1.schema.json` | Schema | 校验 `capability-binding.v1.json` 与 `seat-bindings.v1.json` 的 Draft 2020-12 Schema；Epoch 1.4 补齐显式属性白名单（含字符串 `store_seat_ref_policy`）与 `deprecated_sunset_date` 并安全封闭（SOUL-20/21） | stable, v1.4 |
| `schemas/capability-trace-manifest-v1.schema.json` | Schema | 五段机器追溯总账 Schema（108 项能力 × 契约 × 双仓模块 × 证据态）；Epoch 1.4 封闭安全节点并支持 24/24 `desktop_static_gate` 与快照锚点 | stable, v1.4 |
| `bindings/capability-trace-manifest.v1.json` | Binding | 108 项原子能力五段机器追溯真源，由 `scripts/check-trace-chain.mjs` 双向验真；Epoch 1.4 刷新 `desktop_static_gate` 为 `rule_count: 24`、`missing_rule_ids: []`、`blocked_expected_matches: "24/24"`、`blocked_any_matches: "24/24"`、`clean_matches: "0/15"`、`desktop_runtime_full_24_coverage: true`，并区分已入库 `seller-sanitization-pipeline.ts` 与 gitignored `.js` 残留（SOUL-18 / D-88） | stable, v1.4 |
| `bindings/capability-binding.v2.json` | Binding | 六类扩展资产（skill / knowledge_base / workbench / extension_package）机读绑定通道，清除 `n/a` 占位，`schema_ref` 绑定 `schemas/sage-capability-binding-v2.schema.json`（SOUL-22） | stable, v2.0 |
| `schemas/sage-capability-binding-v2.schema.json` | Schema | `capability-binding.v2.json` Draft 2020-12 Schema（锁六类资产、SeatId、引擎接口版本、职责槽与 `prod_registry_state`，SOUL-22/27） | stable, v2.0 |
| `schemas/sage-operating-scope-v1.schema.json` | Schema | 六维经营范围 `OperatingScope` 与 `StoreExecutionScope` 双层解耦机器 Schema（ISO-3166 alpha-2、`UK->GB` 与 EU/GLOBAL 展开、9 渠道全集、732 天公历区间、禁 `account_label` 与真实 ASIN；D-88.1 / XREPO-08） | stable, v1.4 |
| `schemas/sage-acceptance-ledger-v1.schema.json` | Schema | 端到端场景验收台账 Schema（区分自动沙盒验证态与真人独立验收签认态） | stable, v1.3 |
| `schemas/sage-governance-signoff-v1.schema.json` | Schema | `ORV-*` 三权五门官方评审单与 `DR-01..17` 合成测试数据集 Schema | stable, v1.3 |
| `catalogs/experts-53.v1.json` | Catalog | 3+50（53 席）行业标准专家机读名录 | stable, v1.3 |
| `catalogs/duty-slots.v1.json` | Catalog | 首链 9 槽、`d59_confirmed_slot_count: 6`、MGT P0 9 补证槽与 `total_slots: 24` 机读清单（SOUL-28） | stable, v1.4 |
| `catalogs/seller-taxonomy-117.v1.json` | Catalog | 10 类卖家经营目录 × 13 条价值流 × 3 套冷启动包机读真源；顶层补 `total_tasks: 117`、`total_segments: 52` 与粒度说明（SOUL-28） | stable, v1.4 |
| `catalogs/work-packages-138.v1.json` | Catalog | 首批 18 工作包非空依赖图（与 D-62 18/18 一致：W1=13 / W2=5，`WP-D03-02` 归 W2，解决 `GAP-19`）与 138 包总览（`dev10_platform_packages: 16` 源自 D-87.3 P-01a/b 拆分、`first_chain_concurrent_packages: 7`；SOUL-16） | stable, v1.4 |
| `schemas/sage-artifact-bundle-v1.schema.json` | Schema | `.sagepack` 制品容器与信任链：Ed25519 官方公钥环 `kid` 钉扎、canonical digest、轮换/吊销与 fail-closed 校验顺序；严禁响应体或包体自带 `pinnedPublicKeyPem` / `publicKeyPem`（XREPO-04） | stable, v1.4 |
| `schemas/sage-desktop-update-feed-v1.schema.json` | Schema | `latest-mac.json` 双制品更新源：zip + dmg（`dmg_url / dmg_sha256 / dmg_size_mb`）、64 位小写 SHA-256、no-cache/immutable 缓存语义与最多 3 跳安全重定向（XREPO-07） | stable, v1.4 |
| `schemas/sage-mcp-tools-v1.schema.json` | Schema | `registries/sage-mcp-tools-v1.json` 之 Draft 2020-12 Schema：11 个真实 MCP 工具名、入参摘要、JSON-RPC 错误 envelope、长任务/幂等语义与 `sage_provide_input` stub 标记（XREPO-17） | stable, v1.4 |
| `schemas/sage-deeplink-uri-v1.schema.json` | Schema | 精简深链契约：仅合法 `sage://store/access-plan?code=<plan_code>`、RFC3986 编码、总长 ≤256 字符、显式禁止 `sage://workflows/*` 等未知路由且失败无副作用（XREPO-11） | stable, v1.4 |
| `schemas/sage-ingress-routing-contract-v1.schema.json` | Schema | 部署无关入站路由契约：主机类与路径/方法（含 `/mcp/v1` 尾斜杠与 `OPTIONS`）、`/.well-known/oauth-protected-resource*` 放行、Authorization 透传/剥离边界、访问日志 `sage_no_query` 去 query 与缓存头策略（XREPO-09） | stable, v1.4 |
| `schemas/sage-data-resolve-or-collect-v1.schema.json` | Schema | `SDP-01` 鲜度感知按需采集协议（请求 / `200 fresh_lake_hit` / `202` 异步受理 + 24h 幂等键）、`StoreRunDataSettlementRecord`（`7×7` `run_stop_state × quota_settlement_state` 闭表、`ReviewSlice <= 29` 低样本零扣、`unknown_timeout` 待对账、`NonNegativeDecimalString` 禁浮点）、`SliceReplayProofResponse`（`RG-01..07`）与 `WorkflowEvidenceBundleResponse`（13 封闭轮廓 + `storyboard_modality` 防幻觉守卫）；`$id: urn:sage:contracts:data-substrate:resolve-or-collect:v1` | stable, v1.5 |
| `schemas/sage-gold-dataset-slice-v1.schema.json` | Schema | `SDP-01` 青铜不出湖 → 白银四道净化闸（`G1..G4`）→ 黄金五类标准切片（`ReviewSlice` / `ViralContentSlice` / `CompetitorListingSlice` / `AdCreativeSignalSlice` / `TrendBenchmarkSlice`）契约：锁定 `dataset_version_id`、`merkle_sha256`、`UntrustedEvidenceBlock` 防注入、`ProvenancePassport`（零卖家私有店铺 OAuth）、`K5..K8` 半衰期与 `L2..L4` 租户隔离；`$id: urn:sage:contracts:data-substrate:gold-dataset-slice:v1` | stable, v1.5 |
| `schemas/sage-inbound-signal-envelope-v1.schema.json` | Schema | `SDP-01` 向 `Sanbao` `M05` 收件箱轨道 4 推送的外部观察信号信封契约：硬锁 `WR-L0`、`inbox_track_4_signal`、`auto_create_matter_allowed: false`、`requires_human_initiative_decision: true` 与 `UntrustedEvidenceBlock` 摘要防注入隔离（捍卫 `INV-01` / `INV-09`）；`$id: urn:sage:contracts:data-substrate:inbound-signal-envelope:v1` | stable, v1.5 |
| `schemas/sage-outcome-feedback-v1.schema.json` | Schema | `M06` 成果 Tab 2 人工复盘（`>= 14` 天）经 `M13` 显式可撤回遥测同意门控（`INV-12` 30s 冷启动零遥测）、`D04-05` 脱敏清单与 `Sage-2.0` PostgreSQL 主账本先行落盘（`ledger_persisted_first: true`）后，向 `SDP-01` 候选池回流有界权重微调（`[-0.25,+0.25]` / `unattributable [-0.05,+0.05]`，`prohibited_auto_promotion: true` 守卫 `D-54`）；`$id: urn:sage:contracts:data-substrate:outcome-feedback:v1` | stable, v1.5 |
| `schemas/sage-identity-provisioning-v2.schema.json` | Schema | `D-69.1 / D-72` 桌面首登静默建档 v2 机器契约（取代 `v1` 供 Store 消费，`v1` 保持 0 字节冻结）：已验证邮箱与已验证 `+86` E.164 手机号同等 `200` 建档、`email` 可选/可空、裸 `861...` 对称归一化、IP/手机号哈希限频 fail-closed 回退 `403` + `activation_url` + 审计、`_provision_user` 同事务写 `LoginIdentity` 防双 `sub` 裂号、多旧号 `403 ambiguous-identity` 拒止、`Sage v0.4.1` 线协议脱敏投影与 `D-72` 四场景 OIDC Refresh Token 同步撤销；`$id: urn:sage:contracts:identity-provisioning:v2` | stable, v2.0 |
| `fixtures/identity-provisioning/contract-v2.fixtures.json` | Fixture | `D-69.1 / D-72` 静默建档 v2 黄金夹具（10 正 + 10 反变异）：覆盖纯邮箱 `200`、纯 `+86` 手机 `email: null` / 缺省 `200`、裸 `861` 归一化、未验证 `403`、限频 `403`、双 `sub` 命中 `LoginIdentity` 复用、多旧号冲突 `403 ambiguous-identity`、已绑定稳态读豁免、永久删号墓碑与 `D-72` OIDC Refresh Token 撤销记录 | stable, v2.0 |
| `desktop-identity-provisioning-v2.md` | Prose | 桌面首登静默建档契约 v2 权威说明（取代 `desktop-identity-provisioning-v1.md` 供 `Sage-2.0` 消费，`v1` 保留作 Epoch 1.4 历史存档）：完整记录 `D-69.1` 四条款、`Sage v0.4.1` 零改动兼容投影、防裂号、`403` `activation_url` 与 `D-72` OIDC Refresh Token 同步撤销要求 | stable, v2.0 |
| `contracts-pin.json` | Pin | 全部 51 份契约文件（含 27 份 Schema）的版本、`schema_ref` 与精确 SHA-256 锁清单（`sage-contracts-pin-v1.1` / `Epoch 1.6`，SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`）；`Sage-2.0` 支持 `EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51)` 或 `51/51` 全集消费，`Sage`（`Sanbao`）仓根在 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗内持 `[0..43]` 精确子集 pin | stable, 清单 |

可执行校验器：`scripts/check-contracts.mjs`（模块化编排于 `scripts/contracts/*.mjs`，含 Epoch 1.4 跨界契约校验、Epoch 1.5 `SDP-01` 数据底座 4 Schema 校验、Epoch 1.6 `D-69.1 / D-72` 身份静默建档 v2 校验与 `--self-test` 9/9 内存篡改反向自测）与 `scripts/dev/dev-check.sh`。接口 owner：Sage 侧周健、Store 侧平台接口主责（依 `D-87.4` 与独立验收人李梁严格拆离，见 [raci-roster.yaml](../governance/raci-roster.yaml)）。

## 版本与向后兼容承诺

- 文件名中的 `v1` 是主版本。已发布的 `v1` / `v1.1` 文件仅采用**「保留既有文件名与必填形状 + 原位修补冲突枚举 + 加法扩展可选字段/新分组/新契约文件」**策略；破坏性变更必须另立 `v2`（如 Epoch 1.6 增量签发 `identity-provisioning-v2` 并保持 `v1` 0 字节冻结）。
- `SchemaVersion.const`（`"1.0"` / `"2.0"`）与 `contract_version` 是消费端版本锚点；两端 consumer test 显式校验所 pin 的版本与 `contracts-pin.json` SHA-256，严禁浮动读取未锁版本。
- **两级版本层级区分**：文件级 `contract_version` / `SchemaVersion`（如 `1.0` / `1.2` / `1.3` / `1.4` / `1.5` / `2.0`）描述单份 Schema 形状版本，`contracts-pin.json` 的 `contract_epoch`（现行 `1.6`）标识灵魂仓与云端锁定的纪元基线；二者不可混写。
- **Epoch 1.4 / 1.5 / 1.6 兼容窗口与 `D-84` `Sanbao` 子集过渡窗（D-84 / D-88.5 / XREPO-18）**：`MIN_DESKTOP_VERSION=(0,2,11)` 与 `MIN_CONTRACT_EPOCH=(1,1)` 维持至 `2027-01-31` 自动热更新过渡期结束；治理写 scope 旧回退于 `2027-03-21` 日落；`Epoch 1.6` 升锁期间，`Sage-2.0`（`store`）适用 `EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51)` 或 `Epoch 1.6 (51/51)` 全集锁，桌面端 `Sanbao`（`desktop`）适用角色门控的 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集断言（校验 `[0..43]` 44 份元数据与磁盘字节 SHA-256 100% 相等、闭集差集严格为 4 份 `SDP-01` Schema + 3 份 `v2` 契约共 7 项，1 字节篡改立即阻断）。

## 下游双仓（`Sage-2.0` & `Sanbao`）契约锁同步迁移指南

本次 `Contract Epoch 1.6` 升级严格遵循**既有 `[0..47]` 48 份契约 0 字节改动与消费单测零破坏（Zero-Breakage）**设计；`Sage-2.0` 刷新 `contracts-pin.json` 至 `contract_epoch: "1.6"`（`soul_pin_sha256: 35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d` / 51 份清单，过渡期间兼容 `48/51` `EPOCH15_LOCKSTEP_HANDOFF_WINDOW`），`Sanbao` 在 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗内保持 `[0..43]` 44 份精确子集锁（零改动兼容 `Sage v0.4.1`）：

### 1. `contracts-pin.json` 清单历史迁移沿革（14 → 18 → 36 → 44 → 48 → 51 份受锁文件；2026-12-18 Stage 3 历史迁移记录）

> **历史迁移与现行基线说明**：本小节保留 2026-12-18 Stage 3（Epoch v1.1）从 14 份扩至 18 份的历史迁移记录；其后 Epoch v1.2 与 Epoch v1.3 扩展至 36 份，Epoch v1.4（D-88）加法扩展至 44 份受锁契约；2026-12-29 `Epoch v1.5` 晋升 4 份 `SDP-01` 数据底座 Schema 至 48 份；2026-12-31 **`Epoch v1.6`**（`Wave Auth-2c`）在保持既有 `[0..47]` 48 份文件 **0 字节改动**的前提下，增量签发 3 份 `D-69.1 / D-72` 桌面首登静默建档 v2 契约文件，扩展至现行 **51 份**受锁契约（含 **27 份 Schema**）。全仓统一以现行 **51 份**（`27 份 Schema`）与 `Contract Epoch 1.6` 为基线。

- **既有 14 份路径 100% 保留**（历史迁移记录）：
  - 未改动哈希（2 份）：`sage-store-registration-access-v1.examples.json`、`sage-store-registration-access-v1.validation.json`。
  - 原位加法增强并更新 SHA-256（12 份）：`sage-store-registration-access-v1.schema.json`、`sage-desktop-bearer-v1.schema.json`、`fixtures/desktop-bearer/contract.fixtures.json`、`sage-matter-event-replay-v1.schema.json`、`fixtures/matter-event-replay/contract.fixtures.json`、`sage-access-plan-v1.schema.json`、`fixtures/access-plan/contract.fixtures.json`、`sage-access-receipt-v1.schema.json`、`fixtures/access-receipt/contract.fixtures.json`、`bindings/capability-binding.v1.json`、`bindings/seat-bindings.v1.json`、`desktop-identity-provisioning-v1.md`。
- **Epoch 1.4 新增受锁契约文件（8 份，`[36..43]` 在 Epoch 1.5 保持 0 字节改动）**：
  - `docs/contracts/registries/sage-error-codes-v1.schema.json`（`1.4`）
  - `docs/contracts/registries/sage-mcp-tools-v1.json`（`1.4`）
  - `docs/contracts/schemas/sage-artifact-bundle-v1.schema.json`（`1.4`）
  - `docs/contracts/schemas/sage-capability-binding-v2.schema.json`（`2.0`）
  - `docs/contracts/schemas/sage-deeplink-uri-v1.schema.json`（`1.4`）
  - `docs/contracts/schemas/sage-desktop-update-feed-v1.schema.json`（`1.4`）
  - `docs/contracts/schemas/sage-ingress-routing-contract-v1.schema.json`（`1.4`）
  - `docs/contracts/schemas/sage-mcp-tools-v1.schema.json`（`1.4`）
- **Epoch 1.5 新增晋升受锁契约文件（4 份 `SDP-01` 数据底座 Schema，`[44..47]`，在 Epoch 1.6 保持 0 字节改动）**：
  - `docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json`（`1.5`，`3120f13d2b052bd4f11656a419b05b084d970848a4ecd85a459e8166706a45e5`）
  - `docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json`（`1.5`，`c21b1c29b7a1f773c3eef47618fb4c7b700f33552d7162ec36ceaa8d39fd4288`）
  - `docs/contracts/schemas/sage-inbound-signal-envelope-v1.schema.json`（`1.5`，`30919c08ec0a05f5f0ccc0bd5e906ad289e16be8a435ce4e92c68c6f377fee5c`）
  - `docs/contracts/schemas/sage-outcome-feedback-v1.schema.json`（`1.5`，`ba8e5b7d5b2b93a3c4d1ba5d9d7aff20454648ab3419f3216b241a7143184b02`）
- **Epoch 1.6 增量签发受锁契约文件（3 份 `D-69.1 / D-72` 身份静默建档 v2 契约簇，`[48..50]`，既有 `[0..47]` 0 字节改动，总计 27 份 Schema / 51 份受锁契约）**：
  - `docs/contracts/schemas/sage-identity-provisioning-v2.schema.json`（`2.0`，`63827a8b5b93c7fe805554078052f41a33f81c6b25202ccb568c6929b83afe26`）
  - `docs/contracts/fixtures/identity-provisioning/contract-v2.fixtures.json`（`2.0`，`4dbb39ffdbf530af22ea841eea49af4e815b3238da2be4202aadc269208924bd`）
  - `docs/contracts/desktop-identity-provisioning-v2.md`（`2.0`，`ca50d19d9b14d7731d5211254491f34d912f86f15a49193e771e83f8eb6fa654`）

### 2. `Sage-2.0`（`feat/contracts-matter-replay-tests:backend/desktop_contract_tests.py`）兼容性与增量接入点

- **既有断言 100% 零破坏兼容**：
  - `DesktopBearerContractTests`（历史迁移记录；现行 Epoch 1.4 下实测 Bearer `contract_version` 为 `"1.2"`）：`contract_version` 保持 `"1.1"`（Stage 3 历史）；新增读端点 `store-accounts` 对应已上线的 `/api/desktop/store/accounts`，在 Django `resolve()` 中直接命中 `desktop_store.store_api`；新增 `refusal_envelopes`（`ACCOUNT_CONTEXT_REQUIRED`、`PROVISIONING_RATE_LIMITED`、`ACCOUNT_MISMATCH`）完全符合 `classify()` 信封断言。
  - `AccessPlanContractTests` & `AccessReceiptContractTests`：`PlanState`、`PlanKind`、`ReceiptOverallState`、`ItemState` 枚举集合与 `StoreAccessPlan` / `StoreAccessReceipt` 模型 choices 保持精确相等；`pull-partial-blocked` 携带精确 Canonical JSON `payload_sha256`（含 `seat_id` 的唯一 wire digest）。
  - `FirstChainBindingContractTests`：`seat-bindings.v1.json` 保留 `seats` 首链 3 席与 `store_seat_ref` 内部兼容桥接字段，新增顶层 `cold_start_bundles` 与 `deprecated_sunset_date` 不影响既有 9 槽与目录顺序断言。
- **Epoch 1.4 / 1.5 / 1.6 云端同步与接入点**：① `Sage-2.0` 更新仓根 `contracts-pin.json` 至 `Contract Epoch 1.6`（`51/51`、`soul_pin_sha256: 35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，过渡期兼容 `48/51` `EPOCH15_LOCKSTEP_HANDOFF_WINDOW`），按 `sage-identity-provisioning-v2` 落地 `D-69.1` 已验证 `+86` 手机与已验证邮箱同等 `200` 桌面静默建档、E.164 对称归一化、IP/手机号哈希限频回退 `403` + `activation_url`、同事务写 `LoginIdentity` 防双 `sub` 裂号、`Sage v0.4.1` 脱敏线协议及 `D-72` 四场景 OIDC Refresh Token 同步撤销，同时消费 4 份 `SDP-01` 数据底座 Schema 并保持 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`；② 继承 `D-69 / D-70 / D-88.3` 在 `desktop_auth.py` 与 `desktop_billing.py` 维护永久 `account_deleted` 墓碑与 `400 ACCOUNT_CONTEXT_REQUIRED`；③ 在 `store_v2_serializers.py` 直接读取 `sage-d04-05-seller-sanitization-v1.json` 执行卖家公开响应剥离，并消费 `sage-error-codes-v1.json` 的 `seller_title` / `seller_guidance`；④ 按 `sage-access-plan-v1` / `sage-access-receipt-v1` 对齐唯一 `wire_payload_sha256`（含 `seat_id`）与 `host_key_id` / `host_signature` 验证态。

### 3. `Sanbao`（`feat/contracts-d86-access-plan-tests` & `feat/contracts-matter-replay-tests`）兼容性与增量接入点

- **既有断言 100% 零破坏兼容**：
  - `desktop-bearer-contract.spec.ts`：`store-accounts` 读样例标记 `"grammar": "desktop-bearer"`，自动跳过本地 `cloud-commerce` URLSearchParams 语法器同时满足 `coveredRead` 全端点覆盖断言。
  - `access-plan-contract.spec.ts`：`pull-partial-blocked` 的 `expires_at`（`2026-12-19T08:10:00Z`）晚于测试基准时间 `2026-12-18T08:30:00Z`，`payload_sha256` 与 `canonicalJson(payload)` 字节级一致，分项 `sanbao_bucket` 兼容现行 `ITEM_BUCKETS`，`verifyAndParsePulledAccessPlan`、`validateAccessReceiptReportRequest` 与 `parseDesktopAccessReceiptReportResponse` 全部原样通过。
  - `matter-event-replay-contract.spec.ts`：顶层 `event_types` 保持本机 15 类 `BusinessMatterEvent` 精确集合不变，新增的双层 9 治理事件与 `RG-01～RG-07` 黄金流通过 `governance_event_types`、`$defs.GateReplayBundle` 与 `rg_gate_bundles` 加法承载。
- **Epoch 1.4 基线与 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗接入点**：① `Sanbao` 在 `Epoch 1.5` 升锁过渡期内适用 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容窗口（仓根 `contracts-pin.json` 保持 `Epoch 1.4` 44/44 与灵魂仓 `[0..43]` 100% 字节级一致，待 `M04/M05/M06-M13` 原生三通道在 `DECOUPLED_CLIENT_TRACK` 合入后同步升至 `Epoch 1.5` `48/48`）；② 按 `sage-operating-scope-v1` / `sage-access-plan-v1` 移除 `account_label` 幽灵读取、按 `StoreExecutionScope` 重算 canonical scope digest，并在 `desktop-store-access-plan.ts` 保持 5 桶（含 `automation_slot`）与唯一 `wire_payload_sha256`；③ 按 `sage-access-receipt-v1` 上报 `host_key_id` / `host_signature` 与 4 态验证结果；④ 接入 `sage-artifact-bundle-v1`（编译期内置 Ed25519 公钥环，移除响应体 `pinnedPublicKeyPem` 读取）、`sage-desktop-update-feed-v1`（最多 3 跳 SSRF 重验）、`sage-mcp-tools-v1`（真实 11 工具子集断言）与 `sage-deeplink-uri-v1`（仅 `sage://store/access-plan?code=<plan_code>`）；⑤ 按 `sage-d04-05-seller-sanitization-v1.json` 的 `severity` 区分 `hard_block` 与 `ui_warning`，并同步 `rg_gate_bundles`、四大确定性核算器契约。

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
