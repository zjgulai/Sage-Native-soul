---
title: Sage 三仓生态深度审计：打通度全景评估、Soul 宪法重构与细粒度协同作战蓝图
doc_type: analysis
module: sage-native-soul
topic: tri-repo-integration-and-soul-evolution
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: architecture-swarm
source: human+ai
---

# Sage 三仓生态深度审计：打通度全景评估、Soul 宪法重构与细粒度协同作战蓝图

> **只读核验基线（2026-12-21 一手代码与脚本实测）**
> - **仓库 2 · `Sage-Native-soul`（宪法、全景 PRD 与机器契约唯一真源，简称 Soul）**：`main @ 1f98992`（97 文件 / 19.16 MB；`docs/contracts/` 18 份 SHA-256 锁与 `ce84a87` 零变更）
> - **仓库 1 · `Sanbao`（桌面 AgenticOS「`Sage.app`」，简称 Sanbao）**：`main @ 90a58663b`（4,764 文件；`apps/sage-shell/src` 918 文件 / 244,905 行，`test/` 699 文件 / 170,151 行；出货真源 `packaging-sage/product.json = 0.2.11`；另注：特性分支 `feat/f3-cloud-ledger-billing-accounts-and-store-lifecycle` 已推进至 `061b68c11` / `ADR-0700`，尚未合入 `main`）
> - **仓库 3 · `Sage-2.0`（云端官网 + Sage Store V2 + 计费支付 + 桌面鉴权后端，简称 Sage-2.0 / Store）**：`main @ cc86a07`（3,305 文件；`backend/` 66,497 行 / 62 个线性迁移，`web-store/` Next.js 15 共 25,804 行，`digital-employees/` 1,972 文件；生产宿主机锚点 `276bd81b` 已挂牌 12 档正式商业 SKU 并切流 `Sage 0.2.11`）
> - **审计方法与纪律**：6 路并行只读专项取证（PRD 内在一致性、机器层与治理层、Sanbao 桌面源码、Sage-2.0 云端源码、跨仓接线对账、108 原子能力实盘映射）+ 交叉核验仲裁。所有结论、数字、文件路径与行号均对照一手源码与只读脚本实测核实，严禁将契约测试 Mock、静态注册表或文档声明折算为生产运行闭环。

---

## Executive Summary｜总司令部一页判断

### 一句话核心诊断

**三仓生态正处在「顶层经营哲学宏大、双端工程基建扎实，但中枢宪法内部分裂、跨端主干接口断裂、CI 防线实质空转、核心治理能力呈哑铃型断层」的关键转折点。**

Soul 已经做出了绝大多数研发团队做不到的事——沉淀了 12 条架构不变量、86 项决策、106 项术语、25 个领域实体、108 项 MECE 原子能力与 18 份 SHA-256 锁定契约。但当把它放到「**接近完美的指挥家与全场景设计师**」的尺子下逐行穿透代码比对时，暴露出两个本质现实：
1. **Soul 自己还没做到「无歧义自洽」**：核心事项 9 态在 PRD 总纲与机器契约间 **8/9 互不相交**、`RG-01..07` 七大回放门禁在夹具中有 **5/7 被语义掉包**、机器绑定契约把 6 条工作流标为 `runnable/active` 却与 7 份宪法声称的 `preparing` 正面冲突、同一人（李梁）同时被任命为同版本接口 owner 与唯一独立验收人直接违宪。
2. **三仓协同仍停留在「纸面锁步、代码分轨」**：综合打通度仅 **`56.5 / 100`**。双端 CI 均未检出 Soul，导致跨仓契约测试在远端 CI 中 **100% 静默跳过（仪器假绿）**；Store 单边强校验 `X-Billing-Account` 并新增 `account_context` 字段，导致 Sanbao `main` 商业 5 个核心端点联调 **100% 必败**；Store 代码层还埋着「商业开售开关与供给激活互斥」的生产级死锁；108 项原子能力中完整落地含测试的仅 **12 项（11.1%）**，跨仓 ID 追溯断裂率高达 **97.2%**。

### 核心量化仪表盘

| 评估维度 | 实测得分 / 分布 | 健康红线 | 一手实证核心判词 |
| :--- | :---: | :---: | :--- |
| **三仓综合打通度** | **`56.5 / 100`** | `>= 80` 且 0 P0 | 契约 64 · 接口 52 · 语义 55 · 流程 48 · 证据 62；骨架已钉死、实调已断链、CI 实质空转 |
| **Soul 指挥家指数** | **`62 / 100`** | `>= 90` | 做什么 65 · 做多深 55 · 怎么验 58 · 谁签字 48；理念 85 分，工程可执行性仅 48 分 |
| **108 原子能力落地** | **12 完整 / 60 部分 / 6 静态 / 30 缺失** | P0 0 缺失 | 完整率 `11.1%`，广义代码触达 `66.7%`；**P0 零代码缺口 16 项**（集中 D07/D06/D03/D01/D08）；另 **37 项下游已超前 Soul 台账** |
| **跨端 41 接口对齐** | **14 对齐 / 5 P0 断裂 / 4 漂移 / 15 服务端孤儿 / 2 双边未接** | 0 P0 断裂 | 商业只读 5 端点在 `Sanbao main` 必败；Wave 2 `artifacts/<slug>` 拉取客户端 0 调用；`bind-matter` 桌面双边未通 |
| **18 契约锁实效** | **18/18 SHA 一致 · CI 实跑 0%** | CI 100% 实跑 | `AccessPlan` / 4 核算器为 A 档真消费；`RG-01..07` 两仓均为测试内手写 Mock 假重放；`D04-05` 在 Sanbao 运行态 0 消费 |
| **跨仓缺陷汇总** | **75+ 项去重缺陷（含 22 项 P0）** | 0 P0 | Soul 内部 60 项（18 P0）+ 机器层 15 项（4 P0）+ 双仓/接线冲突（经去重归并） |

### 明天必须优先拆弹的 Top 5「一级火情（P0）」

| 排序 | 火情代号 | 爆发点（文件:行号） | 致命后果 | 24h 拆弹动作 |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **商业开售 vs 供给激活代码死锁** (`W4-01`) | `Sage-2.0:backend/store_v2_supply_admission.py:37-62,107` | 生产 12 档 SaaS/点数包已真钱开售，但 `assert_commercial_switches_locked()` 强制要求 4 个商业开关全 `False`，**只要开售打开，任何过审 Store 工作流都将被代码永久拒激活**。 | 将商业开售开关与 Store 工作流按次扣费开关物理拆分为独立开关（如 `STORE_SUPPLY_ACTIVATION_ENABLED`），同步写进 Soul D-87。 |
| **2** | **商业 5 端点联调 100% 必败** (`W5-01`) | `Sage-2.0:backend/desktop_billing.py:25-61,104` vs `Sanbao:apps/sage-shell/src/main/commerce/cloud-commerce-client.ts:37-58,331,510` | `Sanbao main @ 90a58663b` 不传 `X-Billing-Account`、`parseBilling()` `exact()` 拒收新增 `account_context`、白名单缺 3 码，5 个商务端点必返 `cloud-response-invalid`。（注：`feat/f3 @ 061b68c11` 已抢修但未合入 `main`） | 优先验收并合入 `feat/f3`（`8d7be9665..061b68c11`），补齐 `createCloudCommerceClient` 真实现消费测试。 |
| **3** | **双仓 CI 跨仓契约 100% 假绿** (`W2-01` / `W5-02`) | `Sanbao:.github/workflows/gate.yml` & `Sage-2.0:.github/workflows/gate.yml` | 两仓 CI 均未检出 Soul，所有 `describe.skipIf` / `@skipUnless` 跨仓契约测试在 CI 中 **100% 静默跳过仍报绿**，彻底失去契约防线。 | 双仓 `gate.yml` 按 `contracts-pin.json#soul_commit` 只读检出 Soul，注入 `SAGE_REQUIRE_CONTRACTS=1`，CI 下跳过即抛错判红。 |
| **4** | **Soul 状态机与 RG 门禁内部分裂** (`W1-12/13/14/15`) | `Soul:docs/product/sage-prd-native-operating-system-master-stable.md:150-279` vs `Soul:docs/contracts/sage-matter-event-replay-v1.schema.json` & `fixtures/.../contract.fixtures.json` | 事项 9 态 **8/9 不相交**、工单 8 阶段顺序错位且丢 3 异常态、**`RG-01..07` 有 5/7 在机器夹具中被掉包**、治理事件 14 PascalCase vs 9 kebab-case 完全脱节。 | 立项 **D-87** 裁定唯一状态机与事件真源，拆分 `RG-01..07`（业务重放）与 `RT-01..05`（运行时接入），同步改写 Schema、总纲与夹具。 |
| **5** | **D-67 逾期不判红 + 李梁违宪双重身份** (`W1-19` / `W2-02`) | `Soul:docs/contracts/README.md:43` + `Soul:docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md:43,105-107` + `Soul:scripts/check-evidence-sync.mjs:51-59` | 距 `2026-12-25` 死线仅剩 4 天，但 `check-evidence-sync.mjs` 逾期仅 WARN 仍返 `rc=0`；且李梁同时为同版本 Store 接口 owner 与唯一独立验收人，**签则违宪、不签则逾期**。 | ① 立即指定第三自然人或拆分跨仓单侧独立验收边界写入 `raci-roster.yaml`；② `check-evidence-sync.mjs` 逾期改为 `failed += 1` 强制 `rc=1` 并入 CI。 |

---

## 第一章｜三仓现状与打通程度全景量化体检

### 1.1 五维量化打通评分卡（总分：`56.5 / 100`）

采用加权评估模型：`综合打通度 = 契约层×25% + 接口层×25% + 语义层×20% + 流程层×15% + 证据层×15%`。

| 维度 | 权重 | 实测分 | 加权分 | 核心得分项（已做到） | 核心扣分项（实测断点） |
| :--- | :-: | :-: | :-: | :--- | :--- |
| **1. 契约层** | 25% | **64** | 16.00 | Soul 18/18 SHA-256 锁与 `check-contracts.mjs` 12/12 全绿；三仓 `contracts-pin.json` 哈希 100% 字节一致；双端已有千行消费测试骨架。 | 双端 CI 不检出 Soul 致跨仓契约实跑率 **0%**（-20）；`store-registration-access-v1` 等 4 份契约在 Store 0 消费、商业定价 `purchase-2026-12` 未入契约锁（-10）；`RG-01..07` 与部分 Bearer 策略为测试内手写 Mock（-6）。 |
| **2. 运行时接口层** | 25% | **52** | 13.00 | `desktop-store-client.ts`（10 路径）、`desktop-governance-client.ts`（6 路径）、`AccessPlan` 拉取/SHA-256 核验/回执上报及 `/mcp/v1` JSON-RPC 2.0 基本对齐。 | 商业只读 5 端点在 `Sanbao main` 因 `X-Billing-Account` + `account_context` + 错误码三重断裂 100% 必败（-22）；Wave 2 `/artifacts/<slug>` 客户端零调用（-8）；治理写缺 `desktop.governance.write`、缺角色校验与审计（-6）；`bind-matter`/`confirm-matter-receipt` 桌面双边未接（-6）；15 服务端孤儿 + D-69 未建档（-6）。 |
| **3. 语义层** | 20% | **55** | 11.00 | 53 席 `MGT-001..003` / `AGT-001..050` 在 Soul↔Sanbao 全对齐；UD-29 12 档官方 SKU 与 `purchase-2026-12` 在 Soul↔Store 数值 100% 一致；15 条核心事项事件与 5 桶 `SanbaoBucket` 对齐。 | 工作流 ID 6/8/9/13/25 多口径 + 4 旧别名 + 发布态与 4/8 席位错配（-12）；9 态事项与 8 阶段工单在业务代码退化或零落地（-10）；Sanbao 94 技能与 Store 3 技能 **0 交集**（-10）；错误码双向不闭合（-7）；版本号四轨分叉 + `workforce.json` 越界 `AGT-051..102`（-6）。 |
| **4. 流程层** | 15% | **48** | 7.20 | 三仓均引用至 `D-86`；`milestone/wave0-4..9` 曾协同封版；UD-29 冻结 Soul 与 Store 在 9 分钟内联动落盘。 | Store `6d8f831` 破坏性接口变更未与 Sanbao 锁步 PR，断链 33 小时（-22）；`v0.2.11` 仅单仓打标且 Sanbao 壳内并存三套版本（-12）；双仓 CI 脱离 Soul 门禁（-10）；D-69/D-71 长期滞留过渡态（-8）。 |
| **5. 证据层** | 15% | **62** | 9.30 | Soul 本地 `check-contracts.mjs`（12/12）与 `check-evidence-sync.mjs`（14/14）可执行；`1f98992` 诚实标注独立验收仍 `PENDING`；`pages.yml` 接入 7 门宪法校验。 | Soul `README`/路线图仍引用陈旧锚点 `d8b04e2` / `5e46681c` 与「官网滞留 `0.2.7`」（-14）；`check-evidence-sync.mjs` 零覆盖 Store、未入 CI 且逾期不判红（-12）；D-67 3 包 `oral-relayed` + 11 份 DEV-00 全待签（-12）。 |
| **综合总分** | **100%** | **56.5** | **56.50** | **现状定性：骨架已钉死、关键链路已断裂、CI 防线空转** | **未达 Wave 2 联调与跨仓锁步发版门槛（门槛建议 ≥ 80 且 0 个 P0 断点）** |

---

### 1.2 契约层深度解剖：18 份 SHA-256 锁的「真绿与假绿分层」

