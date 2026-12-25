---
title: Sage 供给层到 Store V2 全链路整合审计与月底发版清零台账（2026-12-25）
doc_type: integration
module: sage-native-soul
topic: supply-to-store-integration-audit
status: stable
created: 2026-12-25
updated: 2026-12-25
owner: self
source: human+ai
---

# Sage 供给层到 Store V2 全链路整合审计与月底发版清零台账（2026-12-25）

> **宪法与诚实边界声明**：本文档遵循「一条事实只有一个家」原则，引用权威裁决 `D-01`～`D-88`（见 [D-87](../decisions/D-87-constitution-unification.md)、[D-88](../decisions/D-88-epoch-1-4-runtime-contracts-and-audit-closure.md)）与 [106 项标准术语](../../CONTEXT.md)，不复制决策正文、不重定义术语、不修改 [docs/contracts/](../contracts/README.md) 下任何受锁文件（`Contract Epoch 1.4`、`44/44 pinned`，[contracts-pin.json](../contracts/contracts-pin.json) SHA-256 恒为 `ea160fd2f01018bff0dd93427e8aecd073d62dc0d8270598b2524e65d5ed9f4c`）。本审计基于 2026-12-25 四路跨仓只读实测取证生成，静态对账、候选映射或单测通过均**不**折算为工作流已上线、专家已获 `M3/M4` 胜任或外部写穿透已解封。

---

## §1 五端主辅轴拓扑与 L0 → L3 四级供给工业流水线定义

依据 `D-61`、`D-68`、`D-84`、`D-85`、`D-87` 与 `D-88`，Sage 跨境品牌 Native AgenticOS 的跨仓协同严格区分**三仓产品主轴**（`Sage-Native-soul` / `Sage-2.0` / `Sanbao`）与**两层候选供给辅轴**（L0 第六仓方法与代码原矿 + L1 全仓蒸馏选型站），形成 `L0 → L1 → L2 → L3` 四级供给工业流水线与五端责任拓扑。

### 1.1 五端主辅轴角色与边界总表

| 层级 | 轴线定位 | 仓库锚点（2026-12-25 只读实测） | 核心职责与唯一真源 | 宪法硬边界（越界即阻断） |
| :--- | :--- | :--- | :--- | :--- |
| **L0 原矿层** | 辅轴 · 第六仓候选供给 | `zjgulai/paper_to_skills`（HEAD `a6f0908`，MIT） | 提供 1,726 张 `Skill-*.md`（25 域 / 12,718 边）、32 条交互式 YAML 决策树、9 条 `mas/` LangGraph stub 工作流、26 个只读 `AGENT_CATALOG`、37 条 `TOB_PLAYBOOKS` 与 `paper2skills-code/`（23 一级域 / 94 二级模块 / 265 `.py` / 80 `test_*.py`） | 仅属 `D-61` 第六仓候选供给（`M0`），商务面已于 2026-12-11 下线、`/api/mas/*` 恒 503 fail-closed；不自动进入 Store 目录或替代企业 SOP |
| **L1 蒸馏选型层** | 辅轴 · 外部全仓盘点与净室打样 | `zjgulai/repos-for-sageos`（HEAD `4e9b5a5`，MIT，2026-12-25 新建公开仓） | 承载全仓基线目录（138→110 仓快照、178 资产 / 865 能力边）、337 行施工对照矩阵、二次规划 v2（10 个 CONDITIONAL 候选包）、4 份 `lightweight_ontology` 净室草稿与脱敏/许可审查台账 | 外源候选池，非 `D-61` 六仓基线亦非 `D-84` 产品仓；`fit` 仅为建议接入级；不受 `contracts-pin.json` 约束，当前 0 个无条件可施工包 |
| **L2 宪法与契约真源层** | 主轴 · 语义与协议权威 | `zjgulai/Sage-Native-soul`（`v0.3.1 GA` 封典，契约锁 `c2233e45`） | 唯一工程宪法（[CONSTITUTION.md](../../CONSTITUTION.md)）、`D-01`～`D-88` 决策总册、106 术语、108 原子能力 / 53 专家席、44 份 `Epoch 1.4` 受锁机器契约、RACI/DEV-10/UD/GAP 治理台账 | 只维护标准与机器契约，不是运行中产品；严禁下游单边改契约；所有跨端字段先落本仓并锁步三仓 |
| **L3 云端供给站** | 主轴 · 供给评审、目录与分发控制面 | `zjgulai/Sage-2.0`（`v0.3.1 @ b78992c`，`44/44 pinned`） | Store V2 公开 5 支柱 52 路由、`/internal/store-official/` 三权五门隔离评审台、云端 `0002` `M2` 供给台账、`AccessPlan` 签发与 `.sagepack` 制品分发、`/mcp/v1` 11 工具网关与 `purchase-2026-12` 12 档 SaaS/点数包计费 | 8 条生产工作流全锁 `preparing`（占位价硬锁）；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`；外部 `WR-L2..L4` 写穿透关闭；Store 权限上限恒为 `read_only` |
| **L3+ 桌面经营主场** | 主轴 · 宿主挂载、事项闭环与本地核算 | `zjgulai/Sanbao`（`v0.3.1 @ 5b0dd8b`，`44/44 pinned`，双公证） | Stitch SageOS 2.7 四区锁死 13 页壳层、`sage://store/access-plan` 深链唤起、5 桶（`工作流/专家/知识中心/扩展/自动化`）幂等挂载、`GATE-RUN-7D` 七维灯、`.sagepack` 官方公钥环验签、四大确定性核算器与 `RG-01..07` 事项回放 | 严守 30s 冷启动零遥测；必选组件未全绿锁定 `partial_blocked`；自动化槽默认 `enabled: false`；`XREPO-02` 诚实保持 `artifact_valid=true` / `release_verified=false` |

### 1.2 L0 → L3 四级供给工业流水线与准入门禁流转

```text
[L0 原矿：paper_to_skills (M0)]     [L1 外源池：repos-for-sageos (133实测/110基线)]
         │                                               │
         ├─ D-61 候选映射(90行)                           ├─ D-63 许可三查 + 剥离5规 + 禁抽 BOS/red
         ▼                                               ▼
  ┌──────────────────────────────────────────────────────────────────────┐
  │ 阶段 M0→M1：净室规格重写与 Schema 适配（按 L2 D-12 / Epoch 1.4 契约）  │
  │  • 强制顺序：04 SOP → 02 契约门 → 01 零共享复核核 → 03 卖家脱敏       │
  │  • 补齐 5 大缺失字段簇 + 剥离 LLM 心算（绑定 4 类确定性核算器）       │
  └──────────────────────────────────┬───────────────────────────────────┘
                                     ▼
  ┌──────────────────────────────────────────────────────────────────────┐
  │ 阶段 M1→M2：L3 Store `/internal/store-official/` 三权五门准入硬门      │
  │  • 3 名互异实名 is_staff：submitted_by != verified_by != decided_by   │
  │  • 五门全过：Gate1契约定价 / Gate2净室 / Gate3合成夹具 / Gate4成本 / Gate5脱敏 │
  │  • 产出：0002 M2 供给台账 + Ed25519 官方公钥环签名 `.sagepack` 制品   │
  └──────────────────────────────────┬───────────────────────────────────┘
                                     ▼
  ┌──────────────────────────────────────────────────────────────────────┐
  │ 阶段 M2→M3/M4：AccessPlan 下发 → Sanbao 5 桶挂载 → 企业控制面胜任评定  │
  │  • HMAC-SHA256 签名信封 + `StoreExecutionScope` 6 维校验 + `read_only` │
  │  • 桌面 `GATE-RUN-7D` 全绿 + 真实/影子对照写企业 `D-60 CompetencyEvidence`│
  └──────────────────────────────────────────────────────────────────────┘
```

- **双层台账与双七维门禁物理隔离铁律（`INV-06` / `INV-07`）**：L3 Store 评审通过仅产云端 `M2` 供给准入凭证（`desktop_governance.0002`）并过静态 `GATE-ADM-7D`；桌面挂载后须实时过 `GATE-RUN-7D`；企业特定 `OperatingScope` 下的 `M3→M4` 胜任力归属企业控制面 `D-60` 三实体，绝不因上架或单测通过而自动生效。

---

## §2 跨仓账实漂移、失效 Pin 与脱敏风险对账单

### 2.1 GitHub 仓源实测漂移（114 卡 → 138 仓 / 110 纳入 → 2026-12-25 实测 133 仓）

对照 L1 基线快照 `repos-for-sageos/docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.json`（`2026-12-20T17:42:12Z`，138 仓 = 110 included + 5 archived + 5 stale + 13 pure fork + 5 empty；公开 88 / 私有 50）与 `2026-12-25` 实时 GitHub 盘点（可访问 **133 仓**，公开 81 / 私有 52；`zjgulai` 131 → 126，公开 83 → 76），产生 **13 处净变更**（7 不可访问 + 4 公转私 + 2 新增公开）：

