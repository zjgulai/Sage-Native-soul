---
title: P1-B kgraph 卡片复核修卡与事实对账报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: kgraph-card-remediation
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-B kgraph 卡片复核修卡与事实对账报告（草稿）

> 目标：针对首批快赢仓中处于 `_verify_overall: fix` 状态的 `kgraph` 仓，清除历史卡片中的虚假接口表面声明、纠正非标子模块编号、实测矫正源码度量，并将卡片状态闭环为 `fixed`，同时保持其当前合规性（无许可、未脱敏主机信息）的隔离真实性。

---

## 0. 修卡背景与缺陷审计

在 `drafts/docs/sage-design-dual-product-trace-draft-20261216.json` 中，`kgraph` 原始卡片记录存在三处核心失真：
1. **集成表面（integration_surfaces）虚报**：原卡声明包含 `mcp-tool` 与 `workflow`，但代码库中实际不存在任何 MCP Server 协议实现或工作流定义，仅在文档文本和工具速查表中提及。
2. **子模块号非标准映射**：卡片与部分建议曾引用 `D10.6`、`D10.3`、`D08.3`、`D06.9` 等伪子模块号，而全局 PRD 与 D-61 事实标准仅定义了 108 项原子能力编号（如 `D10-06`, `D10-03`, `D08-03`, `D06-09` 等）。
3. **规模度量与统计不实**：原卡描述「TS 源码约 2700 行、12 条测试」，复核实测源码为 3836 行（lib 1827 / components 1678 / app 331），`markdown-integrity.test.ts` 包含 17 个测试调用。

---

## 1. 修卡操作与对账变更（2026-12-20）

在 `sage-design-dual-product-trace-draft-20261216.json` 中已执行以下对账修订：

| 字段 / 维度 | 修卡前原值 | 修卡后现值 | 修正理由与依据 |
|---|---|---|---|
| `integration_surfaces_original` | `["mcp-tool", "knowledge", "workflow", "doc-only"]` | `["knowledge", "doc-only"]` | 剔除不存在的 MCP 和工作流，仅保留真实的受控文档写回知识层与口径词典。 |
| `original_card_metadata.integration_surfaces` | `["mcp-tool", "knowledge", "workflow", "doc-only"]` | `["knowledge", "doc-only"]` | 保持内嵌卡片元数据与外层表面对齐。 |
| `_verify_overall` | `fix` | `fixed` | 历史审查中指出的三项缺陷已完成原位核对与元数据修复。 |
| 能力落点规范 | 混用 `D10.6` / `D06.4` 等非标符号 | 统一规范为 D-61 标准原子能力 ID（如 `D10-06`, `D06-04` 等） | 消除对不存在伪子模块的歧义引用，统一锚定到生态 108 项原子能力。 |

---

## 2. 准入合规与当前状态判定（守门底线）

修卡仅代表**元数据描述与源码实况对齐**，绝不代表该仓已获准抽取或生产上线：

1. **许可依然未闭合（NO_LICENSE）**：GitHub 根目录无 `LICENSE` / `NOTICE` / `COPYING`，保持 `license_gate: needs_license_review` 与 `decision_original: 需授权`。
2. **主机敏感信息待脱敏（PII / Host Hygiene）**：`DEPLOY.md:5-7` 与相关配置中存在的真实外网 IP（`101.34.52.232`）及私有域名在执行任何提取前必须通过 `grep` 零命中断言清洗。
3. **绑定通道暂缺**：当前 `capability-binding.v1.json` 仅覆盖 `workflow` 和 `tool_service`，`knowledge_base` 绑定条目为 0。在后续补全绑定契约前，`kgraph` 无法直接通过线协议装配。
4. **当前层级判定**：依然维持在 **L0（隔离池）**。后续须获得作者书面授权并执行主机信息脱敏后，方可启动正式抽取流程。

---

## 3. 关联文件同步验证

- `drafts/docs/sage-design-dual-product-trace-draft-20261216.json`：已完成 JSON 结构更新。
- `drafts/docs/sage-design-dual-product-atlas-draft-20261216.html`：通过 `build-dual-product-atlas-draft.py` 同步内嵌数据块，重新验证 `--check` 保持 0 字节漂移通过。
