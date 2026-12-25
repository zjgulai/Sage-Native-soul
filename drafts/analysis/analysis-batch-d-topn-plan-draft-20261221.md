---
title: 批次 D Top-N 可施工包与重复主源裁定（草稿）
doc_type: analysis
module: capability-ingestion
topic: batch-d-topn-packages
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 D Top-N 可施工包与重复主源裁定（草稿）

> 结论先行：**当前没有无条件可施工包**。178 个资产按能力价值、实现态、绑定通道与风险打分后，高分资产全部被 D-63/D-78 三查、许可、品牌/PII、主源未裁定或绑定通道缺失中的至少一项拦住。本轮只产出 **10 个 CONDITIONAL 条件候选包（未评级）**（M1/M2 上限，不得进 `AccessPlan`、不得声称 M3/M4）。机器真源：`tmp/sage-batch-c/d-topn-final.json`；复核真源：`tmp/sage-batch-c/d-review.json`；排序真源：`tmp/sage-batch-c/topn-ranked-assets.json`。

## 1. 方法与硬门

- 输入：批次 C 全 110 仓索引、178 资产、865 能力边、108 能力反向索引、13 价值流覆盖、六类资产标准、D-61/D-63/D-78、capability-binding.v1。
- 打分只用于发现候选，不用于放行：能力边 fit × 优先级 × 证据态 × 实现态 × 绑定通道 − 风险罚分。
- 五路 adversarial review 分别审查：D-63/D-78 fail-closed、绑定通道现实、重复主源、价值流平衡、净室执行顺序。
- 硬门规则：任一门不过即出队；高分不抵消许可、PII、主源、绑定与签认缺口。

## 2. 六类 × 13 价值流热力结论

资产数热力中，`tool_service` 在 `CVS-03` 出现 60 次、`knowledge_base` 在 `CVS-02` 出现 28 次、`workflow` 在 `CVS-04` 出现 19 次；能力边热力中，`tool_service × CVS-03` 274、`knowledge_base × CVS-02` 138、`workflow × CVS-04` 62。能力供应流远高于业务经营流，`BVS-03` 与 `BVS-07` 相对薄。

因此 Top-N 不能只按总分选连接器/Knowledge 件，必须保留 `BVS-07`、`BVS-05`、`BVS-09` 等平衡候选；但价值流平衡同样不能越过 D-63/D-78 硬门。

## 3. 10 个 CONDITIONAL 条件候选包（未评级）

| 包 ID | 资产 | 状态 | 主要前置门 |
|---|---|---|---|
| `D-M2-01` | `lightweight_ontology / tool_service` OntoKit 只读 REST/CLI 语义微内核 | CONDITIONAL | owner 脱敏裁定；D-78 七字段+独立审查人；`engine_interface_version`；Idempotency-Key；账务上下文 |
| `D-M2-02` | `lightweight_ontology / extension_package` Sage L2 semantic bridge exporter | CONDITIONAL | Gate 4 proof；0002 注册体；D-78 签认；owner 脱敏裁定 |
| `D-M2-03` | `Sanbao / tool_service` 只读确定性核算 MCP 与商业连接器契约 | CONDITIONAL | D-63 三查；slug/AccessPlan；`read_only` 封顶 |
| `D-M2-04` | `Sanbao / workflow` 收件信号受理三件套 | CONDITIONAL | 按 `CB-FC-002` 形状适配；不得声称已接入；D-63 三查 |
| `D-M2-05` | `mas_router_method / skill` 可校验化规则与口径检查器集 | CONDITIONAL | `SKILL.md` frontmatter；M1 净室重写；M2 合成夹具 |
| `D-M2-06` | `mas_router_method / tool_service` 飞书群入站双通道连接器 | CONDITIONAL | 受控端点+超时对账语义；D-63 三查；群消息 PII 剥离 |
| `D-M2-07` | `voc-workbench / workbench` VOC 工作台 | CONDITIONAL | MIT 授予主体确认；vendor 五源 SHA 追认；SPDX/NOTICE；desktop-wb-v1 适配；D04-05 |
| `D-M2-08` | `Flowise / tool_service+extension_package` outbound allowlist/SSRF guard + evidence-receipt validators | CONDITIONAL | Apache-2.0 zone only；enterprise 74 文件排除；非默认分支 pin；`read_only` 封顶 |
| `D-M2-09` | `plugin_hub / D02-03 dedupe` 唯一索引+重复采集重放比对 | CONDITIONAL | 主源裁定；D-63 三查；license 闭合 |
| `D-M2-10` | `Sage-2.0@a1357d51 / D08-05+D08-06` StoreRun 预留/结算/释放 + 幂等 Outbox | CONDITIONAL | MIT 上游为主源；与旧 8 套预留账本对照裁定；D-78 净室 |

**不得进入施工位的典型高分资产**：`paper_to_skills` 59 张 Skill 卡（第三方方法与时效未闭合）、`inverse_engineer` fallback 卡、`wechat-article-exporter` 连接器、`lute-momcozy-platform` 品牌发布件、以及所有私有/许可未闭合仓的源码字节。

## 4. 重复主源裁定状态

| 能力 | 裁定状态 | 说明 |
|---|---|---|
| `D08-05` | 未闭合 | 8 套预留账本并存；binding 门、主源门、净室门给出的候选不一致；不得选 Top-N 高分直接当主源 |
| `D08-06` | 未闭合 | StoreRun Outbox 与 Sanbao append-only ledger 等并存；必须以既有权威源和 D-63 三查裁定 |
| `D02-03` | 未闭合 | plugin_hub、voc-workbench、AI-Native-Organization、control_plane/Sanbao 都出现；binding v1 无条目 |
| `D08-11` | 未闭合 | binding v1 有 `CB-FC-007` active/runnable 与 `CB-FC-008` planned/not_registered；review 0 认为无可用绑定、review 1 认为 CB-FC-007 为主绑定，分歧未闭合；写型 Admin GraphQL 不可映射 |
| `D06-09` | 倾向主源 | `Native-ai-organ` RAG spec + `V` Stage3 六路径骨架；`kb`/`mas_router_method` 仅实现参照 |
| `D09-08` | 未闭合 | 税率/关税与争议证据需 K0–K2 官方锚定 |
| `D07-04` | 条件主源 | `lightweight_ontology@92a42930` 零信任不可篡改守卫为 M1 候选，D-78 签认未闭合 |

## 5. 净室执行顺序

复核给出的顺序与本报告原顺序不同，采用更严格版本：

1. `cleanroom-04-sop-release-train`：先定义退出/回滚/门禁映射；
2. `cleanroom-02-failclosed-contract-runtime`：冻结错误码、canonical JSON/provenance 回执与 Gate4 proof 字段；
3. `cleanroom-01-zero-shared-checker`：在错误码冻结后跑 6/6 变异捕获，制作方与独立验收方分人；
4. `cleanroom-03-seller-sanitization`：最后依赖 01 零共享证明、02 契约门、DV-3 静态站分诊与 Gate4 proof 入 pinned schema。

未完成上述顺序和签认前，四条打样只能停在 `drafts/analysis`，不得扩展成完整包。

## 6. 边界与下一步

- 本轮不改变 D-61、D-63、D-78、D-84；不新增 D 编号；不升 Pin；不创建 `AccessPlan`；不宣称独立验收或生产可用。
- 下一步只做两类动作：① 由 owner 裁定 owner 脱敏/许可/主源冲突；② 按新顺序推进四条净室规格的 Sage 侧合成夹具与独立复验。
- 在上述前置门闭合前，D-M2-01～10 全部保持 CONDITIONAL，不进入 `/internal/store-official/`。
