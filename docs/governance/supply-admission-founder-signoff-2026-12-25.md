---
title: Sage 供给准入与月底封版创始人书面签认记录（2026-12-25）
doc_type: governance
module: sage-native-soul
topic: supply-admission-founder-signoff
status: stable
created: 2026-12-25
updated: 2026-12-29
owner: self
source: human+ai
---

# Sage 供给准入与月底封版创始人书面签认记录（2026-12-25）

> **宪法地位与诚实边界**：本文件为 `2026-12-25` 创始人面向 `Sage-Native-soul` 治理层签发的正式书面裁定存档，承接 [供给层 → Store V2 全链路整合审计](../integration/supply-to-store-integration-audit-2026-12-25.md) 与 [月底发版 MVP 6+2 施工档案](../integration/mvp-store-workflows-assembly-dossier-2026-12-25.md) 中全部需创始人拍板的硬阻塞项，严格遵循 [CONSTITUTION.md](../../CONSTITUTION.md)、[106 项标准术语](../../CONTEXT.md) 及 `D-01`～`D-88` 权威裁决（[D-87](../decisions/D-87-constitution-unification.md)、[D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)），不新增超出 `D-88` 的决策编号，不改动 [docs/contracts/](../contracts/README.md) 44 份 `Contract Epoch 1.4` 受锁文件（[contracts-pin.json](../contracts/contracts-pin.json) SHA-256 保持 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c` 零字节变动）。本签认仅固化治理裁定、实名归属、正式定价与分波放行边界，**绝不**将治理签认折算为生产账号已开通、工作流已激活或外部写穿透已解封。

### 签认元信息与受控同步索引

| 元信息字段 | 权威锁定值 |
| :--- | :--- |
| **签认日期与批次** | `2026-12-25` · Wave D 供给准入与月底封版治理签认 |
| **签认主体与权限依据** | 创始人（`person:founder-soul-maintainer`）· 依据 `D-64`、`D-77`、`D-81`、`D-86`、`D-87.4`、`UD-29` |
| **契约锁基线** | `Contract Epoch 1.4`（`44/44 pinned`，受锁目录零字节改动） |
| **同步回写本仓文件** | [raci-roster.yaml](raci-roster.yaml) · [sage-dev-10-platform-ledger-stable.md](../workflows/sage-dev-10-platform-ledger-stable.md) · `scripts/gates/gate8_semantic.py` |
| **诚实边界底线** | 3 个生产 `is_staff` 账号待 Wave E 切流前开通；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 恒保持 `False` 至 Wave 4 |

---

## §1 `S-Q4` 实名登记、三权五门分离与生产 `is_staff` 诚实边界

<a id="sq4-realname-sod"></a>

依据 `D-64`、`D-77`、`D-86 #13` 与 `D-87.4`，创始人于 `2026-12-25` 正式实名签认三仓接口主责与 Store `/internal/store-official/` 三权五门审核席位，并同步回写 [raci-roster.yaml](raci-roster.yaml) 与 [DEV-10 平台运营与合规底座台账](../workflows/sage-dev-10-platform-ledger-stable.md)。

### 1.1 三仓接口主责与独立验收分离锁定表

| 治理席位 / 标识 | 归属仓库与职责范围 | 实名锁定自然人（`person_id`） | 分离不变量与生效状态 |
| :--- | :--- | :--- | :--- |
| `repo_dris.soul` | `zjgulai/Sage-Native-soul`（宪法、决策总册与 44 份机器契约真源） | 创始人 / 灵魂仓维护人（`person:founder-soul-maintainer`） | 归属 `interface_owners`，与独立验收人零交集 |
| `repo_dris.sanbao` | `zjgulai/Sanbao`（桌面经营主场制作与跨端挂载集成主责） | **周健（Jian Zhou）**（`person:zhou-jian`） | 归属 `interface_owners`，与独立验收人零交集 |
| `repo_dris.sage_store` / `P-15` Store 侧 DRI | `zjgulai/Sage-2.0`（Store 平台接口主责与 `DEV-10 P-15` 跨仓 RACI） | **周健（Jian Zhou）**（`person:zhou-jian`） | `2026-12-25` 创始人书面锁定；严守 `D-87.4`，与 `person:li-liang` 互斥 |
| `independent_verifiers` | 全三仓独立验收（`D-67`、`D-76`、`D-78`、三权复核） | **李梁**（`person:li-liang`） | 严禁同班列车兼任任一被测仓制作主责、契约修改人或 Store 接口 owner |

