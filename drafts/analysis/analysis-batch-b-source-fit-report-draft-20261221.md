---
title: 批次 B 六新仓 source-fit 深读报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: batch-b-source-fit-deep-read
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 B 六新仓 source-fit 深读报告（草稿）

> 目的：把批次 A 纳入集的 6 个新仓（含 4 fork）从「仓源基线」推进到「可评估能力卡」。本轮只读，不写外部仓、不改源码、不发 `AccessPlan`、不进入上架。全量结构化卡片见 `tmp/sage-batch-b/cards.json`（260 KB，已通过结构校验，0 问题），机器真源仓源基线为 `docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.json`（SHA-256 `sha256:de636b82e2621550932b7a129b58c8ccb9b5055272a27e9ef08e670096d563ff`，批次 B 已纠正 dsh-desktop 分支漏读）。

## 1. 口径与差量

- 6 仓：`lillian-maker/voc-workbench`、`zjgulai/dsh-desktop`、`zjgulai/Flowise`、`zjgulai/lightweight_ontology`、`zjgulai/Sage-2.0-account-unification`、`zjgulai/wechat-article-exporter`。
- 分叉：4 fork（dsh-desktop、Flowise、Sage-2.0-account-unification、wechat-article-exporter）、2 自有（voc-workbench、lightweight_ontology）。
- 与旧 114 卡：全部 6 为 delta=new，均无历史卡；对账闭合，0 重复名。
- 共 26 资产、125 能力边（candidate 56 / supporting 64 / context 5），接触 54 项 108 原子能力。

## 2. 逐仓判定表

| 仓 | 版本 | 分叉判定 | 资产形态 | 许可可抽取度 | 结论 | P | 主要风险码 |
|---|---|---|---|---|---|---|---|
| `lillian-maker/voc-workbench` | `cc1b7ea` | 非 fork | workbench + skill + knowledge_base + workflow + tool_service | `pattern_only` | contribute | P1 | `LICENSE_CONFLICT`、`THIRD_PARTY_LICENSE`、`PII_UNSTRIPPED`、`BRAND_BOUND`、`MOCK_ONLY`、`SECURITY_SENSITIVE`、`BINDING_CHANNEL_MISSING` |
| `zjgulai/Flowise` | `e1d4d1af`（非默认分支） | 合规自研，106 提交非上游化 | extension_package + knowledge_base ×2 + tool_service + workbench + workflow | `source_extractable` | contribute | P1 | `LICENSE_CONFLICT`、`SECURITY_SENSITIVE`、`BRAND_BOUND`、`PII_UNSTRIPPED`、`THIRD_PARTY_LICENSE`、`STALE_SOURCE`、`UPSTREAMED_ONLY` |
| `zjgulai/lightweight_ontology` | `92a4293` | 非 fork | extension_package + knowledge_base + tool_service + workbench + workflow | `source_extractable` | contribute | P0 | `PRIVATE_REPO`、`BRAND_BOUND`、`BINDING_CHANNEL_MISSING`、`SECURITY_SENSITIVE`、`MOCK_ONLY` |
| `zjgulai/Sage-2.0-account-unification` | `11e8d3f`（默认分支纯镜像） | 候选分支有合规自研 | knowledge_base + skill + tool_service ×2 + workbench + workflow | `pattern_only` | contribute | P1 | `NO_LICENSE`、`LICENSE_CONFLICT`、`SECURITY_SENSITIVE`、`PII_UNSTRIPPED`、`MOCK_ONLY`、`BRAND_BOUND`、`STALE_SOURCE` |
| `zjgulai/wechat-article-exporter` | `15b391b`（默认分支滞后镜像） | 7 提交本人自研 | knowledge_base + tool_service + workflow | `source_extractable` | reference | P2 | `THIRD_PARTY_LICENSE`、`SECURITY_SENSITIVE`、`BINDING_CHANNEL_MISSING`、`STALE_SOURCE`、`BRAND_BOUND` |
| `zjgulai/dsh-desktop` | `63e160ab`（默认分支纯镜像） | 候选分支 lute-v2.0.5 12 提交本人自研 | tool_service | `source_extractable` | reference | P2 | `THIRD_PARTY_LICENSE`、`BRAND_BOUND`、`SOURCE_REVISION_NULL` |

**关键纠正**：批次 A 对 `dsh-desktop` 的 `mirror_only` 分类错误——分支扫描未分页（`per_page=100` 仅取前 100/122，`lute-v2.0.5` 排第 119）漏掉 12 个本人自研提交。默认分支仍为 stale mirror（0 ahead of upstream/master），仅 lute-v2.0.5 为自研差量，按 `reference` 而非 `archive`；不 ingest bytes，等 clean-room review。

## 3. 产出最小可复用件（按优先级排序）

### P0 候选
- `zjgulai/lightweight_ontology`：四条可立即落件——① `src/ontokit/` 零共享独立复核核 + 6 算子反假绿 + 旁路棘轮；② `domains/*/dist/contracts.py` 生成模板（纯标准库 fail-closed 契约 + `_provenance` 回执）；③ `src/ontokit/soul_bridge.py` + `schemas/sage-l2-semantic-pack-v1.schema.json` + `artifacts/soul_bridge/*.json`（品牌零命可整件取）；④ `docs/workflows/` Gate 1–8（D-78 净室重写模式）。CI 对 SHA `92a4293` 三项 job 全 success，是本批唯一带冻结 SHA 运行证据的仓源。

