---
title: Sage 三仓生态完整分波次推进总方案（Wave 0 → Wave 4）
doc_type: plan
module: sage-native-soul
topic: tri-repo-phased-execution-master-plan
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: architecture-swarm
source: human+ai
---

# Sage 三仓生态完整分波次推进总方案（Wave 0 → Wave 4）

> **致执行团队与 Agent 协同器**：本方案遵循 `writing-plans` 与 Kander 任务组（Task Group）编排规范编写，覆盖 **仓库 2 `Sage-Native-soul`（宪法/契约真源）**、**仓库 1 `Sanbao`（桌面 `Sage.app`）** 与 **仓库 3 `Sage-2.0`（云端 Store V2 / 商业计费 / 企业控制面）** 的全生命周期演进。共划分 **5 个受控演进波次（Wave 0 → Wave 4）**、**32 个独立可验工作包（`W0-01` ～ `W4-04`）** 与 **5 班三仓锁步发版列车**。所有工作包均定义精确改动文件、接口契约、验证命令与退出码，任何一步均不得跳波或绕过准出门禁。

**Goal:** 将三仓综合打通度从实测 `56.5 / 100`（Soul 指挥家 `62 / 100`、CI 跨仓实跑 `0%`、22 项 P0 矛盾、16 项 P0 原子能力零代码缺口）分波次、零破坏地演进至 **综合打通度 `>= 92 / 100`、Soul 指挥家 `>= 95 / 100`、CI 100% 真绿零跳过、0 项 P0 矛盾与 0 项 P0 能力缺口** 的生产级 Native AgenticOS 生态闭环。

**Architecture:** 坚持「**宪法先行（Soul）、零停机扩列（Sage-2.0）、公证切流（Sanbao）、双环闭环（自上而下契约锁步 + 自下而上 72h ADR 反哺与签名证据回写）**」。先在 Wave 0 用最小手术切开生产级代码死锁与 CI 假绿；Wave 1 重构 Soul 四层信息架构、发布 `D-87` 与 `Epoch v1.2` 契约并上线 `GATE_8` 语义硬门；Wave 2 完成 Store 供给破零、VOC→Shopify 首链端到端闭环与五段机器追溯链投产；Wave 3 在 `Sage-2.0` 新建独立 `backend/control_plane/` 并清零 16 项 P0 核心经营治理缺口；Wave 4 完成商业全量对账、异地灾备与外部商业平台 `WR-L2..L4` 受控写穿透 GA。

**Tech Stack:**
- `Soul`：JSON Schema Draft 2020-12、Node 22 ESM（`check-contracts.mjs` / `check-trace-chain.mjs`）、Python 3.12（`gate_soul_constitution.py` / `jsonschema`）、GitHub Actions `repository_dispatch`
- `Sanbao`：Electron 43.3.0、React 19.3、TypeScript 5.6、esbuild、Vitest 4.1、`node:sqlite`、Cordis Host (`@deepseek-ai/dsh-*@0.2.2-rc.5`)、`macos-15` 81 项门禁
- `Sage-2.0`：Django / Python 3.12、PostgreSQL（Append-Only 触发器 + Expand-Only 迁移）、Next.js 15 (`output: 'export'`)、Docker 4 阶段非 root 只读镜像、`egress_proxy.py`

**Spec:** [三仓生态深度审计主报告](./sage-tri-repo-integration-and-soul-evolution-report.md) · [6.4K 超高清作战沙盘](./sage-tri-repo-war-room-sandbox-uhd.png)

---

## Global Constraints（全波次不可违背硬红线）

1. **三仓代码主权与发布边界**：`Soul` 不写业务代码；`Sanbao` 与 `Sage-2.0` 严禁单边修改跨端字段/枚举/错误码；所有跨端变更先落 `Soul` 契约与 `contracts-pin.json` 再双仓消费。
2. **严禁静态/Mock 冒充运行通过**：测试内手写 `if/else` 校验 JSON 字典不得标为 `replay-gate`；CI 中 `skipped_contract_tests > 0` 一律判红（`rc != 0`）。
3. **卖家面物理零泄漏（`D04-05`）**：所有 `@sage-trace` 注解与内部 ID（`D01-01`、`WP-*`、`ORV-*`、`FLOW-*`、`AGT-*`、`MGT-*`、`DUTY-*`、`UD-*`、`GAP-*`、`cost_micros`）绝不得流入卖家 UI 与对外 API 载荷。
4. **数据库 Expand-Only 零停机铁律**：`Sage-2.0` 任意迁移在旧版 `app` 仍在服役期严禁 `RemoveField`、`DeleteModel`、`RenameField` 或新增无默认值 `null=False` 列；Contract 清理一律延后至下一班列车。
5. **物理分域铁律**：云端 Store `M2` 供给上架门禁凭证（`desktop_governance.0002`）绝不等同于企业控制面 `M3/M4` 职责胜任（`control_plane`）或当次动作执行授权；前台自助退款开关维持 `False`（`purchase-2026-12`）；外部商业写穿透维持关闭直至 Wave 4 五项前置铁律全绿。
6. **三权分离与无利益冲突**：同版本接口 owner 严禁担任本仓被测物独立验收人；`/internal/store-official/` 评审强制 `submitted_by != verified_by != decided_by`（3 名互异实名 `is_staff`）。
7. **Sanbao 硬体积与零遥测护栏**：`src/main/index.ts <= 1,460` 行、`desktop-bundle.js <= 3.60 MB`、106 唯一路由分母稳定受控、30s 冷启动零遥测探针 100% 绿灯。

---

## In-Flight Work Check & Hotspot Serialization（在途工作核查与热点串行规则）

经只读实测（2026-12-21），三仓当前存在以下在途工作，所有波次工作包已按文件级隔离排程：

| 仓库 | 在途状态与触及文件 | 冲突规避裁定（严禁并行编辑热点） |
| :--- | :--- | :--- |
| **`Sanbao`** | 特性分支 `feat/f3-cloud-ledger-billing-accounts-and-store-lifecycle @ 061b68c11` 领先 `main@90a58663b` 共 4 次提交、触及 **47 个文件**（含热点 `cloud-commerce-client.ts`、`desktop-store-client.ts`、`store-workflow-catalog.ts`、`src/main/index.ts`、`cloud-commerce-contracts.ts`） | **强制串行前置**：`W0-02` 必须最先完成 `feat/f3` 评审与合入 `main`；后续任何触碰上述 5 个热点文件的工作包（`W0-06`、`W1-07`、`W2-02`、`W2-03`）均声明强依赖 `W0-02`，绝不另起并行分支。 |
| **`Sage-2.0`** | 工作区干净（`main@cc86a07`，仅落后 `mine/main` 1 个 `LICENSE` 提交 `a1357d5`） | 先 fast-forward 对齐 `mine/main`（`LICENSE`），再启动 `W0-01` 与 `W0-05`（改动文件分属 `store_v2_supply_admission.py` 与 `desktop_auth.py`/`desktop_governance/api.py`，互不重叠可并行）。 |
| **`Soul`** | 工作区有未提交改动：`docs/integration/sage-repo-contribution-pointer-stable.md` 与 `drafts/analysis/analysis-batch-{b,c}-*.md`（注：`analysis-batch-c` 含未净室路径/ASIN 会触发 `GATE_5` 报错） | 在 `W0-04` 立项 `D-87` 前，先将仓内既有未提交工作单独提交或暂存隔离，确保 `gate_soul_constitution.py` 在干净工作树上跑出真实基线。 |
| **跨包共享热点文件** | `contracts-pin.json`（三仓）、`sage-desktop-bearer-v1.schema.json`、`sage-matter-event-replay-v1.schema.json`、`.github/workflows/gate.yml`、`backend/store_v2_registry.py`、`src/domain/business-matter.ts` | 同一热点文件在同一波次只归属单一工作包或按 DAG 串行执行，严禁双卡同改同一热点。 |

---

## Review Focus（最易击穿系统的 5 类隐蔽失效模式及对应回归测试锚点）

1. **失效模式 F1（商业开售与免费/沙盒供给激活互相锁死）**：生产 `BILLING_SALES_ENABLED=True` 时，运营在 `/internal/store-official/` 走完三权五门后执行 `store_supply_activate`，因旧守卫误检 SaaS 开关而报 `OFFICIAL_REVIEW_PUBLISH_REQUIRED` 拒绝激活 → **由 `W0-01` 单测 `test_supply_activation_allowed_when_saas_billing_live_and_workflow_charge_locked` 钉死**。
2. **失效模式 F2（CI 缺 Soul 仓库时测试套件静默跳过但退出码仍为 0）**：GitHub Actions 单仓 checkout 或误拼 `SAGE_CONTRACTS_DIR` 路径时，Vitest `describe.skipIf` / Django `@skipUnless` 跳过全部跨仓用例却返 `exit 0` → **由 `W0-03` 突变自测（传入不存在目录期望 `rc != 0` 且明确报 `SOUL_CONTRACTS_REQUIRED_IN_CI`）钉死**。
3. **失效模式 F3（`RG-01..07` 契约测试仅验证 JSON 字典字段而不调用真实状态机重放）**：未来修改 `business-matter.ts` 破坏 `delivered_observing` 不变量时，旧 29 行 Mock 测试仍绿灯放行 → **由 `W1-07` 真引擎突变测试（故意注入 `accepted→completed` 短路验证 `projectBusinessMatter` 必拒 `RG-01`）钉死**。
4. **失效模式 F4（日元 `JPY` / 韩元 `KRW` 等零辅币经核算器 `minorUnitsFromScaled` 被错乘 100）**：日本站卖家测算 ¥2,000 毛利时 `minor_units` 被错算为 `200000` 引发百倍财务偏差 → **由 `W0-06` 黄金矢量 `calc-margin-jpy-zero-exponent` 断言 `minor_units === 2000` 钉死**。
5. **失效模式 F5（已建档正常用户频繁刷新桌面账户页触发 D-69 建档限流 `429` 误封）**：`GET /api/desktop/account` 每次读取误扣 `desktop-prov-*` 桶，致合法企业用户被锁 24 小时 → **由 `W0-05` 单测 `test_linked_account_read_does_not_consume_provisioning_quota`（连续调用 20 次仍 `200 OK`）钉死**。

---

## 全景波次总览（Wave 0 → Wave 4 · 共 32 工作包 · 5 班发版列车）

