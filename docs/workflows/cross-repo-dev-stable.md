---
title: 三仓协作与本地联调
doc_type: workflow
module: sage-ecosystem
topic: cross-repo-dev
status: stable
created: 2026-12-18
updated: 2026-12-19
owner: self
source: ai
---

# 三仓协作与本地联调

依据 [D-68](../architecture/sage-decisions-native-agenticos-stable.md#d-68)、[D-84](../architecture/sage-decisions-native-agenticos-stable.md#d-84) 与 [D-86](../architecture/sage-decisions-native-agenticos-stable.md#d-86) 第 19、20 条。三仓保持独立 git：`Sage`、`Sage-2.0`、`Sage-Native-soul`；跨产品契约唯一真源在本目录 `docs/contracts/`，不建独立契约仓，不合并 monorepo。

## 1. 职责与接口 owner

| 角色 | 职责 | 具名 |
|---|---|---|
| 灵魂仓维护人 | 契约语义与版本、`docs/contracts/` 变更评审、P-15 跨仓 RACI | 灵魂仓维护人 |
| Sage 接口 owner | Sage 消费端契约变更、consumer test 与 pin 升级 | 周健 |
| Store 接口 owner | Store 生产端契约变更、consumer test 与 pin 升级 | 李梁 |
| 独立验收 | 验收签认、复验人字段；不参与同版本接口 owner 签认 | D-64 具名独立验收人 |

接口 owner 共同签契约版本号；破坏性变更须经灵魂仓 D 编号。契约变更顺序：先改 `docs/contracts/`，跑通 `node scripts/check-contracts.mjs`，再改两仓实现与 consumer test，最后升级两仓 pin。

## 2. 契约 pin 机制

- 灵魂仓 `docs/contracts/contracts-pin.json` 是契约集清单，记录每份契约文件的 `contract_version` 与 SHA-256。
- Sage 与 Store 仓根各有一份 `contracts-pin.json`，记录 `soul_commit`、`soul_repo` 与同一份契约清单。消费者必须显式 pin，不得浮动到最新。
- CI 按 `soul_commit` 检出灵魂仓，设置 `SAGE_CONTRACTS_DIR` 指向检出目录的 `docs/contracts`；本地联调可直接指向同级 `Sage-Native-soul/docs/contracts`。
- 单仓检出缺少灵魂仓时，consumer test 显式 skip 并打印 skip 原因，不静默通过。
- 灵魂仓提交前，pin 文件的 `soul_commit` 置 `null`、`pin_state` 置 `pending-soul-commit`；提交后由接口 owner 回填该提交哈希并升级 `pin_state` 为 `pinned`。本地校验以文件 SHA-256 为准。
- 不使用 git submodule，不复制契约到产品仓。

校验命令：

```bash
node scripts/check-contracts.mjs
node scripts/check-contracts.mjs --self-test
bash scripts/dev/dev-check.sh
```

## 3. 本地联调入口

根级脚本位于灵魂仓 `scripts/dev/`：

- `dev-check.sh`：校验契约清单、pin 文件与本地契约文件哈希；存在同级两仓时打印 consumer test 入口与 `SAGE_CONTRACTS_DIR`。不启动服务、不连接真实商家。
- `dev-up.sh`：检查三仓与 `SAGE_DEVKIT_DIR` 前置；若提供 devkit（含 stub IdP 与 mock-store），按其入口启动本地栈；未提供时明确失败并提示所需环境变量，不凭空启动虚假服务。

环境变量：

| 变量 | 用途 |
|---|---|
| `SAGE_CONTRACTS_DIR` | 指向契约目录；本地默认同级 `Sage-Native-soul/docs/contracts` |
| `SAGE_DEVKIT_DIR` | devkit 根目录；`dev-up.sh` 调用其 `bin/devkit` 或 `scripts/dev-up.sh` |
| `SAGE_DESKTOP_STORE_SCOPE` | 桌面 Store 调用 scope；生产 compose 显式配置，缺失 fail-closed |
| `SAGE_DESKTOP_OIDC_ISSUER` / `SAGE_DESKTOP_OIDC_JWKS_URI` | 桌面 bearer 验签；本地用 devkit stub IdP |

本地栈边界：只用合成租户与合成数据集；费用上限 0；不接真实 Shopify 店铺、不写生产账户、不执行真实扣费。

## 4. 三仓并发分工

| 仓 | 首链负责 | 互不越界 |
|---|---|---|
| `Sage-Native-soul` | 跨产品机器契约（含 `AccessPlan/Receipt`、Bearer v1.1、`RG-01～RG-07` 回放、确定性核算器、`D04-05` 卖家脱敏规则集）、绑定清单、六类接入标准、工作流文档、D-86 与 UD/GAP 治理台账 | 不改产品源码 |
| `Sage` | A/D/E 线、桌面 bearer 消费端、AccessPlan 消费与回执、事项重放 | 不新造 Store 业务事实 |
| `Sage-2.0` | B/F 线、Store 工作流、Tenant/权益、AccessPlan 生产端与回执存储 | 不出现独立经营状态真源 |

跨边界修改先改契约再改实现；同一文件由单一线负责。契约 owner 不参与同版本独立验收签认。

## 5. 升级路径

1. 接口不一致：先对照 `docs/contracts/` 的机器可读版本；仍无法解决时由灵魂仓维护人召集两仓接口 owner，必要时开新 D 编号。
2. 契约校验失败：阻断合并；不得用单端测试替代共享 consumer test。
3. 环境或凭据问题：停止联调并记录，不把静态契约或 UI 入口汇报为运行证据。
