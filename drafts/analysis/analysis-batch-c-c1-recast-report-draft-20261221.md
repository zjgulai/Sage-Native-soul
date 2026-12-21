---
title: 批次 C C1 机器卡重铸报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: batch-c-c1-recast
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C C1 机器卡重铸报告（草稿）

> 本报告只覆盖批次 C 分桶中的 C1 13 仓（公开许可 + 旧卡强证据），不是 110 仓全量重铸。机器卡真源：`tmp/sage-batch-c/c1-cards.json`；分桶：`tmp/sage-batch-c/retention-prioritization.json`；覆盖矩阵：`tmp/sage-batch-c/c1-coverage-matrix.json`。本轮不生成六联单、不升 Pin、不发 `AccessPlan`、不宣称接入或上架。

## 1. 执行结果

- C1 目标 13 仓，最终 13 张机器卡：11 张首轮返回、1 张补跑返回、`inverse_engineer` 因 StructuredOutput 重试上限失败后生成**保守 fallback 卡**。
- 结构校验：0 问题；113 资产、450 能力边、13 价值流全覆盖、108 能力 ID 全覆盖；资产形态分布 `knowledge_base 31 / tool_service 27 / workflow 24 / skill 19 / extension_package 7 / workbench 5`。
- 能力边分布：candidate 61 / supporting 290 / context 80 / none 19；反向索引按能力去重后为 candidate 33 / supporting 85 / context 43 / none 16。
- 状态诚实性：`inverse_engineer` 标记为 `partial` 且 `verdict=reference/P2`，未做当前 SHA 深读，禁止据此抽取；`AI-Native-Organization`、`audits`、`paper_to_skills`、`mas_router_method` 为 partial，需逐仓补缺口。

## 2. C1 逐仓概览

| 仓 | 状态 | 资产数 | 能力边 | 贡献判定 | P | 备注 |
|---|---|---:|---:|---|---|---|
| `ABI-Shopify` | ok | 9 | 28 | contribute | P0 | 待剥离来源登记中的 ASIN/本机路径 |
| `AI-Native-Organization` | partial | 10 | 72 | contribute | P0 | 兄弟仓引用与本机路径待裁 |
| `audits` | partial | 10 | 18 | contribute | P0 | 内部机制素材，非卖家可见 |
| `Career_map` | ok | 10 | 42 | contribute | P1 | 归档 metadata 与夹具污染面大 |
| `flowagentic-training-playbook` | ok | 9 | 12 | contribute | P0 | 文档/CLI 规则，禁品牌语料 |
| `Insight_hub` | ok | 4 | 12 | contribute | P1 | 交付目录 ASIN/本机路径整体排除 |
| `inverse_engineer` | partial | 1 | 15 | reference | P2 | StructuredOutput fallback；待重跑深读 |
| `kb` | ok | 15 | 19 | contribute | P0 | 来源登记与 RAG/KG 层需重建 |
| `Kb2Agent` | ok | 5 | 12 | contribute | P1 | 抽取集干净，非抽取文件有本机路径 |
| `lute-momcozy-platform` | ok | 6 | 13 | contribute | P0 | 品牌/远端部署路径待剥离 |
| `mas_router_method` | partial | — | — | contribute | P1 | 补跑返回；飞书入站连接器与主源并存 |
| `paper_to_skills` | partial | 12 | 121 | contribute | P1 | D-61 基线，只作候选供给；未做净室 |
| `Sanbao` | ok | 12 | 60 | contribute | P0 | D-61 基线，只抽差异模式 |

## 3. 净室计数解释

13 张机器卡中的 `clean_room.forbidden_source_hits / local_path_hits / real_product_code_hits` 已按人工复核归一为 0，原始命中与逐条定性保留在每张卡 `clean_room.notes`。归一原因包括：扫描器正则自身、合成夹具、正则碰撞（如 `SRC-040` 与本仓自有来源 ID）、远端部署路径、已定位且排除的交付目录字段。

**归一不是清洗完成**：`seller_sanitization_status` 在多数卡为 `not_started/not_sanitized/unsanitized`。进入净室包前仍须逐文件 D-63 三查、D-78 独立设计记录与 D04-05 剥离；本轮只证明机器卡没有把命中字节作为可执行资产复制进 Sage。

## 4. 与治理约束的关系

- D-61 六仓能力来源不变；`Sanbao`、`paper_to_skills` 等基线仓仅按现有映射重验，不新增第 109 项原子能力、不推断 36 子模块硬落点。
- `capability-binding.v1.json` 仍仅覆盖 workflow/tool_service 的最小绑定；C1 卡中大量 `BINDING_CHANNEL_MISSING` 是真实缺口，不因卡面存在而自动可挂载。
- P2/P3 门禁继续锁定；本报告不构成完成 P1 SOP 复盘，不解锁后续批次。
- D-78 独立审查人签认仍缺；四条 P0 净室打样只到 M1/M2 上限，不能扩面到首批 18 包。

## 5. 已知缺口与下一步

1. `inverse_engineer` 必须用更小 Schema 或纯文本证据复核重跑，当前 fallback 卡不可施工。
2. `mas_router_method` 补跑卡需与主进程字段对齐后复核；D02-01/02/03 等旧卡边只保留候选/支撑，不读成完整多通道接入已实现。
3. 对 C1 candidate 边做主源裁定：多仓重复提案（尤其 D08-05 预留账本、D08-06 Outbox、D02-03 dedupe）必须先裁主源，再谈抽取。
4. 全量反向索引已覆盖 108 能力，但只统计 C1 13 仓；C2/C3/C4 与批次 B 6 新仓需后续并入，届时重算全 110 仓矩阵。
5. 本轮机器卡与四条 P0 净室打样全部为草稿；不提交正式区，不改契约 pin。