三仓 `contracts-pin.json` 均锁定 Soul commit `ce84a87d`（`soul_pin_sha256: 7f84f0db...0ff0262`），且 `ce84a87..1f98992` 间 `docs/contracts/` 零字节变更，表面看似 100% 同步。但穿透源码实测（Sanbao 实跑 8 契约 spec `118/118 PASS`；Sage-2.0 实跑 `desktop_contract_tests` `35/35 OK`），**18 份契约的真实消费深度呈现极端三档分化**：

| 契约族（受锁文件数） | Sanbao 真实消费深度 | Sage-2.0 真实消费深度 | CI 实跑状态 | 真伪穿刺结论 |
| :--- | :--- | :--- | :---: | :--- |
| **A 档 · `AccessPlan / AccessReceipt` v1（4 份）** | **真消费（4.5/5）**：`access-plan-coordinator.ts`、`item-mounters.ts`、`receipt-queue.ts`、`pairing-drawer.tsx` 36 文件落地 5 桶干跑/防篡改/0600 回执队列。 | **真消费（4.0/5）**：`store_v2_access.py`（985 行）落地 HMAC-SHA256 签名、`read_only` 锁、5 桶映射与四态幂等回执。 | **双仓 CI 均 0%（全 skip）** | **最健康的跨端契约**；唯一主断链是 Wave 2 `artifacts/<slug>` 包体下载桥客户端未调用，且 `KnownSemanticEngineInterface` 12 项白名单在 Schema 中被 **0 处引用**。 |
| **A 档 · 四大确定性核算器 v1（2 份）** | **真消费（4.5/5）**：`deterministic-calculators.ts`（780L，BigInt `10^18` `ROUND_HALF_UP`）13/13 实算通过。 | **纯夹具自验（1.0/5）**：无服务端核算引擎，测试内仅临时用 `Decimal` 算单字段验夹具自洽。 | **双仓 CI 均 0%** | 桌面端实现极强，但存 **JPY×100**、毛利必填冲突、Schema 缺公式语义，且旧版浮点引擎 `overseas-commerce-engine.ts` 仍在仓内并存。 |
| **B+ 档 · 桌面 Bearer v1.1（2 份）** | **主干半通（3.5/5）**：`desktop-store-client` 通，但 `main` 上 `cloud-commerce-client` 缺 `X-Billing-Account` 且 `exact()` 拒收 `account_context`（`feat/f3` 抢修中）。 | **主干半通（3.5/5）**：JWKS 验签与大部分拒绝码已落；但缺 `voc_dataset`、`desktop.governance.write`、桌面 `bind-matter` 转发与即时踢下线。 | **双仓 CI 均 0%** | `desktop-bearer-contract.spec.ts:74-97` 的 `evaluateAccountContextPolicy()` 为测试内手写模拟，漏测了真实 `cloud-commerce-client.ts`，导致线上必败断裂未能被拦住。 |
| **B 档 · 首链/冷启动绑定 v1（2 份）** | **测试期镜像对齐（3.5/5）**：`src/` 直接读 JSON 为 0，靠 TS 镜像对齐；**三套冷启动包全漏 `AGT-005`**。 | **内部桥接对齐（3.5/5）**：`store_v2_registry.py` 与 `store_v2_wave2_bundles.py` 对齐，但缺 JSON Schema 约束。 | **双仓 CI 均 0%** | `capability-binding.v1.json` 写死 6 条工作流 `runnable/active`，与 7 份宪法声称的 `preparing` 正面冲突；新草案 `capability-binding.v2.json` 滞留 `drafts/` 未入锁。 |
| **C 档 · `D04-05` 卖家脱敏 v1（2 份）** | **运行态 0 消费（1.5/5）**：`src/` 运行态 18 条正则命中为 **0**，仅构建期壳层静态门禁与契约自测。 | **真落地标杆（5.0/5）**：`store_v2_serializers.py:37-238` 18 正则 + `strip_internal_fields` + CI 断路器双层拦截。 | **双仓 CI 均 0%** | 规则集自身（18 条正则）漏掉了 Soul 详案 C.3.2 要求的近半数禁词（`ORV-*`、`FLOW-*`、`SKILL-MGT-*`、`cost_micros`、`MCP` 等）。 |
| **C 档 · 事项与 `RG-01..07` 双层重放 v1（2 份）** | **测试 Mock 假重放（2.0/5）**：仅 15 事件真运行；`matter-event-replay-contract.spec.ts:120-149` 是 **29 行手写布尔 if/else Mock**，未调 `projectBusinessMatter`。 | **测试 Mock 假重放（1.0/5）**：无云端事项状态机；`desktop_contract_tests.py:218-311` 用 **17 行硬编码函数**仅验 JSON 字典。 | **双仓 CI 均 0%** | **最高危假绿源**：不仅双端都在用 Mock 跑契约测试，而且 Soul 夹具里 `RG-01..07` 有 **5/7 被语义掉包**。 |
| **C 档 · Store 注册与接入 v1（3 份，175KB）** | **仅校验 SHA-256（1.0/5）**：0 行为单测。 | **0 引用（0/5）**：未接入 `desktop_contract_tests.py`。 | **双仓 CI 均 0%** | 体积最大的 3 份契约在双仓实质「只锁不测」。 |
| **C 档 · `desktop-identity-provisioning-v1.md`（1 份）** | **纯散文锁哈希（1.0/5）**：`src/` 对 `device_fingerprint` / `personal_account` 0 命中。 | **未实现建档（1.0/5）**：`desktop_auth.py:249` 仍直接 `403 desktop-account-not-linked`，限流 `120/60 每 15m` 偏离契约 40 倍。 | **无机器校验** | 必须从 Markdown 升级为 JSON Schema + Fixture。 |

---

### 1.3 运行时接口层对账：41 个跨端端点全景实况

全量排查 Sanbao ↔ Sage-2.0 的 **41 个**跨端桌面/MCP 端点（另含 2 个供外部 CLI 使用的 `/oauth/device` 与 `/oauth/token` 隔离通路）：

| 接口域 | 端点数 | 已对齐 | P0 协议断裂 | 字段/权限漂移 | 服务端孤儿 | 契约双边未接 | 核心代码级诊断 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :--- |
| **商业只读与身份** (`/api/desktop/{account,billing,subscriptions,usage,orders*}`) | 6 | 0 | **5** | 1 | 0 | 0 | `Sanbao main` `cloud-commerce-client.ts` 未传 `X-Billing-Account`、`exact()` 拒收 `account_context`、白名单缺 3 码；`GET /account` 对正常已建档用户每次读取都扣建档限流桶（`desktop_auth.py:283`）。**注：`feat/f3 @ 061b68c11` 已在分支修复 5 端点透传与 429 保态，待合入 `main`。** |
| **Store 运行与 AccessPlan** (`/api/desktop/store/*`) | 25 | **10** | 0 | 0 | **12**（含 P0 `/artifacts/<slug>`） | **2**（`bind-matter`, `confirm-matter-receipt`） | `accounts/runs/drafts/sentiment/quotes/appeal/access-plans/receipt` 10 端点主干对齐；但 Wave 2 签名包体下载桥 `/access-plans/{code}/artifacts/{slug}` 客户端 **0 调用**；首链 `bind-matter` 与 `confirm-matter-receipt` 仅在 Web `/api/store/v1/runs/*` 存在，桌面 Bearer 返回 `404`；另有 `workflows/signups/files/cancel/accept` 等 11 端点闲置（`feat/f3` 正接回部分）。 |
| **桌面治理端口** (`/api/desktop/{connectors,knowledge,automations,operations}/*`) | 9 | **3** | 0 | **3** | **3**（`probe`, `revoke`, `automations`） | 0 | `impact/resource-tree/query-preview` 对齐；3 个写端点（`validate-range`, `retry`, `reconcile`）全部借用 `desktop.commerce.read`（未切 D-71 `desktop.governance.write`）、全量无 `AuditEvent`，且 `validate-range` 漏调 `_require_manager`；`retry/reconcile` 发出 3 个溢出错误码不在 Soul 87 码闭表。 |
| **Remote MCP 通道** (`/mcp/v1`) | 1 | **1** | 0 | 0 | 0 | 0 | `headless-workflow-executor.ts` 与 `store_mcp.py:410` JSON-RPC 2.0 对齐，但受生产 8 工作流全 `preparing` 门控返 `WORKFLOW_NOT_READY`。 |
| **总计** | **41** | **14 (34.1%)** | **5 (12.2%)** | **4 (9.8%)** | **15 (36.6%)** | **2 (4.9%)** | **端到端可用对齐率仅 34.1%；消除 P0 断裂与补接 `artifacts` / `bind-matter` 为第一要务。** |

---

### 1.4 语义层与资产目录的九大分裂实证

1. **事项 9 态 & 工单 8 阶段彻底脱节**：Soul 总纲 9 态 ≠ Soul 重放 Schema 9 态（8/9 不相交）≠ Sanbao `business-matter.ts:26-44`（6 态 `BusinessMatterStage` + 5 态 `BusinessMatterOutcome`，kebab-case）；工单 8 阶段 `STG-01..08` 在 Sanbao 与 Sage-2.0 业务源码中 **0 命中**。
2. **Store 工作流多口径撞车（6 / 8 / 9 / 13 / 25）**：Soul 宪法宣称生产 **8** 条全 `preparing`；`capability-binding.v1.json` 标 **6** 条 `runnable/active`；Sanbao `store-workflow-catalog.ts:36-184` 硬编码 **9** 条，含 **4 个旧别名**（`industrial-content-audit`、`external-data-collection`、`product-storyboard`、`viral-video-replication`）、错将 `user-sentiment-analysis` 标为 `released/可试跑`、**4/8 主责席位与 Soul/Store 冲突**（如 `ad-diagnosis` 写 `AGT-032` vs 真源 `AGT-023`；`content-review` 写 `AGT-022` vs 真源 `AGT-030`；`voc-opportunity-insight` 写 `AGT-008` vs 真源 `AGT-006`）；Sage-2.0 后端 `ASSET_REGISTRY` **25** 项 vs `web-store` 静态目录 **13** 项且 `biz_domain_id` 漂移。
3. **技能 ID 体系零交集与「202 技能」实态拆解**：Sanbao 所谓「202 技能」实为 `skill-sop-catalog-a`（101）+ `catalog-b`（101）；叠加 `catalog-c`（159，含 143 `p2s-`）总池达 **361 条**（251 绑定 / **110 孤儿** / **94 条完整物化 `SKILL.md` 正文**）。而 Sanbao 94 技能与 Store `store_v2_registry.py` 3 技能 **交集为 0**；`store-workflow-catalog.ts` 中 **8/9 条工作流的 `skillIds` 在 361 池中全部悬空**；Soul 契约使用 `SKILL-AGT-*` / `DUTY-*`，三仓完全割裂。
4. **53 席标准目录 vs Sage-2.0 越界 102 席**：Soul ↔ Sanbao 53 席（3 MGT + 50 AGT）中文名号 **53/53 一致**；但 `Sage-2.0:digital-employees/workforce.json` **缺失全部 3 席 MGT**，却越界多出 **`AGT-051..102`（52 席）**，直接违背 Soul `seat_id_pattern` 正则与自己后端 `store_v2_wave2_bundles.py:44` 的正则锁。
5. **三套冷启动包 100% 漏装独立控制席位 `AGT-005`**：Sanbao `cold-start-skill-bodies-{growth,launch,expansion}.ts` 全部遗漏 Soul `seat-bindings.v1.json` 必选席位 **`AGT-005`（守衡·内控审计与独立复核）**，新品包另漏 `AGT-008` 并多出 `AGT-024`。
6. **知识库模型正交冲突**：Sanbao `knowledge-access.ts:16-34` 与 Sage-2.0 `desktop_governance/api.py:457-628` 实现的是 **6 层单选组织归属隔离域**（`personal/org/business_domain/business_scenario/company/sage_pack`），而 Soul D-54 定义的是 **4 层受控经营资产治理库**（口径字典/正式知识/候选池/记忆）。
7. **`L0–L4` 与 `Wave` 术语严重过载**：`L0-L4` 在三仓同时指代执行控制级、管理决策阶梯、技能/验证等级、MCP 工具折叠级与路由层级；`Wave` 同时指路线图 Wave 1–4、D-62 首批 18 包拓扑波 1/波 2、DEV-10 平台底座三波、Sanbao 内部 Wave M1–M6 & F1–F3。
8. **错误码双向不闭合**：Soul 87 码（混杂 40 kebab + 46 UPPER + 1 `FORBIDDEN`）缺失 10+ 宪法散文错误码与 3 个 Store 实发治理码；Sanbao 白名单仅收 20 码，导致未收录码全部坍塌为模糊的 `cloud-response-invalid`。
9. **版本号四轨分叉与基线倒挂**：Sanbao 同仓存在 `packaging-sage/product.json = 0.2.11`、`README = 0.2.10`、`apps/sage-shell = 0.1.11`、根 `package.json = 2.0.0`（运行态 DSH `0.2.2-rc.5` vs `vendor/` 只读参照 `0.2.1-rc.5`）；Sage-2.0 已上线 `0.2.11` 公证下载并退役旧 `8003` 栈，但 Soul 路线图仍写「官网滞留 `0.2.7`、旧 `8003` 待退」。

---

### 1.5 原子能力层（108 项）、模块（M01–M13）与控制面服务（SVC-01–08）全景实测

#### (1) 108 项原子能力按十大域覆盖分布（哑铃形态）