- **集合分离硬断言**：`interface_owners = {"person:founder-soul-maintainer", "person:zhou-jian"}`，`independent_verifiers = {"person:li-liang"}`，交集严格为空集（`interface_owners ∩ independent_verifiers == ∅`），持续由 `scripts/check-governance-ledger.py` 与 `GATE_8.4` 机检守护。
- **故障注入探针同步**：因移除历史占位符 `person:store-backend-lead`，同步校准 `scripts/gates/gate8_semantic.py` 中 `FAULT_8_RACI_SEPARATION_CONFLICT` 探针，直接在 `interface_owners:` 下注入 `person:li-liang`，确保 `[8.4]` 分离冲突拦截语义零退化。

### 1.2 `/internal/store-official/` 三权五门实名槽位与诚实开通边界

| 三权槽位（DB 字段） | 槽位职责（`role`） | 实名锁定自然人（`person_id`） | 实名签认态 | 生产库 `is_active & is_staff` 账号实态 |
| :--- | :--- | :--- | :---: | :---: |
| `submitted_by` | `capability_producer_staff`（供给提报人） | **职音**（`person:zhi-yin`） | `SIGNED (2026-12-25)` | `PENDING_PRE_CUTOVER_PROVISIONING` |
| `verified_by` | `independent_verifier_staff`（独立复核人） | **李梁**（`person:li-liang`） | `SIGNED (2026-12-25)` | `PENDING_PRE_CUTOVER_PROVISIONING` |
| `decided_by` | `release_authority_staff`（终裁发布人） | **周健**（`person:zhou-jian`） | `SIGNED (2026-12-25)` | `PENDING_PRE_CUTOVER_PROVISIONING` |

- **三权互斥 DB 约束**：三槽分属三名互异自然人（`person:zhi-yin`、`person:li-liang`、`person:zhou-jian`），严格满足 `Sage-2.0` `StoreOfficialReviewRecord` 数据库约束 `submitted_by != verified_by`、`verified_by != decided_by`、`submitted_by != decided_by`。
- **绝对诚实边界（严禁伪造已开通）**：
  1. 实名归属已于 `2026-12-25` 完成创始人书面锁定，原 `person:store-backend-lead` 占位正式注销，`DEV-10 P-15` Store 侧实名 DRI 于 DDL `2026-12-25` 闭环。
  2. 上述 3 个生产 `is_active & is_staff` 数据库账号**尚未**在 `Sage-2.0` 生产环境完成开通与验真，当前状态明确冻结为 **`PENDING_PRE_CUTOVER_PROVISIONING`**（Wave E 切流前人工开通）。
  3. 在 3 个生产 `is_staff` 账号完成开通并通过只读核验前，[raci-roster.yaml](raci-roster.yaml) 保持 `human_input_blockers.blocked_on_human_input: true`；严禁任何脚本、台账或汇报将其谎报为已开通，亦严禁绕过 `/internal/store-official/` 直接改库点亮工作流。

### 1.3 Wave E 生产账号开通前置验真清单

在 Wave E 解除 `raci-roster.yaml` 中 `blocked_on_human_input: true` 前，运维与独立验收方须完成以下四步实盘核验（全程严禁输出或留存明文口令）：

1. **账号存在与权限核验**：在 `Sage-2.0` 生产库确认 `职音`、`李梁`、`周健` 对应 3 条独立用户记录均满足 `is_active=True` 且 `is_staff=True`，且主键互异。
2. **三权互斥负例核验**：在隔离环境或只读审计记录中确认同一用户尝试同时提交并复核/终裁时被 DB 双约束与服务端拦截为 `409 SEPARATION_OF_DUTIES_VIOLATION`。
3. **审计留痕核验**：确认 `/internal/store-official/` 每次 `reviews` / `verify` / `decide` 动作均写入不可变 `StoreWorkflowAudit` 与 `AuditEvent` 操作者 ID。
4. **回写解除阻断**：仅在以上三项取得一手验真回执后，方可将 [raci-roster.yaml](raci-roster.yaml) 中三槽 `prod_staff_account_status` 改为已开通态并评估解除 `blocked_on_human_input`。

---

## §2 月底 6+2 标准工作流正式 Credits 定价拍板

