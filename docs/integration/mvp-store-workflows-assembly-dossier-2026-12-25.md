---
title: 月底发版 MVP 标准工作流（6+2 分级）与上游供给装配施工档案（2026-12-25）
doc_type: integration
module: sage-native-soul
topic: mvp-store-workflows-assembly-dossier
status: stable
created: 2026-12-25
updated: 2026-12-29
owner: self
source: human+ai
---

# 月底发版 MVP 标准工作流（6+2 分级）与上游供给装配施工档案（2026-12-25）

> **宪法边界与三档联防导览**：本施工档案归属 `Sage-Native-soul` 跨仓整合治理层，严格遵循 [CONSTITUTION.md](../../CONSTITUTION.md)、[106 项标准术语](../../CONTEXT.md) 及 `D-01`～`D-88` 裁决（[D-87](../decisions/D-87-constitution-unification.md)、[D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)），保持 [docs/contracts/](../contracts/README.md) 44 份 `Contract Epoch 1.4` 契约零字节改动（[contracts-pin.json](../contracts/contracts-pin.json) SHA-256 恒为 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`）。本文与 [供给层 → Store V2 全链路整合审计](supply-to-store-integration-audit-2026-12-25.md)、[创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)、[供给侧异构资产向 Store .sagepack 工业化装配规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md) 及 [GitHub 全仓→Sage 生态贡献指针](sage-repo-contribution-pointer-stable.md) 互为双向锚点；本文档仅锁定月底封版分级、施工单、跨仓整改派工与验收判据，**严禁**将任何静态映射、草稿或单测通过折算为生产已激活或 `M3/M4` 已胜任。

---

## §1 月底 6+2 诚实分级封版裁定

<a id="mvp-6-plus-2-verdict"></a>

依据 `Sage-2.0:backend/store_runs.py`（L29–L32 `V13_SLUGS` / `RUNNABLE` / `QUOTABLE`）、`Sage-2.0:backend/store_v2_registry.py`（L235–L397 `ASSET_REGISTRY`）与 Soul [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) / [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json) / [seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json) 实盘源码核验，月底发版对 Store 全部 8 条 `preparing` 标准工作流（另含 1 条非 DB 永久缺口占位 `ST-009`）执行 **「6+2 诚实分级封版」**：集中工程与评审资源激活 6 条已接通执行器的 `RUNNABLE` 工作流，100% 覆盖 `D-85` 首链 `CB-FC-001`～`CB-FC-006`（3 条 P0 `required` + 3 条 P1 `supporting`）；2 条声明式预览工作流明确留在 `preparing` 归入 Wave 2+，绝不以空壳或静态预览伪装上线。

### 1.1 Store 8+1 工作流月底分级锁定总表

| 分级批次 | Store 编号 / Canonical Slug（兼容别名） | `RUNNABLE` 与 `interface_l4` 实态 | Soul 绑定 ID 与首链级别 | 责任专家席位（`seat_id`） | 月底封版目标态与硬边界 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MVP-P0（首链必选 · 1）** | `ST-007` / `voc-opportunity-insight` | `RUNNABLE` + `V13_SLUGS` · `web_and_mcp` | `CB-FC-001`（`D04-06`, `required`） | `AGT-006` 听澜 | 已签正式价 **200 Credits**；过三权五门 → `listed/runnable` |
| **MVP-P0（首链必选 · 2）** | `ST-006` / `user-sentiment-analysis` | `RUNNABLE`（`SENTIMENT_SLUG`）· `web_and_mcp` | `CB-FC-002`（`D02-01`, `required`） | `AGT-006` 听澜 | 已签正式价 **200 Credits**；过三权五门 → `listed/runnable` |
| **MVP-P0（首链必选 · 3）** | `ST-003` / `data-collect`（`external-data-collection`） | `RUNNABLE` + `V13_SLUGS` · `web_and_mcp` | `CB-FC-003`（`D06-11`, `required`） | `AGT-006` 听澜 | 已签正式价 **20 Credits**（由占位 `1` 上调）；过三权五门 → `listed/runnable` |
| **MVP-P1（首链辅助 · 4）** | `ST-008` / `voc-nps-estimation` | `RUNNABLE` + `V13_SLUGS` · `web_and_mcp` | `CB-FC-004`（`D04-06`, `supporting`） | `AGT-006` 听澜 | 已签正式价 **150 Credits**；过三权五门 → `listed/runnable` |
| **MVP-P1（首链辅助 · 5）** | `ST-001` / `content-review`（`industrial-content-audit`） | `RUNNABLE` · `web_and_mcp` | `CB-FC-005`（`D04-09`, `supporting`） | `AGT-030` 叙事 | 已签正式价 **10 Credits**；过三权五门 → `listed/runnable` |
| **MVP-P1（首链辅助 · 6）** | `ST-004` / `ad-diagnosis` | `RUNNABLE` + `V13_SLUGS` · `web_and_mcp` | `CB-FC-006`（`D04-12`, `supporting`） | `AGT-023` 自航 | 已签正式价 **200 Credits**；过三权五门 → `listed/runnable` |
| **Wave 2+ 延后（+1）** | `ST-002` / `storyboard`（`product-storyboard`） | **不在 `RUNNABLE`** · `declarative_preview` | 首链未绑（`WP-ST-002`, `D05-GROWTH`） | `AGT-030` 叙事 | **锁定保持 `preparing` 与占位价锁**，禁提前解封或伪装可运行 |
| **Wave 2+ 延后（+2）** | `ST-005` / `viral-remake`（`viral-video-replication`） | **不在 `RUNNABLE`** · `declarative_preview` | 首链未绑（`WP-ST-005`, `D05-GROWTH`） | `AGT-032` 点火 | **锁定保持 `preparing` 与占位价锁**，禁提前解封或伪装可运行 |
| **永久阻断（Gap）** | `ST-009` / `cross-site-pricing-retrospective` | 非 DB 声明式 · `gap_placeholder`（`gap-spec-v1`） | 显式缺口（`WP-ST-009`, `explicit_gap`） | 未签发 | **永久阻断签入 `AccessPlan`**，仅公开缺口声明 |

### 1.2 D-85 首链配套工具服务与 v2 六类扩展资产锁表

| 绑定 ID | 资产类型（D-12） | Store Slug 与版本 | 引擎接口与版本锁 | 归属席位与职责槽 | 当前生产态与月底 MVP 处置策略 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `CB-FC-007` | `tool_service` | `web-direct-upload-channel@1.1.0` | 受控上传通道（`D08-11`） | `AGT-006`（`SKILL-AGT-006-01, 03`） | **`runnable`** · 首链必选主入数通道（VOC 数据集与 Shopify 导出 CSV） |
| `CB-FC-008` | `tool_service` | `shopify_public_catalog_readonly@0.1.0-draft` | 只读桌面连接器（`D08-11`） | `AGT-023`（`SKILL-AGT-023-02`） | **`not_registered` / `planned`** · 月底 MVP 以 `CB-FC-007` CSV 回落闭环，严禁写型 GraphQL 混入 |
| `CB-V2-001` | `skill` | `review-topic-clustering@1.0.0` | `skill-cv-v1` · `ed25519_sha256_manifest` | `AGT-006`（`SKILL-AGT-006-01, 02`） | `preparing` · `ST-006/007` 强依赖技能，随 MVP 同步走 `.sagepack` 签名准入 |
| `CB-V2-002` | `knowledge_base` | `platform-general-compliance-pack@1.2.0` | `sage-pack-v1` · `ed25519_sha256_manifest` | `AGT-030, AGT-005`（`SKILL-AGT-030-01, 02`） | **`runnable`** · 直接支撑 `ST-001 content-review` 规则底库 |
| `CB-V2-003` | `knowledge_base` | `ad-diagnosis-methodology-pack@1.1.0` | `sage-pack-v1` · `ed25519_sha256_manifest` | `AGT-023, AGT-005`（`SKILL-AGT-023-01, 03`） | **`runnable`** · 直接支撑 `ST-004 ad-diagnosis` 归因方法底库 |
| `CB-V2-004` | `workbench` | `voc-evidence-workbench@1.0.0` | `desktop-wb-v1` · `ed25519_sha256_manifest` | `AGT-006`（`SKILL-AGT-006-02, 03`） | `preparing` · 对接 `D-M2-07`（`voc-workbench` 9 项只读 `VOC_CAPABILITIES`） |
| `CB-V2-005` | `extension_package` | `category-rubric-maternity-baby@1.0.0` | `ext-rubric-v1` · `ed25519_sha256_manifest` | `AGT-030`（`SKILL-AGT-030-03`） | `preparing` · `ST-001` 可选母婴类目扩展包，需净室脱敏后按需挂载 |

### 1.3 `ST-002` / `ST-005` 延后与 `ST-009` 永久阻断的技术举证

1. **`ST-002`（`storyboard`）与 `ST-005`（`viral-remake`）延至 Wave 2+**：在 `Sage-2.0:backend/store_v2_registry.py`（L259–L271、L308–L320）中二者的 `interface_l4` 均为 `'declarative_preview'`，且 `versions` 仍为 `('1.0.0', '1.1.0', 'mcp-v1')` 与 `('1.0.0', '1.0.0', 'mcp-v1')`，未进入 `store_runs.py` L30 `RUNNABLE` 元组（`QUOTABLE` 亦不含二者），同时在 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) 中未绑入 `D-85` 首链。强行切 `listed` 会在报价/执行阶段直接触发 `RUNNABLE` 拦截，因此月底诚实锁回 `preparing`。
2. **`ST-009`（`cross-site-pricing-retrospective`）永久阻断签发**：在 `store_v2_registry.py` L381–L397 以 `_declarative_entry` 声明，`interface_l4='gap_placeholder'`、`engine_interface_version='gap-spec-v1'`、`static_supply_state='explicit_gap'`，不在 DB `StoreWorkflow` 表内；[sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) 硬禁止 `gap-*-v1` 进入 `AccessPlan`，只作透明缺口公示。

> **2026-12-28 Wave M 演进指针**：创始人已增补核定 `ST-002`（`storyboard`）与 `ST-005`（`viral-remake`）正式定价为 `300 Credits / 次`（`price_placeholder = False`，单次成本红线 `<= ¥7.50`，沿用 `mcp-v1`），详见 [SDP-01 能力激活与三态切流施工蓝图 §3.4](sdp01-store-sanbao-activation-blueprint-v1.md#wave-m-pricing-addendum)。
> 本历史档案 `§1.1–§1.3` 保持月底 `6+2` 封版快照不变；`ST-002 / ST-005` 当前状态为「已获创始人 300 Cr 正式定价签认，待 Wave M-3 生产三权五门翻牌上架」，`ST-009` 永久保持 `explicit_gap`。

### 1.4 月底封版四项不可突破宪法红线与五桶挂载拓扑

```text
[D-85 首链输入] CB-FC-007 (web-direct-upload-channel@1.1.0, runnable) + CB-FC-008 (CSV回落)
        │
        ▼ (StoreRun + AccessPlan HMAC信封 + StoreExecutionScope 6维 + read_only)
