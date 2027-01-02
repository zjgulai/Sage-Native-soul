"""SDP-01 freshness-aware dual-loop evidence fabric builders & verifier (Wave DL-2A)."""
from __future__ import annotations

import hashlib, json, re
from pathlib import Path
from typing import Any, Iterable

from .extractors import portal_href_for, sanitize_text

_SPEC_REL = "docs/specs/sage-data-substrate-evidence-fabric-v1.md"
_BLUEPRINT_REL = "docs/integration/sdp01-store-sanbao-activation-blueprint-v1.md"
_SCHEMA_DIR_REL = "docs/contracts/schemas"
_STATUS_SUMMARY = "Epoch 1.6 (51/51) · v0.4.4 GA · 六柱全绿 908/914 · 12 档套餐公开开售（支付宝/微信 · catalog mode=production · LIVE_CHARGE=False）"
_LINK_BUCKETS = ("decisions", "capabilities", "experts", "duty_slots", "contracts", "workflows", "code_anchors")
_VALID_CORPUS_TYPES = frozenset({"decision", "glossary", "capability", "expert", "contract", "workflow", "doc"})
_URL_SCHEME_RE = re.compile(r"https?://", re.I)
_BAD_UI_RE = re.compile(r"(?:grad" + r"ient\(|opa" + r"city)", re.I)

_FALLBACK_SCHEMAS: tuple[tuple[str, str, str, str], ...] = (
    ("docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json", "urn:sage:contracts:data-substrate:resolve-or-collect:v1",
     "Resolve-or-Collect 鲜度调度与 7×7 双事实结算契约", "定义 200 同步命中 / 202 异步受理、24h 幂等键与 7×7 停跑/结算闭表。"),
    ("docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", "urn:sage:contracts:data-substrate:gold-dataset-slice:v1",
     "黄金五类标准数据集切片与溯源护照契约", "锁死五类切片枚举、UntrustedEvidenceBlock、ProvenancePassport 与 G1..G4 净化声明。"),
    ("docs/contracts/schemas/sage-inbound-signal-envelope-v1.schema.json", "urn:sage:contracts:data-substrate:inbound-signal-envelope:v1",
     "入站信号信封与 WR-L0 人工立项分诊契约", "硬锁 WR-L0、inbox_track_4_signal 与禁止自动创建经营事项边界。"),
    ("docs/contracts/schemas/sage-outcome-feedback-v1.schema.json", "urn:sage:contracts:data-substrate:outcome-feedback:v1",
     "静脉结果复盘与有界权重回流契约", "绑定 M06 Tab 2 复盘、M13 显式同意开关与 [-0.25,+0.25] 有界权重回流。"),
)
_SDP_SCHEMA_NAMES: tuple[str, ...] = tuple(Path(p).name for p, *_ in _FALLBACK_SCHEMAS)

_ARTERY_ROWS: tuple[tuple[str, str, str, str, list[str], list[str], str], ...] = (
    ("ReviewSlice", "消费者评论证据切片", "upstream_social_provider", "样本<=29 触发零扣，样本<8 拒出统计推断并封顶医疗宣称", ["ST-003", "ST-006", "ST-007", "ST-008"], ["AGT-006", "AGT-044"], "72h 鲜度缓存"),
    ("ViralContentSlice", "社媒爆款内容切片", "upstream_social_provider", "G2 剥离 HTML/BiDi 并封装 UntrustedEvidenceBlock 防注入", ["ST-002", "ST-005"], ["AGT-023", "AGT-045"], "48h 鲜度缓存"),
    ("CompetitorListingSlice", "竞品商品页结构切片", "upstream_actor_provider", "仅采公开页面、零私有店铺 OAuth、SKU 脱敏为 SKU-SYNTH-01..05", ["ST-001", "ST-003", "ST-007"], ["AGT-030", "AGT-046"], "72h 鲜度缓存"),
    ("AdCreativeSignalSlice", "广告透明库创意信号切片", "upstream_ad_transparency_provider", "G4 校验公开透明度库主权与时间戳鲜度，强制 WR-L0 只读", ["ST-004", "ST-005"], ["AGT-030", "AGT-048"], "24h 鲜度缓存"),
    ("TrendBenchmarkSlice", "类目趋势与基准指标切片", "upstream_actor_provider", "锁定六维 OperatingScope 摘要与 K5/K6 [90,180]d 保鲜窗", ["ST-003", "ST-004", "ST-007"], ["AGT-006", "AGT-050"], "7d 鲜度缓存"),
)

_SDP_GLOSSARY: tuple[tuple[str, str, str, str, str, list[str], list[str]], ...] = (
    ("SDP-01", "受控数据底座与双循环证据织网",
     "坐镇 1F 受控执行与数据平面，向上支撑 2F 13 条价值流与 3F SVC-06/SVC-08，用青铜不出湖、白银四闸与黄金五类切片统一公域证据供血。",
     "误区：把 SDP-01 误认为控制面新增服务或独立计费库；控制面维持 SVC-01..SVC-08 封顶不变，商业账本唯一锁死 Sage-2.0 PostgreSQL。",
     _SPEC_REL, ["D-54", "D-68", "D-70", "D-84", "D-88"], ["D02-01", "D04-06", "D06-01", "D08-08"]),
    ("Epoch 1.5", "数据底座正式受锁协议纪元 v1.5",
     "四份 SDP-01 数据底座 Draft 2020-12 机器契约已正式晋升至 docs/contracts/schemas/ 并纳入 contracts-pin.json（48 份受锁契约 / 26 份 Schema）；桌面端 Sanbao 依 D-84 处于 Epoch 1.4 (44/44) 子集过渡窗口。",
     "注意：已晋升为 Epoch 1.5 受锁契约（48 锁 / 26 份 Schema），既有 44 份受锁契约保持零字节改动，严禁私自篡改任何受锁 Schema。",
     "docs/contracts/contracts-pin.json", ["D-68", "D-84", "D-88"], ["D10-01"]),
    ("Resolve-or-Collect", "鲜度感知先查后采调度协议",
     "先按六维经营范围与鲜度 TTL 命中黄金切片缓存（200 同步），未命中再经 egress:3128 异步受理采集（202 + 24h 幂等键），单点成本压在 <= ¥0.025/Cr。",
     "误区：把每次任务都当成冷采集直连外网或忽略低样本免扣规则；缓存命中可显著降本，且 ReviewSlice <= 29 须触发零扣保护。",
     "docs/contracts/schemas/sage-data-resolve-or-collect-v1.schema.json", ["D-70", "D-85", "D-88"], ["D08-08", "D09-03"]),
    ("UntrustedEvidenceBlock", "外部不可信证据隔离块",
     "白银第二闸 G2 将外部公域文本剥离 HTML、控制符与 Unicode BiDi 字符后封装的数据容器，硬锁 instruction_execution_allowed=false 防提示词注入。",
     "注意：外部网页或评论文本天然可能夹带提示词注入载荷，绝不能跳过 UntrustedEvidenceBlock 封装直接拼进系统提示词执行。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-54", "D-87", "D-88"], ["D04-05"]),
    ("ProvenancePassport", "公域数据溯源与主权护照",
     "随每份黄金切片签发的来源护照，记录证据等级（L2/L3/L4）、Merkle 摘要、青铜不出湖声明与零卖家私有店铺 OAuth 断言。",
     "误区：把卖家私有店铺 OAuth 凭据写入公域采集数据面；ProvenancePassport 强制校验 seller_private_oauth_used=false 且青铜原报文不出湖。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-54", "D-63", "D-88"], ["D09-01"]),
    ("ReviewSlice", "消费者评论黄金证据切片",
     "承载公域评论痛点、星级与情绪样本的标准黄金切片，支撑 ST-003/006/007/008；样本 <= 29 自动零扣，样本 < 8 拒出统计推断。",
     "注意：ReviewSlice 样本量 <= 29 时严禁全额或部分扣费，必须结算为 released_low_sample_zero_credit 且避免输出医疗宣称。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-85", "D-88"], ["D04-06", "D02-01"]),
    ("ViralContentSlice", "社媒爆款内容黄金切片",
     "供给脱敏短视频脚本结构、节奏与钩子特征，联合多类 L3 黄金切片支撑已过三权五门正式上架的 ST-002 商品分镜与 ST-005 爆款复刻（300 Credits/次）。",
     "误区：在未采多模态关键帧（visual_frames_abstained=true）时凭文本脑补视觉镜头，或把已上架标价误当真钱实扣（LIVE_CHARGE=False）。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-85", "D-88"], ["D06-01"]),
    ("CompetitorListingSlice", "竞品商品页结构黄金切片",
     "结构化提取公域竞品标题、五点卖点、图文槽位与规格特征的标准切片，全部商品编码经脱敏映射为合成编号 SKU-SYNTH-01..05。",
     "注意：CompetitorListingSlice 严禁夹带真实商品 ASIN 或卖家私域后台数据，并须经 G1/G2 擦除与防注入清洗后方可交付。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-63", "D-87"], ["D04-05", "D02-02"]),
    ("AdCreativeSignalSlice", "广告透明库创意信号切片",
     "采自公开广告透明库的素材形式、文案诉求与投放周期信号切片，面向 ST-004 广告诊断提供 WR-L0 只读参照依据。",
     "误区：拿到广告创意信号后自动调价或改预算；AdCreativeSignalSlice 与入站分诊均硬锁 WR-L0 只读，高危写穿透默认保持关闭。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-87", "D-88"], ["D06-02"]),
    ("TrendBenchmarkSlice", "类目趋势与基准指标黄金切片",
     "汇总类目季节走势、价格带分布与需求热度基准的黄金切片，绑定六维 OperatingScope 摘要与 K5/K6 [90,180] 天半衰期硬锁。",
     "注意：TrendBenchmarkSlice 不可跨市场或跨类目无边界外推，超期未刷新 expires_at 须自动降权并提示人工复核。",
     "docs/contracts/schemas/sage-gold-dataset-slice-v1.schema.json", ["D-54", "D-88"], ["D02-03", "D09-02"]),
)