<a id="formal-credits-pricing"></a>

依据已冻结 `UD-29` 单位经济红线（`1 Credit <= ¥0.025`，`¥25.00 / 1,000 Credits`，`purchase-2026-12`）与 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) 首链映射，创始人于 `2026-12-25` 正式批准月底 6 条 `RUNNABLE` 标准工作流的 Credits 标价，并锁定其余 2+1 条工作流的延后/阻断策略：

### 2.1 Store 8+1 工作流正式 Credits 核定与状态动作总表

| 分级批次 | Store 编号 / Canonical Slug | Soul 绑定 ID 与能力 ID | 原占位价（`price_placeholder`） | 创始人正式核定 Credits | 对应可变成本红线（`<= ¥0.025/Credit`） | Wave E 价格标志位与状态动作 |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **MVP-P0（必选 · 1）** | `ST-007` / `voc-opportunity-insight` | `CB-FC-001`（`D04-06`） | `200`（`True`） | **`200` Credits** | `<= ¥5.00` / 次 | `PRICES[slug] = (200, False)`，过三权五门后可迁 `listed` |
| **MVP-P0（必选 · 2）** | `ST-006` / `user-sentiment-analysis` | `CB-FC-002`（`D02-01`） | `200`（`True`） | **`200` Credits** | `<= ¥5.00` / 次 | `PRICES[slug] = (200, False)`，过三权五门后可迁 `listed` |
| **MVP-P0（必选 · 3）** | `ST-003` / `data-collect` | `CB-FC-003`（`D06-11`） | `1`（`True`） | **`20` Credits** | `<= ¥0.50` / 次 | **由占位 `1` 正式调审为 `20`**，`PRICES[slug] = (20, False)` |
| **MVP-P1（辅助 · 4）** | `ST-008` / `voc-nps-estimation` | `CB-FC-004`（`D04-06`） | `150`（`True`） | **`150` Credits** | `<= ¥3.75` / 次 | `PRICES[slug] = (150, False)`，过三权五门后可迁 `listed` |
| **MVP-P1（辅助 · 5）** | `ST-001` / `content-review` | `CB-FC-005`（`D04-09`） | `10`（`True`） | **`10` Credits** | `<= ¥0.25` / 次 | `PRICES[slug] = (10, False)`，过三权五门后可迁 `listed` |
| **MVP-P1（辅助 · 6）** | `ST-004` / `ad-diagnosis` | `CB-FC-006`（`D04-12`） | `200`（`True`） | **`200` Credits** | `<= ¥5.00` / 次 | `PRICES[slug] = (200, False)`，过三权五门后可迁 `listed` |
| **Wave 2+ 延后（+1）** | `ST-002` / `storyboard` | 首链未绑（`declarative_preview`） | `300`（`True`） | **保持占位锁** | Wave 2+ 另行核定 | 锁定保持 `preparing` 与 `price_placeholder=True`，本月不激活 |
| **Wave 2+ 延后（+2）** | `ST-005` / `viral-remake` | 首链未绑（`declarative_preview`） | `300`（`True`） | **保持占位锁** | Wave 2+ 另行核定 | 锁定保持 `preparing` 与 `price_placeholder=True`，本月不激活 |
| **永久阻断（Gap）** | `ST-009` / `cross-site-pricing-retrospective` | 显式缺口（`gap-spec-v1`） | 不适用 | **永久禁签** | 不适用 | 维持永久 `explicit_gap`，严禁签入 `AccessPlan` |

### 2.2 计费硬锁与权限红线重申

1. **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 恒保持 `False`**：本签认仅解除 6 条 `RUNNABLE` 工作流的 `PRICE_PLACEHOLDER`（`409 GATE_PRICING_PLACEHOLDER_BLOCKED`）定价占位阻塞，以允许 Wave E 在三权五门通过后推进供给状态迁移；**工作流真钱计量实扣开关（`STORE_WORKFLOW_LIVE_CHARGE_ENABLED`）严格保持 `False` 直至 Wave 4**（待财税日终对账、FinOps 成本熔断与受控写门禁全量闭环后另行书面裁定解封）。
2. **与 `purchase-2026-12` 物理隔离**：已开售 SaaS 固定期限套餐与弹性点数包遵循 `UD-29`（`purchase-2026-12`，前台自助退款开关维持 `False`），与工作流执行实扣开关物理隔离、互不牵连。
3. **只读封顶不破**：全部 6 条工作流在 `AccessPlan` 中维持 `permission_tier: "read_only"` 与 `automation_slot: false`，外部电商/广告平台 `WR-L2`～`WR-L4` 写穿透全线保持关闭。
4. **跨仓修改归属**：`Sage-2.0:backend/store_catalog.py` 定价更新与 `store_v2_registry.py` 能力 ID 校准归属下游 `Sage-2.0` Wave E 施工分支，本仓不越界写入下游源码。

