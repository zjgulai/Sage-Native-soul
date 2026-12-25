---
title: 产品能力研发与 Store 上架作战说明书
doc_type: product
module: sage-native-soul
topic: pm-capability-rd-and-onboarding-playbook
status: stable
created: 2026-12-25
updated: 2026-12-25
owner: self
source: human+ai
---

# 产品能力研发与 Store 上架作战说明书

> **宪法真源与诚实边界声明**：本说明书面向产品经理（PM）、能力研发与上架评审团队，严格锚定 [工程宪法](../../CONSTITUTION.md)、[106 项标准术语](../../CONTEXT.md)、`D-01`～`D-86`（86 项历史主册）＋独立增量 [D-87](../decisions/D-87-constitution-unification.md) / [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)（共 **88 项**决策）、**25** 个核心领域实体、**108** 项原子能力（`P0=69 / P1=36 / P2=3`）、不可变 **53 席**（`MGT-001`～`003` ＋ `AGT-001`～`050`，冷启动行业包 `[5, 5, 6]`）、**44 份**受锁契约（`Epoch v1.4`，[contracts-pin.json](../contracts/contracts-pin.json) SHA-256 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`）、**131** 全域错误码与 **24** 条 `D04-05` 卖家脱敏规则。本文与 [供给层全链路整合审计](../integration/supply-to-store-integration-audit-2026-12-25.md)、[.sagepack 工业装配规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md) 及 [月底 MVP 6+2 施工档案](../integration/mvp-store-workflows-assembly-dossier-2026-12-25.md) 构成完整作战闭环。**所有静态映射、本地预检与单测通过均仅代表研发或装配就绪，不折算为生产已激活、真钱计费已开闸或企业 `M3/M4` 已胜任。**

## 阅读导览

- [§1 四大生态供给管道作战分工（PM 视角全景图）](#sec-1-pipelines)
- [§2 新能力从立项到上架 Store 的「五步标准工业流水线（5-Step Factory SOP）」](#sec-2-factory-sop)
- [§3 标签页 4（`paper_to_skills`）32 条 YAML 工作流 + 9 条 MAS 全量归口与分波排期总表](#sec-3-p2s-workflows)
- [§4 标签页 4 25 个 Skill 域 / 23 代码域 / 26 只读 Agent → 标签页 1（`repos-for-sageos`）133 仓协同蒸馏矩阵](#sec-4-synergy-matrix)
- [§5 PM 准入评审「一页纸十条红线速查卡（Fail-Closed Redlines）」](#sec-5-pm-redlines)
- [§6 诚实边界与发版批次看板](#sec-6-release-board)

---

<a id="sec-1-pipelines"></a>
## §1 四大生态供给管道作战分工（PM 视角全景图）

Sage 跨境品牌 Native AgenticOS 坚持「**原矿生产、净室蒸馏、契约真源、云端上架、桌面挂载**」五端物理分离。PM 在立项或排期任何新能力时，必须先定位其所属供给管道与治理阶段，严禁越级将上游原矿直接推送至 Store 公开目录或桌面宿主。

### 1.1 四大生态供给管道职责与流转总表

| 管道编号与定位 | 上游供给真源（2026-12-25 磁盘实测） | 中游加工与净室治理 | 下游契约与产品落点 | PM 排期与准入边界 |
| :--- | :--- | :--- | :--- | :--- |
| **Pipe A · 方法与算法代码原矿线** | 标签页 4 `paper_to_skills:paper2skills-vault/` **1,726** 张 `Skill-*.md`（25 域 / 12,718 边，`§③` 100% 含 Python 代码块）＋ `paper_to_skills:paper2skills-code/` **23** 代码域 / **94** 子模块 / **80** pytest 文件（79 域内 `test_*.py` ＋ 1 根级 `test_environment.py`） | 经标签页 1 `repos-for-sageos` 许可三查（`D-63`）与剥离清洗（清洗 21 张卡真实商品编号字面量、补齐 719 卡 `expert_seats` 及 SPDX/适用范围/核算器字段） | 进标签页 3 `Sage-Native-soul` 按 `M0→M1` 装配为 `skill` / `knowledge_base` 候选 `.sagepack` 制品 | 仅属 `D-61` 第六仓 `M0` 候选原矿；5,005 条商业声明均为 `awaiting_enterprise_validation`，绝不直接作为 `RUNNABLE` 上架 |
| **Pipe B · 工作流、编排与行业剧本线** | 标签页 4 `paper_to_skills:paper2skills-skills/paper-workflow/definitions/*.yaml` **32** 条交互决策树（147 步 / 15 条含 `outcomes`）＋ `paper_to_skills:mas/main.py` **9** 条 LangGraph 工作流（4 构建器，默认 `stub`）＋ `paper_to_skills:paper2skills-skills/playbook-generator/scripts/config/playbooks_data.py` **37** 条 `TOB_PLAYBOOKS` | 剥离进程内 `mcp_stub` 与硬编码金额阈值 HITL；补齐 Draft 2020-12 I/O、`StoreExecutionScope` 六维范围、24h `Idempotency-Key` 与 `read_only` 权限封顶；37 条 Playbook 按 **6×4 知识包结构** 标注 `K0`～`K8` 与 `half_life_days` | 进标签页 3 编译为 `.sagepack` `workflow` 候选包或 `knowledge_base` 只读知识包（`sage-pack-v1`） | YAML 树本质为问答脚本，不可原样执行；`wf-q` / `wf-i` 锁为内部工程参考，禁止入卖家目录 |
| **Pipe C · 外部全仓净室蒸馏线** | 标签页 1 `repos-for-sageos` 2026-12-25 实测 **133** 个可访问仓（较 12-20 基线 138 仓 / 110 纳入净漂移 7 仓 404 ＋ 4 公转私 ＋ 2 新增公开 MIT 仓），含 **10** 个 `CONDITIONAL` 候选包（`D-M2-01`～`D-M2-10`）及 2026-12-22 新增公开 MIT 仓 `zjgulai/ST-Workbench`（双台架构＋90 采集器＋三引擎配额熔断账本） | 严格遵循 `M0→M4` 净室晋级阶梯（`D-63` / `D-78`）、`04 → 02 → 01 → 03` 净室串行复验、`T01`～`T04` Owner 许可/主源裁定与 `upstream-repo` 隐私红源扫描 | 经净室重写与脱敏剥离后进入标签页 3 契约装配，严禁触碰受锁 `docs/contracts/` 与 108 原子能力分母 | 外源候选池非 `D-61` 六仓亦非 `D-84` 产品仓；当前 **0** 个无条件可施工包，清零前置裁定方可升 `M2` |
| **Pipe D · 契约锁步与云端上架分发线** | 标签页 3 `Sage-Native-soul` **44 份**受锁机器契约（[跨产品契约之家](../contracts/README.md)，`Epoch v1.4`）＋ [raci-roster.yaml](../governance/raci-roster.yaml) 三权花名册 | 进标签页 5 Store V2（`Sage-2.0:backend/store_internal_official.py`）`/internal/store-official/` 三权五门隔离评审台，落盘云端 `0002` `M2` 供给台账并由官方私钥签发 Ed25519 `.sagepack` | 经 `Sage-2.0:backend/store_v2_access.py` 签发 HMAC-SHA256 `AccessPlan` → `Sanbao` 桌面 **5 桶**（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）幂等挂载＋`GATE-RUN-7D` 实时亮灯 | 仅授予云端 `M2` 供给态（`GATE-ADM-7D`），与企业 `D-60` `M3/M4` 物理隔离；Wave 1–3 恒锁定 `read_only`、`automation_slot: false` 与真钱计量关 |

### 1.2 四大管道端到端流转拓扑

```text
[Pipe A: Tab 4 1,726 Skill + 23 代码域/80 pytest] ──┐
[Pipe B: Tab 4 32 YAML + 9 MAS + 37 Playbooks]   ──┼─► [Tab 1 许可三查/去重蒸馏]
[Pipe C: Tab 1 133 仓 (10 CONDITIONAL + ST-WB)]  ──┘          │ (M0 → M1 净室剥离 + 4核算器外调)
                                                              ▼
                                             [Tab 3 Soul 44 份 Epoch 1.4 契约真源]
                                              compile_supply_to_sagepack.py +
                                              check_supply_pack_readiness.py (双档预检)
                                                              │ (D-12 六组材料齐套)
                                                              ▼
[Pipe D: Tab 5 Store V2 /internal/store-official/ 三权五门] ─► 云端 0002 M2 + Ed25519 .sagepack
                                                              │ (AccessPlan + 6维Scope + read_only)
                                                              ▼
                                   [Sanbao 桌面 5 桶: 工作流/专家/知识中心/扩展/自动化(锁关)]
                                              └─► GATE-RUN-7D 实时核验 (≠ 企业 D-60 M3/M4)
```

### 1.3 Pipe B「6×4」知识包切片结构与时效衰减口径

源于 37 条 `TOB_PLAYBOOKS` 与方法文档的 `knowledge_base` 资产封装为 `.sagepack`（`sage-pack-v1`）时，统一按 **6 大跨境经营域**（① 市场与 VOC 洞察、② 选品与新品立项、③ 合规与平台准入、④ 内容与搜索增长、⑤ 广告与转化诊断、⑥ 供应链与定价财务）× **4 阶证据时效切片** 组织，超期自动降级 `stale_requires_reverification`：

| 切片层级 | 对应证据等级 | 建议半衰期（`half_life_days`） | 典型入包内容（来自 37 Playbooks / 规则库） | 超期自动降级规则 |
| :--- | :--- | :---: | :--- | :--- |
| **Tier 1 · 官方红线与平台条款** | `K0`～`K2` | `90`～`180` 天 | 平台合规条款、EPR/隐私/税务官方口径、`CB-V2-002` | 超期硬阻断作为高风险合规/税务放行唯一依据 |
| **Tier 2 · 经验证方法与归因框架** | `K3`～`K4` | `180`～`365` 天 | 广告归因/ROAS 诊断框架（`CB-V2-003`）、VOC 聚类口径 | 标记复核提示，允许只读参考但禁作新版本默认签发 |
| **Tier 3 · 行业经营剧本切片** | `K5`～`K6` | `90`～`180` 天 | 37 条 `TOB_PLAYBOOKS` 脱敏场景步骤、类目细则（`CB-V2-005`） | 须随季度平台算法变动复验刷新 `expires_at` |
| **Tier 4 · 论文/社区待验原矿** | `K7`～`K8` | `60`～`90` 天 | `M0` Skill 原理摘要、未验实验假设 | 仅限内部研发参考，**严禁直接作为卖家结论依据** |

### 1.4 五端主辅轴「一条事实只有一个家」PM 权责边界

| 逻辑层级 | 仓库标识与实测锚点 | 唯一权威真源（PM 应查这里） | PM 严禁越界动作 |
| :--- | :--- | :--- | :--- |
| **L0 原矿层** | `paper_to_skills`（MIT，`1,726` 卡 / `32` YAML / `9` MAS / `26` Agent / `37` Playbooks） | 算法原理、Python 原型模板、问答决策树与 `paper2skills-code/` 参考单测 | 严禁直接把 `M0` 卡、YAML 树或 `mas/` stub 报为可上线 Store 工作流 |
| **L1 蒸馏选型层** | `repos-for-sageos`（MIT，2026-12-25 实测 `133` 仓 / `10` CONDITIONAL 包） | 外部仓清单、许可三查记录、`D-M2-01`～`10` 候选拆解与净室草案 | 严禁跳过 `T01`～`T04` Owner 裁定或直接拷贝私有/商业许可源码 |
| **L2 宪法契约层** | `Sage-Native-soul`（`v0.3.1 GA`，`44` 份 `Epoch v1.4` 受锁契约） | `D-01`～`D-88` 决策、106 术语、53 席、108 能力、44 契约与编译预检工具 | 严禁将静态标准文档或本地预检通过折算为生产已上线运行证据 |
| **L3 云端供给站** | `Sage-2.0`（`v0.3.1`，`44/44 pinned`，Store V2 5 支柱 52 路由） | `/internal/store-official/` 三权五门评审、云端 `0002` `M2`、`.sagepack` 签发与 `/mcp/v1` | 严禁绕过 3 名互异 `is_staff` 直接改库切 `listed` 或打开工作流真钱计量 |
| **L3+ 桌面主场** | `Sanbao`（`v0.3.1`，`44/44 pinned`，13 页壳层＋5 桶挂载） | `sage://store/access-plan` 深链挂载、官方公钥环验签、`GATE-RUN-7D` 与本地核算器 | 严禁在 Wave 1–3 开启 `automation_slot` 或将桌面只读挂载等同企业 `M3/M4` |

---

<a id="sec-2-factory-sop"></a>
## §2 新能力从立项到上架 Store 的「五步标准工业流水线（5-Step Factory SOP）」

PM 主导立项、研发完成装配、独立验收人复核与发布方终裁必须严格按以下 **五步标准流水线** 串行过门；任何一步出现 fail-closed 拦截码均须原位整改重跑，禁止跳步或口头豁免。完整字段契约参见 [.sagepack 工业装配规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md) 与 [六类能力接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md)。

### 2.1 五步流水线全景总表

| 步骤与门禁目标 | 核心前置输入 | 标准 CLI / 协议执行入口 | 必交机器可读产物 | 主责角色（`D-77`） | 典型 Fail-Closed 拦截码 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Step 1 · 选源定桶**（Store 5 支柱 × `AccessPlan` 5 桶 × D-12 六类资产） | 业务需求单、§3/§4 归口表、Store 5 公开支柱 | 对照 [.sagepack 工业装配规范 §1](../api/sage-supply-to-sagepack-assembly-standard-stable.md#routing-decision-tree) 判定树锁定 `asset_kind`、`sanbao_bucket` 与 14 项白名单 `engine_interface_version` | 《能力立项与路由定桶卡》（`slug`、SemVer、非 `gap-*-v1`） | 产品经理（PM）＋能力制作方 | `422 EXPLICIT_GAP_NOT_MOUNTABLE`、`422 REQUIRED_DEPENDENCY_UNAVAILABLE`、`422 INVALID_REQUEST` |
| **Step 2 · 锚定不可变 53 席 / `DutySlot` / 108 能力** | [experts-53.v1.json](../contracts/catalogs/experts-53.v1.json)、[duty-slots.v1.json](../contracts/catalogs/duty-slots.v1.json)、[capability-trace-manifest.v1.json](../contracts/bindings/capability-trace-manifest.v1.json) | 查表校验 `seat_id`、`duty_slot_ids` 与 `capability_id`（`D01`～`D10`），核对 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) / [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json) | Cluster 1 `identity_binding` 锁定清单（零 `specialist-seat-NN` 主键） | 产品经理（PM）＋能力制作方 | `422 INVALID_REQUEST`、`409 PLAN_SNAPSHOT_MISMATCH` |
| **Step 3 · `M0→M1` 净室重写与四核算器外调剥离** | `D-63` 许可三查、`D-78` 七字段、[sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json)、[sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | 净室规格严格按 **`04 → 02 → 01 → 03`** 串行复验；外调四大确定性核算器；补齐 `X-Billing-Account` fail-closed 与 6 维 `StoreExecutionScope` | 净室源码 / Draft 2020-12 `io.schema.json` / `DR-01`～`17` 合成夹具（`¥0`）＋ `D-78` 七字段声明 | 能力制作方（与独立验收人严格互斥 `INV-08`） | `422 LLM_FREEHAND_ARITHMETIC_FORBIDDEN`、`422 FLOAT_PRECISION_FORBIDDEN`、`422 ABSTAIN_INVARIANT_VIOLATION`、`400 ACCOUNT_CONTEXT_REQUIRED`、`400 INVALID_OPERATING_SCOPE` |
| **Step 4 · 自动编译产包与双档机器预检** | Step 1～3 产物、44 份受锁契约 | `scripts/compile_supply_to_sagepack.py` 产包 → `scripts/check_supply_pack_readiness.py` 双档扫描与清单校验 | 4 件套候选包目录（`manifest.json`、`io.schema.json`、`synthetic-fixtures.jsonl`、`d12-submission-checklist.json`）＋零告警预检回执 | 能力制作方＋Sage 接入责任方 | 本地 `rc=1`（24 条 `D04-05` / PII / ASIN / 红源 / 带内公钥键 / 缺失 5 簇字段） |
| **Step 5 · 齐套 D-12 六组材料进三权五门激活** | Step 4 全绿候选包、`UD-29` 正式 Credits 定价（替 `PRICES[slug][1]=True`）、生产 3 名互异实名 `is_staff`（`S-Q4` 清零） | `Sage-2.0:backend/store_internal_official.py` 执行 `/reviews` → `/verify` → `/decide`（`verdict=publish`）→ `confirm=False` 干跑 → `confirm=True` 切态 | 五门全绿 `ORV-*` 评审单、云端 `0002` `M2` 台账、官方 Ed25519 `.sagepack`、桌面 `GATE-RUN-7D` 与 `AccessReceipt` | `submitted_by != verified_by != decided_by`（三权分离）＋发布方 | `409 OFFICIAL_REVIEW_PUBLISH_REQUIRED`、`409 GATE_PRICING_PLACEHOLDER_BLOCKED`、`422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`、`409 access-plan-partial-blocked` |

### 2.2 Step 1 操作细则：Store 5 支柱 × `AccessPlan` 5 桶 × D-12 六类资产唯一映射

PM 立项时严禁发明第七类基础资产，必须按下列唯一映射锁定 `asset_kind`、Store 展示支柱与桌面挂载桶（线协议中文枚举 1:1 绑定）：

| D-12 六类 `asset_kind` | Store V2 公开 5 支柱归位 | `AccessPlan` 线协议 `SanbaoBucket`（宿主逻辑桶） | 允许白名单 `engine_interface_version` 示例 | 典型立项形态 |
| :--- | :--- | :--- | :--- | :--- |
| `workflow` | 发现目录 / 试用与远程 | `工作流`（`workflow`） | `mcp-voc-insight-v1` / `mcp-sentiment-v1` / `mcp-data-collect-v1` / `mcp-review-v1` / `mcp-ad-diagnosis-v1` / `mcp-v1` | 端到端受控多步 `StoreRun` 工作流 |
| `workbench` | 发现目录 / 我的能力 | `专家`（`expert`） | `desktop-wb-v1` | 零凭据 Claim-Check 交互式专业工作台 |
| `knowledge_base` | 发现目录 / 我的能力 | `知识中心`（`knowledge_base`） | `sage-pack-v1` | 只读合规规则包、方法底库、6×4 Playbook 切片 |
| `skill` | 发现目录 / 我的能力 | `扩展`（`extension_package`） | `skill-cv-v1` | 单职责专业方法卡（`SKILL.md`＋受控脚本） |
| `extension_package` | 发现目录 / 我的能力 | `扩展`（`extension_package`） | `ext-rubric-v1` | 类目审查细则、宿主面板扩展（需重启必报 `pending`） |
| `tool_service` | 试用与远程 / 控制台 | `扩展`（`extension_package`） | `svc-collector-v1` / `mcp-v1` | 受控只读连接器与 `/mcp/v1` 工具桥接 |
| *（非基础资产）自动化槽* | 控制台（Wave 1–3 锁定关闭） | `自动化`（`automation_slot`，恒 `false`） | Wave 1–3 严禁开启，桌面默认 `enabled: false` | 仅 Wave 4 写穿透与财税门禁闭环后单批评审 |

### 2.3 Step 2 操作细则：不可变 53 席位拓扑、24 确认职责槽与三套冷启动包

1. **53 席绝对闭表**（[experts-53.v1.json](../contracts/catalogs/experts-53.v1.json)）：`MGT` 管理决策权平面 **3 席**（`MGT-001` 天時 CEO、`MGT-002` 地利 CGO、`MGT-003` 人和 CGOv，只读聚合/不入 Case/无写权）＋ `PLN-MGT` 经营管理 **5 席**（`AGT-001..004, AGT-041`）＋ `PLN-OPS` 业务运营 **35 席**（`AGT-006..040`）＋ `PLN-CTL` 独立控制 **5 席**（`AGT-005, AGT-042..044, AGT-050`）＋ `PLN-PLT` 数据与 Agent 平台 **5 席**（`AGT-045..049`）。
2. **24 个已确认职责槽**（[duty-slots.v1.json](../contracts/catalogs/duty-slots.v1.json)）：覆盖首链 3 席 9 槽（`SKILL-AGT-006-01..03`、`SKILL-AGT-023-01..03`、`SKILL-AGT-030-01..03`）、治理控制 6 槽（`DUTY-AGT-004-01`、`DUTY-AGT-005-01`、`DUTY-AGT-048-01..04`）与 MGT P0 补证 9 槽（`SKILL-MGT-001-03..04`、`SKILL-MGT-002-04..05`、`SKILL-MGT-003-03..07`）。
3. **三套冷启动行业包（`[5, 5, 6]`）**（[seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json)）：`BUNDLE-COLD-01`（存量 GMV 增长包，5 席）、`BUNDLE-COLD-02`（新品商业验证包，5 席，含 `AGT-006`）、`BUNDLE-COLD-03`（新市场合规进入包，6 席）。任何新能力立项须显式申报挂靠席位、职责槽与目标冷启动包，严禁使用 `specialist-seat-NN`。

### 2.4 Step 3 操作细则：净室串行顺序与四大确定性核算器外调表

- **净室规格复验顺序**：涉及上游本体/规则底座时，必须严格按 **`cleanroom-04`（SOP 与发版列车）→ `cleanroom-02`（fail-closed 契约运行时）→ `cleanroom-01`（零共享复核内核，6/6 变异夹具）→ `cleanroom-03`（卖家脱敏门禁）** 串行推进，禁止逆序或同主体制作兼验收（`INV-08`）。
- **四大确定性核算器强制外调表**（[sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json)）：

| 核算器标识（`required_calculators`） | 适用业务场景 | 精度与入参铁律 | 缺输入诚实弃权契约 |
| :--- | :--- | :--- | :--- |
| `gross_margin_breakeven_roas` | 定价、广告诊断（`ST-004`）、P&L 核算、选品毛利 | 强制 `DecimalString` / `MinorUnitInt`，禁 JSON 二进制浮点与 LLM 心算 | 缺任一成本/售价项必返 `verdict: "INDETERMINATE_MISSING_INPUT"`、`missing_fields.length >= 1`、`outputs: null` |
| `first_leg_dimensional_freight` | 补货、物流头程材积重与空海运测算 | 按渠道计费重公式确定性计算，禁估算四舍五入漂移 | 缺包装长宽高/毛重/费率档必弃权并列明缺失字段 |
| `listing_compliance_threshold` | 内容审核（`ST-001`）、Listing 词禁与类目阈值 | 结合 `CB-V2-002` / `CB-V2-005` 确定性规则表输出命中条款 | 缺目标站点或类目维度必弃权，严禁默认按 US 放行 |
| `tiered_1688_procurement_quote` | OEM 采购、供应商降本博弈、阶梯 MOQ 测算 | 按阶梯数量与币种整数分位精确匹配，禁浮点累加 | 缺阶梯价目表或起订量必弃权返回 `NEED_INPUT` |

### 2.5 Step 4 操作细则：自动编译脚手架与双档机器预检 CLI

`scripts/compile_supply_to_sagepack.py` 为每个候选能力生成标准 **4 文件候选包目录**：① `manifest.json`（5 簇 `sage.supply_pack_readiness.v1`＋严格 `sage.sagepack.v1` 子清单，真实 `files[]` SHA-256、零带内公钥）；② `io.schema.json`（Draft 2020-12 含 6 维 `operating_scope` 与 `INDETERMINATE_MISSING_INPUT` 弃权分支）；③ `synthetic-fixtures.jsonl`（`DR-01`～`17` 合成正向＋缺参负例，零真实 ASIN）；④ `d12-submission-checklist.json`（D-12 六组交付与五门提报检查表，诚实标明 `STAGING_PLACEHOLDER_AWAITING_PROD_KEY`）。

```bash
# 1. 批量生成月底 6 条 MVP 候选 .sagepack 装配包（落盘 gitignored 目录 tmp/mvp-sagepacks/）
python3 scripts/compile_supply_to_sagepack.py --emit-mvp-packs --out-dir tmp/mvp-sagepacks

# 2. 将单条 paper_to_skills YAML 决策树编译并自动脱敏为合规 4 件套候选包
python3 scripts/compile_supply_to_sagepack.py \
  --from-p2s-yaml ../../paper_to_skills/paper2skills-skills/paper-workflow/definitions/wf-e-review监控.yaml \
  --slug voc-opportunity-insight --capability-id D04-06 --seat-id AGT-006 --out-dir tmp/mvp-sagepacks

# 3. 双档预检 A：对上架候选包执行 store-payload 档（全量 24 条 D04-05 + 隐私/红源 + 5 簇 Manifest 校验）
python3 scripts/check_supply_pack_readiness.py --scan-path tmp/mvp-sagepacks --profile store-payload
python3 scripts/check_supply_pack_readiness.py --validate-manifest tmp/mvp-sagepacks/user-sentiment-analysis/manifest.json

# 4. 双档预检 B：对上游架构/盘点文档执行 upstream-repo 档（放行合法架构码，硬拦邮箱/路径/IP/私钥/ASIN/红源）
python3 scripts/check_supply_pack_readiness.py --scan-path <上游仓文档目录> --profile upstream-repo --json

# 5. 提交前自检：工具链双自测与治理台账校验（须全部 rc=0）
python3 scripts/compile_supply_to_sagepack.py --self-test
python3 scripts/check_supply_pack_readiness.py --self-test
python3 scripts/check-governance-ledger.py
```

### 2.6 Step 5 操作细则：D-12 六组齐套、`/internal/store-official/` 五门与应急回滚

1. **D-12 六组共用交付件一次齐套**：① 身份与来源（Cluster 1＋SPDX/净室）；② Sage 适配映射（六类/五桶/14 白名单接口）；③ 输入与交付（Draft 2020-12 I/O＋`/mcp/v1`＋四核算器）；④ 接入与生命周期（`X-Billing-Account`＋6 维 Scope＋`read_only`＋24h 幂等＋`D08-08` 双事实分核＋六动作退出/`#WO-*` 锁）；⑤ 用例与证据（[dr-01-17-template.md](../governance/dr-01-17-template.md) 合成夹具＋`D-76` 冻结环境）；⑥ 支持与责任（`unknown` 对账＋`D-77` 四项具名责任）。
2. **三权五门串行审批**：由 3 名互异实名 `is_active & is_staff` 账号在 `Sage-2.0:backend/store_internal_official.py` 依次执行 `POST /api/store/internal/official/reviews`（`submitted_by`）→ `/verify`（`verified_by` 独立复核 5 道硬门：`gate_1_contract_and_pricing`、`gate_2_clean_room_provenance`、`gate_3_d64_synthetic_fixture`、`gate_4_cost_quota_and_appeal`、`gate_5_d04_05_seller_redaction`）→ `/decide`（`decided_by` 作出 `verdict='publish'` 终裁）。
3. **干跑切态与秒级熔断**：先以 `confirm=False` 干跑 `execute_supply_state_transition(slug, 'listed', ...)` 验证 `dry_run=True`，再以 `confirm=True` 原子切态落盘 `0002` `CapabilityCandidateRecord(published)` 并由服务端官方私钥签发 `.sagepack`；线上异常时立即调用 `execute_supply_state_transition(slug, 'preparing', confirm=True)` 秒级回退 `preparing`（豁免激活开关并记 `store.supply_emergency_rollback`）。

### 2.7 五大缺失字段簇与 `/mcp/v1` 11 工具接线约束速查

PM 在 Step 3～Step 5 评审研发交付件时，必须核对以下 **5 大字段簇**（详表见 [.sagepack 工业装配规范 §2](../api/sage-supply-to-sagepack-assembly-standard-stable.md#five-cluster-mapping)）与 `/mcp/v1` 网关边界是否 100% 闭合：

| 字段簇 | 必核关键字段与契约真源 | 缺失/越界直接后果 |
| :--- | :--- | :--- |
| **Cluster 1 · 身份与席位** | `slug`、SemVer `pinned_version`、`asset_kind`、`sanbao_bucket`、14 白名单 `engine_interface_version`、`seat_id`、`duty_slot_ids`、`capability_id` | `422 INVALID_REQUEST` / `422 EXPLICIT_GAP_NOT_MOUNTABLE` |
| **Cluster 2 · 制品与净室** | `SagepackManifest`（`format="sage.sagepack.v1"`、`additionalProperties: false`、`bundle_sha256`、`canonical_json_sha256`、`files[]`、Ed25519 `signature.key_id`）、SPDX、零红源、零带内公钥 | `canonical_digest_mismatch` / `response_supplied_pinnedPublicKeyPem_rejected` |
| **Cluster 3 · 账务与范围** | `X-Billing-Account`（`required_fail_closed`）、6 维 `StoreExecutionScope`（`brand/market/channel/product/period/campaign`，禁 `UK/EU/GLOBAL/account_label`）、`operating_scope_sha256` | `400 ACCOUNT_CONTEXT_REQUIRED` / `400 INVALID_OPERATING_SCOPE` |
| **Cluster 4 · 权限与退出** | `permission_tier: "read_only"`、`automation_slot: false`、24h `Idempotency-Key`、`D08-08` 停跑/释额双轨、需重启扩展报 `pending`、六动作独立退出＋`#WO-*` 共享锁 | `422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY` / `409 stop-and-quota-release-conflated` |
| **Cluster 5 · I/O 与核算** | Draft 2020-12 `io.schema.json`、`/mcp/v1` 11 工具注册表、四大确定性核算器、`INDETERMINATE_MISSING_INPUT` 弃权分支、`DR-01`～`17` 合成夹具 | `422 LLM_FREEHAND_ARITHMETIC_FORBIDDEN` / `422 ABSTAIN_INVARIANT_VIOLATION` |

- **`/mcp/v1` 远端工具网关铁律**（[sage-mcp-tools-v1.json](../contracts/registries/sage-mcp-tools-v1.json)）：
  - 统一走 JSON-RPC 2.0 `POST /mcp/v1`，鉴权固定 `auth="store-mcp-api-key"` 且 `required_scope="store.mcp"`；全量锁定 **11** 个工具（10 个已注册启用 ＋ `sage_provide_input` 恒为 `stub: true` 且 `hidden_from_default_tools_list: true`，PM 严禁将其写入对外功能承诺）。
  - 凡写态/计费类调用必须携带 `Idempotency-Key`（保留窗口 `24` 小时），同键异载拒 `409 IDEMPOTENCY_CONFLICT`；请求超时必须置 `unknown` 并走对账（`409 operation-reconcile-required`），严禁换键盲重试。
  - 能力退场必须独立支持六动作（`disable_capability` / `unbind_assignment` / `revoke_authorization` / `uninstall_local_package` / `release_entitlement` / `archive_or_purge_data`），活跃 `#WO-*` 工单仍在引用时硬拒本地卸载，撤权零宽限期（`409 post-revocation-execution-forbidden`）。

### 2.8 D-12 六组交付件 × `/internal/store-official/` 五门终裁对照表

| 评审台机读门名（`Sage-2.0:backend/store_internal_official.py`） | 对应 D-12 交付材料组 | 独立验收人（`verified_by`）必核硬证 | 终裁动作与退回条件 |
| :--- | :--- | :--- | :--- |
| `gate_1_contract_and_pricing` | ① 身份与来源 ＋ ② Sage 适配映射 | 5 簇预检 `rc=0`、白名单接口版本、`UD-29` 正式 Credits 定价（`PRICES[slug][1] is False`） | 缺契约或挂占位锁必拒 `409 GATE_PRICING_PLACEHOLDER_BLOCKED` |
| `gate_2_clean_room_provenance` | ① 身份与来源（许可与净室） | SPDX 许可清单、`D-63/D-78` 净室声明、源仓精确 commit 锁、零 `BOS / SRC-015` | 检出红源或无许可上游立即退回 `rejected` |
| `gate_3_d64_synthetic_fixture` | ③ 输入与交付 ＋ ⑤ 用例与证据 | `DR-01`～`17` 合成夹具（`¥0`）、`D-76` 冻结环境、独立验收人跨会话复跑日志 | 含真实店铺/买家数据或自提自审直接驳回 |
| `gate_4_cost_quota_and_appeal` | ④ 接入与生命周期 ＋ ⑥ 支持与责任 | 单位经济（`1 Credit <= ¥0.025`）、四核算器黄金向量、`D08-08` 停跑/释额与申诉口径 | 出现 LLM 算术或停跑/释额混同直接驳回 |
| `gate_5_d04_05_seller_redaction` | 全量卖家可见载荷与错误文案 | `check_supply_pack_readiness.py --profile store-payload` 全目录 `0` 命中、零真实 ASIN/PII | 命中任一 D04-05 规则退回清洗后重提 |

- **三向终裁口径（`decided_by`）**：仅当 5 道硬门全部 `passed=True, status='passed'` 时可签发 `publish`（放行切态）；部分待补件签发 `conditional`（维持 `preparing`）；触发红线签发 `rejected`（记录留痕并退回制作方）。

---

<a id="sec-3-p2s-workflows"></a>
## §3 标签页 4（`paper_to_skills`）32 条 YAML 工作流 + 9 条 MAS 全量归口与分波排期总表

本节对 `paper_to_skills` 磁盘全量 **32 条 YAML 工作流**（`wf-a`～`wf-z`、`wf-aa`～`wf-af`，共 147 步 / 15 条含 `outcomes`）与 **9 条 LangGraph MAS 工作流**（`paper_to_skills:mas/main.py`）逐条完成 Soul `capability_id`（核自 [capability-trace-manifest.v1.json](../contracts/bindings/capability-trace-manifest.v1.json)）、不可变 `seat_id`（核自 [experts-53.v1.json](../contracts/catalogs/experts-53.v1.json)）、`SanbaoBucket` 与 Store 目标排期归口，**总计 41 行，零遗漏**。

> **改造等级说明**：**R1（轻量契约适配）**＝核心逻辑已由 Store `RUNNABLE` 承接，仅需补齐合成夹具/语料/脱敏；**R2（中度 DAG 重写）**＝须从问答 YAML 重写为 Draft 2020-12 可执行 DAG 并补 6 维 Scope；**R3（重度净室+核算器剥离）**＝强依赖四大确定性核算器外调或须彻底拆除 `mcp_stub`/金额写动作；**R0（非卖家内部参考）**＝仅作平台/研发内部方法论，**禁止上架卖家 Store 目录**。

### 3.1 全量 32 条 YAML 工作流归口总表（`wf-a`～`wf-af`，32/32 全覆盖）

| 编号与中文名 | 文件名（步数 / outcomes） | Soul 能力 ID | 不可变席位（`seat_id`） | 目标 `SanbaoBucket` | Store 目标与分波排期 | 改造等级 |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `wf-a` 智能补货 | `wf-a-智能补货.yaml`（5 步 / 有） | `D04-11` | `AGT-016` 知量 | `工作流` | Wave 2 候选（`BUNDLE-COLD-01` 补货主链） | R3 |
| `wf-b` 广告优化 | `wf-b-广告优化.yaml`（5 步 / 有） | `D04-12` | `AGT-023` 自航 / `AGT-032` 点火 | `工作流` | **MVP-P1 对齐 `ST-004`**（`ad-diagnosis`） | R1 |
| `wf-c` 客服分诊 | `wf-c-客服分诊.yaml`（5 步 / 有） | `D02-01` | `AGT-006` 听澜 / `AGT-037` 解忧 | `工作流` | **MVP-P0 对齐 `ST-006`**（`user-sentiment-analysis`） | R1 |
| `wf-d` 选品扫描 | `wf-d-选品扫描.yaml`（6 步 / 有） | `D04-06` | `AGT-007` 望野 / `AGT-008` 拓新 | `工作流` | Wave 2 候选（`BUNDLE-COLD-02` 新品验证） | R3 |
| `wf-e` Review 监控 | `wf-e-review监控.yaml`（5 步 / 有） | `D04-06` / `D06-11` | `AGT-006` 听澜 | `工作流` | **MVP-P0 对齐 `ST-007` / `ST-003`**（VOC 洞察与采集） | R1 |
| `wf-f` 动态定价 | `wf-f-动态定价.yaml`（5 步 / 有） | `D04-10` | `AGT-026` 衡价 | `工作流` | Wave 2 候选（强绑毛利/保本 ROAS 核算器） | R3 |
| `wf-g` Listing 内容优化 | `wf-g-listing内容优化.yaml`（5 步 / 有） | `D04-09` | `AGT-030` 叙事 / `AGT-022` 觅位 | `工作流` | **MVP-P1 对齐 `ST-001`**（`content-review`） | R1 |
| `wf-h` 复购增长 | `wf-h-复购增长.yaml`（5 步 / 有） | `D04-12` | `AGT-034` 续缘 | `工作流` | Wave 2+ 候选（CRM 留存复购） | R2 |
| `wf-i` 智能体工程 | `wf-i-智能体工程.yaml`（6 步 / 有） | `D10-07` / `D05-06` | `AGT-049` 稳行 / `AGT-048` 积知 | `知识中心`（内部） | **内部研发专用（禁进卖家 Store 目录）** | R0 |
| `wf-j` DTC 独立站增长 | `wf-j-独立站增长.yaml`（4 步 / 有） | `D04-13` | `AGT-023` 自航 | `工作流` | Wave 2 候选（对接 `CB-FC-008` 只读采集） | R2 |
| `wf-k` 全域风险防御 | `wf-k-全域风险防御.yaml`（3 步 / 有） | `D04-08` / `D07-01` | `AGT-027` 守店 / `AGT-005` 守衡 | `知识中心` | Wave 2 候选（`BUNDLE-COLD-03` 新市场合规） | R2 |
| `wf-l` 内容营销增长 | `wf-l-内容营销增长.yaml`（4 步 / 有） | `D04-09` | `AGT-030` 叙事 / `AGT-029` 立言 | `工作流` | Wave 2+ 候选（内容种草与达人矩阵） | R2 |
| `wf-m` 新品上市全链路 | `wf-m-新品上市全链路.yaml`（8 步 / 有） | `D04-07` | `AGT-008` 拓新 / `AGT-009` 定形 | `工作流` | Wave 2 候选（`BUNDLE-COLD-02` 新品全链路） | R3 |
| `wf-n` 库存危机响应 | `wf-n-库存危机响应.yaml`（6 步 / 有） | `D04-11` | `AGT-017` 衡仓 / `AGT-016` 知量 | `工作流` | Wave 2 候选（库存健康与滞销处置） | R3 |
| `wf-o` 广告 ROI 最大化 | `wf-o-广告ROI最大化.yaml`（7 步 / 有） | `D04-12` | `AGT-023` 自航 / `AGT-032` 点火 | `工作流` | **MVP-P1 对齐 `ST-004`**（`ad-diagnosis` 方法扩展） | R1 |
| `wf-p` 关税危机应对 | `wf-p-关税危机应对.yaml`（4 步 / 无） | `D04-08` / `D04-11` | `AGT-019` 通途 / `AGT-042` 合账 | `知识中心` | Wave 2+ 候选（需锚定 `K0`～`K2` 关税真源） | R3 |
| `wf-q` 标签驱动全链路决策 | `wf-q-标签驱动决策.yaml`（4 步 / 无） | `D06-01` / `D06-02` | `AGT-045` 同尺 / `AGT-046` 清源 | `知识中心`（内部） | **内部研发专用（禁进卖家 Store 目录）** | R0 |
| `wf-r` Amazon SEO 关键词优化 | `wf-r-amazon-seo优化.yaml`（4 步 / 无） | `D04-09` / `D04-13` | `AGT-022` 觅位 / `AGT-021` 北辰 | `扩展` | Wave 2 候选（先清 21 张卡 ASIN 再进 `skill`） | R2 |
| `wf-s` 跨境数据合规 | `wf-s-跨境数据合规.yaml`（4 步 / 无） | `D04-08` | `AGT-044` 安界 / `AGT-050` 门卫 | `知识中心` | Wave 2 候选（`BUNDLE-COLD-03` 隐私合规包） | R2 |
| `wf-t` 用户分层精细运营 | `wf-t-用户分层精细运营.yaml`（4 步 / 无） | `D04-12` | `AGT-034` 续缘 / `AGT-039` 同行 | `工作流` | Wave 2+ 候选（RFM/LTV 用户运营） | R2 |
| `wf-u` P&L 健康度诊断 | `wf-u-p&l健康诊断.yaml`（4 步 / 无） | `D09-03` / `D04-10` | `AGT-041` 守金 / `AGT-040` 清账 | `工作流` | Wave 2 候选（禁 LLM 裸算，外调毛利核算器） | R3 |
| `wf-v` 供应商降本博弈 | `wf-v-供应商降本博弈.yaml`（4 步 / 无） | `D04-11` | `AGT-014` 择源 / `AGT-015` 契约 | `扩展` | Wave 2+ 候选（强绑 1688 阶梯报价核算器） | R3 |
| `wf-w` 退货根因修复 | `wf-w-退货根因修复.yaml`（4 步 / 无） | `D04-06` / `D04-11` | `AGT-006` 听澜 / `AGT-020` 行舟 | `工作流` | **MVP-P1 协同 `ST-008`**（`voc-nps-estimation` 退货归因） | R1 |
| `wf-x` TikTok Shop 冷启动 | `wf-x-tiktok-shop冷启动.yaml`（4 步 / 无） | `D04-13` | `AGT-024` 拓域 / `AGT-033` 结伴 | `工作流` | Wave 2+ 候选（联动 `ST-Workbench` 社媒选词） | R2 |
| `wf-y` 账期现金流优化 | `wf-y-账期现金流优化.yaml`（4 步 / 无） | `D09-03` / `D01-09` | `AGT-041` 守金 / `AGT-040` 清账 | `工作流` | Wave 2+ 候选（现金流与账期预测核算） | R3 |
| `wf-z` 竞品情报作战室 | `wf-z-竞品情报作战室.yaml`（4 步 / 无） | `D04-06` | `AGT-007` 望野 | `工作流` | Wave 2 候选（`BUNDLE-COLD-02` 竞品监控） | R2 |
| `wf-aa` 多渠道协同增长 | `wf-aa-多渠道协同增长.yaml`（4 步 / 无） | `D04-13` | `AGT-024` 拓域 / `AGT-025` 联商 | `工作流` | Wave 2+ 候选（跨站点渠道协同） | R2 |
| `wf-ab` 视频电商全链路增长 | `wf-ab-视频电商全链路.yaml`（4 步 / 无） | `D04-09` | `AGT-031` 绘影 / `AGT-032` 点火 | `工作流` | **Wave 2 支撑 `ST-002` / `ST-005`**（当前 `preparing`） | R2 |
| `wf-ac` 因果驱动定价决策 | `wf-ac-因果定价决策.yaml`（4 步 / 无） | `D04-10` / `D09-04` | `AGT-026` 衡价 / `AGT-035` 试真 | `工作流` | Wave 2+ 候选（反事实弹性＋毛利核算器） | R3 |
| `wf-ad` 标签驱动精准实验设计 | `wf-ad-标签驱动实验设计.yaml`（4 步 / 无） | `D04-12` / `D09-04` | `AGT-035` 试真 / `AGT-023` 自航 | `扩展` | Wave 2 候选（14d 观察窗与增量评估） | R2 |
| `wf-ae` 搜索流量全链路优化 | `wf-ae-搜索流量全链路优化.yaml`（4 步 / 无） | `D04-09` / `D04-13` | `AGT-022` 觅位 | `工作流` | Wave 2+ 候选（联动 `ST-Workbench` 社媒 SEO） | R2 |
| `wf-af` MAS 运营财务智能化 | `wf-af-mas运营财务智能化.yaml`（4 步 / 无） | `D09-03` / `D09-05` | `AGT-041` 守金 / `AGT-003` 明镜 | `工作流` | Wave 2+ 候选（严格分账，禁混管理分摊与增量） | R3 |

### 3.2 全量 9 条 `mas/main.py` LangGraph 工作流归口总表（9/9 全覆盖）

| MAS 工作流名 | 构建器与重试（`mas/graphs/`） | Soul 能力 ID | 不可变席位（`seat_id`） | 目标 `SanbaoBucket` | Store 目标与分波排期 | 净室与只读改造要点 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `review_monitor` | `build_customer_ops_graph`（retry=3） | `D04-06` / `D06-11` | `AGT-006` 听澜 | `工作流` | **MVP-P0 对齐 `ST-007` / `ST-003`** | 拆除 `mcp_stub` 与 `avg_rating<4` 直写行动；补 6 维 Scope |
| `customer_ops` | `build_customer_ops_graph`（retry=3） | `D02-01` | `AGT-006` 听澜 / `AGT-037` 解忧 | `工作流` | **MVP-P0 对齐 `ST-006`** | 剥离工单 PII；接入 `CB-FC-002` 与 `D04-05` 脱敏 |
| `ad_campaign` | `build_ad_campaign_graph`（retry=3） | `D04-12` | `AGT-023` 自航 / `AGT-032` 点火 | `工作流` | **MVP-P1 对齐 `ST-004`** | 移除广告平台写动作，锁 `read_only` 诊断调优清单 |
| `ad_budget_increase` | `build_ad_campaign_graph`（retry=3） | `D04-12` / `D08-02` | `AGT-023` 自航 / `AGT-032` 点火 | `工作流` | **MVP-P1 降格只读并入 `ST-004`** | 废除 `HIGH_RISK_THRESHOLD=10000` 金额直放行，严禁预算写穿透 |
| `promotion_launch` | `build_ad_campaign_graph`（retry=3） | `D04-10` / `D08-04` | `AGT-026` 衡价 / `AGT-032` 点火 | `工作流` | Wave 2 候选（促销叠加诊断） | 剥离促销发布写调用，补跨事项折扣叠加底线校验 |
| `product_selection` | `build_selection_graph`（retry=2） | `D04-06` | `AGT-007` 望野 / `AGT-008` 拓新 | `工作流` | Wave 2 候选（`BUNDLE-COLD-02`） | `selection_gross_margin` 强制替换为毛利确定性核算器 |
| `restock` | `build_restock_graph`（retry=3） | `D04-11` | `AGT-016` 知量 | `工作流` | Wave 2 候选（`BUNDLE-COLD-01`） | 拆出 PO 写动作，外调头程材积重与 1688 阶梯报价核算器 |
| `large_restock` | `build_restock_graph`（retry=3） | `D04-11` / `D08-02` | `AGT-016` 知量 / `AGT-041` 守金 | `工作流` | Wave 2 候选（大额补货预审） | 废除 RMB 阈值硬编码 HITL，走 `D07-08` 决策包与只读建议 |
| `price_change` | `build_restock_graph`（retry=3） | `D04-10` | `AGT-026` 衡价 | `工作流` | Wave 2 候选（价格策略仿真） | 严禁直调平台改价 API；强制外调毛利/保本 ROAS 核算器 |

### 3.3 41 条工作流全量配平与分波推进摘要

| 分波批次 | YAML 数量与精确清单 | MAS 数量与精确清单 | 合计 | 推进前置依赖 |
| :--- | :--- | :--- | :---: | :--- |
| **Wave 1 · MVP 6 关联流** | **6 条**：`wf-b`, `wf-c`, `wf-e`, `wf-g`, `wf-o`, `wf-w` | **4 条**：`review_monitor`, `customer_ops`, `ad_campaign`, `ad_budget_increase` | **10** | 仅作方法与测试参照，实际生产执行由 Store 6 条 `RUNNABLE` 工作流承接 |
| **Wave 2 · 核心扩展流** | **13 条**：`wf-a`, `wf-d`, `wf-f`, `wf-j`, `wf-k`, `wf-m`, `wf-n`, `wf-r`, `wf-s`, `wf-u`, `wf-z`, `wf-ab`, `wf-ad` | **5 条**：`promotion_launch`, `product_selection`, `restock`, `large_restock`, `price_change` | **18** | 完成 `ST-002/005` 执行器接线、4 核算器回归与 `CB-FC-008` 只读注册 |
| **Wave 2+ · 长尾增长流** | **11 条**：`wf-h`, `wf-l`, `wf-p`, `wf-t`, `wf-v`, `wf-x`, `wf-y`, `wf-aa`, `wf-ac`, `wf-ae`, `wf-af` | **0 条** | **11** | 视冷启动行业包反馈按需转 `M1→M2` 立项 |
| **R0 · 内部工程专用** | **2 条**：`wf-i`, `wf-q` | **0 条** | **2** | 永久禁止上架卖家 Store 目录，仅作平台研发参照 |
| **总计（100% 配平）** | **32 条 YAML**（147 步 / 15 条含 `outcomes`） | **9 条 MAS**（4 构建器） | **41** | 零遗漏、零重复归口 |

### 3.4 L0 原矿迁入 Store 时的四大标准结构改造模板

| 改造场景 | L0 `paper_to_skills` 原矿现状 | Store V2 / Epoch 1.4 标准目标形态 | PM 验收检查点 |
| :--- | :--- | :--- | :--- |
| **问答树 → 可执行 DAG** | YAML 仅含 `question/branches/skills`，无入出参 Schema 与缺参处理 | 转为 Draft 2020-12 `io.schema.json`＋受控 `StoreRun` DAG＋`INDETERMINATE_MISSING_INPUT` 弃权分支 | 缺必填项必须返回 `outputs: null` 且列明 `missing_fields` |
| **金额阈值 HITL → 只读封顶** | `mas/agents/orchestrator.py` 用硬编码 `HIGH_RISK_THRESHOLD=10_000.0` 决定是否直写 | 彻底拆除写执行器，锁死 `permission_tier: "read_only"`＋`automation_slot: false`，异常输出 `D07-08` 决策包 | 全量输出仅含只读诊断建议，零平台写 API 调用 |
| **进程内 `mcp_stub` → `/mcp/v1`** | 5 个业务 `mcp_stub`（34 工具）无 auth、无 scope、无 24h 幂等 | 经 Store `/mcp/v1`（`store-mcp-api-key`＋`store.mcp`）桥接或拆为受控只读 `tool_service` | 24h `Idempotency-Key` 与超时 `unknown` 对账回归全绿 |
| **原矿样例 → 合成脱敏夹具** | 21 张 Skill 卡含真实 ASIN 字面量、部分案例含真实客户品牌词 | 统一替换为 `TEST-01` / `SKU-SYNTH-01` / `SYN0000102` / `SYN0000103` 合成数据集 | `check_supply_pack_readiness.py` 双档扫描均 `0` 命中 |

---

<a id="sec-4-synergy-matrix"></a>
## §4 标签页 4 25 个 Skill 域 / 23 代码域 / 26 只读 Agent → 标签页 1（`repos-for-sageos`）133 仓协同蒸馏矩阵

为杜绝各团队重复造轮子，PM 在立项前必须交叉检索标签页 4（方法与参考算法）与标签页 1（工程级可复用仓），按「**算法原矿在 Tab 4、工程底座在 Tab 1、席位契约在 Tab 3**」原则协同装配。

### 4.1 25 个 Vault Skill 域（1,726 卡）× 23 个代码域（94 子模块 / 80 pytest）协同映射总表

> `paper_to_skills:paper2skills-code/` 共 **23** 个一级代码域（**94** 个子模块，含 `services` 公共支撑层 0 子模块）与 **80** 个 pytest 文件（79 域内 `test_*.py` ＋ 1 根级 `test_environment.py`）；`paper_to_skills:paper2skills-vault/` 共 **25** 个有效 Skill 域（**1,726** 张 `Skill-*.md`，不含 0 卡辅助目录 `00-项目管理`、`07-资源库`）。

| Vault Skill 域（卡数） | 对应 `paper2skills-code/` 代码域（子模块 / pytest） | 锚定不可变 `seat_id` 与 `DutySlot` | 标签页 1（`repos-for-sageos` 133 仓）去重协同底座 |
| :--- | :--- | :--- | :--- |
| `01-因果推断`（49） | `causal_inference`（5 / 5） | `AGT-035` 试真 / `AGT-003` 明镜 | 净室借鉴 `zjgulai/AD-Growth` 增量评估与保护电路模式（`D09-04`） |
| `02-A_B实验`（50） | `ab_testing`（4 / 4） | `AGT-035` 试真 | 协同 `D-M2-05`（`mas_router_method` 离线评测套件）构建对照实验夹具 |
| `03-时间序列`（47） | `time_series`（3 / 3） | `AGT-016` 知量 / `AGT-003` 明镜 | 与 `04-供应链` 合并供货补货预测，不单独建独立工作台 |
| `04-供应链`（176） | `supply_chain`（9 / 9） | `AGT-016` 知量 / `AGT-017` 衡仓 | 强绑头程与 1688 阶梯核算器；预留/释放机制待 `T03` 裁定 `D-M2-10` |
| `05-推荐系统`（49） | `recommendation`（2 / 2） | `AGT-023` 自航 / `AGT-012` 灵枢 | 仅作独立站商品组合 `skill` 候选，不新建独立引擎 |
| `06-增长模型`（88） | `growth_model`（8 / 8） | `AGT-007` 望野 / `AGT-035` 试真 | 对接 `BUNDLE-COLD-02` 新品验证与 `AD-Growth` 增长监测（需重查 `D-63`） |
| `07-NLP-VOC`（57） | `nlp_voc`（6 / 3） | `AGT-006` 听澜（`SKILL-AGT-006-01..03`） | **MVP 核心协同**：直接对接 `D-M2-07`（`voc-workbench` → `CB-V2-004`）与 `ST-006/007/008` |
| `08-知识图谱`（127） | `knowledge_graph`（1 / 1） | `AGT-048` 积知（`DUTY-AGT-048-01..04`） | **核心底座协同**：`D-M2-01`（`lightweight_ontology` 本体契约核），禁重复写本体框架 |
| `09-DataAgent-LLM`（53） | `data_agent_llm`（3 / 3） | `AGT-003` 明镜 / `AGT-046` 清源 | 协同 `D-M2-05`（`mas_router_method` 规则校验器）规范推理归因 |
| `10-MAS`（83） | `mas`（9 / 5） | `AGT-002` 枢衡 / `AGT-049` 稳行 | 协同 `D-M2-08`（`Flowise` Apache-2.0 区域）与 `D-M2-10`（Outbox），禁直用 `mas/` stub |
| `11-AI人文`（51） | `ai_humanities`（1 / 1） | `AGT-029` 立言 / `AGT-030` 叙事 | 协同 `CB-V2-005` 类目规则包与 `ST-001` 本地化叙事护栏 |
| `12-ML基础`（46） | `ml_fundamentals`（2 / 2） | `AGT-046` 清源 / `AGT-049` 稳行 | 作为漂移监控 `skill` 供 `AGT-049` 复用，不向卖家暴露技术词 |
| `13-广告分析`（68） | `advertising`（3 / 3） | `AGT-023` 自航（`SKILL-AGT-023-01..03`） | **MVP 协同**：直供 `ST-004 ad-diagnosis` 与 `CB-V2-003`；净室参考 `AD-Growth`（`D02-06/07`） |
| `14-用户分析`（64） | `user_analytics`（3 / 3） | `AGT-034` 续缘 / `AGT-038` 回声 | 协同 `D-M2-04`（`Sanbao` 信号入站）与 `D-M2-07`（VOC 画像切片） |
| `15-营销投放分析`（56） | `marketing`（2 / 2） | `AGT-032` 点火 / `AGT-033` 结伴 | 协同 `ST-004` 与 `zjgulai/ST-Workbench` 社媒选词/红人投放洞察 |
| `16-智能体工程`（125） | `llm_agent_engineering`（18 / 10）＋ `services`（0 / 0） | `AGT-049` 稳行 / `AGT-047` 接桥 | 内部工程参考域；与 `D-M2-01` / `D-M2-05` 协同做离线评测，禁进卖家目录 |
| `17-价格优化`（56） | `pricing`（2 / 2） | `AGT-026` 衡价 | 强绑 `gross_margin_breakeven_roas` 核算器；`ST-009` 保持永久阻断 |
| `18-物流履约`（59） | `logistics`（3 / 3） | `AGT-019` 通途 / `AGT-020` 行舟 | 强绑 `first_leg_dimensional_freight` 确定性核算器 |
| `19-风控反欺诈`（62） | `risk_fraud`（1 / 1） | `AGT-027` 守店 / `AGT-005` 守衡（`DUTY-AGT-005-01`） | 协同 `D-M2-01` 零共享复核核与 `D-M2-06` 双通道真伪预检 |
| `20-AI视频生成`（45） | 无独立代码域（转入方法切片） | `AGT-031` 绘影 / `AGT-030` 叙事 | 沉淀为 Wave 2+ `ST-002` / `ST-005` 执行器研发参考（当前锁定 `preparing`） |
| `21-合规决策`（78） | `compliance`（5 / 5） | `AGT-030` 叙事（`SKILL-AGT-030-01..03`）/ `AGT-044` 安界 | **MVP 协同**：对接 `CB-V2-002`、`D-M2-02`（卖家脱敏）及净室借鉴 `audit_brand_content`（`Guard_Workbench`）四维签核闭环 |
| `22-数据采集工程`（50） | `data_collection`（1 / 1） | `AGT-006` 听澜 / `AGT-047` 接桥 | **MVP 强协同**：直接复用公开 MIT 仓 `zjgulai/ST-Workbench`（90 采集器＋三引擎熔断）＋ `D-M2-03/06/09`，零重复造爬虫 |
| `23-运营财务`（66） | `operations_finance`（3 / 3） | `AGT-041` 守金 / `AGT-040` 清账 | 强绑四大确定性核算器，杜绝 LLM 心算与浮点精度漂移 |
| `24-标签工程`（68） | 无独立代码域（跨 `nlp_voc` / `advertising`） | `AGT-045` 同尺 / `AGT-046` 清源 | 协同 `zjgulai/ST-Workbench`（欧洲 6 国＋Global × 5 品线 15 细分品类母语标签体系） |
| `25-搜索流量工程`（53） | 复用 `advertising` 检索子模块 | `AGT-022` 觅位 / `AGT-021` 北辰 | 协同 `zjgulai/ST-Workbench` 社媒 SEO 选词（先洗 21 张卡真实 ASIN） |

### 4.2 26 个只读 `AGENT_CATALOG` 拆解归口总表（零新增席位，26/26 全覆盖）

> 依据 [.sagepack 工业装配规范 §1.3](../api/sage-supply-to-sagepack-assembly-standard-stable.md#routing-decision-tree)，`paper_to_skills:paper2skills-skills/playbook-generator/scripts/config/agents_data.py` 中的 **26** 个只读代理严禁新增第 54 席，必须逐条原子化拆解为 `skill` / `workflow` / `knowledge_base` 并挂靠不可变 53 席与 `DutySlot`：

| 序号 | `AGENT_CATALOG` ID | 原名称与分类 | 拆解形态 | 锚定不可变 `seat_id` | 关联 `DutySlot` / 协同资产与拆解要点 |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `agent-product-radar` | 选品雷达（选品分析） | `skill` | `AGT-007` 望野 | `BUNDLE-COLD-02` / `D04-06`；机会评分外调确定性公式 |
| 2 | `agent-listing-doctor` | Listing 医生（Listing 优化） | `workflow` | `AGT-030` 叙事 | `SKILL-AGT-030-01..03` / `ST-001`；接入合规阈值核算器 |
| 3 | `agent-voc-decoder` | 用户之声解码器（VOC 分析） | `workflow` | `AGT-006` 听澜 | `SKILL-AGT-006-01..03` / `ST-007`；衔接 `D-M2-07` 工作台 |
| 4 | `agent-ad-attribution` | 广告归因侦探（广告归因） | `workflow` | `AGT-023` 自航 | `SKILL-AGT-023-01..03` / `ST-004`；输出只读调优清单 |
| 5 | `agent-competitor-radar` | 竞品雷达站（竞品监控） | `skill` | `AGT-007` 望野 | 对接 `ST-003`；输入严禁硬编码真实 ASIN |
| 6 | `agent-supply-sentinel` | 供应链哨兵（供应链预警） | `workflow` | `AGT-016` 知量 | `BUNDLE-COLD-01` / `D04-11`；补头程材积重核算器 |
| 7 | `agent-cs-triage` | 客服分诊台（客服售后） | `workflow` | `AGT-037` 解忧 | 协同 `ST-006` 情绪分层；剥离工单 PII |
| 8 | `agent-pricing-advisor` | 动态定价顾问（价格策略） | `skill` | `AGT-026` 衡价 | 强绑 `gross_margin_breakeven_roas` 核算器 |
| 9 | `agent-account-guardian` | 账号风险卫士（合规风控） | `skill` | `AGT-027` 守店 | 协同 `ST-001` 与 `CB-V2-002` 平台规则库 |
| 10 | `agent-pnl-analyzer` | P&L 透视镜（数据分析） | `skill` | `AGT-041` 守金 | `D09-03` 独立结果核算，禁由单渠道报表顶替全盘利润 |
| 11 | `agent-brand-guardian` | 品牌合规卫士（合规风控） | `workflow` | `AGT-030` 叙事 | `SKILL-AGT-030-02` / `ST-001`；净室借鉴 `Guard_Workbench` 签核流 |
| 12 | `agent-tiktok-content` | TikTok 内容官（内容营销） | `skill` | `AGT-030` 叙事 | 协同 `ST-Workbench` 社媒选词与话题标签 |
| 13 | `agent-dml-counterfactual-pricing` | 反事实定价策略 Agent（价格策略） | `skill` | `AGT-026` 衡价 | 强绑毛利确定性核算器，去除季节混淆 |
| 14 | `agent-sku-tag-scanner` | SKU 标签质量扫描器（标签工程） | `skill` | `AGT-045` 同尺 | 协同 `ST-Workbench` 多语种母语标签质检 |
| 15 | `agent-compliance-matrix` | 多市场合规矩阵（合规风控） | `knowledge_base` | `AGT-044` 安界 | `BUNDLE-COLD-03` / `CB-V2-002`；拆解 `EU` 为成员国 alpha-2 |
| 16 | `agent-return-analyzer` | 退货根因分析师（客服售后） | `workflow` | `AGT-006` 听澜 | `SKILL-AGT-006-02` / `ST-008`；三层退货归因只读闭环 |
| 17 | `agent-margin-calculator` | SKU 利润归因计算器（数据分析） | `skill` | `AGT-041` 守金 | 强制外调 `gross_margin_breakeven_roas`，零浮点漂移 |
| 18 | `agent-geopolitical-risk` | 地缘风险评估仪（合规风控） | `knowledge_base` | `AGT-019` 通途 | 强标 `K0`～`K2` 来源等级与 `half_life_days` |
| 19 | `agent-epr-calculator` | EPR 合规费用测算（合规风控） | `skill` | `AGT-042` 合账 | 确定性费率表测算，缺包装重量必返 `INDETERMINATE_MISSING_INPUT` |
| 20 | `agent-cold-start-advisor` | 新品冷启动助手（选品增长） | `workflow` | `AGT-008` 拓新 | `BUNDLE-COLD-02` 新品 72h 商业验证包 |
| 21 | `agent-festival-replenishment` | 大促备货决策 Agent（供应链） | `workflow` | `AGT-016` 知量 | 外调头程材积重＋1688 阶梯报价核算器 |
| 22 | `agent-video-content-mas` | 视频内容 MAS 优化师（内容营销） | `workflow` | `AGT-031` 绘影 | Wave 2 支撑 `ST-002` / `ST-005` 执行器研发 |
| 23 | `agent-causal-pricing-advisor` | 因果定价顾问（价格策略） | `skill` | `AGT-026` 衡价 | 协同 `AGT-035` 反事实弹性与毛利核算器 |
| 24 | `agent-growth-diagnostics` | 增长 DataAgent 诊断师（数据分析） | `skill` | `AGT-003` 明镜 | 协同 `ST-004` 与 `AD-Growth` 增量诊断模式 |
| 25 | `agent-search-mas-monitor` | 搜索 MAS 监控站（搜索流量） | `skill` | `AGT-022` 觅位 | 协同 `ST-Workbench` 欧洲社媒 SEO 监测，清洗 ASIN |
| 26 | `agent-xai-compliance-auditor` | XAI 合规审计师（合规风控） | `skill` | `AGT-005` 守衡 | `DUTY-AGT-005-01` 四维独立复核与可解释证据留痕 |

### 4.3 标签页 1（`repos-for-sageos`）133 仓核心工程底座去重协同清单

1. **`zjgulai/ST-Workbench`（2026-12-22 新增公开 MIT 仓 · 采集与欧洲社媒选词底座）**：采用双台架构（`ST-Workbench:apps/trend-workbench/` 欧洲母婴社媒工作台 ＋ `ST-Workbench:apps/scraper-console/` 工程采集控制台 ＋ `ST-Workbench:apps/api/` FastAPI 统一后端），内置 **90 个采集器**（`COLLECTOR_REGISTRY`）、`TikHub + Monid + Exa` 三引擎实网采集与 PostgreSQL 配额熔断账本（`trend_provider_usage_ledger`，超限硬返 `429 daily_quota_reached`）、`defer`（零外部请求入库）/ `live_now`（限单批前 10 条）双入库模式、母语原生变音字符保护及跨平台不混加口径（IG 帖子量 / TT 浏览量 / YT 视频量 / FB 纯手工）。**去重原则**：`ST-003 data-collect` 与社媒 SEO 采集能力直接复用其三引擎配额熔断与只读采集契约模式，严禁在 Store 侧重造采集器与熔断账本（须登记入 `T10` 新基线并严守 `read_only` 与脱敏边界）。
2. **`lillian-maker/voc-workbench`（`D-M2-07` · VOC 证据工作台）**：直接对齐 `CB-V2-004`（`voc-evidence-workbench`，`desktop-wb-v1`）与 `AGT-006` 听澜，仅暴露 9 项只读 `VOC_CAPABILITIES`，严禁暴露写入动作；清零 `T02`（MIT 授予主体确认＋vendor 五源 SHA 追认）后进入 `M2` 提报。
3. **`zjgulai/lightweight_ontology`（`D-M2-01` / `D-M2-02` · 契约门、零共享复核与脱敏底座）**：直接提供 fail-closed 契约门、零共享复核内核与卖家脱敏扩展规则；清零 `T01`（脱敏放行）并重建缺失的 `ontokit-cleanroom-source-lock.json` 后按 **`04 → 02 → 01 → 03`** 串行复验至 `6/6` 变异夹具全绿。
4. **`zjgulai/AD-Growth` 与 `zjgulai/audit_brand_content`（`Guard_Workbench`）的净室借鉴红线**：`zjgulai/AD-Growth` 已于 2026-12-25 由公开转为私有，须重走 `D-63` 许可三查，仅净室借鉴其 `D02-06` 定时巡检调度、`D02-07` 模型外保护电路与 `D04-12` / `D09-03/04` 广告增量诊断模式；`zjgulai/audit_brand_content`（对应本地工作台 `Guard_Workbench`）为私有且无开源 LICENSE，严禁拷贝源码，仅净室借鉴其「判定 → 存疑 → 人工签核留痕」四维合规闭环（`D01-11` 规则切换与 `D07-04` 不可篡改结论守卫）以赋能 `ST-001 content-review`。

### 4.4 L1 10 个 `CONDITIONAL` 候选包（`D-M2-01`～`D-M2-10`）与 `T01`～`T04` 裁定速查表

> 详表见 [供给层全链路整合审计 §4.2](../integration/supply-to-store-integration-audit-2026-12-25.md) 与 `repos-for-sageos:docs/knowledge/sage-ecosystem-secondary-plan-v2-stable.md`；当前 **0** 个无条件可施工包，按波次分流如下：

| 候选包 ID | 源仓与目标 D-12 类型 | 对接 Store / D-85 落点 | 分波定位 | 必清 Owner 裁定与前置锁 |
| :--- | :--- | :--- | :---: | :--- |
| `D-M2-01` / `D-M2-02` | `lightweight_ontology`（`tool_service` / `extension_package`） | 契约门＋零共享复核核＋卖家脱敏校验（`ST-001`） | MVP 优先 | **T01** 脱敏放行＋重建源锁＋`04→02→01→03` 复验 |
| `D-M2-03` / `D-M2-04` | `Sanbao`（`tool_service` / `workflow`） | 只读连接器（助推 `CB-FC-008`）＋`ST-006` 信号入站 | MVP 优先 | `D-63` 许可三查＋`read_only` 封顶＋`CB-FC-002` 适配 |
| `D-M2-06` | `mas_router_method`（`tool_service`） | `ST-003` / `ST-006` 信号双通道真伪预检 | MVP 优先 | `D-63` 许可三查＋剥离群消息/PII＋超时对账语义 |
| `D-M2-07` | `voc-workbench`（`workbench`） | **MVP 核心**：对齐 `CB-V2-004` 与 `ST-007/008` | MVP 核心 | **T02** MIT 授予主体＋vendor 五源 SHA 追认＋`D04-05` |
| `D-M2-05` | `mas_router_method`（`skill`） | 离线评测与证伪门禁（服务 `AGT-005`） | Wave 2 | `SKILL.md` 7 必填 frontmatter＋`M1` 净室重写 |
| `D-M2-08` | `Flowise`（`tool_service` ＋ `extension_package`） | 编排与连接器扩展 | Wave 2+ | **T04** 仅限 Apache-2.0 区域，硬排除 74 个商业许可文件 |
| `D-M2-09` | `plugin_hub`（`tool_service` `spec_only`） | `D02-03` 幂等采集去重 | Wave 2+ | **T03** `D02-03` 主源裁定＋补具名源码锚点与许可闭合 |
| `D-M2-10` | `Sage-2.0@a1357d51`（`workflow`） | `D08-05/06/08` StoreRun Outbox 与预留账本 | Wave 2 | **T03** 8 套预留账本主源裁定＋MIT 上游替代无许可 fork |

### 4.5 `zjgulai/ST-Workbench` × Store 社媒采集协同对接规范（杜绝重复造采集轮子）

`zjgulai/ST-Workbench`（2026-12-22 新增公开 MIT 仓，双台架构）已沉淀完整的社媒采集与配额治理工程底座，PM 规划 `ST-003 data-collect`、欧洲多语种选词及社媒 SEO 扩展时，须严格按以下边界复用，禁止另起炉灶重造爬虫或配额账本：

| `ST-Workbench` 已就绪底座模块 | 实测工程特征（`ST-Workbench:README.md` / `apps/api/`） | 接入 Sage Store 时的强制契约适配项 |
| :--- | :--- | :--- |
| **双台分层与统一 API** | 业务主台 `ST-Workbench:apps/trend-workbench/`（11 预设视图＋MC 三键人工筛选）＋工程台 `ST-Workbench:apps/scraper-console/` ＋ FastAPI `ST-Workbench:apps/api/`（Alembic 单线性 head `202612240076`） | 面向 Store 仅复用只读采集与话题统计服务接口；工程台诊断视图与表名/API 路径严禁透出卖家界面（守 `D04-05`） |
| **90 采集器与三引擎熔断账本** | `COLLECTOR_REGISTRY` 90 个采集器、`TikHub + Monid + Exa` 三引擎 `live_hybrid` 实网采集＋PostgreSQL `trend_provider_usage_ledger`（日调用/美元成本硬熔断 `429 daily_quota_reached`），本地默认 `COLLECTION_NETWORK_MODE=offline` | 桥接至 `tool_service`（`svc-collector-v1`）时继承 `offline/restricted` 零越权边界；配额熔断事件映射至 Store `gate_4_cost_quota_and_appeal` 预算上限 |
| **双入库模式与幂等种子保护** | 批量 SEO 导入默认走 `defer`（零外部请求入候选池），`live_now` 限单批前 10 条实时查询；重跑 `seed_topic_radar` 绝不覆盖实网 `live_hybrid` 声量与样本 | 对应 Store 批量采集须默认开启 `defer` 防刷爆额度，并补齐 24h `Idempotency-Key` 与超时 `unknown` 对账 |
| **市场、品线与平台原生口径** | 7 市场（`UK/FR/DE/IT/ES/PL/Global`）× 5 品线 15 细分品类；原生母语变音字符零机翻；IG 帖子量 / TT 浏览量 / YT 视频量 / FB 纯手工绝不跨量纲混加 | **关键契约转换**：数据进入 `StoreExecutionScope` 前必须将 `UK` 归一化为 `GB`、将 `Global` 展开为显式 ISO-3166-1 alpha-2 集合（遵守红线 R08），保留母语原文且不混加跨平台指标 |

---

<a id="sec-5-pm-redlines"></a>
## §5 PM 准入评审「一页纸十条红线速查卡（Fail-Closed Redlines）」

任何新能力在立项评审、装配预检或 `/internal/store-official/` 提报阶段，触发以下 **十条一票否决红线** 之一即立即退回，零例外、零口头特批：

| 序号 | 一票否决红线（绝对禁止） | 机器拦截码 / 硬门禁 | 唯一合规做法 |
| :---: | :--- | :--- | :--- |
| **R01** | 新增第 54 席专家，或以数组漂移键 `specialist-seat-NN` 作为契约/清单/API 主键 | `422 INVALID_REQUEST`（`experts-53.v1.json` 闭表校验） | 严格锚定不可变 53 席（`MGT-001`～`003` / `AGT-001`～`050`）与 `DutySlot`；26 只读 Agent 必须拆解归口 |
| **R02** | 让 LLM 心算金额/税费/毛利/材积重，或在四类核算器中使用 JSON 二进制浮点 | `422 LLM_FREEHAND_ARITHMETIC_FORBIDDEN`、`422 FLOAT_PRECISION_FORBIDDEN`、`422 ABSTAIN_INVARIANT_VIOLATION` | 强制外调四大确定性核算器，使用 `DecimalString` / `MinorUnitInt`；缺输入必须返回 `INDETERMINATE_MISSING_INPUT` 且 `outputs: null` |
| **R03** | 将 `M0` Skill 卡、问答 YAML、`declarative_preview`（`ST-002/005`）或 `gap-*-v1`（`ST-009`）伪装为 `RUNNABLE` 签入 `AccessPlan` | `422 EXPLICIT_GAP_NOT_MOUNTABLE`、`422 REQUIRED_DEPENDENCY_UNAVAILABLE` | 仅限 `RUNNABLE` 且过五门资产可签发；未接线资产锁回 `preparing`，显式缺口仅作公开声明 |
| **R04** | 在 `.sagepack` 清单或 API 响应中携带带内公钥（`pinnedPublicKeyPem` / `publicKeyPem` / `trustSelfSigned`）或允许自签包 | `response_supplied_pinnedPublicKeyPem_rejected`、`self_signed_bundle_rejected`、`unknown_kid` | 仅随包提供 `signature{signature_alg:"ed25519", key_id, signature_hex}`，由宿主编译内置官方公钥环验签 |
| **R05** | 卖家可见 UI、卡片预览、错误提示或默认夹具中透出 **24** 条 `D04-05` 内部标识（如 `D04-06`、`CVS-03`、`AGT-006`、`K2`、`ST-01`、`OperatingScope`） | `check_supply_pack_readiness.py --profile store-payload`（`rc=1`）＋ `gate_5_d04_05_seller_redaction` | `seller_copy_preview` 及所有面向卖家载荷 100% 转译为中文业务语言，扫描归零 |
| **R06** | 任意文档、夹具或制品包中残留真实 ASIN、个人邮箱 PII、本机家目录路径、公网 IPv4、私钥文件名、客户私密品牌名、私有运维域名或 `BOS` / `SRC-015` 红源污染 | `GATE_5_CLEANROOM_AND_PII_HYGIENE` ＋ `check_supply_pack_readiness.py`（双档 `rc=1`） | 合成测试统一用 `TEST-01` / `SKU-SYNTH-01`；跨仓路径用仓前缀行内代码；零红源净室重写 |
| **R07** | 申请突破 `permission_tier: "read_only"` 权限封顶，或在 Wave 1–3 打开 `automation_slot` / 外部 `WR-L2`～`L4` 写穿透 | `422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`、`409 access-plan-partial-blocked` | Wave 1–3 恒锁定 `read_only` 与 `automation_slot: false`（桌面默认 `enabled: false`），必选组件未全绿锁定 `partial_blocked` |
| **R08** | 缺失 `X-Billing-Account` 时静默回退个人账户，或在 `StoreExecutionScope` 中写入 `UK` / `EU` / `GLOBAL` 或幽灵字段 `account_label` | `400 ACCOUNT_CONTEXT_REQUIRED`、`403 ACCOUNT_FORBIDDEN`、`400 INVALID_OPERATING_SCOPE` | 强制 `required_fail_closed`；写边界先执行 `UK->GB` 归一化并展开 `EU`/`GLOBAL` 为 ISO-3166-1 alpha-2 集合，严禁 `account_label` |
| **R09** | 绕过 3 名互异实名 `is_staff`（`submitted_by != verified_by != decided_by`）三权分离，或在 `PRICES[slug][1]=True` 占位锁未解除时强推上架 | `409 OFFICIAL_REVIEW_PUBLISH_REQUIRED`、`409 GATE_PRICING_PLACEHOLDER_BLOCKED` | 完整走完 `/internal/store-official/` 提报→独立复验→终裁，并按冻结 `UD-29`（`1 Credit <= ¥0.025`）替换正式定价 |
| **R10** | 将云端 `0002` `M2` 供给台账混同为企业 `D-60` `M3/M4` 胜任授权，或将 `run_stop_state` 与 `quota_settlement_state` 合并为单状态 | `409 stop-and-quota-release-conflated`、`INV-06` / `INV-07` 双台账隔离门禁 | 严守云端 `GATE-ADM-7D`（`M2`）→ 桌面 `GATE-RUN-7D` → 企业 `D-60`（`M3/M4`）三阶物理隔离，停跑与释额双事实分核 |

### 5.1 PM 上架前 60 秒自检 5 问

1. **是否重复造轮子？** 已对照 §3 与 §4 确认 `paper_to_skills` 原矿与 `repos-for-sageos`（含 `ST-Workbench` / `voc-workbench` / `lightweight_ontology`）复用边界。
2. **是否锚定真实契约？** `seat_id`、`duty_slot_ids`、`capability_id` 与 `engine_interface_version` 均已由 `check_supply_pack_readiness.py --validate-manifest` 校验 `rc=0`。
3. **是否零算术幻觉与零脱敏泄漏？** 所有涉钱/涉阈值计算均走四类确定性核算器，且 `--scan-path --profile store-payload` 全目录 `0` 命中。
4. **是否三权真分离、定价已去占位？** `submitted_by != verified_by != decided_by` 均为真实实名 `is_staff`，且 `PRICES[slug][1]` 已置 `False`。
5. **是否诚实宣称边界？** 对外文案严禁将云端 `M2` 宣传为企业 `M3/M4` 胜任，严禁宣传 Wave 1 开放外部写穿透或工作流真钱计量。

### 5.2 常见 PM 评审退回场景与标准纠偏处方

| 高发违规场景（立项/评审常见误区） | 触发红线与机器拦截码 | 标准纠偏处方 |
| :--- | :--- | :--- |
| 要求把 `ST-002`（商品分镜）或 `ST-005`（爆款复刻）随 Wave 1 一并标为「可运行上架」 | **R03** · `422 EXPLICIT_GAP_NOT_MOUNTABLE` | 二者当前属 `declarative_preview` 且不在 `RUNNABLE`，必须诚实锁定 `preparing` 排入 Wave 2+ |
| 从 `ST-Workbench` 导入欧洲选词时，将 `UK` 或 `Global` 原样透传至 `StoreExecutionScope.market` | **R08** · `400 INVALID_OPERATING_SCOPE` | 在适配层写边界执行 `UK->GB` 归一化并将 `Global` / `EU` 展开为明确 ISO-3166-1 alpha-2 国家码数组 |
| 让大模型在 Prompt 中直接计算 SKU 净毛利、保本 ROAS 或欧盟 EPR 费用并输出给卖家 | **R02** · `422 LLM_FREEHAND_ARITHMETIC_FORBIDDEN` | 剥离 Prompt 算术逻辑，强制调用四大确定性核算器（`DecimalString` / `MinorUnitInt`），缺参必返 `INDETERMINATE_MISSING_INPUT` |
| 在 Store 详情页、卡片预览或报错弹窗中直接展示 `AGT-006`、`D04-06`、`CVS-03` 或 `K2` 等编码 | **R05** · `check_supply_pack_readiness.py --profile store-payload` `rc=1` | 全部转为中文业务表达，并跑通 `store-payload` 档全量 0 命中后再提交 `/internal/store-official/` |
| 为图省事由研发自签测试 `.sagepack` 并将公钥随响应下发，或由同一位 `is_staff` 自提自审 | **R04 / R09** · `self_signed_bundle_rejected` / `409 OFFICIAL_REVIEW_PUBLISH_REQUIRED` | 正式包须由生产官方私钥签名且零带内公钥；评审单必须由 3 名互异实名 `is_staff` 完成三权闭环 |

---

<a id="sec-6-release-board"></a>
## §6 诚实边界与发版批次看板

本看板与 [月底 MVP 6+2 施工档案](../integration/mvp-store-workflows-assembly-dossier-2026-12-25.md) 保持字节级一致，确保管理层、PM 与研发对「**本月上什么、什么延后、什么永久阻断、哪些硬锁未开**」持有唯一诚实口径。

### 6.1 Wave 1 月底 6+2 诚实分级发版看板

| 批次分类 | Store 编号 / Canonical Slug | 执行器与接线真值 | 权威 Soul 绑定与主责席位 | 配套工具 / 知识扩展 | 月底目标态与硬准出前提 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Wave 1 · MVP-P0（首链必选）** | `ST-007` `voc-opportunity-insight` | `RUNNABLE` / `V13_SLUGS` | `CB-FC-001`（`D04-06`）· `AGT-006` 听澜 | `CB-FC-007`、`CB-V2-001`、`CB-V2-004` | 校 `soul_capability_ids` → 替占位价 → 3-staff 五门 → `listed` |
| **Wave 1 · MVP-P0（首链必选）** | `ST-006` `user-sentiment-analysis` | `RUNNABLE`（`SENTIMENT_SLUG`） | `CB-FC-002`（`D02-01`）· `AGT-006` 听澜 | `CB-FC-007`、`CB-V2-001` | 校 `soul_capability_ids` → 配 LLM/语料 env → 替占位价 → 五门 → `listed` |
| **Wave 1 · MVP-P0（首链必选）** | `ST-003` `data-collect` | `RUNNABLE` / `V13_SLUGS` | `CB-FC-003`（`D06-11`）· `AGT-006` 听澜 | `CB-FC-007`（可协同 `ST-Workbench` 模式） | 校 `soul_capability_ids` → 配 `SYN0000103` 语料 → 替占位价 → 五门 → `listed` |
| **Wave 1 · MVP-P1（首链辅助）** | `ST-008` `voc-nps-estimation` | `RUNNABLE` / `V13_SLUGS` | `CB-FC-004`（`D04-06`）· `AGT-006` 听澜 | `CB-FC-007`、`skill:proxy-nps-confidence` | 校 `soul_capability_ids` → 验证确定性置信区间 → 替占位价 → 五门 → `listed` |
| **Wave 1 · MVP-P1（首链辅助）** | `ST-001` `content-review` | `RUNNABLE` | `CB-FC-005`（`D04-09`）· `AGT-030` 叙事 | `CB-V2-002`（`runnable`）、`CB-V2-005`（可选） | 校 `soul_capability_ids` → 配 Review MCP URL/Key → 替占位价 → 五门 → `listed` |
| **Wave 1 · MVP-P1（首链辅助）** | `ST-004` `ad-diagnosis` | `RUNNABLE` / `V13_SLUGS` | `CB-FC-006`（`D04-12`）· `AGT-023` 自航 | `CB-V2-003`（`runnable`）、`CB-FC-007` | 校 `soul_capability_ids` → 配 `SYN0000102` 语料 → 替占位价 → 五门 → `listed` |
| **Wave 2+ 延后（+2 诚实留白）** | `ST-002` `storyboard`、`ST-005` `viral-remake` | **不在 `RUNNABLE`** · `declarative_preview` | 首链未绑（`AGT-030` 叙事 / `AGT-032` 点火） | `paper_to_skills` `wf-ab` 作方法参照 | **明确锁定保持 `preparing`**，完成真实执行器接线与五门后归 Wave 2+ 激活 |
| **永久阻断（显式缺口）** | `ST-009` `cross-site-pricing-retrospective` | 非 DB 声明式 · `gap-spec-v1` | `explicit_gap`（未签发） | 无 | **永久禁止签入 `AccessPlan`**（硬拒 `422 EXPLICIT_GAP_NOT_MOUNTABLE`），仅透明公示 |

### 6.2 必须坚守的四项全局诚实锁与人类决策门

1. **工作流真钱计量开关恒闭**：`Sage-2.0:backend/settings.py` 锁定 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`（与已开售 `purchase-2026-12` SaaS/点数包物理隔离），Wave 4 财税与写穿透门禁闭环前严禁开启。
2. **外部平台写穿透全线关闭**：Store 签发至 `Sanbao` 桌面的全部条目恒锁定 `permission_tier: "read_only"` 与 `automation_slot: false`，外部电商/广告平台 `WR-L2`～`WR-L4` 写穿透全线保持关闭；`CB-FC-008`（`shopify_public_catalog_readonly`）当前 `not_registered`，本月 MVP 诚实以 `CB-FC-007` CSV 上传闭环。
3. **`S-Q4` 创始人实名与生产三权账号待拍板**：[raci-roster.yaml](../governance/raci-roster.yaml) 当前 `blocked_on_human_input: true`（`source_question: "S-Q4"`），等待创始人实名登记 Store 平台接口主责（严禁与独立验收人李梁同人）并在 `Sage-2.0` 生产库开通 3 名互异实名 `is_active & is_staff` 账号；未清零前不得激活任何 `preparing` 工作流。
4. **三阶门禁与 `XREPO-02` 诚实边界**：云端 `/internal/store-official/` 仅授予 `GATE-ADM-7D`（云端 `0002` `M2`），桌面端独立核验 `GATE-RUN-7D`（当前 `XREPO-02` 诚实保持 `artifact_valid=true` / `release_verified=false` 直到真机正式签发闭环），企业租户 `M3/M4` 胜任授权须在自有 `OperatingScope` 内经 `D-60` 独立复核后单独生效。

### 6.3 月底封版前硬阻塞清零倒排清单

| 阻塞项 | 责任主体 | 必须完成的清零动作 | 验收退出判据 |
| :--- | :--- | :--- | :--- |
| **`S-Q4` 实名与三权账号** | 创始人（人工决策门） | 回填 [raci-roster.yaml](../governance/raci-roster.yaml) Store 接口主责实名并开通 3 名互异实名 `is_staff` | `blocked_on_human_input: false` 且 `check-governance-ledger.py` 全绿 |
| **占位价锁替换** | 产品＋商业化定价方 | 按 `UD-29`（`1 Credit <= ¥0.025`）在 `Sage-2.0:backend/store_catalog.py` 替换 6 条 `RUNNABLE` 的 `PRICES[slug][1]=True` | `gate_1_contract_and_pricing` 放行，无 `409 GATE_PRICING_PLACEHOLDER_BLOCKED` |
| **Store 能力 ID 与双开关校准** | `Sage-2.0` Wave E 研发 | 校准 `Sage-2.0:backend/store_v2_registry.py` 6 处 `soul_capability_ids`、同步 `Sage-2.0:README.md` 6 处至 `Epoch 1.4`、接通 `assert_supply_activation_enabled()` | Store 全量测试与 `44/44 pinned` 契约校验 `rc=0` |
| **生产 Ed25519 私钥与语料 env** | 生产运维方 | 注入 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM`（或 `_FILE`）及 6 条工作流脱敏语料/MCP 凭据（严禁回显明文） | 签名 `.sagepack` 过桌面内置公钥环验签，6 条 `engine_ready=true` |
| **L1/L0 上游脱敏与源锁重建** | `repos-for-sageos` / `paper_to_skills` 维护方 | 落实 `WO-SAN-01`～`06` 清零高危 PII/ASIN/IP/私钥文件引用；清零 `T01` / `T02` 并重建 `ontokit-cleanroom-source-lock.json` | `check_supply_pack_readiness.py --profile upstream-repo` 复扫归零 |

### 6.4 三仓锁步发版兼容基线与过渡时钟监控

依据 [sage-compatibility-matrix-v1.json](../contracts/registries/sage-compatibility-matrix-v1.json) 与 [双产品路线图与兼容矩阵](../architecture/sage-roadmap-release-train-and-compatibility-stable.md)，三仓（`Sage-Native-soul` / `Sage-2.0` / `Sanbao`）均已对齐 `Contract Epoch 1.4`（`44/44 pinned`），PM 与发版经理在每次批次放行前须同步核对以下兼容下限与三枚活跃过渡时钟（可由 `python3 scripts/check-governance-ledger.py` 自动校验）：

| 治理锁 / 过渡时钟 ID | 当前锁值与到期日 | 到期后硬约束与 PM 提醒 |
| :--- | :--- | :--- |
| **宿主最低版本与契约下限** | `min_desktop_version = 0.2.11` · `min_supported_contract_epoch = "1.1"` | 低于兼容下限的桌面客户端一律拦截返回 **`426 HOST_VERSION_UNSUPPORTED`** |
| `TR-EPOCH14-MIN-VERSION-WINDOW` | 活跃过渡期至 **`2027-01-31`** | 窗口期内完成存量客户端升级覆盖，到期后收紧旧版兼容窗 |
| `TR-D70-ACCOUNT-REQUIRED-ALIAS` | 活跃过渡期至 **`2027-03-21`** | 到期后彻底移除旧账户别名兼容，全链路唯一认 `X-Billing-Account` fail-closed |
| `TR-D71-GOV-WRITE-SCOPE` | 活跃过渡期至 **`2027-03-21`**（同 `store_seat_ref` 日落日） | 到期后彻底废除旧 `store_seat_ref` 桥接与宽 scope，100% 强制不可变 `seat_id` 与拆分 scope |

