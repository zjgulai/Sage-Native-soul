---
title: Sage Native AgenticOS｜SDP-01 面向 Sage-2.0 Store 与 Sanbao 能力激活与三态切流施工蓝图 v1
doc_type: integration
module: sage-native-soul
topic: sdp01-store-sanbao-activation-blueprint
status: stable
created: 2026-12-27
updated: 2027-01-02
owner: self
source: human+ai
---

# SDP-01 面向 Sage-2.0 Store 与 Sanbao 能力激活与三态切流施工蓝图 v1

> **正式施工蓝图与宪法边界声明（`Contract Epoch 1.5`）**：本蓝图归属 `Sage-Native-soul` 跨仓整合施工层，承接 [CONSTITUTION.md](../../CONSTITUTION.md)（`INV-01..12`）、[106 项标准术语](../../CONTEXT.md)、`D-01..D-88`（[D-87](../decisions/D-87-constitution-unification.md)、[D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)）、[SDP-01 鲜度感知双循环证据织网与数据底座工程规范 v1](../specs/sage-data-substrate-evidence-fabric-v1.md)、[月底发版 MVP 6+2 施工档案](./mvp-store-workflows-assembly-dossier-2026-12-25.md) 与 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)。配套 4 份 `SDP-01` Schema 已正式晋升至 [docs/contracts/schemas/](../contracts/README.md)（`$id` `urn:sage:contracts:data-substrate:*`、`contract_version: "1.5"`），[contracts-pin.json](../contracts/contracts-pin.json)（SHA-256 `f897a7b83ee279275502f85c11d2f8ed117f97071fe7e972c3ef71efd122ce1a`）升级为 **`Contract Epoch 1.5`（48 份受锁契约 / 26 份 Schema）**，既有 `[0..43]` 44 份 `Epoch 1.4` 受锁契约保持**零字节改动**；`Sage-2.0`（`Store`）锁步消费 `Epoch 1.5 (48/48)`，桌面端 `Sanbao` 按 `D-84` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集兼容过渡窗，维持 `SVC-01..SVC-08`、`M01..M13`、`3+50` 专家与 108 项能力基线零膨胀，严守 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 实扣隔离锁，且**绝不构成真钱实扣、外部写穿透或企业 `M3/M4` 已胜任的运行证据**。

---

## §1 控制面 `Sage-2.0` 受血适配器（`SDP01BridgeClient`）与三态无损切流状态机

<a id="sdp01-bridge-client-and-cutover"></a>

本节定义 `Sage-2.0` 控制面接入 `1F` 受控数据平面 `SDP-01` 的唯一受血客户端 **`SDP01BridgeClient`**、单域代理出站与双向鉴权防重放协议、接口超时与失败闭合约定，以及基于开关 `STORE_DATA_SUBSTRATE_MODE` 的三态无损切流状态机。全链路恪守「单一商业账本锁死 `Sage-2.0` PostgreSQL」「青铜不出湖、仅传黄金切片」「`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 零真钱实扣」三条底线。

### 1.1 出站代理收敛、双向鉴权与防重放协议

`Sage-2.0` 控制面进程严禁直连公网或绕开出站代理访问外部数据面；全部面向 `SDP-01` 的请求必须通过容器内统一出站代理收口至**单一数据面域名 `443` 端口白名单**，并在传输层施加「Bearer 凭据 + HMAC 报文签名 + 300s 时间戳防重放 + 24h 幂等键」四重硬鉴权：

```text
[Sage-2.0 控制面: SDP01BridgeClient]
  ├─ 出站通道收敛: HTTPS_PROXY=http://egress:3128 -> 单域 TLS 443 allowlist (SAGE_STORE_EGRESS_HOSTS)
  ├─ 身份认证头  : Authorization: Bearer dih_<key_id>.<secret>
  ├─ 防重放时间戳: X-Sage-Bridge-Timestamp: <unix_epoch_seconds> (abs(now - timestamp) <= 300s)
  ├─ 完整性签名头: X-Sage-Bridge-Signature: sha256=<hex>         (HMAC-SHA256 of f"{timestamp}.".encode("utf-8") + raw_body_bytes)
  ├─ 幂等受理键  : Idempotency-Key: <16..128 chars>              (24h window, 绑定 operating_scope_sha256)
  └─ 账务隔离头  : X-Billing-Account: <billing_account_uuid>     (与 tenant_id 物理分列, D-70)
```

| 安全控制维 | 协议头部 / 配置锚点 | 刚性校验规则与失败闭合动作 | 对应宪法与契约依据 |
| :--- | :--- | :--- | :--- |
| **单域 443 出站代理** | 出站代理 `egress:3128` + `SAGE_STORE_EGRESS_HOSTS` 白名单 | 仅放行已登记的单一 `SDP-01` 443 端口主机；非白名单域名、非 443 端口或明文直连请求在代理层即刻拒绝，杜绝 SSRF 与影子外联 | `INV-12` · [NFR 与合规规范](../specs/nfr-slo-compliance-v1.md) |
| **服务间 Bearer 凭据** | `Authorization: Bearer dih_<key_id>.<secret>` | 凭据前缀固定 `dih_` 并按 `key_id` 支持双活轮换；缺失或格式错误返回 `401`，凭据原文严禁写入日志、审计表或前端响应 | [桌面 Bearer 契约](../contracts/sage-desktop-bearer-v1.schema.json) |
| **HMAC 报文双向签名** | `X-Sage-Bridge-Signature: sha256=<hex>` + `X-Sage-Bridge-Timestamp: <unix_epoch_seconds>` | 跨仓标准规范签名载荷严格为 `f"{timestamp}.".encode("utf-8") + raw_body_bytes`（无请求体 `GET` 严格为 `f"{timestamp}."`），服务端以常量时间比对（constant-time verification）校验 HMAC-SHA256；验签失败立即丢弃并记安全审计事件 | `INV-03` · `D-68` |
| **300 秒防重放窗** | `X-Sage-Bridge-Timestamp: <unix_epoch_seconds>` | 服务端强制核验 `abs(now - timestamp) <= 300` 秒防重放窗；超窗报文直接拒收，且同 `(key_id, signature)` 在 300s 内防重复回放 | `INV-09` · 安全防重放边界 |
| **24 小时幂等锁** | `Idempotency-Key`（配 `idempotency_window_hours: 24`） | 同一 `(tenant_id, billing_account_id, idempotency_key)` 在 24h 内且 `operating_scope_sha256` 一致时复用原响应或原 `store_run_id`；键同而范围摘要异返回 `409 IDEMPOTENCY_CONFLICT` | [Resolve-or-Collect Schema](../contracts/schemas/sage-data-resolve-or-collect-v1.schema.json) |
| **账务主体双隔离** | `tenant_id` × `billing_account_id`（`X-Billing-Account`） | 治理租户与计费主体双 UUID 强制分列，缺 `X-Billing-Account` 返 `400 ACCOUNT_CONTEXT_REQUIRED`，跨主体越权返 `403 ACCOUNT_MISMATCH` | `D-70` · [六类接入标准](../api/sage-standard-six-type-access-and-acceptance-stable.md) |

### 1.2 `SDP01BridgeClient` 核心端点契约与超时失败闭合表

`SDP01BridgeClient` 仅暴露六类窄语义只读/调度方法，全部出站调用禁用自动切换幂等键的隐式重试，严格将网络超时映射为待对账态（`INV-09`）：

| 客户端方法与远端端点 | 请求关键入参 | 正常响应与 SLA 预算 | 异常 / 超时失败闭合动作 |
| :--- | :--- | :--- | :--- |
| `resolve_or_collect` (`POST /v1/resolve-or-collect`) | `idempotency_key`、`tenant_id`、`billing_account_id`、6 维 `StoreExecutionScope`、`slice_kind`、`max_staleness_hours`、`min_sample_count`、`max_budget_cny` | `200 fresh_lake_hit`（P95 `< 50ms`）或 `202` 签发 `store_run_id` 与 `poll_after_seconds` | 连接 `<= 2s` / 读 `<= 5s`；`504` 或读超时禁换键重发，落盘 `unknown_timeout` + `held_pending_reconcile` |
| `poll_run_status` (`GET /runs/{store_run_id}/status`) | `store_run_id`（UUID）、`X-Billing-Account` | 返回运行态（`queued` / `dispatched` / `running`）或终态停跑码 | 连续轮询超总上限触发 `unknown_timeout`，转 `GET /runs/{store_run_id}/settlement` 对账通道 |
| `fetch_settlement` (`GET /runs/{store_run_id}/settlement`) | `store_run_id`（UUID）、`X-Billing-Account` | 返回不可变 `StoreRunDataSettlementRecord`（`7×7` 闭表 + `merkle_sha256`） | 校验 `ledger_authority == "sage_2_0_postgresql"` 与 `live_charge_enabled == false`；校验失败阻断入账并告警 |
| `fetch_gold_slice` (`GET /v1/slices/{dataset_version_id}`) | `dataset_version_id`（`GDS-YYYYMMDD-XXXXXX`）、期望 `merkle_sha256` | 返回不可变黄金切片载荷 + `ProvenancePassport` + `UntrustedEvidenceBlock` | 强制重算 `merkle_sha256` 并复核 `G1..G4` 四项 `const: true`；哈希漂移立即拒收并标记 `aborted_quality_gate` |
| `fetch_replay_proof` (`GET /v1/slices/{dataset_version_id}/replay-proof`) | `dataset_version_id`、期望 `expected_merkle_sha256` | 返回 `SliceReplayProofResponse`（`record_type: "slice_replay_proof"`、`stored_merkle_sha256`、`decay_weight_str`、`lifecycle_state` 与 `RG-01..07` 零外网重放证明） | `merkle_verified == false` 或 `lifecycle_state == "stale_requires_reverification"` 阻断高风险放行并提示复核 |
| `compose_evidence_bundle` (`POST /v1/workflows/evidence-bundle`) | `workflow_profile`（封闭 13 枚举：5 逻辑 + 8 Store V2 官方 Canonical Slug）、`tenant_id`、`billing_account_id`、6 维 `StoreExecutionScope`、`quoted_credits` | 返回 `WorkflowEvidenceBundleResponse`（`bundle_id: WEB-YYYYMMDD-W*`、1..5 条 `slice_refs`、`modality_and_safety_guard` 与 `bundle_merkle_sha256`） | 强校验 13 枚举闭集并 Fail-Closed 以 HTTP `422` 拒止 `ST-009`（`cross-site-pricing-retrospective`）；校验 `max_budget_cny <= quoted_credits * 0.025`、`actual_total_cost_cny <= max_budget_cny` 及 `storyboard_modality != "multimodal_frames"` 强锁 `visual_frames_abstained: true` |

### 1.3 `STORE_DATA_SUBSTRATE_MODE` 三态无损切流状态机

控制面通过环境变量 `STORE_DATA_SUBSTRATE_MODE` 控制 `SDP01BridgeClient` 的运行模式，严格按 **`Stage 1 → Stage 2 → Stage 3`** 顺序推进，并保留随时从任意高阶段零停机秒级回滚至 `Stage 1` 的安全逃生阀：

```text
[Stage 1: fixture_fallback] (默认基线 · 零外网 · DR-01..17 确定性回放)
        │  ▲ (任一熔断秒级回退, DB/Web 零重启)
        ▼  │
[Stage 2: sdp01_shadow_verify] (异步双写 fail-open 影子对账: 时延 / Schema / 命中率 / D04-05)
        │  ▲ (影子告警/Schema漂移/单价超顶即回退)
        ▼  │
[Stage 3: sdp01_live_primary] (黄金切片主供血: 200 <50ms | 202 轮询 | GET /runs/{store_run_id}/settlement)
                                 └─ 始终硬锁 STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False (零真钱实扣)
