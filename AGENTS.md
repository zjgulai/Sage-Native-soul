---
title: Sage Native AgenticOS｜PRD 与研发标准参照入口
doc_type: other
module: sage-native-soul
topic: reading-guide
status: stable
created: 2026-12-14
updated: 2026-12-18
owner: self
source: human+ai
---

# Sage Native AgenticOS｜Sage 产品 PRD 与开发标准参照

本仓库（`Sage-Native-soul`）是 **Sage 跨境品牌 Native AgenticOS** 的官方 PRD、决策总册与工程开发标准参照。本目录只维护经营架构、PRD、能力规划审计与可视化参照蓝图；相邻五个项目仅作资料来源与现状对照。

## 正式四件套交付入口

1. **[《Sage Native 经营系统全景架构与 PRD 总纲》（MD）](docs/product/sage-prd-native-operating-system-master-stable.md)**：十二条架构不变量、六层与端云控制面、25 个核心领域实体 Schema、双层闭环状态机（9 态事项＋8 阶段工单）、权限/四维独立复核/三类拦停风险承接规则与七大重放验收门禁。
2. **[《Sage 全模块与专业节点详细设计方案》（MD）](docs/product/sage-prd-modules-and-nodes-spec-stable.md)**：Stitch SageOS 2.7 全部 13 个壳层页面模块（M01～M13）、企业控制面 8 大核心后台服务（SVC-01～SVC-08）、3 条主链 × 13 条 MECE 价值流 × 20 场景 / 52 卖家细分与八阶段门禁、全量 3+50（53 席）行业标准专家节点、D-59 已确认 16 个职责槽 / 9 个 MGT P0 补证槽、D-60 已裁定 legacy 槽基线 / 16 槽 68 个 fixture 任务 / 3 个独立核心实体、D-61 六仓能力来源基线、D-62～D-64 首批 18 包分波 / 来源三查 / 治理验收安排、D-65 跨租户协作授权、D-66 跨仓基线有条件追认、D-67 DEV-00 口头签认限期补签、D-68 跨产品契约真源、D-69 桌面首登静默建档、D-70 企业账户与治理租户、D-71 桌面 scope 拆分、D-72 鉴权通路收敛、D-73 目录真源与连接键、D-74 AccessPlan 桌面实现时机、D-75 UD-29 验收判据、D-76 被测物与环境冻结、D-77 四项验收责任、D-78 SRC-015 clean-room 替代路径、D-79 Store CI 路线、D-80 Store 公开策略与根依赖可复现、D-81 DEV-10 平台运营与合规底座、D-82 D-65 跨租户授权落点、D-83 数据迁移与零遥测边界、D-84 三仓拓扑、D-85 专家 Bundle 定义与首链落地、D-86 首链工作包与待确认收口、3 套冷启动行业包、117 项 `W-*` 工作的六仓方法基线与 paper2skills 深挖补充索引。
3. **[《六仓 MECE 能力规划抽取与一致性/完整性审计报告》（MD）](docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md)**：`Career / VOA / Native-ai-organ / AI组织变革 / Sage / paper_to_skills` 六仓 10 大域、36 子模块、108 项原子能力全量 MECE 抽取、8 项跨仓冲突裁决、三维完整性核验与 P0/P1/P2 实施路线。
4. **[《Sage Native 经营系统完整 PRD 参照蓝图》（自包含离线 HTML）](docs/product/sage-prd-native-operating-system-blueprint-stable.html)**：首页是[经营地图](docs/product/sage-prd-native-operating-system-blueprint-stable.html#sec-atlas)。保留完整详案、架构图、状态机图与全局检索。双击文件即可离线查阅。

## 管理层阅读路径

1. 在「经营拓扑」查看「美国在售款升级后进入德国」。三条主链共用一个经营事项。分别核对改版效果、美国订单承诺和德国准入。
2. 在「思维导图」选择「新市场经营 → 新市场与上架 → 当地允许这样卖吗 → 产品市场准入」。在「交付与验收」查看可售范围、禁限项和交接条件。
3. 在「下钻矩阵」切换到「33 个业务分支」。横向比较同一问题在三条主链中的核对重点。切换到「价值流 × 专业责任」查复用与复验要求。
4. 在「责任树」查主责和复核人。在「知识库」查依据。在「工作流」查交付步骤。在「工作台与实现」打开页面规格和对应能力的审计记录。

「工作目录」并列展示 Sage 桌面目录与规划工作。参照关系不代表自动派单。管理层案例不是企业实际经营数据。

## 决策总册与术语真源

- **[决策、案例与方案总册（D-01～D-86）](docs/architecture/sage-decisions-native-agenticos-stable.md)**：全部 86 项已确认经营与产品决策的唯一权威正文（含案例、算例、备选取舍与来源索引）。
- **[标准经营术语表](CONTEXT.md)**：统一产品、设计、研发与经营语言（103 项已澄清术语）。
- **[跨产品契约之家](docs/contracts/README.md)**：D-68 裁定的跨产品契约唯一真源；当前含 Store 注册/访问 v1、桌面 Bearer v1.1、事项重放 v1、AccessPlan/AccessReceipt v1、首链 binding 清单与桌面静默建档 v1，共享 fixture 由两端 consumer test 读取。
- 快速定位：[决策与案例索引](docs/architecture/sage-decisions-native-agenticos-stable.md#index) · [实施差距](docs/architecture/sage-decisions-native-agenticos-stable.md#gaps) · [未决问题](docs/architecture/sage-decisions-native-agenticos-stable.md#open) · [访谈与来源](docs/architecture/sage-decisions-native-agenticos-stable.md#sources)。

## 六类能力接入与验收标准

- **[六类能力面向 Sage 的接入与验收标准（正式定稿）](docs/api/sage-standard-six-type-access-and-acceptance-stable.md)**：D-12 E86～E99 确认新旧能力过渡、六组开发交付材料、实际 Sage 接入验收、六类专项、组合覆盖、专业判据、四项责任及参数管理；具体能力实例和实跑证据仍须提供。
- [Sage 接入验收声明](drafts/docs/sage-acceptance-store-access-matrix-draft-20261216.md#developer-signoff)：复用已有52场景，绑定实际版本、环境与范围，区分契约、人工交接、实际接入和专业交付；不将标准认可当运行通过。
- [开发交付登记清单](docs/api/sage-standard-six-type-access-and-acceptance-stable.md#handover-checklist)与[组合验收签认清单](drafts/docs/sage-acceptance-store-access-matrix-draft-20261216.md#release-signoff-checklist)：供能力制作、Sage接入、独立验收和发布四项责任方填写实际版本、覆盖、专业判据、参数和证据，未知不补成功。

## 增量维护与授权边界

- 后续每次收到用户明确决策答复，先按[增量维护规则](docs/architecture/sage-decisions-native-agenticos-stable.md#maintenance)更新决策总册与术语表，再同步更新四件套 PRD 与离线 HTML 蓝图，保持「一条事实只有一个家」。
- 严禁将静态设计契约、注册表或 UI 入口汇报为生产运行证据。记录决策与交付 PRD 不授予修改 Sage 产品源码、提交推送、生产发布或执行外部真实经营动作的权限。