| 波次 | 主题与核心使命 | 周期 | 工作包数 | 对应发版列车 | 准出核心指标（Exit Gates） |
| :--- | :--- | :---: | :-: | :--- | :--- |
| **Wave 0** | **一级火情止血、死锁解除与 CI 跨仓真绿** | Day 1–3 | 7 (`W0-01..07`) | `train/2026.12-r0` | `W4-01` 死锁解除；`feat/f3` 合入 `main`；双仓 CI 跨仓契约 `0 skip`；`D-87` 签认落地；`D-67` 4 包完成独立书面签认；`AGT-005` / `JPY` 修复。综合打通度 `>= 68`。 |
| **Wave 1** | **Soul 宪法四层重构、契约 `Epoch v1.2` 与 `GATE_8` 语义硬门** | Week 1–2 | 8 (`W1-01..08`) | `train/2027.01-r1` | 22 项 P0 矛盾 **全部归零**；商业定价/兼容矩阵/错误码/静默建档入锁；`GATE_8` 6 门全绿；`drafts/` 撤出 Pages；Store `_trace()`/`workforce.json` 清洗；两仓废除 Mock 切真重放；桌面落 `D04-05` 运行态脱敏。Soul 指挥家 `>= 88`，打通度 `>= 78`。 |
| **Wave 2** | **Wave 2 供给真破零、VOC→Shopify 首链闭环与五段追溯链投产** | Week 3–6 | 7 (`W2-01..07`) | `train/2027.02-r2` | 生产 3 名互异 `is_staff` 点亮 6 条工作流；`artifacts/<slug>` 签名包体拉取打通；`voc_dataset` + 桌面 `bind-matter` 首链真跑通；D-69/71/72 鉴权与秒级踢下线闭环；五段追溯链覆盖 `>= 85%`；`DR-01..17` + 首批 8 场景实跑入账；`P-07/08/10/11/15` 落地。打通度 `>= 86`。 |
| **Wave 3** | **新建企业权威控制面 `control_plane`、清零 16 项 P0 原子能力缺口** | Week 7–12 | 6 (`W3-01..06`) | `train/2027.03-r3` | `Sage-2.0:backend/control_plane/` 上线独立 `Tenant/OrgUnit/CrossTenantGrant`（收敛 6 套解析为 1 套）；双层 9 态+8 阶段 `STG-01..08` 端云增量同步跑通；**16 项 P0 零代码能力缺口全部清零**（D07 独立复核/D06 口径/D03 保障事件/D01 主数据/D08-07 平行入口 `WR-L1` 封顶）；`M3→M4` 影子对照 2 轮通过；`DEV-10` 第二波全部闭环。打通度 `>= 92`，`SVC-01..08 >= 4.0/5`。 |
| **Wave 4** | **全量商业对账闭环、NFR/灾备审计与 `WR-L2..L4` 受控写穿透 GA** | Week 13–16 | 4 (`W4-01..04`) | `train/2027.04-r4` | 资金/点数/退款/申诉分币级 `0` 差错；异地灾备 RPO/RTO 实测与渗透审计具名签认；全量 52 场景实跑闭环；`RG-01..07` + `RT-01..05` 12 道门禁生产级全绿；首批企业单店受控开放 `WR-L2` 预授权写穿透。Soul `>= 95`，打通度 `>= 95`。 |

---

## 附置立宪启动器｜`D-87` 正式裁决草案（供 Wave 0 `W0-04` 直接审签落盘）

> 本草案作为整份分波次推进方案的宪法总开关，审签后直接写入 `Soul:docs/decisions/D-87-constitution-unification.md`（同步在 `soul_gate_checks.py` 解除禁 `D-87+` 硬编码）。

| 条款 | 裁决主题 | 唯一权威生效口径（即刻覆盖历史冲突） |
| :--- | :--- | :--- |
| **D-87.1** | 唯一双层状态机与事件集 | ① 事项 9 态唯一枚举（`snake_case`）：`draft`, `initiated`, `in_progress`, `delivered_observing`, `outcome_reviewed_met`, `outcome_reviewed_missed`, `closed_with_obligations`, `fully_settled`, `reopened`（另设只读历史兼容投影态 `legacy_delivery_completed`）；② 工单 8 阶段唯一枚举 `STG-01..STG-08` ＋ 独立异常态 `case_exception_state: none \| waiting \| rework_required \| frozen`；③ 所有编排与治理事件统一 `kebab-case`，共 29 类（15 核心 + 5 编排 + 9 治理），在 `sage-matter-event-replay-v1.schema.json` 补齐。 |
| **D-87.2** | `RG-01..07` 与 `RT-01..05` 双轨拆号 | 保留 `RG-01..07` 专指 PRD 总纲七大业务宪法重放门禁（补齐真实事件流夹具）；将契约夹具中 5 项运行时接入门禁独立重编为 `RT-01`（`GATE-RUN-7D`）、`RT-02`（未知超时禁盲重试）、`RT-03`（撤权后禁执行）、`RT-04`（停跑释额双事实）、`RT-05`（规范化摘要防篡改）。 |
| **D-87.3** | 三开关物理拆偶与 `DEV-10` 解环 | ① 将生产开关物理拆为三套独立布尔位：`SAAS_SUBSCRIPTION_BILLING_ENABLED`（已开）、`STORE_SUPPLY_ACTIVATION_ENABLED`（独立控制过三权五门供给激活，解除 `W4-01` 死锁）、`EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED`（维持 `False` 至 Wave 4）；② `capability-binding.v1.json` 拆分 `target_binding_state` 与 `prod_registry_state`；③ `DEV-10` 将 `P-07/P-08` 最小闭环前移至 Wave 2，并将 `P-01 ↔ P-02` 解环为 `P-01a 数据分类` → `P-02 安全基线` → `P-01b 合规/DSR`。 |
| **D-87.4** | RACI 利益冲突拆离与 `D-78` 勘误 | ① 严格执行 `interface_owners ∩ independent_verifiers == ∅`（同版本）：明确 Store 接口 owner 与被测仓独立验收人由互异自然人担任（写入 `docs/governance/raci-roster.yaml`），同步开通 3 名互异实名 `is_staff`；② 正式原位勘误 `D-78` 与 `D-86 #15`：`Sage-2.0/web-store/src/lib/operating-scope.ts` 勘正为 `Sage-2.0/web-store/src/lib/scope-validator.ts`（`DV-1`）。 |
| **D-87.5** | 知识库 `6×4` 正交模型 | 追认双仓已落地的 6 层组织归属域（`personal/org/business_domain/business_scenario/company/sage_pack`）为**横向可见隔离轴**，Soul D-54 四层（口径字典/正式知识/候选池/记忆）为**纵向治理成熟度轴**，双轴正交组合。 |
| **D-87.6** | 全域命名空间防撞规则 | 统一加前缀：`WR-L0..L4`（外部写入控制）、`MDT-L0..L4`（管理决策权）、`M0..M4`（能力成熟度，淘汰验证口径 `L1/L2`）、`R-Wave 0..4`（三仓路线波次）、`B01-Tier 0/1`（D-62 批次）、`P-Phase 1..3`（DEV-10 阶段）、`INV-01..12`（架构不变量，`P-01..15` 专归 DEV-10）、`52` 强制带名词（`52-subcategories / 52-public-routes / 52-acceptance-scenarios`）。 |
| **D-87.7** | 核算器与脱敏规则补完 | 核算器 Schema 新增细分 `reason_code` 枚举（`NEED_INPUT / INFEASIBLE_NEGATIVE_MARGIN / SAMPLE_INSUFFICIENT / UNVERIFIED_COST_BASIS`）、显式固化公式/`ROUND_HALF_UP`/开闭区间与 ISO 4217 零辅币规则（`JPY` 乘数 `=1`）；`D04-05` 补齐详案 C.3.2 遗漏禁词并区分「硬阻断」与「UI 告警」两档。 |
| **D-87.8** | 下游基线反哺入宪与 72h 制度 | 追认 `SageOS_APP_V2.0` 148 App 屏、`Sage.app 0.2.11` 官网公证切流、旧 `8003` 栈退役；确立下游 `Tier-X ADR` 合入后 **72 小时内向 Soul 提 Backfeed PR** 制度，并在 `AccessPlan` 中明确区分 `PlanState`(7) / `ReceiptOverallState`(5) / `ItemState`(4)。 |

---

## Wave 0｜一级火情止血、死锁解除与 CI 跨仓真绿（Day 1–3）

> **波次目标**：在不做大架构重写的条件下，72 小时内拆除全部「立刻阻断联调、卡死生产激活或造成 CI 假绿」的一级炸弹，让三仓重新恢复真实信号。
> **准入条件**：三仓基线冻结于 `Soul@1f98992`、`Sanbao@90a58663b`（含在途 `feat/f3@061b68c11`）、`Sage-2.0@cc86a07`（对齐 `mine/main`）。
> **准出硬门禁（Exit Gates，全绿方可进 Wave 1）**：
> 1. `Sage-2.0` 在 4 个 SaaS 商业开关全开时，`store_v2_supply_admission` 对过三权五门的沙盒工作流激活返回允许；
> 2. `Sanbao main` 合入 `feat/f3` 后，商业 5 端点直连真实客户端契约测试 100% PASS；
> 3. 两仓 `gate.yml` 检出锁定 Soul 且 `skipped_contract_tests == 0`（注入错误契约路径验证必判 `rc != 0`）；
> 4. `D-87` 签认落盘、`raci-roster.yaml` 无利益冲突、`check-evidence-sync.mjs --today 2026-12-26` 返回 `rc=1` 且 `2026-12-25` 前 4 包完成独立书面签认；
> 5. 3 套冷启动包包含 `AGT-005`/`AGT-008`、工作流目录 0 别名/0 错席位/0 悬空 `skillId`、`JPY` 核算器 `minor_units` 精确。

### Task W0-01：`Sage-2.0` 解除商业开售 vs 供给激活代码死锁（消除 `W4-01`）
- **仓库 & 依赖**：`Sage-2.0` · 无前置（可与 `W0-02`、`W0-04` 并行）
- **Files**：
  - Modify: `backend/store_v2_supply_admission.py:37-65,100-115`
  - Modify: `backend/settings.py`（新增 `STORE_SUPPLY_ACTIVATION_ENABLED` 与 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 配置项）
  - Test: `backend/store_v2_wave2_admission_tests.py`