```

| 切流阶段与枚举值 | 流量路由与主返回真源 | `SDP-01` 调用语义与容错策略 | 晋级下一阶段硬门槛 / 熔断回滚触发器 |
| :--- | :--- | :--- | :--- |
| **`Stage 1`: `fixture_fallback`** | 100% 走本地离线合成夹具（`DR-01..17` + `SYN-TENANT-01..99` + `SKU-SYNTH-01..05`） | `SDP01BridgeClient` 保持关闭（`execution_mode: "offline"`），零出站代理流量、零外部费用 | 默认基线态；进入 Stage 2 须确认 `egress:3128` 单域白名单、Bearer + HMAC 凭据就位且 `gate_data_substrate_contracts.py` 24/24 全绿 |
| **`Stage 2`: `sdp01_shadow_verify`** | 主响应仍由既有语料/夹具路径返回；后台异步旁路调用 `SDP-01` | **异步双写 `fail-open`**：影子请求超时、5xx 或校验异常仅落观测告警，**绝对不阻塞主业务请求**；逐笔比对时延、`Draft 2020-12` Schema 合规、`fresh_lake_hit` 缓存命中率、`G1..G4` 净化断言与 `D04-05` 零泄漏 | 连续影子窗口满足 Schema 合规 `100%`、`D04-05` 违规 `0`、单位成本 `<= ¥0.025/Cr` 且对账无孤儿单方可切 Stage 3；任一红线触发即回退 Stage 1 |
| **`Stage 3`: `sdp01_live_primary`** | 黄金切片成为 Store 工作流主供血源；青铜原响应永不出湖 | 同步命中返 **`200` `fresh_lake_hit`（P95 `< 50ms`）**；湖未命中返 **`202`** 签发 `store_run_id` 并按 `poll_after_seconds` 异步轮询；终态拉取 **`GET /runs/{store_run_id}/settlement`** 驱动 `Sage-2.0` PG 主账本结算 | 出现上游持续 5xx、`unknown_timeout` 积压、Schema 漂移或成本熔断时，立刻切回 `fixture_fallback`（豁免评审，秒级生效） |

### 1.4 `Stage 3` 双态交付、PG `7×7` 结算与秒级回滚协同

1. **`200` 同步鲜度命中（`< 50ms`）**：`SDP01BridgeClient` 携带 6 维 `StoreExecutionScope` 及其 `operating_scope_sha256`、`slice_kind`、`max_staleness_hours` 与 `min_sample_count` 发起 `Resolve-or-Collect`；湖内存在满足鲜度与样本下限的冻结切片时，直接返回 `http_status: 200`、`cache_disposition: "fresh_lake_hit"`、`dataset_version_id` 与 `merkle_sha256`（目标 P95 `< 50ms`，外部采集零新增成本）。
2. **`202` `StoreRun` 异步轮询与超时对账**：湖内未命中或已过鲜度窗时，服务端预占 `reserved_credits` 后返回 `http_status: 202`、`store_run_id` 与 `poll_after_seconds`；控制面按固定退避轮询直至终态，若遇网络中断或超时，严格落盘 `run_stop_state: "unknown_timeout"` × `quota_settlement_state: "held_pending_reconcile"`（`reconciliation_required: true`，严禁换幂等键盲重跑）。
3. **`GET /runs/{store_run_id}/settlement` 驱动 `Sage-2.0` PG `7×7` 双事实结算**：
   - 控制面拉取不可变 `StoreRunDataSettlementRecord`，校验 `ledger_authority == "sage_2_0_postgresql"` 与 `7×7` `run_stop_state × quota_settlement_state` 闭表合法性后，由 **`Sage-2.0` PostgreSQL** 唯一主写配额释放或记账流水。
   - 当 `slice_kind == "ReviewSlice"` 且实得 `sample_count <= 29` 时，自动落盘 **`released_low_sample_zero_credit`**（`settled_credits: 0`，禁止 `settled_full` 或 `settled_partial`）；样本 `< 8` 额外锁死 `statistical_inference_allowed: false`。
   - 全程严格守卫 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**：结算记录中 `live_charge_enabled: false` 且 `settled_amount_cny` 恒为零值十进制串（`"0.00"`），仅演练配额状态机与成本台账，**绝不触发真钱实扣**。
4. **影子对账核心指标与无损秒级回滚 SOP**：
   - `Stage 2` 影子比对面板强制记录五项指标：① 同步命中 P50/P95 时延差、② `Draft 2020-12` Schema 合规率（要求 `100%`）、③ `fresh_lake_hit` 缓存命中率、④ `G1..G4` 净化阻断率与 `D04-05` 扫描命中数（要求恒为 `0`）、⑤ 单次估算成本相对 `max_budget_cny` 水位。
   - 触发回滚时仅需将 `STORE_DATA_SUBSTRATE_MODE` 切回 `fixture_fallback` 并重载 worker 配置，**不重启 `PostgreSQL`、不修改既有 `AccessPlan` 签名信封**，在途 `202` 运行单继续由对账定时任务收口，避免产生未结算孤儿单。

### 1.5 `Sage-2.0` 控制面切流配置变量与安全句柄清单

| 环境变量名 | 合法值域 / 格式约束 | 默认安全值 | 运维与审计红线 |
| :--- | :--- | :--- | :--- |
| `STORE_DATA_SUBSTRATE_MODE` | `fixture_fallback` / `sdp01_shadow_verify` / `sdp01_live_primary` | `fixture_fallback` | 严禁跳级直切；非枚举值启动即 fail-closed 回落 `fixture_fallback` |
| `STORE_WORKFLOW_LIVE_CHARGE_ENABLED` | 布尔常量 | `False` | `Contract Epoch 1.5` 至 Wave 4 财税与写穿透闭环前恒锁 `False` |
| `SAGE_STORE_EGRESS_HOSTS` | 单一数据面标准域名（仅 `443` 端口） | 空（默认禁外联） | 须与出站代理 `egress:3128` 白名单一致，严禁配置通配符或裸 IP |
| `SDP01_BRIDGE_BEARER_TOKEN` | `dih_<key_id>.<secret>` 密文注入句柄 | 空（Stage 1 无需） | 仅允许核验变量存在性与长度，严禁在日志、审计或响应中回显明文 |
| `SDP01_BRIDGE_HMAC_SECRET` | `>= 32` 字节随机签名密钥句柄 | 空（Stage 1 无需） | 仅由 `SDP01BridgeClient` 内存签名使用，支持按 `key_id` 双轨零停机轮换 |
| `SDP01_BRIDGE_MAX_SKEW_SECONDS` | 整数秒数，固定锁定 `300` | `300` | 禁止放大防重放时间窗；超窗请求双端一致拒收 |

离线确定性回放基线（`Stage 1` 与 CI 回归）固定遵循以下最小请求轮廓（零外网、零浮点金额）：

```json
{
  "record_type": "resolve_or_collect_request",
  "idempotency_window_hours": 24,
  "execution_mode": "offline",
  "slice_kind": "ReviewSlice",
  "max_staleness_hours": 72,
  "min_sample_count": 30,
  "max_budget_cny": "5.00",
  "max_unit_credit_cost_cny": "0.025",
  "provider_route": "lake_cache_only",
  "offline_fixture_ref": {
    "fixture_id": "DR-01",
    "synthetic_tenant_id": "SYN-TENANT-01",
    "synthetic_sku_refs": ["SKU-SYNTH-01"]
  }
}
```

### 1.6 南北向双轨解耦演进与云端先行激活机制（Wave BT-3B 架构裁定）

<a id="north-south-dual-track-decoupling"></a>

为避免客户端体验迭代反向阻塞云端供血主链，Wave BT-3B 正式确立**物理与发版双解耦的南北向双轨审计模型**（由 `scripts/gates/gate_sdp01_transfusion_readiness.py` 机读门禁固化）：

| 审计轨 | 阻塞属性 | 覆盖仓库与检查项构成 | 当前实测态 | 架构与发版解耦语义 |
| :--- | :---: | :--- | :---: | :--- |
| **南向数据平面闭环（`cloud_core_loop`）** | `blocking: true` | `Sage-Native-soul` 3 项 + `SDP-01` 数据底座 3 项 + `Sage-2.0` 6 项 = **12 项** | **`12/12 WIRED`**（`cloud_transfusion_ready = true`） | 任一契约漂移或供血挂载缺失立即阻断放行；三仓对齐即可先行完成云端激活 |
| **北向桌面客户端解耦轨（`desktop_northbound_track`）** | `blocking: false` | `Sanbao ↔ Sage-2.0` `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 兼容底座 2 项 + 原生客户端演进 3 项 = **5 项** | **`2/2 WIRED`** + **3 项 `DECOUPLED_CLIENT_TRACK`** | `Sanbao` 处于 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集过渡窗（1 字节篡改即阻断），三通道体验演进记 `DECOUPLED_CLIENT_TRACK`，**不记 `DRIFT_ERROR` 且不阻塞云端** |

1. **北向 `D-84` 子集过渡窗零改动直享**：`Sanbao` 桌面端在 `D-84` **`EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`** 严格子集兼容过渡窗内凭现有 `Epoch 1.4`（`[0..43]` 44/44）底座——**`/mcp/v1` 11 工具协议**、`AccessPlan` 中文五桶通用挂载器（**`扩展: svc-collector-v1`** / **`知识中心: sage-pack-v1`**）、**Ed25519 公钥环**与 **44/44 精确子集锁**——**零代码改动**即可消费云端 `SDP-01` 活水与 **`ST-026..032`（`SSL-26..32`）** 7 款净室签名制品。
2. **异步非阻塞客户端演进轨**：`M05` Track 4 入站信封 UI、`M04` 半衰期衰减 UI 与 `M06/M13` 静脉回流表单统一转入 **`DECOUPLED_CLIENT_TRACK`** 非阻塞异步客户端演进轨，按桌面发版节奏独立交付，不再阻塞云端先行切流。
3. **`Sage-2.0` 受血闭环与生产切流证据**：`Sage-2.0` 经 `de5a6347` 落地 `SDP01BridgeClient` 与 7 款净室制品、`2026-12-27` 在 `a2144145`（`PG16 22/22 PASS`）完成 `Stage 2` 影子通电、`2026-12-28` 在 **`8225efbb`** 切入 **`Stage 3: sdp01_live_primary`** 生产主供血（`cloud_transfusion_ready = true`）并于 **`d72aec0b`** 激活首批 13 款资产，进而于 **`2026-12-29` Wave M-3** 在提交 **`4b68e104`** 开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1` 完成 `ST-002 / ST-005`（各 `300 Cr`）生产正式翻牌（**`8/8` Store 工作流 + `7` 款 `ST-026..032` = `15` 项三权五门已上架 · 公网 `19 runnable / 7 preparing / 6 explicit_gap` · `LIVE_CHARGE=False`**）。随后在 **Wave E-3A（`Sage-2.0 cd5bb065`）** 锁步升级 `Epoch 1.5 (48/48)`、上线 `K7/K8 = 168h` 与 `K5/K6 = 720h` 鲜度分层防悬崖且默认无参跨云实测 `ST-001/002/005/007` 全部 `L3_live_single` 零成本命中，并在 **Wave E-3B（`SDP-01` 数据底座 `8c44d15e`）** 同步 4 份正式 Schema（SHA-256 100% 一致）与每日 `05:15 CST` 三段门禁自动保鲜 Cron（刷新 5/5 `GDS-20261229-*`，`0` 条 `L2` 残行）。

### 1.7 2026-12-28 → 2026-12-29 双云生产 `Stage 3` 主供血、Wave M-3 15 项上架与 Wave E-3A/E-3B 锁步保鲜实绩

| 生产切流核验项 | 2026-12-28 `Stage 3` / 方案 B 与 2026-12-29 Wave M-3 实测锁定态 | 诚实边界与安全守卫 |
| :--- | :--- | :--- |
| **控制面与数据面版本** | `Sage-2.0` 经 **`8225efbb`** 切入 **`Stage 3: sdp01_live_primary`**、**`d72aec0b`** 完成首批 13 项上架、**`4b68e104`**（开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1`）完成 **15 项商业资产**全量上架，并在 Wave E-3A 升级至 **`cd5bb065`**（`Epoch 1.5` `48/48` 锁步对齐，隔离 PG16 `22/22 PASS` 单容器零停机上线，`30/31` 容器零重启）× Wave E-3B `SDP-01` 数据底座升级至 **`8c44d15e`**（5 处 Schema 路径全切 `docs/contracts/schemas/`，`SAGE_REQUIRE_CONTRACTS=1` `0 skipped`，生产同步 4 份正式 Schema，`87/87` 容器零重启） | 灵魂仓晋升 `Contract Epoch 1.5`（**48 份受锁契约 / 26 份 Schema**），既有 `[0..43]` 44/44 `Epoch 1.4` 受锁契约零字节改动；保留秒级回退 `Stage 1` 逃生阀 |
| **5/5 纯净 `L3` 黄金池与除根** | Wave B-1B（**`1a23efb6`**）在 `live_controlled` 对 Tier-1 精确查询、Tier-2 共享目录及 `workflow_composer` 实施 SQL + Python 双层排斥 `is_synthetic=true` / `dr_id IS NOT NULL` / `L2_fixture_local`，改用 SQL 层级 `L4 > L3` + `captured_at DESC` 排序并收紧预热失败跳过落盘；生产 PG16 已清空合成残留，保持纯净 **5/5 `L3_live_single`（1,306 块、`0` 条 `L2`）**：`ReviewSlice 290` / `TrendBenchmarkSlice 200` / `ViralContentSlice 458` / `CompetitorListingSlice 200` / `AdCreativeSignalSlice 158`（`is_synthetic=false`，零真实 ASIN） | 青铜层永不出湖；硬锁 `seller_private_oauth_used=false`；跨云单域 `443` 隧道（`egress:3128` + `300s HMAC-SHA256`）未授权外网 `403` 阻断 |
| **多切片真血与 `ST-007 / 002 / 005` 复验** | Wave B-1A（**`d72aec0b`**）默认 `Stage 3` 路径无痕实测 **`ST-007 (voc-opportunity-insight)` 达成 `delivered`**（双 `L3_live_single`：`ReviewSlice 290` + `TrendBenchmarkSlice 200`，`estimated_cost_cny="0.000000"`）；Wave M-3（**`4b68e104`**，`STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1`）实测 **`ST-002 (storyboard)`**（`300 Cr`、`<= ¥7.50`、`price_placeholder=False`）命中双 `L3_live_single`（`ViralContentSlice` + `CompetitorListingSlice`）并强锁 `visual_frames_abstained` 防幻觉守卫，**`ST-005 (viral-remake)`**（`300 Cr`、`<= ¥7.50`、`price_placeholder=False`）命中三 `L3_live_single`（`ViralContentSlice` + `AdCreativeSignalSlice` + `ReviewSlice`）并通过 `DR-06` 300Cr 低样本 **`released_low_sample_zero_credit`** 零扣穿透复验 | 默认锁定 `lake_cache_only` 零外采费用保护；`ST-009` 永久维持 `explicit_gap` 拒止 |
| **公网货架与实扣隔离** | `2026-12-29` Wave M-3 生产正式翻牌完成（`Sage-2.0 4b68e104`）：**`8/8` Store 工作流（`ST-001..008`）+ `7` 款 `ST-026..032` = `15` 项商业货架资产**均经三权五门（`zhi-yin` ≠ `li-liang` ≠ `zhou-jian`）正式激活上架（`listed / runnable`，`price_placeholder=false`）；公网 `/api/store/v1/catalog` 实测 **32 项资产**分布为 **`19 runnable / 7 preparing / 6 explicit_gap`**（`15` 项三权五门资产 + `4` 项既有 `runnable` = `19`，`0` 敏感词泄漏），`ST-009` 永久 `explicit_gap` | Gunicorn 运行态恒锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（`LIVE_CHARGE=False` 零真钱实扣；仅代表 `GATE-ADM-7D` 云端 `M2` 准入，不构成真钱实扣或 `M3/M4` 已胜任证据） |
| **方案 B 网关 TLS 自动续期闭环** | `sagegogo.com` + `www.sagegogo.com` 双 SAN Let's Encrypt ECDSA (`YE1`) 证书已以 HTTP-01 webroot 签发（有效期 `2026-12-28` 至 **`2027-03-28`**），通过原位覆写保 inode + `HUP` 热重载同步至上游容器网关（全容器零重启、宿主机 Nginx 零中断、`store.sagegogo.com` `proxy_ssl_verify` 反代验通），并落地自动续期部署钩子通过 `certbot renew --dry-run` 模拟演练 | 全容器零重启、宿主机 Nginx 零中断；严守净室边界，既有 `[0..43]` 44/44 `Epoch 1.4` 受锁契约零字节改动 |
| **Wave E-3A 锁步与鲜度防悬崖（`cd5bb065`）** | 控制面 **`Sage-2.0 cd5bb065`** 锁步消费 **`Epoch 1.5 (48/48)`**，根治 24h 鲜度悬崖（按知识半衰期实施鲜度分层：**`K7/K8 = 168h`**、**`K5/K6 = 720h`**），隔离 PG16 `22/22 PASS` 单容器零停机滚上生产（`30/31` 容器零重启）；默认无参跨云实测 **`ST-001 / ST-002 / ST-005 / ST-007`** 全部 **`L3_live_single`** 零成本命中 | 维持 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 与 `lake_cache_only` 默认零外采保护，消除跨日 24h 短窗过期引发的冷采集悬崖 |
| **Wave E-3B 契约同步与每日保鲜（`8c44d15e`）** | **`SDP-01` 数据底座 `8c44d15e`** 将 5 处 Schema 路径全量切换至 `docs/contracts/schemas/`（`SAGE_REQUIRE_CONTRACTS=1` `0 skipped`），生产同步 4 份正式 Schema（SHA-256 100% 一致）、安装每日 **`05:15 CST`** 三段门禁（Pass 0/1/2）自动保鲜 Cron 与 Logrotate（`87/87` 容器零重启），实跑刷新 5/5 **`GDS-20261229-*`**（`0` 条 `L2` 残行） | 三段门禁任一异常即失败闭合阻断覆盖，保障湖内 5/5 纯净 `L3_live_single` 切片持续保鲜且零合成残留污染 |

### 1.8 Wave S-1..S-8 & Phase B-0..B-6：852 款 Bedrock MECE 满血 Skill 终局收官实绩（2026-12-31）