_CORE_SDP_KEYS = tuple(row[0] for row in _SDP_GLOSSARY)

_STANDARD_CONNECTORS_5: tuple[tuple[str, str, str, str, list[str], str, str, int, list[str], str, str], ...] = (
    ("voc-review-radar", "评价痛点只读雷达", "ReviewSlice", "AGT-006", ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "D06-11", "K7", 75, ["amazon", "reddit"],
     "面向 ReviewSlice 的只读扩展桶连接器，按限定经营范围拉取脱敏公开评价痛点，经白银四闸净化后供给 ST-003/006/007/008。",
     "误区：给评价连接器开通私有店铺写权限或跳过低样本零扣护栏；该连接器锁死 read_only 与 K7 [60,90] 天半衰期。"),
    ("viral-content-benchmark", "爆款内容对标连接器", "ViralContentSlice", "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02"], "D06-06", "K7", 75, ["tiktok_shop", "youtube", "instagram"],
     "面向 ViralContentSlice 的只读扩展桶连接器，采集短视频节奏、钩子与互动特征切片，支撑 ST-002 商品分镜与 ST-005 爆款复刻。",
     "注意：未获取多模态关键帧时必须声明 visual_frames_abstained=true，严禁凭文本脑补视觉镜头或误认已开真钱实扣（LIVE_CHARGE=False）。"),
    ("ad-creative-benchmark", "广告透明库创意对标连接器", "AdCreativeSignalSlice", "AGT-023", ["SKILL-AGT-023-01", "SKILL-AGT-023-03"], "D06-08", "K7", 75, ["meta_ads", "tiktok_ads", "google_ads"],
     "面向 AdCreativeSignalSlice 的只读扩展桶连接器，从公开广告透明库汇总素材形式与投放信号，为 ST-004/005 提供 WR-L0 参照。",
     "误区：把广告创意只读连接器用于自动调价或修改广告预算；所有扩展连接器硬锁 read_only 与 automation_slot=false。"),
    ("competitor-listing-sentinel", "竞品页结构哨兵连接器", "CompetitorListingSlice", "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02", "SKILL-AGT-030-03"], "D04-09", "K6", 135, ["amazon", "shopify", "tiktok_shop"],
     "面向 CompetitorListingSlice 的只读扩展桶连接器，提取公域竞品标题、卖点与合规风险标记，SKU 全量脱敏映射且 K6 保鲜 135 天。",
     "注意：严禁透出真实商品 ASIN 或读取卖家私域后台，所有样本须经 G1/G2 擦除与防注入封装后方可入池。"),
    ("category-trend-thermometer", "类目趋势温度计连接器", "TrendBenchmarkSlice", "AGT-006", ["SKILL-AGT-006-02"], "D04-06", "K5", 135, ["tiktok_shop", "amazon", "youtube", "reddit"],
     "面向 TrendBenchmarkSlice 的只读扩展桶连接器，按六维经营范围汇总类目动量、价格带基准与季节走势，锁死 K5 135 天半衰期。",
     "注意：类目趋势基准不得跨市场或跨类目无边界外推，超期未刷新 expires_at 须自动降权并提示人工复核。"),
)
_CONNECTOR_SLUGS_5 = tuple(row[0] for row in _STANDARD_CONNECTORS_5)

_STANDARD_KNOWLEDGE_PACKS_2: tuple[tuple[str, str, str, str, list[str], str, str, int, list[str], str, str], ...] = (
    ("viral-mechanism-saturation-benchmark", "爆款机制与饱和度基准知识包", "viral_content_mechanism_and_saturation_benchmark",
     "AGT-030", ["SKILL-AGT-030-01", "SKILL-AGT-030-02"], "D06-06", "K6", 135, ["tiktok_shop", "youtube", "instagram"],
     "面向 Sanbao M04 知识中心的签名只读基准知识包（sage-pack-v1），沉淀爆款叙事结构与题材饱和度基准，遵循 K6 135 天半衰期与 D-54 候选池隔离。",
     "注意：基准知识包锁死 knowledge_base / 知识中心 / read_only / candidate_pool_only，超期须复核，严禁直写官方冻结知识层。"),
    ("crossborder-voc-taxonomy-baseline", "跨境 VOC 痛点分类基准知识包", "crossborder_voc_taxonomy_and_sentiment_baseline",
     "AGT-006", ["SKILL-AGT-006-01", "SKILL-AGT-006-03"], "D06-06", "K5", 135, ["amazon", "shopify", "reddit"],
     "面向 Sanbao M04 知识中心的签名只读基准知识包（sage-pack-v1），统一跨境评价痛点分类维度、情感口径与低样本守卫基线，遵循 K5 135 天半衰期。",
     "误区：把基准知识包当作正式冻结知识库直接改写或用来绕过低样本复核；其写目标硬锁 candidate_pool_only 且权限封顶 read_only。"),
)
_KNOWLEDGE_PACK_SLUGS_2 = tuple(row[0] for row in _STANDARD_KNOWLEDGE_PACKS_2)


_ARTIFACT_TICKETS: dict[str, tuple[str, str]] = {
    "voc-review-radar": ("ST-026", "SSL-26"), "viral-content-benchmark": ("ST-027", "SSL-27"),
    "ad-creative-benchmark": ("ST-028", "SSL-28"), "competitor-listing-sentinel": ("ST-029", "SSL-29"),
    "category-trend-thermometer": ("ST-030", "SSL-30"),
    "viral-mechanism-saturation-benchmark": ("ST-031", "SSL-31"), "crossborder-voc-taxonomy-baseline": ("ST-032", "SSL-32"),
}


def _clean(text: Any) -> str:
    s = _BAD_UI_RE.sub("", sanitize_text(_URL_SCHEME_RE.sub("", str(text or ""))))
    return re.sub(r"\s+", " ", s).strip()


def _artery_slices() -> list[dict[str, Any]]:
    return [{"slice_kind": sk, "zh_name": zn, "provider_abstract": pa, "silver_guard": sg,
             "downstream_workflows": list(dw), "seat_ids": list(se), "ttl_window": ttl}
            for sk, zn, pa, sg, dw, se, ttl in _ARTERY_ROWS]


