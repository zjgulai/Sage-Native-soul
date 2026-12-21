---
title: D-76 合成测试数据登记模板（DR-01 ～ DR-17）
doc_type: workflow
module: sage-native-soul
topic: dr-01-17-synthetic-test-data-template
status: stable
created: 2026-12-21
updated: 2026-12-21
owner: self
source: human+ai
---

# `DR-01` ～ `DR-17` 合成测试数据登记模板（`D-76` / `GAP-16`）

> **硬红线**：本表登记的所有数据必须为 100% 合成数据（费用上限 `¥0`，严禁任何真实店铺、真实客户隐私、真实支付凭据或真实 10 位 Amazon ASIN）；商品编码统一使用 `SYN0000101` 等合成短码。由制作方（周健）填毕实例值与 SHA-256，由独立验收人（李梁）跨会话复核签认后方可启动首批 8 场景实跑（`C01 / C10 / C12 / W01 / W03 / H02 / H10 / L02`）。

| 编号 | 测试数据项 | 所属租户/实例 | 形态与字段要求 | 脱敏/净室红线 | 当前状态 | 填报人 / 复核人 |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `DR-01` | 合成租户 A 主体配置 | `SYN-TENANT-A` | 个人 + 企业 `BillingAccount` 与 `Membership` | 零真实企业税号/实名 | `PENDING` | 周健 / 李梁 |
| `DR-02` | 合成租户 B 隔离对照主体 | `SYN-TENANT-B` | 跨租户越权拒返 `403 ACCOUNT_MISMATCH` 对照账号 | 与 A 零交集 | `PENDING` | 周健 / 李梁 |
| `DR-03` | 四角色 OIDC 测试身份 | `TEST-01` | `owner / billing_admin / member / independent_verifier` | 隔离测试 IdP，禁生产令牌 | `PENDING` | 周健 / 李梁 |
| `DR-04` | 合成商品主档（US/DE/JP） | `TEST-01` | SKU 短码 `SYN0000101..103`、尺寸重量、币种（含 `JPY`） | 禁真实 10 位 ASIN | `PENDING` | 周健 / 李梁 |
| `DR-05` | VOC 评论数据集（达标样本） | `TEST-01` | `>= 50` 条合成英文/德文评论 CSV/JSONL | 零真实买家姓名/邮箱 | `PENDING` | 周健 / 李梁 |
| `DR-06` | VOC 评论数据集（低样本免扣单） | `TEST-01` | `<= 29` 条合成评论（验证 `0 Credit` 自动解冻） | 同上 | `PENDING` | 周健 / 李梁 |
| `DR-07` | 商品内容合规预审图片包 | `TEST-01` | 5 张合成 PNG/JPG（含 1 张违规宣称标注样例） | 零真实品牌商标 | `PENDING` | 周健 / 李梁 |
| `DR-08` | 广告投放诊断搜索词报表 | `TEST-02` | 合成广告活动与搜索词 CSV（含高耗低转词） | 零真实店铺投放流水 | `PENDING` | 周健 / 李梁 |
| `DR-09` | 1688 阶梯采购与头程箱规表 | `TEST-02` | 多档 MOQ 报价、材积除数与阶梯费率（十进制字符串） | 零真实供应商联系方式 | `PENDING` | 周健 / 李梁 |
| `DR-10` | 合成 Shopify 只读商品导出 CSV | `TEST-02` | 用于首链 VOC→Shopify 改版对照与文件 Diff 回写 | 零真实域名/API Key | `PENDING` | 周健 / 李梁 |
| `DR-11` | `.sagepack` 合法签名知识包 | `TEST-02` | Ed25519 签名 + 规范化 `artifact_sha256` | 净室合成规则正文 | `PENDING` | 周健 / 李梁 |
| `DR-12` | `.sagepack` 篡改对照包 | `TEST-02` | 故意改 1 字节验证桌面拒收且零本地落盘 | 同上 | `PENDING` | 周健 / 李梁 |
| `DR-13` | `AccessPlan` 合法与 `partial_blocked` 快照 | `TEST-03` | 含必选 `all` 组件失败场景验证锁定 `partial_blocked` | 零凭据快照 | `PENDING` | 周健 / 李梁 |
| `DR-14` | `unknown_timeout` 对账故障注入样例 | `TEST-03` | 模拟连接器超时，验证先对账禁止盲重试（`RT-02`） | 隔离沙盒端点 | `PENDING` | 周健 / 李梁 |
| `DR-15` | 撤权即时拦停样例 | `TEST-03` | `decision-revoked` / 连接器 revoke 后禁止后续派发（`RT-03`） | 隔离测试连接器 | `PENDING` | 周健 / 李梁 |
| `DR-16` | 3 名互异实名 `is_staff` 测试评审账号 | `TEST-03` | `submitted_by != verified_by != decided_by`（验证 `409 SoD`） | 仅 staging 生效 | `PENDING` | Store 平台主责 / 李梁 |
| `DR-17` | `D04-05` 卖家脱敏阴性/阳性测试集 | `TEST-03` | 24 条规则全覆盖对照载荷（见 `sage-d04-05-seller-sanitization-v1.json`） | 合成 ASIN 须分段拼接 | `PENDING` | 周健 / 李梁 |