---

## §3 上游 `T01–T04` 裁定、4 项主源冲突收口与 10 候选包分波放行总表

<a id="upstream-t01-t04-and-m2-waves"></a>

### 3.1 上游供给 `T01–T04` 创始人书面裁定

| 裁定编号 | 涉及对象与核心问题 | 创始人书面裁定口径 | 强制执行与退出硬条件 |
| :---: | :--- | :--- | :--- |
| **`T01`** | `zjgulai/lightweight_ontology`（`D-M2-01` / `D-M2-02` 与 4 份净室规格） | **批准脱敏剥离后串行推进**：彻底剥离 47 行私有 diff、42 处内部路径与客户真值；生成 `ontokit-cleanroom-source-lock.json` | 必须严格按 **`04 → 02 → 01 → 03`** 串行复验，补齐 `D-78` 七字段、`INV-08` 双人拆离与 6/6 变异夹具，严禁逆序或带未脱敏原值入包 |
| **`T02`** | `lillian-maker/voc-workbench`（`D-M2-07` / `CB-V2-004`） | **批准零法务风险放行路径**：确认 `zjgulai` 为 MIT 授予主体并补齐 Apache 派生模块 SPDX/NOTICE；**硬剥离**无 LICENSE 外部词典 `ai_nlp_voc`（严禁导入） | 用 `DR-01～17` 合成夹具替代被剥离外部词典；仅暴露 9 项只读 `VOC_CAPABILITIES`，严禁挂载写操作；经 `D04-05` 零命中复扫后推进 `D-M2-07` |
| **`T03`** | 4 项跨仓重复提案主源冲突（`D08-05`、`D08-06`、`D02-03`、`D08-11`） | **一次性锁死唯一主源**：云端账本与 Outbox 归 `Sage-2.0@b78992c`，入站去重归 `Sanbao`，首链上传通道锁死 `CB-FC-007`（详见 §3.2） | 取消多候选并存歧义；非主源候选项仅作镜像或延至 Wave 2+，严禁写型 Admin GraphQL 混入首链 |
| **`T04`** | `zjgulai/Flowise`（`D-M2-08`） | **严格限定 Apache-2.0 zone 并正式延后至 Wave 2+**：硬排除全部 74 个 Commercial License 文件，固定精确 commit | **移出本月月底发版关键路径**；Wave 2+ 启用前须完成 Apache-2.0 白名单扫描、`read_only` 封顶与独立复验 |

- **`T01` 串行复验执行阶梯（`04 → 02 → 01 → 03`，禁逆序跳步）**：
  1. **Step 1（`cleanroom-04` SOP 与发版列车）**：重建 `ontokit-cleanroom-source-lock.json` 并补锁遗漏文件 `lightweight-ontology-sop-v4.md`、`sage-native-soul-integration-adr.md`，完成 `D-78` 七字段与独立验收书面签认。
  2. **Step 2（`cleanroom-02` fail-closed 契约运行时）**：冻结三分支与 `sage-error-codes-v1.json` 错误码映射、绑定 `engine_interface_version` 与 `formula_version`，在合成夹具上跑通缺输入返 `INDETERMINATE_MISSING_INPUT`。
  3. **Step 3（`cleanroom-01` 零共享复核核）**：强制落实 `INV-08` 构造期双人拆分（禁与 `02` 同主体构建），源锁补锁 `contracts.py`、`test_zero_shared_logic.py`，并将变异夹具由 4/6 补齐至 **6/6** 100% 截获。
  4. **Step 4（`cleanroom-03` 卖家脱敏门禁）**：将 `StoreGate4Proof` 6 字段对齐 `0002` 评审模型与 24 条 `D04-05` 规则，全量实跑 `0` 内部标识泄漏并完成独立签认。