| 漂移类别 | 数量 | 精确仓库列表（均源自 2026-12-25 实盘对账） | 治理影响与处置口径 |
| :--- | :---: | :--- | :--- |
| **`included` 仓不可访问（404）** | 6 | `zjgulai/-AI`（原私有）、`zjgulai/BI-Survey`（原私有）、`zjgulai/VOC_world_lute`（原公开，12-20 补 MIT 亦失败）、`zjgulai/abi_dsh`（原公开）、`zjgulai/audit-content-agent`（原公开）、`zjgulai/magpie-horch`（原公开） | 已从活跃可访池失联；另加 1 个 `excluded_stale` 仓 `zjgulai/index` 不可访问，合计 7 仓 404；须在 T10 重算基线 JSON 时标记不可达并冻结历史引证 |
| **`included` 仓由公开转私有** | 4 | `zjgulai/AD-Growth`、`zjgulai/lute-ai-company-demo`、`zjgulai/lute-momcozy-audit-history`、`zjgulai/lute-momcozy-platform` | 基线均为 `scope=included, private=False, prior_card=True`；转私有后外部匿名抓取与公开许可假设失效，启用前须重新执行 `D-63` 许可三查 |
| **新增公开仓（不在 12-20 基线内）** | 2 | `zjgulai/ST-Workbench`（2026-12-22 创建，MIT，public）、`zjgulai/repos-for-sageos`（2026-12-25 创建，MIT，public，L1 蒸馏仓） | 纳入 T10 新一轮外源盘点增量登记；不自动改写 `D-61` 六仓能力基线与 108 原子能力分母 |

### 2.2 失效 SHA-256 Pin、双副本分叉与残余失锁全对账

| 编号 | 所在文件与精确行号 | 原失效/漂移值 | 2026-12-25 实测真值与现状 | 残余风险与收口动作 |
| :--- | :--- | :--- | :--- | :--- |
| **PIN-01** | `repos-for-sageos/docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.md` L15 | `1b7b7a86ba9fbbc5bbd2910239e1e307a4236571d4cc2f68ee7e4769122e8917`（曾废弃 `fa004c8e`） | 实测 `baseline-catalog-stable.json` 为 `de636b82e2621550932b7a129b58c8ccb9b5055272a27e9ef08e670096d563ff`；`repos-for-sageos@6c9c3e8..4e9b5a5` **已修复** | 已闭环；但基线 JSON 自身仍停在 12-20（138 仓，待 T10 重算），且 `baseline.md` §6 对 `Sage-2.0` 本地 HEAD 仅加了 12-25 注记、未同步更新基线 JSON |
| **PIN-02** | `repos-for-sageos/docs/knowledge/sage-ecosystem-secondary-plan-v2-stable.md` 原 §9 L145 | 反向 pin `Sage-Native-soul` 指针为 `8174119590020aa655dc750f9583f76dbf2b6c528cdbd7ee2060dca199d2ed10`（盘点时 `5826a79` 实测 `6ed08ee5...`，`283d4f8` 更新后为 `42f27d89...`） | `6c9c3e8` + `283d4f8` **已解除循环 pin**，改为「不反向固定指针哈希，以指针中记录的本文 SHA-256 为准」 | 已闭环（消除双文件循环固定点死锁） |
| **PIN-03** | [sage-repo-contribution-pointer-stable.md](sage-repo-contribution-pointer-stable.md) L27 | 原 pin `secondary-plan-v2` 为 `78c0ac862021d8ad8227d3155539b75897284179931a67b5e4b6017285f20347`（盘点前 `2fe20ad` 实测 `c0848999...`、`5826a79` 实测 `3405fca5...`） | `283d4f8` **已修复**为双副本一致值 `c7405e2fcc97c1d7b89c3a8a07dfa9e27c8f85ce57c0622331414cf193d0ea3b` | 残余：本文件 frontmatter 仍为 `updated: 2026-12-21`（未随 `283d4f8` 刷至 `2026-12-25`） |
| **PIN-04** | `tmp/sage-batch-c/ontokit-cleanroom-source-lock.json` | 4 份 `lightweight_ontology` 净室草稿 §5 断言「源 SHA 与文件 SHA 已锁」 | 在 `repos-for-sageos` 与 `Sage-Native-soul` **两仓均不存在**（虽已补勘误注记，实际仍未重生成） | **仍失锁（硬阻塞）**：须在 M1→M2 净室复验前补齐并纳入 `cleanroom-01/04` 遗漏取件文件 |
| **SYNC-01** | `secondary-plan-v2-stable.md` 双副本比对（`repos-for-sageos@4e9b5a5` vs [sage-ecosystem-secondary-plan-v2-stable.md](../knowledge/sage-ecosystem-secondary-plan-v2-stable.md)） | `283d4f8` 前历史分叉 4 处：本机路径 vs 相对路径、§5 表格 3 列分隔行错位、§9 失效反向 pin、§4.2/§5/§9 旧错未修 | 当前字节级 **0 字节差异**（均 161 行 / 14,367 字节，SHA-256 `c7405e2f...ea3b`）；盘点报告 §2.1(6)+§2.2(12) 共 18/18 文件吻合 | **路径语义差异**：灵魂仓副本沿用 `repos-for-sageos` 根相对路径，导致 13 条 `docs/knowledge/` 与 `tmp/` 路径在灵魂仓本地均 `False`，4 条 `Sage-Native-soul/...` 前缀路径须剥离前缀方可达 |

### 2.3 五仓文档与口径残留漂移总表（含 L2 本次已微调项与兄弟仓精确 Patch 建议）

| 仓库与文件 | 残留旧口径精确行号 | 旧文本口径 | 实测真值 | 处置状态（严格遵循单仓写入红线） |
| :--- | :--- | :--- | :--- | :--- |
| `Sage-Native-soul` [CONSTITUTION.md](../../CONSTITUTION.md) | L8、L16 | `updated: 2026-12-21`；`Epoch v1.3 · 36 份受锁文件` | `updated: 2026-12-25`；`Epoch v1.4 · 44 份受锁文件` | **本次已安全微调**（完整保留 GATE_8.1 必保 token） |
| `Sage-Native-soul` [AGENTS.md](../../AGENTS.md) | L8、L38、L40–L41 | `updated: 2026-12-19`；`D-67` 缺闭环注记；`下游双产品仓仍为 Epoch 1.3，待 Wave H3 刷锁`；仅列 `114 卡外源池` | 三仓均已对齐 `Epoch 1.4`（`44/44 pinned`）；`D-67` 4 包已于 2026-12-22 书面闭环（`0 oral-relayed`）；外源池 114→110/133 演进 | **本次已安全微调**（完整保留 GATE_3 必保 token，新增本审计入口链接） |
| `Sage-Native-soul` [docs/index.html](../index.html) | L298、L391、L397 | `D-67` 补签硬死线缺 12-22 闭环注记；`114 仓贡献指针` / `114 仓指针` 缺演进与新审计入口 | 补 2026-12-22 李梁 4 包书面闭环备注；标明 114 卡历史快照→110/133 演进并挂本审计链接 | **本次已安全微调**（完整保留 GATE_3 token 与 GATE_4 零渐变） |
| `Sage-Native-soul` 其余非入口旧表述 | [governance-ledger](../architecture/sage-governance-ud-gap-signoff-ledger-stable.md) L41 (`UD-14`)；[six-type-standard](../api/sage-standard-six-type-access-and-acceptance-stable.md) L15/L32；[pointer](sage-repo-contribution-pointer-stable.md) L8 | `UD-14` 仍写 36 份 / `Epoch v1.3`；六类标准仍写 `D-87（共 87 项）`；指针 `updated: 2026-12-21` | `Epoch 1.4` 44 份、共 88 项（`D-01`～`D-88`）、指针 `283d4f8` 修订于 `2026-12-25` | 历史采样段落保留不动，建议下轮常规维护统一刷新 |
| `Sage-2.0/README.md`（兄弟仓只读） | L3、L52、L54、L55、L130、L161（共 6 处） | 仍写 `Contract Epoch 1.3`、提交 `049ea001141b409ede03a11242c32ca57ab09bc6`、`36 份契约（36/36）` 且 L54 漏列 8 份新增跨界契约 | `Sage-2.0/contracts-pin.json` 实测 `Epoch 1.4`、`soul_commit=c2233e45eb30f9ef6b41bb80fa38682ffac521c7`、`44/44 pinned`、`soul_pin_sha256=ea160fd2...5ed9f4c` | **建议 Patch（由 Store 仓执行）**：批量将 6 处更新为 `Epoch 1.4` / `44 份` / `c2233e45`，并在 L54 补齐 `artifact-bundle`、`capability-binding-v2`、`deeplink-uri`、`desktop-update-feed`、`ingress-routing`、`mcp-tools`、`error-codes schema` |
| `paper_to_skills/README.md`（兄弟仓只读） | 2026-12-11 快照口径 | 记 1,660 Skill 页 / 11,879 边、`paper2skills-code` 31 目录 | 磁盘与 `playbook/build-report.json`（2026-12-25）实测 **1,726** 顶层 `Skill-*.md`（25 域 / 12,718 边）、`paper2skills-code/` 23 一级域 / 94 二级模块（共 117 目录） | **建议 Patch（由 L0 仓执行）**：同步 `README.md` 与 `build-report.json` 计数口径 |
| `Sage-2.0/backend/store_v2_registry.py`（兄弟仓只读） | L237–L379 能力 ID 映射 | 如 `content-review` 写 `['D04-06','D04-07']`、`data-collect` 写 `['D04-03','D07-02']`、`user-sentiment-analysis` 写 `['D04-02','D01-05']` | Soul [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) 权威映射分别为 `D04-09`、`D06-11`、`D02-01`（全表见 §4.1） | **建议 Patch（由 Store 仓执行）**：在 Wave 2 激活前以 Soul `capability-binding.v1.json` 校准 `soul_capability_ids` |

