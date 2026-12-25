---
title: 批次 C 重铸计划与首轮净室打样（草稿）
doc_type: analysis
module: capability-ingestion
topic: batch-c-recast-plan-cleanroom
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 重铸计划与首轮净室打样（草稿）

> 本轮把批次 A 已纳入的 110 仓（104 旧卡保留仓 + 6 批次 B 新仓）从「仓源基线」推进到「六类基础资产 × 108 原子能力 × 13 价值流」的可施工索引；同时按 D-78 对 `lightweight_ontology` 的首条 P0 小件做净室打样。本轮只产出设计与证据，不发 `AccessPlan`、不升 Pin、不进入 `/internal/store-official/`、不改宪法定数、不宣称专家 M4 胜任。

## 0. 权威输入与边界

- 108 能力 / 10 域 / 36 子模块：`tmp/sage-distill-build/catalog.json`，D-61 基线锁定 `P0 69 / P1 36 / P2 3`，不新增第 109 项；子模块落点只在权威存在时引用，不臆造逐能力硬指派。
- 六类资产标准：`docs/api/sage-standard-six-type-access-and-acceptance-stable.md`（D-12 E86～E99；`workflow / workbench / skill / knowledge_base / extension_package / tool_service`；组合层 `expert_template / industry_bundle` 另算，禁与六类混算分母）。
- 13 价值流：`docs/product/sage-prd-modules-and-nodes-spec-stable.md` Part C，`BVS-01..BVS-09` + `CVS-01..CVS-04`。
- 净室边界：D-63 三查、D-78 独立非侵权设计记录、`BOS/SRC-015/SRC-017` 零命中、`D04-05` 卖家脱敏、六联单、GATE-ADM-7D / GATE-RUN-7D、三权分离、五道硬门均按正式标准执行；本轮打样只到 M1 净室规格/M2 合成夹具证据上限，不跨 M3/M4。

## 1. 104 旧卡重铸计划（MECE 分工）

批次 A 已纳入 110 仓；批次 B 深读 6 个新仓，其中 4 个 fork 与 2 个自有仓均已出 source-fit 卡。因此批次 C 的排产范围为 104 张旧卡（104 旧卡 + 6 批次 B 新仓 = 110 纳入仓，含 2 个 `yueguz-jojo` 私有仓；`lightweight_ontology` 已计入批次 B 的 6 张新卡）。批次 C 不再重新发现仓，只重铸已有仓；本报告以下 C1–C4 桶对 104 旧卡做排产，6 个新仓沿用批次 B 卡，不重复计数。

重铸分四桶，桶间互斥、桶内可并行，桶的划分仅表示**启动先后**，不改变许可结论、采用态或 D-61 基线：

| 桶 | 数量 | 判据 | 启动动作 |
|---|---:|---|---|
| **C1 公开许可 + 强证据** | 13 | 非私有、MIT/Apache/CC0、旧卡 `candidate>=3` | 优先重铸六类资产；由源码卡生成六类资产卡与能力边 |
| **C2 公开许可 + 弱证据** | 39 | 非私有、开放许可、旧卡 candidate<3 或非 none | 只复核已有 supporting/context 边，避免制造 candidate 通胀 |
| **C3 私有/许可门阻塞** | 14 | 私有或 `NOASSERTION`/混合许可，且有 candidate>=3 或 supporting>=10 | 做 CIG 拒收卡，不抽源码字节；待 owner 授权/D-78 后再启用 |
| **C4 参考/归档** | 38 | 无 candidate 且旧卡 verdict=reference/archive，或私有低证据 | 仅维护反向索引与由谁取代的指针，不进施工队列 |

对账：`13 + 39 + 14 + 38 = 104`（旧卡口径）；加批次 B 的 6 张新卡后，批次 A 纳入集 `104 + 6 = 110` 全部有卡，0 重复、0 遗漏。完整逐仓优先级见 `tmp/sage-batch-c/retention-prioritization.json`（主进程派生，非新的法律/采用裁定）。

**C1 首波 13 仓**：`paper_to_skills`、`AI-Native-Organization`、`Career_map`、`Sanbao`、`kb`、`mas_router_method`、`audits`、`inverse_engineer`、`ABI-Shopify`、`Kb2Agent`、`flowagentic-training-playbook`、`Insight_hub`、`lute-momcozy-platform`。先做 `paper_to_skills`/`Career_map`/`kb` 的候选边主源裁定，因其旧卡风险标记最高；`Sanbao` 作为 D-61 基线只抽差异模式，不整仓搬运。

**C3 硬阻断**：`BOS`、`red`（旧卡永久禁抽）、`data_achieve`、`Reddit_VOC`、`pmo`、`SI-Agent`、`SV-Agent`、`AD-Agent`、`ai-nlp-voc`、`GEO-Agent` 等维持 L0；私仓内容不进净室，不因批次 C 重铸而解锁。

## 2. 重铸输出格式（每仓一卡）

每仓输出机器卡 + 人读摘要两件套。机器卡字段为：

