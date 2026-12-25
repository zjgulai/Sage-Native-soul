---
title: 批次 C 净室打样 01｜零共享独立复核核与反假绿套件
doc_type: analysis
module: capability-ingestion
topic: batch-c-cleanroom-ontokit-zero-shared-checker
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 净室打样 01｜零共享独立复核核与反假绿套件

> 净室打样件，不是已上架资产。证据上限 `M2-synthetic`；没有独立验收人具名签认，不写 `succeeded/approved`，不进 `AccessPlan`，不修改 `contracts-pin.json`。源版本与文件 SHA-256 原引 `tmp/sage-batch-c/ontokit-cleanroom-source-lock.json`（2026-12-25 盘点：该锁文件未找到，待重新生成）。

## 1. 冻结点与取件范围

- 源仓：`zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016`（MIT、public、非 fork）。
- 取件文件：`src/ontokit/schema.py`、`src/ontokit/independent_checker.py`、`src/ontokit/ast_probes.py`、`src/ontokit/mutate_runner.py`、`scripts/verify_all.py`、`domains/ad_performance_attribution/dist/contracts.py`、`tests/test_zero_shared_logic.py`。
- 排除：品牌域原始 `domain.yaml`、`artifacts/workbench/workbench-bundle.json`、私有兄弟仓 wiring diff、所有真实业务数值与本机路径。
- 扫描：对取件文件做禁源标识、真实商品编码字面量、本机绝对路径扫描，仅 `soul_bridge.py:60` 的禁词规则本身命中（预期存在，不属于本件取件范围）；无真实商品编码、无本机绝对路径、无禁源代码标识符。
- 已执行验证：`env -u SAGE_HUB python3 -I scripts/verify_all.py --require-web` → `VERIFY_ALL: PASS (passed=7/8, skipped=1, duration=104.14s, exit=0)`；Gate 1/2/3/4/5/6/8 PASS，Gate 7 跨仓 shadow replay 离线跳过。

## 2. 能力落点与价值流

| 能力 | fit | Sage 侧要补的具体部件 | 价值流 |
|---|---|---|---|
| `D07-01` | candidate | 独立复核核与编译核物理隔离：以 AST 导入闭包断言 `compiler/schema ∩ independent_checker/ast_probes = ∅`；独立 SHA-256 与枚举校验不得复用编译侧 helper | `CVS-04` |
| `D07-03` | candidate | 六类变异算子：悬空冲突 ID、冲突主题错配、非法 TODO 晋级、crosswalk note 丢失、锁文件篡改、bypass ratchet 破例；每类须在隔离沙箱被捕获且返回预期错误码 | `CVS-04` |
| `D07-04` | candidate | 不可篡改保障结论：lock_version/domain_id 不符、bundle_sha256 不符、内嵌摘要不符、逐条目摘要不符四类 fail-closed 异常 | `CVS-04` |
| `D10-07` | supporting | 反假绿实验必须在隔离临时副本执行，禁止在真源目录内做破坏性实验；每例有 expected_codes 与 caught 判定 | `CVS-04` |
| `D09-10` | supporting | 确定性编译两次导出字节相同，摘要与 provenance receipt 绑定 | `CVS-04` |

## 3. 净室重写规格（M1）

1. **不复制字节**：只把上述机制改写成 Sage 侧模块与测试用例；保留 fail-closed 语义、错误码形状和隔离不变量，不复制源仓品牌、数值或文档段落。
2. **隔离不变量**：编译侧与复核侧不得共享 hash、枚举、schema 或校验 helper；测试必须断言双向导入闭包，不能只断言当前模块 imports。
3. **反假绿**：变异实验不得用 `sys.exit` stub 或伪造退出码；每个算子在隔离副本修改一个字段，调用真实复核函数，断言返回报告中含 `expected_code`。
4. **保障结论不可篡改**：摘要不匹配一律拒绝；未知枚举、悬空指针、pending 冲突升级为 enforced 一律硬失败；禁止静默回落。
5. **权限与数据边界**：只读、合成 fixture、无外部写、无真实租户数据；错误码与状态映射按 Sage 现有契约语义，不另造第七类资产。

## 4. 合成夹具与验收（M2 上限）

- 正向：合成 domain fixture 通过编译 → 独立复核 → 摘要一致；两次导出字节相同。
- 负向 1：在隔离副本注入悬空冲突 ID，复核必须拒绝并返回对应错误码。
- 负向 2：把 `TODO-confirm` 直接晋级为 enforced，复核必须拒绝。
- 负向 3：篡改 bundle_sha256 或条目摘要，复核必须拒绝。
- 负向 4：在 bypass scan 中把 clean 的 `max_allowed_occurrences` 设为正数且无 tracked debt，复核必须拒绝。
- 负向 5：让编译侧与复核侧共享一个 hash helper，AST 零共享测试必须失败。
- 勘误（2026-12-25）：上面只列了 4 类变异负例（悬空冲突 ID、TODO 晋级、bundle/条目摘要篡改、bypass 阈值）+ 零共享 helper 例；“冲突主题错配”“crosswalk note 丢失”两类夹具尚未补，6/6 口径在补齐前不得引用。
- 证据上限：`M2-synthetic`；不接真实商家、不做生产写、不进入 `M3/M4`。

## 5. 六联单缺口（不得伪闭合）

| 项 | 当前 | 缺口 |
|---|---|---|
| 资产与净室声明 | 源 SHA 与文件 SHA 已锁；|D-78 七字段与独立审查人签认未闭环 |
| Sage 挂载与接口适配 | 目标为内部复核库/CLI，未绑定 engine_interface_version | 需确定是否走 `ext-rubric-v1` 或内部库；未升 Pin |
| 输入/交付与确定性边界 | 合成 fixture、确定性断言已定义 | 需与 Sage 现有错误码/契约对齐 |
| 生命周期与退出锁 | 只读、无持久外部副作用 | `AccessReceipt`、退出六动作未纳入本打样 |
| 回放与场景覆盖 | 源仓 24/24 mutation PASS | 需在 Sage 侧重放并留独立复验记录 |
| 四方签认与缺口 | 制作方草案 | 独立验收人、发布责任方、冲突声明均待补 |

## 6. 结论

本件证明 `lightweight_ontology` 的零共享独立复核核与反假绿套件是可净室重写、可 M2 合成验证的 P0 实现级小件；按终稿 04→02→01→03 顺序在 04/02 前置门闭合后方可进入 Sage 侧建设（2026-12-25 勘误：原“可优先进入”表述作废）；当前只完成 M1 规格草案与源侧实跑证据，不具备接入、签认或上架资格。Gate 7 跨仓 shadow replay 离线跳过，D-78 独立审查人签认仍缺，禁止据此扩面到首批 18 包。
