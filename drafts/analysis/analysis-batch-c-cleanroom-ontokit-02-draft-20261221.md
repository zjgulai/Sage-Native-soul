---
title: 批次 C 净室打样 02｜fail-closed 契约运行时与 provenance 回执
doc_type: analysis
module: capability-ingestion
topic: batch-c-cleanroom-ontokit-failclosed-contract-runtime
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 净室打样 02｜fail-closed 契约运行时与 provenance 回执

> 净室打样件，不是已上架资产。证据上限 `M2-synthetic`；无独立验收人具名签认，不写 `succeeded/approved`，不进 `AccessPlan`，不修改 `contracts-pin.json`。源文件 SHA-256 原引 `tmp/sage-batch-c/ontokit-cleanroom-source-lock.json`（2026-12-25 盘点：该锁文件未找到，待重新生成）。

## 1. 冻结点与取件范围

- 源仓：`zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016`（MIT、public、非 fork）。
- 取件文件：`src/ontokit/schema.py`、`src/ontokit/compiler.py`、`src/ontokit/ast_probes.py`、`src/ontokit/independent_checker.py`。
- 排除：`domains/*/domain.yaml` 的品牌语义内容、workbench bundle、私有兄弟仓 wiring diff、真实经营数值与本机路径。
- 已执行验证：`env -u SAGE_HUB python3 -I scripts/verify_all.py --require-web` → `VERIFY_ALL: PASS (passed=7/8, skipped=1, exit=0)`；Gate 2 确定性编译与零漂移 PASS，Gate 5 12/12 entailment preserved PASS，Gate 7 离线跳过。

## 2. 能力落点与价值流

| 能力 | fit | Sage 侧要补的具体部件 | 价值流 |
|---|---|---|---|
| `D08-03` | candidate | `VerdictContract` allowed/filtered/violation 三分支 + `fail_closed: Literal[True]` + RBAC 下限 + evaluated_policies 留痕 | `CVS-03` / `CVS-04` |
| `D08-07` | candidate | `BypassScanSpec` 对 clean 强制 `max_allowed_occurrences=0`、tracked_debt 要求阈值 ≥1 且带债务状态；AST/正则旁路棘轮扫描 | `CVS-04` |
| `D09-10` | candidate | 确定性排序编译两次导出字节相同；canonical JSON SHA-256 与 provenance receipt 绑定 | `CVS-04` |
| `D06-01` | supporting | `CaliberSpec` 的 formula_expr/numerator/denominator/unit/qualifiers + disambiguation_group 必填 qualifier_badge | `CVS-02` |
| `D06-07` | supporting | `GovernanceState` 四态；hold/draft 条目进入 excluded_hold_ids，不得外发 | `CVS-02` |

## 3. 净室重写规格（M1）

1. **不复制字节**：只取字段语义、状态机与 fail-closed 断言形状，按 Sage 现有 `docs/contracts/` 契约语义重写；不复制源仓品牌数值、文档段落或业务常量。
2. **确定性边界**：canonical JSON 用固定键序与显式单位/币种；两次编译产物必须逐字节一致；摘要与 provenance receipt 绑定，缺输入返回 `INDETERMINATE_MISSING_INPUT`，禁 LLM 裸算。
3. **契约门**：三分支 verdict 必须带 `min_rbac_role` 与 `evaluated_policies`；未知枚举、悬空指针、pending 冲突升级为 enforced、bool 冒充数值阈值，一律硬失败。
4. **旁路棘轮**：clean 状态阈值必须为 0；tracked_debt 必须附债务状态与复核期；扫描范围覆盖受控实现路径，命中即拒绝。
5. **只读与权限**：不落业务写、不引入外部遥测、权限封顶 `read_only`；不新增第七类基础资产。

## 4. 合成夹具与验收（M2 上限）

- 正向：同一合成 lock 编译两次，canonical JSON SHA-256 相同，provenance receipt 摘要一致。
- 负向 1：verdict 缺 `evaluated_policies` 或 `fail_closed` 为 false → 拒绝。
- 负向 2：clean 旁路扫描阈值为正数且无 tracked_debt → 拒绝。
- 负向 3：hold/draft 条目进入外发载荷 → 拒绝。
- 负向 4：口径四则字段缺 `unit` 或 `qualifier_badge` → 拒绝。
- 负向 5：篡改 canonical 摘要后仍声称 provenance 有效 → 拒绝。
- 证据上限：`M2-synthetic`；不接真实商家、不做生产写、不进 `M3/M4`。

## 5. 六联单缺口

| 项 | 当前 | 缺口 |
|---|---|---|
| 资产与净室声明 | 源 SHA/文件 SHA 已锁、禁源扫描通过 | D-78 七字段与独立审查人签认未闭环 |
| Sage 挂载与接口适配 | 目标为内部契约运行时，未绑定 engine_interface_version | 与现有 schema 对齐后另走升 Pin |
| 输入/交付与确定性边界 | 已定义 canonical hash、缺输入弃权、只读上限 | 需冻结 formula_version 与错误码映射 |
| 生命周期与退出锁 | 无外部写 | AccessReceipt 与六动作退出未纳入本打样 |
| 回放与场景覆盖 | 源仓 Gate 2/5 PASS | Sage 侧正反夹具与独立复验待跑 |
| 四方签认与缺口 | 制作方草案 | 独立验收、发布责任、冲突声明待补 |

## 6. 结论

本件把该仓的确定性 fail-closed 契约运行时识别为 `D08-03/D08-07/D09-10` 的可净室重写小件；当前只有 M1 规格与源侧运行证据，不构成接入、上架或专家胜任结论。Gate 7 离线跳过，D-78 独立审查人签认仍缺。