### 2.4 L1（`repos-for-sageos`）脱敏与泄露风险只读扫描摘要（零原值外泄）

对 `repos-for-sageos` 全部 9 份文档（8 份 git tracked + 1 份工作区 untracked `docs/github-readme-program-execution-ledger.md`）执行 [sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) 24 条规则与额外敏感类只读扫描。全量 9 文件中 `EXTRA-API-SECRET-LITERAL`（硬编码密钥 token）为 `0` 命中；`#17 RULE-CLEANROOM-RED-SOURCE` 仅命中 `BOS`（`SRC-015` 编号与对应四字中文名均为 `0` 命中）；未命中任何文件的 8 条 D04-05 规则为 `#01/#07/#13/#14/#19/#21/#22/#23`。

| `repos-for-sageos` 相对文件路径（状态/行数） | 高危泄露命中（仅记类别与行号，禁抄原值） | D04-05 内部标识命中摘要 | 公开仓处置建议 |
| :--- | :--- | :--- | :--- |
| `docs/knowledge/sage-ecosystem-repo-contribution-map-stable.md`（tracked, 4,252 行，**最高风险**） | `#18 RULE-REAL-ASIN-LITERAL` 4 行（`L1435, L3784, L3807` 非合成上下文、`L4101` 合成上下文）；`EXTRA-PUBLIC-IPV4` 6 行（`L2061, L3015, L3027, L4076, L4172, L4180`）；`EXTRA-PRIVKEY-SSH` `.pem` 文件名 3 行（`L2826, L3015, L3298`，无 PEM 块正文）；`EXTRA-LOCAL-ABS-PATH` 20 行（`L875..L4151`）；`EXTRA-BRAND-CUSTOMER` 189 行 | 命中 16/24 规则：含 `#17 BOS` 123 行、`#02` 3,162 行、`#16` 336 行、`#24` 78 行、`#06` 54 行、`#15` 46 行、`#09` 36 行、`#20` 25 行、`#04` 18 行等 | **P0 立即清洗**（公网可见仓）：剥离真实 IPv4、`.pem` 文件名、非合成 ASIN 与本机绝对路径，客户品牌名替换为脱敏代号 |
| `docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.json`（tracked, 5,258 行） | `EXTRA-LOCAL-ABS-PATH` 3 行（`L5236, L5243, L5251`）；`EXTRA-EMAIL-PII` 真实邮箱域名 2 行（`L4296, L5152`）；`EXTRA-BRAND-CUSTOMER` 30 行 | `#15` 5 行、`#16` 2 行、`#17 BOS` 4 行、`#24` 9 行 | **P0 立即清洗**：剔除家目录绝对路径与真实邮箱 PII 字段后重算 SHA-256 并同步 `baseline-catalog.md` |
| `docs/knowledge/sage-ecosystem-repo-baseline-catalog-stable.md`（tracked, 106 行） | `EXTRA-LOCAL-ABS-PATH` 3 行（`L83, L84, L85`）；`EXTRA-BRAND-CUSTOMER` 1 行（`L36`） | `#15` 1 行（`L75`）、`#17 BOS` 1 行（`L75`） | **P1 清洗**：将 L83–L85 本机绝对路径改写为相对仓路径 |
| `docs/knowledge/sage-ecosystem-workspace-inventory-2026-12-25-stable.md`（tracked, 247 行） | `EXTRA-LOCAL-ABS-PATH` 2 行（`L15, L216`）；`EXTRA-BRAND-CUSTOMER` 2 行（`L111, L153`）；`RED_REPO_REF` 2 行（`L140, L233`） | `#02` 13 行、`#06` 1 行、`#15` 1 行、`#17 BOS` 2 行 | **P1 清洗**：替换 L15/L216 本机绝对路径，保留净室禁抽叙述 |
| `docs/github-readme-program-execution-ledger.md`（**untracked**, 91 行） | `EXTRA-LOCAL-ABS-PATH` 3 行（`L3, L16, L50`）；`EXTRA-BRAND-CUSTOMER` 1 行（`L81`） | `#16` 1 行（`L68`） | 入库前先清洗绝对路径，禁止原样提交至公开仓 |
| `docs/knowledge/github-account-project-map-stable.md`（tracked, 182 行） | `EXTRA-BRAND-CUSTOMER` 8 行（`L74..L176`）；`RED_REPO_REF` 1 行（`L17`）；无路径/IP/ASIN | `#15` 5 行、`#16` 4 行、`#17 BOS` 1 行、`#24` 3 行 | 维持内部参考边界，若开放面向卖家则全量剥离 |
| `docs/knowledge/sage-extraction-license-strip-decision-stable.md`（tracked, 92 行） | `EXTRA-BRAND-CUSTOMER` 1 行（`L30`）；`RED_REPO_REF` 4 行；无路径/IP/ASIN | `#02` 1 行、`#15` 1 行、`#16` 2 行、`#17 BOS` 4 行 | 维持净室治理说明，不进卖家面 |
| `docs/knowledge/sage-ecosystem-secondary-plan-v2-stable.md`（tracked, 161 行）与 `README.md`（40 行） | 零本机绝对路径、零 IP、零私钥、零 ASIN；plan v2 仅 `L109` 含 `EXTRA-BRAND-CUSTOMER` 1 行 | plan v2 含内部域/价值流编码（`#02/#04/#05/#06/#16/#24`）；`README.md` 仅 `L12` 含 `#02` 1 行 | 合规度最高；作为 L1 模板向其余文档推广 |

---

## §3 L0/L1 异构资产 → L2 `.sagepack` / D-12 六类标准的 Schema 阻抗矩阵

### 3.1 L0（`paper_to_skills`）异构资产磁盘形态盘点（2026-12-25 实测）

1. **1,726 张 `Skill-*.md`**（`paper2skills-vault/<domain>/Skill-*.md`，25 域 / 12,718 边，vault 共 28 目录）：五段式正文 `① 算法原理 → ② 母婴出海应用案例 → ③ 代码模板 → ④ 技能关联 → ⑤ 商业价值评估`；`§③` 覆盖 1,726/1,726 且 100% 含 Python 块（1,063 张含 `assert`/`test`）。正面资产：1,007 张含 `expert_seats` 且 **100% 匹配 `^(MGT-00[1-3]\|AGT-0(0[1-9]\|[1-4][0-9]\|50))$`（0 非法值）**。关键缺口：`version` 仅 5/1,726；`license/spdx`、`permission_ceiling`、`applicable_scopes`、`required_calculators` 全为 `0`；**21 张卡命中 ASIN 正则**（待 Gate 2 清洗）；5,005 条商业指标声明全部为 `awaiting_enterprise_validation`（`commercial_admission_complete_count=0`）。
2. **32 条 YAML 工作流**（`paper2skills-skills/paper-workflow/definitions/*.yaml`，共 147 步）：顶层仅 `id/name/description/target_users/entry_question/steps`（32）与 `outcomes`（15）；步骤仅 `id/name/question/context/branches/skills`，本质为**交互式问答决策树**，非可执行 DAG，无 I/O Schema、超时、幂等与计费字段。
3. **9 条 `mas/` LangGraph 工作流**（`mas/main.py` 映射 4 个 `StateGraph` 构建器，纯 Python 兼容实现 `mas/graphs/base_graph.py`，默认 `{'llm':'stub','mcp':'mcp_stub'}`）：统一骨架 `START → orchestrator → <specialist_agent> → human_approval → [approved: execute_action / rejected: rejected] → END`；`WorkflowContext` 缺租户/范围/权限/幂等字段；`orchestrator.py` 仅用硬编码 `HIGH_RISK_THRESHOLD=10_000.0`（RMB）做 HITL 门控；工具层含 `SkillRegistry`（112 工具 / 14 域）+ 5 个业务 `mcp_stub`（34 工具，零 `read_only/auth/idempotency` 声明）+ 1 个本地只读 stdio MCP `skill_graph_mcp_stdio.py`（4 工具，具 JSON-RPC 2.0 与 `readOnlyHint: True`，但默认 fail-closed 未接 Store `/mcp/v1`）。
4. **26 个只读 Agent 定义**（`agents_data.py` `AGENT_CATALOG`，len=26）与 **37 条 `TOB_PLAYBOOKS`**（`playbooks_data.py`）：`AGENT_CATALOG` 结构本身**零权限字段、零工具/MCP 字段**（仅 `linked_skills`），所谓「只读」仅靠外围 `capabilities.json` 与 HTML `disabled` 硬编码维持，非 Schema 级机读契约；`paper2skills-code/` 23 一级域 / 94 二级模块 / 265 `.py` / 80 `test_*.py`（79/94 模块带单测，多为 `MockLLM`/确定性断言）已降格为可选导出。

