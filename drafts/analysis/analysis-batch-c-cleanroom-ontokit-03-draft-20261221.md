---
title: 批次 C 净室打样 03｜Sage L2 语义桥接包与 D04-05 剥离门禁
doc_type: analysis
module: capability-ingestion
topic: batch-c-cleanroom-ontokit-seller-sanitization
status: draft
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# 批次 C 净室打样 03｜Sage L2 语义桥接包与 D04-05 剥离门禁

> 净室打样件，不是已上架资产。证据上限 `M2-synthetic`；无独立验收人具名签认，不写 `succeeded/approved`，不进 `AccessPlan`，不修改 `contracts-pin.json`。源文件 SHA-256 原引 `tmp/sage-batch-c/ontokit-cleanroom-source-lock.json`（2026-12-25 盘点：该锁文件未找到，待重新生成）。

## 1. 冻结点与取件范围

- 源仓：`zjgulai/lightweight_ontology@92a42930cf6096f174d995d59406771aef39e016`（MIT、public、非 fork）。
- 取件文件：`src/ontokit/soul_bridge.py`、`schemas/sage-l2-semantic-pack-v1.schema.json`、`artifacts/soul_bridge/sage-app-seller-cards.json`、`artifacts/soul_bridge/sage-store-semantic-packs.json`、`artifacts/soul_bridge/soul-contracts-pin.fragment.json`。
- 排除：`domains/*/domain.yaml` 与 `artifacts/workbench/workbench-bundle.json` 中的品牌词、真实数值、私有兄弟仓引用。
- 已执行验证：源仓 Gate 2 中 soul_bridge 三件套 byte-identical PASS；Gate 6 隐私与本机路径扫描 0 leaks PASS；本次净室扫描中 `soul_bridge.py:60` 为禁词检测正则自身，预期存在；产物中未见真实商品编码字面量或本机绝对路径。

## 2. 能力落点与价值流

| 能力 | fit | Sage 侧要补的具体部件 | 价值流 |
|---|---|---|---|
| `D04-05` | candidate | 卖家可见 DTO 服务端物理剥离：场景码、价值流码、知识层级、席位 ID、职责槽 ID、禁源标识、真实商品编码等 18 条规则 | `BVS-01`/`BVS-04`/`BVS-09` |
| `D08-10` | candidate | `StoreGate4Proof` 必填 review_surface / three_power_separation / gate_name / zero_shared_kernel_verified / mutation_capture_ratio / bundle_sha256 | `CVS-01`/`CVS-03` |
| `D07-08` | supporting | 卖家卡三类轨：红线拦停、审批签认、知识草稿隔离提示；内部字段不进入卖家视图 | `CVS-02` |
| `D05-06` | supporting | 席位 ID 正则 `^(MGT-00[1-3]\|AGT-0(0[1-9]\|[1-4][0-9]\|50))$`；三件套 SHA-256 pin 片段 | `CVS-01` |

## 3. 净室重写规格（M1）

1. **不复制字节**：保留 18 类规则的结构与 fail-closed 语义，规则表达、字段名、错误码按 Sage 现有 `sage-d04-05-seller-sanitization-v1.json` 与 `docs/contracts/` 语义重写；不复制源仓品牌文案、业务数值与文档段落。
2. **服务端剥离**：卖家可见输出只允许标准业务岗位名与 10 类经营问题分类；内部标识一律物理剥离，不做前端遮罩。
3. **三件套契约**：store semantic packs / seller cards / contracts-pin fragment 均按 Schema 校验；`bridge_status` 明确为 L2 待发版列车消费，禁止暗示已上架。
4. **席位与证明**：席位仅用不可变标准 ID；`StoreGate4Proof` 缺失任一必填字段即拒绝进入评审/绑定。
5. **只读与权限**：产物为只读供给候选，不申请外部写权限，不发 `AccessPlan`。

## 4. 合成夹具与验收（M2 上限）

- 正向：合成 seller card 通过 Schema 校验，内部标识 0 命中；三件套 SHA-256 与 pin fragment 一致。
- 负向 1：注入内部场景码、价值流码、知识层级、席位 ID、职责槽 ID、禁源标识、合成商品编码、本机路径、品牌词各一例，卖家可见输出必须 0 命中。
- 负向 2：删除 `StoreGate4Proof` 任一必填字段 → 拒绝生成供给候选。
- 负向 3：使用位置序号席位名 → 拒绝。
- 负向 4：篡改三件套任一 SHA-256 → 拒绝。
- 证据上限：`M2-synthetic`；不接真实商家、不做生产写、不进 `M3/M4`。

## 5. 六联单缺口

| 项 | 当前 | 缺口 |
|---|---|---|
| 资产与净室声明 | 源 SHA/文件 SHA 已锁、禁源扫描通过 | D-78 七字段与独立审查人签认未闭环 |
| Sage 挂载与接口适配 | 目标为 Seller DTO 与 Store Gate 4 候选 | 未升 Pin，未绑定 engine_interface_version |
| 输入/交付与确定性边界 | 18 条规则与三件套 Schema 已定义 | 需与现有 D04-05 规则表逐条对齐 |
| 生命周期与退出锁 | 只读产物 | AccessReceipt 与退出六动作未纳入 |
| 回放与场景覆盖 | 源仓 byte-identical PASS | Sage 侧注入夹具与独立复验待跑 |
| 四方签认与缺口 | 制作方草案 | 独立验收、发布责任、冲突声明待补 |

## 6. 结论

本件把该仓的语义桥接包导出器识别为 `D04-05/D08-10` 的可净室重写小件；当前只有 M1 规格与源侧证据，不构成接入、上架或经营结果结论。品牌数值、Momcozy 真实语义与私有兄弟仓引用均未获授权，禁止复制进 Sage。
