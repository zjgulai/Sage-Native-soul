---
title: Sage & Sage Store 生态能力升级版二次规划（MECE 终稿）
doc_type: knowledge
module: sage-ecosystem
topic: secondary-plan-v2
status: stable
created: 2026-12-21
updated: 2026-12-26
owner: self
source: ai
---

# Sage & Sage Store 生态能力升级版二次规划（MECE 终稿）

> 本文是批次 A–D 的收口件。它把 GitHub 可访问仓源、六类基础资产、108 原子能力、13 条价值流、能力准入硬门与 Top-N 条件包组织成一套可导航、可审计、可执行前仍需过门的二次规划。它不改变 D-61/D-63/D-78/D-84，不新增 D 编号、不动宪法分母、不升契约 Pin、不宣称任何资产已接入、已验收或已上架。
>
> 2026-12-25 一致性修订：本文件为唯一权威副本（与 `Sage-Native-soul/docs/knowledge/` 同内容同步）；路径基准为 `zjgulai/repos-for-sageos` 仓库根；本规划数字基于 2026-12-20T17:42:12Z 基线快照，仓集与可见性的 2026-12-25 漂移见 `docs/knowledge/sage-ecosystem-workspace-inventory-2026-12-25-stable.md` §3.2。修订明细见 §11。
>
> 2026-12-26 基线刷新：仓源基线已刷新为 **134 仓可访问 / 107 仓纳入**（新增 `zjgulai/ST-Workbench`、`zjgulai/repos-for-sageos`、`lillian-maker/SV-Agent`；6 个原 included 仓不可访问；4 仓转私有）。§1/§3.1 的 110 卡索引仍基于 2026-12-20 快照的 110 仓，新增仓尚未建卡，重算留待 §10.4。刷新明细见 `docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.md` §9。

## 1. 一页结论

- 截至 2026-12-20T17:42:12Z 快照，GitHub 可访问全集 **138 仓**，按近一年推送、排除归档/空仓、fork 须有自研证据筛出 **110 仓**；其中 46 私有、4 fork。`138 = 110 + 5 归档 + 5 无近一年推送 + 13 纯 fork 镜像 + 5 空仓`。
- 旧 114 卡对账：**104 保留 + 6 新纳入 = 110**；旧卡排除 10。
- 110 仓机器索引：**110 卡、178 资产、865 能力边**；覆盖 **108/108** 原子能力与 **13/13** 价值流。
- 六类资产分布：`tool_service 73 / knowledge_base 37 / workflow 29 / skill 21 / workbench 9 / extension_package 9`。
- 价值流分布明显偏向能力供应流：`CVS-03 86 / CVS-02 64 / CVS-04 61`；业务流中 `BVS-03 14 / BVS-05 19 / BVS-09 20` 相对薄。
- Top-N 经五路 adversarial review 后结论：**当前没有无条件可施工包**。只允许 **10 个 CONDITIONAL 候选包（未评级）**，全部门禁未闭合前停在 M1/M2 草稿层。
- P0 净室打样顺序被复核改写为：**04 SOP → 02 契约门 → 01 零共享复核核 → 03 卖家脱敏**。

## 2. 权威真源与坐标

| 层 | 真源 | 用途 |
|---|---|---|
| 仓源基线 | `docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.json`；SHA-256 `b65d5cb48a403865ed8d6a2de5a347e664054c28acbaeae9940166b2aac9b998` | 134 仓全集、107 纳入（2026-12-26 刷新）；§1/§3.1 的 110 卡索引按 2026-12-20 快照的 110 仓 |
| 旧能力施工单 | `docs/knowledge/sage-ecosystem-repo-contribution-map-stable.md` | 114 旧卡、108 反向索引、旧候选边、GAP、重复提案 |
| 108 能力目录 | `tmp/sage-distill-build/catalog.json` | 能力 ID、优先级、证据态、域/子模块；不新增第 109 项 |
| 六类标准 | `Sage-Native-soul/docs/api/sage-standard-six-type-access-and-acceptance-stable.md` | 六类基础资产、组合层隔离、双七维门禁、五道硬门 |
| 13 价值流 | `Sage-Native-soul/docs/product/sage-prd-modules-and-nodes-spec-stable.md` Part C | `BVS-01..09 + CVS-01..04` |
| 全量机器索引 | `tmp/sage-batch-c/all-110-coverage-matrix.json` | 汇总计数 + 108 能力反向索引；不内嵌完整卡/资产记录 |
| 卡记录真源 | `tmp/sage-batch-c/c1-cards.json`、`c2-cards.json`、`c3-c4-rejection-cards.json`、`tmp/sage-batch-b/cards.json` | 104 旧卡派生 + 6 新仓卡；四份合并复现 110/178/865 |
| 排序与 Top-N | `tmp/sage-batch-c/topn-ranked-assets.json`、`d-topn-final.json`、`d-review.json`、`e-final-audit.json` | 178 资产排序、10 条件包、五路复核、E 终审 |

