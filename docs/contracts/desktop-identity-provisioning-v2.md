---
title: 桌面首登静默建档契约 v2（D-69.1 手机验证码直通与 D-72 撤销补强）
doc_type: api
module: integration
topic: desktop-identity-provisioning-v2
status: stable
created: 2026-12-31
updated: 2026-12-31
owner: self
source: human+ai
---

# 桌面首登静默建档契约 v2

依据 [D-69](../architecture/sage-decisions-native-agenticos-stable.md#d-69)、[D-69.1](../architecture/sage-decisions-native-agenticos-stable.md#d-69-1)、[D-70](../architecture/sage-decisions-native-agenticos-stable.md#d-70)、[D-72](../architecture/sage-decisions-native-agenticos-stable.md#d-72-revocation-note)、[D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) 第 6、7、9 条与 [D-88.3](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)。本文件与 [sage-identity-provisioning-v2.schema.json](schemas/sage-identity-provisioning-v2.schema.json)、[contract-v2.fixtures.json](fixtures/identity-provisioning/contract-v2.fixtures.json) 构成 `Contract Epoch 1.6 (51/51)` 的 `identity-provisioning` v2 契约簇，正式**取代** [desktop-identity-provisioning-v1.md](desktop-identity-provisioning-v1.md) 供 `Sage-2.0`（Store）服务端锁步消费。

> **历史冻结与零破坏边界**：既有 `v1` 契约簇（索引 `[19, 25, 26]`：`desktop-identity-provisioning-v1.md`、`sage-identity-provisioning-v1.schema.json`、`fixtures/identity-provisioning/contract.fixtures.json`）作为 `Contract Epoch 1.4` 历史存档保持 `0 B` 冻结，用以守住已发版 `Sanbao v0.4.1` 的 `44/44` `EPOCH14_SUBSET_TRANSITION_WINDOW` 子集兼容锁；服务端升级至本 `v2` 契约后，对已发版 `Sage v0.4.1` 零改动生效。

**边界**：本契约只定义「已验证 IdP 主体如何安全建档、绑定与即时撤销」，不授予经营权限；scope、账务上下文与治理角色仍由桌面 Bearer 契约、D-70 与 D-71 约束。建档 ≠ 授权。

## 1. D-69.1 四条款与准入边界

1. **双轨实名验证同等 `200` 静默建档**：在 `D-69` 已验证邮箱（`email_verified === true`）桌面首登静默建档基础上，正式放行「经短信实名验证的中国大陆 `+86` E.164 手机号（`phone_number_verified === true` 且 `normalized_phone_e164` 匹配 `^\+861[3-9][0-9]{9}$`）」享受同等桌面首登静默建档（返回 `200`）；`IdpClaims` 不再要求 `email` 必填，同时兼容纯手机场景 `email: null` 与 `email` 键缺省，并严禁非标准旧声明 `phone_verified`。
2. **E.164 强制对称归一化**：短信网关、`identity_link` 与 `desktop_auth` 三层对称将中国大陆裸 `^861[3-9][0-9]{9}$` 归一化为 `^\+861[3-9][0-9]{9}$`；未开通国际短信通道的非 `+86` 号码必须 fail-closed 拒发并引导邮箱验证码，严禁盲目拼接 `+86`。
3. **防滥用限频、防双 `sub` 裂号与防静默合并**：
   - 未绑定首登必须经过按 `client_ip_hash` 与 `phone_hash` 双维限频闸门；触发限频时 fail-closed 回退 `403` browser-first（`code: "desktop-account-not-linked"`、`reason: "rate-limited-browser-first"`，携带 `activation_url` 并落盘审计事件）；已绑定账户的稳态读（`already_linked === true`）豁免限频。
   - `_provision_user` 创建个人账号时必须在同一数据库事务内同步写入已验证 `LoginIdentity`（`login_identity_synced_in_tx: true`），后续其他 OIDC client/双 `sub` 携带同一已验证标识命中唯一 `LoginIdentity` 时复用同一用户（`link_existing_login_identity`，`200`，不新建重复号）。
   - 若命中多个历史旧账号（`matching_user_count >= 2`），一律 fail-closed 拒绝为 `403 desktop-account-ambiguous`（`reason: "ambiguous-identity"`，携带 `activation_url` 与审计），严禁自动静默合并。
4. **官网双语隐私条款同步**：官网中英文隐私政策须同步补充说明「桌面首登基于已验证手机号/邮箱自动建档」条款。

## 2. `Sage v0.4.1` 零改动兼容线协议投影

服务端 `/api/desktop/account` 在执行本 `v2` 契约时，线协议严格满足已发版 `Sage v0.4.1` 客户端解析器：

| 线协议类型 | 适用状态 | 必选键与值约束 | `Sage v0.4.1` 兼容要点 |
|---|---|---|---|
| `DesktopAccountReadWireResponse` | `200`（`allow_existing` / `provision_personal` / `link_existing_login_identity`） | `state: "read"`；`account: { id, displayName, email }`（封闭对象） | `parseAccount` 要求 `displayName` 非空非空白；纯手机用户必须脱敏为 `138****8001` 形态，严禁裸露完整 11 位手机号；无邮箱时 `account.email` 必传空串 `""` 兼容 `strOrEmpty`（禁传 `null`） |
| `DesktopRefused403WireResponse` | `403`（`fallback_browser_first` / `rate_limited_browser_first` / `refused_ambiguous_identity`） | `state: "refused"`、`code`、`reason`、`activation_url`（`^https://[^\s]+$`） | 严格落入 `ALLOWED_REFUSAL_ENVELOPE_KEYS`；所有 `403` 均必带可跳转 `activation_url` 供桌面引导至浏览器完成验证或人工消歧 |

## 3. 决策分流与审计闭表

| 场景 | 关键前置条件 | 决策枚举 | HTTP / 错误码 | 审计事件（`contains_raw_pii: false`） |
|---|---|---|---|---|
| 已绑定稳态读 | `already_linked=true`（豁免限频） | `allow_existing` | `200` / `null` | `null`（稳态读不写建档审计） |
| 纯邮箱首登建档 | 已验证非空邮箱、未限频、零存量匹配 | `provision_personal` | `200` / `null` | `desktop.identity.auto_provisioned` |
| 纯 `+86` 手机首登建档 | `phone_number_verified=true` + `+86` 归一化（兼容 `email: null` / 缺省） | `provision_personal` | `200` / `null` | `desktop.identity.auto_provisioned` |
| 双 `sub` 命中 `LoginIdentity` | 未绑定、未限频、`matching_user_count=1` 且命中 `LoginIdentity` | `link_existing_login_identity` | `200` / `null` | `desktop.identity.linked_existing` |
| 联系未验证 / 非 `+86` 手机单轨 | 未绑定且无已验证邮箱或已验证 `+86` 手机 | `fallback_browser_first` | `403` / `desktop-account-not-linked` | `desktop.identity.browser_first_fallback` |
| 触发 IP 或手机号哈希限频 | 未绑定且 `ip_rate_limited` 或 `phone_hash_rate_limited` 为真 | `rate_limited_browser_first` | `403` / `desktop-account-not-linked` | `desktop.identity.rate_limited` |
| 历史多旧号冲突 | 未绑定、未限频且 `matching_user_count >= 2` | `refused_ambiguous_identity` | `403` / `desktop-account-ambiguous` | `desktop.identity.ambiguous_refused` |

审计摘要 `AuditEventDigest` 仅记录 `written: true`、`event_type`、64 位十六进制 `sub_hash` 与 `contains_raw_pii: false`；严禁在审计、日志、错误响应或业务表写入原始手机号、邮箱、subject、token 或完整 claims。

## 4. `D-72` 立即踢下线四场景与永久删号墓碑

1. **四类撤销触发全覆盖**：`single_desktop_session_revoke`（单桌面会话撤销）、`sign_out_all_devices`（全端下线）、`password_changed`（改密）与 `account_deleted`（删号）。
2. **双层即时拦截（`D72RevocationRecord`）**：服务端除写 `DesktopTokenRevocation` 即时拦截当前访问令牌（`access_token_blocked_immediately: true`）外，**必须同步撤销对应 OIDC Refresh Token / 授权或校验 `auth_time` 栅栏**（`oidc_refresh_token_or_auth_time_fenced: true`、`stale_refresh_exchange_blocked: true`），彻底封堵客户端凭旧 Refresh Token 刷新换发新访问令牌绕过撤销的路径。
3. **永久删号墓碑（`AccountDeletionTombstone`）**：完整继承 `D-88.3 / XREPO-15` 顺序——先写 `reason: "account_deleted"` 永久墓碑并在删除 `ExternalIdentity` 之前吊销全部桌面令牌且同步封堵 OIDC Refresh Token；鉴权命中墓碑无视 `iat` 一律返回 `401 desktop-token-revoked`（`reason: "account_deleted"`），严禁重入静默建档复活旧号。

## 5. 验证门禁与机器校验

- 机器 Schema：[sage-identity-provisioning-v2.schema.json](schemas/sage-identity-provisioning-v2.schema.json)（Draft 2020-12，全封闭 `additionalProperties: false`）。
- 黄金夹具：[contract-v2.fixtures.json](fixtures/identity-provisioning/contract-v2.fixtures.json)（10 正 + 10 反变异全覆盖 7 大场景、稳态读、墓碑与 D-72 撤销）。
- 校验入口：`node scripts/check-contracts.mjs --self-test`（由 `scripts/contracts/epoch16-checks.mjs` 与 `self-test-probes.mjs` 执行）。

**当前实现状态（2026-12-31）**：本文件与对应 `v2` Schema/夹具由 `Wave Auth-2c` 在 `Sage-Native-soul` 签发为 `Contract Epoch 1.6 (51/51)` 真源，待 `Sage-2.0` 下游锁步消费与真实端到端验证完成后方可宣告生产实装，不将契约发布汇报为线上已运行证据。
