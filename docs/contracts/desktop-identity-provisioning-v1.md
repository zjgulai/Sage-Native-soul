---
title: 桌面首登静默建档契约 v1
doc_type: api
module: integration
topic: desktop-identity-provisioning
status: stable
created: 2026-12-18
updated: 2026-12-26
owner: self
source: ai
---

# 桌面首登静默建档契约 v1

依据 [D-69](../architecture/sage-decisions-native-agenticos-stable.md#d-69)、[D-70](../architecture/sage-decisions-native-agenticos-stable.md#d-70)、[D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) 第 6、7 条与 [D-88.3](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)（`Contract Epoch 1.4`）。本文件合并并取代 `Sage/docs/specs/2026-11-25-account-identity-contract.md` 中的身份与首次登录条款，以及 `Sage-2.0/drafts/restricted-deploy/desktop-bearer-contract.md` §8；两份原文件保留作背景，冲突时以本文件为准。

**边界**：本契约只定义「已验证 IdP 主体如何映射到 Django 用户、个人账户与个人租户」，不授予经营权限；授权、scope 与治理角色分别见桌面 Bearer 契约、D-70 与 D-71。建档 ≠ 授权。

## 1. 身份与账号模型

- **外部身份**：`ExternalIdentity(issuer, subject, user, linked_at)`，`(issuer, subject)` 唯一。`issuer` 必须逐字比较，禁止前缀匹配；`subject` 是唯一登录键，不得用邮箱、手机、显示名、tenant domain、group claim、头像或设备 ID 替代。
- **issuer 示例**：Logto 原生应用使用同一 issuer；桌面 OIDC 与网站 OIDC 共享 `(issuer, subject)` 时视为同一外部身份。
- **账号**：Django 用户 + `BillingAccount(kind=personal, personal_owner)`，每用户只有一个个人账户；对外只使用 `BillingAccount.id` 与 `Tenant.id` 等 UUID。
- **租户**：按 D-70/D-86 第 6 条，个人建档同事务创建 `Tenant(kind=personal)`；`BillingAccount.tenant_id` 指向该个人租户。`BillingAccount` 仅作付款方，`Tenant` 承载治理主体。
- **映射表不是业务事实表**：`ExternalIdentity` 不得复制到订单、审计、`BusinessMatter`、artifact、日志或导出。原始 subject 不得进入这些面。

## 2. 桌面静默建档流程

桌面 bearer 请求经 `desktop_auth` 验签后进入与网站 OIDC 回调相同的身份解析入口 `identity_link`（唯一入口，桌面不建第二身份源）：

1. **查映射**：按 `(issuer, subject)` 查 `ExternalIdentity`。
2. **命中**：加载对应 Django user 与个人/激活账户，继续原有请求。
3. **未命中**：
   a. 先过防滥用闸门：同一 IP 3 次/时、10 次/日；同一设备指纹 2 次/日。超限返回 `429 PROVISIONING_RATE_LIMITED`，不建号。
   b. **严格仅限 `email_verified=true` 静默自动建号**；无已验证 email 时回退 browser-first 引导（`403 desktop-account-not-linked`），不建号。OIDC 统一读取标准声明 `phone_number_verified`，并在写边界对 `phone_number` 执行 `+` 前缀 E.164 归一化（`^\+[0-9]{7,20}$`）；手机单轨（仅 `phone_number_verified=true` 而 `email_verified` 非真）一律返回 `403 desktop-account-not-linked`，不得静默建号（`D-88.3 / XREPO-03`）。
   c. 以已验证 email 匹配存量 Django 用户；唯一已验证 email 命中后，归一化 `phone_number`（`phone_number_verified=true` 时）可作辅助绑定键参与唯一匹配：
      - 唯一匹配：创建 `ExternalIdentity` 并绑定；
      - 零匹配：同事务创建 Django user、个人 `Tenant`、个人 `BillingAccount` 与 `ExternalIdentity`；
      - 多重匹配、账号已删除或 disabled：fail closed，转人工，不自动合并（存在 `account_deleted` 永久墓碑时严禁按邮箱复活旧账号）。
   d. 写入审计事件（见 §5）。同事务失败则整体回滚；并发首登以 `(issuer, subject)` 唯一约束与事务锁保证幂等，冲突后重读已有映射。
4. **不得**用显示名、tenant domain、group claim、头像或设备 ID 绑定；**不得**凭相同邮箱自动合并账户。重复账号的合并只允许人工执行并留审计。
5. 建档成功后本次请求按正常鉴权继续，但仍需满足目标端点自身 scope、账户上下文与角色校验。

## 3. 绑定后与生命周期

- `(issuer, subject)` 是唯一键，后续登录不得按邮箱重新绑定。
- 邮箱或手机变化只更新 Logto 用户与 Django 资料，不改变映射；同一 Logto 用户不得创建多个 Django user。
- 已有重复账号的合并必须人工执行并留审计；不得用登录路径自动合并。
- 登出、撤销、删除必须覆盖：

| 事件 | 必须发生 |
|---|---|
| App 登出 | 撤销 refresh token；清空 main vault；清空运行时授权与投影读账本 |
| 官网登出 | 清 Django session；登出 Logto；清除相关 cookie |
| 改密/撤销 | 撤销 refresh token；使旧 session 与旧 authority snapshot 失效 |
| 账号删除 | 在删除 `ExternalIdentity` 之前写入永久 `account_deleted` 墓碑并调用 `revoke_all_user_desktop_tokens(user, reason="account_deleted")`；再删 `LoginIdentity`/`ExternalIdentity`、停用成员与用户、删除 Logto user/session；按法务规则处理 Django 计费数据；本地数据不回收 |
| Logto 用户删除 | 下次请求无映射 → fail closed；不得按邮箱复活旧账号 |

**账号注销永久墓碑（`D-88.3 / XREPO-15`）**：账号注销强制顺序为 `write_permanent_account_deleted_tombstone` → `revoke_all_user_desktop_tokens(reason="account_deleted") BEFORE deleting ExternalIdentity` → 删除身份/停用成员与用户 → 删除 Logto 用户与会话 → Sanbao 清理本地 vault、Credits 缓存、pending queue 与会话残留（并封堵 `refreshToken===null` 的 24h 离线主权旁路）。墓碑记录 `reason="account_deleted"`、`permanent=true`、`ignores_iat=true`、`auth_error_http=401`、`auth_error_code="desktop-token-revoked"`、`auth_error_reason="account_deleted"`；鉴权一旦命中墓碑，**无视 JWT `iat` 与 `revoked_before` 截止比较**一律拒绝为 `401 desktop-token-revoked` 并携带机器可读 `reason: "account_deleted"`，且严禁进入 D-69 静默建档分支（彻底封堵幽灵复活）。机器 Schema 见 [sage-identity-provisioning-v1.schema.json](schemas/sage-identity-provisioning-v1.schema.json) `$defs.AccountDeletionTombstone`。

删除传播覆盖：Django session、`ExternalIdentity`、Logto session/token、官网缓存、审计索引。App 本地 `$SAGE_ROOT` 不在云端删除射程，须在产品文案说明。

## 4. 数据治理与隐私

- `ExternalIdentity` 只存最小字段；不存 token、claims 全量、邮箱、手机、显示名或原始 provider 响应。
- 原始 subject 不得进入 `BusinessMatter` 事件、`AuthorityEvidence`、审计事件、日志、artifact、导出或备份目录以外的分析面。
- 审计只存 `sub_hash`、`ip_hash`、`device_hash`、`ua_hash` 等哈希；不存原始邮箱、subject、token、cookie 或完整 claims。
- 条款同意版本与时间由 Django 记录；正文以官网法律页为唯一来源，App 只显示链接与版本。
- 账号删除、导出、保留期与 legal hold 按既有数据分类执行；`ExternalIdentity` 随账号删除传播。
- 日志与错误响应不得包含 token、cookie、refresh token、完整 claims 或可重放 assertion。

## 5. 审计事件

事件类型：`desktop.identity.auto_provisioned`（新建）、`desktop.identity.linked_existing`（绑定存量）、`desktop.identity.browser_first_fallback`（回退）、`desktop.identity.rate_limited`（限流）。

字段闭表：

| 字段 | 说明 |
|---|---|
| `event_type` | 上述事件类型之一 |
| `issuer` | 规范化 issuer |
| `sub_hash` | 原始 subject 的 SHA-256，不存原值 |
| `email_verified` | boolean |
| `account_id` | 新建或匹配的 `BillingAccount` UUID；未建号时为空 |
| `ip_hash` | 客户端 IP 哈希 |
| `device_hash` | 设备指纹哈希 |
| `ua_hash` | User-Agent 哈希 |
| `decision` | `provisioned` / `linked` / `browser_first` / `rate_limited` / `refused` |
| `reason` | 具名原因码，不写 PII |
| `occurred_at` | ISO-8601 UTC |

审计写入失败不得静默放行建档；回退到 fail closed 并记录服务端错误（不含 PII）。

## 6. 失败语义与拒绝码

| 失败 | 结果 |
|---|---|
| Logto discovery / JWKS 不可达 | 登录与受保护 API fail closed；不得用缓存 assertion 执行写入 |
| ID token 校验失败 | 登录失败；具名错误码；不建 session、不建映射 |
| `(issuer, subject)` 无映射且无已验证 email | `403 desktop-account-not-linked`，返回 browser-first 引导（即使 `phone_number_verified=true` 亦不得手机单轨建号） |
| 命中 `account_deleted` 永久墓碑 | `401 desktop-token-revoked`，返回机器可读 `reason: "account_deleted"`；无视 `iat` 永拒幽灵复活 |
| 同一 `(issuer, subject)` 多重映射 | `403 desktop-account-ambiguous`；转人工；不自动选一个 |
| 账号 disabled / 删除中 | `403 desktop-account-disabled`；清理本地会话 |
| 防滥用阈值超限 | `429 PROVISIONING_RATE_LIMITED`；不建号 |
| 撤销失败 | 本地凭证仍立即清除；显示 signed-out / unavailable |
| token 过期且 refresh 失败 | 清会话；具名失败码；不得静默降级为本地身份执行受保护效果 |

`PROVISIONING_RATE_LIMITED`（`429`）与 `ACCOUNT_CONTEXT_REQUIRED`（`400`）已在 Stage 3（2026-12-19）正式纳入 [sage-desktop-bearer-v1.schema.json](sage-desktop-bearer-v1.schema.json) 拒绝码闭表与共享 fixtures；Store 服务端代码落地前仍以各端点 `implementation` 标注的目标/现行落差为准，不得将契约收录汇报为线上已跑通证据。

## 7. 配置与客户端

- 服务端配置沿用 `SAGE_DESKTOP_OIDC_ISSUER`、`SAGE_DESKTOP_OIDC_JWKS_URI`、`SAGE_DESKTOP_OIDC_AUDIENCE`、`SAGE_DESKTOP_OIDC_CLIENT_ID`、`SAGE_DESKTOP_OIDC_SCOPE`；缺失 fail-closed。
- 桌面客户端使用 Logto Native 应用 + PKCE，回调 `http://127.0.0.1:3000/callback`；`prompt=consent` 与 `offline_access` 必须同时出现才签发 refresh token。
- 桌面不建立第二身份源；网站与桌面共用同一 issuer 与 subject。

## 8. 验证门禁

实现完成后须覆盖：

1. 已验证 email 首次登录：同事务创建 user + personal Tenant + personal BillingAccount + ExternalIdentity；重复请求幂等。
2. 无已验证 email：回退 browser-first，不建号；返回 `desktop-account-not-linked`。
3. 防滥用：IP 3/时、10/日与设备 2/日触发 `429 PROVISIONING_RATE_LIMITED`。
4. 唯一邮箱匹配存量用户：绑定而不新建；多重匹配/disabled/删除中 fail closed，不自动合并。
5. 审计字段闭表与哈希脱敏；不出现原始 subject/email/token。
6. 删除传播覆盖 `ExternalIdentity`、session、token 与缓存；注销先写 `account_deleted` 永久墓碑并在删 `ExternalIdentity` 前吊销全部桌面令牌；注销后旧 JWT 与刷新换出的新 `iat` JWT 均 `401 desktop-token-revoked` + `reason="account_deleted"` 且不复活新号。
7. 手机单轨 `phone_number_verified=true` 且 `email_verified=false` 首次登录必须 `403 desktop-account-not-linked`；旧非标准 `phone_verified` 声明被 Schema 拒绝；`+`/无 `+` 手机归一化后仍仅作已验证邮箱下的辅助键。
8. 客户端读取共享契约的 consumer test 在 `SAGE_CONTRACTS_DIR` 存在时通过，单仓检出可见 skip。

**当前实现状态（2026-12-18）**：Store `desktop_auth.py` 仍只在映射存在时放行，缺失即 `desktop-account-not-linked`；`PROVISIONING_RATE_LIMITED` 尚未实现。本契约为目标态，不代表已上线。