> 表内相对路径以 `zjgulai/repos-for-sageos` 仓库根为基准；`Sage-Native-soul/...` 为跨仓引用。

## 3. MECE 结构

### 3.1 供给侧：仓源唯一归属

每个仓在基线中恰好一个 `scope_status`：`included / excluded_archived / excluded_stale / excluded_empty_repo / excluded_pure_fork_mirror`。110 个 included 仓又恰好落在一个启动桶：

| 桶 | 数量 | 含义 |
|---|---:|---|
| C1 | 13 | 公开许可 + 旧卡强证据；出机器卡 |
| C2 | 39 | 公开许可 + 弱证据；出轻量卡，不抽取 |
| C3 | 14 | 私有/许可/PII 阻塞；出拒收卡 |
| C4 | 38 | reference/archive/低证据；出拒收卡 |

批次 B 6 张新仓卡独立保留，不与 C1–C4 重叠。

### 3.2 能力侧：108 唯一坐标

所有能力边只引用现有 `D01-01..D10-xx` 108 项 ID；fit 四级严格为 `candidate/supporting/context/none`。任何能力→子模块的硬指派都不臆造：权威文档只到 10 域、36 子模块与 108 能力的正交结构。

### 3.3 产品侧：四层主干

每一条可用资产必须闭合四层链：

`经营问题（价值流/场景） → 专业能力（108 能力 ID） → 六类实现资产 → 使用接口（语义接口/桌面归口/绑定通道）`

组合层 `expert_template / industry_bundle` 另算，不与六类基础资产混算分母，不横向比较。

## 4. 全量覆盖结论

### 4.1 六类 × 13 价值流

资产数热力：

| 资产类型 | 强势价值流 | 主要缺口 |
|---|---|---|
| `tool_service` | `CVS-03` 60、`CVS-04` 20 | 业务流整体偏少 |
| `knowledge_base` | `CVS-02` 28、`BVS-08` 12 | `CVS-03` 仅 7 |
| `workflow` | `CVS-04` 19、`CVS-02` 11 | `BVS-03` 仅 2 |
| `skill` | `CVS-02` 16 | `BVS-05/09` 各 2 |
| `extension_package` | `CVS-03` 7 | 多数业务流为 0 |
| `workbench` | `BVS-02 4 / BVS-04 2 / BVS-08 4` | `BVS-03`、`CVS-02` 为 0 |

结论：外源池最擅长连接器、知识/方法小件与门禁工具；业务经营流的端到端供给仍薄，不能凭资产数量判断经营闭环已经成立。

### 4.2 P0 能力 GAP 与供给

全量矩阵的 P0 GAP 共 16 项：`D01-05, D03-02, D03-03, D03-04, D05-03, D05-10, D07-02, D07-04, D07-05, D07-06, D07-07, D07-09, D08-07, D09-02, D10-02, D10-03`。16 项中 13 项已有 candidate/supporting 供给（`D03-02`、`D03-04`、`D05-10`、`D07-02`、`D07-04`、`D07-05`、`D07-06`、`D07-07`、`D07-09`、`D08-07`、`D09-02`、`D10-02`、`D10-03`）；无 candidate/supporting 供给的只有 `D01-05`、`D03-03`、`D05-03`。`D01-01`、`D01-07`、`D08-06` 是 P0 非 GAP 能力上的弱供给/争议主源，不能混入 GAP 枚举。Top-N 条件包优先补有实现级小件的 GAP，不能为了覆盖数字伪造方案。

## 5. Top-N 条件包（CONDITIONAL，未评级，未放行）

> 五路复核中 4 路 `passed=false`、1 路 `passed=true`（review 2 `duplicate-source-adjudication`）；最严 review 0 给出 25 条 BLOCK + 1 条 CONDITIONAL（仅四条净室打样，draft-only）：逐项点名 D-M2-01/02/06/07/08/10 的资产，D-M2-03/04/05 由 `Sanbao` / `mas_router_method` 仓级 conflict 覆盖，D-M2-09 无具名锚点。`d-topn-final.json` 采用 10 个 CONDITIONAL 包（未评级，M1/M2 上限；B+ 不是正式评级），不构成五路放行。

