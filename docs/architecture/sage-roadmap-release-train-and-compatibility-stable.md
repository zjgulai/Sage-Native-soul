---
title: Sage Native AgenticOS｜双产品分波演进路线图、三仓锁步发版列车与兼容矩阵
doc_type: architecture
module: sage-native-soul
topic: roadmap-release-train-and-compatibility
status: stable
created: 2026-12-18
updated: 2027-01-01
owner: self
source: human+ai
---

# Sage Native AgenticOS｜双产品分波演进路线图、三仓锁步发版列车与跨端兼容宪法

本文件是指导 `Sage-Native-soul`（宪法与跨端契约真源仓）、`Sage-2.0`（`Sage Store` 云端供给站与商业/治理控制面）与 `Sanbao`（`Sage.app` 桌面经营主场）后续稳定开发、准入验收、锁步发版与跨版本兼容的权威工程纲领。

- **上游权威基准**：[决策、案例与方案总册（D-01～D-86 历史主册）](sage-decisions-native-agenticos-stable.md)＋[D-87 独立增量裁决](../decisions/D-87-constitution-unification.md) / [D-88 独立增量裁决](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)（共 88 项，`D-01～D-88`） · [标准经营术语表（106 项）](../../CONTEXT.md) · [UD/GAP 与签认治理台账](sage-governance-ud-gap-signoff-ledger-stable.md)
- **关联交付与契约**：[PRD 总纲](../product/sage-prd-native-operating-system-master-stable.md) · [全模块与专业节点详案](../product/sage-prd-modules-and-nodes-spec-stable.md) · [六仓 MECE 审计报告](sage-audit-six-repo-mece-capabilities-stable.md) · [六类能力接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) · [跨端机器契约与 SHA-256 锁（51 份 · Epoch v1.6）](../contracts/README.md) · [跨仓联调规程](../workflows/cross-repo-dev-stable.md)

> **证据与授权铁律**：路线图波次定义与契约门禁闭合不等于生产商业供给已上线或外部写操作已获授权。任何波次晋级必须以冻结构建实跑回执、独立复核人具名签认及对应前置硬门 100% 绿灯为唯一放行依据，严禁口头豁免或跳波开启真实扣费。

---

<a id="wave-roadmap"></a>

## 一、分波演进路线图与硬准入 / 准出门禁（Wave 1 → Wave 4）

双产品全量工程范围（`DEV-01～DEV-09` 共 116 个业务/供给工作包 ＋ `DEV-10` `P-01～P-15` 平台运营合规底座包 ＋ `D-85/D-86` 首链 7 个并发包）保持零裁减，按风险隔离与依赖拓扑划分为四个受控演进波次：

| 波次 | 阶段主题与核心使命 | 三仓锚定范围 | 商业计费与外部写边界 | 准出硬门禁（Exit Gates） |
| :--- | :--- | :--- | :--- | :--- |
| **Wave 1** | **已闭环封版基线（历史快照）**<br>（`2026-12-18` 冻结） | 灵魂仓 `86` 项历史主册（`D-01～D-86`）/`106` 术语/Wave 1 历史快照 `18` 契约锁；Store V2 同源双树 `52` 公开路由＋隔离评审台；桌面 `ADR-0687` 五桶挂载框架 | `BILLING_*_ENABLED=False`；生产 8 条工作流全 `preparing`；`read_only` 封顶 | `check-contracts.mjs --self-test` `18/18` 通过；双端壳层门禁与消费端契约骨架闭合 |
| **Wave 2** | **真供给受控点亮、确定性内核补齐与桌面分发拉齐** | W2-1 供给破零（6 工作流沙盒＋首批 `.sagepack`/`SKILL.md`）；W2-2 四大核算器＋`>=0.2.11` 公证分发＋退旧 `8003`；W2-3 `D-67/D-78` 签认＋`RG-01..07` | 维持 **零人民币实扣**（仅合成/沙盒配额试跑）；外部商业平台维持 **`read_only`** | `ORV-*` 三权五门留痕；`2026-12-25` 前补签清零；`RG-01～RG-07` 与首批 8 场景 CI 全绿；官网下载升级 `>=0.2.11` |
| **Wave 3** | **企业多席位治理、`M2→M4` 职责胜任晋级与多角色协同** | `control_plane` 独立 `Tenant` 与 `X-Billing-Account` 强制校验；`D-60` 胜任三实体 `M3/M4`；`D-65` 跨租户授权与 6 步退出 | 组织订阅/席位账本试运行（对账演练态）；仅获批范围开放 `L1` 逐次审批受控试验 | 缺账户头 100% 返 `400 ACCOUNT_CONTEXT_REQUIRED`；连续 2 轮 `M3` 影子对照零红线；跨租户拒绝门 `XT-01..04` 与退出清退演练通过 |
| **Wave 4** | **商业计费解封与受控写穿透 GA** | SaaS 套餐/点数包按 **`UD-29` `FROZEN (2026-12-19 · purchase-2026-12)`** 率先解封真钱开售；外部平台 `L2→L4` 受控写穿透与自动止损仍待全绿后开放 | **分立推进**：SaaS 套餐与 4 档点数包进入真钱开售（`renewal: "none"`、前台自助退款=`False`）；Store 8 条工作流仍维持 `preparing`、外部 `L2-L4` 写保持关闭 | **5 项解封前置铁律**：铁律一（`UD-29 / VAL-01..04`）与铁律二（`purchase-2026-12`）已于 `2026-12-19` 冻结满足；对账 `0` 差错、工作流 `store-official` 评审及 `RG-05/06` 写补偿与安全审计按各自门禁硬执行 |

---

### 1.1 Wave 1：已闭环封版基线（`2026-12-18` 实态锚定 · 历史快照）

Wave 1 已完成三仓宪法底座对齐、同源壳层重构与端云声明式接入骨架验证：

1. **三仓真实技术基线**：
   - **`Sage-Native-soul`（宪法与契约真源）**：Wave 1 封版快照固化 `D-01～D-86` 历史主册（**86 项**）＋独立增量 `D-87`（共 **87 项**）、`CONTEXT.md`（**106 项**标准经营术语，明确切分 `GATE-ADM-7D` 供给准入七维门禁与 `GATE-RUN-7D` 运行就绪七维门禁，物理隔离云端供给台账与企业控制面 `D-60` 职责胜任三实体）及 `docs/contracts/` 契约锁（Wave 1 历史快照 18 份 → `v0.3.0` 历史快照 `36` 份 `Epoch v1.3` → `v0.3.1/v0.3.4` 历史快照 `44` 份 `Epoch v1.4` → `v0.4.1` 历史快照 `48` 份 `Epoch v1.5` → 现行权威基线 **`51` 份 `Epoch v1.6`** + `D-88` 共 **88 项**，见 [contracts-pin.json](../contracts/contracts-pin.json)、§3.1 与 §四）。
   - **`Sage-2.0`（历史快照：`@5e46681c` 生产镜像 / `@abc5ce6` 代码台账基线）**：完成 Next.js 15.2.4 同源双树静态导出（**5 大公开导航支柱、中英共 52 个公开静态路由**）＋ 物理隔离内部官方供给评审台 **`/internal/store-official/`**（容器网关 Basic Auth ＋ OIDC `is_staff` ＋ 数据库 `StoreOfficialReviewRecord` 三权分离 `CheckConstraint` ＋ 五道清洗硬门）；公网 `store.sagegogo.com` 已统一收口至宿主机 `127.0.0.1:9444` 主站栈并暴露四条受控工具端点（`/mcp/v1`、`/oauth/device`、`/oauth/token`、`/install/market.md`）。
   - **`Sanbao`（历史快照：`@d8b04e2` · `v0.2.10` 开发主干 + `ADR-0681 / ADR-0682 / ADR-0687`）**：锁死 Stitch SageOS 2.7 四区左侧栏物理结构；落地 `sage://` 协议防火墙（仅放行白名单 `sage://store/access-plan` 深链唤起与一次性票据交换）、**5 类桌面资源挂载协调器**（`工作流 / 专家 / 知识中心 / 扩展 / 自动化`，其中 `自动化` 强制锁定 `enabled: false`）、`GATE-RUN-7D` 七维实时布尔向量求值及本地 `0600` 权限持久化 `AccessReceipt` 回执重传队列。