[Sanbao 五桶挂载]
  ├─ 工作流桶：ST-007 / ST-006 / ST-003 (P0必选) + ST-008 / ST-001 / ST-004 (P1辅助)
  ├─ 专家桶  ：AGT-006(听澜) / AGT-030(叙事) / AGT-023(自航) + CB-V2-004(工作台)
  ├─ 知识中心：CB-V2-002(平台合规包) / CB-V2-003(广告诊断包)
  ├─ 扩展桶  ：CB-V2-001(评论主题聚类) / CB-V2-005(母婴类目规则, 可选)
  └─ 自动化桶：强制 locked enabled=false（外部 WR-L2..L4 写穿透全线关闭）
```

1. **计费硬锁不破**：`Sage-2.0:backend/settings.py` L248 恒锁定 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`（由 `store_v2_supply_admission.py` L42 / L58 / L120 硬校验），按 `D-87.3` 与已开售 `purchase-2026-12` SaaS/点数包物理隔离；工作流真钱计量计费推迟至 Wave 4 财税与写穿透门禁闭环后单独解封。
2. **只读封顶与零写穿透**：Store 下发至 `Sanbao` 的全部 `AccessPlan` 条目恒锁定 `permission_tier: "read_only"` 与 `automation_slot: false`，外部电商/广告平台 `WR-L2`～`WR-L4` 高危写穿透全线保持关闭。
3. **三权五门零豁免**：6 条 `RUNNABLE` 工作流从 `preparing` 迁至 `listed` 必须逐条经 `/internal/store-official/` 由已签认的 3 名互异实名角色（`submitted_by`: 职音 `zhi-yin` / `verified_by`: 李梁 `li-liang` / `decided_by`: 周健 `zhou-jian`，见[创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)；生产 `is_staff` 账号待 Wave E 切流前开通）完成五门硬证终裁，并落盘 `desktop_governance.0002` `CapabilityCandidateRecord(published)`；严禁绕过评审台直接改库。
4. **双七维门禁隔离**：Store 侧评审通过仅授予云端 `M2` 供给准入态（`GATE-ADM-7D`），桌面挂载须实时通过 `GATE-RUN-7D`，企业特定 `OperatingScope` 下的 `M3/M4` 胜任力归属企业控制面 `D-60` 三实体，绝不自动继承。

---

## §2 6 条 `RUNNABLE` 工作流逐条装配施工卡

<a id="six-workflow-cards"></a>

> **统一装配规则与共用前置**：以下 6 张施工卡严格按「3 条 P0 必选 → 3 条 P1 辅助」排序。各卡引用的 `Sage-2.0:backend/store_v2_registry.py` 条目行号与 `_trace(...)` 锚点均经 2026-12-25 实盘源码逐行核实（`ST-007` L343–362、`ST-006` L322–341、`ST-003` L273–288、`ST-008` L364–379、`ST-001` L237–256、`ST-004` L290–305）。全部 6 条工作流在激活前共用 4 项硬门槛：① 生产注入官方 Ed25519 签名私钥 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM`（或 `_FILE`），响应与 `.sagepack` 清单严禁出现带内公钥字段；② 按 `2026-12-25` [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md) 批复的正式 Credits 价格（`ST-007: 200` / `ST-006: 200` / `ST-003: 20` [由占位 `1` 上调] / `ST-008: 150` / `ST-001: 10` / `ST-004: 200`，满足冻结 `UD-29` `1 Credit <= ¥0.025`）在 `Sage-2.0:backend/store_catalog.py` L161–165 将 `PRICES[slug][1]` 切为 `False`（`ST-002`/`ST-005` 维持 `preparing` + 占位价锁归 Wave 2+），解除 `PRICE_PLACEHOLDER`（`store_v2_supply_admission.py` L245）与 `409 GATE_PRICING_PLACEHOLDER_BLOCKED`（`store_internal_official.py` L831）；③ `S-Q4` 三权实名已由创始人签认（`submitted_by`: 职音 `zhi-yin` / `verified_by`: 李梁 `li-liang` / `decided_by`: 周健 `zhou-jian`，见 [raci-roster.yaml](../governance/raci-roster.yaml) L56–L82），待 Wave E 切流前在生产开通 3 个 `is_staff` 账号后走 `/internal/store-official/` 五门终裁；④ 按 `execute_supply_state_transition(..., confirm=False)` 先干跑预演再 `confirm=True` 正式迁移，保留秒级回滚 `preparing` 能力。完整 `.sagepack` 打包契约见 [供给侧异构资产向 Store .sagepack 工业化装配规范](../api/sage-supply-to-sagepack-assembly-standard-stable.md)。

### 2.1 施工卡 #1：`ST-007` `voc-opportunity-insight`（MVP-P0 · 首链必选）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-001` · `capability_id=D04-06` · `seat_ids=[AGT-006]`（听澜）· `duty_slot_ids=[SKILL-AGT-006-02, SKILL-AGT-006-03]` · `asset_version=1.3.0` · `first_chain_use=required` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-voc-insight-v1')` · `channels=('amazon', 'reddit', 'youtube')` · `clause_prefix='VOC-OPP'` · `deps_all=(skill:review-topic-clustering, workbench:voc-evidence-workbench)` · `deps_one=(web-direct-upload-channel, store-remote-mcp-gateway)` · `deps_opt=(multi-market-locale-glossary)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L362 现记 `soul_capability_ids=('D04-02', 'D01-01')` → **Wave E 校准为 `('D04-06',)`**；关联工作包 `WP-ST-007` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-07`（`lillian-maker/voc-workbench` 9 项只读 `VOC_CAPABILITIES`，须先清 `T02` 许可与五源 SHA）；L0 候选：`paper_to_skills` `wf-e`（Review 监控 YAML）+ `mas/review_monitor`（`CustomerServiceAgent`, stub）。**严禁直接挂载 stub**，须经 `M0→M1→M2` 净室剥离 + `StoreExecutionScope` 6 维校验 |
| **激活语料与环境变量** | 归属 `V13_SLUGS` 执行链；生产须配齐脱敏合成 VOC 评论语料与 LLM 凭据（`SAGE_STORE_SENTIMENT_LLM_API_KEY` / `_BASE_URL` / `_MODEL`、`SAGE_STORE_SENTIMENT_REVIEWS_JSONL`），缺配将阻断 `engine_ready` 降级 `degraded_sample_only` |
| **定价、签名与五门证据** | 已签正式价 **200 Credits**（Wave E 切 `PRICES['voc-opportunity-insight']=(200, False)`）→ 注入 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM`/`_FILE` → `gate_1` 契约与定价 / `gate_2` 零 `BOS / SRC-015` 净室 / `gate_3` 机会点路线图+原话 CSV 合成夹具 / `gate_4` 成本配额申诉 / `gate_5` `D04-05` 零内部码 → 3-staff（职音/李梁/周健）`publish` |

- **逐门核验动作（`ST-007`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D04-06`、`engine_interface_version=mcp-voc-insight-v1`、`PRICES['voc-opportunity-insight'][1] is False` 且单位 Credits 满足 `UD-29`（`<= ¥0.025/Credit`）。
  2. `gate_2_clean_room_provenance`：核验 `D-M2-07` `T02` 授权闭合、零 `BOS / SRC-015` 残留与 `.sagepack` 清单 SHA-256 及 Ed25519 `key_id` 签名（零带内公钥）。
  3. `gate_3_d64_synthetic_fixture`：以合成评论 JSONL 跑穿机会点路线图 Markdown + 原话证据 CSV 双产物，核验缺输入返 `INDETERMINATE_MISSING_INPUT`。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验单次 Credits 预算上限、申诉入口与卖家投影 24 条 `D04-05` 规则 `0` 命中。

