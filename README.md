---
title: Sage Native AgenticOS｜PRD 与六仓能力参照入口
doc_type: other
module: sage-native-soul
topic: repository-readme
status: stable
created: 2026-12-15
updated: 2026-12-16
owner: self
source: human+ai
---

# Sage Native AgenticOS｜Sage-Native-soul

Sage 跨境品牌 **Native AgenticOS** 的官方 PRD、决策总册、六仓 MECE 能力规划审计与离线交互式参照蓝图。本仓库是经营架构、产品定义与工程开发标准的统一参照，不是 Sage 产品源码仓库。

## 项目简介

Sage 面向跨境电商品牌的国际化经营，围绕“经营目标 → 信号与立项 → 事项与工单 → 3+50 专业责任节点 → 语义与四层知识 → 独立复核与风险承接 → 受控执行与对象真态核验 → 经营结果复核与经验沉淀”的端到端闭环，沉淀可追溯、可审计、可版本化的经营系统标准。

本仓库以三份 Markdown 正式文档和一份自包含离线 HTML 蓝图承载这套标准：覆盖 65 项已确认决策（D-01～D-65）、103 项标准术语、25 个核心领域实体、3 条经营主链、13 条 MECE 价值流、20 个核心场景、10 类/52 卖家细分/117 项工作、53 席行业标准专家（3 名管理决策席＋50 名专业节点）、D-59/D-60 确认的 16 个新增职责槽与 9 个 MGT P0 证据缺口，以及六仓（`Career`、`VOA`、`Native-ai-organ`、`AI组织变革`、`Sage`、`paper_to_skills`）10 大域、36 子模块、108 项原子能力的 MECE 审计与候选供给映射。

- **服务对象**：产品经理、经营负责人、架构师、研发与测试团队、治理/合规角色，以及参与 Sage 生态协作的外部伙伴。
- **使用方式**：先打开 GitHub Pages 上的离线蓝图建立全局认识，再按需查阅决策总册、模块详案、六仓审计报告与对应章节。
- **证据边界**：仓库中的决策、设计契约、能力目录、候选映射、评测夹具和静态蓝图是架构与研发参照，不等于产品上线、企业实绩、专家已胜任或经营授权；`paper_to_skills` 的 Skill/Playbook/工作流/专家卡仅作为第六仓候选供给层，不是企业已验证 SOP。
- **维护原则**：`一条事实只有一个家`——决策正文只保存在决策总册，术语只定义在术语表，四件套 PRD 与离线 HTML 由其同步派生；`D-61` 起六仓能力来源与候选供给映射统一登记在审计报告与映射台账中。

## 在线浏览（GitHub Pages）

