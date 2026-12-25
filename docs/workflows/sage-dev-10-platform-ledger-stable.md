---
title: DEV-10 平台运营与合规底座台账
doc_type: workflow
module: sage-ecosystem
topic: dev-10-platform-ledger
status: stable
created: 2026-12-18
updated: 2026-12-25
owner: self
source: ai
---

# DEV-10 平台运营与合规底座台账

依据 [D-81](../architecture/sage-decisions-native-agenticos-stable.md#d-81)、[D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) 第 4、16、18 条与 [D-87.3](../decisions/D-87-constitution-unification.md)。本台账将 `P-01a/b`～`P-15` 按严格无环 DAG（已拆解原 `P-01 ↔ P-02` 环路并将 `P-07/P-08` 最小商业对账与毛利熔断闭环前移至 `R-Wave-2`）排定主责角色、具名 DRI、状态、目标波次、DDL、启动门与证据，不新增原子能力，也不授予产品实现、发布或真实经营动作权限。

**状态口径**：`planned` 表示尚未启动；`active` 表示已按 `D-64 / D-76 / D-87.4` 登记具名 DRI 与环境授权；`done` 必须有 DEV-00 证据与独立验收签认。具名主体见 [raci-roster.yaml](../governance/raci-roster.yaml)，不以角色名代替签认。

| 包 | 名称 | 状态 | 具名 DRI | 目标波次 | DDL | 阶段 | 主责角色 | 依赖（无环 DAG） | 启动门 | 证据 |
|---|---|---|---|---|---|---|---|---|---|---|
| P-10 | 数据迁移与回填 | `planned` | Store 后端主责（待实名） | `R-Wave-2` | `2027-01-31` | P-Phase-1（首链验收后、控制面迁移前） | Store 后端；灵魂仓出标准 | D-83、D-86 第 4/18 条；[迁移标准](sage-data-migration-backfill-standard-stable.md) | 首链验收完成；合成租户演练通过；回滚/续跑脚本与双跑核验可执行 | 迁移演练记录、双跑差异报告、回滚演练记录、独立验收签认 |
| P-11 | 可观测与告警 | `planned` | 周健（Sage 平台） | `R-Wave-2` | `2027-01-31` | P-Phase-1 | Sage 平台负责人 | D-83、D-86 第 18 条；零遥测门禁 | 明确服务端指标、结构化日志、告警的字段与保留期（30/90/365 天）；零遥测门禁仍通过 | 指标字典、日志脱敏检查、告警规则与演练、门禁输出 |
| P-15 | 跨仓 RACI | `active` | 创始人 / 周健（Sanbao & Store 平台接口主责，见 `raci-roster.yaml`） | `R-Wave-0` | `2026-12-25` | P-Phase-1（已启动） | 灵魂仓维护人；Sage 与 Store 各一名 DRI | D-84、D-86 第 19/20 条、D-87.4；[跨仓联调说明](cross-repo-dev-stable.md)；[跨产品契约之家](../contracts/README.md) | 三仓 DRI 具名且与独立验收人零交集；契约 owner 共签；`contracts-pin.json` 与 `check-contracts.mjs --self-test` 全绿 | 三仓 DRI 登记、契约共签记录、升级演练记录 |
| P-01a | 数据分类分级与留存规则 | `planned` | 法务/合规主责（待实名） | `R-Wave-3` | `2027-02-20` | P-Phase-2（真实企业前） | 法务/合规 + 平台 | P-10、P-11 | 数据分类分级、驻留域与 30/90/365 天最短保留口径评审通过（解环前置，不依赖 P-02） | 数据分类矩阵、保留期配置评审记录 |
| P-02 | 数据安全工程基线 | `planned` | 安全平台主责（待实名） | `R-Wave-3` | `2027-03-01` | P-Phase-2 | 安全平台 | P-01a、P-11 | 按 P-01a 分类分级落实加密与密钥、SBOM、DPA/子处理者清单 | 安全基线评审、SBOM、密钥轮换演练 |
| P-01b | DSR 响应与注销合规演练 | `planned` | 法务/合规主责（待实名） | `R-Wave-3` | `2027-03-10` | P-Phase-2 | 法务/合规 + 平台 | P-02、P-10 | 依托 P-02 安全基线完成 DSR 导出、擦除与租户注销不阻合法成果取回演练 | DSR 演练记录、注销留痕审计 |
| P-03 | AI 安全与运行时拦停 | `planned` | AI 安全主责（待实名） | `R-Wave-3` | `2027-03-15` | P-Phase-2 | AI 安全 + 平台 | P-02、P-11 | 提示注入防护、速率上限、全局紧急停止、零留存与对抗评测通过 | 对抗评测报告、急停演练记录 |
| P-04 | 企业身份生命周期 | `planned` | 身份平台主责（待实名） | `R-Wave-3` | `2027-03-15` | P-Phase-2 | 身份平台 | D-69/D-70 实现、P-02 | SSO/SCIM、MFA、会话与设备撤销、离职交接可用 | 身份生命周期测试、撤销演练 |
| P-13 | 发布与灰度 | `planned` | 发布工程主责（待实名） | `R-Wave-3` | `2027-03-20` | P-Phase-2 | 发布工程 | P-11、P-14 | 桌面通道与分批放量、Store expand-contract、halt 与回滚可用 | 灰度方案、回滚演练记录、发布检查单 |
| P-14 | SLA 与事件响应 | `planned` | SRE/运维主责（待实名） | `R-Wave-3` | `2027-03-10` | P-Phase-2 | SRE/运维 | P-11 | 内部 SLO、事故分级、值班、客户通告与状态页就位 | SLO 表、值班表、事故演练记录 |
| P-07 | 平台财税与收入确认（最小闭环前移） | `planned` | 财务 + Store 主责（待实名） | `R-Wave-2`（最小闭环） / `R-Wave-4`（全量多币种） | `2027-01-31` / `2027-04-15` | P-Phase-1→3（按 D-87.3 前移） | 财务 + Store | P-10 | `R-Wave-2` 完成人民币 SaaS/点数包 `purchase-2026-12` 退款核减与日终对账；`R-Wave-4` 待多市场矩阵就绪后扩展全量多币种发票与拒付闭环 | 财税日终对账记录、退款/拒付测试 |
| P-08 | FinOps 与单位经济（最小闭环前移） | `planned` | 财务 + 平台主责（待实名） | `R-Wave-2`（成本看板与熔断） / `R-Wave-4`（全量归集） | `2027-01-31` / `2027-04-15` | P-Phase-1→3（按 D-87.3 前移） | 财务 + 平台 | P-07、P-11 | `R-Wave-2` 盯死 `1 Credit <= ¥0.025` 可变成本红线与异常超耗熔断；`R-Wave-4` 补齐租户/能力/事项全量归集 | 成本归集报表、熔断演练 |
| P-05 | 多市场与多语言矩阵 | `planned` | 产品 + 本地化主责（待实名） | `R-Wave-4` | `2027-04-10` | P-Phase-3（多租户/公开前） | 产品 + 本地化 | P-01b、P-07（最小闭环） | locale/法律主体/币种/税/本地化验收矩阵通过 | 市场矩阵、locale 验收记录 |
| P-06 | 外部开发者与供给方生态 | `planned` | Store 生态主责（待实名） | `R-Wave-4` | `2027-04-20` | P-Phase-3 | Store 生态 | P-02、P-04、P-13 | 开发者接入、沙箱、版本兼容与弃用、分成结算、下架路径可用（E27 开放门槛另行裁定） | 开发者准入评审、沙箱测试、下架演练 |
| P-09 | 内部运营后台 | `planned` | 运营平台主责（待实名） | `R-Wave-4` | `2027-04-15` | P-Phase-3 | 运营平台 | P-02、P-04、P-11 | 受限运营面 RBAC、审批、审计留痕、敏感字段脱敏通过 | 权限矩阵、审计抽样、脱敏检查 |
| P-12 | 备份与灾备 | `planned` | 基础设施主责（待实名） | `R-Wave-4` | `2027-04-20` | P-Phase-3 | 基础设施 | P-02、P-11 | RPO/RTO 明确；异地副本与恢复演练通过 | 备份策略、恢复演练记录 |

**实名认领与状态校准（SOUL-25，2026-12-25）**：本表 16 节点中 **14/16 待实名**（`P-10`、`P-01a`、`P-02`、`P-01b`、`P-03`、`P-04`、`P-13`、`P-14`、`P-07`、`P-08`、`P-05`、`P-06`、`P-09`、`P-12` 均为 `planned` 波次 `R-Wave-2`～`R-Wave-4` 节点，保留「待实名」占位）；`P-11` 已列周健（Sage 平台，无待实名占位）；`P-15` 为 `active`，创始人已于 `2026-12-25` 书面签认 `person:zhou-jian`（周健）为 Store 平台接口主责 DRI（见 [supply-admission-founder-signoff-2026-12-25.md](../governance/supply-admission-founder-signoff-2026-12-25.md)），`P-15` Store 侧实名 DRI 已在 DDL `2026-12-25` 闭环且与独立验收人 `person:li-liang`（李梁）零交集。状态分布：15 `planned` + 1 `active`（`P-15`）。`/internal/store-official/` 三权五门 3 名互异实名槽位（`submitted_by`=职音、`verified_by`=李梁、`decided_by`=周健）已完成实名锁定，生产库 3 个 `is_active & is_staff` 账号待 Wave E 切流前开通（`PENDING_PRE_CUTOVER_PROVISIONING`），诚实阻塞登记在 [raci-roster.yaml](../governance/raci-roster.yaml)，严禁编造人名或伪造已开通状态。D-87.3 将 `P-01` 拆为 `P-01a`/`P-01b`，本 DAG 共 16 节点且无环，不改变 108 项原子能力 / 116 业务供给包基线。

**跨包规则**：`P-Phase-1` 先服务首链与最小控制面（含 `D-87.3` 前移的 `P-07/P-08` 最小闭环），不与首链 7 个工作包争用同一 DRI；`P-Phase-2` 在任何真实企业采用前完成；`P-Phase-3` 在多租户扩展或 Store 外部开发者开放前完成。每包状态变化须回写本表并在 DEV-00 证据中留存。