### 2.2 施工卡 #2：`ST-006` `user-sentiment-analysis`（MVP-P0 · 首链必选）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-002` · `capability_id=D02-01` · `seat_ids=[AGT-006]`（听澜）· `duty_slot_ids=[SKILL-AGT-006-01, SKILL-AGT-006-03]` · `asset_version=1.3.0` · `first_chain_use=required` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-sentiment-v1')` · `channels=('amazon', 'shopify', 'tiktok_shop')` · `clause_prefix='VOC-SENT'` · `deps_all=(skill:review-topic-clustering, tool_service:public-review-collector-service)` · `deps_one=(web-direct-upload-channel, store-remote-mcp-gateway)` · `deps_opt=(voc-evidence-workbench)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L341 现记 `soul_capability_ids=('D04-02', 'D01-05')` → **Wave E 校准为 `('D02-01',)`**；关联工作包 `WP-ST-006` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-04`（`zjgulai/Sanbao` #30 信号入站工作流）+ `D-M2-06`（`zjgulai/mas_router_method` #20 双通道真伪预检）；L0 候选：`paper_to_skills` `wf-c`（客服分诊 YAML）+ `mas/customer_ops`（stub）。须经 `M0→M1→M2` 净室剥离群消息/PII 与非合成 ASIN |
| **激活语料与环境变量** | `Sage-2.0:backend/settings.py` L264–L281：`SAGE_STORE_SENTIMENT_ENGINE_URL` + `SAGE_STORE_SENTIMENT_ENGINE_KEY`（或直连 LLM 轨 `SAGE_STORE_SENTIMENT_LLM_API_KEY` + `SAGE_STORE_SENTIMENT_LLM_BASE_URL` + `SAGE_STORE_SENTIMENT_LLM_MODEL` + `SAGE_STORE_SENTIMENT_REVIEWS_JSONL`），目标主机须入 `SAGE_STORE_EGRESS_HOSTS` 白名单 |
| **定价、签名与五门证据** | 已签正式价 **200 Credits**（Wave E 切 `PRICES['user-sentiment-analysis']=(200, False)`）→ 注入官方 Ed25519 `.sagepack` 私钥 → 通过 `gate_3_d64_synthetic_fixture` 90 天合成评论三件套盲测 + `gate_5_d04_05_seller_redaction` 零泄漏后由 3 名互异 `is_staff`（职音/李梁/周健）执行 `publish` 并落盘 `0002` `published` |

- **逐门核验动作（`ST-006`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D02-01`、`engine_interface_version=mcp-sentiment-v1`、`PRICES['user-sentiment-analysis'][1] is False` 与 `STORE_SENTIMENT_CONCURRENT_JOBS=3` 并发护栏。
  2. `gate_2_clean_room_provenance`：核验 `D-M2-04` / `D-M2-06` `D-63` 许可三查与群消息/PII 剥离完成，不挂载 `mas/customer_ops` stub。
  3. `gate_3_d64_synthetic_fixture`：使用脱敏 90 天合成评论 JSONL 实跑主题编码与情绪分层三件套，核验 `StoreExecutionScope` 6 维签名摘要与 `operating_scope_sha256`。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验超时自动退款与 `D04-05` 24 规则零内部标识泄漏。

### 2.3 施工卡 #3：`ST-003` `data-collect`（MVP-P0 · 首链必选）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-003` · `capability_id=D06-11` · `seat_ids=[AGT-006]`（听澜）· `duty_slot_ids=[SKILL-AGT-006-03]` · `asset_version=1.3.0` · `first_chain_use=required` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-data-collect-v1')` · `channels=('amazon', 'tiktok_shop', 'instagram', 'reddit', 'youtube')` · `fixture_ref='SYN0000103'` · `clause_prefix='PUB-DATA'` · `deps_all=(tool_service:public-review-collector-service)` · `deps_one=(store-remote-mcp-gateway, web-direct-upload-channel)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L288 现记 `soul_capability_ids=('D04-03', 'D07-02')` → **Wave E 校准为 `('D06-11',)`**；关联工作包 `WP-ST-003` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-06`（`zjgulai/mas_router_method` #20 双通道入站）+ `D-M2-03`（`zjgulai/Sanbao` #21 桌面只读连接器，为 `CB-FC-008` 后续补注册打底）；L0 候选：`paper_to_skills` `wf-e` + `mas/review_monitor`。严禁未授权私有站爬取，仅允许公开源只读抓取与合成夹具 |
| **激活语料与环境变量** | `Sage-2.0:backend/settings.py` L286–L288：注入 `SAGE_STORE_V13_DATA_COLLECT_JSONL`（兼容 `STORE_V13_DATA_COLLECT_JSONL`）指向 `SYN0000103` 脱敏合成采集样本 JSONL，并与已就绪 `CB-FC-007` `web-direct-upload-channel@1.1.0` 完成只读联调 |
| **定价、签名与五门证据** | 已签正式价 **20 Credits**（由占位 `1` 上调，Wave E 切 `PRICES['data-collect']=(20, False)`）→ 注入官方 Ed25519 `.sagepack` 私钥 → 核验采集时间戳/原文出处溯源、零真实 ASIN、去重幂等键与 `K1` 来源等级后走 `/internal/store-official/` 三权五门（职音/李梁/周健）`publish` |

- **逐门核验动作（`ST-003`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D06-11`、`engine_interface_version=mcp-data-collect-v1`、`PRICES['data-collect'][1] is False` 与 24h `Idempotency-Key` 幂等窗。
  2. `gate_2_clean_room_provenance`：核验 `D-M2-06` / `D-M2-03` 公开源只读声明，阻断任何私有后台抓取或写型 API。
  3. `gate_3_d64_synthetic_fixture`：以 `SYN0000103` 合成样本集验证时间戳、原文出处字段闭包与重复采集去重一致性。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验按条计费配额上限与 `RULE-REAL-ASIN-LITERAL` 零命中。

### 2.4 施工卡 #4：`ST-008` `voc-nps-estimation`（MVP-P1 · 首链辅助）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-004` · `capability_id=D04-06` · `seat_ids=[AGT-006]`（听澜）· `duty_slot_ids=[SKILL-AGT-006-02]` · `asset_version=1.3.0` · `first_chain_use=supporting` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-v1')` · `channels=('amazon', 'shopify', 'tiktok_shop')` · `fixture_ref='SYN0000103'` · `clause_prefix='VOC-NPS'` · `deps_all=(skill:proxy-nps-confidence)` · `deps_one=(web-direct-upload-channel, store-remote-mcp-gateway)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L379 现记 `soul_capability_ids=('D04-02', 'D01-05')` → **Wave E 校准为 `('D04-06',)`**；关联工作包 `WP-ST-008` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-07`（`voc-workbench` `voc.get_nps_report` 只读接口）；L0 候选：`paper_to_skills` `wf-e` / `wf-w`（退货根因修复）及 NPS 置信区间统计卡（`M0`）。必须将代理 NPS 置信区间与推荐/贬损归因锁定于确定性 Python 算法，严禁 LLM 裸算 |
| **激活语料与环境变量** | 复用 `V13_SLUGS` 语料与 `SYN0000103` 合成评论集（`SAGE_STORE_SENTIMENT_REVIEWS_JSONL` / `SAGE_STORE_V13_DATA_COLLECT_JSONL`）；样本量不足或星级字段缺失时必须 fail-closed 返回 `INDETERMINATE_MISSING_INPUT` |
| **定价、签名与五门证据** | 已签正式价 **150 Credits**（Wave E 切 `PRICES['voc-nps-estimation']=(150, False)`）→ 注入官方 Ed25519 `.sagepack` 私钥 → 通过合成置信区间上下界回归测试、`D04-05` 零内部标识扫描与配额成本校核后经 `/internal/store-official/` 三权五门（职音/李梁/周健）`publish` |