### 3.2 五维权威契约阻抗矩阵（L0/L1 现状 vs L2 Epoch 1.4 硬要求）

| 权威契约维度 | L2 `Sage-Native-soul` 硬要求（Epoch 1.4） | L0 `paper_to_skills` / L1 候选现状真值 | 阻抗等级与转化路径 |
| :--- | :--- | :--- | :--- |
| **1. D-12 六类资产与 `SKILL.md` / 六组交付材料**（[六类标准](../api/sage-standard-six-type-access-and-acceptance-stable.md)） | 6 枚举 `asset_type`；`M0→M4` 净室阶梯；`SKILL.md` 7 必填 frontmatter（含 `version`/`applicable_scopes`/`required_knowledge_tiers`/`required_calculators`/`permission_ceiling: read_only`）；4 类确定性核算器强制绑定；缺输入返 `INDETERMINATE_MISSING_INPUT`；六动作退出与 `#WO-*` 锁 | L0 Skill 卡停在 `M0`：`version` 仅 5/1,726，`license/permission/scope/calculator` 全 0；代码嵌在 `§③` Markdown；21 卡含 ASIN；L1 10 个 CONDITIONAL 包仅 M1 规格草案、`0` 合成夹具实跑 | **高（阻断准入）**：先经 `M0→M1` 净室剥离 + ASIN 清洗 + 核算器外调改造，再过 `M2` 合成盲测 |
| **2. D-73 席位 / 职责槽 / 五桶绑定**（[seat-bindings.v1](../contracts/bindings/seat-bindings.v1.json)、[capability-binding.v1/v2](../contracts/bindings/capability-binding.v2.json)） | 不可变 `seat_id`（`MGT-001..003` / `AGT-001..050`）、`duty_slot_ids`（`(SKILL\|DUTY)-(AGT\|MGT)-NNN-NN`）、`capability_id`（`D01..10-NN`）、`sanbao_buckets` 五桶、`store_slug`、`engine_interface_version`（禁 `gap-*-v1`）、`prod_registry_state` | 正资产：1,007/1,726 Skill 卡 `expert_seats` 已合规；但 719 卡缺失，且 32 YAML / 9 MAS / 26 Agent 全部**零 `seat_id`/`duty_slot_ids`/`capability_id`/`sanbao_bucket`/`engine_interface_version`** | **中高**：按 §4 匹配表建立静态映射清单，补齐 719 卡席位与全部工作流职责槽锚点 |
| **3. Epoch 1.4 `.sagepack` 容器与官方公钥环**（[sage-artifact-bundle-v1](../contracts/schemas/sage-artifact-bundle-v1.schema.json)） | `format="sage.sagepack.v1"`、`bundle_id`、`bundle_version`(semver)、`artifact_kind`、`bundle_sha256`、`canonical_json_sha256`、`files[{path,sha256,size_bytes}]`、`signature{signature_alg:"ed25519",key_id,signature_hex}`、`created_at`；**严禁响应或包内带 `pinnedPublicKeyPem`/`publicKeyPem`/`trustSelfSigned`** | L0 仅有根级静态 `SHA256SUMS` 与 `outbound/releases/<sha>/`；L1 无 `.sagepack` 清单、无 canonical JSON 摘要、无 Ed25519 `kid` 签名信封；Store 端签名私钥 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM/_FILE` 默认未注入（fail-closed） | **高（阻断分发）**：新增打包器生成 `sage.sagepack.v1` 清单并由 Store 官方签名机用生产私钥签名（宿主编译内置公钥环验签） |
| **4. `AccessPlan` 与 `StoreExecutionScope` 六维范围**（[access-plan-v1](../contracts/sage-access-plan-v1.schema.json)、[operating-scope-v1](../contracts/schemas/sage-operating-scope-v1.schema.json)） | `PlanItem` 必含 `slug`/`asset_kind`/`pinned_version`/`capability_standard_version`/`engine_interface_version`/`dependency_tier`/`required`/`permission_tier:"read_only"`/`sanbao_bucket`/`required_connectors`/`automation_slot`/`artifact_delivery`；`StoreExecutionScope` 6 维（`brand/market[ISO-3166-1 alpha-2,禁 UK/EU/GLOBAL]/channel[9枚举]/product[禁ASIN/密钥]/period[<=366d或732d]/campaign`，禁 `account_label`）+ `operating_scope_sha256` + `wire_payload_sha256` | `WorkflowContext` 零 `account_id`/`tenant_id`/`operating_scope`/`permission_tier`/`idempotency_key`；26 Agent 仅表单自由文本 `market`；`orchestrator.py` HITL 只看金额阈值不区分 `read_only` 上界与 `automation_slot` | **高（阻断挂载）**：在 Store 适配层统一封装 `X-Billing-Account` fail-closed、6 维 Scope 校验与 `read_only` 权限封顶 |
| **5. `/mcp/v1` 11 工具注册表**（[sage-mcp-tools-v1](../contracts/registries/sage-mcp-tools-v1.json)） | JSON-RPC 2.0 `/mcp/v1`、`auth="store-mcp-api-key"`、`required_scope="store.mcp"`、11 固定工具（`sage_provide_input` `stub:true` 默认隐藏）、`read_only`/`long_running`/`idempotent`(24h)/`error_envelope`/`input_schema_summary` | MAS 5 个业务 server（34 工具）均为进程内 `mcp_stub`，缺 JSON-RPC/auth/scope/idempotency/read_only 契约；仅 `skill_graph_mcp_stdio.py`（4 工具）具 JSON-RPC 2.0 与 `readOnlyHint:true`，未注册 Store `/mcp/v1` | **高（阻断远端工具接入）**：须经 Store MCP Gateway 桥接或重写为受控 `tool_service`，补齐 24h 幂等与错误信封 |

### 3.3 转化为 `.sagepack` / D-12 / `AccessPlan` 的五大核心缺失字段簇

1. **身份、语义版本与席位/职责槽归属簇**：`slug`、`pinned_version`（semver）、`asset_type`/`artifact_kind`、`sanbao_bucket`、`engine_interface_version`、`seat_id`（补齐剩余 719 卡与全量 YAML/MAS/Agent）、`duty_slot_ids`、`capability_id`。
2. **签名完整、净室与时效溯源簇**：`sage.sagepack.v1` manifest（`bundle_sha256` / `canonical_json_sha256` / `files[].sha256` / Ed25519 `signature.key_id`）、SPDX 许可、零 `BOS / SRC-015` 净室声明、`D04-05` 与 21 卡 ASIN 清洗记录、`K0–K8` 来源等级与 `half_life_days`/`expires_at`。
3. **多租户账务与 `StoreExecutionScope` 六维范围簇**：`account_id`（`X-Billing-Account` fail-closed）、`StoreExecutionScope{schema_version,brand,market,channel,product,period,campaign}` + `operating_scope_sha256`（含 `UK→GB` 归一化及禁 `EU/GLOBAL/ASIN/account_label`）。
4. **权限封顶、幂等与生命周期/退出治理簇**：机读 `permission_tier: "read_only"`、`automation_slot: false`、`Idempotency-Key`（24h 窗）、`run_stop_state` vs `quota_settlement_state` 分核、`requires_host_restart` → `pending`、六动作退出与 `#WO-*` 共享锁。
5. **机器可执行 I/O 与确定性核算器绑定簇**：严格 JSON Input/Output Schema、`required_calculators`（毛利/保本 ROAS、头程材积重、Listing 合规、1688 阶梯报价四类强制外调，禁 LLM 裸算）、缺输入 `INDETERMINATE_MISSING_INPUT` 弃权契约及 `M2` 合成夹具包。

---

## §4 月底发版 MVP 必胜集匹配表（Store 8 工作流 + D-85 首链 × L1 10 包 × L0 32 YAML / 9 MAS）

### 4.1 Store 8 条 `preparing` 生产标准工作流 × D-85 首链锚点全景矩阵

> 依据 `Sage-2.0` 源码实测（`backend/store.py`、`store_catalog.py`、`store_v2_registry.py`、`store_v2_wave2_bundles.py`、`store_runs.py`）与 Soul [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) / [seat-bindings.v1.json](../contracts/bindings/seat-bindings.v1.json)。另有一条非 DB 声明式工作流 `ST-009` `cross-site-pricing-retrospective` 属 `explicit_gap`（禁签入 `AccessPlan`）。

