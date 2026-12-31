---
title: D-88 Epoch 1.4 运行时契约、审计 Track-2 清零与 Wave 2 闭环裁决
doc_type: decision
module: sage-native-soul
topic: contract-epoch-1-4
status: adopted_wave2
created: 2026-12-26
updated: 2026-12-31
owner: chief-contract-architect
source: human+ai
---

# D-88 Epoch 1.4 运行时契约、审计 Track-2 清零与 Wave 2 闭环裁决

本裁决以 `H0-A` 审计核验结果（`h0a-verdicts.json`）为输入，在 `Wave H2-Soul` 隔离工作树内正式立项，授权签发 `Contract Epoch 1.4` 物理契约并统一收口 `Wave 2` 治理台账。依据「一条事实只有一个家」，Epoch 1.4 的跨端接口形状、枚举、摘要与拒绝语义一律以 [docs/contracts/contracts-pin.json](../contracts/contracts-pin.json) 锁定的文件为准；本裁决只作授权、边界与语义折叠裁断，不构成生产运行证据，也不授予修改下游产品源码、提交推送、生产发布或对外经营动作的权限。

## D-88.1（S-Q1 Option A · `OperatingScope` 双层解耦）

**决定**：保留 Soul 既有六维域模型（`OperatingScope` v1 标量六元组作为规划/展示域模型），同时在 [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) 中以 `$defs` 正式确立 `StoreExecutionScope` 六维集合/区间映射契约；两者双层解耦，不将 Store 已落地的集合/区间形态回退为标量旧形，也不允许桌面继续读取任一 Schema 均未定义的幽灵字段 `account_label`。

| 维度 | Soul 六维域模型（保留兼容） | `StoreExecutionScope` 执行范围（Epoch 1.4 锁定） | 归一化与判定规则 |
| :--- | :--- | :--- | :--- |
| 品牌 | `brand` 字符串 | `brand` 非空唯一字符串数组（上限 50） | 小写 slug `^[a-z0-9][a-z0-9_-]{1,63}$`，按字典序规范化 |
| 市场 | `market` 枚举含 `UK/EU/GLOBAL` | `market` 为 `"*"` 或 ISO-3166-1 alpha-2 大写两位码数组（1..60，唯一） | 写边界 `UK -> GB` 归一化；`EU`/`GLOBAL` 逻辑别名必须先展开为成员国 ISO alpha-2 集合，原始 `UK/EU/GLOBAL` 不得落盘于 `StoreExecutionScope` |
| 渠道 | `channel` 旧枚举含 `multi_channel` | `channel` 为 `"*"` 或 9 渠道全集唯一数组（1..9）：`amazon, shopify, tiktok_shop, meta_ads, tiktok_ads, google_ads, youtube, instagram, reddit` | 移除 `multi_channel` 幽灵枚举，旧值在写边界展开为显式渠道集合 |
| 产品 | `site`/`category`/`sku_scope` 标量 | `product` 为 `"*"` 或非空唯一产品引用数组（1..200） | 匹配 `^[A-Za-z0-9][A-Za-z0-9_./:-]{1,119}$` 且禁止 `..` 与真实 10 位 ASIN 字面量 |
| 期间 | 无显式区间 | `period` 为 `{mode: unbounded / rolling_days / date_range}` | `unbounded` 仅含 `mode`；`rolling_days` 仅含 `mode` + `days`（1..366）；`date_range` 仅含 `mode + start_date + end_date`（合法公历 `YYYY-MM-DD`、`start_date <= end_date`、跨度上限 **732 天**） |
| 活动 | 无显式维度 | `campaign` 为 `"*"`、`"none"` 或非空唯一活动标识数组（1..100） | 匹配 `^[A-Za-z0-9][A-Za-z0-9_.:-]{1,79}$`，`*`/`none` 不得混入列表 |