- **逐门核验动作（`ST-008`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D04-06`、`engine_interface_version=mcp-v1`、`PRICES['voc-nps-estimation'][1] is False` 与 `first_chain_use=supporting` 标注。
  2. `gate_2_clean_room_provenance`：核验 `skill:proxy-nps-confidence` 确定性统计实现（无 LLM 算术心算）与 `D-M2-07` 只读接口映射。
  3. `gate_3_d64_synthetic_fixture`：在 `SYN0000103` 合成样本与空样本负例上分别验证置信区间精度及 `INDETERMINATE_MISSING_INPUT` 弃权返回。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验周期测算配额计数与卖家侧输出零内部域/工作包码。

### 2.5 施工卡 #5：`ST-001` `content-review`（MVP-P1 · 首链改版护栏）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-005` · `capability_id=D04-09` · `seat_ids=[AGT-030]`（叙事）· `duty_slot_ids=[SKILL-AGT-030-01, SKILL-AGT-030-02, SKILL-AGT-030-03]` · `asset_version=1.3.0` · `first_chain_use=supporting` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-review-v1')` · `channels=('amazon', 'shopify', 'tiktok_shop')` · `benchmarks=_CONTENT_REVIEW_BENCHMARKS` · `deps_all=(knowledge_base:platform-general-compliance-pack, workbench:creative-compliance-workbench)` · `deps_one=(web-direct-upload-channel, store-remote-mcp-gateway)` · `deps_opt=(category-rubric-maternity-baby)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L256 现记 `soul_capability_ids=('D04-06', 'D04-07')` → **Wave E 校准为 `('D04-09',)`**；关联工作包 `WP-ST-001` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-02`（`lightweight_ontology` 卖家脱敏与规则扩展校验）+ 已就绪 `CB-V2-002`（`platform-general-compliance-pack@1.2.0`）；L0 候选：`paper_to_skills` `wf-g`（Listing 内容优化 YAML）+ `wf-r`（Amazon SEO，须先洗 21 张卡 ASIN）。强绑定 Listing 合规确定性核验器，不直改线上商品详情 |
| **激活语料与环境变量** | `Sage-2.0:backend/settings.py` L257–L262：注入 `SAGE_STORE_REVIEW_MCP_URL` + `SAGE_STORE_REVIEW_KEY`（`key_id.secret` 格式，任一为空则执行失败并自动退款；并发上限 5、日单户 200 图 / 站点 500 图），并确认目标域名在 `SAGE_STORE_EGRESS_HOSTS` 白名单内 |
| **定价、签名与五门证据** | 已签正式价 **10 Credits**（Wave E 切 `PRICES['content-review']=(10, False)`）→ 注入官方 Ed25519 `.sagepack` 私钥 → 跑通 `_CONTENT_REVIEW_BENCHMARKS` 单图多条款基准夹具、`gate_4` 申诉留痕（30 天自动清理 `store_cleanup`）与 `D04-05` 脱敏扫雷后三权五门（职音/李梁/周健）`publish` |

- **逐门核验动作（`ST-001`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D04-09`、`engine_interface_version=mcp-review-v1`、`PRICES['content-review'][1] is False` 及 `CB-V2-002`（`runnable`）依赖版本对齐。
  2. `gate_2_clean_room_provenance`：核验 `D-M2-02` `T01` 脱敏放行与 `paper_to_skills` 21 张卡 ASIN 清洗状态，严禁未清洗 SEO 语料混入。
  3. `gate_3_d64_synthetic_fixture`：跑通 `_CONTENT_REVIEW_BENCHMARKS` 合规/违规正反图文集，验证 MCP 服务凭据缺省时 fail-closed 自动退款。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验单户日 200 图 / 站点日 500 图硬限、申诉图 30 天清理策略与 `D04-05` 零泄漏。

### 2.6 施工卡 #6：`ST-004` `ad-diagnosis`（MVP-P1 · 首链辅助）

| 施工维度 | 权威锁值与实测锚点 |
| :--- | :--- |
| **Soul 权威绑定** | `binding_id=CB-FC-006` · `capability_id=D04-12` · `seat_ids=[AGT-023]`（自航）· `duty_slot_ids=[SKILL-AGT-023-01, SKILL-AGT-023-03]` · `asset_version=1.3.0` · `first_chain_use=supporting` |
| **接口、渠道与依赖** | `versions=('1.2.0', '1.3.0', 'mcp-ad-diagnosis-v1')` · `channels=('meta_ads', 'tiktok_ads', 'google_ads')` · `fixture_ref='SYN0000102'` · `clause_prefix='AD-DIAG'` · `deps_all=(knowledge_base:ad-diagnosis-methodology-pack)` · `deps_one=(web-direct-upload-channel, store-remote-mcp-gateway)` |
| **Store 漂移校准** | `Sage-2.0:backend/store_v2_registry.py` L305 现记 `soul_capability_ids=('D04-04', 'D01-03')` → **Wave E 校准为 `('D04-12',)`**；关联工作包 `WP-ST-004` |
| **上游 L1/L0 配对边界** | L1 候选：`D-M2-01`（`lightweight_ontology` fail-closed 契约核）+ 已就绪 `CB-V2-003`（`ad-diagnosis-methodology-pack@1.1.0`）；L0 候选：`paper_to_skills` `wf-b` / `wf-o` / `wf-j` / `wf-ad` + `mas/ad_campaign` / `ad_budget_increase` / `promotion_launch`（stub）。**必须彻底移除 `orchestrator.py` 硬编码金额阈值写动作**，锁死 `read_only` 诊断清单并强绑毛利/保本 ROAS 确定性核算器 |
| **激活语料与环境变量** | `Sage-2.0:backend/settings.py` L282–L284：注入 `SAGE_STORE_V13_AD_REPORTS_JSONL`（兼容 `STORE_V13_AD_REPORTS_JSONL`）指向 `SYN0000102` 合成广告报表 JSONL；严格限制通道枚举为 `meta_ads` / `tiktok_ads` / `google_ads` |
| **定价、签名与五门证据** | 已签正式价 **200 Credits**（Wave E 切 `PRICES['ad-diagnosis']=(200, False)`）→ 注入官方 Ed25519 `.sagepack` 私钥 → 校验 ROAS/CPA 确定性核算（禁 LLM 裸算）、`StoreExecutionScope` 6 维合法性（禁 `EU` / `GLOBAL` / `account_label`）及 `D04-05` 脱敏零命中后走 `/internal/store-official/` 三权五门（职音/李梁/周健）`publish` |

- **逐门核验动作（`ST-004`）**：
  1. `gate_1_contract_and_pricing`：核验 `capability_id=D04-12`、`engine_interface_version=mcp-ad-diagnosis-v1`、`PRICES['ad-diagnosis'][1] is False` 与 `CB-V2-003`（`runnable`）依赖版本对齐。
  2. `gate_2_clean_room_provenance`：确认彻底剥离 `mas/ad_budget_increase` 预算写动作与硬编码金额阈值，仅输出只读诊断调优建议表。
  3. `gate_3_d64_synthetic_fixture`：以 `SYN0000102` 合成广告报表 JSONL 核验毛利/保本 ROAS 与 CPA 确定性核算器输出精度（零浮点心算漂移）。
  4. `gate_4_cost_quota_and_appeal` & `gate_5_d04_05_seller_redaction`：核验报表行配额校验与输出零真实广告账户 ID / 内部路由标识。

### 2.7 六条工作流共用三权激活与秒级熔断 SOP

1. **前置预检**：在 `Sage-2.0` 运维侧核对 `SAGE_STORE_SUPPLY_ACTIVATION_ENABLED=1`、`STORE_WORKFLOW_LIVE_CHARGE_ENABLED is False`、对应工作流线上 env 与 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM`（或 `_FILE`）均已就位（仅检查存在性与非空，绝不打印明文密钥）。
2. **三权五门终裁**：待 Wave E 切流前在生产开通 3 名已签认互异 `is_staff` 账号（`submitted_by`: 职音 `zhi-yin` / `verified_by`: 李梁 `li-liang` / `decided_by`: 周健 `zhou-jian`）后，在 `/internal/store-official/` 依次执行 `POST /api/store/internal/official/reviews`（提报）→ `/verify`（复核）→ `/decide`（`verdict='publish'` 终裁），确保 5 道硬门全部 `passed=True, status='passed'`。
3. **干跑与正式切态**：先以 `confirm=False` 调用 `execute_supply_state_transition(slug, 'listed', ...)` 验证 `dry_run=True` 与 `review_number` 匹配，再以 `confirm=True` 原子切态并落盘 `StoreWorkflowAudit`、`CapabilityCandidateRecord(published)` 与 `AuditEvent('store.supply_activated')`。
4. **秒级应急熔断**：任一线上异常立即调用 `execute_supply_state_transition(slug, 'preparing', confirm=True)`，该路径豁免评审校验与激活开关，秒级回退 `preparing` 并追加 `admission_state='withdrawn'` 与 `AuditEvent('store.supply_emergency_rollback')`。