| 包 | 状态 | 资产 | 硬前置门 |
|---|---|---|---|
| `D-M2-01` | CONDITIONAL | `lightweight_ontology / tool_service` OntoKit 只读 REST/CLI 语义微内核 | owner 脱敏裁定、D-78 七字段+独立审查人、`engine_interface_version`、Idempotency-Key、账务上下文 |
| `D-M2-02` | CONDITIONAL | `lightweight_ontology / extension_package` Sage L2 semantic bridge exporter | Gate 4 proof、0002 注册体、D-78 签认、owner 脱敏裁定 |
| `D-M2-03` | CONDITIONAL | `Sanbao / tool_service` 只读确定性核算 MCP 与商业连接器契约 | D-63 三查、slug/AccessPlan、`read_only` 封顶 |
| `D-M2-04` | CONDITIONAL | `Sanbao / workflow` 收件信号受理三件套 | 按 CB-FC-002 形状适配、不得声称已接入、D-63 三查 |
| `D-M2-05` | CONDITIONAL | `mas_router_method / skill` 可校验化规则与口径检查器集 | `SKILL.md` frontmatter、M1 净室重写、M2 合成夹具 |
| `D-M2-06` | CONDITIONAL | `mas_router_method / tool_service` 飞书群入站双通道连接器 | 受控端点+超时对账语义、D-63 三查、群消息 PII 剥离 |
| `D-M2-07` | CONDITIONAL | `voc-workbench / workbench` VOC 工作台 | MIT 授予主体确认、vendor 五源 SHA 追认、SPDX/NOTICE、desktop-wb-v1 适配、D04-05 |
| `D-M2-08` | CONDITIONAL | `Flowise / tool_service+extension_package` allowlist/SSRF guard + evidence-receipt validators | Apache-2.0 zone only、enterprise 74 文件排除、非默认分支 pin、`read_only` 封顶 |
| `D-M2-09` | CONDITIONAL | `plugin_hub / D02-03 dedupe` 唯一索引+重复采集重放比对 | 主源裁定、D-63 三查、license 闭合 |
| `D-M2-10` | CONDITIONAL | `Sage-2.0@a1357d51 / D08-05+D08-06` StoreRun 预留/结算/释放 + 幂等 Outbox | MIT 上游为主源、旧 8 套预留账本对照裁定、D-78 净室 |

按五路复核的 fail-closed 口径，所有高分资产均未放行；`d-review.json` review 0 明列 BLOCK 的具名资产包括：`paper_to_skills` 的单个 knowledge_base 资产「59 张 Skill 卡的 §① 算法原理 / §③ 代码模板」（不是 59 个 Skill 资产）、`inverse_engineer` fallback 卡、`wechat-article-exporter` 连接器、`lute-momcozy-platform` 品牌发布件，以及 ABI-Shopify、AI-Native-Organization、Insight_hub、`lightweight_ontology` 四大语义域库、voc-workbench 跨境连接器层等。最终机器清单 `d-topn-final.json` 只保留 10 个 CONDITIONAL 包；本文件不再单列“可施工”资产。D-M2-09 在 Top-N 无具名资产锚点（`plugin_hub` 仅 #69 legacy spec_only）；D-M2-04 引用的 `CB-FC-002` 实为 `D02-01` 绑定；D-M2-10 的 Top-N #5 repo_key 为 `Sage-2.0-account-unification`（fork），字节源应取 `zjgulai/Sage-2.0@a1357d51`（MIT）。

## 6. 重复提案主源裁定状态

| 能力 | 状态 | 结论 |
|---|---|---|
| `D08-05` | 未闭合 | 8 套预留账本并存，binding/主源/净室三路复核候选不一致 |
| `D08-06` | 未闭合 | StoreRun Outbox 与 Sanbao append-only ledger 等并存 |
| `D02-03` | 未闭合 | plugin_hub、voc-workbench、AI-Native-Organization、control_plane/Sanbao 均出现；binding v1 无条目 |
| `D08-11` | 未闭合 | binding v1 有 `CB-FC-007` active/runnable 与 `CB-FC-008` planned/not_registered；review 0 认为无可用绑定，review 1 认为 CB-FC-007 是主绑定，分歧未闭合；写型 Admin GraphQL 不可映射 |
| `D06-09` | 复核倾向，未签认 | `Native-ai-organ` RAG spec + `V` Stage3 六路径骨架；`kb`/`mas_router_method` 仅实现参照；非治理签认 |
| `D09-08` | 未闭合 | 税率/关税与争议证据需 K0–K2 官方锚定 |
| `D07-04` | 复核条件主源，未签认 | `lightweight_ontology@92a42930` 零信任守卫为 M1 候选，D-78 签认未闭合 |

主源裁定采用最严格口径：未闭合前任何候选都不能写成“已采用”，只保留 reference。

## 7. 净室执行顺序