> 全量 108 项核验底稿已随本目录交付：`w6-capability-matrix.csv`（109 行 = 表头 + 108 项，70,735 B，SHA-256 `665e6ef68a6c6d86aba928d8adf7dfd48e761699e6ce184a1b41b0fabb8e9093`）与 `w6-grep-raw.csv`（109 行 = 表头 + 108 项，40,130 B，SHA-256 `31bbd6b2e28fc1272ee441854a9878db0f45d90430eced524945387b541afe3a`）。
> 列口径说明：`sanbao_*` 列对应桌面真仓 `Sage`，非 `Sanbao`；`sanbao_evidence` 72/108 行、`sage2_evidence` 37/108 行含 `路径:行号`（其余 36 / 71 行为缺口或说明文本）；`soul_evidence_20261215` 108/108 行为状态枚举（`DESIGN` 39 / `GAP` 28 / `IMPL-PART` 27 / `IMPL-GATE` 8 / `SPEC-ONLY` 6），不含 `文件:行号`。既有统计口径与结论不变。

| 域 ID | 能力域名称 | 总项 | P0 | 已实现含测试 | 部分实现 | 仅静态/文档 | 缺失 | 广义代码覆盖 | P0 零代码缺口 | 核心短板画像 |
| :-: | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :--- |
| `D01` | 租户、主体、多维配置与目标组合 | 11 | 8 | 1 | 5 | 1 | 4 | 54.5% | **2** | 缺 `D01-04/05` 跨平台主数据与长期对象档案；缺独立 `Tenant`/`OrgUnit` |
| `D02` | 信号感知、去重受理与主动立项 | 9 | 5 | 1 | 4 | 0 | 4 | 55.6% | **1** | 缺 `D02-03` `case_dedupe_key` 幂等去重与 `FLOW-07` 止损保护电路 |
| `D03` | 经营事项内核与双层闭环状态机 | 12 | 8 | 1 | 6 | 0 | 5 | 58.3% | **2** | 缺 `D03-04` 三类不可变保障事件、`D03-05` `STG-01..08` 工单阶段协议 |
| `D04` | 业务价值流与场景专业能力引擎 | 13 | 8 | 2 | 8 | 3 | 0 | 76.9% | **2** | `D04-01/02` 主链与 BVS-01..09 仅静态；核算器与 VOC 执行器推进显著 |
| `D05` | 3+50 专家目录、企业身份与受控组队 | 12 | 7 | 1 | 9 | 0 | 2 | 83.3% | **1** | DAG Fan-out 与不可变台账已落地；缺 `D05-03` 企业专家长期身份库与生命周期引擎 |
| `D06` | 经营语义、指标口径与四层知识记忆 | 11 | 7 | 1 | 7 | 0 | 3 | 72.7% | **2** | 本地 Hybrid RAG 强，但 `D06-01/02/03` 权威指标口径与维度绑定全缺 |
| `D07` | 独立复核、规则例外、风险承接与收件 | 10 | 8 | **0** | 3 | 0 | **7** | **30.0%** | **5** | **全场最薄弱短板**：`D07-01/04/05/06/09` 五项核心 P0 全部 0 代码 |
| `D08` | 分域权威受理、执行网关与能力准入 | 11 | 10 | 1 | 9 | 0 | 1 | 90.9% | **1** | 写冻结/7D 门禁/AccessPlan 扎实；缺 `D08-07` 平行未受控写入口 L1 封顶守卫 |
| `D09` | 结果复核、增量归因、承诺权利与审计 | 10 | 3 | **0** | 4 | 2 | 4 | **40.0%** | 0 | 缺因果增量归因、`BusinessCommitment` / `BusinessRight` 台账与独立利润核算 |
| `D10` | 端云控制面、桌面壳层与商业冷启动 | 9 | 5 | **4** | 5 | 0 | **0** | **100.0%** | 0 | 壳层、零遥测、Diff 工作台与计费支付最强；缺 `control_plane` 增量同步 |
| **合计** | **10 域 · 36 子模块** | **108** | **69** | **12 (11.1%)** | **60 (55.6%)** | **6 (5.6%)** | **30 (27.8%)** | **66.7%** | **16** | **典型哑铃结构：壳层/安全/支付强（D08/D10），经营治理内核极薄（D07/D09/D03）** |

- **令人振奋的反向超前**：近一周双仓已将 **37 项**能力推进至领先 Soul 原始静态台账（`2026-12-15`）的代码态，且孵化出大量 Soul 108 项未收录的高价值反向能力（Sanbao 的 Skill AST 投毒扫描、CSV PII 脱敏、SSRF 守卫、保公式 Excel 写回、局域网扫码审批、30s 零遥测探针；Sage-2.0 的双通道真钱支付、4 阶段非 root 只读安全容器、独立出网白名单代理 `egress_proxy.py`）。
- **双仓模块成熟度对比（0～5 分）**：
  - **Sanbao 桌面壳层 `M01～M13`**：均分 **3.35 / 5**（`M09 扩展 4.5`、`M01 新任务 / M13 设置 4.0`、`M07/M08/M11 3.5` 最强；`M04 进行中 / M05 收件 / M10 自动化 2.5` 偏弱），UI 已推进至 **148 屏**（超前 Soul 133 画板），但 25 实体在 `src/` 仅命中 `BusinessMatter` 与 `ActionIntent` 2 个。
  - **Sage-2.0 云端控制面 `SVC-01～08`**：均分仅 **1.44 / 5**（`SVC-01/SVC-08 0.5`、`SVC-04 1.0`、`SVC-02/05/06 1.5`、`SVC-03/07 2.0`），尚未创建独立 `backend/control_plane/` 应用，租户上下文解析分裂为 **6 套独立函数**；但 **商业计费支付（4.2/5）**、**安全基建与容器运维（4.0/5）**、**Store V2 三权五门架构（3.5/5）** 高度成熟。

---

## 第二章｜第一件事（上）：仓库 2（Soul）缺陷与内在矛盾深度剖析

Soul 的定位是三仓的「**最高宪法、全场景设计师与工程指挥家**」。但经 W1（文档层 60 条缺陷）与 W2（机器层 15 条缺陷）交叉核验，Soul 当前「指挥家」综合得分仅 **`62 / 100`**（理念深度 85 分，工程可执行性 48 分）。

### 2.1 四大结构性总病根（一切漂移与矛盾的发源地）

1. **总病根 A｜「历史决策日志」与「现行生效规范」混为一谈，且人为封杀 `D-87+`**
   - `docs/architecture/sage-decisions-native-agenticos-stable.md` 已膨胀至 **504 KB / 3,209 行**，且 `scripts/soul_gate_checks.py:192` 硬编码封杀 `D-87+`。为了死守「86 项决策分母不变」，后续重大变动（`UD-29` 商业冻结、`D-74` 排期反转、`D-78` 净室勘误、`D-12` 塞入 `E1–E99`、`D-86` 打包 24 项异构决议）全部被迫用「删除线 + 末尾原位补记」硬塞进旧条目，导致**前半段说 A、后半段说 B**，AI 代理和人类研发按行号定位极易读错生效口径。
2. **总病根 B｜「一条事实只有一个家」在自己家里系统性失守**
   - 8 类高频变动事实在稳定区被全文复写在 **3～7 份**文档中：`purchase-2026-12` 商业参数（7 份，定价全表完整抄写 3 次）、`8 条工作流 preparing`（7 份）、`Sanbao 5 桶`（7 份）、`D-67 2026-12-25`（6 份）、`d8b04e2/abc5ce6` 冻结锚点（6 份）、`冷启动 [5,5,6]`（5 份）、`GATE-RUN-7D`（4 份）、`GATE-ADM-7D`（3 份）。每次迭代必须手工改 5～7 处，必然漏改并催生互相打架的「多版本真相」。
3. **总病根 C｜现有 7 大宪法门禁「只查皮毛数字、对语义与契约失明」**
   - `gate_soul_constitution.py` 仅校验标量分母（86/106/25/108/53/18）和 3 个历史黑名单词，**放过了全部 18 条 P0 语义分裂与契约冲突**；`check-evidence-sync.mjs` 对逾期 `oral-relayed` 仅打印警告仍返 `rc=0` 且未进 CI；`verify-pin.mjs` 不检 `soul_pin_sha256` 也不检 18 份文件完备集合；`sync_prd_blueprint_html.py` 仅正则覆写 4MB HTML 中的 7 个字段，其余实体、SVG 状态机与矩阵停留在历史快照，造成「门禁全绿、内容腐化」。
4. **总病根 D｜`stable` 稳定层大面积反向硬依赖 `drafts/`，草案与宪法边界击穿**
   - `AGENTS.md`、`README.md`、`docs/index.html`（12 处）、四件套 PRD、治理台账乃至宪法 Gate 2 脚本（`soul_gate_checks.py:134-136`）全部反向依赖 `drafts/`；`build_pages_site.py:40-43,180-185` 还将 `drafts/docs` 与 `drafts/analysis` 打包到公开 GitHub Pages；`drafts/docs/store-contracts/` 残留过期旧契约副本；`.kiro/steering/planning-context.md` 以 `inclusion: auto` + `status: stable` 自动向本地 Agent 注入滞留 `2026-12-15`（五仓/D-58 时期）的过期上下文。

---

### 2.2 仓库 2 全部 18+4 项 P0 级硬矛盾清单（全量文件:行号铁证）