- **全量统计与五波 Bedrock 净增（`Sage-2.0 9c08ba4d`）**：现网已上线 **`852` 款 `runnable` Skill**（由 `850` 个数据驱动包加 `2` 款存量 Skill `safety-distance-measure`、`review-topic-clustering` 构成，含 `156` 初阶基线 + `696` 五波无损 Bedrock 净增 `ST-187..882`），`1` 项 `proxy-nps-confidence` 诚实保持 `explicit_gap`（`by_kind.skill == 853`）。
- **七大 MECE 闭环与净室零泄漏**：达成 **`53/53` 不可变数字员工全职责武装（`min=12, max=18`，含 14 席归位与 6 席重建 + 11 个 `D-59/D-60` 确认槽）**、**`69/69` 声明式原子能力主责零盲区（39 项内核 / Wave-4 写保护零硬凑）**、**`117/117` JTBD 100% 闭环**、**`13/13` 价值流 `50` 款跨席复合剧本 `combo-*`（严守 `D-45` 零混 `MGT`）**，覆盖 7 大渠道 × 6 大 ISO-3166 市场 × 5 大垂直品类专精（`1,439` 条真实源绑定、全量 `0` copyleft / `0` 非商用 / `0` `D04-05` 泄漏）。
- **千级货架商业化四档与三轴按需装机**：全部 `852/852` `runnable` Skill 均为 **`0 Credits` 随订阅解锁**（累计解锁 **`Free 24 / Pro 240 / Pro+ 540 / Ultra 852`**，单档数据驱动 `free: 22 / pro: 216 / pro_plus: 300 / ultra: 312` + `2` 款存量免费，`billing_mode="included_with_workspace"`、`price_placeholder=false`）；升级服务端 `view=compact`（`33.7 KB`）+ 8 维分面检索 + 三轴按需装机接口（`20` 场景 + `53` 角色 + `5` 品类，`75.9 KB`），经单张 13 键闭集 `AccessPlan` 免升级直通 `Sage.app v0.4.1` `atomic_skill_bundle`。
- **生产治理账实与安全锁**：公网全店目录达 **`882 = 871 runnable / 5 preparing / 6 explicit_gap`**（`skill:853 (852/0/1)` · `workflow:9 (8/0/1)` · `tool_service:9 (7/1/1)` · `knowledge_base:5 (4/0/1)` · `workbench:3 (0/2/1)` · `extension_package:3 (0/2/1)`），累计 **`867` 条真实三权五门 `StoreOfficialReviewRecord`**（**`1,734` 条 `CompetencyEvidenceRecord`**），继续死锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 与 `WR-L0 read_only` 边界。

| Wave S-1..S-8 & Phase B-0..B-6 终局核验项 | 2026-12-31 独立核验实测态（`Sage-2.0 9c08ba4d`） | 诚实边界与脱敏核验 |
| :--- | :--- | :--- |
| **全量 Bedrock 矩阵（`852` 款）** | `156` 初阶基线 + `696` 五波无损 Bedrock 净增（`ST-187..882`）= **`852` 款 `runnable` Skill**（`850` 数据驱动 + `2` 存量 `safety-distance-measure`、`review-topic-clustering`） | `1` 项 `proxy-nps-confidence` 诚实维持 `explicit_gap`（`by_kind.skill == 853`）；全量 `max_permission_tier="read_only"`、官方 `Ed25519` `.sagepack` 验真留痕 |
| **七大 MECE 闭环与净室零泄漏** | **`53/53` 不可变数字员工全职责武装**（`min=12, max=18`，含 14 席归位、6 席重建 + 11 个 `D-59/D-60` 确认槽）；**`69/69` 声明式原子能力主责零盲区**；**`117/117` JTBD 100% 闭环**；**`13/13` 价值流 `50` 款 `combo-*` 跨席复合剧本** | 39 项内核 / Wave-4 写保护能力零硬凑；`combo-*` 严守 `D-45` 零混 `MGT`；7 大渠道 × 6 大 ISO-3166 市场 × 5 大垂直品类（`1,439` 条真实源绑定），`0` copyleft / `0` 非商用 / `0` `D04-05` 泄漏 |
| **千级货架四档与三轴按需装机** | `0 Credits` 随订阅解锁，累计 **`Free 24 / Pro 240 / Pro+ 540 / Ultra 852`**（单档数据驱动 `free: 22 / pro: 216 / pro_plus: 300 / ultra: 312` + `2` 存量免费）；服务端 `view=compact`（`33.7 KB`）+ 8 维分面检索 + 三轴装机（`20` 场景 + `53` 角色 + `5` 品类，`75.9 KB`） | `billing_mode="included_with_workspace"`、`price_placeholder=false`；单张 13 键闭集 `AccessPlan` 免升级直通 `Sage.app v0.4.1` `atomic_skill_bundle` |
| **全店公网目录与治理账实** | 公网 **`882` 项**：`871 runnable / 5 preparing / 6 explicit_gap`（`skill:853 (852/0/1)` · `workflow:9 (8/0/1)` · `tool_service:9 (7/1/1)` · `knowledge_base:5 (4/0/1)` · `workbench:3 (0/2/1)` · `extension_package:3 (0/2/1)`） | 累计 **`867` 条真实三权五门 `StoreOfficialReviewRecord`**（`1,734` 条 `CompetencyEvidenceRecord`）；诚实保留 `5` 项 `preparing` 与 `6` 项 `explicit_gap`（含 `proxy-nps-confidence`、`ST-009`）；硬锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` 与 `WR-L0 read_only` |

<a id="batch-wf1-24-workflows-closure"></a>

### 1.9 Wave WF-0..WF-3：Batch WF-1 16 条数据驱动旗舰工作流上线（公网 24 条云端工作流 + 8 积木声明式 UI）收官实绩（2027-01-01）

- **全量目录与双引擎基线（`Sage-2.0 692646ca`）**：公网全店目录升至 **`898 = 887 runnable / 5 preparing / 6 explicit_gap`**（`skill:853 (852/0/1)` · `workflow:25 (24/0/1)` · `tool_service:9 (7/1/1)` · `knowledge_base:5 (4/0/1)` · `workbench:3 (0/2/1)` · `extension_package:3 (0/2/1)`），包含 **`24` 条 `runnable` 云端工作流**（原 8 条 `ST-001..008` + 新增 16 条数据驱动旗舰工作流 `ST-901..ST-916`：`backend/workflow_packs/` 16 目录 / 80 JSON，`ST-009` 永久 `explicit_gap`）+ **`852` 款满血 Bedrock MECE Skill**。
- **编译器与宪法不变量**：`sage_workflow`（`456d0e8e`，`38/38` 门禁）以 `sage-asset`（`ca95ce0`）为离线考卷源编译 `workflow_pack.v1`（64 套 GT 黄金回归全部 `Δ=0.00` 且缺列自动零扣费）；5 条带写尾流程硬剪为纯 `WR-L0`（`permission_tier="read_only"`、`automation_slot=false`）；全部主责与复核 `seat_id` 严守 `D-45` 禁 `MGT-*`；统一 `engine_interface_version="mcp-v1"`；零破 **`Contract Epoch 1.6 (51/51)`** 锁、0 新增 Django 迁移。
- **纯确定性算子与 8 积木声明式 UI**：`Sage-2.0` `backend/wf_ops/` 落地 **`56` 个纯 `Decimal`（`ROUND_HALF_UP`，零浮点）算子** + 纯 stdlib 安全 `.xlsx` 读写与多 Sheet 导出（公式注入中和）；`web-store` 交付 1 套通用 Schema 动态表单与 `sage.deliverable_view.v1` 受控 8 积木渲染器（落实 `GUARD-1..5`，零渐变、零 XSS、后续工作流上新 0 行前端代码；当前作为未锁候选扩展规范运行，0 改动 `Epoch 1.6`，待后续 `v0.4.3+` 双端原生消费实证后再评 `Epoch 1.7`）。
- **桌面双版本兼容与治理账实**：公开工作流目录仅 **`158 KB`（`158,190 B`）**，桌面登录态 `/api/desktop/store/workflows` 仅 **`5.6 KB`（`5,593 B`）**，全量兼容 **`Sage.app v0.4.2 GA`（并向下兼容 `v0.4.1`）** `256 KiB` 硬顶与 13 键闭集 `AccessPlan` 免升级挂载（承接 `FREEZE-D77-v0.4.2-20270101` 三仓 100% `Epoch 1.6` 锁步）；累计 **`883` 条真实三权五门 `StoreOfficialReviewRecord`**（**`1,766` 条 `CompetencyEvidenceRecord`**），继续死锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`、`5 preparing / 6 explicit_gap`（含 `ST-009`、`proxy-nps-confidence`）与外部 `WR-L2..L4` 写关闭边界。

| 业务域（4 域 × 4 流） | Store 编号 / Canonical Slug | 定价 / 主责席位 | 中文名称与只读锁 |
| :--- | :--- | :---: | :--- |
| 财务对账与税筹毛利 | `ST-901` / `monthly-settlement-reconciliation` | `120 Cr` · `AGT-040` | 月度多平台结算对账与损益瀑布（`mcp-v1` · `read_only`） |
| 财务对账与税筹毛利 | `ST-902` / `payment-psp-reconciliation` | `100 Cr` · `AGT-040` | 多渠道支付对账与差错调账（`mcp-v1` · `read_only`） |
| 财务对账与税筹毛利 | `ST-903` / `sku-unit-economics-clv` | `120 Cr` · `AGT-041` | 单品单位经济性与复购回本测算（`mcp-v1` · `read_only`） |
| 财务对账与税筹毛利 | `ST-904` / `crossborder-vat-tax-prep` | `120 Cr` · `AGT-042` | 跨境销售税与 VAT 合规申报核验（`mcp-v1` · `read_only`） |
| 供应链预测补货与物流库龄 | `ST-905` / `demand-forecast-anomaly-guard` | `100 Cr` · `AGT-016` | 跨境销量预测与断货异常纠偏（`mcp-v1` · `read_only`） |
| 供应链预测补货与物流库龄 | `ST-906` / `demand-replenishment-planner` | `120 Cr` · `AGT-016` | 多仓安全库存与智能补货计划（`mcp-v1` · `read_only`） |
| 供应链预测补货与物流库龄 | `ST-907` / `inventory-aging-clearance-pnl` | `100 Cr` · `AGT-017` | 滞销库龄体检与八路径清仓损益（`mcp-v1` · `read_only`） |
| 供应链预测补货与物流库龄 | `ST-908` / `first-leg-freight-route-compare` | `100 Cr` · `AGT-019` | 跨境头程材积重与干线清关比选（`mcp-v1` · `read_only`） |
| 选品货盘定价与多语种上架门禁 | `ST-909` / `category-strategy-tam-planner` | `120 Cr` · `AGT-008` | 品类容量测算与选品立项评分（`mcp-v1` · `read_only`） |
| 选品货盘定价与多语种上架门禁 | `ST-910` / `assortment-price-band-health` | `100 Cr` · `AGT-009` | 商品组合价格带与货盘健康度诊断（`mcp-v1` · `read_only`） |
| 选品货盘定价与多语种上架门禁 | `ST-911` / `target-margin-pricing-simulator` | `120 Cr` · `AGT-026` | 跨境目标毛利定价与叠券压测（`mcp-v1` · `read_only`） |
| 选品货盘定价与多语种上架门禁 | `ST-912` / `multilingual-listing-launch-gate` | `100 Cr` · `AGT-028` | 多语种跨境上架规格与税费预检（`mcp-v1` · `read_only`） |
| 全渠道客群召回、逆向退货与广告预算复盘 | `ST-913` / `omnichannel-rfm-clv-segmentation` | `100 Cr` · `AGT-034` | 全渠道客群 RFM 分层与迁移价值分析（`mcp-v1` · `read_only`） |
| 全渠道客群召回、逆向退货与广告预算复盘 | `ST-914` / `customer-churn-winback-lift` | `100 Cr` · `AGT-034` | 客户流失预警与分层召回增量评估（`mcp-v1` · `read_only`） |
| 全渠道客群召回、逆向退货与广告预算复盘 | `ST-915` / `reverse-rma-disposition-cost` | `100 Cr` · `AGT-018` | 退货 RMA 核验分流与逆向成本归因（`mcp-v1` · `read_only`） |
| 全渠道客群召回、逆向退货与广告预算复盘 | `ST-916` / `multichannel-ad-budget-iroas` | `120 Cr` · `AGT-032` | 跨渠道广告预算分配与增量回报复盘（`mcp-v1` · `read_only`） |

<a id="batch-wf2-40-workflows-closure"></a>

### 1.10 Wave WF-5..WF-6：Batch WF-2 16 条旗舰工作流上线（公网 40 条云端工作流 + 四仓 Epoch 1.6 统一）收官实绩（2027-01-01）

