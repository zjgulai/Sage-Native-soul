---
title: Sage Native AgenticOS｜UD/GAP 统一追踪、口头补签与净室治理台账
doc_type: architecture
module: sage-native-soul
topic: governance-ud-gap-signoff-ledger
status: stable
created: 2026-12-19
updated: 2027-01-01
owner: self
source: human+ai
---

# Sage Native AgenticOS｜UD/GAP 统一追踪、口头补签与净室治理台账

本台账将原维护于仓外电子表格中的 **`UD-01～UD-30` 统一决策清单**、**`GAP-01～GAP-20` 架构实现缺口清单**、**`D-67` 口头签认限期补签门禁**及 **`D-78 / D-63` Clean-Room 净室隔离扫描记录**正式内化为本仓唯一受 Git 版本追踪的治理台账，彻底遵循「一条事实只有一个家」。

- **上游裁决权威**：[决策、案例与方案总册（D-01～D-86 历史主册）](sage-decisions-native-agenticos-stable.md)＋[D-87 / D-88 独立增量裁决](../decisions/D-87-constitution-unification.md)（共 88 项） · [标准经营术语表（106 项）](../../CONTEXT.md)
- **关联工程标准**：[PRD 总纲](../product/sage-prd-native-operating-system-master-stable.md) · [全模块与专业节点详案](../product/sage-prd-modules-and-nodes-spec-stable.md) · [六仓 MECE 审计报告](sage-audit-six-repo-mece-capabilities-stable.md) · [六类接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) · [跨产品契约真源](../contracts/README.md)
- **下游双产品仓只读对账锚点（2026-12-18 采样）**：
  - `Sage-2.0`（Sage Store 供给站）：代码台账基线 `main @ abc5ce6`（生产同源切流镜像锚点 `5e46681c`）
  - `Sanbao`（`Sage.app` 桌面经营主场）：代码台账基线 `main @ d8b04e2`（含 `ADR-0681`、`ADR-0682`、`ADR-0687`）

> **诚实证据纪律**：架构裁定、JSON Schema 契约锁或门禁框架落地，绝不等同于生产内容已上架、经营收益已验证或商业实扣已开启。凡涉及真实业务参数、独立人工复验或波 2 真实资产载荷未闭环之处，一律在本台账显式保留「部分闭环 / 待实证」边界。

---

<a id="ud-ledger"></a>

## 一、`UD-01～UD-30` 统一待裁/已裁追踪总表（全量 30 项）

