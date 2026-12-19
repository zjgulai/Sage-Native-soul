---
title: 六类能力面向 Sage 的接入与验收标准
doc_type: api
module: sage-ecosystem
topic: six-type-access-and-acceptance
status: stable
created: 2026-12-18
updated: 2026-12-19
owner: self
source: human+ai
---

# 六类能力面向 Sage 的接入与验收标准

> **权威定稿与宪法对齐**：本标准由 [D-12 E86～E99](../architecture/sage-decisions-native-agenticos-stable.md#e99-source) 确认定稿，并已对齐全仓 **86 项正式决策（`D-01～D-86`）**、[106 项标准经营术语](../../CONTEXT.md) 及 [跨产品机器契约真源（`docs/contracts/`）](../contracts/README.md)。`stable` 表示通用工程规范与准入契约已冻结，不代表任何具体能力已自动通过接入验收、上线计费或获得企业真实经营授权。
> **分类、形态与组合层严格分立**：工作流（`workflow`）、专业工作台（`workbench`）、技能包（`skill`）、正式知识库（`knowledge_base`）、扩展包（`extension_package`）、连接与工具服务（`tool_service`）是**六类基础能力资产**；本地包、远程服务、受控工作台深跳转、知识引用是**接入交付形态**（不另增第七类基础资产）；专家模板（`expert_template`）与行业能力整包（`industry_bundle`）属于**组合层方案**（通过 `SchemeRelease` 与绑定清单组装六类基础资产，严守 `CON-01` 禁止与底层原子资产跨层混算分母或同表横向对比）。

## 阅读入口

- [1. 共用交付、双七维门禁与双层台账边界](#developer-standard)
- [2. 六类基础资产 + 两类组合层包体与挂载契约](#type-minimum-standard)
- [3. 组合覆盖、五道准入硬门、六动作退出锁与参数规则](#standard-closure)
- [4. 开发交付与实际测试实例验收登记清单](#handover-checklist)
- [跨产品机器契约之家与 SHA-256 锁（`docs/contracts/`）](../contracts/README.md)
- [UD/GAP 统一追踪、口头补签与净室治理台账](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md)
- [原登记/计划/预检/回执设计底稿](../../drafts/docs/sage-spec-store-registration-and-access-contracts-draft-20261216.md#record-ownership) · [52 场景与验收签认矩阵](../../drafts/docs/sage-acceptance-store-access-matrix-draft-20261216.md)

<a id="developer-standard"></a>
## 1. 六类开发交付与接入验收共用标准

> **决策依据**：[D-12 E86～E88](../architecture/sage-decisions-native-agenticos-stable.md#e86-e88-source)、[D-60](../architecture/sage-decisions-native-agenticos-stable.md#d-60)、[D-68](../architecture/sage-decisions-native-agenticos-stable.md#d-68)、[D-73](../architecture/sage-decisions-native-agenticos-stable.md#d-73)、[D-74](../architecture/sage-decisions-native-agenticos-stable.md#d-74) 及 [D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) 第 10、11、22、24 条。原 52 场景、80 合成例、86 项决策、106 项标准术语、108 项原子能力与 25 个核心领域实体基数保持闭合一致。

### 1.1 适用范围、双七维门禁与双层台账边界

1. **新研强制与存量过渡**：新开发六类能力必须遵循本共用规范、对应专项标准及 `docs/contracts/` JSON Schema 契约。存量资产在新发布、重大变更或首次新增 Sage 桌面接入时补齐；补齐前如实保留 `preparing` 或 `explicit_gap` 显式缺口状态，禁止追认通过。安全、越权或净室违规立即阻断对应范围。
2. **双七维门禁严格消歧（禁止同名混用）**：
   - **`供给准入七维门禁（GATE-ADM-7D）`**（对应 `WP-D08-10`）：资产进入组织供给目录或获批上架前的七项静态/治理准入核验，维名与[标准经营术语表](../../CONTEXT.md)逐项一致并以其为唯一真源（2026-12-20 对齐：本标准原有一并行维名清单已归一，不再并行表述）——① 来源与许可已核验、② 官方源签名与版本锁有效、③ 契约与安全边界已验证、④ 独立验收已签认、⑤ 当前主体或租户已获授权、⑥ 本地或受控运行依赖已就绪、⑦ 版本与有效期处于活跃窗口。「不越 `read_only` 上界」「依赖闭包与显式缺口已披露」「离线盲测与合成夹具证据齐备」「撤权/停用与共享依赖退出策略可执行」四项属上述维度的执行细则，逐条核验落点见 [§4.1 每项能力准入必查六联单](#handover-checklist)（细则分别对应第 3、4、5、6 项），不另立并行维名清单。
   - **`运行就绪七维门禁（GATE-RUN-7D）`**（对应 `Sanbao` `ADR-0687` `ACCESS_PLAN_SEVEN_DIMENSIONS`）：资产经 `AccessPlan` 挂载至桌面宿主后的实时运行态七维布尔状态灯——`mounted`（已挂载）、`observed`（已观测）、`enabled`（已启用）、`approved`（已获批）、`compatible`（接口与宿主版本兼容）、`authorized`（当前租户与连接器授权有效）、`available`（依赖与额度当前可用）。任一必选维为 `false` 即阻断自动派发并标记未满足维度。
3. **云端供给台账（`M0→M2`）与企业职责胜任三实体（`M3→M4`）物理分域**：
   - **云端供给侧准入与技术门禁凭证台账**：`Sage-2.0` `desktop_governance.0002_ud04_capability_ledger` 三张 Append-Only 表仅记录资产通过 `/internal/store-official/` 五道准入硬门后达到 **`M2` 供给就绪**的技术门禁凭证，绝不等同于企业岗位授权。
   - **企业经营控制面职责胜任三实体**：`D-60` 定义的 `DutySlot`（职责槽）、`CapabilityCandidate`（能力候选）、`CompetencyEvidence`（胜任证据）按企业真实 `OperatingScope` 六维元组评定专家在影子对照（`M3`）与获准职责槽 SOP（`M4`）中的胜任力；能力过 Store 准入不自动写入企业 `CompetencyEvidence`。
4. **逻辑契约与线协议契约唯一映射（闭合 P0 #2）**：
   - 注册与逻辑层契约 [sage-store-registration-access-v1.schema.json](../contracts/sage-store-registration-access-v1.schema.json) 与桌面拉取/回执线协议 [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json)、[sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json) 共享同一状态机与标识规范：线协议签名信封 `sage.store.access_plan_envelope.v1` 包裹唯一规范化逻辑载荷 `sage.store.access_plan.v1`（Canonical JSON SHA-256 + HMAC-SHA256 服务端签名，桌面零对称密钥验摘并锁定 `frozenPlanDigest` 防 TOCTOU 篡改，篡改即拒 `PLAN_SNAPSHOT_MISMATCH`）。
   - **桌面五类归口桶**：统一为 `Sanbao` 真实 **5 类资源归口**（**`工作流 / 专家 / 知识中心 / 扩展 / 自动化`**，其中 `自动化` 挂载默认锁死 `enabled: false`，须由有权人独立开启）。
   - **状态机闭表**：分项回执固定四态 `succeeded | failed | pending | unknown`；计划与回执聚合态固定为 `issued | claimed_pending | succeeded | partial_blocked | failed | superseded`（未认领超时为 `expired`）。凡必选（`dependency_tier: "all"` / `required: true`）组件未全部 `succeeded` 时，即使 `retain_safe_components=true` 保留已就绪安全组件，整单聚合态亦强制锁定为 **`partial_blocked`**（拒绝码 `access-plan-partial-blocked`），硬拦截关联自动化与完整方案执行；已终态锁定计划禁止回退覆盖（`PLAN_ALREADY_FINALIZED`）。
   - **语义接口与显式缺口隔离**：`engine_interface_version` 必须区分可挂载语义接口标识（如 `mcp-review-v1 | mcp-sentiment-v1 | mcp-voc-insight-v1 | desktop-wb-v1 | skill-cv-v1 | sage-pack-v1 | ext-rubric-v1 | svc-collector-v1 | mcp-v1 | cordis-v1 | sage-v1 | sage-v2`）与波 2 显式缺口占位符（`gap-*-v1`）；任何 `static_supply_state=explicit_gap` 或 `engine_interface_version` 匹配 `^gap-.*-v[0-9]+$` 的条目严禁签发进 `AccessPlan`（拦截码 `EXPLICIT_GAP_NOT_MOUNTABLE`）。

### 1.2 发布前六组最小交付材料

下列材料引用现有 manifest、I/O、发布及验收记录；六组是核验维度而非强制拆成六份孤立文档。缺少适用材料不得作出发布声明，不适用项必须给出结构化理由（`Declaration.status`）。

| 材料组 | 开发者必须交付 | 核验目的 |
|---|---|---|
| 身份与来源 | 原资产/接口声明、不可变版本、SPDX/商业许可、净室来源声明与维护方 | 能唯一定位原真源与被检版本，禁 `latest` 浮动引用与 `BOS / SRC-015` 污染 |
| Sage 适配映射 | 原字段/状态到公共契约映射、桌面 5 类归口桶、`engine_interface_version`、`artifact_delivery`、不支持项 | 按真实宿主挂载器接入，不伪造第二套注册表 |
| 输入与交付 | 输入前置条件、结构化产物 Schema、专业交付判据、确定性核算工具绑定与能力限制 | 能核验交付质量与缺依据弃权行为，不以“接口调通”冒充专业合格 |
| 接入与生命周期 | `X-Billing-Account` 账务上下文策略、权限等级（Store 封顶 `read_only`）、更新、停跑与六动作退出边界 | 明确操作影响面与 `#WO-*` 共享依赖锁，不默认扩权或误删共享资源 |
| 用例与证据 | 正反黄金样例、异常注入、冻结被测版本/环境（`D-76`）；制作自测与独立复验分离记录 | 可重放复核，不以 UI 截图、Mock 或口头确认代替实跑证据 |
| 支持与责任 | 未知态查询/人工接续通道、四项签认责任（`D-77`）、未结义务承接与退役安排 | 失败、超时未知与退出后仍有明确责任主体与对账路径 |

### 1.3 “已通过 Sage 接入验收”的声明条件

必须在 `D-76` 冻结版本的实际 Sage 测试构建与受控 Store 测试环境中，闭环验证正向挂载/调用、权限与账务上下文拒绝（`400 ACCOUNT_CONTEXT_REQUIRED` / `403 ACCOUNT_MISMATCH`）、异常接续及适用退出动作。契约 JSON Schema 校验通过仅证明静态形状合规；人工回填仅证明人工交接路径（须标明操作者与来源），严禁冒充自动接入回执。技术接入通过、专业交付合格、正式上架发布与企业经营结果达标（`OutcomeReviewRecord`）四本账严格分立，任何一项通过不自动推导其余三项成立。

---

<a id="type-minimum-standard"></a>
## 2. 六类基础资产 + 两类组合层包体与挂载契约

> **决策依据**：[D-12 E89～E94](../architecture/sage-decisions-native-agenticos-stable.md#e89-e94-source)、[D-57](../architecture/sage-decisions-native-agenticos-stable.md#d-57)、[D-85](../architecture/sage-decisions-native-agenticos-stable.md#d-85) 与 [D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86)。

### 2.1 工作流（`workflow`，E89）

- **包体与交付契约**：版本化 Playbook DAG 定义、严格输入/产物 Schema、步骤依赖与超时策略、执行权威方（远端 `StoreRun` 或本地编排引擎）、原状态映射表与停止条件；语义接口标识如 `mcp-review-v1`、`mcp-sentiment-v1`。
- **双轨挂载与状态解耦**：
  - 桌面挂载归口为 **`工作流`**；当用户在接入计划显式勾选自动化槽位（`automation_slot=true`）时，同步在 **`自动化`** 桶生成引用条目，但默认强制锁死 `enabled: false`，且受 `partial_blocked` 联动硬锁约束。
  - **`declared_supply_state` 与 `runtime_gate_state` 严格解耦**：例如 Store 生产目录中 8 条工作流在商业数值冻结前静态声明为 `preparing`，绝不因桌面挂载器代码就绪而写成生产已放量；运行前必须实时过 `GATE-RUN-7D`。
- **`D08-08` 停跑与释额双事实分核**：用户触发取消/急停时，**「运行停止状态（`run_stop_state`）」**与**「预留额度释放/结算状态（`quota_settlement_state`）」**必须作为两条独立不可变事件分别核验对账——取消请求仅阻止尚未派发的后续步骤，不自动承诺外部已发动作撤回或冻结 Credits 即时无条件退回。
- **验收与反例（`W01～W03`）**：验证正常交付、缺必需输入阻断派发、同幂等键不重跑、断连重连查同一 `R[0-9A-Z]{9}` 运行单、事项绑定遵守「不重跑、零加价、独立接收人确认（`INDEPENDENT_RECIPIENT_REQUIRED`）」。拒绝「按钮显示已取消后台仍派发」「超时换运行 ID 静默重跑」「工单完成直接判定事项经营达标」。

### 2.2 专业工作台（`workbench`，E90）

- **包体与交付契约**：桌面内嵌视图或受控 Web 专业工作台入口清单（归口 **`专家`**，语义接口标识如 `desktop-wb-v1`、`mcp-voc-insight-v1`）、上下文参数 Schema、受控 HTTPS 源白名单（`assertControlledStoreOrigin`，拒绝把 Logto 资源指示器域名当工作台源）与版本化产物引用协议。
- **零凭据 Claim-Check 深跳转（不扩权）**：Sage 唤起或内嵌工作台时，仅传递脱敏事项短码（`matter_ref` 匹配 `^#?([A-Z]{1,4}-\d{1,6})$`）、计划编码或一次性短效票据；严禁在 URL query、前端存储或跨端载荷中夹带明文 Bearer Token、对称签名密钥或超出 `read_only` 的隐式写权限。
- **`D07` 独立复核台账挂钩**：工作台回传的分析草案、页面改版建议或证据包必须进入收件/事项复核流，由独立于生成者与绑定发起人的有权角色完成 `D07` 独立复核签认后方可转入执行阶段；人工导入产物必须显式打标 `manual_handoff`，不得伪造自动工作台回执。
- **验收与反例（`WB01～WB03`）**：验证跨租户/跨账户访问拒绝（`403 ACCOUNT_MISMATCH`）、重复通知幂等去重、断连恢复对账同一产物版本、撤权后历史快照只读留痕但阻断新拉取。拒绝「打开网页即算接入验收通过」「通知到达自动跳过独立复核」。

### 2.3 技能包（`skill`，E91）

- **包体结构与 Frontmatter 规范**：标准目录结构包含 `SKILL.md`（必含 YAML Frontmatter：`name`、`version`、`description`、`applicable_scopes`、`required_knowledge_tiers`、`required_calculators`、`permission_ceiling: read_only`）及可选受控脚本清单；语义接口标识如 `skill-cv-v1`，桌面归口 **`扩展`**（供专家职责槽按任务装配，不自动污染全局专家提示词）。
- **`M0 → M4` 五级净室晋级硬门禁**：
  - `M0` 文献/外部候选方法卡（如 `paper_to_skills` 原始卡片，仅作参考，禁直接上架或绑定职责槽）；
  - `M1` 净室规格重写与计算剥离（严守 `D-63 / D-78` 零 `BOS / SRC-015` 代码或私有标识符拷入，剥离全部数值心算逻辑）；
  - `M2` 合成夹具离线盲测（通过 `/internal/store-official/` 五道硬门与正反例盲测，写入云端 `0002` 供给准入台账）；
  - `M3` 企业受控影子对照与 `D07` 独立复核（在企业特定 `OperatingScope` 下连续影子跑且硬门 100%）；
  - `M4` 获准职责槽 SOP（正式写入企业控制面 `D-60 CompetencyEvidence`，绑定具体 `DutySlot` 与方法版本）。
- **确定性核算器强制工具绑定契约**：凡技能涉及 **① 毛利与保本 ROAS、② 头程材积重与阶梯运费、③ 平台 Listing 硬性合规尺寸/阈值、④ 1688 阶梯采购报价** 四类计算，必须在 Frontmatter 与执行链中强制调用符合 [sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json) 的确定性核算器工具（显式币种/单位、十进制精确字符串或最小货币整数、缺输入返回 `INDETERMINATE_MISSING_INPUT`），**严禁由 LLM 自由生成估算数字**。
- **本地原子挂载规范**：桌面端必须先在临时隔离目录校验包摘要、净室清单与脚本权限边界，校验全过后再原子落盘至 `$SAGE_ROOT/harness/skills/<skill_id>/SKILL.md`（在途运行继续锁定启动时的方法版本快照，不被热更新静默替换）。
- **验收与反例（`SK01～SK02`）**：验证声明任务交付、缺必需输入诚实返回 `INDETERMINATE_MISSING_INPUT`、脚本越界读写文件或外联网络被拒、在途版本隔离。拒绝「模型编造毛利数字」「`M0` 候选卡未经 `M1→M2` 直接上架」「Skill 单测通过被汇报为专家 `M4` 胜任」。

### 2.4 正式知识库（`knowledge_base`，E92）

- **`.sagepack` 归档与 Ed25519 验真契约**：离线分发知识包采用 `.sagepack` 只读归档格式（语义接口 `sage-pack-v1`，桌面归口 **`知识中心`**），包内必含 `manifest.json`（包 ID、语义版本、条目 Merkle/SHA-256 清单、来源等级、适用市场/渠道、生效日与半衰期 `half_life_days` / `expires_at`）及离线 **Ed25519 签名信封**；桌面挂载前验签失败或哈希不匹配立即拒绝并报 `integrity-failed`。
- **六层 `ownershipScope` 治理隔离**：严格执行六层归属作用域——`personal`（Store 简写别名 `my`）、`org`、`business_domain`（别名 `domain`）、`business_scenario`（别名 `scenario`）、`company`、`sage_pack`。其中 `sage_pack` 官方规则包强制只读（任何写/改范围请求返回 `403 knowledge-sage-pack-read-only`）；跨作用域检索必须通过当前成员六层权限校验（否则拒 `403 knowledge-scope-denied`），且禁止将 `usageProtocol` 伪装为查询过滤条件（`400 knowledge-usage-protocol-not-a-filter`）。
- **`K0–K8` 来源等级与半衰期冻结/失效规则**：每条知识切片必须标注 `K0–K8` 准入分层（平台官方明文法规/费率表至内部待验经验候选不得混同）与时效窗口；到达半衰期或法规失效日后自动降级为 `stale_requires_reverification`，阻塞将其作为高风险合规/税率放行的唯一依据。
- **验收与反例（`KB01～KB04`）**：验证条目级版本溯源、跨市场规则外推阻断（如禁止拿美国站规则放行德国站 EPR 合规）、超期知识自动告警阻断、撤权后缓存即时失效。

### 2.5 扩展包（`extension_package`，E93）

- **插件/规则扩展包五契约**：每份扩展包（语义接口如 `ext-rubric-v1`、`cordis-v1`，桌面归口 **`扩展`**）必须完整交付：① 原 `manifest` 与包体 SHA-256 完整性契约；② 宿主版本兼容区间契约（`sage_host_semver_range`）；③ 显式贡献点契约（审查规则集、导出格式器、面板扩展点，禁未声明全局 Hook）；④ 最小权限沙箱契约（禁绕过主进程 IPC 防火墙或开启第三方遥测）；⑤ 安装/启停/卸载可逆边界契约。
- **需重启生效诚实返回 `pending` 硬规**：当扩展包仅完成文件落盘（`staged`）而宿主进程尚需重启、插件运行时重载或管理员二次启用方可真正激活贡献点时，`AccessReceipt` 分项回执**必须诚实上报 `state: "pending"`（附 `reason_code: "HOST_RESTART_REQUIRED"`）**，严禁在贡献点未实际生效前谎报 `succeeded`！若该扩展包为方案必选组件（`all`），整单聚合态同步保持 `partial_blocked` 直至重启复验通过。
- **验收与反例（`XP01～XP03`）**：验证宿主版本不兼容拒装、停用后贡献点立即失效、重启恢复后重核版本与权限、卸载不误删业务账本及共享组件。

### 2.6 连接与工具服务（`tool_service`，E94）

- **MCP / REST 连接器描述符契约**：声明传输形态（MCP stdio/streamable-HTTP 或受控 REST 端点，语义接口如 `svc-collector-v1`、`mcp-v1`，桌面归口 **`扩展`**）、认证绑定引用（仅保存 TokenVault 安全句柄，零明文密钥入计划或日志）、逐工具 I/O Schema、超时与权威对账查询入口。MCP 是工具接口协议属性，绝不单列为第七类资产。
- **`Idempotency-Key` 幂等与默认 `L0–L1` 封顶护栏**：
  - 凡具备外部状态变更或计费预留副作用的调用，必须强制携带稳定 `Idempotency-Key`（冲突返回 `409 IDEMPOTENCY_CONFLICT`），超时返回 `unknown` 时必须走原操作对账通道（`operation-reconcile-required`），严禁换幂等键盲目重发。
  - 通过 Store `AccessPlan` 下发的连接与工具服务权限上限硬性封顶为 **`read_only`（对应行动等级 `L0–L1` 只读采集/草稿建议）**；任何请求高危外部写权限（`L2/L3`）的计划在签发端即拒 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`。企业后续若在本地升级特定动作至 `L2` 窄边界执行，必须走企业控制面独立授权与 `D-60` 胜任力门禁。
- **`D08-01` 授权即时撤权**：管理员执行 `connector_revoke` 或吊销凭据后，撤权事件即时传播至连接池与运行态七维灯（`GATE-RUN-7D.authorized = false`），在途未派发步骤立即拦停，已派发未知步骤转人工对账，绝不为“平滑过渡”延长已撤销凭据的存活期。
- **验收与反例（`TS01～TS03`）**：验证多店铺同名连接实例严格租户隔离、工具注解 `readOnlyHint` 不替代服务端真权限校验、重复请求零双写、撤权后毫秒级阻断后续调用。

### 2.7 组合层方案（`expert_template` & `industry_bundle`，D-57 / D-85 / D-86 #21）

- **不可变标准席位主键硬约束（`D-73 / D-86 #10`）**：专家模板与行业能力整包在 `SchemeRelease`、[capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json)、[seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json) 及 `AccessPlan` 中绑定专家席位时，**必须使用不可变标准席位 ID**（管理席 `MGT-001..003`、专业席 `AGT-001..050`，强制校验正则 `^(MGT-00[1-3]|AGT-0(0[1-9]|[1-4][0-9]|50))$`）。严禁将随静态数组顺序漂移的 `specialist-seat-01..50` 作为跨仓新契约主键（`seat-bindings.v1.json` 中 `store_seat_ref` 仅作 Store 静态目录迁移前的内部弃用桥接字段，且严禁向卖家公开视图暴露）。
- **三大首发冷启动行业能力包权威阵容锁定（`D-86 #21`）**：
  1. **包 1｜存量 GMV 增长包（投×价×库联动，`BVS-01 + BVS-03`）**：核心必选 **5 席（`all`）**＝`AGT-021` 北辰、`AGT-023` 自航、`AGT-026` 衡价、`AGT-016` 知量、`AGT-005` 守衡；阶段二可选扩展（`optional`）＝`AGT-032` 点火、`AGT-041` 守金、`AGT-045` 同尺（`MGT-001/002` 只读聚合）。
  2. **包 2｜新品上市商业验证包（`BVS-02`）**：核心必选 **5 席（`all`）**＝`AGT-006` 听澜、`AGT-007` 望野、`AGT-008` 拓新、`AGT-009` 定形、`AGT-005` 守衡；阶段二可选扩展（`optional`）＝`AGT-041` 守金、`AGT-044` 安界。
  3. **包 3｜新市场合规进入包（`BVS-04`）**：核心必选 **6 席（`all`）**＝`AGT-024` 拓域、`AGT-028` 译境、`AGT-019` 通途、`AGT-027` 守店、`AGT-044` 安界、`AGT-005` 守衡；阶段二可选扩展（`optional`）＝`AGT-007` 望野、`AGT-042` 合账、`AGT-043` 律衡、`AGT-040` 清账（`MGT-003` 只读监督）。
- **`CON-01` 禁跨层混算与 `D04-05` 卖家脱敏红线**：组合层方案的验收必须展开为其引用的底层六类资产组合覆盖表（第 3.1 节），禁止把 1 个专家模板与 1 个原子工作流相加统计“资产总数”；面向卖家公开页面与公开 API 响应必须按 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 服务端物理剥离 `AGT-\d+`、`MGT-\d+`、`DUTY-`、`D01..D10`、`WP-` 等全部内部标识符，仅展示标准业务岗位名与 10 类经营问题分类。

---

<a id="standard-closure"></a>
## 3. 组合覆盖、准入退出硬门、责任与参数

> **决策依据**：[D-12 E95～E98](../architecture/sage-decisions-native-agenticos-stable.md#e95-e98-source)、[D-63](../architecture/sage-decisions-native-agenticos-stable.md#d-63)、[D-64](../architecture/sage-decisions-native-agenticos-stable.md#d-64)、[D-65](../architecture/sage-decisions-native-agenticos-stable.md#d-65)、[D-77](../architecture/sage-decisions-native-agenticos-stable.md#d-77)、[D-78](../architecture/sage-decisions-native-agenticos-stable.md#d-78)。

### 3.1 方案组合覆盖（E95）

每个组合方案发布（`SchemeRelease`）必须提供组合覆盖表，只承诺被实测证据覆盖的组件版本集合、Sage 构建版本、运行环境、`OperatingScope` 范围及必选依赖闭包（`dependencies.all`），严禁以单项组件各自通过推导组合方案自动通过：

- **被检组合快照**：方案与修订号、全部组件/接口引用与锁定版本、宿主版本、适用范围及必选/可选依赖分层。
- **部分失败锁定**：任一必选（`all`）组件未达 `succeeded` 时，允许通过 `retain_safe_components=true` 保留无副作用的已就绪安全组件避免重复下载配置，但整方案必须锁定 `partial_blocked`，禁止临时将必选依赖降级为可选以强行解锁自动运行。

### 3.2 专业交付判据（E96）

**开发前提出、正式验收前冻结。** 由能力制作方提出、对应专业域责任方确认并在正式验收前锁定版本，严禁验收时用“输出流畅”或 LLM 自评高分替代。安全、租户隔离、净室合规、确定性核算绑定与缺依据弃权属于**一票否决硬门（要求 100%）**，不得由其他功能项得分抵消；`D-60` 职责槽 fixture 的功能项 `≥80%` 门槛不外推为六类基础资产的通用固定百分比。

### 3.3 四项签认责任与利益冲突回避（E97 / D-77）

| 责任角色 | 法定核验与签认边界 | 利益冲突硬禁令 |
|---|---|---|
| **能力制作与维护方**（如周健） | 交付原契约、净室声明、专业交付自测、故障查询接续与退役维护 | **严禁自签**本人/本会话受检工作的独立验收结论 |
| **Sage 接入责任方** | 桌面宿主挂载适配、`GATE-RUN-7D` 核验、5 类归口落点与 `AccessReceipt` 真实上报 | 不得替云端远端服务凭空签发运行成功 |
| **独立验收方**（如李梁） | 跨端实跑复验、专业判据核对、组合覆盖核查、负例阻断验证与无利益冲突声明 | 不得与同版本制作/接入为同一人或同一 AI 会话，不采信纯自测报告 |
| **发布责任方**（企业方/用户） | 批准所声明适用范围、版本锁、商业/合规限制与正式发布放行 | 不得豁免未清零的安全、隔离、净室或 `D-67` 逾期未补签缺陷 |

签认账本必填字段：`role`、`signer`、`authority_basis`、`subject_sha256`、`scope`、`signed_at`、`conflict_declaration`、`evidence_refs`。

### 3.4 参数管理、账务上下文与失效闭合规则（E98 / D-70 / D-86 #24）

1. **账务上下文双策略失败闭合**：按 [sage-desktop-bearer-v1.schema.json](../contracts/sage-desktop-bearer-v1.schema.json) 严格区分「账户枚举引导请求（如 `GET /api/desktop/store/accounts`，允许无 `X-Billing-Account` 发现名下可用个人/组织主体）」与「绑定计费/治理主体的业务请求（缺失或未确认 `X-Billing-Account` 必须失败闭合返回 `400 ACCOUNT_CONTEXT_REQUIRED`，跨主体越权返回 `403 ACCOUNT_MISMATCH`，首登静默建档触发防滥用配额限流返回 `429 PROVISIONING_RATE_LIMITED`，严禁静默回退个人账户执行组织写操作）」。
2. **时效与未知态铁律**：容量、确认有效期、查询/停止超时、幂等键保留期、知识半衰期缺失时阻塞依赖该参数的操作；超时到达严禁把 `unknown` 推演为 `succeeded` 或 `failed`；幂等记录过期不授予自动重跑外部副作用的许可。

<a id="store-official-five-gates"></a>
### 3.5 `/internal/store-official/` 三权分离与五道清洗准入硬门

所有进入 Sage Store 官方供给目录（晋升至 `M2` 并写入 `0002` 供给准入台账）的六类资产与组合方案，必须在物理隔离的内部供给评审台 `/internal/store-official/`（公开匿名路由恒无入口、跨面访问固定 `404`）完成**三权分离签认（`producer != verifier != publisher`）**并通过以下**五道刚性清洗硬门**：

| 硬门序号 | 硬门名称 | 强制拦截判据（任一不满足即 `rejected` 或退回补证） |
|---|---|---|
| **Gate 1** | **许可证与 Clean-Room 净室硬门** | 核验上游开源/商业许可证兼容性；执行静态标识符与谱系扫描，**严禁任何 `BOS / SRC-015`（红灯仓）代码、Schema、提示词或特有标识符进入包体**（`D-63 / D-78`）。 |
| **Gate 2** | **品牌隐私与 `D04-05` 标识符剥离硬门** | 剥离一切客户私有品牌词、店铺凭据、本机宿主绝对路径、真实商品 ASIN（`\bB0[A-Z0-9]{8}\b`）；卖家可见文案 100% 通过 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 正则扫描。 |
| **Gate 3** | **`D-64` 合成夹具盲测与证据上限硬门** | 全部准入测试仅使用合成租户与脱敏/合成数据集（费用上限 `0`）；明确锁定云端准入证据上限为 **`M2`（供给就绪 / 合成 L2 离线验证）**，严禁宣传为“已获企业生产验证”。 |
| **Gate 4** | **独立复验与确定性工具核验硬门** | 独立验证人复跑正向、缺依据弃权与越权拒绝夹具；核验涉及四类跨境财务/运费/合规/采购计算的资产已 100% 绑定确定性核算器契约而非 LLM 裸算。 |
| **Gate 5** | **三向终裁与不可变台账落库硬门** | 发布批准人基于前四门证据作出 `approved | conditional | rejected` 三向终裁，连同包体 `subject_sha256` 写入不可变供给准入台账后方可开放目录可见或生成 `AccessPlan`。 |

<a id="exit-matrix-and-wo-lock"></a>
### 3.6 `D-65 / D08` 六动作不可合一退出矩阵与 `#WO-*` 跨工单共享依赖保护锁

严禁将“关闭/移除能力”做成单一黑盒按钮。宿主与控制面必须将以下 **6 类退出与回收动作**物理拆解、独立确认、独立留痕，并强制执行 **`#WO-*` 跨工单/跨方案共享依赖引用计数保护锁**：

| 退出动作 | 动作代码 | 精确作用范围 | 在途事项与 `#WO-*` 共享依赖锁保护规则 |
|---|---|---|---|
| **1. 停用能力** | `disable_capability` | 将宿主挂载项置为 `enabled: false`（含暂停自动化触发器），保留本地包、配置与历史关联 | 阻止新 `#WO-*` 工单派发；已在途工单按 `D08-08` 提示人工接续或受控取消，不破坏共享组件 |
| **2. 解除方案/槽位绑定** | `unbind_assignment` | 解除当前专家职责槽、工作区或事项对该资产的装配引用 | 若其他职责槽、方案或活跃 `#WO-*` 工单仍持有引用，**底层已挂载资产保持就绪，严禁连带停用** |
| **3. 撤销外部连接授权** | `revoke_authorization` | 吊销 TokenVault 凭据或连接器授权（`D08-01`），`GATE-RUN-7D.authorized` 立即置假 | **即时生效（零宽限期）**；所有依赖该连接实例的在途 `#WO-*` 工单立即拦停并列出影响清单（`connector-impact`），历史审计只读保留 |
| **4. 卸载本地资产包** | `uninstall_local_package` | 移除 `$SAGE_ROOT` 下特定版本的技能包、`.sagepack` 归档或扩展包文件 | **强制检查 `#WO-*` 与多方案引用计数锁**：凡任一未结案 `#WO-*` 工单、观察期事项或其他已启用方案仍在引用该包版本，**硬性拒绝物理删除**（仅允许先执行 `unbind_assignment`） |
| **5. 释放权益/退订方案** | `release_entitlement` | 在账务/控制面终止订阅或释放未消费预留 Credits（`D08-08` 账务侧事实） | 与运行停跑分账核对：已消费或存在申诉争议（`APPEAL_OPEN`）的运行单冻结对账，不因退订抹除账务流水 |
| **6. 归档或清理本地数据** | `archive_or_purge_data` | 按企业保留期策略导出归档或清理派生产物缓存 | **严禁默认级联删除**：卸载扩展/技能或退订方案绝不自动删除 `BusinessMatter` 事件账本、已签认交付产物或共享知识库 |

---

<a id="handover-checklist"></a>
## 4. 开发交付与验收登记清单

本清单作为六类基础资产与组合方案准入交付的标准登记入口；所有机器契约字段以 `docs/contracts/` JSON Schema 为唯一权威校验源，表格登记不代替实跑证据。

### 4.1 每项能力准入必查六联单

1. **资产与净室声明**：资产唯一 `slug`、语义版本、六类 `asset_type`、SPDX/商业许可、净室无 `BOS/SRC-015` 扫描记录、`D04-05` 卖家脱敏扫描记录。
2. **Sage 挂载与接口适配**：桌面 5 类归口桶（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`）、可挂载 `engine_interface_version`、`artifact_delivery` 描述符、宿主最低版本要求、`GATE-ADM-7D` 与 `GATE-RUN-7D` 逐维核验映射。
3. **输入、交付与确定性边界**：输入/输出 Schema、四类核心计算对应的确定性核算器绑定版本（如适用）、缺依据返回 `INDETERMINATE_MISSING_INPUT` 的弃权边界、最大权限等级（Store 固定 `read_only`）。
4. **生命周期与退出锁**：`AccessPlan / AccessReceipt` 四态回执映射（需重启时诚实报 `pending`）、`D08-08` 停跑与释额双事实通道、第 3.6 节六动作退出支持度及 `#WO-*` 共享依赖锁核验。
5. **回放与场景覆盖**：对应 `W / WB / SK / KB / XP / TS` 场景 ID、`RG-01～RG-07` 端到端回放事件流覆盖（见 [sage-matter-event-replay-v1.schema.json](../contracts/sage-matter-event-replay-v1.schema.json)）、冻结被测版本（`D-76`）与正反黄金夹具。
6. **四方签认与未结缺口**：`D-77` 四项责任具名签认、无利益冲突声明、已知 `explicit_gap` 披露及 `UD-29 / VAL-01..04` 商业冻结口径（`FROZEN (2026-12-19 · purchase-2026-12)`）与单店经营收益边界说明。

### 4.2 实际测试实例登记模板

- **被测冻结对象**：场景 ID（如 `W01` / `SK02` / `RG-03`）、资产 `slug@pinned_version`、Sage 测试构建 commit、Store 测试环境 commit、`OperatingScope` 六维元组快照哈希。
- **前置与门禁快照**：`X-Billing-Account` 租户主体、`GATE-ADM-7D` 准入凭证引用、挂载后 `GATE-RUN-7D` 七维初始布尔值、确定性核算器 `formula_version`。
- **正反注入用例**：标准正向输入；注入的缺依据、越权、幂等重放、断连未知、即时撤权或 `#WO-*` 共享占用负例；预期拒绝码与零副作用断言。
- **权威实测证据**：请求/运行单号、本地 SQLite 事件流 `stream_digest`、云端 `AccessReceipt` / `StoreRun` 回执摘要、独立验收人复跑日志。
- **分层复验结论**：区分「静态契约 `PASS`」「桌面技术挂载 `PASS`」「专业判据盲测 `PASS`（`M2`）」与「企业经营结果复核（`M3/M4`，待企业真实或影子窗口判定）」，未知不补成功。