| 归类 | 矛盾 ID | 致命矛盾描述 | 冲突双方一手坐标（Soul / 下游） | 对下游的直接杀伤 |
| :--- | :--- | :--- | :--- | :--- |
| **状态机与门禁分裂** | **S-P0-01** (`W1-12`) | **事项 9 态 8/9 不相交**：总纲为 `draft/initiated/in_progress/delivered_observing/outcome_reviewed_met/missed/closed_with_obligations/fully_settled/reopened`；Schema 为 `draft/clarifying/authorized/executing/delivering/observing/outcome_review_due/closed/stopped` | `Soul:docs/product/sage-prd-native-operating-system-master-stable.md:150-181` vs `Soul:docs/contracts/sage-matter-event-replay-v1.schema.json` (`MatterLifecycleState`) | 双端若分别按总纲与 Schema 编码，状态机 100% 无法互通，D-01/D-29/D-30 未结义务与受控重开直接丢失。 |
| | **S-P0-02** (`W1-13`) | **工单 8 阶段错位且丢 3 异常态**：总纲 `STG-01..08` + `waiting/rework_required/frozen` vs Schema `intake..accepted_or_rolled_back`（无 `STG-02/03`、`independent_review` 顺序倒错、无异常态） | `Soul:...master-stable.md:183-189` vs `Soul:docs/contracts/sage-matter-event-replay-v1.schema.json` (`CaseStageState`) | 止损冻结 `frozen` 与返工 `rework_required` 无法合法落入回放事件流。 |
| | **S-P0-03** (`W1-14`) | **`RG-01..07` 有 5/7 在机器夹具中被掉包**：总纲 `RG-02/04/05/06/07` 分别为晚到重开/三类拦停止损/专家拆合退/并发防重与 L1 封顶/离线禁写合并；夹具掉包为 `GATE-RUN-7D` / 未知超时盲重试 / 撤权后执行 / 停跑释额 / 摘要防篡改 | `Soul:...master-stable.md:261-279` & `roadmap:93` vs `Soul:docs/contracts/fixtures/matter-event-replay/contract.fixtures.json` (`rg_gate_bundles`) | 制造史诗级假绿：双仓跑通机器 `RG-01..07` 后，最核心的 5 项经营/并发/离线/专家不变量实际 0 测试。 |
| | **S-P0-04** (`W1-15`) | **治理事件名与集合彻底分裂**：总纲 5 编排 + 9 治理 = 14 个 PascalCase 事件 vs Schema 9 个 kebab-case `GovernanceEventType` | `Soul:...master-stable.md:198-208` vs `Soul:docs/contracts/sage-matter-event-replay-v1.schema.json` | 端云事件总线无法统一订阅规则例外、止损、专家生命周期与预留对账事件。 |
| **契约与宪法正面撞车** | **S-P0-05** (`W1-16`) | **工作流可运行态正面冲突**：受锁真源 `capability-binding.v1.json` 标 `CB-FC-001..007` 全为 `status:"active", store_registry_state:"runnable"` vs 7 份宪法文档声明生产 8 条工作流全 `preparing` | `Soul:docs/contracts/bindings/capability-binding.v1.json` vs `AGENTS.md:52`, `roadmap:32,48,111`, `governance-ledger:203` | 按 D-68「冲突以 `docs/contracts/` 为准」，下游直读该契约会错误放行未过三权评审的工作流。 |
| | **S-P0-06** (`W1-01`) | **`AccessPlan/Receipt` 状态计数三方打架**：总纲称「聚合六态」、六类标准 6 态漏 `pending/unknown`、Schema 实为 `PlanState`(7) / `ReceiptOverallState`(5) / `OperationResult`(6) | `Soul:...master-stable.md:287`, `six-type-standard:45` vs `sage-access-plan-v1.schema.json` | 下游混淆计划态与回执聚合态，引发 `expired/pending/unknown` 漏判。 |
| | **S-P0-07** (`W1-02`) | **Bearer 端点与拒绝码三版本共存**：`11+10` / `11+13 & 83码`（蓝图 HTML）/ `12+13 & 87码`（Schema） | `decisions:2078,2409`, `blueprint-stable.html:1434` vs `sage-desktop-bearer-v1.schema.json` | 开发者按旧数实现会漏掉 `store-accounts` 与 `ACCOUNT_CONTEXT_REQUIRED` 等新码。 |
| | **S-P0-08** (`W1-17`) | **四大核算器失败码全失配**：详案 D.8 要求 `NEED_INPUT` / `infeasible:true` / `SAMPLE_INSUFFICIENT` / `UNVERIFIED_COST_BASIS`；Schema 统一为 `INDETERMINATE_MISSING_INPUT`（全 0 命中） | `Soul:...modules-and-nodes-spec-stable.md:579-582` vs `sage-deterministic-calculators-v1.schema.json` | 工作流无法据此判定 `SAMPLE_INSUFFICIENT`（`<=29` 条评论免扣 0 Credit）或毛利亏损 `infeasible`。 |
| | **S-P0-09** (`W1-18`) | **`D04-05` 脱敏 18 正则漏掉详案 C.3.2 近半数禁词**：漏 `ORV-*`、`FLOW-*`、`SKILL-MGT-*`、`SRC-017`、`cost_micros`、`MCP`、`Playbook`、`Harness`、`Apify` 等 | `Soul:...modules-and-nodes-spec-stable.md:286-293` vs `sage-d04-05-seller-sanitization-v1.json` | 即使完全按受锁 JSON 执行脱敏，仍会向卖家暴露大量内部工程黑话与评审单号。 |
| | **S-P0-10** (`W2-03`) | **`KnownSemanticEngineInterface` 为 Schema 孤儿定义**：12 项白名单被 `$ref` 0 次，下游 `Sage-2.0` 已出现 10+ 越界/非法格式值（如 `mcp-ad-diag-v1`、`desktop-workbench-v2-spec`、默认 `'v1'`） | `Soul:docs/contracts/sage-access-plan-v1.schema.json:133-158` vs `Sage-2.0:store_v2_registry.py` & `catalog-wave2.ts` | 跨版本兼容引擎白名单形同虚设，非法版本号自由穿透。 |
| | **S-P0-11** (`W1-42`) | **10+ 宪法级强制错误码在契约中 0 定义**：`BLOCKED_OFFLINE_AUTHORITY_REQUIRED`、`426 UPGRADE_REQUIRED`、`HOST_VERSION_UNSUPPORTED`、`STAFF_PERMISSION_REQUIRED`、`HARD_BLOCK` 等散落散文 | `master-stable.md:103,264`, `roadmap:186`, `migration-std:45` vs 全 18 份契约 0 命中 | 双端硬编码各自拼写，Fail-Closed 拦截与客户端提示必然错配。 |
| **治理、商业与排期倒挂** | **S-P0-12** (`W1-19`) | **李梁兼任同版本接口 owner 与唯一独立验收人直接违宪**：`contracts/README:43` 严令「接口 owner 不参与同版本独立验收签认」，但同版本 `v1.0.0-constitution-d86` 全部由李梁两肩挑 | `contracts/README.md:43`, `cross-repo-dev-stable.md:23` vs `governance-ledger:43,105-107` | 形成规则死锁：2026-12-25 死线签也违宪、不签也逾期。 |
| | **S-P0-13** (`W1-28` / `W4-01`) | **商业开售时间线倒挂 + 代码死锁**：7 份文档宣布 SaaS/点数包已真钱开售，但路线图 Wave 2 仍写 `BILLING_*_ENABLED=False`、`DEV-10` 把 `P-07/P-08` 财税/FinOps 排在第三波，且 `Sage-2.0` 代码硬锁四开关全 `False` 才准激活供给 | `roadmap:32-35,48,56,92`, `dev-10:32-33` vs `Sage-2.0:store_v2_supply_admission.py:37-62` | 生产级死锁 + 商业/财税合规顺序颠倒。 |
| | **S-P0-14** (`W2-04`) | **已真钱开售的 `UD-29 / purchase-2026-12` 游离于契约锁外**：12 档 SKU 与退款条款全无 Soul JSON 契约，`Sage-2.0` 生产单测反向依赖自己的 `drafts/restricted-deploy/.../billing_sales.purchase-2026-12.json` | `governance-ledger:213-250` vs `docs/contracts/` 0 命中 & `Sage-2.0:billing_launch_202612_tests.py:35` | 真钱定价与退款规则失锁，前后端与桌面端随时口径漂移。 |
| | **S-P0-15** (`W1-41`) | **`DEV-10` 平台台账出现 `P-01 ↔ P-02` 循环依赖**，且缺少正文声称必有的「状态」与「具名 DRI」列 | `Soul:docs/workflows/sage-dev-10-platform-ledger-stable.md:17,24-25,37` | 依赖图拓扑无解，15 个安全合规底座包无法排期与问责。 |
| | **S-P0-16** (`W1-32`) | **`D-78` 宪法正文把不存在的文件认定为净室设计**：白纸黑字认定 `Sage-2.0/web-store/src/lib/operating-scope.ts`（实际不存在，现存为 `scope-validator.ts`） | `decisions:2258,2268`, `governance-ledger:144,176` (`DV-1`) | 净室签认标的无实体可验，阻塞 `WP-D01-06` 闭合。 |
| | **S-P0-17** (`W1-34` / `W2-02`) | **`check-evidence-sync.mjs` 对 D-67 逾期只 WARN 不判红**，实测 `--today 2026-12-26` 返回 `PASS (rc=0)` 且未进 CI | `Soul:scripts/check-evidence-sync.mjs:51-59` vs `governance-ledger:101` | 2026-12-25 硬死线形同虚设，无法自动阻断。 |
| | **S-P0-18** (`W1-29/30` / `W4-02`) | **文档严重滞后于已落盘契约与下游真态**：总纲 `RG-02..07` 与详案 D.8 仍写「待 Stage 3 扩契约/待补契约」；路线图仍写「官网滞留 `0.2.7`、旧 `8003` 待退、133 画板」；同一 `d8b04e2` 被标为 `0.2.10` 和 `0.2.11` 两版本 | `master:273-279`, `modules:579-582`, `roadmap:46,50,171-183` vs `Sage-2.0:download.html`, `Sanbao:product.json` | 指挥家报出过时战况，下游丧失对 Soul 作为唯一实时蓝图的信任。 |

---

### 2.3 「全场景设计师 + 工程指挥家」仍缺失的 10 大关键能力拼图

即使修完上述 P0 冲突，Soul 要真正指导 Sanbao 与 Sage-2.0 稳定演进至终局产品生态，还必须补齐以下 **10 块结构性空白**：

1. **缺失「商业计费与退款条款」机器契约**：`purchase-2026-12` 12 档 SKU、汇率锚点（`7.30`）、Credit 成本红线（`<= ¥0.025`）、24h/年付退款公式与自退双 `False` 开关必须契约化。
2. **缺失「可机读兼容矩阵 + 强制升级协议」**：`Soul Contract Epoch` 在 18 份契约中出现 **0 次**，`N/N-1` 兼容窗、90 天弃用倒计时时钟、`426 UPGRADE_REQUIRED / HOST_VERSION_UNSUPPORTED` 三仓代码全为 **0 命中**。
3. **缺失「25 实体端云主权切分表 + `SVC-01..08` 接口规范」**：桌面受 3.60 MB bundle 与毫秒级交互约束，不能全量复制 25 实体；`Sage-2.0` 现有 98 张表深度耦合 `BillingAccount`，急需 Soul 给出 **「哪些实体归云端 `control_plane` 独占、哪些归桌面本地可写并三方合并、哪些仅作桌面只读投影」** 以及 `BillingAccount → Tenant` 的 Expand-Only 分步迁移蓝图。
4. **缺失「知识库 6×4 正交模型」与「`L0–L4` 命名空间防撞裁决」**：直接吸纳并规范 Sanbao/Sage-2.0 已成熟的 6 层组织归属轴 × Soul D-54 的 4 层资产治理轴；将外部写入控制级强制加前缀（`WR-L0..L4`）与 MCP/技能/决策级彻底隔离。
5. **缺失「NFR / SLO / 容量 / RPO / 数据保留与 GDPR/DSR 标准」**：全仓 `P99`、`QPS`、可用性百分比全为 **0 命中**，无 RPO 数值、无业务账本/VOC/审计日志保留期与注销擦除 SLA；且须裁决 `Sage-2.0 ADR-0542`「取消异地 COS 备份」与 Soul `P-12` 灾备基线的冲突。
6. **缺失「核算器公式语义 + 精度 + 币种规格」**：Schema 未锁死 `ROUND_HALF_UP`、小数位、区间开闭、ISO 4217 零辅币（`JPY` 不得 `×100`）、MOQ 违背语义与阶梯重叠检测，导致第二实现方只能逆向 Sanbao 源码。
7. **缺失「静默建档（D-69）与绑定清单（#16/#17）机器 Schema」**：`desktop-identity-provisioning-v1.md` 为纯散文且 `email_verified` vs 手机号匹配自相矛盾；须补 JSON Schema 锁定 IP `3/h·10/d`、设备 `2/d` 与 `Retry-After` 响应头，杜绝 `desktop_auth.py` 偏离 40 倍。
8. **缺失「Wave 2/3 核心对象机器契约」**：`OperatingScope`（六维独立契约）、`acceptance-ledger.v1`（`DR-01..17` 稳定模板 + 52 场景实跑签名结构）、`ORV-*` 三权评审单、`.sagepack`/`SKILL.md` manifest、`CrossTenantGrant / XT-01..04`、企业控制面胜任三实体与 6 动作退出协议。
9. **缺失「116 工作包 + 首链 7 包 + DEV-10 15 包的机器 DAG 排期表」**：目前 98 个非首批包无波次与 DRI，首批 18 包中 13 包依赖数组为空，无法防止类似 `WP-D03-02` 的越波施工。
10. **缺失「语义级宪法门禁（GATE_8）与 `draft → stable` 晋升治理」**：现有 7 门只查皮毛，且无草稿晋升清单与 30 天 TTL 归档机制。

---

## 第三章｜第一件事（下）：把 Soul 锻造为完美「指挥家与全场景设计师」的根治方案

> **核心设计原则（KISS + SOLID）**：让「**一条事实只有一个家**」从口号变成 **目录拓扑 + JSON Schema + 语义门禁 GATE_8** 的物理编译级硬约束。

### 3.1 Soul 四层信息架构重构（彻底分离「宪法、现行规格、动态台账、历史决策」）

废除当前「504 KB 单体决策总册 + 4 MB 手工打补丁 HTML + 稳定文档倒挂 `drafts/`」的演进模式，重构为严格单向依赖的四层架构：

```text
Sage-Native-soul/
├─ CONSTITUTION.md                       # [入口层 ≤150行] 12条不变量(INV-01..12) + 通用证据红线 + 唯一导读路由（替代7份重复免责声明）
├─ docs/
│  ├─ constitution-manifest.json         # [总控元数据] 动态声明当前 D-max/术语数/契约数/Epoch/现行 Wave（取代 GATE_3 硬编码）
│  ├─ contracts/                         # 【Layer 1 · 机器唯一真源 SSOT】（全量入 contracts-pin.json v1.1，双仓 CI 强制消费）
│  │  ├─ contracts-pin.json              #   新增 contract_epoch / min_supported_epoch / schema_ref / compatibility_matrix_ref
│  │  ├─ schemas/                        #   所有 JSON Schema 2020-12（状态机/Bearer v1.2/AccessPlan/Receipt/核算器/建档/商业定价/实体/同步）
│  │  ├─ registries/                     #   sage-error-codes-v1.json / sage-compatibility-matrix-v1.json / sage-commercial-catalog-purchase-2026-12.v1.json
│  │  ├─ rulesets/                       #   sage-d04-05-seller-sanitization-v1.json（补齐 C.3.2 全集，分硬阻断与 UI 告警两档）
│  │  ├─ bindings/                       #   seat-bindings.v1.json / capability-binding.v1.json(区分 target vs prod 状态) / capability-trace-manifest.v1.json
│  │  ├─ catalogs/                       #   experts-53.v1.json / duty-slots.v1.json / seller-taxonomy-117.v1.json / work-packages-138.v1.json
│  │  └─ fixtures/                       #   RG-01..07(业务) + RT-01..05(运行时) 真实事件流夹具 + 全契约正反黄金向量
│  ├─ specs/                             # 【Layer 2 · 现行生效规格】（只保留当前唯一有效态，零删除线/零历史补记，单文件 <500行）
│  │  ├─ architecture-and-nfr.md         #   六层架构、端云双账本、25实体主权切分、NFR/SLO/RPO/RTO、数据保留与 GDPR/DSR 矩阵
│  │  ├─ state-machines-and-gates.md     #   直接引用 Layer 1 Schema 的唯一 9态/8阶段+3异常态/治理事件集/RG-01..07 & RT-01..05 矩阵
│  │  ├─ desktop-modules-m01-m13.md      #   原详案 Part A（更新至 148 App 屏 V2.0 基线）
│  │  ├─ control-plane-svc01-08.md       #   原详案 Part B（SVC-01..08 API 边界 + BillingAccount→Tenant 迁移规范）
│  │  ├─ value-streams-and-experts.md    #   原详案 Part C/D/E（由 Layer 1 catalogs/ 自动校验同步）
│  │  ├─ six-type-access-and-exit.md     #   六类接入标准 + 6动作不可合一退出协议（晋升原 drafts/ 验收矩阵核心条款）
│  │  └─ glossary.md                     #   原 CONTEXT.md（106+ 标准术语，强制带命名空间前缀防撞车）
│  ├─ governance/                        # 【Layer 3 · 动态治理台账】（单点高频更新，严禁跨文档全文抄写）
│  │  ├─ release-roadmap.md              #   Release Wave R1..R4 + 三仓锁步发版列车 SOP + R1..R4 分级回滚
│  │  ├─ ud-gap-signoff-ledger.md        #   UD/GAP/D-67/D-78 唯一实时台账
│  │  ├─ dev-10-platform-ledger.md       #   P-01..P-15（解开 P-01↔P-02 环 + 补齐状态/具名DRI/波次/DDL列）
│  │  ├─ raci-roster.yaml                #   具名三仓 DRI / 接口 owner / 独立验收人 / 3名互异 is_staff（CI 校验无利益冲突）
│  │  ├─ test-target-freeze.json         #   双仓冻结 commit SHA / 版本号 / DR-01..17 唯一真源
│  │  └─ dr-01-17-template.md            #   补齐缺失的合成测试数据集标准模板
│  └─ decisions/                         # 【Layer 4 · 纯追加 ADR 历史档案】（只读历史，不再兼任现行规范正文）
│     ├─ INDEX.md                        #   D-01..D-NN 索引表（含 status: active | amended | superseded_by）
│     ├─ D-01-to-D-86/                   #   按阶段拆为 4-5 个 <800行 归档文件（彻底肢解 504KB 单体文件）
│     └─ D-87-constitution-unification.md#   后续新决策单文件独立编号（立即取消 GATE_3 对 D-87+ 的人为禁令）
├─ scripts/
│  ├─ gate_soul_constitution.py          #   升级至 8 道硬门（新增 GATE_8 语义与契约一致性门禁 + 逾期 Fail-Closed）
│  ├─ check-contracts.mjs                #   全量 Schema 2020-12 校验 + 真状态机重放器（移除玩具 Mock 与硬编码 UUID）
│  ├─ check-trace-chain.mjs              #   三仓五段追溯链双向校验器
│  ├─ check-draft-isolation.mjs          #   严禁 docs/** 反链 drafts/** 与 Pages 排除 drafts/
│  └─ build_blueprint_site.py            #   从 Layer 1+2+3 单向全量编译离线 HTML 蓝图（作为 CI Artifact / Pages 产物，不再把 4MB HTML 提进 Git）
└─ drafts/                               # 仅限未定稿探索区（30天 TTL），物理禁止被 docs/ 引用，物理禁止打包进公开 Pages
```

