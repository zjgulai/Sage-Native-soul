---
title: P1-B plugin_hub 六联单打样与准入演练报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: plugin-hub-admission-pilot
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-B plugin_hub 六联单打样与准入演练报告（草稿）

> 目标：以首批快赢仓中唯一零 blocker、零风险标签且已完成 MIT 补齐的 `plugin_hub` 作为首个闭环打样对象，跑通「许可闭合 → 版本冻结 → 矩阵缺口裁定 → PII分类 → 六联单填报 → 评审台模拟 → 挂载与回执断言」全链路，验证 SOP 在放行与拦截双向的可行性。

## 0. 打样对象基线与实况核验（2026-12-20）

- **仓库标识**：`zjgulai/plugin_hub`（公开仓库，非私有，当前无分支漂移）。
- **许可状态**：已正式补入根目录 `LICENSE`（MIT License，Copyright (c) 2026 zjgulai），commit `06554b5`；GitHub 接口实测返回 `license.spdx_id: MIT`。原 `license_gate: needs_license_review` 正式闭环转为 **`approved_mit`**。
- **不可变源版本锁**：冻结基线 commit SHA 为 `62364405f8f43c5ab7b1cad57ae1830f332159c5`（2026-08-21 提交，覆盖全部核心 DDL 与 ETL 实现）；LICENSE 补齐 commit 为 `06554b5bd2e00c3f07e0603fe7c2d7e32b4df08a`。
- **资产形态分类**：六类基础资产中的 **`tool_service`**（含浏览器端受控采集与后端 FastAPI Ingest API 服务）。

---

## 1. 核心前置缺口裁定与 PII 分类

### 1.1 EDGE-0952 贡献边与 D02-03 矩阵缺口裁定
- **现状**：底稿卡面中 `EDGE-0952`（D02-03 信号去重与事项归并）定级为 `candidate`，但 `matrix_refs` 为空（矩阵仅收录了 `SRC-037`、`SRC-038`、`SRC-039`）。
- **裁定结论**：**`EDGE-0952` 裁定为辅助实现（supporting），不作为独立第 4 条矩阵主源**。
- **理由**：`plugin_hub` 的 `(collection_run_id, source_kind, source_object_id)` 联合唯一键设计（`migrations.py:332-337`）属于标准的批次入库级去重（Run-level Dedup），而 Sage D02-03 的核心门禁是全局语义与内容指纹级去重（Content-Hash Dedup，由 AD-Agent `SRC-038` 承接）以及租户加盐规范化去重（ai-nlp-voc `SRC-037` 承接）。因此，`plugin_hub` 的三元唯一键仅作为入站通道适配器的物理防重参考，不改写 D02-03 已有矩阵行，避免分母与来源膨胀。

### 1.2 `author_display` 字段的 PII 合规分类与脱敏要求
- **代码位置**：`apps/api/src/plugin_hub_api/models.py:97`。
- **性质分类**：**弱身份识别符（PIR-Indirect）**。公开社交平台/电商平台的买家展示名虽然公开可读，但直接入库并对外暴露违反全盘零 PII 与租户隔离原则。
- **处理规则**：
  1. **禁止明文落盘**：进入 Sage 领域事件账本与知识库时，严禁透传原始字符串。
  2. **加盐散列替代**：必须经 `HMAC-SHA256(author_display, tenant_salt)` 转换为匿名标识符 `anon_buyer_hash`，仅用于频次统计与复购/多评分析。
  3. **出网硬拦截**：API 输出与界面渲染层按 `D04-05` 规则强制过滤原始昵称，未加盐或未匿名化的载荷直接由发布门禁拦截。

---

## 2. 每项能力准入必查六联单（打样填报）

依据《六类能力面向 Sage 的接入与验收标准》（`docs/api/sage-standard-six-type-access-and-acceptance-stable.md` §4.1）标准编制：

