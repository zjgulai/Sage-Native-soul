---
title: 拟议 D-61：六仓 MECE 能力来源与 paper_to_skills 纳入
doc_type: analysis
module: sage-native-soul
topic: six-repo-source-baseline
status: draft
created: 2026-12-15
updated: 2026-12-15
owner: self
source: human+ai
---

# 拟议 D-61：六仓 MECE 能力来源与 paper_to_skills 纳入

> 本文件是 D-61 落盘前的草案文本，供追溯；用户已确认推荐方案。

## 十二之四、六仓能力来源基线（D-61）

<a id="d-61"></a>

### D-61｜六仓 MECE 能力来源与 paper_to_skills 如何纳入？

**决定**：在既有五类来源（`Career`、`VOA`、`Native-ai-organ`、`AI组织变革`、`Sage`）基础上，将 `paper_to_skills` 正式纳入 Sage 关联能力来源与能力规划审计，形成六仓 MECE 能力基线；来源缩写为 `P`。仓库定位为“论文与方法蒸馏、Skill/Playbook/专家能力供给仓”。采用方案 A：保持 10 大域、36 子模块、108 项原子能力、证据态、优先级与 P0/P1/P2 数量不变；`P(...)` 仅作候选/支撑/场景供给线索，不证明 Sage 已实现、专家已胜任或生产可用，不新增第 109 项原子能力。官方审计报告更名为《六仓 MECE 能力规划抽取与一致性/完整性审计报告》，文件名为 `docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md`；离线 HTML 的 MECE 能力规划全量抽取矩阵标题同步改为“六仓 MECE 能力规划全量抽取矩阵”，并更新六仓基线、来源筛选与边界说明。按六仓映射台账，108 个能力中 `candidate` 13、`supporting` 57、`context` 20、`none` 18；有 P 引用 90 行，`none` 行不强行补 P；映射逐项记录在 [六仓映射草稿](../../drafts/analysis/analysis-six-repo-capability-mapping-draft-20261215.md) 与对应 JSON。

**案例**：`D04-06` B01 机会洞察与商业论证引用 `P(候选:04-供应链/06-增长模型/07-NLP-VOC/wf-d-选品扫描/…)`，`D04-10` 定价促销引用 `P(候选:17-价格优化/02-A_B实验/…)`，均只是方法与技能候选线索，不改变 `DESIGN` 证据态；`D10-01` Stitch 壳层、`D03-01` 事件溯源账本等平台实现仍为 `none`，不强行补 P。paper_to_skills 当前快照 HEAD 为 `6098b8cd6a4a2e69740b562a8ee9f217d1a9ae2e`（2026-12-15 只读核验），其 Skill/Playbook/工作流/专家卡均是候选供给层。

**方案**：以 `paper_to_skills` 作为第六仓来源，在审计报告、PRD 总纲、模块详案、AGENTS、离线 HTML 与校验脚本中同步六仓口径；能力表保留原证据态、优先级与决策依据，来源列追加 `P(候选/支撑/场景:...)`；六仓能力筛选器根据 `DATA.repos` 动态生成；D-61 只调整能力来源与候选供给边界。

**备选与取舍**：方案 B）六仓重新 MECE 抽取：会重新定义 108 项原子能力、10 域结构、证据态与 P0/P1/P2，需显式覆盖 D-60“不新增第 109 项”口径，改动和重算成本高；方案 C）仅改标题与基线表：改动最小，但会留下六仓口径与矩阵来源不一致的悬空，不采用。方案 A 的代价是必须维护逐能力候选供给台账，且不能把候选数量写成覆盖。

**待确认**：1）paper_to_skills 后续资产更新时按 D-44 采用关系与受控接续复评，并刷新快照；2）逐能力映射台账 `candidate/supporting/context/none` 需业务 owner 复核内容质量；3）若未来决定将 paper_to_skills 资产升级为新原子能力，须另立显式决策。[Q61](../../docs/architecture/sage-decisions-native-agenticos-stable.md#q61-source) · [验证边界](../../docs/architecture/sage-decisions-native-agenticos-stable.md#expert-gap)

[返回索引](../../docs/architecture/sage-decisions-native-agenticos-stable.md#index)
