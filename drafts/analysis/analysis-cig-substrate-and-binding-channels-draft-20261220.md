---
title: CIG 能力接入与治理台地基建设规范与四类资产绑定契约设计（草稿）
doc_type: analysis
module: capability-ingestion
topic: cig-substrate-and-bindings
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# CIG 能力接入与治理台地基建设规范与四类资产绑定契约设计（草稿）

> **目标**：解决 114 仓蒸馏卡池向 Store 与 Sage.app 接入时的四大底层工程阻断：
> 1. `source_revision` 缺失与回填冻结规范；
> 2. `evidence_state` 96 种自由文本向 5 维标准枚举的归一化映射；
> 3. 可机读的拒收原因码（Rejection Codes）标准化字典；
> 4. 当前 `capability-binding.v1.json` 仅覆盖 `workflow`/`tool_service` 的空洞，补齐 `skill`、`knowledge_base`、`workbench`、`extension_package` 四类基础资产的机读绑定通道蓝图。

---

## 1. 源版本固化（Source Revision Pinning）规范

### 1.1 现状与拦截铁律
- **现状**：底稿 1102 条贡献边及 337 行筛选矩阵中 `source_revision` 字段全部为 `null`，且 337 行全部为 `source_suggestion_not_adopted`。
- **铁律（D-63 / D-86 #23）**：**缺不可变版本锁（SHA）一律不放行，任何资产禁止以 `latest` 或未固化 commit 进入 M1 净室扫描或 Store 目录。**

### 1.2 回填标准三元组
凡进入 L1 及以上候选池的仓库，CIG 必须在台账登记中记录不可变版本三元组：
```json
{
  "source_repo": "owner/repo",
  "source_commit_sha": "40位完整十六进制SHA",
  "source_tag_or_release": "可选，不可变的语义版本tag",
  "pushed_at": "ISO-8601时间戳",
  "license_file_sha256": "仓库根目录LICENSE文件的SHA-256，无则为null"
}
```
**实测范例**：
- `zjgulai/plugin_hub`：`commit 06554b5bd2e00c3f07e0603fe7c2d7e32b4df08a`，LICENSE SHA-256 `6e5e8e...`。
- `lillian-maker/voc-workbench`：`commit 0430b5bf7898b6aaedc312f475f97454e1aeea96`，LICENSE SHA-256 `8e1a3c...`。

---

## 2. 证据态归一化（Evidence State Canonicalization）

### 2.1 归一化映射表
底稿矩阵中存在 96 种自由文本描述（如 `SPEC-ONLY / 源卡 verified（0/321 完成）`、`DESIGN / 源卡 verified`），导致机器自动化门禁无法求值。CIG 统一建立向五大标准证据等级的强行收敛映射：

| 原始模式 / 关键词 | 标准机读枚举 | 定义与判定依据 | 是否可作 M2 准入前置 |
|---|---|---|---|
| `IMPL-GATE`、包含完整门禁自动化用例 | **`IMPL-GATE`** | 已有自动化回归套件与契约拦截门禁，通过测试即可证明 | **是**（需运行通过日志） |
| `IMPL-PART`、部分实现、已有代码片段 | **`IMPL-PART`** | 代码已落盘但缺乏全覆盖测试或有已知边界缺陷 | **否**（需先补齐用例升至 IMPL-GATE） |
| `SPEC-ONLY`、仅规范、仅接口定义 | **`SPEC-ONLY`** | 仅有 Schema、类型定义或文档规格，无执行逻辑 | **否**（必须先实施实现） |
| `DESIGN`、方案、草案、设计稿 | **`DESIGN`** | 仅有设计方向与思路，无代码落地 | **否**（仅为设计参考） |
| `GAP`、缺口、未实现、自建无源 | **`GAP`** | 明确识别为系统缺口，无直接可用源码 | **否**（需列入工程任务新建） |

*规则*：任何带附加散文后缀的复合状态（如 `X / 源卡 verified`），机器门禁只提取前置主状态 `X` 进行逻辑求值，后缀仅作为历史留存字段存入 `raw_evidence_remark`。

---

## 3. 标准化拒收原因码字典（CIG Rejection Codes）

CIG 自动准入守卫与人工评审台执行时，命中任何拦停规则必须输出标准原因码，禁止自由文本报错：

| 原因码 | 严重级别 | 触发条件 | 解锁前置与处置动作 |
|---|---|---|---|
| **`NO_LICENSE`** | **FATAL（一票否决）** | 仓库根目录无有效许可证，或许可证为私有专有、禁止商用/再分发 | 仓库 owner 补齐开源 LICENSE（如 MIT）或签署企业书面授权函。 |
| **`SOURCE_REVISION_NULL`** | **FATAL（一票否决）** | 资产来源未锚定到具体不可变 Commit SHA，使用了浮动分支 | 获取最新干净 commit 并在 CIG 台账中冻结 SHA。 |
| **`PII_UNSTRIPPED`** | **BLOCK（硬阻断）** | 资产源码、测试夹具或文档中包含真实姓名、飞书 Token、外网私有 IP、真实域名 | 经 AST/正则清洗，将真实凭据替换为占位符，买家昵称经 HMAC 加盐散列。 |
| **`BRAND_BOUND`** | **BLOCK（硬阻断）** | 资产硬编码特定单一品牌（如 Momcozy、CeraVe）业务逻辑或真实经营指标 | 抽象为可配置参数，品牌特有规则剥离至外部配置表。 |
| **`SYNTHETIC_EVIDENCE`** | **WARN / DOWNGRADE** | 证据为纯本地合成数据，无真实运行闭环验证 | 证据等级封顶为 M2（离线通过），严禁标记为生产验证通过。 |
| **`PRIVATE_REPO`** | **BLOCK（需核查）** | 仓库为内部私有，外部 CI 或评测无法复现源码 | 确认本方企业所有权并建立自动化镜像读取通道，或走 D-78 净室替代路径。 |
| **`BINDING_CHANNEL_MISSING`** | **BLOCK（架构挂起）** | 资产类型在绑定契约（capability-binding）中尚无可用规范通道 | 待契约扩展或走临时插件化挂载。 |

