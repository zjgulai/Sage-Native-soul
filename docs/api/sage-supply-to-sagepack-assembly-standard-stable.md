---
title: 供给侧异构资产向 Store .sagepack 工业化装配与接入规范
doc_type: api
module: sage-ecosystem
topic: supply-to-sagepack-assembly-standard
status: stable
created: 2026-12-25
updated: 2026-12-25
owner: self
source: human+ai
---

# 供给侧异构资产向 Store `.sagepack` 工业化装配与接入规范

> **正交定位与「一条事实只有一个家」声明**：本规范锚定 `D-12`、`D-60`、`D-63`、`D-64`、`D-65`、`D-68`、`D-70`、`D-73`、`D-74`、`D-77`、`D-78`、`D-85`、`D-86`、[D-87](../decisions/D-87-constitution-unification.md) 与 [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)（共 88 项决策，`D-01`～`D-88`），严格与既有文档保持正交分工——[六类能力面向 Sage 的接入与验收标准](sage-standard-six-type-access-and-acceptance-stable.md)定义六类资产的通用验收标准、双七维门禁与退出矩阵；[供给层 → Store V2 全链路整合审计](../integration/supply-to-store-integration-audit-2026-12-25.md)记录跨仓漂移与阻塞对账；[跨产品契约之家](../contracts/README.md)冻结全部 **44 份 `Epoch 1.4` 受锁机器契约**。本规范为 **L0/L1 异构供给资产归口路由、五大缺失字段簇精确映射、`/internal/store-official/` 提报流水线 SOP 与 Golden Manifest 参考样板**的唯一工程规范真源。`stable` 仅代表工业装配与准入契约冻结，不折算为具体资产已通过评审、已上线计费或获企业 `M3/M4` 胜任授权。

## 阅读入口

