---
title: 四类基础资产绑定 v2 演练 consumer test 清单（草稿）
doc_type: analysis
module: capability-ingestion
topic: binding-v2-consumer-test
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# 四类基础资产绑定 v2 演练 consumer test 清单（草稿）

> 目的：验证 v2 契约扩充（skill/knowledge_base/workbench/extension_package）在 Store 供给侧与 Sage 桌面消费侧的幂等挂载可行性。

## 1. 测试对象与版本冻结
- **契约定义**：`drafts/contracts/bindings/capability-binding.v2.json`
- **被测资产**：`skill-paper-extraction` / `sagepack-compliance-rules` / `voc-workbench` / `ext-rubric-inspector`

## 2. 三仓 consumer test 清单 (需全绿)

| 场景 | 验证内容 | 预期结果 |
|---|---|---|
| **C-V2-01 (Skill)** | 专家 `AGT-006` 动态装配 `skill-paper-extraction` | `AccessPlan` 能正确解析 v2 扩展 slug，`skill` 分桶成功解析，幂等挂载 |
| **C-V2-02 (KB)** | `MGT-002` 自动挂载 `sagepack` 权限层级 1 | 知识库条目解析器识别 `knowledge_base` 指针，拒绝直接通过文件读取绕过绑定 |
| **C-V2-03 (WB)** | 53 席权限层调用 `voc-workbench` | 深跳票据换取有效，权限范围符合 E90 角色授权 |
| **C-V2-04 (Ext)** | `ext-rubric-inspector` 扩展包钩子注册 | 插件注册表识别 `extension_package` 类型，Hook 挂载于专家动作前置 |
| **C-V2-05 (Lock)** | 变更绑定导致 Pin 漂移 | 修改 v2 JSON 字段引发 `contract-pin` 验证失败（若已 pin）或运行时版本不一致抛错 |

## 3. 验收门禁 (GATE-ADM-7D)
- 每一项通过证明已建立 v2 绑定契约，**但该项仅证明绑定能力具备，不证明该资产已获准入或上线销售**。