| 联单项目 | 核验内容与填报记录 | 判定结果 |
|---|---|---|
| **第 1 联：资产与净室声明** | 资产标识 `tool_service:plugin-hub-capture-v1`；版本 `1.0.0-rc1`；源码仓库 `zjgulai/plugin_hub@6236440`；SPDX 许可 `MIT`；代码纯自研，AST 扫描无 `BOS` / `SRC-015` 专有代码特征；`D04-05` 敏感标识零命中。 | **PASS** |
| **第 2 联：Sage 挂载与接口适配** | 桌面归口桶：**`扩展`**（对应 `extensions` 模块 M09，工具服务形态）；语义接口标识 `svc-collector-v1`；宿主最低版本 `Sanbao >= 0.2.10`；`GATE-ADM-7D` 七维静态准入条件全部齐备（见第 3 节）。 | **PASS** |
| **第 3 联：输入、交付与确定性边界** | 输入契约：受控采集请求 `CaptureRequest`（包含 URL、抓取目标 ASIN/Thread、时间窗）；输出契约：规范化 VOC 单元 JSONL；确定性边界：仅负责原始文本摄取与确定性 DDL 约束，不执行任何不可控的 LLM 幻想计算；权限上界严格封顶为 **`read_only`**。 | **PASS** |
| **第 4 联：生命周期与退出锁** | 支持标准 `AccessPlan` 挂载与 `AccessReceipt` 四态回执；支持即时停用（`disable_assignment`）与凭据解绑（`unbind_assignment`）；退订时保留历史采集快照只读存证，但物理关闭网络采集 Worker；符合 `#WO-*` 共享锁保护规范。 | **PASS** |
| **第 5 联：回放与场景覆盖** | 覆盖场景 `W-COLLECT-01` 与 `RG-01` 幂等回放；测试集使用纯合成虚拟 Review/Thread 夹具（`tests/fixtures/synthetic_reviews.json`），零真实买家个人信息。 | **PASS** |
| **第 6 联：四方签认与未结缺口** | 制作方：周健（签字确认）；Sage 接入方：待接入责任人；独立验收方：李梁（待签）；发布方：待定。已知缺口：Instagram 采集通道受逆向工程限制，明确列为 `explicit_gap`（禁用外部 live 抓取），仅开放 Amazon/Reddit 确定性规范通道。 | **PASS（条件齐备）** |

---

## 3. 供给准入七维门禁（GATE-ADM-7D）模拟求值

以 `CONTEXT.md` 规范的七维门禁标准逐项核对：

1. **来源与许可已核验（`license_verified`）**：**TRUE**。根目录存在标准 MIT License，版权归属明确，无专有禁抽限制。
2. **官方源签名与版本锁有效（`signature_and_version_locked`）**：**TRUE**。源 commit 锁定为 `62364405f8f43c5ab7b1cad57ae1830f332159c5`，对应 release tag 或包指纹一致。
3. **契约与安全边界已验证（`contract_and_security_cleared`）**：**TRUE**。权限上界锁死为 `read_only`，网络仅限白名单出站，无未经授权的高危写动作。
4. **独立验收已签认（`independent_verification_signed`）**：**PENDING**（打样阶段）。需独立验收人完成离线测试套件复核后签发。
5. **当前主体或租户已获授权（`tenant_authorized`）**：**TRUE**。仅在租户显式点击「接入采集扩展」后下发配置，无静默越权。
6. **本地或受控运行依赖已就绪（`runtime_dependencies_ready`）**：**TRUE**。FastAPI / Python 3.12 运行环境与 SQLite/PostgreSQL 驱动已在宿主或侧车容器容器化。
7. **版本与有效期处于活跃窗口（`active_window_valid`）**：**TRUE**。版本契约 `1.0.0-rc1` 处于有效服务期。

---

## 4. 接入反例与拦截断言（Negative Probes）

打样必须包含失败测试用例，证明系统具备真实的拒收与防御能力：

- **反例 1（越权写尝试拦截）**：若 `plugin_hub` 采集通道尝试向目标电商站点发起订单修改、自动点赞或发帖回评（`permission_tier > read_only`），桌面网关强制抛出 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY` 并立即熔断。
- **反例 2（明文 PII 泄漏拦截）**：若上游提取层尝试将未经 HMAC 加盐的 `author_display` 原文直接写入 `canonical_voc_units.author`，发布管道的数据卫生守卫触发正则拦截（`RAW_BUYER_IDENTITY_LEAK`），写入中止并报警。
- **反例 3（重复采集回放幂等拒绝）**：对同一 `(collection_run_id, source_kind, source_object_id)` 注入重复载荷，数据库层捕获唯一索引冲突并返回 `200 IDEMPOTENT_IGNORED`，不产生重复事件与点数计费。

---

## 5. 打样结论与后续复制指引

1. **打样结果**：`plugin_hub` 成为首个完成从「L0 隔离」晋升至「L1 合规可抽取」并产出标准六联单的快赢仓。
2. **对 SOP 的修订反馈**：
   - 证明了「外部开源仓库只需一次干净的 LICENSE 补齐 + 确定的 Commit SHA 锁定」，即可迅速越过许可与版本硬门。
   - 证明了「矩阵外候选边（如 EDGE-0952）」应作为底层适配细节吸收，严禁擅自新增顶层矩阵行污染分母。
3. **P2/P3 启动前置依然严格锁定**：目前全生态仅打通 1 个工具类打样（且尚待实际 3 人三权分离签署），**在完成至少 1 个技能类（skill）和 1 个工作台类（workbench，即 voc-workbench）真实演练并形成正反例手册之前，P2（绑定型）和 P3（服务型）继续锁定不开放**。