- **Interfaces**：
  - Produces: `assert_workflow_live_charge_locked()`（仅校验 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED == False`，不再检查 `BILLING_SALES_ENABLED` 等 4 个 SaaS 开关）；`assert_supply_activation_enabled()`
- **执行步骤**：
  - [ ] Step 1：在 `backend/store_v2_wave2_admission_tests.py` 新增失败测试 `test_supply_activation_allowed_when_saas_billing_live_and_workflow_charge_locked`（覆写 `BILLING_SALES_ENABLED=True`、`BILLING_CREDITS_PURCHASE_ENABLED=True`、`STORE_SUPPLY_ACTIVATION_ENABLED=True`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`，断言三权五门完备的沙盒工作流激活成功）。
  - [ ] Step 2：运行 `python3 manage.py test backend.store_v2_wave2_admission_tests --keepdb` → 预期新测试 **FAIL**（抛出 `OFFICIAL_REVIEW_PUBLISH_REQUIRED: commercial live-charge switches must remain False`）。
  - [ ] Step 3：修改 `backend/settings.py` 增加 `STORE_SUPPLY_ACTIVATION_ENABLED = False`（生产经配置开启）与 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`；修改 `backend/store_v2_supply_admission.py` 替换 `assert_commercial_switches_locked()` 仅守卫工作流按次实扣开关，保留三权五门与占位价硬闸门。
  - [ ] Step 4：复跑 `python3 manage.py test backend.store_v2_wave2_admission_tests backend.billing_launch_202612_tests` → 预期 **OK (0 skipped)**。

### Task W0-02：`Sanbao` 评审合入 `feat/f3@061b68c11` 并补真客户端契约测试（消除 `W5-01`）
- **仓库 & 依赖**：`Sanbao` · 无前置（**所有 Sanbao 热点包 `W0-03`/`W0-06` 的强前置**）
- **Files**：
  - Integrate: 分支 `feat/f3-cloud-ledger-billing-accounts-and-store-lifecycle @ 061b68c11` → `main`（含 `cloud-commerce-client.ts`、`billing-account-store.ts`、`store-catalog-and-signups.ts` 等 47 文件）
  - Modify: `apps/sage-shell/test/desktop-bearer-contract.spec.ts:70-130`
- **Interfaces**：
  - Consumes: `createCloudCommerceClient`（支持 5 路账本 `X-Billing-Account` 透传、容忍并校验 `account_context`、`429` 快照保态与完整拒绝码映射）
  - Produces: 直连真实 `createCloudCommerceClient` 的跨仓契约消费用例（取代测试内手写 `evaluateAccountContextPolicy` 模拟）
- **执行步骤**：
  - [ ] Step 1：在 `feat/f3` 上新增直连 `createCloudCommerceClient` 的 `desktop-bearer-contract.spec.ts` 用例：对 `/api/desktop/{billing,subscriptions,usage,orders,orders/<id>}` 分别验证携带 `X-Billing-Account`、解析 `account_context`、正确映射 `400 ACCOUNT_CONTEXT_REQUIRED` / `403 ACCOUNT_MISMATCH` / `429 PROVISIONING_RATE_LIMITED`（不坍塌为 `cloud-response-invalid`）。
  - [ ] Step 2：运行 `pnpm --dir apps/sage-shell test -- test/desktop-bearer-contract.spec.ts test/cloud-commerce-client.spec.ts test/desktop-store-client.spec.ts` → 预期全绿（0 skip）。
  - [ ] Step 3：运行 `node scripts/gate.mjs --scope sage --profile full` 验证 81 项门禁与 `index.ts <= 1460L` / `bundle <= 3.60MB` 全部通过。
  - [ ] Step 4：合入 `feat/f3` 至 `main`（记录合入 SHA 供后续热点任务基于最新 `main` 切分支）。

### Task W0-03：三仓联合终结 CI 跨仓契约 100% 静默跳过（消除 `W2-01` / `W5-02`）
- **仓库 & 依赖**：`Soul` + `Sanbao` + `Sage-2.0` · 依赖 `W0-02`（Sanbao 侧）
- **Files**：
  - Modify: `Soul:scripts/dev/verify-pin.mjs:1-45`（新增校验 `soul_pin_sha256` + 精确 18 文件集合相等 + 40 位 hex `soul_commit` 非空强失败）
  - Modify: `Sanbao:.github/workflows/gate.yml`、`Sanbao:scripts/gate.mjs:1280-1305`、`Sanbao:apps/sage-shell/test/{access-plan,desktop-bearer,matter-event-replay,deterministic-calculators,contracts-pin-integrity}*.spec.ts`
  - Modify: `Sage-2.0:.github/workflows/gate.yml`、`Sage-2.0:scripts/gate.sh:120-146`、`Sage-2.0:backend/desktop_contract_tests.py:85-105`
- **Interfaces**：
  - Produces: 环境变量契约 `SAGE_CONTRACTS_DIR` + `SAGE_REQUIRE_CONTRACTS=1`；CI 模式下缺契约抛出 `SOUL_CONTRACTS_REQUIRED_IN_CI`（`rc=1`）；Vitest 报告 `skipped === 0` 断言；`gate.sh` 中 `requireNoSkip=True`。
- **执行步骤**：
  - [ ] Step 1：先加固 `Soul:scripts/dev/verify-pin.mjs`，并跑反例自测（删除消费端 pin 1 项或篡改 `soul_pin_sha256` 预期返 `rc=1`）。
  - [ ] Step 2：修改 `Sanbao` 5 个契约 spec：在 `process.env.CI === 'true' || process.env.SAGE_REQUIRE_CONTRACTS === '1'` 时将 `describe.skipIf(!soulAvailable)` 改为缺文件即 `throw new Error('SOUL_CONTRACTS_REQUIRED_IN_CI')`；在 `gate.yml` 按 `contracts-pin.json#soul_commit` 检出 `zjgulai/Sage-Native-soul` 至 `../Sage-Native-soul` 并运行 `verify-pin.mjs`。
  - [ ] Step 3：同构修改 `Sage-2.0:.github/workflows/gate.yml`、`scripts/gate.sh`（`requireNoSkip=True`）与 `desktop_contract_tests.py`（`SAGE_REQUIRE_CONTRACTS=1` 禁用 `@skipUnless`）。
  - [ ] Step 4：负向验证（F2）：双仓本地分别传入 `SAGE_REQUIRE_CONTRACTS=1 SAGE_CONTRACTS_DIR=/nonexistent` 跑契约测试 → 预期 **必败 `rc != 0`**；再传真实路径 → 预期 **100% PASS 且 `0 skipped`**。

### Task W0-04：`Soul` 立项 `D-87`、解除李梁违宪双身份、修 `DEV-10` 环与 `D-67` 逾期硬阻断（消除 `W1-19` / `W1-34` / `W1-41` / `W2-02`）
- **仓库 & 依赖**：`Soul` · 无前置（先隔离仓内既有未提交变更）
- **Files**：
  - Create: `Soul:docs/decisions/D-87-constitution-unification.md`（全文采用上文 `D-87.1..8`）
  - Create: `Soul:docs/governance/raci-roster.yaml`（具名三仓 DRI、Store 接口 owner 与互异独立验收人、3 名互异实名 `is_staff` 名册）
  - Modify: `Soul:scripts/soul_gate_checks.py:185-205`（解除 `D-87+` 硬封杀，改为读取 `constitution-manifest.json` 准备）
  - Modify: `Soul:scripts/check-evidence-sync.mjs:48-65`（`TODAY > DEADLINE && oral.length > 0` 改为 `failed += oral.length`，返回 `rc=1`）
  - Modify: `Soul:docs/workflows/sage-dev-10-platform-ledger-stable.md:19-37`（拆 `P-01a/P-01b` 解环、`P-07/08` 最小闭环前移 Wave 2、补 `状态 / 具名 DRI / 目标波次 / DDL` 四列）
  - Modify: `Soul:docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md:46,105-190`（勘误 `UD-14`「14→18 份」、勘误 `D-78` `scope-validator.ts`）
- **执行步骤**：
  - [ ] Step 1：写失败验证：跑 `node scripts/check-evidence-sync.mjs --today 2026-12-26` → 当前返回 `rc=0`（复现漏洞）。
  - [ ] Step 2：修改 `check-evidence-sync.mjs` 使逾期硬失败；复跑 `--today 2026-12-26` → 预期返回 **`rc=1`** 且打印逾期阻断详情。
  - [ ] Step 3：落盘 `D-87`、`raci-roster.yaml`、修复 `DEV-10` DAG 环与台账勘误；组织独立验收人在 `2026-12-25` 前完成 4 包（`WP-D03-01`、`WP-D03-02`、`WP-D04-05`、`WP-D01-06`）跨会话 8 要素/7 字段书面签认并同步回写 `Sanbao:docs/evidence/dev-00/`。
  - [ ] Step 4：运行 `python3 scripts/gate_soul_constitution.py --self-test` & `node scripts/check-evidence-sync.mjs` → 预期全绿（0 逾期告警）。

### Task W0-05：`Sage-2.0` 修复 `GET /account` 限流误杀与 `knowledge_validate_range` 权限/审计漏洞（消除 `W4-04b` / `W4-05a` / `W5-08a`）
- **仓库 & 依赖**：`Sage-2.0` · 无前置（可与 `W0-01` 并行）
- **Files**：
  - Modify: `backend/desktop_auth.py:244-286`（仅未绑定/触发建档时扣减限流桶，移出 `desktop_account()` 正常读取路径）
  - Modify: `backend/desktop_governance/api.py:457-535,686-745`（`knowledge_validate_range` 补 `_require_manager(membership)`；全量治理写操作追加 `AuditEvent`）
  - Test: `backend/desktop_auth_tests.py`、`backend/desktop_governance_tests.py`
- **执行步骤**：
  - [ ] Step 1：新增失败单测：`test_linked_account_read_does_not_consume_provisioning_quota`（F5，连读 20 次均 `200 OK`）与 `test_validate_range_rejects_non_manager_and_writes_audit_event`。
  - [ ] Step 2：跑单测确认 FAIL，随后落实现代码。
  - [ ] Step 3：运行 `python3 manage.py test backend.desktop_auth_tests backend.desktop_governance_tests` → 预期全部 OK。

### Task W0-06：`Sanbao` 紧急修复冷启动包漏 `AGT-005`、工作流目录漂移与 `JPY×100` 精度错（消除 `W5-04` / `W6` 热点缺陷）
- **仓库 & 依赖**：`Sanbao` · 依赖 `W0-02`（因 `store-workflow-catalog.ts` 为 `feat/f3` 热点文件）
- **Files**：
  - Modify: `apps/sage-shell/src/product/experts/cold-start-skill-bodies-{growth,launch,expansion}.ts`（3 套包全补 `AGT-005` 独立复核技能体；新品包补 `AGT-008`）
  - Modify: `apps/sage-shell/src/product/app/desktop/extensions/store-workflow-catalog.ts:36-184`（清除 4 旧别名、修复 4 个错位 `leadExpertId` 对齐 `capability-binding.v1.json`、修复 8 条悬空 `skillIds`、移除硬编码 `released` 改为动态读云端发布态）
  - Modify: `apps/sage-shell/src/domain/deterministic-calculators.ts:236-243`（按 ISO 4217 维护零辅币集合 `ZERO_DECIMAL_CURRENCIES = new Set(['JPY','KRW','VND'])`，修复 `minorUnitsFromScaled`）
  - Test: `apps/sage-shell/test/cold-start-skills-cleanroom.spec.ts`、`apps/sage-shell/test/deterministic-calculators-contract.spec.ts`