- **全量目录与八大商业引擎（`Sage-2.0 813368e6`）**：公网现网达成 **`914 = 903 runnable / 5 preparing / 6 explicit_gap`**（`skill:853 (852/0/1)` · `workflow:41 (40/0/1)` · `tool_service:9 (7/1/1)` · `knowledge_base:5 (4/0/1)` · `workbench:3 (0/2/1)` · `extension_package:3 (0/2/1)`），其中 **`40` 条 `runnable` 云端工作流**（原 8 条 `ST-001..008` + 32 条数据驱动 `ST-901..ST-932`，完整覆盖 **财务对账毛利 / 供应链补货物流 / 选品多语上架 / 私域退货广告 / 采购寻源 AQL / 海外仓 3PL 防损 / 合规风控反欺诈 / 全渠道大 B 达人 ROI** 八大商业引擎，`ST-009` 永久 `explicit_gap`）+ **`852` 款满血 Bedrock MECE Skill**。
- **四仓大统一与产线规模**：`sage_workflow`（`e03373aa`，真全量 `39/39` 门禁）已正式升齐 **`Contract Epoch 1.6 (51/51)`** 并合一唯一 24 规 `D04-05` 镜像（与 `Sage-Native-soul`、`Sage-2.0`、`Sanbao v0.4.2 GA` 达成四仓 100% 锁步），累计编译 `32/32` 包（`128` 套 GT 回归全部 `Δ=0.00` 与缺列零扣费），累计硬剪 14 条写尾纯 `WR-L0`。
- **云端引擎、桌面余量与治理账实**：`Sage-2.0` `backend/wf_ops/` 累计 **`104` 个纯 `Decimal` 确定性算子**（AST `0` 浮点）+ `sage.deliverable_view.v1` 8 积木 UI 零前端新增（当前仍作为未锁候选扩展规范，0 改动 `Epoch 1.6`）；列表态精简后公网 41 条工作流仅 **`170.4 KB`（`170,403 B`）**，登录态 40 条仅 **`10.1 KB`（`10,092 B`）**，距桌面 `256 KiB` 硬顶保有 **`91.7 KB`** 安全余量；累计 **`899` 条真实三权五门 `StoreOfficialReviewRecord`**（**`1,798` 条 `CompetencyEvidenceRecord`**），继续死锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`、`5 preparing / 6 explicit_gap` 与外部 `WR-L2..L4` 写关闭边界。

| 业务域（4 域 × 4 流） | Store 编号 / Canonical Slug | 定价 / 主责席位 | 中文名称与只读锁 |
| :--- | :--- | :---: | :--- |
| 采购寻源与来料 AQL | `ST-917` / `oem-supplier-sourcing-quote-rank` | `100 Cr` · `AGT-014` | OEM 供应商寻源评分与阶梯比价（`mcp-v1` · `read_only`） |
| 采购寻源与来料 AQL | `ST-918` / `oem-should-cost-tco-negotiation` | `120 Cr` · `AGT-015` | OEM 采购核价、总拥有成本与账期测算（`mcp-v1` · `read_only`） |
| 采购寻源与来料 AQL | `ST-919` / `incoming-qc-aql-inspection-gate` | `100 Cr` · `AGT-013` | 新品来料 AQL 抽检方案与质检报告核验（`mcp-v1` · `read_only`） |
| 采购寻源与来料 AQL | `ST-920` / `supplier-otif-quality-scorecard` | `100 Cr` · `AGT-018` | 供应商交期良率绩效考评与集中度预警（`mcp-v1` · `read_only`） |
| 海外仓 3PL 与防损调拨 | `ST-921` / `overseas-3pl-zone-network-cost` | `120 Cr` · `AGT-020` | 海外仓 3PL 多仓分仓与尾程分区成本测算（`mcp-v1` · `read_only`） |
| 海外仓 3PL 与防损调拨 | `ST-922` / `last-mile-carrier-sla-rate-audit` | `120 Cr` · `AGT-019` | 尾程承运商准时率、附加费核对与比价考评（`mcp-v1` · `read_only`） |
| 海外仓 3PL 与防损调拨 | `ST-923` / `cross-warehouse-transfer-planner` | `100 Cr` · `AGT-017` | 海外仓与平台仓跨仓调拨及渠道配额测算（`mcp-v1` · `read_only`） |
| 海外仓 3PL 与防损调拨 | `ST-924` / `fba-3pl-shrinkage-claim-recovery` | `100 Cr` · `AGT-020` | 海外仓与平台仓盘亏丢件索赔及异常退款防损（`mcp-v1` · `read_only`） |
| 合规风控与反欺诈 | `ST-925` / `store-account-health-poa-audit` | `100 Cr` · `AGT-027` | 跨境店铺账号健康度评分与违规申诉证据核验（`mcp-v1` · `read_only`） |
| 合规风控与反欺诈 | `ST-926` / `brand-ip-contract-dispute-audit` | `120 Cr` · `AGT-043` | 跨境品牌侵权争议与商业合同条款风险核查（`mcp-v1` · `read_only`） |
| 合规风控与反欺诈 | `ST-927` / `product-safety-batch-recall-gate` | `100 Cr` · `AGT-044` | 跨境商品安全合规、问题批次追溯与召回测算（`mcp-v1` · `read_only`） |
| 合规风控与反欺诈 | `ST-928` / `order-chargeback-fraud-risk-gate` | `100 Cr` · `AGT-050` | 独立站与跨境订单反欺诈评分及拒付风控（`mcp-v1` · `read_only`） |
| 全渠道大 B 与达人 ROI | `ST-929` / `omnichannel-expansion-pnl-model` | `120 Cr` · `AGT-024` | 全渠道新平台扩张准入费率与盈利模型测算（`mcp-v1` · `read_only`） |
| 全渠道大 B 与达人 ROI | `ST-930` / `b2b-ka-retail-rebate-quote-desk` | `120 Cr` · `AGT-025` | 海外大 B 商超 KA 阶梯报价、返利与账期核算（`mcp-v1` · `read_only`） |
| 全渠道大 B 与达人 ROI | `ST-931` / `creator-affiliate-roi-commission` | `100 Cr` · `AGT-033` | 海外达人筛选、寄样损耗与联盟佣金保本 ROI 测算（`mcp-v1` · `read_only`） |
| 全渠道大 B 与达人 ROI | `ST-932` / `integrated-campaign-budget-iroas` | `100 Cr` · `AGT-029` | 全渠道品牌传播预算分配与内容增量 ROI 复盘（`mcp-v1` · `read_only`） |

<a id="wave-wf8-wf10-six-pillar-closure"></a>

### 1.11 Wave WF-8..WF-10：全店 908/914 六大支柱全绿（0 preparing）+ Sanbao v0.4.4 双公证 GA + 四仓主干 Epoch 1.6 大一统与开卖前哨闭环（2027-01-02）

- **全店六大支柱 `908/914` 全绿清零 `preparing`（`Sage-2.0 9fd921d5`）**：经 Wave WF-9A（`9b5c484c`）完成最后 5 项筹备态资产（`public-review-collector-service`、`creative-compliance-workbench`、`voc-evidence-workbench`、`category-rubric-maternity-baby`、`multi-market-locale-glossary`）三权五门转正并推进至 Wave WF-10A（**`9fd921d5`**，PG16 `22/22 PASS` `backendModuleCount=72`，Store Gate CI `53276552438` success），公网全店目录达成 **`914 = 908 runnable / 0 preparing / 6 explicit_gap`**（`skill:852` · `workflow:40` · `tool_service:8` · `knowledge_base:4` · `workbench:2` · `extension_package:2`，每柱仅诚实保留 1 项 `explicit_gap`），累计 **`904` 条真实三权评审 `StoreOfficialReviewRecord`** 与 **`1,808` 条 `CompetencyEvidenceRecord`**；全店 914 项 `D04-05` 24 规则实时扫描 `hard_block = 0`（WF-9A 5 项新晋资产 `0` 命中）。
- **开卖前哨底座与现网全绿实证（`v044-live-verdict.json allPassed=true`）**：控制面已完成 **`S-Q4` 三权角色生产引导**（`sq4_roles_bootstrapped=true`）与 **`compose.sales.yaml` 结账开关环境变量透传接线**；独立现网终验 **`v044-live-verdict.json`**（SHA-256 `f1836dae...`、`failedChecks=[]`）全面通关：`AP-20270102-9YJK`（HMAC-SHA256 `sage-store-ap-k1` + Ed25519 `sage-official-ed25519-2026-12`）六大支柱只读挂载与防伪验签全绿（`voc-evidence-workbench` 远端 `claim_check_workbench` 预期 404），`D-72` 3 路并发撤权一致返回 `desktop-token-revoked`（0 重试风暴、重登 CTA 正常渲染），4 档点数包 `?pack=` 锁全绿（`proQuotePosts=0`），中英官网与下载页 `0.4.4 / 908 / 852 / 40` 同步对齐，双库零残余、零触碰 `Google Chrome.app`。
- **`Sanbao v0.4.4` 双公证 GA 与四仓主干 `Epoch 1.6` 大一统（`FREEZE-D78-v0.4.4-20270102`）**：桌面端 **`Sanbao v0.4.4`**（`4837ff98` / build `fb006598`、`ADR-0735..0742` 含 `ADR-0741/0742`、`81/81 gate:strict`、`96/100` 计分卡、Apple App/DMG 双公证 `f1b9a82f...` / `66af8276...`、`DMG 451,094,590 B` / `ZIP 324,894,517 B`、`latest-mac.json` Draft 2020-12 `0` 错误；CI `53268808629` 中 `gate (full)` 29/29 通过、`gate (quick)` 因取消致整单 failure）与 **`Sage-Native-soul` + `Sage-2.0` + `sage_workflow e03373aa`**（32 包、CI `53261886097` success）达成四仓主干 100% **`Contract Epoch 1.6 (51/51)`** 大一统。
- **诚实红线与未解封边界**：全链路继续死锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（零按次实扣）、**`SAGE_BILLING_PUBLIC_CHECKOUT_ENABLED = False`**（`catalog_checkout_enabled=false`，公开结账维持待开闸态）、**`6` 项 `explicit_gap`**（`cross-site-pricing-retrospective`、`multi-channel-margin-workbench`、`proxy-nps-confidence`、`eu-packaging-epr-compliance-pack`、`customs-hs-tariff-extension`、`cross-carrier-tracking-readonly-service`）与外部平台 **`WR-L2..L4` 写穿透关闭**。

| 六大支柱 / 核验维度 | 2027-01-02 现网实测锁定态（`914 = 908 / 0 / 6`） | 关键实证与诚实边界 |
| :--- | :--- | :--- |
| **`skill`（原子技能）** | **`852 runnable / 0 preparing / 1 explicit_gap`**（共 `853`） | `53/53` 席 · `69/69` 声明式能力 · `117/117` JTBD · `50` 复合剧本；`proxy-nps-confidence` 保持 `explicit_gap` |
| **`workflow`（云端工作流）** | **`40 runnable / 0 preparing / 1 explicit_gap`**（共 `41`） | `ST-001..008` + `ST-901..932` 八大商业引擎（`104` 纯 Decimal 算子）；`ST-009` 永久 `explicit_gap` |
| **`tool_service`（工具服务）** | **`8 runnable / 0 preparing / 1 explicit_gap`**（共 `9`） | WF-9A 新晋 `public-review-collector-service`（Ed25519 实测验签）；`cross-carrier-tracking-readonly-service` 保持缺口 |
| **`knowledge_base`（知识包）** | **`4 runnable / 0 preparing / 1 explicit_gap`**（共 `5`） | `sage-pack-v1` 只读签名包 + `D-54 candidate_pool_only`；`eu-packaging-epr-compliance-pack` 保持缺口 |
| **`workbench`（专业工作台）** | **`2 runnable / 0 preparing / 1 explicit_gap`**（共 `3`） | WF-9A 新晋 `creative-compliance-workbench`、`voc-evidence-workbench`（远端 `claim_check_workbench`）；`multi-channel-margin-workbench` 保持缺口 |
| **`extension_package`（扩展包）** | **`2 runnable / 0 preparing / 1 explicit_gap`**（共 `3`） | WF-9A 新晋 `category-rubric-maternity-baby`、`multi-market-locale-glossary`（Ed25519 验签）；`customs-hs-tariff-extension` 保持缺口 |
| **治理账实与四仓 Epoch 1.6** | **`904` 条三权评审 / `1,808` 条胜任证据 · `FREEZE-D78-v0.4.4-20270102`** | `S-Q4` 已引导 + `compose.sales.yaml` 就位 + `v044-live-verdict.json allPassed=true`；硬锁 `LIVE_CHARGE=False`、`PUBLIC_CHECKOUT=False`、`WR-L2..L4` 关 |

<a id="wave-launch1-public-checkout-closure"></a>

### 1.12 Wave Launch-1：12 档套餐公开开售（支付宝/微信）+ 每日三表财务对账门禁收官实绩（2027-01-02）

- **公开开售开闸（`Sage-2.0 0957b64c`）**：隔离 PG16 `22/22 PASS`（`backendModuleCount=73`、`finishedAt=2027-01-02T11:03:25Z`）后正式开启 **`SAGE_BILLING_PUBLIC_CHECKOUT_ENABLED = True`**，按 `purchase-2026-12` 冻结条款面向 **12 档正式套餐与加油包**（`Pro / Pro+ / Ultra / Teams` 月付/年付 8 档 + `1k / 5k / 10k / 50k` 加油包 4 档）开放 **支付宝（`alipay`）与微信（`wechat`）** 一次性购买（到期不自动续费，`card / google_pay / apple_pay` 禁用；客服邮箱 `support@sagegogo.com`）。
- **每日三表财务对账门禁**：落地 `reconcile_daily_billing.py` 每日三表对账脚本并达成账实平衡（`daily_reconciliation_balanced=true`、`probes_all_zero=true`），零探针残余。
- **独立公网复核（`2027-01-02T11:30:19Z` PASS）**：① `GET /api/billing/catalog` HTTP 200（`checkout_enabled=true`、`mode="development"`、`blockers=[]`、`enabled_channels=["alipay","wechat"]`、12 档可购 SKU、`verify_1c` / `"0.01"` / `amount_minor==1` 均为 `0`）；② `GET /api/store/v1/catalog` 维持 **`914 = 908 runnable / 0 preparing / 6 explicit_gap`**；③ `GET /releases/latest-mac.json` `currentRelease="0.4.4"`。
- **诚实红线与保留锁**：继续硬锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（Wave-4 按次实扣保护锁）、**`LIVE_REFUND = False`**（前台自助退款与线上 API 直退关闭，人工核验原路退回）、**`6` 项 `explicit_gap`** 与外部平台 **`WR-L2..L4` 写穿透关闭**；该波历史阶段 `/api/billing/catalog` 曾实测 `mode="development"` 且 `raci-roster.yaml` 尚未回写，两项均已于下方 §1.13 Wave Launch-2 完成生产模式对齐与台账闭环。

<a id="wave-launch2-production-mode-closure"></a>

### 1.13 Wave Launch-2：Store 生产模式对齐与 S-Q4 台账闭环（2027-01-02）

- **Store 生产模式上线（`Sage-2.0 30b3de9a` / `v0.4.4-cloud`）**：隔离 PG16 `22/22 PASS`（`backendModuleCount=73`、`worktreeClean=true`、`finishedAt=2027-01-02T12:51:10Z`），仅单容器重启 `app` 切换生产目录模式，每日三表财务对账平衡（`daily_balanced=true`、`probes_nonzero=0`）。
- **独立公网复核（`2027-01-02T12:55:54Z` 14/14 PASS）**：`GET /api/billing/catalog` HTTP 200（`mode="production"`、`checkout_enabled=true`、`blockers=[]`、`enabled_channels=["alipay","wechat"]`、12 档可购 SKU、`verify_1c` / `"0.01"` / `amount_minor==1` 均 `0`）；`GET /api/store/v1/catalog` 维持 **`914 = 908 runnable / 0 preparing / 6 explicit_gap`**；`GET /releases/latest-mac.json` `currentRelease="0.4.4"`。
- **S-Q4 台账闭环与灵魂仓签发**：回写 [raci-roster.yaml](../governance/raci-roster.yaml) `blocked_on_human_input: false`（`sage_ops / sage_risk / sage_finance` 三权互斥角色组已落库，零 PII），同步签发灵魂仓 Release **`v0.4.4`**；继续硬锁 **`LIVE_CHARGE=False`**、**`LIVE_REFUND=False`**、**`6 explicit_gap`** 与 **`WR-L2..L4` 关**。

---

## §2 Store `6+2` 工作流逐条活水激活与 `ST-002 / ST-005` 解锁规格表

<a id="store-6-plus-2-activation-spec"></a>

本节承接 [月底发版 MVP 6+2 施工档案](./mvp-store-workflows-assembly-dossier-2026-12-25.md) 与 [创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md)，锁定 6 条已签正式价 `RUNNABLE` 工作流的逐条 `SDP-01` 活水供给参数与成本硬顶，明确 `ST-002 / ST-005` 后端执行器晋升契约，并重申 `ST-009` 永久阻断边界。

### 2.1 MVP 6 条 `RUNNABLE` 工作流逐条活水激活规格表

以下 6 条工作流的正式 Credits 定价已于 `2026-12-25` 由创始人签认；单次运行外部采集预算硬顶 `max_budget_cny` 全部以 `NonNegativeDecimalString` 编码并严格满足 **`max_budget_cny <= credits × 0.025`**（守住 `<= ¥0.025/Cr` 单位成本红线，在 `UD-29` 商业口径下确保 `>= 75%` 毛利率底线，禁止任何二进制浮点参与预算或结算）：

| Store 编号 / Canonical Slug | 批次与 Soul 绑定（`seat_id`） | 正式 Credits | 消费 `slice_kind`（精确枚举） | `min_sample_count` | `max_staleness_hours` | 单次 `max_budget_cny`（`<= Cr × 0.025`） | 活水激活与低样本 / 质量硬守卫 |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: | :--- |
| **`ST-003`** / `data-collect` | MVP-P0 · `CB-FC-003` (`D06-11`, `AGT-006`) | **20 Cr** | 全部 5 类切片按需单选（主路由入口） | `10`（`ReviewSlice` 为 `30`） | `24`（趋势切片 `168`） | **`"0.50"`**（`= 20 × 0.025`） | `SDP-01` 统一按需采集主入口；强制 24h 幂等键、零私有店铺 OAuth 与 `G1..G4` 全绿 |
| **`ST-006`** / `user-sentiment-analysis` | MVP-P0 · `CB-FC-002` (`D02-01`, `AGT-006`) | **200 Cr** | `ReviewSlice` | `30` | `72` | **`"5.00"`**（`= 200 × 0.025`） | `sample_count <= 29` 自动触发 `released_low_sample_zero_credit`；`G2` `UntrustedEvidenceBlock` 防注入 |
| **`ST-007`** / `voc-opportunity-insight` | MVP-P0 · `CB-FC-001` (`D04-06`, `AGT-006`) | **200 Cr** | `ReviewSlice` + `TrendBenchmarkSlice`（可选 `CompetitorListingSlice`） | `30`（评论）/ `15`（趋势） | `72`（评论）/ `168`（趋势） | **`"5.00"`**（`= 200 × 0.025`） | 评论样本 `<= 29` 零扣释放；原话强制携带 `merkle_sha256` 与 `dataset_version_id` 溯源 |
| **`ST-008`** / `voc-nps-estimation` | MVP-P1 · `CB-FC-004` (`D04-06`, `AGT-006`) | **150 Cr** | `ReviewSlice` | `30`（`< 8` 拒统计推断） | `72` | **`"3.75"`**（`= 150 × 0.025`） | `< 8` 锁 `statistical_inference_allowed: false` 并返 `INDETERMINATE_MISSING_INPUT`；确定性统计禁 LLM 心算 |
| **`ST-004`** / `ad-diagnosis` | MVP-P1 · `CB-FC-006` (`D04-12`, `AGT-023`) | **200 Cr** | `AdCreativeSignalSlice` + `TrendBenchmarkSlice` | `20`（广告）/ `15`（趋势） | `24`（广告）/ `168`（趋势） | **`"5.00"`**（`= 200 × 0.025`） | 强制 `transparency_library_verified: true`；绑定 `gross_margin_breakeven_roas` 核算器且锁死 `read_only` |
| **`ST-001`** / `content-review` | MVP-P1 · `CB-FC-005` (`D04-09`, `AGT-030`) | **10 Cr** | `CompetitorListingSlice` + `ReviewSlice` | `10` | `72` | **`"0.25"`**（`= 10 × 0.025`） | 强绑 `listing_compliance_threshold` 确定性核验与 `G3` `medical_claim_capped: true`；仅出审校报告禁改线上详情 |

### 2.2 单位经济毛利红线与 Wave E 控制面校准前提

1. **单位成本硬约束与 `>= 75%` 毛利守卫**：上表 6 条工作流的 `max_budget_cny` 全部严格落于 `credits × 0.025` 闭区间上界以内，与受锁契约中 `UnitCreditCostCeilingCny` 正则（`<= "0.025"` CNY/Credit）双向锁定；当请求命中 `200 fresh_lake_hit` 时，外部采集可变成本降为 `"0.00"`，进一步放大平台综合毛利缓冲。
2. **Wave E 源码校准前置项**：6 条工作流切入 `Stage 3` 前，下游 `Sage-2.0` 必须在专属分支同步完成三项前置动作：① 按 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) 修正 `store_v2_registry.py` 中 6 处 `soul_capability_ids` 漂移；② 在 `store_catalog.py` 将 6 条正式定价的 `price_placeholder` 切为 `False`（保留 `ST-002 / ST-005` 占位锁）；③ 开通 3 名互异生产 `is_staff`（`zhi-yin` / `li-liang` / `zhou-jian`）走完 `/internal/store-official/` 五门终裁。

### 2.3 `ST-002 商品分镜 (storyboard)` 与 `ST-005 爆款复刻 (viral-remake)` 后端执行器晋升契约（`preparing` → `RUNNABLE`）

现行 `Sage-2.0:backend/store_v2_registry.py` 中 `ST-002`（`storyboard`，归属 `AGT-030` 叙事）与 `ST-005`（`viral-remake`，归属 `AGT-032` 点火 / `AGT-030` 协同）原为 `declarative_preview` 声明式预览（2026-12-28 创始人于下述 [§3.4](#wave-m-pricing-addendum) 增补核定二者正式单价 `300 Credits / 次` 并解除占位锁，**`2026-12-29` Wave M-3 已于 `Sage-2.0 4b68e104` 开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1` 经生产三权五门正式翻牌上架为 `listed / runnable`，保持 `LIVE_CHARGE=False`**）。二者从 `preparing` 晋升并维持 **`RUNNABLE`** 必须持续满足以下五项不可豁免的后端执行器硬契约：

