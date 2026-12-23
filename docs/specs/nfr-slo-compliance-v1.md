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

<a id="knowledge-6x4"></a>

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

#### 3.1 `6×4` 跨仓映射对照表（横向 6 层归属域 × 纵向 4 层治理成熟度，AUDIT-015）

| 组织归属域（横向 6 层，服务端范围求交） | 口径字典（D-54 L1） | 正式知识（D-54 L2） | 候选池（D-54 L3） | 工作记忆（D-54 L4） | 跨仓落点与权限边界 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `personal` | 个人常用口径只读映射 | 个人私有已验证知识 | 个人候选/导入草稿 | 个人会话与事项记忆 | `Sage-2.0` 知识域 + `Sanbao` 本地知识中心；仅本人可见 |
| `org` | 组织治理口径 | 组织内已验证正式知识 | 组织待审候选 | 组织共享工作记忆 | `Sage-2.0` `org` 范围；成员按角色读写 |
| `business_domain` | 业务域口径字典 | 业务域正式方法资产 | 业务域候选供给（含 `P` 仓映射） | 业务域工作记忆 | `Sage-2.0` + `Sanbao` 知识中心按域求交 |
| `business_scenario` | 场景口径切片 | 场景绑定正式知识 | 场景候选/演练样本 | 场景会话记忆 | 场景级隔离；跨域检索须通过六层权限校验 |
| `company` | 公司级权威口径（唯一真源） | 公司 SOP 与已验收知识 | 公司候选池 | 公司级工作记忆 | 企业控制面 `company` 全局；写入须审批且留版本痕 |
| `sage_pack` | 官方口径字典（只读） | 官方签名 `.sagepack` 正式知识 | 官方候选包（待 `M0→M4` 晋级） | 官方只读示例/记忆模板 | `Sage-2.0` 下发 + `Sanbao` Ed25519 验签；强制只读（写请求返 `403 knowledge-sage-pack-read-only`） |

> 口径边界：本表仅新增跨仓映射视图，不增删 [标准经营术语表](../../CONTEXT.md) 条目，106 项标准术语计数保持不变；横向 6 层归属域与纵向 `D-54` 四层治理成熟度双轴正交，禁止混称。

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

<a id="adr-backfeed-index"></a>

### 4.1 下游 `ADR-0688`～`ADR-0707` 架构决议回填索引（`D-87.8` 72h Backfeed；ADR 仅为实现记录，AUDIT-018）

> 边界声明：以下 20 份为 `Sanbao`/`Sage.app` 下游 `Tier-X ADR` 实现记录索引（只读采样，非 Soul 原子决策正文，不替代 `D-01～D-87`）；CTM 规则数 18→24 刷新属 `Epoch 1.4`（`SOUL-18`）待后续独立宪法增补授权与三仓锁步，本波不动受锁 CTM。

| ADR | 主题（下游实现记录） | 回填归类 |
| :--- | :--- | :--- |
| `ADR-0688` | Wave 2 内核冲刺（W2-2a）：BigInt 定点四大跨境确定性核算器、`[5,5,6]` 核心席位 `M2` 净室 `SKILL.md` 全覆盖与 `D-78`/双七维门禁证据闭环 | 能力/核算/首链 |
| `ADR-0689` | Wave H0：Stitch 135 屏全集基线锁、`D04-05` 18/18 脱敏门禁与同构零分叉 Web Harness | UI/脱敏/门禁 |
| `ADR-0690` | Wave H1：五大 DTO 接线、A08f 核算卡、01b 门控挂载与静态治理表面对齐 | 接线/UI |
| `ADR-0691` | Wave H2：热点模块瘦身、Layer 2/3 高阶协同与工作台闭合、Craft 2.7 净化及 10×4×3 Chrome 全矩阵终审 | 工程/UI 审计 |
| `ADR-0692` | Wave M1：切换桌面视觉权威至 `SageOS_APP_V2.0`（158 节点 / 148 App 屏）、构建期 CSS 安全压缩、7 大巨石预拆解与 Web Harness 原型叠图找茬器 | 视觉基线 |
| `ADR-0693` | Wave M2：全局壳层像素握手归零、68/68b 五主题横卡重铸、双语诚实门控与 25/25b/A13/65 闭环 | UI 壳层 |
| `ADR-0694` | Wave M3：17 张 DS1-* 多计费主体与云端 Store 连接韧性全量复刻 | 多计费主体 |
| `ADR-0695` | Wave M4：Layer 6 设置全子页与深色 99 复刻、主进程真接线、记忆闭环及企业去假 | 设置/记忆 |
| `ADR-0696` | Wave M5：高频工作台闭环、扩展四位失败反馈、专家向导第 6 步沙箱与知识中心双模五态对齐 | 工作台/知识中心 |
| `ADR-0697` | Wave M6：`SageOS_APP_V2.0`（148 App 屏）全矩阵终审闭环、82 剧本脱敏扫频与离线众测包导出契约 | 终审/脱敏 |
| `ADR-0698` | Wave F1：冷启动先注水后启动、调度器 TDZ 与唤醒补跑、试用对等能力及 8s 真 HTTP 探活 | 启动/调度 |
| `ADR-0699` | Wave F2：94 项内置净室技能按需装载与 53 席 SOP 记忆织入、A06 计划驱动有界并发 Fan-out 及主发送幂等去重与启动孤儿对账 | 净室技能/并发 |
| `ADR-0700` | Wave F3：云端五路商务账本真消费、多计费主体持久化与回退韧性及 Store 报价/取消/验收/申诉核心闭环 | 商务账本/Store 闭环 |
| `ADR-0701` | Wave F4：情绪分析与工业审图端到端履约、Store 多部分二进制上传、`AccessPlan` 六类挂载验签闭环与 Excel 写回字节级回滚 | 履约/挂载/回滚 |
| `ADR-0702` | Wave F5：收件箱实时监控与封存回读、自动化工作区收敛与 C7 三向路由、六层知识库三方真交集守卫、生产默认基址及八场景端到端联调 | 收件箱/知识库/联调 |
| `ADR-0703` | Wave F6-A：auto-updater 更新包流式 SHA-256 密码学强校验、篡改即时物理隔离与公证发版环境只读预检 | 更新校验/发版 |
| `ADR-0704` | Wave F7 `Epoch 1.3` 真接线与 RC 预演 | 契约接线 |
| `ADR-0705` | Sage-Desktop Wave S2 Integration | 集成 |
| `ADR-0706` | Wave S3-Desktop Dynamic Version Single-Source、README Guard & DMG Rehearsal | 版本单源/公证演练 |
| `ADR-0707` | Sage `v0.3.0` 公证 GA 发布、离线众测包与证据晋级（含 `--use-mock-keychain` 致 16/22 `partial` 边界） | GA 封典/诚实边界 |

> `pilot-seat-tasks` 计数说明（AUDIT-026）：`Sage` 仓 `docs/eval/pilot-seat-tasks.v1.json` 为 2026-12-02 四席（`AGT-001 / AGT-008 / AGT-005 / AGT-045`）每席 5 题共 **20 题**行为评测集，与 `D-86 #1` 首链 9 槽 × 4 例 = 36 例 fixture 分属两套独立夹具，不得互替或混比；`W2-2a` 笔记 6 正 + 7 反→7 正 + 7 反 差异保留待下游修正。
