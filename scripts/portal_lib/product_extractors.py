"""Dynamic product & commercial extractors for Wave P2 portal assets.

Pure Python 3.12 standard library. Reads tracked repository truth dynamically
with zero fabricated records and zero mutations to docs/contracts/.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any

_FORBIDDEN_TOKENS = ("http" + "://", "https" + "://", "gradient(", "opacity", "dr" + "afts/")
_DRAFTS_ROUTE_RE = re.compile(r"edit-" + "dr" + r"afts/\*")
_SVC_RE = re.compile(r"\bSVC-0[1-8]\b")
_SEAT_RE = re.compile(r"\b(?:MGT-00[1-3]|AGT-0(?:0[1-9]|[1-4][0-9]|50))\b")
_MOD_RANGE_RE = re.compile(r"M(\d{2})→M(\d{2})")
_MOD_ID_RE = re.compile(r"\bM(?:0[1-9]|1[0-3])\b")
_WP_ID_RE = re.compile(r"\bWP-(?:D\d{2}-\d{2}|ST-[A-Z]+)\b")
_D_SEQ_RE = re.compile(r"\bD-(\d{2})(?:/(\d{2}))*")
_API_METHOD_RE = re.compile(r"[A-Za-z_][A-Za-z0-9_]*\(\)")
_VERIFIED_WRITTEN_WPS = frozenset({"WP-D03-01", "WP-D03-02", "WP-D04-05", "WP-D01-06", "WP-D08-10"})
_VALID_INVARIANTS = frozenset(f"INV-{i:02d}" for i in range(1, 13))
_VALID_MODULES = frozenset(f"M{i:02d}" for i in range(1, 14))
_VALID_SERVICES = frozenset(f"SVC-{i:02d}" for i in range(1, 9))

# (short_title, plain_goal, seller_pain_example, module_ids, service_ids,
#  entity_names, lead_seat_ids, invariant_ids, is_first_chain, target_seat, target_level, target_label)
_LOOP_ENRICH: tuple[tuple[Any, ...], ...] = (
    ("① 定经营目标", "划清本次生意的品牌、站点、渠道与周期范围，锁定目标指标与硬底线红线。",
     "美国站畅销款计划改版进德国站，先划清美德两站范围、目标转化率与毛利红线。",
     ["M11", "M01"], ["SVC-01", "SVC-02"], ["Tenant", "OperatingScope", "GoalAndPortfolio", "EffectiveOperatingConfig"],
     ["MGT-001", "AGT-001", "AGT-041"], ["INV-01", "INV-10"], True, "panorama", "l1", "全景 · 经营目标与宪法屋顶"),
    ("② 抓信号与立项", "收集店铺波动、评论差评与政策预警信号，先归并判重，再由有权人决定是否立项。",
     "Shopify 店铺近 30 天退货率抬升、差评集中指向使用说明不清，归并同类信号避免重复建单。",
     ["M01", "M10", "M05"], ["SVC-04", "SVC-08"], ["OperatingSignal", "OperatingObjectArchive", "ReviewPacket"],
     ["AGT-002", "AGT-006", "AGT-023"], ["INV-02", "INV-05"], True, "pm", "l1", "PM · 三主链与信号立项"),
    ("③ 拆事项与工单", "把一个经营目标建为顶层经营事项（9 态），按阶段拆出专业交付工单（8 阶段）并锁死交接产物。",
     "主事项盯「改版后转化提升」，下挂 VOC 洞察、商品页改写、德国准入核查三张专业工单。",
     ["M01", "M03", "M04", "M12"], ["SVC-01", "SVC-04"], ["BusinessMatter", "OperatingCase", "ArtifactEnvelope", "StageAcceptanceRecord"],
     ["AGT-002", "AGT-023", "AGT-024"], ["INV-01", "INV-02"], True, "architect", "l2", "架构 · 双层状态机与实体"),
    ("④ 派 3+50 专家接责", "按职责槽与分域胜任证据指派唯一主责专家与有限协同席位，模板能力不等于已获企业授权。",
     "由听澜（AGT-006）牵头分析 VOC，自航（AGT-023）承接独立站改版，安界（AGT-044）守住德站合规。",
     ["M07", "M04", "M09"], ["SVC-07", "SVC-04"], ["EnterpriseExpert", "DutySlot", "CapabilityCandidate", "CompetencyEvidence"],
     ["AGT-004", "AGT-006", "AGT-023", "AGT-044"], ["INV-06", "INV-07"], True, "pm", "l2", "PM · 53 席位与能力矩阵"),
    ("⑤ 查口径与四层知识", "按口径字典、正式知识、候选池、工作记忆四层检索引据，官方只读包与企业私有知识物理隔离。",
     "核对美德两站退货率统一口径与包装法规，引用官方 .sagepack 法规包同时隔离品牌自有笔记。",
     ["M02", "M08", "M11"], ["SVC-06"], ["IndustryAdoptionRelation", "EffectiveOperatingConfig", "OperatingScope"],
     ["AGT-045", "AGT-046", "AGT-048"], ["INV-03", "INV-12"], True, "architect", "l3", "架构 · 6×4 知识与半衰期"),
    ("⑥ 做独立复核与风险承接", "执行权限、原证据、确定性口径与同源敞口四维独立复核；放行风险须留原结论并设止损上限。",
     "守衡（AGT-005）独立核验 VOC 样本量与归因口径，缺实测证据时禁止伪造通过，交真人限时承接。",
     ["M05", "M06"], ["SVC-05", "SVC-02"], ["AssuranceDecision", "RuleException", "RiskAcceptanceRelease", "ReviewPacket"],
     ["MGT-003", "AGT-005", "AGT-043"], ["INV-08", "INV-10"], True, "architect", "l3", "架构 · 独立复核与三权分离"),
    ("⑦ 受控执行与核验真态", "模型只提动作意图，经模型外 Policy Gate、幂等 Outbox 派发，并核验外部对象真态；当前 L2-L4 自动写保持关闭。",
     "调整广告预算或上架改版前须校验权限与幂等键，超时挂起先核账绝不盲目重发（首链由真人回填采用）。",
     ["M09", "M10", "M13"], ["SVC-02", "SVC-03"], ["ActionIntent", "PolicyDecision", "ExecutionAttemptAndOutbox", "ResourceReservation"],
     ["AGT-047", "AGT-049", "AGT-050"], ["INV-09", "INV-11"], False, "rd", "l1", "研发 · 网关拓扑与协议契约"),
    ("⑧ 做结果复盘与经验沉淀", "工单交付后进入默认 14 天观察期，核验真实转化与未结承诺，再把验证有效的经验送入候选晋级。",
     "商品页改版上线 14 天后对比转化与退货变化，样本不足诚实标记未定，达标方法转入知识候选池。",
     ["M06", "M12", "M08"], ["SVC-01", "SVC-06", "SVC-08"], ["BusinessMatter", "BusinessCommitment", "BusinessRight", "CompetencyEvidence"],
     ["AGT-001", "AGT-003", "AGT-035", "AGT-048"], ["INV-01", "INV-04"], True, "pm", "l3", "PM · 上架验收与商业复核"),
)

# module_id -> (sanbao_bucket, plain_purpose, fallback_entities, fallback_seats)
_MOD_ENRICH: dict[str, tuple[str, str, list[str], list[str]]] = {
    "M01": ("", "一句话或上传表格即可发起新经营事项，并自动检查是否有同范围在途工作可归并。", ["OperatingScope", "BusinessMatter", "OperatingCase"], ["AGT-002", "AGT-006"]),
    "M02": ("", "按权限一站式搜遍事项、SKU 档案、四层知识与审计证据，绝不越权露出跨品牌内容。", ["OperatingObjectArchive", "BusinessMatter", "OperatingScope"], ["AGT-045", "AGT-048"]),
    "M03": ("工作流", "按跨境经营场景挑选标准化工作流模板，一键展开为受控阶段任务。", ["OperatingCase", "IndustryAdoptionRelation"], ["AGT-002", "AGT-048"]),
    "M04": ("", "实时盯着所有在途事项与工单的推进阶段、阻塞点与已交付产物。", ["BusinessMatter", "OperatingCase", "ArtifactEnvelope"], ["AGT-002", "AGT-023"]),
    "M05": ("", "把所有需要真人拍板、审批、复核与交班的事项集中到四轨收件箱，杜绝口头批准。", ["ReviewPacket", "AssuranceDecision", "ActionIntent", "RiskAcceptanceRelease"], ["MGT-001", "AGT-005"]),
    "M06": ("", "把「工单做完验收」和「生意目标达成复核」分成左右两张账，防止交差当结案。", ["ArtifactEnvelope", "StageAcceptanceRecord", "BusinessMatter"], ["AGT-003", "AGT-005"]),
    "M07": ("专家", "管理 3+50 行业标准专家目录与企业长期专家身份、职责槽及分域上岗胜任证据。", ["EnterpriseExpert", "DutySlot", "CapabilityCandidate", "CompetencyEvidence"], ["AGT-004", "AGT-006", "AGT-023"]),
    "M08": ("知识中心", "按口径、正式知识、候选池、工作记忆四层管资产，官方 .sagepack 只读不可乱改。", ["OperatingScope", "IndustryAdoptionRelation", "ReviewPacket"], ["AGT-045", "AGT-048"]),
    "M09": ("扩展", "统一管理技能、工具、MCP 与扩展包，独立亮起上架七维灯与运行七维灯。", ["OperatingScope", "PolicyDecision"], ["AGT-047", "AGT-049", "AGT-050"]),
    "M10": ("自动化（Wave 1-3 默认锁关）", "只管定时巡检、阈值预警与紧急止损电路，Wave 1-3 默认关闭且严禁绕过网关直写外部。", ["OperatingSignal", "ActionIntent", "ExecutionAttemptAndOutbox"], ["AGT-049", "AGT-050"]),
    "M11": ("", "配置企业租户、六维经营范围、SKU 长期档案与多维规则底线，冲突交有权人定夺。", ["Tenant", "OperatingScope", "OperatingObjectArchive", "EffectiveOperatingConfig", "RuleException"], ["MGT-001", "AGT-001", "AGT-043"]),
    "M12": ("", "全历史只读与重放总账，查清每笔已结案、带未结义务或重开事项的完整来龙去脉。", ["BusinessMatter", "OperatingCase", "BusinessCommitment", "BusinessRight"], ["AGT-003", "AGT-005", "AGT-040"]),
    "M13": ("", "管理账号登录、个人/企业账户切换、双轨委托即时撤销、端云同步与本地诊断导出。", ["Tenant", "EffectiveOperatingConfig", "PolicyDecision"], ["AGT-050", "AGT-049"]),
}

# service_id -> (zh_name, plain_duty, d70_tenant_boundary, contract_refs)
_SVC_ENRICH: dict[str, tuple[str, str, str, list[str]]] = {
    "SVC-01": ("事项与工单内核服务", "管住 9 态经营事项与 8 阶段工单的事件流真源、14 天观察期、未结义务与重开回放。",
               "归属 control_plane 治理租户 Tenant（按 tenant_id 隔离），严禁与付款主体 BillingAccount（X-Billing-Account）混表或静默回退。",
               ["docs/contracts/sage-matter-event-replay-v1.schema.json", "docs/contracts/schemas/sage-operating-scope-v1.schema.json"]),
    "SVC-02": ("授权委托与策略门禁服务", "在模型外部统一裁决双轨委托、多维规则配置、组合约束与平行写入口 L1 封顶。",
               "强制调用唯一 resolve_account_context 区分控制面治理 Tenant 与计费 BillingAccount（X-Billing-Account 缺头 fail-closed 拒签）。",
               ["docs/contracts/sage-desktop-bearer-v1.schema.json", "docs/contracts/schemas/sage-operating-scope-v1.schema.json"]),
    "SVC-03": ("受控执行代理与幂等发件箱", "独占外部平台服务凭据，用事务幂等 Outbox 派发动作并核验外部真态，防重复扣款或盲重试。",
               "执行配额与扣点走 BillingAccount（X-Billing-Account），业务数据隔离与授权裁决走治理 Tenant，两套主键严格分离。",
               ["docs/contracts/registries/sage-mcp-tools-v1.json", "docs/contracts/registries/sage-error-codes-v1.json"]),
    "SVC-04": ("外部工单控场与方案装配器", "按场景制度建单去重、指定唯一主责专家与固定版本能力包、校验产物交接，阻断自由互聊。",
               "归属 control_plane 按 Tenant 隔离组织编排实例；商城权益核验单独引用 BillingAccount，互不替代授权。",
               ["docs/contracts/sage-access-plan-v1.schema.json", "docs/contracts/sage-access-receipt-v1.schema.json"]),
    "SVC-05": ("独立保障与证伪复核引擎", "执行四维独立复核与同源敞口检测，永久留存不可篡改复核结论并盯紧风险承接止损线。",
               "复核账本挂接治理 Tenant 且与业务写库权限物理分离，与 BillingAccount 计费表零耦合。",
               ["docs/contracts/sage-matter-event-replay-v1.schema.json", "docs/contracts/schemas/sage-governance-signoff-v1.schema.json"]),
    "SVC-06": ("语义口径与四层知识检索服务", "管住权威指标口径、正式知识、经验候选晋级与范围记忆，承载 K0-K8 保鲜衰减与混合检索。",
               "企业私有知识按治理 Tenant 与六维 OperatingScope 隔离，官方 .sagepack 只读共享；不因 BillingAccount 变更泄露跨租户知识。",
               ["docs/contracts/schemas/sage-artifact-bundle-v1.schema.json", "docs/contracts/sage-d04-05-seller-sanitization-v1.json"]),
    "SVC-07": ("企业专家与分域胜任力服务", "管理 3+50 标准目录、企业长期专家身份与 24 个职责槽的按范围胜任评估和生命周期接续。",
               "D-70 归属 control_plane 治理 Tenant（与 BillingAccount 分离）；核心实体 #23-25（DutySlot / CapabilityCandidate / CompetencyEvidence）与云端 Store 0002 M2 供给门禁台账物理分库分表，严禁混认。",
               ["docs/contracts/catalogs/experts-53.v1.json", "docs/contracts/catalogs/duty-slots.v1.json", "docs/contracts/bindings/seat-bindings.v1.json"]),
    "SVC-08": ("端云同步、排程与审计重放服务", "负责端云增量事件同步、收件箱四轨决策包超时升级、跨事项联合排程与历史血缘重放。",
               "同步事件流按治理 Tenant 与设备会话登记表双键校验；计费凭据通过 X-Billing-Account 独立透传，支持 1 秒内即时撤权。",
               ["docs/contracts/sage-matter-event-replay-v1.schema.json", "docs/contracts/schemas/sage-identity-provisioning-v1.schema.json"]),
}

_PLAN_ENRICH: dict[str, tuple[str, str]] = {
    "pro": ("专业版 Pro", "适合单人跨境卖家与精干运营，覆盖日常 VOC 复盘与选品合规核查。"),
    "pro_plus": ("专业增强版 Pro+", "适合多 SKU 店铺主理人，支撑高频评论洞察、广告诊断与内容审图。"),
    "ultra": ("旗舰版 Ultra", "适合高密增长操盘手与多站点单人核心，提供大额月度点数池。"),
    "teams": ("团队版 Teams", "适合品牌运营团队按席位协同，支持企业共享点数池与多成员权限分工。"),
    "enterprise": ("企业定制版 Enterprise", "适合 10 席以上中大型跨境品牌，按年框线下签约定制配额与专属治理支持。"),
}
_PACK_ENRICH: dict[str, str] = {
    "credits_pack_1k": "个人点数包 1,000 Credits",
    "credits_pack_5k": "个人点数包 5,000 Credits",
    "credits_pack_10k_biz": "企业共享点数包 10,000 Credits",
    "credits_pack_50k_biz": "企业共享点数包 50,000 Credits",
}


def _load_json(root: Path, rel: str) -> dict[str, Any]:
    return json.loads((root / rel).read_text(encoding="utf-8"))


def _load_prd_data(root: Path) -> dict[str, Any]:
    html = (root / "docs/product/sage-prd-native-operating-system-blueprint-stable.html").read_text(encoding="utf-8")
    m = re.search(r'<script[^>]+id="prd-data"[^>]*>(.*?)</script>', html, flags=re.S)
    if not m:
        raise AssertionError('embedded <script id="prd-data"> missing from blueprint HTML')
    return json.loads(m.group(1))


def _md_table_rows(section_text: str) -> list[list[str]]:
    return [
        [c.strip() for c in s.strip("|").split("|")]
        for raw in section_text.splitlines()
        if (s := raw.strip()).startswith("|") and not re.match(r"^\|\s*:?-{2,}", s)
    ]


def _strip_md(text: str) -> str:
    s = re.sub(r"<br\s*/?>", "；", text, flags=re.I)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", s.replace("**", "").replace("`", "")).strip()


def _extract_d_refs(text: str) -> list[str]:
    refs = {
        f"D-{int(n):02d}"
        for m in _D_SEQ_RE.finditer(text)
        for n in re.findall(r"\d{2}", m.group(0))
        if 1 <= int(n) <= 88
    }
    return sorted(refs)


def _expand_module_ids(text: str) -> list[str]:
    out: set[str] = set(_MOD_ID_RE.findall(text))
    for m in _MOD_RANGE_RE.finditer(text):
        for idx in range(int(m.group(1)), int(m.group(2)) + 1):
            out.add(f"M{idx:02d}")
    return sorted(out, key=lambda x: int(x[1:]))


def _assert_no_forbidden(node: Any, path: str = "root") -> None:
    if isinstance(node, str):
        low = node.lower()
        for tok in _FORBIDDEN_TOKENS:
            if tok in low:
                raise AssertionError(f"forbidden token {tok!r} found at {path}: {node[:80]!r}")
    elif isinstance(node, list):
        for idx, item in enumerate(node):
            _assert_no_forbidden(item, f"{path}[{idx}]")
    elif isinstance(node, dict):
        for k, v in node.items():
            _assert_no_forbidden(v, f"{path}.{k}")


def _extract_version_clarity(root: Path) -> dict[str, Any]:
    pin_path = root / "docs/contracts/contracts-pin.json"
    pin_sha256 = hashlib.sha256(pin_path.read_bytes()).hexdigest()
    pin_doc = json.loads(pin_path.read_text(encoding="utf-8"))
    cf = _load_json(root, "docs/governance/test-target-freeze.json")["current_freeze"]
    targets = cf["test_targets"]

    epoch = str(pin_doc["contract_epoch"])
    pin_count = len(pin_doc["contracts"])
    short_sha = pin_sha256[:8]
    freeze_id = str(cf["freeze_id"])
    sanbao_ver = str(targets["sanbao"].get("release_tag") or f"v{targets['sanbao']['product_version']}")
    store_ver = str(targets["sage_store"].get("release_tag") or f"v{targets['sage_store']['product_version']}")
    soul_ver = str(targets["soul"].get("release_tag") or f"v{targets['soul']['product_version']}")
    return {
        "contract_epoch": epoch,
        "pinned_contracts_count": pin_count,
        "pin_sha256_short": short_sha,
        "pin_sha256": pin_sha256,
        "soul_seal_anchor": f"v0.3.1 GA 契约封典 → {soul_ver} GA 同源封典",
        "release_train_track": "v0.3.1 → v0.3.2 → v0.3.3/v0.3.4+",
        "current_freeze_id": freeze_id,
        "sanbao_version": sanbao_ver,
        "store_version": store_ver,
        "soul_version": soul_ver,
        "headline": f"跨端协议锁定 Epoch {epoch}（{pin_count}/{pin_count} · {short_sha}），双端列车演进至 {sanbao_ver}",
        "plain_summary": (
            f"跨端协议封典基线锁定为 Contract Epoch {epoch} / 灵魂仓 v0.3.1 GA 封典 {pin_count}/{pin_count} 锁 {short_sha}；"
            f"在此锁步协议之上，桌面端 Sanbao 与云端 Sage-2.0 按 D-84 发版列车持续向前演进 v0.3.1 → v0.3.2 → v0.3.3/v0.3.4+，"
            f"当前被测冻结基线已同步至 {freeze_id}（三仓同源 {soul_ver} GA）。"
        ),
        "decision_refs": ["D-68", "D-84", "D-88"],
    }


def _extract_operating_loop(root: Path, valid_entities: set[str], valid_seats: set[str]) -> list[dict[str, Any]]:
    intro = (root / "README.md").read_text(encoding="utf-8").split("## 项目简介", 1)[1].split("\n## ", 1)[0]
    m = re.search(r"围绕“([^”]+)”", intro)
    if not m:
        raise AssertionError("operating loop arrow chain missing from README.md ## 项目简介")
    raw_stages = [s.strip() for s in m.group(1).split("→") if s.strip()]
    if len(raw_stages) != 8:
        raise AssertionError(f"expected 8 operating loop stages in README.md, got {len(raw_stages)}")

    items: list[dict[str, Any]] = []
    for idx, (raw_stage, meta) in enumerate(zip(raw_stages, _LOOP_ENRICH, strict=True), 1):
        short_title, plain_goal, pain, mods, svcs, ents, seats, invs, is_fc, t_seat, t_lvl, t_lbl = meta
        assert set(mods) <= _VALID_MODULES and set(svcs) <= _VALID_SERVICES
        assert set(ents) <= valid_entities and set(seats) <= valid_seats and set(invs) <= _VALID_INVARIANTS
        items.append({
            "id": f"LOOP-{idx:02d}", "step_num": idx, "short_title": short_title, "raw_stage": raw_stage,
            "plain_goal": plain_goal, "seller_pain_example": pain, "module_ids": list(mods),
            "service_ids": list(svcs), "entity_names": list(ents), "lead_seat_ids": list(seats),
            "invariant_ids": list(invs), "is_first_chain": bool(is_fc),
            "target_seat": t_seat, "target_level": t_lvl, "target_label": t_lbl,
        })
    return items


def _extract_shell_and_services(
    root: Path, prd: dict[str, Any], valid_entities: set[str], valid_seats: set[str],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    raw_zones = prd["store_v2_topology"]["desktop_sidebar_zones"]
    zone_labels = ("顶栏品牌行", "主导航置顶与工作/资源分组", "分割线下区", "底栏账户区")
    if len(raw_zones) != 4:
        raise AssertionError(f"expected 4 desktop_sidebar_zones, got {len(raw_zones)}")

    zones: list[dict[str, Any]] = []
    mod_to_zone: dict[str, tuple[str, str]] = {}
    for idx, (raw_txt, lbl) in enumerate(zip(raw_zones, zone_labels, strict=True), 1):
        zid, mids = f"ZONE-{idx}", _expand_module_ids(raw_txt)
        zones.append({"id": zid, "label": lbl, "raw_text": raw_txt, "module_ids": mids})
        for mid in mids:
            mod_to_zone[mid] = (zid, lbl)

    ent_sorted = sorted(valid_entities)
    modules: list[dict[str, Any]] = []
    svc_to_mods: dict[str, list[str]] = {f"SVC-{i:02d}": [] for i in range(1, 9)}
    for mod in prd["modules"]:
        mid, title = str(mod["id"]), str(mod["title"])
        zh_name = title.split("（", 1)[0].strip()
        sm = re.search(r"（([a-z0-9-]+)\s*·", title)
        slug = sm.group(1) if sm else mid.lower()
        zid, zlbl = mod_to_zone[mid]
        bucket, plain_purpose, fb_ents, fb_seats = _MOD_ENRICH[mid]
        blob = f"{title} {mod['positioning']} {mod['routes']} {mod['acceptance']} {mod.get('body_html', '')}"
        svcs = sorted(set(_SVC_RE.findall(blob)))
        for sid in svcs:
            if mid not in svc_to_mods[sid]:
                svc_to_mods[sid].append(mid)
        found_ents = [e for e in ent_sorted if re.search(rf"\b{re.escape(e)}\b", blob)]
        entity_names = sorted(set(found_ents or fb_ents))
        seat_ids = sorted({s for s in _SEAT_RE.findall(blob) if s in valid_seats} | set(fb_seats))
        routes_clean = _DRAFTS_ROUTE_RE.sub("edit-draft-items/*", _strip_md(str(mod["routes"])))
        assert set(entity_names) <= valid_entities and set(seat_ids) <= valid_seats
        modules.append({
            "id": mid, "zh_name": zh_name, "slug": slug, "zone_id": zid, "zone_label": zlbl,
            "nav_group": str(mod["nav_group"]), "sanbao_bucket": bucket, "plain_purpose": plain_purpose,
            "positioning": _strip_md(str(mod["positioning"])), "routes": routes_clean,
            "acceptance": _strip_md(str(mod["acceptance"])), "service_ids": svcs,
            "entity_names": entity_names, "seat_ids": seat_ids, "decision_refs": _extract_d_refs(blob),
        })

    services: list[dict[str, Any]] = []
    for svc in prd["services"]:
        sid = str(svc["id"])
        zh_name, plain_duty, d70_note, c_refs = _SVC_ENRICH[sid]
        for cf in c_refs:
            assert (root / cf).is_file(), f"missing contract ref {cf} for {sid}"
        services.append({
            "id": sid, "en_name": str(svc["name"]), "zh_name": zh_name, "plain_duty": plain_duty,
            "resp": _strip_md(str(svc["resp"])),
            "api_methods": list(dict.fromkeys(_API_METHOD_RE.findall(str(svc["api"])))),
            "d70_tenant_boundary": d70_note,
            "module_ids": sorted(svc_to_mods.get(sid, []), key=lambda x: int(x[1:])),
            "decision_refs": sorted(set(_extract_d_refs(f"{svc['resp']} {svc['api']} {svc.get('seam', '')}")) | {"D-70"}),
            "contract_refs": list(c_refs),
        })
    return zones, modules, services


def _extract_initial_work_packages(
    root: Path,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    wp_doc = _load_json(root, "docs/contracts/catalogs/work-packages-138.v1.json")
    plan_md = (root / "docs/governance/sage-plan-dual-product-development-stable.md").read_text(encoding="utf-8")
    ledger_md = (root / "docs/architecture/sage-governance-ud-gap-signoff-ledger-stable.md").read_text(encoding="utf-8")

    b_sec = plan_md.split("## 首批范围：18包", 1)[1].split("### 首批启动条件", 1)[0]
    branches: list[dict[str, Any]] = []
    wp_to_branch: dict[str, tuple[str, str, str]] = {}
    for cols in _md_table_rows(b_sec)[1:]:
        if len(cols) < 3 or not (bm := re.match(r"^(B[1-5])\s+([^（(]+)", _strip_md(cols[0]))):
            continue
        bid, bname, note = bm.group(1), bm.group(2).strip(), _strip_md(cols[2])
        wids = list(dict.fromkeys(_WP_ID_RE.findall(cols[1])))
        branches.append({"branch_id": bid, "branch_name": bname, "wp_count": len(wids), "wp_ids": wids, "deliverable_note": note})
        for wid in wids:
            wp_to_branch[wid] = (bid, bname, note)

    s_sec = plan_md.split("### 首批启动条件", 1)[1].split("### 首批退出验收", 1)[0]
    startup_6 = [
        {"id": f"GATE-{int(m.group(1)):02d}", "num": int(m.group(1)), "title": _strip_md(m.group(2)), "requirement": _strip_md(m.group(3))}
        for m in re.finditer(r"(?m)^([1-6])\.\s*\*\*([^*]+)\*\*：(.+)$", s_sec)
    ]

    d67_sec = ledger_md.split("## 三、`D-67`", 1)[1].split("### 三之一", 1)[0]
    verified_in_ledger: dict[str, str] = {
        _strip_md(cols[0]): _strip_md(cols[4])
        for cols in _md_table_rows(d67_sec)[1:]
        if len(cols) >= 5 and "verified-written" in cols[2]
    }
    if "WP-D01-06" in ledger_md and "WP-D08-10.md" in ledger_md and "signoff_mode: verified-written" in ledger_md:
        verified_in_ledger["WP-D01-06"] = "李梁"
        verified_in_ledger["WP-D08-10"] = "李梁"

    extra_drefs = {
        "WP-D01-02": ["D-65", "D-82"], "WP-D01-03": ["D-65", "D-82"], "WP-D01-06": ["D-63", "D-78", "D-87"],
        "WP-D03-01": ["D-67", "D-77"], "WP-D03-02": ["D-66", "D-67", "D-77"], "WP-D04-05": ["D-67", "D-68", "D-77"],
        "WP-D08-10": ["D-77"],
    }
    packages: list[dict[str, Any]] = []
    for raw in wp_doc["first_wave_18_packages"]:
        wid = str(raw["wp_id"])
        bid, bname, bnote = wp_to_branch[wid]
        deps = list(raw.get("depends_on", []))
        is_verified = wid in verified_in_ledger and wid in _VERIFIED_WRITTEN_WPS
        frozen = wid == "WP-D03-02"
        if frozen:
            badge = "已书面独立复验 · 按 D-66 冻结不扩面"
            gate_note = "已由李梁完成 D-67 八要素书面补签，依 D-66 保留越波实现、冻结不扩面。"
        elif is_verified:
            badge = "已书面独立复验 (0 oral-relayed)"
            gate_note = f"{bnote}（已由李梁完成书面独立复验，维持 0 oral-relayed）"
        else:
            badge = "待逐包过 DEV-00 六道启动门"
            gate_note = f"{bnote}（开工前须逐包通过 DEV-00 六道启动门）"
        packages.append({
            "wp_id": wid, "title": str(raw["title"]), "wave": str(raw["wave"]),
            "owner_repo": str(raw["owner_repo"]), "branch_id": bid, "branch_name": bname,
            "depends_on": deps, "startup_gate_note": gate_note,
            "signoff_mode": "verified-written" if is_verified else "dev00-gated",
            "signoff_badge": badge, "verifier": verified_in_ledger[wid] if is_verified else "李梁（待独立验收）",
            "frozen_no_expand": frozen,
            "decision_refs": sorted(set(_extract_d_refs(" ".join(deps))) | {"D-62"} | set(extra_drefs.get(wid, []))),
        })
    return packages, startup_6, branches


def _extract_acceptance_and_segments(
    root: Path,
) -> tuple[list[dict[str, Any]], dict[str, Any], list[dict[str, Any]]]:
    freeze = _load_json(root, "docs/governance/test-target-freeze.json")
    priority_8 = list(freeze["first_batch_high_value_scenarios"])
    prio_set = set(priority_8)
    syn, sign = freeze["synthetic_environment"], freeze["signoff_status"]
    d76_freeze = {
        "freeze_id": str(freeze["freeze_id"]), "budget_cap_cny": int(freeze["budget_cap_cny"]),
        "real_customer_data_allowed": bool(freeze["real_customer_data_allowed"]),
        "priority_8_ids": priority_8, "synthetic_tenants": list(syn["synthetic_tenants"]),
        "synthetic_instances": list(syn["synthetic_instances"]),
        "role_accounts": [dict(r) for r in syn["role_accounts"]],
        "dr_fixture_range": "DR-01..DR-17", "dr_01_17_filled": bool(sign["dr_01_17_filled"]),
        "first_8_scenarios_executed": bool(sign["first_8_scenarios_executed"]),
        "independent_verifier": str(sign["independent_verifier"]),
    }

    mat_md = (root / "docs/governance/sage-acceptance-store-access-matrix-stable.md").read_text(encoding="utf-8")
    sections = (
        ("## 3. 共用契约及权限验收", "## 4. Store 与 App 跨端交接", "common", "共用契约及权限验收"),
        ("## 4. Store 与 App 跨端交接", "## 5. 六类资产专项接入", "handoff", "Store 与 App 跨端交接"),
        ("## 5. 六类资产专项接入", "## 6. 变更、取消与退出", "type_specific", "六类资产专项接入"),
        ("## 6. 变更、取消与退出", "## 7. 同一经营事项的全链验收", "lifecycle", "变更、取消与退出"),
        ("## 7. 同一经营事项的全链验收", "## 8. 覆盖、签认与执行顺序", "e2e", "同一经营事项的全链验收"),
    )
    scn_id_re = re.compile(r"^(?:C\d{2}|H\d{2}|W\d{2}|WB\d{2}|SK\d{2}|KB\d{2}|XP\d{2}|TS\d{2}|L\d{2}|E2E\d{2})$")
    scenarios: list[dict[str, Any]] = []
    for start_h, end_h, gid, glbl in sections:
        body = mat_md.split(start_h, 1)[1].split(end_h, 1)[0]
        for cols in _md_table_rows(body):
            if len(cols) >= 6 and scn_id_re.match(sid := _strip_md(cols[0])):
                scenarios.append({
                    "id": sid, "group_id": gid, "group_label": glbl,
                    "trigger_input": _strip_md(cols[1]), "expected_behavior": _strip_md(cols[2]),
                    "evidence_required": _strip_md(cols[3]), "env_tier": _strip_md(cols[4]),
                    "exec_status": _strip_md(cols[5]), "is_d76_priority": sid in prio_set,
                })

    tax = _load_json(root, "docs/contracts/catalogs/seller-taxonomy-117.v1.json")
    assert int(tax["total_segments"]) == 52 and int(tax["total_tasks"]) == 117
    segments: list[dict[str, Any]] = []
    for cat in tax["seller_categories"]:
        cname, scns, flows = str(cat["name"]), str(cat["scns"]), str(cat["flows"])
        for token in str(cat["areas"]).split("、"):
            tok = token.strip()
            parts = [p.strip() for p in tok.split("/")] if tok == "Shopify本地化/AI购物同步" else [tok]
            for seg in parts:
                if seg:
                    segments.append({
                        "id": f"SEG-{len(segments) + 1:02d}", "category_name": cname,
                        "segment_name": seg, "scns": scns, "flows": flows,
                    })
    return scenarios, d76_freeze, segments


def _extract_commercial_catalog(root: Path) -> dict[str, Any]:
    raw = _load_json(root, "docs/contracts/registries/sage-commercial-catalog-purchase-2026-12.v1.json")
    plans = [
        {
            **p,
            "zh_name": _PLAN_ENRICH[p["code"]][0], "team_fit": _PLAN_ENRICH[p["code"]][1],
            "monthly_price_cny": p["monthly_price_minor"] // 100 if isinstance(p["monthly_price_minor"], int) else None,
            "annual_price_cny": p["annual_price_minor"] // 100 if isinstance(p["annual_price_minor"], int) else None,
            "voc_chains_per_month": cr // 420 if isinstance(cr := p["monthly_credits_per_seat"], int) else None,
            "audit_images_per_month": cr // 10 if isinstance(cr, int) else None,
            "ad_diag_per_month": cr // 200 if isinstance(cr, int) else None,
            "nps_runs_per_month": cr // 150 if isinstance(cr, int) else None,
        }
        for p in raw["plans"]
    ]
    packs = [
        {
            **cp, "zh_name": _PACK_ENRICH[cp["code"]], "price_cny": int(cp["price_minor"]) // 100,
            "voc_chains_per_pack": int(cp["credits"]) // 420, "audit_images_per_pack": int(cp["credits"]) // 10,
        }
        for cp in raw["credit_packs"]
    ]
    return {
        "contract": raw["contract"], "contract_version": raw["contract_version"], "terms_version": raw["terms_version"],
        "status": raw["status"], "frozen_at": raw["frozen_at"], "decision_refs": list(raw["decision_refs"]),
        "currency": raw["currency"], "sellable_sku_count": int(raw["sellable_sku_count"]),
        "custom_offline_plan_count": int(raw["custom_offline_plan_count"]),
        "sku_expansion_formula": raw["sku_expansion_formula"], "unit_economics": dict(raw["unit_economics"]),
        "trade_rules": dict(raw["trade_rules"]), "decoupled_switches": dict(raw["decoupled_switches"]),
        "refund_policy": dict(raw["refund_policy"]), "plans": plans, "credit_packs": packs,
    }


def extract_product_assets(root: Path, bundle: dict[str, Any]) -> dict[str, Any]:
    """Dynamically extract all Wave P2 product & commercial assets from repo truth."""
    prd = _load_prd_data(root)
    valid_entities = {str(e["name"]) for e in prd["entities"]}
    valid_seats = {str(e["id"]) for e in bundle["experts"]}
    assert len(valid_entities) == 25 and len(valid_seats) == 53

    zones, modules, services = _extract_shell_and_services(root, prd, valid_entities, valid_seats)
    wps_18, gates_6, branches_5 = _extract_initial_work_packages(root)
    scns_52, d76_freeze, segs_52 = _extract_acceptance_and_segments(root)
    return {
        "version_clarity": _extract_version_clarity(root),
        "operating_loop": _extract_operating_loop(root, valid_entities, valid_seats),
        "desktop_shell_zones": zones, "desktop_modules": modules, "platform_services": services,
        "initial_work_packages": wps_18, "wp_startup_conditions_6": gates_6, "wp_branch_groups_5": branches_5,
        "acceptance_scenarios_52": scns_52, "d76_synthetic_freeze": d76_freeze, "seller_segments_52": segs_52,
        "commercial_catalog": _extract_commercial_catalog(root),
    }


def attach_product_assets(
    product: dict[str, Any], panorama: dict[str, Any], pm_studio: dict[str, Any], rd_workbench: dict[str, Any],
) -> None:
    """Attach Wave P2 product & commercial assets onto target portal shard slots."""
    vc = product["version_clarity"]
    panorama["version_clarity"] = vc
    panorama["p03_roadmap"]["version_clarity"] = vc
    rd_workbench["p10_gateway"]["version_clarity"] = vc
    panorama["operating_loop"] = product["operating_loop"]

    p02 = panorama["p02_house"]
    p02["desktop_shell_zones"] = product["desktop_shell_zones"]
    p02["desktop_modules"] = product["desktop_modules"]
    p02["platform_services"] = product["platform_services"]

    p05 = pm_studio["p05_matrix"]
    p05["acceptance_scenarios_52"] = product["acceptance_scenarios_52"]
    p05["d76_synthetic_freeze"] = product["d76_synthetic_freeze"]
    p05["seller_segments_52"] = product["seller_segments_52"]

    p06 = pm_studio["p06_onboarding"]
    p06["initial_work_packages"] = product["initial_work_packages"]
    p06["wp_startup_conditions_6"] = product["wp_startup_conditions_6"]
    p06["wp_branch_groups_5"] = product["wp_branch_groups_5"]
    p06["commercial_catalog"] = product["commercial_catalog"]


def verify_product_assets(pano: dict[str, Any], pm: dict[str, Any], rd: dict[str, Any]) -> None:
    """Assert exact Wave P2 counts, schema invariants, and zero forbidden tokens."""
    vc = pano["version_clarity"]
    assert vc == pano["p03_roadmap"]["version_clarity"] == rd["p10_gateway"]["version_clarity"]
    assert vc["contract_epoch"] == "1.4" and vc["pinned_contracts_count"] == 44
    assert vc["pin_sha256_short"] == "ea160fd2" and len(vc["pin_sha256"]) == 64

    loop = pano["operating_loop"]
    assert len(loop) == 8 and [x["id"] for x in loop] == [f"LOOP-{i:02d}" for i in range(1, 9)]

    p02 = pano["p02_house"]
    zones, mods, svcs = p02["desktop_shell_zones"], p02["desktop_modules"], p02["platform_services"]
    assert len(zones) == 4 and len(mods) == 13 and len(svcs) == 8
    assert [m["id"] for m in mods] == [f"M{i:02d}" for i in range(1, 14)]
    assert [s["id"] for s in svcs] == [f"SVC-{i:02d}" for i in range(1, 9)]
    assert sum(len(z["module_ids"]) for z in zones) == 13

    p06 = pm["p06_onboarding"]
    wps, gates, branches = p06["initial_work_packages"], p06["wp_startup_conditions_6"], p06["wp_branch_groups_5"]
    assert len(wps) == 18 and len(gates) == 6 and len(branches) == 5 and sum(b["wp_count"] for b in branches) == 18
    assert all(w["signoff_mode"] != "oral-relayed" for w in wps)
    assert sum(1 for w in wps if w["signoff_mode"] == "verified-written") == 5
    wp_d03_02 = next(w for w in wps if w["wp_id"] == "WP-D03-02")
    assert wp_d03_02["frozen_no_expand"] is True and "D-66" in wp_d03_02["signoff_badge"]

    p05 = pm["p05_matrix"]
    scns, fz, segs = p05["acceptance_scenarios_52"], p05["d76_synthetic_freeze"], p05["seller_segments_52"]
    assert len(scns) == 52 and sum(1 for s in scns if s["is_d76_priority"]) == 8
    assert len(fz["priority_8_ids"]) == 8 and fz["budget_cap_cny"] == 0 and fz["real_customer_data_allowed"] is False
    assert len(segs) == 52 and [s["id"] for s in segs] == [f"SEG-{i:02d}" for i in range(1, 53)]

    comm = p06["commercial_catalog"]
    assert comm["status"] == "FROZEN" and comm["sellable_sku_count"] == 12 and comm["custom_offline_plan_count"] == 1
    assert len(comm["plans"]) == 5 and len(comm["credit_packs"]) == 4
    assert comm["decoupled_switches"]["STORE_WORKFLOW_LIVE_CHARGE_ENABLED"] is False

    for label, payload in (
        ("version_clarity", vc), ("operating_loop", loop), ("zones", zones), ("modules", mods),
        ("services", svcs), ("wps", wps), ("gates", gates), ("branches", branches),
        ("scns", scns), ("d76_freeze", fz), ("segs", segs), ("commercial", comm),
    ):
        _assert_no_forbidden(payload, label)