- **执行步骤**：
  - [ ] Step 1：在测试中添加：① 断言 3 套冷启动包覆盖 `seat-bindings.v1.json` 全部 `required_seat_ids`（含 `AGT-005`/`AGT-008`）；② 断言 `store-workflow-catalog.ts` 所有 `slug/leadExpertId` 与 Soul 一致且 `skillIds` 100% 命中 `SKILL_SOP_BRIEFS`；③ 新增 `calc-margin-jpy-zero-exponent`（F4，期望 `JPY 2000 → minor_units 2000`）。
  - [ ] Step 2：跑测试确认均 FAIL；实施修复。
  - [ ] Step 3：运行 `pnpm --dir apps/sage-shell test -- test/cold-start-skills-cleanroom.spec.ts test/deterministic-calculators-contract.spec.ts` → 预期全 PASS。

### Task W0-07：全量核查 `Sanbao` 文档/版本漂移并打通 Wave 0 发版列车 `train/2026.12-r0`
- **仓库 & 依赖**：三仓联合 · 依赖 `W0-01` ～ `W0-06`
- **Files**：
  - Modify: `Sanbao:README.md:10,175`（对齐 `packaging-sage/product.json = 0.2.11`）
  - Modify: `Sage-2.0:drafts/restricted-deploy/desktop-bearer-contract.md` & `Sage-2.0:docs/adr/ADR-0542-STORE-AND-AUTH.md`（顶部加 `Superseded by Soul contracts / prod 9444` 声明，阻断第二真源误导）
- **验证命令**：三仓同时过全量 CI + 本地运行 `bash Soul/scripts/dev/dev-check.sh` 全部 0 skip 绿灯 → 三仓同打 Tag `train/2026.12-r0`。

---

## Wave 1｜Soul 宪法四层重构、契约 `Epoch v1.2` 与 `GATE_8` 语义硬门（Week 1–2）

> **波次目标**：把 Soul 彻底锻造成零内部矛盾、机器可执行的完美指挥家（得分 `62 → >= 88`），清除全部 22 项 P0 矛盾，并在双仓消灭一切测试 Mock 假绿与 ID 命名空间污染。
> **准入条件**：`train/2026.12-r0` 封版绿灯，4 包 `D-67/D-78` 书面签认归档。
> **准出硬门禁（Exit Gates）**：
> 1. `Soul` `Epoch v1.2` 全部新增/修订契约通过 `check-contracts.mjs --self-test`（全量真 Schema 2020-12 + 真状态机重放，0 玩具 Mock）；
> 2. `GATE_8` 6 道语义硬门全部绿灯；公开 Pages `_site` 0 份 `drafts/` 文件、0 反向链接；
> 3. `Sage-2.0` 与 `Sanbao` 同步 `contracts-pin.json` 至 `Epoch v1.2`；两仓 `RG-01..07` + `RT-01..05` 消费测试切换为真实现/显式标签分层；
> 4. `Sage-2.0` 清洗完 `_trace()` / `workforce.json` / 非法引擎版本并落地 `tests/clean-room-audit.py` 与 `expand-only-migration-check`；`Sanbao` 落地 `D04-05` 运行态脱敏并下线浮点旧核算器。

### Task W1-01：`Soul` 升级核心重放与绑定契约（统一 9 态/8 阶段、`RG/RT` 拆号、`D04-05` 全集、核算器公式与 `reason_code`）
- **仓库 & 依赖**：`Soul` · 依赖 `W0-04`
- **Files**：
  - Modify: `docs/contracts/sage-matter-event-replay-v1.schema.json` & `docs/contracts/fixtures/matter-event-replay/contract.fixtures.json`
  - Modify: `docs/contracts/sage-deterministic-calculators-v1.schema.json` & `docs/contracts/fixtures/deterministic-calculators/contract.fixtures.json`
  - Modify: `docs/contracts/sage-d04-05-seller-sanitization-v1.json`（补齐 C.3.2 遗漏 `ORV-*`/`FLOW-*`/`SKILL-MGT-*`/`SRC-\d+`/`cost_micros`/`MCP` 等规则与正反样本）
  - Modify: `docs/contracts/bindings/capability-binding.v1.json`（拆分 `target_binding_state` 与 `prod_registry_state`）
  - Modify: `docs/contracts/sage-desktop-bearer-v1.schema.json`（升 v1.2：补 `GET /access-plans/{code}/artifacts/{slug}`、`/drafts/{id}/copy`、3 个 Store 治理溢出码、`426 UPGRADE_REQUIRED` / `HOST_VERSION_UNSUPPORTED` / `409 TERMS_VERSION_MISMATCH` 及协商头 `X-Sage-Desktop-Version` / `X-Sage-Contract-Epoch`）
- **Interfaces**：
  - Produces: 统一后的 `MatterLifecycleState`(9+1 legacy)、`CaseStageState`(`STG-01..08`)、`CaseExceptionState`(4)、`GovernanceEventType`(29 kebab-case)、`rg_gate_bundles`(`RG-01..07`) + `rt_gate_bundles`(`RT-01..05`)、核算器 `reason_code` 枚举与 ISO 4217 币种小数位表。
- **验证**：`node scripts/check-contracts.mjs --self-test` 全量通过。

### Task W1-02：`Soul` 补齐 5 类 P0 缺失机器契约并发布 `contracts-pin.json v1.1`（`Epoch v1.2`）
- **仓库 & 依赖**：`Soul` · 依赖 `W1-01`（串行热点 `contracts-pin.json`）
- **Files**：
  - Create: `docs/constitution-manifest.json`（动态声明当前 `contract_epoch` / `decisions_max` / 术语数 / 实体数 / 能力数 / 现行波次）
  - Create: `docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json` + `.schema.json`（锁定 12 档 SKU、汇率 `7.30`、成本红线 `<=0.025`、退款公式与三开关解耦位）
  - Create: `docs/contracts/registries/sage-compatibility-matrix-v1.json` + `.schema.json`（含 `engine_interface_registry[]` 并由 `sage-access-plan-v1.schema.json` 通过 `$ref` 强制引用，消除 `KnownSemanticEngineInterface` 孤儿；含 `90 天` 过渡策略到期日表）
  - Create: `docs/contracts/registries/sage-error-codes-v1.json`（全域错误码闭表，合并 87 码 + 10+ 散文码 + 3 Store 溢出码 + `426`）
  - Create: `docs/contracts/schemas/sage-identity-provisioning-v1.schema.json` + fixtures（把 D-69 散文契约机器化：明确 `email_verified` / `phone_verified`、IP `3/h·10/d`、设备 `2/d`、`Retry-After`）
  - Create: `docs/contracts/schemas/sage-bindings-v1.schema.json`（为 `seat-bindings.v1.json` 与 `capability-binding.v1.json` 补全 Schema）
  - Modify: `docs/contracts/contracts-pin.json`（升级至 `sage-contracts-pin-v1.1`，写入 `contract_epoch: "1.2"`、`compatibility_matrix_ref`、每条目 `schema_ref` 与全部新 SHA-256）
- **验证**：`node scripts/check-contracts.mjs --self-test`（全量 `Draft202012Validator` 校验包括 `desktop-bearer` 与新契约，无玩具模拟器）。

### Task W1-03：`Soul` 执行四层文档架构重构与 `drafts/` 物理隔离
- **仓库 & 依赖**：`Soul` · 依赖 `W1-02`
- **Files**：
  - Create: `CONSTITUTION.md`（≤150 行，收敛 12 不变量与通用证据边界，删除 7 份文档中重复粘贴的 200+ 字免责声明）
  - Create/Refactor: `docs/specs/{architecture-and-nfr,state-machines-and-gates,desktop-modules-m01-m13,control-plane-svc01-08,value-streams-and-experts,six-type-access-and-exit,glossary}.md`（按 Part A–F 拆解 204KB 详案，补写 **NFR/SLO/RPO/数据保留与 GDPR/DSR 标准**，纳入 148 屏与知识库 `6×4` 正交模型，零删除线）
  - Create/Promote: `docs/governance/{test-target-freeze.json,dr-01-17-template.md}`；将 5 份被正式引用的 `drafts/` 核心基线（验收矩阵、被测清单、开发计划、D-60 槽位基线、D-61 六仓映射）晋升迁入 `docs/`；移除过期 `drafts/docs/store-contracts/` 旧副本
  - Refactor: 将 504KB `sage-decisions-native-agenticos-stable.md` 拆为 `docs/decisions/INDEX.md` + 5 个 `<800` 行只读历史分册
  - Modify: `.kiro/steering/planning-context.md`（取消过期 `inclusion: auto`，指向 `CONSTITUTION.md` 与 `constitution-manifest.json`）；修改 `scripts/build_pages_site.py` 从 `_site` 彻底移除 `drafts/`，并将 4MB HTML 蓝图改为由 Layer 1–3 单向全量编译的 CI 产物（从 Git 追踪移除巨型手工补丁 HTML 或缩为构建产物）
- **验证**：`python3 scripts/build_pages_site.py --out /tmp/soul_site_check && test ! -d /tmp/soul_site_check/drafts` → 预期 `rc=0`。

### Task W1-04：`Soul` 上线 `GATE_8` 语义级宪法门禁与独立 `constitution-ci.yml`
- **仓库 & 依赖**：`Soul` · 依赖 `W1-02`、`W1-03`
- **Files**：
  - Create: `scripts/check-draft-isolation.mjs`、`scripts/check-governance-ledger.py`、`scripts/check-release-train.mjs`
  - Modify: `scripts/soul_gate_checks.py` & `scripts/gate_soul_constitution.py`（从 `constitution-manifest.json` 动态读分母；接入 `GATE_8.1`～`8.6` 六道语义硬门：状态机 0 差集、RG/RT 映射对齐、全域错误码注册、RACI `interface_owners ∩ independent_verifiers == ∅` + `is_staff >= 3`、DEV-10/工作包 DAG 无环、90 天过渡时钟到期阻断、`docs↛drafts` 零反链、`frontmatter.updated` 鲜度校验）
  - Modify: `scripts/check-contracts.mjs`（用真状态机重放校验替换 `evaluateReplayGateSemanticViolation` 查表与硬编码 UUID；对 `desktop-bearer` 启用全量 Schema 校验）
  - Create: `.github/workflows/constitution-ci.yml`（全分支 PR + 每日 `0 1 * * *` 定时时钟门禁 + `docs/contracts/**` 变更触发 `repository_dispatch: soul-contracts-updated` 广播至双仓）
