---
title: 53席专家能力矩阵草稿
doc_type: analysis
module: sage-native-soul
topic: expert-capability-matrix
status: draft
created: 2026-12-15
updated: 2026-12-15
owner: self
source: human+ai
---

# 53席专家能力矩阵草稿

> 本文件是草稿，不是 Sage 正式 PRD，不是专家已胜任证明。它把 paper2skills 中的专家职责槽、显式专家 Skill 卡、论文/本地证据、117 项工作引用和协作链引用先拆成可审查矩阵。
>
> 后续状态：文末六项裁定点已于 2026-12-15 通过 [D-59](../../docs/architecture/sage-decisions-native-agenticos-stable.md#d-59) 逐项确认。本文件仍保留裁定前证据快照；候选、证据等级和缺口统计不反向改写。

## 1. 使用边界

- `direct / eval / partial / context` 是本轮人工首审的职责适配标签，仍需业务 owner 复核。`direct` 指可作为该职责核心方法的一环；`eval` 指主要用于评测或验收；`partial` 指只覆盖相邻或局部环节；`context` 指仅提供场景背景。预防、监测、评估和恢复执行被分开标记；不能把预防门或评测 harness 当作恢复能力。
- `A候选 / B候选 / C参考 / D待补证 / GAP` 是**职责槽级候选状态**，不是专家绩效评级。
- `A候选` 也只表示可以进入 Sage 任务评测设计，不表示 AI 已能独立完成。
- `E0–E3` 只描述 paper2skills 文件内证据链。即使 E3 也多数只是卡片模板 fixture/dry-run 复现，不是算法正确性或业务效果证明。`E4` 必须是 Sage fixture 任务评测，`E5` 必须是影子或生产结果；本矩阵没有任何 E4/E5。
- fallback、业务节点宽映射、Agent ROI、workflow/playbook/risk 顺序均不作为胜任证据。证据链只按卡片 frontmatter 的 `source` arXiv ID 关联；正文中的相关工作引用不回填为当前卡证据。
- paper2skills 的 `orgmap` 接近 Sage 产品静态注册表，但不是最新 PRD 职责详案。所有职责槽均需做版本裁定。

## 2. 输入快照

- 专家职责槽：`paper_to_skills/paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json`，sha256 前 12 位 `e36596064188`。
- Sage 离线 PRD 快照：`Sage-Native-soul/docs/product/sage-prd-native-operating-system-blueprint-stable.html`，sha256 前 12 位 `61a1e2a56b84`。
- Sage 产品静态专家注册表：sha256 前 12 位 `ea25e039eb67`。
- 机器可读矩阵草稿：`drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json`（自 2026-12-15 晋升为草稿分析资产；`tmp/expert-capability-matrix-draft.json` 保留为易失副本）。

## 3. 总体结果

| 指标 | 数量 |
|---|---:|
| 专家席位 | 53 |
| legacy 职责槽 | 167 |
| legacy direct / partial / gap | 120 / 37 / 10 |
| 显式 expert_seats 卡 | 250 |
| 卡—席位显式链接 | 315 |
| 本轮已映射到至少一个职责槽的卡 | 248 |
| 仍只在席位池未入槽的卡 | 2 |
| 与 117 项工作快照重叠的显式专家卡 | 21 |
| 117 direct-candidate / supporting 引用 | 15 / 9 |
| WF / playbook / risk / Agent exact-ID 重叠 | 0 / 0 / 0 / 0 |

注：exact-ID 重叠为 0 表示这些显式专家卡尚未被协作链或 Agent 包装精确引用；不表示没有语义相近能力。117 重叠引用沿用上一轮业务工作快照标签，不是专家胜任证据。

### 3.1 职责槽状态

| 状态 | 数量 | 含义 |
|---|---:|---|
| A候选 | 18 | 有 direct 候选且证据达到 E3；可进入 Sage 评测设计 |
| B候选 | 62 | 有 direct 候选且有 E1/E2；需补证据或商业边界 |
| C参考 | 44 | 主要是评测、上下文或部分能力参考 |
| D待补证 | 41 | 有概念候选但无可用 claim/report |
| GAP | 2 | 未定位到可信候选 |

### 3.2 职责槽 direct 证据覆盖（更诚实的覆盖口径）

这一口径只看人工首审为 `direct` 的候选，不把 eval/partial/context 当作覆盖。它比「席位有卡」更接近真实能力缺口。

| direct 覆盖层 | 数量 | 含义 |
|---|---:|---|
| direct E3 | 18 | 至少一张 direct 候选达到 E3 |
| direct E2 | 9 | 最高 direct 证据为 E2 |
| direct E1 | 53 | 最高 direct 证据为 E1，缺本地复现 |
| direct 仅 E0 | 41 | 有 direct 概念候选但无可用证据 |
| 无 direct，仅有 eval/partial/context | 44 | 不能视为职责覆盖 |
| 无候选 | 2 | 硬缺口 |

### 3.3 卡片证据等级

| 等级 | 数量 | 定义 |
|---|---:|---|
| E3 | 30 | 有机器可读本地复现，且披露商业假设边界 |
| E2 | 21 | 有机器可读本地复现，但商业假设边界未机器明示 |
| E1 | 149 | 有 claim/report 或论文证据链接，但无机器可读本地复现 |
| E0 | 50 | 无可用 claim/report 证据链接 |

证据边界：E2/E3 中的 `LOCAL_REPRO` 不是生产验证。当前 30 张 E3 全部是 L2 fixture/dry-run；21 张 E2 中 11 张为 L1 public/runtime、10 张为 L2 fixture/dry-run。L2 通常只证明卡片代码模板跨进程可重复、退出码为 0 并输出标记；不证明算法正确、业务有效或 Sage 可承接。因此 E3 表示证据边界最干净，不表示技术证据最强；E2 中的 L1 卡可能在运行证据上更强，但商业假设边界未机器明示。机械复核还发现：若从正文相关工作引用补 arXiv ID，会把 `2608.30730` 的 L1 证据错误挂到 `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`；因此证据链只按 frontmatter `source` 关联。

### 3.4 卡片推荐处置

| 推荐处置 | 数量 |
|---|---:|
| A候选评审池 | 22 |
| A评测/参考评审池 | 8 |
| B补商业边界 | 9 |
| B补本地复现 | 68 |
| C评测/参考-补边界 | 12 |
| C评测/场景参考 | 81 |
| D概念候选-先补证 | 48 |
| D观察/席位池 | 2 |

## 4. 53 席总览

| 席位 | 职责槽 direct/partial/gap | 显式卡 | A/B/C/D/GAP | direct证据 E3/E2/E1/E0 | 无direct/无候选 | 身份版本备注 |
|---|---:|---:|---:|---:|---:|---|
| `AGT-001` 衡远 经营目标与资源统筹<br>PLN-MGT 经营管理 | 3/0/0 | 4 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-002` 枢衡 场景自主编排与异常协调<br>PLN-MGT 经营管理 | 3/1/0 | 6 | 1/0/0/3/0 | 1/0/0/3 | 0/0 | mission：p2s=产品注册表 |
| `AGT-003` 明镜 经营分析与决策支持<br>PLN-MGT 经营管理 | 3/0/0 | 4 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-004` 知人 组织能力与人事行政<br>PLN-MGT 经营管理 | 1/2/0 | 6 | 1/0/2/0/0 | 1/0/0/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-005` 守衡 内控审计与独立复核<br>PLN-CTL 独立控制 | 2/0/1 | 8 | 1/0/0/2/0 | 1/0/0/2 | 0/0 | mission：p2s=产品注册表 |
| `AGT-006` 听澜 消费者需求与VOC研究<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/2/1/0/0 | 0/0/2/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-007` 望野 市场竞争与机会研究<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-008` 拓新 产品组合与新品孵化<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s≠产品注册表；品牌特例需裁定 |
| `AGT-009` 定形 产品定义与商业立项<br>PLN-OPS 业务运营 | 2/1/0 | 4 | 0/1/1/1/0 | 0/1/0/1 | 1/0 | mission：p2s=产品注册表 |
| `AGT-010` 映物 工业设计与用户体验<br>PLN-OPS 业务运营 | 2/1/0 | 3 | 0/0/0/3/0 | 0/0/0/3 | 0/0 | mission：p2s=产品注册表 |
| `AGT-011` 砺器 硬件结构与材料工程<br>PLN-OPS 业务运营 | 0/3/0 | 3 | 0/0/0/3/0 | 0/0/0/3 | 0/0 | mission：p2s=产品注册表 |
| `AGT-012` 灵枢 软件算法与应用生态<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/0/0/3/0 | 0/0/0/3 | 0/0 | mission：p2s=产品注册表 |
| `AGT-013` 求证 产品验证与研发项目<br>PLN-OPS 业务运营 | 3/0/0 | 6 | 1/1/0/1/0 | 1/0/1/1 | 0/0 | mission：p2s=产品注册表 |
| `AGT-014` 择源 OEM供应商开发与协同<br>PLN-OPS 业务运营 | 2/1/0 | 3 | 0/0/2/0/1 | 0/0/0/0 | 2/1 | mission：p2s=产品注册表 |
| `AGT-015` 契约 采购与合同履约<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/1/2/0/0 | 0/1/0/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-016` 知量 需求预测与补货计划<br>PLN-OPS 业务运营 | 3/0/0 | 9 | 0/3/0/0/0 | 0/1/2/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-017` 衡仓 库存与商品生命周期<br>PLN-OPS 业务运营 | 2/1/0 | 6 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-018` 质守 生产协同与质量控制<br>PLN-OPS 业务运营 | 1/2/0 | 6 | 0/2/1/0/0 | 0/1/1/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-019` 通途 跨境物流与关务<br>PLN-OPS 业务运营 | 3/0/0 | 10 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-020` 行舟 仓储履约与退货处置<br>PLN-OPS 业务运营 | 3/0/0 | 7 | 0/2/1/0/0 | 0/0/2/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-021` 北辰 Amazon业务经营<br>PLN-OPS 业务运营 | 3/0/0 | 11 | 0/1/1/1/0 | 0/0/1/1 | 1/0 | mission：p2s=产品注册表 |
| `AGT-022` 觅位 Amazon商品与搜索运营<br>PLN-OPS 业务运营 | 3/0/0 | 11 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-023` 自航 独立站经营与转化<br>PLN-OPS 业务运营 | 3/0/0 | 4 | 0/0/3/0/0 | 0/0/0/0 | 3/0 | mission：p2s=产品注册表 |
| `AGT-024` 拓域 其他平台与新市场经营<br>PLN-OPS 业务运营 | 3/0/0 | 4 | 0/0/3/0/0 | 0/0/0/0 | 3/0 | mission：p2s=产品注册表 |
| `AGT-025` 联商 零售渠道与B2B拓展<br>PLN-OPS 业务运营 | 3/0/0 | 4 | 0/2/1/0/0 | 0/1/1/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-026` 衡价 定价促销与商品组合<br>PLN-OPS 业务运营 | 3/0/0 | 9 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-027` 守店 店铺账号健康与规则<br>PLN-OPS 业务运营 | 0/3/0 | 3 | 0/0/2/0/1 | 0/0/0/0 | 2/1 | mission：p2s=产品注册表 |
| `AGT-028` 译境 本地化与市场适配<br>PLN-OPS 业务运营 | 3/0/0 | 6 | 0/1/0/2/0 | 0/0/1/2 | 0/0 | mission：p2s=产品注册表 |
| `AGT-029` 立言 品牌战略与传播<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/0/3/0/0 | 0/0/0/0 | 3/0 | mission：p2s≠产品注册表；品牌特例需裁定 |
| `AGT-030` 叙事 内容与创意策划<br>PLN-OPS 业务运营 | 3/0/0 | 3 | 0/0/3/0/0 | 0/0/0/0 | 3/0 | mission：p2s=产品注册表 |
| `AGT-031` 绘影 视觉视频与素材生产<br>PLN-OPS 业务运营 | 3/0/0 | 6 | 0/1/0/2/0 | 0/0/1/2 | 0/0 | mission：p2s=产品注册表 |
| `AGT-032` 点火 效果广告投放<br>PLN-OPS 业务运营 | 3/0/0 | 11 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-033` 结伴 达人与联盟合作<br>PLN-OPS 业务运营 | 3/0/0 | 5 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-034` 续缘 CRM留存与复购<br>PLN-OPS 业务运营 | 3/0/0 | 5 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-035` 试真 增长实验与增量评估<br>PLN-OPS 业务运营 | 0/3/0 | 4 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-036` 安心 售前服务与购买指导<br>PLN-OPS 业务运营 | 3/0/0 | 5 | 0/1/0/2/0 | 0/1/0/2 | 0/0 | mission：p2s=产品注册表 |
| `AGT-037` 解忧 售后客诉与服务补救<br>PLN-OPS 业务运营 | 3/0/0 | 7 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-038` 回声 体验洞察与质量反馈<br>PLN-OPS 业务运营 | 2/1/0 | 9 | 0/2/0/1/0 | 0/0/2/1 | 0/0 | mission：p2s=产品注册表 |
| `AGT-039` 同行 用户教育与会员社区<br>PLN-OPS 业务运营 | 3/0/0 | 6 | 0/0/0/3/0 | 0/0/0/3 | 0/0 | mission：p2s=产品注册表 |
| `AGT-040` 清账 GMV结算与会计对账<br>PLN-OPS 业务运营 | 2/1/0 | 5 | 2/1/0/0/0 | 2/1/0/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-041` 守金 经营财务与资金<br>PLN-MGT 经营管理 | 3/0/0 | 4 | 0/2/1/0/0 | 0/0/2/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-042` 合账 税务与跨境实体协作<br>PLN-CTL 独立控制 | 2/1/0 | 6 | 0/3/0/0/0 | 0/0/3/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-043` 律衡 法务与知识产权<br>PLN-CTL 独立控制 | 1/2/0 | 5 | 0/1/2/0/0 | 0/0/1/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-044` 安界 产品合规与隐私<br>PLN-CTL 独立控制 | 1/2/0 | 3 | 0/2/1/0/0 | 0/0/2/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-045` 同尺 业务口径与主数据<br>PLN-PLT 数据与Agent平台 | 2/1/0 | 5 | 3/0/0/0/0 | 3/0/0/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-046` 清源 数据工程与质量<br>PLN-PLT 数据与Agent平台 | 2/1/0 | 3 | 0/2/1/0/0 | 0/0/2/0 | 1/0 | mission：p2s=产品注册表 |
| `AGT-047` 接桥 系统集成与业务工具<br>PLN-PLT 数据与Agent平台 | 2/1/0 | 10 | 1/2/0/0/0 | 1/2/0/0 | 0/0 | mission：p2s=产品注册表 |
| `AGT-048` 积知 知识技能与Playbook治理<br>PLN-PLT 数据与Agent平台 | 3/0/0 | 20 | 3/0/0/0/0 | 3/0/0/0 | 0/0 | mission：p2s=产品注册表；title：p2s《知识技能与Playbook治理》≠产品《知识技能与工作流治理》；治理对象扩展需裁定 |
| `AGT-049` 稳行 Agent平台与可靠运行<br>PLN-PLT 数据与Agent平台 | 3/0/0 | 8 | 1/0/2/0/0 | 1/0/0/0 | 2/0 | mission：p2s=产品注册表 |
| `AGT-050` 门卫 信息安全与权限<br>PLN-CTL 独立控制 | 1/2/0 | 5 | 2/0/0/1/0 | 2/0/0/1 | 0/0 | mission：p2s=产品注册表 |
| `MGT-001` 天時 首席执行官<br>MGT 管理决策权平面 | 0/2/2 | 4 | 0/0/0/4/0 | 0/0/0/4 | 0/0 | mission：p2s=产品注册表；title：p2s《首席执行官》≠产品《首席执行官 CEO》 |
| `MGT-002` 地利 首席增长官<br>MGT 管理决策权平面 | 0/3/2 | 8 | 0/0/1/4/0 | 0/0/0/4 | 1/0 | mission：p2s=产品注册表；title：p2s《首席增长官》≠产品《首席增长官 CGO》 |
| `MGT-003` 人和 首席治理官<br>MGT 管理决策权平面 | 0/2/5 | 13 | 2/0/0/5/0 | 2/0/0/5 | 0/0 | mission：p2s=产品注册表；title：p2s《首席治理官》≠产品《首席治理官 CGOv》 |

## 5. 逐职责槽矩阵

说明：`〔direct/E3/监督+方法〕` 依次表示职责适配、证据等级、候选角色。`eval` 表示更适合做评测或验收工具，不直接证明业务执行方法。

### AGT-001｜衡远｜经营目标与资源统筹

- plane/group：PLN-MGT 经营管理
- paper2skills mission：把GMV目标转为可执行的业务优先级和资源方案
- 产品注册表 mission：把GMV目标转为可执行的业务优先级和资源方案
- Sage PRD mission：把目标转为可执行优先级与资源配额方案；交付组合取舍与配额包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-001-01` 经营目标拆解 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Business-World-Model-Goal-Driven-Planning`〔direct/E1/方法+评测〕—目标驱动经营规划可支持目标拆解<br>`Skill-TaskWeave-LongHorizon-Org-Dynamics`〔eval/E1/方法〕—长程组织动态仿真可评测目标跨层级传播 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-001-02` 资源情景比较 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-EnterpriseBench-Strategic-Decision-Eval`〔eval/E1/评测〕—可评测战略决策，不提供资源方案方法<br>`Skill-Business-World-Model-Goal-Driven-Planning`〔partial/E1/方法+评测〕—有情景规划思想，未见资源配额算法 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-001-03` 月度经营复盘 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-ORGWorld-Coworker-Org-Eval`〔eval/E1/评测〕—组织工作日评测可作为复盘能力评测环境<br>`Skill-TaskWeave-LongHorizon-Org-Dynamics`〔eval/E1/方法〕—可观察组织记忆与目标衰减，不是月度复盘 SOP | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-002｜枢衡｜场景自主编排与异常协调

- plane/group：PLN-MGT 经营管理
- paper2skills mission：维护场景分类、主岗位选择、Skills装配、阶段门禁和异常规则，为模型外Case Control提供可版本化制度并推动异常闭环
- 产品注册表 mission：维护场景分类、主岗位选择、Skills装配、阶段门禁和异常规则，为模型外Case Control提供可版本化制度并推动异常闭环
- Sage PRD mission：维护场景制度、选主岗、门禁与异常规则，为模型外 Case Control 提供版本化制度
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-002-01` 需求分诊 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Dynamic-Workflow-Triage-Freeze-Recovery`〔direct/E0/方法+编排〕—需求分诊与冻结恢复在同一工作流机制中<br>`Skill-OIBAR-DecisionBoundary-Externalization`〔partial/E1/方法+监督〕—决策边界外化可分诊机器/人工责任 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-002-02` 能力匹配 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Agent-Human-Handoff-Competency-Eligibility-Gate`〔direct/E3/方法+监督+编排〕—按任务类别决定人、Agent 或复核承接<br>`Skill-Dynamic-Capability-Matching-Expert-Routing`〔direct/E0/方法+编排〕—能力硬门禁与拥塞路由直接对应能力匹配 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-002-03` 依赖协调 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Cross-Chain-Dependency-Coordination-SLAs`〔direct/E0/方法+编排〕—跨链依赖 SLA 直接对应依赖协调<br>`Skill-OIBAR-DecisionBoundary-Externalization`〔partial/E1/方法+监督〕—边界契约可支持跨链责任协调 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-002-04` 异常冻结与恢复 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Dynamic-Workflow-Triage-Freeze-Recovery`〔direct/E0/方法+编排〕—冻结与恢复是直接机制<br>`Skill-AlgorithmicManager-GigWorker-Oversight`〔eval/E1/方法+监督〕—提供算法管理监督实证视角 | 先补论文证据链；未补前不得写成能力。 |

### AGT-003｜明镜｜经营分析与决策支持

- plane/group：PLN-MGT 经营管理
- paper2skills mission：提供可追溯的经营解释与备选方案
- 产品注册表 mission：提供可追溯的经营解释与备选方案
- Sage PRD mission：提供可追溯经营偏差解释、多方案模拟与结果复核底稿
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-003-01` GMV归因分析 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop`〔partial/E3/方法+工具/知识〕—企业分析反馈闭环可支持归因，未专指 GMV；117:direct<br>`Skill-Enterprise-Analytics-Asset-Flywheel`〔context/E1/方法〕—分析资产飞轮是归因资产化上下文 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-003-02` 经营预测 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Business-World-Model-Goal-Driven-Planning`〔partial/E1/方法+评测〕—世界模型可用于经营预测，但需业务化校准<br>`Skill-Enterprise-Analytics-Asset-Flywheel`〔partial/E1/方法〕—分析资产复用可支持预测 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-003-03` 情景模拟 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Business-World-Model-Goal-Driven-Planning`〔direct/E1/方法+评测〕—目标驱动世界模型可直接支持情景模拟<br>`Skill-Provenance-Preserving-Knowledge-Experiment-Loop`〔partial/E3/方法〕—知识—实验闭环可保情景假设溯源 | 补商业边界或本地复现后进入评测设计。 |

### AGT-004｜知人｜组织能力与人事行政

- plane/group：PLN-MGT 经营管理
- paper2skills mission：支持人才、培训、绩效、编制和行政协作
- 产品注册表 mission：支持人才、培训、绩效、编制和行政协作
- Sage PRD mission：研判组织能力供需、岗位产品化（CVS-01）、胜任评估与协作安排
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-004-01` 岗位能力分析 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Agent-Human-Handoff-Competency-Eligibility-Gate`〔direct/E3/方法+监督+编排〕—把承接资格落到任务类别<br>`Skill-Role-Competency-Agent-Qualification-Audit`〔direct/E0/方法+监督〕—岗位胜任力资格审查直接对应岗位能力分析<br>`Skill-OrgAIUsage-ChatGPT-Enterprise-Evidence`〔eval/E1/方法〕—组织 AI 使用实证可做能力基线分析 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-004-02` 培训与招聘支持 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-Oversight-Timing-Authority-Alignment-Design`〔partial/E3/方法+监督〕—监督时机权限对齐可转化为带教复核安排<br>`Skill-PromotionPipeline-AI-Screening`〔partial/E1/方法+工具/知识〕—晋升管道与 AI 筛选可支持培训/招聘制度设计<br>`Skill-ResumeIdentityCues-LLM-Hiring-Bias`〔partial/E1/方法〕—招聘偏差证据可支持招聘审查 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-004-03` 人事行政流程 | partial | **C参考**<br>仅有场景或编排上下文 | `Skill-OrgAIUsage-ChatGPT-Enterprise-Evidence`〔context/E1/方法〕—只提供组织使用证据，不是人事行政流程 SOP | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-005｜守衡｜内控审计与独立复核

- plane/group：PLN-CTL 独立控制
- paper2skills mission：独立检查经营动作和评估结论是否可信
- 产品注册表 mission：独立检查经营动作和评估结论是否可信
- Sage PRD mission：主导高风险 STG-06 独立复核、同源敞口核查、证伪门禁与高频特批审计
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-005-01` 抽样审计 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Conflict-Of-Interest-Sampling-Audit`〔direct/E0/方法+监督〕—抽样审计与利益冲突检查的概念候选<br>`Skill-Hash-Chained-Source-Document-Audit-Trail`〔partial/E3/方法+监督〕—哈希链可支持审计抽样留痕 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-005-02` 证据复核 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Evidence-Certificate-Agent-Verifier-Pipeline`〔direct/E3/方法+工具/知识〕—证据证书式验证流水线直接对应证据复核<br>`Skill-LLM-Judge-Semantic-Faithfulness-Probe`〔direct/E3/评测〕—裁判语义忠实度探针可复核评估结论<br>`Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate`〔direct/E3/方法+监督〕—证据新鲜度不足时弃权或升级<br>`Skill-Verifier-Judgment-Transport-Provenance-Gate`〔direct/E3/方法+监督〕—跨抽象传输与溯源修复直接对应证据复核 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-005-03` 利益冲突检查 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Conflict-Of-Interest-Sampling-Audit`〔direct/E0/方法+监督〕—利益冲突抽样审计概念直接对应，但证据缺口最大<br>`Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval`〔eval/E3/评测〕—可评估裁判一致性，不替代利益冲突制度 | 先补论文证据链；未补前不得写成能力。 |

### AGT-006｜听澜｜消费者需求与VOC研究

- plane/group：PLN-OPS 业务运营
- paper2skills mission：从购买和使用旅程识别高价值未满足需求
- 产品注册表 mission：从购买和使用旅程识别高价值未满足需求
- Sage PRD mission：识别购买与使用旅程的高价值未满足需求；交付带原文引用的需求证据包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-006-01` 用户访谈分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-LadderTeam-JTBD-Demand-Elicitation`〔direct/E1/方法〕—双 agent laddering 深访直接对应访谈分析 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-006-02` 需求分群 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-UserArena-Interactive-Shopping-User-Simulation`〔eval/E1/评测〕—购物用户仿真可评测分群假设<br>`Skill-VOC-Context-Graph-Analysis`〔partial/E1/方法+工具/知识〕—客户上下文图谱可支持需求分群 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-006-03` VOC编码 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-VOC-Context-Graph-Analysis`〔direct/E1/方法+工具/知识〕—上下文图谱反馈分析直接支持 VOC 编码<br>`Skill-LadderTeam-JTBD-Demand-Elicitation`〔partial/E1/方法〕—深访结果可作为 VOC 编码输入 | 补商业边界或本地复现后进入评测设计。 |

### AGT-007｜望野｜市场竞争与机会研究

- plane/group：PLN-OPS 业务运营
- paper2skills mission：发现市场变化与尚未满足的机会
- 产品注册表 mission：发现市场变化与尚未满足的机会
- Sage PRD mission：发现市场格局变化、竞品空白与反证；交付市场机会与反证包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-007-01` 竞品研究 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Commercial-Deep-Research-Cognitive-Synthesis`〔direct/E1/方法〕—商业深度研究流水线可支持竞品研究 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-007-02` 趋势监测 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Commercial-Deep-Research-Cognitive-Synthesis`〔partial/E1/方法〕—可用于趋势资料综合，未见持续监测机制<br>`Skill-OranSim-Prelaunch-Campaign-Simulation`〔context/E1/方法+评测〕—发布前响应仿真不是趋势监测 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-007-03` 市场机会评估 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-MarketingSynth-Synthetic-Audience-Calibration`〔eval/E1/方法〕—合成受众校准可评估机会假设<br>`Skill-OranSim-Prelaunch-Campaign-Simulation`〔eval/E1/方法+评测〕—发布前消费者响应仿真可评估机会 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-008｜拓新｜产品组合与新品孵化

- plane/group：PLN-OPS 业务运营
- paper2skills mission：建立吸奶器之外可持续的新增长候选组合
- 产品注册表 mission：建立核心主力单品之外可持续的新增长候选组合
- Sage PRD mission：主责 BVS-02；构建主力单品外的可持续新品候选组合与去留建议
- 身份版本备注：mission：p2s≠产品注册表；品牌特例需裁定。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-008-01` 组合取舍 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Idea-Diversity-Hedge-Portfolio-Scaling`〔direct/E1/方法〕—创意多样性对冲直接支持组合取舍<br>`Skill-IdeaDiversityCollapse-ExAnte-Evaluation`〔eval/E1/评测〕—事前评估创意多样性坍缩 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-008-02` 实验组合 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-IdeaDiversityCollapse-ExAnte-Evaluation`〔eval/E1/评测〕—可设计创意组合的事前评估<br>`Skill-Product-Concept-Multiagent-Review-Gate`〔eval/E1/方法+监督〕—新品概念评审门可验收实验组合 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-008-03` 阶段投资建议 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Product-Concept-Multiagent-Review-Gate`〔eval/E1/方法+监督〕—评审门可支持阶段投资建议，不替代投资模型 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-009｜定形｜产品定义与商业立项

- plane/group：PLN-OPS 业务运营
- paper2skills mission：把需求变成可检验的产品和商业约束
- 产品注册表 mission：把需求变成可检验的产品和商业约束
- Sage PRD mission：把需求转为可检验产品规格、目标成本与商业立项约束包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-009-01` 产品需求定义 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Requirement-Derivation-Chain-Quality-Gate`〔direct/E2/方法+监督〕—需求派生链质量门直接支持需求定义<br>`Skill-SpecificationParadox-Requirements-AIAge`〔direct/E1/方法〕—规格与领域知识直接对应产品需求定义 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-009-02` 商业案例 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Product-Definition-Business-Case-Gate`〔direct/E0/方法+监督〕—商业案例门禁概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-009-03` 产品范围管理 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Requirement-Derivation-Chain-Quality-Gate`〔partial/E2/方法+监督〕—需求链可支持范围追踪<br>`Skill-SpecificationParadox-Requirements-AIAge`〔partial/E1/方法〕—规格管理可支持范围管理 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-010｜映物｜工业设计与用户体验

- plane/group：PLN-OPS 业务运营
- paper2skills mission：将产品需求转为可理解可验证的体验方案
- 产品注册表 mission：将产品需求转为可理解可验证的体验方案
- Sage PRD mission：将产品需求转为可理解可测试的 ID/UX 体验方案与原型评审包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-010-01` 使用旅程 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-User-Journey-Friction-Industrial-Design-Brief`〔direct/E0/方法〕—用户旅程摩擦与设计简报概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-010-02` 工业设计简报 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-User-Journey-Friction-Industrial-Design-Brief`〔direct/E0/方法〕—同一卡覆盖工业设计简报<br>`Skill-Industrial-Design-Ergonomic-Usability-Validation`〔partial/E0/方法〕—人体工学可用性可补设计简报约束 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-010-03` 可用性验证 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Industrial-Design-Ergonomic-Usability-Validation`〔direct/E0/方法〕—人体工学可用性验证直接对应<br>`Skill-Unboxing-First-Assembly-Zero-Friction-Verify`〔direct/E0/方法〕—开箱/首次装配零摩擦验证直接对应用性验证 | 先补论文证据链；未补前不得写成能力。 |

### AGT-011｜砺器｜硬件结构与材料工程

- plane/group：PLN-OPS 业务运营
- paper2skills mission：协调OEM条件下的技术可行性与制造约束
- 产品注册表 mission：协调OEM条件下的技术可行性与制造约束
- Sage PRD mission：协调 OEM 制造约束、结构可行性、BOM 与材料规范
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-011-01` 工程需求审查 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Hardware-Engineering-Requirement-Tolerance-Review`〔direct/E0/方法〕—硬件工程需求与公差审查直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-011-02` BOM与材料分析 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-DFM-BOM-Material-Reliability-Analysis`〔direct/E0/方法〕—DFM/BOM/材料可靠性直接对应<br>`Skill-Baby-Food-Contact-Material-Migration-Screening`〔partial/E0/方法〕—食品接触材料迁移筛查是材料子域 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-011-03` 可制造性分析 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-DFM-BOM-Material-Reliability-Analysis`〔direct/E0/方法〕—DFM 直接对应可制造性分析 | 先补论文证据链；未补前不得写成能力。 |

### AGT-012｜灵枢｜软件算法与应用生态

- plane/group：PLN-OPS 业务运营
- paper2skills mission：使软件算法和App体验围绕真实产品价值协同
- 产品注册表 mission：使软件算法和App体验围绕真实产品价值协同
- Sage PRD mission：统筹固件/算法与 App 生态体验需求与验收规格
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-012-01` 软件需求分析 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Smart-Nursery-Software-Spec-Ecosystem-Plan`〔direct/E0/方法〕—软件规格与生态规划概念覆盖软件需求 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-012-02` 算法评估设计 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Embedded-Firmware-Algorithm-Benchmarking`〔direct/E0/评测〕—嵌入式固件算法基准直接对应算法评估 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-012-03` 应用生态规划 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Smart-Nursery-Software-Spec-Ecosystem-Plan`〔direct/E0/方法〕—生态规划概念直接对应<br>`Skill-Connected-Baby-App-Privacy-Telemetry`〔partial/E0/方法〕—隐私最小化遥测是应用生态约束 | 先补论文证据链；未补前不得写成能力。 |

### AGT-013｜求证｜产品验证与研发项目

- plane/group：PLN-OPS 业务运营
- paper2skills mission：把研发协作变成有证据的阶段验收
- 产品注册表 mission：把研发协作变成有证据的阶段验收
- Sage PRD mission：组织试产/测试/阶段验收，核对外部实验室与实物回执
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-013-01` 研发计划 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-RD-Critical-Chain-Lab-Schedule-Buffer`〔direct/E0/方法〕—研发关键链与实验排程缓冲直接对应研发计划 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-013-02` 测试方案 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-TaskLevel-Verification-Audit-Ready-Pipeline`〔direct/E1/方法+监督+工具/知识〕—任务级验证嵌入流水线可支持测试方案<br>`Skill-Stage-Gate-RD-Evidence-Verification`〔direct/E0/方法+监督〕—阶段门测试与失败暴露证据包直接对应测试方案 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-013-03` 阶段验证 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Stage-Gate-Requirement-Traceability-Completeness`〔direct/E3/方法+监督〕—阶段门需求追踪完整性直接对应<br>`Skill-EVT-DVT-PVT-Stage-Gate-Verification`〔direct/E0/方法+监督〕—EVT/DVT/PVT 阶段验证直接对应<br>`Skill-SyntheticUsersFail-CrossDomain-Benchmark`〔eval/E1/评测〕—用于识别合成用户验证失效边界 | 进入 Sage fixture 评测设计；仍不得授权执行。 |

### AGT-014｜择源｜OEM供应商开发与协同

- plane/group：PLN-OPS 业务运营
- paper2skills mission：获得与需求、质量和交付相符的供应能力
- 产品注册表 mission：获得与需求、质量和交付相符的供应能力
- Sage PRD mission：评估与开发匹配质量/交期/成本的供应商候选与审厂包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-014-01` 供应商评估 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Bilateral-Trade-Strategy-Grading-Eval`〔eval/E2/评测〕—可评估交易策略，不等于供应商评估<br>`Skill-Negotiation-Diagnosis-Beyond-Deal-Rate`〔eval/E2/方法〕—谈判质量诊断可补供应商评估 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-014-02` 产能调查 | partial | **GAP**<br>未定位到可信候选 | 未定位到可信候选。 | 列入能力缺口；不得用相邻 Skill 填充。 |
| `SKILL-AGT-014-03` OEM协作 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Bilateral-Trade-Strategy-Grading-Eval`〔partial/E2/评测〕—双边交易策略可支持协作谈判<br>`Skill-Supplier-Negotiation-Equilibrium-Guardrail`〔partial/E2/方法+监督〕—供应商谈判护栏支持 OEM 协作；117:direct | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-015｜契约｜采购与合同履约

- plane/group：PLN-OPS 业务运营
- paper2skills mission：把采购需求转成可追踪的承诺与履约
- 产品注册表 mission：把采购需求转成可追踪的承诺与履约
- Sage PRD mission：把采购需求转为可追踪 PO 承诺、交期跟进与违约索赔识别
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-015-01` 采购比价 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-Supplier-Negotiation-Equilibrium-Guardrail`〔partial/E2/方法+监督〕—谈判基准可支持比价，不覆盖采购比价全流程；117:direct | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-015-02` 订单协调 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Natural-Language-Contract-Execution-Eval`〔eval/E2/评测+编排〕—合同执行评估可验收订单协调<br>`Skill-CollabContracts-CrossOrg-Industrial-Agents`〔partial/E1/方法+编排〕—跨组织协作契约可支持订单协调 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-015-03` 履约跟踪 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Natural-Language-Contract-Execution-Eval`〔direct/E2/评测+编排〕—合同履约执行评估直接对应履约跟踪<br>`Skill-CollabContracts-CrossOrg-Industrial-Agents`〔partial/E1/方法+编排〕—协作契约可支持履约责任追踪 | 补商业边界或本地复现后进入评测设计。 |

### AGT-016｜知量｜需求预测与补货计划

- plane/group：PLN-OPS 业务运营
- paper2skills mission：协调需求、库存和产能以减少缺货与积压
- 产品注册表 mission：协调需求、库存和产能以减少缺货与积压
- Sage PRD mission：主责 BVS-03；综合需求、库存、产能与在途，交付补货与调拨方案
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-016-01` 需求预测 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-JointSalesInventory-Forecasting-MultiTask`〔direct/E1/方法〕—销量库存联合预测直接对应需求预测<br>`Skill-MerchandisePlanning-Integrated-RL`〔direct/E1/方法〕—预测库存定价一体化商品规划支持需求预测<br>`Skill-Robust-Inventory-Advertising-Under-Returns`〔partial/E1/方法〕—广告与退货下的需求鲁棒规划 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-016-02` 补货模拟 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Inventory-Clarify-Optimize-Hybrid-Agent`〔direct/E2/方法〕—库存澄清-优化混合智能体直接对应<br>`Skill-SPORD-Simulation-Propose-OR-Dispose`〔direct/E1/方法+评测〕—仿真提候选、OR 裁决直接对应补货模拟<br>`Skill-ECommerce-Yearlong-Operation-Harness`〔eval/E2/评测〕—全年经营仿真可评测补货策略 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-016-03` 供需协调 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-HumanLLMOR-Inventory-Complementarity`〔direct/E1/方法〕—人机运筹互补直接对应供需协调<br>`Skill-Inventory-Decision-Bias-Audit-Bench`〔eval/E2/评测+监督〕—库存决策偏差审计可验收协调质量<br>`Skill-SupplierRelief-ExAnte-Timing-Estimation`〔partial/E1/方法〕—供应商断供救济 timing 支持供给协同 | 补商业边界或本地复现后进入评测设计。 |

### AGT-017｜衡仓｜库存与商品生命周期

- plane/group：PLN-OPS 业务运营
- paper2skills mission：管理SKU状态、库存占用和退出策略
- 产品注册表 mission：管理SKU状态、库存占用和退出策略
- Sage PRD mission：管理 SKU 状态、库龄占用、清仓与退出策略包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-017-01` 库存分层 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-ORLA-MultiWarehouse-Allocation-SolverVerified`〔direct/E1/方法〕—多仓库存配置直接支持库存分层<br>`Skill-SabreAgent-DesignTime-Inventory-Control`〔partial/E1/方法〕—设计期库存控制支持分层策略 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-017-02` 生命周期分析 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Markdown-Perishable-Exit-Strategy`〔direct/E1/方法〕—易逝品清仓降价直接对应生命周期退出<br>`Skill-Stocktake-Knowing-Doing-Inventory-Audit`〔eval/E1/方法+监督〕—知行差距审计可评估生命周期管理 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-017-03` 调拨清货建议 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Markdown-Perishable-Exit-Strategy`〔direct/E1/方法〕—清仓降价直接支持清货建议<br>`Skill-ORLA-MultiWarehouse-Allocation-SolverVerified`〔direct/E1/方法〕—多仓配置直接支持调拨<br>`Skill-OfflineRL-Feasibility-Audit-SupplyOps`〔eval/E1/方法+监督〕—审计历史日志是否足以训练自动决策 | 补商业边界或本地复现后进入评测设计。 |

### AGT-018｜质守｜生产协同与质量控制

- plane/group：PLN-OPS 业务运营
- paper2skills mission：推动生产质量、客诉与根因改进闭环
- 产品注册表 mission：推动生产质量、客诉与根因改进闭环
- Sage PRD mission：主责 BVS-07 质量事件；闭环生产质检、不良率监控与 8D 根因整改
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-018-01` 质量分析 | partial | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-AutoIAD-Manager-Driven-Quality-Agent`〔direct/E2/方法〕—经理驱动质量智能体直接对应质量分析<br>`Skill-DMAIC-Plan-Judge-Industrial-Anomaly-Detection`〔direct/E1/方法〕—DMAIC 异常检测直接对应质量分析<br>`Skill-MODERN-QualityMonitoring-SmartManufacturing`〔direct/E1/方法〕—智能制造质量监控直接对应 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-018-02` 生产异常协调 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-Manufacturing-Tool-Orchestration-Reliability-Harness`〔partial/E2/评测+编排+工具/知识〕—工具编排可靠性支持异常协调<br>`Skill-DMAIC-Plan-Judge-Industrial-Anomaly-Detection`〔partial/E1/方法〕—异常检测可进入协调流程 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-018-03` 纠正预防措施 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Manufacturing-Causal-Diagnostic-Copilot`〔direct/E1/方法〕—因果诊断副驾直接对应根因与纠正预防<br>`Skill-Pharma-Quality-VLM-Consensus-Gate`〔eval/E2/方法+监督〕—质量视觉共识门可验收纠正措施 | 补商业边界或本地复现后进入评测设计。 |

### AGT-019｜通途｜跨境物流与关务

- plane/group：PLN-OPS 业务运营
- paper2skills mission：降低运输和通关不确定性对供给的影响
- 产品注册表 mission：降低运输和通关不确定性对供给的影响
- Sage PRD mission：统筹头程海空铁、清关合规与运价时效方案，降供给不确定性
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-019-01` 物流方案 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-CrossBorderFC-DoublyRobust-Selection`〔direct/E1/方法〕—跨境履约中心选址直接支持物流方案<br>`Skill-FreightSupplier-Staged-Nearshoring-Selection`〔direct/E1/方法〕—货运供应商分阶段选择直接支持物流方案<br>`Skill-BinDimensioning-Fulfillment-Packaging`〔partial/E1/方法〕—履约箱型规格支持物流方案包装约束<br>`Skill-DeliveryPromise-Patience-Value-Tradeoff`〔partial/E1/方法〕—配送承诺成本权衡支持方案设计<br>另有 1 条候选，见 JSON。 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-019-02` 关务资料检查 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-HSCode-TrieHierarchy-SLM-Prediction`〔direct/E1/方法〕—HS 归类层级预测直接对应关务资料检查 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-019-03` 到货异常追踪 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-SupChain-Disruption-EarlyWarning-MinimalShare`〔direct/E1/方法〕—供应链中断早期预警直接对应异常追踪<br>`Skill-MANGOArena-Disrupted-Chain-Agent-Eval`〔eval/E1/评测〕—中断供应链评测可验收异常追踪<br>`Skill-DriverMisconduct-LastMile-Productivity`〔partial/E1/方法〕—末端配送不端行为证据支持异常识别 | 补商业边界或本地复现后进入评测设计。 |

### AGT-020｜行舟｜仓储履约与退货处置

- plane/group：PLN-OPS 业务运营
- paper2skills mission：协调出库交付退货与库存状态
- 产品注册表 mission：协调出库交付退货与库存状态
- Sage PRD mission：协调 FBA/3PL 出库、补发防重、退货质检与不可售损耗回账
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-020-01` 履约异常 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-FraudBench-Refund-Evidence-Fake-Detection`〔eval/E1/评测〕—伪造退货凭证检测是履约/退货风险验收<br>`Skill-SupChain-SOP-Orchestration-Fidelity-Gate`〔partial/E1/方法+监督+编排〕—供应链 SOP 编排保真度支持履约异常控制 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-020-02` 退货分流 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-FraudBench-Refund-Evidence-Fake-Detection`〔direct/E1/评测〕—退货凭证真假检测直接支持退货分流<br>`Skill-PhoneValueBench-Recommerce-Inspection`〔eval/E1/评测〕—退货再售质检评分可验收分流 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-020-03` 仓储协作 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Eluna-Warehouse-SOP-DAG-Distillation`〔direct/E1/方法〕—仓储 SOP DAG 直接对应仓储协作<br>`Skill-JointPicking-OrderBatching-Picking-Heuristics`〔direct/E1/方法〕—拣选四联优化直接支持仓储协作<br>`Skill-RMFS-OrderRack-Joint-Optimization`〔direct/E1/方法〕—订单分配与货架联合优化支持仓储协作<br>`Skill-SorterBandits-Warehouse-Realtime-Optimization`〔direct/E1/方法〕—分拣机实时优化直接支持仓储协作 | 补商业边界或本地复现后进入评测设计。 |

### AGT-021｜北辰｜Amazon业务经营

- plane/group：PLN-OPS 业务运营
- paper2skills mission：对指定Amazon经营范围的增长方案负责
- 产品注册表 mission：对指定Amazon经营范围的增长方案负责
- Sage PRD mission：主责 Amazon BVS-01；统筹站点增长、投放、价格与 FBA 联合行动包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-021-01` 渠道经营分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-InsightAgents-Seller-Ops-Granularity`〔direct/E1/方法〕—卖家洞察按粒度分解直接支持经营分析<br>`Skill-Amazon-Channel-Unit-Economics-Diagnostic`〔direct/E0/方法〕—Amazon 单位经济诊断直接对应渠道经营分析<br>`Skill-CatalogAgent-Catalog-Attribute-SelfLearning`〔partial/E1/方法〕—目录属性自学习支持渠道商品质量分析；117:direct/supporting<br>`Skill-Amazon-Catalog-Action-Portfolio-Review`〔partial/E0/方法〕—目录行动组合复盘包含渠道诊断 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-021-02` 行动组合 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Amazon-Catalog-Action-Portfolio-Review`〔direct/E0/方法〕—目录行动组合复盘直接对应行动组合<br>`Skill-Amazon-Channel-Action-Portfolio-Review`〔direct/E0/方法〕—渠道行动组合复盘直接对应行动组合<br>`Skill-PFN-OffPolicy-Evaluation-InContext`〔eval/E1/评测+监督〕—离线策略评估可评估行动组合<br>`Skill-ExperimentIncentive-Alignment-AB`〔partial/E1/方法〕—实验激励对齐支持行动组合设计 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-021-03` 经营复盘 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-ECommerce-Yearlong-Operation-Harness`〔eval/E2/评测〕—全年经营仿真支持复盘验证<br>`Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`〔eval/E1/评测〕—跨境店铺长周期竞技场评测经营复盘<br>`Skill-MerchantBench-Longterm-Coherence-Eval`〔eval/E1/评测〕—商家长程经营连贯性评测复盘能力 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-022｜觅位｜Amazon商品与搜索运营

- plane/group：PLN-OPS 业务运营
- paper2skills mission：提高商品信息质量和合规可发现性
- 产品注册表 mission：提高商品信息质量和合规可发现性
- Sage PRD mission：优化 Listing、SEO 词库、A+ 与类目节点，保障合规可发现性
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-022-01` 商品诊断 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Globe-Listing-Behavior-Handbook-Evolution`〔direct/E1/方法〕—字段级 listing 行为手册直接支持商品诊断<br>`Skill-RelevanceAdjudicate-Verifier-MultiAgent`〔eval/E1/方法〕—相关性裁决可验收商品诊断<br>`Skill-HonestyMechanism-Marketplace-Agent-Reputation`〔partial/E2/方法〕—listing 诚实声誉机制支持商品诊断风险识别 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-022-02` 搜索意图分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-OneQuery-Multilingual-SeqToStructure`〔direct/E1/方法〕—多语电商查询理解直接对应搜索意图分析<br>`Skill-QPP-DistributionShape-RetrievalQuality`〔eval/E1/评测〕—查询性能预测可评估搜索质量<br>`Skill-RerankingDepth-Optimal-Efficiency`〔partial/E1/方法〕—重排深度优化支持搜索分析 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-022-03` Listing优化 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-SAMD2Q-Listing-Search-Demand-Alignment`〔direct/E1/方法〕—标题与搜索需求对齐直接对应 Listing 优化<br>`Skill-EGEO-Generative-Engine-Visibility-Testbed`〔eval/E1/评测〕—生成引擎可见性测试台验收优化；117:direct<br>`Skill-GCAST-Governed-Continual-SelfTraining`〔partial/E1/方法〕—受治理持续自训练支持 listing 优化边界<br>`Skill-GEO-Manipulation-Persuasion-Defense`〔partial/E1/方法〕—GEO 操纵防御约束优化边界<br>另有 1 条候选，见 JSON。 | 补商业边界或本地复现后进入评测设计。 |

### AGT-023｜自航｜独立站经营与转化

- plane/group：PLN-OPS 业务运营
- paper2skills mission：改善品牌独立站的购买闭环与经营结果
- 产品注册表 mission：改善品牌独立站的购买闭环与经营结果
- Sage PRD mission：主责 Shopify BVS-01；优化建站陈列、结账漏斗、风控拒付与转化
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-023-01` 漏斗诊断 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-SimGym-Traffic-Grounded-Offline-AB`〔eval/E1/评测〕—流量接地离线实验可评测漏斗<br>`Skill-TwinStore-Synthetic-Consumer-Platform`〔eval/E1/方法〕—合成店铺反事实可诊断漏斗假设 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-023-02` 站点运营 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-MerchantBench-Longterm-Coherence-Eval`〔eval/E1/评测〕—商家长程连贯性可评测站点运营 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-023-03` 转化优化 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-SimGym-Traffic-Grounded-Offline-AB`〔eval/E1/评测〕—离线 A/B 可评测转化策略<br>`Skill-VISTA-Interactive-User-Simulation-Toolkit`〔eval/E1/方法+评测+工具/知识〕—用户仿真工具包可验收转化假设 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-024｜拓域｜其他平台与新市场经营

- plane/group：PLN-OPS 业务运营
- paper2skills mission：验证其余渠道和潜力市场的增长路径
- 产品注册表 mission：验证其余渠道和潜力市场的增长路径
- Sage PRD mission：主责 BVS-04；评估 TikTok/新兴平台与新市场路径，统筹冷启动上架
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-024-01` 渠道研究 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`〔eval/E1/评测〕—跨境店铺竞技场可评测渠道路径<br>`Skill-MAS4BE-B2B-Ecosystem-Sandbox`〔eval/E1/方法〕—B2B 生态沙盒可做渠道研究 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-024-02` 市场进入 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`〔eval/E1/评测〕—长周期经营评测可验证市场进入<br>`Skill-A2B-SharedRecords-Commitment-Design`〔partial/E1/方法+编排〕—共享记录与承诺协议支持跨组织进入协作 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-024-03` 平台运营 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`〔eval/E1/评测〕—跨境店铺竞技场评测平台运营<br>`Skill-StoreBench-LiveCommerce-Operator-Eval`〔eval/E1/评测〕—活 commerce 环境评测平台运营 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-025｜联商｜零售渠道与B2B拓展

- plane/group：PLN-OPS 业务运营
- paper2skills mission：协调经销零售与B2B机会和交付
- 产品注册表 mission：协调经销零售与B2B机会和交付
- Sage PRD mission：推进线下经销、商超与 B2B 合作方案、价盘协调与履约对账
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-025-01` 线索评估 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-B2B-Multisession-Sales-Strategy-Evolution`〔direct/E1/方法〕—B2B 多会话策略进化支持线索评估<br>`Skill-Javo-SalesAgent-Wild-Field-Evidence`〔eval/E1/方法+评测〕—销售实地证据可评估线索质量 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-025-02` 渠道方案 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-B2B-Quote-Confidence-Gated-Delegation`〔partial/E2/方法+监督〕—报价置信门控支持渠道方案，不覆盖渠道设计 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-025-03` 商务交付协调 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-B2B-Quote-Confidence-Gated-Delegation`〔direct/E2/方法+监督〕—报价委派门控直接支持商务交付协调<br>`Skill-Sales-Rule-to-Action-Compliance-Gap-Gate`〔direct/E1/方法+监督〕—销售规则到行动合规差距支持交付协调 | 补商业边界或本地复现后进入评测设计。 |

### AGT-026｜衡价｜定价促销与商品组合

- plane/group：PLN-OPS 业务运营
- paper2skills mission：在供给和经营边界内设计价格与组合
- 产品注册表 mission：在供给和经营边界内设计价格与组合
- Sage PRD mission：在供给与利润底线内设计售价、组合装与大促折扣叠加方案
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-026-01` 价格敏感性 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-AIGP-LongTerm-Value-Pricing-Alignment`〔direct/E1/方法〕—长期价值对齐定价直接支持价格敏感性<br>`Skill-CausalPricingGov-ActWaitExperiment`〔direct/E1/方法〕—定价三态决策直接支持价格敏感性判断<br>`Skill-Auction-Pricing-Competence-Benchmark`〔eval/E1/评测〕—动态拍卖定价基准可评测能力<br>`Skill-EPMRL-Product-Mapping-Price-Monitoring`〔partial/E1/方法〕—跨渠道同款价格监控支持价格敏感性判断 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-026-02` 促销规划 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-CausalPricingGov-ActWaitExperiment`〔direct/E1/方法〕—行动/等待/实验门直接支持促销规划<br>`Skill-Joint-Pricing-Advertising-Sequential-LLM`〔direct/E1/方法〕—定价与广告序贯联合决策支持促销规划<br>`Skill-ReturnCostSharing-Policy-Advertising`〔partial/E1/方法+监督〕—退货成本分担改变广告价值，需纳入促销边界 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-026-03` 组合设计 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-AssortmentControl-MixedLastMile-Pricing`〔direct/E1/方法〕—配送组合控制与定价联动直接支持组合设计<br>`Skill-BasketCompletion-Product-Interaction`〔direct/E1/方法〕—互补替代情境判断直接支持组合设计<br>`Skill-SellerCompetition-Commission-Ranking-Pricing`〔partial/E1/方法〕—佣金竞价下定价与排名博弈支持组合边界 | 补商业边界或本地复现后进入评测设计。 |

### AGT-027｜守店｜店铺账号健康与规则

- plane/group：PLN-OPS 业务运营
- paper2skills mission：监测账号经营状态并推动规则问题解决
- 产品注册表 mission：监测账号经营状态并推动规则问题解决
- Sage PRD mission：监测账号绩效、政策变更、违规申诉，协责 BVS-07 账号重大事件
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-027-01` 账号诊断 | partial | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-C2C-Marketplace-Delegation-Safety-Eval`〔eval/E2/评测〕—市场委托安全失败类型可支持账号诊断 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-027-02` 规则监测 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-Merchant-Listing-Honesty-Reputation-Penalty`〔partial/E2/方法〕—listing 诚实声誉惩罚支持规则风险识别<br>`Skill-Sales-Rule-to-Action-Compliance-Gap-Gate`〔partial/E1/方法+监督〕—销售规则合规差距支持规则监测 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-027-03` 申诉材料准备 | partial | **GAP**<br>未定位到可信候选 | 未定位到可信候选。 | 列入能力缺口；不得用相邻 Skill 填充。 |

### AGT-028｜译境｜本地化与市场适配

- plane/group：PLN-OPS 业务运营
- paper2skills mission：保持不同市场语言内容和承诺一致
- 产品注册表 mission：保持不同市场语言内容和承诺一致
- Sage PRD mission：保障多市场语言、文化、计量与宣称承诺前后一致
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-028-01` 本地化 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-StructurePreserving-DocTranslation-Pipeline`〔direct/E1/方法+工具/知识〕—结构保持文档翻译直接对应本地化<br>`Skill-Multilingual-Terminology-Context-Guard`〔direct/E0/方法〕—多语术语与语境门控直接支持本地化；117:supporting | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-028-02` 市场语境审查 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Cultural-Taboo-Regulatory-Context-Screening`〔direct/E0/方法〕—文化禁忌与监管语境筛查直接对应市场语境审查<br>`Skill-MultilingualABSA-ZeroShot-Prompting`〔eval/E1/方法〕—多语情感分析结果可审查语境反应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-028-03` 术语治理 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Cross-Market-Terminology-Localization-Governance`〔direct/E0/方法〕—跨市场术语本地化治理直接对应；117:direct<br>`Skill-Multilingual-Terminology-Context-Guard`〔direct/E0/方法〕—多语术语治理直接对应；117:supporting | 先补论文证据链；未补前不得写成能力。 |

### AGT-029｜立言｜品牌战略与传播

- plane/group：PLN-OPS 业务运营
- paper2skills mission：保持Momcozy定位与市场传播一致
- 产品注册表 mission：保持目标出海品牌定位与市场传播一致
- Sage PRD mission：主责 BVS-09；维护品牌理想、定位资产、公关传播与双层 KPI 复盘
- 身份版本备注：mission：p2s≠产品注册表；品牌特例需裁定。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-029-01` 品牌定位 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-BrandEval-Crisis-Communication-Dual-Track`〔partial/E1/评测〕—危机传播评估可检验定位一致性，不生成定位；117:supporting | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-029-02` 传播规划 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-BrandEval-Crisis-Communication-Dual-Track`〔eval/E1/评测〕—危机传播双轨评估直接支持传播规划；117:supporting<br>`Skill-AICrawlerAccess-GEO-RobotsStrategy`〔partial/E1/方法〕—AI 搜索准入影响品牌传播可见性；117:direct | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-029-03` 品牌反馈 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-BrandEval-Crisis-Communication-Dual-Track`〔eval/E1/评测〕—传播双轨评估可作为品牌反馈机制；117:supporting<br>`Skill-GEO-Manipulation-Persuasion-Defense`〔partial/E1/方法〕—生成引擎操纵风险是品牌反馈风险信号 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-030｜叙事｜内容与创意策划

- plane/group：PLN-OPS 业务运营
- paper2skills mission：将需求与产品事实转成可测试内容
- 产品注册表 mission：将需求与产品事实转成可测试内容
- Sage PRD mission：将产品证据与需求洞察转为可测试的社媒、站内与邮件创意方案
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-030-01` 内容策划 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-MarketingBench-BrandVoice-Remediation-Eval`〔eval/E1/评测〕—营销内容修复力评估可验收内容策划；117:direct<br>`Skill-CrisisBench-Strategic-Ambiguity-Reputation`〔context/E1/评测〕—危机声誉仿真提供内容风险场景；117:supporting | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-030-02` 创意简报 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-MarketingBench-BrandVoice-Remediation-Eval`〔eval/E1/评测〕—品牌声音修复评估可验收创意简报；117:direct | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-030-03` 内容实验 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-CrisisBench-Strategic-Ambiguity-Reputation`〔eval/E1/评测〕—战略模糊与声誉评估可用于内容实验；117:supporting<br>`Skill-MarketingBench-BrandVoice-Remediation-Eval`〔eval/E1/评测〕—修复力评估可用于内容实验；117:direct | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-031｜绘影｜视觉视频与素材生产

- plane/group：PLN-OPS 业务运营
- paper2skills mission：高效生产符合品牌与渠道要求的素材
- 产品注册表 mission：高效生产符合品牌与渠道要求的素材
- Sage PRD mission：产出符合品牌规范与渠道标准的图片、短视频分镜与广告素材包
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-031-01` 视觉简报 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Visual-Brief-Asset-Version-Control`〔direct/E0/方法〕—视觉简报规范与版本追溯概念直接对应<br>`Skill-Visual-Creative-Brief-Scene-Specification`〔direct/E0/方法〕—视觉创意简报与场景规格概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-031-02` 视频制作协作 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-EndtoEnd-Agentic-Ad-Production-Consistency`〔direct/E1/方法〕—端到端广告视频生产直接对应；117:direct<br>`Skill-Video-Production-Collaboration-Shot-Compliance`〔direct/E0/方法+监督〕—视频制作协作与镜头合规概念直接对应<br>`Skill-Reward-Guided-Agentic-Ad-Video-Generation`〔partial/E1/方法〕—奖励引导视频生成支持制作协作 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-031-03` 素材版本管理 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Visual-Brief-Asset-Version-Control`〔direct/E0/方法〕—素材版本追溯概念直接对应<br>`Skill-Creative-Gene-Experience-Memory-Ad-Video`〔partial/E1/方法+工具/知识〕—创意基因经验记忆支持素材复用 | 先补论文证据链；未补前不得写成能力。 |

### AGT-032｜点火｜效果广告投放

- plane/group：PLN-OPS 业务运营
- paper2skills mission：将广告预算转成可解释的业务增长
- 产品注册表 mission：将广告预算转成可解释的业务增长
- Sage PRD mission：结合库存、价格与真实增量做投放诊断、预算分配与广告实验
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-032-01` 投放诊断 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Cannibalization-Corrected-Attribution-Calibration`〔direct/E1/方法〕—食人修正归因直接支持投放诊断<br>`Skill-Ad-Analytics-Trajectory-Aware-Eval`〔eval/E1/评测〕—轨迹感知广告分析评估投放诊断能力<br>`Skill-MMM-Experimental-Benchmark-Spec-Selection`〔partial/E1/评测〕—MMM 规范选型支持投放诊断 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-032-02` 预算分配 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-FirstPriceBidding-BudgetRoS-OnlineLearning`〔direct/E1/方法〕—预算与 RoS 双约束出价直接对应预算分配<br>`Skill-FlexibleBudget-Adwords-Pacing`〔direct/E1/方法〕—日预算弹性 pacing 直接对应预算分配<br>`Skill-Coevolutionary-Multiagent-Ad-Delivery`〔partial/E1/方法〕—共进化广告投放系统支持预算分配机制<br>`Skill-MediaTrading-Censored-Auction-Control`〔partial/E1/方法〕—审查价格下媒体采买支持预算控制 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-032-03` 广告实验 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Cannibalization-Corrected-Attribution-Calibration`〔direct/E1/方法〕—实验校准的归因修正支持广告实验<br>`Skill-GeoExperiment-Structural-MMM-Calibration`〔direct/E1/方法〕—geo 实验结构校准直接支持广告实验<br>`Skill-MMM-Experimental-Benchmark-Spec-Selection`〔direct/E1/评测〕—实验基准对齐的 MMM 选型支持广告实验 | 补商业边界或本地复现后进入评测设计。 |

### AGT-033｜结伴｜达人与联盟合作

- plane/group：PLN-OPS 业务运营
- paper2skills mission：把合作触达转为可追踪的品牌和销售结果
- 产品注册表 mission：把合作触达转为可追踪的品牌和销售结果
- Sage PRD mission：统筹红人建联、寄样、TikTok 达人分销与合作归因复盘
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-033-01` 达人筛选 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-KOL-Cascade-Search-Cost-Aware-Matching`〔direct/E1/方法〕—KOL 三级级联匹配直接对应达人筛选；117:direct/supporting | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-033-02` 联盟运营 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Platform-Policy-DigitalTwin-Simulation`〔direct/E1/方法+评测+监督〕—达人激励政策仿真直接支持联盟运营；117:supporting<br>`Skill-HierarchicalGTV-Container-Item-Measurement`〔partial/E1/方法+评测〕—直播间 GTV 粒度测量支持运营判断 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-033-03` 合作复盘 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-HierarchicalGTV-Container-Item-Measurement`〔direct/E1/方法+评测〕—GTV 粒度测量直接支持合作复盘<br>`Skill-GPUB-Livestream-Product-Grounding`〔eval/E1/方法〕—直播商品理解评测支持内容/商品复盘；117:direct | 补商业边界或本地复现后进入评测设计。 |

### AGT-034｜续缘｜CRM留存与复购

- plane/group：PLN-OPS 业务运营
- paper2skills mission：围绕用户阶段提升有价值的复购
- 产品注册表 mission：围绕用户阶段提升有价值的复购
- Sage PRD mission：主责 BVS-05；设计用户分层、流失预警、会员订阅与生命周期触达
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-034-01` 分群 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Agentic-CRM-Longitudinal-RCT-Curation`〔direct/E1/方法〕—CRM 策展到自治路径支持用户分群<br>`Skill-RepurchaseRationale-Evidence-NextBasket`〔partial/E1/方法〕—复购理由证据支持分群解释 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-034-02` 生命周期触达 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Agentic-Messaging-Retention-Effect-Measure`〔direct/E1/方法+评测〕—代理化消息留存效应测量直接支持生命周期触达<br>`Skill-CRMAgent-MultiAgent-Message-Template`〔direct/E1/方法〕—CRM 消息模板生成直接支持生命周期触达 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-034-03` 复购实验 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Agentic-Messaging-Retention-Effect-Measure`〔direct/E1/方法+评测〕—留存效应测量直接支持复购实验<br>`Skill-RetentionFocused-Recommendation-FieldExp`〔direct/E1/方法〕—留存导向推荐在线实验直接支持复购实验 | 补商业边界或本地复现后进入评测设计。 |

### AGT-035｜试真｜增长实验与增量评估

- plane/group：PLN-OPS 业务运营
- paper2skills mission：区分真实增量、归因偏差与偶然波动
- 产品注册表 mission：区分真实增量、归因偏差与偶然波动
- Sage PRD mission：设计对照实验、检验归因偏差，诚实标注真实增量或「无法归因」
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-035-01` 实验设计 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-GeoExperiment-Structural-MMM-Calibration`〔direct/E1/方法〕—geo 实验结构校准直接支持实验设计<br>`Skill-MMM-Experimental-Benchmark-Spec-Selection`〔direct/E1/评测〕—实验基准对齐 MMM 选型直接支持设计 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-035-02` 增量分析 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-Cannibalization-Corrected-Attribution-Calibration`〔direct/E1/方法〕—食人修正归因直接对应增量分析<br>`Skill-GeoExperiment-Structural-MMM-Calibration`〔direct/E1/方法〕—geo 结构估计支持增量分析 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-035-03` 因果局限审查 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-MMM-Experimental-Benchmark-Spec-Selection`〔direct/E1/评测〕—MMM 规范选型直接支持因果局限审查<br>`Skill-Cannibalization-Corrected-Attribution-Calibration`〔partial/E1/方法〕—食人修正揭示归因偏差边界 | 补商业边界或本地复现后进入评测设计。 |

### AGT-036｜安心｜售前服务与购买指导

- plane/group：PLN-OPS 业务运营
- paper2skills mission：帮助客户理解产品适用场景并完成选择
- 产品注册表 mission：帮助客户理解产品适用场景并完成选择
- Sage PRD mission：基于真实产品规格解答选购疑问，引导合适方案（不越权承诺）
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-036-01` 产品问答 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-PreSales-Grounded-Product-QA-Compatibility`〔direct/E0/方法〕—售前产品问答兼容直接对应产品问答；117:direct<br>`Skill-Shopping-Reasoning-Rubric-Harness`〔eval/E2/评测〕—导购推理细则评估问答质量 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-036-02` 选购指导 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Session-Control-Shopping-Agent-State-Track`〔direct/E2/方法〕—会话状态控制导购支持选购指导<br>`Skill-PreSales-Need-Discovery-Guided-Selection`〔direct/E0/方法〕—需求发现引导选购直接对应选购指导；117:direct | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-036-03` 需求识别 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-PreSales-Need-Discovery-Guided-Selection`〔direct/E0/方法〕—需求发现直接对应需求识别；117:direct<br>`Skill-EComStage-TriPhase-Agent-Eval`〔eval/E1/评测〕—三阶段电商 agent 评测识别/规划/行动 | 先补论文证据链；未补前不得写成能力。 |

### AGT-037｜解忧｜售后客诉与服务补救

- plane/group：PLN-OPS 业务运营
- paper2skills mission：解决客户问题并使补救可追踪
- 产品注册表 mission：解决客户问题并使补救可追踪
- Sage PRD mission：处理退换货、差评与补救工单，标准额度内预授权、非标升级
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-037-01` 客诉分诊 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-AlibabaCS-GenAI-FieldExperiment-Aftersales`〔eval/E1/方法〕—售后助手实地证据可评估分诊价值<br>`Skill-Complaint-Handling-Information-Asymmetry-Harness`〔eval/E1/评测〕—客诉信息不对称仿真支持客诉分诊 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-037-02` 售后处理 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-AlibabaCS-GenAI-FieldExperiment-Aftersales`〔direct/E1/方法〕—生成式 AI 售后助手直接支持售后处理<br>`Skill-CSHallucination-MultiAgent-Mitigation`〔direct/E1/方法〕—客服幻觉抑制直接约束售后处理<br>`Skill-Multilingual-ToolUse-Decay-Launch-Gate`〔eval/E1/方法+监督+工具/知识〕—多语客服工具使用衰减门禁评估售后处理 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-037-03` 服务补救 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Complaint-Handling-Information-Asymmetry-Harness`〔eval/E1/评测〕—客诉处理仿真直接支持补救设计<br>`Skill-Dispute-MultiJuror-Deliberation-Verdict`〔eval/E1/方法〕—多陪审团裁决可评估补救方案 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-038｜回声｜体验洞察与质量反馈

- plane/group：PLN-OPS 业务运营
- paper2skills mission：把售后体验转为产品与经营改进证据
- 产品注册表 mission：把售后体验转为产品与经营改进证据
- Sage PRD mission：将退货/差评/客诉聚类为结构化产品改良与质量预警证据
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-038-01` 客诉聚类 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-EmergingTopics-ServiceFeedback-Detection`〔direct/E1/方法〕—服务反馈新兴主题探测支持客诉聚类；117:direct<br>`Skill-Complaint-Clustering-Quality-Feedback-Loop`〔direct/E0/方法〕—客诉聚类质量反馈闭环概念直接对应<br>`Skill-ACER-Multimodal-ABSA-Evidence-Reasoning`〔partial/E1/方法〕—多模态方面级证据推理支持客诉聚类 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-038-02` 体验分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-VOC-Context-Graph-Analysis`〔direct/E1/方法+工具/知识〕—客户上下文图谱反馈分析直接对应<br>`Skill-VOCNeeds-LLM-Extraction-Transform`〔direct/E1/方法〕—客户需求抽取直接支持体验分析<br>`Skill-FeedbackInstability-RunToRun-Measurement`〔eval/E1/方法+评测〕—运行间不稳定性测量约束体验分析可信度 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-038-03` 改进验证 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Post-Fix-Experience-Retest-Verifier`〔direct/E0/方法〕—改进后同口径复测概念直接对应<br>`Skill-Pharma-Quality-VLM-Consensus-Gate`〔eval/E2/方法+监督〕—质量共识门可借鉴为改进验证机制 | 先补论文证据链；未补前不得写成能力。 |

### AGT-039｜同行｜用户教育与会员社区

- plane/group：PLN-OPS 业务运营
- paper2skills mission：在用户真实阶段提供可靠使用支持
- 产品注册表 mission：在用户真实阶段提供可靠使用支持
- Sage PRD mission：提供使用指南、社群答疑与会员生命周期陪伴，降退货提复购
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-039-01` 使用教育 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Stage-Aware-Parenting-Education-Loop`〔direct/E0/方法〕—月龄阶段用户教育闭环概念直接对应<br>`Skill-Postpartum-SenseMaking-AI-Care`〔partial/E1/方法〕—产后意义建构研究支持教育内容设计 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-039-02` 会员活动 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Tiered-Member-Campaign-Lifecycle-Activation`〔direct/E0/方法〕—分层会员活动生命周期激活直接对应会员活动<br>`Skill-ExitVoice-Community-Governance-Reddit`〔eval/E1/方法〕—社区退出/发声研究可评估社区治理 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-AGT-039-03` 用户反馈 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Member-Community-Feedback-CoCreation-Loop`〔direct/E0/方法〕—会员社区反馈共创闭环直接对应用户反馈；117:supporting<br>`Skill-UGC-Community-Resonance-Social-CoT`〔eval/E1/方法〕—UGC 共鸣评估支持反馈分析 | 先补论文证据链；未补前不得写成能力。 |

### AGT-040｜清账｜GMV结算与会计对账

- plane/group：PLN-OPS 业务运营
- paper2skills mission：贯通订单支付退款结算与财务记录
- 产品注册表 mission：贯通订单支付退款结算与财务记录
- Sage PRD mission：贯通订单、支付、退款、平台佣金、广告费与财务入账，出具差异账
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-040-01` 渠道对账 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Financial-Evidence-Graph-Reconciliation-Trace`〔direct/E3/方法+工具/知识〕—财务证据图对账追溯直接对应渠道对账；117:supporting<br>`Skill-TwoLedger-Agentic-Cost-Reconciliation`〔direct/E1/方法〕—双账本交易粒度成本核算直接支持渠道对账；117:direct | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-040-02` 收入与费用核对 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Payment-Finality-Effect-Oracle-Gate`〔direct/E2/方法+监督〕—支付终局效果门支持收入确认核对<br>`Skill-TwoLedger-Agentic-Cost-Reconciliation`〔direct/E1/方法〕—交易粒度成本核算直接对应收入费用核对；117:direct<br>`Skill-Temporal-Financial-KG-Construction-Quality-Gate`〔partial/E3/方法+监督+工具/知识〕—时序财务 KG 支持费用关系核对 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-040-03` 差异追踪 | partial | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Financial-Evidence-Graph-Reconciliation-Trace`〔direct/E3/方法+工具/知识〕—证据图追溯直接对应差异追踪；117:supporting<br>`Skill-Hash-Chained-Source-Document-Audit-Trail`〔direct/E3/方法+监督〕—原始文档哈希链支持差异追踪 | 进入 Sage fixture 评测设计；仍不得授权执行。 |

### AGT-041｜守金｜经营财务与资金

- plane/group：PLN-MGT 经营管理
- paper2skills mission：使增长计划匹配现金和经营承受能力
- 产品注册表 mission：使增长计划匹配现金和经营承受能力
- Sage PRD mission：核算贡献利润、现金流与承受能力；出具经济性成立条件与资金约束
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-041-01` 资金预测 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-AccountingGT-SmallBiz-MultiKPI-Forecast`〔direct/E1/方法+工具/知识〕—小企业多 KPI 联合预测直接支持资金预测<br>`Skill-ECommerce-Yearlong-Operation-Harness`〔eval/E2/评测〕—全年经营仿真可评测资金预测 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-041-02` 经营预算 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-ECommerce-Yearlong-Operation-Harness`〔eval/E2/评测〕—全年经营仿真可评测预算策略 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-041-03` 经济性分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-TwoLedger-Agentic-Cost-Reconciliation`〔direct/E1/方法〕—成本核算直接支持经济性分析；117:direct<br>`Skill-B2B-Quote-Confidence-Gated-Delegation`〔partial/E2/方法+监督〕—报价置信门控支持单位经济性判断 | 补商业边界或本地复现后进入评测设计。 |

### AGT-042｜合账｜税务与跨境实体协作

- plane/group：PLN-CTL 独立控制
- paper2skills mission：提供不同市场和实体的税务资料与执行协调
- 产品注册表 mission：提供不同市场和实体的税务资料与执行协调
- Sage PRD mission：核对多市场 VAT/销售税、关税与跨境实体开票合规要求
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-042-01` 税务资料 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-InvoiceCategorise-SLM-Embedding-Geometry`〔direct/E1/方法〕—发票分类直接支持税务资料<br>`Skill-TaxCode-SLM-Structured-Prediction`〔direct/E1/方法〕—结构化税则编码直接支持税务资料<br>`Skill-VAT-Agent-Decomposition-Controlled-Sweep`〔eval/E1/方法〕—VAT 分解粒度对照实验评测资料处理 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-042-02` 实体口径核对 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-VAT-Agent-Decomposition-Controlled-Sweep`〔direct/E1/方法〕—跨境 VAT 判定支持实体口径核对<br>`Skill-FiscalFeedback-Compliance-TippingDynamics`〔partial/E1/方法+监督〕—财政反馈合规动力学支持口径风险判断 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-042-03` 申报协作 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-VATSplitPayment-Realtime-Compliance-Architecture`〔direct/E1/方法+监督〕—实时 VAT 分账合规架构支持申报协作<br>`Skill-Tax-Practice-Risk-Planning-Benchmark`〔eval/E1/评测〕—税务实务风险分层评估申报协作能力 | 补商业边界或本地复现后进入评测设计。 |

### AGT-043｜律衡｜法务与知识产权

- plane/group：PLN-CTL 独立控制
- paper2skills mission：识别合同权利与知识产权问题
- 产品注册表 mission：识别合同权利与知识产权问题
- Sage PRD mission：审查合同条款、专利/商标侵权风险、品牌保护与索赔权利依据
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-043-01` 合同审查支持 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-EULaw-Agent-Compliance-Architecture`〔partial/E1/方法+监督〕—EU AI Agent 合规架构支持合同/责任审查 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-043-02` 知识产权检索 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-PriorArtSearch-LLM-Benchmark-Eval`〔direct/E1/评测〕—在先技术检索直接对应知识产权检索<br>`Skill-Patent-Agent-Task-Suite-Benchmark`〔eval/E1/评测〕—专利任务套件评估检索/起草能力<br>`Skill-CrossLingualPatent-PCT-Drafting-Dataset`〔partial/E1/方法〕—跨语专利数据支持知识产权检索 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-043-03` 争议证据组织 | direct | **C参考**<br>只有部分/相邻能力证据 | `Skill-EULaw-Agent-Compliance-Architecture`〔partial/E1/方法+监督〕—合规架构支持争议证据责任链<br>`Skill-PatentClaim-Verbalization-Bottleneck`〔partial/E1/方法〕—专利权利要求生成瓶颈支持证据组织边界 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-044｜安界｜产品合规与隐私

- plane/group：PLN-CTL 独立控制
- paper2skills mission：把产品与市场准入要求嵌入设计和运营
- 产品注册表 mission：把产品与市场准入要求嵌入设计和运营
- Sage PRD mission：核验目标市场认证（FDA/CE/UKCA等）、医疗宣称红线与 GDPR/CCPA 隐私
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-044-01` 产品准入核对 | partial | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-EULaw-Agent-Compliance-Architecture`〔direct/E1/方法+监督〕—欧盟法 Agent 合规架构支持准入核对<br>`Skill-TERE4AI-AIAct-Requirements-Tailoring`〔direct/E1/方法〕—法规要求裁剪直接支持产品准入核对 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-044-02` 宣称审查 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-EULaw-Agent-Compliance-Architecture`〔partial/E1/方法+监督〕—合规架构支持宣称审查，未见母婴宣称专项<br>`Skill-TERE4AI-AIAct-Requirements-Tailoring`〔partial/E1/方法〕—法规要求裁剪支持宣称约束 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-044-03` 隐私需求分析 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-CTrace-Runtime-GDPR-Conformance`〔direct/E1/方法〕—运行时 GDPR 合规验证直接对应隐私需求分析<br>`Skill-TERE4AI-AIAct-Requirements-Tailoring`〔partial/E1/方法〕—法规裁剪支持隐私需求识别 | 补商业边界或本地复现后进入评测设计。 |

### AGT-045｜同尺｜业务口径与主数据

- plane/group：PLN-PLT 数据与Agent平台
- paper2skills mission：让业务对象和指标有统一来源与责任
- 产品注册表 mission：让业务对象和指标有统一来源与责任
- Sage PRD mission：维护权威指标口径字典、9 维绑定快照与 ASIN/SKU/店铺主数据映射
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-045-01` 指标契约 | partial | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop`〔direct/E3/方法+工具/知识〕—本体引导经营分析反馈支持指标契约；117:direct<br>`Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval`〔eval/E3/评测〕—共识敏感裁判可评估口径一致性判断 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-045-02` 账号商品映射 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-LLM-Native-Disambiguated-KB-Construction`〔direct/E3/方法+工具/知识〕—消歧知识库构建直接支持账号商品映射<br>`Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction`〔partial/E3/方法+工具/知识〕—本体知识图谱支持对象映射 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-045-03` 主数据治理 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction`〔direct/E3/方法+工具/知识〕—本体锚定 KG 直接支持主数据治理<br>`Skill-Ontology-Learning-Benchmark-Evaluation-Harness`〔eval/E3/评测+工具/知识〕—本体学习基准评估主数据治理能力 | 进入 Sage fixture 评测设计；仍不得授权执行。 |

### AGT-046｜清源｜数据工程与质量

- plane/group：PLN-PLT 数据与Agent平台
- paper2skills mission：持续提供满足场景需求的数据产品
- 产品注册表 mission：持续提供满足场景需求的数据产品
- Sage PRD mission：监控数据新鲜度、完整性、对账缺口，提供用途级证据充分性读数
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-046-01` 数据质量 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-LoRaWAN-DataQuality-Audit-Pipeline`〔direct/E1/方法+监督+工具/知识〕—长期数据质量审计直接对应数据质量<br>`Skill-ArrivalBench-Pipeline-Replay-Silent-Failure`〔eval/E1/评测+工具/知识〕—管道重放静默失败审计数据质量 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-046-02` 数据管道 | direct | **B候选**<br>有 direct 候选且有 claim/report；缺本地复现 | `Skill-ArrivalBench-Pipeline-Replay-Silent-Failure`〔direct/E1/评测+工具/知识〕—数据管道对抗重放直接对应数据管道 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-046-03` 溯源监测 | partial | **C参考**<br>只有部分/相邻能力证据 | `Skill-Temporal-Financial-KG-Construction-Quality-Gate`〔partial/E3/方法+监督+工具/知识〕—时序财务 KG 质量门支持溯源监测<br>`Skill-ArrivalBench-Pipeline-Replay-Silent-Failure`〔partial/E1/评测+工具/知识〕—重放审计支持溯源监测 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-047｜接桥｜系统集成与业务工具

- plane/group：PLN-PLT 数据与Agent平台
- paper2skills mission：将业务需求转成可复用且可控的执行能力
- 产品注册表 mission：将业务需求转成可复用且可控的执行能力
- Sage PRD mission：主责 BVS-06 / CVS-03；交付商业 MCP、幂等适配器与回执核验工具
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-047-01` 接口契约 | partial | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-CRM-Stateful-Execution-Contract-Bench`〔direct/E2/评测+编排〕—有状态执行合同直接对应接口契约<br>`Skill-Enterprise-Agent-Composite-EGI-Scorecard`〔eval/E2/评测〕—EGI 计分卡可评估契约完备性 | 补商业边界或本地复现后进入评测设计。 |
| `SKILL-AGT-047-02` 业务工具实现 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Enterprise-Corpus-Skill-Navigation-Compiler`〔direct/E3/方法+工具/知识〕—企业语料到 Skill 编译器直接对应<br>`Skill-ATAT-Trace-Driven-Toolset-Optimization`〔direct/E1/方法+工具/知识〕—轨迹驱动工具集优化直接对应业务工具实现<br>`Skill-BRIA-Branch-Inspect-Adopt-Tool-Library`〔direct/E1/方法+工具/知识〕—工具库分支探索与采纳直接对应 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-047-03` 集成验证 | direct | **B候选**<br>有 direct 候选且证据达到 E2；商业边界需补强 | `Skill-Manufacturing-Tool-Orchestration-Reliability-Harness`〔direct/E2/评测+编排+工具/知识〕—工具编排可靠性线束直接对应集成验证<br>`Skill-Agent-Goal-Shift-Recovery-Bench`〔eval/E2/评测〕—目标偏移恢复基准评估集成恢复<br>`Skill-RITE-Silent-ToolError-Resilience-Eval`〔eval/E1/评测+工具/知识〕—静默工具错误评估集成韧性<br>`Skill-SLATE-LongHorizon-ToolSelection-Benchmark`〔eval/E1/评测+工具/知识〕—长程工具选择基准评估集成能力 | 补商业边界或本地复现后进入评测设计。 |

### AGT-048｜积知｜知识技能与Playbook治理

- plane/group：PLN-PLT 数据与Agent平台
- paper2skills mission：把经验变成可复用可评估的岗位能力
- 产品注册表 mission：把经验变成可复用可评估的岗位能力
- Sage PRD mission：主责 CVS-02；推进 K0–K8 入库、四步经验晋级、Skill 盲测与行业版本评估
- 身份版本备注：mission：p2s=产品注册表；title：p2s《知识技能与Playbook治理》≠产品《知识技能与工作流治理》；治理对象扩展需裁定。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-048-01` 知识溯源 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Expert-Review-Knowledge-Expansion-RoA-Gate`〔direct/E3/方法+监督〕—专家审阅知识扩边门支持知识溯源<br>`Skill-Provenance-Preserving-Knowledge-Experiment-Loop`〔direct/E3/方法〕—溯源保持的知识—实验闭环直接对应知识溯源<br>`Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction`〔partial/E3/方法+工具/知识〕—本体 KG 支持知识结构化 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-048-02` 技能版本 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Context-Aware-Capability-Drift-Detection`〔direct/E3/方法〕—能力漂移检测直接支持技能版本治理<br>`Skill-Enterprise-Corpus-Skill-Navigation-Compiler`〔direct/E3/方法+工具/知识〕—语料到 Skill 编译器直接对应技能版本生产<br>`Skill-Experience-Candidate-Isolation-Quarantine-Workflow`〔direct/E3/方法+编排〕—经验候选隔离审查直接支持版本晋级<br>`Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration`〔direct/E3/方法+工具/知识〕—经验记忆复用迁移风险校准支持技能版本治理<br>另有 3 条候选，见 JSON。 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-048-03` Playbook评估 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Intervention-Value-Oversight-Routing`〔direct/E3/方法+监督+编排〕—干预价值监督路由支持 playbook 评估<br>`Skill-Verifier-Judgment-Transport-Provenance-Gate`〔direct/E3/方法+监督〕—验证器溯源修复门支持 playbook 评估<br>`Skill-Agent-Autonomy-Completion-Eligibility-Bench`〔eval/E3/评测〕—自治完成资格基准评估 playbook 可承接性<br>`Skill-Agent-Error-Recovery-Checkpoint-Harness`〔eval/E3/评测〕—错误恢复检查点评估 playbook 可靠性<br>另有 1 条候选，见 JSON。 | 进入 Sage fixture 评测设计；仍不得授权执行。 |

### AGT-049｜稳行｜Agent平台与可靠运行

- plane/group：PLN-PLT 数据与Agent平台
- paper2skills mission：保证任务状态可解释并能接管恢复
- 产品注册表 mission：保证任务状态可解释并能接管恢复
- Sage PRD mission：主责 CVS-04；管理 RoleReleaseBundle 七态门禁、观测告警、故障隔离与接管恢复
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-049-01` 运行监测 | direct | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Evidence-Certificate-Agent-Verifier-Pipeline`〔direct/E3/方法+工具/知识〕—证据证书验证流水线支持运行监测<br>`Skill-Intervention-Value-Oversight-Routing`〔direct/E3/方法+监督+编排〕—干预价值监督路由直接支持运行监测<br>`Skill-Agent-Autonomy-Completion-Eligibility-Bench`〔eval/E3/评测〕—自治资格基准评估运行完成能力 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-049-02` 容量管理 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Agent-Autonomy-Completion-Eligibility-Bench`〔eval/E3/评测〕—完成资格基准间接评估容量边界<br>`Skill-Enterprise-Transactional-Agent-Reliability-Gym`〔eval/E3/评测〕—事务可靠性测试场可压测容量边界 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-AGT-049-03` 失败恢复 | direct | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Agent-Error-Recovery-Checkpoint-Harness`〔eval/E3/评测〕—错误恢复检查点评估失败恢复<br>`Skill-Enterprise-Transactional-Agent-Reliability-Gym`〔eval/E3/评测〕—事务完整性测试场评估失败恢复<br>`Skill-Machine-Checked-Agent-Memory-Integrity-Gate`〔partial/E3/方法+监督+工具/知识〕—记忆完整性门是恢复前预防控制，不是恢复执行<br>`Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate`〔partial/E3/方法+监督〕—证据过期时弃权是预防控制，不是恢复执行<br>另有 1 条候选，见 JSON。 | 只作评测、场景或协作参考；另找方法候选。 |

### AGT-050｜门卫｜信息安全与权限

- plane/group：PLN-CTL 独立控制
- paper2skills mission：维护岗位任务账号与工具之间的真实访问边界
- 产品注册表 mission：维护岗位任务账号与工具之间的真实访问边界
- Sage PRD mission：审计能力登记准入、双轨委托边界、最小权限、凭据隔离与平行入口检测
- 身份版本备注：mission：p2s=产品注册表。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-AGT-050-01` 访问控制 | partial | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Agent-Tool-Scope-Policy-Decision-Gate`〔direct/E3/方法+监督+工具/知识〕—工具权限范围策略门直接对应访问控制<br>`Skill-Least-Privilege-Action-Authorization-Gate`〔direct/E0/方法+监督〕—最小权限动作授权概念直接对应 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-050-02` 授权审查 | partial | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Agent-Open-Privilege-Exposure-Audit`〔direct/E3/方法+监督〕—开放权限暴露审计直接对应授权审查<br>`Skill-Agent-Tool-Scope-Policy-Decision-Gate`〔direct/E3/方法+监督+工具/知识〕—工具权限策略门支持授权审查 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-AGT-050-03` 安全事件处理 | direct | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Security-Incident-Containment-Credential-Revoke`〔direct/E0/方法+监督〕—安全事件 containment 与凭据撤销概念直接对应<br>`Skill-Machine-Checked-Agent-Memory-Integrity-Gate`〔partial/E3/方法+监督+工具/知识〕—记忆完整性门支持事件后可信恢复 | 先补论文证据链；未补前不得写成能力。 |

### MGT-001｜天時｜首席执行官

- plane/group：MGT 管理决策权平面
- paper2skills mission：在已批准的企业约束内，把全局目标转为跨域取舍、优先级排序和资源再分配
- 产品注册表 mission：在已批准的企业约束内，把全局目标转为跨域取舍、优先级排序和资源再分配
- Sage PRD mission：全局组合：在企业已批准约束内将全局目标转为跨域取舍、优先级排序与资源再分配
- 身份版本备注：mission：p2s=产品注册表；title：p2s《首席执行官》≠产品《首席执行官 CEO》。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-MGT-001-01` 全局组合排序 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Global-Portfolio-Ranking-Resource-Reallocation`〔direct/E0/方法〕—全局组合排序与资源再分配概念直接对应<br>`Skill-Strategic-Stop-And-Reallocation-Gate`〔direct/E0/方法+监督〕—战略停止与再分配门支持组合排序 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-001-02` 跨域资源再分配 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Global-Portfolio-Ranking-Resource-Reallocation`〔direct/E0/方法〕—资源再分配概念直接对应<br>`Skill-Strategic-Stop-And-Reallocation-Gate`〔direct/E0/方法+监督〕—停止后资源再分配门直接支持 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-001-03` 战略停止评估 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Strategic-Stop-And-Reallocation-Gate`〔direct/E0/方法+监督〕—战略停止门概念直接对应<br>`Skill-Strategic-Stop-Kill-Decision-Criteria`〔direct/E0/方法〕—战略停止 kill 决策标准概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-001-04` 自涉争议识别与回避 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Executive-Self-Dealing-Recusal-Screening`〔direct/E0/方法+监督〕—高管自涉回避筛查概念直接对应 | 先补论文证据链；未补前不得写成能力。 |

### MGT-002｜地利｜首席增长官

- plane/group：MGT 管理决策权平面
- paper2skills mission：把需求侧的经营结果做成可归因的组合，让每一份流量、内容、达人、商品与履约投入都能说明它的增量
- 产品注册表 mission：把需求侧的经营结果做成可归因的组合，让每一份流量、内容、达人、商品与履约投入都能说明它的增量
- Sage PRD mission：需求侧 38 岗：把流量、内容、达人、商品与履约投入做成可归因增量组合
- 身份版本备注：mission：p2s=产品注册表；title：p2s《首席增长官》≠产品《首席增长官 CGO》。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-MGT-002-01` 增长组合设计 | partial | **C参考**<br>主要价值是评测或验收，不证明业务执行方法 | `Skill-Enterprise-Agent-Composite-EGI-Scorecard`〔eval/E2/评测〕—EGI 计分卡可评估增长组合执行质量<br>`Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix`〔partial/E0/方法+编排〕—异常队列与促销内容组合概念支持增长组合 | 只作评测、场景或协作参考；另找方法候选。 |
| `SKILL-MGT-002-02` 增量归因与反事实构造 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Counterfactual-Incrementality-Holdout-Builder`〔direct/E0/方法〕—反事实增量 holdout 构造直接对应<br>`Skill-Growth-Portfolio-Counterfactual-Rule-Sink`〔direct/E0/方法〕—增长组合反事实归因与规则下沉概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-002-03` 促销与内容组合优化 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix`〔direct/E0/方法+编排〕—促销与内容组合调度概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-002-04` 异常队列类型分派 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix`〔direct/E0/方法+编排〕—异常队列分派概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-002-05` 规则下沉判定 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Growth-Portfolio-Counterfactual-Rule-Sink`〔direct/E0/方法〕—规则下沉概念直接对应<br>`Skill-Settlement-Reconciliation-Rule-Sink-Audit`〔direct/E0/方法+监督〕—结算 reconciliation 规则下沉审计概念直接对应<br>`Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration`〔partial/E3/方法+工具/知识〕—经验迁移风险校准支持规则下沉边界<br>`Skill-Experience-Candidate-Evidence-Promotion`〔partial/E0/方法〕—经验证据晋级可支持规则下沉判定 | 先补论文证据链；未补前不得写成能力。 |

### MGT-003｜人和｜首席治理官

- plane/group：MGT 管理决策权平面
- paper2skills mission：让经营在边界内发生，并让边界、资源与能力供给都可版本化、可追溯、可被独立检验
- 产品注册表 mission：让经营在边界内发生，并让边界、资源与能力供给都可版本化、可追溯、可被独立检验
- Sage PRD mission：财务、合规与平台 12 岗：确保经营在版本化、可追溯、可独立检验的边界内发生
- 身份版本备注：mission：p2s=产品注册表；title：p2s《首席治理官》≠产品《首席治理官 CGOv》。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。

| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |
|---|---|---|---|---|
| `SKILL-MGT-003-01` 结算与对账差异分析 | partial | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Financial-Evidence-Graph-Reconciliation-Trace`〔direct/E3/方法+工具/知识〕—财务证据图对账追溯直接对应；117:supporting<br>`Skill-Payment-Finality-Effect-Oracle-Gate`〔direct/E2/方法+监督〕—支付终局效果门支持结算差异分析<br>`Skill-Settlement-Reconciliation-Rule-Sink-Audit`〔direct/E0/方法+监督〕—结算 reconciliation 审计直接对应 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-MGT-003-02` 现金与资源约束建模 | partial | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Cash-Runway-Resource-Constraint-Stress-Model`〔direct/E0/方法〕—现金跑道与资源约束压力模型概念直接对应<br>`Skill-Inventory-Decision-Bias-Audit-Bench`〔eval/E2/评测+监督〕—库存偏差审计可反映资源约束决策风险 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-003-03` 约束记录与边界判定 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Governance-Boundary-Cadence-Audit`〔direct/E0/方法+监督〕—治理边界与节拍审计概念直接对应<br>`Skill-Governance-Cadence-Constraint-Boundary-Engine`〔direct/E0/方法+监督〕—约束边界引擎概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-003-04` 质量与账号事件状态管理 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Experience-Root-Cause-Quality-Incident-State`〔direct/E0/方法〕—体验根因与质量事件状态概念直接对应；117:direct/supporting<br>`Skill-Inventory-Decision-Bias-Audit-Bench`〔partial/E2/评测+监督〕—库存偏差审计支持质量事件分析 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-003-05` 能力供给与运行审计 | gap | **A候选**<br>有 direct 候选且证据达到 E3；仍需 Sage 任务评测 | `Skill-Context-Aware-Capability-Drift-Detection`〔direct/E3/方法〕—上下文能力漂移检测直接对应<br>`Skill-Requirement-Change-Impact-Propagation-Review`〔direct/E3/方法〕—变更影响传播评审支持能力供给审计<br>`Skill-Capability-Lifecycle-Drift-Audit-State-Machine`〔direct/E0/方法+监督〕—能力生命周期漂移审计概念直接对应<br>`Skill-CRM-Stateful-Execution-Contract-Bench`〔eval/E2/评测+编排〕—有状态执行合同基准评估运行约束 | 进入 Sage fixture 评测设计；仍不得授权执行。 |
| `SKILL-MGT-003-06` 管理节拍运行 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Governance-Boundary-Cadence-Audit`〔direct/E0/方法+监督〕—治理边界与节拍审计概念直接对应<br>`Skill-Governance-Cadence-Constraint-Boundary-Engine`〔direct/E0/方法+监督〕—管理节拍约束引擎概念直接对应 | 先补论文证据链；未补前不得写成能力。 |
| `SKILL-MGT-003-07` 利益相关性筛查与回避 | gap | **D待补证**<br>有 direct 概念候选但无可用 claim/report | `Skill-Executive-Self-Dealing-Recusal-Screening`〔direct/E0/方法+监督〕—高管自涉回避筛查概念直接对应 | 先补论文证据链；未补前不得写成能力。 |

## 6. PRD 版本演进缺口（不计入 167 个 legacy 槽）

以下不是正式新职责槽，而是从 Sage PRD mission 与 paper2skills legacy mission 的差异中抽出的候选新增能力面。它们说明：即使 legacy 槽看似有候选，也不能据此认定新版职责已覆盖。

| 席位 | PRD 新增/强化信号 | legacy 覆盖判断 | 建议处置 |
|---|---|---|---|
| `AGT-004` 知人 | 组织能力供需、岗位产品化（CVS-01）、胜任评估与协作安排 | legacy 仍是培训、招聘、人事行政；核心职责已明显漂移 | 新增职责槽；把承接资格、岗位能力图谱、人机协作安排分开评测 |
| `AGT-005` 守衡 | 高风险 STG-06 独立复核、同源敞口核查、证伪门禁、高频特批审计 | legacy 只有抽样审计、证据复核、利益冲突检查；未覆盖同源敞口与证伪门禁 | 新增独立复核门禁槽；优先复用证据证书、溯源、弃权候选 |
| `AGT-047` 接桥 | BVS-06/CVS-03、商业 MCP、幂等适配器、回执核验工具 | legacy 接口契约/工具实现/集成验证方向接近，但没有幂等、回执、商业 MCP 的明确槽 | 细化接口契约槽；外部写动作仍只验证草稿、审批链、幂等与回执设计 |
| `AGT-048` 积知 | K0–K8 入库、四步经验晋级、Skill 盲测、行业版本评估 | legacy 知识溯源/技能版本/Playbook 评估只覆盖一部分 | 新增知识分层、经验晋级、版本接续评估槽；这是第一批评测重点 |
| `AGT-049` 稳行 | RoleReleaseBundle 七态门禁、观测告警、故障隔离、接管恢复 | legacy 运行监测/容量/失败恢复方向接近，但缺少发布包状态门禁 | 新增发布包门禁槽；容量管理仍缺方法候选 |
| `AGT-050` 门卫 | 能力登记准入、双轨委托边界、最小权限、凭据隔离、平行入口检测 | legacy 访问控制/授权审查/安全事件处理只覆盖一部分 | 新增委托边界与平行入口检测槽；不得把能力候选当授权 |
| `MGT-001/002/003` | 全局组合、需求侧 38 岗、财务合规与平台 12 岗的跨域治理责任 | legacy 已有治理方向，但关键槽多为 gap 或 E0 概念候选 | 先补证和 fixture 化，不得写成已具备治理能力 |

## 7. 第一评审队列

### 7.1 E3 证据候选（30 张）

这些卡片具备当前最完整的 paper2skills 内部证据链。注意：30 张全部是 L2 fixture/dry-run 级本地复现，不是算法正确性、业务效果或生产运行证明；仍需职责适配复核和 Sage fixture 评测。

| Skill | 席位 | 已映射职责槽 | 117 工作引用 | 链引用 |
|---|---|---|---|---|
| `Skill-Agent-Autonomy-Completion-Eligibility-Bench` | AGT-048, AGT-049 | 3 | — | — |
| `Skill-Agent-Error-Recovery-Checkpoint-Harness` | AGT-049, AGT-048 | 2 | — | — |
| `Skill-Agent-Human-Handoff-Competency-Eligibility-Gate` | AGT-004, AGT-002 | 2 | — | — |
| `Skill-Agent-Open-Privilege-Exposure-Audit` | AGT-050 | 1 | — | — |
| `Skill-Agent-Tool-Scope-Policy-Decision-Gate` | AGT-050 | 2 | — | — |
| `Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval` | AGT-005, AGT-045 | 2 | — | — |
| `Skill-Context-Aware-Capability-Drift-Detection` | AGT-048, MGT-003 | 2 | — | — |
| `Skill-Enterprise-Corpus-Skill-Navigation-Compiler` | AGT-048, AGT-047 | 2 | — | — |
| `Skill-Enterprise-Transactional-Agent-Reliability-Gym` | AGT-049, AGT-048 | 3 | — | — |
| `Skill-Evidence-Certificate-Agent-Verifier-Pipeline` | AGT-049, AGT-005 | 2 | — | — |
| `Skill-Experience-Candidate-Isolation-Quarantine-Workflow` | AGT-048, MGT-002 | 1 | — | — |
| `Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration` | AGT-048, MGT-002 | 2 | — | — |
| `Skill-Expert-Review-Knowledge-Expansion-RoA-Gate` | AGT-048, AGT-005 | 1 | — | — |
| `Skill-Financial-Evidence-Graph-Reconciliation-Trace` | AGT-040, MGT-003 | 3 | supporting | — |
| `Skill-Hash-Chained-Source-Document-Audit-Trail` | AGT-005, AGT-040 | 2 | — | — |
| `Skill-Intervention-Value-Oversight-Routing` | AGT-049, AGT-048 | 2 | — | — |
| `Skill-LLM-Judge-Semantic-Faithfulness-Probe` | AGT-005, AGT-048 | 1 | — | — |
| `Skill-LLM-Native-Disambiguated-KB-Construction` | AGT-045, AGT-048 | 1 | — | — |
| `Skill-Machine-Checked-Agent-Memory-Integrity-Gate` | AGT-050, AGT-049 | 2 | — | — |
| `Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction` | AGT-045, AGT-048 | 3 | — | — |
| `Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop` | AGT-045, AGT-003 | 2 | direct-candidate | — |
| `Skill-Ontology-Learning-Benchmark-Evaluation-Harness` | AGT-048, AGT-045 | 1 | — | — |
| `Skill-Oversight-Timing-Authority-Alignment-Design` | AGT-048, AGT-004 | 1 | — | — |
| `Skill-Provenance-Preserving-Knowledge-Experiment-Loop` | AGT-048, AGT-003 | 2 | — | — |
| `Skill-Requirement-Change-Impact-Propagation-Review` | AGT-048, MGT-003 | 1 | — | — |
| `Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate` | AGT-005, AGT-049 | 2 | — | — |
| `Skill-Semantic-Boundary-Agent-Memory-Evolution` | AGT-048, AGT-049 | 2 | — | — |
| `Skill-Stage-Gate-Requirement-Traceability-Completeness` | AGT-013 | 1 | — | — |
| `Skill-Temporal-Financial-KG-Construction-Quality-Gate` | AGT-040, AGT-046 | 2 | — | — |
| `Skill-Verifier-Judgment-Transport-Provenance-Gate` | AGT-005, AGT-048 | 2 | — | — |

### 7.2 E2 证据候选（需补商业边界）

| Skill | 席位 | 已映射职责槽 | 备注 |
|---|---|---:|---|
| `Skill-Agent-Goal-Shift-Recovery-Bench` | AGT-047, AGT-037 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-AutoIAD-Manager-Driven-Quality-Agent` | AGT-018, AGT-047 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-B2B-Quote-Confidence-Gated-Delegation` | AGT-025, AGT-041 | 3 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Bilateral-Trade-Strategy-Grading-Eval` | AGT-014 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-C2C-Marketplace-Delegation-Safety-Eval` | AGT-027 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-CRM-Stateful-Execution-Contract-Bench` | AGT-047, MGT-003 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-ECommerce-Yearlong-Operation-Harness` | AGT-021, AGT-016, AGT-041 | 4 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Enterprise-Agent-Composite-EGI-Scorecard` | AGT-047, MGT-002 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-HonestyMechanism-Marketplace-Agent-Reputation` | AGT-022 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Inventory-Clarify-Optimize-Hybrid-Agent` | AGT-016, AGT-017 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Inventory-Decision-Bias-Audit-Bench` | AGT-016, MGT-003 | 3 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Manufacturing-Tool-Orchestration-Reliability-Harness` | AGT-018, AGT-047 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Merchant-Listing-Honesty-Reputation-Penalty` | AGT-027 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Natural-Language-Contract-Execution-Eval` | AGT-015 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Negotiation-Diagnosis-Beyond-Deal-Rate` | AGT-014 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Payment-Finality-Effect-Oracle-Gate` | AGT-040, MGT-003 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Pharma-Quality-VLM-Consensus-Gate` | AGT-018, AGT-038 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Requirement-Derivation-Chain-Quality-Gate` | AGT-009 | 2 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Session-Control-Shopping-Agent-State-Track` | AGT-036 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Shopping-Reasoning-Rubric-Harness` | AGT-036 | 1 | 有本地复现；商业假设边界未机器明示 |
| `Skill-Supplier-Negotiation-Equilibrium-Guardrail` | AGT-014, AGT-015 | 2 | 有本地复现；商业假设边界未机器明示 |

### 7.3 关键但必须先补证的概念候选

| Skill | 席位 | 原因 |
|---|---|---|
| `Skill-Role-Competency-Agent-Qualification-Audit` | AGT-004 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Dynamic-Capability-Matching-Expert-Routing` | AGT-002 | E0 / literature-review；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Conflict-Of-Interest-Sampling-Audit` | AGT-005 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Capability-Lifecycle-Drift-Audit-State-Machine` | MGT-003, AGT-048 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Experience-Candidate-Evidence-Promotion` | AGT-048, MGT-002 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Least-Privilege-Action-Authorization-Gate` | AGT-050 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Strategic-Stop-And-Reallocation-Gate` | MGT-001 | E0 / arxiv-search；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Global-Portfolio-Ranking-Resource-Reallocation` | MGT-001 | E0 / literature-review；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Growth-Portfolio-Counterfactual-Rule-Sink` | MGT-002 | E0 / arxiv-search；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Governance-Boundary-Cadence-Audit` | MGT-003 | E0 / arxiv-search；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Settlement-Reconciliation-Rule-Sink-Audit` | MGT-002, MGT-003 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix` | MGT-002 | E0 / literature-review；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Cash-Runway-Resource-Constraint-Stress-Model` | MGT-003 | E0 / literature-review；对专家治理关键，但当前不能作为能力证据 |
| `Skill-Executive-Self-Dealing-Recusal-Screening` | MGT-001, MGT-003 | E0 / arxiv-id；对专家治理关键，但当前不能作为能力证据 |

## 8. 全量显式专家卡索引（250 张）

`槽数=0` 表示本轮尚未人工映射到具体职责槽；它仍在席位池内，不能自动视为覆盖。`117` 列沿用上一轮业务工作快照中的 `direct-candidate/supporting` 标签，只表示业务方法交叉，不表示专家胜任。

| Skill | 席位 | 证据 | 推荐处置 | 来源类型 | 角色初判 | 槽数 | 117 | WF/PB/Risk/Agent |
|---|---|---|---|---|---|---:|---|---|
| `Skill-A2B-SharedRecords-Commitment-Design` | AGT-024 | E1 | C评测/场景参考 | arxiv-id | 方法+编排 | 1 | — | 0/0/0/0 |
| `Skill-ACER-Multimodal-ABSA-Evidence-Reasoning` | AGT-038 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-AICrawlerAccess-GEO-RobotsStrategy` | AGT-029 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-AIGP-LongTerm-Value-Pricing-Alignment` | AGT-026 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-ATAT-Trace-Driven-Toolset-Optimization` | AGT-047 | E1 | B补本地复现 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-AccountingGT-SmallBiz-MultiKPI-Forecast` | AGT-041 | E1 | B补本地复现 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-Ad-Analytics-Trajectory-Aware-Eval` | AGT-032 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-Agent-Autonomy-Completion-Eligibility-Bench` | AGT-048, AGT-049 | E3 | A评测/参考评审池 | arxiv-id | 评测 | 3 | — | 0/0/0/0 |
| `Skill-Agent-Error-Recovery-Checkpoint-Harness` | AGT-049, AGT-048 | E3 | A评测/参考评审池 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Agent-Goal-Shift-Recovery-Bench` | AGT-047, AGT-037 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-Agent-Human-Handoff-Competency-Eligibility-Gate` | AGT-004, AGT-002 | E3 | A候选评审池 | arxiv-id | 方法+监督+编排 | 2 | — | 0/0/0/0 |
| `Skill-Agent-Open-Privilege-Exposure-Audit` | AGT-050 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Agent-Tool-Scope-Policy-Decision-Gate` | AGT-050 | E3 | A候选评审池 | arxiv-id | 方法+监督+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Agentic-CRM-Longitudinal-RCT-Curation` | AGT-034 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Agentic-Messaging-Retention-Effect-Measure` | AGT-034 | E1 | B补本地复现 | arxiv-id | 方法+评测 | 2 | — | 0/0/0/0 |
| `Skill-AlgorithmicManager-GigWorker-Oversight` | AGT-002 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-AlibabaCS-GenAI-FieldExperiment-Aftersales` | AGT-037 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Amazon-Catalog-Action-Portfolio-Review` | AGT-021 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Amazon-Channel-Action-Portfolio-Review` | AGT-021 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Amazon-Channel-Unit-Economics-Diagnostic` | AGT-021 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix` | MGT-002 | E0 | D概念候选-先补证 | literature-review | 方法+编排 | 3 | — | 0/0/0/0 |
| `Skill-ArrivalBench-Pipeline-Replay-Silent-Failure` | AGT-046 | E1 | B补本地复现 | arxiv-id | 评测+工具/知识 | 3 | — | 0/0/0/0 |
| `Skill-AssortmentControl-MixedLastMile-Pricing` | AGT-026 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Auction-Pricing-Competence-Benchmark` | AGT-026, AGT-035 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-AutoIAD-Manager-Driven-Quality-Agent` | AGT-018, AGT-047 | E2 | B补商业边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-B2B-Multisession-Sales-Strategy-Evolution` | AGT-025 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-B2B-Quote-Confidence-Gated-Delegation` | AGT-025, AGT-041 | E2 | B补商业边界 | arxiv-id | 方法+监督 | 3 | — | 0/0/0/0 |
| `Skill-BRIA-Branch-Inspect-Adopt-Tool-Library` | AGT-047 | E1 | B补本地复现 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-Baby-Food-Contact-Material-Migration-Screening` | AGT-011 | E0 | D观察/席位池 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-BasketCompletion-Product-Interaction` | AGT-026 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Bilateral-Trade-Strategy-Grading-Eval` | AGT-014 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-BinDimensioning-Fulfillment-Packaging` | AGT-019 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-BrandEval-Crisis-Communication-Dual-Track` | AGT-030, AGT-029 | E1 | C评测/场景参考 | arxiv-id | 评测 | 3 | supporting | 0/0/0/0 |
| `Skill-Business-World-Model-Goal-Driven-Planning` | AGT-001, AGT-003 | E1 | B补本地复现 | arxiv-id | 方法+评测 | 4 | — | 0/0/0/0 |
| `Skill-C2C-Marketplace-Delegation-Safety-Eval` | AGT-027 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-CRM-Stateful-Execution-Contract-Bench` | AGT-047, MGT-003 | E2 | B补商业边界 | arxiv-id | 评测+编排 | 2 | — | 0/0/0/0 |
| `Skill-CRMAgent-MultiAgent-Message-Template` | AGT-034 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-CSHallucination-MultiAgent-Mitigation` | AGT-037 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-CTrace-Runtime-GDPR-Conformance` | AGT-044 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Cannibalization-Corrected-Attribution-Calibration` | AGT-032, AGT-035 | E1 | B补本地复现 | arxiv-id | 方法 | 4 | — | 0/0/0/0 |
| `Skill-Capability-Lifecycle-Drift-Audit-State-Machine` | MGT-003, AGT-048 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Cash-Runway-Resource-Constraint-Stress-Model` | MGT-003 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-CatalogAgent-Catalog-Attribute-SelfLearning` | AGT-021 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | direct-candidate, supporting | 0/0/0/0 |
| `Skill-CausalPricingGov-ActWaitExperiment` | AGT-026 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Coevolutionary-Multiagent-Ad-Delivery` | AGT-032 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-CollabContracts-CrossOrg-Industrial-Agents` | AGT-015 | E1 | C评测/场景参考 | arxiv-id | 方法+编排 | 2 | — | 0/0/0/0 |
| `Skill-Commercial-Deep-Research-Cognitive-Synthesis` | AGT-007 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Complaint-Clustering-Quality-Feedback-Loop` | AGT-038 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Complaint-Handling-Information-Asymmetry-Harness` | AGT-037 | E1 | C评测/场景参考 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Conflict-Of-Interest-Sampling-Audit` | AGT-005 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Connected-Baby-App-Privacy-Telemetry` | AGT-012 | E0 | D观察/席位池 | arxiv-search | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval` | AGT-005, AGT-045 | E3 | A评测/参考评审池 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Context-Aware-Capability-Drift-Detection` | AGT-048, MGT-003 | E3 | A候选评审池 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Counterfactual-Incrementality-Holdout-Builder` | MGT-002 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Creative-Gene-Experience-Memory-Ad-Video` | AGT-032, AGT-031 | E1 | C评测/场景参考 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-CrisisBench-Strategic-Ambiguity-Reputation` | AGT-030 | E1 | C评测/场景参考 | arxiv-id | 评测 | 2 | supporting | 0/0/0/0 |
| `Skill-Cross-Chain-Dependency-Coordination-SLAs` | AGT-002 | E0 | D概念候选-先补证 | literature-review | 方法+编排 | 1 | — | 0/0/0/0 |
| `Skill-Cross-Market-Terminology-Localization-Governance` | AGT-028 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-CrossBorderFC-DoublyRobust-Selection` | AGT-019 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-CrossLingualPatent-PCT-Drafting-Dataset` | AGT-043 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval` | AGT-024, AGT-021 | E1 | C评测/场景参考 | arxiv-id | 评测 | 4 | — | 0/0/0/0 |
| `Skill-Cultural-Taboo-Regulatory-Context-Screening` | AGT-028 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-DFM-BOM-Material-Reliability-Analysis` | AGT-011 | E0 | D概念候选-先补证 | literature-review | 方法 | 2 | — | 0/0/0/0 |
| `Skill-DMAIC-Plan-Judge-Industrial-Anomaly-Detection` | AGT-018 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-DeliveryPromise-Patience-Value-Tradeoff` | AGT-019 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Dispute-MultiJuror-Deliberation-Verdict` | AGT-037 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-DriverMisconduct-LastMile-Productivity` | AGT-019 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Dynamic-Capability-Matching-Expert-Routing` | AGT-002 | E0 | D概念候选-先补证 | literature-review | 方法+编排 | 1 | — | 0/0/0/0 |
| `Skill-Dynamic-Workflow-Triage-Freeze-Recovery` | AGT-002 | E0 | D概念候选-先补证 | arxiv-id | 方法+编排 | 2 | — | 0/0/0/0 |
| `Skill-EComStage-TriPhase-Agent-Eval` | AGT-036, AGT-037 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-ECommerce-Yearlong-Operation-Harness` | AGT-021, AGT-016, AGT-041 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 4 | — | 0/0/0/0 |
| `Skill-EGEO-Generative-Engine-Visibility-Testbed` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-EPMRL-Product-Mapping-Price-Monitoring` | AGT-026 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-EULaw-Agent-Compliance-Architecture` | AGT-044, AGT-043 | E1 | B补本地复现 | arxiv-id | 方法+监督 | 4 | — | 0/0/0/0 |
| `Skill-EVT-DVT-PVT-Stage-Gate-Verification` | AGT-013 | E0 | D概念候选-先补证 | literature-review | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Eluna-Warehouse-SOP-DAG-Distillation` | AGT-020 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Embedded-Firmware-Algorithm-Benchmarking` | AGT-012 | E0 | D概念候选-先补证 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-EmergingTopics-ServiceFeedback-Detection` | AGT-038 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-EndtoEnd-Agentic-Ad-Production-Consistency` | AGT-031, AGT-032 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-Enterprise-Agent-Composite-EGI-Scorecard` | AGT-047, MGT-002 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Enterprise-Analytics-Asset-Flywheel` | AGT-003 | E1 | C评测/场景参考 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Enterprise-Corpus-Skill-Navigation-Compiler` | AGT-048, AGT-047 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Enterprise-Transactional-Agent-Reliability-Gym` | AGT-049, AGT-048 | E3 | A评测/参考评审池 | arxiv-id | 评测 | 3 | — | 0/0/0/0 |
| `Skill-EnterpriseBench-Strategic-Decision-Eval` | AGT-001 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-EviBench-Missing-Conflicting-Evidence` | AGT-021 | E1 | C评测/场景参考 | arxiv-id | 评测 | 0 | — | 0/0/0/0 |
| `Skill-Evidence-Certificate-Agent-Verifier-Pipeline` | AGT-049, AGT-005 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Executive-Self-Dealing-Recusal-Screening` | MGT-001, MGT-003 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-ExitVoice-Community-Governance-Reddit` | AGT-039 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Experience-Candidate-Evidence-Promotion` | AGT-048, MGT-002 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Experience-Candidate-Isolation-Quarantine-Workflow` | AGT-048, MGT-002 | E3 | A候选评审池 | arxiv-id | 方法+编排 | 1 | — | 0/0/0/0 |
| `Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration` | AGT-048, MGT-002 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Experience-Root-Cause-Quality-Incident-State` | AGT-038, MGT-003 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | direct-candidate, supporting | 0/0/0/0 |
| `Skill-ExperimentIncentive-Alignment-AB` | AGT-021 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Expert-Review-Knowledge-Expansion-RoA-Gate` | AGT-048, AGT-005 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-FeedbackInstability-RunToRun-Measurement` | AGT-038 | E1 | C评测/场景参考 | arxiv-id | 方法+评测 | 1 | — | 0/0/0/0 |
| `Skill-Financial-Evidence-Graph-Reconciliation-Trace` | AGT-040, MGT-003 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 3 | supporting | 0/0/0/0 |
| `Skill-FirstPriceBidding-BudgetRoS-OnlineLearning` | AGT-032 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-FiscalFeedback-Compliance-TippingDynamics` | AGT-042 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-FlexibleBudget-Adwords-Pacing` | AGT-032 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-FraudBench-Refund-Evidence-Fake-Detection` | AGT-020 | E1 | B补本地复现 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-FreightSupplier-Staged-Nearshoring-Selection` | AGT-019 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-GCAST-Governed-Continual-SelfTraining` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-GEO-Manipulation-Persuasion-Defense` | AGT-022, AGT-029 | E1 | C评测/场景参考 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-GPUB-Livestream-Product-Grounding` | AGT-033 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-GeoExperiment-Structural-MMM-Calibration` | AGT-035, AGT-032 | E1 | B补本地复现 | arxiv-id | 方法 | 3 | — | 0/0/0/0 |
| `Skill-Global-Portfolio-Ranking-Resource-Reallocation` | MGT-001 | E0 | D概念候选-先补证 | literature-review | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Globe-Listing-Behavior-Handbook-Evolution` | AGT-022 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Governance-Boundary-Cadence-Audit` | MGT-003 | E0 | D概念候选-先补证 | arxiv-search | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Governance-Cadence-Constraint-Boundary-Engine` | MGT-003 | E0 | D概念候选-先补证 | literature-review | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Growth-Portfolio-Counterfactual-Rule-Sink` | MGT-002 | E0 | D概念候选-先补证 | arxiv-search | 方法 | 2 | — | 0/0/0/0 |
| `Skill-HSCode-TrieHierarchy-SLM-Prediction` | AGT-019 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Hardware-Engineering-Requirement-Tolerance-Review` | AGT-011 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Hash-Chained-Source-Document-Audit-Trail` | AGT-005, AGT-040 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-HierarchicalGTV-Container-Item-Measurement` | AGT-033 | E1 | B补本地复现 | arxiv-id | 方法+评测 | 2 | — | 0/0/0/0 |
| `Skill-HonestyMechanism-Marketplace-Agent-Reputation` | AGT-022 | E2 | C评测/参考-补边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-HumanLLMOR-Inventory-Complementarity` | AGT-016 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Idea-Diversity-Hedge-Portfolio-Scaling` | AGT-008 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-IdeaDiversityCollapse-ExAnte-Evaluation` | AGT-008 | E1 | C评测/场景参考 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Industrial-Design-Ergonomic-Usability-Validation` | AGT-010 | E0 | D概念候选-先补证 | literature-review | 方法 | 2 | — | 0/0/0/0 |
| `Skill-InsightAgents-Seller-Ops-Granularity` | AGT-021 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Intervention-Value-Oversight-Routing` | AGT-049, AGT-048 | E3 | A候选评审池 | arxiv-id | 方法+监督+编排 | 2 | — | 0/0/0/0 |
| `Skill-Inventory-Clarify-Optimize-Hybrid-Agent` | AGT-016, AGT-017 | E2 | B补商业边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Inventory-Decision-Bias-Audit-Bench` | AGT-016, MGT-003 | E2 | C评测/参考-补边界 | arxiv-id | 评测+监督 | 3 | — | 0/0/0/0 |
| `Skill-InvoiceCategorise-SLM-Embedding-Geometry` | AGT-042 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Javo-SalesAgent-Wild-Field-Evidence` | AGT-025 | E1 | C评测/场景参考 | arxiv-id | 方法+评测 | 1 | — | 0/0/0/0 |
| `Skill-Joint-Pricing-Advertising-Sequential-LLM` | AGT-026 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-JointPicking-OrderBatching-Picking-Heuristics` | AGT-020 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-JointSalesInventory-Forecasting-MultiTask` | AGT-016 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-KOL-Cascade-Search-Cost-Aware-Matching` | AGT-033 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | direct-candidate, supporting | 0/0/0/0 |
| `Skill-LLM-Judge-Semantic-Faithfulness-Probe` | AGT-005, AGT-048 | E3 | A候选评审池 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-LLM-Native-Disambiguated-KB-Construction` | AGT-045, AGT-048 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-LadderTeam-JTBD-Demand-Elicitation` | AGT-006 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-LastMile-CustomerPreference-BilevelRouting` | AGT-019 | E1 | C评测/场景参考 | arxiv-id | 方法+编排 | 1 | — | 0/0/0/0 |
| `Skill-Least-Privilege-Action-Authorization-Gate` | AGT-050 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-LiveThinking-Realtime-Reasoning-RL` | AGT-033 | E1 | C评测/场景参考 | arxiv-id | 方法 | 0 | — | 0/0/0/0 |
| `Skill-LoRaWAN-DataQuality-Audit-Pipeline` | AGT-046 | E1 | B补本地复现 | arxiv-id | 方法+监督+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-MANGOArena-Disrupted-Chain-Agent-Eval` | AGT-019 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-MAS4BE-B2B-Ecosystem-Sandbox` | AGT-024 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-MMM-Experimental-Benchmark-Spec-Selection` | AGT-032, AGT-035 | E1 | B补本地复现 | arxiv-id | 评测 | 4 | — | 0/0/0/0 |
| `Skill-MODERN-QualityMonitoring-SmartManufacturing` | AGT-018 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Machine-Checked-Agent-Memory-Integrity-Gate` | AGT-050, AGT-049 | E3 | A评测/参考评审池 | arxiv-id | 方法+监督+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Manufacturing-Causal-Diagnostic-Copilot` | AGT-018 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Manufacturing-Tool-Orchestration-Reliability-Harness` | AGT-018, AGT-047 | E2 | B补商业边界 | arxiv-id | 评测+编排+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Markdown-Perishable-Exit-Strategy` | AGT-017 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-MarketingBench-BrandVoice-Remediation-Eval` | AGT-030 | E1 | C评测/场景参考 | arxiv-id | 评测 | 3 | direct-candidate | 0/0/0/0 |
| `Skill-MarketingSynth-Synthetic-Audience-Calibration` | AGT-007 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-MediaTrading-Censored-Auction-Control` | AGT-032 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Member-Community-Feedback-CoCreation-Loop` | AGT-039 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | supporting | 0/0/0/0 |
| `Skill-MerchandisePlanning-Integrated-RL` | AGT-016 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Merchant-Listing-Honesty-Reputation-Penalty` | AGT-027 | E2 | C评测/参考-补边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-MerchantBench-Longterm-Coherence-Eval` | AGT-023, AGT-021 | E1 | C评测/场景参考 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Multilingual-Terminology-Context-Guard` | AGT-028 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 2 | supporting | 0/0/0/0 |
| `Skill-Multilingual-ToolUse-Decay-Launch-Gate` | AGT-028, AGT-037 | E1 | C评测/场景参考 | arxiv-id | 方法+监督+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-MultilingualABSA-ZeroShot-Prompting` | AGT-028 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Natural-Language-Contract-Execution-Eval` | AGT-015 | E2 | B补商业边界 | arxiv-id | 评测+编排 | 2 | — | 0/0/0/0 |
| `Skill-Negotiation-Diagnosis-Beyond-Deal-Rate` | AGT-014 | E2 | C评测/参考-补边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-OIBAR-DecisionBoundary-Externalization` | AGT-002 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-ORGWorld-Coworker-Org-Eval` | AGT-001 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-ORLA-MultiWarehouse-Allocation-SolverVerified` | AGT-017 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-OfflineRL-Feasibility-Audit-SupplyOps` | AGT-017 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-OneQuery-Multilingual-SeqToStructure` | AGT-022 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction` | AGT-045, AGT-048 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 3 | — | 0/0/0/0 |
| `Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop` | AGT-045, AGT-003 | E3 | A候选评审池 | arxiv-id | 方法+工具/知识 | 2 | direct-candidate | 0/0/0/0 |
| `Skill-Ontology-Learning-Benchmark-Evaluation-Harness` | AGT-048, AGT-045 | E3 | A评测/参考评审池 | arxiv-id | 评测+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-OranSim-Prelaunch-Campaign-Simulation` | AGT-007 | E1 | C评测/场景参考 | arxiv-id | 方法+评测 | 2 | — | 0/0/0/0 |
| `Skill-OrgAIUsage-ChatGPT-Enterprise-Evidence` | AGT-004 | E1 | C评测/场景参考 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Oversight-Timing-Authority-Alignment-Design` | AGT-048, AGT-004 | E3 | A评测/参考评审池 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-PFN-OffPolicy-Evaluation-InContext` | AGT-021 | E1 | C评测/场景参考 | arxiv-id | 评测+监督 | 1 | — | 0/0/0/0 |
| `Skill-Patent-Agent-Task-Suite-Benchmark` | AGT-043 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-PatentClaim-Verbalization-Bottleneck` | AGT-043 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Payment-Finality-Effect-Oracle-Gate` | AGT-040, MGT-003 | E2 | B补商业边界 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Pharma-Quality-VLM-Consensus-Gate` | AGT-018, AGT-038 | E2 | C评测/参考-补边界 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-PhoneValueBench-Recommerce-Inspection` | AGT-020 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-Platform-Policy-DigitalTwin-Simulation` | AGT-033 | E1 | B补本地复现 | arxiv-id | 方法+评测+监督 | 1 | supporting | 0/0/0/0 |
| `Skill-Post-Fix-Experience-Retest-Verifier` | AGT-038 | E0 | D概念候选-先补证 | arxiv-search | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Postpartum-SenseMaking-AI-Care` | AGT-039 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-PreSales-Grounded-Product-QA-Compatibility` | AGT-036 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | direct-candidate | 0/0/0/0 |
| `Skill-PreSales-Need-Discovery-Guided-Selection` | AGT-036 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 2 | direct-candidate | 0/0/0/0 |
| `Skill-PriorArtSearch-LLM-Benchmark-Eval` | AGT-043 | E1 | B补本地复现 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-Product-Concept-Multiagent-Review-Gate` | AGT-008, AGT-009 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Product-Definition-Business-Case-Gate` | AGT-009 | E0 | D概念候选-先补证 | literature-review | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-PromotionPipeline-AI-Screening` | AGT-004 | E1 | C评测/场景参考 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-Provenance-Preserving-Knowledge-Experiment-Loop` | AGT-048, AGT-003 | E3 | A候选评审池 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-QPP-DistributionShape-RetrievalQuality` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-RD-Critical-Chain-Lab-Schedule-Buffer` | AGT-013 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-RITE-Silent-ToolError-Resilience-Eval` | AGT-047 | E1 | C评测/场景参考 | arxiv-id | 评测+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-RMFS-OrderRack-Joint-Optimization` | AGT-020 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-RelevanceAdjudicate-Verifier-MultiAgent` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-RepurchaseRationale-Evidence-NextBasket` | AGT-034 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Requirement-Change-Impact-Propagation-Review` | AGT-048, MGT-003 | E3 | A候选评审池 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Requirement-Derivation-Chain-Quality-Gate` | AGT-009 | E2 | B补商业边界 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-RerankingDepth-Optimal-Efficiency` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-ResumeIdentityCues-LLM-Hiring-Bias` | AGT-004 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-RetentionFocused-Recommendation-FieldExp` | AGT-034 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-ReturnCostSharing-Policy-Advertising` | AGT-026 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Reward-Guided-Agentic-Ad-Video-Generation` | AGT-032, AGT-031 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate` | AGT-005, AGT-049 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Robust-Inventory-Advertising-Under-Returns` | AGT-016 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Role-Competency-Agent-Qualification-Audit` | AGT-004 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-SAMD2Q-Listing-Search-Demand-Alignment` | AGT-022 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-SLATE-LongHorizon-ToolSelection-Benchmark` | AGT-047 | E1 | C评测/场景参考 | arxiv-id | 评测+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-SPORD-Simulation-Propose-OR-Dispose` | AGT-016 | E1 | B补本地复现 | arxiv-id | 方法+评测 | 1 | — | 0/0/0/0 |
| `Skill-SabreAgent-DesignTime-Inventory-Control` | AGT-017 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Sales-Rule-to-Action-Compliance-Gap-Gate` | AGT-025, AGT-027 | E1 | B补本地复现 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Security-Incident-Containment-Credential-Revoke` | AGT-050 | E0 | D概念候选-先补证 | literature-review | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-SellerCompetition-Commission-Ranking-Pricing` | AGT-026 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Semantic-Boundary-Agent-Memory-Evolution` | AGT-048, AGT-049 | E3 | A候选评审池 | arxiv-id | 方法+监督+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Session-Control-Shopping-Agent-State-Track` | AGT-036 | E2 | B补商业边界 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Settlement-Reconciliation-Rule-Sink-Audit` | MGT-002, MGT-003 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Shopping-Reasoning-Rubric-Harness` | AGT-036 | E2 | C评测/参考-补边界 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-SimGym-Traffic-Grounded-Offline-AB` | AGT-023 | E1 | C评测/场景参考 | arxiv-id | 评测 | 2 | — | 0/0/0/0 |
| `Skill-Smart-Nursery-Software-Spec-Ecosystem-Plan` | AGT-012 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-SorterBandits-Warehouse-Realtime-Optimization` | AGT-020 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-SpecificationParadox-Requirements-AIAge` | AGT-009 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Stage-Aware-Parenting-Education-Loop` | AGT-039 | E0 | D概念候选-先补证 | arxiv-search | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Stage-Gate-RD-Evidence-Verification` | AGT-013 | E0 | D概念候选-先补证 | arxiv-search | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Stage-Gate-Requirement-Traceability-Completeness` | AGT-013 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Stocktake-Knowing-Doing-Inventory-Audit` | AGT-017 | E1 | C评测/场景参考 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-StoreBench-LiveCommerce-Operator-Eval` | AGT-024 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-Strategic-Stop-And-Reallocation-Gate` | MGT-001 | E0 | D概念候选-先补证 | arxiv-search | 方法+监督 | 3 | — | 0/0/0/0 |
| `Skill-Strategic-Stop-Kill-Decision-Criteria` | MGT-001 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |
| `Skill-StructurePreserving-DocTranslation-Pipeline` | AGT-028 | E1 | B补本地复现 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-SupChain-Disruption-EarlyWarning-MinimalShare` | AGT-019 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-SupChain-SOP-Orchestration-Fidelity-Gate` | AGT-019, AGT-020 | E1 | C评测/场景参考 | arxiv-id | 方法+监督+编排 | 1 | — | 0/0/0/0 |
| `Skill-Supplier-Negotiation-Equilibrium-Guardrail` | AGT-014, AGT-015 | E2 | C评测/参考-补边界 | arxiv-id | 方法+监督 | 2 | direct-candidate | 0/0/0/0 |
| `Skill-SupplierRelief-ExAnte-Timing-Estimation` | AGT-016 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-SyntheticUsersFail-CrossDomain-Benchmark` | AGT-013 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-TERE4AI-AIAct-Requirements-Tailoring` | AGT-044 | E1 | B补本地复现 | arxiv-id | 方法 | 3 | — | 0/0/0/0 |
| `Skill-TaskLevel-Verification-Audit-Ready-Pipeline` | AGT-013 | E1 | B补本地复现 | arxiv-id | 方法+监督+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-TaskWeave-LongHorizon-Org-Dynamics` | AGT-001 | E1 | C评测/场景参考 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Tax-Practice-Risk-Planning-Benchmark` | AGT-042 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-TaxCode-SLM-Structured-Prediction` | AGT-042 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Temporal-Financial-KG-Construction-Quality-Gate` | AGT-040, AGT-046 | E3 | A评测/参考评审池 | arxiv-id | 方法+监督+工具/知识 | 2 | — | 0/0/0/0 |
| `Skill-Tiered-Member-Campaign-Lifecycle-Activation` | AGT-039 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Toolflation-GEO-Spontaneous-Distortion-Risk` | AGT-022 | E1 | C评测/场景参考 | arxiv-id | 方法+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-TwinStore-Synthetic-Consumer-Platform` | AGT-023 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-TwoLedger-Agentic-Cost-Reconciliation` | AGT-040, AGT-041 | E1 | B补本地复现 | arxiv-id | 方法 | 3 | direct-candidate | 0/0/0/0 |
| `Skill-UGC-Community-Resonance-Social-CoT` | AGT-039 | E1 | C评测/场景参考 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Unboxing-First-Assembly-Zero-Friction-Verify` | AGT-010 | E0 | D概念候选-先补证 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-User-Journey-Friction-Industrial-Design-Brief` | AGT-010 | E0 | D概念候选-先补证 | literature-review | 方法 | 2 | — | 0/0/0/0 |
| `Skill-UserArena-Interactive-Shopping-User-Simulation` | AGT-006 | E1 | C评测/场景参考 | arxiv-id | 评测 | 1 | — | 0/0/0/0 |
| `Skill-VAT-Agent-Decomposition-Controlled-Sweep` | AGT-042 | E1 | B补本地复现 | arxiv-id | 方法 | 2 | — | 0/0/0/0 |
| `Skill-VATSplitPayment-Realtime-Compliance-Architecture` | AGT-042 | E1 | B补本地复现 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-VISTA-Interactive-User-Simulation-Toolkit` | AGT-023 | E1 | C评测/场景参考 | arxiv-id | 方法+评测+工具/知识 | 1 | — | 0/0/0/0 |
| `Skill-VOC-Context-Graph-Analysis` | AGT-038, AGT-006 | E1 | B补本地复现 | arxiv-id | 方法+工具/知识 | 3 | — | 0/0/0/0 |
| `Skill-VOCNeeds-LLM-Extraction-Transform` | AGT-038 | E1 | B补本地复现 | arxiv-id | 方法 | 1 | — | 0/0/0/0 |
| `Skill-Verifier-Judgment-Transport-Provenance-Gate` | AGT-005, AGT-048 | E3 | A候选评审池 | arxiv-id | 方法+监督 | 2 | — | 0/0/0/0 |
| `Skill-Video-Production-Collaboration-Shot-Compliance` | AGT-031 | E0 | D概念候选-先补证 | arxiv-id | 方法+监督 | 1 | — | 0/0/0/0 |
| `Skill-Visual-Brief-Asset-Version-Control` | AGT-031 | E0 | D概念候选-先补证 | arxiv-search | 方法 | 2 | — | 0/0/0/0 |
| `Skill-Visual-Creative-Brief-Scene-Specification` | AGT-031 | E0 | D概念候选-先补证 | literature-review | 方法 | 1 | — | 0/0/0/0 |

## 9. missing lookup reconciliation

| 查询名 | 结论 | 处理 |
|---|---|---|
| `Skill-Business-World-Model-Strategic-Alignment` | 当前 paper2skills 全仓 0 个文件、0 个引用；最接近且实际存在的是 `Skill-Business-World-Model-Goal-Driven-Planning`。 | 视为上一轮抽取时的陈旧或误写 lookup，不作为缺失证据卡。 |
| `Skill-VOC-Aspect-Extraction` | 不是当前库缺失卡；`skill-aliases.json` 标记为 `__MIGRATED_TO_AI_NLP_VOC__`，候选队列为 `external_migrated`。 | 只作外部迁移审计线索，不纳入本矩阵 250 卡。 |

## 10. 本轮初步判断

1. 只有 80/167 个职责槽有至少一张 E1+ direct 候选；27/167 有 E2/E3 direct 候选。其余 87/167 连弱证据 direct 候选都不足。
2. 专家能力体系的相对优先候选不在普通业务运营层，而在 AGT-005/047/048/049/050 与部分 AGT-002/004 的治理、承接、复核、工具、权限和运行可靠性能力。
3. MGT 三席职责方向非常关键，但多数核心候选处于 E0 或概念状态，必须先补证，不能写成已具备。
4. 多数业务运营席位已有论文化方法或评测环境，但距离「在特定任务范围和支持条件下独立胜任」仍缺 Sage fixture 评测。
5. 117 项工作候选与专家显式卡的交集较小。后续应交叉链接，而不是把业务方法重复塞进专家目录。
6. 下一步应先由业务 owner 复核本矩阵中的 direct/partial/eval 标签，再决定是否进入正式 PRD 与离线 HTML。

## 11. 待业务确认的问题

1. `AGT-008` 与 `AGT-029` 的品牌特例 mission 是否仅作为历史来源保留？
2. `AGT-004` 是否按 PRD 新使命新增「组织能力供需、岗位产品化、胜任评估、协作安排」四类职责槽？
3. `AGT-048` 是否正式从「Playbook治理」升级为「知识技能与工作流治理」，并新增 K0–K8、经验四步晋级、Skill 盲测、行业版本评估职责槽？
4. `AGT-049` 是否新增 RoleReleaseBundle 七态门禁与接管恢复职责槽？
5. MGT 三席的 gap 槽是否确认为 P0 治理缺口，优先补证而非先用概念卡占位？
6. `AGT-005`、`AGT-047`、`AGT-050` 是否也按新版 mission 分别新增同源敞口/证伪门禁、幂等回执/商业 MCP、委托边界/平行入口检测职责槽？