---

## §3 上游 L1（`repos-for-sageos`）与 L0（`paper_to_skills`）跨仓整改派工单

<a id="upstream-remediation-workorders"></a>

> **执行边界**：本节整改派工由 `repos-for-sageos` 与 `paper_to_skills` 主责在各自仓库内施工；本档案仅登记仓前缀路径、规则 ID、行号区间与退出判据，**零敏感原值抄录**。整改完成后可使用本仓 `scripts/check_supply_pack_readiness.py` 对目标仓做只读复扫确认归零。

### 3.1 `repos-for-sageos` 与 `paper_to_skills` `D04-05` / PII 脱敏清零派工表

| 派工单号 | 目标仓库与相对文件（状态 / 行数） | 命中规则 ID 与精确行号区间（零原值） | 整改动作与完成验收标准 |
| :--- | :--- | :--- | :--- |
| **WO-SAN-01**（P0） | `repos-for-sageos:docs/knowledge/sage-ecosystem-repo-contribution-map-stable.md`（tracked, 4,252 行） | `RULE-REAL-ASIN-LITERAL`（L1435, L3784, L3807, L4101）；`EXTRA-PUBLIC-IPV4`（L2061, L3015, L3027, L4076, L4172, L4180）；`EXTRA-PRIVKEY-SSH`（L2826, L3015, L3298）；`EXTRA-LOCAL-ABS-PATH`（20 行，L875..L4151）；`EXTRA-BRAND-CUSTOMER`（189 行）；`RULE-CLEANROOM-RED-SOURCE`（仅命中 `BOS` 123 行，无 `SRC-015` 对应四字原名） | 公网可见仓优先清洗：全部真实 IPv4 替为 `<PROD_HOST>`、SSH 私钥文件引用替为 `<SSH_KEY_REF>`、非合成 ASIN 替为 `SYN0000xxx`、本机绝对路径替为逻辑仓相对路径、客户品牌名替为脱敏代号；复扫高危类归 `0` |
| **WO-SAN-02**（P0） | `repos-for-sageos:docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.json`（tracked, 5,258 行） | `EXTRA-LOCAL-ABS-PATH`（L5236, L5243, L5251）；`EXTRA-EMAIL-PII`（L4296, L5152）；`EXTRA-BRAND-CUSTOMER`（30 行）；`RULE-CLEANROOM-RED-SOURCE`（`BOS` 4 行） | 剔除家目录绝对路径与真实邮箱 PII 字段；同步按 `T10` 重算 2026-12-25 133 仓实盘基线（登记 7 仓 404、4 仓公转私、2 新增公开 MIT 仓），重新计算 SHA-256 并回写 `baseline-catalog-stable.md` L15 |
| **WO-SAN-03**（P1） | `repos-for-sageos:docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.md`（tracked, 106 行） | `EXTRA-LOCAL-ABS-PATH`（L83–L85）；`EXTRA-BRAND-CUSTOMER`（L36）；`RULE-CLEANROOM-RED-SOURCE`（`BOS` L75） | 将 L83–L85 本机绝对路径改写为仓内相对路径，并随 `WO-SAN-02` 刷新 JSON SHA-256 锁定值 |
| **WO-SAN-04**（P1） | `repos-for-sageos:docs/knowledge/sage-ecosystem-workspace-inventory-2026-12-25-stable.md`（tracked, 247 行） | `EXTRA-LOCAL-ABS-PATH`（L15, L216）；`EXTRA-BRAND-CUSTOMER`（L111, L153）；`RULE-CLEANROOM-RED-SOURCE`（`BOS` 2 行） | 替换 L15、L216 本机绝对路径为逻辑仓名，保留 18/18 文件盘点结论与净室禁抽边界 |
| **WO-SAN-05**（P1） | `repos-for-sageos:docs/github-readme-program-execution-ledger.md`（**untracked**, 91 行） | `EXTRA-LOCAL-ABS-PATH`（L3, L16, L50）；`EXTRA-BRAND-CUSTOMER`（L81） | **严禁原样提交至公开仓**；入库前清零 L3/L16/L50 绝对路径与客户品牌名 |
| **WO-SAN-06**（P1） | `paper_to_skills:paper2skills-vault/<domain>/Skill-*.md`（1,726 张卡） | **21 张 `Skill-*.md` 卡命中 `RULE-REAL-ASIN-LITERAL`**；另 719 卡缺 `expert_seats`，全量缺 `license`/`permission_ceiling`/`applicable_scopes`/`required_calculators` | 21 张卡全部替换为合成占位码（`SYN0000xxx`）；同步刷新 `paper_to_skills:README.md` 统计口径（1,726 卡 / 25 域 / 12,718 边 / 117 代码目录） |

### 3.2 4 份净室规格串行复验派工单（强制顺序 `04 → 02 → 01 → 03`）

四份基于 `zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016` 的净室规格目前均停留在 M1 草案（0 次 Sage 侧合成夹具实跑、0 次独立签认），且原源锁 `ontokit-cleanroom-source-lock.json` 在 `repos-for-sageos` 与 `Sage-Native-soul` 两仓均不存在。必须严格按 **`04 → 02 → 01 → 03`** 串行复验，禁止逆序或跳步：

| 串行次序 | 净室规格标识（L1 仓） | 覆盖能力 ID | 核心缺口与必须补齐的硬工件 | 过门退出判据（缺一不可） |
| :---: | :--- | :--- | :--- | :--- |
| **1st** | `repos-for-sageos:cleanroom-04-sop-release-train` | `D06-04 / D08-10 / D05-06 / D04-03` | 重建 `ontokit-cleanroom-source-lock.json` 并补纳入遗漏取件文件 **`lightweight-ontology-sop-v4.md`** 与 **`sage-native-soul-integration-adr.md`**；补齐 `D-78` 7 字段 | 源锁 SHA-256 100% 闭合；S0–S6、三权分离、四步锁步发版与回滚映射经独立验收人书面签认 |
| **2nd** | `repos-for-sageos:cleanroom-02-failclosed-contract-runtime` | `D08-03 / D08-07 / D09-10 / D06-01 / D06-07` | 冻结 `VerdictContract` 三分支与 [sage-error-codes-v1.json](../contracts/registries/sage-error-codes-v1.json) 错误码映射；绑定 `engine_interface_version` 与 `formula_version`；补 `D-78` 7 字段与 Sage 侧正反夹具 | 错误码与 `formula_version` 零漂移；Sage 侧合成夹具正反例全绿且缺输入返 `INDETERMINATE_MISSING_INPUT` |
| **3rd** | `repos-for-sageos:cleanroom-01-zero-shared-checker` | `D07-01 / D07-03 / D07-04 / D10-07 / D09-10` | **严格执行 `INV-08` 构造期制作与独立验收人拆分**（禁与 02 同主体构造）；源锁补纳入遗漏文件 **`contracts.py`** 与 **`test_zero_shared_logic.py`**；补齐「冲突主题错配」「crosswalk note 丢失」2 类变异夹具（由 4/6 升至 **6/6**） | `INV-08` 两人互斥签署；6/6 变异夹具 100% 截获；`ontokit-cleanroom-source-lock.json` 校验 `rc=0` |
| **4th** | `repos-for-sageos:cleanroom-03-seller-sanitization` | `D04-05 / D08-10 / D07-08 / D05-06` | 将 `StoreGate4Proof` 6 字段（`review_surface` / `three_power_separation` / `gate_name` / `zero_shared_kernel_verified` / `mutation_capture_ratio` / `bundle_sha256`）与现有 `0002` 评审模型及 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 对齐 | 消除不可机读伪门禁；跨端卖家投影全量实跑 `0` 内部标识泄漏；独立验收人签认闭环 |

