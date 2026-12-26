---
title: GitHub 全仓→Sage 生态贡献指针（114 仓蒸馏摘要）
doc_type: knowledge
module: sage-native-soul
topic: repo-contribution-pointer
status: stable
created: 2026-12-16
updated: 2026-12-25
owner: self
source: ai
---

# GitHub 全仓 → Sage 生态贡献指针

> 全量施工单（114 卡、108 反向索引、GAP、Top-10）：`外部来源文档：sage-ecosystem-repo-contribution-map-stable.md`。本文件只放接入摘要与指针，不复制全量卡。

## 覆盖概览
- 114 卡：T1 31 / T2 35 / T3 48；能力映射 1102 条。
- 反向覆盖：strong 88 / partial 13 / gap 7。
- GAP：`D01-01, D01-05, D01-07, D01-08, D02-04, D02-09, D05-09`（其中 P0：D01-01, D01-05, D01-07, D02-04）。

## 二次规划批次 A 基线（2026-12-21）

- **2026-12-26 基线刷新**：GitHub owner/collaborator/org 可访问全集为 **134 仓**（`zjgulai` 126、`BestoreAlgorithm` 4、`yueguz-jojo` 2、`lillian-maker` 2）；按「近一年推送、排除归档、空仓，且 fork 须有自研证据」口径纳入 **107 仓**（私有 49、fork 5）。此前 2026-12-21 基线为 138 → 110。
- 与旧 114 卡对账（2026-12-26 刷新）：保留 98、新纳入 9、排除 10（5 归档 + 5 空仓），`98 + 9 = 107`。新纳入为 `lillian-maker/SV-Agent`、`lillian-maker/voc-workbench`、`zjgulai/dsh-desktop`、`zjgulai/Flowise`、`zjgulai/lightweight_ontology`、`zjgulai/repos-for-sageos`、`zjgulai/Sage-2.0-account-unification`、`zjgulai/ST-Workbench`、`zjgulai/wechat-article-exporter`。
- 机器真源：外部 `sage-ecosystem-repo-baseline-catalog-stable.json`，SHA-256 `b65d5cb48a403865ed8d6a2de5a347e664054c28acbaeae9940166b2aac9b998`（2026-12-26 刷新）；中文对账、口径与刷新记录见同目录 `sage-ecosystem-repo-baseline-catalog-stable.md`。
- 升级版二次规划正式稿已落外部 `docs/knowledge/sage-ecosystem-secondary-plan-v2-stable.md`（SHA-256 `75a25a6e3806de93ec2f2a3c7e261fadd48edf37f4664a0401be2d87ffdd97fa`，2026-12-26 基线刷新）：110 仓机器索引共 178 资产 / 865 能力边，覆盖 108 原子能力与 13 价值流；D 阶段五路复核后 **没有无条件可施工包**，只保留 10 个 CONDITIONAL 候选包（未评级，M1/M2 上限）。净室顺序改为 04 SOP → 02 契约门 → 01 零共享复核核 → 03 卖家脱敏。
- D-61 / D-63 / D-78 / D-84、契约 pin 与 P2/P3 闸门不变；`fit` 仍是建议接入级，不是采用、实现、验收或经营结果。

### 2026-12-25 实测 133 仓演进与 Wave A/B 整合导航