### 3.2 立即立项 **D-87《宪法一致性统一与商业/供给解耦裁决》**（8 条精准一刀切裁决）

取消 `soul_gate_checks.py:192` 对 `D-87+` 的人为禁令，通过一份原子、清晰的 `D-87` 一次性终结全部 P0 矛盾：

1. **D-87.1｜唯一双层状态机与事件集定锚**：
   - 确立事项 9 态唯一权威枚举（以业务闭环为主干、采用 `snake_case`）：`draft` → `initiated` → `in_progress` → `delivered_observing` → `outcome_reviewed_met` / `outcome_reviewed_missed` → `closed_with_obligations` → `fully_settled`（及 `reopened`；历史 v1 只读兼容态 `legacy_delivery_completed` 正式入 Schema）；明确 `Sanbao` 现有 `BusinessMatterStage` 6 态为单机执行子态、须通过映射表与 Stage 3 渐进升级对齐。
   - 确立工单 8 阶段唯一枚举 `STG-01..STG-08`（附语义 slug）＋ 独立正交字段 `case_exception_state: none | waiting | rework_required | frozen`。
   - 统一治理与编排不可变事件命名为 `kebab-case`，在 `sage-matter-event-replay-v1.schema.json` 补齐 14 类缺失事件。
2. **D-87.2｜`RG-01..07` 与 `RT-01..05` 双轨拆号，消灭假绿掉包**：
   - 严格还原 `RG-01..07` 归属总纲 §7.2 的七大业务宪法重放门禁并补齐真事件流夹具；
   - 将契约夹具中新增的 5 项运行时接入门禁（`GATE-RUN-7D`、未知超时盲重试、撤权后执行、停跑释额双事实、摘要防篡改）独立编号为 **`RT-01..RT-05`**，双轨共 12 道门禁全部进 CI。
3. **D-87.3｜商业开售开关与 Store 供给激活开关物理拆偶（立刻解开 `W4-01` 死锁）**：
   - 裁定将生产开关拆为三套正交布尔位：① `SAAS_SUBSCRIPTION_BILLING_ENABLED`（SaaS 套餐与 4 档弹性点数包，依 `UD-29 purchase-2026-12` 已开启）；② `STORE_SUPPLY_ACTIVATION_ENABLED`（控制经 `/internal/store-official/` 三权五门签认的免费/沙盒/正式供给上架激活，与开关 ① 独立解耦）；③ `EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED`（维持 `False` 至 Wave 4 铁律四/五全绿）。
   - 将 `DEV-10` `P-07`（最小财税/收入对账）与 `P-08`（FinOps 预算红线熔断）前移至 Wave 2 立即补闭环，并解开 `P-01 ↔ P-02` 环（拆为 `P-01a 数据分类` → `P-02 安全基线` → `P-01b 合规审计/DSR`）。
   - 修正 `capability-binding.v1.json`：拆分 `target_binding_state: "runnable"` 与 `prod_registry_state: "preparing"`，彻底消除契约与 7 份宪法对撞。
4. **D-87.4｜解除李梁违宪双重身份死锁 + 补齐三权实名编制**：
   - 坚持「同版本接口 owner 不得自签独立验收」铁律；在 `docs/governance/raci-roster.yaml` 中将 Store 接口 owner 与独立验收人拆由**不同自然人**担任（或明文划定跨仓单侧独立验收权责：Store 接口 owner 仅可作为 `Sanbao` 独立验收人，严禁验收 `Sage-2.0` 变更，由第三自然人验收 Store），并立刻在生产库配置 3 名互异实名 `is_staff` 评审号，原位勘误 `D-78` 的 `operating-scope.ts` 为 `web-store/src/lib/scope-validator.ts`。
5. **D-87.5｜知识库 `6×4` 正交矩阵裁决**：
   - 正式追认 Sanbao/Sage-2.0 已成熟的 6 层单选组织归属域（`personal / org / business_domain / business_scenario / company / sage_pack`）为 **横向可见性与隔离轴（Ownership Axis）**；
   - 将 Soul D-54 四层（口径字典 / 正式知识 / 经验候选池 / 范围化记忆）定为 **纵向资产治理轴（Governance Maturity Axis）**；双轴正交组合，零推倒重写既有权限内核。
6. **D-87.6｜全域命名空间防撞规则**：
   - 强制所有跨仓引用加明确前缀：执行控制级 **`WR-L0..L4`**、管理决策级 **`MDT-L0..L4`**、资产证据成熟度 **`M0..M4`**（淘汰验证口径 `L1/L2`）、路线图波次 **`R-Wave 1..4`**、D-62 批次 **`B01-Tier 0/1`**、DEV-10 阶段 **`P-Phase 1..3`**、架构不变量 **`INV-01..12`**（`P-01..15` 专归 DEV-10）、`52` 必须带名词（`52-subcategories / 52-public-routes / 52-acceptance-scenarios`）。
7. **D-87.7｜核算器与脱敏规则补全裁决**：
   - 核算器 Schema 新增细分 `reason_code`（收录 `NEED_INPUT / INFEASIBLE_NEGATIVE_MARGIN / SAMPLE_INSUFFICIENT / UNVERIFIED_COST_BASIS`）、显式固化公式/`ROUND_HALF_UP`/开闭区间与 **ISO 4217 零辅币（`JPY` 辅币倍数为 `1` 而非 `100`）**；
   - `sage-d04-05-seller-sanitization-v1.json` 补齐 C.3.2 遗漏项（`ORV-*`、`FLOW-*`、`SKILL-MGT-*`、`SRC-\d+`、`cost_micros`、`execution_ledger`、`MCP`、`Playbook` 等），并明确桌面运行态（LLM 气泡/产物导出/UI 静态）拦截边界与开发诊断豁免开关。
8. **D-87.8｜下游既成基线正式反哺入宪**：
   - 同步更新 Soul 壳层基线为 `SageOS_APP_V2.0` **148 App 屏**（纳入 17 张 `DS1-*` 计费与连接韧性屏）、同步下游现网 `Sage.app 0.2.11` 已切流公证与旧 `8003` 已退役、明确 `AccessPlan` 拆分 `PlanState`(7) / `ReceiptOverallState`(5) / `ItemState`(4)。

---

### 3.3 机器层补齐清单（精确到文件名、核心 Schema 字段与退出码）

| 新增 / 改造文件（均在 `Soul:` 下） | 优先级 | 核心机器字段 / 逻辑 | 解决的痛点 |
| :--- | :-: | :--- | :--- |
| `docs/constitution-manifest.json` | **P0** | `contract_epoch:"1.2"`, `decisions_max`, `glossary_count`, `entity_count:25`, `capability_counts`, `pinned_contracts_count`, `current_release_wave` | 废除 `soul_gate_checks.py` 硬编码与禁 `D-87+` 僵化锁 |
| `docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json` + `.schema.json` | **P0** | `terms_version:"purchase-2026-12"`, `fx_rate_usd_cny:"7.30"`, `max_cost_per_credit_cny:"0.025"`, `self_serve_refund_enabled:false`, 12 SKU 价格与点数、退款条款、三开关解耦位 | 终结真钱开售游离契约外 & Store 单测读 `drafts/` |
| `docs/contracts/registries/sage-compatibility-matrix-v1.json` + `.schema.json` | **P0** | `epochs[]`, **`engine_interface_registry[]`（作为 `AccessPlan` 唯一 `$ref` 真源）**, `upgrade_enforcement(426 HOST_VERSION_UNSUPPORTED)`, `transitional_policies[].expires_at`（90天时钟） | 消灭 `KnownSemanticEngineInterface` 孤儿与 10+ 越界引擎版本；激活 N/N-1 协商 |
| `docs/contracts/registries/sage-error-codes-v1.json` | **P0** | 全域错误码闭表（87 Bearer 码 + 10+ 宪法漏码 + 3 Store 治理溢出码 + `426`），含 `http_status` / `domain` / `retryable` / `deprecated_alias` | 终结双端错误码漂移与 `cloud-response-invalid` 坍塌 |
| `docs/contracts/schemas/sage-identity-provisioning-v1.schema.json` + fixtures | **P0** | 机器化 D-69：`ExternalIdentity(issuer,subject)`、`email_verified`/`phone_verified` 规则、限流窗口（`ip_hourly:3`, `ip_daily:10`, `device_daily:2`, `retry_after_sec`）、`429 PROVISIONING_RATE_LIMITED` | 结束纯散文契约，防止限流偏离 40 倍 |
| `docs/contracts/bindings/capability-trace-manifest.v1.json` + `.schema.json` | **P1** | 108 项能力 × 契约 ID × 双仓代码模块/符号 × 测试套件 × 最新 CI 签名证据 `EVD-*`（见 §4.1） | 根治 97.2% 跨仓 ID 追溯断裂与证据滞后 |
| `docs/contracts/schemas/sage-operating-scope-v1.schema.json` / `sage-acceptance-ledger-v1.schema.json` / `sage-governance-signoff-v1.schema.json` | **P1** | 六维范围非空约束与规范化哈希；`DR-01..17` + 52 场景实跑签名结构；D-67 8 要素 + D-78 7 字段 + `ORV-*` 三权评审单结构 | 机器校验 Wave 2 准出与三权分离留痕 |
| `docs/contracts/schemas/sage-cross-tenant-grant-v1.schema.json` / `sage-competency-ledger-v1.schema.json` / `sage-exit-protocol-v1.schema.json` | **P2** | Wave 3 跨租户双向签署信封与 `XT-01..04`；企业控制面胜任三实体 vs Store `M2` 互斥枚举；6 动作不可合一退出协议 | 支撑 Wave 3 企业治理与独立退出 |
| `docs/governance/raci-roster.yaml` & `test-target-freeze.json` | **P0** | 具名三仓 DRI/接口 owner/独立验收人/3 实名 `is_staff`；唯一双仓冻结 commit 与版本锚点 | 消除 6 份文档基线漂移与 RACI 利益冲突 |

### 3.4 升级「语义级宪法门禁 **GATE_8**」与脚本加固

在现有 7 门之上新增 **GATE_8（Semantic & Contract Integrity）** 并改造 3 个存量脚本，全部接入 Soul 独立 CI 工作流 `constitution-ci.yml`（全分支 PR + 每日定时跑时钟门禁）：

1. **GATE_8.1 状态机与事件闭环**：解析 `docs/specs/state-machines-and-gates.md` 全部状态/阶段/事件标识符，强制 **100% 命中** `sage-matter-event-replay-v1.schema.json`，0 差集。
2. **GATE_8.2 `RG-01..07` & `RT-01..05` 双向核验**：断言总纲、路由表与夹具的 `gate_id`、`decision_refs`、`required_event_types` 完全一致；改造 `check-contracts.mjs` 移除硬编码 UUID 与布尔查表 Mock，改为真状态机重放验证，并为 `desktop-bearer` 启用全量 `Draft202012Validator`。
3. **GATE_8.3 全域错误码注册核验**：正则扫描 `docs/specs/**` 与 `docs/governance/**` 声明的所有 `4xx/5xx <ERROR_CODE>`，未注册于 `sage-error-codes-v1.json` 直接 `rc=1`。
4. **GATE_8.4 RACI 利益冲突自动拦截**：读取 `raci-roster.yaml`，硬断言同版本 `interface_owners ∩ independent_verifiers == ∅`，且 `/internal/store-official/` 实名 `is_staff` 数量 `>= 3` 名互异自然人。
5. **GATE_8.5 DAG 无环与死线 Fail-Closed**：校验 `work-packages-138.v1.json` 与 `dev-10-platform-ledger.md` 依赖图无环；改造 `check-evidence-sync.mjs`，**当 `TODAY > DEADLINE` 且存在 `oral-relayed` 或超 90 天未清退过渡策略时，强制 `failed += 1` 返回 `rc=1`**。
6. **GATE_8.6 草案物理隔离与元数据鲜度**：新增 `check-draft-isolation.mjs`，禁止 `docs/specs/**`、`docs/contracts/**`、`docs/governance/**` 指向 `drafts/**`；从 `build_pages_site.py` 彻底移除 `drafts/` 打包；校验 `frontmatter.updated >= 正文最新 YYYY-MM-DD`；清理 `.kiro/steering/planning-context.md` 的过期 `inclusion: auto`；加固 `verify-pin.mjs` 强制核对 `soul_pin_sha256`、精确文件集合相等与 `contract_epoch` 一致。

