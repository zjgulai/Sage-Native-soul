---
title: Sage Native AgenticOS｜工程宪法总纲（Layer 1 Constitution）
doc_type: architecture
module: sage-native-soul
topic: constitution
status: stable
created: 2026-12-21
updated: 2026-12-31
owner: self
source: human+ai
---

# Sage Native AgenticOS｜工程宪法（Layer 1）

> **一条事实只有一个家**：本文件为三仓生态（`Sage-Native-soul` / `Sanbao` / `Sage-2.0`）的唯一高阶宪法入口；所有动态计数与纪元锁定于 [docs/constitution-manifest.json](docs/constitution-manifest.json)，跨端机器协议唯一真源为 [docs/contracts/](docs/contracts/README.md)（`Epoch v1.6` · 51 份受锁文件 / 27 份 Schema，`contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，既有 `[0..47]` 保持 `0 B` 冻结；`Sage-2.0` 经 `EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51)` 锁步消费 `51/51`，桌面端 `Sanbao v0.4.1` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容过渡窗）。

---

## 一、十二条不可违背架构不变量（`INV-01` ～ `INV-12`）

| 编号 | 不变量名称 | 刚性约束（违背即阻断发布） |
| :--- | :--- | :--- |
| `INV-01` | 经营事项权威性 | 经营事项（`BusinessMatter`）为唯一目标与结果复核权威，工单/交付物验收通过绝不自动等同于经营目标达标。 |
| `INV-02` | 双层闭环分离 | 事项 9 态（`draft`～`reopened`，含历史只读投影 `legacy_delivery_completed`）与工单 8 阶段（`STG-01..08` ＋ 4 类异常态 `case_exception_state`）严格分层，统一 29 类 `kebab-case` 事件。 |
| `INV-03` | 唯一跨端契约真源 | 跨端字段、枚举、拒绝码与核算公式先落 `Sage-Native-soul/docs/contracts/` 并重算 `contracts-pin.json` SHA-256，严禁下游单边修改。 |
| `INV-04` | 零静默跳过与反假绿 | 双仓 CI 必须按 `contracts-pin.json#soul_commit` 检出锁定灵魂仓并设 `SAGE_REQUIRE_CONTRACTS=1`；任何跨仓契约测试跳过即判红（`rc != 0`）。 |
| `INV-05` | 卖家面物理零泄漏 | `D04-05` 24 条规则集覆盖全部内部 ID（`ST-*`/`D01..10`/`WP-*`/`ORV-*`/`FLOW-*`/`AGT-*`/`MGT-*`/`DUTY-*`/`SKILL-MGT-*`/`SRC-*`/`cost_micros`/真实 ASIN），服务端物理剥离 + 桌面运行态脱敏。 |
| `INV-06` | 双七维门禁不坍缩 | 供给准入 `GATE-ADM-7D` 与桌面运行就绪 `GATE-RUN-7D` 严格分域，严禁坍缩为单一布尔位；必选组件未全绿锁定 `partial_blocked`。 |
| `INV-07` | 职责胜任物理分域 | 云端 Store `M2` 供给上架台账（`desktop_governance.0002`）绝不等同于企业控制面按 `OperatingScope` 评定的 `M3/M4` 胜任证据或当次动作许可。 |
| `INV-08` | 三权分离与无利益冲突 | 同班列车 `interface_owners ∩ independent_verifiers == ∅`；`/internal/store-official/` 强制 `submitted_by != verified_by != decided_by`（3 名互异实名 `is_staff`）。 |
| `INV-09` | 外部写封顶与未知对账 | 外部写控制分级 `WR-L0..L4` 与管理决策权 `MDT-L0..L4` 禁止混换；`unknown_timeout` 必须先对账禁止盲重试；未受控平行写入口自动封顶 `WR-L1`。 |
| `INV-10` | 确定性核算禁心算 | 毛利/保本 ROAS、头程材积重、Listing 合规、1688 阶梯报价必须调用确定性纯函数（BigInt / `Decimal`，`ROUND_HALF_UP`，ISO 4217 零辅币 `JPY/KRW/VND` 乘数 `=1`）；缺输入诚实返回 `INDETERMINATE_MISSING_INPUT`。 |
| `INV-11` | 三开关物理拆耦与零停机 | SaaS 套餐开售（`UD-29 purchase-2026-12`）、三权五门沙盒供给激活（`STORE_SUPPLY_ACTIVATION_ENABLED`）、工作流按次实扣与 `WR-L2..L4` 写穿透三轨独立；数据库变更遵循 Expand-Only 零停机铁律。 |
| `INV-12` | 净室与零遥测边界 | `BOS / SRC-015 / red` 永久禁抽、零真实 ASIN、零本机路径泄漏；桌面端坚持 30s 冷启动零遥测，服务端可观测与留存归 `DEV-10 P-11 / P-01a/b`。 |

---

## 二、统一诚实证据边界（全仓引用，不再重复粘贴）

1. **文档/契约 ≠ 运行证据**：本仓 PRD、JSON Schema 契约锁、静态目录或单测通过，不代表生产内容已上架、专家已获企业 `M3/M4` 胜任或经营业绩已提升。
2. **当前真实运行态（`R-Wave-1` 基线）**：`UD-29 / purchase-2026-12` 已冻结，SaaS 套餐与弹性点数包按人民币进入真钱开售（前台自助退款开关维持 `False`）；Store 8 条工作流仍维持 `preparing` 待 3 名互异 `is_staff` 完成三权五门评审激活；外部商业平台 `WR-L2..L4` 写穿透保持关闭。
3. **四层信息架构导航**：
   - **Layer 1 宪法与清单**：本文件 · [constitution-manifest.json](docs/constitution-manifest.json) · [CONTEXT.md](CONTEXT.md) · [D-87 总裁决](docs/decisions/D-87-constitution-unification.md)
   - **Layer 2 机器契约真源**：[docs/contracts/README.md](docs/contracts/README.md) · [contracts-pin.json](docs/contracts/contracts-pin.json)
   - **Layer 3 工程规范与治理台账**：[docs/specs/README.md](docs/specs/README.md) · [docs/specs/nfr-slo-compliance-v1.md](docs/specs/nfr-slo-compliance-v1.md) · [docs/decisions/INDEX.md](docs/decisions/INDEX.md) · [docs/governance/raci-roster.yaml](docs/governance/raci-roster.yaml) · [UD/GAP 台账](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md) · [DEV-10 台账](docs/workflows/sage-dev-10-platform-ledger-stable.md)
   - **Layer 4 正式 PRD 与离线蓝图**：[PRD 总纲](docs/product/sage-prd-native-operating-system-master-stable.md) · [全模块与节点详案](docs/product/sage-prd-modules-and-nodes-spec-stable.md) · [六仓 MECE 审计](docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md) · [离线参照蓝图](docs/product/sage-prd-native-operating-system-blueprint-stable.html)