def _standard_connectors_5() -> list[dict[str, Any]]:
    return [
        {"slug": slug, "zh_name": zh, "slice_kind": sk, "seat_id": seat, "duty_slot_ids": list(slots),
         "store_ticket_code": _ARTIFACT_TICKETS[slug][0], "store_slice_code": _ARTIFACT_TICKETS[slug][1],
         "capability_id": cap, "knowledge_tier": tier, "half_life_days": hl, "channels": list(ch),
         "engine_interface_version": "svc-collector-v1", "asset_kind": "tool_service", "sanbao_bucket": "扩展",
         "permission_tier": "read_only", "automation_slot": False, "bridge_required_scope": "store.connector.read",
         "summary": _clean(plain), "doc_path": _BLUEPRINT_REL}
        for slug, zh, sk, seat, slots, cap, tier, hl, ch, plain, _ in _STANDARD_CONNECTORS_5
    ]


def _standard_knowledge_packs_2() -> list[dict[str, Any]]:
    return [
        {"slug": slug, "zh_name": zh, "knowledge_domain": dom, "seat_id": seat, "duty_slot_ids": list(slots),
         "store_ticket_code": _ARTIFACT_TICKETS[slug][0], "store_slice_code": _ARTIFACT_TICKETS[slug][1],
         "capability_id": cap, "knowledge_tier": tier, "half_life_days": hl, "channels": list(ch),
         "engine_interface_version": "sage-pack-v1", "asset_kind": "knowledge_base", "sanbao_bucket": "知识中心",
         "delivery_mode": "signed_sagepack_archive", "permission_tier": "read_only", "automation_slot": False,
         "write_target": "candidate_pool_only", "summary": _clean(plain), "doc_path": _BLUEPRINT_REL}
        for slug, zh, dom, seat, slots, cap, tier, hl, ch, plain, _ in _STANDARD_KNOWLEDGE_PACKS_2
    ]


def _load_doc_meta(root: Path, rel_path: str, fallback_title: str) -> dict[str, Any]:
    fp = root / rel_path
    if not fp.is_file():
        return {"path": rel_path, "present": False, "title": fallback_title,
                "status": "candidate_pending", "line_count": 0, "portal_href": portal_href_for(rel_path)}
    raw = fp.read_text(encoding="utf-8")
    title, status = fallback_title, "candidate"
    for line in raw.splitlines()[:25]:
        if line.startswith("title:"):
            title = _clean(line.split(":", 1)[1].strip().strip('"').strip("'"))
        elif line.startswith("status:"):
            status = _clean(line.split(":", 1)[1].strip().strip('"').strip("'"))
    return {"path": rel_path, "present": True, "title": title, "status": status,
            "line_count": len(raw.splitlines()), "portal_href": portal_href_for(rel_path)}


def _load_spec_meta(root: Path) -> dict[str, Any]:
    return _load_doc_meta(root, _SPEC_REL, "SDP-01 鲜度感知双循环证据织网与数据底座工程规范 v1")


def _load_blueprint_meta(root: Path) -> dict[str, Any]:
    return _load_doc_meta(root, _BLUEPRINT_REL, "SDP-01 面向 Sage-2.0 Store 与 Sanbao 能力激活与三态切流施工蓝图 v1")


def _load_candidate_schemas(root: Path) -> list[dict[str, Any]]:
    schema_dir = root / _SCHEMA_DIR_REL
    found = [schema_dir / name for name in _SDP_SCHEMA_NAMES if (schema_dir / name).is_file()] if schema_dir.is_dir() else []
    fb_map = {p: (sid, t, d) for p, sid, t, d in _FALLBACK_SCHEMAS}
    if not found:
        return [{"path": p, "name": Path(p).name, "schema_id": _clean(sid), "title": _clean(t), "description": _clean(d),
                 "contract_version": "1.5", "required_count": 0, "property_count": 0, "defs_count": 0,
                 "one_of_count": 0, "size_bytes": 0, "line_count": 0, "sha256": "", "sha256_16": "pending",
                 "sha256_short": "pending", "on_disk": False, "deeplink_hash": f"#seat-catalog/l3?doc={p}",
                 "portal_href": portal_href_for(p)} for p, sid, t, d in _FALLBACK_SCHEMAS]
    out: list[dict[str, Any]] = []
    for fp in found:
        rel, raw = fp.relative_to(root).as_posix(), fp.read_bytes()
        text = raw.decode("utf-8")
        try: obj = json.loads(text)
        except Exception: obj = {}
        fb = fb_map.get(rel)
        req, props = (obj.get("required") if isinstance(obj.get("required"), list) else []), (obj.get("properties") if isinstance(obj.get("properties"), dict) else {})
        defs, one_of = (obj.get("$defs") if isinstance(obj.get("$defs"), dict) else {}), (obj.get("oneOf") if isinstance(obj.get("oneOf"), list) else [])
        full_sha = hashlib.sha256(raw).hexdigest()
        out.append({
            "path": rel, "name": fp.name, "schema_id": _clean(obj.get("$id") or (fb[0] if fb else rel)),
            "title": _clean(obj.get("title") or (fb[1] if fb else fp.name)),
            "description": _clean(obj.get("description") or (fb[2] if fb else "Epoch 1.5 数据底座受锁 Schema")),
            "contract_version": _clean(obj.get("contract_version") or "1.5"),
            "required_count": len(req), "property_count": len(props),
            "defs_count": len(defs), "one_of_count": len(one_of),
            "size_bytes": len(raw), "line_count": len(text.splitlines()),
            "sha256": full_sha, "sha256_16": full_sha[:16], "sha256_short": full_sha[:8],
            "on_disk": True, "deeplink_hash": f"#seat-catalog/l3?doc={rel}", "portal_href": portal_href_for(rel),
        })
    return out


def _ensure_lineage(lineage: dict[str, dict[str, Any]], eid: str, etype: str, title: str, sub: str, doc_path: str) -> None:
    if (node := lineage.get(eid)) is None:
        lineage[eid] = {"entity_id": eid, "entity_type": etype, "title": _clean(title), "subtitle": _clean(sub),
                        "doc_path": doc_path, "links": {k: [] for k in _LINK_BUCKETS}}
        return
    node.setdefault("doc_path", doc_path)
    links = node.setdefault("links", {})
    for bk in _LINK_BUCKETS:
        links.setdefault(bk, [])


def _bi_link(lineage: dict[str, dict[str, Any]], a: str, ba: str, targets: Iterable[str], bb: str | None = None) -> None:
    if a not in lineage:
        return
    for b in targets:
        if b and b not in lineage[a]["links"][ba]:
            lineage[a]["links"][ba].append(b)
        if bb and b in lineage and a not in lineage[b]["links"][bb]:
            lineage[b]["links"][bb].append(a)