1. **三切片联合供血契约**：后端执行器必须联合消费 **`ViralContentSlice` + `CompetitorListingSlice` + `AdCreativeSignalSlice`** 三类已过 `G1..G4` 白银净化闸的黄金切片，全部外部脚本、标题、卖点与广告原话必须封装于 `UntrustedEvidenceBlock`（`instruction_execution_allowed: false`），并附带完整 `dataset_version_id` 与 `merkle_sha256` 溯源锚点。
2. **强制视觉模态守卫（`storyboard_modality` 禁幻觉镜头）**：后端执行器必须经 `WorkflowEvidenceBundleResponse`（`bundle_id: WEB-YYYYMMDD-W*`，严守 `max_budget_cny <= quoted_credits * 0.025` 与 `actual_total_cost_cny <= max_budget_cny`）并配合 `SliceReplayProofResponse`（`RG-01..07` 零外网重放证明）校验输入切片的视觉证据等级枚举 **`storyboard_modality`**（`["multimodal_frames", "transcript_grounded", "caption_only", "not_applicable"]`），凡 `storyboard_modality != "multimodal_frames"` 均由 Schema 强制锁死 `visual_frames_abstained: true`，严禁在无关键帧视觉证据时让模型编造分镜画面、运镜景别或色板参数：

| `storyboard_modality` 枚举值 | 可获取的上游证据形态 | 允许输出产物范围 | 强制防幻觉机器断言 |
| :--- | :--- | :--- | :--- |
| **`multimodal_frames`** | 经抽帧校验的多模态关键帧视觉证据 + 时轴字幕 + 结构化钩子 | 完整分镜表（镜头号、画面构图、口播文案、节奏时长与卖点对齐） | `visual_frames_abstained: false`；每帧须绑定切片 `keyframe_ref` 与 `SliceReplayProofResponse` 证据句柄 |
| **`transcript_grounded`** | 仅有脱敏口播转写文本与互动节奏指标，无关键帧画面证据 | 仅允许输出「口播脚本结构、信息钩子序列与画面拍摄建议占位」 | **强制 `visual_frames_abstained: true`**；**硬禁止编造原片视觉镜头、场景布光或人物动作描述** |
| **`caption_only`** | 仅有脱敏标题、字幕短摘、前 3 秒钩子标签与互动元数据，无完整转写与关键帧 | 仅允许输出「题材钩子框架与待补采素材清单」 | **强制 `visual_frames_abstained: true`**；对缺失分镜细节诚实声明弃权，禁补写具体台词或画面 |
| **`not_applicable`** | 非视频分镜类工作流轮廓（如纯文本评价洞察、合规审校） | 仅输出文本/结构化诊断产物，不生成任何分镜镜头描述 | **强制 `visual_frames_abstained: true`**；阻断无关流程误触发视觉分镜生成 |

3. **知识产权与受监管医疗宣称双重拦截**：
   - 凡涉及商品尺寸、重量、标题字数或平台硬性图文阈值，必须调用 [四大确定性核算器契约](../contracts/sage-deterministic-calculators-v1.schema.json) 中的 **`listing_compliance_threshold`**；
   - 同步叠加 `G3` **`medical_claim_capped: true`**（拦截疾病治疗、功效绝对化与受监管医疗/保健宣称）及 IP 商标/版权指纹防抄袭守卫——输出脚本严禁逐字抄录竞品受版权保护台词、商标徽标或品牌特有口号，命中高危风险直接拦截或标红退回人工修改。
4. **成本与保本 ROAS 确定性核算委托（零 LLM 心算）**：
   - 凡 `ST-002` / `ST-005` 附带投流测算、素材制作投入产出或爆款复刻盈利测算环节，**必须强制委托 `gross_margin_breakeven_roas`** 确定性纯函数（`ROUND_HALF_UP`、`DecimalString` / `MinorUnitInt`、显式币种），**零 LLM 算术心算**；
   - 当输入缺少售价、落地成本或平台佣金等任一必需字段时，必须诚实返回 **`INDETERMINATE_MISSING_INPUT`**，严禁估算占位数字。
5. **三权五门终裁与晋升验收矩阵**：

| `ST-002 / ST-005` 晋升核验项 | 强制通过判据（缺一不可） | 负例注入与阻断验证 |
| :--- | :--- | :--- |
| **三切片联合供血与注入隔离** | `ViralContentSlice` + `CompetitorListingSlice` + `AdCreativeSignalSlice` 全过 `G1..G4` 且封装 `UntrustedEvidenceBlock` | 注入含指令劫持文本的评论/标题，验证原样隔离且零工具越权触发 |
| **视觉模态诚实弃权** | `multimodal_frames` 正常出镜头表；`transcript_grounded` / `caption_only` / `not_applicable` 强制 `visual_frames_abstained: true`，且经 `WorkflowEvidenceBundleResponse` 预算与 `SliceReplayProofResponse` `RG-01..07` 重放校验 | 喂入 `caption_only` 切片并置 `visual_frames_abstained: false` 或超 `quoted_credits * 0.025` 预算，验证服务端 100% 拒绝 |
| **IP / 版权与医疗宣称拦截** | 绑定 `listing_compliance_threshold` + `medical_claim_capped: true` + 品牌词/版权台词查重守卫 | 注入受监管疗效宣称与竞品商标原句，验证 100% 拦截标红 |
| **确定性财务核算委托** | 投流保本测算 100% 委派 `gross_margin_breakeven_roas`，零浮点、零 LLM 心算 | 省略 `landed_cogs` 或 `selling_price`，验证诚实返回 `INDETERMINATE_MISSING_INPUT` |
| **三权五门与注册态升级** | 创始人签认正式 Credits 价（`price_placeholder=False`），经 `/internal/store-official/` 三权（`zhi-yin` / `li-liang` / `zhou-jian`）五门 `publish` 后加入 `RUNNABLE` / `QUOTABLE` | 同人自审被 DB 拦截 `409 SEPARATION_OF_DUTIES_VIOLATION`；未解占位价被拒 `409 GATE_PRICING_PLACEHOLDER_BLOCKED` |

以下为 `ST-002 / ST-005` 处于 `caption_only` 且缺少落地成本输入时的标准诚实弃权输出轮廓（对齐 `WorkflowEvidenceBundleResponse` `WEB-YYYYMMDD-W*` 预算守卫、视觉防幻觉 + 合规拦截 + 零 LLM 心算三闸联动）：

```json
{
  "bundle_id": "WEB-20261227-W000000001",
  "workflow_slug": "storyboard",
  "consumed_slices": ["ViralContentSlice", "CompetitorListingSlice", "AdCreativeSignalSlice"],
  "quoted_credits": 200,
  "max_budget_cny": "5.00",
  "storyboard_modality": "caption_only",
  "visual_frames_abstained": true,
  "abstain_reason": "NO_MULTIMODAL_FRAME_EVIDENCE_VISUAL_SHOTS_FORBIDDEN",
  "compliance_guard": {
    "calculator": "listing_compliance_threshold",
    "medical_claim_capped": true,
    "ip_trademark_overlap_blocked": true
  },
  "economics_guard": {
    "calculator": "gross_margin_breakeven_roas",
    "verdict": "INDETERMINATE_MISSING_INPUT",
    "reason_code": "NEED_INPUT",
    "llm_estimated_numbers_allowed": false
  }
}
```

### 2.4 `ST-009` 永久 `explicit_gap` 阻断重申

重申 **`ST-009`（`cross-site-pricing-retrospective`）** 在 `Sage-2.0:backend/store_v2_registry.py` 中锁定为非 DB 声明式占位条目（`engine_interface_version: "gap-spec-v1"`、`static_supply_state: "explicit_gap"`）：**永久禁止** `SDP-01` 为其签发任何黄金切片、**永久禁止**进入 `AccessPlan`（触发硬拦截码 `EXPLICIT_GAP_NOT_MOUNTABLE`），在 Store 目录与桌面端仅作透明缺口公示，不参与任何切流或激活波次。

### 2.5 `workflow_profile` 8+5 枚举直通与 `ST-009` 422 拒止契约

`WorkflowEvidenceBundleResponse.workflow_profile` 收敛为封闭 **13 项枚举**（5 项逻辑轮廓：`voc_opportunity_chain`、`content_compliance_audit`、`ad_creative_diagnosis`、`product_storyboard_pack`、`viral_remake_pack`；以及下表 8 项 Store V2 官方 Canonical Slug），消除逻辑名与 Store 注册名之间的映射歧义：

| 类别 / Store 编号 | `workflow_profile` 枚举取值 | `WorkflowEvidenceBundleResponse` 行为 | `ST-009` / 越界拒止防线 |
| :--- | :--- | :--- | :--- |
| **`ST-001 / ST-002 / ST-003`** | `content-review`、`storyboard`、`data-collect` | 官方 Slug 直通入包，按 6 维 `StoreExecutionScope` 合成 1..5 类切片 | 预算硬锁 `max_budget_cny <= quoted_credits * 0.025` |
| **`ST-004 / ST-005`** | `ad-diagnosis`、`viral-remake` | 官方 Slug 直通入包；`storyboard`/`viral-remake` 同步受 `storyboard_modality` 守卫 | 非 `multimodal_frames` 强锁 `visual_frames_abstained: true` |
| **`ST-006 / ST-007 / ST-008`** | `user-sentiment-analysis`、`voc-opportunity-insight`、`voc-nps-estimation` | 官方 Slug 直通入包，携带 `dataset_version_id` 与 `bundle_merkle_sha256` | `ReviewSlice <= 29` 低样本零扣、`< 8` 禁统计推断 |
| **`ST-009`（永久阻断）** | `cross-site-pricing-retrospective`（**已移出枚举**） | 拒绝签发任何合成包或切片引用 | 双层 Fail-Closed：Schema 枚举剔除 + `POST /v1/workflows/evidence-bundle` 返回 HTTP **`422`** + `AccessPlan` 拒绝码 **`EXPLICIT_GAP_NOT_MOUNTABLE`** |

---

