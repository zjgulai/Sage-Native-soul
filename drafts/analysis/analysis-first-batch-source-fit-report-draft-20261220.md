---
title: 首批快赢仓 source-fit 检查报告（草稿）
doc_type: analysis
module: capability-ingestion
topic: first-batch-source-fit
status: draft
created: 2026-12-20
updated: 2026-12-20
owner: self
source: human+ai
---

# 首批快赢仓 source-fit 检查报告（草稿）

> 按 [分批规划 SOP](analysis-capability-ingestion-batch-plan-draft-20261220.md) 第 1–3 步执行：快照登记 / D-63 三查 / 贡献边复核。本轮只读，不写外部仓、不改源码、不发 `AccessPlan`、不进入上架。

## 0. 结论

**10/10 仓判定 L0（隔离），0/10 可进六联单。** 不是能力价值不足，而是 SOP 止损条款被触发：许可门未闭合、PII/品牌内容未剥离、`source_revision` 全空、`selection_status` 全为 `source_suggestion_not_adopted`、边级 `verification_status` 全为 `source_snapshot_only`（零运行证据）。按 D-63「缺版本不放行」和 P1「许可或 PII 任一未清即出队」，今天**没有一仓可直接进 M0→M2**。

**后续批次仍锁定**：P2/P3 必须等首批完整 SOP 复盘冻结后再启动，本轮未产生可复制的「成功放行」样例，只产生了可复制的拒收判据。

## 1. 逐仓判定表

| 仓 | 分层 | 首选拒收原因码 | 并列原因 | 关键事实 / 解除条件 |
|---|---|---|---|---|
| `kb` (`zjgulai/kb`) | L0 | `NO_LICENSE` | 上游 81 源 legal_clearance 未建立 | public；HEAD `2382fbd`（1023 blob 与底稿一致）；无 LICENSE + 81 第三方源 pending；补 LICENSE + 上游逐项授权/D-78 后升 L1 |
| `audits` | L0 | `NO_LICENSE` | `BRAND_BOUND` / `SYNTHETIC_EVIDENCE` / `STALE_SOURCE` | 身份为反推，待有权方确认；README 明示公开可见≠授权；102 冻结资产正文不在公开 clone；证据全本地合成；owner/repo 坐实后按机制重写 |
| `mas_router_method` | L0 | `NO_LICENSE` | `PII_UNSTRIPPED` / `PRIVATETERM_TABLE` / `BRAND_BOUND` / `REVISION_UNPINNED` | HEAD `500248f5` 实测真实飞书 chat_id/message_id 与 83 条真实群消息未脱敏；私有词表未替换；只能取断言语义参照重写 |
| `Reddit_VOC` | L0 | `NO_LICENSE` | `PII_UNSTRIPPED` / `BRAND_BOUND` / `SOURCE_REVISION_NULL` | private；Momcozy 真实舆情、身份快照与竞品名单未剥离；许可/PII/版本三清后复议 |
| `SV-Agent` | L0 | `NO_LICENSE` | `PRIVATE_REPO` / `PII_UNSTRIPPED` / `BRAND_BOUND` / `STALE_SOURCE` | private；22 条边无授权记录；真实品牌内容目录未去；只能 doc-only 参照 |
| `data_achieve` | L0 | `NO_LICENSE` | `PRIVATE_REPO` / `PII_UNSTRIPPED` / `BRAND_BOUND` / `SOURCE_REVISION_NULL` | private；HEAD `2cd18a73` 树内 204 个真实采集产物；公开采集端点与鉴权缺口；只能按规格/D-78 重写 |
| `pmo` | L0 | `PII_UNSTRIPPED` | `NO_LICENSE` / `BRAND_BOUND` / `PRIVATE_REPO` / `SOURCE_REVISION_NULL` | 真人姓名硬编码 `judged_by/owner` + 飞书 token 字面量 + `source_ref` 指向 `.claude/settings.local.json`；禁入净室 |
| `kgraph` | L0 | `NO_LICENSE` | `PII_UNSTRIPPED` | public；HEAD `f95c91a`；`DEPLOY.md` 真实主机 IP/域名/release id；卡级 `_verify_overall=fix` 未修（落点/资产面错标）；须先修卡 |
| `lute-dsh-platform` | L0 | `BRAND_BOUND` | 许可三处矛盾 / 第三方混合许可 / 宿主版本跨代 | 卡面记 MIT 但 GitHub 仓名未坐实且底稿三处许可矛盾；`docs/momcozy-geo` 真实采集件与模板硬编品牌；`exemptions.json` 3 字节空表，机制从未真实使用 |
| `plugin_hub` | L0 | `NO_BLOCKERS_BUT_LICENSE_NULL`（操作上 `NO_LICENSE`） | `SOURCE_REVISION_NULL` | public；blocker=0、risk=none；HEAD `6236440…` 可冻结；10 条边仅 1 条有矩阵行（SRC-033）；适合当流程样例而非补 P0 空洞样例 |