---

## 4. 四类资产机读绑定通道规范（Capability Binding Extension Blueprint）

### 4.1 契约扩展示例（拟议 `capability-binding.v2` 草案）
针对当前 `capability-binding.v1.json` 中仅有 `workflow` 与 `tool_service` 导致的「技能无法绑定专家」断点，设计扩充四类资产的标准 Schema 规范（本草案供后续契约升 pin 使用，不破坏当前 v1 锁）：

```json
{
  "schema_version": "2.0-draft",
  "binding_examples": [
    {
      "binding_id": "CB-SKILL-001",
      "capability_id": "D04-06",
      "asset_type": "skill",
      "asset_slug": "skill-opportunity-mining",
      "asset_version": "1.0.0",
      "seat_ids": ["AGT-008", "AGT-006"],
      "duty_slot_ids": ["DUTY-AGT-008-01"],
      "first_chain_use": "required",
      "adaptation": "SKILL.md package loaded into expert execution context; permission ceiling read_only",
      "store_registry_state": "runnable",
      "status": "planned"
    },
    {
      "binding_id": "CB-WB-001",
      "capability_id": "D04-06",
      "asset_type": "workbench",
      "asset_slug": "voc-workbench",
      "asset_version": "1.0.0",
      "seat_ids": ["AGT-006", "AGT-008", "AGT-021"],
      "duty_slot_ids": ["SKILL-AGT-006-02"],
      "first_chain_use": "supporting",
      "adaptation": "Controlled deep-linking via matter_ref; 9 read-only MCP capabilities mapped via svc-collector-v1",
      "store_registry_state": "runnable",
      "status": "planned"
    },
    {
      "binding_id": "CB-KB-001",
      "capability_id": "D06-04",
      "asset_type": "knowledge_base",
      "asset_slug": "sagepack-cross-border-compliance",
      "asset_version": "1.0.0",
      "seat_ids": ["AGT-043", "MGT-002"],
      "duty_slot_ids": ["DUTY-AGT-043-01"],
      "first_chain_use": "required",
      "adaptation": "Ed25519-signed .sagepack archive mapped into desktop Knowledge Center Tier-1",
      "store_registry_state": "runnable",
      "status": "planned"
    },
    {
      "binding_id": "CB-EXT-001",
      "capability_id": "D08-10",
      "asset_type": "extension_package",
      "asset_slug": "ext-desktop-rubric-inspector",
      "asset_version": "1.0.0",
      "seat_ids": ["MGT-001", "MGT-003"],
      "duty_slot_ids": ["DUTY-MGT-001-01"],
      "first_chain_use": "supporting",
      "adaptation": "Desktop host UI extension package mounted under extensions module M09",
      "store_registry_state": "runnable",
      "status": "planned"
    }
  ]
}
```

### 4.2 桌面 5 类资源归口挂载映射铁律
按 [六类标准](../../docs/api/sage-standard-six-type-access-and-acceptance-stable.md) §1.1.4，资产不论何种形态，在桌面端严格落入以下 5 类归口桶：
- `workflow` → **`工作流`**
- `workbench` → **`专家`**（作为专家详情的附属看数工作台）
- `skill` → **`扩展`**（作为专家装配的特定技能）
- `knowledge_base` → **`知识中心`**（挂入四层知识库 Tier 1–4）
- `extension_package` → **`扩展`**
- `tool_service` → **`扩展`**
- 任何触发自动化巡检的后台策略 → **`自动化`**（初始必须 `enabled: false`）

---

## 5. 地基就绪对后续批次的解锁判据

只有当以下三项条件满足时，方可正式发起 P2（绑定型）或 P3（服务型）的准入演练：
1. **地基可机读化验证**：CIG 准入检查脚本可自动化读取仓库的不可变版本锁与 MIT/开源许可，对无许可或未锁定版本仓库自动打出 `NO_LICENSE` / `SOURCE_REVISION_NULL` 阻断。
2. **三权分离人员到位**：`Sage-2.0` `/internal/store-official/` 评审台具备 3 名互异实名工作人员账号，能签发正规 `ORV-*` 评审单。
3. **绑定通道完成升 Pin**：完成 `capability-binding` 契约对四类资产通道的扩充，并通过三仓锁步发版（Soul Pin -> 双仓 Consumer Test -> 升版）。
