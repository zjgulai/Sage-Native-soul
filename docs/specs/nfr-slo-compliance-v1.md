---
title: Sage Native AgenticOS｜NFR、SLO、数据留存合规与双产品结构对账规范 v1
doc_type: architecture
module: sage-native-soul
topic: nfr-slo-compliance-and-models
status: stable
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# NFR、SLO、数据留存合规与双产品结构对账规范 v1

本规范依据 [D-81](../architecture/sage-decisions-native-agenticos-stable.md#d-81)、[D-83](../architecture/sage-decisions-native-agenticos-stable.md#d-83) 与 [D-87](../decisions/D-87-constitution-unification.md) 制定，填补原 PRD 缺失的非功能性基线（NFR）、服务等级目标（SLO / RPO / RTO）、数据保留与 GDPR/DSR 规则，并正式纳入下游已落地的 `6×4` 正交知识库模型与 `SageOS_APP_V2.0` 148 屏基线。

---

## 一、服务等级目标与性能红线（SLO / NFR）

| 域 | 指标项 | 硬性目标（SLO / 门禁红线） | 验证归属 |
| :--- | :--- | :--- | :--- |
| **桌面宿主（`Sanbao`）** | 主入口 `src/main/index.ts` 行数与渲染包体积 | `<= 1,460` 行；`desktop-bundle.js <= 3.60 MB` | `Sanbao` BASE gate |
| **桌面宿主（`Sanbao`）** | 30s 冷启动零遥测外连探针 | `0` 主动出站遥测连接 | `Sanbao` zero-telemetry gate |
| **桌面宿主（`Sanbao`）** | 本地确定性核算器 P99 响应 | `<= 50 ms`（纯内存 BigInt，零外部网络） | `Sanbao` domain benchmark |
| **云端 API（`Sage-2.0`）** | `/api/desktop/*` 鉴权与只读查询可用性 / P95 | 月度可用性 `>= 99.9%`；读端点 P95 `<= 350 ms` | `DEV-10 P-11 / P-14` |
| **云端 API（`Sage-2.0`）** | Bearer 吊销 / 秒级踢下线生效延迟（D-72） | `<= 1 s`（写 `DesktopTokenRevocation` 即刻生效） | `R-Wave-2 W2-04` |
| **云端 API（`Sage-2.0`）** | 数据库迁移停机窗口 | `0 s`（全量 Expand-Only 迁移，Contract 延后一班列车） | `expand_only_migration_check.py` |
| **资金与账本（`Sage-2.0`）** | 订单 / Credits / 退款日终对账误差 | `0` 分（人民币最小单位精确一致，Append-Only 触发器防改写） | `DEV-10 P-07 / R-Wave-4` |
| **灾备恢复（`DEV-10 P-12`）** | 权威 PostgreSQL 账本与控制面 RPO / RTO | `RPO <= 15 min`；`RTO <= 60 min`（异地加密副本每季恢复演练） | `R-Wave-4 W4-02` |

---

## 二、数据分类、最短保留期与 GDPR / DSR 响应规范（`DEV-10 P-01a/b`）

| 数据类别 | 驻留位置 | 保留期限 | 脱敏与擦除规则 |
| :--- | :--- | :--- | :--- |
| **客户端本地经营事项与文件修改稿** | 本机 `$SAGE_ROOT`（目录 `0700`、文件 `0600`） | 由用户自主掌控；迁移后留只读归档 | 零遥测上送；支持用户主动导出与一键本地粉碎 |
| **云端上传输入与运行产物文件** | `Sage-2.0` `STORE_FILE_ROOT` | 签名拉取链接 `24h` 有效；文件最长留存 `30` 天由 `store_cleanup` 清理 | 到期前允许租户取回已交付合法成果，严禁借清理阻断取回 |
| **服务端运行指标（Metrics）** | 服务端可观测栈（`P-11`） | `30` 天 | 禁止写入客户原始商品标题、邮箱、手机或真实 ASIN |
| **服务端结构化日志（Logs）** | 服务端可观测栈（`P-11`） | `90` 天 | 强制脱敏 `Authorization`、token、签名密钥与 `D04-05` 禁词 |
| **安全/治理/资金审计日志（`AuditEvent`）** | 权威数据库 Append-Only 表 | `>= 365` 天（法务财税凭证按法定年限） | 不可篡改；DSR 删除请求仅对个人标识字段执行假名化，保留法定不可抵赖审计链 |
| **DSR 权利响应时限** | 客服 + 合规工单闭环 | 访问/导出 `<= 15` 自然日；擦除/注销 `<= 30` 自然日 | 注销前须结清未决申诉并开放已交付合法成果导出窗口 |

---

## 三、知识库 `6×4` 正交治理模型（`D-87.5`）

消除双仓「6 层归属」与 Soul `D-54`「4 层成熟度」的长期混称，确立二维正交组合：

- **横向可见与权限隔离轴（6 层归属域，服务端范围求交强制执行）**：
  1. `personal`（个人私有）
  2. `org`（组织 / 部门级）
  3. `business_domain`（业务域级）
  4. `business_scenario`（业务场景级）
  5. `company`（公司全局）
  6. `sage_pack`（Sage 官方只读签名知识包 `.sagepack`，写请求固定拒返 `403 knowledge-sage-pack-read-only`）
- **纵向治理成熟度轴（`D-54` 四层知识晋升）**：
  1. **口径字典（Canonical Glossary）**：唯一权威定义，变更须留版本与评审记录；
  2. **正式知识（Verified Knowledge）**：已验收并绑定适用 `OperatingScope` 与生效期；
  3. **候选池（Candidate Pool）**：来自 `paper_to_skills` 或业务草稿，默认只读参考、不得覆盖正式口径；
  4. **工作记忆（Working Memory）**：会话/事项级临时沉淀，必须经显式审查方可晋升入正式知识。

---

## 四、双产品界面与运行基线反哺对账（`D-87.8`）

1. **`Sanbao` 桌面端（`Sage.app 0.2.11`）**：
   - 保持 4 区锁死侧栏与 13 个主入口模块（`M01`～`M13`），零独立侧栏治理分组；
   - 追认 `SageOS_APP_V2.0` 全景 **148 个 App 交互屏**（覆盖主工作台、53 席专家、6 层知识中心、扩展双七维门禁、AccessPlan 配对抽屉、计费账户切换与全量异常/离线态）为现行 UI 对账基线；
   - 出货版本与公证配置以 `Sanbao:packaging-sage/product.json`（`0.2.11`）为准。
2. **`Sage-2.0` 云端站（统一 `9444` 栈）**：
   - 正式退役历史 `8003` 旧栈表述；生产以同源双树 Next.js 静态导出（公开 5 支柱 52 静态路由 + 隔离评审台 `/internal/store-official/`）运行于 `9444` 栈。
3. **72 小时下游 ADR 反哺制度（`D-87.8`）**：
   - `Sanbao` 或 `Sage-2.0` 合入任何触及跨端契约、导航骨架、状态机或安全边界的 `Tier-X ADR` 后，必须在 **72 小时内** 向 `Sage-Native-soul` 提交 Backfeed PR 同步宪法或契约。