1. `repo / source_revision / old_tier / old_verdict / old_contribution_level`；
2. `assets[]`：`asset_type` 六类之一、`title`、逐文件+行号锚点、`implementation_readiness`；
3. `capability_edges[]`：仅引用现有 108 个 ID、`fit` 四级、`anchor` 必填（candidate/supporting/context）；
4. `value_streams[]`：仅 `BVS-01..09 / CVS-01..04`；
5. `binding_channel`：可挂载语义接口或 `BINDING_CHANNEL_MISSING`，绝不以「存在代码」假称已绑定；
6. `risks[]` + `verdict` + `next_action`；
7. `clean_room`：BOS/SRC-015/SRC-017/ASIN/本机路径扫描结果、`D04-05` 剥离结果、`source_revision` 是否冻结。

硬约束：旧卡 `candidate` 不自动继承为候选；必须在当前 SHA 上重新找到源码锚点。发现新能力时只写现有 ID 的更强证据，不新增第 109 项。与旧卡、`capability-binding.v1.json`、首批 18 包冲突时，保留旧真源并记录待裁定。

## 3. 首轮净室打样：`lightweight_ontology`

### 3.1 冻结点与已执行验证

- 源：`zjgulai/lightweight_ontology@main` `92a42930cf6096f174d995d59406771aef39e016`，MIT，GitHub license 字段 MIT，本地工作树除未跟踪 `docs/workflows/ad-ontology-business-plan.md` 外与 HEAD 一致，取件仅限受跟踪文件。
- 只读实跑：`env -u SAGE_HUB python3 -I scripts/verify_all.py --require-web` → `VERIFY_ALL: PASS (passed=7/8, skipped=1, duration=104.14s, exit=0)`；Gate 1/2/3/4/5/6/8 PASS，Gate 7 因离线模式跳过。这是本批首条有真实冻结 SHA 运行证据的供给。
- 净室扫描：对实现核心 `src/ontokit/{schema,compiler,ast_probes,independent_checker,mutate_runner,soul_bridge}.py`、`scripts/verify_all.py`、`schemas/sage-l2-semantic-pack-v1.schema.json`、`artifacts/soul_bridge/*.json` 与 `domains/*/dist/contracts.py` 扫描 禁源标识、真实商品编码字面量、本机绝对路径三类扫描模式，仅命中 `soul_bridge.py:60` 的禁词检测正则本身（预期存在，非污染）；无真实 ASIN、无本机绝对路径、无禁抽源代码标识符。
- 边界：该仓完整文档与 `workbench_exporter.py` 仍含 Momcozy 品牌词、真实数值与私有兄弟仓引用，未获 owner 裁定前不进入净室包；首轮只取以下 4 条最小件。

### 3.2 四条 P0 小件（执行顺序以终稿 04→02→01→03 为准；前件未清不做后件）

> 2026-12-25 勘误：净室执行顺序以终稿为准：`04 → 02 → 01 → 03`（`d-topn-final.json.cleanroom_order`）。下文按 01..04 编号书写（沿用原草稿结构），执行排产以本注与终稿为准。

1. **零共享独立复核核 + 反假绿套件**（D07-01 / D07-03 / D07-04）
   - 源：`src/ontokit/schema.py:377-458`、`src/ontokit/independent_checker.py:141-145,411-743`、`src/ontokit/mutate_runner.py:493-662`、`tests/test_zero_shared_logic.py:64-76`、`domains/ad_performance_attribution/dist/contracts.py:43-75`。
   - 机制：编译侧 `compiler/schema` 与校验侧 `independent_checker/ast_probes` AST 导入闭包零交集；6 类变异算子（悬空冲突 ID、冲突主题错配、非法 TODO 晋级、crosswalk note 丢失、锁文件篡改、bypass ratchet 破例）必须在隔离沙箱被捕获；契约摘要不符 fail-closed。
   - 净室重写目标：`D07-01` 保持隔离不变量，落到 Sage 侧定名与错误码；`D07-03/D07-04` 只取反例设计与断言形状，不复制品牌域内容。
   - 验收：用合成 domain fixture 跑零共享 AST 断言 + 6 类变异捕获 6/6 + 摘要不符拒绝，证据上限 M2。

2. **纯标准库 fail-closed 契约运行时与 provenance 回执**（D08-03 / D08-07 / D09-10）
   - 源：`src/ontokit/schema.py:377-458`、`src/ontokit/compiler.py:36-43,83-131,383-481`、`src/ontokit/ast_probes.py:521-569`。
   - 机制：`VerdictContract` 的 allowed/filtered/violation + `fail_closed: Literal[True]` + RBAC 下限；`BypassScanSpec` 对 clean 强制 `max=0`、tracked_debt 要求 `max>=1` 且带债务状态；确定性排序编译两次导出字节相同；canonical hash 与 provenance receipt 绑定。
   - 净室重写目标：按现有 `docs/contracts/` schema 语义落接口，不新增第七类资产；不做真实外部写，权限封顶 `read_only`。
   - 验收：同输入两次 canonical JSON SHA-256 恒定；越权 verdict 拒绝；bypass 债务状态与阈值不一致拒绝；证据上限 M2。

