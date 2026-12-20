---
title: P1-C paper_to_skills 最小技能包净室抽取与六联单设计案（草稿）
doc_type: analysis
module: capability-ingestion
topic: paper-to-skills-minimal-skill-pilot
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-C paper_to_skills 最小技能包净室抽取与六联单设计案（草稿）

> **目标**：以 D-61 第六仓 `paper_to_skills` 的 `paper-萃取` 技能为 `skill` 类型最小原型，完成元数据/许可/净室扫描与六联单设计填报，为后续 `skill` 类资产准入建立可复制的样板。  
> **声明**：本文件为设计推演案与拟议规格，不代表已完成 M1→M2 准入或已获独立验收实签；在许可文件补齐、独立验收签认（D-77）与实跑校验完成前，不得宣称生产放行。

---

## 0. 打样对象与元数据实况（2026-12-20）

- **源仓**：本地 `~/project/paper_to_skills/`（D-61 六仓之一，来源缩写 `P`）；分支 `feat/p0-sage53-outbound`，HEAD `7321540afb017f6339340a60ccf2feaa53890118`（2026-12-20 04:58:59 +0800）。
- **候选技能**：`paper2skills-skills/paper-萃取/`（源 SKILL.md 版本 `0.1.0`；最近变更 commit `a68b0d4`，2026-12-01）。
- **文件清单与 SHA-256**（实测）：

| 文件 | 大小 | SHA-256 |
|---|---:|---|
| `paper2skills-skills/paper-萃取/SKILL.md` | 6,049 B | `ae69bd6ba18500b2936b4a4454cae5019e97518273bc6175b238bce048613b53` |
| `paper2skills-skills/paper-萃取/test_prompt_input.md` | 4,418 B | `ba17404564f0cc668fad0305930e80872320768922949e63c4f4138a41f9846e` |
| `paper2skills-skills/paper-萃取/evolve/evolution-log.md` | 1.4 KB | `b835743bbcd913c2d6cc60fa92a623f62247fd661201b91384313dc75872c14a` |
| `paper2skills-vault/07-资源库/MasterPrompt.md`（核心生成模板） | 14,326 B | `e84863076549c8540dcd3626d035e6961f741b1b8c9ecb0f6b7def0b6fa6d39c` |

- `paper-萃取/` 目录内**无 `scripts/` 目录**，仅 SKILL.md、test_prompt_input.md、evolve/（含 round-1 的 7 份演进文件）；引用的 `paper2skills-skills/paper-审核/scripts/validate_evidence_ledger.py` 在源仓存在。
- **许可**：`README.md` 末尾 `## License` 写明 `MIT`，但仓库根目录经查找**无 `LICENSE` / `COPYING` 文件**。按 CIG 许可门，许可文件缺失，判定为「声明 MIT、文件待补」，当前不闭合。

---

## 1. 三查（D-63）实测

| 检查项 | 结论 | 依据 |
|---|---|---|
| ① 许可 | **待闭合**：README 写 MIT，但仓根无 LICENSE 文件 | `README.md` License 段；仓根查找无 `LICENSE*` / `COPYING*` |
| ② 内容剥离 | 三份源文件 + MasterPrompt 对以下模式扫描均 **0 命中**：机器绝对路径、ASIN、凭据模式、品牌关键词、`BOS` / `SRC-009/015/179`、净室专有词、邮箱 | 按 `gate_5_cleanroom_and_pii_hygiene` 的同类正则做定向扫描；非全仓 AST |
| ② 业务域参数化 | `SKILL.md` 与 `MasterPrompt.md` 中出现「母婴出海」业务域表述；迁移到 Sage 时需改为通用跨境经营或参数化，不绑定单一品类 | 源文件正文 |
| ③ 数据范围 | `test_prompt_input.md` 为论文 `arXiv 1801.05045` 的摘要/算法/公式说明，无真实卖家经营数据或 PII | 源文件正文 |

---

## 2. 最小技能包六联单（设计填报）

依据《六类能力面向 Sage 的接入与验收标准》（`docs/api/sage-standard-six-type-access-and-acceptance-stable.md` §4.1）设计填报：

