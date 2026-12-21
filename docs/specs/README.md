---
title: Sage Native AgenticOS｜Layer 3 规范与标准总目录（docs/specs/）
doc_type: architecture
module: sage-native-soul
topic: specs-index
status: stable
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# Layer 3 工程规范与标准总目录（`docs/specs/`）

本目录按 `W1-03` 四层架构收口工程非功能需求（NFR / SLO / 留存 / 灾备）、正交知识模型、148 屏双产品对账及从 `drafts/` 晋升的核心正式基线。高层不变量见 [CONSTITUTION.md](../../CONSTITUTION.md)，机器协议见 [docs/contracts/README.md](../contracts/README.md)。

| 规范文档 | 职责与核心内容 | 关联决策 |
| :--- | :--- | :--- |
| [NFR、SLO、数据留存、合规与 148 屏 / 6×4 知识模型规范](nfr-slo-compliance-v1.md) | 补全桌面/云端 SLO、RPO/RTO、30/90/365 天留存与 GDPR/DSR 标准、`SageOS_APP_V2.0` 148 屏对账与知识库 `6×4` 正交模型 | `D-81`, `D-83`, `D-87.5`, `D-87.8` |
| [全景架构与 PRD 总纲](../product/sage-prd-native-operating-system-master-stable.md) | 十二条架构不变量、六层拓扑、25 领域实体、双层状态机、权限/复核/拦停与 `RG-01..07` | `D-01` ～ `D-87` |
| [全模块与专业节点详细设计方案](../product/sage-prd-modules-and-nodes-spec-stable.md) | `M01`～`M13` 壳层、`SVC-01`～`SVC-08` 服务、13 条价值流、53 席标准专家与冷启动包 | `D-59` ～ `D-87` |
| [六类能力面向 Sage 的接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) | 六类资产六组交付材料、专项最低判据、组合覆盖、四项责任与参数冻结规则 | `D-12 E86..E99` |
| [数据迁移与回填标准（DEV-10 P-10）](../workflows/sage-data-migration-backfill-standard-stable.md) | 一次性导入、迁移事件、双跑差异核验、回滚与本机只读归档标准 | `D-83`, `D-86 #4` |
| [三仓锁步发版列车与兼容矩阵](../architecture/sage-roadmap-release-train-and-compatibility-stable.md) | `R-Wave-0..4` 演进门禁、Expand-Only 迁移铁律、三仓锁步发版 SOP 与分级回滚 | `D-68`, `D-84`, `D-87` |
| [测试靶标冻结清单（JSON）](../governance/test-target-freeze.json) | `D-76` 冻结被测版本、2 合成租户、4 角色账号、零元费用上限与首批 8 个高价值场景 | `D-64`, `D-76`, `D-86 #12` |
| [合成测试数据登记模板（DR-01～17）](../governance/dr-01-17-template.md) | 供制作方填写、独立验收人签认的 17 项合成测试夹具登记表（严禁真实客户数据） | `D-64`, `D-76`, `GAP-16` |