| Store 编号 / Slug（别名） | 名称与当前状态 | 版本 / 接口版本 / 占位价 | 执行器接线实态 | Store 登记能力 ID vs Soul 绑定 ID（`CB-FC-*`） | D-85 首链席位与职责槽 | 月底 MVP 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ST-007` / `voc-opportunity-insight` | VOC 机会点洞察（`preparing`） | `1.2.0 / 1.3.0 / mcp-voc-insight-v1` / 占位 `200` | `RUNNABLE` / `V13_SLUGS` 已接线（缺线上 LLM/语料 env） | Store `D04-02, D01-01` vs Soul **`D04-06`**（`CB-FC-001`, `required`） | `AGT-006` 听澜（`SKILL-AGT-006-02, 03`） | **MVP-P0（首链必选）** |
| `ST-006` / `user-sentiment-analysis` | 用户情绪分析（`preparing`） | `1.2.0 / 1.3.0 / mcp-sentiment-v1` / 占位 `200` | `RUNNABLE` 已接线（缺情绪引擎/LLM/评论 JSONL env） | Store `D04-02, D01-05` vs Soul **`D02-01`**（`CB-FC-002`, `required`） | `AGT-006` 听澜（`SKILL-AGT-006-01, 03`） | **MVP-P0（首链必选）** |
| `ST-003` / `data-collect`（`external-data-collection`） | 外部数据采集（`preparing`） | `1.2.0 / 1.3.0 / mcp-data-collect-v1` / 占位 `1` | `RUNNABLE` / `V13_SLUGS` 已接线（缺 `V13_DATA_COLLECT_JSONL`） | Store `D04-03, D07-02` vs Soul **`D06-11`**（`CB-FC-003`, `required`） | `AGT-006` 听澜（`SKILL-AGT-006-03`） | **MVP-P0（首链必选）** |
| `ST-008` / `voc-nps-estimation` | VOC NPS 测算（`preparing`） | `1.2.0 / 1.3.0 / mcp-v1` / 占位 `150` | `RUNNABLE` / `V13_SLUGS` 已接线 | Store `D04-02, D01-05` vs Soul **`D04-06`**（`CB-FC-004`, `supporting`） | `AGT-006` 听澜（`SKILL-AGT-006-02`） | **MVP-P1（首链辅助）** |
| `ST-001` / `content-review`（`industrial-content-audit`） | 工业级内容审核（`preparing`） | `1.2.0 / 1.3.0 / mcp-review-v1` / 占位 `10` | `RUNNABLE` 已接线（缺 `SAGE_STORE_REVIEW_MCP_URL`+`KEY`） | Store `D04-06, D04-07` vs Soul **`D04-09`**（`CB-FC-005`, `supporting`） | `AGT-030` 叙事（`SKILL-AGT-030-01, 02, 03`） | **MVP-P1（首链改版护栏）** |
| `ST-004` / `ad-diagnosis` | 广告诊断（`preparing`） | `1.2.0 / 1.3.0 / mcp-ad-diagnosis-v1` / 占位 `200` | `RUNNABLE` / `V13_SLUGS` 已接线（缺 `V13_AD_REPORTS_JSONL`） | Store `D04-04, D01-03` vs Soul **`D04-12`**（`CB-FC-006`, `supporting`） | `AGT-023` 自航（`SKILL-AGT-023-01, 03`） | **MVP-P1（首链辅助）** |
| `ST-002` / `storyboard`（`product-storyboard`） | 商品分镜（`preparing`） | `1.0.0 / 1.1.0 / mcp-v1` / 占位 `300` | **未接线**（不在 `RUNNABLE`，`declarative_preview`） | Store `D04-06`（`WP-ST-002`, `D05-GROWTH`）；Soul 首链未绑 | `AGT-030` 叙事（非首链必选） | **Wave 2+ 延后**（保持 `preparing`） |
| `ST-005` / `viral-remake`（`viral-video-replication`） | 爆款复刻（`preparing`） | `1.0.0 / 1.0.0 / mcp-v1` / 占位 `300` | **未接线**（不在 `RUNNABLE`，`declarative_preview`） | Store `D04-06`（`WP-ST-005`, `D05-GROWTH`）；Soul 首链未绑 | `AGT-032` 点火（非首链必选） | **Wave 2+ 延后**（保持 `preparing`） |

- **D-85 首链配套 2 工具服务 + 5 项 v2 六类扩展资产**（均锁定于 [capability-binding.v1.json](../contracts/bindings/capability-binding.v1.json) 与 [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json)）：
  - **必选工具服务**：`CB-FC-007`（`D08-11`, `web-direct-upload-channel@1.1.0`, `AGT-006` 01/03, **`runnable`**）、`CB-FC-008`（`D08-11`, `shopify_public_catalog_readonly@0.1.0-draft`, `AGT-023` 02, **`not_registered` / `planned`**，MVP 须以 CSV 上传过渡或补注册只读连接器）。
  - **v2 六类扩展（均 `ed25519_sha256_manifest`）**：`CB-V2-001`（`skill`, `review-topic-clustering@1.0.0`, `skill-cv-v1`, `AGT-006`, `preparing`）、`CB-V2-002`（`knowledge_base`, `platform-general-compliance-pack@1.2.0`, `sage-pack-v1`, `AGT-030/005`, **`runnable`**）、`CB-V2-003`（`knowledge_base`, `ad-diagnosis-methodology-pack@1.1.0`, `sage-pack-v1`, `AGT-023/005`, **`runnable`**）、`CB-V2-004`（`workbench`, `voc-evidence-workbench@1.0.0`, `desktop-wb-v1`, `AGT-006`, `preparing`）、`CB-V2-005`（`extension_package`, `category-rubric-maternity-baby@1.0.0`, `ext-rubric-v1`, `AGT-030`, `preparing`）。
  - **三套冷启动行业包（`[5, 5, 6]`）**：`BUNDLE-COLD-01`（存量 GMV 增长包，5 席）、`BUNDLE-COLD-02`（新品商业验证包，5 席，含 `AGT-006`）、`BUNDLE-COLD-03`（新市场合规进入包，6 席）。

### 4.2 L1 10 个 CONDITIONAL 候选包（`D-M2-01`～`D-M2-10`）× MVP 必胜集匹配

> `repos-for-sageos` `d-topn-final.json` 裁定 `blocked_all_topn: true`（**0 个无条件可施工包**，仅保留以下 10 个 CONDITIONAL 候选，未评级，上限 M1/M2；fit 缩写 `c=candidate / s=supporting / x=context / n=none`）。

| 包 ID | 源仓（Top-N 锚点） | 资产类型 | 目标 108 能力 ID | 价值流（含 `d-topn-final` vs `topn` 差异注记） | 对接 Store / D-85 落点 | 必清硬前置门 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `D-M2-01` | `zjgulai/lightweight_ontology`（#3, 142.4） | `tool_service` | `D08-03(c), D08-07(c), D07-01(c), D07-03(c), D07-04(c), D09-10(c), D10-07(s)` | `BVS-01, BVS-03, BVS-07, CVS-03, CVS-04` | 平台契约门与零共享复核内核（横切赋能） | T01 owner 脱敏裁定；D-78 七字段+独立审查；`engine_interface_version`；`Idempotency-Key`；`X-Billing-Account` |
| `D-M2-02` | `zjgulai/lightweight_ontology`（#22, 46.4） | `extension_package` | `D04-05(c), D08-10(c), D07-08(s), D05-06(s)` | `BVS-01, BVS-04, BVS-09, CVS-01, CVS-03` | 卖家脱敏门禁与 `0002` 供给扩展校验 | Gate 4 proof 契约补齐；`0002` 注册体；D-78 签认；T01 owner 脱敏裁定 |
| `D-M2-03` | `zjgulai/Sanbao`（#21, 46.4） | `tool_service` | `D04-13(c), D08-11(s), D01-04(s), D08-09(x), D10-02(n)` | `CVS-03, BVS-06`（`topn` #21 记 `BVS-04/05/07, CVS-03`） | 桌面只读连接器（助力 `CB-FC-008` 补注册） | D-63 许可三查；`slug`/`AccessPlan` 适配；`read_only` 封顶 |
| `D-M2-04` | `zjgulai/Sanbao`（#30, 39.2） | `workflow` | `D02-01(c), D02-04(s), D03-11(x)` | `CVS-03, BVS-07`（`topn` #30 记 `BVS-02/04, CVS-03`） | 直接服务 `CB-FC-002`（`ST-006 user-sentiment-analysis`）信号入站 | 按 `CB-FC-002`（`D02-01`）形状适配；禁声称已接入；D-63 三查 |
| `D-M2-05` | `zjgulai/mas_router_method`（#14, 55.6） | `skill` | `D07-03(c), D01-11(s), D06-01(s), D06-03(s), D06-11(s)` | `BVS-06, BVS-02, CVS-02` | 证伪门禁与评测套件（服务 `AGT-005` / `D-85` 复核） | `SKILL.md` frontmatter；M1 净室重写；M2 合成夹具 |
| `D-M2-06` | `zjgulai/mas_router_method`（#20, 48.4） | `tool_service` | `D02-01(c), D02-02(s), D02-03(s)` | `CVS-03, BVS-06` | 信号双通道入站与真伪预检（服务 `ST-003/006`） | 受控端点+超时对账语义；D-63 三查；PII/群消息剥离 |
| `D-M2-07` | `lillian-maker/voc-workbench`（#2, 149.5） | `workbench` | `D01-02(c), D08-01(c), D08-02(c), D04-05(c), D01-03(c), D06-11(c), D09-09(c), D03-12(c), D09-04(c), D02-06(c), D06-01(c), D09-01(c), D03-01(s), D10-06(s), D05-07(s)` | `BVS-02, BVS-05, BVS-08, BVS-09, CVS-03` | **MVP 核心**：直接对齐 `CB-V2-004`（`voc-evidence-workbench`）与 `AGT-006`（9 项代码只读 `VOC_CAPABILITIES`） | T02 MIT 授予主体确认 + vendor 五源 SHA 追认 + SPDX/NOTICE；`desktop-wb-v1` 适配；`D04-05` |
| `D-M2-08` | `zjgulai/Flowise`（#9 78.4 + #10 70.0） | `tool_service` + `extension_package` | `#9`: `D06-10(c), D08-11(s), D08-03(s), D08-07(s), D08-01(s)`；`#10`: `D03-06(c), D08-10(c), D07-02(s), D10-07(s), D03-05(s)` | `CVS-03, BVS-06`（`#10` 另含 `CVS-04`） | 编排与连接器扩展（Wave 2+ 候选） | T04 仅限 Apache-2.0 zone；排除 74 个 Commercial License enterprise 文件；非默认分支 pin；`read_only` 封顶 |
| `D-M2-09` | `zjgulai/plugin_hub`（缺具名锚点；`topn` 仅 #69 20.2 legacy `spec_only`） | `tool_service`（`D02-03 dedupe`） | 目标 `D02-03`（`#69` 含 `D02-01(c), D02-03(c), D02-02(s), D02-06(s), D06-11(s), D09-09(s), D09-10(s), D04-06(x), D08-10(x), D01-04(x)`） | `CVS-03, BVS-06`（`#69` 仅 `CVS-03`） | 幂等采集去重（待主源裁定） | T03 主源裁定；D-63 三查；license 闭合；补具名源码锚点与 C2 深读 |
| `D-M2-10` | `zjgulai/Sage-2.0@a1357d51`（`topn` #5 为 fork `Sage-2.0-account-unification`） | `workflow` | `D08-05(c), D08-06(c), D08-08(c), D02-03(s), D08-04(s), D09-01(s), D02-06(s)` | `CVS-03, CVS-04, BVS-04` | StoreRun Outbox / 预留账本 / `D08-08` 停跑释额 | 以 MIT 上游替代 `license:null` fork；T03 8 套预留账本主源裁定；D-78 净室 |