- **验证**：`python3 scripts/gate_soul_constitution.py --self-test --json` → 预期 `8/8 gates PASS` 且所有故障注入自测（新增 6 项 `GATE_8` 篡改探针）100% 拦截。

### Task W1-05：`Sage-2.0` 同步 `Epoch v1.2`、补齐消费测试、清理 `_trace()` / `workforce.json` 与非法引擎版本
- **仓库 & 依赖**：`Sage-2.0` · 依赖 `W1-02`、`W0-03`
- **Files**：
  - Modify: `contracts-pin.json`（同步至 `Soul Epoch v1.2`）
  - Modify: `backend/billing_launch_202612_tests.py:35`（改读 Soul 锁定 `sage-commercial-catalog-purchase-2026-12.v1.json`，断绝对 `drafts/` 依赖）；清理 `backend/billing_rules.py` 滞留旧版
  - Modify: `backend/store_v2_registry.py:243-680`（清洗冲突码：`WP-D05-13..16` → `store_workpackage_code: "WP-ST-001..025"`、`CVS-01..25` → `store_slice_code: "SSL-01..25"`，新增 `soul_capability_ids[]` 与 `soul_cvs_code`；修复 10+ 越界/非法 `engine_interface_version` 全部命中 `sage-compatibility-matrix-v1.json`）；对齐 `web-store/src/lib/catalog-wave{1,2}.ts` 与后端单源一致
  - Modify: `digital-employees/workforce.json`（补齐 `MGT-001..003`；越界 `AGT-051..102` 迁为 `EXT-001..052`；修正 `AGT-048` 岗位名）
  - Modify: `backend/desktop_contract_tests.py`（补 `StoreRegistrationAccessContractTests` 消除 0 覆盖；拆分 `schema-only` 与 `runtime-conformance` 标签，移除 `RG-01..07` 17 行假重放函数）
- **验证**：`SAGE_REQUIRE_CONTRACTS=1 ./scripts/gate.sh full` → 预期全绿且 `0 skipped`。

### Task W1-06：`Sage-2.0` 落地常驻 Clean-Room 审计、引擎白名单门禁与 Expand-Only 迁移静态守卫（消除 `DV-2`）
- **仓库 & 依赖**：`Sage-2.0` · 依赖 `W1-05`
- **Files**：
  - Create: `tests/clean-room-audit.py`（扫描 `backend/` 与 `web-store/`，强制生产代码零命中 `BOS`/`SRC-015`/`SRC-017`/真实 10 位 ASIN；并处理旧静态站 `DV-3` `BVS/AGT` 暴露）
  - Create: `tests/engine-interface-registry-audit.py`（校验全部注册表与前端目录 `engine_interface_version` 100% 命中 Soul 兼容矩阵白名单）
  - Create: `tests/expand_only_migration_check.py`（AST 扫描新增迁移，拦截 `RemoveField`/`DeleteModel`/`RenameField`/无默认值非空 `AlterField`，除非显式注记 `# CONTRACT-MIGRATION-APPROVED: D-NN`）
  - Modify: `scripts/gate.sh` & `.github/workflows/gate.yml`（接入以上 3 门）
- **验证**：`python3 tests/clean-room-audit.py && python3 tests/engine-interface-registry-audit.py && python3 tests/expand_only_migration_check.py` → 全绿。

### Task W1-07：`Sanbao` 同步 `Epoch v1.2`、落地 `D04-05` 运行态脱敏、下线旧浮点核算器与废除 `RG` Mock
- **仓库 & 依赖**：`Sanbao` · 依赖 `W1-02`、`W0-03`、`W0-06`
- **Files**：
  - Modify: `contracts-pin.json`（同步至 `Soul Epoch v1.2`）
  - Create: `apps/sage-shell/src/domain/seller-sanitization-pipeline.ts`（读取 Soul `sage-d04-05-seller-sanitization-v1.json` 规则集，接入桌面渲染文案、LLM 输出气泡与对外产物导出脱敏，保留受控诊断豁免开关）
  - Modify: `apps/sage-shell/src/domain/deterministic-calculators.ts` & `apps/sage-shell/src/product/commerce/overseas-commerce-engine.ts`（对齐 Schema `reason_code` 与毛利必填/弃权字段；将旧版浮点速算函数委托给 BigInt 确定性核算器并废弃浮点路径）
  - Modify: `apps/sage-shell/test/matter-event-replay-contract.spec.ts:115-160`（删除 29 行手写 Mock `evaluateReplayGateViolation`，直连 `projectBusinessMatter` 真实事件流重放 `RG-01` + 全部已落地 `RT-*` 门禁，未落地的 `RG-02..07` 显式标记 `wave3_control_plane_pending` 绝不冒充已过）
- **验证**：`SAGE_REQUIRE_CONTRACTS=1 pnpm --dir apps/sage-shell test -- test/*contract*.spec.ts && node scripts/gate.mjs --scope sage --profile full` → 全绿（0 skip）。

### Task W1-08：发版列车 `train/2027.01-r1` 三仓联合验收与证据回写机制上线
- **仓库 & 依赖**：三仓联合 · 依赖 `W1-04`、`W1-06`、`W1-07`
- **Files**：
  - Create: `Soul:scripts/generate-evidence-bundle.mjs`（两仓 CI 末步复用，产出签名 `evidence-bundle.json` 含 `EVD-*`、`skipped_contract_tests: 0`）
  - Modify: `Soul:scripts/check-evidence-sync.mjs`（扩展同时校验 `Sanbao` + `Sage-2.0` 双仓证据，补齐 Store 盲区）
- **验证**：三仓均过 `Epoch v1.2` 零跳过全量 CI + `check-release-train.mjs` 通过 → 三仓共打 `train/2027.01-r1`。

---

## Wave 2｜真供给破零、VOC→Shopify 首链闭环与五段机器追溯投产（Week 3–6）

> **波次目标**：在不放松 `WR-L2..L4` 外部写封顶的前提下，打通从 Store 官方三权五门评审 → Ed25519 签名包体下发 → 桌面挂载实跑 → `voc_dataset` 上传与 `bind-matter` 独立验收回执的首条真实端到端供给闭环；同时落地 D-69/71/72 完整鉴权与五段机器追溯链（ID 覆盖率 `<4% → >=85%`）。
> **准入条件**：`train/2027.01-r1` 绿灯封版；22 项 P0 内部/接口矛盾已归零。
> **准出硬门禁（Exit Gates）**：
> 1. 生产库开通 ≥3 名互异实名 `is_staff`，6 条已接执行器工作流逐条签发不可变 `ORV-*` 并在独立开关下完成受控沙盒点亮；
> 2. `Sanbao` 成功通过 `GET /api/desktop/store/access-plans/{code}/artifacts/{slug}` 拉取、验签并落盘挂载真实 `.sagepack` / `SKILL.md`；
> 3. VOC → Shopify 首链通过桌面原生 Bearer 跑通 `voc_dataset` 上传 → 沙盒运行 → `bind-matter` → 独立验收人 `confirm-matter-receipt`；
> 4. D-69 静默建档（IP 3/h·10/d、设备 2/d）、D-71 `desktop.governance.write`、D-72 `DesktopTokenRevocation` 秒级踢下线双端实测通过；
> 5. `capability-trace-manifest.v1.json` + `@sage-trace` 双向校验入 CI，覆盖率 `>= 85%`；
> 6. `DR-01..17` 合成数据表填毕，首批 8 个高价值场景（`C01/C10/C12/W01/W03/H02/H10/L02`）在冻结测试环境实跑写入 `acceptance-ledger.v1`；`DEV-10` `P-07/08`（最小闭环）+ `P-10/11/15` 通过验收。

### Task W2-01：`Soul` 补齐 Wave 2 契约族与五段追溯真源（`capability-trace-manifest` / `operating-scope` / `acceptance-ledger` / `orv-review`）
- **仓库 & 依赖**：`Soul` · 依赖 `W1-08`
- **Files**：
  - Create: `docs/contracts/bindings/capability-trace-manifest.v1.json` + `schemas/capability-trace-manifest-v1.schema.json`（108 项能力 × 契约 × 双仓模块/符号 × 测试 × 最新 `EVD-*` 总账）
  - Create: `docs/contracts/schemas/sage-operating-scope-v1.schema.json`、`sage-acceptance-ledger-v1.schema.json`、`sage-governance-signoff-v1.schema.json`（含 `ORV-*` 三权评审单与 `DR-01..17` 结构）
  - Create: `docs/contracts/catalogs/{experts-53,duty-slots,seller-taxonomy-117,work-packages-138}.v1.json`（补齐首批 18 包中 13 包空依赖数组，解决 `GAP-19`）
  - Promote: 将 `drafts/contracts/bindings/capability-binding.v2.json` 清洗 `"n/a"` 占位后转正至 `docs/contracts/bindings/`（建立职责槽 `DUTY-*` ↔ Store slug ↔ Sanbao 技能 ID 显式映射，解决 `W5-07` / `W2-15`）
  - Create: `scripts/check-trace-chain.mjs`（正向验证 manifest 声明模块/符号/测试存在；反向扫描双仓 `@sage-trace`、冷启动席位与工作流技能）
  - Modify: `docs/contracts/contracts-pin.json`（升级至 `Epoch v1.3`）
- **验证**：`node scripts/check-contracts.mjs --self-test && python3 scripts/gate_soul_constitution.py --self-test` 全绿。

### Task W2-02：`Sanbao` 接通 Wave 2 签名载荷下载桥与首链桌面回绑动作（消除 `W5-03` / `W5-06a`）
- **仓库 & 依赖**：`Sanbao` · 依赖 `W1-08`、`W2-01`
- **Files**：
  - Modify: `apps/sage-shell/src/main/commerce/desktop-store-client.ts`（新增 `getAccessPlanArtifact(planCode, slug)`、`uploadVocDataset(file)`、`bindRunToMatter(runNumber, matterRef)`、`confirmMatterReceipt(runNumber, receipt)`）
  - Modify: `apps/sage-shell/src/main/commerce/access-plan-item-mounters.ts`（拉取远端 `.sagepack` / `SKILL.md` → 校验 `artifact_sha256` 与 Ed25519 签名 → `scanSkillContentSecurity` AST 扫描 → 落盘挂载）
  - Modify: `apps/sage-shell/src/product/app/desktop/extensions/access-plan-pairing-drawer.tsx`（真实包体摘要预览与独立接收人回执确认 UI）
  - Test: `apps/sage-shell/test/store-v2-access-plan-t02.spec.ts`、`apps/sage-shell/test/desktop-store-client.spec.ts`
