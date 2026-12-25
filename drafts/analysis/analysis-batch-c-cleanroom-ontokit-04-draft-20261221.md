---
title: 批次 C 净室打样 04｜S0–S6 标准 SOP 与四步锁步发版列车
doc_type: analysis
module: capability-ingestion
topic: batch-c-cleanroom-ontokit-sop-release-train
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 净室打样 04｜S0–S6 标准 SOP 与四步锁步发版列车

> 净室打样件，不是已上架资产。证据上限 `M2-synthetic`；无独立验收人具名签认，不写 `succeeded/approved`，不进 `AccessPlan`，不修改 `contracts-pin.json`。源文件 SHA-256 原引 `tmp/sage-batch-c/ontokit-cleanroom-source-lock.json`（2026-12-25 盘点：该锁文件未找到，待重新生成）。

## 1. 冻结点与取件范围

- 源仓：`zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016`（MIT、public、非 fork）。
- 取件文件：`docs/workflows/lightweight-ontology-sop-v4.md`、`docs/architecture/sage-native-soul-integration-adr.md`、`artifacts/soul_bridge/soul-contracts-pin.fragment.json`、`scripts/verify_all.py`。
- 排除：文档中的品牌经营数值、真实产品编码、具体客户案例与私有兄弟仓引用；只取流程、退出码、门禁与发版顺序。
- 已执行验证：源仓 Gate 2/3/4/5/6/8 PASS，Gate 7 离线跳过；源仓 7-Gate 描述与本次配置在「S0–S6」和「Gate 1–8」两层同时存在，不混为同一编号体系。

## 2. 能力落点与价值流

| 能力 | fit | Sage 侧要补的具体部件 | 价值流 |
|---|---|---|---|
| `D06-04` | candidate | S0 盘点取证 100% 相对路径 + AST 符号或行号；S2 权威锚定不复制第二份业务数值；SHA-256 锚定与零漂移 | `CVS-02` |
| `D08-10` | supporting | 三名互异 `is_staff`：producer != verifier != publisher，签发 ORV-* 后再下发 AccessPlan；七维准入与运行门禁映射 | `CVS-01`/`CVS-03` |
| `D05-06` | supporting | 四步锁步发版列车：宪法先行 → Pin 锁对齐 → 云端扩列滚动 → 桌面公证切流；pin fragment 列 7 项 file/sha256/version | `CVS-01` |
| `D04-03` | supporting | S1 切片与 Profile 选型，含「不做清单」与切片膨胀回退判据；Profile 化作为供应制品版本治理入口 | `CVS-01`/`CVS-02` |

## 3. 净室重写规格（M1）

1. **不复制业务内容**：只重写 S0–S6 的方法、产物、退出码、失败回滚与 Gate 8 的技术验证顺序；不复制品牌数值、客户案例、真实经营参数。
2. **独立证据边界**：文档中的 `[事实]/[推断]/[待核实]/[架构裁决]` 标注保留；L1 静态检查与 L2 离线 dry-run 不得冒充 L4 生产收益。
3. **发版顺序**：宪法 D-01..D-86 先行 → `contracts-pin.json` SHA 对齐 → 云端供给扩列滚动 → 桌面公证切流；任一必选组件失败整方案 `partial_blocked`。
4. **三权分离**：制作、接入、独立验收、发布四责任分离；当前无具名独立验收签认，流程只能停在草案。
5. **Pin 语义**：pin fragment 仅作候选输入，不改权威 `contracts-pin.json`；版本、SHA 与适用范围必须显式冻结。

## 4. 合成夹具与验收（M2 上限）

- 正向：合成 domain fixture 按 S0→S6 产出每步输入/产物/退出码/失败回滚，并发版顺序满足四步锁步。
- 负向 1：S0 存在无相对路径或无 AST/行号锚点的 `[事实]` → 拒绝。
- 负向 2：S2 复制第二份业务数值权威 → 拒绝。
- 负向 3：跳过三权分离或让 producer 自签 verifier → 拒绝。
- 负向 4：pin fragment 与权威契约 SHA 不一致 → 拒绝。
- 负向 5：用离线 dry-run 结果声称生产收益 → 拒绝。
- 证据上限：`M2-synthetic`；不接真实商家、不做生产写、不进 `M3/M4`。

## 5. 六联单缺口

| 项 | 当前 | 缺口 |
|---|---|---|
| 资产与净室声明 | 源 SHA/文件 SHA 已锁、禁源扫描通过 | D-78 七字段与独立审查人签认未闭环 |
| Sage 挂载与接口适配 | 目标为工作流 Playbook 草案 | 未绑定 engine_interface_version，未升 Pin |
| 输入/交付与确定性边界 | 每步输入/产物/退出码已定义 | 需与 Sage 现有六联单字段对齐 |
| 生命周期与退出锁 | 有失败回滚与四步锁步 | AccessReceipt、六动作退出未纳入本打样 |
| 回放与场景覆盖 | 源仓 Gate 2/3/4/5/8 PASS | Sage 侧正反夹具与独立复验待跑 |
| 四方签认与缺口 | 制作方草案 | 独立验收、发布责任、冲突声明待补 |

## 6. 结论

本件把该仓的 SOP v4 与四步锁步发版列车识别为 `D06-04/D08-10/D05-06` 的可净室重写流程件；当前只有 M1 规格与源侧证据，不构成接入、上架或经营结果结论。Gate 7 离线跳过与 D-78 独立审查人签认缺失仍是扩面硬阻。
