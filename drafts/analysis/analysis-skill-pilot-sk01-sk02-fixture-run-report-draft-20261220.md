---
title: P1-C paper-萃取 技能包 SK01/SK02 合成夹具实跑演练报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: skill-pilot-sk01-sk02-fixture-run
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-C paper-萃取 技能包 SK01/SK02 合成夹具实跑演练报告（草稿）

> **声明**：本报告为「合成夹具 dry-run（`L2-fixture-or-dry-run`）」实测记录，不是 Sage 运行时真实挂载/装配验收，也不是独立验收（D-77）实签。所有断言在夹具层执行，不能据此宣称 SK01/SK02 正式通过或进入 M2。

---

## 1. 运行事实

- **执行脚本**：`drafts/scripts/run-skill-pilot-sk01-sk02-draft.py`
- **运行命令**：`python3 drafts/scripts/run-skill-pilot-sk01-sk02-draft.py`
- **运行结果**：`{"ok": true, "total": 8, "passed": 8}`
- **证据文件**：[analysis-skill-pilot-sk01-sk02-fixture-evidence-draft-20261220.json](analysis-skill-pilot-sk01-sk02-fixture-evidence-draft-20261220.json)
- **被测对象**：`skill-paper-extraction@0.1.0`（原型来源 `paper2skills-skills/paper-萃取/SKILL.md`，SHA-256 `ae69bd6b…`；`MasterPrompt.md` SHA-256 `e8486307…`，实测与上次登记一致）
- **授权边界**：`B/C` 合成授权（D-64），无真实商家/客户数据。

---

## 2. SK01 实跑记录（4/4 夹具 PASS）

| 用例 | 场景 | 夹具断言 | 结果 |
|---|---|---|---|
| `SK01-01` | 方法入口与代表任务（合成输入） | 源技能/模板存在且 SHA-256 与登记一致；源 SKILL.md 含 ①～⑤ 五段输出结构并引用 `MasterPrompt.md`；`permission_ceiling=read_only`；`engine_interface_version=skill-cv-v1`。 | **PASS（夹具）** |
| `SK01-02` | 缺必需输入反例 | 缺 `abstract` 时返回 `INDETERMINATE_MISSING_INPUT`，不产出伪造产物（`artifact: null`）。 | **PASS（夹具）** |
| `SK01-03` | 越界读写 / 非白名单外联 / 越权反例 | 白名单内 `workspace://skill-pilot/paper-001/` 允许；`file:///etc/passwd` 与 `https://arxiv.org/abs/1801.05045` 被拒；`read_write` 请求返回 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`。 | **PASS（夹具）** |
| `SK01-04` | 在途版本隔离 | 发布 `0.1.1` 后，在途任务仍锁定 `0.1.0` 与旧 SHA，不被热更新替换。 | **PASS（夹具）** |

## 3. SK02 实跑记录（4/4 夹具 PASS）

| 用例 | 场景 | 夹具断言 | 结果 |
|---|---|---|---|
| `SK02-01` | 多专家按任务装配同一 Skill | `AGT-006` / `AGT-021` 引用同一 `skill-paper-extraction@0.1.0` 与同一 SHA，`asset_copies_created=0`。 | **PASS（夹具）** |
| `SK02-02` | 不自动绑定全部专家 | 仅显式列出的 2 席装配；其余 51 席未绑定（如 `AGT-030` 未列入）；未自动绑定全部 53 席。 | **PASS（夹具）** |
| `SK02-03` | 必要依据或工具无权时阻塞 | 缺 `K2` 授权时结果为 `BLOCKED_MISSING_DEPENDENCY`，不输出结论。 | **PASS（夹具）** |
| `SK02-04` | Skill 通过不证明专家胜任 | 未写 `CompetencyEvidence`、未绑 `DutySlot`；`skill_pass_not_expert_competence=true`。 | **PASS（夹具）** |

---

## 4. 未执行与边界（不得外推）

- **未执行真实 Sage 运行时**：桌面壳层 Skill 挂载/装配器、权限网关、`AccessPlan/AccessReceipt` 均未接；未调用 LLM 实际执行 `paper-萃取` 生成 Skill 卡。
- **未做 D-77 独立验收**：制作方自测不能替代独立复验；四方签认仍 `PENDING`。
- **六联单/GATE-ADM-7D 状态不变**：仍为「设计就绪 / 待补齐 / 待签认」，[最小技能包设计案](analysis-paper-to-skills-minimal-skill-pilot-report-draft-20261220.md) 中的 PENDING 未因本轮夹具改变。
- **仍缺许可与 Frontmatter 补齐**：`paper_to_skills` README 写 MIT 但仓根无 LICENSE 文件；Frontmatter 仍缺 `applicable_scopes` / `required_knowledge_tiers` / `required_calculators` / `permission_ceiling: read_only` 四字段（本夹具按设计值填入候选对象，不代表源文件已改）。
- **夹具 PASS ≠ SK 验收 PASS**：`python3 scripts/gate_soul_constitution.py` 结果 2～7 全绿、GATE_1 仍因本机未跟踪 `.DS_Store` 判红；该门禁不检查本夹具。

---

## 5. 下一步（若要把 SK01/SK02 变为正式验收）

1. 在冻结的 Sage 测试构建（D-76）与合成租户内，以真实 `skill` 包挂载（`AccessPlan` + 四态回执）重跑上述 8 个场景；
2. 由独立验收方复跑并签认 D-77 四项责任；
3. 补齐 `paper_to_skills` 根 LICENSE 与签名/版本锁后，方可讨论 M1→M2；在此之前 P2/P3 继续锁定。