---

## 第四章｜第二件事（上）：三仓最细颗粒度的衔接机制（代码层级 × 原子能力层级）

要让 Soul 真正驱动 Sanbao 与 Sage-2.0 稳定演进，**光靠人读文档绝无可能**——必须建立四层机器衔接管线：**五段 ID 追溯链 → 端云实体主权边界 → 契约消费真绿与断点清零 → 三仓联合零假绿 CI**。

### 4.1 「原子能力 → 契约 → 代码模块 → 测试 → 证据」五段机器追溯链

针对目前三仓代码引用 Soul 能力 ID `< 4%`、Store `_trace()` 自造越界编号 `WP-D05-13..16` / `CVS-01..25` 的乱象，建立全局唯一且严格遵守 `D04-05` 卖家零泄漏红线的五段追溯链：

| 追溯段 | 标准 ID 格式 | 校验正则 | 权威真源 | 铁律与清洗动作 |
| :--- | :--- | :--- | :--- | :--- |
| **① 原子能力** | `D01-01` ～ `D10-09`（前缀别称 `CAP-D01-01`） | `^D(0[1-9]\|10)-(0[1-9]\|[1-2][0-9])$` | `Soul:docs/contracts/bindings/capability-trace-manifest.v1.json` | 立即清洗 `Sage-2.0:backend/store_v2_registry.py` `_trace()`：将冲突编号 `WP-D05-13..16` 迁为 `store_workpackage_code: "WP-ST-001..025"`、`CVS-01..25` 更名为 `store_slice_code: "SSL-01..25"`，新增权威字段 `soul_capability_ids[]` 与 `soul_cvs_code: "CVS-01..04"`。 |
| **② 机器契约** | `CTR-<domain>-<slug>-v<major>` | `^CTR-[A-Z0-9]+-[a-z0-9-]+-v[0-9]+$` | `Soul:docs/contracts/contracts-pin.json` | 全部受锁契约登记 `contract_id` 与覆盖的 `capability_ids[]`。 |
| **③ 代码模块** | `MOD-(SB\|S2)-<module_slug>` | `^MOD-(SB\|S2)-[a-z0-9-]+$` | 下游源码文件头静态注释（不绑易漂移行号，绑路径+导出符号） | **D04-05 零泄漏**：TypeScript 用 JSDoc 注释（esbuild 编译自动剥离）、Python 用顶层 `#` 注释（绝不进 Serializer DTO）；Store 内部运营追溯仅放私有 `trace_meta` 由 `strip_internal_fields()` 物理剥离。 |
| **④ 自动化测试** | `TST-(SB\|S2)-<suite_slug>` | `^TST-(SB\|S2)-[a-z0-9-]+$` | 下游 `.spec.ts` / `*_tests.py` 声明注解 | 强制区分 4 类：`unit` / `contract` / `e2e` / `replay-gate`，严禁把仅验 JSON 字典的 Mock 标为 `replay-gate`。 |
| **⑤ 运行证据** | `EVD-<YYYYMMDD>-<sha7>-<gate>` | `^EVD-[0-9]{8}-[0-9a-f]{7,12}-[a-z0-9-]+$` | 双仓 CI 产出的签名 `evidence-bundle.json` | **零静默跳过铁律**：`skipped_contract_tests > 0` 直接判门禁失败，自动回写 Soul `capability-trace-manifest.v1.json#latest_evidence`。 |

**代码侧最小侵入注解标准示例**：

- **Sanbao（TypeScript，编译自动剥离）**：
  ```ts
  /**
   * @sage-trace capability=D08-10 contract=CTR-D08-access-plan-v1 module=MOD-SB-access-plan-coordinator
   * @sage-tests TST-SB-access-plan-t02,TST-SB-access-plan-contract
   * @sage-seller-visible false
   */
  ```
- **Sage-2.0（Python，绝不进入响应序列化）**：
  ```python
  # @sage-trace capability=D01-06 contract=CTR-D01-operating-scope-v1 module=MOD-S2-operating-scope
  # @sage-tests TST-S2-store-v2-m1
  # @sage-seller-visible false
  ```
- **目录同源铁律清洗**：
  - `Sage-2.0:digital-employees/workforce.json` 补齐 `MGT-001..003` 只读高管席位，将越界 `AGT-051..102` 迁出至 `EXT-001..052`（或经新决策扩容并更新 `seat_id_pattern`），同时修正 `AGT-048` 旧岗位名。
  - `Sanbao:apps/sage-shell/src/product/experts/cold-start-skill-bodies-*.ts` 立即补齐 3 套冷启动包缺失的 **`AGT-005`（守衡）** 与新品包缺失的 **`AGT-008`**，并在 `cold-start-skills-cleanroom.spec.ts` 强制校验 100% 覆盖 `seat-bindings.v1.json#required_seat_ids`。
  - `Sanbao:apps/sage-shell/src/product/app/desktop/extensions/store-workflow-catalog.ts` 清除 4 个旧工作流别名、修复 4 个错位主责席位与 8 条悬空 `skillIds`，发布态一律动态消费 `/api/desktop/store/workflows`，严禁硬编码 `released`。

---

### 4.2 25 核心实体与 `M01..M13 × SVC-01..08` 的端云精确主权切分

为避免 Sanbao 被迫背负 25 实体全表拖垮桌面 bundle（3.60 MB 红线），同时指导 `Sage-2.0` 优雅地从 `BillingAccount` 演进出独立 `backend/control_plane/`，明确以下**三类物理主权分层**：

| 主权层级 | 包含的核心实体（共 25 实体全覆盖） | 权威写主权 | 另一端协同方式 | 代码落点规划 |
| :--- | :--- | :--- | :--- | :--- |
| **一、云端控制面独占权威（12 实体）** | `Tenant`、`OperatingScope`、`GoalAndPortfolio`、`EffectiveOperatingConfig`、`IndustryAdoptionRelation`、`RuleException`、`ResourceReservation`、`EnterpriseExpert`、`DutySlot`、`CapabilityCandidate`、`CompetencyEvidence`、`CrossTenantGrant`（扩展） | **`Sage-2.0:backend/control_plane/`**（PostgreSQL + Append-Only 触发器 + RLS） | `Sanbao` 仅持只读版本化投影缓存（带 `config_snapshot_id` / `revision`），离线只读不可改 | `Sage-2.0` Wave 3 新建独立 `backend/control_plane/`；先通过 Expand-Only 新增 `Tenant` 并与 `BillingAccount` 建立 1:1 桥接外键，将 6 套分散的租户解析收敛为唯一 `resolve_account_context()` + 唯一越权拒绝码 `ACCOUNT_FORBIDDEN`。 |
| **二、端云双向受控协同（8 实体）** | `BusinessMatter`、`OperatingCase`、`ArtifactEnvelope`、`StageAcceptanceRecord`、`AssuranceDecision`、`RiskAcceptanceRelease`、`ReviewPacket`、`OperatingSignal` | **单机态**：`Sanbao` `$SAGE_ROOT` SQLite；<br>**企业托管态**：`control_plane` 权威事件流 + `Sanbao` `LocalDraft` | 通过 `event_seq` 单调游标增量同步 + Claim-Check 最小脱敏哈希引用（`MAT-YYYY-NNNNNN`）；断网自动触发 `BLOCKED_OFFLINE_AUTHORITY_REQUIRED`；重连三方合并 | `Sanbao:src/domain/business-matter.ts` 渐进扩至 9 态 + `OperatingCase` 8 阶段；`Sage-2.0` 在 `control_plane` 落 `SVC-01/04/05/08` 权威账本，严禁直接读写对端数据库。 |
| **三、执行代理与长期台账（5 实体）** | `ActionIntent`、`PolicyDecision`、`ExecutionAttemptAndOutbox`、`BusinessCommitment`、`BusinessRight`、`OperatingObjectArchive` | 本地只读/文件 Diff 归 `Sanbao`；**凡涉及外部平台写入（WR-L1+）与跨事项承诺/对象主数据，主权独占归 `Sage-2.0` `SVC-02/03`** | 模型在 `Sanbao` 仅产出结构化 `ActionIntent`，经 `Policy Gate + Execution Broker` 幂等 `idempotency_key` 派发，凭据零落仓、模型零触碰真实密钥 | 保留 `Sanbao` 现有 `STRICT_READONLY` + 6 维交集 + Seatbelt 本地防线；对接云端 `SVC-02/03` 统一 Outbox 与平行写入口 `WR-L1` 封顶守卫（`D08-07`）。 |

---

### 4.3 运行时接口与契约消费「真绿」改造细则（逐项清零 W4/W5/W6 断点）