- **`D-78` 净室七字段与源锁重建核对项**：4 份规格均须逐件落盘 `source_repo` / `source_commit` / `license_spdx` / `cleanroom_rewrite_boundary` / `author_id` / `independent_verifier_id` / `conflict_of_interest_declaration` 七字段，并使重建后的 `ontokit-cleanroom-source-lock.json` 完整覆盖 4 个曾遗漏文件（`lightweight-ontology-sop-v4.md`、`sage-native-soul-integration-adr.md`、`contracts.py`、`test_zero_shared_logic.py`）与原有取件集。

| 重建核对项 | 当前缺口实态 | 整改闭环要求 |
| :--- | :--- | :--- |
| **`ontokit-cleanroom-source-lock.json` 文件存在性** | 在 `repos-for-sageos` 与 `Sage-Native-soul` 两仓均缺失 | 重新生成并随源仓提交锁定，逐文件写入精确 SHA-256 与上游 commit `92a42930cf6096f174d995d59406771aef39e016` |
| **4 个遗漏取件文件补录** | `cleanroom-04` 漏锁 2 篇文档、`cleanroom-01` 漏锁 2 个 Python 文件 | 将 `lightweight-ontology-sop-v4.md`、`sage-native-soul-integration-adr.md`、`contracts.py`、`test_zero_shared_logic.py` 全部纳入源锁清单 |
| **`INV-08` 制作/验收独立性** | `cleanroom-01` 与 `cleanroom-02` 同主体构建违背独立性 | 强制构造期拆分为互异 `author_id != independent_verifier_id`，留存两人独立冲突声明 |
| **6/6 变异夹具齐备率** | 现仅 4/6 类，缺「冲突主题错配」「crosswalk note 丢失」 | 补齐缺失 2 类变异夹具并实跑达到 `6/6` 100% 截获，禁止在 4/6 状态下援引 6/6 覆盖 |
| **Gate 7 跨仓影子回放** | 四件此前均跳过（`not_run`） | 完成 `04 → 02 → 01 → 03` 串行复验后在合成夹具上补跑并留存 `acceptance-ledger.v1` 实测记录 |

### 3.3 MVP 优先候选包 `M1→M2` 最小剥离与准入清单（6 优先包 + `T01`–`T03` 拍板）

`repos-for-sageos` 10 个 CONDITIONAL 候选包中，以下 **6 个优先包**直接服务月底 MVP 6 条 `RUNNABLE` 工作流与平台契约底座；其余 4 包（`D-M2-05` 评测套件、`D-M2-08` `Flowise` 受 `T04` 74 个 Commercial License enterprise 文件与非默认分支 pin 阻塞、`D-M2-09` `plugin_hub` 缺具名源码锚点且受 `T03` `D02-03` 阻塞、`D-M2-10` 受 `T03` `D08-05/06` 主源裁定阻塞）明确列为 Wave 2 推进，不阻断本月 MVP 封版：

| 优先级 | 包 ID（资产类型） | 源仓与对接落点 | 必清 Owner 拍板（`T01`–`T03`） | 最小 `M1→M2` 剥离与准入清单 |
| :---: | :--- | :--- | :--- | :--- |
| **P0-1** | `D-M2-07`（`workbench`） | `lillian-maker/voc-workbench` → `CB-V2-004`（`voc-evidence-workbench`）+ `ST-007/008` | **T02**：书面确认 MIT 授予主体 + vendor 五源 SHA 追认（含无 LICENSE 上游打标字典 `D-78` 净室重写决策）+ Apache 派生模块 SPDX/NOTICE | 仅暴露 `backend/api/server.py` 9 项只读 `VOC_CAPABILITIES`，严禁写入 `create_action`；剥离私有数据集硬编码；补 `desktop-wb-v1` + `D04-05` 零命中 + 合成夹具实跑 |
| **P0-2** | `D-M2-04`（`workflow`） | `zjgulai/Sanbao`（#30）→ `CB-FC-002`（`ST-006 user-sentiment-analysis`, `D02-01`） | 需 `D-63` 许可三查与源 commit 冻结（无 T01–T03 阻塞） | 按 `CB-FC-002`（`D02-01`）输入输出形状适配；补 `StoreExecutionScope` 6 维与 `Idempotency-Key`；严禁未过五门宣称已接入 |
| **P0-3** | `D-M2-06`（`tool_service`） | `zjgulai/mas_router_method`（#20）→ `ST-003` / `ST-006` 信号双通道入站预检 | 需 `D-63` 许可三查；`D02-03` 归并主源边界待 **T03** 确认 | 剥离内部群消息与 PII 字段；封装受控只读端点与超时对账语义；补 `D02-01/02` 合成异常夹具 |
| **P0-4** | `D-M2-03`（`tool_service`） | `zjgulai/Sanbao`（#21）→ 桌面只读连接器（助力 `CB-FC-008` 后续转正） | 配合 `D08-11` 分歧收口（确认 `CB-FC-007` 主上传、`CB-FC-008` 独立只读注册） | 完成 `D-63` 许可三查；强制 `permission_tier: "read_only"` 封顶，硬拦截任何写型 Admin GraphQL；补 `slug`/`AccessPlan` 适配 |
| **P0-5** | `D-M2-02`（`extension_package`） | `zjgulai/lightweight_ontology`（#22）→ 卖家脱敏门禁与 `0002` 供给校验（`ST-001`） | **T01**：Owner 签署 `lightweight_ontology` 47 行私有 diff / 42 内部路径 / 客户真值脱敏放行单 | 随 `cleanroom-03` 补齐 `StoreGate4Proof` 与 `0002` 注册体；完成 `D-78` 七字段与零 `BOS / SRC-015` 扫描 |
| **P0-6** | `D-M2-01`（`tool_service`） | `zjgulai/lightweight_ontology`（#3）→ 平台 fail-closed 契约门与零共享复核核 | **T01**（同上）+ **T03**（确认 `D07-04` 条件主源与 `D-78` 签认闭环） | 随 `cleanroom-04 → 02 → 01` 补 `engine_interface_version`、`Idempotency-Key`、`X-Billing-Account` fail-closed 与 6/6 变异夹具 |

### 3.4 Owner 拍板分流：已签认项（2026-12-25）vs Wave E 切流前与 Wave 2+ 遗留项

- **已于 `2026-12-25` 完成创始人正式签认（见 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)）**：① `S-Q4` 三权实名分派（`submitted_by`: 职音 `zhi-yin` / `verified_by`: 李梁 `li-liang` / `decided_by`: 周健 `zhou-jian`，Store 接口主责与 `P-15` 实名归属同步定案）；② 6 条 `RUNNABLE` 工作流正式 Credits 定价（`ST-007: 200` / `ST-006: 200` / `ST-003: 20` [由占位 `1` 上调] / `ST-008: 150` / `ST-001: 10` / `ST-004: 200`；`ST-002`/`ST-005` 维持 `preparing` + 占位价锁归 Wave 2+）；③ `T01–T04` 全部四项专项决策与 4 项主源冲突裁定（含 `D08-11` `CB-FC-007` 主上传 / `CB-FC-008` 独立只读注册、`D08-05`/`D08-06`/`D02-03`/`D07-04` 归口）。
- **Wave E 切流前唯一人工操作门**：在生产环境为已签认的 3 名三权实名角色（`zhi-yin` / `li-liang` / `zhou-jian`）开通互异 `is_staff` 账号（`PENDING_PRE_CUTOVER_PROVISIONING`），在此之前 [raci-roster.yaml](../governance/raci-roster.yaml) 诚实维持 `blocked_on_human_input=true`。
- **Wave 2+ 延后事项（不阻塞月底发版）**：`ST-002`/`ST-005` 执行器补齐与占位价解除、`D06-09`（RAG 治理签认）与 `D09-08`（税率/关税 `K0–K2` 官方真源锚定）。

---

## §4 下游 L3（`Sage-2.0`）Wave E 锁步联调补丁清单

<a id="store-wave-e-patch-list"></a>

