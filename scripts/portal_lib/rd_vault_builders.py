"""Wave S3 builders for P10-P15 shards, full bidirectional lineage closure, and contract tests."""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path
from typing import Any

from .extractors import portal_href_for

_LINK_BUCKETS = ("decisions", "capabilities", "experts", "duty_slots", "contracts", "workflows", "code_anchors")
_D_REF_RE = re.compile(r"\bD-(?:0[1-9]|[1-7][0-9]|8[0-8])\b")
_CAP_REF_RE = re.compile(r"\bD(?:0[1-9]|10)-\d{2}\b")
_SEAT_REF_RE = re.compile(r"\b(?:MGT-00[1-3]|AGT-0(?:0[1-9]|[1-4][0-9]|50))\b")
_SLOT_REF_RE = re.compile(r"\b(?:SKILL|DUTY)-(?:AGT|MGT)-\d{3}-\d{2}\b")
_ST_REF_RE = re.compile(r"\bST-00[1-9]\b")
_CONTRACT_PATH_RE = re.compile(r"docs/contracts/[A-Za-z0-9._/-]+\.(?:json|md)")
_CALC_HINT = {
    "gross_margin_breakeven_roas": "calc-margin-roas-v1.0.0",
    "first_leg_dimensional_freight": "calc-dim-freight-v1.0.0",
    "listing_compliance_threshold": "calc-listing-compliance-v1.0.0",
    "tiered_1688_procurement_quote": "calc-1688-tiered-v1.0.0",
}
_CALC_DEF_KEYS = {
    "gross_margin_breakeven_roas": ("MarginRoasInputs", "MarginRoasOutputs"),
    "first_leg_dimensional_freight": ("DimFreightInputs", "DimFreightOutputs"),
    "listing_compliance_threshold": ("ListingComplianceInputs", "ListingComplianceOutputs"),
    "tiered_1688_procurement_quote": ("Procurement1688Inputs", "Procurement1688Outputs"),
}
_CALC_ABSTAIN = "缺任一必填输入或成本未核实时必须返回 INDETERMINATE_MISSING_INPUT 且 outputs=null，严禁 LLM 心算估算。"
_MCP_SAMPLES: dict[str, tuple[dict[str, Any], dict[str, Any]]] = {
    "sage_search": ({"query": "voc", "include_market": True, "lang": "zh"}, {"items": [{"slug": "voc-opportunity-insight", "unit": "次", "credits": 200, "status": "preparing"}]}),
    "sage_describe": ({"workflow": "voc-opportunity-insight", "lang": "zh"}, {"slug": "voc-opportunity-insight", "unit": "次", "read_only": True, "appeal_window_days": 7}),
    "sage_upload": ({"filename": "sku-demo-01.png", "content_base64": "<synthetic-base64-redacted>", "purpose": "input"}, {"file_id": "F-SYNTH-01", "mime": "image/png", "purpose": "input"}),
    "sage_quote": ({"workflow": "user-sentiment-analysis", "inputs": {"product_ref": "SKU-SYNTH-01", "review_window_days": 90}}, {"quote_id": "Q-SYNTH-0001", "estimated_credits": 200, "max_credits": 200, "expires_in_sec": 900}),
    "sage_run": ({"quote_id": "Q-SYNTH-0001", "idempotency_key": "idem-20261226-demo-01"}, {"run_id": "R000000001", "status": "queued", "idempotent_replay": False, "window_hours": 24}),
    "sage_provide_input": ({"run_id": "R000000001", "answers": {}}, {}),
    "sage_get_run": ({"run_id": "R000000001"}, {"run_id": "R000000001", "status": "delivered", "charged_credits": 0, "live_charge_enabled": False}),
    "sage_accept": ({"run_id": "R000000001"}, {"run_id": "R000000001", "accepted": True, "appeal_closed": True}),
    "sage_appeal": ({"run_id": "R000000001", "reason": "合成样例复核申诉", "file_ids": []}, {"appeal_id": "A-SYNTH-01", "status": "open"}),
    "sage_balance": ({}, {"available_credits": 1200, "account_monthly_budget": 5000, "key_single_cap": 500}),
    "sage_ad_diagnosis": ({"account_ref": "demo-brand-01", "objective": "排查近 30 天转化下滑", "lang": "zh"}, {"status": "quote_ready", "read_only": True, "findings_count": 3}),
}
_CLUSTER_DEFS = (
    ("cluster1", "C1 身份席位", "身份、桶位与不可变席位绑定", ["slug", "pinned_version", "asset_kind", "sanbao_bucket", "engine_interface_version", "seat_id", "duty_slot_ids", "capability_id"], "校验 slug、SemVer（禁 latest）、14 项白名单接口、53 席闭表与 108 能力编号。"),
    ("cluster2", "C2 签名净室", "Ed25519 制品清单与净室溯源", ["format", "bundle_id", "bundle_version", "artifact_kind", "bundle_sha256", "files", "signature", "created_at", "spdx_license"], "闭合 SagepackManifest（11 键零带内公钥），强制 SPDX 许可与零红源净室声明。"),
    ("cluster3", "C3 六维范围", "账户上下文与 StoreExecutionScope", ["account_id", "account_context_policy", "operating_scope_sha256", "brand", "market", "channel", "product", "period", "campaign"], "强制 required_fail_closed、ISO-3166 alpha-2（禁 UK/EU/GLOBAL）、零幽灵键与滚动天数上限。"),
    ("cluster4", "C4 权限幂等", "权限封顶、幂等窗口与退出动作", ["permission_tier", "automation_slot", "dependency_tier", "idempotency_window_hours", "dual_stop_settlement_audit", "supported_exit_actions", "wo_reference_lock_enforced"], "Wave 1-3 锁死 read_only 与 automation_slot=false，24h 幂等，停跑/释额双字段与 6 退出动作。"),
    ("cluster5", "C5 核算脱敏", "Draft 2020-12 I/O、四核算器与 24 规则脱敏", ["json_schema_dialect", "mcp_endpoint", "mcp_required_scope", "required_calculators", "llm_freehand_arithmetic_allowed", "missing_input_verdict", "seller_copy_preview"], "锁定 /mcp/v1 与禁 LLM 心算，seller_copy_preview 全量通过 24 条卖家脱敏规则。"),
)
_EVO_PHASES = (
    ("P1", "基础架构立宪", "D-01..D-24", 1, 24, "主权、双层状态机、信号与确定性核算", ["D-01 事项与工单分层", "D-12 六类能力接入", "D-24 确定性核算器"], "#0A7CFF"),
    ("P2", "保证执行与闭环", "D-25..D-48", 25, 48, "保障结论、例外、权利时限与接责重开", ["D-28 血缘与追踪", "D-29 结果观察期", "D-30 严格重放"], "#533AFD"),
    ("P3", "组织与专家基线", "D-49..D-61", 49, 61, "壳层 13 页、53 席、职责槽与六仓来源", ["D-49 UI 隔离", "D-54 6×4 知识分层", "D-60/D-61 胜任与六仓"], "#00A86B"),
    ("P4", "契约锁与跨仓治理", "D-62..D-84", 62, 84, "跨产品契约真源、鉴权收敛与三仓锁步", ["D-68 契约锁", "D-70/71/72 鉴权账户", "D-84 三仓发版列车"], "#D97706"),
    ("P5", "首链与 Epoch 1.4", "D-85..D-88", 85, 88, "首链落地、宪法统一与运行时契约收口", ["D-85 首链闭环", "D-87 宪法八条", "D-88 Epoch 1.4"], "#E11D48"),
)
_FLOW_SPECS = (
    ("F-01", "sanbao-app-host", "ingress-desktop-api", "Bearer JWT + X-Billing-Account", "restore_to_upstream", ["desktop-bearer-required", "ACCOUNT_CONTEXT_REQUIRED"], "auth"),
    ("F-02", "sanbao-app-host", "ingress-mcp-v1", "JSON-RPC 2.0 /mcp/v1", "restore_to_upstream", ["RATE_LIMITED", "METHOD_NOT_ALLOWED"], "mcp"),
    ("F-03", "sanbao-deeplink-guard", "store-access-plan", "sage://store/access-plan?code=...", "restore_to_upstream", ["PLAN_SNAPSHOT_MISMATCH", "forbidden_legacy_workflows_route"], "plan"),
    ("F-04", "sanbao-update-verifier", "ingress-releases-static", "latest-mac.json + zip/dmg", "strip", ["missing_checksum_fail_closed"], "release"),
    ("F-05", "ingress-desktop-api", "store-desktop-auth", "去 query 日志 · 透传 Bearer", "restore_to_upstream", ["desktop-token-revoked", "ACCOUNT_MISMATCH"], "auth"),
    ("F-06", "ingress-mcp-v1", "store-mcp-runtime", "store-mcp-api-key · OPTIONS", "restore_to_upstream", ["INSUFFICIENT_CREDITS", "IDEMPOTENCY_CONFLICT"], "mcp"),
    ("F-07", "ingress-internal-official", "store-internal-sod", "Basic Auth + OIDC staff", "basic_auth_gate_only", ["OFFICIAL_REVIEW_PUBLISH_REQUIRED", "SEPARATION_OF_DUTIES_VIOLATION"], "sod"),
    ("F-08", "store-internal-sod", "store-pg16-ledger", "ORV-* publish → 0002 M2", "internal", ["STORE_SUPPLY_ACTIVATION_DISABLED"], "ledger"),
    ("F-09", "store-access-plan", "sanbao-keyring-ed25519", ".sagepack Ed25519 验签", "strip", ["revoked_kid", "response_supplied_pinnedPublicKeyPem_rejected"], "artifact"),
    ("F-10", "store-desktop-auth", "egress-jwks-allowlist", "JWKS 刷新（白名单）", "internal", ["desktop-jwks-unavailable"], "egress"),
    ("F-11", "store-mcp-runtime", "egress-proxy-3128", "受控外调经 3128 代理", "internal", ["operation-reconcile-required"], "egress"),
    ("F-12", "egress-proxy-3128", "egress-model-provider", "只读分析 · 禁 WR-L2..L4 写穿透", "strip", ["PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY"], "egress"),
    ("F-13", "ingress-oauth-wk", "store-desktop-auth", "PKCE / 发现元数据", "strip", ["desktop-auth-unconfigured"], "auth"),
    ("F-14", "egress-proxy-3128", "egress-ssrf-guard", "3 跳 SSRF 与降级核验", "internal", ["desktop-request-invalid"], "egress"),
)


