---
title: P1-B voc-workbench 六联单打样与 Claim-Check 深跳转演练设计案（草稿）
doc_type: analysis
module: capability-ingestion
topic: voc-workbench-admission-and-deeplink
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-B voc-workbench 六联单打样与 Claim-Check 深跳转演练设计案（草稿）

> **目标**：以首批快赢仓中唯一的专业工作台（`workbench`，E90）样例 `voc-workbench` 作为第二个闭环打样对象，推演「单点登录换票 → Claim-Check 零凭据深跳转 → 六联单填报设计 → 9 项只读 MCP 契约约束 → 上游依赖隔离与退出保护」全链路。  
> **声明**：本文件为设计推演案与拟议规格，不代表生产准入已完成或已获独立验收实签；在独立验收人实签（D-77）与上游 `ai_nlp_voc` 依赖许可闭合前，不得宣称已获企业运行放行。

---

## 0. 打样对象基线与代码实测核验（2026-12-20）

- **仓库标识**：`lillian-maker/voc-workbench`（公开仓库，commit `0430b5b` 补入 MIT LICENSE）。
- **资产形态分类**：六类基础资产中的 **`workbench`**（专业工作台，E90），桌面归口 **`专家`** 桶。
- **语义接口标识**：`mcp-voc-insight-v1` 与 `desktop-wb-v1`。
- **核心入口硬约束**：
  1. **不进 Store 售卖目录**：工作台随专家开通（计费按监测商品数 × 月，报告按份扣 credits），不作独立商品售卖。
  2. **双入口挂接限制**：仅限官网顶栏「产品」下拉菜单、以及 Sage App 专家详情页「可访问的工作台」区块；严禁挂接在 Sage App 左侧主导航栏或经营场景主页。
- **能力名单以代码真源为准（原位勘误）**：
  - 代码 `backend/api/server.py:94-104` 锁定的真实可调度名单（`VOC_CAPABILITIES`）为 **9 项纯只读能力**：
    `voc.get_overview`, `voc.list_findings`, `voc.get_product_health`, `voc.compare_competitors`, `voc.query_voices`, `voc.get_nps_report`, `voc.get_risk_alerts`, `voc.get_effect_review`, `voc.get_report`。
  - PRD §8.10 中提到的 `create_action`（三级写操作）在后端代码中为 0 命中，且与 `AccessPlan` 权限上界 `read_only` 硬冲突；工作台写回需求统一走 `manual_handoff` 人工交接通道，不签发受控写契约。

---

## 1. D13 / E90 Claim-Check 零凭据深跳转设计推演

### 1.1 换票认证时序（零前端明文 Token 泄漏）
依据 `backend/core/sso.py`（D13 约定），Sage 与工作台采用一次性短效签名票据实现单点登录：
1. **票据签发（Sage 端）**：Sage 后端为当前已登录用户签发一次性 Ticket，格式为：
   `base64url(JSON Claims) + "." + base64url(HMAC-SHA256(SAGE_WORKBENCH_SSO_SECRET, Claims))`。
   - `iss`: `"sage"`
   - `aud`: `"customer-voice-workbench"`
   - `exp - iat <= 120`（有效窗口不超过 120 秒）
   - `sub`: 不可逆用户公开标识符
   - `acct`: `BillingAccount.id` 紧凑格式
   - `jti`: 16 字节一次性防重放随机数
2. **安全深跳（URL 地址栏清洁）**：
   浏览器打开 `https://<workbench_host>/#/sso?ticket=<ticket>`；工作台前端在发起换票请求前，立即清除浏览器地址栏与 History 记录中的 ticket 字符串，防止通过截图、Referrer 或浏览器历史外泄。
3. **换票验签（工作台端）**：
   工作台前端调用 `POST /api/v1/auth/exchange {"ticket": "..."}`。工作台后端校验 HMAC 签名、检查 `jti` 唯一性防重放，并在内存中建立 12 小时工作台 Session，前端仅在 `sessionStorage` 留痕（关闭标签页即销毁）。
4. **越权硬阻断**：
   - 若 `acct` 与当前工作台租户不匹配，硬拦截 `403 ACCOUNT_MISMATCH`（E90 WB01 断言）。
   - 票据过期或篡改，返回 `401` 并附带 `login_url: SAGE_LOGIN_URL`。

---

## 2. 每项能力准入必查六联单（打样填报设计）

依据《六类能力面向 Sage 的接入与验收标准》（`docs/api/sage-standard-six-type-access-and-acceptance-stable.md` §4.1）标准编制：