> **执行边界**：本节全部 4 组补丁归属下游 `Sage-2.0` 仓库专属修复分支执行，严禁操作 `origin` 或未过全量门禁直推生产；所有行号与符号名均于 2026-12-25 对照 `Sage-2.0` 磁盘源码逐行核实。

### 4.1 `Sage-2.0:README.md` 6 处 `Epoch 1.4` 契约口径同步补丁

`Sage-2.0:contracts-pin.json` 已实盘对齐 `Contract Epoch 1.4`（`soul_commit = c2233e45eb30f9ef6b41bb80fa38682ffac521c7`、`44/44 pinned`、`soul_pin_sha256 = ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`），但 `Sage-2.0:README.md` 仍有以下 6 处滞后于 `Epoch 1.3`，Wave E 须一次性同步：

| 精确行号 | 当前旧文本（实测 `Epoch 1.3` 滞后口径） | 目标新文本（对齐 `Epoch 1.4` 实盘真值） |
| :---: | :--- | :--- |
| **L3** | `...以及对齐 \`Sage-Native-soul\` Contract Epoch 1.3 的契约门禁。` | `...以及对齐 \`Sage-Native-soul\` Contract Epoch 1.4 的契约门禁。` |
| **L52** | `### 6. 契约对齐（Contract Epoch 1.3）` | `### 6. 契约对齐（Contract Epoch 1.4）` |
| **L54** | `...提交 \`049ea001141b409ede03a11242c32ca57ab09bc6\`（\`049ea001\`）的 Contract Epoch \`1.3\`，消费方为 \`Store\`，共 **36 份契约（36/36）**...` | 更新为 `c2233e45eb30f9ef6b41bb80fa38682ffac521c7`（`c2233e45`）、Contract Epoch `1.4`、**44 份契约（44/44 pinned）**，并补列下述 8 份 Epoch 1.4 新增契约 |
| **L55** | `...校验 \`contracts-pin.json\` 及全部 36 份契约哈希...` | `...校验 \`contracts-pin.json\` 及全部 44 份契约哈希...` |
| **L130** | `# 同时校验 Contract Epoch 1.3 的 36 份契约 pin（CI 下自动开启）` | `# 同时校验 Contract Epoch 1.4 的 44 份契约 pin（CI 下自动开启）` |
| **L161** | `\| \`contracts-pin.json\` \| Contract Epoch 1.3 契约 pin（\`Sage-Native-soul\` 36 份契约） \|` | `\| \`contracts-pin.json\` \| Contract Epoch 1.4 契约 pin（\`Sage-Native-soul\` 44 份契约） \|` |

- **L54 必须补列的 8 份 Epoch 1.4 新增契约**（均核自 `Sage-2.0:contracts-pin.json` L222–L275）：
  1. `docs/contracts/registries/sage-error-codes-v1.schema.json`（`schema`, `1.4`）
  2. `docs/contracts/registries/sage-mcp-tools-v1.json`（`registry`, `1.4`）
  3. `docs/contracts/schemas/sage-artifact-bundle-v1.schema.json`（`schema`, `1.4`）
  4. `docs/contracts/schemas/sage-capability-binding-v2.schema.json`（`schema`, `2.0`）
  5. `docs/contracts/schemas/sage-deeplink-uri-v1.schema.json`（`schema`, `1.4`）
  6. `docs/contracts/schemas/sage-desktop-update-feed-v1.schema.json`（`schema`, `1.4`）
  7. `docs/contracts/schemas/sage-ingress-routing-contract-v1.schema.json`（`schema`, `1.4`）
  8. `docs/contracts/schemas/sage-mcp-tools-v1.schema.json`（`schema`, `1.4`）

### 4.2 `Sage-2.0:backend/store_v2_registry.py` `soul_capability_ids` 逐行校准表

依据 Soul 唯一真源 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json)，逐行修正 6 条 `RUNNABLE` 工作流在 `ASSET_REGISTRY` `_trace(...)` 中的 `soul_capability_ids` 漂移（其余非首链项 `ST-002` L271 / `ST-005` L320 / `ST-009` L396 维持现状）：

| `_trace` 行号（条目起始） | Store 编号 / Canonical Slug | 当前 `store_v2_registry.py` 误标元组 | Soul 权威绑定 ID 与目标校准元组 | 同步影响测试与门禁 |
| :---: | :--- | :--- | :--- | :--- |
| **L256**（L238） | `ST-001` / `content-review` | `('D04-06', 'D04-07')` | `CB-FC-005` → **`('D04-09',)`** | 同步核对 `capability-trace-manifest.v1.json` 与 `store_v2_*_tests.py` |
| **L288**（L274） | `ST-003` / `data-collect` | `('D04-03', 'D07-02')` | `CB-FC-003` → **`('D06-11',)`** | 对齐 `AGT-006` `SKILL-AGT-006-03` 首链必选锚点 |
| **L305**（L291） | `ST-004` / `ad-diagnosis` | `('D04-04', 'D01-03')` | `CB-FC-006` → **`('D04-12',)`** | 对齐 `AGT-023` `SKILL-AGT-023-01, 03` 首链辅助锚点 |
| **L341**（L322） | `ST-006` / `user-sentiment-analysis` | `('D04-02', 'D01-05')` | `CB-FC-002` → **`('D02-01',)`** | 对齐 `AGT-006` `SKILL-AGT-006-01, 03` 首链必选锚点 |
| **L362**（L343） | `ST-007` / `voc-opportunity-insight` | `('D04-02', 'D01-01')` | `CB-FC-001` → **`('D04-06',)`** | 对齐 `AGT-006` `SKILL-AGT-006-02, 03` 首链必选锚点 |
| **L379**（L364） | `ST-008` / `voc-nps-estimation` | `('D04-02', 'D01-05')` | `CB-FC-004` → **`('D04-06',)`** | 对齐 `AGT-006` `SKILL-AGT-006-02` 首链辅助锚点 |

### 4.3 `Sage-2.0:backend/store_v2_supply_admission.py` 双开关解耦接线补丁与真值表

`assert_supply_activation_enabled()` 已在 `Sage-2.0:backend/store_v2_supply_admission.py` L67–L70 定义（检查 `settings.STORE_SUPPLY_ACTIVATION_ENABLED`，对应 `settings.py` L244 `SAGE_STORE_SUPPLY_ACTIVATION_ENABLED == '1'`），但在 `execute_supply_state_transition()`（L217）激活路径及 `store_internal_official.py` `review_decide()`（L649）中均尚未接入。Wave E 须将其接入激活主链，并保持以下状态机真值表严格 fail-closed：

| `STORE_SUPPLY_ACTIVATION_ENABLED` | `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` | 目标操作（`target_state` / `verdict`） | 预期结果与状态码/异常（必须由单测覆盖） |
| :---: | :---: | :--- | :--- |
| `False` | `False` | 激活（`listed`/`active`/`runnable`）或 `review_decide(verdict='publish')` | **硬拦截**：抛出 `OfficialReviewPublishRequiredError('STORE_SUPPLY_ACTIVATION_DISABLED')` / HTTP `409` |
| `True` | `True`（非法越界） | 任意激活操作 | **硬拦截**：`verify_published_review_gate()` L120 调用 `assert_workflow_live_charge_locked()` 拒止 |
| `True` | `False` | 激活且 `PRICES[slug][1]==False` + 3-staff 5-gate `publish` 完备 | **放行**：更新 `StoreWorkflow.status='listed'` 并追加 `0002` `CapabilityCandidateRecord(published)` |
| `False` 或 `True` | `False` | **应急回滚**（`target_state='preparing'`, `is_activating=False`） | **豁免秒级放行**：跳过激活开关与评审校验，立即回退 `preparing` 并追加 `admission_state='withdrawn'` |

### 4.4 `Sage-2.0:web-store` 4 处治理中心前端去 Mock 接线补丁