- **`T02` `voc-workbench`（`D-M2-07`）零法务风险收口要点**：确认 `zjgulai` 为 MIT 许可授予方、补齐全部 Apache 派生组件 SPDX/NOTICE 声明、彻底移除且永不导入无 LICENSE 外部词典 `ai_nlp_voc`、以 `DR-01～17` 合成数据夹具完成 `desktop-wb-v1` 回归与 `D04-05` 脱敏复扫。

### 3.2 四项主源冲突终局裁定表（`T03` 闭环）

| 能力 ID | 冲突焦点（原多候选分歧） | 创始人终局锁死唯一主源 | 非主源角色与硬禁止边界 |
| :---: | :--- | :--- | :--- |
| **`D08-05`** | 预留与扣减账本（原 8 套候选并存） | **云端 `Sage-2.0@b78992c`**（`commerce` 账本模块） | `Sanbao` 本地账本**仅作治理回执镜像**，不得作为权威扣减真源 |
| **`D08-06`** | 作业运行派发与补偿（Outbox vs append-only ledger） | **云端 `Sage-2.0@b78992c`**（`StoreRun` Outbox 机制） | `Sanbao` 本地追加日志**仅作治理回执镜像**，不得并行发起未受控远端写 |
| **`D02-03`** | 入站信号幂等去重（多仓候选且 binding v1 无条目） | **`Sanbao`**（`control_plane` 入站去重内核） | `zjgulai/plugin_hub`（`D-M2-09`）不再竞争主源，延至 Wave 2+ 补锚点后再议 |
| **`D08-11`** | 首链受控数据通道（`CB-FC-007` vs `CB-FC-008`） | **主绑定严格锁死 `CB-FC-007`**（`web-direct-upload-channel@1.1.0`, `read_only`） | `CB-FC-008` 走独立只读注册（MVP 以 CSV 上传回落）；**严禁写型 Admin GraphQL 混入** |

### 3.3 L1 全部 10 个候选包（`D-M2-01`～`D-M2-10`）分波放行总表

以下 10 包完整覆盖 `repos-for-sageos` 全部 CONDITIONAL 候选包（**6 个 MVP Wave 1 优先包 + 4 个 Wave 2+ 延后包**），全部仍须经 [供给侧异构资产向 Store .sagepack 工业化装配规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md) 与 `/internal/store-official/` 三权五门方得进入 `M2` 供给台账：

| 候选包 ID | 上游源仓与资产类型 | 对接 Store / D-85 落点 | 分波裁定 | 放行前置条件或延后依据 |
| :---: | :--- | :--- | :---: | :--- |
| **`D-M2-01`** | `zjgulai/lightweight_ontology`（`tool_service`） | 平台 fail-closed 契约门与零共享复核内核 | **MVP Wave 1 优先** | 按 `T01` 剥离私有 diff/路径/真值，重建源锁并串行过 `04 → 02 → 01` |
| **`D-M2-02`** | `zjgulai/lightweight_ontology`（`extension_package`） | 卖家脱敏门禁与 `0002` 扩展校验（服务 `ST-001`） | **MVP Wave 1 优先** | 按 `T01` 脱敏放行并随 `cleanroom-03` 补齐 `StoreGate4Proof` 与 `D-78` 七字段 |
| **`D-M2-03`** | `zjgulai/Sanbao`（#21，`tool_service`） | 桌面只读连接器（服务 `CB-FC-008` 独立只读注册） | **MVP Wave 1 优先** | 遵循 `D08-11` 裁定，`read_only` 封顶、硬禁写型 Admin GraphQL 并过 `D-63` 三查 |
| **`D-M2-04`** | `zjgulai/Sanbao`（#30，`workflow`） | `CB-FC-002`（`ST-006 user-sentiment-analysis`, `D02-01`） | **MVP Wave 1 优先** | 按 `CB-FC-002` 输入输出形状适配，补 6 维 `StoreExecutionScope` 与 `D-63` 三查 |
| **`D-M2-06`** | `zjgulai/mas_router_method`（#20，`tool_service`） | `ST-003` / `ST-006` 信号双通道入站预检 | **MVP Wave 1 优先** | 剥离群消息与 PII，补受控只读端点与超时对账语义，遵循 `D02-03` 归口 `Sanbao` |
| **`D-M2-07`** | `lillian-maker/voc-workbench`（#2，`workbench`） | `CB-V2-004`（`voc-evidence-workbench`）+ `ST-007/008` | **MVP Wave 1 优先** | 按 `T02` 确认 `zjgulai` MIT 授予、补 SPDX/NOTICE、硬剥离 `ai_nlp_voc` 并以 `DR-01～17` 替代 |
| **`D-M2-05`** | `zjgulai/mas_router_method`（#14，`skill`） | 证伪门禁与评测套件（服务 `AGT-005` 复核） | **Wave 2+ 延后** | 非本月 6 条 `RUNNABLE` 首链激活阻塞项；待补齐 `SKILL.md` frontmatter 与 `M2` 合成夹具 |
| **`D-M2-08`** | `zjgulai/Flowise`（#9/#10，`tool_service` + `extension_package`） | 编排与连接器扩展候选 | **Wave 2+ 延后** | 按 `T04` 严格限 Apache-2.0 zone、硬排除 74 个商业许可文件并 pin commit，移出月底关键路径 |
| **`D-M2-09`** | `zjgulai/plugin_hub`（`tool_service`） | 幂等采集去重候选（`D02-03` 已锁归 `Sanbao`） | **Wave 2+ 延后** | 缺具名源码锚点与 C2 深读，且 `D02-03` 主源已按 `T03` 锁归 `Sanbao`，不阻塞本月发版 |
| **`D-M2-10`** | `zjgulai/Sage-2.0@a1357d51`（`workflow`） | `StoreRun` Outbox 与预留账本扩展候选 | **Wave 2+ 延后** | `D08-05/06` 主源已按 `T03` 锁归云端 `Sage-2.0@b78992c`，后续按 Wave 2 契约包化评估 |