3. **Sage L2 语义桥接包导出器与 D04-05 剥离门禁**（D04-05 / D08-10 / D07-08）
   - 源：`src/ontokit/soul_bridge.py:42-97,288-512,577-647`、`schemas/sage-l2-semantic-pack-v1.schema.json`、`artifacts/soul_bridge/sage-app-seller-cards.json`。
   - 机制：18 条 D04-05 规则（含场景码、BVS/CVS 码、知识层级、席位 ID、职责槽 ID、禁源、真实 ASIN 字面量）对卖家可见字段物理剥离；store semantic packs / seller cards / contracts-pin fragment 三件套按 Schema 校验；`bridge_status` 明确「L2 标准桥接产物 · 待下游双产品按发版列车消费」。
   - 净室重写目标：保留规则引擎结构与 fail-closed 语义，删除所有品牌数值；席位仅使用 `MGT-001..003 / AGT-001..050` 不可变 ID。
   - 验收：注入 `AGT-001`/`D08-05`/合成商品编码占位符/内部路径/品牌词各一例，卖家可见输出 0 命中；契约 Schema 校验通过；证据上限 M2。

4. **S0–S6 标准 SOP v4 与 30 分钟新域接入手册**（D06-04 / D08-10 / D05-06）
   - 源：`docs/workflows/lightweight-ontology-sop-v4.md:44-76`、`docs/architecture/sage-native-soul-integration-adr.md:57-64`、`artifacts/soul_bridge/soul-contracts-pin.fragment.json`。
   - 机制：S0 盘点取证 100% 相对路径 + AST 行号；S2 权威锚定不复制第二份业务数值；四步锁步发版列车；pin fragment 列 7 项 file/sha256/version。
   - 净室重写目标：转为 Sage 侧工作流 Playbook 草案，不把外部 Momcozy 数值当 Sage 经营参数；只写流程与判据，不写业务数值。
   - 验收：每步有输入/产物/退出码/失败回滚；引用 `D-78` 替代来源与净室声明；证据上限 M2。

### 3.3 打样输出与红线

- 输出位置：`drafts/analysis/analysis-batch-c-cleanroom-ontokit-{01..04}-draft-20261221.md`（逐件），机器证据留 `tmp/sage-batch-c/`。
- 命名/状态：草稿，禁入正式 `docs/` 与 `docs/contracts/`，禁修改 `contracts-pin.json`。
- 三权分离：制作/接入/独立验收/发布责任仍按 D-64/D-77；本轮没有独立验收人签名，所有证据只能标记 `M1-spec` 或 `M2-synthetic`，不得写 `succeeded`/`approved`。
- 已知限制：D-78 的 `WP-D01-06` 七字段与独立审查人签认仍未闭环（2026-12-21 台账），本轮打样不得据此扩面至首批 18 包；Gate 7 离线跳过，跨仓 shadow replay 仍未验证。

## 4. 与现有治理的关系

本轮既不改变 D-61 六仓能力来源，也不把外源仓晋升为能力基线；六类资产与组合层分开计数；D-63 来源三查和 D-78 净室记录是进入打样的前提，不是本轮自动生成的结果。P2/P3 仍锁定；首批 18 包扩面、capability-binding v2 升 pin、三仓锁步发版须另走治理流程。

## 5. 首轮执行状态

- 已完成：`retention-prioritization.json` 对 104 旧卡完成 C1–C4 分桶；（2026-12-25 勘误：`ontokit-cleanroom-source-lock.json` 在 2026-12-25 盘点中未找到，“已冻结”声明不成立，需重新生成锁文件）净室打样 01–04（零共享独立复核核、fail-closed 契约运行时、D04-05 语义桥接剥离门禁、S0–S6 SOP 与发版列车）已落草稿。
- 未执行：旧卡 candidate 主源裁定。（2026-12-25 勘误：C1 13 仓机器卡与全量覆盖矩阵已在批次 C 后续产物生成——`c1-cards.json` 13 卡/113 资产/450 边、`all-110-coverage-matrix.json` 110/178/865；原“未执行”表述作废）
- 待裁决：`lightweight_ontology` 私有 diff/内部路径/Momcozy 数值是否脱敏后对 Sage 内部可见；未裁前只保留机制与判据，不复制业务内容。
- 门禁：本轮全部草稿已通过 Sage-Native-soul 7 道宪法门，但该门禁只证明结构与禁词合规，不证明 D-63/D-78 签认、专家 M4 胜任或生产可用。

## 6. 下一步

1. 对 C1 13 仓逐个出机器卡，先做 `paper_to_skills` / `Career_map` / `kb` 的旧卡 candidate 主源裁定；
2. 由 owner 裁定脱敏边界；
3. 对四条 P0 净室规格逐件跑 Sage 侧合成夹具并留独立复验证据；
4. C1/C2 卡完成后，重算 108 能力反向索引与六类资产 × 13 价值流覆盖矩阵。