| 联单项目 | 核验内容与设计填报记录 | 状态与判定 |
|---|---|---|
| **第 1 联：资产与净室声明** | 资产唯一标识 `workbench:voc-workbench`；版本 `1.0.0-rc1`；主仓 `lillian-maker/voc-workbench@0430b5b`（MIT）；净室扫描：无 `BOS` / `SRC-015` 特征；已建立外源编号前缀隔离（`voc.dataset:D01..D34`，防误切 `D04-05` 规则）。上游依赖缺口：`themes_60_core.json` 依赖本地无 LICENSE 项目，标记为已知合规待决项。 | **设计就绪（上游依赖未闭合）** |
| **第 2 联：Sage 挂载与接口适配** | 桌面归口桶：**`专家`**（M07 专家详情页深跳转卡片）；语义接口标识 `mcp-voc-insight-v1`；经 `svc-collector-v1` 适配器向 12 位已对齐专家（AGT-006/008/021/030 等）暴露 9 项只读 MCP 工具。 | **设计就绪（待双端联调）** |
| **第 3 联：输入、交付与确定性边界** | 输入契约：`workspace_id`、`product_id`、时间窗切片参数（`SliceFilters`）；输出契约：脱敏买家原话短语、NPS 瀑布、机会卡、健康分指标；确定性边界：统计公式（NPS / 差一星估算）采用离线确定性算子；权限上界封顶为 **`read_only`**。 | **契约就绪** |
| **第 4 联：生命周期与退出锁** | 支持 `AccessPlan` 专家授权绑定与 `AccessReceipt` 四态回执；支持即时停用；退订工作台订阅时保留历史回看单只读快照，但关闭云端 7×24 增量监测 Worker；符合 `#WO-*` 共享依赖锁保护。 | **契约就绪** |
| **第 5 联：回放与场景覆盖** | 覆盖持续经营持续监测场景（覆盖 52 个细分中的 34 个）；测试集使用合成 Review 夹具（`test_cross_page_consistency.py` / `test_tenant_isolation.py`），通过租户隔离用例。 | **部分通过（限合成夹具）** |
| **第 6 联：四方签认与未结缺口** | 制作方：拟具名周健；Sage 接入方：待接入责任人；独立验收方：拟具名李梁（**PENDING 待签**）；发布方：待定。已知显式缺口：`is_countable` 全局开关仍受 246 条金标阻断，目前仅达 M2 离线可测，未达生产商用态。 | **未签认（阻断正式放行）** |

---

## 3. 供给准入七维门禁（GATE-ADM-7D）对照求值

以 `CONTEXT.md:244` 唯一真源维名逐项核对：

1. **来源与许可已核验**：**TRUE**。主仓根目录具备标准 MIT License。但注记：上游依赖 `~/project/ai_nlp_voc/` 尚未完成正式授权或 clean-room 重写，本项仅主仓合格。
2. **官方源签名与版本锁有效**：**TRUE**。源 commit 锁定为 `0430b5bf7898b6aaedc312f475f97454e1aeea96`。
3. **契约与安全边界已验证**：**TRUE**。`server.py` 严格校验 `expert_grants`，四级权限硬拦截，无外部写通道，权限上界锁死 `read_only`。
4. **独立验收已签认**：**PENDING（未通过）**。三权分离（制作 ≠ 验收 ≠ 发布）尚未完成，独立验收实签未出具。
5. **当前主体或租户已获授权**：**TRUE（设计前提）**。仅在当前 Sage 专家开通时关联签发，跨租户自动 403。
6. **本地或受控运行依赖已就绪**：**TRUE**。后端 Python 3.9+ 标准库与前端 Vite 构建环境独立。
7. **版本与有效期处于活跃窗口**：**TRUE**。设计版本 `1.0.0-rc1` 处于有效拟定期。

---

## 4. 接入反例与拦截设计断言（Negative Probes）

- **反例 1（跨租户 Ticket 越权阻断）**：若恶意用户截获租户 A 的一次性 Ticket 并尝试在租户 B 的上下文交换换票，工作台后端比对 `acct` 失败，硬抛出 `403 ACCOUNT_MISMATCH` 并审计报警（WB01 判据）。
- **反例 2（越权写契约拦截）**：若第三方配置尝试为 `voc-workbench` 注册 `create_action` 写入端点或将权限设为 `read_write`，Store 计划签发端拦截并抛出 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`。
- **反例 3（明文 PII 原文出网拦截）**：若分析接口尝试序列化包含未经脱敏的买家邮件、真实姓名或订单明细原文，PII 脱敏拦截中间件（`backend/core/pii.py`）硬阻断输出并擦除字段。

---

## 5. 演练结论与门控状态

1. **工作台样例成效**：明确了专业工作台类（`workbench`，E90）在「零凭据 Claim-Check 短效 Ticket 深跳转」与「9 项纯只读 MCP 扩展挂载」下的标准工程范式。
2. **对上游依赖的严格定性**：主仓补 MIT 解决了外层壳体合规，但其核心引擎依赖本地无许可的 `ai_nlp_voc`，在完成该底层资产的授权闭环或 D-78 净室替代前，**本工作台证据上限锁死为 M2（合成夹具离线验证），绝对禁止宣称已达生产运行可用态**。
3. **锁步维持**：完成此工作台打样设计案后，需进一步补齐 1 个最小原型技能包（`skill`）的净室抽取，全盘 P2/P3 批次在此之前严禁解锁。