def _escape_regex_pattern(pattern: str) -> str:
    """Convert non-ASCII and literal ASCII alnum into JS-equivalent \\u/\\x escapes."""
    out: list[str] = []
    i, n, in_cls = 0, len(pattern), False
    while i < n:
        ch = pattern[i]
        if ch == "\\" and i + 1 < n:
            out.append(pattern[i : i + 2]); i += 2; continue
        if ch == "[" and not in_cls:
            in_cls = True; out.append(ch); i += 1; continue
        if ch == "]" and in_cls:
            in_cls = False; out.append(ch); i += 1; continue
        if ch == "{" and not in_cls:
            j = pattern.find("}", i + 1)
            if j != -1 and re.fullmatch(r"\d+(?:,\d*)?", pattern[i + 1 : j]):
                out.append(pattern[i : j + 1]); i = j + 1; continue
        out.append(f"\\u{ord(ch):04x}" if ord(ch) > 127 else (f"\\x{ord(ch):02x}" if ch.isascii() and ch.isalnum() else ch))
        i += 1
    return "".join(out)


def _load_json(root: Path, rel: str) -> dict[str, Any]:
    return json.loads((root / rel).read_text(encoding="utf-8"))


def _parse_fm(text: str) -> dict[str, str]:
    if not text.startswith("---\n"):
        return {}
    end = text.find("\n---\n", 4)
    if end == -1:
        return {}
    return {k.strip(): v.strip().strip('"').strip("'") for ln in text[4:end].splitlines() if ":" in ln for k, v in [ln.split(":", 1)]}


def _gw_node(nid: str, label: str, sub: str, badge: str, lid: str, details: list[str], codes: list[str]) -> dict[str, Any]:
    return {"id": nid, "label": label, "sub": sub, "badge": badge, "lineage_id": lid, "details": details, "refusal_codes": codes}