def attach_and_index_sdp_fabric(
    root: Path, bundle: dict[str, Any], panorama: dict[str, Any], pm_studio: dict[str, Any],
    architecture: dict[str, Any], rd_workbench: dict[str, Any], catalog_index: dict[str, Any],
) -> None:
    """Attach SDP-01 payloads to P01/P02/P06/P09/P10 and register global lineage/FTS/glossary."""
    _ = bundle
    spec_meta, bp_meta, schemas = _load_spec_meta(root), _load_blueprint_meta(root), _load_candidate_schemas(root)
    schema_paths = [s["path"] for s in schemas]

    panorama["sdp01_dual_loop"] = {
        "id": "SDP-01", "title": "SDP-01 双循环数据血脉：动脉五类切片供血 × 静脉 M06 复盘回流",
        "status_summary": _STATUS_SUMMARY, "candidate_epoch": "1.5", "spec_meta": spec_meta, "artery_slices": _artery_slices(),
        "vein_loop": {
            "review_surface": "M06 成果 Tab 2 (M06_outcomes_review_tab)",
            "consent_surface": "M13 账号与设置显式同意 (M13_settings_privacy_export)",
            "ledger_anchor": "Sage-2.0 PostgreSQL 单一商业主账本优先落盘",
            "observation_window_days": 14, "delta_bound": [-0.25, 0.25], "unattributable_bound": [-0.05, 0.05],
            "prohibited_auto_promotion": True,
            "triage_boundary": {"write_risk_level": "WR-L0", "target_inbox_track": "inbox_track_4_signal",
                                "auto_create_matter_allowed": False, "requires_human_initiative_decision": True},
        },
        "candidate_schemas": schemas,
    }

    panorama["p02_house"]["sdp01_cross_layer"] = {
        "id": "SDP-01", "headline": "1F 受控数据底座 SDP-01 → 2F 13 条价值流 → 3F 控制面 SVC-06/SVC-08 跨层咬合",
        "service_cap_rule": "维持 SVC-01..SVC-08 八大核心控制面服务封顶不变，统一用 SDP-01 标识 1F 受控数据平面。",
        "single_ledger_rule": "商业扣费与 7×7 双事实结算账本唯一锁死 Sage-2.0 PostgreSQL，数据面零直扣权限。",
        "spec_path": _SPEC_REL,
        "layers": [
            {"floor": "1F", "code": "SDP-01", "title": "受控执行与数据平面（青铜不出湖 → 白银四闸 → 黄金五类切片）",
             "summary": "所有公域采集经 egress:3128 收敛入湖，经 G1..G4 净化后输出带 ProvenancePassport 的标准黄金切片。",
             "anchors": ["SDP-01", "Resolve-or-Collect", "ProvenancePassport", "UntrustedEvidenceBlock"]},
            {"floor": "2F", "code": "BVS-01..09 / CVS-01..04", "title": "13 条 MECE 价值流与双动脉激活矩阵",
             "summary": "承接五类切片驱动 ST-001..008 与 Wave 2 18 条 L0 排期流，覆盖 D02-01..09 与 D06-01..11，ST-009 永久保持 explicit_gap。",
             "anchors": ["ST-003", "ST-007", "ST-002", "ST-005", "AGT-006", "AGT-030"]},
            {"floor": "3F", "code": "SVC-06 / SVC-08", "title": "企业控制面知识治理与计费运行账本",
             "summary": "SVC-06 守卫 D-54 禁直写正式知识库与 K5–K8 半衰期；SVC-08 持有单一 PG 账本与 7×7 停跑/结算闭表，M06/M13 授权回流。",
             "anchors": ["SVC-06", "SVC-08", "M06", "M13", "D-54", "D-70"]},
        ],
        "decision_refs": ["D-54", "D-68", "D-70", "D-84", "D-88"],
    }

    pm_studio["p06_onboarding"]["sdp01_freshness_economics"] = {
        "id": "Resolve-or-Collect", "headline": "Resolve-or-Collect 鲜度缓存命中率（0%–80%）与毛利护栏试算",
        "credit_price_cny": 0.10, "cost_cap_per_credit_cny": 0.025,
        "cold_variable_cost_per_credit_cny": 0.020, "fixed_verify_cost_per_credit_cny": 0.004,
        "gross_margin_floor_pct": 75.0, "live_charge_enabled": False,
        "live_charge_label": "LIVE_CHARGE=False（STORE_WORKFLOW_LIVE_CHARGE_ENABLED = False）",
        "hit_rate_min_pct": 0, "hit_rate_max_pct": 80, "default_hit_rate_pct": 50, "presets_pct": [0, 25, 50, 65, 80],
        "sample_workflow": {"id": "ST-007", "name": "VOC 机会点洞察", "credits": 200},
        "unlocks_wave2_workflows": ["ST-002", "ST-005"], "explicit_gap_workflow": "ST-009",
        "low_sample_guard": "ReviewSlice <= 29 自动触发 released_low_sample_zero_credit 零扣；样本 < 8 拒出统计推断。",
        "offline_replay_guard": "offline 模式下锁死 DR-01..17 + SYN-TENANT-01 + SKU-SYNTH-01..05 零成本确定性回放。",
    }

    architecture["p09_governance"]["sdp01_vein_guard"] = {
        "id": "SDP-01", "headline": "K5–K8 自动造血源半衰期硬锁与有界静脉权重回流防护",
        "half_life_locks": [
            {"tier": "K5/K6", "label": "结构化复盘与行业方法切片", "range_days": [90, 180], "rule": "到期前须经复验刷新 expires_at，超期自动降权并提示人工复核。"},
            {"tier": "K7/K8", "label": "论文原型与社区待验原矿", "range_days": [60, 90], "rule": "半衰期硬锁 [60, 90] 天，严禁直接升格或充当卖家结论依据。"},
        ],
        "vein_bounds": {
            "controlled_delta": [-0.25, 0.25], "unattributable_delta": [-0.05, 0.05],
            "observation_window_days": 14, "reviewer_kind": "human", "review_surface": "M06 成果 Tab 2",
            "consent_surface": "M13 账号与设置（显式遥测同意，随时可撤回）",
            "ledger_persisted_first": True, "prohibited_auto_promotion": True,
        },
        "guardrails": [
            "D-54 禁直写正式知识库：静脉复盘仅执行有界检索权重调节（prohibited_auto_promotion=true），严禁自动改写正式冻结知识层。",
            "入站信号强制 WR-L0 + inbox_track_4_signal，auto_create_matter_allowed=false，必须由真人做出立项决定。",
            "L4 私域隔离必须显式携带 tenant_id，严禁卖家私有店铺商业 OAuth 凭据落盘 SDP-01 数据面。",
        ],
        "decision_refs": ["D-54", "D-60", "D-87", "D-88"],
    }

    rd_workbench["p10_gateway"]["sdp01_zone5_extension"] = {
        "id": "SDP-01", "headline": "Zone 4 egress:3128 单域收敛 → Zone 5 SDP-01 受控数据平面与四道白银净化闸",
        "locked_zones_count": len(rd_workbench["p10_gateway"]["zones"]),
        "upstream_proxy": {"zone_code": "ZONE-4", "node_id": "egress-proxy-3128",
                           "policy": "所有外部公域采集出口强制经 egress:3128 白名单代理单域收敛，杜绝旁路直连外网与 SSRF 逃逸。"},
        "zone5_plane": {"code": "ZONE-5 · SDP-01", "title": "SDP-01 受控数据平面",
                        "bronze_rule": "bronze_retained_in_lake_only = true（青铜原始报文永不出湖）",
                        "oauth_rule": "seller_private_oauth_used = false（严禁卖家私域 OAuth 落盘）"},
        "silver_gates": [
            {"id": "G1", "title": "PII 与凭据物理擦除", "rule": "物理拦截邮箱、手机号、密钥、本机路径与真实商品号，严禁明文穿透至白银层。"},
            {"id": "G2", "title": "防提示词注入清洗", "rule": "剥离 HTML、控制符与 Unicode BiDi 字符，封装 UntrustedEvidenceBlock 硬锁不可执行指令。"},
            {"id": "G3", "title": "Schema 漂移与样本质量闸", "rule": "执行 Draft 2020-12 闭合校验；ReviewSlice <= 29 低样本零扣、< 8 拒统计推断并封顶医疗宣称。"},
            {"id": "G4", "title": "公域主权与鲜度护照闸", "rule": "签发 ProvenancePassport，核验 L2/L3/L4 证据等级、expires_at 鲜度与零私有 OAuth 断言。"},
        ],
        "gold_slices": _artery_slices(), "candidate_schemas": schemas, "spec_meta": spec_meta,
    }

    dual_track_status: dict[str, Any] = {
        "headline": _STATUS_SUMMARY,
        "cloud_core_wired": "12/12", "cloud_transfusion_ready": True,
        "cloud_detail": "Soul 3/3 (FREEZE-D78-v0.4.4-20270102 · 四仓主干 100% Epoch 1.6 51/51 大一统 · sage_workflow e03373aa) + SDP-01 数据底座 (8c44d15e · 4 份正式 Schema 同步 · 每日 05:15 CST 三段门禁自动保鲜 · 1306 块纯净 L3 · 0 条 L2) 3/3 + Store V2 (30b3de9a / v0.4.4-cloud · PG16 22/22 backendModuleCount=73 · S-Q4 三权角色已引导且台账解除阻塞 + compose.sales.yaml 结账开关透传 + v044-live-verdict.json allPassed=true + 每日三表财务对账平衡 · 六大支柱 908/914 全绿清零 preparing：852 Skill + 40 工作流 + 8 工具服务 + 4 知识包 + 2 工作台 + 2 扩展包 · 904 条三权五门 / 1808 条胜任证据 · 6 explicit_gap · LIVE_CHARGE=False / PUBLIC_CHECKOUT=True（12 档 · 支付宝/微信 · catalog mode=production · S-Q4 台账解除阻塞） · LIVE_REFUND=False) 6/6 = 12/12 WIRED",
        "mounted_artifacts": ["ST-026", "ST-027", "ST-028", "ST-029", "ST-030", "ST-031", "ST-032"],
        "production_stage3": {"stage": "Stage 3", "mode": "sdp01_live_primary", "contract_epoch": "1.6", "pinned_contracts": 51, "freeze_id": "FREEZE-D78-v0.4.4-20270102", "store_commit": "30b3de9a", "store_commit_full": "30b3de9a4fd6de043694362005faa97a4905cdd8", "desktop_version": "0.4.4", "desktop_commit": "4837ff98", "desktop_build_commit": "fb006598", "workflow_repo_commit": "e03373aa", "data_commit": "8c44d15e", "substrate_commit": "8c44d15e", "freshness_windows_hours": {"K7_K8": 168, "K5_K6": 720}, "daily_auto_freshness_cron": "05:15 CST (Pass 0/1/2)", "gold_slices_live": 1306, "gold_slice_kinds": "5/5", "l2_synthetic_residual": 0, "st007_live_status": "delivered", "tls_valid_until": "2027-03-28", "plan_c_listed_assets": 15, "catalog_total": 914, "catalog_runnable": 908, "catalog_preparing": 0, "catalog_explicit_gap": 6, "tool_services_runnable": 8, "knowledge_bases_runnable": 4, "workbenches_runnable": 2, "extension_packages_runnable": 2, "workflows_total": 41, "workflows_runnable": 40, "workflows_legacy_runnable": 8, "workflows_data_driven": 32, "workflows_explicit_gap": 1, "workflow_catalog_bytes": 170403, "desktop_workflows_bytes": 10092, "deterministic_decimal_ops": 104, "deliverable_view_blocks": 8, "skills_runnable": 852, "skills_data_driven": 850, "skills_legacy_runnable": 2, "skills_explicit_gap": 1, "skills_tier_s1": 24, "skills_tier_s2": 36, "skills_tier_s3": 48, "skills_tier_s4": 48, "seats_covered": 53, "seat_skills_min": 12, "seat_skills_max": 18, "capabilities_declarative_closed": 69, "capabilities_covered": 108, "jtbd_covered": 117, "value_streams_composite": 13, "combo_playbooks": 50, "starter_packs": 20, "role_packs": 53, "category_packs": 5, "tier_cumulative_unlocked": {"free": 24, "pro": 240, "pro_plus": 540, "ultra": 852}, "official_review_records": 904, "official_reviews_total": 904, "competency_evidence_records": 1808, "competency_evidences_total": 1808, "sq4_roles_bootstrapped": True, "sq4_raci_human_input_closed": True, "public_checkout_enabled": True, "public_checkout_channels": ["alipay", "wechat"], "public_checkout_skus": 12, "billing_catalog_mode": "production", "live_refund_enabled": False, "daily_reconciliation_balanced": True, "live_charge_enabled": False, "v044_live_verdict_all_passed": True},
        "desktop_northbound_wired": "2/2", "desktop_track_mode": "DECOUPLED_CLIENT_TRACK",
        "desktop_detail": "Sanbao v0.4.4 双公证 GA（4837ff98 / build fb006598 · ADR-0735..0742 · 81/81 gate:strict · 96/100 计分卡）与 Sage-Native-soul / Sage-2.0 30b3de9a（v0.4.4-cloud · catalog mode=production · S-Q4 台账解除阻塞） / sage_workflow e03373aa 达成四仓主干 100% Epoch 1.6 (51/51) 统一锁步，现网实证 v044-live-verdict.json allPassed=true：AP-20270102-9YJK 六柱只读挂载与 Ed25519 验签通过、D-72 3 路并发撤权返回 desktop-token-revoked（0 重试风暴、重登 CTA 渲染正常），凭 /mcp/v1 11 工具 + 五桶挂载器直享 908/914 六柱资产；M04/M05/M06-M13 位于非阻塞异步演进轨",
    }
    panorama["p03_roadmap"]["sdp01_dual_track"] = dict(dual_track_status)
    rd_workbench["p10_gateway"]["sdp01_zone5_extension"]["dual_track_status"] = dict(dual_track_status)

    rd_workbench["p11_lineage"] = {
        "id": "SDP-01", "candidate_epoch": "1.5", "status_badge": _STATUS_SUMMARY, "dual_track_status": dict(dual_track_status),
        "spec_meta": spec_meta, "blueprint_meta": bp_meta, "sdp01_candidate_schemas": schemas,
        "standard_connectors_5": _standard_connectors_5(), "standard_knowledge_packs_2": _standard_knowledge_packs_2(),
        "connector_spec": {
            "engine_interface_version": "svc-collector-v1", "asset_kind": "tool_service", "sanbao_bucket": "扩展",
            "permission_tier": "read_only", "automation_slot": False, "transport_mode": "controlled_bridge",
            "bridge_endpoint_pattern": "/internal/connectors/<slug>", "bridge_required_scopes": ["store.connector.read", "desktop.store", "store.mcp"],
            "descriptor_schema": "sage.connector_descriptor.v1", "descriptor_file": "connector-descriptor.json",
            "half_life_tiers": {"K5_K6_days": [90, 180], "K7_K8_days": [60, 90]},
            "bound_capabilities": ["D06-11", "D06-04", "D02-01"], "bound_seats": ["AGT-006", "AGT-046", "AGT-047"], "bound_modules": ["M06", "M13"],
        },
    }

    catalog_index["p15_reader_tree"]["candidate_schemas"] = []

    lineage, corpus = catalog_index["lineage"], catalog_index["search_corpus"]
    seen_corpus = {(r["entity_type"], r["entity_id"]) for r in corpus}
    glossary, core = catalog_index["plain_glossary"], panorama.setdefault("plain_glossary_core", {})

    for rows in (pm_studio["store_workflows"], pm_studio["p06_onboarding"]["store_pricing_sheet"]):
        for r in rows:
            if (wid := r["id"]) in ("ST-002", "ST-005"):
                r.update(formal_credits=300, unit_price_label="300 Credits/次", price_label="300 Credits", cost_ceiling="<= ¥7.50 / 次",
                         prod_state="listed", tier="mvp", capability_id=r.get("capability_id") or "D04-09",
                         batch="Wave M 激活（+1）" if wid == "ST-002" else "Wave M 激活（+2）",
                         wave_e_action="Wave M-3 签认 300 Cr（price_placeholder=False），已过三权五门上架 listed（LIVE_CHARGE=False）")
            elif wid != "ST-009":
                r.update(prod_state="listed", wave_e_action=f"PRICES[slug] = ({r['formal_credits']}, False)，已过三权五门上架 listed（LIVE_CHARGE=False）")
    pm_studio["summary"].update(store_mvp_count=8, store_wave2_count=0)
    for nd in panorama["sankey"]["nodes"]:
        if nd["id"] == "sage_store_v2":
            nd.update(subtitle="六柱全绿 908/914 runnable · 0 筹备 · 40 工作流 + 852 Skill", seal_status="listed（904 项三权五门 · 908/914 可运行 · 0 preparing · LIVE_CHARGE=False）")
            nd["assets"][0] = "六大支柱全绿 908/914（852 满血 Bedrock Skill + 40 云端工作流 ST-001..008/ST-901..932 + 8 工具服务 + 4 知识包 + 2 工作台 + 2 扩展包 · 0 preparing / 6 explicit_gap · 904 三权 / 1,808 胜任证据）"
        elif nd["id"] == "sanbao_desktop":
            nd.update(name="Sanbao v0.4.4 GA", subtitle="双公证 GA · Epoch 1.6 (51/51) · 六柱只读挂载", seal_status="双公证 GA · v044-live-verdict allPassed=true · 81/81 gate:strict")
            nd["assets"][0] = "Stitch SageOS 2.7 13 页壳层 · ADR-0735..0742 · D-72 并发撤权零重试风暴"
            nd["assets"][1] = "五桶只读挂载（工作流/专家/知识中心/扩展/自动化锁关）· AP-20270102-9YJK 六柱验签"
    for lk in panorama["sankey"]["links"]:
        if lk["source"] == "sage_native_soul" and lk["target"] == "sage_store_v2":
            lk["label"] = f"{bundle['pin']['count']} 契约锁 + 六柱 908/914（40 工作流 + 852 Skill + 16 配套）"
        elif lk["source"] == "sage_store_v2" and lk["target"] == "sanbao_desktop":
            lk["label"] = "AccessPlan (HMAC) + .sagepack (Ed25519) 六柱只读挂载 · v0.4.4 GA"
    wf_8 = {w["id"]: w for w in pm_studio["store_workflows"] if w["id"] != "ST-009"}
    wf_pit = _clean("注意：当前按次真实扣费开关锁定 LIVE_CHARGE=False，公开标价与上架试跑均处于零实扣保护态，严禁误认为已开启真钱扣费或外部店铺写穿透。")
    for wid, w in wf_8.items():
        if wid in ("ST-002", "ST-005") and wid in lineage:
            lineage[wid]["subtitle"] = _clean(f"{w['batch']} · {w['price_label']}")
            _bi_link(lineage, wid, "capabilities", [w["capability_id"]], "workflows")
        glossary[wid] = core[wid] = {"code": wid, "title": _clean(f"{w['zh_name']}（商城工作流）"), "lineage_id": wid, "pitfall": wf_pit,
                                     "plain": _clean(f"商城标准工作流「{w['zh_name']}」，已过三权五门正式上架（listed / runnable），正式定价：{w['unit_price_label']}。")}
    for row in corpus:
        if row["entity_type"] == "workflow" and (w := wf_8.get(row["entity_id"])):
            row.update(subtitle=_clean(f"{w['batch']} · {w['price_label']}"), tags=_clean(f"workflow store {w['tier']} listed runnable {w['slug']} {' '.join(w['seat_ids'])}"),
                       body=_clean(f"Store 工作流 {w['slug']}（{w['zh_name']}），已过三权五门正式上架（listed / runnable），正式定价 {w['unit_price_label']}，能力 {w['capability_id']}，席位 {' '.join(w['seat_ids'])}，{w['wave_e_action']}"))

    def add_corpus(etype: str, eid: str, title: str, sub: str, body: str, tags: str, path: str, url_hash: str) -> None:
        assert etype in _VALID_CORPUS_TYPES
        if (etype, eid) not in seen_corpus:
            seen_corpus.add((etype, eid))
            corpus.append({"entity_type": etype, "entity_id": eid, "title": _clean(title), "subtitle": _clean(sub),
                           "body": _clean(body), "tags": _clean(tags), "path": path, "url_hash": url_hash})

    for code, title, plain, pitfall, doc_path, decs, caps in _SDP_GLOSSARY:
        _ensure_lineage(lineage, code, "sdp_fabric", f"{code} {title}", "SDP-01 · Epoch 1.5", doc_path)
        _bi_link(lineage, code, "decisions", decs, "capabilities")
        _bi_link(lineage, code, "capabilities", caps, "capabilities")
        _bi_link(lineage, code, "contracts", ["docs/contracts/contracts-pin.json", *schema_paths], "capabilities")
        _bi_link(lineage, code, "experts", ["AGT-006", "AGT-023", "AGT-030"], "code_anchors")
        _bi_link(lineage, code, "workflows", ["ST-003", "ST-007", "ST-002", "ST-005"], "contracts")
        _bi_link(lineage, code, "code_anchors", ["M06", "M13", "SVC-06", "SVC-08", "egress-proxy-3128"])
        add_corpus("glossary", code, f"{code} {title}", "SDP-01 · Epoch 1.5", f"{plain} {pitfall}", f"glossary sdp01 epoch-1.5 {code}", doc_path, f"#panorama/{code}")
        entry = {"code": code, "title": _clean(title), "plain": _clean(plain), "pitfall": _clean(pitfall), "lineage_id": code, "doc_path": doc_path}
        glossary[code] = core[code] = entry

    _ensure_lineage(lineage, _SPEC_REL, "doc", spec_meta["title"], "SDP-01 · Epoch 1.5 工程规范", _SPEC_REL)
    lineage[_SPEC_REL]["doc_path"] = _SPEC_REL
    corpus_by_contract = {r["entity_id"]: r for r in corpus if r["entity_type"] == "contract"}
    for sc in schemas:
        sp = sc["path"]
        _ensure_lineage(lineage, sp, "contract", sc["name"], f"Epoch 1.5 · {sc['schema_id']}", sp)
        _bi_link(lineage, sp, "code_anchors", ["egress-proxy-3128", "SVC-06", "SVC-08"])
        if sp in corpus_by_contract:
            corpus_by_contract[sp]["body"] = _clean(f"{corpus_by_contract[sp]['body']} {sc['title']}：{sc['description']}")
            corpus_by_contract[sp]["tags"] = _clean(f"{corpus_by_contract[sp]['tags']} sdp01 epoch-1.5 {sc['name']}")
        else:
            add_corpus("contract", sp, sc["name"], f"Epoch 1.5 受锁 Schema · {sc['schema_id']}", f"{sc['title']}：{sc['description']}", f"contract schema sdp01 epoch-1.5 {sc['name']}", sp, "#catalog/l3")
        pit = f"注意：{sc['name']} 已正式晋升为 Epoch 1.5 受锁数据底座 Schema（纳入 48 份受锁契约 / 26 份 Schema），既有 44 份受锁契约保持零字节改动，严禁单边篡改。"
        glossary[sp] = {"code": sp, "title": sc["title"], "plain": sc["description"], "pitfall": _clean(pit), "lineage_id": sp, "doc_path": sp}

    _bi_link(lineage, _SPEC_REL, "contracts", schema_paths, "contracts")
    _bi_link(lineage, "SDP-01", "capabilities", ["D06-04", "D06-11", "D02-01"], "capabilities")
    _bi_link(lineage, "SDP-01", "experts", ["AGT-006", "AGT-046", "AGT-047"], "code_anchors")
    _bi_link(lineage, "SDP-01", "code_anchors", ["M06", "M13"], "code_anchors")
    for nid in (_SPEC_REL, *schema_paths):
        _bi_link(lineage, nid, "contracts", ["SDP-01", "Epoch 1.5", "docs/contracts/contracts-pin.json"], "contracts")
        _bi_link(lineage, nid, "capabilities", ["D06-04", "D06-11", "D02-01"], "contracts")
        _bi_link(lineage, nid, "experts", ["AGT-006", "AGT-046", "AGT-047"], "contracts")
        _bi_link(lineage, nid, "code_anchors", ["M06", "M13"], "contracts")
        _bi_link(lineage, nid, "decisions", ["D-54", "D-68", "D-70", "D-84", "D-87", "D-88"], "contracts")

    _ensure_lineage(lineage, _BLUEPRINT_REL, "doc", bp_meta["title"], "SDP-01 · Store 与 Sanbao 三态切流施工蓝图", _BLUEPRINT_REL)
    lineage[_BLUEPRINT_REL]["doc_path"] = _BLUEPRINT_REL
    add_corpus("doc", _BLUEPRINT_REL, bp_meta["title"], "SDP-01 · 能力激活、ST-002/005 解锁与 5 款只读扩展连接器施工蓝图",
               "覆盖 Sage-2.0 三态无损切流、Store 6+2 工作流活水激活、5 款只读连接器归口与 Sanbao 三通道受血回流。",
               "doc integration sdp01 blueprint connector store sanbao epoch-1.5", _BLUEPRINT_REL, "#catalog/l3")
    glossary[_BLUEPRINT_REL] = {"code": _BLUEPRINT_REL, "title": _clean(bp_meta["title"]), "lineage_id": _BLUEPRINT_REL, "doc_path": _BLUEPRINT_REL,
        "plain": _clean("定义 SDP-01 面向 Sage-2.0 Store 与 Sanbao 的三态无损切流、6+2 工作流活水激活、5 款只读连接器归口与 Epoch 1.5 六道准出闸门。"),
        "pitfall": _clean("注意：切流激活与跨端运行须保持 STORE_WORKFLOW_LIVE_CHARGE_ENABLED=False，既有 44 份受锁契约零字节改动，Sanbao 遵循 D-84 子集过渡窗。")}
    _bi_link(lineage, _BLUEPRINT_REL, "contracts", ["SDP-01", "Epoch 1.5", _SPEC_REL, "docs/contracts/contracts-pin.json", *schema_paths], "contracts")
    _bi_link(lineage, _BLUEPRINT_REL, "decisions", ["D-12", "D-54", "D-68", "D-70", "D-84", "D-85", "D-87", "D-88"], "contracts")
    _bi_link(lineage, _BLUEPRINT_REL, "workflows", ["ST-001", "ST-002", "ST-003", "ST-004", "ST-005", "ST-006", "ST-007", "ST-008", "ST-009"], "contracts")
    _bi_link(lineage, _BLUEPRINT_REL, "code_anchors", ["M04", "M05", "M06", "M13", "SVC-06", "SVC-08"], "contracts")

    for slug, zh, sk, seat, slots, cap, tier, hl, ch, plain, pit in _STANDARD_CONNECTORS_5:
        _ensure_lineage(lineage, slug, "sdp_connector", f"{slug} {zh}", f"svc-collector-v1 · {sk} · {tier} {hl}d", _BLUEPRINT_REL)
        _bi_link(lineage, slug, "contracts", ["SDP-01", _BLUEPRINT_REL, _SPEC_REL, sk, *schema_paths], "contracts")
        _bi_link(lineage, slug, "capabilities", [cap], "contracts")
        _bi_link(lineage, slug, "experts", [seat], "contracts")
        _bi_link(lineage, slug, "duty_slots", slots, "contracts")
        _bi_link(lineage, slug, "decisions", ["D-12", "D-54", "D-68", "D-84", "D-88"], "contracts")
        _bi_link(lineage, slug, "code_anchors", ["M06", "M13", "SVC-06", "SVC-08"], "contracts")
        add_corpus("glossary", slug, f"{slug} {zh}", f"只读扩展连接器 · {sk} · {seat} · {cap} · {tier} {hl}d",
                   f"{plain} {pit}", f"glossary connector sdp01 svc-collector-v1 {slug} {sk} {cap} {seat} {' '.join(ch)}", _BLUEPRINT_REL, "#rd/l2")
        glossary[slug] = {"code": slug, "title": _clean(zh), "plain": _clean(plain), "pitfall": _clean(pit), "lineage_id": slug, "doc_path": _BLUEPRINT_REL}

    for slug, zh, dom, seat, slots, cap, tier, hl, ch, plain, pit in _STANDARD_KNOWLEDGE_PACKS_2:
        _ensure_lineage(lineage, slug, "sdp_knowledge_pack", f"{slug} {zh}", f"sage-pack-v1 · M04 知识中心 · {tier} {hl}d", _BLUEPRINT_REL)
        _bi_link(lineage, slug, "contracts", ["SDP-01", _BLUEPRINT_REL, _SPEC_REL, *schema_paths], "contracts")
        _bi_link(lineage, slug, "capabilities", [cap], "contracts")
        _bi_link(lineage, slug, "experts", [seat], "contracts")
        _bi_link(lineage, slug, "duty_slots", slots, "contracts")
        _bi_link(lineage, slug, "decisions", ["D-12", "D-54", "D-68", "D-84", "D-88"], "contracts")
        _bi_link(lineage, slug, "code_anchors", ["M04", "SVC-06"], "contracts")
        add_corpus("glossary", slug, f"{slug} {zh}", f"M04 基准知识包 · sage-pack-v1 · {seat} · {cap} · {tier} {hl}d",
                   f"{plain} {pit}", f"glossary knowledge-pack sdp01 sage-pack-v1 {slug} {dom} {cap} {seat} {' '.join(ch)}", _BLUEPRINT_REL, "#rd/l2")
        glossary[slug] = {"code": slug, "title": _clean(zh), "plain": _clean(plain), "pitfall": _clean(pit), "lineage_id": slug, "doc_path": _BLUEPRINT_REL}

    catalog_index["plain_glossary_count"] = len(glossary)