**特别说明**：`voc-workbench` 是第 115 个登记仓，不在 114 卡 `contributions` 内，本轮不计入 10 仓统计；其 MIT 已由 owner 授权代落，但上游 `~/project/ai_nlp_voc/` 无 LICENSE、v7.5.1 manifest 证据等级 `L2-local-operator-instructed`，仍限 M2 合成 fixture。

## 2. 跨仓共因（可机读的拒收原因码）

| 原因码 | 含义 | 命中仓 |
|---|---|---|
| `NO_LICENSE` | 仓级或上游许可未闭合，不得复制源码字节 | 9/10（lute-dsh-platform 为许可矛盾未裁） |
| `NO_BLOCKERS_BUT_LICENSE_NULL` | blocker=0 不等于授权；仅许可与版本未清 | plugin_hub |
| `PII_UNSTRIPPED` | 真实身份、聊天、作者、令牌、主机标识未剥离 | mas_router_method / Reddit_VOC / SV-Agent / data_achieve / pmo / kgraph |
| `BRAND_BOUND` | 品牌专属语料/模板/客户数据未去品牌化 | audits / mas_router_method / Reddit_VOC / SV-Agent / data_achieve / pmo / lute-dsh-platform |
| `SOURCE_REVISION_NULL` / `REVISION_UNPINNED` | 1102 边与 337 矩阵行 `source_revision` 全空；D-63 缺版本不放行 | 10/10 |
| `SYNTHETIC_EVIDENCE` | 证据为本地合成夹具，不可当生产运行证据 | audits |
| `PRIVATE_REPO` | 私有仓、外部不可复现，须 owner 授权 | Reddit_VOC / SV-Agent / data_achieve / pmo |

## 3. 下一步建议（不是当前放行）

按「先修地基、再排产」顺序，且全部以有权方授权为前提：

1. **先解 `plugin_hub`**：唯一 0 blocker、public、1.2MB；owner 落 LICENSE（可参照 voc-workbench MIT 路径）→ 冻结 `source_revision` → 裁定 EDGE-0952 矩阵缺口与 `author_display` PII 分类 → 作为「六联单流程打通」样例。反面：其可施工面小、不在 BATCH-01 首批 18 包，不能当补 P0 空洞的样例。
2. **再修 `kgraph` 卡**：`_verify_overall=fix` 未修，integration_surfaces 过报、能力 ID 错标；修卡后再评估。其脱敏目标（IP/域名/release id）可用 grep 命中数 0 断言机械验证，但 `knowledge_base` 类在 capability-binding 中绑定条目为 0，无机读通道。
3. **最后看 `lute-dsh-platform`**：需 owner 裁定三处许可矛盾、逐源复核第三方许可、物理剥离 `docs/momcozy-geo`，并补做 D-78 clean-room 记录；`exemptions.json` 3 字节空表只能当机制实现，不能当运行闭环。

## 4. SOP 复盘（首批冻结候选，待用户确认）

本轮证明 SOP 第 1–3 步有效，但**还没有成功放行案例**，不能宣称「完整经验与 SOP 已形成」。冻结前应补两件：

- 将本报告的拒收原因码接入 CIG 台账，作为自动判定字典；
- 至少跑通一个仓的许可补齐 → 版本冻结 → 六联单 → 评审台全流程（建议 plugin_hub），形成正反例后，才解锁 P2/P3。

在此之前，P2/P3 继续锁定，不因本轮检查完成而自动启动。
