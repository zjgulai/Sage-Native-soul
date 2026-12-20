---
title: SK01-02 / SK02-02 / SK02-04 运行时缺口补齐复验报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: sk-gap-closure-frozen-runtime
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# SK01-02 / SK02-02 / SK02-04 运行时缺口补齐复验报告（草稿）

> 基于 [冻结运行时复验报告](analysis-skill-pilot-sk01-sk02-frozen-runtime-report-draft-20261220.md) 的三项未覆盖/部分覆盖项，在冻结 Sage `d8b04e2`（0.2.11）与冻结 Store `abc5ce6` 上补跑探针。结果：**SK02-02 与 SK02-04 补齐到运行时证据；SK01-02 在冻结构建里不存在实现，需重冻或补前置校验**。

## 1. 结果总览

| 用例 | 本轮结论 | 关键证据 |
|---|---|---|
| `SK01-02` | **未闭合（需重冻）** | 冻结 `d8b04e2` 的 `apps/sage-shell` 中 `git grep INDETERMINATE_MISSING_INPUT` 命中 0 文件；该实现在冻结之后的 `ecf755f9d`（2026-12-19）才加入 |
| `SK02-02` | **PASS（冻结探针）** | 冻结 `EXPERT_PRESET_BUNDLES`：53 席 / 251 唯一 skill / 单 skill 最大覆盖 4 席（`customer-voice-analyzer`），无 skill 绑定全部 53 席；`capability-binding.v1.json` 只列 3 个显式席位（AGT-006/023/030） |
| `SK02-04` | **PASS（冻结 Store 探针）** | 冻结 Store `abc5ce6` 临时 Django 测试：`skill` 候选三权评审 publish 后，`CapabilityCandidateRecord` 写入 published 供给台账、供给侧 `CompetencyEvidenceRecord` 仅 `independent_staff_verifier` 记录，`DutySlotEvent` 计数 0 |

## 2. 分项说明

### SK01-02 缺必需输入 → `INDETERMINATE_MISSING_INPUT`
- 冻结 `d8b04e2` 无任何 `INDETERMINATE_MISSING_INPUT` 实现；无法在冻结构建中执行该断言。
- 冻结后的 Sage main `545090383` 已包含 `ecf755f9d`（W2-2a 确定性核算器）；在 main 只读实跑：
  - `deterministic-calculators-contract.spec.ts`：17 passed（含 4 个核算器三态诚实弃权断言）；
  - `cold-start-skills-cleanroom.spec.ts`：3 passed。
- **最小补齐路径（待有权方确认）**：按 D-86 #12「消费测试分支合入 main 后以新 main 重冻」条款，把被验 Sage 基线从 `d8b04e2` 重冻到 ≥ `ecf755f9d` 的提交（如 `545090383`）并复跑 SK01-02；或新增 skill 级输入前置校验来返回该状态。本轮未改 D-76 冻结基线。

### SK02-02 不自动绑定全部专家
- 在冻结 `d8b04e2` 临时 vitest 探针（`test/sk-gaps-frozen-runtime.spec.ts`，验证后删除）通过：遍历 `EXPERT_PRESET_BUNDLES`，53 席共 251 个唯一 skill，最大共享面为 4 席（`customer-voice-analyzer`，`AGT-006/036/038/039`），不存在全席自动绑定。
- `capability-binding.v1.json` 现有 8 条绑定仅涉及 3 个 distinct seat（`AGT-006`、`AGT-023`、`AGT-030`）。

### SK02-04 Skill 通过不证明专家胜任
- 冻结 Store `abc5ce6` 临时 Django 测试通过：提交 `asset_kind='skill'` 候选 → 独立验收人 verify 五道门 → 第三名 staff publish（200）。观察结果：
  - `CapabilityCandidateRecord(candidate_ref='skill:skill-paper-extraction@0.1.0', admission_state='published')` 存在；
  - 供给侧 `CompetencyEvidenceRecord` 存在且 `verifier_role='independent_staff_verifier'`（仅供给门禁证据）；
  - `DutySlotEvent.objects.count() == 0`（无企业职责槽/胜任事件写入）。
- 同冻结 Store 基线回归：`backend.store_v2_m1_tests` 12 tests OK；`backend.store_v2_m2_tests` 10 tests OK。
- 注意：Store 的 `CompetencyEvidenceRecord` 属云端供给侧准入台账（`0002_ud04_capability_ledger`），不是 D-60 企业控制面 `CompetencyEvidence`；两者不可混名。

## 3. 边界与待办

- 本轮只在临时 worktree 添加探针测试，未提交或修改下游 Sage / Sage-2.0 源码。
- D-77 独立验收仍未签认；SK01/SK02 尚未达到正式通过。
- SK01-02 的唯一未闭合点 = 冻结 Sage 构建缺 `INDETERMINATE_MISSING_INPUT` 实现；需要你决定是否重冻（会改变 D-76 冻结基线）。

---

证据：[gap closure 证据 JSON](analysis-sk-gap-closure-frozen-runtime-evidence-draft-20261220.json) · 前置：[冻结运行时复验报告](analysis-skill-pilot-sk01-sk02-frozen-runtime-report-draft-20261220.md)