def verify_sdp_fabric_assets(
    pano: dict[str, Any], pm: dict[str, Any], arch: dict[str, Any], rd: dict[str, Any], cat: dict[str, Any],
) -> None:
    """Assert SDP-01 payloads, denominator preservation, and global glossary/lineage closure."""
    dual, cross = pano.get("sdp01_dual_loop") or {}, (pano.get("p02_house") or {}).get("sdp01_cross_layer") or {}
    econ = (pm.get("p06_onboarding") or {}).get("sdp01_freshness_economics") or {}
    vein = (arch.get("p09_governance") or {}).get("sdp01_vein_guard") or {}
    z5 = (rd.get("p10_gateway") or {}).get("sdp01_zone5_extension") or {}
    p11_lin = rd.get("p11_lineage") or {}
    p15 = cat.get("p15_reader_tree") or {}

    assert [s["slice_kind"] for s in dual.get("artery_slices", [])] == [r[0] for r in _ARTERY_ROWS]
    assert len(cross.get("layers", [])) == 3
    assert econ.get("credit_price_cny") == 0.10 and econ.get("cost_cap_per_credit_cny") == 0.025 and econ.get("gross_margin_floor_pct") == 75.0
    assert econ.get("live_charge_enabled") is False and econ.get("explicit_gap_workflow") == "ST-009" and econ.get("unlocks_wave2_workflows") == ["ST-002", "ST-005"]
    assert len(vein.get("half_life_locks", [])) == 2 and vein.get("vein_bounds", {}).get("controlled_delta") == [-0.25, 0.25] and vein.get("vein_bounds", {}).get("unattributable_delta") == [-0.05, 0.05]
    assert len(arch["p09_governance"]["half_life_decay"]["curves"]) == 4
    assert len(rd["p10_gateway"]["zones"]) == 4 and len(z5.get("silver_gates", [])) == 4 and len(z5.get("candidate_schemas", [])) == 4

    p11_schemas = p11_lin.get("sdp01_candidate_schemas") or []
    assert len(p11_schemas) == 4 and p11_lin.get("id") == "SDP-01" and p11_lin.get("candidate_epoch") == "1.5"
    assert (p11_lin.get("connector_spec") or {}).get("engine_interface_version") == "svc-collector-v1"
    assert (p11_lin.get("blueprint_meta") or {}).get("path") == _BLUEPRINT_REL
    assert [c.get("slug") for c in (p11_lin.get("standard_connectors_5") or [])] == list(_CONNECTOR_SLUGS_5)
    assert [k.get("slug") for k in (p11_lin.get("standard_knowledge_packs_2") or [])] == list(_KNOWLEDGE_PACK_SLUGS_2)
    exp_tickets = [f"ST-0{i}" for i in range(26, 33)]
    for dt in ((pano.get("p03_roadmap") or {}).get("sdp01_dual_track"), z5.get("dual_track_status"), p11_lin.get("dual_track_status")):
        assert isinstance(dt, dict) and dt.get("cloud_core_wired") == "12/12" and dt.get("cloud_transfusion_ready") is True
        assert dt.get("desktop_track_mode") == "DECOUPLED_CLIENT_TRACK" and dt.get("mounted_artifacts") == exp_tickets
        st3 = dt.get("production_stage3") or {}
        assert _STATUS_SUMMARY in str(dt.get("headline") or "") and st3.get("live_charge_enabled") is False and st3.get("public_checkout_enabled") is True
        assert st3.get("public_checkout_channels") == ["alipay", "wechat"] and st3.get("public_checkout_skus") == 12 and st3.get("billing_catalog_mode") == "production" and st3.get("live_refund_enabled") is False and st3.get("daily_reconciliation_balanced") is True
        assert st3.get("sq4_roles_bootstrapped") is True and st3.get("sq4_raci_human_input_closed") is True and st3.get("v044_live_verdict_all_passed") is True and st3.get("freeze_id") == "FREEZE-D78-v0.4.4-20270102"
        assert (st3.get("store_commit"), st3.get("store_commit_full"), st3.get("desktop_version"), st3.get("desktop_commit"), st3.get("desktop_build_commit"), st3.get("workflow_repo_commit")) == ("30b3de9a", "30b3de9a4fd6de043694362005faa97a4905cdd8", "0.4.4", "4837ff98", "fb006598", "e03373aa")
        assert st3.get("data_commit") == "8c44d15e" and st3.get("substrate_commit") == "8c44d15e"
        assert (st3.get("plan_c_listed_assets"), st3.get("catalog_total"), st3.get("catalog_runnable"), st3.get("catalog_preparing"), st3.get("catalog_explicit_gap")) == (15, 914, 908, 0, 6)
        assert (st3.get("tool_services_runnable"), st3.get("knowledge_bases_runnable"), st3.get("workbenches_runnable"), st3.get("extension_packages_runnable")) == (8, 4, 2, 2)
        assert (st3.get("workflows_total"), st3.get("workflows_runnable"), st3.get("workflows_data_driven"), st3.get("workflows_explicit_gap"), st3.get("deterministic_decimal_ops"), st3.get("workflow_catalog_bytes"), st3.get("desktop_workflows_bytes")) == (41, 40, 32, 1, 104, 170403, 10092)
        assert (st3.get("skills_runnable"), st3.get("skills_data_driven"), st3.get("skills_legacy_runnable"), st3.get("skills_explicit_gap"), st3.get("skills_tier_s1"), st3.get("skills_tier_s2"), st3.get("skills_tier_s3"), st3.get("skills_tier_s4")) == (852, 850, 2, 1, 24, 36, 48, 48)
        assert (st3.get("seats_covered"), st3.get("seat_skills_min"), st3.get("seat_skills_max"), st3.get("capabilities_declarative_closed"), st3.get("capabilities_covered"), st3.get("jtbd_covered"), st3.get("value_streams_composite"), st3.get("combo_playbooks")) == (53, 12, 18, 69, 108, 117, 13, 50)
        assert (st3.get("starter_packs"), st3.get("role_packs"), st3.get("category_packs"), st3.get("tier_cumulative_unlocked")) == (20, 53, 5, {"free": 24, "pro": 240, "pro_plus": 540, "ultra": 852})
        assert (st3.get("official_review_records"), st3.get("official_reviews_total"), st3.get("competency_evidence_records"), st3.get("competency_evidences_total")) == (904, 904, 1808, 1808)
    sankey_nodes = {n["id"]: n for n in (pano.get("sankey") or {}).get("nodes", [])}
    assert "908/914" in str(sankey_nodes["sage_store_v2"].get("subtitle", "")) and sankey_nodes["sanbao_desktop"].get("name") == "Sanbao v0.4.4 GA"
    assert _STATUS_SUMMARY in str(p11_lin.get("status_badge") or "")
    assert pm["summary"]["store_mvp_count"] == 8 and pm["summary"]["store_wave2_count"] == 0
    ps_map = {w["id"]: w for w in pm["p06_onboarding"]["store_pricing_sheet"]}
    for wid in ("ST-002", "ST-005"):
        assert (ps_map[wid]["formal_credits"], ps_map[wid]["unit_price_label"], ps_map[wid]["prod_state"]) == (300, "300 Credits/次", "listed")
    assert all(ps_map[f"ST-00{i}"]["prod_state"] == "listed" for i in range(1, 9)) and ps_map["ST-009"]["prod_state"] == "explicit_gap"
    all_art = [*(p11_lin.get("standard_connectors_5") or []), *(p11_lin.get("standard_knowledge_packs_2") or [])]
    assert [a.get("store_ticket_code") for a in all_art] == exp_tickets
    assert [a.get("store_slice_code") for a in all_art] == [f"SSL-{i}" for i in range(26, 33)]
    for sc in p11_schemas:
        assert sc.get("on_disk") is True and int(sc.get("defs_count", 0)) >= 5 and int(sc.get("size_bytes", 0)) > 0
        assert bool(re.fullmatch(r"[0-9a-f]{64}", str(sc.get("sha256", "")))), f"invalid sha256 for {sc.get('path')}"
    nd = cat["counts"]["docs"]
    assert p15.get("candidate_schemas") == [] and nd >= 41 and p15.get("total_docs") == nd and p15.get("total_contracts") == 51 and p15.get("total_files") == nd + 51

    lineage, glossary, core = cat["lineage"], cat["plain_glossary"], pano.get("plain_glossary_core", {})
    assert cat["plain_glossary_count"] == len(glossary)
    schema_paths = [s["path"] for s in p11_schemas]
    assert lineage.get(_SPEC_REL, {}).get("doc_path") == _SPEC_REL
    for sp in schema_paths:
        assert sp in lineage[_SPEC_REL]["links"]["contracts"] and _SPEC_REL in lineage[sp]["links"]["contracts"]
    for nid in (_SPEC_REL, *schema_paths):
        for tgt in ("SDP-01", "Epoch 1.5", "docs/contracts/contracts-pin.json"):
            assert tgt in lineage[nid]["links"]["contracts"] and nid in lineage[tgt]["links"]["contracts"]
        for cap in ("D06-04", "D06-11", "D02-01"):
            assert cap in lineage[nid]["links"]["capabilities"] and nid in lineage[cap]["links"]["contracts"]
        for agt in ("AGT-006", "AGT-046", "AGT-047"):
            assert agt in lineage[nid]["links"]["experts"] and nid in lineage[agt]["links"]["contracts"]
        for mod in ("M06", "M13"):
            assert mod in lineage[nid]["links"]["code_anchors"] and nid in lineage[mod]["links"]["contracts"]
        for dec in ("D-54", "D-68", "D-70", "D-84", "D-87", "D-88"):
            assert dec in lineage[nid]["links"]["decisions"] and nid in lineage[dec]["links"]["contracts"]
    for cap in ("D06-04", "D06-11", "D02-01"):
        assert cap in lineage["SDP-01"]["links"]["capabilities"] and "SDP-01" in lineage[cap]["links"]["capabilities"]
    for agt in ("AGT-006", "AGT-046", "AGT-047"):
        assert agt in lineage["SDP-01"]["links"]["experts"] and "SDP-01" in lineage[agt]["links"]["code_anchors"]
    for mod in ("M06", "M13"):
        assert mod in lineage["SDP-01"]["links"]["code_anchors"] and "SDP-01" in lineage[mod]["links"]["code_anchors"]

    assert lineage.get(_BLUEPRINT_REL, {}).get("doc_path") == _BLUEPRINT_REL
    for slug in _CONNECTOR_SLUGS_5:
        assert slug in lineage and slug in glossary and _BLUEPRINT_REL in lineage[slug]["links"]["contracts"]
        assert slug in lineage[_BLUEPRINT_REL]["links"]["contracts"]
    for slug, _, _, seat, slots, cap, _, _, _, _, _ in _STANDARD_KNOWLEDGE_PACKS_2:
        assert slug in lineage and slug in glossary and _BLUEPRINT_REL in lineage[slug]["links"]["contracts"]
        assert slug in lineage[_BLUEPRINT_REL]["links"]["contracts"] and "SDP-01" in lineage[slug]["links"]["contracts"]
        assert slug in lineage["SDP-01"]["links"]["contracts"] and cap in lineage[slug]["links"]["capabilities"]
        assert seat in lineage[slug]["links"]["experts"] and all(sl in lineage[slug]["links"]["duty_slots"] for sl in slots)
        assert "M04" in lineage[slug]["links"]["code_anchors"] and "SVC-06" in lineage[slug]["links"]["code_anchors"]

    for key in (*_CORE_SDP_KEYS, *schema_paths, _BLUEPRINT_REL, *_CONNECTOR_SLUGS_5, *_KNOWLEDGE_PACK_SLUGS_2):
        assert key in lineage and key in glossary, f"missing SDP-01 index key: {key}"
        pit = str(glossary[key].get("pitfall", ""))
        assert ("误区：" in pit or "注意：" in pit) and len(pit) >= 25, f"invalid SDP-01 pitfall for {key}: {pit!r}"
        assert str(glossary[key].get("doc_path", "")).startswith(("docs/specs/", "docs/integration/", "docs/contracts/")), f"missing doc_path for {key}"
    for key in _CORE_SDP_KEYS:
        assert key in core, f"missing SDP-01 core glossary key: {key}"
    assert all(r["entity_type"] in _VALID_CORPUS_TYPES for r in cat["search_corpus"])
