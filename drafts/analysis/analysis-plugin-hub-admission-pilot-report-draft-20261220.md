---
title: P1-B plugin_hub 六联单打样与准入演练设计案（草稿）
doc_type: analysis
module: capability-ingestion
topic: plugin-hub-admission-pilot
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# P1-B plugin_hub 六联单打样与准入演练设计案（草稿）

> 目标：以首批快赢仓中零 blocker、零风险标签且已完成 MIT 补齐的 `plugin_hub` 作为首个闭环打样对象，推演「许可闭合 → 版本冻结 → 矩阵缺口裁定 → PII分类 → 六联单填报设计 → 评审台设计核验 → 挂载与回执断言设计」全链路，沉淀可复制的 SOP 模板。
> **声明**：本文件为设计推演案与拟议规格，不代表生产准入已完成或已获独立验收实签；独立验收人实签（D-77）与 3 人三权分离审核前，不得宣称已获企业运行放行。

## 0. 打样对象基线与实况核验（2026-12-20）

- **仓库标识**：`zjgulai/plugin_hub`（公开仓库，非私有，当前无分支漂移）。
- **许可状态**：已正式向 GitHub 仓库补入根目录 `LICENSE`（MIT License，Copyright (c) 2026 zjgulai），commit `06554b5`；GitHub API 实测识别为 `license.spdx_id: MIT`。
- **不可变源版本锁**：基线源码 commit 锁定为 `62364405f8f43c5ab7b1cad57ae1830f332159c5`；许可文件生效 commit 锁定为 `06554b5bd2e00c3f07e0603fe7c2d7e32b4df08a`（包含 LICENSE 的完整快照以此 commit 为准）。
- **资产形态分类**：六类基础资产中的 **`tool_service`**（含浏览器端受控采集与后端 FastAPI Ingest API 服务）。

---

## 1. 核心前置缺口裁定与 PII 分类（拟议）

### 1.1 EDGE-0952 贡献边与 D02-03 矩阵缺口裁定（拟议）
- **现状**：底稿卡面中 `EDGE-0952`（D02-03 信号去重与事项归并）定级为 `candidate`，但 `matrix_refs` 为空（矩阵仅收录了 `SRC-037`、`SRC-038`、`SRC-039`），属 UD-22 识别的 `matrix_missing` 范围。
- **裁定拟议**：**`EDGE-0952` 拟议记为辅助实现（supporting），不作为独立第 4 条矩阵主源**。
- **理由**：`plugin_hub` 的 `(collection_run_id, source_kind, source_object_id)` 联合唯一键设计（`migrations.py:332-337`）属于标准的批次入库级物理防重（Run-level Dedup），而 Sage D02-03 的核心门禁是全局语义与内容指纹级去重（Content-Hash Dedup，由 AD-Agent `SRC-038` 承接）以及租户加盐规范化去重（ai-nlp-voc `SRC-037` 承接）。因此，`plugin_hub` 的三元唯一键仅作为入站通道适配器的底层物理防重参考，不改写 D02-03 已有矩阵行，避免分母与来源膨胀。

### 1.2 `author_display` 字段的 PII 合规分类与脱敏要求
- **代码位置**：`apps/api/src/plugin_hub_api/models.py:97`。
- **性质分类**：**弱身份识别符（PIR-Indirect）**。公开社交平台/电商平台的买家展示名虽然公开可读，但直接入库并对外暴露违反全盘零 PII 与租户隔离原则。
- **处理规则**：
  1. **禁止明文落盘**：进入 Sage 领域事件账本与知识库时，严禁透传原始字符串。
  2. **加盐散列替代**：必须经 `HMAC-SHA256(author_display, tenant_salt)` 转换为匿名标识符 `anon_buyer_hash`，仅用于频次统计与复购/多评分析。
  3. **出网硬拦截**：API 输出与界面渲染层按 `D04-05` 规则强制过滤原始昵称，未加盐或未匿名化的载荷直接由发布门禁拦截。

---

## 2. 每项能力准入必查六联单（打样填报设计）

依据《六类能力面向 Sage 的接入与验收标准》（`docs/api/sage-standard-six-type-access-and-acceptance-stable.md` §4.1）标准编制，区分设计预期与实测状态：

