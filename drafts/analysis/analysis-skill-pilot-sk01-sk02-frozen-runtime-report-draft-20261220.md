---
title: P1-D paper-萃取 SK01/SK02 冻结运行时复验报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: skill-pilot-frozen-runtime
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-D paper-萃取 SK01/SK02 冻结运行时复验报告（草稿）

> **声明**：本轮在 D-76 冻结的 Sage 0.2.11 测试构建（`d8b04e2`）上，以 vitest 进程内加载冻结生产模块执行。不是桌面 Electron 全流程验收，不是独立验收（D-77）实签，也不是 SK01/SK02 正式通过或 M1→M2 批准。

## 1. 冻结对象与环境

- **决策依据**：D-76 / D-86 #12——冻结 Sage `d8b04e2`（0.2.11 测试构建）与 Store main `abc5ce6`（2026-12-18）。
- **冻结 Sage**：`d8b04e2726a52e74e6a90c72b3bbb96c8ac63c5c`；`packaging-sage/product.json` 版本 `0.2.11`；`apps/sage-shell/package.json` 版本 `0.1.11`。
- **冻结 Store**：`abc5ce6` 在本地 Sage-2.0 仓存在（只核对存在性，本轮未跑 Store 运行时）。
- **运行方式**：在 soul 仓 `tmp/frozen-sage-d8b04e2` 建临时 worktree；链接主工作树 `node_modules`；测试结束后移除。
- **被测技能候选**：`skill-paper-extraction` 使用源技能文件 `paper2skills-skills/paper-萃取/SKILL.md`（用于本轮挂载与扫描）。

## 2. 运行结果

| 命令（冻结 worktree `apps/sage-shell`） | 结果 |
|---|---|
| `node scripts/test.mjs run test/skill-install.spec.ts test/skill-uninstall.spec.ts test/store-v2-access-plan-e2e.spec.ts test/store-v2-access-plan-t02.spec.ts` | **4 files / 18 tests passed** |
| `node scripts/test.mjs run test/sk01-sk02-frozen-runtime.spec.ts`（临时探针，不提交 Sage） | **1 file / 5 tests passed** |

- 18 项既有冻结运行时测试覆盖：skill 安装/拒收/幂等/越界路径、skill 卸载、AccessPlan 5 类挂载与四态回执、`partial_blocked` 锁、七维门禁与技能装配。
- 临时探针 5 项：下表的 SK01-01 / SK01-03 / SK01-04 / SK02-01 / SK02-03。

## 3. SK01/SK02 八项映射结论

| 用例 | 结论 | 证据/说明 |
|---|---|---|
| `SK01-01` | **PASS（运行时）** | `mountSingleAccessPlanItem` 将 `paper-萃取/SKILL.md` 作为真实 `skill` 包挂载到 `harnessHome/skills/skill-paper-extraction`，`physicalMounted=true`、`skillBodyExists=true`；`scanSkillContentSecurity` 通过 |
| `SK01-02` | **未执行** | 冻结 Sage 0.2.11 没有 prompt 型 skill 的执行器；`INDETERMINATE_MISSING_INPUT` 在本构建仅见确定性核算器契约，无法做真实运行时断言 |
| `SK01-03` | **PASS（运行时）** | AST 扫描器拒绝注入内容（`dangerous-eval`）；`isAccessPlanItemCompatible` 拒绝 `engine_interface_version=gap-skill-v1`；知识工具边界以扫描器/兼容性检查表达 |
| `SK01-04` | **PASS（运行时）** | `inspectExistingAccessPlanComponent` 对已装 `0.1.0` 返回 `reused=true`，对 `0.1.1` 返回 `reused=false`（版本不匹配不误复用） |
| `SK02-01` | **PASS（运行时关联）** | 官方 `EXPERT_PRESET_BUNDLES` 存在多专家共享同一 skill（`customer-voice-analyzer`，含 `AGT-006`）；AccessPlan e2e/t02 中 expert+skill 装配测试通过 |
| `SK02-02` | **部分覆盖** | 预设数据中该 skill 仅 4/53 席引用（不是全席自动绑定）；尚无独立运行时 API 断言 |
| `SK02-03` | **PASS（运行时）** | 七维向量 `authorized=false` 时，`evaluateCapabilitySevenDimGate` 返回 `allPassed=false`，`unmetDimensions` 含 `authorized` |
| `SK02-04` | **未覆盖** | 冻结 Sage 0.2.11 在本轮范围内无 `CompetencyEvidence` 写入实现，无法做运行时断言 |

**汇总**：8 项映射中 5 项运行时 PASS、1 项部分覆盖、2 项未执行/未覆盖（**不是 8/8 正式通过**）。

## 4. 边界与待办

- D-77 独立验收（李梁）未签认；本轮为制作方自测，不可替代独立复验。
- 未启动桌面 Electron 全流程；无真实 `AccessPlan` 服务端与 Store 联调。
- 候选技能源的 LICENSE 文件与 Frontmatter 四字段仍待补齐；本轮未改源仓。
- 要形成正式 SK01/SK02 通过：需在冻结构建内补齐 `SK01-02`、`SK02-02`、`SK02-04` 的运行时支撑，并由独立验收人复跑签认。

---

证据：[frozen-runtime 证据 JSON](analysis-skill-pilot-sk01-sk02-frozen-runtime-evidence-draft-20261220.json) · 前置夹具记录：[SK01/SK02 夹具实跑报告](analysis-skill-pilot-sk01-sk02-fixture-run-report-draft-20261220.md)