- `StoreExecutionScope` 顶层固定包含 `schema_version: "1.0"` 与上述六维，禁止额外属性（`additionalProperties: false`），**显式禁止 `account_label`**；非法范围按 Bearer 契约返回 `400 INVALID_OPERATING_SCOPE`。
- `AccessPlan` 载荷 `operating_scope` 在 Epoch 1.4 固定指向该六维执行范围契约；桌面与 Web 以 canonical JSON 重算 `operating_scope_sha256`，不得仅校验十六进制字符长度。
- Store `scope-validator.ts` 须补齐 ISO-3166 成员集合、公历有效性与 732 天跨度校验；Sanbao 须移除 `operating_scope?.account_label` 幽灵读取，并按 Epoch 1.4 重算 canonical scope digest（`XREPO-08`，`SRC-015` clean-room 边界保持不变）。

## D-88.2（S-Q2 Option A · `Tenant` 三表正式里程碑）

**决定**：企业治理主体三表 `Tenant` / `TenantMembership` / `OrgUnit` 定锚于 **`R-Wave-3 (2027-03-15)`** 正式落地，里程碑外不得以临时字段或隐式租户绕过治理主体边界。

- **现阶段（Epoch 1.4 / R-Wave-2）**：`Sage-2.0` 维持 `BillingAccount.pk` 作为账户与治理投影锚点（`BillingAccount.id` 对外稳定 UUID，`Tenant.id` 仅作前向兼容引用），不提前引入三表破坏性迁移。
- **桌面侧**：`Sanbao` 全面解锁企业 `BillingAccount` 切换与显式 `X-Billing-Account` 账户上下文校验（`required_fail_closed`），对缺失或未确认账户头一律返回 `400 ACCOUNT_CONTEXT_REQUIRED`，严禁静默回退个人账户。
- **R-Wave-3 切换条件**：三表正式迁移须伴随数据回填、双写校验、回滚演练与三仓 pin 同批升级；本裁决不授权在 Wave 2 提前执行破坏性 schema 变更。

## D-88.3（S-Q3 Option B · D-69 认证与注销永久墓碑）

**决定**：D-69 桌面静默自动建号**严格仅限 `email_verified=True`**；OIDC 统一采用标准 `phone_number_verified` 声明，并在写边界对 `phone_number` 执行 `+` 前缀 E.164 归一化（`^\+[0-9]{7,20}$`）作为已验证邮箱下的**辅助匹配键**；仅手机已验证而邮箱未验证时一律返回 `403 desktop-account-not-linked`（browser-first 引导），不自动建号（`XREPO-03`）。

- **核心拒绝码与语义**：`sage-identity-provisioning-v1.schema.json` 的 `IdpClaims` 将非标准 `phone_verified` 替换为标准 `phone_number_verified`；同时锁定「未命中且未建档 ⇏ 仅凭手机建号」的 Schema 条件（`email_verified != true` 时 `created_personal_account` 必为 `false`）。
- **账号注销顺序与永久墓碑（`XREPO-15`）**：强制账号注销必须在删除 `ExternalIdentity` **之前**调用桌面令牌全量吊销（`revoke_all_user_desktop_tokens(user, reason="account_deleted")`），再清理 `LoginIdentity`/`ExternalIdentity`、停用成员与用户并删除 Logto 用户与会话。
- **永久墓碑**：账号注销必须写入 `reason="account_deleted"`、`permanent=true` 的不可变墓碑；鉴权检查一旦命中该墓碑，**无视 JWT `iat` 与 `revoked_before` 截止比较**，一律拒绝并返回机器可读 `401 desktop-token-revoked` + `reason: "account_deleted"`，且不得进入桌面静默建档分支（彻底封堵幽灵复活）。
- **桌面清理**：Sanbao 在收到 `desktop-token-revoked` 时清空 vault、Credits 缓存、pending queue 与会话残留指纹，并关闭 `refreshToken===null` 的 24h 离线主权旁路；注销传播覆盖 Django session、`ExternalIdentity`、Logto session/token、官网缓存与审计索引。
- 对应物理契约：[sage-identity-provisioning-v1.schema.json](../contracts/schemas/sage-identity-provisioning-v1.schema.json)、[contract.fixtures.json](../contracts/fixtures/identity-provisioning/contract.fixtures.json) 与 [desktop-identity-provisioning-v1.md](../contracts/desktop-identity-provisioning-v1.md)。