- **138 → 133 仓实测对账**：2026-12-25 GitHub 实盘复核显示，由 138 仓基线（纳入 110 仓）演进为 **133 仓**可访问全集，共发生 **13 项净变更**：7 仓不可达（404，含 6 仓 `included` ＋ 1 仓 `excluded_stale`）、4 仓 `included` 由 public 转为 private（须重做 `D-63` 许可核查）、2 仓新建 public MIT 仓（`zjgulai/ST-Workbench` 与 `zjgulai/repos-for-sageos`）。
- **2026-12-26 刷新**：可访问全集再更新为 **134 仓**（新增 `lillian-maker/SV-Agent`，`zjgulai/SV-Agent` 的 private fork，32 条候选自研分支），纳入 **107 仓**；见 `sage-ecosystem-repo-baseline-catalog-stable.md` §9。
- **非六仓外源池不变量**：上述 133 仓实测演进仅作外源候选池现状刷新，不改动 [D-61](../architecture/sage-decisions-native-agenticos-stable.md#d-61) 六仓能力基线、108 项原子能力与证据态计数。
- **Wave A/B 整合导航（双向索引）**：
  - [供给层 → Store V2 全链路整合审计与月底发版清零台账（2026-12-25）](supply-to-store-integration-audit-2026-12-25.md)
  - [月底发版 MVP 标准工作流（6+2 分级）与上游供给装配施工档案（2026-12-25）](mvp-store-workflows-assembly-dossier-2026-12-25.md)
  - [供给侧异构资产向 Store .sagepack 工业化装配与接入规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md)

## 非六仓外源池的分层口径

<a id="source-pool-tier"></a>

> 回答「某个 GitHub 仓不在六仓能力来源清单里，它在体系里算什么」。六仓基线（`Career` / `VOA` / `Native-ai-organ` / `AI组织变革` / `Sage` / `paper_to_skills`，见 [D-61](../architecture/sage-decisions-native-agenticos-stable.md#d-61)）是唯一能力来源口径；本文件其余 114 卡成员统称「外源候选池」。

| 层 | 成员与含义 | 硬边界 |
|---|---|---|
| 六仓能力来源基线 | D-61 裁定的六仓，承载 10 域 / 36 子模块 / 108 项原子能力、证据态与 `P0 69 / P1 36 / P2 3` | 外源池成员不并入基线；任一仓要进基线，须按 D-61 同规格另立 D 编号裁定 |
| 外源候选池（本文件 114 卡） | 只作候选供给线索；`fit` 为建议接入级，不证明 Sage 已实现、专家已胜任或生产可用 | 62 仓进入 337 行筛选视图、52 仓 `not_in_selected_matrix`；未入筛选视图者不并入首批 18 包（[D-63](../architecture/sage-decisions-native-agenticos-stable.md#d-63)） |
| 三仓产品拓扑 | `Sage` / `Sage-2.0` / `Sage-Native-soul`（[D-84](../architecture/sage-decisions-native-agenticos-stable.md#d-84)） | 外源池成员不是产品仓：不受 `docs/contracts/` 契约 pin 约束，也不属 D-66 追认对象 |

**编号隔离规则（2026-12-20 裁定）**：外源仓自有 `Dxx` 类编号（如 voc-workbench 的数据集码 `D01..D34`）与灵魂仓能力域 `D01..D10` 同号不同义，进入映射层时一律带仓前缀（如 `voc.dataset:D06`）；无前缀的 `D01..D10` 为 Sage 侧唯一权威域标识，`D04-05` 卖家脱敏扫描只作用于 Sage 内部标识，改名由接入映射层负责。

### `sage_workflow`｜T1 外源候选仓，复核后 candidate 归零

底稿：sage-design-dual-product-trace-draft-20261216.json（2026-12-16 历史归档底稿，无外链）（`repositories[7]`）与图册全仓名称索引；逐文件行号、抽取方案与拦停全文留在底稿，本文件只记结论。

| 项 | 值 |
|---|---|
| 层级 / 原判定 | T1 深读仓、`verdict=contribute`、原 `contribution_level=candidate` |
| 复核后 11 条能力边 | supporting 3（`D08-10`、`D10-07`、`D08-03`）· context 1（`D10-04`）· none 7（`D02-01`、`D03-08`、`D04-04`、`D05-01`、`D06-09`、`D08-11`、`D10-05`）；无 candidate 幸存 |
| 筛选矩阵 | `not_in_selected_matrix`，属 52 仓，不并入首批 18 包 |
| 许可 / 源版本 / 采用态 | `needs_license_review` · 源修订未冻结 · `adoption_status=not_decided` |
| 拦停 | 品牌专属岗位与品类内容禁整体迁入；`adapters` 默认 mock，MOCK 不得作经营证据；产出无消费方、自造端点零调用方；检索路由仅单例样本 |
| 重叠口径 | `D10-07` / `D08-10` / `D05-01` / `D10-04` 均以 D-61 基线为主，本仓只供方法与检查表 |
| 在本文件的位置 | 未进入 Top-10 与按域最强清单（candidate 边复核归零所致） |

**定位**：设计态参考与候选供给，非能力基线、非产品仓、非契约对象。晋升前置为许可 / 内容剥离 / 数据范围三查与源版本冻结，再按 D-61 同规格另立 D 编号；本轮未提出晋升。

### `voc-workbench`｜T1 工作台样例（首批成员，2026-12-20 拍板）

`https://github.com/lillian-maker/voc-workbench`（2026-12-15 建，Python + React，活跃至 2026-12-19）。Sage 客户声音工作台：持续算 / 看与钻 / 喂数与验效；不做聊天、草稿、审批。**资产类型 `workbench`（E90）**，桌面归口「专家」，语义接口 `mcp-voc-insight-v1`；经「连接专家」开放的能力**以代码 `backend/api/server.py:94-104` 的 `VOC_CAPABILITIES` 为准，9 项全为读侧**：`voc.get_overview` / `list_findings` / `get_product_health` / `compare_competitors` / `query_voices` / `get_nps_report` / `get_risk_alerts` / `get_effect_review` / `get_report`；配套专家四级硬权限（`expert_grants`）、PII 接口层硬剔除、日 100 次查询配额。**原位勘误（2026-12-20）**：本条首版误录 PRD §8.10 的九项名单——其中 7 项（含 `create_action` 三级写）在 `server.py` 全仓零命中，与代码仅 `get_product_health` / `get_nps_report` 重合；登记一律以代码为准，PRD 名单记为 `spec_only_unimplemented`，`create_action` 与任何工作台写操作不得进入 `AccessPlan`（Store 侧 `permission_tier` 恒为 `read_only`），写需求走 `manual_handoff` 人工交接。**不进 Store 售卖目录**：入口为官网「产品」下拉与专家详情受控深跳（零凭据 Claim-Check，只传脱敏事项短码/一次性票据）；计费随专家订阅 + 8 类报告按份扣 credits。回传产物必须过 `D07` 独立复核（WB01～WB03），不把「打开网页」当接入验收。用户已拍板（2026-12-20，原话「是补 MIT」）并由 owner 授权代落：**已提交 `LICENSE`（MIT，`lillian-maker/voc-workbench@0430b5b`），GitHub license 字段已识别为 `MIT`**；本仓许可门由 `needs_license_review` 转「开放许可可抽」，仍须在快照中锁源版本（缺 `source_revision` 不放行）。**注意本仓自身 MIT 不覆盖其上游依赖**：`backend/nlp/themes_60_core.json` 头部标注 `version: 7.5.1`，口径源自本地项目 `~/project/ai_nlp_voc/`（用户 2026-12-20 指定为真源，不用 GitHub 远端；本地分支 `codex/voc-api-candidate-ci` HEAD `764ca3b`，仓内无 LICENSE 文件，`configs/tag-dictionaries/releases/voc-v7.5.1-final/release-manifest.json` 记录 4,783 行字典及 SHA-256，证据等级为 `L2-local-operator-instructed`），打标字典与真实采集能力分别落在该本地项目与 `data_achieve` 侧，须逐项授权或走 D-78 clean-room 重写，否则首批演练只能停在合成 fixture（M2 以下）。本仓为分批规划首批工作台样例，规划稿见《能力接入分批规划》（2026-12-20 历史归档底稿，无外链）。

## Top-10 优先抽取
1. `kb` — 全域外部证据面最广：7 条非基线 verified candidate 全部落在 P0 且 entry risk=none，覆盖 7 条互不重复的能力插槽——D03-01 只追加 JSONL 账本写入器（no-follow fd 绑定、逐事件字节上限、前缀 SHA-256 连续校验、operation_id 去重，本能力唯一 candidate）、D06-0…
2. `audits` — D01-02 跨主体隔离在本能力域唯一可执行的归属绑定参考实现：DSH Host 构造期五类私有数据根两两 disjoint + 与 workspace cwd disjoint，且每次 I/O 前复验 mode 0700/0600、nlink==1、非 symlink、uid 一致——D01 审计自己判定这是「值得马上抽」的两件之一。另三条独立插槽：D03…
3. `mas_router_method` — 把「跨主体读不得」变成可跑测试的唯一来源：store-contract.ts 的 describeStoreContract 九组断言（未知 id 不臆造、跨品牌读拒、跨品牌列不泄漏、写入即校验、同内容跨品牌不碰撞）可整体移植为 Sage 存储适配器一致性套件与 BR-02 验收门，是 D01 审计的两大优先抽取件之一。同仓另有 D02-01 双通道入站归一…
4. `Reddit_VOC` — 6 条非基线 verified candidate 全在 P0 且 risk=none，跨 D02/D06/D08/D07 四条线且彼此不重叠：D02-02 v3_explicit_automation 权威源自述指纹（六项边界全 false + self_disclosed_bot 模式串）是本域唯一可执行的合成/自动化探测件；D06-01 版本化 JSO…
5. `SV-Agent` — 按「P0 + verified + 无品牌标记 + 非基线」打分权重最高的外部仓（3 candidate + 13 supporting，共 16 条），且件件是可直接接线的门禁：D03-02 entities.py Task/Run 双层状态机与迁移白名单（candidate）、D07-04 human_approval 的 ApprovalAlready…
6. `data_achieve` — D03-05 八阶段字段合同的唯一结构化 candidate：五段式（accept/fail_closed/rollback/machine_checks/human_decision + actor=human|code 分流）可直接作 STG-01..08 的机器可读规格；D06-11 运行侧 L0–L4 与结论侧成熟度双轴（candidate）；D08…
7. `pmo` — 本域唯一把「回执有效性」写成可单测的五道检查：D09-01 gate_engine.verify_gate_receipt（格式→存在→到期→status→content_hash）+ 到期/hash 漂移自动作废（candidate）；D06-11 判断用途 × 证据 tier 的放行矩阵（第一方证据只允许限时 CONDITIONAL，否则 BLOCK，c…
8. `kgraph` — 直接修掉一条 P0 假覆盖缺口：D10-06（P0/IMPL-GATE，卡面 10 行全 context、零 supporting）唯一的实现级候选其实在它手里——lib/markdown/sections.ts + lib/sync/precise-sync.ts + lib/server/file-ops.ts 的 section 级 CAS 写入器（a…
9. `lute-dsh-platform` — 补三条目前只有设计条款、没有可运行台账的 P0/P1 空洞：D07-06 checkExemptions 是 114 仓内唯一可运行的例外台账（基线锚定只减不增、新增豁免一律拒、必填 deadline、期限不得延后、到期即最高优先级不得续豁）——注意 exemptions.json 现为 3 字节空文件，抽的是判据不是数据；D03-07 四条就绪判据（只判已…
10. `plugin_hub` — 唯一零 blocker 记录的高权重外部仓（T2、contribution_level=candidate、0 条 blockers），可直接开工：D02-03 以 (collection_run_id, source_kind, source_object_id) 唯一索引 + 重复采集整体重放比对构成幂等入库契约（candidate，D02-03 五种互…

## 按域最强来源（candidate 优先，最多 5）

### D01
- `D01-02`: mas_router_method(D01 域·租户/数据主权：抽成 Sage 的「存储适配器一致性套件」——任何 Sage 存储实现（含评测 fake）必须通过同一组跨主体读…), audits(D01 域·本地数据根归属绑定与跨主体访问隔离（catalog 现为 SPEC-ONLY，本仓是可执行参考实现）。抽两块：(a) Host …)
- `D01-03`: GEO-Agent(D01 域·数据主权下的 Claim-Check 证据引用：把「候选证据 span 必须与原快照 answer_text 逐字节相等」「cl…), Jev-dsh(D01 域，锚点 D01-03：把「按用途声明的出境白名单 + 稳定占位符(Claim-Check) + 存活字符串二次洗 + append…)
- `D01-04`: pmo(D01 域 · D01 域·经营对象主数据与档案。抽五条可直接落进 Sage 主键契约的通用规范：编码三型（R 可读 / U 单调 ULID…)
- `D01-11`: audit_brand_content(Sage 经营规则分类与版本化受控切换——抽 sync_rules 的 authority/direction/enforcement 必填…)

### D02
- `D02-01`: Sanbao(D02 域·信号采集与归一化：抽出 (channelId, externalId) 幂等消息落库 + 指数退避轮询 + webhook HM…), paper_to_skills(D02 域·：抽 YAML 步骤为 workflow 草稿，经 D02 域·以该 ID 登记；Sage 侧接自身信号源（锚点 D02-01）)
- `D02-02`: GEO-Agent(D02 域·信号采集与归一化：把 validate_manifest 的真伪/防伪造校验簇抽成 Sage 入站预检规则库——占位符集合拦截（…), Reddit_VOC(D02 域·归一化之上的校验层（D02-02 真伪/权威源身份，catalog 现 DESIGN）：抽两条可直接移植判定 —— (a) 权威…)
- `D02-03`: AD-Agent(D02 域·信号去重与事项归并 + D02 域·执行网关幂等写入：移植内容指纹幂等提案层的完整实现——指纹 sha256(filename …), GEO-Agent(D02 域·信号去重与事项归并：merge_captures 的复合幂等键 (observation_id, prompt_id, cont…)
- `D02-06`: lute-momcozy-audit(D02 域·巡检调度与确定性保护电路（锚点 D02-06）：抽三段——(1) 月度巡检的两 job 权限切分（collector 只 con…)
- `D02-07`: data_achieve(D02 域·保护电路：作为 Sage「模型外网络外访硬门」的实现参照——执行方式四分类(offline/guarded_http/provi…), lute-momcozy-platform(D02 域（锚点 D02-07，基线 DESIGN）：抽取为 Sage 模型外 Emergency Guard 模板 —— 多条件人工前置门…)

### D03
- `D03-01`: kb(落点 D03（锚点 D03-01）：抽取只追加 JSONL 账本写入器（no-follow fd 绑定、逐事件字节上限、剩余容量预留、不完整…)
- `D03-02`: mas_router_method(D03 域·/D03 域·双层状态机：取「事项层(requirement/design)＋工单层(ticket)＋计划外层(incident…), audits(D03 域·双层状态机。抽 AuditTask(stage/revision/latestRunId) + AuditRun(六态) 的五条…)
- `D03-05`: data_achieve(D03 域·八阶段产物门禁：采纳其字段合同（accept / fail_closed / rollback / machine_checks…)
- `D03-06`: hot-article-csrf-r2-builder-20260809(D03 域，锚点 D03-06：抽两件——(a) ArtifactEnvelope：规范 JSON manifest 携带全量文件账（pat…)
- `D03-07`: Signal-Agent(D03 域 · 锚点 D03-07：把 P-1~P-7 条件分级、硬否决项与三档判定（满足/部分满足/不满足 → LIVE/受限试点/回落）…)

### D04
- `D04-02`: ABI-Shopify(D04 主链与价值流模板（锚点 D04-02）：蓝图给出「阶段→触发→AI/能力→人审点」的端到端经营流表（11 节点全链路+09→01/0…)
- `D04-06`: Career_map(把 B01 五项候选（D01 VOC 方面、D02 搜索需求、D03 缺口评分、C01 情景比较、V01 长期验证）及其 I/O/验收抽为 …), paper_to_skills(D04 域·B01：抽三卡 §③ 为 skill 草稿，wf-d 为 workflow 组装（锚点 D04-06）)
- `D04-08`: Career_map(把 B03 准入/合规条目和「准入判断绑定产品版本、市场、用途、宣称」门禁抽成 D04 域·B03 五问闭合候选；红线：缺 DoC/宣称包不…), AI-Native-Organization(按catalog p_ref落位（domain:21-合规决策; domain:23-运营财务; workflow:wf-s-跨境数据合规;…)
- `D04-09`: Career_map(把 B04 的 242 个可竞聘条目按品牌/内容/投放分组导入 D04 域·B04 候选池，仅做索引与边界注释，不复制第三方正文。（锚点 D…), Native-ai-organ(D04 域·B04 能力包→ D13-广告分析/D15-营销投放分析/D11-AI人文 与 wf-b-广告优化/wf-l-内容营销增长：把书…)
- `D04-10`: Career_map(把 B05 定价/促销/经济性 103 个可竞聘条目作为 D04 域·B05 候选索引，接入 D02/D17 时只引用边界，不把示例收益当真…), paper_to_skills(D04 域·B05：抽四卡 §③ 为 skill 草稿，wf-f/wf-ac 为 workflow，底线由 D04 域·守卫（锚点 D04-…)

### D05
- `D05-01`: data_analysis_expert(D05 域（锚点 D05-01）：作为「母婴/婴幼儿跨境」这一行业标准席位的候选内容包——行业特性、生命周期阶段划分、专属指标、专属数据字段…)
- `D05-11`: Jev-dsh(D05 域，锚点 D05-11：抽影子对照阶段的可执行装置——三件套门槛(分歧率 / 延迟 p50&p95 / 单步成本) + 两个平凡基线…)

### D06
- `D06-01`: AD-Agent(D06 域·权威口径与语义本体：抽「冲突四段台账（口径A/口径B/性质判定/卡片现状）+ 裁决分级（证据权重可裁=多源一致或源内 3:1 →…), SI-Agent(D06 域·权威口径与语义本体：把 214 条指标的 20 字段 schema（definition/formula/population/…)
- `D06-04`: BOS(D06 域·K0–K8 入库管线：抽取 canonicalJson→SHA-256 校验→分格式语义单元切分→ParseArtifact 的…), Career_map(把字段抽取规则、脱敏归档和 source_id/sha256/version 清单抽成 D06 域·来源准入→清洗→锚定管线候选；第三方正文…)
- `D06-05`: kb(落点 D06（锚点 D06-05）：把这条 candidate→QA→promotion→canonical 的 17 段 schema 链…)
- `D06-06`: Sanbao(D06 域·/D06 域·正式知识库：抽取 bases/index.json 的六层归属、范围/MCP binding 与 playbook…), Career_map(以 B09 知识/方法包为索引，把带适用范围、版本、核验态的经营知识条目结构导入 D06 域·知识库；正式晋级由领域责任方决定，不由本仓文档…)
- `D06-07`: inverse_engineer(D06 域·正式知识与经验晋级：抽 LessonStatus 四态 + verify_lesson 前置断言 + counterexampl…), kb-nativo(落 D06 域·（正式知识与经验晋级）：experience_drafter 的 SIGNAL_DEF 信号分类（no-hit/low-sc…)

### D07
- `D07-01`: kb(落点 D07（锚点 D07-01）：抽独立复核的结构判据——复核主体摘要必须在 registry / roster / bundle / 每…)
- `D07-02`: audits(D07 域·证据血缘追踪。把 EvidenceRecord 的字段闭包（taskId/runId/materialId/materialVe…)
- `D07-03`: mas_router_method(D07 域·/D07 域·证伪门禁：取「结论必须携带可执行证伪条件＋周期性执行＋三态退出＋已推翻结论不重报」四规则接入 Sage Falsi…), inverse_engineer(D07 域·/D07 域·证伪门禁与分歧记录：取五类反证强制齐备断言（同源/替代解释/因果跳跃/时间口径错配/合规风险）作为 Sage 反证…)
- `D07-04`: audit_brand_content(Sage 结论不可篡改守卫（catalog 现为 GAP，本仓是可执行参考实现）：抽 (a) LedgerValidation——decis…), SV-Agent(D07 域·保障结论不可篡改 — 已决不可重复改+陈旧拒绝+actor kind 校验+digest 守卫，接入 Sage「禁 AI/真人改…)

### D08
- `D08-01`: lute-ai-company-control-plane(D08 域，锚点 D08-01（短时委托→即时撤权失效的可运行参考），配套 D08-03（模型外 Policy Gate 的 DENY 分支…)
- `D08-02`: Reddit_VOC(D08 域·权限委托与策略门禁 → D08 域·五级行动控制分级与预授权参数白名单：移植 one-use permit 凭证形状（autho…), Kb2Agent(D08 受理与执行网关域 · 锚点 D08-02（五级行动控制分级与预授权参数白名单核验）—— E0–E4 分级加公开面上限与工具 mode…)
- `D08-05`: ai-nlp-voc(D08 域·分域权威受理：作为 REC-RESERVATION 资源预留/消耗/释放账本的可运行实现（Decimal 成本、乐观版本、结算冲…), Reddit_VOC(分域权威受理与资源预留/消耗/释放账本（catalog 现 DESIGN，本仓是可移植参考实现）：把 hash-chained JSONL …)
- `D08-06`: Reddit_VOC(Execution Broker 与幂等 Outbox：把「prepare 只生成一次、send 只消费冻结字节」抽成执行契约 —— out…)
- `D08-08`: Reddit_VOC(外部结果未知态按经营影响受控中断（停止与释资源分核）：把 unknown_delivery_state 作一等终态（阻断后续、需人工核验、禁…)

### D09
- `D09-01`: pmo(D09 域 · D09 域·核验与结果复核。把 receipt 有效性五道检查（格式→存在性→到期→status→content_hash）…), Reddit_VOC(D09 域·业务动作回执与经营对象真实状态双轨核验（catalog IMPL-PART）：(a) verify_daily_run.py 的…)
- `D09-04`: Career_map(把 CB01 六维评分表、A/B/N 不行动基线和硬门禁抽成 D09 域·增量贡献/无法归因评估候选；状态固定「准备完成，待独立复核人，尚未…), AI-Native-Organization(按catalog p_ref落位（domain:01-因果推断; domain:02-A_B实验; skill:Skill-Causal-A…)
- `D09-05`: data_analysis_expert(D09 域（锚点 D09-05）：作为「结构/管理分摊」分解算子的参考实现——输入指标公式与各期因素值，输出各因素一阶贡献、弹性系数、贡献占…)
- `D09-08`: paper_to_skills(D09 域·：抽三卡 §③ 为权利识别/时限台账草稿（锚点 D09-08）)
- `D09-10`: Jev-dsh(D09 域，锚点 D09-10：抽「已发表数字 → 产生它的那次运行」的对账契约与发布清洗声明——每数字挂原始 jsonl + 行数 + S…), adk(D09 域 · 锚点 D09-10：作为可重放执行回执的原型 schema + 规范序列化助手，补 Sage 审计重放所需的「运行时/依赖锁…)

### D10
- `D10-04`: adk(D10 域 · 锚点 D10-04：作为「凭据仅写桥」的静态可证形态（无值句柄 + 四项 sha256 绑定 + value_status …), kb(落点 D10（锚点 D10-04）：两级可复现门（workspace 级校验收据绑定的工件候选；fresh-clone 级要求 code/c…)
- `D10-07`: mas_router_method(可观测性与回归门禁：四块直接可取——①评测三态判分（pass/fail/无法判断）②LLM rubric 单维度调用且 judge 故障记 …), inverse_engineer(D10 域·/ Skill 盲测回归门禁：取三态 gate 引擎（PASS/FAIL/NOT_EVALUATED，零样本/零分母/未跑真实 …)
- `D10-08`: ABI-Shopify(D10 三级产品化交付（锚点 D10-08）＋D08 域 能力登记：一个 marketplace.json + plugin.json + …)

## 抽取前置：授权与剥离决策清单

许可门与内容门已摊清，全量版：`外部来源文档：sage-extraction-license-strip-decision-stable.md`。
- 17 仓开放许可可抽（Sanbao 29 行 / lute-dsh-platform 13 / GEO-Agent 8 先行）
- 44 仓无 LICENSE，需 owner 逐仓授权（高权重 13 仓已列成打勾表：paper_to_skills / AI-Native-Organization / Career_map / Reddit_VOC 等）
- 2 仓禁抽：`red`（git 历史含 API token）、`BOS`（专有许可）
- 剥离规则 5 条（brand-specific 226 行 / mock-only 130 / license 121 / stale-history 113 / pii 39）抽任何行前必套

## 第 8 节施工对照矩阵（可寻址对照层）

全量文档 `docs/knowledge/sage-ecosystem-repo-contribution-map-stable.md` 第 8 节已追加 337 行施工对照矩阵：
每行闭合「源仓 → 源资产（文件+行号）→ 资产形态 → Sage 该原子能力下要补的具体部件 → 抽取动作 → 落位接口 → 风险门 → 验收判据」。
10 域 × 108 原子能力全量覆盖；每能力恰好一个 primary（SAGE-CORE 行 = 真 GAP 从零实现）；行内子模块号仅用 catalog 真实存在的 Dxx.y。
开发者按行开工，无需重读源仓；源仓只在验收/复核时回看。

- 本指针不替代全量施工单；每条贡献的 asset/evidence/风险门/cross_refs 在全量文档与 `tmp/sage-distill-build/all-cards.json`。
- "有贡献源"≠"Sage 已实现"；所有 fit 为建议接入级，工程需复核。
- 子模块映射未权威指定；落点只到域级 + 能力 ID。

> **发布归一化**：已获用户授权公开贡献映射；本机绝对路径改为外部文档定位。原摘要与原卡/矩阵存在差异，不将“可直接开工”或source primary等同已获许可、已采用或生产可用；详见《设计总章的差异与前置门》（2026-12-16 历史归档底稿，无外链）。
