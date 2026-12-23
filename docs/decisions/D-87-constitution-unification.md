---
title: D-87｜三仓宪法口径统一、开关解耦、RACI 隔离与分波推进总裁决
doc_type: architecture
module: sage-native-soul
topic: decision-d-87-constitution-unification
status: stable
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# D-87｜三仓宪法口径统一、开关解耦、RACI 隔离与分波推进总裁决

- **决议编号**：`D-87`（独立增量宪法文件；与 `docs/constitution-manifest.json` 联动，历史主册 `D-01～D-86` 共 86 项正文见 [决策总册](../architecture/sage-decisions-native-agenticos-stable.md)，合计 `D-01～D-87` 共 87 项）
- **生效波次**：`R-Wave-0`（即刻覆盖历史跨文与跨仓冲突口径，指导 `R-Wave-0` 至 `R-Wave-4` 全波次推进）
- **关联台账**：[UD/GAP 与净室治理台账](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md) · [DEV-10 平台底座台账](../workflows/sage-dev-10-platform-ledger-stable.md) · [跨仓 RACI 名册](../governance/raci-roster.yaml)

---

## 一、八项唯一权威生效条款（D-87.1 ～ D-87.8）

| 条款 | 裁决主题 | 唯一权威生效口径（即刻覆盖历史冲突） |
| :--- | :--- | :--- |
| **D-87.1** | 唯一双层状态机与事件集 | ① 事项 9 态唯一枚举（`snake_case`）：`draft`, `initiated`, `in_progress`, `delivered_observing`, `outcome_reviewed_met`, `outcome_reviewed_missed`, `closed_with_obligations`, `fully_settled`, `reopened`（另设只读历史兼容投影态 `legacy_delivery_completed`）；② 工单 8 阶段唯一枚举 `STG-01..STG-08` ＋ 独立异常态 `case_exception_state: none \| waiting \| rework_required \| frozen`；③ 所有编排与治理事件统一 `kebab-case`，共 29 类（15 核心 + 5 编排 + 9 治理），于 `Epoch v1.2` 在 `sage-matter-event-replay-v1.schema.json` 全量补齐。 |
| **D-87.2** | `RG-01..07` 与 `RT-01..05` 双轨拆号 | 保留 `RG-01..07` 专指 PRD 总纲七大业务宪法重放门禁（接入真实事件流重放）；将契约夹具中 5 项运行时接入门禁独立重编为 `RT-01`（`GATE-RUN-7D`）、`RT-02`（未知超时禁盲重试）、`RT-03`（撤权后禁执行）、`RT-04`（停跑释额双事实）、`RT-05`（规范化摘要防篡改）。 |
| **D-87.3** | 三开关物理拆耦与 `DEV-10` 解环 | ① 将生产商业与供给开关物理拆为三套独立布尔位：`BILLING_SALES_ENABLED` / `BILLING_CREDITS_PURCHASE_ENABLED`（SaaS 套餐与点数包开售，遵循 `UD-29 purchase-2026-12`）、`STORE_SUPPLY_ACTIVATION_ENABLED`（独立控制过三权五门沙盒供给激活，解除 SaaS 开售与供给激活死锁）、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 与外部写 `WR-L2..L4` 穿透开关（维持 `False` 至 `R-Wave-4`）；② `capability-binding.v1.json` 于 `Epoch v1.2` 拆分 `target_binding_state` 与 `prod_registry_state`；③ `DEV-10` 将 `P-07/P-08` 最小闭环前移至 `R-Wave-2`，并将 `P-01 ↔ P-02` 环路拆解为 `P-01a 数据分类与留存规则` → `P-02 数据安全工程基线` → `P-01b DSR/注销与合规演练`。 |
| **D-87.4** | RACI 利益冲突拆离与 `D-78` 勘误 | ① 严格执行同版本 `interface_owners ∩ independent_verifiers == ∅`：明确 `Sage-2.0` Store 接口 owner 与被测仓独立验收人由互异自然人担任（登记于 [raci-roster.yaml](../governance/raci-roster.yaml)），并在生产/staging 开通 3 名互异实名 `is_staff` 执行 `/internal/store-official/` 三权分离评审；② 正式原位勘误 [D-78](../architecture/sage-decisions-native-agenticos-stable.md#d-78) 与 [D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) #15：`Sage-2.0` 前端经营范围校验器实际落点为 `web-store/src/lib/scope-validator.ts`（原计划名 `operating-scope.ts` 从未入库，消除 `DV-1` 偏差）。 |
| **D-87.5** | 知识库 `6×4` 正交模型 | 追认双仓已落地的 6 层组织归属域（`personal / org / business_domain / business_scenario / company / sage_pack`）为**横向可见隔离轴**，Soul `D-54` 四层（口径字典 / 正式知识 / 候选池 / 记忆）为**纵向治理成熟度轴**，双轴正交组合，取消重复混称。 |
| **D-87.6** | 全域命名空间防撞规则 | 全仓与下游契约统一前缀：`WR-L0..L4`（外部写入控制）、`MDT-L0..L4`（管理决策权）、`M0..M4`（能力成熟度，淘汰验证口径 `L1/L2` 歧义简称）、`R-Wave-0..4`（三仓路线波次）、`B01-Tier-0/1`（`D-62` 首批批次）、`P-Phase-1..3`（`DEV-10` 阶段）、`INV-01..12`（架构不变量，`P-01..15` 专归 `DEV-10`）、`52` 强制带限定名词（`52-subcategories / 52-public-routes / 52-acceptance-scenarios`）。 |
| **D-87.7** | 核算器与脱敏规则补完 | 确定性核算器遵循 ISO 4217 零辅币精度（`JPY / KRW / VND` 辅币乘数 `= 1`，严禁硬编码 `× 100`），并于 `Epoch v1.2` 补齐细分 `reason_code` 枚举（`NEED_INPUT / INFEASIBLE_NEGATIVE_MARGIN / SAMPLE_INSUFFICIENT / UNVERIFIED_COST_BASIS`）、显式公式与 `ROUND_HALF_UP` 口径；`D04-05` 补齐详案遗漏禁词并区分硬阻断与 UI 告警两档。 |
| **D-87.8** | 下游基线反哺入宪与 72h 制度 | 追认 `SageOS_APP_V2.0` 148 App 屏、`Sage.app 0.2.11` 官网公证切流与旧 `8003` 栈退役；确立下游 `Tier-X ADR` 合入后 **72 小时内向 Soul 提交 Backfeed PR** 制度，并在 `AccessPlan` 体系明确区分 `PlanState`(7) / `ReceiptOverallState`(5) / `ItemState`(4)。 |

---

**D-87.3 开关权威映射表（商业目录 5 键 ↔ `Sage-2.0` 运行时开关与 secrets；契约 JSON 键名冻结不改）**

| 商业目录 `decoupled_switches` 键（`docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json`） | D-87.3 宪法命名 ↔ `Sage-2.0` 运行时开关 / secrets | 当前默认与边界 |
| :--- | :--- | :--- |
| `SAAS_SUBSCRIPTION_BILLING_ENABLED: true` | `BILLING_SALES_ENABLED` + `BILLING_CREDITS_PURCHASE_ENABLED` ↔ 生产 secrets `/run/secrets/billing_sales.json` 的 `sales_enabled` / `credits_purchase_enabled`（`Sage-2.0` `settings.py` + `billing_sales_config.py` 运行时读取，不硬编码 `False`） | SaaS 套餐与点数包按 `UD-29 purchase-2026-12` 进入真钱开售；实际生效以生产 secrets 为准 |
| `STORE_SUPPLY_ACTIVATION_ENABLED: false` | env `SAGE_STORE_SUPPLY_ACTIVATION_ENABLED=1` | 供给激活独立闸门，与 SaaS 开售物理解耦；未激活工作流维持 `preparing` / `409 WORKFLOW_NOT_READY` |
| `STORE_WORKFLOW_LIVE_CHARGE_ENABLED: false` | `Sage-2.0` `settings.py` 同名字段 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` | 保持 `False` 至 `R-Wave-4`（**Wave-4 预设保护锁，非缺陷，不擅解**） |
| `EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED: false` | 外部商业平台写穿透 `WR-L2..L4` 总闸 | 保持 `False` 至 `R-Wave-4` 五项前置铁律全满足 |
| `SELF_SERVICE_REFUND_ENABLED: false` | 首批前台自助退款开关 | 保持 `False`（走客服核验 + 商户后台原路退 + 账本核减） |

> 说明：商业目录 JSON 受 `contracts-pin.json` 锁定（`Epoch v1.3`），严禁为对齐命名而修改其键名；本表为权威语义映射，`Sage-2.0` 侧开关默认值与生产 secrets 加载口径同步登记于本表及[治理台账 §七](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-s2-soul-addendum)（对齐 `XREPO-06` / `XREPO-18` 说明：`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` 为 Wave-4 预设保护锁，不作缺陷擅解）。

---

## 二、硬门禁衔接与诚实边界

1. **零静默跳过铁律**：双仓 CI 必须按 `contracts-pin.json#soul_commit` 只读检出 `Sage-Native-soul` 并运行 `scripts/dev/verify-pin.mjs`（校验 `soul_pin_sha256`、精确文件集合相等与 40 位 hex `soul_commit`），同时设置 `SAGE_REQUIRE_CONTRACTS=1`；任何契约测试跳过即判红。
2. **`D-67` 逾期自动阻断**：`scripts/check-evidence-sync.mjs` 对超过 `2026-12-25` 仍处于 `oral-relayed` 的工作包直接返回非零退出码（`rc=1`），不得仅打印 warning 放行。
3. **证据边界不越界**：落盘 `D-87` 仅确立治理与接口宪法裁决；`D-67` / `D-78` 四包已于 `2026-12-22` 完成独立书面签认并登记于[治理台账 §三、§四、§七.3](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-s2-soul-addendum)（下游 YAML 边界诚实保留），不代表工作流已开启真钱按次扣费、亦不授予放开外部商业写穿透的权限；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` 为 Wave-4 预设保护锁。
