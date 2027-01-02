---
title: Sage Native AgenticOS｜PRD 与六仓能力参照入口
doc_type: other
module: sage-native-soul
topic: repository-readme
status: stable
created: 2026-12-15
updated: 2027-01-02
owner: self
source: human+ai
---

# Sage Native AgenticOS｜Sage-Native-soul

Sage 跨境品牌 **Native AgenticOS** 的官方 PRD、决策总册、六仓 MECE 能力规划审计与离线交互式参照蓝图。本仓库是经营架构、产品定义与工程开发标准的统一参照，不是 Sage 产品源码仓库。

## 项目简介

Sage 面向跨境电商品牌的国际化经营，围绕“经营目标 → 信号与立项 → 事项与工单 → 3+50 专业责任节点 → 语义与四层知识 → 独立复核与风险承接 → 受控执行与对象真态核验 → 经营结果复核与经验沉淀”的端到端闭环，沉淀可追溯、可审计、可版本化的经营系统标准。

本仓库以正式 Markdown 架构/标准文档群、机器可读跨端契约锁与自包含离线 HTML 蓝图承载这套工程宪法：覆盖 **86 项历史主册（D-01～D-86）+ 独立增量 D-87 / D-88（共 88 项，D-01～D-88）**、**106 项标准经营术语**、25 个核心领域实体、3 条经营主链、13 条 MECE 价值流、20 个核心场景、10 类/52 卖家细分/117 项工作、53 席行业标准专家（3 名管理决策席＋50 名专业节点）、D-59/D-60 确认的 16 个新增职责槽与 9 个 MGT P0 证据缺口，以及六仓（`Career`、`VOA`、`Native-ai-organ`、`AI组织变革`、`Sage`、`paper_to_skills`）10 大域、36 子模块、108 项原子能力的 MECE 审计与 `M0→M4` 净室晋级规范。

- **服务对象**：产品经理、经营负责人、架构师、研发与测试团队、治理/合规角色，以及参与 Sage 生态协作的外部伙伴。
- **使用方式**：先打开 GitHub Pages 上的离线蓝图建立全局认识，再按需查阅决策总册、模块详案、六仓审计报告与对应章节。
- **证据边界**：仓库中的决策、设计契约、能力目录、候选映射、评测夹具和静态蓝图是架构与研发参照，不等于产品上线、企业实绩、专家已胜任或经营授权；`paper_to_skills` 的 Skill/Playbook/工作流/专家卡仅作为第六仓候选供给层，不是企业已验证 SOP。
- **维护原则**：`一条事实只有一个家`——决策正文只保存在决策总册，术语只定义在术语表，四件套 PRD 与离线 HTML 由其同步派生；`D-61` 起六仓能力来源与候选供给映射统一登记在审计报告与映射台账中。

## 在线浏览（GitHub Pages）

