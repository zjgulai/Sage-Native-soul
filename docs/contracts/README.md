---
title: 跨产品契约之家
doc_type: api
module: integration
topic: cross-product-contracts
status: stable
created: 2026-12-18
updated: 2026-12-18
owner: self
source: ai
---

# 跨产品契约之家

D-68 裁定：Sage.app、Sage Store 与灵魂仓之间的跨产品契约，唯一真源在本目录。散文契约、ADR 与实现代码只作背景；冲突时以本目录的机器可读版本为准。

本目录只冻结接口形状、身份、scope 与拒绝码，不构成运行证据，也不授予修改产品源码、发布或执行真实经营动作的权限。

## 文件清单

| 文件 | 内容 | 状态 |
| --- | --- | --- |
| `sage-store-registration-access-v1.schema.json` | 注册/能力/方案发布/访问计划/回执/校验错误 6 类记录的 JSON Schema 2020-12，`schema_version: "1.0"` | stable，v1 |
| `sage-store-registration-access-v1.examples.json` | 80 个合成用例、22 条基础记录，覆盖结构与显式语义负例 | stable，v1 |
| `sage-store-registration-access-v1.validation.json` | 80 例逐条校验结果与覆盖边界说明；不含真实接入或签名验证 | stable，v1 |
| `sage-desktop-bearer-v1.schema.json` | `/api/desktop/*` 的 11 个读资源、13 个动作（v1.1 新增 `store-dataset-upload` / `store-matter-bind` / `store-matter-accept`）、3 个 scope、账户上下文头与 83 个拒绝码闭表；`matter_ref` 短码正则 | stable，v1.1；逐端点标注实现落差 |
| `fixtures/desktop-bearer/contract.fixtures.json` | 共享合成 fixture：Sage 端验请求/动作语法，Store 端验路由、scope 与拒绝信封；含 `matter_ref_cases` | stable，v1.1 |
| `sage-matter-event-replay-v1.schema.json` | 事项事件导出、观察期计时器、结果复核记录、重放校验与幂等键的 JSON Schema 2020-12，`contract_version: "1.0"`；对应 D-85 第 19/24 条 | stable，v1 |
| `fixtures/matter-event-replay/contract.fixtures.json` | 2 个合法导出、14 个变异负例、9 个 `matter_ref` 用例 | stable，v1 |
| `scripts/check-contracts.mjs` | 契约可执行校验：Schema 形状、引用、80 例结构期望、Bearer 端点/scope/拒绝码闭表、matter-event-replay 16 个导出样例与变异负例、D-68 台账引用 | 可运行 |

接口 owner：Sage 与 Store 各一名，按 D-68 共签。当前未指定，记为 TBD；未共签的契约变更不得发布。

## 版本与兼容

- 文件名中的 `v1` 是主版本。已发布的 v1 文件只允许追加向后兼容内容，并以 `1.x` 或 `metadata.updated` 记录；破坏性变更另建 `v2`，不得原地改写。
- `SchemaVersion.const` 与 `contract_version` 是消费端 pin 的依据。两端必须显式声明所 pin 的版本，不得浮动到最新。
- 记录内的 `schema_version` 统一为 `"1.0"`。新增可选字段不改变 `schema_version`；删除字段、收紧必填或改语义必须升主版本。
- 示例与校验记录必须与 Schema 同版本更新，禁止只改 Schema 不重跑示例。

## 消费端义务

1. Sage 与 Store 各自维护 consumer test，读取本目录同一份 Schema 与 fixtures，验证本端序列化/反序列化与拒绝码映射。
   - Sage：`apps/sage-shell/test/desktop-bearer-contract.spec.ts`、`apps/sage-shell/test/matter-event-replay-contract.spec.ts`
   - Store：`backend/desktop_contract_tests.py`
   - 两端都读取 `fixtures/desktop-bearer/contract.fixtures.json` 与 `fixtures/matter-event-replay/contract.fixtures.json`；单仓检出时可通过 `SAGE_CONTRACTS_DIR` 指向本目录，否则测试显式 skip 并给出原因。
   - `desktop-bearer` v1.1 新增的 3 个动作带 `grammar: desktop-bearer`，不进入 Sage 的 `cloud-commerce` 本地语法解析测试；两端只校验契约形状与 `matter_ref` 正则。
2. 任一端升级 pin，必须先在本目录提交契约变更并通过 `check-contracts`，再改两端代码。
3. 本目录的 `desktop-bearer` 契约描述已裁定的目标状态；`scope_status: transitional` 的端点必须在实现中同时满足过渡规则（旧 scope + owner/billing_admin + 审计），否则视为未达标。

## 校验

```bash
node scripts/check-contracts.mjs
```

退出 0 表示结构与合成用例期望全部匹配；退出非 0 必须修复后才能继续。依赖 Node 22 与 Python 3（`jsonschema` 4.26）。该检查不验证真实签名、真实授权、运行兼容或生产可用性。

## 变更流程

1. 在 `drafts/` 提出变更，写明动机、影响端、兼容级别与迁移路径。
2. 两名接口 owner 共签，更新 Schema、示例、校验记录与版本说明。
3. 运行 `scripts/check-contracts.mjs`，保留输出作为变更记录。
4. 同步升级两端 pin 与 consumer test；未完成前不得宣称契约已生效。

## 本次不覆盖

- AccessPlan 的 update feed、目录快照与回执扩展字段：列 v1.1，不在 v1 冻结范围内（D-74）。
- 桌面首登静默建档（D-69）与 `desktop.governance.write`（D-71）的代码实现：契约已冻结，实现状态见端点字段。
- 真实身份映射、权限判定、审计落库、Store CI 运行结果：属于运行证据，不进入契约文件。