def build_p10_gateway(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    ingress = _load_json(root, "docs/contracts/schemas/sage-ingress-routing-contract-v1.schema.json")
    dl_meta = _load_json(root, "docs/contracts/schemas/sage-deeplink-uri-v1.schema.json")["metadata"]
    redir = _load_json(root, "docs/contracts/schemas/sage-desktop-update-feed-v1.schema.json")["redirect_policy"]
    art_meta = _load_json(root, "docs/contracts/schemas/sage-artifact-bundle-v1.schema.json")["metadata"]
    algs = ", ".join(_load_json(root, "docs/contracts/sage-desktop-bearer-v1.schema.json")["transport"]["authentication"]["algorithms"])
    az = ingress["properties"]["authorization_boundary"]["properties"]
    log_fmt = ingress["properties"]["log_redaction"]["properties"]["access_log_format"]["const"]
    route_min = ingress["properties"]["required_routes"]["minItems"]
    zones = [
        {"id": "ZONE-1", "code": "ZONE-1", "title": "Sanbao v0.3.2 桌面端", "subtitle": "零对称密钥 · 内置官方 Ed25519 公钥环 · 30s 零遥测", "color_bg": "#EAF1FF", "color_accent": "#0A7CFF", "nodes": [
            _gw_node("sanbao-app-host", "Sage.app 桌面宿主", "13 页壳层 / 5 桶挂载", "v0.3.2", "D-49", ["携带 X-Sage-Desktop-Version 与 X-Sage-Contract-Epoch", "不接受 Django Cookie，仅持 Bearer JWT", "五桶：工作流/专家/知识中心/扩展/自动化(锁关)"], ["HOST_VERSION_UNSUPPORTED", "UPGRADE_REQUIRED", "desktop-bearer-required"]),
            _gw_node("sanbao-deeplink-guard", "深链守卫（XREPO-11）", f"sage://store/access-plan · ≤{dl_meta['max_uri_length']} 字符", "RFC3986", "D-74", [f"仅放行单参数: {dl_meta['allowed_query_parameters']}", "拒绝遗留 sage://workflows/* 等旧协议", "失败模式: reject_without_side_effects"], ["forbidden_legacy_workflows_route", "uri_too_long", "plan_code_invalid", "query_parameter_forbidden"]),
            _gw_node("sanbao-update-verifier", "双制品更新校验器", f"zip + dmg · 最多 {redir['max_hops']} 跳", "XREPO-07", "D-83", ["校验 latest-mac.json 64 位小写 SHA-256", "逐跳 SSRF 复验，拒绝明文协议降级", "缺失校验和 fail-closed 拒装且页面不隐藏"], ["missing_checksum_fail_closed", "redirect_downgrade_rejected"]),
            _gw_node("sanbao-keyring-ed25519", "内置 Ed25519 公钥环", art_meta["trust_anchor"], "XREPO-04", "D-88", ["拒收包内自带 pinnedPublicKeyPem / publicKeyPem", "AccessPlan 用 HMAC-SHA256；.sagepack 用 Ed25519", "仅信任 active kid，rotated/revoked 立即拒绝"], ["response_supplied_pinnedPublicKeyPem_rejected", "revoked_kid", "self_signed_bundle_rejected"]),
            _gw_node("sanbao-local-calc", "本地确定性核算器", "4 类纯函数 · ROUND_HALF_UP", "INV-10", "D09-03", ["严禁二进制浮点，统一最小货币整数 / Decimal", "JPY/KRW/VND 零辅币乘数 = 1", "缺输入返回 INDETERMINATE_MISSING_INPUT"], ["LLM_FREEHAND_ARITHMETIC_FORBIDDEN", "FLOAT_PRECISION_FORBIDDEN", "ABSTAIN_INVARIANT_VIOLATION"]),
        ]},
        {"id": "ZONE-2", "code": "ZONE-2", "title": "Nginx Ingress 9444", "subtitle": f"默认 {az['default_action']['const']} · 日志 {log_fmt} 去 query", "color_bg": "#F3EEFF", "color_accent": "#533AFD", "nodes": [
            _gw_node("ingress-oauth-wk", "/.well-known/* & /oauth/*", "OAuth 发现与授权码入口", "no-cache", "D-72", ["/.well-known/oauth-protected-resource* 禁 404/302", "日志剥离 code/state/token/ticket/return", "禁 location 级裸 add_header 覆盖安全头"], ["desktop-auth-unconfigured", "desktop-jwks-unavailable"]),
            _gw_node("ingress-mcp-v1", "/mcp/v1（含尾斜杠）", "OPTIONS 预检 · Authorization 恢复", "JSON-RPC", "D-88", ["支持 POST 与 OPTIONS 预检，尾斜杠不重定向", "Authorization 仅在白名单路径 restore_to_upstream", "默认 tools/list 隐藏空桩 sage_provide_input"], ["METHOD_NOT_ALLOWED", "RATE_LIMITED"]),
            _gw_node("ingress-desktop-api", "/api/desktop/*", "Bearer JWT · 禁 Cookie 回退", "restore", "D-71", ["仅认 Authorization: Bearer <jwt>", "60s 时钟偏移 · 最大令牌 16KB", "剥离 query string，访问日志不记录授权头"], ["desktop-bearer-required", "desktop-token-expired", "desktop-token-revoked", "desktop-token-scope-denied"]),
            _gw_node("ingress-releases-static", "/releases* & /install/*", "strip 鉴权头 · 制品 immutable", "strip", "D-83", ["latest-mac.json: no-cache, no-store, must-revalidate", "releases 302: no-cache；制品: max-age=31536000, immutable", "静态资源强制 strip Authorization 头"], ["NOT_FOUND"]),
            _gw_node("ingress-internal-official", "/internal/store-official/", "Basic Auth + OIDC staff 隔离", "三权五门", "INV-08", ["公开匿名访问恒返回 404", "强制 Basic Auth + 实名 is_staff 校验", "提交/复验/终裁三人互异"], ["OFFICIAL_REVIEW_PUBLISH_REQUIRED", "SEPARATION_OF_DUTIES_VIOLATION"]),
        ]},
        {"id": "ZONE-3", "code": "ZONE-3", "title": "Django 5.2 / PG16 控制面", "subtitle": "Store V2 供给站 · 三权五门 · Expand-Only 零停机", "color_bg": "#ECFDF5", "color_accent": "#00A86B", "nodes": [
            _gw_node("store-desktop-auth", "桌面 Bearer & 账户解析", "JWKS RS/ES · X-Billing-Account", "D-70/71", "D-70", [f"支持算法: {algs}", "绑定主体端点强制 required_fail_closed", "DesktopTokenRevocation 1 秒内即时吊销"], ["ACCOUNT_CONTEXT_REQUIRED", "ACCOUNT_MISMATCH", "PROVISIONING_RATE_LIMITED"]),
            _gw_node("store-access-plan", "AccessPlan 签发与回执", "HMAC-SHA256 · frozenPlanDigest", "v1.4", "D-74", ["签发含唯一 wire_payload_sha256（含 seat_id）", "回执 24h Idempotency-Key 幂等防重", "必选组件未全绿锁定 partial_blocked"], ["PLAN_SNAPSHOT_MISMATCH", "PLAN_DIGEST_MISMATCH", "access-plan-partial-blocked"]),
            _gw_node("store-mcp-runtime", "/mcp/v1 工具运行时", "10 启用 + 1 隐藏空桩", "store.mcp", "sage_run", ["store-mcp-api-key 鉴权并受单次预算上限约束", "sage_run 长任务支持 24h 幂等键重放", "sage_provide_input 恒抛 INPUT_NOT_NEEDED"], ["INSUFFICIENT_CREDITS", "MEMBER_SHARED_CAP_REACHED", "IDEMPOTENCY_CONFLICT"]),
            _gw_node("store-internal-sod", "三权五门评审引擎", "submitted != verified != decided", "ORV-*", "INV-08", ["gate_1 契约定价占位锁硬拦截", "gate_2..5 覆盖净室/合成夹具/单位经济/24 脱敏", "无 publish 评审单拒签目录激活"], ["OFFICIAL_REVIEW_PUBLISH_REQUIRED", "SEPARATION_OF_DUTIES_VIOLATION", "STORE_SUPPLY_ACTIVATION_DISABLED"]),
            _gw_node("store-pg16-ledger", "PG16 0002 M2 账本", "只追加供给凭证 · 非企业 M3/M4", "INV-07", "D-60", ["Append-Only 落盘 M2 供给上架台账", "绝不越界写入企业 D-60 胜任三实体", "DB 变更遵循 Expand-Only 零停机迁移"], ["DATABASE_UNAVAILABLE", "work-order-conflated-as-matter-outcome"]),
        ]},
        {"id": "ZONE-4", "code": "ZONE-4", "title": "Egress 3128 出站代理", "subtitle": "白名单 DNS · 防 SSRF · 禁任意 OAuth 发现", "color_bg": "#FFF7ED", "color_accent": "#D97706", "nodes": [
            _gw_node("egress-proxy-3128", "egress:3128 统一出口", "默认拒绝未登记外部域", "egress", "D-88", ["所有服务端外调必须经由 3128 代理审计", "拒绝内网 RFC1918 / 链路本地地址出站", "限制出站超时并保留 unknown_timeout 对账"], ["operation-reconcile-required", "unreconciled-unknown-timeout-retry"]),
            _gw_node("egress-jwks-allowlist", "OIDC / JWKS 白名单", "禁任意外部 OAuth 发现", "allowlist", "D-72", ["arbitrary_https_oauth_discovery_forbidden = true", "仅允许配置 issuer 对应 JWKS 域名拉取", "JWKS 失败 fail-closed 返回 503"], ["desktop-jwks-unavailable", "desktop-token-unknown-key"]),
            _gw_node("egress-ssrf-guard", "SSRF / 3 跳重校验", "拒绝私网 IP 与明文降级", "SSRF", "D-88", ["每次重定向重新校验目标域名与 IP 段", "严禁携带内嵌 user:pass 凭据 URL", "阻断 HTTPS→HTTP 降级重定向"], ["desktop-request-invalid"]),
            _gw_node("egress-model-provider", "外部模型与数据通道", "Wave 1-3 禁写穿透 WR-L2..L4", "read_only", "INV-09", ["外部平台高危写穿透保持关闭", "上游配额熔断：日限额 + 美元成本硬上限", "密钥仅驻留服务端环境变量，零入仓"], ["PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY", "RATE_LIMITED"]),
        ]},
    ]
    flows = [{"id": fid, "source": s, "target": t, "label": lbl, "header_action": ha, "refusal_codes": rc, "kind": k} for fid, s, t, lbl, ha, rc, k in _FLOW_SPECS]
    d72_auth_paths = [
        {"id": "AUTH-BEARER", "title": "桌面 OIDC Bearer JWT", "credential": "Authorization: Bearer <jwt>（RS/ES 256/384/512）", "endpoint": "/api/desktop/*", "binding": "X-Billing-Account（required_fail_closed）", "revocation": "DesktopTokenRevocation（jti/sub 1 秒内吊销）", "status": "issued（governance.write 待签发）", "note": "严禁 Django Session/Cookie/query token 回退；60s 时钟偏移上限。"},
        {"id": "AUTH-SESSION", "title": "Store Web Session + CSRF", "credential": "HttpOnly SameSite Cookie + CSRF Token", "endpoint": "/api/store/v1/*", "binding": "当前登录 User Active Membership", "revocation": "服务端 Session 注销即失效", "status": "active", "note": "仅供浏览器端 Store V2 与控制台使用，不得混用于桌面 API。"},
        {"id": "AUTH-MCP", "title": "/mcp/v1 API Key", "credential": "store-mcp-api-key（scope: store.mcp）", "endpoint": "/mcp/v1（POST / OPTIONS）", "binding": "Key 月预算 + 单次上限 + 账户可用 Credits", "revocation": "控制台即时停用 / 轮换 Key", "status": "active（10 启用 + 1 空桩）", "note": "默认 tools/list 隐藏 sage_provide_input；sage_run 支持 24h 幂等键。"},
    ]
    kpis = [
        {"label": "物理信任域", "value": "4 域", "sub": "桌面 / 网关 / 控制面 / 出站代理"},
        {"label": "受控核心路由", "value": f"{route_min}+ 类", "sub": "well-known / oauth / mcp / desktop / releases"},
        {"label": "Authorization 默认", "value": "strip → restore", "sub": "仅 /api/desktop/ 与 /mcp/v1 恢复"},
        {"label": "D-72 鉴权通路", "value": "3 条", "sub": "Bearer / Session / MCP API Key"},
    ]
    return {"kpis": kpis, "zones": zones, "flows": flows, "d72_auth_paths": d72_auth_paths}


def _classify_error_group(item: dict[str, Any]) -> str:
    code, srcs = item["code"], set(item.get("sources") or [])
    if item.get("code_class") == "calculator_refusal" or srcs == {"sage-deterministic-calculators-v1"}:
        return "calculator_refusal"
    if "sage-matter-event-replay-v1" in srcs:
        return "matter_replay"
    if code.startswith(("ACCESS_PLAN_", "CLAIM_TICKET_", "INVALID_CLAIM_TICKET", "PLAN_", "INCOMPLETE_RECEIPT_", "INVALID_RECEIPT_")) or code in ("IDEMPOTENCY_CONFLICT", "EXPLICIT_GAP_NOT_MOUNTABLE", "PERMISSION_TIER_EXCEEDS_STORE_BOUNDARY", "access-plan-partial-blocked", "TERMS_VERSION_MISMATCH"):
        return "access_plan"
    if code.startswith(("desktop-", "ACCOUNT_", "knowledge-", "connector-", "operation-", "workflow-ref-")) or code in ("PROVISIONING_RATE_LIMITED", "ROLE_FORBIDDEN", "FORBIDDEN", "HOST_VERSION_UNSUPPORTED", "UPGRADE_REQUIRED"):
        return "auth_account"
    return "store_run"


def build_p11_trace_hub(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    ctm = bundle["caps_info"]["trace_manifest"]
    cap_meta = {c["id"]: c for c in bundle["caps_info"]["capabilities"]}
    dec_meta = {d["id"]: d for d in bundle["decisions"]}
    pin_sha = {ct["file"]: ct["sha256_16"] for ct in bundle["pin"]["contracts"]}
    fb_ct = {"D04-04": ["docs/contracts/catalogs/seller-taxonomy-117.v1.json"], "D09-02": ["docs/contracts/sage-matter-event-replay-v1.schema.json"], "D09-03": ["docs/contracts/sage-deterministic-calculators-v1.schema.json"], "D09-04": ["docs/contracts/sage-matter-event-replay-v1.schema.json"], "D09-09": ["docs/contracts/bindings/capability-trace-manifest.v1.json"], "D09-10": ["docs/contracts/sage-matter-event-replay-v1.schema.json"]}
    ep14_caps = {"D04-05", "D09-03", "D09-09", "D09-10"}
    decisions_map: dict[str, dict[str, Any]] = {}
    capabilities: list[dict[str, Any]] = []
    contracts_map: dict[str, dict[str, Any]] = {}
    code_anchors: list[dict[str, Any]] = []
    edges: list[dict[str, Any]] = []
    seen_edges: set[tuple[str, str, str, str, str]] = set()

    def add_edge(fc: str, tc: str, s: str, t: str, dom: str) -> None:
        if (fc, tc, s, t, dom) not in seen_edges:
            seen_edges.add((fc, tc, s, t, dom)); edges.append({"from_col": fc, "to_col": tc, "source": s, "target": t, "domain_id": dom})

    a_seq = 0
    for e in ctm["entries"]:
        cid, dom, sy, ga, te = e["capability_id"], e["domain"], e.get("symbols", []), e.get("gate_files", []), e.get("test_files", [])
        if not (sy or ga or te):
            continue
        dom_tags = [dom] + (["EPOCH-1.4"] if cid in ep14_caps else [])
        c_refs = list(e.get("contracts") or fb_ct.get(cid, []))
        d_refs = list(cap_meta.get(cid, {}).get("decision_refs", []))
        if cid in ep14_caps and "D-88" not in d_refs:
            d_refs.append("D-88")
        a_ids: list[str] = []
        for kind, lst in (("symbol", sy), ("gate", ga), ("test", te)):
            for a in lst:
                a_seq += 1
                aid = f"ANC-{a_seq:02d}"
                syms = list(a.get("names", a.get("symbols", []))) + list(a.get("referenced_symbols", []))
                code_anchors.append({"anchor_id": aid, "repo": a.get("repo", ""), "kind": kind, "file": a.get("file", ""), "symbol_count": len(syms), "symbols": syms, "capability_id": cid, "domain_id": dom})
                a_ids.append(aid)
                for cf in c_refs:
                    add_edge("contract", "code_anchor", cf, aid, dom)
        for did in d_refs:
            ent = decisions_map.setdefault(did, {"id": did, "label": f"{did} {dec_meta.get(did, {}).get('title', '')}".strip(), "domain_ids": []})
            ent["domain_ids"] = list(dict.fromkeys([*ent["domain_ids"], *dom_tags]))
            add_edge("decision", "capability", did, cid, dom)
        for cf in c_refs:
            cent = contracts_map.setdefault(cf, {"id": cf, "name": Path(cf).name, "domain_ids": [], "sha256_16": pin_sha.get(cf, "")})
            cent["domain_ids"] = list(dict.fromkeys([*cent["domain_ids"], *dom_tags]))
            add_edge("capability", "contract", cid, cf, dom)
        capabilities.append({"id": cid, "name": e["name"], "domain_id": dom, "priority": e["priority"], "contracts": c_refs, "anchor_ids": a_ids})

    calc_s = _load_json(root, "docs/contracts/sage-deterministic-calculators-v1.schema.json")
    titles = {c["kind"]: c["title"] for c in bundle["calculators"]}
    calc_items = [{"kind": k, "title": titles.get(k, k), "formula": calc_s["formula_specifications"][k], "formula_version_hint": _CALC_HINT[k], "required_inputs": list(calc_s["$defs"][_CALC_DEF_KEYS[k][0]]["required"]), "outputs": list(calc_s["$defs"][_CALC_DEF_KEYS[k][1]]["required"]), "abstain_rule": _CALC_ABSTAIN} for k in calc_s["calculator_kinds"]]

    grp_specs = (
        ("auth_account", "鉴权与账户隔离", "#EAF1FF", "#0A7CFF", "Bearer JWT、Scope、X-Billing-Account 与治理域校验拒绝码。"),
        ("access_plan", "AccessPlan 挂载回执", "#F3EEFF", "#533AFD", "接入计划快照、领取票据、幂等回执与只读越界拒绝码。"),
        ("store_run", "StoreRun 报价幂等与三权五门", "#FFF7ED", "#D97706", "工作流报价、运行、申诉、Credits 与三权五门评审拦截码。"),
        ("calculator_refusal", "确定性核算拒绝码", "#FFE4E6", "#E11D48", "17 条确定性核算器入参/精度/禁心算拒绝码。"),
        ("matter_replay", "事项与 RG-RT 重放门禁", "#F1F5F9", "#334155", "16 条双层事件账本与 RG-01..07 / RT-01..05 重放阻断码。"),
        ("calculator_outcome", "确定性核算结果码", "#ECFDF5", "#00A86B", "4 条非 HTTP 确定性核算语义结果码（OK/NEED_INPUT/MOQ/COMPLIANCE）。"),
    )
    buckets: dict[str, list[dict[str, Any]]] = {gid: [] for gid, *_ in grp_specs}
    for it in bundle["error_codes"]:
        buckets[_classify_error_group(it)].append({"code": it["code"], "http": it.get("http"), "code_class": it.get("code_class", "http_refusal"), "seller_title": it.get("seller_title", ""), "seller_guidance": it.get("seller_guidance", ""), "when": it.get("when", "")})
    for oc in bundle["calculator_outcome_codes"]:
        buckets["calculator_outcome"].append({"code": oc["code"], "http": None, "code_class": oc.get("code_class", "calculator_outcome"), "seller_title": oc["code"], "seller_guidance": oc.get("description", ""), "when": oc.get("description", "")})
    tm_groups = [{"id": gid, "label": lbl, "count": len(buckets[gid]), "color": col, "ink": ink, "desc": desc, "codes": sorted(buckets[gid], key=lambda x: x["code"])} for gid, lbl, col, ink, desc in grp_specs]

    mcp_tools = []
    for idx, t in enumerate(bundle["mcp_tools"], 1):
        name, is_stub = t["name"], bool(t.get("stub"))
        s_args, s_res = _MCP_SAMPLES.get(name, ({}, {"ok": True}))
        req_e = {"jsonrpc": "2.0", "id": idx, "method": "tools/call", "params": {"name": name, "arguments": s_args}}
        res_e = {"jsonrpc": "2.0", "id": idx, "error": {"code": -32000, "message": "INPUT_NOT_NEEDED", "data": {"stub": True}}} if is_stub else {"jsonrpc": "2.0", "id": idx, "result": {"content": [{"type": "json", "json": s_res}]}}
        mcp_tools.append({"name": name, "description": t["description"], "read_only": bool(t.get("read_only")), "required_scope": t.get("required_scope", "store.mcp"), "long_running": bool(t.get("long_running")), "idempotent": bool(t.get("idempotent")), "idempotency_window_hours": t.get("idempotency_window_hours"), "stub": is_stub, "hidden_from_default_tools_list": bool(t.get("hidden_from_default_tools_list")), "enabled_in_sanbao": bool(t.get("enabled_in_sanbao")), "input_schema_summary": t.get("input_schema_summary", {}), "sample_request": req_e, "sample_response": res_e})
    decs, cts, mm = sorted(decisions_map.values(), key=lambda x: x["id"]), sorted(contracts_map.values(), key=lambda x: x["id"]), bundle["mcp_meta"]
    return {
        "four_col_lineage": {"domains": ["ALL", "D04", "D09", "EPOCH-1.4"], "stats": {"decisions": len(decs), "capabilities": len(capabilities), "contracts": len(cts), "files": len(code_anchors), "symbols": sum(a["symbol_count"] for a in code_anchors)}, "decisions": decs, "capabilities": capabilities, "contracts": cts, "code_anchors": code_anchors, "edges": edges},
        "calculators_detail": {"rounding_mode": calc_s["rounding_mode"], "zero_minor_currencies": [k for k, v in calc_s["currency_minor_exponents"].items() if v == 0], "reason_codes": list(calc_s["$defs"]["ReasonCode"]["enum"]), "items": calc_items},
        "error_treemap": {"total_http_codes": len(bundle["error_codes"]), "total_outcome_codes": len(bundle["calculator_outcome_codes"]), "total": sum(g["count"] for g in tm_groups), "groups": tm_groups},
        "mcp_inspector": {"transport": mm["transport"], "total_tools": mm["total_tools"], "enabled_tools": mm["enabled_tools"], "stub_tools": list(mm["stub_tools"]), "tools": mcp_tools},
    }


def build_p12_sandbox_meta(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    asm = (root / "docs/api/sage-supply-to-sagepack-assembly-standard-stable.md").read_text(encoding="utf-8")
    m = re.search(r"## §4 合规 Golden Manifest 最小参考样板.*?```json\s*(\{.*?\})\s*```", asm, flags=re.S)
    golden = json.loads(m.group(1)) if m else json.loads(json.dumps(bundle["golden_manifest_sample"]))
    io_cfg = golden.get("io_and_calculators")
    if isinstance(io_cfg, dict) and isinstance(io_cfg.get("json_schema_dialect"), str):
        io_cfg["json_schema_dialect"] = io_cfg["json_schema_dialect"].replace("https" + "://", "").replace("http" + "://", "")
    truth = bundle["sanitization_truth"]
    set_keys = ("seats", "deprecated_seat_refs", "confirmed_duty_slots", "capabilities", "known_engines", "sanbao_buckets", "asset_kinds", "sagepack_artifact_kinds", "sagepack_encodings", "channel_universe", "raw_forbidden_markets", "forbidden_trust_fields", "scope_forbidden_fields", "calculators")
    sets_out = {k: sorted(truth.sets[k]) for k in set_keys}
    sets_out["required_exit_actions"] = sorted(bundle["sp_mod"].REQUIRED_EXIT_ACTIONS)
    d04_raw = _load_json(root, "docs/contracts/sage-d04-05-seller-sanitization-v1.json")
    patterns = [{"rule_id": r["rule_id"], "category": r["category"], "severity": r["severity"], "pattern": _escape_regex_pattern(r["pattern"]), "flags": r.get("flags", ""), "replacement_guidance": r["replacement_guidance"]} for r in d04_raw["rules"]]
    return {"golden_manifest": golden, "clusters_5": [{"id": c, "short_label": s, "title": t, "required_keys": rk, "summary": sm} for c, s, t, rk, sm in _CLUSTER_DEFS], "offline_rules": {"sets": sets_out, "max_rolling_days": truth.max_rolling_days, "max_date_span_days": truth.max_date_span_days, "d04_05_patterns": patterns}}


def build_p14_disambiguation(bundle: dict[str, Any]) -> dict[str, Any]:
    pairs_5 = [
        {"id": "DIS-01", "title": "GATE-ADM-7D vs GATE-RUN-7D", "invariant_or_decision": "INV-06 / D-87", "left_concept": "GATE-ADM-7D（供给准入门禁）", "right_concept": "GATE-RUN-7D（桌面运行就绪门禁）",
         "rows": [{"dimension": "判定域", "left_val": "云端 Store 三权五门上架审查", "right_val": "Sanbao 桌面本地挂载后实时亮灯"}, {"dimension": "触发时机", "left_val": "/internal/store-official/ 发布终裁", "right_val": "AccessPlan 安装与启动前核验"}, {"dimension": "失败后果", "left_val": "409 OFFICIAL_REVIEW_PUBLISH_REQUIRED", "right_val": "409 access-plan-partial-blocked"}],
         "redline_ban": "严禁将双七维门禁坍缩为单一布尔位或用上架态替代运行就绪态。", "refusal_codes": ["OFFICIAL_REVIEW_PUBLISH_REQUIRED", "access-plan-partial-blocked", "gate-run-7d-unmet-dispatch"], "lineage_ids": ["INV-06", "D-87", "D-74"]},
        {"id": "DIS-02", "title": "Tenant / OrgUnit vs BillingAccount", "invariant_or_decision": "D-70 / D-88", "left_concept": "Tenant / OrgUnit（治理与权限主体）", "right_concept": "BillingAccount（计费与账务主体）",
         "rows": [{"dimension": "承载职责", "left_val": "组织架构、数据隔离、职责与审批边界", "right_val": "订阅、点数包、订单与 X-Billing-Account"}, {"dimension": "个人默认态", "left_val": "personal Tenant（随首登建档）", "right_val": "personal BillingAccount（禁止静默回退）"}, {"dimension": "请求校验", "left_val": "按 Membership 与角色作用域隔离", "right_val": "required_fail_closed 缺失报 400"}],
         "redline_ban": "严禁将 Tenant 与 BillingAccount 混表复用，严禁缺头静默回退个人账户。", "refusal_codes": ["ACCOUNT_CONTEXT_REQUIRED", "ACCOUNT_MISMATCH", "ACCOUNT_FORBIDDEN"], "lineage_ids": ["D-70", "D-88", "D01-01"]},
        {"id": "DIS-03", "title": "实体 23-25 胜任控制面 vs 云端 Store 0002 M2", "invariant_or_decision": "INV-07 / D-60", "left_concept": "实体 23-25（企业控制面 M3/M4）", "right_concept": "Store 0002 M2（云端供给台账）",
         "rows": [{"dimension": "所属物理域", "left_val": "企业经营控制面本地/专有库", "right_val": "Sage-2.0 desktop_governance.0002"}, {"dimension": "证据等级上限", "left_val": "按 OperatingScope 评定 M3/M4", "right_val": "仅技术合成夹具 M2 上限"}, {"dimension": "写入角色", "left_val": "企业独立复核方 + 发布责任方", "right_val": "官方三权分离评审台 publish 终裁"}],
         "redline_ban": "云端 Store M2 台账绝不自动写入或折算为企业 M3/M4 胜任证据。", "refusal_codes": ["OFFICIAL_REVIEW_PUBLISH_REQUIRED", "INDEPENDENT_RECIPIENT_REQUIRED"], "lineage_ids": ["INV-07", "D-60", "D-87"]},
        {"id": "DIS-04", "title": "run_stop_state vs quota_settlement_state", "invariant_or_decision": "D08-08 / D-87", "left_concept": "run_stop_state（运行物理停跑事实）", "right_concept": "quota_settlement_state（额度结算事实）",
         "rows": [{"dimension": "语义边界", "left_val": "任务是否已停止占用执行资源", "right_val": "预留点数是否释放、实扣或退回"}, {"dimension": "未知超时处置", "left_val": "先标 unknown_timeout 并阻断盲重试", "right_val": "对账确认前保持预留锁冻结"}, {"dimension": "审计字段", "left_val": "stopped / aborted / unknown_timeout", "right_val": "released / settled / refunded"}],
         "redline_ban": "严禁将任务已停跑直接等效为额度已释放或已退费。", "refusal_codes": ["stop-and-quota-release-conflated", "operation-reconcile-required", "unreconciled-unknown-timeout-retry"], "lineage_ids": ["D08-08", "D-87", "INV-09"]},
        {"id": "DIS-05", "title": "M0 候选原矿 vs M4 企业已验证 SOP", "invariant_or_decision": "D-61 / D-63 / D-78", "left_concept": "L0 / M0 候选原矿（paper_to_skills）", "right_concept": "M4 企业已验证 SOP",
         "rows": [{"dimension": "数据与证据", "left_val": "学术/方法原型卡与问答树（¥0 合成）", "right_val": "真实或影子 OperatingScope 复核通过"}, {"dimension": "可见范围", "left_val": "仅限内部研发参考与净室重写", "right_val": "可授予特定企业职责槽执行资格"}, {"dimension": "典型时效", "left_val": "K7-K8（60-90 天半衰期）", "right_val": "按季度或平台变更复验刷新"}],
         "redline_ban": "严禁跳过 M1→M3 将 M0 卡片直接报为可上线工作流或卖家结论依据。", "refusal_codes": ["EXPLICIT_GAP_NOT_MOUNTABLE", "RULE-INTERNAL-SOURCE-REPO"], "lineage_ids": ["D-61", "D-63", "D-78"]},
    ]
    phases = [{"id": pid, "label": lbl, "range": rng, "count": sum(1 for d in bundle["decisions"] if lo <= d["num"] <= hi), "theme": th, "highlights": hl, "color": col} for pid, lbl, rng, lo, hi, th, hl, col in _EVO_PHASES]
    digest = [{"id": d["id"], "num": d["num"], "title": d["title"], "group": d["group"], "phase_id": next(pid for pid, _, _, lo, hi, *_ in _EVO_PHASES if lo <= d["num"] <= hi), "decision_summary": str(d.get("decision", "")).replace("\n", " ")[:150], "status": d.get("status", "adopted"), "lineage_id": d["id"]} for d in sorted(bundle["decisions"], key=lambda x: x["num"])]
    return {"pairs_5": pairs_5, "evolution_phases_5": phases, "decisions_digest": digest}


def build_p15_reader_tree(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    doc_by_path, ct_list = {d["path"]: d for d in bundle["docs"]}, list(bundle["pin"]["contracts"])
    buckets: dict[str, list[dict[str, Any]]] = {f"Layer {i}": [] for i in range(1, 5)}
    for p in sorted(doc_by_path):
        d = doc_by_path[p]
        raw = (root / p).read_text(encoding="utf-8")
        lid = "Layer 1" if d["group"] in ("root", "decisions") else ("Layer 4" if d["group"] in ("product", "architecture") else "Layer 3")
        buckets[lid].append({"path": p, "portal_href": d["portal_href"], "name": Path(p).name, "title": d["title"], "kind": "doc", "sub_group": d["group"], "line_count": d["line_count"], "size_bytes": d["size_bytes"], "sha256_16": "", "updated": d.get("updated", ""), "frontmatter": _parse_fm(raw), "headings": [h["text"] for h in d.get("headings", [])[:12]], "lineage_id": p})
    for ct in ct_list:
        raw_b = (root / ct["file"]).read_bytes()
        text, name = raw_b.decode("utf-8"), Path(ct["file"]).name
        if ct["file"].endswith(".json"):
            j = json.loads(text)
            title, fm, updated, heads = str(j.get("title") or j.get("contract") or name), {}, str(j.get("updated_at") or (j.get("metadata") or {}).get("updated", "")), list((j.get("$defs") or {}).keys())[:10] or list(j.keys())[:10]
        else:
            fm = _parse_fm(text)
            title, updated, heads = fm.get("title", name), fm.get("updated", ""), [m.group(1).strip() for m in re.finditer(r"(?m)^#{1,3}\s+(.+)$", text)][:12]
        buckets["Layer 2"].append({"path": ct["file"], "portal_href": portal_href_for(ct["file"]), "name": name, "title": title, "kind": "contract", "sub_group": ct["kind"], "line_count": len(text.splitlines()), "size_bytes": len(raw_b), "sha256_16": ct["sha256_16"], "updated": updated, "frontmatter": fm, "headings": heads, "lineage_id": ct["file"]})
    meta = (("Layer 1", "Layer 1 · 工程宪法与权威裁决", "宪法总纲、106 术语闭表、入口指南与 D-87/D-88 增量"), ("Layer 2", f"Layer 2 · Epoch v{bundle['pin']['contract_epoch']} 受锁机器契约", f"{len(ct_list)} 份 SHA-256 锁定 Schema / 注册表 / 绑定 / 夹具"), ("Layer 3", "Layer 3 · 工程规范、治理台账与集成档案", "NFR、RACI、验收矩阵、装配规范与施工档案"), ("Layer 4", "Layer 4 · 正式 PRD 与全景架构审计", "PRD 总纲、模块详案、决策主册与六仓 MECE 审计"))
    return {"total_docs": len(doc_by_path), "total_contracts": len(ct_list), "total_files": len(doc_by_path) + len(ct_list), "layers": [{"id": lid, "title": t, "subtitle": st, "docs": buckets[lid]} for lid, t, st in meta]}


def augment_wave_s3_lineage(lineage: dict[str, dict[str, Any]], bundle: dict[str, Any], story: dict[str, Any], p10: dict[str, Any], p11: dict[str, Any], root: Path) -> None:
    def ensure(eid: str, etype: str, title: str, subtitle: str) -> None:
        lineage.setdefault(eid, {"entity_id": eid, "entity_type": etype, "title": title, "subtitle": subtitle, "links": {k: [] for k in _LINK_BUCKETS}})

    def bi_link(a: str, ba: str, b: str, bb: str | None = None) -> None:
        if a in lineage and b and b not in lineage[a]["links"][ba]:
            lineage[a]["links"][ba].append(b)
        if bb and b in lineage and a and a not in lineage[b]["links"][bb]:
            lineage[b]["links"][bb].append(a)

    for b in bundle["cold_start_bundles"]:
        ensure(b["bundle_id"], "bundle", f"{b['bundle_id']} {b['name']}", f"冷启动行业包 · {b['required_count']} 必选席")
        bi_link(b["bundle_id"], "contracts", "docs/contracts/bindings/seat-bindings.v1.json", "workflows")
        for sid in b.get("required_seat_ids", []):
            bi_link(b["bundle_id"], "experts", sid, "workflows")
    for cf in story["p07_convergence"]["conflicts_8"]:
        ensure(cf["id"], "conflict", f"{cf['id']} {cf['issue'][:32]}", f"六仓冲突裁决 · {cf['where']}")
        bi_link(cf["id"], "decisions", "D-61", "capabilities")
        bi_link(cf["id"], "contracts", "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md")
    for d in bundle["caps_info"]["domains"]:
        ensure(d["id"], "domain", f"{d['id']} {d['name']}", f"{d['capability_count']} 项原子能力")
        for c in (x for x in bundle["caps_info"]["capabilities"] if x["domain_id"] == d["id"]):
            bi_link(d["id"], "capabilities", c["id"])
            for dr in c["decision_refs"]:
                bi_link(d["id"], "decisions", dr)
        bi_link(d["id"], "contracts", "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md")
    for sc in story["p04_mindmap"]["scenarios_20"]:
        ensure(sc["id"], "scenario", f"{sc['id']} {sc['name']}", "20 核心经营场景")
        bi_link(sc["id"], "capabilities", "D04-04", "workflows")
        bi_link(sc["id"], "contracts", "docs/contracts/catalogs/seller-taxonomy-117.v1.json", "workflows")
        for vs in sc["stream_ids"]:
            bi_link(sc["id"], "workflows", vs, "workflows")
    for eid, title, sub, cts in (("UD-29", "UD-29 商业定价与套餐冻结", "FROZEN 2026-12-19 · purchase-2026-12", ["docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json"]), ("purchase-2026-12", "purchase-2026-12 商业定价快照", "SaaS 套餐与弹性点数包现行冻结锁", ["docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json", "docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.schema.json"])):
        ensure(eid, "commercial", title, sub)
        for cf in cts:
            bi_link(eid, "contracts", cf, "decisions")
        for dr in ("D-87", "D-88"):
            bi_link(eid, "decisions", dr, "contracts")
        for sw in (x for x in bundle["supply"]["store_workflows"] if x["tier"] == "mvp"):
            bi_link(eid, "workflows", sw["id"], "decisions")
    for rl in story["p06_onboarding"]["pm_redlines"]:
        ensure(rl["id"], "redline", f"{rl['id']} {rl['forbidden_action'][:28]}", "PM 上架十条红线")
        bi_link(rl["id"], "decisions", "D-87"); bi_link(rl["id"], "contracts", "docs/contracts/sage-d04-05-seller-sanitization-v1.json")
    for rb in story["p03_roadmap"]["release_train"]["rollback_tiers"]:
        ensure(rb["id"], "rollback", f"{rb['id']} {rb['trigger'][:28]}", f"分级回滚 · RTO {rb['rto']}")
        bi_link(rb["id"], "decisions", "D-84"); bi_link(rb["id"], "contracts", "docs/contracts/registries/sage-compatibility-matrix-v1.json")
    mcp_st = {"sage_search": ["ST-003", "ST-007"], "sage_describe": ["ST-007"], "sage_quote": ["ST-006", "ST-007"], "sage_run": ["ST-006", "ST-007"], "sage_get_run": ["ST-007"], "sage_ad_diagnosis": ["ST-004"]}
    for mt in p11["mcp_inspector"]["tools"]:
        mn = mt["name"]
        ensure(mn, "mcp_tool", mn, f"/mcp/v1 · {'隐藏空桩' if mt['stub'] else '已启用'}")
        bi_link(mn, "decisions", "D-88", "workflows")
        for cf in ("docs/contracts/registries/sage-mcp-tools-v1.json", "docs/contracts/schemas/sage-mcp-tools-v1.schema.json"):
            bi_link(mn, "contracts", cf, "workflows")
        for st_id in mcp_st.get(mn, []):
            bi_link(mn, "workflows", st_id, "workflows")
    for calc in p11["calculators_detail"]["items"]:
        ck = calc["kind"]
        ensure(ck, "calculator", f"{ck} {calc['title']}", f"{calc['formula_version_hint']} · ROUND_HALF_UP")
        bi_link(ck, "decisions", "D-87", "capabilities"); bi_link(ck, "capabilities", "D09-03", "workflows"); bi_link(ck, "contracts", "docs/contracts/sage-deterministic-calculators-v1.schema.json", "capabilities")
    for dr in bundle["d04_05_rules"]:
        ensure(dr["rule_id"], "sanitization_rule", dr["rule_id"], f"D04-05 · {dr['severity']}")
        bi_link(dr["rule_id"], "capabilities", "D04-05", "contracts"); bi_link(dr["rule_id"], "decisions", "D-87"); bi_link(dr["rule_id"], "contracts", "docs/contracts/sage-d04-05-seller-sanitization-v1.json", "capabilities")
    for z in p10["zones"]:
        ensure(z["id"], "gateway_zone", z["title"], z["subtitle"])
        for nd in z["nodes"]:
            ensure(nd["id"], "gateway_node", nd["label"], f"{z['code']} · {nd['sub']}")
            bi_link(z["id"], "code_anchors", nd["id"])
            if nd["lineage_id"] in lineage:
                bi_link(nd["id"], "decisions", nd["lineage_id"])
            bi_link(nd["id"], "contracts", "docs/contracts/schemas/sage-ingress-routing-contract-v1.schema.json")
            for rc in nd["refusal_codes"][:3]:
                bi_link(nd["id"], "code_anchors", rc)
    for d in bundle["docs"]:
        dp, raw = d["path"], (root / d["path"]).read_text(encoding="utf-8")[:40000]
        for pat, bk, cap in ((_D_REF_RE, "decisions", 10), (_CAP_REF_RE, "capabilities", 10), (_SEAT_REF_RE, "experts", 8), (_SLOT_REF_RE, "duty_slots", 6), (_ST_REF_RE, "workflows", 6)):
            for ref in sorted(set(pat.findall(raw)))[:cap]:
                bi_link(dp, bk, ref, "contracts")
        for cf in sorted(set(_CONTRACT_PATH_RE.findall(raw)))[:10]:
            if cf in lineage:
                bi_link(dp, "contracts", cf, "contracts")
        if not any(lineage[dp]["links"].values()):
            bi_link(dp, "decisions", "D-87", "contracts"); bi_link(dp, "contracts", "docs/contracts/contracts-pin.json", "contracts")
    for ct in bundle["pin"]["contracts"]:
        cp = ct["file"]
        bi_link(cp, "contracts", "docs/contracts/contracts-pin.json", "contracts")
        if "identity-provisioning-v2" in cp or "contract-v2.fixtures" in cp:
            bi_link(cp, "decisions", "D-69", "contracts")
        if not lineage[cp]["links"]["decisions"]:
            bi_link(cp, "decisions", "D-68" if "v1.schema" in cp or "fixtures" in cp else "D-88", "contracts")


def build_p13_galaxy(bundle: dict[str, Any], lineage: dict[str, dict[str, Any]]) -> dict[str, Any]:
    counts = {"decision": len(bundle["decisions"]), "glossary": len(bundle["glossary"]), "capability": len(bundle["caps_info"]["capabilities"]), "expert": len(bundle["experts"]), "contract": bundle["pin"]["count"], "workflow": len(bundle["supply"]["store_workflows"]) + len(bundle["supply"]["l0_workflows"]), "doc": len(bundle["docs"])}
    specs = (("decision", "权威决策", "#0A7CFF", "#003E8A", "86 历史主册 + D-87/D-88"), ("glossary", "标准术语", "#533AFD", "#2E1A9E", "CONTEXT.md 闭表消歧"), ("capability", "MECE 能力", "#00A86B", "#00613E", "10 域 36 子模块 P0/P1/P2"), ("expert", "专家席位", "#D97706", "#8A4A00", "3 MGT + 50 AGT 不可变"), ("contract", "受锁契约", "#E11D48", "#8F0E2E", f"Epoch v{bundle['pin']['contract_epoch']} SHA-256 锁定"), ("workflow", "工作流资产", "#0284C7", "#075985", "9 Store + 41 L0 归口"), ("doc", "正式文档", "#475569", "#1E293B", "四层宪法与治理规范"))
    valid, bmap, pair_cnt = {c for c, *_ in specs}, {"decisions": "decision", "capabilities": "capability", "experts": "expert", "contracts": "contract", "workflows": "workflow"}, Counter()
    for node in lineage.values():
        st = node.get("entity_type")
        if st not in valid:
            continue
        for bk, vals in (node.get("links") or {}).items():
            if (tt := bmap.get(bk)) and vals:
                for v in vals:
                    if (vt := lineage.get(v, {}).get("entity_type", tt)) in valid and vt != st:
                        pair_cnt[tuple(sorted((st, vt)))] += 1
    return {"center": {"id": "CONSTITUTION.md", "title": "CONSTITUTION.md", "sub": "12 条工程宪法不变量"}, "total_items": sum(counts.values()), "clusters": [{"id": c, "label": l, "count": counts[c], "color": col, "ink": ink, "desc": d} for c, l, col, ink, d in specs], "cross_edges": [{"source": a, "target": b, "weight": w} for (a, b), w in sorted(pair_cnt.items(), key=lambda x: (-x[1], x[0]))]}


def build_rd_vault_data(root: Path, bundle: dict[str, Any], story: dict[str, Any], lineage: dict[str, dict[str, Any]]) -> dict[str, Any]:
    p10, p11, p12 = build_p10_gateway(root, bundle), build_p11_trace_hub(root, bundle), build_p12_sandbox_meta(root, bundle)
    augment_wave_s3_lineage(lineage, bundle, story, p10, p11, root)
    return {"p10_gateway": p10, "p11_trace_hub": p11, "p12_sandbox_meta": p12, "p13_galaxy": build_p13_galaxy(bundle, lineage), "p14_disambiguation": build_p14_disambiguation(bundle), "p15_reader_tree": build_p15_reader_tree(root, bundle)}


def verify_rd_vault_contracts(rd: dict[str, Any], cat: dict[str, Any], arch: dict[str, Any], root: Path | None = None) -> None:
    p10, p11, p12 = rd["p10_gateway"], rd["p11_trace_hub"], rd["p12_sandbox_meta"]
    assert len(p10["zones"]) == 4 and len(p10["d72_auth_paths"]) == 3 and len(p10["flows"]) >= 12 and p10["kpis"][1]["value"] == "8+ 类"
    fc, et, mi = p11["four_col_lineage"], p11["error_treemap"], p11["mcp_inspector"]
    assert fc["stats"]["files"] == 27 and fc["stats"]["symbols"] == 92 and len(fc["code_anchors"]) == 27 and sum(a["symbol_count"] for a in fc["code_anchors"]) == 92
    assert len(p11["calculators_detail"]["items"]) == 4 and et["total_http_codes"] == 131 and et["total_outcome_codes"] == 4 and et["total"] == 135 and len(et["groups"]) == 6
    assert sum(g["count"] for g in et["groups"]) == 135 and len({c["code"] for g in et["groups"] for c in g["codes"]}) == 135
    assert mi["total_tools"] == 11 and mi["enabled_tools"] == 10 and mi["stub_tools"] == ["sage_provide_input"] and len(mi["tools"]) == 11
    assert len(p12["clusters_5"]) == 5 and len(p12["offline_rules"]["d04_05_patterns"]) == 24 and "http" not in p12["golden_manifest"]["io_and_calculators"]["json_schema_dialect"]
    p13, p14, p15 = cat["p13_galaxy"], cat["p14_disambiguation"], cat["p15_reader_tree"]
    assert (exp_n := 456 + cat["counts"]["docs"]) >= 497 and p13["total_items"] == exp_n and len(p13["clusters"]) == 7 and sum(c["count"] for c in p13["clusters"]) == exp_n and len(p13["cross_edges"]) >= 6
    assert len(p14["pairs_5"]) == 5 and [p["count"] for p in p14["evolution_phases_5"]] == [24, 24, 13, 23, 4] and len(p14["decisions_digest"]) == 88
    assert (nd := cat["counts"]["docs"]) >= 41 and p15["total_docs"] == nd and p15["total_contracts"] == 51 and p15["total_files"] == nd + 51 and sum(len(l["docs"]) for l in p15["layers"]) == nd + 51
    lin = cat["lineage"]
    for eid in ("BUNDLE-COLD-01", "BUNDLE-COLD-02", "BUNDLE-COLD-03", "CON-01", "CON-08", "D01", "D10", "SCN-001", "SCN-020", "UD-29", "purchase-2026-12", "R01", "R10", "R1", "R4", "sage_search", "sage_provide_input", "RULE-CLEANROOM-RED-SOURCE", "gross_margin_breakeven_roas", "ZONE-1", "sanbao-app-host"):
        assert eid in lin, f"missing Wave S3 lineage id: {eid}"
    assert all(it["path"] in lin and any(lin[it["path"]]["links"].values()) for l in p15["layers"] for it in l["docs"])
    assert len(arch["p09_governance"]["half_life_decay"]["curves"]) == 4
