---
title: P2/P3 批次准入演练解锁评审报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: p2-p3-unlock-review
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P2/P3 批次准入演练解锁评审报告（草稿）

> **评审对象**：P2（绑定型：`paper_to_skills` / `Career_map` 等）与 P3（工作台与服务型：连接器 / 独立工作台仓）批次的启动申请。  
> **评审依据**：[分批规划与 SOP](analysis-capability-ingestion-batch-plan-draft-20261220.md) §3「启动条件 = P1 SOP 复盘冻结后」、[CIG 地基规范](analysis-cig-substrate-and-binding-channels-draft-20261220.md) §5「解锁判据」、用户 2026-12-20 拍板「后续批次依然要记得等第一批次有了完整的经验和SOP 之后继续落定」。

---

## 0. 评审结论：【维持锁定（DENY / KEEP LOCKED）】

**综合裁定**：**条件不满足，P2 与 P3 批次严禁解锁启动，继续维持在闸门锁定状态。**

---

## 1. 四项硬门对账核验

| 检查项 | 解锁硬性前置判据 | 当前实态与对账结论 | 门禁结论 |
|---|---|---|---|
| **硬门 1：P1 SOP 闭环演练** | 至少完成 1 个工具类、1 个技能类（skill）、1 个工作台类（workbench）的端到端真实测试演练，形成正反例实操手册 | 当前仅完成了 `plugin_hub`（工具类）的设计推演打样，四方签认仍为 PENDING；`voc-workbench`（工作台）与 `paper_to_skills`（技能类）尚未完成六联单实操演练。 | **FAIL（未达成）** |
| **硬门 2：绑定通道升 Pin** | `capability-binding` 完成对四类资产（skill/kb/workbench/extension）通道扩充，通过三仓锁步发版正式生效 | 当前线协议契约 [capability-binding.v1.json](../../docs/contracts/bindings/capability-binding.v1.json) 仍仅含 `workflow`(6) 与 `tool_service`(2)，四类通道扩展仍处于草案态，未升 Pin。 | **FAIL（未达成）** |
| **硬门 3：三权分离人员到位** | `Sage-2.0` `/internal/store-official/` 评审台具备 3 名互异实名工作人员账号，具备签发 `ORV-*` 评审单能力 | 现网账号数量与三权分离审核流程尚未在线上完成实证核验。 | **FAIL（未就绪）** |
| **硬门 4：源版本与依赖闭环** | 首批候选仓不可变版本锁与上游依赖闭环，不带未清上游依赖冲刺 | `voc-workbench` 虽根目录补入 MIT，但核心依赖 `~/project/ai_nlp_voc/` 仍无 LICENSE 且证据等级仅为 L2。 | **FAIL（未闭合）** |

---

## 2. 贸然解锁的风险与系统性危害

1. **产生死链与伪装绑定**：在 `capability-binding` 契约未升 Pin 前强行推进 P2（`paper_to_skills` 等技能仓），会导致产出的技能包在桌面端无法通过标准线协议挂载到专家席位，退化为无机读通道的「口号式接入」。
2. **破坏质量闸门红线**：第一批快赢仓中尚无任何一仓完成独立验收人（D-77）书面实签，在缺乏首战全流程真实闭环经验的情况下横向泛化到更复杂的技能与服务仓，将导致未经严格净室清洗的代码和品牌资产外溢。

---

## 3. 解锁路线图与下一步建议

为安全解锁后续批次，下一步工作重点应收敛于闭环 P1 遗留项，而非扩大战线：
1. **完成 `voc-workbench` 六联单与深跳转实操打样**：跑通工作台类的受控 Deep-link 与只读 MCP 描述符装配。
2. **完成 1 个最小 Skill 的净室抽取演练**：从 `paper_to_skills` 中选取 1 个 P0 级技能原型，走完 AST 扫描与 `SKILL.md` 打包。
3. **完成 `capability-binding` 三仓锁步升级准备**：在灵魂仓契约层发起升版评审，经双仓 Consumer Test 通过后更新 SHA-256 Pin。
4. 完成上述三项后，再次召开 P2/P3 解锁评审。