| 目标前端文件与行号（`Sage-2.0:web-store/src/`） | 当前实测静态 Mock / 协议故障 | 目标实网 API 与契约对齐 | Wave E 精确改造与单测断言 |
| :--- | :--- | :--- | :--- |
| `components/governance/AccessPlanView.tsx`（L7, L124–L126, L152–L158, L434–L496）+ `lib/store-governance-mappers.ts` + `stores/useGovernanceCenterStore.ts`（L122） | 候选目录、`?slug=` 校验与复用/新增 diff 全读静态 `SYNTHETIC_ACCESS_PLAN_CANDIDATES`（旧版 `v2.3.1/2.3.0/2.1.0`）；签发后未用 `issuedPlan.reuseDiff` 替换静态 diff；`mapAccessPlansList` 零调用；`buildDefaultOperatingScope()` 写死 `US/amazon/90d` | `GET /api/store/v1/catalog[/<slug>]`、`GET/POST /api/store/v1/access-plans`、`GET /api/store/v1/access-plans/<plan_code>`；对齐 [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) 与 [sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json) | ① 候选列表与 `?slug=` 改为动态拉取实网目录；② 签发成功直接渲染 `issuedPlan.reuseDiff`；③ 接入 `mapAccessPlansList` 渲染历史计划列表；④ 表单采集并校验 6 维 `StoreExecutionScope`（`brand/market/channel/product/period/campaign`，禁 `EU/GLOBAL/ASIN/account_label`），禁止吞错造假 |
| `components/governance/EntitlementsView.tsx`（L6–L7, L42, L49, L67–L68, L102–L177）+ `stores/useGovernanceCenterStore.ts`（L247–L268） | **硬协议故障**：L49 请求 `/api/store/v1/governance/entitlements?lang=${locale}`，后端 `store_v2_governance.py` L198 `_require_get_member` 设 `allowed_query=frozenset()` 必返 **`422 INVALID_REQUEST`**；且后端返回 4 段对象非 `items[]`，主体与配额退回 `SYNTHETIC_*` | `GET /api/store/v1/governance/entitlements`（去 query 参数）；对齐 [sage-commercial-catalog-purchase-2026-12.v1.json](../contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json) | ① 删除 L49 `?lang=${locale}` 消除 `422`；② 新增 4 段响应 mapper（`entity_verification` / `funding` / `quota_summary` / `trial_entitlements`）；③ 移除 `confirmActivateSelectedEntity` 纯本地变更假成功，缺实网写接口时显式只读展示 |
| `components/governance/OwnedView.tsx`（L7, L52–L77） | 拉取 `GET /api/store/v1/governance/owned?lang=${locale}` 后直接 `setRecords(res.items)`，后端 `snake_case`（`gates_7d` / `versions` / `name_zh`）与前端 `camelCase` `OwnedCapabilityRecord` 错配导致回落 `SYNTHETIC_OWNED_CAPABILITIES` | `GET /api/store/v1/governance/owned`；对齐 [sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json) 与 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) | 补齐 `mapOwnedCapabilitiesResponse`（`snake_case → camelCase` 严格映射：`gates_7d` / `versions` / `name_zh` / `slug`），无数据时展示空态而非静态样例；单测覆盖 7 维灯映射与中文零黑话禁词断言 |
| `components/governance/ExitImpactView.tsx`（L5, L73–L77）+ `stores/governanceVersionActions.ts`（L2, L72） | 虽已接 `exit/{preview,execute}` 与 `versions/switch`，但目标选择器与锁名称回退仍依赖 3 条静态 `SYNTHETIC_EXIT_RECORDS` 及 `SYNTHETIC_VERSION_RECORDS` | `GET /api/store/v1/governance/owned`、`GET /api/store/v1/governance/versions`、`POST .../exit/{preview,execute}`；对齐 [sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) | 目标选择器与版本元数据完全由实网 `owned` + `versions` 接口驱动，移除静态记录回退；单测断言 `#WO-*` 共享锁阻塞展示与 4xx/5xx 真实错误透出，单文件严守 `< 850` 行红线 |

#### 4.4.1 `web-store` 治理中心四视图协议映射核对表

| 视图模块 | 后端真实字段 / 响应结构 | 前端映射器与目标类型 | 必测负例与零假成功断言 |
| :--- | :--- | :--- | :--- |
| **`AccessPlanView`** | `GET /api/store/v1/catalog`、`POST /api/store/v1/access-plans`（含 `reuse_diff`）、`GET /api/store/v1/access-plans` | `mapAccessPlanDetail` + 激活 `mapAccessPlansList` + 6 维 `StoreExecutionScope` 构造器 | 传入 `market=['EU']` 或 `account_label` 前端+后端双重拒止；4xx/5xx 透出真实错误码，禁回落静态候选 |
| **`EntitlementsView`** | `GET /api/store/v1/governance/entitlements`（**零 query**），返回 `{entity_verification, funding, quota_summary, trial_entitlements}` | 新增 `mapEntitlementsOverview` 四段映射器，废除 `res.items` 假结构 | 断言请求 URL **不含 `?lang=`**（彻底消除 `422 INVALID_REQUEST`）；无写接口时按钮为显式只读状态 |
| **`OwnedView`** | `GET /api/store/v1/governance/owned`，返回 `items[]` 蛇形字段 `gates_7d` / `versions` / `name_zh` / `slug` | 新增 `mapOwnedCapabilitiesResponse`（`snake_case → camelCase`） | 后端返回空列表时渲染诚实空态，严禁回落 `SYNTHETIC_OWNED_CAPABILITIES`；卖家可见文本零技术枚举 |
| **`ExitImpactView`** | `GET /api/store/v1/governance/owned` + `/versions` + `POST .../exit/{preview,execute}` | 动态目标下拉由实网接口组装，版本列表移除 `SYNTHETIC_VERSION_RECORDS` | 命中 `#WO-*` 共享锁时明确阻断卸载并展示阻塞工单，禁止吞错推进 |

### 4.5 Wave E 联调验收与月底 72 小时锁步里程碑

| 里程碑阶段 | 主责角色 | 必过命令与可核验交付物 | 放行门禁 |
| :--- | :--- | :--- | :--- |
| **T+0h（签认已闭环 · 账号待开通）** | 创始人 + 运维 | `2026-12-25` 已完成 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)（`S-Q4` 实名周健/职音/李梁、`P-15`、6 流正式价 `200/200/20/150/10/200`、`T01–T04` 与 4 项主源冲突）；Wave E 切流前在生产开通 3 个互异 `is_staff` 账号 | 3 个生产 `is_staff` 账号就位后将 `blocked_on_human_input` 切为 `false`，`owners ∩ verifiers == ∅` |
| **T+24h（L1/L0 脱敏与 L3 补丁并行）** | `repos-for-sageos` / `paper_to_skills` / `Sage-2.0` 主责 | 完成 `WO-SAN-01`～`06` 公开仓清洗；完成 `Sage-2.0` `README.md` 6 处更新、`store_v2_registry.py` 6 行校准、`store_v2_supply_admission.py` 开关接线与 `web-store` 4 视图去 Mock | `SAGE_REQUIRE_CONTRACTS=1 SAGE_CONTRACTS_DIR=../Sage-Native-soul/docs/contracts ./scripts/gate.sh full` + `web-store` `typecheck/test/build/build:internal` 全绿 |
| **T+48h（三权五门与净室串行）** | Store 3-staff 评审组 + 独立验收人 | 注入 6 条工作流线上 env 与 `.sagepack` 官方私钥，先 `ST-007/006/003`（P0）后 `ST-008/001/004`（P1）走通 `/internal/store-official/` 三权五门 `publish`；净室按 `04 → 02 → 01 → 03` 推进并重锁 `ontokit-cleanroom-source-lock.json` | 6 条 `RUNNABLE` 落盘 `0002` `published`；`ST-002/005` 仍 `preparing`；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED is False` |
| **T+72h（三仓锁步终验）** | 独立验收人（李梁） | 由 `Sanbao` 经 `sage://store/access-plan`（[sage-deeplink-uri-v1.schema.json](../contracts/schemas/sage-deeplink-uri-v1.schema.json)）拉取官方公钥环验签 `.sagepack` 跑通 `VOC → Shopify`（CSV 过渡）合成闭环，结果写入 `acceptance-ledger.v1` | 三仓 `Epoch 1.4` `44/44 pinned`、宪法全门禁零红字、零带内公钥、外部 `WR-L2..L4` 仍关闭 |

### 4.6 Wave F 三仓锁步封版实测锚点
- 锁步基线：`repos-for-sageos@205ccc58fa409edda353855e0ea38e506816ccb2`、`Sanbao v0.3.2@36b60a2889b9b4c5d28890c7dd4c86cfb3c78867`、`Sage-2.0 v0.3.3@6dc3d92c44836c5c75df9eeb81b9df5602578ea1`（PG16 `22/22` 全绿、`worktreeClean=true`）。
- 生产与公开目录：公网 `/api/store/v1/catalog` 6 条 MVP 工作流正式价 `10/20/200/200/200/150` 与能力锚点上线就绪，生产 3 名互异受控 `is_staff` 账号已幂等就位，`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`。
- 治理边界：保留 [raci-roster.yaml](../governance/raci-roster.yaml) `blocked_on_human_input=true` 诚实阻断边界直至三位真人完成线上首单评审点击。