> **2026-12-31 宪法演进衔接注记（`Wave Auth-2a` · [D-69.1](../architecture/sage-decisions-native-agenticos-stable.md#d-69-1) / [D-72](../architecture/sage-decisions-native-agenticos-stable.md#d-72-revocation-note)）**：创始人已拍板方案 A，由 [D-69.1](../architecture/sage-decisions-native-agenticos-stable.md#d-69-1) 在宪法决策层正式放行经短信实名验证的 E.164 手机号（`phone_number_verified === true`）享受与已验证邮箱同等的桌面首登静默建档（返回 `200`，零改动兼容已发版 `Sage v0.4.1`），并明确 E.164 对称归一化、按 IP 与手机号哈希限频回退 `403` browser-first、`_provision_user` 同事务写 `LoginIdentity` 防双 `sub` 裂号、官网中英文隐私条款同步更新及 [D-72](../architecture/sage-decisions-native-agenticos-stable.md#d-72-revocation-note) OIDC Refresh Token 同步撤销口径；上列 `docs/contracts/` 受锁物理契约簇（索引 `[19, 25, 26]`）及全部既有 `[0..47]`（`48` 份）保持 `0 B` 冻结以保护 `Sage v0.4.1` `44/44` 子集兼容锁，并已由 `Wave Auth-2c` 增量签发 `Contract Epoch 1.6` `51/51 pinned`、`27` Schemas，新增 `[48..50]` `identity-provisioning-v2` 供 `Sage-2.0` 锁步消费。

## D-88.4（`Contract Epoch 1.4` 正式授权与 `RT-029` 状态映射）

**决定**：正式授权签发 **`Contract Epoch 1.4`**，将全部 10 项 Track-2（`SOUL-16..22, 28..30`）、5 份新增跨界协议契约、2 簇既有契约原位升级、2 份支撑 Schema 与全部受锁文件以唯一 `contracts-pin.json` 的 SHA-256 原子锁步。Epoch 1.4 同步完成以下口径校准：

- **`work-packages-138` 对齐 `D-62`**：`first_wave_18_packages` 精确 18/18 一致，W1=13、W2=5，`WP-D03-02` 归 W2 且每包 `depends_on` 非空；`summary.dev10_platform_packages: 16` 源自 `D-87.3` 将 `P-01` 拆分为 `P-01a/P-01b`（15→16）；`summary.first_chain_concurrent_packages: 7` 与 `D-86 #5`「6 产品线 + 1 集成线 = 7」一致；`total_tracked: 138 = 116 业务工作包 + 16 DEV-10 平台包 + 6 去重基线包`，7 条首链并发为跨切面并发口径、不与 138 相加重复计数。
- **审计缓办入账**：`SOUL-26`（1,057L 模块详案分卷）、`SOUL-27`（规划目录 Schema 解耦）、`STORE-16`（`credits-min-30` 重基线合入评估）、`XREPO-06`（Wave-4 实扣与 `VOC→StorefrontDraft` 写路径开闸）正式登记于 [UD/GAP 与签认治理台账 §八](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md)，不擅解 Wave-4 收费与外部写开关。
- **`RT-029` 确定性折叠投影表**：宪法 9 态 Matter（另 `legacy_delivery_completed` 仅作历史只读投影）与 8 阶段 `STG-01..08` 向桌面 `BusinessMatterStage`（6 阶段）/`BusinessMatterOutcome`（5 态）/`DomainTicketState`（4 态）的确定性折叠规则如下，禁止下游另造状态枚举或把工单交付直接等同于事项结果达标。

### 事项状态折叠（宪法 9 态 -> 桌面 `BusinessMatterStage` × `BusinessMatterOutcome`）

| 宪法事项状态 | `BusinessMatterStage`（6 阶段） | `BusinessMatterOutcome`（5 态） | 折叠边界 |
| :--- | :--- | :--- | :--- |
| `draft` | `created` | `none` | 草案初始化，未确认受理 |
| `initiated` | `evidence` | `none` | 进入证据与边界确认 |
| `in_progress` | `running` | `none` | 工单执行/复核进行中；`waiting` 例外投影为 `clarification`，`rework_required` 投影为 `failed-retry` |
| `delivered_observing` | `artifact-receipt` | `delivered-observing` | 交付物回执已记录，进入观察期，不等于结果达标 |
| `outcome_reviewed_met` | `artifact-receipt` | `outcome-reviewed-met` | 真人结果复核达标 |
| `outcome_reviewed_missed` | `artifact-receipt` | `outcome-reviewed-missed` | 结果未达标；若需返工可按例外投影 `failed-retry` |
| `closed_with_obligations` | `artifact-receipt` | `delivered-observing` | 已关账但仍保留未结义务，等待义务清偿 |
| `fully_settled` | `artifact-receipt` | `outcome-reviewed-met` | 义务清偿与结算完成 |
| `reopened` | `running` | `none` | 重新打开，回到执行/复核 |
| `legacy_delivery_completed`（仅历史 v1） | `artifact-receipt` | `legacy-delivery-accepted` | 历史兼容只读投影，禁新写入（`TR-D87-LEGACY-STATE-PROJECTION`） |

- **`clarification` / `failed-retry` 例外投影**：`case_exception_state = waiting` 时事项阶段确定性投影为 `clarification`；`case_exception_state = rework_required` 或终态失败需重试时投影为 `failed-retry`；`frozen` 保持当前阶段并置阻塞标记，不新增桌面阶段枚举。

### 工单阶段折叠（`STG-01..08` -> 桌面 `DomainTicketState` × `DomainTicketEndReason`）

| 宪法工单阶段 | `DomainTicketState`（4 态） | 终态原因与折叠说明 |
| :--- | :--- | :--- |
| `STG-01` 立案与受理 | `pending` | `endReason=null`；未确认前不得派发 |
| `STG-02` 证据与边界确认 | `confirmed` | `endReason=null`；边界或证据不满足时可停留在 `pending` |
| `STG-03` 方案与派单 | `confirmed` | `endReason=null`；执行器未绑定（`executor-unbound`）转 `ended` 且 `endReason="executor-unbound"` |
| `STG-04` 执行中 | `running` | `endReason=null` |
| `STG-05` 独立复核 | `running` | 等待/返工/冻结为 `case_exception_state` 叠加；拒收转 `ended` 且 `endReason="rejected"` |
| `STG-06` 交付与回执 | `running` | 回执记录后可由工单交付终态转 `ended`（`endReason="succeeded"`）；执行失败转 `ended`（`endReason="failed"`） |
| `STG-07` 结果观察与事项复核 | `ended` | `endReason="succeeded"`；结果复核属于事项层 `BusinessMatterOutcome`，不回写工单终态 |
| `STG-08` 结算与归档 | `ended` | `endReason="succeeded"`；未结义务由事项 `closed_with_obligations` 承接 |

- **确定性要求**：折叠函数必须为纯函数并对同一事件流幂等；`stream_version` 必须连续递增，`event_id` 去重；`VOC→StorefrontDraft` 自动交接路径继续按 Wave-4 缓办（见台账 §八），不得在 Epoch 1.4 擅自开闸。

## D-88.5（兼容窗口政策，`XREPO-18 / STORE-24`）

**决定**：兼容矩阵 `version_floor` 保留 **`MIN_DESKTOP_VERSION=(0,2,11)`** 与 **`MIN_CONTRACT_EPOCH=(1,1)`**，维持至 **`2027-01-31`** 自动热更新过渡期结束（新增过渡时钟 `TR-EPOCH14-MIN-VERSION-WINDOW`）；治理写 scope 旧回退（治理写端点过渡期接受 `desktop.commerce.read` 叠加 owner/billing_admin 与审计）于 **`2027-03-21`** 日落（`TR-D71-GOV-WRITE-SCOPE` 保持 `active_transition`，截止前须切至独立 `desktop.governance.write`）。

- `2027-01-31` 后按三仓锁步发版列车评审并提升 `desktop_min_version` / `min_supported_contract_epoch`，须提前发布升级提示与热更新验证，不得单仓硬切。
- 旧账户拒绝码别名 `ACCOUNT_REQUIRED` 维持至 `2027-03-21`（`TR-D70-ACCOUNT-REQUIRED-ALIAS`）；历史 v1 事项状态只读投影维持至 `2027-06-30`（`TR-D87-LEGACY-STATE-PROJECTION`）。
- `seat-bindings.v1.json` 保留 `store_seat_ref` 兼容桥接键与 `store_seat_ref_policy` 字符串，并新增 `deprecated_sunset_date: "2027-03-21"`（`SOUL-21`），到期前须完成 Store 静态目录迁库与三仓同批升级。

## 附：Epoch 1.4 落盘清单与验收边界

- **Track-2 清零**：`SOUL-16`（W138 18/18）、`SOUL-17`（D04-05 severity 显式 + Schema 必填 + minItems 24）、`SOUL-18`（CTM 24/24 静态门禁与运行时全覆盖）、`SOUL-19 + SOUL-30`（131 码卖家安全文案 + code_class + `OFFICIAL_REVIEW_PUBLISH_REQUIRED` governance_gate_block + 4 个 calculator_outcome_codes）、`SOUL-20`（两步安全收紧 `additionalProperties:false`，保留 `matter-event-replay.payload` 开放）、`SOUL-21`（`deprecated_sunset_date`）、`SOUL-22`（D04-05 clean_samples 15 条 + identity fixtures 扩充 + bearer 历史注记修正 + capability-binding-v2 schema/pin schema_ref）、`SOUL-28`（duty-slots/taxonomy 摘要）、`SOUL-29`（commercial `sellable_sku_count: 12` / `custom_offline_plan_count: 1` / `sku_expansion_formula`）。
- **新增 5 份跨界契约**：`sage-artifact-bundle-v1.schema.json`（`.sagepack` Ed25519 官方公钥环 `kid` 钉扎、禁响应体自带 `pinnedPublicKeyPem`）、`sage-desktop-update-feed-v1.schema.json`（`latest-mac.json` 双制品 zip+dmg、64 位 hex、缓存与最多 3 跳安全重定向）、`sage-mcp-tools-v1.schema.json` + `registries/sage-mcp-tools-v1.json`（11 个真实 MCP 工具名与 `sage_provide_input` stub）、`sage-deeplink-uri-v1.schema.json`（仅 `sage://store/access-plan?code=<plan_code>`、≤256 字符、禁 `sage://workflows/*`）、`sage-ingress-routing-contract-v1.schema.json`（部署无关路由、`/.well-known/oauth-protected-resource*`、`/mcp/v1` 尾斜杠与 OPTIONS、Authorization 与去 query 日志边界）。
- **原位升级 2 簇既有契约**：身份建档与注销簇（`phone_number_verified`、email-only 静默建号、永久 `account_deleted` 墓碑、`401` reason）；AccessPlan/AccessReceipt/OperatingScope 簇（`StoreExecutionScope`、overallState 5 态转移、`automation_slot`、唯一 `wire_payload_sha256`、`host_key_id`/`host_signature` 验证态、422/409 口径）。
- **支撑 Schema**：`schemas/sage-capability-binding-v2.schema.json`（SOUL-22/27）与 `registries/sage-error-codes-v1.schema.json`（SOUL-19）。
- **边界**：本裁决不授权提前开启 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED`、`EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED`、`SELF_SERVICE_REFUND_ENABLED` 或 `STORE_SUPPLY_ACTIVATION_ENABLED`；跨仓 `dev-check.sh` 与下游刷锁由 `Wave H3` 按本裁决签发的 `EPOCH14_SOUL_COMMIT / EPOCH14_PIN_SHA256 / EPOCH14_FILE_COUNT` 执行。

[返回索引](INDEX.md)