### 4.3 L0 32 条 YAML 工作流 + 9 条 MAS 工作流全量业务配对表（`M0` 候选池）

> 按 `D-85 #5`，以下 L0 工作流均仅入 `M0` 候选方法台账，不替代 L3 Store 必选工作流，进入目录须走 §3 净室改造与 `/internal/store-official/` 五道硬门。

| 分组与目标场景 | `paper_to_skills` YAML 工作流（32 条全覆盖） | `mas/` LangGraph 工作流（9 条全覆盖） | 对齐 Store 资产 / 冷启动包与改造重点 |
| :--- | :--- | :--- | :--- |
| **A1. D-85 首链：VOC 洞察 / Review 治理**（`AGT-006`） | `wf-e`（WF-E Review 监控） | `review_monitor`（`CustomerServiceAgent`, retry=3） | 对齐 `ST-007` / `ST-003` / `CB-V2-001`；补 `StoreExecutionScope` 与非 stub 语料 |
| **A2. D-85 首链：情感与客服 VOC**（`AGT-006`） | `wf-c`（WF-C 客服分诊） | `customer_ops`（`CustomerServiceAgent`, retry=3） | 对齐 `ST-006 user-sentiment-analysis`；剥离 PII 并补 6 维 Scope |
| **A3. D-85 首链：独立站转化与实验**（`AGT-023`） | `wf-j`（WF-J DTC 独立站增长）、`wf-ad`（WF-AD 标签驱动精准实验设计，14d 观察窗参考） | — | 对齐 Shopify 转化对比与 `CB-FC-008` 只读采集 |
| **A4. D-85 首链：内容改版与退货护栏**（`AGT-030` / `AGT-006`） | `wf-g`（WF-G Listing 内容优化）、`wf-w`（WF-W 退货根因修复） | — | 对齐 `ST-001 content-review` 与 `CB-V2-002/005` 合规/类目规则包 |
| **A5. D-85 首链辅助：广告诊断与投放**（`AGT-023`） | `wf-b`（WF-B 广告优化）、`wf-o`（WF-O 广告 ROI 最大化） | `ad_campaign`、`ad_budget_increase`、`promotion_launch`（`MarketingAgent`, retry=3） | 对齐 `ST-004 ad-diagnosis` 与 `CB-V2-003`；须将金额阈值 HITL 改造为 `read_only` 封顶 |
| **B1. 选品与新品商业验证**（`BUNDLE-COLD-02`） | `wf-d`（选品扫描）、`wf-m`（新品上市全链路）、`wf-z`（竞品情报作战室） | `product_selection`（`SelectionAgent`, retry=2） | 对齐 `AGT-006/007/008/009/005` 必选 5 席；补毛利确定性核算器 |
| **B2. 补货 / 库存 / 供应链**（`BUNDLE-COLD-01`） | `wf-a`（智能补货）、`wf-n`（库存危机响应）、`wf-v`（供应商降本博弈）、`wf-p`（关税危机应对） | `restock`、`large_restock`（`SupplyChainAgent`, retry=3） | 对齐 `AGT-016` 知量；强绑定头程运费与 1688 阶梯采购核算器 |
| **B3. 定价 / 毛利 / 运营财务**（`BUNDLE-COLD-01`） | `wf-f`（动态定价）、`wf-ac`（因果驱动定价决策）、`wf-u`（P&L 健康度诊断）、`wf-y`（账期现金流优化）、`wf-af`（MAS 运营财务智能化） | `price_change`（`SupplyChainAgent`, retry=3） | 对齐 `AGT-026` 衡价；**强制剥离 LLM 算术，全量接确定性核算器** |
| **B4. Listing / SEO / 搜索流量** | `wf-r`（Amazon SEO 关键词优化）、`wf-ae`（搜索流量全链路优化） | — | 须先清洗 21 张卡 ASIN 字面量（Gate 2），对接 `AGT-021/030` |
| **B5. 风控 / 合规 / 品牌守护**（`BUNDLE-COLD-03`） | `wf-k`（全域风险防御）、`wf-s`（跨境数据合规） | — | 对齐 `AGT-024/028/019/027/044/005` 必选 6 席与 `K0–K2` 官方规则包 |
| **B6. 复购 / 多渠道 / 短视频与内容增长** | `wf-h`（复购增长）、`wf-t`（用户分层精细运营）、`wf-l`（内容营销增长）、`wf-aa`（多渠道协同增长）、`wf-ab`（视频电商全链路增长）、`wf-x`（TikTok Shop 冷启动） | — | 归 Wave 2+ 增长候选池；`wf-ab` 可作 `ST-002/005` 执行器研发方法参照 |
| **C. 横切平台底座与智能体工程**（2 YAML，非卖家流） | `wf-q`（标签驱动全链路决策）、`wf-i`（智能体工程） | — | 仅作内部研发与架构方法参考，不进入卖家 Store 目录 |

- **全量配平校验**：A 组 `8 YAML + 5 MAS` + B 组 `22 YAML + 4 MAS` + C 组 `2 YAML + 0 MAS` = **`32 YAML + 9 MAS`**（100% 全覆盖，零遗漏）。

---

## §5 月底封版硬阻塞清零矩阵（Blocker Matrix）