- 门户入口：[https://zjgulai.github.io/Sage-Native-soul/](https://zjgulai.github.io/Sage-Native-soul/)
- 五角色全景认知与知识工程交互门户（15 页宏观→微观图谱）：[https://zjgulai.github.io/Sage-Native-soul/portal/](https://zjgulai.github.io/Sage-Native-soul/portal/)（仓内入口：[docs/portal/index.html](docs/portal/index.html)；本地一键开启 SQLite FTS5 + 实时预检全栈服务：`python3 scripts/serve_soul_portal.py`，默认 `http://127.0.0.1:8765/portal/`；只读净室容器部署：`docker compose -f docker-compose.soul.yml up -d`，默认绑定 `127.0.0.1:18765`）
- 工程宪法总纲：[CONSTITUTION.md](CONSTITUTION.md) · [动态基线清单](docs/constitution-manifest.json) · [D-87 总裁决](docs/decisions/D-87-constitution-unification.md) · [D-88 Epoch 1.4 裁决](docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)
- [首批 18 个工作包与启动条件](docs/governance/sage-plan-dual-product-development-stable.md#first-batch) · [52 场景验收矩阵](docs/governance/sage-acceptance-store-access-matrix-stable.md) · [Layer 3 规范索引](docs/specs/README.md) · [PM 能力研发与 Store 上架作战说明书](docs/product/pm-capability-rd-and-onboarding-playbook-stable.md) · [创始人供给准入与定价签认单（2026-12-25）](docs/governance/supply-admission-founder-signoff-2026-12-25.md)
- 离线蓝图：[sage-prd-native-operating-system-blueprint-stable.html](https://zjgulai.github.io/Sage-Native-soul/product/sage-prd-native-operating-system-blueprint-stable.html)

公开 Pages 站点已按 `W1-03` 与 `drafts/` 物理隔离（历史探索草案保留在仓内 `drafts/`，不随公开站点发布）。网站发布不授权执行首批工作包或外部真实经营写动作。

离线蓝图是单文件自包含 HTML，也可直接双击本地文件打开，无需构建或外部网络。

## 正式四件套交付入口

1. [《Sage Native 经营系统全景架构与 PRD 总纲》](docs/product/sage-prd-native-operating-system-master-stable.md)
   - 12 条架构不变量、六层与端云控制面、25 个核心领域实体、双层状态机（9 态事项＋8 阶段工单）、权限/独立复核/风险承接与七大端到端回放门禁。
2. [《Sage 全模块与专业节点详细设计方案》](docs/product/sage-prd-modules-and-nodes-spec-stable.md)
   - M01～M13 十三个壳层页面、SVC-01～SVC-08 八个控制面服务、13 条 MECE 价值流、20 场景/52 卖家细分/117 工作、53 席专家节点与 Part D.6/D.7 职责槽基线。
3. [《六仓 MECE 能力规划抽取与一致性/完整性审计报告》](docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md)
   - `Career / VOA / Native-ai-organ / AI组织变革 / Sage / paper_to_skills` 六仓、10 大域、36 子模块、108 项原子能力、8 项跨仓冲突裁决、三维完整性核验与 P0/P1/P2 路线。
4. [《Sage Native 经营系统完整 PRD 参照蓝图》](docs/product/sage-prd-native-operating-system-blueprint-stable.html)
   - 自包含离线 HTML，含经营地图、思维导图、下钻矩阵、责任树、知识库、工作流、专家与六仓能力矩阵。

## 决策与术语

- [决策、案例与方案总册（D-01～D-86 主册）](docs/architecture/sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](docs/decisions/D-87-constitution-unification.md)＋[D-88 独立增量裁决](docs/decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)：全部 **86 项**历史主册（`D-01～D-86`）+ 独立增量 `D-87` / `D-88`（共 **88 项**，`D-01～D-88`）已确认决策与原位勘误的唯一权威正文。
- [标准经营术语表（106 项）](CONTEXT.md)：统一产品、设计、研发与经营语言（含 `GATE-ADM-7D` / `GATE-RUN-7D` 双七维门禁与双层胜任台账消歧定义）。
- [UD/GAP 统一追踪、口头补签与净室治理台账](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md)：仓内权威追踪 `UD-01～UD-30`、`GAP-01～GAP-20`、`D-67` 三份口头签认补签死线（`2026-12-25`）与 `D-78 / D-63` Clean-Room 净室隔离核验；4 包（`WP-D03-01 / WP-D03-02 / WP-D04-05 / WP-D01-06`）已于 `2026-12-22` 由李梁完成书面独立复验闭环（`0 oral-relayed`，`WP-D03-02` 维持 D-66 冻结排除）；原 `operating-scope.ts` 处注明已由 `D-87.4` 勘正为 `web-store/src/lib/scope-validator.ts`。
- [双产品分波演进路线图、三仓锁步发版列车与兼容矩阵](docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md)：Wave 1（`2026-12-18` 已封版基线）至 Wave 4（商业计费与写穿透解封五铁律）演进门禁、三仓锁步发版列车规程与跨产品版本/接口兼容矩阵。
- [跨端机器契约与 SHA-256 锁（`docs/contracts/`）](docs/contracts/README.md)：D-68 / D-87 / D-88 裁定的跨产品契约唯一真源，由 [contracts-pin.json](docs/contracts/contracts-pin.json) 锁定全部 **51 份**契约文件（`Epoch v1.6`，含 **27 份 Schema**）的 SHA-256；覆盖 Store 注册/访问 v1、桌面 Bearer v1.2、事项与 `RG-01～07 / RT-01～05` 双层重放、合一版 `AccessPlan/Receipt`、商业定价与兼容矩阵、131 全域错误码、四大跨境确定性核算器、24 条 `D04-05` 卖家禁用标识符机器规则集、五段机器追溯总账、4 份结构化目录基线、桌面静默建档 v1/v2 Schema、`Epoch 1.4` 5 份跨界协议契约（`.sagepack` 制品包、桌面更新源、MCP 工具注册表、`sage://` 深链、入口路由契约）、`Epoch 1.5` 正式晋升的 4 份 `SDP-01` 数据底座与双循环证据织网 Schema（`sage-data-resolve-or-collect-v1`、`sage-gold-dataset-slice-v1`、`sage-inbound-signal-envelope-v1`、`sage-outcome-feedback-v1`）及 `Epoch 1.6` 增量新增的 3 份 `D-69.1` 桌面身份静默建档 v2 契约簇（`sage-identity-provisioning-v2.schema.json`、`contract-v2.fixtures.json`、`desktop-identity-provisioning-v2.md`），由 `Sanbao` 与 `Sage-2.0` 两端 consumer test 对账；**`2027-01-01 v0.4.2 GA`（`FREEZE-D77-v0.4.2-20270101`）实现史上首次三仓 100% `Contract Epoch 1.6（51/51）` 锁步对齐**（`contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，Soul 锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`，既有 `[0..47]` 48 份受锁契约零字节改动；24 条 `D04-05 v1.4` 规则，严格追溯四级分布 `SPEC-ONLY 99 / IMPL-PART 8 / GAP 1`）：`Sage-2.0 v0.4.2`（`@ e2b92843bf2ef4aefc9965b503b795d9e12ce7bf`，`Store Gate` CI `53150040971` `success`）与 `Sanbao v0.4.2`（`@ f7428a1e2df135e6259287d21e53c0d1e041be41`，`gate` CI `53122136266` `success`）双角色 `verify-pin` 均为 `51/51 PASS`，**永久终结 `D-84` `44/51` 过渡窗**；`Audit-R2` 达成 **`136/136 + 5/5 VERIFIED (0 OPEN)`**（锚定不可变 `v0.3.1` 历史封账，见 [Audit-R2 封账台账](docs/governance/sage-audit-r2-136-closure-ledger-stable.md)）。
- **[六类能力面向 Sage 的接入与验收标准（正式定稿）](docs/api/sage-standard-six-type-access-and-acceptance-stable.md)**：D-12 E86～E99 已确认共用交付、六类专项、组合覆盖、专业判据、四项责任与参数规则；实际接入及运行验收仍须提供冻结构建实跑证据。
- **[《产品能力研发与 Store 上架作战说明书》](docs/product/pm-capability-rd-and-onboarding-playbook-stable.md)**：面向产品经理与能力研发团队的端到端实战手册，涵盖四大供给管道、五步流水线、32 YAML + 9 MAS 归口与十条上架红线；与 [《供给侧异构资产向 Store .sagepack 工业化装配与接入规范》](docs/api/sage-supply-to-sagepack-assembly-standard-stable.md)、[《月底发版 MVP 标准工作流（6+2 分级）与上游供给装配施工档案》](docs/integration/mvp-store-workflows-assembly-dossier-2026-12-25.md) 及 [《创始人供给准入与定价签认单（2026-12-25）》](docs/governance/supply-admission-founder-signoff-2026-12-25.md) 构成 PM 上架与准入签认闭环，配套工具链 `scripts/compile_supply_to_sagepack.py`（`.sagepack` 自动编译脚手架）与 `scripts/check_supply_pack_readiness.py`（`--profile {store-payload,upstream-repo}` 双档预检器）。
- 最近落盘：
  - **D-59 / D-60**：专家职责槽基线、fixture 评测设计、9 个 MGT P0 证据规格与 `DutySlot` / `CapabilityCandidate` / `CompetencyEvidence` 三类独立核心实体（22→25）。
  - **D-61**：将 `paper_to_skills` 纳入为第六仓关联能力来源与候选供给层（来源缩写 `P`）；108 项能力、证据态、优先级与 P0/P1/P2 数量保持不变。
  - **D-62 / D-63 / D-64**：首批 18 包分波与目标仓、首批来源三查与 BOS 禁抽替代（含 UD-24 版本冻结口径）、具名负责人与独立验收及测试数据模版授权。
  - **D-65**：跨租户协作双向授权、最小必要共享、责任不跨租户转移与撤回清退（原 OD-01 升格）。
  - **D-66**：跨仓基线有条件追认——灵魂仓为唯一语义权威、产品仓 ADR 降为实现记录；Store `store-refactor` 与 Sage ADR-0681/0682 逐项转正或驳回，被实现覆盖的待裁项关闭回填，越波 `WP-D03-02` 保留实现、补 DEV-00 手续、不扩面。追认清单已按 Q66-1 确认：Store ADR-001～006、Sage ADR-0681/0682、ADR-0679 D1～D7 追认，4 份 SPEC 与 12 张 TKT 作附属实现记录；待裁 7 项 A/B/G 关闭，C 部分关闭，D/E/F 条件关闭。
  - **D-67**：DEV-00 三份口头转达 PASS（WP-D03-01、WP-D03-02、WP-D04-05）记为 `signoff_mode: oral-relayed` 临时授权，保留实现、不再扩大范围；由 D-64 具名独立验收人限期补可核验签认记录；DEV-00 门禁对未签或仅口头签的包出现代码改动判红。
  - **D-68**：跨产品机器可读契约以灵魂仓 `docs/contracts/` 为唯一家，JSON Schema 2020-12 版本化；两端 pin 同版本各跑 consumer test；Sage 与 Store 各一名接口 owner 共同签版本；破坏性变更走 D 编号。
  - **D-69**：桌面首登静默建档——对尚未建档的已验证 `(issuer, sub)` 按网站同一 `identity_link` 逻辑建档与绑定；无已验证 email 或触发防滥用闸门时回退 browser-first；记审计并更新隐私条款。
  - **D-70**：独立治理租户 `Tenant` / `TenantMembership` / `OrgUnit` + 唯一 `resolve_account_context`（显式、无静默回退）；`BillingAccount` 只作付款方；桌面显式支持个人/企业账户切换；SVC-01～08 以独立 `control_plane` 模块承载。
  - **D-71**：桌面 scope 按动词三分（`desktop.commerce.read` / `desktop.store` / 新增 `desktop.governance.write`）；打包与运行时校验统一、生产 compose 显式配 `SAGE_DESKTOP_STORE_SCOPE`；过渡期接受旧读 scope + owner/billing_admin 角色并记审计，下个强制更新版本收紧。
  - **D-72**：三条鉴权通路各归其位 + 统一审计 + 即时撤销——交互=桌面 bearer，自动化=绑定创建者与用途标签的 API key，无头执行器改用户 bearer 派生短期凭据或可撤销 key；「立即踢下线」为硬需求，最小实现为会话/键登记表 + 每请求查停用位。
  - **D-73**：目录真源与连接键——运行时目录以 Store v2 API 为唯一真源，桌面静态表由 D-68 契约生成仅作离线 fallback；灵魂仓维护 `capability-binding` 与 `seat-bindings.v1.json`，专家席位引用强制使用不可变标准 ID（`MGT-001..003`、`AGT-001..050`），禁用易错位序号 `specialist-seat-01..50`。
  - **D-74**：AccessPlan 交接状态机与桌面五类归口——不扩首批 18 包；统一对齐双仓已验证的分项四态（`succeeded | failed | pending | unknown`）、计划/回执聚合态（必选未全绿强制锁 `partial_blocked`）与 `Sanbao` 真实 5 类资源归口（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）。
  - **D-75**：UD-29 验收判据与商业冻结——首批 18 包只用功能性判据与确定性状态机判据，不设经营收益数值门禁；商业定价、单位经济锚点与 `purchase-2026-12` 退款条款已于 `2026-12-19` 正式冻结为 `FROZEN (2026-12-19 · purchase-2026-12)`，单店真实采用转化基线仍由企业方与数据治理方签署。
  - **D-76**：被测物与环境冻结——授权纯合成 B/C 测试（费用上限 0）；被测物 = Sage 0.2.11 测试构建 + Store 当前提交；2 合成租户、TEST-01～03、4 角色账号；填 DR-01～17；先跑 8 个高价值场景（C01/C10/C12/W01/W03/H02/H10/L02）。
  - **D-77**：四项验收责任——制作维护=制作方（AI 起草须具名）、Sage 接入=Sage 研发、独立验收=D-64 具名独立验收人（不得自签、不同会话）、发布=用户以企业方名义签认；允许制作兼接入；签认按 D-67 字段并接入 `acceptance-ledger.v1` 复验人字段。
  - **D-78**：SRC-015 clean-room 替代路径——认定 Store 已写的 `store_operating_scope.py` / `web-store/src/lib/scope-validator.ts`（D-87.4 原位勘正原计划名 `operating-scope.ts`）为独立非侵权设计；立即补齐替代来源/独立设计记录（许可、内容边界、数据范围、SRC-015 隔离核对、审查人签认）写入 D-63 待确认 1；记录入仓前不扩展该包。
  - **D-79**：Store CI 路线——启用 GitHub Actions（PR quick / main full，与 Sage 同模板）；先建枚举式 `scripts/gate.sh` 覆盖 42 个测试模块 + `tests/` 审计 + `build.py --release` + web-store，输出与 Sage gate-result 同构；`requirements-dev` 加 pytest/ruff/mypy，ruff 仅改动文件阻塞；命名迁移后做。
  - **D-80**：Store 公开策略与根依赖可复现——Store 仓与 Sage 一致公开并写公开边界；根 `pnpm-lock.yaml` 入库，恢复 `deps-reproducible` 门禁并纳入注册表，锁住 `@poyoapi/cli`。
  - **D-81**：DEV-10 平台运营与合规底座——新增第 10 条横切工作流与 15 个平台包 P-01～P-15（合规保留、数据安全、AI 安全拦停、企业身份生命周期、多市场多语言、开发者生态、平台财税、FinOps、运营后台、数据迁移、可观测、灾备、灰度、SLA、RACI），不新增原子能力或核心实体。
  - **D-82**：D-65 跨租户授权落点——在首批 B1 的 `WP-D01-02/03` 内补 `CrossTenantGrant` 数据模型（双向签署、字段级白名单、范围、有效期、责任、撤回观察期），同批交付最小跨租户拒绝门与验收场景；B1 范围扩大、启动门提高。
  - **D-83**：数据迁移与零遥测边界——一次性导入 + 迁移事件 + 本地只读归档 + 《数据迁移与回填标准》（P-10）；零遥测门禁不改，客户端用本地诊断包，服务端指标/日志/告警归 P-11。
  - **D-84**：三仓拓扑——`Sage` / `Sage-2.0` / `Sage-Native-soul` 保持三仓独立，不合并 monorepo；契约随灵魂仓 `docs/contracts/` 版本化、两端 pin 消费；配根级开发脚本与联调说明（含 devkit）。
  - **D-85**：专家 Bundle 定义与首链落地——规范术语为席位级专家模板，按职责槽装配、必需/可选分级；双轨波次；首链沿用 D-57 的 VOC→Shopify 转化；必需能力由 Store 工作流承担；Sage 本机事项为首链权威（过渡口径）；VOC 数据经上传入口进入。
  - **D-86**：首链工作包与待确认收口——36 例 9 槽 fixture、模板价位占位、护栏与窗口采用前签署、P-10 归 Store 后端与 P-15 归灵魂仓、7 个并发工作包（A～G）、Tenant 最小模型、静默建档阈值、scope 过渡、鉴权收敛、capability-binding、AccessPlan 契约、被测物冻结、四项验收责任、补签与 VAL 时点、DEV-10 三波、跨租户授权、迁移与诊断、契约 owner、联调 pin、Store 公开、冷启动包及旧项执行口径。

## 当前基线速览

| 项目 | 基线 |
|---|---|
| 正式决策 | 86 项历史主册（D-01～D-86）＋独立增量 D-87 / D-88（共 88 项） |
| 经营术语 | 106 项 |
| 核心领域实体 | 25 个（含企业控制面职责胜任域第 23～25 实体，与云端供给门禁台账物理分域） |
| 能力来源仓 | 6 个：`Career` / `VOA` / `Native-ai-organ` / `AI组织变革` / `Sage` / `paper_to_skills` |
| MECE 能力矩阵 | 10 大域 / 36 子模块 / 108 项原子能力 |
| 专家岗位节点 | 3 MGT ＋ 50 AGT（53 席） |
| 六仓候选供给映射 | 108 项中 candidate 13 / supporting 57 / context 20 / none 18；`P` 引用 90 行 |
| 证据态分布 | 六仓供给盘点 5 态：`IMPL-GATE` 8 / `IMPL-PART` 27 / `SPEC-ONLY` 6 / `DESIGN` 39 / `GAP` 28（6 级定义中 `METHOD` 实为 `0`） |
| 证据态三口径消歧 | ① 六仓供给盘点态（上表 8/27/6/39/28）；② CTM `trace_status`：`gap` 97 / `partial` 8 / `planned_wave4` 3；③ CTM `evidence_status`（机械派生）：`SPEC-ONLY` 99 / `IMPL-PART` 8 / `GAP` 1；三套维度禁止跨表相减或混比 |
| 实施优先级 | P0 69 / P1 36 / P2 3 |
| 2027 正式开卖终局态（Wave Launch-2 · 2027-01-02） | **`FREEZE-D78-v0.4.4-20270102` · 灵魂仓 Release `v0.4.4`**：四仓 `main` 100% 锁步 **`Contract Epoch 1.6 (51/51)`**；`Sanbao v0.4.4` Apple 双公证 GA（`4837ff98`，`81/81 gate:strict`）；`Sage-2.0 @ 30b3de9a`（`v0.4.4-cloud`，PG16 `22/22 PASS`、`backendModuleCount=73`、`finishedAt=2027-01-02T12:51:10Z`）；全店 **`914 = 908 runnable / 0 preparing / 6 explicit_gap`**（`852` Skill + `40` 工作流 + `8` 工具服务 + `4` 知识包 + `2` 工作台 + `2` 扩展包，六柱全绿，`904` 三权评审 / `1,808` 证据）；`sage_workflow` `main` `32/32` 工作流包（`e03373aa`）；`S-Q4` 生产三权角色组 `sage_ops / sage_risk / sage_finance` 已落库且 `raci-roster.yaml` `blocked_on_human_input=false` 闭环；**`SAGE_BILLING_PUBLIC_CHECKOUT_ENABLED = True`**（`purchase-2026-12` **12 档正式套餐**开放支付宝/微信一次性购买，到期不自动续费，`/api/billing/catalog` 实测 `mode="production"`、`verify_1c` 0 暴露；每日三表对账 `reconcile_daily_billing.py` 平衡）。同步诚实保持 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（Wave-4 实扣保护锁）、**`LIVE_REFUND = False`**（前台自助退款与线上 API 直退关闭，人工核验原路退回）、**`6 explicit_gap`** 与外部 **`WR-L2..L4`** 写关闭 |
| GA 宪法签发核验表（历史 v0.4.2） | **`2027-01-01 Wave v0.4.2-Soul · v0.4.2 GA` 诚实封典（`FREEZE-D77-v0.4.2-20270101`）**：①–③、⑤–⑧ 项 `VERIFIED-GA`，第 ④ 项诚实记录 `v042-live-verdict.json` `"allPassed": false`（1 项非安全客户端 `D-72` 并发 UX 竞态交接 `Sanbao` `Wave v0.4.3-Prep`）；第 ⑥ 项按 `XREPO-02` 诚实拆分为 `artifact_valid: true`（双公证 `stapler`）与 `v0.4.2 / v0.4.1` `root_matrix_criteria: 5/22 verified / 17/22 partial / 0 gap`（历史 `v0.3.4` 基线：`6/22 verified / 16/22 partial / 0 gap`；`keychainMode=system`、`mockKeychain=false`、`release_verified: false`、`passed: false`）（见 [路线图 §四](docs/architecture/sage-roadmap-release-train-and-compatibility-stable.md#ga-constitution-checklist) 与 [治理台账 §7.11](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)） |
| Audit-R2 终章封账 | **`136/136 + 5/5 VERIFIED (0 OPEN)`**（见 [Audit-R2 封账台账](docs/governance/sage-audit-r2-136-closure-ledger-stable.md)，锚定不可变 `v0.3.1` 历史封账以保持 `G-04` 0 字节幂等）；4 项 Wave 2 战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）登记于 [治理台账 §八](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave2-deferred-ledger) |
| 三仓同源锚点（历史 v0.4.2） | `Sanbao v0.4.2 @ f7428a1e2df135e6259287d21e53c0d1e041be41`（tag obj `ea893cc33f0faec761831745f0e25a2f423e82e0`，构建源 `3d21e1ad99f4e31d0e335a9e16e771d35f01bae4`，预备 `143a6a58ad07afbf90b68515705bae70dbe794c9`，`ADR-0737/ADR-0738`，`gate` CI `53122136266` `success`）；`Sage-2.0 v0.4.2 @ e2b92843bf2ef4aefc9965b503b795d9e12ce7bf`（tag obj `d1278ed79e0e688276008cf4948b2a938865cf0d`，`Store Gate` CI `53150040971` `success`）；`Sage-Native-soul v0.4.2` GA Tag（`Epoch 1.6` 契约锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`，前序基线 `8c64f22cc63278bee2ebe86935de7a7898d0250b`；前序 `v0.4.1`、`v0.3.4` 归档于 [治理台账 §7.8、§7.7](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-s2-soul-addendum)） |
| 跨端契约锁 | **史上首次三仓 100% 锁步 `Contract Epoch 1.6`（`51/51 pinned`，含 **27 份 Schema**，永久终结 `44/51` 过渡窗）**：既有 `[0..47]` 48 份受锁契约零字节改动，新增 `[48..50]` `D-69.1` `identity-provisioning-v2` 契约簇；`docs/contracts/contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`（Soul 锚点 `028c592d33ce38a5acac14a30cf54d27b2302c96`）；`Sage-2.0 v0.4.2`（`e2b92843...`，`Store Gate` CI `53150040971` `success`）与 `Sanbao v0.4.2`（`f7428a1e...`，`gate` CI `53122136266` `success`）双角色 `verify-pin` 均 `51/51 PASS` |
| 下游双栈门禁、真包终验与现网实测（历史 v0.4.2） | `Sage-2.0 v0.4.2` `scripts/gate.sh full` `22/22 PASS`（PG16、`skipped=0`、`ok=true`、`requireNoSkip=true`、`backendModuleCount=66`、`finishedAt=2027-01-01T14:12:25Z`、`Store Gate` CI `53150040971` `success`、`Billing-0` 加固 `verify_1c` `retired`、`8` 商业目录项 / `12` 已发布产品版本、`?pack=` 四档锁死）；`Sanbao v0.4.2` `ADR-0737/ADR-0738`（`desktop-bundle.js = 3,613,748 B`，`ADR-0735..0738` `96/100` 计分卡，`gate` CI `53122136266` `success`）；五大公证真包终验全部 `exit 0`：① `accept-dmg passed=true` + 空根 `baseline` + 首启商务默认 + 中文回调；② 真系统钥匙串 `keychainMode=system`、`mockKeychain=false` + `root-ownership-matrix` `XREPO-02`（`artifact_valid=true`、`5/22 verified / 17/22 partial / 0 gap`、`release_verified=false`、`passed=false`；历史 `v0.3.4` 基线：`6/22 verified / 16/22 partial / 0 gap`）；③ `sage://` `[AP-20270101-COLD01, AP-20270101-COLD02]` 与非法深链留痕（早期 FIFO `unobservable`）；④ 组件级 `0.4.1 -> 0.4.2` `324,868,294 B` 环回 `302` 流式 SHA-256（`installActionInvoked=false`）；⑤ `agent-desktop 1.4.1` `48/48 PASS`；现网 **`v042-live-verdict.json` 诚实记为 `"allPassed": false`**（`failedChecks=["step3f_revocation_code_propagation_and_relogin_cta"]`：公网分发、`/store/` `0` 404、`D-69.1` 手机直通 `200`、中文 HTML5 OIDC 回调 `200`、`?pack=` 四档锁死、`D-72` 安全截断与 `0` 重试风暴、零 `Google Chrome.app` 与双库 `0` 金丝雀残留全部 `PASS`；1 项非安全客户端 `D-72` 并发 UX 竞态交接 `Sanbao` `Wave v0.4.3-Prep`，见 [治理台账 §7.11](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)）；历史 `Wave D10-Cloud` `7/7 LIVE PASS` 与 `Wave Auth-1..3` `4/4 LIVE PASS` 归档于 [治理台账 §7.8–§7.9](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-auth-4-closure) |
| 官网全新双语换皮上线（Wave Web-1..5） | `Sage-2.0 @ 09716ca9`（`09716ca992ebb82b0b963cc4be4d57368b7f2399`，`Wave Web-1..4`：`1fcd214` / `20eb0f4` / `e8d349e` / `09716ca9`）完成 Next.js 15 + Tailwind v4 `web-homepage/` 28 页中英双语统一商务体系上线（首页 2 页 + 5 大公开页 10 页 + Layer B 16 页），`web-store/` 与 `/store/` `0 B` 改动（`contracts-pin.json` 同步维持 `Epoch 1.6` `51/51` `0 B` 改动）；隔离 PG16 `scripts/gate.sh full` `22/22 PASS`（`backendModuleCount=63`、`skipped=0`、`requireNoSkip=true`）、Cloud CI `53091899593` `success`、生产仅滚 `web` 零停机；`Wave Web-5a` 现网 7 维 **`LIVE PASS`**（28/28 页、`/store/` 零变化与 32 桥接、预约双 `201`/OIDC 登录登出全绿、双库 `0` 残留、零 `Google Chrome.app`、零短信，见 [治理台账 §7.10](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-web-5b-closure)） |
| macOS 公证制品与公网三项实测（历史 v0.4.2） | `Sage.app` Developer ID `KUCMBTLGS8` Submission ID `768641be-14f0-43e2-9020-7e67afe4ecda`（`Accepted` + `stapler`，`appTreeSha256=ac4733d62f3655d021ebe95db38b48e14f45e9d69dd3fb7f0b0a16b27cf04b1f`）；`Sage-0.4.2-arm64.dmg` `458,444,770 B` SHA-256 `615a77008349b2744d806f03f78e6b29e36bd2bf144c97653a26b7dcfd358630`（Submission ID `f7f7e362-086a-4d75-a11f-4cc0d90f10cf` `Accepted` + `stapler`）；`Sage-0.4.2-mac.zip` `324,868,294 B` SHA-256 `5c309102d52021bcda3304dff1944539c83d10563990b8ad40c1a65050238076`；`sanbao-v2-crowdtest-0.4.2.tar.gz` `3,970,837 B` SHA-256 `b3f2e11b986dda5d9fc4b097c50bddc952bb0545b604d7b3e3bfde847cfb3a4c`；公网实测：① `https://sagegogo.com/releases/latest-mac.json` `currentRelease=0.4.2`（`1,007 B`、SHA-256 `7f1532162d3695f3fcb648cf3b11bc25ec34b8e2b97cab8ac0bb1a7ca6f655cc`、`HTTP 200`、`no-cache`、Draft 2020-12 `0 errors`）；② `Sage-0.4.2-arm64.dmg` 与 `Sage-0.4.2-mac.zip` 均 `HTTP 200` + `Cache-Control: public, max-age=31536000, immutable` + `HTTP 206 Partial Content`；③ `https://store.sagegogo.com/.well-known/oauth-protected-resource/mcp/v1` → **`HTTP/2 200`**（`v0.3.4` 已测：`Cache-Control: no-cache`、`X-Robots-Tag: noindex, nofollow, noarchive`、RFC 9728 JSON） |

> **证据边界**：当前冻结基线 **`FREEZE-D78-v0.4.4-20270102`**（`Wave WF-8..10` + **`Wave Launch-1 / Launch-2` · `2027-01-02` · 灵魂仓 Release `v0.4.4`**）已实现四仓主干 100% **`Contract Epoch 1.6（51/51）`** 锁步对齐（`27 份 Schema`、SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，灵魂仓锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`；`Sage-2.0 @ 30b3de9a4fd6de043694362005faa97a4905cdd8` / `v0.4.4-cloud` PG16 `22/22 PASS` `backendModuleCount=73`；`Sanbao v0.4.4 GA @ 4837ff98bb5d51eeacb18d5ac34d961acd7662d4` `81/81 gate:strict` 双公证；`sage_workflow @ e03373aa07f906057d24ad2be43991c97102f99c` `32/32` 包；前序 `v0.4.2 / v0.4.1 / v0.3.4` 历史锚点归档于 [治理台账 §7.11、§7.8、§7.7](docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)）。全店六大支柱已达成 **`914 = 908 runnable / 0 preparing / 6 explicit_gap`**（`852` Skill + `40` 工作流 + `8` 工具服务 + `4` 知识包 + `2` 工作台 + `2` 扩展包，`904` 条三权评审 / `1,808` 条胜任证据），`v044-live-verdict.json` 终验 `allPassed=true`；`Audit-R2` 保持 **`136/136 + 5/5 VERIFIED (0 OPEN)`**（锚定 `v0.3.1` 历史封账，`0 B` 漂移）；`WP-D01-06.md` 与 `WP-D08-10.md` YAML 头保持 `status: stable`、`signoff_mode: verified-written`（`0 oral-relayed`）。**Wave Launch-1 / Launch-2（`2027-01-02`）已正式开启 `SAGE_BILLING_PUBLIC_CHECKOUT_ENABLED = True` 并切换生产目录模式**，面向 `purchase-2026-12` 12 档正式套餐与加油包开放支付宝/微信一次性购买（到期不自动续费，`card/google_pay/apple_pay` 关闭，`verify_1c` 与 `0.01` 均为 0 暴露，每日三表对账 `reconcile_daily_billing.py` 平衡；`/api/billing/catalog` 经 `2027-01-02T12:55:54Z` 独立公网复核实测 `mode="production"`）；`S-Q4` 生产三权角色组（`sage_ops / sage_risk / sage_finance`）已落库并完成 [raci-roster.yaml](docs/governance/raci-roster.yaml) `blocked_on_human_input=false` 闭环（创始人已于 `2026-12-25` 签署 [创始人供给准入与定价签认单](docs/governance/supply-admission-founder-signoff-2026-12-25.md)）。以下安全锁与未闭环边界继续严格保留：**`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（`LIVE_CHARGE=False`，Wave-4 按次实扣保护锁，非缺陷，不擅解）、**`LIVE_REFUND = False`**（前台自助退款与线上 API 直退关闭，人工核验原路退回）、**`6` 项 `explicit_gap`** 与外部平台 **`WR-L2..L4` 高危写穿透关闭**；同时诚实保留 `XREPO-02`（`keychainMode=system`、`mockKeychain=false`、`artifact_valid=true`、`stapler` 验签、`v0.4.2 / v0.4.1` `5/22 verified / 17/22 partial / 0 gap`、历史 `v0.3.4` `6/22 verified / 16/22 partial / 0 gap`、`release_verified=false`、`passed=false`）、`Drill-4/6B` 组件级演练（`installActionInvoked=false`）、`Drill-5` 早期队列 FIFO `unobservable`、Logto OSS `1.46.0` `hideLogtoBranding:false` 灰色页脚 `Powered by Logto` 以及 `web-store`（`AccessPlanView`）静态 mock 待接线状态。仓库内静态标准、契约与候选卡不折算为企业 `M3/M4` 已胜任或外部真实写执行已授权。

## 目录结构

```text
Sage-Native-soul/
├─ README.md                  本入口
├─ AGENTS.md                  协作入口与正式交付索引
├─ CONTEXT.md                 标准经营术语表（106 项）
├─ LICENSE                    MIT License
├─ docs/
│  ├─ api/                    六类能力面向 Sage 的接入与验收标准（正式定稿）
│  ├─ architecture/           决策总册（D-01～D-86 历史主册＋D-87/D-88）、六仓 MECE 审计、UD/GAP 治理台账、分波路线图与发版列车宪法
│  ├─ contracts/              跨产品 JSON Schema 契约真源、绑定清单与 contracts-pin.json
│  ├─ decisions/              独立增量裁决（D-87 / D-88）与决策总索引
│  ├─ governance/             RACI 名册、被测冻结清单与双产品验收规划
│  ├─ integration/            产品源码仓贡献与联动指针
│  ├─ knowledge/              六仓次级规划 v2 等稳定知识库文档
│  ├─ portal/                 五角色 15 页全景认知与知识工程双模交互门户（原生 SVG + FTS5/静态快照）
│  ├─ product/                全景总纲、全模块与节点详案、离线蓝图 HTML、PM 能力研发与 Store 上架作战说明书
│  ├─ specs/                  NFR/SLO/DSR、职责槽基线与六仓能力映射台账
│  └─ workflows/              跨仓联调、数据迁移回填标准与 DEV-10 平台底座台账
├─ scripts/                   契约锁、证据同步、三仓联调校验、.sagepack 自动编译脚手架（compile_supply_to_sagepack.py）、双档预检器（check_supply_pack_readiness.py）以及门户数据编译器（build_soul_portal_data.py）与本地全栈服务（serve_soul_portal.py）
├─ drafts/
│  ├─ analysis/               专家能力矩阵、D-60/D-61 基线映射与草案
│  ├─ docs/                   双产品设计图册、Store 生态与首批切片草案
│  └─ scripts/                草稿生成与校验脚本
├─ .github/workflows/pages.yml GitHub Pages 部署工作流
├─ .kiro/                     计划与进度记录
└─ tmp/                       易失工作区（不纳入 Git 版本管理）
```

`tmp/` 保存截图、临时验证输出与本地缓存，按项目治理规则保持为临时产物，不随仓库发布。

## 维护规则

- 收到新的明确决策答复时，先更新[决策总册](docs/architecture/sage-decisions-native-agenticos-stable.md)，再同步四件套 PRD、术语表与离线 HTML，保持“一条事实只有一个家”。
- 六仓能力来源与候选供给口径变更时，同步更新审计报告、离线 HTML 与 [D-61 映射台账](docs/specs/sage-six-repo-capability-mapping-stable.md)。
- 所有本地链接、锚点、浏览器交互与离线验证以修改后的校验脚本重新执行；静态文档不替代真实产品运行、影子对照或生产验证。

## License

MIT License，见 [LICENSE](LICENSE)。