| 编号 | 类别 | 级别 | 决策事项与核心裁定口径 | 权威锚点 | 下游双仓代码与门禁实态（`Sage-2.0` / `Sanbao`） | 当前状态与诚实边界 |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `UD-01` | 治理边界 | P0 | 跨租户协作授权、共享边界与责任归属（原 `OD-01`）：各租户治理主体双向签署 JSON 信封、字段级白名单、责任留原租户、撤回设 30 天观察期清退。 | [D-65](sage-decisions-native-agenticos-stable.md#d-65) · [D-82](sage-decisions-native-agenticos-stable.md#d-82) · [D-86 #17](sage-decisions-native-agenticos-stable.md#d-86) | 规则与四条拒绝路径（`XT-01..04`）已冻结；`CrossTenantGrant` 模型与最小拒绝门挂首批 `WP-D01-02/03`，两仓源码尚未实装表结构。 | **已裁 · 待 `WP-D01-02/03` 编码验收** |
| `UD-02` | 范围排期 | P0 | 首批 18 包范围、目标产品仓与两波切分：波 1 层 0 共 13 包、波 2 层 1 共 5 包，目标仓锁定 `Sanbao` 壳层/内核与 `Sage-2.0` 目录。 | [D-62](sage-decisions-native-agenticos-stable.md#d-62) · [D-86 #23](sage-decisions-native-agenticos-stable.md#d-86) | `Sanbao` 已建 `docs/evidence/dev-00/` 14 份准入档案；首批 13 个空依赖数组仍须在各包编码前按接口级依赖补齐。 | **已裁 · 逐包过 `DEV-00` 推进中** |
| `UD-03` | 采用许可 | P0 | 首批 56 条来源行许可三查与 `BOS` 3 行（`SRC-009/015/179`）禁抽替代：`SRC-015` 改走独立净室设计，`red` 维持禁抽。 | [D-63](sage-decisions-native-agenticos-stable.md#d-63) · [D-78](sage-decisions-native-agenticos-stable.md#d-78) · [D-86 #15](sage-decisions-native-agenticos-stable.md#d-86) | `Sage-2.0` 已落净室六维 `OperatingScope`（`store_operating_scope.py` / `scope-validator.ts`，依 [D-87.4](../decisions/D-87-constitution-unification.md) 勘正）与实时禁词拦截；`Sanbao` `WP-D01-06.md` 已于 2026-12-22 由李梁完成 7 字段净室扫描书面签认（`D-78` 闭环）。 | **已裁 · 净室审查签认已闭环（2026-12-22，见 §四）** |
| `UD-04` | 领域模型 | P1 | `DutySlot / CapabilityCandidate / CompetencyEvidence`（第 23～25 核心实体）DDL、索引、迁移与 API Schema。 | [D-60](sage-decisions-native-agenticos-stable.md#d-60) · [D-86 #22](sage-decisions-native-agenticos-stable.md#d-86) | **双层分域澄清**：`Sage-2.0` `desktop_governance.0002_ud04_capability_ledger` 已落三张不可变触发器表，但属**云端供给侧准入与技术门禁台账（`M2`）**；企业控制面按 `OperatingScope` 评定 `M3→M4` 胜任力的正统三实体待随 `control_plane` 交付。 | **已裁分域 · 控制面三实体 DDL 待建** |
| `UD-05` | 能力边界 | P1 | `DUTY-AGT-004-01` 是否新增原子能力与 `DUTY-AGT-049-02` 单一 owner：前者保留显式职责缺口（不扩 109 项），后者保留 6 项局部步骤映射缺口。 | [D-60](sage-decisions-native-agenticos-stable.md#d-60) · [D-86 #22](sage-decisions-native-agenticos-stable.md#d-86) | 保持 10 域 36 子模块 108 原子能力基数零膨胀；待 16 槽 fixture 实跑复盘后再议是否另立新决策。 | **已裁冻结 · 维持 108 能力基数** |
| `UD-06` | 评测校准 | P1 | 16 槽 68 个 fixture 与首链 9 槽 36 个 fixture 的样本执行、硬门 100%＋功能 ≥80% 校准及失败复盘。 | [D-60](sage-decisions-native-agenticos-stable.md#d-60) · [D-86 #1, #22](sage-decisions-native-agenticos-stable.md#d-86) | 评测阈值与复核人隔离规则已冻结；68 + 36 个具体合成夹具尚未完成两轮实跑与独立签认。 | **规则已裁 · 待实跑两轮盲测** |
| `UD-07` | 来源质量 | P2 | 第六仓 `paper_to_skills` 90 行能力映射台账的业务质量复核 owner 与更新机制（先 `candidate` 13 行 100%，`supporting` 57 行抽样 ≥20%）。 | [D-61](sage-decisions-native-agenticos-stable.md#d-61) | 映射快照已固化于审计报告与 `M0→M4` 净室晋级阶梯；业务 owner 逐行人工 `review_status` 回写待执行。 | **原则已定 · 待业务 owner 抽检回写** |
| `UD-08` | 产品商业 | P1 | 许可主体、席位/店铺并发用量及计费模式：专家模板按「模板 × 治理 `Tenant`」周期订阅（付款挂 `BillingAccount`），工作流按合格成果计 Credits；SaaS 固定期限套餐与弹性点数包正式目录已由 `UD-29` 冻结（见 [§六](#ud29-commercial-freeze)）。 | [D-85 #8–11](sage-decisions-native-agenticos-stable.md#d-85) · [D-86 #2](sage-decisions-native-agenticos-stable.md#d-86) | SaaS 套餐（`pro/pro_plus/ultra/teams/enterprise`）与 4 档点数包按 `purchase-2026-12` 进入真钱开售；Store 8 条工作流仍维持 `preparing`（`price_placeholder=True`）待 `store-official` 评审激活，`Tenant` 组织模板订阅权益表待 Wave 3 交付。 | **SaaS 定价已冻结 · 工作流与模板计费仍待激活** |
| `UD-09` | 产品商业 | P1 | 退款申诉、受控取消生效与未知预留释放期限：取消即时阻止未派发步骤，停止执行与预占释放分账核验（`D08-08`），3 天申诉复核闭环；正式购买与退款条款由版本键 `purchase-2026-12` 冻结（见 [§六](#ud29-commercial-freeze)）。 | [D-12 E57/E98](sage-decisions-native-agenticos-stable.md#d-12) · [六类标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) | `Sage-2.0` `store_v2_trial_remote.py` 已实现 `build_d08_08_stop_release_audit`；`purchase-2026-12` 已锁定 24h 零消耗全退、未开始顺延单全退、年付折算退未开始整月与首批前台自助退款开关保持 `False`（走客服核验 + 商户后台原路退 + 账本核减）。 | **机制与 `purchase-2026-12` 退款条款已冻结** |
| `UD-10` | 数据合规 | P1 | 数据驻留、托管留存与成果取回期限（日志/缓存/交付物/审计分级最短保留，到期不阻碍取回已交付合法成果）。 | [D-81 `P-01`](sage-decisions-native-agenticos-stable.md#d-81) · [D-83](sage-decisions-native-agenticos-stable.md#d-83) · [D-86 #8, #18](sage-decisions-native-agenticos-stable.md#d-86) | `Sage-2.0` 上传通道已设 24h 签名拉取与 30 天文件留存清理；服务端指标 30d / 日志 90d / 审计告警 365d 已由 `D-86` 定锚，完整合规矩阵归 `DEV-10 P-01`。 | **基线已裁 · `DEV-10 P-01` 承接深化** |
| `UD-11` | 责任安排 | P0 | 能力制作、Sage 接入、独立验收与发布四项责任落位及利益冲突回避：制作=周健、接入=Sage 研发、独立验收=李梁（禁自签/禁同会话）、发布=企业方。 | [D-64](sage-decisions-native-agenticos-stable.md#d-64) · [D-77](sage-decisions-native-agenticos-stable.md#d-77) · [D-86 #13](sage-decisions-native-agenticos-stable.md#d-86) | `Sage-2.0` `StoreOfficialReviewRecord` 已由数据库双重 `CheckConstraint` 物理封死三权兼任（返 `409 SEPARATION_OF_DUTIES_VIOLATION`）；生产库 `is_staff` 实名账号待开通。 | **已裁并落 DB 硬约束 · 生产待配 3 实名号** |
| `UD-12` | 分类口径 | P2 | 六类能力与卖家十类经营问题目录的具体词条及「多域 / 真正通用」判据（未分类或空值禁入通用入口）。 | [D-12 E37–E47](sage-decisions-native-agenticos-stable.md#d-12) · [模块详案 C.3.1](../product/sage-prd-modules-and-nodes-spec-stable.md) | 详案已补齐三维双向分类学映射表；`Sage-2.0` 目录当前仍使用 8+2 组织业务域，待波 2 对齐卖家十类问题导购词表。 | **标准已定 · Store 导购词表待波 2 对齐** |
| `UD-13` | 分类口径 | P2 | 兼具方法复用与作业交付特征资产（Skill vs 工作流）的归属判据：按「是否交付可独立验收经营子结果」划分，兼有型归工作流并引用原子 Skill。 | [D-12 E46–E47/E89/E91](sage-decisions-native-agenticos-stable.md#d-12) · [六类标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) | `Sage-2.0` `store_v2_registry.py` 已实现工作流通过 `deps_all` 引用原子 `skill`（如 `user-sentiment-analysis -> review-topic-clustering`）。 | **已裁并落注册表结构** |
| `UD-14` | 工程适配 | P1 | JSON Schema 2020-12 契约的跨端真实映射、HMAC 签名信任链与服务端租户隔离验证。 | [D-68](sage-decisions-native-agenticos-stable.md#d-68) · [D-74](sage-decisions-native-agenticos-stable.md#d-74) · [契约真源](../contracts/README.md) | `docs/contracts/` 已锁 36 份文件 SHA-256（`contracts-pin.json`）；`Sage-2.0` 与 `Sanbao` 均已落 HMAC-SHA256 验签与消费测试，统一收敛双 Schema 并补全包体载荷桥（`Epoch v1.3`）。 | **部分闭环 · `Epoch v1.3` 契约与载荷桥收敛** |
| `UD-15` | 工程适配 | P1 | 桌面唤起导入、独立会话身份映射、只读状态查询与分项四态回执完整性。 | [D-69](sage-decisions-native-agenticos-stable.md#d-69) · [D-74](sage-decisions-native-agenticos-stable.md#d-74) · [D-86 #7, #11](sage-decisions-native-agenticos-stable.md#d-86) | `Sanbao` `ADR-0687` 已实现 `sage://store/access-plan` 深链、一次性 claim ticket 拉取、5 类幂等挂载与回执持久化重传队列；桌面首登静默建档待 `Sage-2.0` 实装。 | **桌面挂载已闭环 · 云端静默建档待建** |
| `UD-16` | 专业验收 | P2 | 客户私有知识源与专家模板知识需求清单的四要素（代表任务、适用条件、证据、验收）组合一致性核验。 | [D-12 E50–E51/E92/E95](sage-decisions-native-agenticos-stable.md#d-12) · [六类标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) | `Sanbao` 已支持 `.sagepack` Ed25519 验签导入与六层知识权属作用域映射；企业私有源多源冲突一致性核验留待企业接入阶段按 `D-43` 实测。 | **标准已定 · 待企业私有库接入实测** |
| `UD-17` | 供给范围 | P1 | 首期官方供给、合成样例试用及公开目录边界：自建官方优先，公开面区分可运行、筹备（`preparing`）与显式缺口（`explicit_gap`），禁第三方自由上架。 | [D-12 E16/E27/E65](sage-decisions-native-agenticos-stable.md#d-12) · [D-66](sage-decisions-native-agenticos-stable.md#d-66) | `Sage-2.0` 已上线 25 项六类注册表（含显式缺口拦截 `422 EXPLICIT_GAP_NOT_MOUNTABLE`）与合成沙盒试用 `/api/store/v1/trials/synthetic`；线上 8 条工作流仍全部保持 `preparing`。 | **框架已上线 · 波 2 受控点亮待审批** |
| `UD-18` | 执行安全 | P1 | 确认重核、幂等键适配与条件有效期：不设全生态单一硬编码时限，由各权威方按版本冻结参数（缺参数阻塞操作）；接入票据与计划设明确 TTL。 | [D-12 E98](../api/sage-standard-six-type-access-and-acceptance-stable.md) · [D-86 #9, #11](sage-decisions-native-agenticos-stable.md#d-86) | `Sage-2.0` 已冻结 `AccessPlan` TTL=24h、一次性 `claim_ticket` TTL=5min、`claimed_pending` 超时=15min；外部商业连接器写动作确认有效期随具体连接器版本冻结。 | **接入层已固化 · 外部写连接器按版冻结** |
| `UD-19` | 测试授权 | P0 | 被测环境、合成租户账号、测试数据模版（`DR-01～17`）与零人民币费用上限冻结。 | [D-64](sage-decisions-native-agenticos-stable.md#d-64) · [D-76](sage-decisions-native-agenticos-stable.md#d-76) · [D-86 #12](sage-decisions-native-agenticos-stable.md#d-86) | 已冻结被测基线 `Sanbao@d8b04e2`（0.2.11 测试构建）+ `Sage-2.0@abc5ce6`、费用上限 `0` 与首批 8 个高价值场景（`C01/C10/C12/W01/W03/H02/H10/L02`）；待填毕 `DR-01～17` 实跑写入 `acceptance-ledger.v1`。 | **已裁冻结 · 待填 `DR-01～17` 实跑 8 场景** |
| `UD-20` | 来源口径 | P2 | 114 个盘点仓中未进入筛选矩阵的 52 仓处置口径：维持备选池，不并入首批；未来确需引用时逐仓走来源评估与许可三查。 | [D-63 待确认 3](sage-decisions-native-agenticos-stable.md#d-63) · [D-86 #23](sage-decisions-native-agenticos-stable.md#d-86) | 追溯底稿 `repositories_not_in_matrix=52` 已锁定隔离，首批零引用。 | **已裁闭环** |
| `UD-21` | 来源口径 | P1 | 来源与许可统计分母统一：总盘点 `114` 仓 = 入矩阵 `62` 仓 + 未入矩阵 `52` 仓；矩阵 `337` 行 = 62 仓 `306` 行 + `SAGE-CORE` 自建占位 `31` 行；卡级贡献边 `1,102` 条（非 `none` `1,046` / 许可关联 `907`）；`SAGE-CORE` 31 行不计入外部缺口。 | 双产品追溯底稿（2026-12-16 历史归档快照，无外链） | 全仓统计口径已按本分母统一对齐，消除 `306 vs 907` 混用。 | **已确认统一分母** |
| `UD-22` | 来源口径 | P2 | `plugin_hub` 对 `D02-03` 存在卡级 `candidate`（`EDGE-0952`）但 337 矩阵未登记边的处置：保留卡级记录并标 `matrix_missing`，不进首批。 | [D-63](sage-decisions-native-agenticos-stable.md#d-63) | 未纳入首批 18 包来源；后续若采用须补矩阵登记与许可三查。 | **已确认隔离保留** |
| `UD-23` | 来源口径 | P2 | 早期覆盖评分（强 88 / 部分 13 / 缺口 7）是否作放行依据：原评分算法未冻结，仅作历史参考；准入放行唯一依据为 108 项证据态与实跑验收。 | [六仓 MECE 审计报告](sage-audit-six-repo-mece-capabilities-stable.md) | 正式四件套全面采用六级证据标尺（`IMPL-GATE / IMPL-PART / SPEC-ONLY / DESIGN / METHOD / GAP`）。 | **已确认不作放行依据** |
| `UD-24` | 来源口径 | P0 | 337 条来源行缺失 `source_revision` 时的冻结口径：并入 `D-63` 待确认 2，首批 56 行施工前逐行冻结源码 commit / 构建指纹，缺版本一律不放行。 | [D-63](sage-decisions-native-agenticos-stable.md#d-63) · [D-86 #23](sage-decisions-native-agenticos-stable.md#d-86) | `Sanbao` `docs/evidence/dev-00/WP-*.md` 启动门 2 已强制记录源修订指纹；其余未开工包施工前逐行补齐。 | **已裁（并入 `D-63` 强制门）** |
| `UD-25` | 术语命名 | P2 | 行动执行控制级 `L0–L4` 与管理决策权阶梯 `L0–L4` 命名隔离：强制使用 `ActionControlLevel` 与 `ManagementDecisionTier` 全称，严禁换算。 | [PRD 总纲 §6.1](../product/sage-prd-native-operating-system-master-stable.md) · [六仓审计 `CON-07`](sage-audit-six-repo-mece-capabilities-stable.md) | 总纲 §6.1 与六仓审计报告 `CON-07` 已建立防混用矩阵。 | **已确认闭环** |
| `UD-26` | 来源口径 | P2 | 矩阵存在但无卡级记录的 4 条边（`SRC-042/055/115/308`）处置：保留原审计记录，不自动晋升为已采用，启用前须补卡级登记与许可三查。 | [D-63](sage-decisions-native-agenticos-stable.md#d-63) | 已锁定在未采用状态（`adopted_sources=0`）。 | **已确认冻结** |
| `UD-27` | 分类口径 | P2 | 108 项原子能力是否强行指派唯一二级子模块字段：维持 10 大域 × 36 二级子模块真实目录结构，不伪造逐行硬指派精度。 | [六仓 MECE 审计报告 §二/§三](sage-audit-six-repo-mece-capabilities-stable.md) | 审计报告与离线蓝图均保持 10 域 / 36 子模块 / 108 原子能力正交结构。 | **已确认闭环** |
| `UD-28` | 来源口径 | P1 | `red` 历史仓禁抽与候选边的关系：`red` 仓因历史凭据与合规风险维持永久禁抽，存在候选边绝不豁免许可与数据门。 | [D-63](sage-decisions-native-agenticos-stable.md#d-63) · [D-86 #23](sage-decisions-native-agenticos-stable.md#d-86) | 与 `BOS` 禁抽同级执行，零代码抽取。 | **已裁永久禁抽** |
| `UD-29` | 价值口径 | P0 | 商业定价、单位经济红线（`VAL-01～04`）与法务退款条款锁已由创始人拍板正式冻结：汇率 `1 USD = 7.30 CNY`、`1 Credit <= ¥0.025`（`¥25.00 / 1,000 Credits`，向上取整）、个人/企业套餐与 4 档点数包（人民币、`renewal: "none"`、`next-midnight-v1`）及 `purchase-2026-12` 退款规则（全表见 [§六](#ud29-commercial-freeze)）；首批 18 包研发验收与真实企业单店转化基线仍严守 [D-75](sage-decisions-native-agenticos-stable.md#d-75) 不以技术通过替代经营收益原则。 | [D-75](sage-decisions-native-agenticos-stable.md#d-75) · [D-85 #13–15, #22](sage-decisions-native-agenticos-stable.md#d-85) · [D-86 #3, #14](sage-decisions-native-agenticos-stable.md#d-86) | **已正式冻结**：SaaS 套餐与弹性点数包进入真钱开售（前台自助退款开关维持 `False`）；明确区分于 **Store 8 条工作流仍维持 `preparing`**（待 `/internal/store-official/` 三权分离评审激活）与 **外部平台 `L2-L4` 高危写穿透仍保持关闭**。 | **`FROZEN (2026-12-19 · purchase-2026-12)`** |
| `UD-30` | 验收口径 | P1 | 双产品图册 25 页 / 67 动作设计提案的正式采用判据：必须逐动作补齐责任主体、权限边界、成功/缺条件/未知三分支、服务端脱敏及真实契约消费测试后方可由 `design_proposal` 升为完成。 | [D-66](sage-decisions-native-agenticos-stable.md#d-66) · [六类标准 E86–E99](../api/sage-standard-six-type-access-and-acceptance-stable.md) | `Sage-2.0` 52 公开路由与 `Sanbao` 13 主入口壳层已上线，但端到端 52 验收场景实跑仍为 `0/52`（见 `GAP-14`）。 | **标准已定 · 按波次逐动作实跑销项** |

---

<a id="gap-ledger"></a>

## 二、`GAP-01～GAP-20` 架构缺口闭合状态总表（全量 20 项）

> 说明：`GAP-01～GAP-08` 对应 [决策总册 §十三](sage-decisions-native-agenticos-stable.md#gaps) 原始八大架构差距（编号与主题永久保留）；`GAP-09～GAP-20` 对应 `D-59～D-86` 跨仓校对新增工程与治理缺口。

| 编号 | 差距主题 | 关联能力 / 模块 / 工作包 | 核验办法与关闭硬条件 | 双仓最新实证进度（截至 2026-12-18） | 当前状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-01` | 交付物验收不能证明经营事项可以结案 | `D03-02/03`、`D09-02`；`M04/M06`；`WP-D03-02` | 重放 `RG-01` 大促双工单 `ACCEPT` 但利润率 8% < 15% 案例，能诚实记录 `outcome_reviewed_missed`，且旧 `v1` 事项不伪造为达标。 | `Sanbao` `ADR-0682` 已将修订级 `conclusion` 更名为 `delivery-accepted` 并新增事项级 `outcome` 与 `matter-outcome-reviewed`（`eventSchemaVersion=2`）；但 8 阶段 `OperatingCase`、观察期计时器（`WP-D03-03`）未建；`WP-D03-02` 已于 2026-12-22 完成 D-67 八要素书面补签（`verified-written`）。 | **部分闭环（单机事项级分离已落且 D-67 补签已闭，工单层未建）** |
| `GAP-02` | 本机持久化不能证明企业工作可以连续运行 | `D03-11`、`D08-05/06`、`D10-02/03`；`SVC-01/08` | 验证 20 个 SKU 分批交付中关机、断网、委托人失权与跨设备续做接责一致性。 | 仍为本机 `$SAGE_ROOT` SQLite 优先；云端 `control_plane`（`D-70/D-81`）与跨时区交班接责（`WP-D03-11`）尚未实装。 | **未关闭 · 待控制面与 `WP-D03-11` 实装** |
| `GAP-03` | 专家目录、能力准入与本次动作许可不是同一事实 | `D05-01/03/10`、`D08-10`；`M07/M09`；`WP-D08-10` | 区分 `design_only` 目录、企业长期专家身份、`GATE-ADM-7D` 准入七维、`GATE-RUN-7D` 运行七维、按范围 `CompetencyEvidence` 与当次 `PolicyDecision`。 | `Sanbao` `ADR-0687` 已在 `capability-registry.ts` 实装 `GATE-RUN-7D` 七维布尔求值并阻断单布尔坍缩；`CONTEXT.md` 已消歧双七维门禁；企业专家长期身份库与 `WP-D08-10` 准入七维档案仍待编码签认。 | **部分闭环（运行七维门禁已落，准入七维与企业专家库待建）** |
| `GAP-04` | 一次动作获准，不能证明所有入口都受约束 | `D08-03/05/06/07`；`SVC-02/03` | 重放 `RG-06` 双仓补发 6 种交错序超额履约=0，登记未受控平行写入口后该范围自动封顶 `L1`。 | 仅本机 `protected-effect-admission` 局部守卫；跨入口 `Execution Broker` 与平行入口 `L1` 自动封顶守卫尚未实装。 | **未关闭 · 待 `SVC-02/03` 与 `RG-06` 实装** |
| `GAP-05` | 单次成功不能证明企业可以持续复用 | `D09-04/05`、`D10-08`；`M06` | 对照两家企业复用配置差异、人工纠正与增量证据；无对照诚实保留「无法归因」，管理分摊独立列账。 | 尚未进入首家真实企业采用与第二家跨企业复用验证（`D-57`）。 | **未关闭 · 待冷启动企业实证** |
| `GAP-06` | 能识别冲突，不等于能替企业选择方案 | `D01-07/08`、`D08-04`；`M11` | 重放 `D-43` 四种多维配置组合，验证录入顺序无关性、违反底线拦截与成组方案交有权人裁决。 | `Sanbao` 有基础 `deterministic-merger`，完整六维 `OperatingScope` 按问题路由决定权与成组方案模拟器待建。 | **未关闭 · 待 `WP-D01-06..08` 实装** |
| `GAP-07` | 岗位版本固定，不证明行业更新能保留企业选择 | `D05-06/12`、`D06-06`；`M03/M07/M08` | 重放 `D-44` 同值不同依据、预警线/观察窗变更与旧版失信隔离四类情形。 | `Sage-2.0` 与 `Sanbao` `AccessPlan` 已锁定三元版本号与复用差异检查，但 `IndustryAdoptionRelation`（`FOLLOW/EXTEND/INDEPENDENT`）受控接续评估器未建。 | **未关闭 · 待 `WP-D05-12` 实装** |
| `GAP-08` | PRD 收口决定已定，不证明企业控制面与闭环已实装 | `D-49～D-58`；全量 `SVC-01～08` | 首批 18 包逐包通过 `DEV-00` 六门与联合启用门，且 `RG-01～RG-07` 七大端到端回放全绿并经独立签认。 | 双仓壳层与契约锁已就位，但 `control_plane` `SVC-01～08` 主体服务尚未迁入建表。 | **未关闭 · 长期总控门禁** |
| `GAP-09` | 16 个新职责槽 68 个 fixture（及首链 9 槽 36 个 fixture）尚未执行 | `D-59/D-60/D-86 #1`；`SVC-07 / M07` | 完成 68 + 36 个合成夹具两轮冻结盲测（硬门 100%＋功能 ≥80%）并由人类责任方＋`AGT-005` 独立签署。 | 评测规格已锁定，实体夹具运行记录为 `0`。 | **未关闭 · 待构建夹具并实跑** |
| `GAP-10` | 9 个 `MGT` P0 治理缺口未补证 | `MGT-001..003` 9 个 `SKILL-MGT-*` 缺口槽 | 9 槽逐项补齐原始治理证据、反例与 4 类 fixture 并经无利益冲突真人＋独立审计签认。 | 规格见模块详案 Part D.7.3，尚无实跑补证记录。 | **未关闭 · 待逐槽补证** |
| `GAP-11` | `DUTY-AGT-004-01` 职责缺口与 `DUTY-AGT-049-02` 无单一原子能力 owner | `D05`；`AGT-004 / AGT-049` | 按 `D-60 / UD-05` 保持显式缺口与 6 项局部步骤映射，待 fixture 实证后专项裁定。 | 文档与蓝图均如实标注缺口，零伪装覆盖。 | **未关闭 · 显式缺口受控冻结** |
| `GAP-12` | 企业控制面 `D-60` 三核心实体 DDL / 迁移 / API 未落 | 领域实体 `#23–25`；`SVC-07` | 在 `control_plane` 交付按 `OperatingScope` 分域的企业职责胜任三表，并与 Store 供给准入账本隔离。 | `Sage-2.0` `0002_ud04_capability_ledger` 仅落了云端供给侧 `M2` 准入凭证表；企业侧 `M3→M4` 胜任三实体尚未建表。 | **未关闭 · 待 `control_plane` 建表** |
| `GAP-13` | `paper_to_skills` 90 行能力映射与预设技能正文缺口未清洗复核 | `D-61`；108 能力 `P` 列；`Sanbao` 预设技能包 | 业务 owner 完成 `candidate` 13 行 100% 复核；预设技能按 `M0→M4` 阶梯补齐净室 `SKILL.md` 与确定性核算器。 | `P` 仓 99.88% 为 LLM 自动标；`Sanbao` 250+ 预设技能仅 23 个具 `SKILL.md` 正文、1 个确定性核算器（`instant-clipper-calc.ts`）。 | **未关闭 · 按 `M0→M4` 阶梯推进** |
| `GAP-14` | Store 52 个运行验收场景实跑数为 `0/52` | 六类接入验收矩阵；全部 `WP-ST-*` | 在 `D-76` 冻结测试实例上先实跑首批 8 个高价值场景并写入 `acceptance-ledger.v1`，严禁以 80 例静态合成校验折算通过。 | 消费端契约单测已跑通，但跨端隔离 staging 联合运行场景仍为 `0/52`。 | **未关闭 · 待 `DR-01～17` 齐备后首跑 8 场景** |
| `GAP-15` | Store 7 项运行时门禁未全量闭合 | `WP-D08-03..11`、`D09-01`；Store V2 接入链 | 逐项验证签名信任链、租户权限与幂等、条件依赖一致性、版本兼容覆盖、确认有效期、多方部分回执恢复与数据驻留成本披露。 | HMAC 签名验签、`partial_blocked` 阻断、`D08-08` 停止与释资源分核已在代码单测层落地；`.sagepack/SKILL.md` 真实包体下发桥与生产端到端核验未闭环。 | **部分闭环（单测门已落，包体桥与联调待闭）** |
| `GAP-16` | 隔离测试环境与 `DR-01～17` 测试数据登记表待填毕激活 | `D-64 / D-76 / D-86 #12` | 周健填毕 `DR-01～17`（2 合成租户 + `TEST-01..03` + 4 角色账号，零真实客户数据），李梁确认签认。 | 被测提交已由 `D-86 #12` 冻结（`Sanbao@d8b04e2` + `Sage-2.0@abc5ce6`），`DR-01～17` 实例表待填。 | **部分闭环（版本已冻，数据表待填）** |
| `GAP-17` | 116 个规划工作包尚未全量过 `DEV-00` 转为 `engineering_ready` | 全量 116 业务/供给包 + `DEV-10` 15 平台包 | 逐包完成 `DEV-00` 六道启动门并获具名独立验收人书面（非口头）签认。 | `Sanbao` 已建 14 份 `DEV-00` 档案，均已于 2026-12-22 完成具名独立验收人书面签认（其中 `D-67` 三包已补齐八要素并升 `verified-written`，`WP-D01-06` 完成 `D-78` 七字段签认）；全量 116 业务/供给包与 `DEV-10` 15 平台包仍待逐包过 `DEV-00`。 | **进行中 · 首批 14 份已签认，其余待逐包过门禁** |
| `GAP-18` | 337 条来源行缺 `source_revision` 且 `BOS / red` 净室隔离记录待签认 | 来源对照 337 行；首批 56 行；`WP-D01-06` | 首批 56 行施工前 100% 冻结 commit 指纹；`WP-D01-06` 补齐 7 字段 `SRC-015` 净室扫描签认（见 §四）。 | `BOS / red` 禁抽已锁死；`Sage-2.0` 序列化层已内置禁词断路器；`WP-D01-06` 已于 2026-12-22 完成七字段净室扫描书面签认（`D-78` 闭环）。 | **部分闭环（`WP-D01-06` 签认已闭；其余来源行 `source_revision` 仍待补）** |
| `GAP-19` | 116 个工作包中 69 包（含首批 18 包中的 13 包）接口级依赖数组为空 | 追溯底稿 `workpackages`；首批 18 包 | 开工前由包主责补齐真实接口/数据/权限依赖并经契约 owner 复核，严禁把空数组当无依赖。 | `D-86 #23` 已定强制前置规则，待 Stage 3/4 与各包 `DEV-00` 档案逐项回填。 | **未关闭 · 开工前强制门** |
| `GAP-20` | 决策总册 §十四含 72 处指向同级兄弟仓的相对链接，公开单仓浏览不可达 | `sage-decisions-native-agenticos-stable.md` §十四 | 维持决策总册 §十四「同级目录结构 + 2026-12-14 快照」显式声明，并在 Stage 4 链接检查门禁中区分仓内必达链接（0 断链）与兄弟仓快照引用。 | 仓内 Markdown 链接与锚点实测 `0` 断链；72 处兄弟仓引用已加快照边界声明。 | **已声明边界 · Stage 4 固化 CI 检查** |

---

<a id="d67-signoff-gate"></a>

## 三、`D-67` 三份口头签认限期补签倒计时门禁表（截止死线：`2026-12-25`）

按 [D-67](sage-decisions-native-agenticos-stable.md#d-67) 与 [D-86 #14](sage-decisions-native-agenticos-stable.md#d-86)，以下 3 个首批工作包曾为口头转达临时准入，**已于 2026-12-22 由具名独立验收人李梁完成可核验书面补签，`signoff_mode` 升为 `verified-written`，限期补签门禁核销**（早于 `2026-12-25` 死线）。

| 工作包 ID | 下游证据卡相对路径（`Sanbao` 仓） | 当前状态 | 制作主责 | 独立验收签认人 | 硬截止日期 | 书面补签必填 8 要素（缺一不可） |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `WP-D03-01` | `docs/evidence/dev-00/WP-D03-01.md` | `verified-written`（2026-12-22 八要素补签闭环；原口头转达临时准入，仅准入契约映射单测） | 周健 | 李梁 | **`2026-12-25`** | 已补齐：`role`、`signer`、`authority_basis`、`subject_sha256`（与预填 `2a507b22…` 一致）、`scope`、`signed_at`、`conflict_declaration`、`evidence_refs`；YAML 头已升 `verified-written` |
| `WP-D03-02` | `docs/evidence/dev-00/WP-D03-02.md` | `verified-written`（2026-12-22 八要素补签闭环；原口头转达临时准入，`D-66` 追认越波实现维持冻结排除） | 周健 | 李梁 | **`2026-12-25`** | 已补齐 8 要素并额外锚定：`ADR-0682` 提交 `643e8d7a5ca5`（tree `adbd3d123a9d818e`，与预填一致）；`<=0.2.11` 回归证据 `GAP01-R2` / `GAP01-R5`（`business-matter-outcome-review.spec.ts`）与 `business-matter-event-store-process.spec.ts:1070-1146` `unsupported-schema` 双侧阻断 |
| `WP-D04-05` | `docs/evidence/dev-00/WP-D04-05.md` | `verified-written`（2026-12-22 八要素补签闭环；原口头转达临时准入，仅准入渲染隔离阳性对照） | 周健 | 李梁 | **`2026-12-25`** | 已补齐 8 要素并核验详案 C.3.2 全集禁用标识符（含 `AGT-/MGT-/DUTY-/P-/UD-/GAP-`）零泄漏（`gate-ui-terminology.mjs` 规则集口径） |

<a id="d67-written-record"></a>

### 三之一、制作方书面确认记录与独立复验预填包（`2026-12-21`，票据 `TKT-F3-01a`）

> **生效与效力边界**：本节为周健（Jian Zhou）制作主责的书面确认，随创始人回执后 `--ff-only` 合入 `main` 生效；合入前不具效力。依 [D-77](sage-decisions-native-agenticos-stable.md#d-77) 制作方不得自签独立验收，故本节仅作制作方书面确认基线（不代行独立验收）；**后续更新（2026-12-22）：独立验收人李梁已完成跨会话独立复验与可核验书面签认，三包 `signoff_mode` 均已升为 `verified-written`，`2026-12-25` 倒计时门禁已核销**（见 §三与下游 `docs/evidence/dev-00/`）。

| 字段 | 记录值 |
| :--- | :--- |
| `role` | 制作主责（`maker`，[D-77](sage-decisions-native-agenticos-stable.md#d-77)）；非独立验收 |
| `signer` | 周健（Jian Zhou） |
| `authority_basis` | [D-67](sage-decisions-native-agenticos-stable.md#d-67) 决定②、[D-77](sage-decisions-native-agenticos-stable.md#d-77)；用户 `2026-12-21` 书面指令（`TKT-F3-01a`） |
| `signed_at` | `2026-12-21` |
| `conflict_declaration` | 声明本人为制作方，不主张独立验收结论，不替李梁签认 |
| 契约基线 | `Sage-Native-soul @ ce84a87`（`v1.0.0-constitution-d86`）`contracts-pin.json` 18 份 SHA-256 锁；`Sage` 与 `Sage-2.0` 两仓 pin 经 `scripts/dev/verify-pin.mjs` 复验各 `18/18` 通过 |
| 被测对象基线 | `Sage` 仓 `main @ c1e46e3f0731`（tree `4fb1dab9cca1`）；`Sage-2.0` 仓 `main @ cc86a07fe07b` |

| 工作包 | 波次（[D-62](sage-decisions-native-agenticos-stable.md#d-62)） | 制作方范围结论 | `subject_sha256`（`Sage` `main` 上 `docs/evidence/dev-00/<WP>.md`） | 追加锚点 | 独立复验 |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `WP-D03-01` | Wave 1 | 首发转正候选（仅准入契约映射单测，不扩面） | `2a507b22a9e840cb6b58ee01e8f14c811a8f98ea933c4a129836f9b7caabf559` | — | 已签认（2026-12-22，见 §三）· 李梁 |
| `WP-D04-05` | Wave 1 | 首发转正候选（仅准入渲染隔离阳性对照，不扩面） | `a77e2f2f53b3ac91cedcdaf2e7ac1a4623b22244adf6da143c674ab4a32c0ed1` | 18 条 D04-05 规则复核见 [§四之一](#clean-room-scan-record) | 已签认（2026-12-22，见 §三）· 李梁 |
| `WP-D03-02` | Wave 2 | **冻结排除**：保留 [D-66](sage-decisions-native-agenticos-stable.md#d-66) 追认的越波实现，禁向下一包或下一波推进，不随 Wave 1 转正 | `dc321b8dddd99c4401d9fa5c33c56f2834b8feb202c72ec3238c8f11ec95216c` | `ADR-0682` 最近提交 `643e8d7a5ca5`（tree `adbd3d123a9d`）；`unsupported-schema` 闭合回归候选证据 `apps/sage-shell/test/business-matter-event-store-process.spec.ts:1070-1139`（已由李梁确认覆盖 `<=0.2.11` 读 `eventSchemaVersion=2`，2026-12-22 完成八要素书面补签（见 §三） | 已签认（2026-12-22，见 §三）· 李梁 |

- **复验口径**：`subject_sha256` 为制作方预填基线；2026-12-22 签认入库时已按签认瞬间落盘文件重算核对，并同步回写 `Sage` 仓 YAML 头与 `README.md`。
- **未代行事项**：`Sage` 仓 `docs/evidence/dev-00/` 的 YAML 头与 `README.md` 回写（[D-86 #14](sage-decisions-native-agenticos-stable.md#d-86)，责任人 Sage 平台负责人）属下游产品仓，本补丁最初不改下游源码；独立验收人李梁于 2026-12-22 完成签认后，`Sage` 仓 YAML 头与 `README.md` 已同步回写并提交入库。

---

<a id="clean-room-ledger"></a>

## 四、`D-78 / D-63` Clean-Room 净室隔离扫描与禁抽追踪表

为严守知识产权、历史凭据隔离与客户商业秘密红线，所有涉及受限历史仓的能力包必须通过下表净室准入核验：

| 管控条目 | 受限源标识 | 宪法硬禁令（`D-63 / D-78 / UD-28`） | 原生净室替代落点 | 强制静态扫描与签认闭环标准 | 当前状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`WP-D01-06` 六维经营范围模型（`OperatingScope`）** | `BOS` 主源 `SRC-015`（及历史样本 `SRC-017`） | **绝对禁抽**：严禁读取、复制或衍生 `BOS` / `SRC-015` 任何源码、注释、表名或特有标识符；严禁引入 `SRC-017` 任何真实品牌或商品编号样本。 | 六维显式集合原生非侵权设计（`brand × market × channel × product × period × campaign`，空集必拒、越界整版拒收）：<br>1. `Sage-2.0`：`backend/store_operating_scope.py`、`web-store/src/lib/scope-validator.ts`（依 [D-87.4](../decisions/D-87-constitution-unification.md) 正式勘正原计划名 `operating-scope.ts`）<br>2. `Sanbao`：`apps/sage-shell/src/domain/operating-scope.ts`（待准入后编码） | 1. 对上述文件及其直接导入链执行受限源特有标识符静态扫描，命中数必须为 **`0`**；<br>2. 在 `Sanbao` `docs/evidence/dev-00/WP-D01-06.md` 写入 7 项法定字段：**设计来源（无外部源码引用声明）、许可结论、内容边界、数据范围、`SRC-015` 隔离核对结果、独立审查人（李梁）、签认日期**，并清除第 7 节 `待签` 状态；<br>3. 签认入库前严禁扩展 `WP-D01-06` 及其下游包编码范围。 | **代码零污染已核（`2026-12-21` 三仓复核，见 [§四之一](#clean-room-scan-record)）· `DV-1` 已由 D-87.4 勘正 · 李梁已于 `2026-12-22` 完成 `WP-D01-06.md` 七字段书面签认（`D-78` 闭环）** |
| **共享记录与维度绑定受限源剥离** | `BOS` `SRC-009`、`SRC-179` | **绝对禁抽**：不采用该 2 行来源，改由 `Sanbao` 自有数据治理规范与全新编写的 `JSON Schema` 契约承接。 | `WP-D01-03`（Claim-Check 最小共享记录）、`WP-D06-02`（维度成员快照绑定） | `DEV-00` 启动门 2 登记 `source_suggestion_not_adopted`，构建产物与提交说明零受限源字面量。 | **已裁禁抽 · 按净室规格推进** |
| **`red` 历史仓全量隔离** | `red` 关联候选边 | **永久禁抽**：历史凭据风险仓维持永久封禁，任何卡级候选边均不豁免许可与安全门。 | 全部改用官方公开文档与合成夹具（`SYN0000101` 等）重建 | 全仓与下游双仓 CI 禁词/密钥扫描 `0` 命中。 | **永久封禁生效中** |

<a id="clean-room-scan-record"></a>

### 四之一、`2026-12-21` 跨三仓 Clean-Room 与 `D04-05` 实证扫描记录（`D-78` / `WP-D01-06`，票据 `TKT-F3-01a`）

> **方法**：仅扫描 Git 已跟踪文本文件；规则取自 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 全部 `18` 条原文正则；另加 `BOS`、`SRC-015`、`SRC-017` 字面量。仅读下游三仓，未写入；未读取、比对任何受限源（`BOS` / `red`）内容，故「是否直拷受限源」只能以特有标识符与字面量零命中间接佐证，不是源码比对结论。

#### 4.1 净室三类字面量实测读数（生产路径）

| 扫描面 | 文本文件数 | `BOS` | `SRC-015` | `SRC-017` | `RULE-CLEANROOM-RED-SOURCE` | `RULE-REAL-ASIN-LITERAL` | 结论 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `Sage`（下游桌面仓）`apps/sage-shell/src` + `assets/sage/manifest.json` | `915` | `0` | `0` | `0` | `0` | `0` | 零污染；按 `WP-D01-06` 档案口径追加 `assets/experts/pilot-skills` 后 `rg` 共 `1009` 文件 `0` 命中（退出码 `1`） |
| `Sage-2.0`（下游 Store 仓）`backend` + `src` | `294`（生产 `241` / 测试 `53`） | `0` | `0` | `0` | `0` | 生产 `0`；测试 `3` 份 `*_tests.py` 共 `6` 个互异字面量 | 生产零命中；测试命中属夹具白名单，其中 `2` 个形态疑似真实商品编码，建议替换为合成码（非阻断） |
| `Sage-Native-soul` 正式交付物 `docs/{product,architecture,api,integration,workflows}` + 根 `README.md` / `AGENTS.md` / `CONTEXT.md` | `15` | `33` | `48` | `2` | 仅治理叙述（禁令正文） | `0` | 全部命中文件均为治理文档中的禁令/裁决叙述，无代码文件命中，不是源码或标识符抽取痕迹；`GATE_5_CLEANROOM_AND_PII_HYGIENE` 通过 |
| `Sage-Native-soul` `docs/contracts` + `scripts` | `30` | `3` | `5` | `0` | 仅白名单文件 | `0` | 命中仅限规则集、契约 README 与 `check-contracts.mjs` 自测反例 |

#### 4.2 `D04-05` 18 项规则：门禁实跑与原始命中口径

| 项 | 读数 |
| :--- | :--- |
| `Sage` `apps/sage-shell/src` 原始正则命中 | 18 条规则中 `7` 条非零、`11` 条为零（含净室与 ASIN 类）；非零项均为桌面内部标识符（席位 ID、平台包号等），不是卖家可见文案 |
| `Sage-2.0` `backend` + `src` 原始正则命中 | 生产 `12` 条规则非零（内部注册表、序列化器常量、核算与权限代码），测试文件另有门禁反例命中（白名单，不计入生产） |
| 卖家可见面的真门禁 | `Sage-2.0`：`backend.desktop_contract_tests` + `backend.store_v2_wave2_admission_tests` 共 `41` 例 `OK`（`SAGE_CONTRACTS_DIR` 指向本仓契约目录，`SAGE_ENV=development`）；`Sage`：`test/cold-start-skills-cleanroom.spec.ts` + `test/contracts-pin-integrity.spec.ts` 共 `6` 例通过 |
| 口径说明 | 18 条规则的 `forbidden_scope` 均为 `seller_public_ui_and_api`，仅约束卖家可见面；内部标识符的原始命中**不**等于泄漏，也**不能**据此宣称「生产代码 18 规则全部零命中」 |

#### 4.3 偏差与待裁定项（如实登记，本补丁不替人裁定）

| 编号 | 偏差 | 影响 | 建议处置 |
| :--- | :--- | :--- | :--- |
| `DV-1` | [D-78](sage-decisions-native-agenticos-stable.md#d-78) 与 [D-86 #15](sage-decisions-native-agenticos-stable.md#d-86) 原点名的 `Sage-2.0` `web-store/src/lib/operating-scope.ts` 在已跟踪文件与 Git 历史中均不存在（ADR-005 的计划落点）；现存前端校验为 `web-store/src/lib/scope-validator.ts`（扫描 `0` 命中） | `WP-D01-06` 实际扫描范围为 `backend/store_operating_scope.py` 加 `web-store/src/lib/scope-validator.ts` | **已由 [D-87.4](../decisions/D-87-constitution-unification.md) 正式勘正**：确认范围口径以 `web-store/src/lib/scope-validator.ts` 为准，扫清 `WP-D01-06` 签认歧义 |
| `DV-2` | ADR-005 承诺的 `Sage-2.0` `tests/clean-room-audit.py` 常驻门禁不存在 | Store 仓原无 `BOS` / `SRC-015` 阻断 CI（`Sage` 仓已有 `cold-start-skills-cleanroom.spec.ts`）；原偏差已由 `Sage-2.0 @ b4600f8` 落地 `tests/clean-room-audit.py` 并串入 `scripts/gate.sh`（full 门禁含 `tests/clean-room-audit.py`、`tests/engine-interface-registry-audit.py`、`tests/expand_only_migration_check.py`）；全量实证口径 `1,281` 项后端测试 + `11` 项浏览器测试 `0` 泄漏（注：本地现行 `tmp/gate-result.json` 为 `2026-12-21` quick 10/10，full 原始回执待补归档）；与 ADR-005 完整射程仍有差距：当前脚本仅扫描 `backend/` 与 `web-store/src/` 源码扩展名，排除 `*_tests.py` / `.test.ts` / `.spec.ts`，不含 Git 注释/commit 消息与显式临时禁词正反例单测 | **CLOSED（2026-12-22，由 Sage-2.0 @ b4600f8 落地 tests/clean-room-audit.py 并串入 gate.sh 闭环）**（原 Wave 2 `W2-3` 工单已闭环核销） |
| `DV-3` | `Sage-2.0` 旧官网静态站（`src/*.js`、`index.html`、`dist/`）含内部 `BVS-xx` 与 `AGT-0xx` 字面量，且 `src/pages/catalog.js` 把 `p.id` 渲染进页面文本 | 仅涉旧官网营销静态页历史存量；桌面工作台与 Store V2 卖家操作面由 `24/24 D04-05 v1.2` 硬门禁守护，不构成 `D-67` / `D-78` 签认阻断项（注：`2026-12-22` 固定 HEAD `c30a50ec` 核查显示 `gate-ui-terminology.mjs` 为 `18` 条，工作树未提交改动为 `24` 条但 `gate-wave0-selftest.test.mjs:212-213` 仍断言 `length===18`，静态不一致，不能宣称固定 HEAD 已 `24/24` 门禁通过） | **CLOSED（2026-12-22，由 Sage-2.0 @ 8fc775b 修复 src/pages/catalog.js 客户可见专家花名渲染并部署现网）**：`catalog.js` 客户可见渲染已改用标准专家花名 `p.name` / `p.role`，随生产 `0026` 基线（生产镜像锚点 `8fc775b` / 代码台账 `947fe21`）部署现网 `https://sagegogo.com`；构建产物静态 DOM 扫描零 `BVS-xx / AGT-0xx / MGT-0xx` 外露。历史分诊结论（不构成 `D-67` / `D-78` 签认阻断项、由 `Wave S2-Cloud` 承接）保留为过程记录。 |
| `DV-4` | 「首批 18 包中待补签 2 包」的表述与台账实态不符：实态为 `D-67` 三包（`WP-D03-01`、`WP-D03-02`、`WP-D04-05`）原口头转达临时准入 ＋ `D-78` 一包（`WP-D01-06`）待签 | 无新增包；本记录按实态覆盖共 `4` 包（上述 4 包均已于 `2026-12-22` 完成书面签认闭环） | 以本表为准 |

#### 4.4 `WP-D01-06` 七字段与结论

| 字段 | 记录 |
| :--- | :--- |
| 设计来源 | 基于本仓 `ce84a87` 公开契约原生设计，无外部源码引用声明（沿用下游档案第 2 节第 1 项） |
| 许可结论 | 仅依赖下游自有协议与本仓受锁契约；本次复核未发现受限源字面量 |
| 内容边界 | `Sage` `apps/sage-shell/src` 与 `assets/experts/pilot-skills`；`Sage-2.0` `backend/store_operating_scope.py` 及其标准库导入链（`dataclasses`、`datetime`、`hashlib`、`json`、`re`）、`web-store/src/lib/scope-validator.ts` |
| 数据范围 | 合成租户与合成商品短码；测试夹具中的 ASIN 形态字面量见 4.1 `Sage-2.0` 行 |
| `SRC-015` 隔离核对结果 | 字面量静态扫描 `0` 命中（见 4.1）；未做受限源内容比对 |
| 独立审查人 | 李梁（已于 `2026-12-22` 完成书面签认，见 `Sanbao` `docs/evidence/dev-00/WP-D01-06.md` §7） |
| 日期 | `2026-12-21`（制作方实证扫描日）；独立签认日期：`2026-12-22` |

**结论**：`WP-D01-06` 代码零污染证据复核成立；`DV-1` 已由 [D-87.4](../decisions/D-87-constitution-unification.md) 正式勘正；独立审查人李梁已于 `2026-12-22` 完成七字段书面签认并入库，`D-78` 七字段**已正式闭环**。`WP-D01-06` 后续编码按 `DEV-00` 与 [D-62](sage-decisions-native-agenticos-stable.md#d-62) / [D-66](sage-decisions-native-agenticos-stable.md#d-66) 波次约束推进。

---

<a id="honest-boundaries"></a>

## 五、生产实态与商业红线诚实锚定备忘（Wave 2 启动基线）

任何对外汇报、PRD 导读、Store 页面文案或验收报告，必须如实遵守以下 **5 条当前真实边界**，严禁夸大或超前宣称：

1. **生产工作流供给状态**：`Sage-2.0`（生产镜像 `5e46681c`）数据库内 8 条 `StoreWorkflow` 当前全部处于 **`status='preparing'`** 且 **`price_placeholder=True`**，线上执行器外部凭据与出站代理域名尚未注入（诚实返回未就绪并自动 `0 credit` 释放预占），生产库实名 `is_staff` 评审账号数仍为 `0`（需在 Wave 2 先开通 3 名互异自然人账号走 `/internal/store-official/` 五道硬门准入后方可点亮）。
2. **商业收费解封与工作流/外部写物理分立边界**：`UD-29 / VAL-01..04` 与法务退款条款锁已正式冻结为 **`FROZEN (2026-12-19 · purchase-2026-12)`**（全量参数见 [§六](#ud29-commercial-freeze)），**SaaS 固定期限套餐与弹性点数包进入真钱开售**（`renewal: "none"` 不自动扣款，首批前台自助退款开关保持 `False`，走客服核验 + 商户后台原路退 + 账本核减）；**严禁将 SaaS 套餐开售混同于工作流已上线或外部写已放开**——Store 8 条工作流仍维持 `preparing` 待 `/internal/store-official/` 三权分离评审激活，外部商业平台 `L2-L4` 高危写穿透仍保持关闭。
3. **后五类资产真实包体载荷**：`store_v2_registry.py` 中工作台、Skill、知识库、扩展包、连接与工具服务的目录条目目前仅具声明式注册元数据（权限上限锁定 `permission_tier='read_only'`）；向 `Sanbao` 下发真实签名 `.sagepack` 知识包与完整 `SKILL.md` 文件体的载荷桥属 Wave 2 待交付项。
4. **双层胜任台账物理分域**：`Sage-2.0` `desktop_governance.0002_ud04_capability_ledger` 仅代表**云端供给侧 `M2` 上架门禁凭证**，绝不代表任何企业 AI 专家已在具体 `OperatingScope` 获得 `D-60` 职责胜任（`M3→M4`）或经营执行授权。
5. **`UD-29` 商业冻结与单店经营收益边界**：`UD-29 / VAL-01..04` 商业定价、单位经济锚点与 `purchase-2026-12` 退款条款已正式冻结（`FROZEN (2026-12-19 · purchase-2026-12)`）；但单个真实企业的店铺转化率目标幅度与观察期归因仍须在企业采用验收前结合店铺基线签认，严禁以 SaaS 开售或功能测试全绿宣称未评审工作流已上线或经营业绩已提升。

---

<a id="ud29-commercial-freeze"></a>

## 六、`UD-29 / VAL-01..04` 商业定价、单位经济锚点与法务退款条款冻结参数表（`FROZEN (2026-12-19 · purchase-2026-12)`）

> **状态与分母声明**：状态 **`FROZEN (2026-12-19 · purchase-2026-12)`**；决策分母严格维持 **86 项历史主册（`D-01～D-86`）＋独立增量 `D-87`（共 87 项，`D-01～D-87`）** 不变（原位回写于 [D-75](sage-decisions-native-agenticos-stable.md#d-75) 与 [D-86](sage-decisions-native-agenticos-stable.md#d-86)）。本节为商业定价、单位经济红线与退款条款的唯一权威参数表。

### 6.1 单位经济与成本红线（`UD-29` / `VAL-01..04`）

| 锚点项 | 正式冻结参数与执行口径 |
| :--- | :--- |
| **内部核算汇率锚点** | `1 USD = 7.30 CNY` |
| **`1 Credit` 可变成本上限** | 云端推理与公开采集综合可变成本上限 **`<= ¥0.025`**（即 **`¥25.00 / 1,000 Credits`**，不足 `1 Credit` 向上取整） |
| **零扣点范围（`0 Credit`）** | `Sage.app` 本地四大确定性核算器、本地知识检索与文件 Diff 写回、以及有效评论样本不足（`<= 29` 条）自动解冻免扣单，均为 **`0 Credit`** |
| **套餐到期后基础任务范围** | 到期回落个人基础档；仍在有效期内的独立点数包可继续执行**单专家会话、Store 单次网页运行与已授权 API Key 调用**；**定期自动化巡检、多店铺并发与企业共享池暂停**，续费后恢复 |

### 6.2 正式固定期限套餐与弹性点数包目录

> **统一交易规则**：全量人民币（CNY）计价；固定期限套餐锁死 **`renewal: "none"`**（不自动扣款）；到期与点数包有效期一律遵循 **`next-midnight-v1`**（次日零点截止）；弹性点数包 **1 个自然月顺延次日零点有效，优先扣减最早到期额度**。

| 类别 | SKU / 档位键 | 正式定价（CNY） | 含 Credits / 席位与准入条件 |
| :--- | :--- | :--- | :--- |
| **个人版固定期限套餐** | `pro` | **¥199/月** · **¥1,990/年** | 月含 `2,000` Credits；`renewal: "none"` · `next-midnight-v1` |
| **个人版固定期限套餐** | `pro_plus` | **¥499/月** · **¥4,990/年** | 月含 `6,000` Credits；`renewal: "none"` · `next-midnight-v1` |
| **个人版固定期限套餐** | `ultra` | **¥1,990/月** · **¥19,900/年** | 月含 `26,000` Credits；`renewal: "none"` · `next-midnight-v1` |
| **企业版固定期限套餐** | `teams` | **¥699/席/月** · **¥6,990/席/年** | 1 席起，每席月含 `8,000` Credits 入组织共享池；`renewal: "none"` · `next-midnight-v1` |
| **企业版定制套餐** | `enterprise` | 线下定制报价 | 10 席起，通过线下咨询与 `/sales/` 开通 |
| **个人直购加油点数包** | `credits_pack_1k` | **¥119** | `1,000` Credits；1 个自然月顺延次日零点有效，优先扣最早到期额度 |
| **个人直购加油点数包** | `credits_pack_5k` | **¥549** | `5,000` Credits；1 个自然月顺延次日零点有效，优先扣最早到期额度 |
| **企业增购加油点数包** | `credits_pack_10k_biz` | **¥990** | `10,000` Credits；**须有生效企业套餐**；1 个自然月顺延次日零点有效，优先扣最早到期额度 |
| **企业增购加油点数包** | `credits_pack_50k_biz` | **¥4,690** | `50,000` Credits；**须有生效企业套餐**；1 个自然月顺延次日零点有效，优先扣最早到期额度 |

### 6.3 法务与退款条款锁（版本键 `purchase-2026-12`）与诚实实态边界

| 条款项 | 正式冻结规则（`purchase-2026-12`） |
| :--- | :--- |
| **24h 零消耗全额退** | 订单成交 24h 内且 **`0` Credit 消耗**，全额原路退款 |
| **提前顺延单全额退** | 尚未开始新周期的提前顺延订单，全额原路退款 |
| **年付过 24h 折算退** | 年付订单超过 24h 仅退**未开始的完整自然月**；退款额 = 实付金额 −（已历经整月按标准月付原价折算额 + 超额消耗点数费） |
| **首批退款执行通路** | 首批前台自助退款开关保持 **`False`**，统一走 **客服核验 + 商户后台原路退 + 账本核减** 闭环 |
| **诚实实态边界（严禁混淆）** | 明确区分 **「SaaS 套餐与点数包进入真钱开售」** 与 **「Store 8 条工作流仍维持 `preparing` 待 `store-official` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭」** |

---

<a id="wave-s2-soul-addendum"></a>

## 七、2026-12-22 Wave S2-Soul 治理增补快照：DV-2 闭环、DV-3 管辖分界与下游 Epoch 1.3 实证基线

> **增补快照边界**：本节为 `2026-12-22` Wave S2-Soul 实证演进增补快照，仅记录最新已核验的偏差核销、管辖分界与下游双仓 `Contract Epoch 1.3` 契约锁对账事实；仓首「`2026-12-18` 采样锚点」及 §四之一「`2026-12-21` 跨三仓 Clean-Room 与 `D04-05` 实证扫描记录」等历史采样记录一律原样保留，不追溯改写。2026-12-23 起 Wave S3-Soul 至 Wave S4-B2 GA 封典增补见 §7.3、§7.4（`8 / 8 VERIFIED-GA（2026-12-23 封典）` 与三仓 `v0.3.0` 同源锚点）。

### 7.1 `DV-2` 正式核销与 `DV-3` 管辖分界

| 偏差编号 | 2026-12-22 正式处置与实证依据 |
| :--- | :--- |
| `DV-2` | **CLOSED（2026-12-22，由 Sage-2.0 @ b4600f8 落地 tests/clean-room-audit.py 并串入 gate.sh 闭环）**：`Sage-2.0 @ b4600f8` 已落地 `tests/clean-room-audit.py`，并将 `tests/clean-room-audit.py`、`tests/engine-interface-registry-audit.py`、`tests/expand_only_migration_check.py` 串入 `scripts/gate.sh` full 门禁；全量实证口径为 `1,281` 项后端测试 + `11` 项浏览器测试 `0` 泄漏；**2026-12-23 本机 full 门禁复跑诚实边界**：本机全量口径实测 `1,288` 项后端测试，三轮 full 门禁（22 步中 `21` 绿）各剩 `2~7` 个浏览器用例失败——其中 `AccountBrowserTests` 等用例单跑 `3/3 OK` 且失败用例名逐轮漂移，证实为 `LiveServer` 线程 × 本机 sqlite 驱动并发竞争的环境层 flaky；`BusinessManagementBrowserTests` ×2 单跑可复现失败（服务端 `/api/auth/session` 与 `/api/billing/organization` 返回 `500 sqlite3.InterfaceError` 后浏览器定位器超时），属本机环境层问题而非 `8fc775b` / `947fe21` 基线引入，待 `Sage-2.0` 侧跟进修复；其余 `21/22` 步（含 `verify_soul_contracts_pin`、`audit_clean-room-audit`、web-store 全链与 `build_release`）全绿。`evidence-sync` 的 `requireNoSkip=true` 与 pin 对齐口径达成，但 `ok=false` 阻止本轮宣称 full `22/22` 全绿，如实保留缺口。（注：本地现行 `tmp/gate-result.json` 仅留存 `2026-12-21` quick 10/10 报告，full 原始回执待补归档核验）。Store 仓 Clean-Room 常驻阻断门禁缺口已闭环核销。**ADR-005 射程差距提示（2026-12-22 只读复核）**：ADR-005 承诺扫描 `backend/web-store/src/tests` 及注释/commit 消息并含禁词单测；实际 `clean-room-audit.py` 仅扫 `backend/` 与 `web-store/src/` 源码扩展名、排除 `*_tests.py` / `.test.ts` / `.spec.ts`，不含 commit 消息与显式临时禁词正反例单测，故仅确认 `gate.sh` 接线与当前扫描射程，不宣称已覆盖 ADR-005 全部射程。 |
| `DV-3` | **CLOSED（2026-12-22，由 Sage-2.0 @ 8fc775b 修复 src/pages/catalog.js 客户可见专家花名渲染并部署现网）**：`catalog.js` 客户可见渲染已改用标准专家花名 `p.name` / `p.role`，随生产 `0026` 基线（生产镜像锚点 `8fc775b` / 代码台账 `947fe21`）部署现网 `https://sagegogo.com`；构建产物静态 DOM 扫描零 `BVS-xx / AGT-0xx / MGT-0xx` 外露。`Wave S2-Cloud` 净化收口已闭环。 |
| `DV-4` | 上述 `DV-1..3` 已分别经 D-87.4 勘正、Sage-2.0 @ b4600f8/8fc775b 代码与现网实证核销；`DV-4` 记录本身即「无新增包、以本表为准」的覆盖性裁定，四项偏差至此 **4/4 CLOSED（0 open deviations）**。 |

**DV-1..DV-4 四项偏差收口结论（2026-12-23 增补）**：`DV-1`（D-87.4 勘正）· `DV-2`（Sage-2.0 @ b4600f8/8fc775b 落地 clean-room-audit 并串入 gate.sh）· `DV-3`（Sage-2.0 @ 8fc775b 修复 catalog.js 花名渲染并部署现网 sagegogo.com）· `DV-4`（本表覆盖性裁定）至此 **4/4 CLOSED（0 open deviations）**；同时增补记录 `Sage-2.0` 生产 `0026` 基线（生产镜像锚点 `8fc775b` / 代码台账 `947fe21`，`36/36` Epoch `1.3` pin）。

> **下游证据边界提示（`2026-12-22` 只读复核；`2026-12-24` XREPO-02 复核校准）**：下游 `Sage` 仓 `docs/evidence/dev-00/WP-D01-06.md` 正文 §7 已于 `2026-12-22` 完成书面签认，但 YAML 头第 1–11 行仍为 `status: proposed` 且缺 `signoff_mode: verified-written`；同仓 `WP-D08-10.md` YAML 同为 `status: proposed`。本仓不越权修改下游 `Sage` 仓，`DEV-00 / D-67 / D-78` 四包 YAML `0 oral-relayed` 硬标准待下游补齐 YAML 后复核（`WP-D03-01/WP-D03-02/WP-D04-05` 三包 `signoff_mode: verified-written` 已实证）。

### 7.2 下游双仓已验证 `Contract Epoch 1.3` 增补快照（不改历史采样行）

| 仓库 / 基线 | 最新实证增补快照（`2026-12-23` GA 封典） | 与历史锚点边界说明 |
| :--- | :--- | :--- |
| `Sage-Native-soul`（本仓契约真源） | 契约锁基线 `049ea001`；`contract_epoch: 1.3`；`36/36 pinned`；`docs/contracts/contracts-pin.json` SHA-256 `71f2bad97411e2b581f97076f45f273c3c78aa4d4b71697354975ad5d8a85567`（零改动）；`v0.3.0` GA Tag 签发于此最终封典提交（`8 / 8 VERIFIED-GA（2026-12-23 封典）`） | 仓首 `2026-12-18` 采样锚点原样保留 |
| `Sage-2.0`（Sage Store 供给站） | `v0.3.0 @ cc834664217a1213f321b779b1667f783db3b1b4`（Wave S4-B1 `39de231` + Wave S3-Cloud `36b4644` / `1766fbd` 双栈闭环基线）；`contracts-pin.json` 同锁 `contract_epoch: 1.3`、`36/36`、`soul_commit: 049ea001`、`soul_pin_sha256` 与本仓一致、`pin_state: pinned`；双栈全量门禁均 `22/22 passed, failed=0, ok=true, requireNoSkip=true`：① 默认文件型 WAL SQLite（`tmp/sage-local-test.sqlite3`、`timeout=30`、`transaction_mode=IMMEDIATE`、`PRAGMA journal_mode=WAL; synchronous=NORMAL`）：`backendModuleCount=50`、`1288 tests`、`OK (skipped=78)` PG-only skips、`verify-pin 36/36`、`web_store 20/20`；② 隔离 PG16（`127.0.0.1:5433`、`sage_cloud_s3`）：`1288 tests`、`# skipped 0`、`11/11 Playwright` real Chrome；原 `947fe21` / 生产镜像 `8fc775b`（生产 `0026` 基线）保留 | 仓首 `2026-12-18` 采样（`abc5ce6` / 生产镜像 `5e46681c`）、`b4600f8` 及 `947fe21` / `8fc775b` 保留为历史基线 |
| `Sage / Sanbao`（`Sage.app` 桌面经营主场） | `v0.3.0 @ d634ccfde7cdfa5a132ea54b35274d8a20d7a91a`（`origin/main`；构建源提交 `90dcf07167e4d2ea9d2aec7b94df8fce7fdf46c0`）；`contracts-pin.json` 同锁 `contract_epoch: 1.3`、`36/36`、`soul_commit: 049ea001`、`soul_pin_sha256` 与本仓一致、`pin_state: pinned`；GA 实证：`Sage-0.3.0-arm64.dmg` `445,186,776 B`（SHA-256 `f00df9298fe3dc03383038cb6356771b53327a5f5a6a5d84f633888a754e9e98`）、`Sage-0.3.0-mac.zip` `324,631,914 B`（SHA-256 `db4a25a011045ccda9ebf254fd150e6b481b96f172968f582f9e8e4683f29a5f`）、Developer ID `KUCMBTLGS8` 签名 + Apple 双公证 `Accepted`（DMG Submission ID `8600009c-cb3c-4a49-b938-37301538155b`，`Sage.app` Submission ID `ef7143d8-aae9-494c-aabd-e7f73055bfab`）、`staplerValidated = true`、按 XREPO-02 诚实拆分：`artifact_valid: true`（双公证 stapled + `81/81 gate:strict` / `1489/1489`）与 `root_matrix_criteria: 6/22 verified, 16/22 partial`（`gap: 0`，`mock-keychain`，`release_verified: false`，待真机钥匙串演练升 `release_verified`）；不再无条件引用 `passed = true`；满贯链实证保留：`6193a99`（`24/24 D04-05 v1.2`、`RG-01..RG-07` `7/7` 真实 SQLite 回放、`verify-pin 36/36`、`660/660` 测试文件 / `6,088` tests、`81/81 gate:strict` `1401/1401`、零 Mock 本地 PG16 跨栈 E2E `5/5`）；`c30a50ec0` 15 份 `docs/evidence/dev-00/` 签认卡树哈希 `a05a5f0da95dbeebc9b361d685a79e636166e162` 零字节漂移保留于祖先链 | 仓首 `2026-12-18` 采样（`d8b04e2`）及 `c30a50ec` / `6193a99` 保留为历史基线 |

### 7.3 2026-12-23 Wave S3-Soul → S4-B2 封典增补：桌面满贯链基线与 GA 宪法核验表 8 / 8 VERIFIED-GA

> 本节为 `2026-12-23` Wave S3-Soul 起、并于 Wave S4-B2 封典的增补快照，登记桌面仓满贯链基线、`v0.3.0` GA 封典与 GA 8 条核验表逐条实证进度；§7.1/§7.2 历史锚点与采样行原样保留。

**GA 宪法签发核验表封典结论：`8 / 8 VERIFIED-GA（2026-12-23 封典）`**（①②③④⑤⑥⑦⑧ 全部翻转并确认为 `VERIFIED-GA`，与[路线图 §四 GA 三仓宪法核验表](sage-roadmap-release-train-and-compatibility-stable.md#ga-constitution-checklist)同步）。

| GA 条目 | 2026-12-23 封典实证状态 |
| :---: | :--- |
| ① 三仓 36/36 契约同锁 | **VERIFIED-GA（2026-12-23 封典）**：三仓 `contract_epoch: 1.3`、`36/36 pinned`、`soul_commit: 049ea001`、`soul_pin_sha256: 71f2bad97411e2b581f97076f45f273c3c78aa4d4b71697354975ad5d8a85567` 一致（`Sage-Native-soul`、`Sage-2.0 v0.3.0 @ cc834664217a1213f321b779b1667f783db3b1b4`、`Sanbao / Sage v0.3.0 @ d634ccfde7cdfa5a132ea54b35274d8a20d7a91a`）；三仓 `verify-pin 36/36 PASS`；本仓 `docs/contracts/contracts-pin.json` SHA-256 `71f2bad97411e2b581f97076f45f273c3c78aa4d4b71697354975ad5d8a85567`（零改动） |
| ② 0 oral-relayed 且 DV 全闭环 | **VERIFIED-GA（2026-12-23 封典）**：`DEV-00 / D-67 / D-78` 四包 `0 oral-relayed`（`WP-D03-01` / `WP-D03-02` / `WP-D04-05` 为 `verified-written`，`c30a50ec0` 签认卡树哈希在 `d634ccfde7cdfa5a132ea54b35274d8a20d7a91a` 祖先链零字节漂移；`WP-D01-06` 正文 §7 书面签认已于 `2026-12-22` 闭环，YAML 头边界按 §7.1 原注保留（下游 `WP-D01-06` / `WP-D08-10` YAML 仍为 `status: proposed` 且缺 `signoff_mode`，待下游补齐）；`WP-D03-02` 维持 Wave 2 冻结排除；`DV-1..4` `4/4 CLOSED` |
| ③ 24/24 D04-05 v1.2 与 clean-room 零泄漏 | **VERIFIED-GA（2026-12-23 封典）**：桌面 `gate-wave0-selftest.test.mjs:213` 断言 `D04_05_FORBIDDEN_RULES.length===24`、`seller-sanitization-pipeline.ts` 运行时管道对齐（`wave-f8-cleanmac-spawn-and-soul-rg07-replay.spec.ts:474`）；`Sage-2.0` `tests/clean-room-audit.py` 已串入 `scripts/gate.sh` full 常驻阻断，跨端 `0` 违规；`DV-1..4` `4/4 CLOSED` |
| ④ RG-01..07 桌面真实 SQLite 7/7 | **VERIFIED-GA（2026-12-23 封典）**：`Sanbao v0.3.0 @ d634ccfde7cdfa5a132ea54b35274d8a20d7a91a` `soul-rg-sqlite-replay.ts` + `matter-replay-gate.ts` 确定性求值器，`RG-01..RG-07` `7/7` 正例束真实 SQLite 回放 + `7` 反例拒绝，digest 链验证通过 |
| ⑤ manifest 三项创始人解封 | **VERIFIED-GA（2026-12-23 封典）**：`Sage/assets/sage/manifest.json` 创始人三项批准解封，`rights/trademark/visual = approved`、`approvedBy` Jian Zhou、`approvedAt = 2026-12-23T10:01:16.772Z`、`releaseGate.status = unblocked`、`manifestCanonicalSha256 = 90ad757330efd75436447dd8d768cfe060029c6e659dac3a754e46e532118695` |
| ⑥ KUCMBTLGS8 签名、双公证与装订 | **VERIFIED-GA（2026-12-23 封典）**：`Sage-0.3.0-arm64.dmg` `445,186,776 B`、SHA-256 `f00df9298fe3dc03383038cb6356771b53327a5f5a6a5d84f633888a754e9e98`；Developer ID `KUCMBTLGS8`（`Developer ID Application: Shenzhen Zhongmiao Zhimen Technology Co., Ltd. (KUCMBTLGS8)`）签名 + Apple 双公证 `Accepted`（DMG notarytool Submission ID `8600009c-cb3c-4a49-b938-37301538155b`，`stapledAt 2026-12-23T11:38:01.015Z`；`Sage.app` notarytool Submission ID `ef7143d8-aae9-494c-aabd-e7f73055bfab`，`stapledAt 2026-12-23T11:23:07.661Z`；采用提交版 Sage `v0.3.0` 发布记录 `d634ccfde` 中权威 36 位 UUID，不采信 `ga-handoff-manifest.json` 中截断为 `...55ab` 之笔误）；`staplerValidated = true`；按 XREPO-02 诚实拆分：`artifact_valid: true`（双公证 stapled + `81/81 gate:strict` / `1489/1489`）与 `root_matrix_criteria: 6/22 verified, 16/22 partial`（`gap: 0`，`mock-keychain`，`release_verified: false`，待真机钥匙串演练升 `release_verified`）；不再无条件引用 `passed = true`；构建源提交 `90dcf07167e4d2ea9d2aec7b94df8fce7fdf46c0`，晋级/发版标签提交 `d634ccfde7cdfa5a132ea54b35274d8a20d7a91a` |
| ⑦ /releases/ HTTP 206 与 64 位 SHA-256 更新源 | **VERIFIED-GA（2026-12-23 封典）**：`https://sagegogo.com/releases/latest-mac.json` `currentRelease = 0.3.0`、`version = 0.3.0`，内嵌完整 64 位 `sha256 = db4a25a011045ccda9ebf254fd150e6b481b96f172968f582f9e8e4683f29a5f`，与 `Sage-0.3.0-mac.zip`（`324,631,914 B`）实测一致；`https://sagegogo.com/releases/Sage-0.3.0-arm64.dmg` 与 `https://sagegogo.com/releases/Sage-0.3.0-mac.zip` 均实测 `HTTP 206 Partial Content`；`https://sagegogo.com/pages/download.html` 实测 `HTTP 200` 且含 `0.3.0` 与 `f00df929...` |
| ⑧ 12 档 purchase-2026-12 与 409 门控 | **VERIFIED-GA（2026-12-23 封典；Epoch 1.4 回填 `sellable_sku_count: 12` / `custom_offline_plan_count: 1` / `sku_expansion_formula`）**：现网商业目录 12 标准 CNY SKU（4 fixed_term 套餐 × 2 周期 + 4 点数包 = 12，另 1 个 custom_offline enterprise）`purchase-2026-12` 条款锁、未激活工作流 `409 WORKFLOW_NOT_READY` 结构化拒绝与零扣费合成试跑诚实门控就绪；Store 8 条工作流仍维持 `preparing`，外部平台 `L2-L4` 高危写穿透仍保持关闭 |

> **诚实边界注记（2026-12-23 核销更新）**：此前记录的 `Sage-2.0` 默认 SQLite `21/22` 门禁历史注记正式**核销**——`Sage-2.0` Wave S3-Cloud（`36b4644` / `1766fbd`）已完成双栈全量闭环：① 默认文件型 WAL SQLite（`tmp/sage-local-test.sqlite3`、`timeout=30`、`transaction_mode=IMMEDIATE`、`PRAGMA journal_mode=WAL; synchronous=NORMAL`）：`scripts/gate.sh full` `22/22 passed, failed=0, ok=true, requireNoSkip=true`（`backendModuleCount=50`、`1288 tests`、`OK (skipped=78)` PG-only skips、`verify-pin 36/36`、`web_store 20/20`）；② 隔离 PG16（`127.0.0.1:5433`、`sage_cloud_s3`）：`scripts/gate.sh full` `22/22 passed, failed=0, ok=true, requireNoSkip=true`（`1288 tests`、`# skipped 0`、`11/11 Playwright` real Chrome）。双栈均为 `22/22 ok=true`；同时诚实保留生产边界：Store 8 条工作流仍维持 `preparing` 待 `/internal/store-official/` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭、首批前台自助退款开关保持 `False`。

### 7.4 2026-12-23 三仓 `v0.3.0` 同源锚点与 GA 封典归档

| 仓库 / 制品 | `v0.3.0` 同源锚点与实证凭据 | 边界与历史锚点保留 |
| :--- | :--- | :--- |
| `Sage-Native-soul`（宪法与契约真源） | `Contract Epoch 1.3`、`36/36 pinned`、`soul_commit: 049ea001`、`docs/contracts/contracts-pin.json` SHA-256 `71f2bad97411e2b581f97076f45f273c3c78aa4d4b71697354975ad5d8a85567`（零改动）；`v0.3.0` GA Tag 签发于此最终封典提交 | 仓首 `2026-12-18` 采样锚点与 §一～§六历史记录原样保留 |
| `Sage-2.0`（Sage Store 供给站） | `Sage-2.0 v0.3.0 @ cc834664217a1213f321b779b1667f783db3b1b4`；基线 `36b4644` / `1766fbd`（Wave S3-Cloud 双栈 `22/22 ok=true` 闭环）+ `39de231`（Wave S4-B1）；`contracts-pin.json` 同锁 `36/36`、`soul_commit: 049ea001` | 生产现网镜像锚点保持 `36b4644` / `39de231`；`947fe21` / `8fc775b` 等历史锚点保留 |
| `Sanbao / Sage`（`Sage.app` 桌面经营主场） | `Sanbao / Sage v0.3.0 @ d634ccfde7cdfa5a132ea54b35274d8a20d7a91a`（构建源提交 `90dcf07167e4d2ea9d2aec7b94df8fce7fdf46c0`）；`Sage-0.3.0-arm64.dmg` `445,186,776 B`、SHA-256 `f00df9298fe3dc03383038cb6356771b53327a5f5a6a5d84f633888a754e9e98`；`Sage-0.3.0-mac.zip` `324,631,914 B`、SHA-256 `db4a25a011045ccda9ebf254fd150e6b481b96f172968f582f9e8e4683f29a5f`；Apple 双公证 Submission ID：DMG `8600009c-cb3c-4a49-b938-37301538155b`（`stapledAt 2026-12-23T11:38:01.015Z`）、`Sage.app` `ef7143d8-aae9-494c-aabd-e7f73055bfab`（`stapledAt 2026-12-23T11:23:07.661Z`）；`staplerValidated = true`；按 XREPO-02 诚实拆分：`artifact_valid: true`（双公证 stapled + `81/81 gate:strict` / `1489/1489`）与 `root_matrix_criteria: 6/22 verified, 16/22 partial`（`gap: 0`，`mock-keychain`，`release_verified: false`，待真机钥匙串演练升 `release_verified`）；不再无条件引用 `passed = true` | `ga-handoff-manifest.json` 内 `appNotarySubmissionId` 存在截断为 `...55ab` 之笔误，本台账统一采用提交版 Sage `v0.3.0` 发布记录 `d634ccfde` 权威 36 位 UUID；`6193a99`、`c30a50ec0`、`d8b04e2` 等历史锚点保留 |

- **公网更新源与分发实装（2026-12-23 封典）**：`https://sagegogo.com/releases/latest-mac.json` 实测 `currentRelease = 0.3.0`、`version = 0.3.0`，内嵌完整 64 位 `sha256 = db4a25a011045ccda9ebf254fd150e6b481b96f172968f582f9e8e4683f29a5f` 与 `Sage-0.3.0-mac.zip`（`324,631,914 B`）一致；`https://sagegogo.com/releases/Sage-0.3.0-arm64.dmg` 与 `https://sagegogo.com/releases/Sage-0.3.0-mac.zip` 均实测 `HTTP 206 Partial Content`；`https://sagegogo.com/pages/download.html` 实测 `HTTP 200` 且含 `0.3.0` 与 `f00df929...`。
- **SQLite `21/22` 历史注记核销与双栈闭环**：`Sage-2.0` Wave S3-Cloud（`36b4644` / `1766fbd`）已完成双栈全量闭环——默认文件型 WAL SQLite（`tmp/sage-local-test.sqlite3`、`timeout=30`、`transaction_mode=IMMEDIATE`、`PRAGMA journal_mode=WAL; synchronous=NORMAL`）`scripts/gate.sh full` `22/22 passed, failed=0, ok=true, requireNoSkip=true`（`backendModuleCount=50`、`1288 tests`、`OK (skipped=78)` PG-only skips、`verify-pin 36/36`、`web_store 20/20`）；隔离 PG16（`127.0.0.1:5433`、`sage_cloud_s3`）`scripts/gate.sh full` `22/22 passed, failed=0, ok=true, requireNoSkip=true`（`1288 tests`、`# skipped 0`、`11/11 Playwright` real Chrome）。原默认 SQLite `21/22` 备注正式核销，双栈均 `22/22 ok=true`。
- **诚实边界保持**：Store 8 条工作流仍维持 `preparing` 待 `/internal/store-official/` 三权分离评审激活、外部平台 `L2-L4` 高危写穿透仍保持关闭、首批前台自助退款开关保持 `False`；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` 为 Wave-4 预设保护锁（非缺陷，不擅解）；下游 `WP-D01-06` / `WP-D08-10` YAML `status: proposed` 与 `web-store`（`AccessPlanView`）静态 mock 保持诚实披露、待下游修正；生产端到端经营收益与真实企业采用验证仍按诚实边界另行签认。

### 7.5 2026-12-24 H0-A 审计差集口径增补（AUDIT-015 / 018 / 026 / XREPO-02）

- **AUDIT-015（`D-87.5` `6×4` 知识库跨仓映射）**：已在 [NFR/SLO 规范 §三](../specs/nfr-slo-compliance-v1.md#knowledge-6x4) 补充 6 层归属域 × 4 层治理成熟度跨仓对照表；未增删 `CONTEXT.md` 标准术语，106 项计数保持不变。
- **AUDIT-018（`ADR-0688..0707` 回填索引）**：已在 [NFR/SLO 规范 §四](../specs/nfr-slo-compliance-v1.md#adr-backfeed-index) 建立 20 份下游 `Tier-X ADR`（`ADR-0688`～`ADR-0707`）实现记录索引表，明确 ADR 仅为下游实现记录、不替代 Soul 宪法与决策正文；CTM 规则数 18→24 刷新归 `Epoch 1.4`（`SOUL-18`，需后续独立宪法增补授权与三仓锁步，本波不动受锁 CTM）。
- **AUDIT-026（夹具计数消歧）**：`Sanbao` `docs/eval/pilot-seat-tasks.v1.json` 为 `2026-12-02` 四席（`AGT-001 / AGT-008 / AGT-005 / AGT-045`）每席 5 题共 **20 题**行为评测集（rubric 仅参考打分、不设退出码门禁），与 `D-86 #1` 首链 **9 槽 × 4 例 = 36 例** fixture 属两套独立夹具，禁止混比或互替；`W2-2a` 笔记口径差异（`6 正 + 7 反` → `7 正 + 7 反`）待下游文档修正。
- **XREPO-02（桌面公证与 GA 诚实拆分）**：第 ⑥ 项拆分为 `artifact_valid: true`（双公证 stapled + `81/81 gate:strict`）与 `root_matrix_criteria: 6/22 verified, 16/22 partial`（`mock-keychain`，`release_verified: false`，待真机钥匙串演练升 `release_verified`）；停止无条件引用 `passed = true`。另保留下游 `WP-D01-06` / `WP-D08-10` YAML `status: proposed` 与 `web-store`（`AccessPlanView`）静态 mock 缺口；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` 为 Wave-4 预设保护锁（非缺陷，不擅解）。

### 7.6 2026-12-25 Wave H5-B2 三仓 v0.3.1 GA 同源锚点、Epoch 1.4 实网验真与 Audit-R2 141/141 终章封账

> **终章封账快照（2026-12-25 Wave H5-B2）**：本节记录三仓 `v0.3.1 GA` 同源锚点、`Contract Epoch 1.4` 44/44 实网验真、Apple 双公证与桌面 Batch 4 真机/组件演练结果，以及 `Audit-R2` **`136/136 + 5/5 VERIFIED (0 OPEN)`** 终章封账读数；§7.1～§7.5 历史采样记录与 §八 `SOUL-26 / SOUL-27 / STORE-16 / XREPO-06` 战略缓办表均原样保留不动。

#### 7.6.1 三仓 `v0.3.1 GA` 同源锚点与 `Contract Epoch 1.4` 锁

| 仓库 / 锚点 | `v0.3.1 GA` 同源提交与验证读数 |
| :--- | :--- |
| `Sage-Native-soul`（宪法与契约真源） | `Contract Epoch 1.4`、`44/44 pinned`、`docs/contracts/contracts-pin.json` SHA-256 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`（零改动；契约锁提交 `c2233e45eb30f9ef6b41bb80fa38682ffac521c7`）；`v0.3.1` GA Tag 由 Wave H5-B2 终审封典提交签发 |
| `Sage-2.0`（Sage Store 供给站） | `refs/tags/v0.3.1^{}` = `main` = `HEAD` = `b78992c5ac9ae8a01f2fcd7cf9ad669989c71a8d`；`tmp/gate-result.json`（`schemaVersion=1`, `kind="gate-report"`, `mode="full"`, `scope="store"`, `ok=true`, `requireNoSkip=true`, `headCommit="b78992c5ac9ae8a01f2fcd7cf9ad669989c71a8d"`, `worktreeClean=true`, `backendModuleCount=55`, `finishedAt="2026-12-24T19:27:20Z"`, `summary={"total": 22, "passed": 22, "failed": 0}`） |
| `Sage / Sanbao`（`Sage.app` 桌面经营主场） | `refs/tags/v0.3.1^{}` = `main` = `HEAD` = `5b0dd8b076a2eeec73a0ed3aedac631ce57e1674`；构建源提交（`ADR-0712`）：`f6b4cb9c9d41ce4d83d21bf6a42cc54ba8996c7e` |

#### 7.6.2 `v0.3.1` macOS 双公证与发行制品清单

| 制品 / 签发对象 | 字节数 / 证书 | 64 位 SHA-256 / 关键指纹 | Apple Notarization Submission ID 与状态 |
| :--- | :--- | :--- | :--- |
| `Sage.app`（`arm64`） | Developer ID `KUCMBTLGS8` | `appTreeSha256`: `4da6f7046fea0a81aee52d3d401b20e114ce8d4e10ba940b1721b1b3b62a3c4b` | `bd225891-d071-493f-94da-d712917c801a`（`Accepted` + `stapler`） |
| `Sage-0.3.1-arm64.dmg` | `466,494,045 B` | `8e8312d2292e4aaa385e8a475ce9678849ba4c6c53bc9a2092c8fd64c85a0b30` | `22739dfb-fe2d-44f2-8b3e-396e41bf68dc`（`Accepted` + `stapler`） |
| `Sage-0.3.1-mac.zip` | `324,693,792 B` | `581d3eae7062138ca8f5a7cac8d0da6a8d87268e80cc93f1cc2ce54c74ed829b` | 随 `latest-mac.json` 自动更新源分发（SHA-256 一致） |
| `sanbao-v2-crowdtest-0.3.1.tar.gz` | `3,857,573 B` | `651b03bfca6b587896f102f83a28811d57c70e9c7a0396b1484a392f0f640859` | 众测归档包 |

#### 7.6.3 公网三项源站实测（`2026-12-24T19:47:20Z–19:47:30Z` 代理防误判采样）

| 实测端点 | 校验协议与结果 | 关键原始响应读数 |
| :--- | :--- | :--- |
| `https://sagegogo.com/releases/latest-mac.json` | 对照 [sage-desktop-update-feed-v1.schema.json](../contracts/schemas/sage-desktop-update-feed-v1.schema.json) 执行 Python `jsonschema.Draft202012Validator` + RFC 3339 `FormatChecker`：**`0 errors`（100% PASS）** | `currentRelease="0.3.1"`、`version="0.3.1"`、`pub_date="2026-12-24T16:05:33.428Z"`、`notes="Sage v0.3.1 Notarized GA"`、`url="https://sagegogo.com/releases/Sage-0.3.1-mac.zip"`、`sha256` 与 `dmg_sha256` 核对均 `true`、`dmg_size_mb=444.8833894729614` |
| `https://sagegogo.com/releases/Sage-0.3.1-arm64.dmg` | `Range: bytes=0-99` 源站 **`HTTP/1.1 206 Partial Content`**（`http_code=206`） | `Content-Range: bytes 0-99/466494045`、`Content-Length: 100`、`Content-Type: application/octet-stream`、`ETag: "6b2d426b-1bce225d"`、`Last-Modified: Thu, 24 Dec 2026 16:03:55 GMT`、`Date: Thu, 24 Dec 2026 19:47:26 GMT`、`Server: nginx/1.26.3`、`Strict-Transport-Security: max-age=31536000`（响应头未含 `Cache-Control` / `Accept-Ranges`） |
| `https://store.sagegogo.com/.well-known/oauth-protected-resource/mcp/v1` | `curl -fsSI` 源站 **`HTTP/2 200`**（`http_code=200`，非 301） | `server: nginx`、`date: Thu, 24 Dec 2026 19:47:30 GMT`、`content-type: application/json`、`content-length: 178`、`strict-transport-security: max-age=31536000`、`x-content-type-options: nosniff`、`x-frame-options: SAMEORIGIN`、`referrer-policy: strict-origin-when-cross-origin`；RFC 9728 JSON：`resource="https://store.sagegogo.com/mcp/v1"`、`authorization_servers=["https://auth.sagegogo.com/oidc"]`、`bearer_methods_supported=["header"]`、`resource_name="Sage Store MCP"` |

#### 7.6.4 跨栈对撞、云端红队、桌面 Batch 4 真机演练与 Audit-R2 终章封账

- **跨栈 `Epoch 1.4` 线协议对撞 `C1～C8`**：**`8/8 PASS`**（绑定 `Sanbao` `8c7a84e4dee085ef3198af3ab754dd3252517073` 与 `Sage-2.0` `5c0911a6d0cb74596f9c44c4111cf28c6c7a4c28`）。
- **云端 PG16 红队演练**：`3` 模块 **`13/13 PASS`**（绑定 `Sage-2.0` `3638b3c4cb01b93c3bc95b4ea5cb7797ada51934`）。
- **`Audit-R2` 终章封账**：**`136/136 + 5/5 VERIFIED (0 OPEN)`**，逐条四重硬谓词核销结果见 [sage-audit-r2-136-closure-ledger-stable.md](../governance/sage-audit-r2-136-closure-ledger-stable.md)。
- **桌面 Batch 4 真机 / 组件演练**：
  - `accept-dmg` `passed=true`、`desktop-live-check` baseline `passed=true`；
  - `Drill-1A` 真系统 Keychain（`mockKeychain=false`、`0600` 密文仓、`ownerSealRoundTrip=passed`）；
  - `Drill-1B` `root-ownership-matrix`（`XREPO-02` 诚实拆分：`keychainMode=system`、`mockKeychain=false`、`artifact_valid=true`、`6/22 verified / 16/22 partial / 0 gap`、`release_verified=false`、`passed=false`）；
  - `Drill-5` OS `sage://` 冷 / 温启动（`AP-20261224-COLD01` -> `COLD02`）与非法 `sage://workflows/*` 拒止（早期队列 FIFO `unobservable`）；
  - `Drill-6B` loopback `302` + `SHA-256` 组件级演练通过（`Drill-6A` `not-run`）。
- **诚实边界与下游 YAML 现态复核**：
  - **`WP-D01-06.md` / `WP-D08-10.md` YAML 现态（`Sanbao v0.3.1` 只读核实）**：两份文件 YAML 头第 1–12 行现已均为 `status: stable`、`updated: 2026-12-22`、`signoff_mode: verified-written`（前文 §7.1～§7.5 中关于 `status: proposed` 的注记属当时历史采样，已在 `Sanbao v0.3.1` 现态核销；维持 `0 oral-relayed`）。
  - **`S-Q4` 人工阻塞保留**：三权治理槽位已于 2026-12-25 完成互异实名签认（职音 / 李梁 / 周健）；唯一残留人工前置项为 Wave E 切流前生产环境 3 个独立 `is_staff` 账号开通（`pending_pre_cutover_provisioning`, `blocked_on_human_input: true`，见 [raci-roster.yaml](../governance/raci-roster.yaml) 与 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)）。
  - **`XREPO-02` 与 Wave-4 保护锁保留**：`root-ownership-matrix` 仍保持 `artifact_valid=true` / `keychainMode=system` / `release_verified=false` / `passed=false` 诚实拆分；Store 8 条工作流维持 `preparing`、外部平台 `L2-L4` 高危写穿透关闭、前台自助退款开关维持 `False`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`（Wave-4 预设保护锁）；§八 `SOUL-26 / SOUL-27 / STORE-16 / XREPO-06` 四项战略缓办维持原样不动。

> GA 封典后的三仓宪法硬门禁与实时缺口对账，见[路线图 GA 三仓宪法核验表](sage-roadmap-release-train-and-compatibility-stable.md#ga-constitution-checklist)。

### 7.7 2026-12-26 Wave V2-B2 三仓 v0.3.4 GA 同源封典、商业闭环 7 屏真后端直连与公网 HTTPS 更新源实测

> **Wave V2-B2 封典快照（2026-12-26）**：本节记录三仓 `v0.3.4 GA` 同源锚点、`ADR-0718` / `ADR-0719` 交付摘要、Apple 双公证制品与公网 HTTPS `0.3.2 -> 0.3.4` 更新链路实测结果；前文 `§7.1～§7.6` 历史采样与 `§八` 四项战略缓办表（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）均原样保留不动，`Audit-R2` 封账台账仍锚定不可变 `v0.3.1` 提交以维持 `G-04` 0 字节幂等。

#### 7.7.1 三仓 `v0.3.4 GA` 同源锚点与门禁读数

| 仓库 / 锚点 | `v0.3.4 GA` 同源提交与验证读数 |
| :--- | :--- |
| `Sage-Native-soul`（宪法与契约真源） | `Contract Epoch 1.4`、`44/44 pinned`、`docs/contracts/contracts-pin.json` SHA-256 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`（零改动；契约锁提交 `c2233e45eb30f9ef6b41bb80fa38682ffac521c7`）；`v0.3.4` GA Tag 由 Wave V2-B2 封典提交签发 |
| `Sage-2.0`（Sage Store 供给站） | `refs/tags/v0.3.4^{}` = `main` = `HEAD` = `a851c566503c8c1b4182675b8e805ef0de9e41da`（tag obj `91d1b2a72686aa57534d8a7e0b4584187965e5e7`，工作树干净）；`tmp/gate-result.json`：`mode="full"`、`ok=true`、`requireNoSkip=true`、`worktreeClean=true`、`backendModuleCount=56`、`headCommit="a851c566503c8c1b4182675b8e805ef0de9e41da"`、`finishedAt="2026-12-26T07:07:13Z"`、`summary={"total": 22, "passed": 22, "failed": 0}` |
| `Sage / Sanbao`（`Sage.app` 桌面经营主场） | `refs/tags/v0.3.4^{}` = `main` = `HEAD` = `3962d729aac5da18c40d8df0b4cf74d89f3f172a`（tag obj `45b7279f63128c631591cda40643cd301ae9de85`，工作树干净）；构建源 Commit 1（`ADR-0719`）：`1cf9eb784b837ffd1b3e6060cd5fbf3b2ef756e7` |

#### 7.7.2 `ADR-0718` / `ADR-0719` 交付摘要

- **`ADR-0718`（Wave V1-Desktop 商业闭环 7 屏真后端直连、Stitch `v0.3.4` 基线重封与 macOS CI 全绿）**：在 `106/119` 路由分母守恒下于 `/.sage/cloud-commerce` 注册 `GET usage-ledger`、`POST store-appeal-supplement`、`POST store-retry`；完成 `A13b` 账单投影 6 项修复（区分 `appeal_refund` 与释放预留、`next_offset` 自动翻页、`renewal_setup.status === 'not_offered'` 等）与 `A01` 目录定价口径；清理假成功与伪造附件 ID，打通 6 个商业闭环界面真后端接线并重封 7 份 Stitch `v0.3.4` 基线 HTML；新增 `u3-seven-screens-live-backend-e2e.mjs` 实跑通过 **`7 / 7 REAL-BACKEND-WIRED PASS`**，`desktop-bundle.js` 收敛为 **`3,360,397 B`**（`<= 3,365,000 B`）。
- **`ADR-0719`（`Sage v0.3.4` 正式双公证 GA 发布与五大公证真包终验）**：在干净 Commit 1 `1cf9eb784b837ffd1b3e6060cd5fbf3b2ef756e7`（`apps/sage-shell/src/**` 与冻结文件零改动）完成 `Developer ID (KUCMBTLGS8)` 签名、Apple 双公证装订与装订后双制品 `latest-mac.json` 生成；串行跑通五大公证真包终验全部 `exit 0`（① `accept-dmg` `passed=true` 与 `desktop-live-check --phase baseline`；② 真系统钥匙串探针 `mockKeychain=false` 与 `root-ownership-matrix`；③ `sage://` 冷热深链到达 `[AP-20261224-COLD01, AP-20261224-COLD02]` 与非法深链拒止；④ 组件级 `0.3.2 -> 0.3.4` `324,722,068 B` 环回 `302` 流式 SHA-256 演练，`installActionInvoked=false`；⑤ DMG 拷出成品 `agent-desktop 1.4.1` `48/48 PASS`）；晋级 17 份证据并生成离线众测包。

#### 7.7.3 `v0.3.4` macOS 双公证与发行制品清单

| 制品 / 签发对象 | 字节数 / 证书 | 64 位 SHA-256 / 关键指纹 | Apple Notarization Submission ID 与状态 |
| :--- | :--- | :--- | :--- |
| `Sage.app`（`arm64`） | Developer ID `KUCMBTLGS8` | `appTreeSha256`: `4333f147c69422293da66f386e7d22b8fcfa91151666e24dcbcadbed0bab0eef` | `adb7ddf5-489f-44e5-ab40-25638da3416e`（`Accepted` + `stapler`） |
| `Sage-0.3.4-arm64.dmg` | `454,188,063 B` | `57caa54aad7efafc55aaac9dc5f41788404833e3a974f254813f72056e4cc48c` | `06fc5d91-ed75-411e-a12f-8c890fb4bce9`（`Accepted` + `stapler`） |
| `Sage-0.3.4-mac.zip` | `324,722,068 B` | `a57267ffb4512fec7216571118ad0fde7c1267f4f23ba9af01df15b8b9aace63` | 随 `latest-mac.json` 自动更新源分发（公网流式 SHA-256 一致） |
| `sanbao-v2-crowdtest-0.3.4.tar.gz` | `3,880,395 B` | `d182b8e6880d830e5e5ea2835f07a3966e476cbd8e90b213e23284878d0ac0a3` | 离线众测归档包（`tarEntries=444`、`regularFiles=327`） |

#### 7.7.4 公网 HTTPS `0.3.2 -> 0.3.4` 更新链路实测（`2026-12-26T07:39Z–08:06Z`）

| 实测端点 | 校验协议与结果 | 关键原始响应读数 |
| :--- | :--- | :--- |
| `https://sagegogo.com/releases/latest-mac.json` | 对照 [sage-desktop-update-feed-v1.schema.json](../contracts/schemas/sage-desktop-update-feed-v1.schema.json) 执行 `Draft202012Validator` + RFC 3339 `FormatChecker`：**`0 errors`** | `HTTP/1.1 200 OK`、`Cache-Control: no-cache`、`Content-Length: 883`、`ETag: "6b2f460a-373"`、`Last-Modified: Sat, 26 Dec 2026 04:43:54 GMT`、`Date: Sat, 26 Dec 2026 07:39:32 GMT`、`currentRelease="0.3.4"`、`version="0.3.4"`、`pub_date="2026-12-26T04:43:53.750Z"`、`notes="Sage v0.3.4 正式公证版"`、`dmg_size_mb=433.1474905014038` |
| `https://sagegogo.com/releases/Sage-0.3.4-arm64.dmg` | `HEAD` **`HTTP/1.1 200 OK`** + `Range: bytes=0-99` **`HTTP/1.1 206 Partial Content`** | `Content-Length: 454188063`、`Cache-Control: public, max-age=31536000, immutable`、`ETag: "6b2f45c0-1b125c1f"`、`Last-Modified: Sat, 26 Dec 2026 04:42:40 GMT`、`Date: Sat, 26 Dec 2026 07:40:31 GMT`、`Accept-Ranges: bytes`、`Content-Range: bytes 0-99/454188063`（`body_len=100`） |
| `https://sagegogo.com/releases/Sage-0.3.4-mac.zip` | `HEAD` **`HTTP/1.1 200 OK`** + `Range: bytes=0-99` **`HTTP/1.1 206 Partial Content`** + **全量 HTTPS 内存流式 SHA-256 核验通过（零落盘）** | `Content-Length: 324722068`、`Cache-Control: public, max-age=31536000, immutable`、`ETag: "6b2f4609-135add94"`、`Last-Modified: Sat, 26 Dec 2026 04:43:53 GMT`、`Date: Sat, 26 Dec 2026 07:40:34 GMT`、`Accept-Ranges: bytes`、`Content-Range: bytes 0-99/324722068`（`body_len=100`）；310 × 1 MiB 6 并发按字节序锁定 `ETag` 流式计算耗时 `925.04s`、均速 `342.8 KiB/s`，实收 **`324,722,068 B`**、SHA-256 **`a57267ffb4512fec7216571118ad0fde7c1267f4f23ba9af01df15b8b9aace63`**（与 `latest-mac.json` 完全一致） |
| `https://store.sagegogo.com/.well-known/oauth-protected-resource/mcp/v1` | `HEAD` / `GET` 均 **`HTTP/2 200`**（非 301） | `Date: Sat, 26 Dec 2026 07:39:54 GMT`、`Server: nginx`、`Cache-Control: no-cache`、`X-Robots-Tag: noindex, nofollow, noarchive`、`Content-Type: application/json`、`Content-Length: 178`、`Strict-Transport-Security: max-age=31536000`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy: strict-origin-when-cross-origin`；RFC 9728 JSON：`resource="https://store.sagegogo.com/mcp/v1"`、`authorization_servers=["https://auth.sagegogo.com/oidc"]`、`bearer_methods_supported=["header"]`、`resource_name="Sage Store MCP"` |

#### 7.7.5 诚实未解封边界

- **`XREPO-02` 拆分保持**：`root-ownership-matrix` 维持 `artifact_valid=true`、`keychainMode=system`、`mockKeychain=false`、`6/22 verified / 16/22 partial / 0 gap`、`release_verified=false`、`passed=false`。
- **演练与人工前置边界**：`Drill-5` 早期队列 FIFO 维持 `unobservable`；`Drill-6B` 为组件级演练（`installActionInvoked=false`、`Drill-6A` `not-run`）；`S-Q4` 维持 `blocked_on_human_input=true`（已于 `2026-12-25` 完成周健 / 职音 / 李梁三权实名签认，仅待 Wave E 切流前在生产开通 3 个 `is_staff` 账号，见 [raci-roster.yaml](../governance/raci-roster.yaml) 与 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)）。
- **商业与外部写保护锁**：Store 8 条工作流仍维持 `preparing`、外部平台 `L2-L4` 高危写穿透保持关闭、首批前台自助退款开关维持 `False`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`（Wave-4 预设保护锁）；`§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）维持原样不动。

### 7.8 2026-12-30 Wave D10-Soul 三仓 v0.4.1 GA 同源封典、Atelier 3.0 二十闭环双公证与现网 7/7 LIVE PASS 实测

> **Wave D10-Soul 封典快照（2026-12-30）**：本节记录三仓 `v0.4.1 GA` 同源锚点、`Contract Epoch 1.5` 契约锁与 `D-84` 过渡窗、Atelier 3.0 二十闭环双公证制品、五大公证真包终验及 `Wave D10-Cloud` 现网 `7/7 LIVE PASS` 实测结果；前文 `§7.1～§7.7` 历史采样与 `§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）均原样保留不动，`Audit-R2` 封账台账仍锚定不可变 `v0.3.1` 提交。

#### 7.8.1 三仓 `v0.4.1 GA` 同源锚点、契约过渡窗与门禁读数

| 仓库 / 锚点 | `v0.4.1 GA` 同源提交、契约纪元与验证读数 |
| :--- | :--- |
| `Sage-Native-soul`（宪法与契约真源） | `Contract Epoch 1.5`、`48/48 pinned`（26 份 Schema）、`docs/contracts/contracts-pin.json` SHA-256 `f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a`（契约锁提交 `388f5cc6b8297ff68b78b09a7e7b7584a5a77bdf`，前序基线 `cd5368314465ceaf87689639479721c2c3d9bbe0`）；`v0.4.1` GA Tag 由 Wave D10-Soul 封典提交签发 |
| `Sage-2.0`（Sage Store 供给站） | `refs/tags/v0.4.1^{}` = `HEAD` = `d70c6e35901361c7073e48d0337884bd34260961`（tag obj `0f03d4be87f758913f346d4f3150b1593078fc59`），锁步 `Contract Epoch 1.5 (48/48)`；`gate.sh full`（PG16 `:55433`）`22/22 PASS, skipped=0, ok=true, worktreeClean=true, backendModuleCount=60, 1413 OK + 7/15/26 OK` |
| `Sage / Sanbao`（`Sage.app` 桌面经营主场） | `refs/tags/v0.4.1^{}` = `HEAD` = `ab4f04b156707d47a8c1197eff613da38b3af2a4`（tag obj `52410ce398bf6226ecd03df4df2de5bc79fe874d`），构建源 Commit 1 `c8e80f105fedbc632ee4ffdb74608142d9da9e3c`，二十闭环基线 `4e0831a4941d28c0f017745616af43f38a08ec55`；按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`（`ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`，Soul 锚点 `c2233e45eb30f9ef6b41bb80fa38682ffac521c7`） |

#### 7.8.2 `ADR-0735` / `ADR-0736` 二十闭环 `96/100` 计分卡与现网 `7/7 LIVE PASS` 摘要

- **Atelier 3.0 与二十闭环加固**：商务默认 `light` 主题（`data-sage-style="sage"`、`14px`、浅深 `bleed=0`、`A01` `.wf-card 14px`），二十闭环加固 **`96/100`** 上市放行计分卡；`desktop-bundle.js = 3,609,337 B <= 3,635,000 B`，`**/src/**` 升版零改动。
- **五大公证真包终验全部 `exit 0`（零 `Google Chrome.app`）**：① `accept-dmg passed=true` + 独立空根 `baseline` + 冷启商务默认；② 真系统钥匙串 `mockKeychain=false` + `root-ownership-matrix`（`artifact_valid=true / 5/22 verified / 17/22 partial / 0 gap / release_verified=false / passed=false`）；③ `sage://` `[AP-20261229-COLD01, AP-20261229-COLD02]` 与非法深链 SQLite 拒止留痕（早期 FIFO `unobservable`）；④ 组件级 `0.4.0 -> 0.4.1` `324,864,963 B` 环回 `302` 流式 SHA-256（`installActionInvoked=false`）；⑤ `agent-desktop 1.4.1` **`48/48 PASS`**（`TIMEOUT=0`、`orphanProcessClean=true`）。
- **`Wave D10-Cloud` 现网终验 `7/7 LIVE PASS`**：`allPassed=true`（仅 `Ego Lite.app + agent-desktop 1.4.1`，零 `Google Chrome.app`，金丝雀残留 Django/Logto `0/0`，4 生产容器 `healthy / restarts=0`）：① 官网 OIDC 登录与法务页 `200`；② 桌面首登默认浅色主题与未激活态单次 `403` 零风暴；③ 12 档 `purchase-2026-12` 与 `503 CONFIG_INCOMPLETE` 零实扣；④ Store V2 API Key 签发/吊销与 `AccessPlan` + `.sagepack`（3 文件 `0600`）真机同步；⑤ 策略/沙盒/4 确定性核算器/55b 写回与 16c 字节级回滚；⑥ `A01` 8 卡片 `14px`、0 Cr 试跑交付、`409 WORKFLOW_NOT_PREPARING` 现网实测与 3 路探活；⑦ 公网 `releases` 与双仓 CI（`Sage-2.0` `52658483932 success`、`Sage-Native-soul` `52514983072 success`；`Sanbao` `52570786862` `78/79` 按实记录，不改兄弟仓）。

#### 7.8.3 `v0.4.1` macOS 双公证与公网分发制品清单

| 制品 / 签发对象 | 字节数 / 证书 | 64 位 SHA-256 / 关键指纹 | Apple Notarization Submission ID / 公网实测状态 |
| :--- | :--- | :--- | :--- |
| `Sage.app`（`arm64`） | Developer ID `KUCMBTLGS8` | `appTreeSha256`: `5c465cc13c89224f1f73801df6aa9932fd6e31641a8c6db6b1299e2c9faad32f` | `295a84b8-df4b-44b2-9c5e-633c9a2dd9c0`（`Accepted` + `stapler`） |
| `Sage-0.4.1-arm64.dmg` | `450,210,837 B` | `64febfe2072bc303e6fa8600206453b185ba45bd112fbfc8afec9f62d1dcbdbb` | `4b9d5e5b-a38c-4c57-8c45-99db10499baa`（`Accepted` + `stapler`；公网 `HTTP 200` + `immutable` + `206`） |
| `Sage-0.4.1-mac.zip` | `324,864,963 B` | `e68f918f5c200db4cc24ad7218f9a5d98babb1a3a435d692971011a0fa55c4d7` | 公网 `HTTP 200` + `immutable` + `206` |
| `latest-mac.json` | `1,018 B` | `c2a2f36fbde12946c6125c926580550a6dd852f26ee19f693e73451b57f3f737` | 公网 `HTTP 200` + `no-cache` · `currentRelease="0.4.1"` · Draft 2020-12 `0 errors` |
| `sanbao-v2-crowdtest-0.4.1.tar.gz` | `3,969,491 B` | `6cd9fb0dd7836bdded29e6a89eb4d92264f6c99a16a0d94e6a37d0033392f42c` | 离线众测包（`tarEntries=444`） |

#### 7.8.4 诚实未解封边界

- **`XREPO-02` 拆分保持**：`root-ownership-matrix` 维持 `artifact_valid=true`、`keychainMode=system`、`mockKeychain=false`、`5/22 verified / 17/22 partial / 0 gap`、`release_verified=false`、`passed=false`。
- **演练与人工前置边界**：`Drill-5` 早期 FIFO 维持 `unobservable`；`Drill-4/6B` 为组件级演练（`installActionInvoked=false`）；`S-Q4` 维持 `blocked_on_human_input=true`（三权实名已签认，仍待生产开通 3 个 `is_staff` 账号）。
- **商业与外部写保护锁**：`catalogCheckoutEnabled=false`、`503 CONFIG_INCOMPLETE`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`、外部 `L2-L4` 写穿透保持关闭、首批前台自助退款开关维持 `False`；现网 8 条工作流已通过三权五门上架（`409 WORKFLOW_NOT_PREPARING` 现网实测）；`§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）维持原样不动。

<a id="wave-auth-4-closure"></a>

### 7.9 2026-12-31 Wave Auth-1..3 统一认证四路径现网 4 / 4 LIVE PASS 与 Epoch 1.6 生产锁步封账

> **Wave Auth-4 封账快照（2026-12-31）**：本节正式封账 `Wave Auth-1..3`（现网终验 `2026-12-31T11:33:00Z`）三仓 `Contract Epoch 1.6` 生产锁步、公网隐私与短信防线、现网 `4 / 4 LIVE PASS`（仅 `Ego Lite` 无头 CDP，零 `Google Chrome.app`）、净室归零归档与 2 项客观非阻断边界；前文 `§7.1～§7.8` 历史采样与 `§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）均原样保留不动，`Audit-R2` 封账台账仍锚定不可变 `v0.3.1` 提交。

#### 7.9.1 三仓锚点与 `Epoch 1.6` 生产锁步

| 仓库 / 锚点 | `Wave Auth-1..3` 锁步提交、契约纪元与门禁实证 |
| :--- | :--- |
| `Sage-Native-soul`（宪法与契约真源） | `HEAD = 028c592d33ce38a5acac14a30cf54d27b2302c96`；`Contract Epoch 1.6`、`51/51 pinned`（27 份 Schema）、`docs/contracts/contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`；GitHub Actions `52946632006`（`Constitutional Gate & Deploy GitHub Pages`）与 `52946631907`（`Soul Constitution & Contracts CI`）均 `success` |
| `Sage-2.0`（Sage Store 供给站） | `HEAD = 13cf5654ef47075ebd43f8451bf51a827ed25e77`（已锁步对齐 `Contract Epoch 1.6` `51/51`）；GitHub Actions `Store Gate` `main`（`52948387220`）与 `fix/stage2-audit-20261223`（`52948393957`）均 `success` |
| `Sanbao / Sage`（`Sage.app` 桌面经营主场） | `v0.4.1` 公证原包 `ab4f04b156707d47a8c1197eff613da38b3af2a4` 零重打（`main = de7da9d5167ac7077e9215428133d4484ab411aa`，维持 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`）；公网下载 `Sage-0.4.1-arm64.dmg` `450,210,837 B`、SHA-256 `64febfe2072bc303e6fa8600206453b185ba45bd112fbfc8afec9f62d1dcbdbb`、`spctl` `accepted`（`Notarized Developer ID` `KUCMBTLGS8`） |

#### 7.9.2 公网前置、隐私/短信防线与现网 `4 / 4 LIVE PASS` 实证摘要

- **公网前置与隐私/短信防线实证**：`https://sagegogo.com/health/ready` `200 ready`；中英隐私页 `privacy.html`（`24,561 B`）与 `privacy-en.html`（`25,914 B`）第 51 行已核验 `D-69.1` 桌面首登自动建档条款；SMS Webhook（`app.py` SHA-256 `160d487447317e1a8df6caf0aff8a764b9a8797ad109e07541a3483fa313e416`）海外号段实测拒止 `400 UnsupportedCountryCode`（`tencent_send_sms_calls=0`）。
- **现网 `4 / 4 LIVE PASS` 实证摘要（`2026-12-31T11:33:00Z`，仅 `Ego Lite` 无头 CDP，零 `Google Chrome.app`）**：
  - **路径 1（官网认证与 Logto 商务品牌换肤）**：双 CTA（`#auth-oidc` / `#auth-oidc-register`）、浅/深双品牌 Logo、`#F8FAFC` / `#396397` / `#0F172A`、浅/深零默认 Logto 紫（110 元素扫描）、无密码单标识与 OIDC `201 -> 303 /pages/billing.html -> 200` 闭环（`0` console/page errors）。
  - **路径 2A（`D-69.1` 手机验证码直通 `200`）**：原包 `Sage.app v0.4.1` 零重打独立空根，纯已验证手机号（`email=null`、未登网）经回环 `3000` 生成 `0600` 密文仓（`2,952 B`），单飞三接口 `/api/desktop/account`、`/api/desktop/store-accounts`、`/api/desktop/billing` 全 `200`（`zero_403=true`、无激活横幅、审计 `auth.desktop_silent_provisioned`），侧栏/74 个人资料脱敏手机号与 A13 账单渲染正常（`#F8FAFC`、`warm_bleed=0`、`0` console/page errors）。
  - **路径 2B（Fail-Closed `403` 与网页激活切回闭环，Plan A 双轨）**：后端只读回滚证实空标识与未验证声明均 `403 refused`（`desktop-account-not-linked`）；原包 `v0.4.1` 实机 `403` 零 `429` 展示激活横幅 → 官网激活落地 `/pages/auth.html?desktop_activated=1` → 切回桌面 `focus` 自动刷新三接口全 `200` 并清除横幅（`0` console/page errors）。
  - **路径 2C（`D-72` `auth_time` 栅栏与 Logto Grant 即时撤销）**：`POST /api/account/sessions/revoke` `200`（`revoked_count=1`、`auth.desktop_tokens_revoked`、Logto `sage-desktop` Grants=`0` / Refresh Tokens=`0`、保留 `sage-web` Grant）；`auth_time` 栅栏证实刷新后 `iat` 但旧 `auth_time`（含 `id_token` 头路径）均 `401 desktop-token-revoked`、新登录对照 `200`；实机触碰 `401` 即刻销毁 `session-vault.sealed.v1`、`signed-in -> signed-out`、15s 客户端 `0` 重试。
  - **路径 3（本地密钥无缝升级云端账号）**：原包 `v0.4.1` 独立空根直进本地模式（零 `01b` 拦截、`#F8FAFC`、`warm_bleed=0`），建本地事项后升级登录已有云端号（`new_silent_provisions_added=0`），三接口全 `200` 且本地工作区与事项完整保留、零污染用户目录（`0` console/page errors）。
  - **路径 4（MCP Device Code 与 `?user_code=` 保参授权）**：`POST /oauth/device` `200`、尾斜杠 `308` 规范跳转、未登录预填与跨 OIDC `303 /store/device/?user_code=...` 完整保参、确认与轮询 `200`（前端脱敏零明文密钥模式）、`https://store.sagegogo.com/mcp/v1` `initialize` `200`（`2025-03-26`，`sage-store 1.0.0`）。

#### 7.9.3 净室归零与仓外只读归档

- **生产金丝雀全清零**：`remainingCanaryRows=0`、`remainingLogtoCanaryRows=0`、`zero_sms_sent=true`、`zero_container_restart=true`、6 容器健康无重启、Django 14 表与 Logto 7 表前后精确一致（本机残留进程 `0`、DMG 挂载 `0`、金丝雀临时文件清零）。
- **仓外只读归档**：终验裁决 JSON 与 4 张脱敏截图以 `0444` 归档于仓外 `_releases-archive/auth-v0.4.1-20261231/`（不入 Git）。

#### 7.9.4 诚实记录 2 项客观非阻断边界与既定保护锁保留

1. **Logto OSS `1.46.0` `hideLogtoBranding:false` 灰色页脚**：当前生产 Logto `sign-in-exp` 保持 `hideLogtoBranding: false`，登录/注册页底部仍显示灰色 OSS 署名链接 `Powered by Logto`（`#928F9A`，零默认 Logto 紫，独立于顶部主 Sage 品牌标识），属客观非阻断外观边界。
2. **`Sanbao v0.4.1` `cloud-commerce-runner.ts:23` 撤销错误码改写（列入 `v0.4.2` 桌面抛光项）**：当 `GET /api/desktop/account` 返回 `401 desktop-token-revoked` 时，内层 `cloud-commerce-session-service.ts:533` 立即执行 `invalidateCloudSession(lease, 'token-revoked')`、销毁 `session-vault.sealed.v1` 并实现 `0` 重试阻断（安全强制立即生效）；但外层 `cloud-commerce-runner.ts:23`（`return admission() ?? response`）会将转发给渲染层的 JSON 错误码改写为 `cloud-generation-stale`，且切回 `LoginPage` 需等下一次 `/.sage/bootstrap` 轮询，已列入 `v0.4.2` 桌面体验抛光项。

- **既定未解封边界继续保留**：`§7.8.4` 所载 `XREPO-02` 拆分、`S-Q4` 生产 3 个 `is_staff` 账号待开通（`blocked_on_human_input=true`）、商业与外部 `L2-L4` 写保护锁及 `§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）维持原样不动。

<a id="wave-web-5b-closure"></a>

### 7.10 2027-01-01 Wave Web-1..5 全新官网中英双语换皮上线、28 页统一商务体系现网 LIVE PASS 与封典归档

> **Wave Web-5b 封典快照（2027-01-01）**：本节正式封典 `Wave Web-1..5` 全新官网中英双语换皮上线（`Sage-2.0 @ 09716ca992ebb82b0b963cc4be4d57368b7f2399`）、隔离 PG16 全量门禁 `22/22 PASS`、Cloud CI `53091899593` `success`、生产仅滚 `sage-preview-web-1` 零停机及 `Wave Web-5a` 现网 28 页全链路 **`LIVE PASS`**（`2027-01-01T06:35:07.610395Z`，零 `Google Chrome.app`）；前文 `§7.1～§7.9` 历史采样与 `§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）均原样保留不动，`docs/contracts/`（`Epoch 1.6` `51/51`）与 `Audit-R2` 封账台账（锚定不可变 `v0.3.1` 提交、`0 B` 动态渲染漂移）均保持零字节改动。

#### 7.10.1 三仓锚点、零改动冻结护栏与双栈门禁实证

| 仓库 / 锚点 | `Wave Web-1..5` 锚定提交、契约锁与门禁实证 |
| :--- | :--- |
| `Sage-2.0`（全新官网与 Store 供给站） | `HEAD = 09716ca992ebb82b0b963cc4be4d57368b7f2399`（`Wave Web-1..4`：`1fcd214` / `20eb0f4` / `e8d349e` / `09716ca9`）；冻结护栏 `git diff 13cf5654..09716ca9 -- web-store/ contracts-pin.json` === **`0 B`**；维持 `Contract Epoch 1.6`（`51/51 pinned`，SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`）；隔离 PG16 `scripts/gate.sh full` **`22/22 PASS`**（`requireNoSkip=true`、`skipped=0`、`ok=true`、`worktreeClean=true`、`backendModuleCount=63`、`backend_tests_full=856s`、`finishedAt=2027-01-01T05:00:08Z`）；Cloud CI `53091899593` `success`；生产仅滚动更新 `sage-preview-web-1`（零停机，其余 5 容器全程零重启、`containersZeroRestart=true`） |
| `Sage-Native-soul`（宪法与契约真源） | 维持 `Contract Epoch 1.6`（`51/51 pinned`、27 份 Schema、`docs/contracts/contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`、`0 B` diff）；前序封账基线 `514b5b00e54255845b9df220a5cb5f08ec4ebf08`（`Wave Auth-4`）；`Audit-R2` 保持 **`136/136 + 5/5 VERIFIED (0 OPEN)`**（动态渲染 `cmp -s` `0 B` 漂移）；双角色 `verify-pin` 保持 Store `51/51`、Desktop `44/51` PASS |
| `Sanbao / Sage`（`Sage.app` 桌面经营主场） | `main = de7da9d5167ac7077e9215428133d4484ab411aa`（纯只读零改动），`v0.4.1` 公证原包 `ab4f04b156707d47a8c1197eff613da38b3af2a4` 零重打（维持 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`）；公网下载页锚定 `Sage-0.4.1-arm64.dmg`（`450,210,837 B`、SHA-256 `64febfe2072bc303e6fa8600206453b185ba45bd112fbfc8afec9f62d1dcbdbb`） |

#### 7.10.2 28 页统一商务体系架构与 `Wave Web-5a` 现网 `LIVE PASS` 实证摘要

- **Next.js 15 + Tailwind v4 `web-homepage/` 28 页中英双语统一商务体系（`web-store/` 与 `/store/` `0 B` 改动）**：中英双语预渲染首页 2 页（`/` + `/index-en.html`，同步覆盖 `/en/` 入口映射）+ 5 大公开页中英 10 页（`pricing` 12 冻结 SKU + 4 Credits 包 + ROI 计算器、`download` `v0.4.1` 公证包、`team` 53 席、`enterprise` 预约 API、`docs` ZH 38 篇 / EN 38 篇 + `/market.md`）+ Layer B 8 组中英 16 页（`auth`、`privacy`、`terms`、`billing`、`checkout`、`profile`、`notifications`、`trial`）= 全站 **28 页**统一商务视觉与单顶栏体系，Store 独立应用（`web-store/` 与 `/store/`）保持 `0 B` 改动。
- **`Wave Web-5a` 现网全链路 7 维 `LIVE PASS`（`verifiedAt=2027-01-01T06:35:07.610395Z`、`allPassed=true`、仅 `ego lite` 无头 CDP、零 `Google Chrome.app`、`sensitiveLeakScanHits=0`）**：
  - **维度 1（全 28 页结构与资产核验）**：`28/28 PASS`（`failedPages=0`，ZH 14 + EN 14 全 `HTTP 200`）；单顶栏零旧导航、零 Store `aria-disabled`、零禁域外链/字体、页脚法务与 ICP 全绿、EN 14 页零漏汉字；团队 53/53 头像 `HTTP 200`；510 项未缓存静态资源 `2xx`（`nextStatic=24` / `brand=45` / `people=129` / `video=2`）。
  - **维度 2（首页交互与 `390px` 移动适配）**：Hero HUD 4 态切换、生态视频 `/assets/video/sage-home-demo.mp4` `HTTP 206`（`2,953,560 B`）、10 场景 / 平台 / 9 个 Focus 切换、Live 滑块 & Case 02 VOC、Trust 沙盒、中英切换及 `390×844` 首页/定价页 `0` 横向溢出（`scrollWidth=clientWidth=390`），`0` console/page/bad-response 错误。
  - **维度 3（5 大公开页与预约表单实测）**：定价页 12 冻结 SKU + 4 Credits 包 + ROI 计算器 5 档（Pro / Pro+ / Ultra / Teams 5 席 / Teams 12 席，`checkoutEnabled=false`）；下载页 `v0.4.1` 公证包（`Sage-0.4.1-arm64.dmg` HEAD `200`、`450,210,837 B`、SHA-256 核验一致、无 `0.3.0`）；团队页 53 席筛选/搜索/详情抽屉全绿；文档页 ZH 38 / EN 38 篇 + `/market.md` `200`（`8,124 B`）；首页与企业页预约表单实测双双 `HTTP 201`（CSRF + Idempotency-Key + E.164 规范化 + DOM 回执），PG16 原子事务清理删除 2 条 consultation 与 2 条 audit，剩余 `0/0`。
  - **维度 4（Logto OIDC 登录与 Layer B 鉴权）**：`zeroSmsEnforced=true`（`smsRequestsObserved=0`）；Logto `/register` 首屏 `201` + 品牌 SVG `200` + `rgb(15, 23, 42)` 零默认紫；OIDC 回调 `303 -> /pages/billing.html`、零邮箱/手机/JWT 泄露；已登录顶栏 4 路由 + Layer B 7 路由（含已登录 `/pages/trial.html` 与 `/pages/trial-en.html` `GET /api/trial -> 200`、`0` 报错）+ `D-69.1` 隐私页 2 路由全绿；登出 `200`（`providerSignout=true`、`postLogoutAuthenticated=false`）。
  - **维度 5（`/store/` 零变化与 32 桥接路由）**：`/store/` 与 `/store/en/` 均 `HTTP 200`、32 项 `immutable` 静态资源、`zeroV2Pollution=true`、`0` 应用错误；32/32 桥接路由全绿（24 个唯一目标全 `200`，含 `/pages/store.html -> /store/` 与 `/pages/store-device.html?user_code=LIVE-8888 -> /store/device/?user_code=LIVE-8888`）。
  - **维度 6（SEO / 缓存 / 安全隔离）**：`sitemap.xml`（`200`、12 loc、`0` 禁入路径）、`robots.txt`（`200`、`99 B`）、首页与 `/store/` 双侧 `_next/static` 均 `public, max-age=31536000, immutable`、`/internal/store-official/` 与 `/internal/app-crowdtest/` 均 `401`（带 `WWW-Authenticate`）、`/media/` 与 `/avatars/` 均 `404`。
  - **维度 7（双库 `0` 残留与容器不变式）**：Django 5 表（`backend_consultation`、`backend_consultationaudit`、`auth_user`、`backend_externalidentity`、`backend_loginidentity`）全 `0`（`remainingCanaryConsultations=0`、`remainingCanaryUsers=0`），Logto 10 表全 `0`（`remainingLogtoCanaryRows=0`），6 个生产容器均 `running/healthy`、`restartedDuringWave=false`，三仓洁净只读（`dirtyCount=0`）。

#### 7.10.3 仓外只读归档

- **归档路径（相对路径，不入 Git）**：`_releases-archive/web-redesign-v2-20270101/`（权限 `0444` 只读封存，附 `SHA256SUMS.txt` 逐件核验全 `OK`），完整收纳 `web-redesign-v2-live-verdict.json`（SHA-256 `a78975282a8410155984dd6643622a6c20f9109e23f41321d096253c9c30dd5c`）、`gate-result.json`（PG16 `22/22`）及 6 张现网 `.png` 截图（`01-live-home-zh-desktop.png`、`02-live-home-zh-mobile-390.png`、`03-live-pricing-12sku-roi.png`、`04-live-download-v041-and-team.png`、`05-live-auth-logto-and-signedin-header.png`、`06-live-store-unchanged.png`，均 `validPng=true`、`textChunkCount=0`）。

#### 7.10.4 诚实记录 2 项客观非阻断观察项与既定未解封边界保留

1. **`PREEXISTING-STORE-FAVICON-404`（低风险既有存量，非本波引入）**：冻结文件 `web-store/src/app/layout.tsx:5-16`（`Wave Web-1..4` 全程 `0 B` diff）未声明 `metadata.icons` 且 nginx 无根 `/favicon.ico`，首次加载 `/store/` 与 `/store/en/` 触发浏览器自动探测 `GET /favicon.ico -> 404`（应用 `0` console/page/static 错误、`playwrightBadResponses=0`）。
2. **匿名 `/pages/trial.html` 与 `/pages/trial-en.html` 预期鉴权门控（`anonymousTrialAuthGateNotes`）**：匿名访问按设计收到 `GET /api/trial -> 401`（各 1 次响应与 1 条浏览器内置 401 资源日志、`0` JS 错误）；已登录态 `GET /api/trial -> 200`（`0` 报错）已于维度 4 闭环验证。

- **既定未解封边界继续保留**：`§7.8.4` 所载 `XREPO-02` 拆分、`S-Q4` 生产 3 个 `is_staff` 账号待开通（`blocked_on_human_input=true`）、`catalogCheckoutEnabled=false` / `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False` / 外部 `L2-L4` 高危写穿透关闭 / 首批前台自助退款开关维持 `False`、`§7.9.4` 2 项认证观察项，以及 `§八` 四项战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）维持原样不动。

<a id="wave-v042-soul-closure"></a>

### 7.11 2027-01-01 Wave v0.4.2-Soul 三仓 v0.4.2 GA 史上首次 100% 锁步 Contract Epoch 1.6（51/51）、双公证与现网诚实封典（FREEZE-D77-v0.4.2-20270101）

> **FREEZE-D77-v0.4.2-20270101 封典快照（2027-01-01）**：本节如实封典三仓 `v0.4.2 GA` 史上首次 100% 锁步 `Contract Epoch 1.6 (51/51)`、双公证制品、五大真包终验及现网核验结论；现网终验 `v042-live-verdict.json` 诚实记录 **`"allPassed": false`**（1 项非安全客户端 `D-72` 并发 UX 竞态移交 `Sanbao` `Wave v0.4.3-Prep`，绝不伪造全绿）；`docs/contracts/`（`Epoch 1.6` `51/51`）与 `Audit-R2`（`v0.3.1` 锚点、`0 B` 漂移）保持零改动，前文 `§7.1～§7.10` 与 `§八`（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）原样保留不动。

#### 7.11.1 三仓 v0.4.2 GA 同源锚点与史上首次 100% Contract Epoch 1.6（51/51）锁步

| 仓库 / 锚点 | `v0.4.2 GA` 同源提交、契约锁步与双栈门禁实证 |
| :--- | :--- |
| `Sage-Native-soul` | 维持 `Contract Epoch 1.6`（`51/51 pinned`、27 份 Schema、`docs/contracts/contracts-pin.json` SHA-256 `35424efddcb97ceb1bd9668a1c50cd0902b08e2c0da9f3112403bca766dab50d`、灵魂锁提交 `028c592d33ce38a5acac14a30cf54d27b2302c96`、前序基线 `8c64f22cc63278bee2ebe86935de7a7898d0250b`）；双角色 `verify-pin` Store `51/51` + Desktop `51/51 PASS`；`v0.4.2` Tag 由本封典提交签发 |
| `Sage-2.0` | `refs/tags/v0.4.2^{}` === `main` === `e2b92843bf2ef4aefc9965b503b795d9e12ce7bf`（tag 对象 `d1278ed79e0e688276008cf4948b2a938865cf0d`）；`Contract Epoch 1.6 (51/51)`；PG16 `scripts/gate.sh full` **`22/22 PASS`**（`requireNoSkip=true`、`skipped=0`、`ok=true`、`worktreeClean=true`、`backendModuleCount=66`、`finishedAt=2027-01-01T14:12:25Z`）；`Store Gate` CI Run `53150040971` `success`；涵盖 `a4c3c31`（`/favicon.ico` 网关重定向、`web-store` `0 B` diff）、`947126f` / `42b065f`（工作流包工厂与 7 条 Wave WF-2 工作流包 `ST-902..908`）及 `e2b9284`（`Billing-0` 上线前加固） |
| `Sanbao / Sage` | `refs/tags/v0.4.2^{}` === `main` === `f7428a1e2df135e6259287d21e53c0d1e041be41`（tag 对象 `ea893cc33f0faec761831745f0e25a2f423e82e0`）；构建提交 Commit 1 `3d21e1ad99f4e31d0e335a9e16e771d35f01bae4`、筹备提交 `143a6a58ad07afbf90b68515705bae70dbe794c9`（`ADR-0737` / `ADR-0738`、`desktop-bundle.js = 3,613,748 B`）；`product.json` SHA-256 `3369bb503f64c45a751189de2555ae7f9cb59030c9414a9092b9461c0e87eec0`；**正式终结 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/51)`**，实现史上首次三仓 100% `Contract Epoch 1.6 (51/51)` 锁步；`gate` CI Run `53122136266` `success` |

#### 7.11.2 v0.4.2 macOS 双公证制品、五大真包终验与公网分发

| 制品 | 字节数 | SHA-256 | 公证 / 分发与校验口径 |
| :--- | :---: | :--- | :--- |
| `Sage.app` | — | `appTreeSha256=ac4733d62f3655d021ebe95db38b48e14f45e9d69dd3fb7f0b0a16b27cf04b1f` | Developer ID `KUCMBTLGS8` · 公证 `768641be-14f0-43e2-9020-7e67afe4ecda` |
| `Sage-0.4.2-arm64.dmg` | `458,444,770 B` | `615a77008349b2744d806f03f78e6b29e36bd2bf144c97653a26b7dcfd358630` | 公证 `f7f7e362-086a-4d75-a11f-4cc0d90f10cf`（`Accepted` + `stapler`）；公网 `HTTP 200` + `immutable` + `206` |
| `Sage-0.4.2-mac.zip` | `324,868,294 B` | `5c309102d52021bcda3304dff1944539c83d10563990b8ad40c1a65050238076` | 公网 `HTTP 200` + `immutable` + `206` |
| `latest-mac.json` | `1,007 B` | `7f1532162d3695f3fcb648cf3b11bc25ec34b8e2b97cab8ac0bb1a7ca6f655cc` | `currentRelease="0.4.2"`、`no-cache`、Draft 2020-12 `0 errors` |
| `sanbao-v2-crowdtest-0.4.2.tar.gz` | `3,970,837 B` | `b3f2e11b986dda5d9fc4b097c50bddc952bb0545b604d7b3e3bfde847cfb3a4c` | `tarEntries=444` |
| `ga-handoff-manifest.json` | `972 B` | `fa090bab19dbc7f97e8efe14c95fc3249ed92b64d1b379e7b35d83692f19bc7c` | `v0.4.2 GA` 交接清单 |

- **五大公证真包终验全 `exit 0`**：覆盖 `oidc-runtime.js` 中文回调、`root-ownership-matrix`（`5/22 verified / 17/22 partial / 0 gap`）、`sage://` 深链冷启 `[AP-20270101-COLD01, AP-20270101-COLD02]`、`0.4.1 -> 0.4.2` `302` loopback 自动升级及 `agent-desktop 1.4.1` **`48/48 PASS`**。

#### 7.11.3 现网诚实终验（v042-live-verdict.json · allPassed: false）与仓外归档

- **终验裁决与摘要**：`v042-live-verdict.json`（`5,277 B`、SHA-256 `795f2dd7dbd09320a38676eccba66aae6fae95f17c2ee48e17b60e4bb0583447`）诚实记录 **`"allPassed": false`**、`failedChecks=["step3f_revocation_code_propagation_and_relogin_cta"]`。
- **现网实测 PASS 项**：公网 DMG / ZIP / `latest-mac.json` 与中英下载页均已切至 `0.4.2`；`/store/` `40` 次响应 **`0` 次 `404`**；首屏默认 `sage` / `light` / `#F8FAFC`（`warmBleed=false`）；中文 HTML5 OIDC 回调 `200`（`Sage 登录已回传`、`no-store`、`#F8FAFC`）；`D-69.1` 仅手机号静默建档 `200`（`singleFlightCount=1`、`desktopSilentProvisioned=true`）；`Billing-0` 目录 `200`（`8` 项、`verify_1c` `retired`、`12` 个已发布产品版本、4 档 Credits 包 `?pack=` 锁定且 `0` pro fallback、`proQuotePosts=0`、`catalogCheckoutEnabled=false`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`、blockers `["ENTITLEMENTS_NOT_CONFIGURED", "CHANNEL_NOT_CONNECTED"]`）；`D-72` 安全截断 PASS（`revocationApplied=true`、`storeAccounts=401`、`billing=499`、`account=499`、`revocationRetryStormDetected=false` 即 `0` 重试风暴）；`chromeUntouched=true`；双库 `0` 金丝雀残留（`sage_preview: 0`、`logto: 0`、`baselineTotalsMatched=true`、`cleanupDone=true`）。
- **唯一失败项（1 项非安全客户端 UX 竞态，已移交 `Sanbao` `Wave v0.4.3-Prep`）**：`cloud-commerce-session-service.ts:526-535` 与 `sidebar-account-entry.tsx:148,394-399` 并发请求 Settings 数据时，`store/accounts` 率先命中 `401 desktop-token-revoked` → `invalidateCloudSession` 立即中止同批并发 `account` / `billing`（`499`）并推进 `root.generation` → 展开退栈的处理器误报 `cloud-generation-stale` / `token_expired` / `identity-refresh-unavailable`；且 `#sage-account-menu` 打开时未调用 `loadMenuBilling()`，导致重载或下次 `bootstrap` 前缺失 `[重新登录 Sage 账号]` 入口。
- **仓外只读归档（相对路径，不入 Git）**：`_releases-archive/v0.4.2-20270101/`（权限 `0444`），收纳 `ga-handoff-manifest.json`、`latest-mac.json`、`v042-live-verdict.json`、`SHA256SUMS.txt` 及 DMG / ZIP / crowdtest 删前本地快照哈希。

#### 7.11.4 诚实未解封边界保留

- **`XREPO-02`（未升格为 `passed`）**：维持 `artifact_valid=true`、`keychainMode=system`、`mockKeychain=false`、`5/22 verified / 17/22 partial / 0 gap`、`release_verified=false`、`passed=false`。
- **演练观察边界**：`Drill-4/6B` 仍属组件级核验（`installActionInvoked=false`），`Drill-5` 早期 FIFO 维持 `unobservable`。
- **人工与商业保护锁**：`S-Q4` 维持 `blocked_on_human_input=true`（待开通 3 个生产 `is_staff` 账号）；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`、`catalogCheckoutEnabled=false`、外部平台 `L2-L4` 高危写穿透关闭、首批前台自助退款开关维持 `False`。
- **认证外观观察项**：Logto `hideLogtoBranding:false` 灰色页脚继续如实保留。
- **战略缓办保留**：`§八` 四项 Wave 2 战略缓办（`SOUL-26 / SOUL-27 / STORE-16 / XREPO-06`）原样保留不动。

<a id="wave2-deferred-ledger"></a>

## 八、Audit-R2 战略缓办入账 Wave 2 追踪表

依据 [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) 与 `H0-A` 审计闭环裁决，以下四项 `Audit-R2` 战略缓办事项正式登记入 `Wave 2` 治理台账，不擅自解锁 Wave-4 真实扣费写路径或开展破坏性目录/文档重构。原 `SOUL-16..22, 28..30` 等 10 项 Track-2 缺口已在 `Contract Epoch 1.4` 清零，本表只登记经审计确认暂缓入账的四项。

| 事项ID | 审计来源与缓办范围 | 缓办原因与当前处理 | 目标窗口与解锁前置 | 责任仓与决策锚点 |
| :--- | :--- | :--- | :--- | :--- |
| `SOUL-26` | 1,057 行模块详案分卷与大文档拆分评估 | 当前文档在 Kander 行数护栏内且为跨仓唯一真源，拆分易造成锚点漂移与未同步引用；本轮保持单文件不动并记录拆分边界 | `Wave 4` 后；须先完成锚点映射表、链接迁移校验与三仓引用同步 | `Sage-Native-soul` · [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) |
| `SOUL-27` | 规划目录 Schema 解耦（`work-packages-138` / `seller-taxonomy-117` / `duty-slots` 迁出契约锁或独立治理目录） | 下游 `contracts-pin` 与 `epoch12-checks` 仍按 `docs/contracts/` 全目录锁步；本轮先完成 `SOUL-16/28/29` 口径校准并保留受锁路径，避免破坏双端 pin 完整性 | `Wave 3/4` 与三仓 pin 机制升级同批；须同步更新 `EPOCH_ALL_PINNED_FILES`、README 与双仓 consumer test | `Sage-Native-soul` · [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) |
| `STORE-16` | `credits-min-30` 重基线合入评估（Store Credits 最低阈值与重基线定价口径） | 商业目录 `UD-29 / purchase-2026-12` 已 `FROZEN`，且 `billing_launch_202612_tests.py` 锁定 5 套餐 / 4 点数包；本轮只补 `sellable_sku_count: 12` 与公式桥梁，不改价格/最低阈值 | 商业条款新版本评审窗口；须先由财务与法务出具新基线评估并同步 `UD-29` 修订，严禁擅改冻结目录 | `Sage-2.0` 主导 · [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) |
| `XREPO-06` | `Wave-4` 实扣与 `VOC→StorefrontDraft` 写路径开闸 | `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` / `EXTERNAL_PLATFORM_WRITE_L2_L4_ENABLED` / `SELF_SERVICE_REFUND_ENABLED` 物理保持 `false`；真实工作流扣费与草稿写回前置评审/执行器/三权五门未完成，严禁以 Epoch 1.4 契约发布冒充生产开闸 | `Wave 4`；须先完成三权五门 `store-official` 激活、真实计费开关前置五铁律、独立验收与书面签认 | `Sage-2.0` × `Sanbao` · [D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) |

> **Wave 2 收口边界**：上述四项均为正式入账缓办，不计作已实现证据；`Contract Epoch 1.4` 不授权提前打开任何 Wave-4 收费或外部写开关，自动热更新兼容窗口与治理写 scope 日落严格按 [D-88.5](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md) 执行。历史 `Wave 2` 之外的 `STORE-16` / `XREPO-06` 生产验证仍按诚实边界另行签认。