1. **P0 断点清零（立刻落地）**：
   - **`W4-01` 解死锁**：修改 `Sage-2.0:backend/store_v2_supply_admission.py:37-62,107`，将 `assert_commercial_switches_locked()` 改为校验独立的 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` / 供给激活门控，不再被 12 档 SaaS 商业开关锁死；同时在 `store_catalog.py:161-164` 按 D-87 确认首批工作流正式 Credits 定价并摘除占位标志。
   - **`W5-01` 商业 5 端点收口**：尽快完成评审并将 `Sanbao` 特性分支 `feat/f3-cloud-ledger-billing-accounts-and-store-lifecycle @ 061b68c11`（含 `8d7be9665` / `3954e29c5` / `f8a55c27f` / `ADR-0700`）合入 `main`，并在 `desktop-bearer-contract.spec.ts` 新增直连 `createCloudCommerceClient` 真实现的契约测试（替换手写模拟函数）。
   - **`W5-03` 补齐 Wave 2 载荷拉取桥**：在 `Sanbao:apps/sage-shell/src/main/commerce/desktop-store-client.ts` 新增 `getAccessPlanArtifact(planCode, slug)`，核验 `artifact_sha256` 与 Ed25519 签名后交由 `access-plan-item-mounters.ts` 落盘挂载；将该端点补录进 `sage-desktop-bearer-v1.schema.json`。
   - **`W5-06` 补齐首链桌面回绑**：在 `Sage-2.0:backend/desktop_store.py:90-114` 转发 `POST runs/<n>/bind-matter` 与 `confirm-matter-receipt`（复用 `store_v2_trial_remote.py:453,552` 逻辑）并在 `store_web.py:61-73` 放开 `voc_dataset` CSV/JSONL 上传；在 `Sanbao:desktop-store-client.ts` 接入两项 typed action。
2. **安全与鉴权缺陷闭环**：
   - **`W4-04 / W5-08` 修复 D-69 限流误杀与静默建档**：移除 `Sage-2.0:backend/desktop_auth.py:283` 对已建档用户正常读取 `GET /api/desktop/account` 的限流扣减；仅在未绑定触发建档路径调用 `identity_link.resolve_or_link`，并拆出独立 IP `3/h·10/d` 与设备 `2/d` 滑动窗（带 `Retry-After`）。
   - **`W4-05 / W5-05` 收口 D-71 治理写权限**：立刻在 `Sage-2.0:backend/desktop_governance/api.py:457` 为 `knowledge_validate_range` 补加 `_require_manager(membership)`，为全部治理写端点补写 `AuditEvent`；Logto 签发 `desktop.governance.write` 后，双仓同步切换 `Sanbao:oidc-config.ts:93` 与 `desktop_governance/api.py:92` 并设 90 天退场倒计时；落地轻量 `DesktopTokenRevocation`（按 `jti`/`sub` + `revoked_before`）补齐 D-72 秒级踢下线。
3. **消灭所有「假绿测试」与运行态漏网**：
   - **重放门禁真引擎化**：废除 `Sanbao:matter-event-replay-contract.spec.ts:120-149`（29 行手写 Mock）与 `Sage-2.0:desktop_contract_tests.py:218-311`（17 行手写字典校验）；双端测试必须区分 `schema-only` 与 `runtime-conformance` 标签，其中桌面端必须直连真实状态机 `projectBusinessMatter` 重放全部 `RG-01..07` 与 `RT-01..05`！
   - **`D04-05` 桌面运行态拦截**：将补齐后的 `sage-d04-05-seller-sanitization-v1.json` 接入 `Sanbao:src/domain/` 共享脱敏管线，覆盖 UI 静态文案、LLM 输出气泡与对外产物导出，彻底终结桌面 `src/` 0 消费现状。
   - **核算器单轨化与 JPY 修复**：修复 `Sanbao:src/domain/deterministic-calculators.ts:236-243` `minorUnitsFromScaled` 对 `JPY` 等零辅币的 ISO 4217 适配；下线或收编旧版浮点 `overseas-commerce-engine.ts`；修正毛利必填字段与弃权 `missing_fields` 对齐契约。

---

### 4.4 三仓联合「零假绿」CI 防线设计（精确到 GitHub Actions Job）

彻底终结「两仓 CI 未检出 Soul 导致跨仓契约 100% 静默跳过」的行业级隐患：

1. **Soul 侧（`Sage-Native-soul/.github/workflows/constitution-ci.yml`）**：
   - 触发：全分支 `push` / `pull_request` + 每日 `schedule: "0 1 * * *"`（驱动 D-67 与 90 天过渡策略时钟）。
   - `job: constitutional-gates`：跑 8 门宪法门禁（含新增 `GATE_8`、真重放 `check-contracts.mjs --self-test`、`check-draft-isolation.mjs`、`check-evidence-sync.mjs` 逾期硬阻断）。
   - `job: downstream-compat-dispatch`（`main` 上 `docs/contracts/**` 变更时触发）：发送 `repository_dispatch (type: soul-contracts-updated)` 携带 `soul_commit` 与 `contract_epoch` 广播至 `Sanbao` 与 `Sage-2.0`，自动拉起下游兼容性预检 PR。
2. **Sanbao 与 Sage-2.0 侧（`gate.yml` 强制同步注入）**：
   ```yaml
   - name: Parse pinned Soul commit from contracts-pin.json
     id: soul-pin
     run: |
       SOUL_SHA="$(node -e "const p=require('./contracts-pin.json'); if(!/^[0-9a-f]{40}$/.test(p.soul_commit||'')) process.exit(1); console.log(p.soul_commit)")"
       echo "sha=${SOUL_SHA}" >> "$GITHUB_OUTPUT"

   - name: Checkout Sage-Native-soul at pinned commit (read-only)
     uses: actions/checkout@v7
     with:
       repository: zjgulai/Sage-Native-soul
       ref: ${{ steps.soul-pin.outputs.sha }}
       path: ../Sage-Native-soul
       persist-credentials: false

   - name: Fail-Closed Pin & Cross-Repo Contract Verification
     env:
       SAGE_CONTRACTS_DIR: ${{ github.workspace }}/../Sage-Native-soul/docs/contracts
       SAGE_REQUIRE_CONTRACTS: '1'
     run: |
       node ../Sage-Native-soul/scripts/dev/verify-pin.mjs ./contracts-pin.json ../Sage-Native-soul
       node ../Sage-Native-soul/scripts/check-trace-chain.mjs --repo . --soul ../Sage-Native-soul
   ```
   - **消费测试零跳过铁律**：修改 `Sanbao` 5 个 `*-contract.spec.ts` 与 `Sage-2.0` `backend/desktop_contract_tests.py`——当 `CI=true` 或 `SAGE_REQUIRE_CONTRACTS=1` 且契约缺失时**直接 `throw / AssertionError` 判红**；`Sage/scripts/gate.mjs` 解析 Vitest 报告强制 `skipped == 0`，`Sage-2.0/scripts/gate.sh` 将 `requireNoSkip` 切为 **`True`**！
   - **Store 专属补充门禁**：在 `Sage-2.0/scripts/gate.sh` 新增 `tests/clean-room-audit.py`（补齐 `DV-2`）、`tests/engine-interface-registry-audit.py`（阻断非法 `engine_interface_version`）以及 `expand-only-migration-check`（静态拦截破坏零停机的 `RemoveField/DeleteModel/RenameField` 迁移）。
   - **证据自动回传**：两仓 `main` `full` gate 绿灯后，自动生成签名 `evidence-bundle.json`（含 `EVD-*`、commit SHA、`skipped_contract_tests: 0`、测试套件哈希）供 Soul `check-evidence-sync.mjs` 同时核验 **Sanbao + Sage-2.0 双仓证据**（补齐目前仅查 Sanbao 的盲区）。

---

## 第五章｜第二件事（下）：三仓分工协作宪章与健康执行协作关系

### 5.1 三仓权责黄金分割（「做什么」与「绝不能做什么」红线表）

| 仓库角色 | 核心定位与唯一所有权 | 绝对禁止越界的红线（Violation = CI / PR 拒合） |
| :--- | :--- | :--- |
| **仓库 2 · `Sage-Native-soul`**<br>*(宪法 / 全场景设计师 / 契约与标准总控)* | ① **定法与裁决**：12 不变量、领域元模型（25 实体）、唯一状态机、命名空间、RACI 与商业/兼容宪法；<br>② **供契约与黄金向量**：`docs/contracts/` 全部 JSON Schema、规则集、目录真源、正反夹具与 `contracts-pin.json`；<br>③ **管追溯与验真**：`capability-trace-manifest` 108 能力总账、8 门宪法校验与双仓证据汇总裁定。 | ① **绝不写业务运行时代码**；<br>② **绝不把未经实跑的静态契约或测试 Mock 宣称为生产上线**；<br>③ **绝不脱离下游实态闭门造车**（下游成熟架构如 148 屏/6 层知识归属/新安全护栏必须纳入反哺评审，禁止无视现网强制推倒重写）；<br>④ **绝不允许 `docs/` 反向依赖 `drafts/` 或一事实多处全文抄写**。 |
| **仓库 1 · `Sanbao` (`Sage.app`)**<br>*(桌面经营主场 / 本地优先安全运行时)* | ① **守桌面壳与离线闭环**：13 主模块 / 148 屏交互、本机 `$SAGE_ROOT` SQLite 事项账本、文件/Excel 保公式 Diff 回写、本地 Hybrid RAG、53 席 SOP 编排与 94+ 净室技能物化；<br>② **守本地确定性与零遥测**：4 大确定性核算器、Seatbelt 沙盒、`STRICT_READONLY` 写冻结、`AccessPlan` 五桶安全挂载与 30s 零遥测探针；<br>③ **守单仓局部 ADR**：纯桌面内部工程实现（窗口管理、Electron 生命周期、打包公证）可由本地 ADR 自主演进。 | ① **绝不单边修改跨端接口字段/枚举/错误码**（凡影响 `Sage-2.0` 或领域状态机的 ADR 必须先升格至 Soul）；<br>② **绝不私造「第二业务术语表 / 第二工作流目录」**（`store-workflow-catalog` 等必须同源消费 Soul/Store，禁硬编码 `released`）；<br>③ **绝不绕过 `Policy Gate` 在离线或未授权状态下执行外部高危写（`WR-L1+`）**；<br>④ **绝不在 CI 中跳过跨仓契约校验**。 |
| **仓库 3 · `Sage-2.0` (`Sage Store` & `control_plane`)**<br>*(云端供给站 / 商业计费 / 企业权威控制面)* | ① **守云端供给与三权五门**：Store V2 同源双树公开站 + `/internal/store-official/` 三权分离评审台 + 签名 `.sagepack`/工作流执行器 + `store.sagegogo.com` 4 工具端点；<br>② **守商业化与合规底座**：12 档 SKU 计费、微信/支付宝双通道、退款核减、`purchase-2026-12` 条款、OIDC 鉴权与 `egress_proxy` 出网安全；<br>③ **建企业权威控制面 `control_plane`**：独立 `Tenant`、`SVC-01..08` 云端权威事件账本、分域胜任力三实体、外部 `Execution Broker` 与跨租户隔离。 | ① **绝不单边发布破坏性桌面 API 变更**（严禁重演 `6d8f831` 单边加必填头和响应字段导致 Sanbao 必败 33 小时）；<br>② **绝不自造与 Soul 冲突的能力/席位编码**（严禁 `_trace()` 写 `WP-D05-13..16` 或 `workforce.json` 越界写 `AGT-051..102`）；<br>③ **绝不把云端 `M2` 供给上架门禁凭证等同于企业 `M3/M4` 职责胜任或执行授权**；<br>④ **绝不执行破坏零停机的非 Expand-Only 迁移**。 |

---

### 5.2 双向健康协作闭环：破解「第二真源分裂」的根本机制

三仓过去之所以陷入「Soul 写一套、Sanbao 演进到 ADR-0700、Sage-2.0 线上跑着另一套」的割裂，是因为只有 **自上而下的宣导**，缺少 **自下而上的结构化反哺通道**。健康的执行协作关系必须同时跑通 **双环**：

#### 环 A｜自上而下「立宪 → 锁契约 → 双端消费 → 锁步发版」主干流（一切跨端变更唯一合法路径）
1. **Stage 1（Soul 立宪 & RFC）**：任一跨端接口、状态机、错误码、SKU 或目录变更，先在 Soul 提 `RFC / D-NN` PR，同步改 Layer 1 Schema + 正反夹具 + `contracts-pin.json`；触发 `GATE_8` 全绿 + **双端接口 owner 共签**（周健 + Store 接口 owner）方准合入 `main`。
2. **Stage 2（自动广播 & 双仓同步 Pin）**：Soul 合入后 `repository_dispatch` 自动通知双仓；双仓各自开特性分支升级 `contracts-pin.json`，实跑 **0 跳过** 的跨仓契约真实现测试（非 Mock）与 `check-trace-chain.mjs`。
3. **Stage 3（云端 Expand-Only 零停机先行）**：`Sage-2.0` 先行发布 **向后兼容扩列版本**（新增字段可选、保留过渡兼容码、DB 仅 Expand-Only 迁移、通过 `app → web` 滚动健康检查），确保现有 `N-1` 桌面客户端零故障。
4. **Stage 4（桌面公证切换 + 统一发版列车 Tag）**：`Sanbao` 合入适配代码、通过 `macos-15` 全量门禁 + 真实联调 smoke，构建 Apple 公证 DMG 并同步官网 `latest-mac.json`；三仓共同打 **统一发版列车 Tag**（如 `train/2026.12-r2.1`），双仓签名 `evidence-bundle.json` 自动回写 Soul 台账。
5. **Stage 5（Contract 清理窗口）**：仅当旧版桌面客户端度过兼容窗（或触发 `426 HOST_VERSION_UNSUPPORTED` 安全退场）后，方在下一班列车执行 DB Contract 删列或关闭过渡兼容位。

#### 环 B｜自下而上「一线工程反哺 → 定期对账 → 宪法升级」健康反馈流（防止 Soul 沦为象牙塔）
1. **ADR 升级分级规则（解决 Sanbao ADR-0700 与 Sage-2.0 ADR-0542 第二真源）**：
   - **Tier-L（仓内局部 ADR）**：不触及跨端协议、领域核心状态、卖家可见术语或安全红线的纯工程决策（如 Electron 进程调度、Django ORM 缓存优化），留在下游仓本地维护，不污染 Soul。
   - **Tier-X（跨仓影响 ADR）**：凡触及 13 壳层/148 屏基线、跨端 API/错误码、25 实体/状态机、53 席/技能目录、安全/灾备/定价红线的下游一线突破（如 Sanbao Wave F1–F3 的 `429` 快照保态、Skill AST 扫描、保公式写回；Sage-2.0 的 `egress_proxy` 与 12 档 SKU），**合入下游 `main` 后 72 小时内必须在 Soul 发起 `Backfeed PR`**，由 Soul 裁定「正式吸纳升格 / 纳入差异清单 / 限期回正」，彻底杜绝长达数周的认知倒挂。
2. **每周五 30 分钟「三仓发版列车对账会（Train Sync）」**：
   - 唯一看三张机器生成的红绿灯仪表盘：① `contracts-pin` 跨仓漂移与 `skipped == 0` 绿灯；② `capability-trace-manifest` 本周 108 能力覆盖率增量与 P0 零代码缺口燃尽；③ `raci-roster` + `ud-gap-signoff-ledger` 待签认项与 90 天过渡策略倒计时。**凡机器仪表盘有红灯，自动阻断下一班发版列车发车。**

---

### 5.3 组织 RACI 与三权分离防死锁机制

彻底消除 `W1-19`（李梁双重身份违宪）与 `UD-11`（生产 `is_staff = 0`）的治理卡死：

| 治理角色 | 职责边界 | 互斥硬约束（CI `GATE_8.4` 物理校验） |
| :--- | :--- | :--- |
| **灵魂仓宪法架构师（Soul DRI）** | 审批 `D-NN` 裁决、维护 `docs/contracts/` 语义自洽与 `GATE_8` 门禁 | 不可单边跳过双端接口 owner 共签合并破坏性契约变更 |
| **Sanbao 接口 Owner（周健）** | 负责 `Sanbao` 契约消费、`contracts-pin` 同步与桌面端发版门禁 | 严禁担任 `Sanbao` 制作物的同版本独立验收人（D-77） |
| **Store 接口 Owner（具名独立席位）** | 负责 `Sage-2.0` 生产端契约、Expand-Only 迁移与 `store_v2` 消费测试 | 严禁担任 `Sage-2.0` 同版本独立验收人；与下方独立验收人交集必须为空 |
| **独立验收人（QA / Verifier，与被测仓接口 Owner 严格互异）** | 跨会话执行合成环境（`DR-01..17`）独立验收、D-67 书面签认、D-78 净室复核 | 严禁与制作方/被测仓接口 owner 同人或同会话；签认须带 `subject_sha256` 与 `conflict_declaration` |
| **Store 官方供给三权评审组（3 名互异 `is_staff`）** | 操作 `/internal/store-official/`：`submitted_by ≠ verified_by ≠ decided_by`，签发不可变 `ORV-*` | PostgreSQL 双重 `CheckConstraint` 物理锁定三人互异；**须立即开通 ≥3 个生产实名 `is_staff` 账号** |
| **企业发布方（创始人 / 业务总责）** | 商业定价/条款冻结拍板（`UD-29`）、生产高危开关解封（`WR-L2..L4`）与最终上线放行 | 严禁口头豁免红线门禁；任何放行须绑定可重放 `EVD-*` 证据编号 |

---

## 第六章｜30 / 60 / 90 天分波作战路线图与验收里程碑

### Sprint 0｜Day 1–3：一级火情止血与死锁解除（零新增复杂性，全部 P0 拆弹）

| 编号 | 所属仓 | 精准改动落点 | 验收判据（DoD） |
| :-: | :--- | :--- | :--- |
| **S0-1** | `Sage-2.0` | `backend/store_v2_supply_admission.py:37-62,107` | 拆解 `assert_commercial_switches_locked()`，商业开售与 Store 供给激活彻底解耦，单测覆盖「商业开关全开 + 过审工作流可受控激活」。 |
| **S0-2** | `Sanbao` | 合入 `feat/f3-... @ 061b68c11` 至 `main` + 补 `desktop-bearer-contract.spec.ts` 真客户端测试 | 商业 5 个核心只读端点在真实 `Sage-2.0` 联调中 5/5 绿灯，`429` 快照保态通过。 |
| **S0-3** | `Sanbao` + `Sage-2.0` | 两仓 `.github/workflows/gate.yml` + `scripts/gate.mjs` + `scripts/gate.sh` + 全部跨仓契约测试 | 两仓 CI 均按 `contracts-pin.json#soul_commit` 只读检出 Soul，`SAGE_REQUIRE_CONTRACTS=1`，`skipped_contract_tests == 0` 正式生效。 |
| **S0-4** | `Soul` | 新增 `D-87` 裁决 + `docs/governance/raci-roster.yaml` + 修复 `scripts/check-evidence-sync.mjs:51-59` | 解除李梁违宪双重身份；`check-evidence-sync.mjs --today 2026-12-26` 返回 **`rc=1`**；`2026-12-25` 前完成 4 包（D-67×3 + D-78×1）独立书面签认；解开 `DEV-10` `P-01↔P-02` 环。 |
| **S0-5** | `Sage-2.0` | `backend/desktop_auth.py:283` & `backend/desktop_governance/api.py:457` | 移除已建档用户 `GET /account` 限流误杀；`knowledge_validate_range` 补加 `_require_manager` 与全量治理写 `AuditEvent`。 |
| **S0-6** | `Sanbao` | `cold-start-skill-bodies-*.ts` + `store-workflow-catalog.ts` + `deterministic-calculators.ts:236` | 3 套冷启动包补齐 `AGT-005`（及新品包 `AGT-008`）；清理工作流 4 别名/错发布态/4 错席位/8 悬空 skillId；修复 `JPY×100` 缺陷。 |

### Sprint 1｜Week 1–2：Soul 宪法重构、契约补齐与 `GATE_8` 上线

1. **Soul 契约层补齐并升级至 `Epoch v1.2`**：
   - 按 `D-87` 统一 `sage-matter-event-replay-v1.schema.json`（9 态 + `STG-01..08` + 3 异常态 + 统一 kebab-case 治理事件 + 拆分 `RG-01..07` 与 `RT-01..05` 真事件流夹具）；
   - 新增锁定 `sage-commercial-catalog-purchase-2026-12.v1.json`、`sage-compatibility-matrix-v1.json`（接入 `AccessPlan` 作为引擎白名单唯一 `$ref`，收录 `426 HOST_VERSION_UNSUPPORTED`）、`sage-error-codes-v1.json`、`sage-identity-provisioning-v1.schema.json`、`docs/constitution-manifest.json`；
   - 补全 `sage-d04-05-seller-sanitization-v1.json`（对齐详案 C.3.2 全集）与核算器细分 `reason_code` / 精确公式规格；
   - 修正 `capability-binding.v1.json` 的 `target_binding_state` vs `prod_registry_state`；将 `test-target-freeze.json` 与 `dr-01-17-template.md` 落盘。
2. **Soul 四层重构与 `GATE_8` 语义门禁上线**：
   - 拆分 504 KB 决策总册（Layer 4 只读归档）与 204 KB 详案（Layer 2 现行规格），消灭 8 类事实多处抄写；
   - 晋升 5 份核心基线出 `drafts/`，上线 `check-draft-isolation.mjs`，从公开 Pages 排除 `drafts/`，清理 `.kiro` 过期自动注入；
   - 上线 `GATE_8` 全部 6 道语义硬门与双仓 `verify-pin.mjs` 强校验；将 4MB HTML 蓝图改造为由 Layer 1–3 单向全量编译的 CI 产物。
3. **两仓同步 `Epoch v1.2` + 消灭假绿**：
   - `Sage-2.0` 补齐 `tests/clean-room-audit.py`、`engine-interface-registry-audit.py`、`expand-only-migration-check` 及 `registration-access-v1` 消费测试，清洗 `_trace()` 冲突编号与 `workforce.json` 越界 `AGT-051..102`；
   - `Sanbao` 落地 `D04-05` 运行态脱敏管线、下线浮点速算器旧轨、将 `RG-01..07` / `RT-01..05` 消费测试切换为直连真状态机重放。

### Sprint 2｜Week 3–6：Wave 2 真供给点亮、首链闭环与五段追溯链全面生效

1. **端到端供给破零（VOC → Shopify 首链真跑通）**：
   - 生产库配置 3 名互异实名 `is_staff`；6 条已接执行器工作流逐条走完 `/internal/store-official/` 三权五门签发不可变 `ORV-*` 并摘除占位价，在独立开关下受控激活；
   - `Sanbao` 接通 `GET /api/desktop/store/access-plans/{code}/artifacts/{slug}` 签名载荷拉取桥与 Ed25519 验签挂载；
   - `Sage-2.0` 接通 `voc_dataset` 上传与桌面 `runs/{n}/bind-matter`、`confirm-matter-receipt` 转发，`Sanbao` 接入完整首链消费与独立接收人回执确认；
   - D-69 静默建档（IP 3/h·10/d、设备 2/d）、D-71 `desktop.governance.write` 与 D-72 `DesktopTokenRevocation` 秒级踢下线全部双端合龙。
2. **五段追溯链全面投产**：
   - Soul 锁定 `capability-trace-manifest.v1.json`，双仓完成核心模块 `@sage-trace` 静态注解与 `check-trace-chain.mjs` CI 双向门禁；
   - 双仓 `main` CI 产出 `evidence-bundle.json` 自动回写 Soul 台账，彻底消除 37 项证据滞后，实现 108 能力实态全自动追踪；
   - 完成 `DR-01..17` 合成测试数据填报与首批 8 个高价值场景（`C01/C10/C12/W01/W03/H02/H10/L02`）实跑留证，同步推进 `DEV-10` `P-07/P-08` 财税/FinOps 最小闭环。

### Sprint 3｜Week 7–12：Wave 3 企业权威控制面（`control_plane`）与 16 项 P0 经营治理内核攻坚

1. **`Sage-2.0` 正式新建 `backend/control_plane/`**：
   - 按 Expand-Only 上线独立 `Tenant / TenantMembership / OrgUnit`，把 6 套租户解析函数收敛为唯一 `resolve_account_context()`；
   - 落盘企业职责胜任正统三实体读写 API（与 Store `M2` 准入台账物理隔离），支持连续 2 轮 `M3` 影子对照晋级 `M4`；
   - 落盘 `CrossTenantGrant` 双向签署信封、`XT-01..04` 越权拒绝门与 6 动作独立退出闭环。
2. **分批清零 16 项 P0 零代码经营治理缺口（打破哑铃短板）**：
   - **第一批（内核与复核 · 7 项）**：`D03-04`（不可变 `AssuranceDecision/RuleException/RiskRelease`）、`D03-05`（`STG-01..08` + 3 异常态）、`D07-01/04/05/06/09`（四维独立复核引擎、保障结论不可篡改守卫、三类拦停分流器、限期规则例外、收件四轨 SLA 超时强制升级）；
   - **第二批（语义、主数据与安全防线 · 6 项）**：`D06-01/02`（权威指标口径字典与维度成员绑定）、`D01-04/05`（ASIN/SKU/店铺跨跳主数据与长期对象档案）、`D02-03`（`case_dedupe_key` 信号幂等去重）、`D08-07`（平行未受控写入口探测与 `WR-L1` 自动封顶守卫）；
   - **第三批（身份与价值流 · 3 项）**：`D05-03`（企业 AI 专家长期身份库）、`D04-01/02`（三大主链相交编排与 BVS-01..09 可执行流转引擎）；
   - 同步补齐端云增量同步协议（`event_seq` + 离线禁写 + 三方合并）与 NFR/SLO/RPO 压测灾备验收，正式具备冲击 Wave 4 全量受控写穿透 GA 的硬实力。

### 90 天演进目标对比卡

| 核心健康指标 | 今日实测（2026-12-21） | Sprint 0（Day 3） | Sprint 1（Week 2） | Sprint 2（Week 6） | Sprint 3（Week 12） |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **三仓综合打通度** | **56.5 / 100** | `>= 68` | `>= 78` | `>= 86` | **`>= 92 / 100`** |
| **Soul 指挥家指数** | **62 / 100** | `>= 72` | `>= 88` | `>= 92` | **`>= 95 / 100`** |
| **P0 跨仓/内部硬矛盾** | **22 项** | `<= 6` | **0 项** | **0 项** | **0 项** |
| **CI 跨仓契约实跑率** | **0%（100% 跳过）** | **100%（0 跳过）** | **100%（真引擎）** | **100% + 追溯门禁** | **100% + 锁步发版** |
| **108 能力 P0 零代码缺口** | **16 项** | 16 项 | 14 项 | `<= 10` 项 | **0 项（69/69 P0 全触达）** |
| **跨仓代码 ID 追溯覆盖率** | **< 4%** | < 4% | >= 35%（契约层） | **>= 85%** | **100%（CI 强制）** |
| **`SVC-01..08` 控制面均分** | **1.44 / 5** | 1.5 / 5 | 2.0 / 5 | 2.8 / 5 | **`>= 4.0 / 5`** |

---

## 附录｜全量核验速查索引

### A. 16 项 P0 零代码原子能力缺口总表（Sprint 3 核心攻坚目标）

| 能力 ID | 域 | 能力名称 | 实测态 | 关联决策 | 主责落点 |
| :-: | :-: | :--- | :-: | :--- | :--- |
| `D01-04` | D01 | 长期经营对象主数据与身份跨跳映射（ASIN/SKU/站点/店铺） | 缺失 | D-02, D-22 | `control_plane` + Sanbao 投影 |
| `D01-05` | D01 | 经营对象跨事项长期档案（决策/行动/结果时间线） | 缺失 | D-02, D-30 | `control_plane` + Sanbao M11 |
| `D02-03` | D02 | `case_dedupe_key` 幂等去重与 `correlation_id` 跨流关联 | 缺失 | D-21 | `control_plane` SVC-04 / Sanbao |
| `D03-04` | D03 | 不可变领域事件：`AssuranceDecision` / `RuleException` / `RiskRelease` | 缺失 | D-33, D-47, D-51 | 双仓事件账本 + Schema |
| `D03-05` | D03 | 八阶段产物门禁协同协议（`STG-01..08`）与三类异常态 | 缺失 | D-05, D-55 | 双仓工单内核 |
| `D04-01` | D04 | 三大经营主链相交/接续编排与五语义对照面（`LENS-01..05`） | 静态 | D-03 | Sanbao M03 + `control_plane` |
| `D04-02` | D04 | 九条业务经营流（`BVS-01..09`）端到端模板与分支定义 | 静态 | D-03, D-05 | 双仓协同编排 |
| `D05-03` | D05 | 企业 AI 专家长期身份库（同标多专、独立于会话/模型） | 缺失 | D-45, D-53 | `control_plane` SVC-07 |
| `D06-01` | D06 | 权威指标与经营口径字典（提案权与冻结权分离） | 缺失 | D-22, D-54 | `control_plane` SVC-06 |
| `D06-02` | D06 | 维度成员快照、币种与时间粒度绑定（Dimension Binding） | 缺失 | D-22, D-54 | `control_plane` SVC-06 |
| `D07-01` | D07 | 按场景风险分级的四维独立复核引擎（权限/原证据/口径/同源） | 缺失 | D-46 | `control_plane` SVC-05 |
| `D07-04` | D07 | 保障结论不可篡改守卫（禁任何 AI 或真人改写原判定） | 缺失 | D-47, D-51 | 双仓账本 + DB 触发器 |
| `D07-05` | D07 | 三类拦停分流器（外部红线硬拒 / 算账错先纠偏 / 敞口可承接） | 缺失 | D-47 | `control_plane` SVC-05 + M05 |
| `D07-06` | D07 | 限定经营规则例外引擎（限对象/限期/限额/退出条件+审计） | 缺失 | D-33, D-47 | `control_plane` SVC-02 |
| `D07-09` | D07 | 决策包强制超时升级路由（绝不静默通过、防聊天框混批） | 缺失 | D-38, D-52 | `control_plane` SVC-08 + M05 |
| `D08-07` | D08 | 平行未受控写入口探测与该范围 `WR-L1` 自动封顶守卫 | 缺失 | D-42, D-56, D-59 | `control_plane` SVC-02/03 |

### B. 交叉核验关键仲裁记录（确保全报告 100% 事实精准）

1. **Sanbao 版本号校准**：一手核验 `Sanbao:packaging-sage/product.json:5` 确认为 **`"version": "0.2.11"`**（出货唯一机读源）；滞留 `0.2.10` 的是 `Sanbao:README.md:10`，`apps/sage-shell/package.json` 为 `0.1.11`，根 `package.json` 为 `2.0.0`。
2. **DSH 版本校准**：一手核验 `Sanbao:apps/sage-shell/package.json:34-37` 运行时依赖为 **`@deepseek-ai/dsh-*@0.2.2-rc.5`**（与 Soul 总纲一致）；而 `vendor/dsh-desktop/deepseek-harness/package.json:3` 为只读源码参照系 **`0.2.1-rc.5`**（不参与打包运行）。
3. **Sanbao 实时分支演进校准**：主线基线 `main / origin/main` 确为 `90a58663b`（商业 5 端点存在 `W5-01` P0 必败断裂）；特性分支 `feat/f3-cloud-ledger-billing-accounts-and-store-lifecycle` 已推进 4 次提交至 `061b68c11`（含 `ADR-0700` 与 `X-Billing-Account` 透传、动态目录、store 生命周期抢修），待评审合入 `main`。
4. **配套交付物索引**：
   - 交互式战略报告 HTML：`sage-tri-repo-integration-and-soul-evolution-report.html`
   - 超高清三仓全景关系作战沙盘大图（6400 × 3840 px UHD PNG）：`sage-tri-repo-war-room-sandbox-uhd.png`
   - 作战沙盘可缩放高清矢量源页：`sage-tri-repo-war-room-sandbox.html`