- **Interfaces**：
  - Consumes: `GET /api/desktop/store/access-plans/{code}/artifacts/{slug}`、`POST /api/desktop/store/files(purpose='voc_dataset')`、`POST /api/desktop/store/runs/{n}/{bind-matter,confirm-matter-receipt}`
- **验证**：篡改 `artifact_sha256` 必拒收且零本地落盘；合法签名包端到端挂载并回报 `succeeded` 回执。

### Task W2-03：`Sage-2.0` 接通 `voc_dataset` 上传、桌面 `bind-matter` 转发与 6 条工作流三权五门受控点亮（消除 `W4-06` / `W4-11` / `W5-06b`）
- **仓库 & 依赖**：`Sage-2.0` · 依赖 `W0-01`、`W1-08`、`W2-01`
- **Files**：
  - Modify: `backend/store_web.py:61-73,321-385`（支持 `purpose='voc_dataset'` CSV/JSONL 格式嗅探与大小限额；开放桌面 `runs/{n}/bind-matter` 与 `confirm-matter-receipt` 转发，复用 `store_v2_trial_remote.py:453,552` 的独立接收人 3 约束）
  - Modify: `backend/desktop_store.py:90-114`（路由转发新增 2 个桌面动作）
  - Modify: `backend/store_catalog.py:161-164`（按业务确认冻结首批 6 条工作流正式 Credits 定价并清除 `price_placeholder=True`）
  - Ops/Runbook: 在生产及 staging 配置 3 名互异实名 `is_staff`（满足 `UD-11`），对 6 条已接执行器工作流（`content-review` / `user-sentiment-analysis` / `voc-opportunity-insight` / `voc-nps-estimation` / `ad-diagnosis` / `data-collect`）逐条走 `/internal/store-official/` 三权五门签发不可变 `ORV-*`，再经 `manage.py store_supply_activate --review-number ORV-*` 受控激活；同步上线首批 3 套冷启动 `[5,5,6]` Ed25519 签名 `.sagepack` 与可执行 `SKILL.md`
  - Test: `backend/desktop_store_tests.py`、`backend/store_v2_wave2_admission_tests.py`
- **验证**：同人尝试兼任 `verified_by`/`decided_by` 必返 `409 SEPARATION_OF_DUTIES_VIOLATION`；6 条工作流在合成沙盒全链跑通且 `<= 29` 条评论触发 `0 Credit` 自动解冻。

### Task W2-04：双仓完成 D-69 静默建档、D-71 `desktop.governance.write` 与 D-72 秒级踢下线闭环（消除 `W4-04` / `W4-05` / `W4-07` / `W5-05` / `W5-08`）
- **仓库 & 依赖**：`Sage-2.0` + `Sanbao` · 依赖 `W1-08`
- **Files**：
  - Modify: `Sage-2.0:backend/desktop_auth.py`（未绑定 `ExternalIdentity` 时在单事务调用 `identity_link.resolve_or_link` 静默建档个人 `BillingAccount`；拆出独立滑动窗 IP `3/h·10/d`、设备 `2/d`，超限返 `429 PROVISIONING_RATE_LIMITED` + `Retry-After`；新增 Expand-Only 迁移 `DesktopTokenRevocation` 表按 `jti`/`sub` + `revoked_before` 实现 Bearer 1 秒内即时踢下线）
  - Modify: `Sage-2.0:backend/desktop_governance/api.py:91-121` & `Sanbao:apps/sage-shell/src/main/authority/oidc-config.ts:93`（Logto 签发 `desktop.governance.write` 后双仓同步切换治理写鉴权，为旧 `desktop.commerce.read` 写放行挂 90 天弃用告警头 `X-Sage-Deprecation-Warning`）
  - Modify: `Sanbao:apps/sage-shell/src/main/commerce/desktop-governance-client.ts`（补齐 `probe` / `revoke` / `automations` 或按 `D-87` 明确裁剪多余服务端孤儿）
  - Modify: `Sage-2.0` + `Sanbao`（上线版本协商头 `X-Sage-Desktop-Version` / `X-Sage-Contract-Epoch` 及超低版本硬拦截 `426 HOST_VERSION_UNSUPPORTED`）
- **验证**：新 IdP 主体首登静默建档成功、同 IP 第 4 次/小时必返 `429` + `Retry-After`；吊销某用户令牌后 1 秒内再次调用 `/api/desktop/*` 必返 `401`；携带只读 scope 调治理写接口在过渡窗后必返 `403`。

### Task W2-05：双仓全量打标 `@sage-trace` 接入五段追溯链 CI 门禁（消除 97.2% ID 断链）
- **仓库 & 依赖**：`Sanbao` + `Sage-2.0` + `Soul` · 依赖 `W2-01`
- **Files**：
  - Modify: `Sanbao` 核心模块（`src/domain/*`、`src/security/*`、`src/main/commerce/*`、`src/main/knowledge/*`、`src/main/session/expert-*` 等）与 `Sage-2.0` 核心模块（`backend/store_v2_*.py`、`backend/desktop_*.py`、`backend/commerce/*`）顶部写入编译期剥离 `@sage-trace` / `@sage-test` 注解
  - Modify: 两仓 `gate.yml` 接入 `node ../Sage-Native-soul/scripts/check-trace-chain.mjs --repo . --soul ../Sage-Native-soul`
  - Modify: `Soul:docs/contracts/bindings/capability-trace-manifest.v1.json`（全量同步 37 项已超前演进能力的最新实态，终结证据台账滞后）
- **验证**：`check-trace-chain.mjs` 双向绿灯，跨仓代码 ID 追溯覆盖率 `>= 85%`，`D04-05` 扫描确认 0 条 `@sage-trace` 泄漏至 bundle 或响应 JSON。

### Task W2-06：填毕 `DR-01..17` 合成数据集、实跑首批 8 场景与 68+36 职责槽盲测（推进 `UD-06` / `UD-19` / `GAP-09` / `GAP-14` / `GAP-16`）
- **仓库 & 依赖**：三仓联调（冻结合成 staging 环境，费用上限 ¥0） · 依赖 `W2-02`、`W2-03`、`W2-04`
- **Files**：
  - Create: `Soul:docs/governance/dr-01-17-filled-v1.json`（2 合成租户 + `TEST-01..03` + 4 角色账号，零真实客户数据）
  - Create: `Soul:docs/governance/acceptance-ledger-w2.v1.json`（记录首批 8 个高价值场景 `C01/C10/C12/W01/W03/H02/H10/L02` 实跑视频/日志哈希、独立验收人具名签名）
  - Execute: 首链 9 槽 36 个 fixture + 重点 16 槽 68 个 fixture 首轮盲测（硬门 100% + 功能 ≥80%）并回写失败复盘。
- **验证**：`acceptance-ledger-w2.v1.json` 通过 `sage-acceptance-ledger-v1.schema.json` 校验且独立验收人签认无利益冲突。

### Task W2-07：交付 `DEV-10` 第一波（`P-10/P-11/P-15`）+ 前移的 `P-07/P-08` 商业对账最小闭环，并发车 `train/2027.02-r2`
- **仓库 & 依赖**：`Sage-2.0` + `Sanbao` + `Soul` · 依赖 `W2-05`、`W2-06`
- **Files**：
  - `P-15` 跨仓 RACI 演练记录 + `P-11` 服务端结构化指标/脱敏日志/告警字典（30/90/365 天，零遥测门禁仍绿）+ `P-10` 合成租户迁移/回滚演练脚本；
  - `P-07/P-08` 最小闭环：SaaS 套餐与 4 档点数包充值/消耗/客服核验退款分币级日终对账脚本 + 单位 Credit 成本超 `¥0.025` 红线自动熔断告警；
  - `Sanbao` 打包新版 Apple Notarized `Sage.app`（内置 `artifacts` 拉取桥、运行态 `D04-05` 与 `W2` 全部更新）→ `Sage-2.0` 原子更新 `releases/latest-mac.json` 与 `/pages/download(-en).html` → 三仓共打 `train/2027.02-r2`。

---

## Wave 3｜新建企业权威控制面 `control_plane`、清零 16 项 P0 经营治理内核（Week 7–12）

> **波次目标**：彻底打破「壳层/支付强、经营治理内核薄」的哑铃短板！在 `Sage-2.0` 正式建立独立 Django 应用 `backend/control_plane/`，落地 25 核心实体与 `SVC-01..08` 企业权威控制面，将 **全部 16 项 P0 零代码原子能力缺口清零**，并跑通端云双层闭环与 `M3→M4` 影子对照。
> **准入条件**：`train/2027.02-r2` 封版绿灯；`P-10` 数据迁移演练通过。
> **准出硬门禁（Exit Gates）**：
> 1. `Sage-2.0:backend/control_plane/` 正式注册上线，独立 `Tenant / TenantMembership / OrgUnit` 上线且 6 套分散租户解析收敛为唯一 `resolve_account_context()`（唯一越权码 `ACCOUNT_FORBIDDEN`）；
> 2. 16 项 P0 零代码原子能力缺口 **16/16 全部转入可执行代码 + 自动化测试**；
> 3. `RG-01..07` + `RT-01..05` 全部 12 道门禁在双仓真引擎重放通过（0 Mock、0 skip）；
> 4. `CrossTenantGrant` 双向签署与 `XT-01..04` 拒绝门 + 6 动作独立退出端到端演练通过；
> 5. 企业控制面胜任三实体完成连续 2 轮 `M3` 影子对照（`WR-L0 + NoActionRecord`）零红线；`DEV-10` 第二波（`P-01a/P-02/P-01b/P-03/P-04/P-13/P-14`）全绿。

### Task W3-01：`Sage-2.0` 新建 `backend/control_plane/` 与 `BillingAccount → Tenant` Expand-Only 迁移（消除 `W4-03` / 赋能 `SVC-02/07`）
- **仓库 & 依赖**：`Sage-2.0` + `Soul`（Wave 3 契约：`cross-tenant-grant` / `competency-ledger` / `exit-protocol`） · 依赖 `W2-07`
- **Files**：
  - Create: `Sage-2.0:backend/control_plane/{__init__,apps,models,context,api,urls}.py` & `migrations/0001_initial_tenant_and_competency.py`（Expand-Only）
  - Models: `Tenant`, `TenantMembership`, `OrgUnit`, `OperatingScope`, `EffectiveOperatingConfig`, `EnterpriseExpert`, `EnterpriseDutySlot`, `EnterpriseCapabilityCandidate`, `EnterpriseCompetencyEvidence`（与 `desktop_governance.0002` 云端 `M2` 台账物理分表、加 PG Append-Only 触发器 + RLS 兜底）
  - Refactor: 抽离唯一 `resolve_account_context(request, required_scope, require_manager)` 替换原有的 6 套分散实现（`desktop_billing.py:25`、`desktop_store.py:46`、`desktop_governance/api.py:91`、`store_v2_trial_remote.py:84`、`store_web.py:25`、`store_keys.py:249`），统一越权拒绝码为 `ACCOUNT_FORBIDDEN`
  - Test: `backend/control_plane/tests/test_tenant_and_competency.py`