---

## §4 治理时钟核验与 `2026-12-25` 死线门禁闭环摘要

<a id="governance-clock-verification"></a>

### 4.1 契约过渡时钟（`transition_deadlines`）四项全绿核验

核自唯一机器真源 [sage-compatibility-matrix-v1.json](../contracts/registries/sage-compatibility-matrix-v1.json)，当前全部 4 条 `active_transition` 时钟在 `2026-12-25`、`2026-12-26` 及 `2026-12-31`（月底封版窗）均未超期（`0 expired`），由 `scripts/check-governance-ledger.py` 与 `GATE_8.5` 持续强校验：

| 时钟策略 ID（`policy_id`） | 权威决策锚点 | 责任仓（`owner_repo`） | 截止日期（`sunset_date`） | 当前状态与 `2026-12-31` 核验结论 |
| :--- | :---: | :---: | :---: | :--- |
| `TR-EPOCH14-MIN-VERSION-WINDOW` | `D-88.5` | `tri-repo` | **`2027-01-31`** | `active_transition` · 未超期（到期前三仓锁步评审提升最低桌面版本与契约下限） |
| `TR-D71-GOV-WRITE-SCOPE` | `D-71` | `tri-repo` | **`2027-03-21`** | `active_transition` · 未超期（截止前须切换治理写端点至独立 `desktop.governance.write` scope） |
| `TR-D70-ACCOUNT-REQUIRED-ALIAS` | `D-70` | `Sage-2.0` | **`2027-03-21`** | `active_transition` · 未超期（截止后统一返回 `400 ACCOUNT_CONTEXT_REQUIRED`，退役旧别名） |
| `TR-D87-LEGACY-STATE-PROJECTION` | `D-87.1` | `tri-repo` | **`2027-06-30`** | `active_transition` · 未超期（历史 v1 事件流只读投影兼容窗，新写入强守 D-87.1 统一 9 态） |

### 4.2 `2026-12-25` 到期专项治理门禁销项确认