- [§1 L0/L1 异构资产归口路由判定树](#routing-decision-tree)
- [§2 五大缺失字段簇标准映射矩阵（5-Cluster Mapping Spec）](#five-cluster-mapping)
- [§3 D-12 六组共用交付件 → `/internal/store-official/` 五门三权评审提报 SOP](#store-official-submission-sop)
- [§4 合规 Golden Manifest 最小参考样板](#golden-manifest-sample)
- 关联权威真源：[六类能力接入与验收标准](sage-standard-six-type-access-and-acceptance-stable.md) · [供给层全链路整合审计](../integration/supply-to-store-integration-audit-2026-12-25.md) · [106 项标准经营术语](../../CONTEXT.md) · [工程宪法](../../CONSTITUTION.md)

---

<a id="routing-decision-tree"></a>
## §1 L0/L1 异构资产归口路由判定树

供给辅轴包含两类异构上游来源：L0 第六仓方法与代码原矿（`paper_to_skills`，`M0` 候选池）与 L1 外源全仓蒸馏选型站（`repos-for-sageos`，含 10 个 `CONDITIONAL` `D-M2-01`～`D-M2-10` 候选包）。所有上游异构形态进入 L3 云端供给站（`Sage-2.0`）与 L3+ 桌面宿主（`Sanbao`）前，必须先通过下表与判定树完成**唯一归口路由**，禁止自造第七类基础资产、禁止跨层混算分母（`CON-01`）。

### 1.1 L0/L1 异构源形态 → D-12 六类资产、Store 五支柱与桌面五桶路由总表

> **线协议桶名与宿主逻辑桶 1:1 锁定**：`AccessPlan`（[sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json)）线协议 `SanbaoBucket` 强制使用 5 个中文枚举值，与 `Sanbao` 宿主逻辑桶一一对应：`工作流` ↔ `workflow`、`专家` ↔ `expert`、`知识中心` ↔ `knowledge_base`、`扩展` ↔ `extension_package`、`自动化` ↔ `automation_slot`（其中 `自动化` 在 Wave 1–3 恒保持 `automation_slot: false`、桌面默认 `enabled: false`）。

| 上游来源与异构形态 | 盘点体量与原始特征（2026-12-25 实测） | 目标 D-12 `asset_kind` | Store V2 五大公开支柱归位 | `AccessPlan` 线协议 `SanbaoBucket`（宿主逻辑桶） | 准入前置转化要点 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `paper_to_skills` `Skill-*.md`（含 `§③` Python 代码模板） | 1,726 张卡 / 25 域 / 12,718 边；`§③` 100% 含 Python 块；1,007 卡具 `expert_seats`、21 卡含真实 ASIN | `skill`（可执行方法与受控脚本）或拆入 `knowledge_base`（纯原理/案例切片） | 发现目录 / 我的能力 | `扩展`（`extension_package`）或 `知识中心`（`knowledge_base`） | `M0→M1` 净室剥离、`SKILL.md` 7 必填 frontmatter、清洗 21 卡 ASIN、剥离 LLM 心算并绑定核算器 |
| `paper_to_skills` YAML 交互式问答决策树 | 32 条 `paper2skills-skills/paper-workflow/definitions/*.yaml`（147 步，无 I/O Schema 与幂等） | `workflow`（重写为版本化 DAG）或降格为 `knowledge_base`（仅作问答参考） | 发现目录 / 试用与远程 | `工作流`（`workflow`）；纯参考降格进 `知识中心`（`knowledge_base`） | 禁原样直挂；须补齐 Draft 2020-12 I/O、`StoreExecutionScope`、24h 幂等与非 stub 执行器 |
| `paper_to_skills` `TOB_PLAYBOOKS` | 37 条行业经营剧本（`paper_to_skills:playbooks_data.py`），无时效与证据分层字段 | `knowledge_base`（封装进 `.sagepack` 只读知识包） | 发现目录 / 我的能力 | `知识中心`（`knowledge_base`） | 强制标注 `K0–K8` 与 `half_life_days`/`expires_at`；剥离客户私有品牌词与真实商品编号 |
| `paper_to_skills` `mas/` LangGraph stub 图 | 9 条图（`paper_to_skills:mas/main.py`，默认 `llm:stub`/`mcp:mcp_stub`，金额阈值 HITL） | `workflow`（重接真实 `StoreRun`）＋ `tool_service`（受控工具拆分） | 试用与远程 / 缺口反馈（未接线前） | `工作流`（`workflow`）＋ `扩展`（`extension_package`） | 替换进程内 `mcp_stub`，补全 `X-Billing-Account` fail-closed 与 `read_only` 权限封顶 |
| `paper_to_skills` 只读 `AGENT_CATALOG` | 26 个只读表单代理（`paper_to_skills:agents_data.py`，无权限/工具机读字段） | **禁止立新席**：拆解为 `skill` / `workflow` 并挂靠既有 53 席 | 发现目录（按既有岗位聚合） | `扩展`（`extension_package`）或 `工作流`（`workflow`） | 强制拆解归口至不可变 `MGT-001..003`/`AGT-001..050` 与 `DutySlot` |
| `repos-for-sageos` `D-M2-01..10`（6 类代码/规格形态） | 10 个 `CONDITIONAL` 候选包：`workflow`（`D-M2-04/10`）、`workbench`（`D-M2-07`）、`skill`（`D-M2-05`）、`extension_package`（`D-M2-02/08`）、`tool_service`（`D-M2-01/03/06/08/09`）及净室规格草案 | 严格对应 D-12 六类：`workflow` / `workbench` / `skill` / `knowledge_base` / `extension_package` / `tool_service` | 发现目录 / 试用与远程 / 我的能力 / 缺口反馈 / 控制台（按形态分流） | `workflow→工作流`；`workbench→专家`；`knowledge_base→知识中心`；`skill\|extension_package\|tool_service→扩展`；`automation_slot→自动化`（锁死关） | 清零 `T01–T04` 许可与主源裁定、按 `04→02→01→03` 净室复验、全量通过 `D-63/D-78` 与 `D04-05` |

> **Store V2 五大公开支柱口径**：`发现目录`、`试用与远程`、`我的能力`、`缺口反馈`、`控制台`（见 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) `RULE-STORE-ROUTE-CODE`；卖家公开页面与 API 严禁暴露内部路由代号）。

### 1.2 工业归口判定树（Deterministic Routing Tree）

```text
输入：L0/L1 异构供给资产（源码 / Markdown 方法卡 / YAML 决策树 / Playbook / Stub 图 / Agent 定义）
  │
  ├─ [门 0：净室与合法性前置] 含 BOS/SRC-015 污染、未闭环商业许可、或静态缺口 (explicit_gap / declarative_preview)？
  │     └─ 是 → 阻断装配！留在缺口反馈/整改队列；签发 AccessPlan 必拒 422 EXPLICIT_GAP_NOT_MOUNTABLE
  │
  ├─ [门 1：是否提供端到端受控多步执行且具 StoreRun / DAG 语义？]
  │     └─ 是 → asset_kind = "workflow" ｜ sanbao_bucket = "工作流"（宿主 workflow）
  │             （严禁直接激活第 5 桶；automation_slot 固定 false，桌面默认 enabled: false）
  │
  ├─ [门 2：是否为受控 HTTPS / 桌面内嵌交互式专业界面（零凭据 Claim-Check 深跳转）？]
  │     └─ 是 → asset_kind = "workbench" ｜ sanbao_bucket = "专家"（宿主 expert）
  │
  ├─ [门 3：是否为只读规则集、法规/费率表、Playbook 知识切片（无主动执行逻辑）？]
  │     └─ 是 → asset_kind = "knowledge_base" ｜ sanbao_bucket = "知识中心"（宿主 knowledge_base）
  │             （强制声明 K0–K8 + half_life_days / expires_at，封装为只读 sage_pack）
  │
  ├─ [门 4：是否为跨端外部数据/工具桥接（MCP / 受控只读 REST 连接器描述符）？]
  │     └─ 是 → asset_kind = "tool_service" ｜ sanbao_bucket = "扩展"（宿主 extension_package）
  │             （权限封顶 read_only，MCP 属协议形态而非第七类基础资产）
  │
  ├─ [门 5：是否为宿主贡献点/审查规则集/面板插件（需宿主版本区间与可选重启机制）？]
  │     └─ 是 → asset_kind = "extension_package" ｜ sanbao_bucket = "扩展"（宿主 extension_package）
  │             （若 requires_host_restart=true，回执诚实报 pending + HOST_RESTART_REQUIRED）
  │
  └─ [门 6：单职责专业方法卡（SKILL.md + 受控脚本 + 确定性核算器绑定）]
        └─ 是 → asset_kind = "skill" ｜ sanbao_bucket = "扩展"（宿主 extension_package）
                （原 26 只读 Agent 必须拆解进此路径或门 1，并归属既有 53 席 + DutySlot）
```

### 1.3 三条不可逾越的架构硬禁令

1. **禁令 (a)｜26 个只读 Agent 严禁新增专家席位**：`paper_to_skills:agents_data.py` 中的 26 个只读代理属于历史原型表单封装，绝不允许扩展 53 席总量或另立平行角色体系。装配时必须将其能力原子化拆解为 `skill` / `workflow`，显式绑定至不可变标准席位 [experts-53.v1.json](../contracts/catalogs/experts-53.v1.json)（`MGT-001`～`MGT-003`、`AGT-001`～`AGT-050`）与既定职责槽 [duty-slots.v1.json](../contracts/catalogs/duty-slots.v1.json)；**严禁将随数组索引漂移的 `specialist-seat-NN` 作为主键写入任何新契约、清单或 API 载荷**。
2. **禁令 (b)｜Playbook 与知识切片强制时效分级**：所有源于 `TOB_PLAYBOOKS`、合规规则或经验文档的 `knowledge_base` 资产，必须在装配元信息与 `.sagepack` 切片中声明 `K0–K8` 证据层级及 `half_life_days` / `expires_at`。超过半衰期或法规失效日后，宿主与网关必须自动将其降级为 `stale_requires_reverification`，硬阻断作为高风险税务、合规或费率放行的唯一依据。
3. **禁令 (c)｜静态 `M0` 卡与显式缺口严禁伪装为 `RUNNABLE` 工作流**：凡停留在 `M0` 的文献方法卡、处于 `declarative_preview`（如未接执行器的声明式工作流）或 `explicit_gap`（`engine_interface_version` 匹配 `^gap-[a-z0-9-]+-v[0-9]+(?:\.[0-9]+)*$`）的条目，禁止签发进入 `AccessPlan` 或伪报可运行。任何强行挂载或作为必选依赖（`required: true` / `dependency_tier: "all"`）签发请求，服务端必须 fail-closed 拦截返回 **`422 EXPLICIT_GAP_NOT_MOUNTABLE`** 或 **`422 REQUIRED_DEPENDENCY_UNAVAILABLE`**。

### 1.4 L1 10 个 `CONDITIONAL` 候选包（`D-M2-01`～`D-M2-10`）六类代码/规格形态归口对照

`repos-for-sageos:docs/knowledge/sage-ecosystem-secondary-plan-v2-stable.md` 盘点的 10 个 `CONDITIONAL` 候选包（当前 `0` 个无条件可施工包，上限 `M1/M2`）涵盖六类代码与规格形态，装配前须按本表锁定目标 `asset_kind`、桌面桶与语义接口：

| 候选包 ID | 上游仓与原始代码/规格形态 | 目标 `asset_kind` | 线协议 `SanbaoBucket`（宿主桶） | 目标 `engine_interface_version` | 必清准入前置锁 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `D-M2-01` | `repos-for-sageos` 登记 `lightweight_ontology` 契约校验与零共享内核代码 | `tool_service` | `扩展`（`extension_package`） | `svc-collector-v1` / `mcp-v1` | `T01` 脱敏裁定、`D-78` 七字段、24h 幂等与 `X-Billing-Account` |
| `D-M2-02` | `repos-for-sageos` 登记 `lightweight_ontology` 卖家脱敏规则与门禁插件 | `extension_package` | `扩展`（`extension_package`） | `ext-rubric-v1` | `D04-05` 24/24 对齐、`0002` 凭证体、`T01` 脱敏放行 |
| `D-M2-03` | `Sanbao` 只读连接器桥接模块（服务 `CB-FC-008`） | `tool_service` | `扩展`（`extension_package`） | `svc-collector-v1` | `D-63` 许可三查、`read_only` 封顶、独立只读目录注册 |
| `D-M2-04` | `Sanbao` 评论信号入站编排（服务 `CB-FC-002` `D02-01`） | `workflow` | `工作流`（`workflow`） | `mcp-sentiment-v1` | 对齐 `CB-FC-002` 形状、`StoreExecutionScope` 补全 |
| `D-M2-05` | `mas_router_method` 证伪门禁与离线评测脚本 | `skill` | `扩展`（`extension_package`） | `skill-cv-v1` | `SKILL.md` 7 必填 frontmatter、`M1` 净室重写、`M2` 合成盲测 |
| `D-M2-06` | `mas_router_method` 信号双通道入站与真伪预检服务 | `tool_service` | `扩展`（`extension_package`） | `svc-collector-v1` | 剥离 PII/群消息、补超时 `unknown` 对账入口 |
| `D-M2-07` | `voc-workbench` 交互式评论证据工作台（对齐 `CB-V2-004`） | `workbench` | `专家`（`expert`） | `desktop-wb-v1` | `T02` MIT 授予主体与五源 SHA 追认、Claim-Check 零凭据深跳转 |
| `D-M2-08` | `Flowise` Apache-2.0 区域节点适配器与扩展规则 | `tool_service` ＋ `extension_package` | `扩展`（`extension_package`） | `svc-collector-v1` / `ext-rubric-v1` | `T04` 仅限 Apache-2.0 区域、硬排除 74 个商业许可文件 |
| `D-M2-09` | `plugin_hub` 幂等采集去重规格草案（`spec_only`） | `tool_service` | `扩展`（`extension_package`） | `svc-collector-v1` | `T03` `D02-03` 主源裁定、补具名源码锚点与许可闭合 |
| `D-M2-10` | `Sage-2.0` StoreRun Outbox / 预留账本与 `D08-08` 停跑释额编排 | `workflow` | `工作流`（`workflow`） | `mcp-v1` | MIT 上游替代无许可 fork、`T03` `D08-05/06` 主源裁定 |

---

<a id="five-cluster-mapping"></a>
## §2 五大缺失字段簇标准映射矩阵（5-Cluster Mapping Spec）

L0/L1 原矿在结构上普遍缺失五类机器可读治理字段（见 [整合审计 §3.3](../integration/supply-to-store-integration-audit-2026-12-25.md)）。凡面向 Store 提报装配的资产包，必须按以下 **5 大字段簇** 100% 补齐字段并与 `docs/contracts/` 受锁 Schema 字节级对齐；任一必选字段缺失、类型越界或触发拒绝条件，本地预检与云端网关均执行 fail-closed 拦截。

### 2.1 Cluster 1｜身份、SemVer 版本与不可变席位/职责槽绑定

| 字段名 | 类型 / 枚举 / 正则约束 | 权威受锁契约真源 | 违规拒绝码与硬规则 |
| :--- | :--- | :--- | :--- |
| `slug` | `string`，`^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | `422 INVALID_REQUEST`；全局唯一稳定标识，禁含路径穿越与内部域前缀 |
| `pinned_version` / `bundle_version` | `string`，SemVer `^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$` | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | `422 INVALID_REQUEST`；**严禁使用 `latest`、`main` 或浮动标签** |
| `asset_kind`（逻辑别名 `asset_type`） | 6 枚举：`workflow \| workbench \| skill \| knowledge_base \| extension_package \| tool_service` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | `422 INVALID_REQUEST`；禁止新增第七类基础资产 |
| `sanbao_bucket` | 线协议中文 5 枚举：`工作流 \| 专家 \| 知识中心 \| 扩展 \| 自动化` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | `422 INVALID_REQUEST`；1:1 映射宿主逻辑桶，Wave 1–3 `自动化` 默认关闭 |
| `capability_standard_version` | `string`（`1..64`），如 `"1.2.0"` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | `422 INVALID_REQUEST`；锚定被检 D-12 六类标准版本 |
| `engine_interface_version` | 14 项 `KnownSemanticEngineInterface` 闭表（`mcp-review-v1`, `mcp-sentiment-v1`, `mcp-voc-insight-v1`, `mcp-ad-diagnosis-v1`, `mcp-data-collect-v1`, `desktop-wb-v1`, `skill-cv-v1`, `sage-pack-v1`, `ext-rubric-v1`, `svc-collector-v1`, `mcp-v1`, `cordis-v1`, `sage-v1`, `sage-v2`） | [sage-compatibility-matrix-v1.json](../contracts/registries/sage-compatibility-matrix-v1.json) | **`422 EXPLICIT_GAP_NOT_MOUNTABLE`** / **`422 REQUIRED_DEPENDENCY_UNAVAILABLE`**；**严禁 `gap-*-v1`** |
| `seat_id` | `string`，`^(MGT-00[1-3]\|AGT-0(0[1-9]\|[1-4][0-9]\|50))$`（53 席全集） | [experts-53.v1.json](../contracts/catalogs/experts-53.v1.json) · [seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json) | `422 INVALID_REQUEST`；**严禁 `specialist-seat-NN` 作主键**（旧桥接 `store_seat_ref` 将于 `2027-03-21` 日落） |
| `duty_slot_ids` | 非空 `array<string>`，匹配 `^(SKILL\|DUTY)-(AGT\|MGT)-\d{3}-\d{2}$`（如 `SKILL-AGT-006-01`） | [duty-slots.v1.json](../contracts/catalogs/duty-slots.v1.json) | `422 INVALID_REQUEST`；必须归属已声明 `seat_id` |
| `capability_id` | `string`，108 项原子能力全集 `D01..10-NN`（如 `D02-01`） | [capability-trace-manifest.v1.json](../contracts/bindings/capability-trace-manifest.v1.json) · [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) · [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json) | `422 INVALID_REQUEST`；须与 Soul 绑定真源一致，禁采用 Store 漂移旧值 |

### 2.2 Cluster 2｜`sage.sagepack.v1` 制品清单、官方公钥环 Ed25519 签名与净室/脱敏证明

> **信任根铁律（`XREPO-04`）**：`SagepackManifest` 严格执行 `additionalProperties: false`。验签顺序锁定为：解析规范 JSON → 按 `signature.key_id` 在宿主编译内置 **`host_compiled_official_public_key_ring`** 中查表 → 拦截任何包体或响应体携带的 **`pinnedPublicKeyPem` / `publicKeyPem` / `trustSelfSigned`** → 拒收缺失、轮换失效或吊销的 `key_id` → Ed25519 验签 → 核验 `canonical_json_sha256`、`bundle_sha256` 与 `files[]` 逐文件 SHA-256。注意：Ed25519 官方公钥环仅用于 `.sagepack` 制品，与 `AccessPlan` 信封的 HMAC-SHA256 服务端签名相互独立。

| 字段名 / 所属对象 | 类型 / 枚举 / 正则约束 | 权威受锁契约真源 | 违规拒绝码与硬规则 |
| :--- | :--- | :--- | :--- |
| `SagepackManifest.format` | 常量 `"sage.sagepack.v1"`（对象级 `additionalProperties: false`） | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 任何未声明扩展键立即 fail-closed 拒收 |
| `bundle_id` / `bundle_version` | `^[A-Za-z0-9][A-Za-z0-9._-]{2,127}$` / SemVer | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 版本不可变；变更任意文件字节必须升版重签 |
| `artifact_kind` | 6 枚举：`knowledge_base \| extension_package \| skill \| workbench \| workflow \| tool_service` | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 须与 Cluster 1 `asset_kind` 完全一致 |
| `bundle_sha256` / `canonical_json_sha256` | `string`，64 位小写十六进制 `^[0-9a-f]{64}$` | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 失配拒 `canonical_digest_mismatch` / `integrity-failed` |
| `files[]` | 非空数组，元素严格 3 键 `{path, sha256, size_bytes}`（`path` 禁绝对路径与 `..`，`size_bytes >= 0`） | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 单文件摘要失配拒 `file_sha256_mismatch` 且零本地落盘 |
| `signature` | 严格 3 键 `{signature_alg: "ed25519", key_id, signature_hex}`（`key_id` `3..64` 字符，`signature_hex` `^[0-9a-f]{128}$`） | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 未知/吊销/轮换 `kid` 拒 `unknown_kid` / `revoked_kid` / `rotated_kid_rejected`；夹带 `pinnedPublicKeyPem` / `publicKeyPem` / `trustSelfSigned` 拒 `response_supplied_pinnedPublicKeyPem_rejected` / `self_signed_bundle_rejected` |
| `created_at` / `issued_by` / `payload_encoding` | ISO-8601 UTC 时间戳 / `string`（`1..128`） / `base64 \| binary_sagepack` | [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 私钥仅存服务端受控环境（`SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM` / `_FILE`），禁入代码库或响应 |
| 准入溯源元信息（与 `SagepackManifest` 兄弟段分置） | `spdx_license`（如 `MIT`/`Apache-2.0`）、`cleanroom_zero_red_source: true`（`D-63/D-78` 零 `BOS / SRC-015`）、`d04_05_sanitization_passed: true`（24 规则＋零真实 ASIN）、`knowledge_evidence_tier`（`K0`～`K8`）、`half_life_days`（正整数） | [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) · [六类标准 §3.5](sage-standard-six-type-access-and-acceptance-stable.md#store-official-five-gates) | 命中 `BOS / SRC-015`、真实 ASIN（`\bB0[A-Z0-9]{8}\b`）或任一 D04-05 规则即 Gate 1/2 硬阻断 |

### 2.3 Cluster 3｜多租户账务隔离与六维 `StoreExecutionScope`

| 字段名 | 类型 / 枚举 / 正则约束 | 权威受锁契约真源 | 违规拒绝码与硬规则 |
| :--- | :--- | :--- | :--- |
| `X-Billing-Account` / `account_id` | UUID（`^[0-9a-fA-F]{8}-...-[0-9a-fA-F]{12}$`）；策略固定 `account_context_policy: "required_fail_closed"` | [sage-desktop-bearer-v1.schema.json](../contracts/sage-desktop-bearer-v1.schema.json) · [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | 缺失拒 **`400 ACCOUNT_CONTEXT_REQUIRED`**（禁静默回退个人账户）；非活跃成员拒 **`403 ACCOUNT_FORBIDDEN`**；跨主体拒 **`403 ACCOUNT_MISMATCH`** |
| `operating_scope.schema_version` | 常量 `"1.0"`（`StoreExecutionScope` 对象级 `additionalProperties: false`） | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；**显式禁用幽灵字段 `account_label`** |
| `operating_scope.brand` | 非空去重数组（`1..50`），`^[a-z0-9][a-z0-9_-]{1,63}$` | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；禁止写入未脱敏客户私密标识 |
| `operating_scope.market` | `"*"` 或非空去重数组（`1..60`），大写 ISO-3166-1 alpha-2 `^(?!UK$\|EU$\|GLOBAL$)[A-Z]{2}$` | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；写边界强制 `UK->GB` 归一化，`EU`/`GLOBAL` 必须先展开为成员国集合，原始 `UK`/`EU`/`GLOBAL` 禁落盘 |
| `operating_scope.channel` | `"*"` 或 9 枚举全集去重子集（`amazon`, `shopify`, `tiktok_shop`, `meta_ads`, `tiktok_ads`, `google_ads`, `youtube`, `instagram`, `reddit`） | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；不得使用自由文本渠道名 |
| `operating_scope.product` | `"*"` 或去重数组（`1..200`），禁 `..`、禁真实 10 位 ASIN、禁 `sk-`/`AKIA`/`ghp_`/`bearer ` 密钥前缀 | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；合成样板统一使用 `TEST-01`、`SKU-SYNTH-01` 等短码 |
| `operating_scope.period` | 3 选 1：`{mode:"unbounded"}` \| `{mode:"rolling_days", days: 1..366}` \| `{mode:"date_range", start_date, end_date}`（合法公历 `YYYY-MM-DD`、`start<=end` 且跨度 `<= 732` 天） | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE`；超 `366` 滚动日或 `732` 公历日硬拒 |
| `operating_scope.campaign` | `"*"` \| `"none"` \| 去重数组（`1..100`，禁 `*`/`none`/密钥前缀） | [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | `400 INVALID_OPERATING_SCOPE` |
| `operating_scope_sha256` & `wire_payload_sha256` | `Hex64`（`^[0-9a-f]{64}$`）；`wire_payload_sha256` 必须与含 `seat_id` 的 `payload_sha256` 同源 | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) · [sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json) | **`409 PLAN_SNAPSHOT_MISMATCH`** / `422 PLAN_DIGEST_MISMATCH`；**严禁剥离 `seat_id` 后重签双哈希** |

### 2.4 Cluster 4｜机读权限封顶、24h 幂等、停跑释额分核、重启 `pending` 与六动作退出锁

| 字段名 / 治理机制 | 类型 / 枚举 / 约束 | 权威受锁契约真源 | 违规拒绝码与硬规则 |
| :--- | :--- | :--- | :--- |
| `permission_tier` & `max_permission_tier` | 常量 `"read_only"`（对应行动等级 `L0–L1` 只读采集/草稿建议） | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | 任何申请 `L2–L4` 外部写穿透的计划在签发端硬拒 **`422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`** |
| `automation_slot` | `boolean`，Wave 1–3 默认强制 `false`；桌面宿主挂载 `enabled: false` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) | 任一必选组件（`dependency_tier: "all"` / `required: true`）未 `succeeded` 时，整单锁定 `partial_blocked`（**`409 access-plan-partial-blocked`**），硬阻断自动化槽 |
| `Idempotency-Key`（24h 窗口） | `string`（`1..128`），保留窗口固定 `24` 小时 | [sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json) · [sage-mcp-tools-v1.json](../contracts/registries/sage-mcp-tools-v1.json) | 同键不同载荷拒 **`409 IDEMPOTENCY_CONFLICT`**；超时置 `unknown`，必须先走对账（**`409 operation-reconcile-required`**），禁换键盲重试 |
| `D08-08` 停跑与释额双事实分核 | 强制双轨审计事件：`run_stop_state` 与 `quota_settlement_state` 物理分离 | [sage-error-codes-v1.json](../contracts/registries/sage-error-codes-v1.json) · [六类标准 §2.1](sage-standard-six-type-access-and-acceptance-stable.md#type-minimum-standard) | 混同两条状态拒 **`409 stop-and-quota-release-conflated`**；停跑不自动等价退款 |
| `requires_host_restart` → 回执 `pending` | `ArtifactDelivery.requires_host_restart: boolean`；为 `true` 且尚未重启激活时，`AccessReceipt` 分项必报 `state: "pending"`＋`reason_code: "HOST_RESTART_REQUIRED"` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) · [sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json) | 严禁谎报 `staged` 或提前报 `succeeded`（拒 `422 INVALID_RECEIPT_ITEM`）；终态计划禁回退（`409 PLAN_ALREADY_FINALIZED`） |
| `D-65 / D08` 六动作退出与 `#WO-*` 共享锁 | 强制独立支持全部 6 动作：`disable_capability`, `unbind_assignment`, `revoke_authorization`, `uninstall_local_package`, `release_entitlement`, `archive_or_purge_data`；`wo_reference_lock_enforced: true` | [六类标准 §3.6](sage-standard-six-type-access-and-acceptance-stable.md#exit-matrix-and-wo-lock) | 严禁合并为单一黑盒卸载按钮；活跃 `#WO-*` 工单或多方案仍在引用时硬拒 `uninstall_local_package`；撤权零宽限期（`409 post-revocation-execution-forbidden`） |

### 2.5 Cluster 5｜JSON Schema 2020-12 I/O、`/mcp/v1` 信封、四大确定性核算器外调与 `DR-01`～`17` 合成夹具

| 字段名 / 契约边界 | 类型 / 枚举 / 约束 | 权威受锁契约真源 | 违规拒绝码与硬规则 |
| :--- | :--- | :--- | :--- |
| `json_schema_dialect` | 常量 `"https://json-schema.org/draft/2020-12/schema"`；入参与产物均须严格 Schema 校验 | [docs/contracts/README.md](../contracts/README.md) | `422 INVALID_REQUEST`；禁止自由非结构化字典直通 |
| `/mcp/v1` JSON-RPC 2.0 信封 | `endpoint: "/mcp/v1"`、`auth: "store-mcp-api-key"`、`required_scope: "store.mcp"`；11 工具全集（10 启用 + `sage_provide_input` 恒为 `stub: true` 且 `hidden_from_default_tools_list: true`） | [sage-mcp-tools-v1.json](../contracts/registries/sage-mcp-tools-v1.json) | `401`/`403` 鉴权拦截；严禁将进程内 `mcp_stub` 冒充为已注册 `/mcp/v1` 工具或对外宣传 `sage_provide_input` 可用 |
| `required_calculators`（四大确定性核算器） | 4 枚举子集：`gross_margin_breakeven_roas`, `first_leg_dimensional_freight`, `listing_compliance_threshold`, `tiered_1688_procurement_quote`；`llm_freehand_arithmetic_allowed: false` | [sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json) | 开启 LLM 心算拒 **`422 LLM_FREEHAND_ARITHMETIC_FORBIDDEN`**；使用 JSON 二进制浮点拒 **`422 FLOAT_PRECISION_FORBIDDEN`**（必用 `DecimalString` 或 `MinorUnitInt`） |
| 缺输入诚实弃权契约 | `verdict: "INDETERMINATE_MISSING_INPUT"` 时必须满足 `missing_fields.length >= 1` 且 `outputs: null`（配细分 `reason_code: "NEED_INPUT"`） | [sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json) · [sage-error-codes-v1.json](../contracts/registries/sage-error-codes-v1.json) | 缺输入却编造输出或空 `missing_fields` 拒 **`422 ABSTAIN_INVARIANT_VIOLATION`** |
| `synthetic_fixture_refs`（`DR-01`～`17`） | 非空合成夹具引用数组，费用上限 `¥0`，覆盖正向、缺依据弃权、跨租户越权与篡改对照 | [dr-01-17-template.md](../governance/dr-01-17-template.md) | 夹具实跑证明上限锁定 **`M2`（供给就绪）**，严禁含真实店铺流水、个人 PII 或真实 ASIN |

### 2.6 跨簇一致性与兼容矩阵硬不变量（Cross-Cluster Invariants）

单个字段格式合法不足以放行；装配工具与 Store 签发器在合并五大字段簇时，必须同时校验以下 **6 条跨簇不变量**：

1. **类型与桶位三维一致**：`identity_binding.asset_kind === sagepack_manifest.artifact_kind`，`identity_binding.pinned_version === sagepack_manifest.bundle_version`，且 `engine_interface_version` 在 [sage-compatibility-matrix-v1.json](../contracts/registries/sage-compatibility-matrix-v1.json) 中声明的 `asset_kinds` 必须包含该 `asset_kind`。
2. **席位与职责槽父子闭环**：`duty_slot_ids` 中每项 `SKILL-AGT-*` / `SKILL-MGT-*` / `DUTY-*` 槽位必须归属 `identity_binding.seat_id`（见 [duty-slots.v1.json](../contracts/catalogs/duty-slots.v1.json)），且 `capability_id` 与 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) / [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json) 真源无漂移。
3. **范围与线协议单源哈希**：`operating_scope_sha256` 必须等于对 `operating_scope` 执行键排序无空格 Canonical JSON 的精确 SHA-256；`AccessPlan` 线协议 `wire_payload_sha256` 与 `payload_sha256` 均基于含 `seat_id` 的完整载荷计算，禁止为前端展示剥离 `seat_id` 后重签双哈希。
4. **全树零带内公钥与零密钥**：递归扫描整个复合 Manifest JSON 与 API 响应体，任何层级均不得出现 `pinnedPublicKeyPem`、`publicKeyPem`、`trustSelfSigned` 键或 `sk-`/`ghp_`/`AKIA` 等密钥字面量。
5. **宿主版本兼容下限与日落时钟**：依据 [sage-compatibility-matrix-v1.json](../contracts/registries/sage-compatibility-matrix-v1.json)，`Epoch 1.4` 维持最低桌面版本 `0.2.11` 与 `min_supported_contract_epoch: "1.1"`（低于下限返回 **`426 HOST_VERSION_UNSUPPORTED`**）；过渡时钟 `TR-EPOCH14-MIN-VERSION-WINDOW`（`2027-01-31`）、`TR-D70-ACCOUNT-REQUIRED-ALIAS`（`2027-03-21`）与 `TR-D71-GOV-WRITE-SCOPE`（`2027-03-21`）到期前不得放宽。
6. **卖家文案与内部编码物理隔离**：对外呈现的 `seller_copy_preview` 及其衍生卡片/详情字段必须独立通过 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 全 24 条规则检查（#1～#23 `hard_block` 零命中、#24 `ui_warning` 替换为中文业务词）。

---

<a id="store-official-submission-sop"></a>
## §3 D-12 六组共用交付件 → `/internal/store-official/` 五门三权评审提报 SOP

本节将 [六类标准 §1.2](sage-standard-six-type-access-and-acceptance-stable.md#developer-standard) 与 [§3.5](sage-standard-six-type-access-and-acceptance-stable.md#store-official-five-gates) 落为研发与产品经理可直接执行的六步闭环操作规程，串联本地静态门禁、云端三权五门隔离评审、官方签名与桌面挂载验证。

### 3.1 六步工业提报流水线

1. **Step 1｜本地预检与脱敏自扫（Fail-Closed 左移）**：
   - 在提交任何候选资产或合并 PR 前，制作方必须在本地运行统一预检 CLI：
     ```bash
     python3 scripts/check_supply_pack_readiness.py \
       --scan-path <待检资产目录或文件> \
       --validate-manifest <supply-pack-readiness.json>
     ```
   - CLI 动态加载 `docs/contracts/` 真源，同时执行：① 全 24 条 `D04-05` 卖家脱敏规则＋本机绝对路径 / 公网 IPv4 / 私钥后缀文件名 / 个人邮箱 / 真实 ASIN / API 密钥扫描（输出均脱敏掩码，绝不回显明文）；② §2 五大字段簇结构、枚举、正则、无带内公钥键与 `seller_copy_preview` 零命中校验。任一告警即 `rc=1` 阻断，禁止跳过。
2. **Step 2｜装填 D-12 六组共用交付件**：
   - 以 Step 1 通过的 `supply-pack-readiness.json` 为核心索引，一次性装填 D-12 六组共用材料（无需机械拆成六份孤立文档，不适用项填结构化理由）：
     - ① **身份与来源**：Cluster 1（`slug`/`pinned_version`/`seat_id`/`duty_slot_ids`/`capability_id`）＋ Cluster 2 溯源（SPDX、零 `BOS / SRC-015` 净室记录）；
     - ② **Sage 适配映射**：`asset_kind`、`sanbao_bucket`、14 项白名单内 `engine_interface_version`、`ArtifactDelivery` 与显式不支持项；
     - ③ **输入与交付**：Cluster 5（Draft 2020-12 I/O、`/mcp/v1` 映射、`required_calculators`、`INDETERMINATE_MISSING_INPUT` 弃权用例、专业交付判据）；
     - ④ **接入与生命周期**：Cluster 3（`X-Billing-Account` fail-closed + 6 维 `StoreExecutionScope`）＋ Cluster 4（`read_only`、`automation_slot: false`、24h 幂等、`D08-08` 双事实分核、重启 `pending`、六动作退出＋`#WO-*` 锁）；
     - ⑤ **用例与证据**：`DR-01`～`17` 正反合成夹具、冻结被测提交与环境（`D-76`）、制作自测记录（与独立复验物理分离）；
     - ⑥ **支持与责任**：`unknown` 对账通道、`D-77` 四项具名责任与退役承接说明。
3. **Step 3｜`/internal/store-official/` 三权分离五门提报**：
   - 所有进入官方供给目录的资产必须在物理隔离的内部评审台 `/internal/store-official/`（公开匿名访问恒 `404`）完成**三名互异实名 `is_staff` 账号**的三权分离流转（DB 层硬约束 `submitted_by != verified_by != decided_by`，对应 [raci-roster.yaml](../governance/raci-roster.yaml) 与 [sage-governance-signoff-v1.schema.json](../contracts/schemas/sage-governance-signoff-v1.schema.json)）：
     - **提报（`submitted_by`）**：调用 `POST /api/store/internal/official/reviews`（`Sage-2.0:backend/store_internal_official.py`）上传 D-12 六组材料摘要、`subject_sha256` 与 `DR-01`～`17` 夹具索引；
     - **独立复验（`verified_by`）**：独立验收人（与制作方、接入方无交集）调用 `/verify`，在冻结合成环境复跑正向/负向/弃权/越权夹具并逐门核验五道硬门——`gate_1_contract_and_pricing`（契约＋正式 Credits 定价，**若仍命中 `PRICES[slug][1]=True` 占位锁，终裁必拒 `409 GATE_PRICING_PLACEHOLDER_BLOCKED`**）、`gate_2_clean_room_provenance`（许可＋零 `BOS / SRC-015` 净室）、`gate_3_d64_synthetic_fixture`（零费用合成夹具 `M2` 上限）、`gate_4_cost_quota_and_appeal`（单位经济 `1 Credit <= ¥0.025`＋确定性核算器＋申诉/释额口径）、`gate_5_d04_05_seller_redaction`（24/24 脱敏＋零 ASIN）；
     - **终裁放行（`decided_by`）**：发布批准人调用 `/decide` 作出 `publish`（等价批准）/ `conditional` / `rejected` 三向终裁；凡缺少完整三权五门 `publish` 评审单的资产，任何目录激活或计划签发均统一拦截 **`409 OFFICIAL_REVIEW_PUBLISH_REQUIRED`**。
4. **Step 4｜云端 `0002` `M2` 台账落库与官方 Ed25519 `.sagepack` 签名**：
   - `publish` 终裁生效后，系统以 Append-Only 方式写入 `Sage-2.0` `desktop_governance.0002_ud04_capability_ledger`（`CapabilityCandidateRecord(published)` ＋ `CompetencyEvidenceRecord` 技术门禁凭证）；随后由服务端官方签名机读取受控环境变量/挂载私钥（`SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM` / `_FILE`）计算规范 JSON 摘要与逐文件 SHA-256，签发带官方 `key_id` 的 `sage.sagepack.v1` 制品包（严禁自签、严禁随包下发公钥）。
5. **Step 5｜桌面 `AccessPlan` 挂载与 `GATE-RUN-7D` 实时核验**：
   - 卖家在 Store 选定六维 `StoreExecutionScope` 并生成 `AccessPlan` 后，`Sage-2.0:backend/store_v2_access.py` 签发含唯一 `wire_payload_sha256`（含 `seat_id`）的 HMAC-SHA256 信封，通过 `sage://store/access-plan?code=<plan_code>` 深链唤起桌面端；
   - `Sanbao:apps/sage-shell/src/main/commerce/desktop-store-access-plan.ts` 执行：① 零对称密钥重算 `frozenPlanDigest` 校验防 TOCTOU（失配拒 `409 PLAN_SNAPSHOT_MISMATCH`）；② 按内置 `host_compiled_official_public_key_ring` 验签 `.sagepack` 并核对逐文件 SHA-256；③ 先临时目录校验再原子落盘至对应 5 桶；④ 实时计算 `GATE-RUN-7D`（`mounted` / `observed` / `enabled` / `approved` / `compatible` / `authorized` / `available`）并幂等上报 `AccessReceipt`（含 `host_key_id`；必选组件未全绿锁定 `partial_blocked`，需重启扩展诚实报 `pending`）。
6. **Step 6｜云端 `M2` 与企业 `M3/M4` 物理隔离红线**：
   - 本 SOP 的最终产出严格封顶于**云端 `M2` 供给就绪**（`0002` 供给台账＋桌面可验证挂载），**绝不自动写入企业经营控制面的 `D-60 CompetencyEvidence` 三实体**，也不解锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` 或外部平台 `L2–L4` 写穿透。企业租户须在自有真实或影子 `OperatingScope` 窗口内完成 `D07` 独立复核后，方可由企业管理员晋升至 `M3`（影子对照）与 `M4`（获准职责槽 SOP）。

### 3.2 提报阶段 × 责任角色 × 入口与拦截码速查表

| 阶段 | 责任角色（`D-77` / 三权分离） | 执行入口（CLI / 端点 / 模块） | 必交产出物 | 核心拦截拒绝码 |
| :--- | :--- | :--- | :--- | :--- |
| **Step 1 本地预检** | 能力制作与维护方 | `python3 scripts/check_supply_pack_readiness.py --scan-path ... --validate-manifest ...` | 零告警扫描报告＋合规 5 簇清单 JSON | 本地 `rc=1`（24 条 D04-05 / PII / 缺簇字段） |
| **Step 2 交付装填** | 能力制作与维护方 | D-12 六组材料模板＋`DR-01`～`17` 合成数据集 | 六组交付登记＋合成夹具 SHA-256 | 缺适用材料禁提交；`M0` 卡禁直报 |
| **Step 3 三权五门** | `submitted_by != verified_by != decided_by`（3 名实名 `is_staff`） | `Sage-2.0:backend/store_internal_official.py`（`/reviews` → `/verify` → `/decide`） | `ORV-*` 五门全绿评审单（`publish`） | `409 OFFICIAL_REVIEW_PUBLISH_REQUIRED`、`409 GATE_PRICING_PLACEHOLDER_BLOCKED` |
| **Step 4 台账与签名** | Store 平台官方签名与供给控制面 | `Sage-2.0` `0002` 供给台账＋官方 Ed25519 签名机 | `M2` 供给凭证＋已签名 `.sagepack` | 缺失私钥 fail-closed；夹带公钥键硬拒 |
| **Step 5 桌面挂载** | Sage 接入责任方＋桌面宿主运行时 | `Sanbao:apps/sage-shell/src/main/commerce/desktop-store-access-plan.ts` | `GATE-RUN-7D` 状态灯＋幂等 `AccessReceipt` | `409 PLAN_SNAPSHOT_MISMATCH`、`409 access-plan-partial-blocked`、`422 EXPLICIT_GAP_NOT_MOUNTABLE` |
| **Step 6 企业晋升** | 企业独立复核方＋企业发布责任方 | 企业控制面 `D-60`（`DutySlot` / `CapabilityCandidate` / `CompetencyEvidence`） | `M3` 影子对照 / `M4` 职责槽胜任记录 | 禁止云端 `M2` 自动越界写入企业胜任台账 |

### 3.3 `/internal/store-official/` 五门机读证据字段与退回处置准则

| 评审台机读门名（`Sage-2.0:backend/store_internal_official.py`） | 必附机读证据项 | 阻断条件与错误码 | 退回整改动作 |
| :--- | :--- | :--- | :--- |
| `gate_1_contract_and_pricing` | 5 簇预检报告、`engine_interface_version` 白名单核验、`UD-29` 正式 Credits 定价单 | 缺契约字段、含 `gap-*-v1` 或仍挂 `PRICES[slug][1]=True` 占位锁（`409 GATE_PRICING_PLACEHOLDER_BLOCKED`） | 补齐 Schema 映射、完成正式定价并移除占位锁后重提 |
| `gate_2_clean_room_provenance` | SPDX 许可清单、`D-63/D-78` 净室声明、源仓精确 commit 锁 | 检出 `BOS / SRC-015` 污染、无许可上游或商业许可混入 | 按 `D-78` 净室重写或切至 MIT/Apache-2.0 白名单源 |
| `gate_3_d64_synthetic_fixture` | `DR-01`～`17` 合成夹具包、`D-76` 冻结环境版本、独立验收人实跑日志 | 含真实店铺/买家数据、未由独立验收人复跑或超 `M2` 虚假宣称 | 替换为 100% 合成数据（费用 `¥0`），由独立验收人跨会话重跑 |
| `gate_4_cost_quota_and_appeal` | 单位经济测算（`1 Credit <= ¥0.025`）、确定性核算器黄金向量、`D08-08` 停跑/释额与申诉口径 | 存在 LLM 裸算金额、缺输入编造结果或停跑/释额混同 | 外调四大确定性核算器并补齐 `INDETERMINATE_MISSING_INPUT` 负例 |
| `gate_5_d04_05_seller_redaction` | `D04-05` 24/24 脱敏扫描零命中回执、零真实 ASIN 与零本机路径/PII 证明 | 卖家面文案、错误提示或默认样例命中任一禁词/ASIN/PII | 服务端物理剥离内部编码并替换合成 SKU（`TEST-01` / `SKU-SYNTH-01`） |

---

<a id="golden-manifest-sample"></a>
## §4 合规 Golden Manifest 最小参考样板

以下唯一 JSON 样板采用 100% 合成数据（`TEST-01`、`SKU-SYNTH-01`、`GB`、`AGT-006`、`SKILL-AGT-006-01`/`03`、`D02-01`、`mcp-sentiment-v1`），完整覆盖 §2 五大字段簇并严格满足 `SagepackManifest`（`additionalProperties: false`，零带内公钥字段）与全 24 条 `D04-05` 脱敏规则，可直接保存为 JSON 文件并交由 `python3 scripts/check_supply_pack_readiness.py --validate-manifest <file>` 校验。

```json
{
  "manifest_schema": "sage.supply_pack_readiness.v1",
  "identity_binding": {
    "slug": "user-sentiment-analysis",
    "pinned_version": "1.3.0",
    "asset_kind": "workflow",
    "sanbao_bucket": "工作流",
    "capability_standard_version": "1.2.0",
    "engine_interface_version": "mcp-sentiment-v1",
    "seat_id": "AGT-006",
    "duty_slot_ids": [
      "SKILL-AGT-006-01",
      "SKILL-AGT-006-03"
    ],
    "capability_id": "D02-01"
  },
  "sagepack_manifest": {
    "format": "sage.sagepack.v1",
    "bundle_id": "sage.workflow.user-sentiment-analysis",
    "bundle_version": "1.3.0",
    "artifact_kind": "workflow",
    "bundle_sha256": "433cfe823ea72051af04983caee50528d132ae9d701ff087fdd152a4a5273c4a",
    "canonical_json_sha256": "d479191f931094e3edc8c012df2def3a738848be3494c8e0af88b2781dd953c0",
    "files": [
      {
        "path": "workflow.dag.json",
        "sha256": "d479191f931094e3edc8c012df2def3a738848be3494c8e0af88b2781dd953c0",
        "size_bytes": 4096
      },
      {
        "path": "schemas/input.schema.json",
        "sha256": "efd21311212b63f6d83d068553588e0ce8630dc56a68a931fcd03c1c4b7d5896",
        "size_bytes": 1536
      },
      {
        "path": "schemas/output.schema.json",
        "sha256": "bcda364dd89537e856c25871ec665d10b5b25cfa2ae658c3131b8db6ab32fa00",
        "size_bytes": 2048
      },
      {
        "path": "fixtures/synthetic-dr-01.json",
        "sha256": "c723d62052b7ee801cd49e18a10d1d12bf876969c7e9899e28f0d380ae559c68",
        "size_bytes": 1024
      }
    ],
    "signature": {
      "signature_alg": "ed25519",
      "key_id": "sage-official-ed25519-2026-q4",
      "signature_hex": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
    },
    "created_at": "2026-12-25T08:00:00Z",
    "issued_by": "sage-store-official-signer",
    "payload_encoding": "binary_sagepack"
  },
  "provenance_and_cleanroom": {
    "spdx_license": "MIT",
    "cleanroom_zero_red_source": true,
    "d04_05_sanitization_passed": true,
    "knowledge_evidence_tier": "K2",
    "half_life_days": 180
  },
  "billing_and_scope": {
    "account_id": "00000000-0000-4000-8000-000000000101",
    "account_context_policy": "required_fail_closed",
    "operating_scope": {
      "schema_version": "1.0",
      "brand": [
        "test-brand-01"
      ],
      "market": [
        "GB",
        "US"
      ],
      "channel": [
        "shopify",
        "amazon"
      ],
      "product": [
        "TEST-01",
        "SKU-SYNTH-01"
      ],
      "period": {
        "mode": "rolling_days",
        "days": 90
      },
      "campaign": "none"
    },
    "operating_scope_sha256": "5bca0bd2fe374337289af05208cdc3ed0c182bd3493ebf2c6ad79086426b25ce"
  },
  "governance_and_lifecycle": {
    "permission_tier": "read_only",
    "automation_slot": false,
    "dependency_tier": "all",
    "required": true,
    "required_connectors": [
      "web-direct-upload-channel"
    ],
    "idempotency_window_hours": 24,
    "dual_stop_settlement_audit": [
      "run_stop_state",
      "quota_settlement_state"
    ],
    "requires_host_restart": false,
    "supported_exit_actions": [
      "disable_capability",
      "unbind_assignment",
      "revoke_authorization",
      "uninstall_local_package",
      "release_entitlement",
      "archive_or_purge_data"
    ],
    "wo_reference_lock_enforced": true
  },
  "io_and_calculators": {
    "json_schema_dialect": "https://json-schema.org/draft/2020-12/schema",
    "mcp_endpoint": "/mcp/v1",
    "mcp_required_scope": "store.mcp",
    "required_calculators": [
      "gross_margin_breakeven_roas"
    ],
    "llm_freehand_arithmetic_allowed": false,
    "missing_input_verdict": "INDETERMINATE_MISSING_INPUT",
    "synthetic_fixture_refs": [
      "DR-01",
      "DR-03"
    ]
  },
  "seller_copy_preview": {
    "title_zh": "消费者评论主题与情绪诊断（合成样板）",
    "summary_zh": "读取近 90 天公开评价并输出痛点聚类与只读改进建议。"
  }
}
```

### 4.1 样板字段落地核对要点

1. **`sagepack_manifest` 严格闭合**：本段仅包含 [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) `$defs.SagepackManifest` 允许的 11 个标准属性，零额外键、零 `pinnedPublicKeyPem` / `publicKeyPem` / `trustSelfSigned`；上述 `bundle_sha256`、`canonical_json_sha256`、`files[].sha256` 与 128 位十六进制 `signature_hex` 均为合成格式样例，正式发版前由 Store 官方签名机基于实际打包产物与受控生产私钥现算回填。
2. **`operating_scope_sha256` 规范化复算**：样板中 `5bca0bd2fe374337289af05208cdc3ed0c182bd3493ebf2c6ad79086426b25ce` 等于对 `operating_scope` 执行键排序无空格 Canonical JSON 序列化后的精确 SHA-256；市场码使用归一化后的 `"GB"`（绝不落盘原始 `"UK"`），产品短码使用合成值 `"TEST-01"` 与 `"SKU-SYNTH-01"`，且不含幽灵字段 `account_label`。
3. **卖家展示层零内部码泄漏**：`seller_copy_preview` 已与 `identity_binding` 中的内部工程标识（`AGT-006`、`SKILL-AGT-006-01`、`D02-01`）物理隔离，对外文案 100% 通过 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 全 24 条规则检查。
4. **单仓契约与发版状态诚实声明**：本样板引用 `user-sentiment-analysis@1.3.0`（对应 `CB-FC-002`）仅用于演示合规结构与字段映射，不代表该工作流已在生产环境完成三权五门终裁或解除 `preparing` 占位价锁。