- **覆盖原子能力与缺口**：`D01-01/06`、`D05-03`（P0 缺口 #1）、`UD-04`、`GAP-12`。

### Task W3-02：双仓落地「9 态事项 + 8 阶段 `STG-01..08` 工单 + 三类不可变保障事件」双层状态机内核（清零 `D03-04` / `D03-05`）
- **仓库 & 依赖**：`Sage-2.0` (`SVC-01/04/08`) + `Sanbao` (`src/domain/business-matter.ts` & `M04/M06`) · 依赖 `W3-01`
- **Files**：
  - Create: `Sage-2.0:backend/control_plane/{matter_kernel,case_orchestrator,sync_gateway}.py`（`BusinessMatter` 9 态、`OperatingCase` `STG-01..08` + 3 异常态、`ArtifactEnvelope`、`StageAcceptanceRecord`、`event_seq` 单调游标 SSE/WS 增量同步网关）
  - Modify: `Sanbao:apps/sage-shell/src/domain/business-matter.ts` & `business-matter-codec.ts`（渐进扩展至 9 态 + `OperatingCase` 8 阶段 + 全部 29 类 kebab-case 事件；保留 `schema_version=1 → legacy_delivery_completed` 只读兼容；断网 `controlPlaneStatus !== 'CONNECTED_VERIFIED'` 自动硬阻断 `WR-L1+` 返回 `BLOCKED_OFFLINE_AUTHORITY_REQUIRED`；重连三方合并）
  - Modify: `Sanbao:apps/sage-shell/src/product/app/desktop/matter/matter-partition-page.tsx`（升级 `M04 进行中` 展示工单 8 阶段进度条与异常态卡片；升级 `M06 成果` 拆出「交付验收 vs 观察期经营结果复核」双视图）
- **覆盖原子能力与门禁**：`D03-02/03/04/05/12`（清零 P0 缺口 #2–3）、`GAP-01/02`、打通真实引擎 **`RG-01`、`RG-02`、`RG-07`**。

### Task W3-03：`control_plane` + `Sanbao M05` 落地「四维独立复核、保障不可篡改、三类拦停、规则例外与四轨收件」（攻坚最薄域 `D07`，清零 5 个 P0 缺口！）
- **仓库 & 依赖**：`Sage-2.0` (`SVC-05/02/08`) + `Sanbao` (`M05 收件`) · 依赖 `W3-02`
- **Files**：
  - Create: `Sage-2.0:backend/control_plane/{assurance_engine,rule_exception,risk_release,review_packet_router}.py`（四维独立复核校验：权限隔离 / 原证据直查 / 确定性口径反证 / `same_source_exposure` 显式披露；DB 触发器物理锁死 `AssuranceDecision` 永久不可改写；三类拦停分流：外部红线 `403 HARD_BLOCK` / 算账错先纠偏再走限期限额 `RuleException` / 证据缺口允许有权真人签发带止损线与补证时限的 `RiskAcceptanceRelease` 超时自动触发 `StopLossTriggered`；`ReviewPacket` 四轨路由与 SLA 超时强制升级、绝不静默通过）
  - Modify: `Sanbao:apps/sage-shell/src/product/app/desktop/inbox/` & `page-secondary-views.tsx:300-322`（升级 `M05 收件` 从单会话审批为全局跨事项四轨决策包工作台：`REDLINE / APPROVAL / HANDOFF / SIGNAL`）
- **覆盖原子能力与门禁**：**`D07-01`、`D07-04`、`D07-05`、`D07-06`、`D07-09`**（一次性清零 D07 全部 5 个 P0 缺口 #4–8！）、`D07-03`、打通真实引擎 **`RG-03`、`RG-04`**。

### Task W3-04：落地「权威指标口径字典、跨平台主数据对象档案、信号幂等去重与平行写入口 `WR-L1` 封顶守卫」（清零 6 个 P0 缺口！）
- **仓库 & 依赖**：`Sage-2.0` (`SVC-02/03/04/06`) + `Sanbao` (`M08/M10/M11`) · 依赖 `W3-01`、`W3-02`
- **Files**：
  - Create: `Sage-2.0:backend/control_plane/{metric_dictionary,object_archive,signal_dedupe,execution_broker}.py`：
    - `metric_dictionary.py`：权威指标口径字典（提案权与冻结权分离）+ 维度成员快照/币种/时间粒度绑定（`D06-01/02/03`）+ 与现有 6 层组织归属域构成 `6×4` 正交查询；
    - `object_archive.py`：ASIN/SKU/FNSKU/Store/Supplier 跨跳主数据映射与跨事项长期决策/结果时间线档案（`D01-04/05`）；
    - `signal_dedupe.py`：`case_dedupe_key` 跨通道幂等去重与 `correlation_id` 关联（`D02-03`）+ 外部保护电路 `FLOW-07`（`D02-07/08/09`）；
    - `execution_broker.py`：事务型幂等 `Outbox` + 资源预留防重 + 平行未受控写入口登记探测与自动强制 `effective_max_level = WR-L1` 封顶守卫（`D08-07`）+ 个人/企业双轨委托秒级撤权。
  - Modify: `Sanbao` `M10 自动化`（去除硬编码单一工作流，接信号总线）、`M11 工作区`（展示 `OperatingScope` 与对象档案）、`M13 设置`（双轨委托管理与一键撤权）。
- **覆盖原子能力与门禁**：**`D06-01`、`D06-02`、`D01-04`、`D01-05`、`D02-03`、`D08-07`**（清零 P0 缺口 #9–14！）、`GAP-04/06`、打通真实引擎 **`RG-06`**。

### Task W3-05：落地三大经营主链/9 BVS 可执行模板引擎、专家生命周期分轨、`CrossTenantGrant` 与 6 动作独立退出（清零最后 2 个 P0 缺口！）
- **仓库 & 依赖**：`Sage-2.0` (`SVC-04/07`) + `Sanbao` (`M03/M07/M12`) · 依赖 `W3-02`、`W3-04`
- **Files**：
  - Create: `Sage-2.0:backend/control_plane/{value_stream_engine,expert_lifecycle,cross_tenant_grant,exit_orchestrator}.py`：
    - 三大经营主链相交编排、`LENS-01..05` 与 `BVS-01..09` 端到端可执行工单模板引擎（`D04-01/02`，清零 P0 缺口 #15–16！）；
    - `EnterpriseExpert` 拆分切片 / 合并隔离 / 退任三阶段封存引擎（记忆切片、胜任不跨范围继承、旧权限秒撤，打通真实引擎 **`RG-05`**）+ 连续 2 轮 `M3` 影子对照流水线；
    - `CrossTenantGrant` 双向签署 JSON 信封、字段级白名单、`XT-01..04` 拒绝门与 6 动作不可合一独立退出编排（`UD-01` / `D-65` / `D-82`）；
    - 双向 `BusinessCommitment` 与 `BusinessRight` 独立台账（接入 `Sanbao M12 全部任务`）。
- **覆盖原子能力与门禁**：**`D04-01`、`D04-02`**（16/16 P0 缺口全部清零！）、`D05-05/10`、`D09-06/07`、`UD-01`、`GAP-03/07/08`、打通真实引擎 **`RG-05`**。

### Task W3-06：完成 `DEV-10` 第二波（`P-01a/P-02/P-01b/P-03/P-04/P-13/P-14`）并发车 `train/2027.03-r3`
- **仓库 & 依赖**：三仓联合 · 依赖 `W3-03`、`W3-04`、`W3-05`
- **交付**：数据分类分级与 GDPR/DSR 擦除演练（`P-01a/b`）、SBOM 与密钥轮换（`P-02`）、提示注入对抗评测与全局 Kill-Switch 急停演练（`P-03`）、SSO/SCIM/MFA 与离职秒撤权（`P-04`）、灰度/回滚演练（`P-13`）、SLO/告警值班与事故分级（`P-14`）；全量 12 道重放门禁（`RG-01..07` + `RT-01..05`）双仓真引擎 100% 绿灯 → 三仓共打 `train/2027.03-r3`。

---

## Wave 4｜商业全量对账闭环、异地灾备安全审计与 `WR-L2..L4` 受控写穿透 GA（Week 13–16）

> **波次目标**：满足路线图全部五项解封前置铁律，完成全量 52 场景实跑、跨币种分币级财务对账、异地灾备 RPO/RTO 实测与渗透审计签认，受控开放首批真实企业单店（Shopify 优先）的 `WR-L2` 预授权外部写穿透与全生态商业化 GA。
> **准入条件**：`train/2027.03-r3` 封版绿灯；16 项 P0 原子能力缺口为 0；连续 2 轮 `M3` 影子对照零红线。
> **准出硬门禁（Wave 4 五项前置铁律 100% 绿灯）**：
> 1. 铁律一 & 二（`UD-29` & `purchase-2026-12`）：已通过 Soul 契约锁与双仓零跳过校验；
> 2. 铁律三（财务对账 `0` 差错）：全链路充值/预留/结算/申诉/退款/工作流按次扣点实现分币级 `0` 差错；
> 3. 铁律四（受控写与并发补偿 `100%`）：目标 `OperatingScope` 完成平行写入口清查，`RG-04/05/06` 真实环境压测 100% 过门；
> 4. 铁律五（独立安全与异地灾备具名签认）：渗透测试 + `P-03` Kill-Switch + `P-12` 异地备份恢复 RPO/RTO 达标签认。

### Task W4-01：完成 `DEV-10` 第三波（`P-05/P-06/P-07全量/P-08全量/P-09/P-12`）与异地灾备恢复实测
- **仓库 & 依赖**：`Sage-2.0` + `Soul` · 依赖 `W3-06`
- **关键改动**：
  - 废止 `Sage-2.0:ADR-0542`「取消异地备份」旧条款，落地跨地域加密异地 PG 归档与定期自动恢复演练（实测 `RPO <= 15 min`、`RTO <= 30 min`，闭合 `P-12`）；
  - 完成全量 `P-07`（发票/税率/退款拒付/多币种分币级 0 差错对账）与 `P-08`（按租户/能力/事项实时成本归集与预算硬顶熔断）；
  - 完成 `P-05`（多市场 locale 矩阵）、`P-06`（外部供给方沙箱与弃用机制，遵循 E27 门槛）、`P-09`（内部运营后台 RBAC 与审计抽样）。