| 门禁项目 | 原定硬死线 | 闭环完成日期与权威凭证 | 最终核验结论 |
| :--- | :---: | :--- | :--- |
| **`D-67` 三份口头签认限期补签门禁** | `2026-12-25` | `2026-12-22` 由独立验收人李梁（`person:li-liang`）完成书面独立复验（见 [治理台账 §三](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md#d67-signoff-gate)） | **已提前闭环（`0 oral-relayed`）**：`WP-D03-01`、`WP-D03-02`、`WP-D04-05` 升为 `verified-written`，连同 `D-78` `WP-D01-06` 共 4 包书面闭环 |
| **`DEV-10 P-15` 跨仓 RACI Store 侧实名门禁** | `2026-12-25` | `2026-12-25` 由本签认单实名锁定 `person:zhou-jian`（周健），同步回写 [raci-roster.yaml](raci-roster.yaml) 与 [DEV-10 台账](../workflows/sage-dev-10-platform-ledger-stable.md) | **实名门禁已按期闭环**：`P-15` 三仓 DRI 实名齐全且与 `person:li-liang` 零交集；仅余生产 3 个 `is_staff` 账号待 Wave E 切流前开通（`PENDING_PRE_CUTOVER_PROVISIONING`） |

### 4.3 机检脚本三日期窗口复验矩阵

| 复验窗口（`--today`） | `raci_separation` | `dev10_dag` | `transition_deadlines` | `frontmatter_freshness` |
| :---: | :--- | :--- | :--- | :--- |
| **`2026-12-25`（签认当日）** | `PASS`（2 owners ∩ 1 verifier = 0 · 3 互异槽位） | `PASS`（16 nodes / 25 edges / 0 cycles） | `PASS`（4 active · `0 expired`） | `PASS`（全量 `docs/**/*.md` 有效） |
| **`2026-12-26`（次日）** | `PASS`（2 owners ∩ 1 verifier = 0 · 3 互异槽位） | `PASS`（16 nodes / 25 edges / 0 cycles） | `PASS`（4 active · `0 expired`） | `PASS`（全量 `docs/**/*.md` 有效） |
| **`2026-12-31`（月底封版窗）** | `PASS`（2 owners ∩ 1 verifier = 0 · 3 互异槽位） | `PASS`（16 nodes / 25 edges / 0 cycles） | `PASS`（4 active · `0 expired`） | `PASS`（全量 `docs/**/*.md` 有效） |

---

## §5 生效范围、跨仓交接与不可突破红线

1. **受锁契约零改动**：本签认落地全程不修改 `docs/contracts/` 下 44 份 `Epoch 1.4` 受锁文件与 `contracts-pin.json`，三仓契约锁维持 `44/44 pinned`。
2. **下游 Wave E 执行交接**：下游 `Sage-2.0` 依据本签认单在专属分支执行 6 条 `RUNNABLE` 工作流正式定价更新（`200/200/20/150/10/200`，`price_placeholder=False`）、`soul_capability_ids` 校准、`assert_supply_activation_enabled()` 接线，并在切流前开通及验真 3 个互异实名生产 `is_staff` 账号后经 `/internal/store-official/` 三权五门逐条激活。
3. **上游脱敏与净室交接**：`repos-for-sageos`、`lightweight_ontology` 与 `voc-workbench` 各自按 `T01`、`T02`、`T03`、`T04` 裁定执行脱敏清洗、源锁重建、无许可词典剥离与分波施工，完成后经只读预检器复扫验真。
4. **诚实追溯铁律**：本文件与 [raci-roster.yaml](raci-roster.yaml)、[sage-dev-10-platform-ledger-stable.md](../workflows/sage-dev-10-platform-ledger-stable.md) 一同受 `scripts/check-governance-ledger.py` 与 `GATE_8` 守护；任何后续状态变更（如生产 3 账号开通验真、6 条工作流 `listed` 激活、Wave 2+ 候选包准入）必须附带可复验一手证据后方可更新台账。

---

## 6. 2026-12-28 Wave M 增补批注指针

- **历史正文零改动声明**：本签认单 `§1–§5`（含 `§2.1` 月底 `6+2` 核定总表）保持 `2026-12-25` 原始签认文本零字符变动。
- **Wave M 增补定价拍板**：创始人已于 `2026-12-28` 书面核定 `ST-002 (storyboard)` 与 `ST-005 (viral-remake)` 正式单价均为 `300 Credits / 次`（解除 `price_placeholder` 占位锁，单次成本红线 `<= ¥7.50`，沿用 `mcp-v1`），完整席位归口、三道护栏与签认细则详见 [SDP-01 能力激活与三态切流施工蓝图 §3.4](../integration/sdp01-store-sanbao-activation-blueprint-v1.md#wave-m-pricing-addendum)。
- **诚实边界**：`ST-002 / ST-005` 当前状态为「已获创始人 300 Cr 正式定价签认，待 Wave M-3 生产三权五门翻牌上架」；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 仍恒锁 `False`，`ST-009` 永久维持 `explicit_gap`。
