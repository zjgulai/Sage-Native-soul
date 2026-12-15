---
title: Sage Native AgenticOS｜PRD 与六仓能力参照入口
doc_type: other
module: sage-native-soul
topic: repository-readme
status: stable
created: 2026-12-15
updated: 2026-12-15
owner: self
source: human+ai
---

# Sage Native AgenticOS｜Sage-Native-soul

Sage 跨境品牌 **Native AgenticOS** 的官方 PRD、决策总册、六仓 MECE 能力规划审计与离线交互式参照蓝图。本仓库是经营架构与工程开发的标准参照，不是 Sage 产品源码仓库。

## 在线浏览（GitHub Pages）

- 入口：[https://zjgulai.github.io/Sage-Native-soul/](https://zjgulai.github.io/Sage-Native-soul/)
- 离线蓝图页面：[sage-prd-native-operating-system-blueprint-stable.html](https://zjgulai.github.io/Sage-Native-soul/product/sage-prd-native-operating-system-blueprint-stable.html)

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

- [决策、案例与方案总册（D-01～D-61）](docs/architecture/sage-decisions-native-agenticos-stable.md)：全部 61 项已确认决策的唯一权威正文。
- [标准经营术语表（103 项）](CONTEXT.md)：统一产品、设计、研发与经营语言。
- 最近落盘：
  - **D-59 / D-60**：专家职责槽基线、fixture 评测设计、9 个 MGT P0 证据规格与 `DutySlot` / `CapabilityCandidate` / `CompetencyEvidence` 三类独立核心实体（22→25）。
  - **D-61**：将 `paper_to_skills` 纳入为第六仓关联能力来源与候选供给层（来源缩写 `P`）；108 项能力、证据态、优先级与 P0/P1/P2 数量保持不变。

## 当前基线速览

| 项目 | 基线 |
|---|---|
| 正式决策 | 61 项（D-01～D-61） |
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