### Task W4-02：完成剩余 44 场景实跑（`52/52` 全覆盖）与 9 个 MGT P0 治理缺口槽补证（闭合 `GAP-05/09/10/14`）
- **仓库 & 依赖**：三仓联调 + 独立验收团队 · 依赖 `W3-06`
- **交付**：全量 52 验收场景在 staging 实跑签认入 `acceptance-ledger-ga.v1.json`；9 个 `SKILL-MGT-*` P0 槽逐项补证并经无利益冲突真人 + `AGT-005` 签署；首家真实企业（单店、单市场、Shopify 商品页）完成 `D-57` VOC 改版前后对照与 `MatterOutcomeReviewedEvent` 增量归因复核（实测 `D09-03/04/05`）。

### Task W4-03：外部商业连接器生产接入与 `WR-L2` 预授权受控写穿透灰度放行
- **仓库 & 依赖**：`Sage-2.0` (`SVC-02/03`) + `Sanbao` · 依赖 `W4-01`、`W4-02`
- **关键改动**：接入首个受控写外部商业连接器（Shopify Admin GraphQL 受控商品文案更新），通过独立 `Service Identity Broker` + 幂等 `Outbox` + 平行写入口清查守卫（存在未纳管入口自动封顶 `WR-L1`）+ 外部回执与对象真态双轨核验；经独立安全渗透与企业发布方具名签认后，按单店白名单灰度开启 `EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED`（仅限 `WR-L2` 预授权边界内）。

### Task W4-04：全生态 GA 发版列车 `train/2027.04-r4` 与常态化双环治理交接
- **仓库 & 依赖**：三仓联合 · 依赖 `W4-01`、`W4-02`、`W4-03`
- **交付**：三仓全部 108 原子能力 `capability-trace-manifest` 覆盖率 `100%`（69/69 P0 全触达测试）、`RG-01..07` + `RT-01..05` 生产级全绿、清理 Wave 1/2 遗留的过期兼容过渡码（执行首批安全 Contract 清理迁移）、固化每周五 30 分钟三仓发版列车对账机制与 `Tier-X ADR 72h 反哺` 常态化运行 → 共打 `train/2027.04-r4` GA 里程碑标签。

---

## 三仓发版列车 5 班排班与分级回滚执行协议

| 班次 Tag | 对应波次 | Soul 契约纪元 | Sage-2.0 发布序 | Sanbao 发布序 | 失败触发回滚级 |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `train/2026.12-r0` | Wave 0 止血 | `v1.1` (含 `D-87`) | `app` 滚动更新（无破坏 DB 改） | 合 `feat/f3` + 修目录/JPY → `0.2.11-r0` | **R2**（`<=10m` 切回上一容器 tag） |
| `train/2027.01-r1` | Wave 1 重构 | **`v1.2`** | Expand-Only + 契约消费升级 + `web` | 切 `v1.2` + `D04-05` 运行态 → `0.2.12` | **R1/R2**（前端切快照 / `app` 回退） |
| `train/2027.02-r2` | Wave 2 供给 | **`v1.3`** | Expand-Only (`DesktopTokenRevocation`) → 6 工作流 `ORV-*` 激活 | `artifacts` 拉取桥 + `bind-matter` →公证 `0.3.0` + 切 `latest-mac.json` | **R3**（问题包 `Quarantined` + 吊销凭据 `<=15m`） |
| `train/2027.03-r3` | Wave 3 控制面 | **`v2.0`**（双栈并行） | Expand-Only (`control_plane` 建表与 `Tenant` 桥) → `app` → `web` | 双层 9 态/8 阶段 + 离线禁写 + 四轨收件 →公证 `0.4.0` | **R4**（旧版遇高 `eventSchemaVersion` 强制 `unsupported-schema` 失败闭合，严禁覆写，从自动备份恢复 `<=30m`） |
| `train/2027.04-r4` | Wave 4 GA | **`v2.0-ga`** | 商业全量对账 + 异地灾备 + 单店白名单 `WR-L2` | 全量 52 场景验收版 `1.0.0` GA | **R2+Kill-Switch**（瞬时拉下 `P-03` 急停开关冻结一切外部写） |

---

## Kander 看板任务组（Task Group）拆卡编排说明

> 依据 `KANDER-TASK-GROUP-RULES.md`（每组默认 3–5 张卡，按独立可验目标拆卡，共享热点文件串行，跨仓依赖按仓库隔离编组避免阻塞整组）：

本推进方案覆盖三个独立 Git 仓库与 5 个波次，因此不编成一个超大组，而是按 **「波次 × 仓库」** 拆分为有序的 **任务组链（每组 ≤4 卡）**，每组在所有成员门禁通过后按依赖顺序合回对应仓库的 `main`：

1. **Wave 0 编组（3 个可并行起步的小组，无跨仓热点冲突）**：
   - **组 `20261221-w0-soul-d87-group`（Soul 仓 · 2 卡线性）**：`W0-04`（立 `D-87` + `raci-roster` + 修 `DEV-10` + 逾期硬阻断）→ `W0-03a`（加固 `verify-pin.mjs`）→ 合入 `Soul:main`。
   - **组 `20261221-w0-sage20-unblock-group`（Sage-2.0 仓 · 3 卡）**：`W0-01`（解 `W4-01` 死锁）∥ `W0-05`（修限流误杀与权限审计）→ `W0-03c`（CI 检出 Soul 零跳过，待 `W0-03a` 合入后）→ 合入 `Sage-2.0:main`。
   - **组 `20261221-w0-sanbao-f3-group`（Sanbao 仓 · 3 卡强串行，防 47 文件热点冲突）**：`W0-02`（验收合入 `feat/f3@061b68c11`）→ `W0-06`（补 `AGT-005` / 清工作流目录 / 修 `JPY×100`）→ `W0-03b`（CI 检出 Soul 零跳过，待 `W0-03a` 合入后）→ 合入 `Sanbao:main`。
   - **独立收口卡 `20261221-w0-train-r0-task`**：依赖上述 3 组全部 `done` → 执行 `W0-07` 文档对齐与 `train/2026.12-r0` 打标。
2. **Wave 1 编组（先 Soul 契约组，后双仓并行消费组）**：
   - **组 `20261221-w1-soul-constitution-group`（Soul 仓 · 4 卡线性，共享 `contracts-pin.json` 热点）**：`W1-01` → `W1-02` → `W1-03` → `W1-04` → 合入 `Soul:main`。
   - **组 `20261221-w1-sage20-v12-group`（Sage-2.0 仓 · 2 卡，外依 `W1-02`）**：`W1-05` → `W1-06` → 合入 `Sage-2.0:main`。
   - **单卡 `20261221-w1-sanbao-v12-task`（Sanbao 仓 · 外依 `W1-02` & `W0-06`）**：执行 `W1-07` → 合入 `Sanbao:main`。
   - **收口卡 `W1-08`** → 发车 `train/2027.01-r1`。
3. **Wave 2 / Wave 3 / Wave 4 编组**：同理严格保持「**Soul 契约先行组 → Sage-2.0 后端组 ∥ Sanbao 桌面组 → 联调验收与发版列车收口卡**」，所有 `contracts-pin.json`、`business-matter.ts`、`store_v2_registry.py`、`control_plane/models.py` 热点严格串行，每组 2–4 张卡，零循环依赖。

---

## 全量问题 100% 消项覆盖核对表（验证无任何遗漏）

| 问题来源分类 | 覆盖编号全集 | 精确落位工作包 | 闭环波次 |
| :--- | :--- | :--- | :---: |
| **Top 5 一级火情** | `W4-01` / `W5-01` / `W2-01,W5-02` / `W1-12..15` / `W1-19,W2-02` | `W0-01` / `W0-02` / `W0-03` / `W0-04+W1-01` / `W0-04` | **Wave 0–1** |
| **Soul 内部 P0 矛盾（18 项）** | `S-P0-01..18`（涵盖 `W1-01..60` 全部关键缺陷） | `W0-04`、`W1-01`、`W1-02`、`W1-03`、`W1-04` | **Wave 0–1** |
| **Soul 机器层缺陷（15 项）** | `W2-01..15`（含 `KnownSemanticEngineInterface`、`purchase-2026-12`、`426`、草案隔离、`.kiro`） | `W0-03`、`W0-04`、`W1-02`、`W1-03`、`W1-04`、`W1-05`、`W1-06`、`W2-01` | **Wave 0–2** |
| **Sanbao 第二真源与缺陷（12 项）** | `W3-01..12`（版本号、6×4 知识库、状态机、25 实体、L0-L4、`D04-05`、148 屏、ADR 反哺、浮点双轨） | `W0-04`、`W0-06`、`W0-07`、`W1-03`、`W1-07`、`W3-02`、`W3-04` | **Wave 0–3** |
| **Sage-2.0 漂移与断层（14 项）** | `W4-01..14`（死锁、0.2.11/8003、`control_plane`/6 解析、D-69/71/72、`voc_dataset`、占位价/is_staff、ADR-0542） | `W0-01`、`W0-05`、`W0-07`、`W1-05`、`W1-06`、`W2-03`、`W2-04`、`W3-01`、`W4-01` | **Wave 0–4** |
| **跨仓 Top 10 断点** | `W5-01..10`（5 商业端点、CI 假绿、`artifacts`、工作流目录、治理写、`bind-matter`、技能 0 交集、D-69、溢出码、发版锁步） | `W0-02`、`W0-03`、`W0-05`、`W0-06`、`W1-01`、`W1-05`、`W1-08`、`W2-01`、`W2-02`、`W2-03`、`W2-04` | **Wave 0–2** |
| **16 项 P0 原子能力零代码缺口** | `D01-04/05`、`D02-03`、`D03-04/05`、`D04-01/02`、`D05-03`、`D06-01/02`、`D07-01/04/05/06/09`、`D08-07` | `W3-01`（#1）+ `W3-02`（#2–3）+ `W3-03`（#4–8）+ `W3-04`（#9–14）+ `W3-05`（#15–16） | **Wave 3** |
| **专家/技能/核算器/追溯断裂** | `workforce.json` 越界、`_trace()` 冲突、`AGT-005` 漏装、`JPY×100`、97.2% ID 断链 | `W0-06`、`W1-05`、`W1-07`、`W2-01`、`W2-05` | **Wave 0–2** |
| **治理台账 `UD` / `GAP` / `DEV-10`** | `UD-01..30` 全部阻断项、`GAP-01..20`、`DEV-10 P-01..15` | `W0-04`（解环）+ `W2-06/07`（第一波+P07/08最小）+ `W3-06`（第二波）+ `W4-01/02`（第三波+52场景） | **Wave 0–4** |