- 入口：[https://zjgulai.github.io/Sage-Native-soul/](https://zjgulai.github.io/Sage-Native-soul/)
- 双产品设计总章：[Sage × Store 设计图册](https://zjgulai.github.io/Sage-Native-soul/drafts/docs/sage-design-dual-product-atlas-draft-20261216.html)
- [首批18个工作包与启动条件](drafts/docs/sage-plan-dual-product-development-draft-20261216.md#first-batch)：人工有权受理/交接与只读供给发现；具体采用、源码版本及编码授权仍待确认。
- [完整链 PRD](drafts/docs/sage-design-dual-product-atlas-draft-20261216.md) · [机器追溯底稿](drafts/docs/sage-design-dual-product-trace-draft-20261216.json)：25页、67动作、108能力、114仓/1102边、337来源对照、116个规划工作包。
- 原离线蓝图：[sage-prd-native-operating-system-blueprint-stable.html](https://zjgulai.github.io/Sage-Native-soul/product/sage-prd-native-operating-system-blueprint-stable.html)

设计总章继续保留 `draft`。来源映射已获公开授权，发布稿移除个人信息、本机路径与私有业务标识；原材料引用及 hash 不证明来源采用、产品运行或生产就绪。网站发布不授权执行首批工作包。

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

- [决策、案例与方案总册（D-01～D-65）](docs/architecture/sage-decisions-native-agenticos-stable.md)：全部 65 项已确认决策的唯一权威正文。
- [标准经营术语表（103 项）](CONTEXT.md)：统一产品、设计、研发与经营语言。
- **[六类能力面向 Sage 的接入与验收标准（正式定稿）](docs/api/sage-standard-six-type-access-and-acceptance-stable.md)**：D-12 E86～E99 已确认共用交付、六类专项、组合覆盖、专业判据、四项责任与参数规则；工作簿和 HTML 是派生视图，实际接入及运行验收仍须提供证据。
- 最近落盘：
  - **D-59 / D-60**：专家职责槽基线、fixture 评测设计、9 个 MGT P0 证据规格与 `DutySlot` / `CapabilityCandidate` / `CompetencyEvidence` 三类独立核心实体（22→25）。
  - **D-61**：将 `paper_to_skills` 纳入为第六仓关联能力来源与候选供给层（来源缩写 `P`）；108 项能力、证据态、优先级与 P0/P1/P2 数量保持不变。
  - **D-62 / D-63 / D-64**：首批 18 包分波与目标仓、首批来源三查与 BOS 禁抽替代（含 UD-24 版本冻结口径）、具名负责人与独立验收及测试数据模版授权。
  - **D-65**：跨租户协作双向授权、最小必要共享、责任不跨租户转移与撤回清退（原 OD-01 升格）。

## 当前基线速览

| 项目 | 基线 |
|---|---|
| 正式决策 | 65 项（D-01～D-65） |
| 经营术语 | 103 项 |
| 核心领域实体 | 25 个 |
| 能力来源仓 | 6 个：`Career` / `VOA` / `Native-ai-organ` / `AI组织变革` / `Sage` / `paper_to_skills` |
| MECE 能力矩阵 | 10 大域 / 36 子模块 / 108 项原子能力 |
| 专家岗位节点 | 3 MGT ＋ 50 AGT（53 席） |
| 六仓候选供给映射 | 108 项中 candidate 13 / supporting 57 / context 20 / none 18；`P` 引用 90 行 |
| 证据态分布 | `IMPL-GATE` 8 / `IMPL-PART` 27 / `SPEC-ONLY` 6 / `DESIGN` 39 / `GAP` 28 |
| 实施优先级 | P0 69 / P1 36 / P2 3 |

> **证据边界**：仓库内静态设计契约、候选卡、目录、评测脚本、映射台账与验证记录均不构成生产运行证据，不授予 Sage 产品源码修改、发布、真实经营动作或专家已胜任的授权。`paper_to_skills` 的 Skill/Playbook/工作流/专家卡仅是方法与候选供给层，不是企业已验证 SOP。

## 目录结构

```text
Sage-Native-soul/
├─ README.md                  本入口
├─ AGENTS.md                  协作入口与正式交付索引
├─ CONTEXT.md                 标准经营术语表
├─ LICENSE                    MIT License
├─ docs/
│  ├─ architecture/           决策总册、六仓 MECE 审计
│  └─ product/                总纲、模块详案、离线蓝图 HTML
├─ drafts/
│  ├─ analysis/               专家能力矩阵、D-60/D-61 基线映射与草案
│  └─ scripts/                草稿生成与校验脚本
├─ .github/workflows/pages.yml GitHub Pages 部署工作流
├─ .kiro/                     计划与进度记录
└─ tmp/                       易失工作区（不纳入 Git 版本管理）
```

`tmp/` 保存截图、临时验证输出与本地缓存，按项目治理规则保持为临时产物，不随仓库发布。

## 维护规则

- 收到新的明确决策答复时，先更新[决策总册](docs/architecture/sage-decisions-native-agenticos-stable.md)，再同步四件套 PRD、术语表与离线 HTML，保持“一条事实只有一个家”。
- 六仓能力来源与候选供给口径变更时，同步更新审计报告、离线 HTML 与 [D-61 映射台账](drafts/analysis/analysis-six-repo-capability-mapping-draft-20261215.md)。
- 所有本地链接、锚点、浏览器交互与离线验证以修改后的校验脚本重新执行；静态文档不替代真实产品运行、影子对照或生产验证。

## License

MIT License，见 [LICENSE](LICENSE)。