| 联单项目 | 核验内容与设计填报记录 | 状态与判定 |
|---|---|---|
| **第 1 联：资产与净室声明** | 资产标识 `tool_service:plugin-hub-capture-v1`；拟议版本 `0.1.0-draft`；源码快照 `zjgulai/plugin_hub@06554b5`；SPDX 许可 `MIT`；代码纯自研，AST 扫描无 `BOS` / `SRC-015` 专有代码特征；需配合出网过滤确保 `D04-05` 敏感标识零命中。 | **设计就绪（待净室扫描报告出具）** |
| **第 2 联：Sage 挂载与接口适配** | 桌面归口桶：**`扩展`**（对应 `extensions` 模块 M09，工具服务形态）；语义接口标识 `svc-collector-v1`；宿主最低版本 `Sanbao >= 0.2.10`；`GATE-ADM-7D` 静态准入条件拟议对齐。 | **设计就绪（待接入挂载测试）** |
| **第 3 联：输入、交付与确定性边界** | 输入契约：受控采集请求 `CaptureRequest`（包含 URL、抓取目标 ASIN/Thread、时间窗）；输出契约：规范化 VOC 单元 JSONL；确定性边界：仅负责原始文本摄取与确定性 DDL 约束，不执行不可控的 LLM 生成计算；权限上界严格封顶为 **`read_only`**。 | **契约就绪** |
| **第 4 联：生命周期与退出锁** | 支持标准 `AccessPlan` 挂载与 `AccessReceipt` 四态回执；支持即时停用（`disable_assignment`）与凭据解绑（`unbind_assignment`）；退订时保留历史采集快照只读存证，但物理关闭网络采集 Worker；符合 `#WO-*` 共享锁保护规范。 | **契约就绪** |
| **第 5 联：回放与场景覆盖** | 拟挂载至持续经营采集场景；测试集计划使用纯合成虚拟 Review/Thread 夹具，零真实买家个人信息。 | **待构造合成测试夹具** |
| **第 6 联：四方签认与未结缺口** | 制作方：拟具名周健；Sage 接入方：待接入责任人；独立验收方：拟具名李梁（**尚未实签，处于 PENDING 状态**）；发布方：待定。已知缺口：Instagram 采集通道受逆向工程限制，明确列为 `explicit_gap`（禁用外部 live 抓取），仅开放 Amazon/Reddit 确定性规范通道。 | **未签认（阻断正式放行）** |

---

## 3. 供给准入七维门禁（GATE-ADM-7D）对照求值

以 `CONTEXT.md:244` 唯一真源维名逐项核对（非生产生效状态，仅为设计态推演）：

1. **来源与许可已核验**：**TRUE**。根目录存在标准 MIT License，版权归属明确，无专有禁抽限制。
2. **官方源签名与版本锁有效**：**TRUE**。源 commit 锁定为 `06554b5bd2e00c3f07e0603fe7c2d7e32b4df08a`，无最新浮动引用。
3. **契约与安全边界已验证**：**TRUE**。权限上界锁死为 `read_only`，网络仅限白名单出站，无高危写动作。
4. **独立验收已签认**：**PENDING（未通过）**。独立验收人尚未实际进行代码核对与测试套件复核。
5. **当前主体或租户已获授权**：**TRUE（设计前提）**。仅在租户显式点击「接入采集扩展」后下发配置，无静默越权。
6. **本地或受控运行依赖已就绪**：**TRUE**。FastAPI / Python 3.12 运行环境与 SQLite/PostgreSQL 驱动已在宿主容器化。
7. **版本与有效期处于活跃窗口**：**TRUE**。设计版本 `0.1.0-draft` 处于有效拟定期。

---

## 4. 接入反例与拦截设计断言（Negative Probes）

演练需包含失败用例设计，以证明系统具备可靠的拒收与防御能力：

- **反例 1（越权写尝试拦截设计）**：若 `plugin_hub` 采集通道尝试向目标电商站点发起订单修改、自动点赞或发帖回评（`permission_tier > read_only`），桌面网关强制抛出 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY` 并立即熔断。
- **反例 2（明文 PII 泄漏拦截设计）**：若上游提取层尝试将未经 HMAC 加盐的 `author_display` 原文直接写入领域事件实体，发布管道的数据卫生守卫触发正则拦截（`RAW_BUYER_IDENTITY_LEAK`），写入中止并报警。
- **反例 3（重复采集回放幂等拒绝设计）**：对同一 `(collection_run_id, source_kind, source_object_id)` 注入重复载荷，数据库层捕获唯一索引冲突并返回幂等忽略结果，不产生重复事件与点数计费。

---

## 5. 打样结论与后续复制指引

1. **打样结果**：`plugin_hub` 完成了「L0 隔离」向「L1 合规可抽取」过渡的前置要素梳理，形成了首份六联单填报设计与反例设计模板。
2. **对 SOP 的修订反馈**：
   - 外部开源仓库完成 LICENSE 补齐后，必须以包含 LICENSE 提交的不可变 Commit SHA 作为版本锁真源。
   - 矩阵外候选边（如 EDGE-0952）裁定为辅助实现后，不产生新的主矩阵行，不改写 337 行分母。
3. **P2/P3 启动前置依然严格锁定**：目前全生态仅完成 1 个工具服务类的设计态打样（且独立验收实签仍为 PENDING、3 人三权分离未落），**在完成至少 1 个技能类（skill）和 1 个工作台类（workbench，即 voc-workbench）真实演练并形成正反例手册之前，P2（绑定型）和 P3（服务型）继续锁定不开放**。