| 联单项目 | 设计填报内容 | 状态 |
|---|---|---|
| **第 1 联：资产与净室声明** | 拟议 slug `skill-paper-extraction`，版本 `0.1.0`（取自源 SKILL.md）；`asset_type: skill`（E91）；来源 `paper2skills-skills/paper-萃取/SKILL.md@ae69bd6b…` + `MasterPrompt.md@e8486307…`；SPDX 许可 MIT（**待补 LICENSE 文件**）；定向扫描无专有词/PII/品牌命中。 | **设计就绪（待许可文件、待正式净室扫描记录）** |
| **第 2 联：Sage 挂载与接口适配** | 桌面归口桶 **`扩展`**；语义接口标识 `skill-cv-v1`；宿主最低版本待定。源 SKILL.md Frontmatter 只有 `name`/`description`/`version`，**缺** `applicable_scopes`、`required_knowledge_tiers`、`required_calculators`、`permission_ceiling: read_only`，须按技能包标准补齐。 | **待补齐 Frontmatter** |
| **第 3 联：输入、交付与确定性边界** | 输入：论文标题/作者/arXiv ID/摘要/算法/关键公式/PDF；输出：Skill 卡片 Markdown、`claim-ledger.json`、Python 代码模板、verification_report。源技能含 arXiv 下载、写 `paper2skills-vault` 路径、运行 `pytest` → 须改为 Sage 受控工具服务、read_only 上界且无越界外联；不涉及四类确定性核算器（`required_calculators: []`）。 | **待改写与收口** |
| **第 4 联：生命周期与退出锁** | 按标准接入 `AccessPlan`/`AccessReceipt` 四态回执、六动作退出与 `#WO-*` 共享依赖锁；本工具服务形态尚未绑定。 | **待绑定** |
| **第 5 联：回放与场景覆盖** | 拟覆盖 `SK01`（方法入口、代表任务与反例）、`SK02`（多专家按任务装配同一 Skill、必要依据或工具无权）与 `RG-01～RG-07`。 | **未执行** |
| **第 6 联：四方签认与未结缺口** | 制作方 / Sage 接入方 / 独立验收方 / 发布方：均 **PENDING（未签认）**；未结缺口：根 LICENSE 文件缺失、Frontmatter 四字段缺失、外网下载与脚本边界未收口、正式净室扫描未运行。 | **未签认（阻断正式放行）** |

---

## 3. 供给准入七维门禁（GATE-ADM-7D）对照

维名以 `CONTEXT.md` 为唯一真源（2026-12-20 已对齐）：

1. **来源与许可已核验**：**PENDING**（README 写 MIT，仓根无 LICENSE 文件，许可门未闭合）。
2. **官方源签名与版本锁有效**：**PENDING**（文件 SHA-256 已实测，尚无 Ed25519 签名，未回填 CIG 台账 `source_revision`）。
3. **契约与安全边界已验证**：**PENDING**（Frontmatter 缺字段；源技能包含 arXiv 下载与 pytest 执行，未做沙箱化改写）。
4. **独立验收已签认**：**PENDING**。
5. **当前主体或租户已获授权**：**PENDING**（未挂载、未授权）。
6. **本地或受控运行依赖已就绪**：**PENDING**（未在冻结环境实跑）。
7. **版本与有效期处于活跃窗口**：**PENDING**（版本 `0.1.0`，未设有效期）。

---

## 4. 接入反例设计断言（未实跑）

- 缺必需输入（无论文内容/无 arXiv ID）时返回 `INDETERMINATE_MISSING_INPUT`，不得编造卡片内容。
- 脚本越界读写文件或发起非白名单外联网络被拒，验证 `SK01`/`SK02` 边界。
- 权限请求超出 `read_only` 上界时由签发端拒 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`。
- 拒绝 `M0` 候选卡未经 `M1→M2` 直接上架；拒绝把 Skill 测试通过汇报为专家 `M4` 胜任。
- **以上均为设计断言，尚未执行。**

---

## 5. 与 paper_to_skills 最新 outbound 参考面的关系

- 源仓 HEAD `7321540` 新建了隔离的 outbound 参考出口（`outbound/manifest.json`：`skill_count: 1726`、`state: preparing`、`acceptance: not_evaluated`；ADR 明确 `reference_only`，不生成可挂载 `SKILL.md` 包、不宣称 53 席接入）。**本抽样不是 outbound 目录**，取自 `paper2skills-skills/paper-萃取/` 的源技能文件；后续不得把 outbound 目录误当最小技能包。
- 本原型是 `skill` 类的**准入格式样板**（技能制作者使用方法），不等同于服务 53 席的业务技能卡；业务卡后续从 vault 中按席位选取。

---

## 6. 下一步阻断与顺序

1. 由 `paper_to_skills` owner 在仓根补 MIT `LICENSE` 文件（外部仓写操作需单独授权，本轮未改）。
2. 起草合规 Frontmatter（补 `applicable_scopes` / `required_knowledge_tiers` / `required_calculators` / `permission_ceiling: read_only`），并将「母婴出海」参数化。
3. 以正式净室扫描器（AST/skill 安全扫描）重跑并留存报告；回填 CIG 台账 `source_revision`。
4. 完成 `SK01`/`SK02` 合成夹具实跑与 D-77 四方签认后，方可进入 `M1→M2`；在此之前 P2/P3 继续锁定。