### P1 候选
- `lillian-maker/voc-workbench`：workbench E90 全壳体（一次性短效票据 Claim-Check 深跳转、DB 层强制租户作用域与越权回归、按用途分级硬剥离、is_countable 数据库不变量、CI 阻断卖家 UI 内部标识与品牌词）；tool_service E94 契约（9 项只读能力清单与调度器、VoiceRecord 多源归一、异步报表状态机、数据集统一注册表）；workflow 门禁范式与 knowledge_base/skill 结构 schema。限 M2 以上界：MIT 授予主体与 commit 作者 LL 未坐实、vendor/ 五源未逐 SHA 追认、A7 金标回执与底稿矛盾未裁。
- `zjgulai/Flowise`：`scripts/contracts/**` 可实现 tool_service（schemas、canonical-JSON validator、fixture 集与测试）；`scripts/{release-manifest,release-baseline,deployment-bundle}.mjs` + 六 `verify-*.sh` 门禁作为可复现 release 工作流；`scripts/metadata-i18n/**` 作为可实现验证 pipeline。限定 Apache-2.0 区域，pin `e1d4d1af`；排除 enterprise 74 文件与非注册表 SheetJS tarball。
- `zjgulai/Sage-2.0-account-unification`：StoreRun 预留/消耗/释放账本 + 幂等 Outbox（D08-05/D08-06/D08-08）；设备码授权 Key 生命周期与 MCP 工具登记面（D08-10/D08-01/D08-02）；fail-closed 外部身份映射与 OIDC 权威源校验（D02-02/D08-01/D10-04）。仅取 `pray.chow` 全新增文件，排除上游基线字节与品牌页面；fork 与上游双向 license:null，落件前需主源裁定。

### P2 / reference / archive
- `zjgulai/wechat-article-exporter`：四条 governance pattern 入 Sage 设计参考（D02-02/D02-07/D08-03 预授权白名单+限流；D08-02/D01-03/D06-11 证据分级；D06-05/D06-07 四态门；D06-04 静态不执行前段），不移植 WeChat 端点、不捆绑 ag-grid-enterprise。
- `zjgulai/dsh-desktop`：lute-v2.0.5 中 junction-safe Safe Mode 清理、Windows ACL pwsh trampoline、secret masking 为 pattern-only 供给；清单字节不 ingest，default branch 为 upstream mirror。

## 4. 与批次 A 首批 10 仓的对照关系

批次 A 10/10 判 L0，未产生可放行样例。批次 B 中 `lightweight_ontology` 是首个同时满足四条的源（许可干净单文件 MIT、SHA 级冻结且 CI 实跑 success、自有非 fork、实现级小件非展示层），可作「首个可进入净室打样」样例；`voc-workbench` `Flowise` `Sage-2.0-account-unification` 均有许可/主体红线，仍锁定在 P1 以上界，不进 P2/P3。现行 P2/P3 闸门继续锁定，不因本轮产出自动解锁。

## 5. 仍待裁决（按顺序推，前两项完成前不进六联单）

1. `lightweight_ontology`：owner 裁定 47 行 AD-Agent 私有 diff 与 42 处内部路径行号，以及 Momcozy 真实数值（$67.50/$103.50、TCPL、预算 cap $0.50/$5.00/$220.0、净毛利红线 40%/35%/20%）是否对 Sage 内部可见；判不可则先出脱敏 PR 再取件。目前仅用 CI 间接证据，线上 Pages 实例与 92a4293 逐字节一致性未取回比对。
2. `voc-workbench`：owner 出具书面确认「LL（@.local 作者）＝zjgulai＝lillian-maker 为同一主体」并逐项许可 vendor/ 5 源（按 vendor/README.md §1–§5 已记录 SHA 逐项追认），补齐 backend Apache 衍生模块 SPDX 头与 NOTICE。缺任一件则该仓锁定。
3. `Sage-2.0-account-unification`：把 store_runs.py 并入旧施工单 D08-05 的 8 套预留账本对照，判定是否取代既有主源，未裁定前不落施工位；source_revision 改指 `zjgulai/Sage-2.0@main a1357d51`（MIT），fork 降级为 PR #6 provenance 指针。
4. `voc-workbench` 与 `Flowise` 的许可/主体风险较高，均不进入 P2/P3 批次；现行 P2/P3 闸门继续锁定。

## 6. 已修正的批次 A 遗留缺陷

- `dsh-desktop`：批次 A 14 分支扫描未分页，漏 `lute-v2.0.5`（12 本人自研提交）；fork-authorship.json 10/11 分支 head-SHA 查询因 `gh api repos/{repo}/branches` 未分页（默认 30）全部 `head_fetch_failed`，系统工具伪造而非作者证据。
- `Flowise`：catalog 行应 pin 非默认分支头 `e1d4d1af`（比默认分支 `96f6ae46` 多 36 提交，含 scripts/contracts/ 完整证据收据套件），96f6ae46 为已超快照。
- 怀疑议案：6 路独立挑战均完成；其中 fork-authorship 路不通过（dsh-desktop 错分），asset-taxonomy / capability-evidence / value-stream-mece / license-risk 路不通过并给出具体冲突（见 task-notification wwvrp820t），已按冲突调整上述判定；source-pin 路通过，认可 asset-level pin 需求。

## 7. 边界

本报告只产出 source-fit 卡与结构化判断，不产出六联单、不发 AccessPlan、不升 Pin capability-binding，不修改 D-61/D-63/D-84、契约 pin、UD/GAP 或宪法分母。P2/P3 解锁仍须 P1 首批 SOP 复盘冻结。