## §3 5 款只读数据连接器（`AccessPlan` `扩展` 桶 `tool_service`）全景归口表

<a id="five-readonly-connectors"></a>

为使 `Sanbao` 桌面专家与企业工作区能够以标准化、最小权限、可即时撤权的方式直连五类黄金切片，`SDP-01` 在 Store `AccessPlan` 体系下统一抽象为 **5 款只读数据连接器**，一一对应 5 类黄金切片，实现 100% 切片全覆盖。

### 3.1 五款标准只读连接器全景归口表

五款连接器在 `AccessPlan` 线协议（[sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json)）中共享以下六项不可变更的硬锁属性：**`asset_type = "tool_service"`**、**桌面归口桶 = `扩展`**、**`engine_interface_version = "svc-collector-v1"`**、**`permission_tier = "read_only"`**、**`automation_slot = false`**、**所需最小权限范围 = `store.connector.read`**。全部 5 款连接器均已通过 `.sagepack` 编译与 `store-payload` 净室预检并完成 `5/5` 全覆盖挂载：

| 序号 | Store 编号 / 切片码 | 连接器 Canonical Slug | 绑定黄金切片（`slice_kind`） | 归属标准席位（`seat_id`） | 绑定职责槽（`duty_slot_ids`） | 归口能力 ID | 知识层级与半衰期 | 固定契约锁与当前签封态 |
| :---: | :---: | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **1** | **`ST-026` / `SSL-26`** | **`voc-review-radar`** | `ReviewSlice` | `AGT-006`（听澜） | `[SKILL-AGT-006-01, SKILL-AGT-006-03]` | `D06-11` | `K7` · **75d** | `svc-collector-v1` · `read_only` · `automation_slot=false` · `store.connector.read`（`WP-ST-026` · `Sage-2.0 de5a6347` 已挂载） |
| **2** | **`ST-027` / `SSL-27`** | **`viral-content-benchmark`** | `ViralContentSlice` | `AGT-030`（叙事） | `[SKILL-AGT-030-01, SKILL-AGT-030-02]` | `D06-06` | `K7` · **75d** | `svc-collector-v1` · `read_only` · `automation_slot=false` · `store.connector.read`（`WP-ST-027` · `Sage-2.0 de5a6347` 已挂载） |
| **3** | **`ST-028` / `SSL-28`** | **`ad-creative-benchmark`** | `AdCreativeSignalSlice` | `AGT-023`（自航） | `[SKILL-AGT-023-01, SKILL-AGT-023-03]` | `D06-08` | `K7` · **75d** | `svc-collector-v1` · `read_only` · `automation_slot=false` · `store.connector.read`（`WP-ST-028` · `Sage-2.0 de5a6347` 已挂载） |
| **4** | **`ST-029` / `SSL-29`** | **`competitor-listing-sentinel`** | `CompetitorListingSlice` | `AGT-030`（叙事） | `[SKILL-AGT-030-01, SKILL-AGT-030-02, SKILL-AGT-030-03]` | `D04-09` | `K6` · **135d** | `svc-collector-v1` · `read_only` · `automation_slot=false` · `store.connector.read`（`WP-ST-029` · `Sage-2.0 de5a6347` 已挂载） |
| **5** | **`ST-030` / `SSL-30`** | **`category-trend-thermometer`** | `TrendBenchmarkSlice` | `AGT-006`（听澜） | `[SKILL-AGT-006-02]` | `D04-06` | `K5` · **135d** | `svc-collector-v1` · `read_only` · `automation_slot=false` · `store.connector.read`（`WP-ST-030` · `Sage-2.0 de5a6347` 已挂载） |

> **席位与半衰期一致性核验**：全部 5 款连接器的 `duty_slot_ids` 均严格归属对应 `seat_id`（`AGT-006` / `AGT-023` / `AGT-030`，零跨席错挂）；知识半衰期精确落在 `SDP-01` 约束区间内（`K5` 135d ∈ `[90, 180]`、`K6` 135d ∈ `[90, 180]`、`K7` 75d ∈ `[60, 90]`）；任何试图申请 `WR-L1..L4` 写权限的计划在签发端即拒 `PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY`。

### 3.1.1 两款 `Sanbao M04 知识中心` 基准知识包（`sage-pack-v1`）归口表

与 5 款 `扩展` 桶只读连接器互补，`SDP-01` 在 `Sanbao M04 知识中心` 下同步冻结 **2 款签名基准知识包**，共享六项不可变更契约锁：**`asset_kind: "knowledge_base"`**、**`sanbao_bucket: "知识中心"`**、**`engine_interface_version: "sage-pack-v1"`**、**`delivery_mode: "signed_sagepack_archive"`**、**`permission_tier: "read_only"`**、**`automation_slot: false`**（写目标锁定 `candidate_pool_only`，索引清单文件为 `knowledge-pack-index.json`）：

| 序号 | Store 编号 / 切片码 | 基准知识包 Canonical Slug | 归属标准席位（`seat_id`） | 绑定职责槽（`duty_slot_ids`） | 归口能力 ID | 知识层级与半衰期 | 固定契约锁与挂载路径 |
| :---: | :---: | :--- | :---: | :--- | :---: | :---: | :--- |
| **1** | **`ST-031` / `SSL-31`** | **`viral-mechanism-saturation-benchmark`** | `AGT-030`（叙事） | `[SKILL-AGT-030-01, SKILL-AGT-030-02]` | `D06-06` | `K6` · **135d** | `knowledge_base` · `知识中心` · `sage-pack-v1` · `signed_sagepack_archive` · `read_only` · `automation_slot=false`（`WP-ST-031` · `Sage-2.0 de5a6347` 已挂载） |
| **2** | **`ST-032` / `SSL-32`** | **`crossborder-voc-taxonomy-baseline`** | `AGT-006`（听澜） | `[SKILL-AGT-006-01, SKILL-AGT-006-03]` | `D06-06` | `K5` · **135d** | `knowledge_base` · `知识中心` · `sage-pack-v1` · `signed_sagepack_archive` · `read_only` · `automation_slot=false`（`WP-ST-032` · `Sage-2.0 de5a6347` 已挂载） |

### 3.2 `AccessPlan` 挂载描述符、双七维门禁与即时撤权边界

五款连接器下发至 `Sanbao` 时统一携带标准 `svc-collector-v1` 只读挂载描述符（仅引用 TokenVault 安全句柄，零明文密钥入计划或日志）：

```json
{
  "asset_type": "tool_service",
  "access_plan_bucket": "扩展",
  "engine_interface_version": "svc-collector-v1",
  "permission_tier": "read_only",
  "automation_slot": false,
  "required_scope": "store.connector.read",
  "auth_binding_ref": "tokenvault://tenant/sdp01-readonly-handle",
  "revocation_policy": "immediate_zero_grace_period"
}
```

- **双七维门禁不坍缩（`INV-06`）**：云端 `/internal/store-official/` 评审通过仅证明达到 `GATE-ADM-7D`（`M2` 供给准入），桌面端挂载运行前仍须逐维核验 `GATE-RUN-7D`（`mounted / observed / enabled / approved / compatible / authorized / available`），任一必选维为 `false` 即阻断自动派发。
- **`D08-01` 即时撤权与 `#WO-*` 退出锁**：管理员触发 `connector_revoke` 后毫秒级将 `GATE-RUN-7D.authorized` 置 `false`，立即拦停全部未派发步骤（零宽限期）；若存在活跃 `#WO-*` 工单或观察期事项引用该连接器，物理卸载（`uninstall_local_package`）强制被共享依赖计数锁拒绝，仅允许先解绑（`unbind_assignment`）。

### 3.3 全量 15 款上架商业资产（8/8 Store 工作流 + ST-026..032 7 制品）D-12 六组材料与三权五门签认实绩矩阵