1. `cleanroom-04-sop-release-train`：先定义退出/回滚/门禁映射；
2. `cleanroom-02-failclosed-contract-runtime`：冻结错误码、canonical JSON/provenance 回执与 Gate4 proof 字段；
3. `cleanroom-01-zero-shared-checker`：在错误码冻结后跑 6/6 变异捕获，制作方与独立验收方分人；
4. `cleanroom-03-seller-sanitization`：最后依赖 01、02、DV-3 静态站分诊与 pinned schema。

四条打样当前只到 M1/M2 上限；未跑 Sage 侧合成夹具、未取得独立复验与 D-78 签认前不得扩面。

## 8. 治理边界

- 本规划不改变 D-61 六仓能力来源基线；外源仓不自动晋升。
- D-63 三查、D-78 净室记录、D04-05 卖家脱敏、GATE-ADM-7D/GATE-RUN-7D、三权分离与五道硬门维持。
- P2/P3 继续锁定；首批 18 包扩容、capability-binding v2 升 Pin、三仓锁步发版均需另走治理流程。
- `fit` 是建议接入级，不是采用、实现、验收或商业结果；candidate 数量不是覆盖率。

## 9. 交付物清单

- 批次 A 基线：`sage-ecosystem-repo-baseline-catalog-stable.md/.json`
- 批次 B 六新仓：`Sage-Native-soul/drafts/analysis/analysis-batch-b-source-fit-report-draft-20261221.md`
- 批次 C 计划与四条净室打样：`analysis-batch-c-*.md`
- 批次 C 全量矩阵：`analysis-batch-c-full-coverage-report-draft-20261221.md`
- 批次 D Top-N 条件包：`analysis-batch-d-topn-plan-draft-20261221.md`
- 机器真源：`tmp/sage-batch-c/c1-cards.json`、`c2-cards.json`、`c3-c4-rejection-cards.json`、`tmp/sage-batch-b/cards.json`、`all-110-coverage-matrix.json`、`topn-ranked-assets.json`、`d-topn-final.json`、`d-review.json`、`e-final-audit.json`；以上 12 份机器真源已冻结入 `zjgulai/repos-for-sageos`（原工作区 `tmp/` 为会话级快照），SHA-256 清单见 `docs/knowledge/sage-ecosystem-workspace-inventory-2026-12-25-stable.md` §2.2。
- 正式指针：`Sage-Native-soul/docs/integration/sage-repo-contribution-pointer-stable.md`；本文件不反向固定指针哈希（避免循环固定点），以指针中记录的本文 SHA-256 为准。
- 终审真源：`tmp/sage-batch-c/e-final-audit.json`（5 条全部 `passed=false`）；`d-review.json` 5 路复核 4 路失败、1 路通过（review 2 `duplicate-source-adjudication`）。E3/E4 未吸收项见盘点报告 §3.5。

## 10. 后续执行顺序

1. Owner 裁定：脱敏边界（lightweight_ontology）、MIT 授予主体与 vendor 五源（voc-workbench）、D08-05/D08-06/D02-03 主源、Flowise 许可与 enterprise 分区。
2. 按 04→02→01→03 顺序推进四条净室规格的 Sage 侧合成夹具与独立复验。
3. 只闭合前置门后的 CONDITIONAL 包可进入 M2 供给批准流程；其余保持 BLOCK 或 CONDITIONAL。
4. 在 C2 深读、inverse_engineer 重跑、重复主源裁定完成后，重算全 110 仓覆盖矩阵与 Top-N。

## 11. 修订记录

- 2026-12-26（基线刷新）：仓源基线刷新为 134 仓可访问 / 107 纳入（hash `b65d5cb4…`）；§2 基线行与 §1 注记同步；110 卡 / 178 资产 / 865 能力边索引未重算（基于 2026-12-20 快照的 110 仓）。
- 2026-12-25（一致性与 pin 修订）：本文件定为唯一权威副本，并同步到 `Sage-Native-soul/docs/knowledge/`（同内容）；路径改为 `zjgulai/repos-for-sageos` 仓库根相对；§1 注明数字基于 2026-12-20 快照；§4.2 改为 13/16 有供给、零供给 `D01-05`/`D03-03`/`D05-03`；§5 按 review 0 的 25 BLOCK + 1 CONDITIONAL 事实重写；§5 补 D-M2-09 无锚点、D-M2-04 的 CB-FC-002 归属、D-M2-10 字节源说明；§9 终审统计改为 e-final-audit 5/5 `passed=false`、d-review 4 败 1 胜；§9 指针 pin 改为不反向固定（以指针中记录的本文 SHA-256 为准）；补 2026-12-25 漂移指引。