2. **诚实锁定的未解封边界（Wave 1 快照与 `2026-12-19` 冻结更新）**：
   - **SaaS 商业化已冻结 vs 工作流/外部写保持关闭**：`2026-12-19` 创始人拍板冻结 `UD-29 / VAL-01..04` 与法务退款锁 **`FROZEN (2026-12-19 · purchase-2026-12)`**（全表见 [§1.4.1](#ud29-commercial-parameters)），**SaaS 固定期限套餐与弹性点数包进入真钱开售**（首批前台自助退款开关维持 `False`）；与此同时，生产环境 `/api/store/workflows` 全部 **8 条工作流仍维持 `status='preparing'`（`runnable=false`、`price_placeholder=True`）** 待 `/internal/store-official/` 三权分离评审激活，且 **外部商业平台 `L2-L4` 高危写穿透仍保持关闭**；
   - 六类目录中后 5 类资产仍含 `explicit_gap` 显式缺口项（请求挂载硬拦截 `422 EXPLICIT_GAP_NOT_MOUNTABLE`），且云端尚未向桌面下发真实 `.sagepack` 归档与原子 `SKILL.md` 包体；
   - 官网公开下载页（`/pages/download.html`、`/pages/download-en.html`）在 Wave 1 冻结时（`2026-12-18`）分发版本仍为 **`0.2.7`**（历史快照；尚未包含 `ADR-0687` `sage://` URL Scheme 注册；现网已切 `v0.3.0` 公证版，见 §四与治理台账 §7.4）。

---

### 1.2 Wave 2：真供给受控点亮、确定性内核补齐与桌面分发拉齐

Wave 2 在**继续保持零人民币实扣（`BILLING_*_ENABLED=False`）与外部平台 `read_only` 权限封顶**的前提下，打通从官方准入到桌面挂载实跑的首条真实端到端供给闭环：

1. **W2-1 供给破零与签名载荷下发**：
   - **6 条工作流受控沙盒点亮**：已接执行器的 6 条官方工作流（`content-review`、`user-sentiment-analysis`、`voc-opportunity-insight`、`voc-nps-estimation`、`ad-diagnosis`、`data-collect`）逐条通过 `/internal/store-official/` 3 名互异实名 `is_staff` 三权分离评审与五道准入硬门，签发不可变 `ORV-*` 评审单后切换至受控沙盒可试跑态（`store_workflow_status` CLI 强制校验 `--review-number ORV-*` 防绕过，语料配置与 `SAGE_STORE_EGRESS_HOSTS` 出网白名单显式注入）。
   - **首批净室知识包、技能包与冷启动清单上架**：严格遵循 `M0→M2` 净室晋级阶梯（[六仓审计报告 §七](sage-audit-six-repo-mece-capabilities-stable.md#p2s-cleanroom-promotion-ladder)），使用 Ed25519 签名产出首批正式 `.sagepack` 知识包、首链三席（`AGT-006 / AGT-023 / AGT-030`）及核心职责槽可执行 `SKILL.md` 技能包，以及符合 [seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json) 的 **`[5, 5, 6]` 三套冷启动行业包**；补齐 `Sage-2.0` `AccessPlan` 包体载荷下发桥，消除空壳挂载。
2. **W2-2 桌面确定性内核补齐、公证分发拉齐与旧栈退役**：
   - **契约锁双端对齐**：`Sage-2.0` 与 `Sanbao` 同步更新 `contracts-pin.json` 至 **51 份**契约 SHA-256（现行 `Epoch v1.6`，已于 `v0.4.2 GA` 达成三仓 100% 锁步；前序 `v0.3.1` 曾对齐 44 份 `Epoch v1.4`、`v0.3.0` 曾对齐 36 份 `Epoch v1.3`、`v0.4.1` 期间桌面曾处于 `44/44` 过渡窗），双端 consumer contract test 100% 绿灯。
   - **4 大跨境确定性核算器与 `SKILL.md` 正文落地**：`Sanbao` 完整实现 [sage-deterministic-calculators-v1.schema.json](../contracts/sage-deterministic-calculators-v1.schema.json) 规定的全部 **4 类纯函数确定性核算器**（毛利与保本 ROAS、头程材积重与阶梯运费、平台硬性合规尺寸留白与统计样本门槛、1688/OEM 阶梯采购 TCO），缺输入一律返回 `INDETERMINATE_MISSING_INPUT` 严禁大模型心算；同步补齐核心席位 `SKILL.md` 正文并通过 `scanSkillContentSecurity` AST 扫描。
   - **公证桌面版（`>= 0.2.11`）发布与官网同步**：打包经 Apple Developer ID 签名与公证、内置 `sage://` `CFBundleURLTypes` 声明的新版 `Sage.app`（`>= 0.2.11`），原子同步更新官网 `/pages/download.html`、`/pages/download-en.html` 与 `releases/latest-mac.json`。
   - **旧 `8003` 独立栈审计退役**：生产宿主机历史遗留 `8003` 独立栈在确认 `9444` 统一栈连续 24 小时零回流、访问日志与账本快照完整归档后正式下线退役。
3. **W2-3 治理补签闭环与七大回放门禁全绿**：
   - **`2026-12-25` 硬死线清零**：完成 `D-67` 三份口头转达准入包（`WP-D03-01`、`WP-D03-02`、`WP-D04-05`）由具名独立验收人（李梁，跨会话独立复验）出具的书面 SHA-256 签认，将 `signoff_mode` 正式转为书面闭环；完成 `D-78`（`WP-D01-06` 六维经营范围净室实现）7 字段静态隔离扫描证据卡签认（见 [治理台账 §三](sage-governance-ud-gap-signoff-ledger-stable.md#d67-signoff-gate) 与 [§四](sage-governance-ud-gap-signoff-ledger-stable.md#clean-room-ledger)）。
   - **`RG-01～RG-07` 双仓 CI 门禁闭环**：双仓 CI 全量接入并跑通 [sage-matter-event-replay-v1.schema.json](../contracts/sage-matter-event-replay-v1.schema.json) 定义的 `RG-01～RG-07` 七大端到端回放门禁正反例夹具，并在冻结测试环境（`D-76`）完成首批 8 个高价值合成场景（`C01/C10/C12/W01/W03/H02/H10/L02`）实跑留证。

---

### 1.3 Wave 3：企业多席位治理、`M2→M4` 职责胜任晋级与多角色协同

1. **组织治理租户与 `X-Billing-Account` 强制上下文执行（`D-70 / D-71 / D-72`）**：
   - `Sage-2.0` `control_plane` 正式上线独立治理实体 `Tenant / TenantMembership / OrgUnit`，实现唯一 `resolve_account_context`；所有绑定主体或计费的桌面与控制面接口全面强制核验 `X-Billing-Account`，缺失或未确认上下文一律硬返回 **`400 ACCOUNT_CONTEXT_REQUIRED`**，彻底废止过渡期个人账户隐式回退。
   - 桌面 OAuth scope 严格按权限动词三分（`desktop.commerce.read` / `desktop.store` / `desktop.governance.write`），全面启用 `CredentialRegistry` 会话与 API Key 统一停用位，兑现跨三条鉴权通路的秒级踢下线与审计归一。
2. **企业控制面 `D-60` 三实体与 `M2→M4` 职责胜任爬坡（`D-26 / D-60 / D-85`）**：
   - 在 `control_plane` 落地企业职责胜任域正统三实体（`DutySlot` 版本化职责目录、`CapabilityCandidate` 职责候选映射、`CompetencyEvidence` 只追加胜任证据），与云端 Store 供给侧 `M2` 准入台账严格分库分表、禁止互认。
   - 企业设立长期 `EnterpriseExpert` 并绑定具体六维 `OperatingScope` 后，先执行连续 **2 轮 `M3` 影子对照（`L0 + NoActionRecord`）** 与 `AGT-005` 四维独立复核晋级 `L1`；再经有权真人实际采用回填与完整观察期 `MatterOutcomeReviewedEvent` 复核无触底线偏差，方可写入 `CompetencyEvidence` 晋升 **`M4` 获准企业 SOP**。
3. **`D-65 / D-82` 跨租户最小共享与 6 步独立退出生产演练**：
   - 上线 `CrossTenantGrant` 双向治理签署信封、字段级白名单过滤与四类跨租户越权拒绝门（`XT-01～XT-04`）。
   - 完成涵盖「停止新增派发 → 在途工单核验清结 → 撤销跨端委托与连接器授权 → 共享组件依赖保护卸载 → 30 天观察期清退 → 合法已交付产物只读归档保留」的 **6 步独立退出机制**端到端演练，确保退订、卸载、撤权与删数据物理分立。

---

### 1.4 Wave 4：商业计费门禁解封与受控写穿透 GA（五项前置铁律与 `UD-29` 冻结状态）

解封云端商业扣费开关及开放外部商业平台受控写穿透（`ActionControlLevel` `L2→L4`），严格实行 **「SaaS 套餐/点数包真钱开售」与「Store 8 条工作流激活 / 外部平台 `L2-L4` 高危写穿透」物理分立解封**，受以下 **5 项前置铁律**约束：

1. **铁律一｜`UD-29 / VAL-01..04` 商业定价与单位经济红线冻结 — `FROZEN (2026-12-19 · purchase-2026-12)`（已满足）**：创始人已于 `2026-12-19` 最终测算拍板冻结内部汇率锚点、单位 Credit 成本红线、零扣点范围、到期回落范围及全量个人/企业固定期限套餐与 4 档弹性点数包目录（见 [§1.4.1](#ud29-commercial-parameters) 与 [治理台账 §六](sage-governance-ud-gap-signoff-ledger-stable.md#ud29-commercial-freeze)）；单店真实企业采用转化目标幅度与护栏仍按 [D-75](sage-decisions-native-agenticos-stable.md#d-75) 于采用验收前签署。
2. **铁律二｜法务与退款条款版本锁（Terms Version Pin）匹配 — `FROZEN (2026-12-19 · purchase-2026-12)`（已满足）**：正式购买与退款条款锁版本号固定为 **`purchase-2026-12`**（`renewal: "none"`、`next-midnight-v1`、24h 零消耗全退、未开始顺延单全退、年付过 24h 折算退未开始完整自然月、首批前台自助退款开关维持 `False`），客户端与云端强制校验 `purchase-2026-12` 与用户显式确认流水。
3. **铁律三｜充值、预留、结算、申诉与退款对账演练 `0` 差错**：`DEV-10` `P-07`（平台财税与收入确认）与 `P-08`（FinOps 预算硬顶与熔断）验收闭环；覆盖报价冻结、合格交付扣减、有效评论样本不足（`<= 29` 条）`0 Credit` 自动解冻免扣、超时未知挂账核销、客服核验 + 商户后台原路退 + 账本核减的全链路资金对账实现 **分币级 `0` 差错**。
4. **铁律四｜受控写审批、平行入口清查与止损补偿 `RG-05 / RG-06` 100% 过门（外部 `L2-L4` 写维持关闭）**：所有外部写操作 100% 经由 `Policy Gate + Execution Broker` 幂等 Outbox 派发；目标 `OperatingScope` 已完成平行未受控写入口清查（存在未纳管写入口则永久锁死 `L1` 上限）；6 种并发交错防重（`RG-06`）、专家生命周期撤权接续（`RG-05`）及异常止损补偿回滚（`RG-04`）实测通过率 **100%**。当前外部平台 `L2-L4` 高危写穿透仍保持关闭。
5. **铁律五｜独立安全与灾备合规审计具名签认**：通过独立安全负责人与企业发布方对凭据零落仓、`P-03` 提示注入与全局紧急停止开关（Kill-Switch）、`P-12` 异地备份恢复（RPO/RTO 实测）的渗透测试与审计签认。

<a id="ud29-commercial-parameters"></a>

#### 1.4.1 `UD-29 / VAL-01..04` 商业冻结参数权威速查表（`FROZEN (2026-12-19 · purchase-2026-12)`）

- **单位经济与成本红线**：内部核算汇率 `1 USD = 7.30 CNY`；`1 Credit` 云端推理与公开采集综合可变成本上限 **`<= ¥0.025`**（即 `¥25.00 / 1,000 Credits`，不足 `1 Credit` 向上取整）；`Sage.app` 本地四大确定性核算器、本地知识检索与文件 Diff 写回、以及有效评论样本不足（`<= 29` 条）自动解冻免扣单均为 **`0 Credit`**；套餐到期回落个人基础档，仍在有效期内的独立点数包可继续执行单专家会话、Store 单次网页运行与已授权 API Key 调用（定期自动化巡检、多店铺并发与企业共享池暂停，续费恢复）。
- **固定期限套餐与弹性点数包目录（人民币计价、`renewal: "none"` 不自动扣款、`next-midnight-v1` 次日零点截止；加油包 1 个自然月顺延次日零点有效，优先扣减最早到期额度）**：

| 档位分类 | SKU 标识 | 定价（CNY） | 额度与准入规则 |
| :--- | :--- | :--- | :--- |
| 个人版 | `pro` / `pro_plus` / `ultra` | ¥199/月·¥1,990/年 ｜ ¥499/月·¥4,990/年 ｜ ¥1,990/月·¥19,900/年 | 月含 `2,000` / `6,000` / `26,000` Credits |
| 企业版 | `teams` / `enterprise` | `teams` ¥699/席/月·¥6,990/席/年；`enterprise` 线下定制 | `teams` 1 席起，每席月含 `8,000` Credits 入组织共享池；`enterprise` 10 席起，线下咨询与 `/sales/` 开通 |
| 个人直购点数包 | `credits_pack_1k` / `credits_pack_5k` | ¥119 / ¥549 | `1,000` / `5,000` Credits，1 个自然月顺延次日零点有效 |
| 企业增购点数包 | `credits_pack_10k_biz` / `credits_pack_50k_biz` | ¥990 / ¥4,690 | `10,000` / `50,000` Credits（须有生效企业套餐），1 个自然月顺延次日零点有效 |

- **法务与退款条款锁（`purchase-2026-12`）**：24h 且 `0` Credit 消耗全额原路退；未开始新周期的提前顺延单全额退；年付过 24h 仅退未开始的完整自然月（实付减已历经整月按标准月付原价折算额及超额消耗点数费）；首批前台自助退款开关保持 **`False`**（走客服核验 + 商户后台原路退 + 账本核减）。
- **诚实实态边界**：明确区分「SaaS 套餐与点数包进入真钱开售」与「Store 8 条工作流仍维持 `preparing` 待 `store-official` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭」。

---

<a id="release-train"></a>

## 二、三仓锁步发版列车规程（Constitution-First Release Train）

依据 `D-68` 与 `D-84` 三仓独立拓扑裁定，`Sage-Native-soul`、`Sage-2.0` 与 `Sanbao` 严禁各自私改跨端接口或先行上线未入册状态机，所有跨产品变更强制遵循 **「宪法先行、Pin 锁对齐、云端扩列滚动、桌面公证原子切流」** 四步锁步规程：

```text
[Step 1 · 灵魂仓立宪重锁]        [Step 2 · 双仓同步 Pin 与消费门禁]
 Sage-Native-soul                 Sage-2.0 (Store)        Sanbao (Sage.app)
 ├─ 修订 D-NN / CONTEXT / PRD     ├─ 同步 contracts-pin   ├─ 同步 contracts-pin
 ├─ 更新 docs/contracts/*         ├─ 跑 desktop_contract  ├─ 跑 access-plan / bearer
 ├─ 重算 contracts-pin.json       │  _tests + gate.sh     │  contract.spec + gate:full
 └─ check-contracts --self-test   └──────────┬────────────┴──────────┬───────────
            │                                └───────────┬───────────┘
            ▼                                            ▼ (scripts/dev/dev-check.sh PASS)
[Step 3 · 云端零停机滚动发布 (Sage-2.0)]      [Step 4 · 桌面公证包与指针原子切换 (Sanbao)]
 ① DB Expand-Only 向前兼容迁移                ① 构建签名 + Apple Notarization 公证 DMG/ZIP
 ② 滚动替换 Gunicorn/Django app 容器并验活     ② 上传制品存储并核验产物 SHA-256 + sage:// 注册
 ③ 原子切换 Next.js 静态导出与 web 网关        ③ 原子更新 releases/latest-mac.json 与下载页
```

### 2.1 四步标准发版作业规程（SOP）

1. **步骤 ①：`Sage-Native-soul` 先行修订真源并重锁 `contracts-pin.json`**
   - 任何跨端字段、状态枚举、拒绝码、席位绑定或核算器公式变更，先在灵魂仓按「一条事实只有一个家」同步决策总册、术语表、四件套 PRD 及 `docs/contracts/` JSON Schema 与正反例 fixtures（破坏性变更必须先立新 `D-NN` 决策）。
   - 更新 `docs/contracts/contracts-pin.json` 锁定全部 **51 份**契约制品的 SHA-256（现行 `Epoch v1.6`；前序 `v0.4.1` 历史快照为 48 份 `Epoch v1.5`、`v0.3.1/v0.3.4` 为 44 份 `Epoch v1.4`、`v0.3.0` 为 36 份 `Epoch v1.3`），实跑 `node scripts/check-contracts.mjs --self-test` 及全量离线 HTML 蓝图幂等生成脚本，由 Store 与桌面双端契约 owner（`D-86 #19`）共同签认合入。
2. **步骤 ②：`Sage-2.0` 与 `Sanbao` 同步 Pin 并跑绿契约消费测试**
   - `Sage-2.0` 与 `Sanbao` 在特性分支同步灵魂仓最新 `contracts-pin.json`（禁止单边改 Schema 副本或跳过 SHA-256 校验）。
   - `Sage-2.0` 跑通 `scripts/gate.sh`（含 42+ 测试模块、`desktop_contract_tests.py`、`build.py --release` 与 `web-store` 静态导出校验）；`Sanbao` 跑通 `pnpm run gate:full`（含 `stitch-surface-alignment`、`gate-ui-terminology`、`access-plan-contract.spec.ts`、`desktop-bearer-contract.spec.ts`）；联调环境执行 `scripts/dev/dev-check.sh` 验证三仓 Pin 哈希 100% 一致。
3. **步骤 ③：云端按 `DB Expand-Only 迁移 → app → web` 零停机滚动发布**
   - **数据库层（Expand-Only）**：先执行只增不删的 PostgreSQL 迁移（新增可空列、新表、并发索引或追加式约束），严禁在旧版 `app` 容器仍在服务流量时重命名、删列或收紧非空旧列（Contract 清理迁移至少延后至下一稳定发版列车）。
   - **应用层（`app`）**：滚动重启 Gunicorn / Django 容器，通过 `/api/store/v1/catalog`、Bearer 鉴权探针与三权分离约束自检后切入正式流量。
   - **静态与网关层（`web`）**：最后原子切换 Next.js 52 公开路由构建产物、`/internal/store-official/` 网关配置与 Nginx 路由表，确保静态前端永不调用尚未部署的后端 API。
4. **步骤 ④：桌面端公证 DMG + `latest-mac.json` 原子切换**
   - 构建 `Sage.app` 正式发行包，校验 `Info.plist` 含 `sage://` `CFBundleURLTypes`、零遥测编译开关（`D-83`）及本地数据根向前迁移脚本（`P-10`），完成 Apple 代码签名与 Notarization 公证装订（Stapling）。
   - 先将公证 DMG/ZIP 上传至不可变版本制品路径并校验远端 SHA-256，验证新旧客户端对云端当前 Store API 均符合 N / N-1 兼容承诺后，**最后单步原子切换** `releases/latest-mac.json` 更新清单与官网 `/pages/download(-en).html` 版本号。

### 2.2 分级回滚与紧急止损矩阵（Tiered Rollback Matrix）

| 故障层级 | 触发判据（任一命中即执行） | 标准回滚 / 止损动作 | RTO 目标 | 数据与状态机安全不变量 |
| :--- | :--- | :--- | :---: | :--- |
| **R1 · 静态前端与下载指针层** | Store 公开页渲染异常、`D04-05` 禁词漏出、新桌面 DMG 下载校验失败或唤起异常 | ① 云端 `web` 静态目录切回上一版不可变构建快照；② 桌面端将 `latest-mac.json` 与下载页原子回指上一稳定公证版 | `<= 5 min` | 纯无状态静态资源切换，零账本变更 |
| **R2 · 云端 API 与执行器层** | `/api/desktop/*` 5xx 激增、鉴权误拒、沙盒工作流越界或计费预留异常 | ① 立即扳下 `P-03` 全局紧急停止开关或维持 `BILLING_*_ENABLED=False`；② `app` 容器镜像回滚至上一 tag（因 DB 遵循 Expand-Only，无需回滚数据库结构） | `<= 10 min` | 在途未知运行保持 `unknown` 与挂账核验，严禁回滚抹除已发生审计事件 |
| **R3 · 跨端契约、凭据与供给包层** | 某版本 `.sagepack`/`SKILL.md` 发现安全缺陷、契约协商失配或凭据疑似泄露 | ① 将问题供给包置为 `Quarantined` 并将关联 `AccessPlan` 置为 `superseded`；② 通过 `CredentialRegistry` 停用位秒级吊销受影响会话/API Key；③ API 启用 `v1.1-transitional` 兼容层 | `<= 15 min` | 已挂载宿主下次预检或派发时 `GATE-RUN-7D` `approved/authorized` 自动转假并阻断执行 |
| **R4 · 本地事项账本 Schema 层** | 新版桌面客户端升级 `eventSchemaVersion`（如 `v1 -> v2`）后出现本地投影异常 | **严禁使用旧版客户端直接打开高版本数据根覆盖写入**（旧版遇高 `eventSchemaVersion` 强制 `unsupported-schema` 失败闭合）；统一发布热修补丁版或按 `P-10` 从升级前自动只读备份快照恢复 | `<= 30 min` | 追加式事件账本（Event Ledger）永不原地篡改或截断历史事件 |

---

<a id="compatibility-matrix"></a>

## 三、跨产品版本与接口兼容矩阵（Compatibility Matrix）

### 3.1 四维跨端版本与语义接口兼容判定总表

| 灵魂仓契约纪元<br>(`Soul Contract Epoch`) | `Sage-2.0` Store API 版本<br>(`/api/store/v1` & `/api/desktop/store`) | `Sanbao` `Sage.app` 桌面版本与能力边界 | 资产引擎语义接口族<br>(`engine_interface_version`) | 兼容判定与运行时失败闭合（Fail-Closed）行为 |
| :--- | :--- | :--- | :--- | :--- |
| **Legacy Pre-Pin（历史快照）**<br>（`2026-12-16` 前未锁契约） | 旧 `/api/store/workflows` + `/oauth/device` + `/mcp/v1`（无 V2 AccessPlan） | **`0.2.7`（官网现行存量版）**：仅支持设备码 OAuth 与手工 `/mcp/v1` 配置；**无 `sage://` 深链、无 5 类挂载器**；本地账本 `eventSchemaVersion: 1` | 仅远程 `mcp-v1` 工具端点（不支持本地包挂载） | **受限存量兼容（N-1 只读通道）**：`0.2.7` 可继续走设备码与 `/mcp/v1` 受控只读调用；点击 Store「在 Sage 中打开」无法唤起深链，网页端回退展示升级 `>= 0.2.11` 提示与受控引导，绝不静默伪造挂载成功 |
| **Epoch v1.0（历史快照）**<br>（`ca095fa` · 14 份契约初锁） | Store V2 目录 API + Bearer v1.1 初版（过渡期兼容个人 `BillingAccount`）+ 4 桶 `AccessPlan` 原型 | **`0.2.10`（`@d8b04e2` 主干已合入、未发公证 DMG）**：含 `ADR-0682`（`eventSchemaVersion: 2`）与 `ADR-0687` 5 类挂载协调器源码 | 早期 4 桶映射（缺 `自动化` 桶契约锁与真实包体载荷） | **仅研发分支过渡（禁止直发生产）**：存在 4 桶 vs 5 挂载器及账务上下文头口径差异，已由 **Epoch v1.1（18 份契约锁）** 原位收敛替代 |
| **Epoch v1.1（历史快照 · 18 份契约锁 · `D-01～D-86`）** | **Store V2 Unified API**：<br>• Web 同源 `/api/store/v1/*`（Session + CSRF + `D04-05` 18 规则物理脱敏）<br>• Desktop `/api/desktop/store/*` & `/api/desktop/billing`（Bearer v1.1 + `X-Billing-Account` 显式校验 + 87 拒绝码闭集 + 5 桶 `AccessPlan/AccessReceipt`） | **`>= 0.2.11`（Wave 2 公证分发基线）**：<br>• 原生注册 `sage://store/access-plan` + `frozenPlanDigest` 防篡改校验<br>• 5 类资源桶幂等挂载（`自动化` 强制 `enabled:false`）+ `GATE-RUN-7D` + `0600` 回执重传队列<br>• 内置 4 大确定性核算器 + `eventSchemaVersion: 2`（只读兼容 `v1`） | **可挂载白名单族（12 项已登记语义版本）**：<br>`mcp-review-v1`、`mcp-sentiment-v1`、`mcp-voc-insight-v1`、`sage-pack-v1`、`skill-cv-v1`、`desktop-wb-v1`、`ext-rubric-v1`、`svc-collector-v1`、`mcp-v1`、`cordis-v1`、`sage-v1`、`sage-v2` | **完全兼容（Wave 2/3 标准生产目标态）**：<br>1. 必选（`all`）组件全部 `succeeded` 方可置整单 `succeeded`，任一未绿强制锁定 **`partial_blocked`**；<br>2. 权限上限硬锁 `read_only`（越界返 `422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`）；<br>3. 席位绑定强制使用不可变 `MGT-001..003 / AGT-001..050` |
| **Epoch v1.3（`v0.3.0` 历史快照）**<br>（36 份 SHA-256 锁定契约 · `D-01～D-86` 历史主册＋`D-87` 共 87 项） | **Store V2 Unified API（`v0.3.0` 历史快照）**：<br>• Web 同源 `/api/store/v1/*`（Session + CSRF + `D04-05 v1.2` 24 规则物理脱敏）<br>• Desktop `/api/desktop/store/*` & `/api/desktop/billing`（Bearer v1.2 + `X-Billing-Account` 显式校验 + 96 拒绝码闭表 + 5 桶 `AccessPlan/AccessReceipt` + `RG-01..07 / RT-01..05`） | **Desktop `v0.3.0`（历史公证基线；兼容 `>= 0.2.11`）**：<br>• 原生注册 `sage://store/access-plan` + `frozenPlanDigest` 防篡改校验<br>• 5 类资源桶幂等挂载（`自动化` 强制 `enabled:false`）+ `GATE-RUN-7D` + `0600` 回执重传队列<br>• 内置 4 大确定性核算器（ISO 4217 零辅币精确处理）+ `eventSchemaVersion: 2`（只读兼容 `v1`） | **可挂载白名单族（14 项已登记语义版本，见 `sage-compatibility-matrix-v1.json`）**<br>• `engine_interface_registry` 14 项活跃白名单 + 显式阻断 `gap-*-v1` 族 | **历史稳定快照（已被 `Epoch v1.4 / v0.3.1 GA` 升级接续）**：<br>1. 必选（`all`）组件全部 `succeeded` 方可置整单 `succeeded`，任一未绿强制锁定 **`partial_blocked`**；<br>2. 权限上限硬锁 `read_only`（越界返 `422 PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`）；<br>3. 席位绑定强制使用不可变 `MGT-001..003 / AGT-001..050` |
| **Epoch v1.4（`v0.3.4 / v0.3.1` 历史快照；`Sanbao v0.4.1` `D-84` 子集过渡窗已随 `v0.4.2` 终结 · 44 份契约锁）**<br>（`contracts-pin.json` SHA-256 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c` · `D-01～D-86` 历史主册＋`D-87 / D-88` 共 88 项） | **Store V2 Unified API（`v0.3.4 @ a851c566503c8c1b4182675b8e805ef0de9e41da`；前序锚点 `v0.3.1 @ b78992c5...`）**：<br>• Web 同源 `/api/store/v1/*` + Desktop `/api/desktop/store/*` & `/api/desktop/billing`（`D04-05 v1.4` 24 规则：23 `hard_block` / 1 `ui_warning`；131 全域错误码 + 4 核算器结果码）<br>• 公网 RFC 9728 `/.well-known/oauth-protected-resource/mcp/v1` `HTTP/2 200`（`Cache-Control: no-cache`、`X-Robots-Tag: noindex, nofollow, noarchive`）；`gate.sh full 22/22 ok=true`（`backendModuleCount=56`、`finishedAt=2026-12-26T07:07:13Z`） | **Desktop `v0.3.4`（`3962d729aac5da18c40d8df0b4cf74d89f3f172a` · 构建源 `1cf9eb784b837ffd1b3e6060cd5fbf3b2ef756e7` · `ADR-0718 / ADR-0719`；兼容 `>= 0.2.11`）**：<br>• `106/119` 路由分母守恒，商业闭环 7 屏真后端零 mock E2E `7 / 7 REAL-BACKEND-WIRED PASS`，Stitch `v0.3.4` 7 份重封<br>• Developer ID `KUCMBTLGS8` 双公证 `Accepted` + `stapler`（`Sage.app` + DMG），五大公证真包终验全部 `exit 0`（含 `agent-desktop 1.4.1` `48/48 PASS`）<br>• 公网 `latest-mac.json` `0 errors`（`no-cache`）；`.dmg` / `-mac.zip` `200 immutable` + `HTTP 206` Range + `-mac.zip` 全量流式 SHA-256 一致 | **14 项已登记活跃白名单族 + 5 份 `Epoch 1.4` 新增跨界协议契约**：<br>• `.sagepack` 制品包、桌面更新源、MCP 工具注册表、`sage://` 深链、入口路由契约<br>• 显式阻断 `gap-*-v1` 族与未知引擎版本 | **历史稳定快照（`Sanbao v0.4.1` `D-84` 子集过渡窗已成历史，`v0.4.2` 退役 `44/51`）**：<br>1. 跨栈 `Epoch 1.4` 线协议对撞 `C1～C8` `8/8 PASS`、云端 PG16 红队 `13/13 PASS`、`Audit-R2` `136/136 + 5/5 VERIFIED (0 OPEN)`（锚定 `v0.3.1` 历史封账）；<br>2. 必选未全绿锁定 **`partial_blocked`**、权限上限硬锁 `read_only`；<br>3. 诚实保留 `XREPO-02`（`artifact_valid=true` / `keychainMode=system` / `6/22 verified, 16/22 partial, 0 gap` / `release_verified=false` / `passed=false`）、`Drill-5` 早期 FIFO `unobservable`、`Drill-6B` 组件级与 `S-Q4` `blocked_on_human_input=true`（仅待开通 3 个生产 `is_staff`） |
| **Epoch v1.6（现行权威基线 · 51 份契约锁 / 27 份 Schema · 三仓同源 `v0.4.2` 100% 锁步对齐，终结 `44/51` 过渡窗；前序 `Epoch v1.5` `48/48` 归档于治理台账 §7.8）**<br>（`contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d` · 契约锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96` · `FREEZE-D77-v0.4.2-20270101`） | **Store V2 Unified API（`Sage-2.0 v0.4.2 @ e2b92843bf2ef4aefc9965b503b795d9e12ce7bf` · tag obj `d1278ed79e0e688276008cf4948b2a938865cf0d`）**：<br>• 锁步 `Contract Epoch 1.6 (51/51)`；`PG16` `scripts/gate.sh full` `22/22 PASS`（`requireNoSkip=true`, `skipped=0`, `ok=true`, `worktreeClean=true`, `backendModuleCount=66`, `finishedAt=2027-01-01T14:12:25Z`）；`Store Gate` CI `53150040971` `success`<br>• `Billing-0` 加固（`verify_1c` `retired`、`8` 项商业目录 / `12` 已发布产品版本、`?pack=` 四档点数包锁死、`catalogCheckoutEnabled=false`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`）；现网 `v042-live-verdict.json`（`allPassed=false`，`failedChecks=["step3f_revocation_code_propagation_and_relogin_cta"]`） | **Desktop `v0.4.2`（`Sanbao v0.4.2 @ f7428a1e2df135e6259287d21e53c0d1e041be41` · tag obj `ea893cc33f0faec761831745f0e25a2f423e82e0` · 构建源 `3d21e1ad99f4e31d0e335a9e16e771d35f01bae4` · 预备 `143a6a58ad07afbf90b68515705bae70dbe794c9`）**：<br>• **史上首次三仓 100% `Epoch 1.6 (51/51)` 锁步**（永久终结 `44/51` 过渡窗）；`ADR-0737/ADR-0738`、`desktop-bundle.js = 3,613,748 B`、`gate` CI `53122136266` `success`<br>• `KUCMBTLGS8` 双公证 `768641be-14f0-43e2-9020-7e67afe4ecda` / `f7f7e362-086a-4d75-a11f-4cc0d90f10cf`（`Accepted` + `stapler`）；五大公证真包终验全部 `exit 0`（含 `agent-desktop 1.4.1` `48/48 PASS`） | **4 份 `SDP-01` + 3 份 `D-69.1` `identity-provisioning-v2` 契约 + 14 项已登记活跃白名单族**：<br>• `SDP-01`：`sage-data-resolve-or-collect-v1`、`sage-gold-dataset-slice-v1`、`sage-inbound-signal-envelope-v1`、`sage-outcome-feedback-v1`<br>• `D-69.1`：`sage-identity-provisioning-v2.schema.json`、`contract-v2.fixtures.json`、`desktop-identity-provisioning-v2.md`；既有 `[0..47]` 48 份零字节改动；显式阻断 `gap-*-v1` 族与未知引擎版本 | **完全兼容（`2027-01-01 Wave v0.4.2-Soul · v0.4.2 GA` 现行权威基线；`FREEZE-D77-v0.4.2-20270101`）**：<br>1. 三仓同源 100% 锁步 `Epoch 1.6 (51/51)`，双角色 `verify-pin` Store `51/51` + Desktop `51/51 PASS`；<br>2. 公网 `latest-mac.json` `1,007 B`（`currentRelease="0.4.2"`, `no-cache`, `0 errors`）与 `.dmg`/`.zip` `HTTP 200 immutable + 206`；<br>3. 诚实边界：`v042-live-verdict.json` `allPassed=false`（1 项非安全客户端 `D-72` 并发 UX 竞态交接 `Sanbao` `Wave v0.4.3-Prep`）、`XREPO-02` `artifact_valid=true` / `keychainMode=system` / `mockKeychain=false` / `5/22 verified, 17/22 partial, 0 gap` / `release_verified=false` / `passed=false`、`S-Q4` `blocked_on_human_input=true`、`catalogCheckoutEnabled=false`、`LIVE_CHARGE=False`（`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`）、外部 `L2-L4` 写关闭、自助退款 `False`（见[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)） |
| **任何契约纪元**<br>（显式缺口与未准入阻断规则） | Store V2 目录可只读展示 `preparing` 与 `explicit_gap` 诚实状态并接受缺口投票反馈 | 任意版本 `Sage.app`（`0.2.7` / `0.2.10` / `>= 0.2.11`） | **显式阻断族**：<br>`gap-*-v1`（正则 `^gap-[a-z0-9-]+-v[0-9]+(?:\.[0-9]+)*$`）及未知非白名单引擎版本 | **双向硬阻断（Fail-Closed）**：<br>• 云端拒签 `AccessPlan` 并返 `422 EXPLICIT_GAP_NOT_MOUNTABLE`；<br>• 若报文被篡改流入桌面，Schema 校验与挂载协调器立即拒收并记分项 `failed`，零本地副作用 |

### 3.2 `N / N-1` 向后兼容、版本协商与弃用窗口硬规则

1. **双端 `N / N-1` 滑动兼容承诺**：
   - 云端 `Sage-2.0` Store 与控制面 API 在同一主版本纪元（`v1.*`）内，必须同时兼容**当前最新桌面公证版（`N`，现行公证版 `v0.4.2`；历史锚点 `v0.4.1 / v0.4.0 / v0.3.5 / v0.3.4 / v0.3.2 / v0.3.1 / v0.3.0 / 0.2.11`）与上一已发布稳定桌面版（`N-1`，过渡期内含存量 `0.2.7` 的 `/oauth/device` + `/mcp/v1` 通道（原 0.2.11 升 0.2.12 过渡锚点归档））**。
   - **非破坏性演进（Minor / Patch）**：仅允许新增可选响应字段、新增独立端点或在双方同步 Pin 后扩充可控枚举；消费端对未知非关键展示字段不得崩溃，但对**未知权限等级、未知必选挂载桶、未知 `engine_interface_version` 或高版本 `eventSchemaVersion`** 必须严格执行 **Fail-Closed（拒绝自动挂载/派发并提示升级宿主）**，严禁静默降级放行。
2. **过渡窗口与强制收紧时限**：
   - 凡经决策显式批准的兼容过渡策略（如 `D-71` 旧读 scope 配合角色校验并记 `AuditEvent`、`D-70` 账户上下文头在 `Tenant` 表上线前的过渡兼容码 `ACCOUNT_REQUIRED`），最长保留窗口不超过 **90 个自然日或下一个桌面强制更新版本（以先到者为准）**；窗口关闭前必须在响应头与桌面诊断日志输出弃用告警。
   - 历史快照（Wave 2 前官网滞留 `0.2.7` 期间），严禁在市场宣传或 UI 文案中对未升级客户端承诺一键 `sage://` 自动装配；现网已切 `v0.4.2` 公证版（见 §四与[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)；`v0.4.1` 归档见 §7.8，`v0.3.4` 归档见 §7.7，`v0.3.1` 归档见 §7.6，`v0.3.0` 归档见 §7.4），`0.2.7` 按 90 天退场窗口执行。
3. **破坏性变更（Breaking Change）立宪门禁**：
   - 凡删除必填字段、收紧现有枚举导致 `N-1` 客户端拒收、更改 `frozenPlanDigest` 规范化算法、提高 `eventSchemaVersion` 或调整席位/资产主键格式，一律界定为**破坏性变更**。
   - 破坏性变更必须：① 先在 `Sage-Native-soul` 单独立项新 `D-NN` 决策并冻结迁移回填方案（对齐 `P-10`）；② 新增并列主版本契约文件（如 `*-v2.schema.json`）与新路由前缀/版本协商头，保留 `v1` 与 `v2` 双栈并行度过完整弃用窗口；③ 对低于最低安全基线的旧桌面客户端，云端明确返回结构化升级拒绝码（`426 UPGRADE_REQUIRED` 或契约级 `HOST_VERSION_UNSUPPORTED`），绝不返回模糊 `500` 或静默丢弃用户操作。

---

<a id="ga-constitution-checklist"></a>

## 四、Wave 1 Desktop + Store V2 月底正式发版（GA）三仓宪法核验表

> **切正式 GA Tag 的硬门禁声明**：`Wave 1 Desktop + Store V2` 月底正式发版（GA）必须在同一冻结提交上逐项完成以下 **8 条机器可验硬标准**并留存可复验机器证据后方可切正式 GA Tag。任一条为未验证、待实测、待书面批准或仅口头确认时，按 Fail-Closed 原则**禁止切 GA Tag**；本表状态列严格区分「已闭环 / 基线已对齐 / 待实测 / 待书面批准」，严禁以设计契约、静态文档或局部单测替代真实运行证据。双七维门禁 `GATE-ADM-7D`（供给准入）与 `GATE-RUN-7D`（运行就绪）仍按各自契约口径独立执行。

| # | 硬标准 | 硬验收判据 | 机器证据 | 当前状态或缺口 |
| :---: | :--- | :--- | :--- | :--- |
| ① | 三仓 `contracts-pin.json` 100% 锁步对齐（Soul + Store + Desktop `Epoch 1.6` `51/51`） | `Sage-Native-soul`、`Sage-2.0` 与 `Sanbao` 三仓同锁 `contract_epoch: 1.6`、`51/51 pinned`（`35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`），永久终结 `44/51` 过渡窗，双角色 `verify-pin` 各自校验 `PASS`。 | `shasum -a 256 docs/contracts/contracts-pin.json`（`35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`）；`node scripts/check-contracts.mjs --self-test`（`51 pinned files verified`）；双角色 `verify-pin` Store `51/51` + Desktop `51/51 PASS`。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典 · `FREEZE-D77-v0.4.2-20270101`）**：**史上首次三仓 100% `Epoch 1.6 (51/51)` 锁步对齐**（`Sage-Native-soul` 契约锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`，前序 `8c64f22cc63278bee2ebe86935de7a7898d0250b`；`Sage-2.0 v0.4.2 @ e2b92843bf2ef4aefc9965b503b795d9e12ce7bf`，tag obj `d1278ed79e0e688276008cf4948b2a938865cf0d`；`Sanbao v0.4.2 @ f7428a1e2df135e6259287d21e53c0d1e041be41`，tag obj `ea893cc33f0faec761831745f0e25a2f423e82e0`，构建源 `3d21e1ad99f4e31d0e335a9e16e771d35f01bae4`）；`44/51` 过渡窗永久终结；既有 `[0..47]` 48 份受锁契约与 `docs/contracts/` 零改动。 |
| ② | `DEV-00 / D-67 / D-78` 四包 `0 oral-relayed`（`WP-D03-02` 维持 Wave 2 冻结不扩面） | `WP-D03-01`、`WP-D03-02`、`WP-D04-05`、`WP-D01-06` 四包 `docs/evidence/dev-00/WP-*.md` YAML 头 `signoff_mode` 均为 `verified-written`，`0 oral-relayed`；`WP-D03-02` 严格维持 Wave 2 冻结排除，不向下一包或下一波扩面。 | 下游 `Sage` 仓 `docs/evidence/dev-00/` 四份证据卡与 `README.md` 索引；`node scripts/check-evidence-sync.mjs`；[治理台账 §三](sage-governance-ud-gap-signoff-ledger-stable.md#d67-signoff-gate) 与 [§7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典）**：`0 oral-relayed`；`WP-D01-06.md` 与 `WP-D08-10.md` YAML 头为 `status: stable`、`signoff_mode: verified-written`；`WP-D03-02` 严格维持 Wave 2 冻结排除不扩面；`DV-1..4` `4/4 CLOSED`；`S-Q4` 已完成三权实名签认（周健 / 职音 / 李梁），仍待生产开通 3 个 `is_staff` 账号（`blocked_on_human_input=true`，见 [raci-roster.yaml](../governance/raci-roster.yaml)）。 |
| ③ | 卖家可见面 `D04-05 v1.4`（24 条）与净室 `clean-room-audit` 零违规 | 桌面工作台与 Store V2 卖家操作面执行 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 全量 `24/24` 条规则（23 `hard_block` / 1 `ui_warning`）零违规；`Sage-2.0` `tests/clean-room-audit.py` 在 `scripts/gate.sh` full 常驻阻断 `BOS` / `SRC-015` 等受限源，净室扫描 `0` 泄漏。 | `docs/contracts/sage-d04-05-seller-sanitization-v1.json`（全 `24` 条规则）；`Sage-2.0 v0.4.2` `PG16` `gate.sh full`（`22/22 PASS, skipped=0, backendModuleCount=66, finishedAt=2027-01-01T14:12:25Z`）。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典）**：`D04-05` 全量 **24/24** 条规则零违规 + `clean-room-audit` 在桌面端与 `Sage-2.0 v0.4.2`（`PG16 22/22`，`backendModuleCount=66`）均 `0` 违规；`DV-1..4` **4/4 CLOSED（0 open deviations）**。 |
| ④ | `RG-01 .. RG-07` 真实 SQLite `7/7`、`ADR-0735..0738` `96/100`、双仓 CI 与现网诚实终验（`v042-live-verdict.json`） | `RG-01 .. RG-07` 真实 SQLite `7/7` 全通；`ADR-0735..0738` 加固达标；双仓 CI 绿灯；诚实记录 `v042-live-verdict.json` 全部通过项与任何未通过项（零 `Google Chrome.app`、零伪造全绿）。 | [sage-matter-event-replay-v1.schema.json](../contracts/sage-matter-event-replay-v1.schema.json)；[Audit-R2 封账台账](../governance/sage-audit-r2-136-closure-ledger-stable.md)；`ADR-0735..0738`；`v042-live-verdict.json`（SHA-256 `795f2dd7dbd09320a38676eccba66aae6fae95f17c2ee48e17b60e4bb0583447`）；[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)。 | **已诚实封典（2027-01-01 Wave v0.4.2-Soul · `allPassed=false` 留痕交接）**：`RG-01..RG-07` `7/7` 正例 + `7` 反例；`ADR-0735..0738` **`96/100`** 计分卡（基线 `4e0831a4941d28c0f017745616af43f38a08ec55`，`v0.4.2` `desktop-bundle.js = 3,613,748 B`）；双仓 CI 全部绿灯：`Sanbao` `53122136266 success`、`Sage-2.0` `53150040971 success`。现网 `v042-live-verdict.json` 诚实记为 **`allPassed=false`**（`failedChecks=["step3f_revocation_code_propagation_and_relogin_cta"]`：1 项非安全客户端 `D-72` 并发 UX 竞态交接 `Sanbao` `Wave v0.4.3-Prep`）；公网分发、`/store/` `0` 404（`40` 响应）、`D-69.1` 手机直通 `200`、中文 HTML5 OIDC 回调 `200`、`?pack=` 四档锁死、`D-72` 安全截断与 `0` 重试风暴、零 `Google Chrome.app` 与双库 `0` 金丝雀残留全部 `PASS`。 |
| ⑤ | 桌面端 `assets/sage/manifest.json` 权利/商标/视觉批准与 Atelier 3.0 商务默认态 | `Sage` 桌面仓 `assets/sage/manifest.json` 权利、商标、视觉三项经创始人正式书面批准解封；Atelier 3.0 商务默认 `light` 主题（`#F8FAFC`、`bleed=0`、`A01 .wf-card 14px`）。 | `assets/sage/manifest.json` 资产清单与版本指纹；创始人正式书面批准记录（见治理台账 §7.3）；[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典；沿用 `v0.3.0` 批准解封基线）**：`rights/trademark/visual = approved`、`approvedBy` Jian Zhou、`approvedAt = 2026-12-23T10:01:16.772Z`、`releaseGate.status = unblocked`、`manifestCanonicalSha256 = 90ad757330efd75436447dd8d768cfe060029c6e659dac3a754e46e532118695`；`v0.4.2` 首启商务默认 `sage` / `light` / `#F8FAFC`（`warmBleed=false`）。 |
| ⑥ | 组装态 `Sage.app`（`arm64`）Developer ID（`KUCMBTLGS8`）双公证装订与五大公证真包终验 | Developer ID（`KUCMBTLGS8`）签名有效；Apple Notarization 公证与 `stapler validate` 通过；如实报告五大公证真包终验各项读数与 `XREPO-02` 拆分。 | 双公证 Submission ID 与 `64` 位 `SHA-256`；五大公证真包终验输出（见[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)）。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典；`XREPO-02` 诚实拆分）**：`Sage.app`（`KUCMBTLGS8`）Submission ID `768641be-14f0-43e2-9020-7e67afe4ecda`（`Accepted` + `stapler`，`appTreeSha256 = ac4733d62f3655d021ebe95db38b48e14f45e9d69dd3fb7f0b0a16b27cf04b1f`）；`Sage-0.4.2-arm64.dmg` `458,444,770 B` SHA-256 `615a77008349b2744d806f03f78e6b29e36bd2bf144c97653a26b7dcfd358630`（`f7f7e362-086a-4d75-a11f-4cc0d90f10cf` `Accepted` + `stapler`）；`Sage-0.4.2-mac.zip` `324,868,294 B` SHA-256 `5c309102d52021bcda3304dff1944539c83d10563990b8ad40c1a65050238076`；`sanbao-v2-crowdtest-0.4.2.tar.gz` `3,970,837 B` SHA-256 `b3f2e11b986dda5d9fc4b097c50bddc952bb0545b604d7b3e3bfde847cfb3a4c`（`tarEntries=444`）；五大真包终验全部 `exit 0`（① `accept-dmg passed=true` + 空根 `baseline` + 中文回调；② 真系统钥匙串 `keychainMode=system` / `mockKeychain=false` + `root-ownership-matrix` `artifact_valid=true / 5/22 verified / 17/22 partial / 0 gap / release_verified=false / passed=false`；③ `sage://` `[AP-20270101-COLD01, AP-20270101-COLD02]` 早期 FIFO `unobservable`；④ 组件级 `0.4.1 -> 0.4.2` `324,868,294 B` `302` 流式 SHA-256 `installActionInvoked=false`；⑤ `agent-desktop 1.4.1` `48/48 PASS`）。 |
| ⑦ | 自动更新源 `latest-mac.json` Draft 2020-12 校验、双制品 `immutable` / `HTTP 206` 与公网实测 | `latest-mac.json` 通过 Draft 2020-12 + RFC 3339 FormatChecker（`0 errors`）；`.dmg` / `-mac.zip` 返回 `200` + `immutable` + `HTTP 206` Range；`store.sagegogo.com/.well-known/oauth-protected-resource/mcp/v1` 返回 `HTTP/2 200` + `no-cache` + `X-Robots-Tag`。 | [sage-desktop-update-feed-v1.schema.json](../contracts/schemas/sage-desktop-update-feed-v1.schema.json)；公网实测原始响应（见[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)）。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典）**：① `https://sagegogo.com/releases/latest-mac.json` `1,007 B` SHA-256 `7f1532162d3695f3fcb648cf3b11bc25ec34b8e2b97cab8ac0bb1a7ca6f655cc`（`currentRelease = "0.4.2"`、`HTTP 200`、`no-cache`、`0 errors`）；② `Sage-0.4.2-arm64.dmg`（`458,444,770 B`）与 `Sage-0.4.2-mac.zip`（`324,868,294 B`）均 `HTTP 200` + `immutable` + `HTTP 206`；③ RFC 9728 `https://store.sagegogo.com/.well-known/oauth-protected-resource/mcp/v1` → **`HTTP/2 200`**（`no-cache`、`X-Robots-Tag` 沿用已验基线）。 |
| ⑧ | `Billing-0` 上线前加固、零实扣保护锁与 `Audit-R2` `141/141` 终章封账 | `Billing-0` 商业目录加固、`verify_1c` 退役、`?pack=` 四档锁死与 `LIVE_CHARGE=False` 保护锁就绪；`Audit-R2` 136 项 + 5 补项全部核销 `0 OPEN`（`0 B` 漂移）。 | [sage-commercial-catalog-purchase-2026-12.v1.json](../contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json)；[sage-audit-r2-136-closure-ledger-stable.md](../governance/sage-audit-r2-136-closure-ledger-stable.md)。 | **VERIFIED-GA（2027-01-01 Wave v0.4.2-Soul · `v0.4.2 GA` 封典）**：`Billing-0` 加固就绪（`verify_1c` `retired`、`8` 项商业目录 / `12` 已发布产品版本、`?pack=` 四档点数包锁死且 `proQuotePosts=0`、blockers `["ENTITLEMENTS_NOT_CONFIGURED", "CHANNEL_NOT_CONNECTED"]`）；`catalogCheckoutEnabled=false`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`（Wave 4 保护锁，外部 `L2-L4` 写关闭、首批前台自助退款开关维持 `False`）；`Audit-R2` **`136/136 + 5/5 VERIFIED (0 OPEN)`**（锚定不可变 `v0.3.1` 历史封账，`0 B` 漂移）；`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06` 维持 Wave 2 战略缓办完整无改。 |

> **2027-01-01 Wave v0.4.2-Soul `v0.4.2 GA` 封典归档与三仓同源锚点（`FREEZE-D77-v0.4.2-20270101`）**：
> - **三仓 `v0.4.2 GA` 同源锚点与史上首次 100% `Epoch 1.6` 锁步**：`Sage-Native-soul` `Contract Epoch 1.6`（`51/51 pinned`、27 份 Schema，`35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`，契约锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`，前序 `8c64f22cc63278bee2ebe86935de7a7898d0250b`）；`Sage-2.0 v0.4.2 @ e2b92843bf2ef4aefc9965b503b795d9e12ce7bf`（tag obj `d1278ed79e0e688276008cf4948b2a938865cf0d`，`PG16` `gate.sh full 22/22 PASS, skipped=0, ok=true, worktreeClean=true, backendModuleCount=66, finishedAt=2027-01-01T14:12:25Z`，`Store Gate` CI `53150040971` `success`）；`Sanbao v0.4.2 @ f7428a1e2df135e6259287d21e53c0d1e041be41`（tag obj `ea893cc33f0faec761831745f0e25a2f423e82e0`，构建源 `3d21e1ad99f4e31d0e335a9e16e771d35f01bae4`，预备 `143a6a58ad07afbf90b68515705bae70dbe794c9`，`ADR-0737/ADR-0738`，`desktop-bundle.js = 3,613,748 B`，`gate` CI `53122136266` `success`）。三仓同锁 `51/51` 双角色 `verify-pin` 全部 `PASS`，永久终结 `D-84` `44/51` 过渡窗。
> - **Apple 双公证与发行制品**：`Sage.app`（`KUCMBTLGS8`）`768641be-14f0-43e2-9020-7e67afe4ecda`（`Accepted` + `stapler`，`appTreeSha256=ac4733d62f3655d021ebe95db38b48e14f45e9d69dd3fb7f0b0a16b27cf04b1f`）；`Sage-0.4.2-arm64.dmg` `458,444,770 B` SHA-256 `615a77008349b2744d806f03f78e6b29e36bd2bf144c97653a26b7dcfd358630`（`f7f7e362-086a-4d75-a11f-4cc0d90f10cf` `Accepted` + `stapler`）；`Sage-0.4.2-mac.zip` `324,868,294 B` SHA-256 `5c309102d52021bcda3304dff1944539c83d10563990b8ad40c1a65050238076`；`latest-mac.json` `1,007 B` SHA-256 `7f1532162d3695f3fcb648cf3b11bc25ec34b8e2b97cab8ac0bb1a7ca6f655cc`（`currentRelease="0.4.2"`, `HTTP 200`, `no-cache`, `0 errors`）；`sanbao-v2-crowdtest-0.4.2.tar.gz` `3,970,837 B` SHA-256 `b3f2e11b986dda5d9fc4b097c50bddc952bb0545b604d7b3e3bfde847cfb3a4c`（`tarEntries=444`）；`ga-handoff-manifest.json` `972 B` SHA-256 `fa090bab19dbc7f97e8efe14c95fc3249ed92b64d1b379e7b35d83692f19bc7c`。
> - **五大真包终验、现网诚实判词与 `Audit-R2 141/141`**：`ADR-0735..0738` `96/100` 计分卡与五大公证真包终验全部 `exit 0`（含 `agent-desktop 1.4.1` `48/48 PASS`）；`v042-live-verdict.json`（`5,277 B`，SHA-256 `795f2dd7dbd09320a38676eccba66aae6fae95f17c2ee48e17b60e4bb0583447`）诚实记为 **`allPassed=false`**（`failedChecks=["step3f_revocation_code_propagation_and_relogin_cta"]`：1 项非安全客户端 `D-72` 并发 UX 竞态已交接 `Sanbao` `Wave v0.4.3-Prep`；其余公网分发、`/store/` `0` 404、`D-69.1` `200`、中文回调 `200`、`?pack=` 四档锁死、`D-72` 安全截断与 `0` 重试风暴、双库 `0` 金丝雀残留全部 `PASS`）；`Audit-R2` **`136/136 + 5/5 VERIFIED (0 OPEN)`**（[sage-audit-r2-136-closure-ledger-stable.md](../governance/sage-audit-r2-136-closure-ledger-stable.md)，锚定 `v0.3.1` 历史封账，`0 B` 漂移）。
> - **诚实边界保持**：`XREPO-02` 拆分维持 `artifact_valid=true` / `keychainMode=system` / `mockKeychain=false` / `5/22 verified, 17/22 partial, 0 gap` / `release_verified=false` / `passed=false`；`Drill-5` 早期 FIFO `unobservable`、`Drill-4/6B` 组件级演练（`installActionInvoked=false`）；`S-Q4` `blocked_on_human_input=true`（三权实名已签认，仍待生产开通 3 个 `is_staff` 账号，见 [raci-roster.yaml](../governance/raci-roster.yaml)）；`Billing-0` 加固就绪（`verify_1c` `retired`、`8` 项商业目录 / `12` 已发布产品版本、`catalogCheckoutEnabled=false`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`、`LIVE_CHARGE=False`、外部 `L2-L4` 写关闭、首批前台自助退款开关维持 `False`）；`v0.4.2` 详账见[治理台账 §7.11](sage-governance-ud-gap-signoff-ledger-stable.md#wave-v042-soul-closure)，`v0.4.1`、`v0.3.4`、`v0.3.1` 与 `v0.3.0` 封典读数分别保留在 `§7.8`、`§7.7`、`§7.6` 与 `§7.3–§7.4`。