依据 [六类能力面向 Sage 的接入与验收标准](../api/sage-standard-six-type-access-and-acceptance-stable.md)（`D-12 E86..E99`）、[创始人供给准入与定价签认单](../governance/supply-admission-founder-signoff-2026-12-25.md) 与 [§3.4 Wave M 增补定价条款](#wave-m-pricing-addendum)，全量 **15 款商业货架资产**（`8/8` Store 工作流 `ST-001..008` + `ST-026..032` 7 款净室制品）均已备齐以下六组 `D-12` 最小准入交付材料，经方案 C 首批 13 款（`2026-12-28 · d72aec0b`）与 Wave M-3 `ST-002 / ST-005`（**`2026-12-29 · Sage-2.0 4b68e104 · STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1 · LIVE_CHARGE=False`**）生产三权五门正式激活上架（**职音** `submitted_by` ≠ **李梁** `verified_by` ≠ **周健** `decided_by`）；公网 `/api/store/v1/catalog` 实测 **32 项货架分布为 `19 runnable / 7 preparing / 6 explicit_gap`**（`0` 敏感词泄漏）：

| `D-12` 材料组 | 15 款资产统一必交核心工件 | 机器预检与独立验收核验判据 |
| :--- | :--- | :--- |
| **1. 身份与来源** | 不可变 `slug@semver`、SPDX/商业许可、`D-63/D-78` 净室声明、Ed25519 `.sagepack` 清单与 `ProvenancePassport` | 静态扫描 `0` 命中红灯仓与真实 ASIN；`manifest` SHA-256 与官方公钥一致 |
| **2. Sage 适配映射** | 桶归属（`工作流` / `扩展` / `知识中心`）、接口契约（`svc-collector-v1` / `sage-pack-v1`）、`seat_id` + `duty_slot_ids` | 过 [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json) 与 [seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json)；禁 `gap-*-v1` |
| **3. 输入与交付** | 6 维 `StoreExecutionScope` 输入、黄金切片交付契约、`K5..K7` 半衰期、`UntrustedEvidenceBlock` 与低样本弃权规则 | 青铜不出湖；`ReviewSlice <= 29` 零扣、`< 8` 拒统计推断；财务合规仅委派确定性纯函数 |
| **4. 接入与生命周期** | `X-Billing-Account` 失败闭合、`read_only` + `automation_slot=false`、24h 幂等、`D08-01` 即时撤权与 `#WO-*` 退出锁 | 缺账务头返 `400`、跨主体返 `403`；撤权毫秒级置 `authorized=false`；在途 `#WO-*` 禁卸载 |
| **5. 用例与证据** | `D-76` 冻结构建、`Stage 3` 跨云 `L3_live_single` 实测 / `DR-01..17` 正反夹具、`D04-05` 24 规则零泄漏实跑记录 | `check_supply_pack_readiness.py --profile store-payload` `0` 命中 `clean=true`；制作自测与独立复验分卷 |
| **6. 支持与责任** | `D-77` 四方责任具名签认（三权互异 `zhi-yin` / `li-liang` / `zhou-jian`）、无利益冲突声明、`unknown_timeout` 接续方案 | 签认含 `subject_sha256` 与 `evidence_refs`；诚实锁定云端证据上限 `M2`（非企业 `M3/M4`） |

#### 全量 15 款商业资产逐项签认实绩与阻断对照组状态矩阵（`2026-12-29 · Sage-2.0 4b68e104`）

| # | Store 编号 / Canonical Slug | 归口桶 | `seat_id` / `capability_id` | 正式定价 / 只读扩展契约属性 | 已验 `L3` 真血实测或 `.sagepack` 脱敏预检证据（`D-12` 组 1–6 核对） | 2026-12-29 生产状态 |
| :---: | :--- | :---: | :---: | :--- | :--- | :---: |
| 1 | `ST-001` / `content-review` | `工作流` | `AGT-030` / `D04-09` | **10 Cr**（`<= ¥0.25` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云默认路径命中 `L3_live_single`（`200 · 0.000000 CNY`）+ `G3` 医疗封顶与合规核算 | **已激活上架 (`listed / runnable`)** |
| 2 | `ST-002` / `storyboard` | `工作流` | `AGT-030` / `D04-09` | **300 Cr**（`<= ¥7.50` · `price_placeholder=false`）· `read_only` | Wave M-3 多切片命中双 `L3_live_single`（`ViralContentSlice` + `CompetitorListingSlice`）+ `visual_frames_abstained` 防幻觉守卫 | **已激活上架 (`listed / runnable`)** |
| 3 | `ST-003` / `data-collect` | `工作流` | `AGT-006` / `D06-11` | **20 Cr**（`<= ¥0.50` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云默认路径命中 `L3_live_single`（`200 · 0.000000 CNY`）+ 5/5 类 1,306 块黄金池全齐套 | **已激活上架 (`listed / runnable`)** |
| 4 | `ST-004` / `ad-diagnosis` | `工作流` | `AGT-023` / `D04-12` | **200 Cr**（`<= ¥5.00` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云默认路径命中 `L3_live_single`（`200 · 0.000000 CNY`）+ 透明库主权与保本 ROAS 核算 | **已激活上架 (`listed / runnable`)** |
| 5 | `ST-005` / `viral-remake` | `工作流` | `AGT-032` / `D04-09` | **300 Cr**（`<= ¥7.50` · `price_placeholder=false`）· `read_only` | Wave M-3 多切片命中三 `L3_live_single`（`ViralContentSlice` + `AdCreativeSignalSlice` + `ReviewSlice`）+ `DR-06` 300Cr 低样本 `released_low_sample_zero_credit` 零扣穿透复验 | **已激活上架 (`listed / runnable`)** |
| 6 | `ST-006` / `user-sentiment-analysis` | `工作流` | `AGT-006` / `D02-01` | **200 Cr**（`<= ¥5.00` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云默认路径命中 `L3_live_single`（`200 · 0.000000 CNY`）+ `DR-06` 18 条零扣释放复验通过 | **已激活上架 (`listed / runnable`)** |
| 7 | `ST-007` / `voc-opportunity-insight` | `工作流` | `AGT-006` / `D04-06` | **200 Cr**（`<= ¥5.00` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云无痕实测达成 `delivered`（双 `L3_live_single`：`ReviewSlice 290` + `TrendBenchmarkSlice 200` · `0.000000 CNY`） | **已激活上架 (`listed / runnable`)** |
| 8 | `ST-008` / `voc-nps-estimation` | `工作流` | `AGT-006` / `D04-06` | **150 Cr**（`<= ¥3.75` · `price_placeholder=false`）· `read_only` | `Stage 3` 跨云默认路径命中 `L3_live_single`（`200 · 0.000000 CNY`）+ `< 8` 拒统计推断与低样本零扣 | **已激活上架 (`listed / runnable`)** |
| 9 | `ST-026` / `voc-review-radar` | `扩展` | `AGT-006` / `D06-11` | `tool_service` · `svc-collector-v1` · `read_only` · `K7` 75d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + 黄金池 `ReviewSlice` 290 块 `L3_live_single` | **已激活上架 (`listed / runnable`)** |
| 10 | `ST-027` / `viral-content-benchmark` | `扩展` | `AGT-030` / `D06-06` | `tool_service` · `svc-collector-v1` · `read_only` · `K7` 75d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + 黄金池 `ViralContentSlice` 458 块 `L3_live_single` | **已激活上架 (`listed / runnable`)** |
| 11 | `ST-028` / `ad-creative-benchmark` | `扩展` | `AGT-023` / `D06-08` | `tool_service` · `svc-collector-v1` · `read_only` · `K7` 75d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + 黄金池 `AdCreativeSignalSlice` 158 块 `L3_live_single` | **已激活上架 (`listed / runnable`)** |
| 12 | `ST-029` / `competitor-listing-sentinel` | `扩展` | `AGT-030` / `D04-09` | `tool_service` · `svc-collector-v1` · `read_only` · `K6` 135d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + 黄金池 `CompetitorListingSlice` 200 块 `L3_live_single` | **已激活上架 (`listed / runnable`)** |
| 13 | `ST-030` / `category-trend-thermometer` | `扩展` | `AGT-006` / `D04-06` | `tool_service` · `svc-collector-v1` · `read_only` · `K5` 135d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + 黄金池 `TrendBenchmarkSlice` 200 块 `L3_live_single` | **已激活上架 (`listed / runnable`)** |
| 14 | `ST-031` / `viral-mechanism-saturation-benchmark` | `知识中心` | `AGT-030` / `D06-06` | `knowledge_base` · `sage-pack-v1` · `read_only` · `K6` 135d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + `D-54 candidate_pool_only` 隔离锁 | **已激活上架 (`listed / runnable`)** |
| 15 | `ST-032` / `crossborder-voc-taxonomy-baseline` | `知识中心` | `AGT-006` / `D06-06` | `knowledge_base` · `sage-pack-v1` · `read_only` · `K5` 135d | `.sagepack` `store-payload` 脱敏 `0` 命中 `clean=true` + `D-54 candidate_pool_only` 隔离锁 | **已激活上架 (`listed / runnable`)** |
| 阻断 | `ST-009` / `cross-site-pricing-retrospective` | 无（缺口） | 未签发 / `explicit_gap` | `gap-spec-v1` · 永久禁签入 `AccessPlan` | 双层 Fail-Closed 拒止（Schema 剔除 + `HTTP 422` + `EXPLICIT_GAP_NOT_MOUNTABLE`） | **永久 `explicit_gap`** |

- **2026-12-29 生产三权五门全量激活上架（`2026-12-29 · Sage-2.0 4b68e104 · 15 款商业资产 · 公网 32 项 19 runnable / 7 preparing / 6 explicit_gap · STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1 · LIVE_CHARGE=False`）与诚实边界硬约束**：15 款商业资产（`8/8` Store 工作流 + `7` 款 `ST-026..032` 制品，均 `price_placeholder=false`）已由 3 名互异生产 `is_staff`（**职音**提报 ≠ **李梁**独立复核 ≠ **周健**终裁）在 `/internal/store-official/` 逐项走完五门终裁，公网 `/api/store/v1/catalog` 32 项分布实测 **`19 runnable / 7 preparing / 6 explicit_gap`**（`ST-009` 永久 `explicit_gap`、`0` 敏感词泄漏）；激活为 `listed` 仅代表 `GATE-ADM-7D` 云端准入（`M2`），全程仍硬锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**、`automation_slot = false` 与 `WR-L2..L4` 外部写关闭。

### 3.4 Wave M 创始人增补定价签认条款（2026-12-28）

<a id="wave-m-pricing-addendum"></a>

依据创始人 `2026-12-28` 书面拍板，本增补条款在保持 [docs/contracts/](../contracts/README.md) 既有 `[0..43]` 44 份 `Epoch 1.4` 受锁契约与 [2026-12-25 历史签认单 `§1–§5`](../governance/supply-admission-founder-signoff-2026-12-25.md) 零字节改动的前提下，正式解除 `ST-002` 与 `ST-005` 的占位价锁，作为 Wave M-3 生产三权五门翻牌上架的唯一治理定价依据：

| Store 编号 / Canonical Slug | 正式核定 Credits（解占位锁） | 单次成本红线（`UD-29 <= ¥0.025/Cr`） | 引擎接口 | 主责席位与协同职责槽归口 | 绑定能力与数据底座能力 | 当前诚实状态 |
| :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| **`ST-002`** / `storyboard`（商品分镜） | **`300 Credits / 次`**（`price_placeholder = False`） | **`<= ¥7.50`** | `mcp-v1` | 主责 **`AGT-030`**（`SKILL-AGT-030-01..03`） | `D04-09` + 数据底座 `D06-06` | **2026-12-29 Wave M-3 已激活上架（`listed / runnable` · `Sage-2.0 4b68e104` · 双 `L3_live_single` + `visual_frames_abstained` 守卫 · `LIVE_CHARGE=False`）** |
| **`ST-005`** / `viral-remake`（爆款复刻） | **`300 Credits / 次`**（`price_placeholder = False`） | **`<= ¥7.50`** | `mcp-v1` | 主责业务席 **`AGT-032`**（属 24 确认槽外席位，严禁为该席位虚构未登记职责槽编码；协同挂载 `AGT-030` `SKILL-AGT-030-01/02` 与 `AGT-023` `SKILL-AGT-023-01`） | `D04-09` + 数据底座 `D06-06 / D06-08` | **2026-12-29 Wave M-3 已激活上架（`listed / runnable` · `Sage-2.0 4b68e104` · 三 `L3_live_single` + `DR-06` 300Cr 低样本零扣穿透复验通过 · `LIVE_CHARGE=False`）** |

**Wave M 上架前置三道不可豁免护栏**：
1. **产物防幻觉、合规拦截与净室尾注**：`storyboard-kit.md` 与 `viral-remake-kit.md` 必须强制输出 `visual_frames_abstained` 防画面幻觉声明、版权/医疗宣称拦截结论及 `GDS-*` / `merkle_sha256` 审计尾注，并全量通过 `D04-05` 24 条卖家脱敏规则零泄漏核验。
2. **`ST-005` 低样本独立穿透零扣**：`ST-005` 消费三切片中凡 `ReviewSlice` 实得 `sample_count <= 29`，必须独立穿透触发 `released_low_sample_zero_credit`（零扣 `300 Cr`，严禁部分或全额扣减）。
3. **全局隔离锁与治理遗留项保留**：生产持续锁死 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`（零真钱实扣）、`ST-009` 永久维持 `explicit_gap` 禁止签入 `AccessPlan`，治理台账 §八中的 `STORE-16 / XREPO-06 / SOUL-26 / SOUL-27` 保持原位留存不予销项。

> **Wave M-3 生产翻牌收口与诚实边界声明（2026-12-29）**：`ST-002` 与 `ST-005` 已于 **`2026-12-29`** 在生产控制面 **`Sage-2.0 4b68e104`** 开启 `STORE_SDP01_MULTISLICE_BUNDLE_ENABLED=1`、经既有三权五门（`zhi-yin` 提报 ≠ `li-liang` 独立复核 ≠ `zhou-jian` 终裁）正式激活上架（`listed / runnable`，`300 Cr`，`price_placeholder=False`），全站三权五门已上架商业资产升至 **15 项**（`8/8` Store 工作流 + `7` 款 `ST-026..032` 制品，公网 32 项 `19 runnable / 7 preparing / 6 explicit_gap`）；生产全程持续硬锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`（零真钱实扣）、`ST-009` 永久 `explicit_gap`，且治理台账 §八 `STORE-16 / XREPO-06 / SOUL-26 / SOUL-27` 四项遗留追踪原位保留不销项。

### 3.5 五款连接器退出动作锁与工业化预检命令

| 退出动作代码 | 对五款只读连接器的作用范围 | `#WO-*` 共享依赖与在途运行保护规则 |
| :--- | :--- | :--- |
| `disable_capability` | 将 `GATE-RUN-7D.enabled` 置 `false`，停止新任务调用 | 已派发在途 `StoreRun` 按 `D08-08` 双事实独立收口，不误删本地缓存 |
| `unbind_assignment` | 解除特定 `AGT-*` 职责槽或工作区对该连接器的绑定 | 若其他席位或活跃 `#WO-*` 仍引用，底层连接器保持挂载就绪 |
| `revoke_authorization` | 吊销 TokenVault 句柄，毫秒级置 `GATE-RUN-7D.authorized=false` | 零宽限期立即拦停未派发步骤，历史只读切片与审计日志完整保留 |
| `uninstall_local_package` | 移除桌面端本地 `.sagepack` 归档与只读连接器描述符 | 存在未结案 `#WO-*` 或观察期事项引用时硬性拒绝卸载，须先解绑 |

补齐剩余 2 款连接器（`competitor-listing-sentinel`、`category-trend-thermometer`）并复验全部 5/5 连接器 `.sagepack` 时，统一使用本仓只读工业化装配工具链验证 `0` 违规与 `clean=true`：

```bash
python3 scripts/compile_supply_to_sagepack.py --help
python3 scripts/check_supply_pack_readiness.py --profile store-payload --help
```

---

## §4 `Sanbao` 桌面端三通道受血与静脉回流闭环

<a id="sanbao-three-channel-and-venous-loop"></a>

`Sanbao` 桌面端作为卖家经营主场，通过「**动脉入站观察轨（`M05` Track 4）** + **知识半衰期治理层（`M04`）** + **成果复盘与隐私门控静脉回流（`M06` Tab 2 + `M13`）**」三通道与 `SDP-01` 和 `Sage-2.0` 协同，全程捍卫 `INV-01`（不自动建事项）、`D-54`（不污染正式知识库）与 `INV-12`（30s 冷启动零遥测）。

```text
                [SDP-01 黄金五类切片 & 异动检测]
                 │                            │
     (通道 1: 只读入站信号)         (通道 2: K5..K8 知识供给)
                 ▼                            ▼
[M05 收件箱 Track 4: WR-L0]     [M04 知识中心: candidate_pool_only]
  · auto_create_matter=false      · K5/K6 [90,180]d | K7/K8 [60,90]d
  · Sanbao case_dedupe_key        · 到期降级 stale_requires_reverification
  · UntrustedEvidenceBlock        · 严禁覆盖 sage_pack 官方只读规则
                 │                            │
                 └──────▶ (真人显式立项) ──────┘
                                 ▼
                [BusinessMatter 9 态闭环执行与交付]
                                 │
              (通道 3: 静脉回流 · >=14d 人工复盘 + M13 显式同意)
                                 ▼
[M06 Tab 2 人工复盘] ─▶ [M13 显式可撤回开关] ─▶ [D04-05 脱敏]
                                                     │
                                                     ▼
  [Sage-2.0 PG 主账本先写 (ledger_persisted_first=true)] ─▶ [SDP-01 有界权重微调]
    · controlled-comparison: delta ∈ [-0.25, +0.25]         · prohibited_auto_promotion=true
    · unattributable       : delta ∈ [-0.05, +0.05]         · d54_target_tier=candidate_pool_weight_only
```

### 4.1 通道一：`M05` 收件箱轨道 4（`InboundSignalEnvelope` 只读观察与去重）

1. **只读隔离与零自动立项**：外部市场异动经 [sage-inbound-signal-envelope-v1.schema.json](../contracts/schemas/sage-inbound-signal-envelope-v1.schema.json) 投递至 `Sanbao` `M05` 收件箱第 4 轨，强制锁死四重边界：`triage_boundary.write_risk_level = "WR-L0"`、`target_inbox_track = "inbox_track_4_signal"`、`auto_create_matter_allowed = false`、`requires_human_initiative_decision = true`。任何入站信号均**不得**自动创建 `BusinessMatter` 或触发 `WR-L1..L4` 写动作。
2. **`Sanbao` 主权去重键（`case_dedupe_key`）**：落实 `T03` `D02-03` 创始人终局裁定（入站去重主源唯一锁死 `Sanbao` `control_plane`），`Sanbao` 在接收入站信封的 `dedupe_control.dedupe_key` 与 `dedupe_window_hours`（`1..720`）后，结合本地租户与 6 维 `operating_scope_sha256` 生成并持久化由 **`Sanbao` 独占主权的 `case_dedupe_key`**，在窗口期内对重复异动执行幂等折叠，杜绝同类信号刷爆工作台。
3. **间接提示词注入沙箱**：信封内摘要字段 `untrusted_evidence_excerpt` 恒锁定 `instruction_execution_allowed: false`、`bidi_and_html_stripped: true` 与 `sanitized_by_gate: "G2"`，前端以纯数据卡片渲染，绝不拼入系统提示词或触发隐式工具调用。

### 4.2 通道二：`M04` 知识中心 `K5–K8` 半衰期衰减与 `D-54` 候选池隔离

| 知识层级与适用切片 | 强制半衰期窗口 | 到达半衰期后自动降级状态 | `M04` 展示与消费硬守卫 |
| :--- | :---: | :--- | :--- |
| **`K5` / `K6`**（`TrendBenchmarkSlice` 135d、`CompetitorListingSlice` 135d） | `[90, 180]` 天 | **`stale_requires_reverification`** | 标注「已过期需复核」，阻断作为高风险定价、选品或合规放行的唯一依据 |
| **`K7` / `K8`**（`ReviewSlice` 75d、`ViralContentSlice` 75d、`AdCreativeSignalSlice` 75d） | `[60, 90]` 天 | **`stale_requires_reverification`** | 强制提示重新触发 `Resolve-or-Collect` 刷新切片；未刷新前仅允许作为历史参考视图 |
| **`D-54` 写入落点隔离** | 全周期恒定 | `write_target: "candidate_pool_only"` | 全部来自 `SDP-01` 的市场证据切片仅落入候选证据池，**严禁直写正式知识库**或改写只读 `sage_pack`（越权写固定拒 `403 knowledge-sage-pack-read-only`） |

### 4.3 通道三：`M06` 成果复盘 Tab 2 + `M13` 隐私门控 → `OutcomeFeedback` 静脉回流

经营事项完结并度过观察期后，反哺证据检索排序权重的静脉回流必须顺序穿过四道不可绕过的硬锁（契约见 [sage-outcome-feedback-v1.schema.json](../contracts/schemas/sage-outcome-feedback-v1.schema.json)）：

| 顺序闸门 | 桌面表面 / 权威主体 | 强制机器字段与阈值锁 | 违规阻断与隐私保护动作 |
| :---: | :--- | :--- | :--- |
| **1. 人工复盘门槛** | `M06` Tab 2（`M06_outcomes_review_tab`） | `observation_window_days >= 14`、`reviewer_kind: "human"`、`verdict ∈ {met, missed}`、`attribution_grade ∈ {controlled-comparison, unattributable}` | 观察窗 `< 14` 天或非真人自动评定在本地即刻拒绝生成 `OutcomeFeedback` |
| **2. 零遥测显式同意** | `M13` 隐私设置（`M13_settings_privacy_export`） | 守死 `zero_telemetry_default_preserved: true`（`INV-12` 30s 冷启动零外发）；仅当 `explicit_opt_in: true` 且 `revocable_at_m13: true` 方允许外发 | 默认关闭；用户在 `M13` 随时撤回后立即阻断所有新增外发，本地复盘记录 100% 保留可用 |
| **3. 脱敏与 PG 先写** | `D04-05` 24 规则集 → `Sage-2.0` PostgreSQL | `pii_stripped`、`seller_internal_identifiers_stripped`、`real_asin_stripped`、`raw_bronze_excluded` 全为 `true`；`ledger_authority: "sage_2_0_postgresql"` 且 **`ledger_persisted_first: true`** | 任一脱敏项为假或 `Sage-2.0` PostgreSQL 账本落盘失败时，严禁向 `SDP-01` 推送权重更新 |
| **4. 有界微调与 `D-54` 锁** | `SDP-01` 候选池权重引擎 | `controlled-comparison` 锁定 **`delta ∈ [-0.25, +0.25]`**；`unattributable` 自动收紧至 **`delta ∈ [-0.05, +0.05]`**；硬锁 **`prohibited_auto_promotion: true`** 与 `d54_target_tier: "candidate_pool_weight_only"` | 超界 `delta` 或试图晋升正式知识库被 Schema 与服务端双层硬拒 |

### 4.4 桌面三通道联调必过正反验收用例

| 用例编号 | 覆盖通道 | 注入条件与测试动作 | 期望硬断言（`Sanbao` + `Sage-2.0`） |
| :---: | :--- | :--- | :--- |
| **`SB-CH1-01`** | `M05` Track 4 | 推送合法 `InboundSignalEnvelope`（`WR-L0`）与窗口内重复信封 | 首条入 Track 4 且零自动建事项；次条命中 `Sanbao` `case_dedupe_key` 幂等折叠；篡改 `WR-L2` 直接拒收 |
| **`SB-CH2-01`** | `M04` 知识中心 | 注入超期 `K7`（>75d）与 `K5`（>135d）切片，并尝试写入 `sage_pack` | 自动降级 `stale_requires_reverification`；试图改写 `sage_pack` 返 `403 knowledge-sage-pack-read-only` |
| **`SB-CH3-01`** | `M06` + `M13` | 观察期 13d 复盘、未开 `M13` 开关、开启后撤回、`unattributable` 传 `delta: 0.12` | 四类负例 100% 拦截；冷启动 30s 抓包 `0` 外发；仅 `>= 14d` 人工 + `M13` 开启 + PG 先写后方允许 `[-0.05, +0.05]` 回流 |

### 4.5 `OutcomeFeedback` 静脉回流标准轮廓（`unattributable` 自动收紧示例）

以下脱敏示例展示经 `M06` Tab 2 人工复盘与 `M13` 显式同意门控后、先写 `Sage-2.0` PostgreSQL 主账本再向 `SDP-01` 候选池回流的标准载荷（精确对齐 [sage-outcome-feedback-v1.schema.json](../contracts/schemas/sage-outcome-feedback-v1.schema.json)）：

```json
{
  "feedback_id": "OFB-20261227-SYN001",
  "matter_id": "MAT-SYN-0001",
  "source_module_ref": {
    "review_surface": "M06_outcomes_review_tab",
    "consent_surface": "M13_settings_privacy_export"
  },
  "review_outcome": {
    "verdict": "met",
    "attribution_grade": "unattributable",
    "observation_window_days": 14,
    "reviewer_kind": "human"
  },
  "nmem_weight_delta": {
    "target_slice_kind": "ReviewSlice",
    "target_dataset_version_id": "GDS-20261227-SYN001",
    "delta": 0.04,
    "ledger_authority": "sage_2_0_postgresql",
    "ledger_persisted_first": true,
    "prohibited_auto_promotion": true,
    "d54_target_tier": "candidate_pool_weight_only"
  },
  "telemetry_consent_gate": {
    "zero_telemetry_default_preserved": true,
    "explicit_opt_in": true,
    "revocable_at_m13": true
  }
}
```

---

## §5 `Contract Epoch 1.5` 正式晋升与 `D-84` 六道准出闸门（`G-1` ～ `G-6`）

<a id="d84-promotion-gates"></a>

依据 `D-84` 三仓拓扑与 [双产品分波演进路线图与三仓锁步发版列车](../architecture/sage-roadmap-release-train-and-compatibility-stable.md)，`SDP-01` 规范、本施工蓝图及 4 份数据底座 Schema 已于 `2026-12-29` 正式晋升为跨端受锁的 **`Contract Epoch 1.5`（48 份受锁契约 / 26 份 Schema）**，并在严格守住既有 `[0..43]` 44 份 `Epoch 1.4` 契约零字节改动的前提下为 `Sanbao` 设立受 6 项机器断言守护的 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗口：

| 闸门编号 | 闸门名称 | 主责仓库 | 刚性准出判据与实证交付物 | 当前实态 |
| :---: | :--- | :--- | :--- | :---: |
| **`G-1`** | **宪法签认与基线冻结闸** | `Sage-Native-soul` | 正式签认 `SDP-01` 双循环规范、本激活蓝图、`7×7` 结算语义、`ST-002/005` 模态守卫及 `M13` 遥测同意边界；同步刷新 [CONSTITUTION.md](../../CONSTITUTION.md) 与 [constitution-manifest.json](../constitution-manifest.json)（`contract_epoch: "1.5"`、`48` 份受锁契约 / `26` 份 Schema），保持 `SVC-01..08` / `M01..M13` / `D-01..D-88` 零膨胀 | **已完成（`2026-12-29`）** |
| **`G-2`** | **正式契约与净室全绿闸** | `Sage-Native-soul` | `gate_data_substrate_contracts.py --self-test` 26/26（11 正 `P01–P11` + 15 反 `N01–N15`）与 `check-contracts.mjs --self-test`（`48 pinned files verified` + `9/9 tamper probes intercepted`）全绿返回 `rc=0`；`EXPECTED_SUPPLY_ROSTER` 锁定 7 件 `.sagepack`（5 连接器 + 2 基准知识包）全部通过 `store-payload` 净室预检（`0` 命中、`clean=true`）且 `check-governance-ledger.py` 全绿 | **已验证（`Epoch 1.5`）** |
| **`G-3`** | **契约迁入与纪元升锁闸** | `Sage-Native-soul` | 将 4 份 `SDP-01` Schema 正式迁入 [docs/contracts/schemas/](../contracts/README.md)（`$id` 统一为 `urn:sage:contracts:data-substrate:*`、`contract_version: "1.5"`，原候选 Schema 子目录物理移除），重算 [contracts-pin.json](../contracts/contracts-pin.json) 升级为 `Epoch 1.5`（`48/48`），既有 `[0..43]` 44 份 `Epoch 1.4` 契约零字节改动、100% 向后兼容 | **已晋升（`48/48`）** |
| **`G-4`** | **控制面受血与三态切流闸** | `Sage-2.0` | 落地 `SDP01BridgeClient`（`egress:3128` 单域 443 白名单 + Bearer + HMAC + 300s 防重放 + 24h 幂等）、`STORE_DATA_SUBSTRATE_MODE` 三态切换与 `Stage 2` 影子对比全绿、PG `7×7` 结算与 `ReviewSlice <= 29` 零扣回归通过，锁步消费 `Epoch 1.5 (48/48)` 并保持 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False` | 生产已切入 **`Stage 3: sdp01_live_primary`**（`2026-12-29` Wave E-3A 控制面 **`cd5bb065`**、`Epoch 1.5 48/48`、`K7/K8=168h` / `K5/K6=720h` 鲜度分层、`30/31` 容器零重启 × Wave E-3B `SDP-01` 数据底座 **`8c44d15e`** · 4 份正式 Schema 同步 · 每日 `05:15 CST` 三段门禁自动保鲜刷新 `5/5 GDS-20261229-*` · `87/87` 容器零重启 · 纯净 5/5 `L3_live_single` 1,306 块 / `0` 条 `L2` · `ST-001/002/005/007` 无参跨云 `L3_live_single` 零成本命中 · `ST-007` `delivered`、`ST-002` `visual_frames_abstained`、`ST-005` `DR-06` 300Cr 低样本零扣穿透复验通过 · `LIVE_CHARGE=False`），**15 项商业资产**（`8/8` Store 工作流 + `7` 款 `ST-026..032`）三权五门已激活上架（公网 32 项 **`19 runnable / 7 preparing / 6 explicit_gap`**，`ST-009` 永久 `explicit_gap`），方案 B `sagegogo.com` + `www.sagegogo.com` ECDSA (`YE1`) TLS 零停机自动续期至 **`2027-03-28`** 且 `certbot renew --dry-run` 演练通过 |
| **`G-5`** | **桌面 `D-84` 过渡窗与三通道闸** | `Sanbao` | 按 `D-84` 处于 **`EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`** 严格子集兼容过渡窗（校验 `[0..43]` 44 份元数据与磁盘字节 SHA-256 100% 相等、闭集差集严格为 4 份 `SDP-01` Schema，1 字节篡改即阻断）；后续按桌面发版节奏落地 `M05` Track 4、`M04` `K5–K8` 过期降级与 `M06` Tab 2 + `M13` 可撤回同意开关并通过 30s 冷启动零遥测探针 | **`EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`** 北向 **`2/2 WIRED`** 零改动直享云端活水与 7 款制品；三通道原生 UI 演进位于 **`DECOUPLED_CLIENT_TRACK`**（非阻塞异步轨） |
| **`G-6`** | **跨仓锁步门禁与回滚演练闸** | 三仓联合 | `Sage-2.0` 强制消费 `Epoch 1.5 (48/48)` 全集锁，`Sanbao` 经 6 项角色门控断言执行 `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 严格子集核验，全量消费端测试以 `SAGE_REQUIRE_CONTRACTS=1` 零跳过全绿（`INV-04`），并保留秒级回滚能力（`Stage 3 → Stage 1` 与 `listed → preparing`） | **跨仓门禁已固化** |

### 5.1 三仓锁步发版顺序与分级回滚守则

| 锁步步序 | 执行仓库与核心动作 | 异常触发与对应回滚动作（零数据丢失） |
| :---: | :--- | :--- |
| **Step 1** | `Sage-Native-soul` 完成 `G-1` 签认、`G-2` 门禁与 `G-3` 升锁，产出唯一 `Epoch 1.5` `contracts-pin.json`（`48/48 pinned`、`26` 份 Schema）与只读 `soul_commit` | 任一门禁非零退出即中止升锁；既有 `[0..43]` 44/44 `Epoch 1.4` 契约保持 0 字节改动 |
| **Step 2** | `Sage-2.0` 锁步消费 `Epoch 1.5 (48/48)` `contracts-pin.json`，依托 `SDP01BridgeClient` 与 `STORE_DATA_SUBSTRATE_MODE` 持续运行 `Stage 3: sdp01_live_primary` | 影子异常或成本超顶秒级切回 `fixture_fallback`；已激活工作流异常秒级执行 `listed → preparing` |
| **Step 3** | `Sanbao` 在 `D-84` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)` 过渡窗内保持 `[0..43]` 44/44 精确子集锁零改动直享云端活水与 7 款制品；待客户端三通道受血合入后升级 `48/48` 并跑通 `SB-CH1/2/3-01` 与 30s 零遥测探针 | 桌面通道异常由 `M13` / `AccessPlan` 局部禁用或撤权，保留本地事项与账本 100% 离线可用 |
| **Step 4** | 三仓按角色门控执行 `G-6`（`Sage-2.0` `48/48` + `Sanbao` `EPOCH14_SUBSET_TRANSITION_WINDOW (44/44)`、`SAGE_REQUIRE_CONTRACTS=1` 零跳过全绿），守卫 `Epoch 1.5` 列车放行边界 | 任一仓消费端跳过、1 字节哈希篡改或失败直接判红整班列车，禁止单边强推 |

### 5.2 本地只读核验与诚实状态声明

本仓侧针对正式晋升的 `Contract Epoch 1.5`（`48 份受锁契约` / `26 份 Schema`）、南北向双轨受血门禁（`cloud_core_loop 12/12 WIRED` 与 `desktop_northbound_track` `EPOCH14_SUBSET_TRANSITION_WINDOW` / `DECOUPLED_CLIENT_TRACK`）与治理台账的本地复验入口如下（验证静态规范、治理台账、受锁契约与跨仓只读接线态，不替代生产双机切流或 `Sanbao` 三通道 UI 实跑）：

```bash
python3 scripts/gates/gate_sdp01_transfusion_readiness.py --self-test --dry-run-epoch15 --audit-consumers --json
python3 scripts/gates/gate_data_substrate_contracts.py --self-test --verify-downstream-consumers
python3 scripts/check-governance-ledger.py
```

> **终局诚实边界**：灵魂仓已正式封典 **`FREEZE-D78-v0.4.4-20270102`** 与 **`Contract Epoch 1.6`（51 份受锁契约 / 27 份 Schema，既有 `[0..47]` 48 份受锁契约零字节改动）** 并签发 Release **`v0.4.4`**，控制面 **`Sage-2.0 30b3de9a`（`v0.4.4-cloud`）**（承接 Wave WF-9A `9b5c484c` 清零 `preparing`、Wave WF-10A `9fd921d5` `S-Q4` 三权角色生产引导及 Wave Launch-1 公开开售，并于 Wave Launch-2 完成 PG16 `22/22 PASS` `backendModuleCount=73` 与每日三表财务对账平衡；延续 `K7/K8=168h` / `K5/K6=720h` 鲜度分层、`104` 个纯 `Decimal` 确定性算子与 `sage.deliverable_view.v1` 8 积木 UI）已稳态承载全店六大支柱 **`908/914` 可运行资产**（`0 preparing / 6 explicit_gap`：`852` 款 Bedrock MECE Skill + `40` 条 `runnable` 云端工作流 `ST-001..008 / ST-901..932` + `8` 工具服务 + `4` 知识包 + `2` 工作台 + `2` 扩展包，累计 **`904` 条真实三权评审 `StoreOfficialReviewRecord`** 与 **`1,808` 条 `CompetencyEvidenceRecord`**，全店 914 项 `D04-05` `hard_block=0`）及 **`SDP-01` 数据底座 `8c44d15e`**（每日 `05:15 CST` 三段门禁自动保鲜、`0` 条 `L2` 残行）；**`Sage-Native-soul` + `Sage-2.0 30b3de9a`（`v0.4.4-cloud`）+ `Sanbao v0.4.4 GA`（`4837ff98` / build `fb006598`、`ADR-0735..0742`、`81/81 gate:strict`、双公证 `f1b9a82f...` / `66af8276...`）+ `sage_workflow e03373aa`** 已达成四仓主干 100% **`Epoch 1.6 (51/51)` 统一锁步**，且独立现网终验 **`v044-live-verdict.json`** 达成 **`allPassed=true`**。**Wave Launch-2（`2027-01-02`）已实现 `SAGE_BILLING_PUBLIC_CHECKOUT_ENABLED = True` 且公网 `/api/billing/catalog` 实测 `mode="production"`**（`purchase-2026-12` 12 档正式套餐与加油包开放支付宝/微信一次性购买、到期不自动续费，`verify_1c` 与 `0.01` 均 0 暴露，每日三表对账平衡）并完成 `S-Q4` `raci-roster.yaml` `blocked_on_human_input=false` 闭环；全生态继续硬锁 **`STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False`**（Wave-4 按次实扣保护锁）、**`LIVE_REFUND = False`**（前台自助退款与线上 API 直退关闭，人工核验原路退回）、每柱 1 项共 **`6` 项 `explicit_gap`**（含 `ST-009`、`proxy-nps-confidence` 等）及外部平台 **`WR-L2..L4` 写穿透关闭**状态不变。