> 以下 6 大阻塞域按「**谁能拍板 / 谁来施工 / 解锁什么**」精确列出全部实测路径与退出判据。未清零前，严格保持 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`、8 条工作流 `preparing`、外部 `WR-L2..L4` 写关闭与 `S-Q4 blocked_on_human_input=true`。

### 5.1 阻塞域 A：`S-Q4` 创始人实名与 `DEV-10 P-15` 阻塞清零（人类决策门）

| 精确文件与字段路径 | 当前阻塞实态 | 创始人人工输入必填项 | 关联约束与解锁效果 |
| :--- | :--- | :--- | :--- |
| [raci-roster.yaml](../governance/raci-roster.yaml) L74–L82 `human_input_blockers` | `blocked_on_human_input: true`，`source_question: "S-Q4"` | 提供真实姓名与生产账号清单后置 `false` | 严禁编造姓名或账号；遵守 `INV-08` 三权分离 |
| `repo_dris.sage_store.dri_id`（L29）& `display_name`（L30）& `release_train_roles.interface_owners[2]`（L38） | `person:store-backend-lead`（待实名登记） | 填写真实 Store 平台接口主责自然人（**严禁与独立验收人李梁同人**） | 解锁 `interface_owners ∩ independent_verifiers == ∅` 实名闭环及 `P-15` Store 侧主责 |
| `store_official_review_is_staff_policy.slots.{submitted_by, verified_by, decided_by}`（L56–L70） | 三槽分别指派 `person:zhou-jian` / `person:li-liang` / `person:founder-soul-maintainer`，但 `prod_staff_account_status` 均为 `blocked_on_human_input` | 在 `Sage-2.0` 生产库开通 3 名互异实名 `is_active & is_staff` 账号并回填状态 | 满足 `models.py` L1132–1140 DB 约束 `submitted_by != verified_by != decided_by`，解锁 `/internal/store-official/` 评审台 |
| [sage-dev-10-platform-ledger-stable.md](../workflows/sage-dev-10-platform-ledger-stable.md) L22 & L38（`P-15` 与 14/16 待实名节点） | `P-15`（`active`, `R-Wave-0`, DDL `2026-12-25`）缺 Store 侧实名；另 14/16 节点（除 `P-11` 周健与 `P-15` 外：`P-10/P-01a/P-02/P-01b/P-03/P-04/P-13/P-14/P-07/P-08/P-05/P-06/P-09/P-12`）均挂「待实名」 | 优先实名认领 `P-15`、`P-10`、`P-07`、`P-08`（`R-Wave-0/2` 节点），其余按 `R-Wave-3/4` 波次前补齐 | 清零 `P-15` 2026-12-25 DDL 阻塞并激活 `R-Wave-2` 财税/FinOps/迁移责任链 |

### 5.2 阻塞域 B：L1 4 组 Owner 裁定（`T01–T04`）与 4 项未闭合主源（+ §6 全部 7 条对账）

| 阻塞编号 | 涉及对象与实测分歧 | 阻塞目标 | 裁定清零退出条件 |
| :--- | :--- | :--- | :--- |
| **T01** | `lightweight_ontology` 脱敏边界：47 私有 diff 行、42 内部路径、客户真实数值 | `D-M2-01` / `D-M2-02` / 4 条净室草稿 | Owner 签署脱敏放行单并完成剥离扫描 `0` 命中 |
| **T02** | `voc-workbench` 许可与上游追认：MIT 授予主体确认 + vendor 五源 SHA 追认（含本地 `~/project/ai_nlp_voc/` 无 LICENSE 上游字典）+ Apache 派生模块 SPDX/NOTICE | `D-M2-07` / `CB-V2-004` | Owner 书面确认 MIT 授予主体与 5 源 SHA，或走 `D-78` 净室重写 |
| **T03** | 重复提案主源裁定（同时覆盖 `d-topn-final.json.primary_source_conflicts` 前 3 键）：① **`D08-05`**（8 套预留账本并存，三路复核候选不一致）；② **`D08-06`**（StoreRun Outbox vs Sanbao append-only ledger）；③ **`D02-03`**（`plugin_hub` / `voc-workbench` / `AI-Native-Organization` / `control_plane-Sanbao` 多候选，binding v1 无条目） | `D-M2-09` / `D-M2-10` | 为每项能力指定唯一主源仓与源 commit，其余降为 `supporting` 或归档 |
| **T04** | `Flowise` 许可与 enterprise 分区：74 个 FlowiseAI Commercial License 文件混在仓内 + 非默认分支引用 | `D-M2-08` | 锁定仅限 Apache-2.0 zone 白名单、硬排除 74 个 enterprise 文件并 pin 精确 commit |
| **T05-主源4** | **`D08-11`**（`d-topn-final` 第 4 键）：binding v1 有 `CB-FC-007`（`runnable`）与 `CB-FC-008`（`planned`）；review 0 认为无可用绑定、review 1 认为 `CB-FC-007` 为主绑定，分歧未闭合；写型 Admin GraphQL 禁映射 | D-85 首链上传与 Shopify 只读接入 | 正式确认 `CB-FC-007` 为首链主上传绑定、`CB-FC-008` 走独立只读注册，禁止写型 GraphQL 混入 |
| **T05-其余3** | plan §6 其余 3 条未签认项：① **`D06-09`**（复核倾向 `Native-ai-organ` RAG spec + `V` Stage3 六路径，未治理签认）；② **`D09-08`**（未闭合：税率/关税为经验值、拒付证据涉个人数据，需 `K0–K2` 官方锚定）；③ **`D07-04`**（复核条件主源 `lightweight_ontology@92a42930`，`D-78` 签认未闭合） | Wave 2+ 知识/税率/守卫准入 | 逐项补治理签认或 `K0–K2` 官方真源，不阻断本月 MVP 首链 |

### 5.3 阻塞域 C：4 条未独立复验净室（强制执行顺序 `04 → 02 → 01 → 03`）

> 四条均基于 `zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016`，当前均停在 M1 规格草案 / `M2-synthetic` 上限（**0 个 Sage 侧合成夹具实跑、0 个独立复验签认**），共性硬阻包括：`tmp/sage-batch-c/ontokit-cleanroom-source-lock.json` 两仓均不存在、四件均跳过 Gate 7（跨仓 shadow replay `not_run`）、`/internal/store-official/` 实名 `is_staff` 未开通。

| 顺序 | 净室项与草稿定位（L1 仓） | 目标能力 | 实测核心缺陷（源自 `d-review[4]` 与 `e-final-audit[3]`） | 清零硬标准 |
| :---: | :--- | :--- | :--- | :--- |
| **1st** | `cleanroom-04-sop-release-train`（`drafts/analysis/analysis-batch-c-cleanroom-ontokit-04-draft-20261221.md`） | `D06-04 / D08-10 / D05-06 / D04-03` | 定义 S0–S6、三权分离、四步锁步发版与 pin fragment 校验，原被误排在最后；取件范围中 `lightweight-ontology-sop-v4.md` 与 `sage-native-soul-integration-adr.md` **不在源锁内**却断言已锁；缺 D-78 七字段与独立验收/发布/冲突声明 | 重生成 `ontokit-cleanroom-source-lock.json` 纳入全部取件文件；先过 04 定义退出/回滚/门禁映射并完成独立签认 |
| **2nd** | `cleanroom-02-failclosed-contract-runtime`（`drafts/analysis/analysis-batch-c-cleanroom-ontokit-02-draft-20261221.md`） | `D08-03 / D08-07 / D09-10 / D06-01 / D06-07` | 负责定义 `VerdictContract` 三分支、`INDETERMINED_MISSING_INPUT`、canonical SHA/provenance 回执，错误码未冻结先做变异断言即假绿；未绑定 `engine_interface_version` 与 `formula_version`；Sage 侧夹具与 D-78 七字段待补 | 冻结错误码与 `formula_version` 映射、绑定 `engine_interface_version`、跑通 Sage 侧正反夹具 |
| **3rd** | `cleanroom-01-zero-shared-checker`（`drafts/analysis/analysis-batch-c-cleanroom-ontokit-01-draft-20261221.md`） | `D07-01 / D07-03 / D07-04 / D10-07 / D09-10` | 与 02 从同一组 `schema.py/ast_probes.py/independent_checker.py` 取件，同制作方构建两侧违背 `INV-08` 独立性；缺「冲突主题错配」「crosswalk note 丢失」2 类变异夹具（当前仅 4/6，禁引 6/6）；`contracts.py` 与 `test_zero_shared_logic.py` 不在锁内 | 按 `INV-08` 构造期拆分制作与验收主体；补齐 2 类缺失变异夹具并纳入源锁 |
| **4th** | `cleanroom-03-seller-sanitization`（`drafts/analysis/analysis-batch-c-cleanroom-ontokit-03-draft-20261221.md`） | `D04-05 / D08-10 / D07-08 / D05-06` | `StoreGate4Proof` 6 字段（`review_surface/three_power_separation/gate_name/zero_shared_kernel_verified/mutation_capture_ratio/bundle_sha256`）未落入 [capability-binding.v2.json](../contracts/bindings/capability-binding.v2.json)，形成不可机读伪门禁；旧站 DV-3 曾暴露内部码（已于 12-22 修复，需补全量覆盖复验） | 将 `StoreGate4Proof` 字段纳入契约或对齐现有 `0002` 评审模型，实跑跨端脱敏零命中 |

### 5.4 阻塞域 D：L3 Store `/internal/store-official/` 8 条 `preparing` 工作流激活硬门

| 激活硬门项 | `Sage-2.0` 源码精确位置 | 当前实测阻塞态 | 月底 MVP 清零动作（优先 6 条已接线工作流，3 条必选先行） |
| :--- | :--- | :--- | :--- |
| **1. 占位价代码硬锁** | `backend/store_catalog.py` L162–165、`store_internal_official.py` L827–835、`store_v2_supply_admission.py` L232、`store_workflow_status.py` L43 | 全部 8 条 `PRICES[slug][1]=True`；终裁 `publish` 硬返 `409 GATE_PRICING_PLACEHOLDER_BLOCKED` / `PRICE_PLACEHOLDER` | 按冻结 `UD-29` 单位经济（`1 Credit <= ¥0.025`）确定首批 3–6 条工作流正式 Credits 定价并移除占位标志 |
| **2. 三权分离实名终裁** | `backend/models.py` L1132–1140、`store_internal_official.py` | 生产库 0 个实名 `is_staff` 评审号；无 `verdict='publish'` 终裁记录 | 完成 `S-Q4` 开通 3 名互异 `is_staff`，依次执行 `POST /api/store/internal/official/reviews` → `/verify` → `/decide` 落盘 `CapabilityCandidateRecord(published)` + `CompetencyEvidenceRecord` |
| **3. 五道准入硬门证据** | `/internal/store-official/` 五门校验链 | 尚无 8 条工作流的正式五门实跑归档 | 逐条产出 `gate_1_contract_and_pricing`、`gate_2_clean_room_provenance`、`gate_3_d64_synthetic_fixture`、`gate_4_cost_quota_and_appeal`、`gate_5_d04_05_seller_redaction` 全绿证据（零真实 ASIN/禁词） |
| **4. 引擎/凭据/签名私钥注入** | `backend/settings.py` L257–288、`store_v2_catalog.py` L325 | 6 条已接线工作流默认空配置（`engine_ready` 阻断，降级 `degraded_sample_only`）；`storyboard`/`viral-remake` 未入 `RUNNABLE`；`.sagepack` 私钥未注入（fail-closed） | 生产环境注入 `SAGE_STORE_REVIEW_MCP_URL`+`KEY`、`SAGE_STORE_SENTIMENT_ENGINE_*`（或 `LLM_API_KEY`+`REVIEWS_JSONL`）、`V13_AD_REPORTS_JSONL`、`V13_DATA_COLLECT_JSONL` 与 `SAGE_STORE_SAGEPACK_PRIVATE_KEY_PEM`/`_FILE`；`storyboard`/`viral-remake` 明确留在 Wave 2+ |
| **5. 双物理开关解耦接线** | `backend/settings.py` L244–248、`store_v2_supply_admission.py` L41–70 & L123 | `STORE_SUPPLY_ACTIVATION_ENABLED` 默认 `False`，且 `assert_supply_activation_enabled()`（L67）尚未接入 `execute_supply_state_transition`/`review_decide` 调用链；`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 硬锁 `False` 且 `verify_published_review_gate()` L123 强制要求保持 `False` | 将 `assert_supply_activation_enabled()` 补接入状态迁移调用链后按 `D-87.3` 独立开启供给沙盒激活；**严禁擅自解锁 `STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False`**（留待 Wave 4） |

