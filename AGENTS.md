---
title: Sage Native AgenticOS｜PRD 与研发标准参照入口
doc_type: other
module: sage-native-soul
topic: reading-guide
status: stable
created: 2026-12-14
updated: 2026-12-31
owner: self
source: human+ai
---

# Sage Native AgenticOS｜Sage 产品 PRD 与开发标准参照

本仓库（`Sage-Native-soul`）是 **Sage 跨境品牌 Native AgenticOS** 的官方 PRD、决策总册、跨产品机器契约真源与工程开发标准参照。本目录只维护经营架构、PRD、能力规划审计、机器契约锁与可视化参照蓝图；相邻六个来源与下游产品仓库仅作资料来源与实态对账参照。

## 正式四件套交付入口

1. **[《Sage Native 经营系统全景架构与 PRD 总纲》（MD）](docs/product/sage-prd-native-operating-system-master-stable.md)**：十二条架构不变量、六层与端云控制面、25 个核心领域实体 Schema、双层闭环状态机（9 态事项＋8 阶段工单）、权限/四维独立复核/三类拦停风险承接规则与七大重放验收门禁。
2. **[《Sage 全模块与专业节点详细设计方案》（MD）](docs/product/sage-prd-modules-and-nodes-spec-stable.md)**：Stitch SageOS 2.7 全部 13 个壳层页面模块（M01～M13）、企业控制面 8 大核心后台服务（SVC-01～SVC-08）、3 条主链 × 13 条 MECE 价值流 × 20 场景 / 52 卖家细分与八阶段门禁、全量 3+50（53 席）行业标准专家节点、D-59 已确认 16 个职责槽 / 9 个 MGT P0 补证槽、D-60 已裁定 legacy 槽基线 / 16 槽 68 个 fixture 任务 / 3 个独立核心实体、D-61 六仓能力来源基线、D-62～D-64 首批 18 包分波 / 来源三查 / 治理验收安排、D-65 跨租户协作授权、D-66 跨仓基线有条件追认、D-67 DEV-00 口头签认限期补签、D-68 跨产品契约真源、D-69 桌面首登静默建档、D-70 企业账户与治理租户、D-71 桌面 scope 拆分、D-72 鉴权通路收敛、D-73 目录真源与连接键、D-74 AccessPlan 桌面实现时机、D-75 UD-29 验收判据、D-76 被测物与环境冻结、D-77 四项验收责任、D-78 SRC-015 clean-room 替代路径、D-79 Store CI 路线、D-80 Store 公开策略与根依赖可复现、D-81 DEV-10 平台运营与合规底座、D-82 D-65 跨租户授权落点、D-83 数据迁移与零遥测边界、D-84 三仓拓扑、D-85 专家 Bundle 定义与首链落地、D-86 首链工作包与待确认收口、3 套冷启动行业包、117 项 `W-*` 工作的六仓方法基线与 paper2skills 深挖补充索引。
3. **[《六仓 MECE 能力规划抽取与一致性/完整性审计报告》（MD）](docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md)**：`Career / VOA / Native-ai-organ / AI组织变革 / Sage / paper_to_skills` 六仓 10 大域、36 子模块、108 项原子能力全量 MECE 抽取、8 项跨仓冲突裁决、D-01～D-86 历史主册（86 项）＋独立增量 D-87 / D-88（共 88 项）三维完整性核验、`paper_to_skills` `M0→M4` 净室晋级阶梯与 P0/P1/P2 实施路线。
4. **[《Sage Native 经营系统完整 PRD 参照蓝图》（自包含离线 HTML）](docs/product/sage-prd-native-operating-system-blueprint-stable.html)**：首页是[经营地图](docs/product/sage-prd-native-operating-system-blueprint-stable.html#sec-atlas)。保留完整详案、架构图、状态机图与全局检索。双击文件即可离线查阅。
- **五角色 15 页全景认知与知识工程交互门户**：[docs/portal/index.html](docs/portal/index.html)（支持 GitHub Pages 离线静态快照与本地全栈双模；重编译 JSON 分片与 FTS5 索引执行 `python3 scripts/build_soul_portal_data.py`，启动本地全栈 API / FTS5 / `.sagepack` 预检服务执行 `python3 scripts/serve_soul_portal.py`，默认 `http://127.0.0.1:8765/portal/`，只读容器化部署执行 `docker compose -f docker-compose.soul.yml up -d`）。

## 管理层阅读路径

1. 在「经营拓扑」查看「美国在售款升级后进入德国」。三条主链共用一个经营事项。分别核对改版效果、美国订单承诺和德国准入。
2. 在「思维导图」选择「新市场经营 → 新市场与上架 → 当地允许这样卖吗 → 产品市场准入」。在「交付与验收」查看可售范围、禁限项和交接条件。
3. 在「下钻矩阵」切换到「33 个业务分支」。横向比较同一问题在三条主链中的核对重点。切换到「价值流 × 专业责任」查复用与复验要求。
4. 在「责任树」查主责和复核人。在「知识库」查依据。在「工作流」查交付步骤。在「工作台与实现」打开页面规格和对应能力的审计记录。

「工作目录」并列展示 Sage 桌面目录与规划工作。参照关系不代表自动派单。管理层案例不是企业实际经营数据。

## 决策总册、术语与治理契约真源

- **[决策、案例与方案总册（D-01～D-86 主册）](docs/architecture/sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](docs/decisions/D-87-constitution-unification.md)＋[D-88 独立增量裁决](docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)**：历史主册 **86 项**（D-01～D-86）＋独立增量 `D-87` / `D-88`（共 **88 项**，`D-01～D-88`）已确认经营与产品决策（含原位勘误、案例、算例、备选取舍与来源索引）的唯一权威正文。
- **[标准经营术语表（106 项）](CONTEXT.md)**：统一产品、设计、研发与经营语言（**106 项**已澄清术语，含 `GATE-ADM-7D` / `GATE-RUN-7D` 双七维门禁与双层胜任台账消歧边界）。
- **[UD/GAP 统一追踪、口头补签与净室治理台账](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md)**：内化追踪 `UD-01～UD-30`、`GAP-01～GAP-20`、`D-67` 三份口头签认补签门禁（截止 `2026-12-25`；4 包已于 `2026-12-22` 由李梁完成书面独立复验闭环，`0 oral-relayed`）与 `D-78 / D-63` Clean-Room 净室扫描状态。
- **[双产品分波演进路线图、三仓锁步发版列车与兼容矩阵](docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md)**：定义 Wave 1～Wave 4 硬准入/准出门禁（含商业计费与受控写解封五项前置铁律）、三仓锁步发版列车 SOP 与分级回滚矩阵，以及 `Soul Contract Epoch × Store API × Sage.app × 资产引擎语义版本` 跨端兼容判定准则。
- **[跨端机器契约与 SHA-256 锁（`docs/contracts/`）](docs/contracts/README.md)**：D-68 / D-87 / D-88 裁定的跨产品契约唯一真源，由 [contracts-pin.json](docs/contracts/contracts-pin.json) 锁定全部 **51 份**契约文件（`Epoch v1.6`，含 **27 份 Schema**）的 SHA-256；覆盖 Store 注册/访问 v1、桌面 Bearer v1.2、事项与 `RG-01～07 / RT-01～05` 双层重放、合一版 `AccessPlan/AccessReceipt`、商业定价与兼容矩阵、131 全域错误码、四大跨境确定性核算器、24 条 `D04-05` 卖家禁用标识符机器规则集、五段机器追溯总账、4 份结构化目录基线、桌面静默建档 v1/v2 Schema、`Epoch 1.4` 5 份跨界协议契约、`Epoch 1.5` 正式晋升的 4 份 `SDP-01` 数据底座与双循环证据织网 Schema（`sage-data-resolve-or-collect-v1`、`sage-gold-dataset-slice-v1`、`sage-inbound-signal-envelope-v1`、`sage-outcome-feedback-v1`）及 `Epoch 1.6` 增量新增的 3 份 `D-69.1` 桌面身份静默建档 v2 契约簇（`sage-identity-provisioning-v2.schema.json`、`contract-v2.fixtures.json`、`desktop-identity-provisioning-v2.md`），共享 fixture 由 `Sanbao` 与 `Sage-2.0` 两端 consumer test 读取；灵魂仓已签发 `Contract Epoch 1.6`（`51/51 pinned`，`27 份 Schema`，`contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，既有 `[0..47]` 48 份受锁契约零字节改动），`Sage-2.0` 经 `EPOCH15_LOCKSTEP_HANDOFF_WINDOW (48/51)` 锁步消费 `Epoch 1.6 (51/51)`，桌面端 `Sanbao v0.4.1` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容过渡窗。
- **[GitHub 全仓 → Sage 生态贡献指针（114 卡历史快照→110/133 仓外源池演进）](docs/integration/sage-repo-contribution-pointer-stable.md)**：六仓基线（D-61）之外的仓统称**外源候选池**，只作候选供给、不改 108 项能力与证据态计数；三层口径（六仓基线 / 外源池 / 三仓拓扑）与逐仓结论见[非六仓外源池的分层口径](docs/integration/sage-repo-contribution-pointer-stable.md#source-pool-tier)，`sage_workflow` 等已收录仓的入池与晋升前置同节载明。
- **[供给层 → Store V2 全链路整合审计与月底发版清零台账（2026-12-25）](docs/integration/supply-to-store-integration-audit-2026-12-25.md)**：对账五端主辅轴拓扑（`L0→L3`）、138→133 仓源漂移与脱敏扫描、L0/L1→`.sagepack`/D-12 阻抗矩阵、8 条 Store `preparing` 工作流 × D-85 首链 × 10 个 CONDITIONAL 包 × 32 YAML / 9 MAS 匹配及月底封版硬阻塞清零矩阵。
- **[月底发版 MVP 标准工作流（6+2 分级）与上游供给装配施工档案（2026-12-25）](docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md)**：承接供给→Store 整合审计的月底发版执行施工单，明确 8 条 Store `preparing` 工作流的 6+2 分级准入范围、上游异构供给装配映射与发版前硬阻塞收口口径。
- **[创始人供给准入与定价签认单（2026-12-25）](docs/governance/supply-admission-founder-signoff-2026-12-25.md)**：创始人于 `2026-12-25` 正式签署 `S-Q4` 三权实名（周健 / 职音 / 李梁）、6 条 MVP 工作流正式 Credits 定价（`200/200/20/150/10/200`）及 `T01–T04` 与四项主源冲突裁定；[raci-roster.yaml](docs/governance/raci-roster.yaml) 当前仍仅因 Wave E 切流前 3 个生产 `is_staff` 账号待开通而保留 `blocked_on_human_input=true`。
- 快速定位：[决策与案例索引](docs/architecture/sage-decisions-native-agenticos-stable.md#index) · [UD 清单](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#ud-ledger) · [GAP 清单](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#gap-ledger) · [实施差距](docs/architecture/sage-decisions-native-agenticos-stable.md#gaps) · [未决问题](docs/architecture/sage-decisions-native-agenticos-stable.md#open) · [访谈与来源](docs/architecture/sage-decisions-native-agenticos-stable.md#sources)。

## 六类能力接入与验收标准

- **[《产品能力研发与 Store 上架作战说明书》](docs/product/pm-capability-rd-and-onboarding-playbook-stable.md)**：产品经理与能力研发团队的端到端实战指南，覆盖四大供给管道、五步流水线、32 YAML + 9 MAS 归口与十条上架红线，串联下方 `.sagepack` 工业装配规范与 [月底 MVP 6+2 六流施工档案](docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md) 三件套闭环。
- **[六类能力面向 Sage 的接入与验收标准（正式定稿）](docs/api/sage-standard-six-type-access-and-acceptance-stable.md)**：D-12 E86～E99 确认新旧能力过渡、六组开发交付材料、实际 Sage 接入验收、六类专项、组合覆盖、专业判据、四项责任及参数管理；具体能力实例和实跑证据仍须提供。
- **[供给侧异构资产向 Store .sagepack 工业化装配与接入规范](docs/api/sage-supply-to-sagepack-assembly-standard-stable.md)**：定义 L0/L1 路由判定树、五大缺失字段簇映射、`/internal/store-official/` 五门三权提报 SOP、Golden Manifest，配套工具链 `scripts/compile_supply_to_sagepack.py`（`.sagepack` 自动编译脚手架）与 `scripts/check_supply_pack_readiness.py`（`--profile {store-payload,upstream-repo}` 双档预检器），打通异构供给资产到 Store `.sagepack` 的工业化装配闭环。
- [Sage 接入验收声明](docs/governance/sage-acceptance-store-access-matrix-stable.md#developer-signoff)：复用已有52场景，绑定实际版本、环境与范围，区分契约、人工交接、实际接入和专业交付；不将标准认可当运行通过。
- [开发交付登记清单](docs/api/sage-standard-six-type-access-and-acceptance-stable.md#handover-checklist)与[组合验收签认清单](docs/governance/sage-acceptance-store-access-matrix-stable.md#release-signoff-checklist)：供能力制作、Sage接入、独立验收和发布四项责任方填写实际版本、覆盖、专业判据、参数和证据，未知不补成功。

## 增量维护与授权边界

- 后续每次收到用户明确决策答复，先按[增量维护规则](docs/architecture/sage-decisions-native-agenticos-stable.md#maintenance)更新决策总册与术语表，再同步更新四件套 PRD 与离线 HTML 蓝图，保持「一条事实只有一个家」。
- 严禁将静态设计契约、注册表或 UI 入口汇报为生产运行证据。下游双仓虽已完成壳层门禁、Store V2 路由与 `AccessPlan` 挂载框架，且 `UD-29 / VAL-01..04` 与法务退款条款锁已正式冻结为 `FROZEN (2026-12-19 · purchase-2026-12)`（SaaS 套餐与弹性点数包进入真钱开售、首批前台自助退款开关保持 `False`），创始人亦已于 `2026-12-25` 签署 `S-Q4` 三权实名（周健/职音/李梁）、6 条 MVP 工作流正式 Credits 定价（`200/200/20/150/10/200`）与 `T01–T04` 裁定（见 [创始人供给准入与定价签认单](docs/governance/supply-admission-founder-signoff-2026-12-25.md)），但 `S-Q4` 仍仅因 Wave E 切流前 3 个生产 `is_staff` 账号待开通而保留 `blocked_on_human_input=true`，且生产 8 条工作流仍维持 `preparing` 待 `store-official` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭、波 2 真实载荷待准入。记录决策与交付 PRD 不授予修改下游产品源码、提交推送、生产发布或执行外部真实经营动作的权限。
