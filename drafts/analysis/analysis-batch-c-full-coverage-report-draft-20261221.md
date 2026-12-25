---
title: 批次 C 全 110 仓机器索引与覆盖矩阵（草稿）
doc_type: analysis
module: capability-ingestion
topic: batch-c-full-coverage
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 全 110 仓机器索引与覆盖矩阵（草稿）

> 本报告把批次 C 的 C1 13 张机器卡、C2 39 张轻量卡、C3/C4 52 张拒收卡与批次 B 6 张新仓卡合并为 **110 仓机器索引**。它只完成「仓 → 六类资产/拒收原因 → 108 能力 → 13 价值流」的可寻址索引，不代表能力已抽取、已接入、已验收或已上架。

## 1. 分母与 MECE

- 批次 A 纳入集 110 仓 = 104 旧卡保留仓 + 6 批次 B 新仓。
- 104 旧卡分桶：C1 13、C2 39、C3 14、C4 38；`13+39+14+38=104`。
- 加批次 B 6 张新卡：`104+6=110`，无重复、无遗漏。
- 机器真源：
  - `tmp/sage-batch-c/c1-cards.json`
  - `tmp/sage-batch-c/c2-cards.json`
  - `tmp/sage-batch-c/c3-c4-rejection-cards.json`
  - `tmp/sage-batch-b/cards.json`
  - 全量索引：`tmp/sage-batch-c/all-110-coverage-matrix.json`

## 2. 全量统计

| 指标 | 数值 |
|---|---:|
| 卡片总数 | 110 |
| 资产总数 | 178 |
| 能力边总数 | 865 |
| 触及能力 | 108 / 108 |
| 缺失能力 ID | 0 |
| 价值流覆盖 | 13 / 13 |
| `workflow` | 29 |
| `tool_service` | 73 |
| `knowledge_base` | 37 |
| `skill` | 21 |
| `workbench` | 9 |
| `extension_package` | 9 |

能力边 fit 分布：candidate 141 / supporting 523 / context 182 / none 19。该分布是**机器索引中的建议/证据级**，不是 D-61 基线的 fit 分布，也不是采用、验收或生产覆盖。

## 3. 13 条价值流覆盖

| 价值流 | 出现次数 |
|---|---:|
| `BVS-01` | 26 |
| `BVS-02` | 24 |
| `BVS-03` | 14 |
| `BVS-04` | 27 |
| `BVS-05` | 19 |
| `BVS-06` | 23 |
| `BVS-07` | 22 |
| `BVS-08` | 28 |
| `BVS-09` | 20 |
| `CVS-01` | 26 |
| `CVS-02` | 64 |
| `CVS-03` | 86 |
| `CVS-04` | 61 |

`CVS-03 Tool/MCP/API 连接交付` 与 `CVS-02 知识与 Skill 供应` 数量最高，符合外源池里可迁移件集中在连接器适配、领域知识、工具服务与门禁小件的实际形态；这不代表业务经营流已充分覆盖。

## 4. C2 轻量卡边界

C2 39 仓由旧卡证据派生（2026-12-25 勘误：实际 `status` 为 ok 23 / partial 16，原“全部 partial/spec_only”作废），只保留旧卡非 none 边与 HEAD SHA 锚点，不新增 candidate、不做当前 SHA 深读、不进入净室。其用途是补齐反向索引与排产可见性，不是施工许可。

## 5. C3/C4 拒收卡边界

C3 14 仓为私有/许可/PII 阻塞，拒收原因主要是 `PRIVATE_REPO`、`NO_LICENSE`、`PII_UNSTRIPPED`、`BRAND_BOUND`。C4 38 仓为 reference/archive 或低证据，不进入施工队列。

拒收卡保留反向指针与原因码，不生成资产，不计入六类资产分母；BOS/red 等永久禁抽口径维持 D-63，不因机器卡合并而解除。

## 6. 校验结果

- `validate_all.py`：104 旧卡派生卡结构校验 0 问题；与 retention 分母逐名对账 1:1。
- `validate_c1.py`：C1 13 张卡结构校验 0 问题。
- 全量矩阵：110 卡、178 资产、865 能力边，108 能力 ID 与 13 价值流均全覆盖。
- Sage-Native-soul 7 道宪法门（在排除无关未跟踪目录影响后的当前工作树）7/7 PASS；GATE_5 单独扫描 112 files clean、0 home paths、0 ASINs、0 secrets、0 unauthorized clean-room tokens。

## 7. 未完成事项

1. C2 39 仓当前 SHA 深读未做；轻量卡不能抽取。
2. `inverse_engineer` fallback 卡必须重跑深读；`mas_router_method` 等 partial 卡需补缺口。
3. candidate 主源裁定尚未完成：D08-05 预留账本、D08-06 Outbox、D02-03 dedupe 等重复提案仍需逐条裁定。
4. 四条 P0 净室打样只到 M1/M2 上限，未跑 Sage 侧合成夹具与独立复验。
5. P2/P3 闸门继续锁定；本轮不解锁、不发 AccessPlan、不升 Pin、不改契约分母。