### 5.5 阻塞域 E：`Sage-2.0/web-store` `AccessPlanView` 与治理中心静态 Mock → 实网 API 接线清单

| 前端文件与精确行号（`Sage-2.0/web-store/src/`） | 当前静态 Mock / 协议错配实态 | 目标后端 API 端点（`backend/urls.py` L36–53 / `store_v2_access.py`） | 对齐 L2 Soul 契约路径 |
| :--- | :--- | :--- | :--- |
| `components/governance/AccessPlanView.tsx` L7, L124–126, L152–158, L434–496；`lib/governance-data.ts` L144–297；`lib/store-governance-mappers.ts` L10–11, L106–114, L161–164, L192–202；`stores/useGovernanceCenterStore.ts` L122 | 签发 `POST` 与 3s 轮询 `GET` 已接实网，但候选列表、`?slug=` 校验、复用/新增 diff 与预估额度全读 3 条静态 `SYNTHETIC_ACCESS_PLAN_CANDIDATES`（旧版 `v2.3.1/2.3.0/2.1.0`）；签发后未用 `issuedPlan.reuseDiff` 替换静态 diff；`mapAccessPlansList` 零调用；`buildDefaultOperatingScope()` 写死 `market:['US'], channel:['amazon'], rolling_days:90` | `GET /api/store/v1/catalog[/<slug>]`、`GET/POST /api/store/v1/access-plans`、`GET /api/store/v1/access-plans/<plan_code>`；桌面轨 `GET /api/desktop/store/access-plans/<plan_code>`、`GET .../artifacts/<slug>`、`POST .../receipt` | [sage-access-plan-v1.schema.json](../contracts/sage-access-plan-v1.schema.json)、[sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json)、[sage-operating-scope-v1.schema.json](../contracts/schemas/sage-operating-scope-v1.schema.json)、[sage-deeplink-uri-v1.schema.json](../contracts/schemas/sage-deeplink-uri-v1.schema.json) |
| `components/governance/OwnedView.tsx` L7, L52–77；`lib/governance-data.ts` L27–112 | 请求 `GET /api/store/v1/governance/owned?lang=<locale>` 后直接 `setRecords(res.items)` 无 mapper，后端蛇形 `gates_7d`/`versions`/`name_zh` 与前端驼峰 `OwnedCapabilityRecord` 错配，回落 `SYNTHETIC_OWNED_CAPABILITIES` | `GET /api/store/v1/governance/owned` | [sage-access-receipt-v1.schema.json](../contracts/sage-access-receipt-v1.schema.json)、[sage-d04-05-seller-sanitization-v1.json](../contracts/sage-d04-05-seller-sanitization-v1.json) |
| `components/governance/EntitlementsView.tsx` L6–7, L41–69, L102–177；`stores/useGovernanceCenterStore.ts` L247–268；`lib/governance-data.ts` L315–411 | **硬协议 Bug**：L49 带 `?lang=${locale}` 调 `/api/store/v1/governance/entitlements`，而后端 `store_v2_governance.py` L198 `_require_get_member(request)` 设 `allowed_query=frozenset()` **必返 `422 INVALID_REQUEST`**；且后端返回 `entity_verification`/`funding`/`quota_summary`/`trial_entitlements` 非 `items[]`；主体与 4 项配额全静态，`confirmActivateSelectedEntity` 纯本地变更 | `GET /api/store/v1/governance/entitlements`（去 `?lang=` 参数并按真实 4 段响应重构 mapper） | [sage-desktop-bearer-v1.schema.json](../contracts/sage-desktop-bearer-v1.schema.json)、[sage-commercial-catalog-purchase-2026-12.v1.json](../contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json) |
| `components/governance/ExitImpactView.tsx` L5, L73–77；`lib/governance-data.ts` L544–607；`lib/store-governance-mappers.ts` L486–489；`stores/governanceVersionActions.ts` L2, L72 | `exit/preview`、`exit/execute`、`exit/<exit_code>`、`GET /versions`、`POST /versions/switch` 已接实网；但 `ExitImpactView` 目标选择器与锁名称回退仍用 3 条 `SYNTHETIC_EXIT_RECORDS`，版本切换保留 `SYNTHETIC_VERSION_RECORDS` 元数据回退（另注治理中心外静态基线：`catalog-data.ts` L56、`runtime-console-data.ts` L82/L230、`gapRegistryData.ts` L3） | `GET /api/store/v1/governance/versions`、`POST .../versions/switch`、`POST .../exit/{preview,execute}`、`GET .../exit/<exit_code>` | [sage-store-registration-access-v1.schema.json](../contracts/sage-store-registration-access-v1.schema.json)、[sage-artifact-bundle-v1.schema.json](../contracts/schemas/sage-artifact-bundle-v1.schema.json) |

### 5.6 月底封版最小关键路径（72 小时执行顺序建议）

1. **Step 1（创始人 10 分钟拍板，解除人类阻塞）**：回填 `S-Q4`（`raci-roster.yaml` Store 接口主责实名 + 生产 3 名互异 `is_staff` 账号）并裁定 `T01–T04` 与首批 3–6 条工作流正式 Credits 定价（移除占位锁）。
2. **Step 2（L3 Store 后端 + 前端并行，1–2 天）**：① `Sage-2.0` 修复 `README.md` 6 处 `Epoch 1.4` 口径、校准 `store_v2_registry.py` 能力 ID、补接 `assert_supply_activation_enabled()`、注入 6 条已接线工作流线上 env 与 `.sagepack` 生产签名私钥；② `web-store` 清零 `EntitlementsView` `?lang=` `422` 协议错配、`OwnedView` 蛇形→驼峰 mapper、`AccessPlanView` 动态目录/真实 `reuseDiff` 与历史计划列表接线；③ 走 `/internal/store-official/` 完成首批 3 条首链必选工作流（`ST-007/ST-006/ST-003`）与 3 条辅助工作流（`ST-008/ST-001/ST-004`）三权五门激活（`ST-002/ST-005` 明确留 Wave 2+，`STORE_WORKFLOW_LIVE_CHARGE_ENABLED` 保持 `False`）。
3. **Step 3（L1 脱敏与净室闭环，同步推进）**：优先清洗公开仓 `repos-for-sageos` `contribution-map` 与 `baseline-catalog.json` 中高危 IPv4 / `.pem` / 非合成 ASIN / 绝对路径 / 邮箱 PII；重生成 `ontokit-cleanroom-source-lock.json` 并严格按 `04 → 02 → 01 → 03` 完成净室复验；执行 `T10` 重算 133 仓基线快照。
4. **Step 4（三仓锁步终验与发版）**：在冻结测试实例上跑通 D-85 首链 `VOC → Shopify` 端到端合成验收（写入 `acceptance-ledger.v1`），复跑三仓 `Epoch 1.4` 44/44 契约锁与宪法全门禁零红字后封版。
