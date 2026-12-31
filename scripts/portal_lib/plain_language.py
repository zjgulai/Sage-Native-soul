"""Plain-language glossary builder and portal shard copy enrichment (Wave P1).

Pure Python 3.12 stdlib. Dynamically derives 350+ jargon-free dictionary entries
from tracked repository truth (106 CONTEXT.md terms, 88 decisions, 53 experts,
12 invariants, 10 domains, K0-K8, M0-M4, ST-001..009, RG/RT, BVS/CVS, CB-*,
BUNDLE-COLD-*, TR-* clocks, and core engineering identifiers).
"""
from __future__ import annotations

import re
from typing import Any

_PAREN_ALIAS_RE = re.compile(r"[（(]([A-Za-z0-9._:/–-][A-Za-z0-9 ._:/–-]*)[）)]")

# (code, title, plain, pitfall, lineage_id)
_INV_ROWS: tuple[tuple[str, str, str, str], ...] = (
    ("INV-01", "经营结果大于工单验收", "经营事项才是最终考核标准；单张工单做完验收通过，不代表生意目标已经达成。", "误把交付完成当成业绩达标，跳过 14 天经营结果复核直接结案。"),
    ("INV-02", "事项与工单严格分层", "上层经营事项管目标与结果（9 种状态），下层工单管具体交付（8 个阶段），两者不能混为一谈。", "在系统里把工单状态直接写回经营事项，导致状态机错乱或丢掉观察期。"),
    ("INV-03", "跨端协议单一真源", "所有跨端接口、字段、错误码和公式必须先在灵魂仓定稿并锁定指纹，云端商城和客户端按锁同步。", "下游仓库各自私自改字段或枚举，造成客户端与云端协议漂移。"),
    ("INV-04", "测试零静默跳过", "自动化质检必须真正跑通全部跨端契约校验，任何跳过测试都会直接判红拦截发布。", "把失败的跨端测试临时 skip 掉来换取表面绿灯。"),
    ("INV-05", "卖家界面零内部代号泄漏", "面向卖家的所有页面与接口必须过滤 24 类内部研发代号、席位号、真实商品号和内部成本字段。", "在卖家看得到的卡片、报错或提示里直接露出 AGT-006、D04-05 或内部表名。"),
    ("INV-06", "上架检查与运行检查分离", "商城上架前的七项准入检查与客户端运行前的七项环境灯必须分开判断，缺任一必选项就锁定暂停。", "把「商城已上架」当成「客户端已能安全自动运行」，或把七项灯合并成一个总开关。"),
    ("INV-07", "商城评测与企业上岗分离", "云端商城做的技术验证（M2）只证明包本身合格，绝不等于企业已批准该专家在真实店铺上岗（M3/M4）。", "把云端上架通过记录直接当成企业内部职责胜任证据或自动执行授权。"),
    ("INV-08", "三人分权互不兼任", "官方商城上架评审与发版验收必须实行三权分离：提报人、复核人、终裁人须为三位不同实名员工。", "由同一个人既提报能力包又自己点审核通过，绕过独立复核。"),
    ("INV-09", "外部写操作封顶与超时必对账", "涉及外部店铺改价、调预算等高风险写操作按等级严格封顶；遇到超时状态不明时必须先核账，严禁盲目重试。", "把外部动作超时当失败立刻重发，造成重复扣款、重复改价或越权执行。"),
    ("INV-10", "资金算账禁用大模型心算", "毛利、保本广告回报、头程运费、合规阈值与采购阶梯价必须走确定性代码函数，缺参数就诚实拒算。", "让大模型直接口算或用普通浮点数算钱，导致汇率精度误差或编造报价。"),
    ("INV-11", "三类开关解耦与零停机升级", "套餐开售、沙盒供给激活、按次实扣与高危写穿透三条轨道彼此独立；数据库升级采用只增不删零停机方案。", "把沙盒试跑开关当成真实扣费开闸，或在升级数据库时锁表中断在线服务。"),
    ("INV-12", "净室合规与桌面零遥测", "禁抽红灯源、真实商品编号与本机绝对路径严禁入仓；桌面客户端启动 30 秒内零后台静默上报。", "把未清洗的外部受限素材或本机路径带进代码库，或在桌面端偷跑埋点上报。"),
)

_K_ROWS: tuple[tuple[str, str, str, str], ...] = (
    ("K0", "K0 法规与官方硬规则", "法律法规、强制合规条文与平台官方底线规则，可信度最高。", "未经复核就用经验总结覆盖官方硬法规。"),
    ("K1", "K1 平台官方操作文档", "亚马逊、Shopify 等平台正式发布的接口规范与卖家政策原文。", "把第三方博客二手解读当成 K1 官方原文。"),
    ("K2", "K2 权威行业标准与审计规范", "行业公认标准、财税口径与经正式冻结的企业权威指标定义。", "直接引用未冻结的草案口径参与正式决策。"),
    ("K3", "K3 企业已验证经营规则", "经过企业真实或影子对照验证并正式发布的内部 SOP 与方法。", "未经企业范围复核就把外源方法直接升格为 K3。"),
    ("K4", "K4 独立复核通过的经验资产", "完成独立核验、带明确适用条件与失效边界的复用经验。", "忽略适用站点和类目边界，跨市场硬套经验。"),
    ("K5", "K5 结构化案例与复盘总结", "来自真实业务复盘或受控对照实验的案例结论，需定期保鲜复查。", "长期不复验，把半衰期已过期的旧案例继续当现行规则。"),
    ("K6", "K6 行业研究与公开方法论", "公开研究报告、专业书籍与经过整理的行业通用分析框架。", "直接把通用框架当成当前店铺的确定结论。"),
    ("K7", "K7 学术论文与原型方法卡", "来自论文或候选库的原始方法思路，保鲜期较短（60–90 天需重评）。", "跳过清洗验证直接把论文原型卡推给卖家使用。"),
    ("K8", "K8 原始社区反馈与草稿线索", "待核实的社区讨论、零散原声或临时工作草稿，可信度最低。", "把零散社区传闻或工作记忆直接写入正式知识库。"),
    ("K0-K2", "K0–K2 法规与官方基线层", "最高可信度知识层，半衰期 180 天，衰减跌破 0.50 须触发人工复核。", "以为官方规则永远不变而不做版本复核。"),
    ("K3-K4", "K3–K4 企业已验证规则层", "企业实证沉淀的标准规则，半衰期 270 天，最稳定但仍受适用范围约束。", "跨品牌或跨站点复用时不重核适用范围。"),
    ("K5-K6", "K5–K6 行业经验与案例层", "中等保鲜度方法与复盘案例，半衰期 135 天，过期自动标记待复验。", "把已降权的过期案例继续作为高权重依据。"),
    ("K7-K8", "K7–K8 论文原矿与草稿线索层", "快速迭代的候选原矿层，半衰期仅 75 天，严禁直接作为正式交付依据。", "跳过 M0→M4 晋升阶梯直接面向客户上线。"),
)

_M_ROWS: tuple[tuple[str, str, str, str], ...] = (
    ("M0", "M0 原始素材阶段", "刚从论文或外部仓库收集来的原始方法卡，仅限内部研究参考，不可直接运行。", "把 M0 卡片数量宣传成「已经上线的可运行产品数」。"),
    ("M1", "M1 净室重写与协议对齐", "已完成版权核查、脱敏重写并补齐跨端契约字段的标准化候选包。", "写完清单就以为通过了实战测试，跳过合成样本验证。"),
    ("M2", "M2 云端商城合成验证通过", "已在云端用合成测试数据和五道硬门禁校验通过，达到商城技术上架门槛。", "把云端 M2 合格证当成企业真实店铺已验证胜任（M3/M4）。"),
    ("M3", "M3 企业受控试跑验收", "在企业限定经营范围内完成只读观察或影子对照，沉淀首轮胜任证据。", "试跑一次效果不错就直接放开全店铺自动写权限。"),
    ("M4", "M4 企业实战胜任 SOP", "经多轮复核证实稳定达标，可在授权边界内持续承担职责的企业正式能力。", "忘记定期复验，平台政策变更后仍盲目沿用旧版 M4。"),
    ("M0→M4", "能力五级成熟度晋升阶梯", "能力资产从 M0 原始素材 → M1 合规重写 → M2 模拟验证 → M3 受控试跑 → M4 实战胜任的逐级通关路径。", "跳过中间关卡直接把 M0/M1 当成 M4 交付，或混用 M2 与 M4。"),
)

_ENG_ROWS: tuple[tuple[str, str, str, str, str], ...] = (
    ("GATE-ADM-7D", "商城上架七项准入检查", "能力包进入商城或组织目录前必过的七项治理审核（来源许可、签名锁、安全边界、独立验收、租户授权、依赖就绪、版本有效）。", "把「商城已通过准入」误以为「用户桌面端马上就能自动跑起来」。", "glossary:供给准入七维门禁（GATE-ADM-7D）"),
    ("GATE-RUN-7D", "客户端运行前七项环境检查", "能力包安装到客户端后的七盏实时独立绿灯（已挂载/已观测/已启用/已准入/兼容/已授权/可用），缺一必选灯即锁停。", "把七盏灯压缩成一个「已就绪」按钮，掩盖授权或兼容缺失。", "glossary:运行就绪七维门禁（GATE-RUN-7D）"),
    ("Epoch 1.6", "跨端接口标准 v1.6", "灵魂仓现行锁定的跨端协议版本（51 份受锁契约 / 27 份 Schema），增量纳入 D-69.1 桌面手机验证码首登静默建档 v2 契约簇，既有前 48 份零字节改动。", "注意：既有 [0..47] 受锁契约保持零字节改动，严禁绕过 SHA-256 指纹锁单边修改字段。", "docs/contracts/contracts-pin.json"),
    ("Epoch v1.6", "跨端接口标准 v1.6", "现行受锁跨端协议版本（51 份机器契约 / 27 份 Schema，防篡改指纹一致），增量纳入 identity-provisioning-v2 契约簇；Sanbao v0.4.1 保持 D-84 44/44 子集过渡窗，Sage-2.0 锁步消费。", "误区：私自改动既有 48 份受锁契约或将子集过渡窗误当永久免同步。", "docs/contracts/contracts-pin.json"),
    ("Epoch 1.5", "跨端接口标准 v1.5（SDP-01 晋升基线）", "SDP-01 数据底座契约晋升纪元（48 份受锁契约 / 26 份 Schema），作为 Epoch 1.6 前 48 项严格不可变子集。", "注意：既有 48 份受锁契约保持零字节改动，严禁绕过 SHA-256 指纹锁单边修改字段。", "docs/contracts/contracts-pin.json"),
    ("Epoch v1.5", "跨端接口标准 v1.5（SDP-01 晋升基线）", "SDP-01 四大底座契约入锁版本（48 份机器契约 / 26 份 Schema），现已增量演进至 Epoch v1.6（51/51）。", "误区：私自改动既有 48 份受锁契约或将交接过渡窗误当永久免同步。", "docs/contracts/contracts-pin.json"),
    ("Epoch 1.4", "跨端接口标准 v1.4（桌面端过渡子集）", "历史封口契约纪元（44 份防篡改协议文件）；当前桌面端 Sanbao 按 D-84 处于 Epoch 1.4 (44/44) 子集过渡窗口。", "注意：子集过渡期严禁对 44 份受锁文件做任何单字节篡改，到期前须完成锁步升级。", "docs/contracts/contracts-pin.json"),
    ("Epoch v1.4", "跨端接口标准 v1.4（桌面端过渡子集）", "历史封口契约版本（锁定 44 份机器契约零漂移），作为 Epoch 1.5 首波 44 份协议的严格不可变子集。", "把历史旧纪元未受控接口混入现行运行环境导致版本拒签。", "docs/contracts/contracts-pin.json"),
    ("R-Wave-2", "当前发布波次（首发核心链路就绪）", "已完成契约锁齐备、商城基础链路与客户端壳层验证，正处于三人分权上架前的实扣保护阶段。", "把当前推进阶段误报为「已全面开放真钱按次实扣与自动改店」。", "D-88"),
    ("WR-L2..L4", "外部店铺高风险自动写权限（当前关闭）", "指系统直接修改外部店铺预算、商品价、上架状态等高风险写操作；当前阶段全部保持关闭，仅开放只读分析。", "误以为连上店铺只读分析后，AI 就会自动去改广告预算或改商品价。", "INV-09"),
    ("WR-L0..L4", "外部写操作五级风险梯度", "从 WR-L0 纯只读到 WR-L4 边界内自动执行的五级控制阶梯，未受控平行写入口自动封顶 WR-L1。", "将外部写权限梯度与管理审批决策权（MDT-L0..L4）混为一谈。", "INV-09"),
    ("MDT-L0..L4", "管理决策授权五级梯度", "界定企业管理者对方案取舍与审批权的分级体系，与系统外部写能力等级严格分离。", "以为拿到管理决策权就自动跳过系统安全网关直接写外部平台。", "INV-09"),
    ("SoD", "三人分权互不兼任原则", "官方商城上架与关键发布实行提报、复核、终裁三人相互独立，防止既当运动员又当裁判员。", "开发同学为了赶进度让同一个人既提交能力包又审批发布。", "INV-08"),
    ("is_staff", "实名官方审核员身份", "云端商城后台专门用于三权五门评审的实名员工账号，提报（职音）、复核（李梁）、终裁（周健）三人互异。", "用共享测试账号或单个超级管理员账号走完三步审批。", "INV-08"),
    ("CTM", "能力跨端代码追溯清单", "记录 108 项能力与决策、契约、真实代码文件、测试及门禁脚本五段锚点关系的机器台账。", "拿 CTM 里的代码接通数直接去减六仓历史盘点数，造成跨表错算。", "docs/contracts/bindings/capability-trace-manifest.v1.json"),
    ("trace_status", "跨端代码校验接通状态", "CTM 中衡量某项能力是否已挂接真实代码符号、测试与门禁文件的状态（partial / planned_wave4 / gap）。", "把 trace_status 与六仓审计五态放在同一张进度条里混比。", "docs/contracts/bindings/capability-trace-manifest.v1.json"),
    ("evidence_status", "规范文档与契约完备度", "CTM 中衡量某项能力的规范与协议材料完备程度的状态字段，独立于六仓历史盘点统计。", "看到 SPEC-ONLY 就以为代码已经全部上线运行。", "docs/contracts/bindings/capability-trace-manifest.v1.json"),
    ("StoreRun", "云端商城单次工作流运行实例", "用户在商城发起一次能力调用生成的受控执行记录，包含报价单、幂等键、状态流转与交付回执。", "把一次 StoreRun 跑通当成整个跨境经营事项已经盈利结案。", "sage_run"),
    ("Idempotency-Key", "防重复提交唯一凭证键", "调用扣点或回执接口时附带的唯一键（24 小时防重窗口），网络抖动重发时保证不会扣两次钱或建两笔单。", "每次网络超时重试都随机换一个新键，引发重复扣费和重复下单。", "sage_run"),
    ("#WO-*", "具体作业工单编号", "用于追踪单次专业交付任务的工单号；工单完成后仍须回挂到经营事项做 14 天经营结果复核。", "以为工单 #WO-* 关单了，就不用再盯店铺真实转化与退货指标。", "INV-01"),
    ("INDETERMINATE_MISSING_INPUT", "缺必填参数诚实拒算信号", "确定性核算器在缺少成本、尺寸或税率等必要输入时返回的标准拒绝码，宁可拒算绝不让 AI 瞎猜数字。", "为了界面好看强行填一个默认成本去算毛利，误导定价决策。", "INV-10"),
    ("AccessPlan", "客户端能力安装与挂载清单", "由云端签发给桌面端的版本化安装方案，写明要装哪些工作流、专家、知识包以及必选/可选边界。", "绕过 AccessPlan 直接手工拷贝脚本到客户端目录运行。", "docs/contracts/sage-access-plan-v1.schema.json"),
    ("AccessReceipt", "客户端安装结果核验回执", "客户端按 AccessPlan 安装完后回传的分项四态回执；任一必选组件未变绿时整包锁定 partial_blocked。", "忽略回执里的部分失败告警，直接向用户展示全部安装成功。", "docs/contracts/sage-access-plan-v1.schema.json"),
    (".sagepack", "官方签名只读能力资产包", "经 Ed25519 数字签名打包的标准知识与能力制品，客户端用内置官方公钥环验签后以只读方式挂载。", "信任包内自带的公钥字段，或试图在本地直接改写官方 .sagepack。", "docs/contracts/schemas/sage-artifact-bundle-v1.schema.json"),
    ("DEV-10", "平台运营与合规基础设施底座", "涵盖数据迁移、计费账务、可观测、风控与合规的 16 个平台底座施工包（25 条依赖边严格无环）。", "只做前台页面交互却忽略 DEV-10 底层迁移、对账和审计依赖。", "D-81"),
    ("UD-29", "商业套餐与点数包冻结参数", "已于 2026-12-19 冻结的商业化价格与毛利护栏（1 Credit 标价 0.10 元、成本上限 25%、保底毛利 75%）。", "把已冻结的套餐售卖参数误认为按次工作流实扣开关也已打开。", "UD-29"),
    ("purchase-2026-12", "现行冻结商业定价目录快照", "对应 UD-29 的现行 SaaS 套餐与弹性点数包正式价格锁，前台自助退款开关维持关闭。", "在未重新签署法务条款锁的情况下私自修改商城价格表。", "purchase-2026-12"),
    ("STORE_WORKFLOW_LIVE_CHARGE_ENABLED", "工作流按次真实扣费总开关", "当前硬锁为 False：用户试用工作流按保护模式跑通流程、零真实扣点，待第四阶段财税与写穿透闭环后再开启。", "把「已公布点数标价」误解为「现在就会实时真钱扣费」。", "INV-11"),
    ("STORE_SUPPLY_ACTIVATION_ENABLED", "商城供给沙盒激活开关", "控制经过三人分权五道硬门评审的能力包能否在目录生效，与套餐开售和按次实扣完全解耦。", "未过三权五门审核就直接强行把目录状态从 preparing 改成 active。", "INV-11"),
    ("OperatingScope", "六维经营适用范围边界", "用品牌、市场、渠道、商品、周期、活动六个维度划定一次分析、授权或胜任证据的精确边界。", "把北美单店 30 天的数据结论无边界外推到欧洲全渠道。", "docs/contracts/schemas/sage-operating-scope-v1.schema.json"),
    ("X-Billing-Account", "计费账户显式请求头", "桌面端请求云端涉账接口时必须携带的计费主体标识；缺失即 fail-closed 报错，绝不静默退回个人账户。", "接口缺少计费账户头时默认扣到个人头上，导致企业与个人账务串账。", "D-70"),
    ("partial_blocked", "必选组件未全绿锁定态", "组合能力包中只要有任一必选组件未通过环境或授权核验，整套方案自动进入的保护拦截状态。", "把部分组件成功当成整套方案可用而放行自动派发。", "INV-06"),
    ("unknown_timeout", "外部执行超时待对账状态", "向外部平台发出的请求超时且结果未知时的强制挂起态，必须先对账确认真实状态再决定下一步。", "看到请求超时就自动重试三次，造成外部平台重复生效。", "INV-09"),
    ("Expand-Only", "只增不删零停机数据库升级", "数据库升级只新增兼容列或表、不破坏正在运行的旧版本代码，确保云端发布零停机。", "上线前直接删列或改列名，导致滚动发布瞬间全站 500 报错。", "INV-11"),
    ("L0→L3", "四级能力供给转化漏斗", "能力从 L0 论文/方法原矿 → L1 外源精选池 → L2 宪法与契约锁 → L3 商城上架与客户端挂载的完整转化链路。", "跳过 L2 契约锁与脱敏门禁，直接把 L0 原矿代码塞进商城。", "CONSTITUTION.md"),
    ("D04-05", "卖家隐私与内部代号 24 条自动脱敏规则", "在服务端与客户端双重拦截 24 类内部编号、席位号、真实商品号和敏感协议词，保证卖家界面零黑话零泄漏。", "只在前端隐藏几个字段，忘了服务端接口返回仍携带内部代号。", "D04-05"),
    ("D04-06", "VOC 客户评论洞察与机会诊断", "聚合店铺反馈与跨平台评论，提炼真实差评痛点、卖点机会并保留来源差异的核心首发能力。", "把单一渠道少量评论当成全市场定论，或隐瞒评论来源差异。", "D04-06"),
    ("D08-08", "运行停跑与额度结算双事实对账", "严格区分「任务是否已停跑」与「预留点数是否已释放/退回」，防止错算额度或漏退点数。", "以为点击取消任务停跑后，扣掉的点数就已经自动退回账户。", "D08-08"),
    ("D09-03", "四大跨境确定性核算器引擎", "负责毛利/保本 ROAS、头程材积重、Listing 合规阈值与 1688 阶梯报价的纯函数高精度计算底座。", "用大模型自由文本生成财务或运费计算结果而不经确定性函数。", "D09-03"),
    ("verified-written", "已书面独立复验", "独立验收人已完成实名书面复验并留痕归档，替代早期口头转述，满足 D-67 闭环门槛。", "把口头确认或自测记录当成已书面独立复验。", "D-67"),
    ("oral-relayed", "口头转述待补签", "早期仅由口头转达的阶段验收记录，须在截止日前补齐实名书面复验签认，当前仓库已清零。", "长期保留口头转述记录而不补签书面独立验收单。", "D-67"),
    ("explicit_gap", "显式登记待建缺口", "在目录与台账中如实标明尚未实现或永久禁签的缺口条目，严禁拿占位壳体冒充可用能力。", "把显式登记的待建缺口伪装成已上线或静默隐藏。", "ST-009"),
    ("preparing", "准备中（暂未开放扣费）", "商城工作流处于筹备与三权五门审核前状态，仅展示规则和标价，不触发真实按次扣费。", "看到商城目录里有标价就误以为工作流已开闸扣费。", "INV-11"),
    ("listed", "已上架目录", "能力包已通过准入校验并正式列入官方目录可供按清单装配，但运行前仍须过七盏环境灯。", "把已上架目录当成客户端已具备外部写权限自动执行。", "INV-06"),
    ("read_only", "安全只读封顶", "该入口或资产严格限定在只读读取范围，禁止任何修改外部店铺或改写官方只读包的写操作。", "在标注只读封顶的链路中悄悄附加改价或调预算写动作。", "INV-09"),
    ("active_transition", "过渡兼容窗口期内", "仍处于有明确日落截止日的受控过渡兼容期，到期前必须切换至正式协议并下线旧路径。", "把过渡兼容窗口当成永久特性而无限期拖延正式切换。", "TR-EPOCH14-MIN-VERSION-WINDOW"),
    ("artifact_valid", "公证制品验签有效", "桌面安装包已通过 Apple 双公证与系统钥匙串签名校验，证明分发介质完整可信，但仍不等同于全矩阵放行。", "把安装包验签有效直接宣称为 22 项跨端终验全部通过。", "XREPO-02"),
    ("partial", "部分接线待闭环", "跨端代码追溯清单中已挂接部分实现或测试锚点，但尚未完成全链路闭环验收。", "把部分接线计数直接当成 100% 完整上线交付。", "docs/contracts/bindings/capability-trace-manifest.v1.json"),
    ("planned_wave4", "第四波规划待建", "已纳入 Wave 4 商业实扣与高危写解封规划队列的待建项，现阶段保持锁关不提前放行。", "在 Wave 4 五项前置铁律未齐前提前打开规划项开关。", "D-88"),
    ("wave2_plus", "二期规划占位锁", "属于 Wave 2 及后续波次扩展规划的工作流占位锁，当前明确不纳入首发 6 条 MVP 范围。", "把二期占位锁工作流误报为本期已开放的实战功能。", "ST-007"),
    ("dev00-gated", "待过启动门禁", "工程工作包尚未满足 DEV-00 六条硬启动前置条件，处于受控门禁等待放行状态。", "跳过 DEV-00 启动前置条件直接开工或宣称已验收入账。", "D-67"),
    ("DEFERRED_W2_LEDGER", "已入账二期战略缓办", "经 Audit-R2 复核确认延后至二期处理的治理事项，如实挂账并绑定解锁窗口与前置关卡。", "把已入账的二期战略缓办当成已关闭或已实现证据。", "SOUL-26"),
)

_DOM_PLAIN: dict[str, tuple[str, str]] = {
    "D01": ("管企业目标、租户边界、范围配置与跨事项冲突统筹，是整个系统的顶层方向盘。", "把治理租户和计费账户混成同一张表，导致权限和账务纠缠。"),
    "D02": ("管客户评论分析、需求证据采集与新品商业立项验证，确保先有证据再立项。", "把零散市场信号直接当成立项通过，跳过需求验证。"),
    "D03": ("管研发实现、商品合规准入与跨市场准入建档，帮品牌避开禁限售红线。", "把美国站合规档案直接当成德国或欧盟站准入凭证。"),
    "D04": ("管商品内容优化、卖家目录导购与 24 条对外脱敏规则，让前台表达既专业又零内部黑话。", "在面向卖家的页面和文案里直接透出内部研发代号。"),
    "D05": ("管供应链寻源、采购承诺、补货预测与跨境头程履约，守住交期和库存水位。", "把未经确认的供应商口头交期直接当作确定可售承诺。"),
    "D06": ("管广告诊断、品牌传播、达人内容与店铺复购增长，提升投放回报与自然转化。", "仅凭单日广告波动就盲目调高预算，忽略归因观察期。"),
    "D07": ("管售前售后、客诉补救、退货根因分析与客户留存，把差评沉淀为改版依据。", "只做个案退款安抚，不把高频退货原因回流到商品改版。"),
    "D08": ("管权限审批、独立复核、防重受理与停跑/释额双轨对账，是系统安全底线核心。", "把任务停跑当成额度已释放，或绕过独立复核直接执行高危动作。"),
    "D09": ("管经营分析、确定性财务核算、知识保鲜衰减与跨端证据追溯，保证算得准查得清。", "用估算心算替代确定性核算器，或混用不同口径的统计分母。"),
    "D10": ("管平台连接器、工具网关、能力装配、发版列车与运行底座，支撑三仓协同运转。", "未同步契约指纹锁就私自升级单个端的接口协议。"),
}

_RG_PLAIN: dict[str, tuple[str, str, str]] = {
    "RG-01": ("事项事件连续性校验", "回放历史事件时核查顺序、幂等键与必填上下文是否完整无断裂。", "跳过缺失事件直接拼凑当前状态，掩盖历史断链。"),
    "RG-02": ("交付不等于结案防跳校验", "验证工单验收后是否经过观察期与经营结果复核，严禁直跳结案。", "看到交付物通过就直接把经营事项标为已达标。"),
    "RG-03": ("独立复核隔离校验", "核查复核人与执行人是否真正独立，且未因同源敞口漏报风险。", "用同一模型再跑一遍或多人复述同一结论冒充独立复核。"),
    "RG-04": ("风险承接不改写原结论校验", "允许有权真人限时签发风险放行，但必须完整保留原始保障结论与止损条件。", "放行后直接把原本的「待补证/退回」记录篡改为「通过」。"),
    "RG-05": ("受理防重与超时对账校验", "核查外部动作是否具备唯一幂等键，超时挂起态是否在重发前完成了对账。", "遇到网络超时直接重放执行，造成重复扣款或重复改价。"),
    "RG-06": ("停跑与额度结算双轨校验", "核查任务停跑事实与额度释放/实扣/退费流水是否分别独立记账。", "只记录任务已取消却不核验预留额度是否真正释放。"),
    "RG-07": ("未结责任接续与闭环校验", "核查结案或重开时是否存在未履行的承诺与未结责任，确保责任不悬空。", "工单归档时顺手把未完成的售后或补证责任一并清零。"),
}

_RT_PLAIN: dict[str, tuple[str, str, str]] = {
    "RT-01": ("运行前上下文与账户准入", "执行前强制校验经营范围六维元组与显式计费账户，缺项直接拦停。", "缺账户头时静默回退到个人账户继续跑任务。"),
    "RT-02": ("七维环境灯全绿准入", "核验 GATE-RUN-7D 七盏运行灯，任一必选灯未亮即锁定 partial_blocked。", "只看插件开关已打开就放行自动派发，忽略授权或兼容灯。"),
    "RT-03": ("外部写权限封顶准入", "按 WR-L0..L4 检查本次动作是否越权，未纳管平行入口自动封顶 WR-L1。", "在只读工作流里夹带修改外部店铺配置的写操作。"),
    "RT-04": ("确定性核算与缺参拒算准入", "涉及金额、运费与合规阈值时强制走纯函数核算，缺必填项立即拒算。", "允许大模型跳过核算器直接输出估算价格或毛利。"),
    "RT-05": ("脱敏清洗与回执闭环准入", "对外输出前强制过 D04-05 24 条脱敏规则并校验 24 小时幂等回执。", "未做卖家脱敏就直接把内部日志或报错原文透给客户。"),
}

_BVS_FALLBACK: dict[str, tuple[str, str]] = {
    "BVS-01": ("需求洞察与机会识别", "围绕真实客户反馈与市场数据验证机会，先看证据再立项。"),
    "BVS-02": ("新品定义与商业验证", "把机会转化为明确商品方案，并做继续、转向或停止的商业裁决。"),
    "BVS-03": ("新品研发合规与准入", "确保新产品在目标市场满足法规、质检与认证准入要求。"),
    "BVS-04": ("商品内容与上架转化", "围绕卖点、图文、分镜与商品页说明提升上架合规性与转化率。"),
    "BVS-05": ("采购补货与跨境履约", "衔接供应商寻源、采购报价、需求预测与头程物流履约。"),
    "BVS-06": ("流量投放与品牌增长", "通过广告诊断、品牌内容与达人协作拉升高质量转化与复购。"),
    "BVS-07": ("客户服务与退货复盘", "承接客诉补救、情绪监测与退货归因，反哺商品持续改进。"),
    "BVS-08": ("经营统筹与利润复核", "跨店铺跨站点汇总经营偏差、结算利润与组合资源取舍。"),
    "BVS-09": ("新市场进入五问闭合", "核对版本适配、当地准入、履约路径、定价利润与风险护栏。"),
    "CVS-01": ("供应链与采购规则支撑", "为供应与履约链路提供统一标准、成本核算与交期护栏。"),
    "CVS-02": ("内容素材与增长工具支撑", "为投放与创意链路提供审核、采集与复用资产支持。"),
    "CVS-03": ("权限风控与独立保障支撑", "提供独立复核、风险承接、幂等防重与三权分离控制。"),
    "CVS-04": ("数据知识与平台底座支撑", "提供跨端契约锁、确定性核算、知识保鲜与平台可观测能力。"),
}

_CB_FALLBACK: dict[str, tuple[str, str]] = {
    "CB-FC-001": ("首链必选流：外部数据采集绑定", "将外部公开评论与商品采集能力绑定至标准席位与商城契约。"),
    "CB-FC-002": ("首链必选流：用户情绪分析绑定", "将评论情感倾向与痛点聚类能力绑定至消费者洞察职责槽。"),
    "CB-FC-003": ("首链必选流：VOC 机会点洞察绑定", "将评论机会诊断与 Shopify 商品页改版建议绑定至首链核心。"),
    "CB-FC-004": ("首链辅助流：VOC NPS 测算绑定", "将客户净推荐值测算绑定为首链口碑量化护栏。"),
    "CB-FC-005": ("首链辅助流：工业级内容审核绑定", "为改版后的图文和宣称文案提供上架前合规审核防线。"),
    "CB-FC-006": ("首链辅助流：广告诊断绑定", "在商品页改版前后联动排查广告承接与转化异动。"),
    "CB-FC-007": ("首链工具服务：Shopify 只读读取桥", "提供受控只读拉取商品页与基础转化指标的连接器。"),
    "CB-FC-008": ("首链工具服务：确定性核算与脱敏桥", "为首链报告提供纯函数算账与 24 条卖家脱敏校验。"),
    "CB-V2-001": ("二期扩展锁：商品分镜工作流", "规划于 Wave 2+ 接入的商品短视频与主图分镜能力占位锁。"),
    "CB-V2-002": ("二期扩展锁：爆款复刻工作流", "规划于 Wave 2+ 接入的爆款结构拆解与合规改写能力占位锁。"),
    "CB-V2-003": ("二期扩展锁：多站点价格监测", "面向多站点价格与促销变动追踪的二期扩展绑定。"),
    "CB-V2-004": ("二期扩展锁：库存与补货预警", "衔接补货计划与断货风险提示的二期扩展绑定。"),
    "CB-V2-005": ("二期扩展锁：官方知识包只读挂载", "支撑行业规则 .sagepack 知识包按版本只读装配的扩展绑定。"),
}

CORE_GLOSSARY_KEYS: tuple[str, ...] = (
    *(f"INV-{i:02d}" for i in range(1, 13)),
    *(f"D{i:02d}" for i in range(1, 11)),
    "D04-05", "D04-06", "D08-08", "D09-03",
    *(f"K{i}" for i in range(9)), "K0-K2", "K3-K4", "K5-K6", "K7-K8",
    *(f"M{i}" for i in range(5)), "M0→M4",
    *(f"ST-00{i}" for i in range(1, 10)),
    "GATE-ADM-7D", "GATE-RUN-7D",
    *(f"RG-0{i}" for i in range(1, 8)),
    *(f"RT-0{i}" for i in range(1, 6)),
    "Epoch 1.6", "Epoch v1.6", "Epoch 1.5", "Epoch v1.5", "Epoch 1.4", "Epoch v1.4", "R-Wave-2", "WR-L2..L4", "WR-L0..L4", "MDT-L0..L4",
    "SoD", "is_staff", "CTM", "trace_status", "evidence_status", "StoreRun",
    "Idempotency-Key", "#WO-*", "INDETERMINATE_MISSING_INPUT", "AccessPlan",
    "AccessReceipt", ".sagepack", "DEV-10", "UD-29", "purchase-2026-12",
    "STORE_WORKFLOW_LIVE_CHARGE_ENABLED", "STORE_SUPPLY_ACTIVATION_ENABLED",
    "OperatingScope", "X-Billing-Account", "partial_blocked", "unknown_timeout",
    "Expand-Only", "L0→L3",
    "verified-written", "oral-relayed", "explicit_gap", "preparing", "listed",
    "read_only", "active_transition", "artifact_valid", "partial", "planned_wave4",
    "wave2_plus", "dev00-gated", "DEFERRED_W2_LEDGER",
    "BUNDLE-COLD-01", "BUNDLE-COLD-02", "BUNDLE-COLD-03",
    "TR-EPOCH14-MIN-VERSION-WINDOW", "TR-D71-GOV-WRITE-SCOPE",
    "TR-D70-ACCOUNT-REQUIRED-ALIAS", "TR-D87-LEGACY-STATE-PROJECTION",
    "D-54", "D-60", "D-61", "D-68", "D-70", "D-71", "D-72", "D-74", "D-84", "D-85", "D-87", "D-88",
    "MGT-001", "AGT-006", "BVS-01", "BVS-02", "CVS-03",
)


def _trim_sentence(text: str, limit: int = 128) -> str:
    clean = re.sub(r"\s+", " ", str(text or "")).strip()
    if len(clean) <= limit:
        return clean
    for sep in ("。", "；", "，"):
        idx = clean.find(sep, 24, limit)
        if idx != -1:
            return clean[: idx + 1]
    return clean[: limit - 1].rstrip("，；： ") + "…"


def _make_entry(code: str, title: str, plain: str, pitfall: str, lineage_id: str) -> dict[str, str]:
    return {
        "code": code.strip(),
        "title": title.strip(),
        "plain": plain.strip(),
        "pitfall": pitfall.strip(),
        "lineage_id": lineage_id.strip(),
    }


def _default_pitfall_for_group(group: str) -> str:
    if "目标" in group or "范围" in group:
        return "范围边界与正式立项决定彼此独立，不可把零散信号或口头讨论当成授权。"
    if "事项" in group or "交付" in group:
        return "交付物验收完成不等于经营结果达标，会话结束也不等于事项结案。"
    if "原则" in group or "专家" in group or "能力" in group:
        return "选用能力或启用专家模板不等于自动获得企业经营授权，仍须按范围复核。"
    if "决定" in group or "履约" in group:
        return "提议、批准、预留资源与真实外部执行四步分离，不可混为一谈。"
    if "证据" in group or "结果" in group:
        return "单次交付回执或表面数据波动不等于因果增量贡献，须按观察窗独立复核。"
    return "该治理概念有严格边界，不可用日常口语简化而跳过独立核验或授权控制。"


def build_plain_glossary(bundle: dict[str, Any], story_ctx: dict[str, Any] | None = None) -> dict[str, dict[str, str]]:
    """Build complete plain-language glossary covering 350+ terms and engineering codes."""
    out: dict[str, dict[str, str]] = {}

    def put(key: str, entry: dict[str, str], *, overwrite: bool = True) -> None:
        k = key.strip()
        if k and (overwrite or k not in out):
            out[k] = entry

    # 1. All 106 CONTEXT.md terms + parenthesized aliases
    for g in bundle.get("glossary", []):
        term = str(g.get("term", "")).strip()
        desc = _trim_sentence(str(g.get("desc", "")), 140)
        avoid = str(g.get("avoid", "")).strip()
        pitfall = f"避免与「{avoid}」混用，两者在权责与状态边界上严格分离。" if avoid else _default_pitfall_for_group(str(g.get("group", "")))
        lid = f"glossary:{term}"
        short_title = re.sub(r"[（(][^）)]+[）)]", "", term).strip() or term
        entry = _make_entry(term, short_title, desc, pitfall, lid)
        put(term, entry)
        if short_title != term:
            put(short_title, _make_entry(short_title, short_title, desc, pitfall, lid), overwrite=False)
        for m in _PAREN_ALIAS_RE.finditer(term):
            alias = m.group(1).strip()
            put(alias, _make_entry(alias, short_title, desc, pitfall, lid), overwrite=False)
            if " " in alias:
                put(alias.replace(" ", ""), _make_entry(alias, short_title, desc, pitfall, lid), overwrite=False)
        if "K0–K8" in term:
            for k_alias in ("K0–K8", "K0-K8"):
                put(k_alias, _make_entry(k_alias, "知识可信度九级分层（K0–K8）", desc, pitfall, lid), overwrite=False)

    # 2. 12 Invariants (INV-01..12)
    for code, title, plain, pitfall in _INV_ROWS:
        put(code, _make_entry(code, title, plain, pitfall, code))

    # 3. 10 Domains (D01..D10)
    for dom in bundle.get("caps_info", {}).get("domains", []):
        did, dname, cnt = dom["id"], dom["name"], dom.get("capability_count", 0)
        plain_d, pit_d = _DOM_PLAIN.get(did, (f"覆盖「{dname}」领域的 {cnt} 项标准业务能力。", "不可跳过领域边界直接跨权限调用能力。"))
        put(did, _make_entry(did, f"{dname}（{cnt} 项能力）", plain_d, pit_d, did))

    # 4. K0..K8 & decay curves + M0..M4 ladder
    for code, title, plain, pitfall in _K_ROWS:
        put(code, _make_entry(code, title, plain, pitfall, "glossary:K0–K8 知识准入分层"))
    for code, title, plain, pitfall in _M_ROWS:
        put(code, _make_entry(code, title, plain, pitfall, "D-61"))
    put("M0-M4", out["M0→M4"])

    # 5. Store workflows ST-001..009
    for w in bundle.get("supply", {}).get("store_workflows", []):
        wid = w["id"]
        zh = w.get("zh_name") or w.get("slug", wid)
        price = w.get("unit_price_label") or w.get("price_label", "")
        tier_desc = "首发核心工作流（当前筹备待三人分权激活）" if w.get("tier") == "mvp" else ("二期规划工作流（当前占位锁定）" if w.get("tier") == "wave2_plus" else "已登记缺口项（永久禁签）")
        plain = f"商城标准工作流「{zh}」，{tier_desc}，定价口径：{price}。"
        pitfall = "当前按次真实扣费开关关闭（False），公开标价不代表已开启实扣或自动写外部店铺。"
        put(wid, _make_entry(wid, f"{zh}（商城工作流）", plain, pitfall, wid))

    # 6. All 53 immutable experts (MGT-001..003 + AGT-001..050)
    expert_pitfall = "席位编号固定不可增删第 54 席，启用模板不等于自动获得外部操作授权。"
    for e in bundle.get("experts", []):
        eid, alias, title, plane = e["id"], e["alias"], e["title"], e["plane"]
        role_kind = "管理决策监督席（只读聚合）" if eid.startswith("MGT-") else f"专业执行专家席（{e.get('sub_group') or plane}）"
        plain = f"花名「{alias}」，担任{title}，属于{role_kind}，按固定职责槽承接对应交付。"
        put(eid, _make_entry(eid, f"{alias} · {title}", plain, expert_pitfall, eid))

    # 7. Replay gates RG-01..07 & Runtime admission gates RT-01..05
    for code, (t, p, f) in _RG_PLAIN.items():
        put(code, _make_entry(code, t, p, f, code))
    for code, (t, p, f) in _RT_PLAIN.items():
        put(code, _make_entry(code, t, p, f, code))

    # 8. All 88 decisions (D-01..D-88)
    for d in bundle.get("decisions", []):
        did, dtitle = d["id"], d["title"]
        dec_txt = _trim_sentence(str(d.get("decision") or d.get("scheme") or dtitle), 132)
        pit = f"属于「{d.get('group', '经营架构')}」已生效裁决，下游实现与文档变更不得单边违背该口径。"
        put(did, _make_entry(did, dtitle, dec_txt, pit, did))

    # 9. Value streams (BVS-01..09, CVS-01..04), CB-FC-001..008, CB-V2-001..005
    streams = (story_ctx or {}).get("p04_mindmap", {}).get("streams", [])
    stream_by_id = {s["id"]: s for s in streams}
    for sid, (sname, splain) in _BVS_FALLBACK.items():
        s_obj = stream_by_id.get(sid)
        lead = f"由 {s_obj['lead']} 主责；" if s_obj and s_obj.get("lead") else ""
        nm = s_obj["name"] if s_obj and s_obj.get("name") else sname
        put(sid, _make_entry(sid, f"{nm}（价值流）", f"{lead}{splain}", "业务价值流不是部门名称，也不能当成固定线性步骤硬套。", sid))

    for cid, (ctitle, cplain) in _CB_FALLBACK.items():
        put(cid, _make_entry(cid, ctitle, cplain, "绑定清单属于跨端契约锁，未通过三权五门审核前不可私自切为可运行态。", cid))

    # 10. Cold-start bundles (BUNDLE-COLD-01..03) & 4 transition clocks (TR-*)
    for b in bundle.get("cold_start_bundles", []):
        bid = b["bundle_id"]
        plain = f"冷启动行业组合包「{b['name']}」，内含 {b['required_count']} 位必选专家席位，覆盖价值流 {b['flows']}。"
        put(bid, _make_entry(bid, f"{b['name']}（行业包）", plain, "安装行业包仅以只读方式挂载资源，自动化槽在当前阶段默认保持关闭。", bid))

    for cl in bundle.get("transition_clocks", []):
        pid = cl["policy_id"]
        desc = _trim_sentence(cl.get("description", ""), 120)
        plain = f"过渡期规则倒计时（截止 {cl['sunset_date']}，归属 {cl['owner_repo']}）：{desc}"
        put(pid, _make_entry(pid, f"过渡规则倒计时 · {cl.get('decision_ref') or pid}", plain, "过渡窗口到期前必须完成正式切换，不可无限期拖延旧兼容路径。", pid))

    # 11. High-frequency curated engineering terms & key capabilities (override for clearest phrasing)
    for code, title, plain, pitfall, lid in _ENG_ROWS:
        put(code, _make_entry(code, title, plain, pitfall, lid), overwrite=True)

    return out


def enrich_shards_plain_language(
    bundle: dict[str, Any],
    panorama: dict[str, Any],
    pm_studio: dict[str, Any],
    architecture: dict[str, Any],
    rd_workbench: dict[str, Any],
    catalog_index: dict[str, Any],
) -> dict[str, dict[str, str]]:
    """Inject plain-language glossaries and polish visible shard copy without altering denominators."""
    _ = rd_workbench
    full_glossary = build_plain_glossary(bundle, story_ctx=pm_studio)
    core_glossary = {k: full_glossary[k] for k in CORE_GLOSSARY_KEYS if k in full_glossary}

    panorama["plain_glossary_core"] = core_glossary
    catalog_index["plain_glossary"] = full_glossary
    catalog_index["plain_glossary_count"] = len(full_glossary)

    # Polish panorama telemetry cards (preserving exact id, value, badge, target_seat)
    caps = bundle["caps_info"]["capabilities"]
    p0_cnt = sum(1 for c in caps if c["priority"] == "P0")
    p1_cnt = sum(1 for c in caps if c["priority"] == "P1")
    p2_cnt = sum(1 for c in caps if c["priority"] == "P2")
    mgt_cnt = sum(1 for e in bundle["experts"] if e["id"].startswith("MGT-"))
    agt_cnt = sum(1 for e in bundle["experts"] if e["id"].startswith("AGT-"))
    epoch = panorama.get("contract_epoch", "1.5")
    pin_short = str(panorama.get("soul_pin_sha256", ""))[:16]
    c_cnt = bundle["pin"]["count"]
    schema_cnt = sum(1 for ct in bundle["pin"]["contracts"] if ct["kind"] == "schema")

    card_copy: dict[str, tuple[str, str, list[str]]] = {
        "decisions": (
            "重大决策总册",
            "86 项历史主册 + D-87/D-88 近期总规则",
            ["历史主册 D-01～D-86（86 项业务与系统拍板）", "D-87 八项全生态口径统一条款", "D-88 跨端标准 v1.4 运行协议裁决"],
        ),
        "glossary": (
            "全站统一业务词表",
            "含商城上架检查与客户端运行检查区分规则",
            ["唯一权威真源 CONTEXT.md（106 项定稿）", "统一业务、产品与研发语言，防止同名混用", "全站支持中文全文检索与悬停大白话解读"],
        ),
        "capabilities": (
            "标准业务能力目录",
            f"10 大业务领域 · 36 个子模块 · 核心 {p0_cnt}/增强 {p1_cnt}/预留 {p2_cnt}",
            [f"优先级拆解：核心 P0 {p0_cnt} / 增强 P1 {p1_cnt} / 预留 P2 {p2_cnt}", f"真实代码挂接：{bundle['caps_info']['trace_files']} 个文件 / {bundle['caps_info']['trace_symbols']} 个代码锚点", "三套统计口径独立展示，严禁跨表混算"],
        ),
        "experts": (
            "固定数字专家席位",
            f"{mgt_cnt} 位管理监督 + {agt_cnt} 位专业执行 · 24 个职责槽",
            ["MGT-001..003 管理监督席（只读汇总不直接改店）", "AGT-001..050 四类业务执行席位", "席位编号永久锁定，严禁随意新增第 54 席"],
        ),
        "contracts": (
            "跨端同步接口协议",
            f"跨端标准 v{epoch} · 防篡改指纹零漂移",
            [f"协议指纹锁：{pin_short}...", f"含 {schema_cnt} 份 Schema / 131 条错误码 / 24 条脱敏规则", "11 个云端工具接口（10 个已启用 + 1 个预留空桩）"],
        ),
        "gates": (
            "自动化质检与安全门禁",
            "核心安全红线 8/8 · 云端数据库质检 22/22",
            ["12 条不可违背工程红线（INV-01..12）", "云端数据库全量质检 22/22 通过（记录基线）", "平台底座 16 个施工包 / 25 条依赖边严格无环"],
        ),
    }
    for card in panorama.get("telemetry_cards", []):
        upd = card_copy.get(card.get("id", ""))
        if upd:
            card["label"], card["sub"], card["details"] = upd

    # Polish role guide cards (preserving exact id, role, target_seat, metrics)
    guide_copy: dict[str, tuple[str, str]] = {
        "guide-pm": (
            "商城上架与排期作战台",
            "一页看清 9 条商城工作流的正式点数定价、41 条原始流程分批排期、53 位数字专家分工与三人分权审核边界。",
        ),
        "guide-architect": (
            "安全红线与上下游关联图谱",
            "穿透查看 12 条不可违背的工程红线、88 项重大决策、10 大领域 108 项能力、平台建设依赖图与全站上下游血缘。",
        ),
        "guide-rd": (
            "接口协议与本地预检沙盒",
            f"核查 {c_cnt} 份跨端同步协议、131 条错误码、11 个工具接口、4 大精确核算器与 24 条脱敏规则，并在沙盒实测合规预检。",
        ),
    }
    for guide in panorama.get("role_guides", []):
        upd = guide_copy.get(guide.get("id", ""))
        if upd:
            guide["title"], guide["summary"] = upd

    # Upgrade P07 three evidence denominator labels (totals strictly preserved at 108)
    p07_labels = {
        "six_repo_audit": "① 历史代码积累厚度（六仓盘点 · METHOD=0）",
        "ctm_trace_status": "② 跨端代码校验接通率（CTM trace_status）",
        "ctm_evidence_status": "③ 规范文档与契约完备度（CTM evidence_status）",
    }
    for den in architecture.get("p07_convergence", {}).get("evidence_denominators_3", []):
        if den.get("id") in p07_labels:
            den["label"] = p07_labels[den["id"]]

    # Upgrade P14 DIS-01 title and left/right plain labels
    pairs = catalog_index.get("p14_disambiguation", {}).get("pairs_5", [])
    if pairs and pairs[0].get("id") == "DIS-01":
        pairs[0]["title"] = "商城上架七项准入检查 GATE-ADM-7D vs 客户端运行前七项环境检查 GATE-RUN-7D"
        pairs[0]["left_concept"] = "商城上架七项准入检查 GATE-ADM-7D"
        pairs[0]["right_concept"] = "客户端运行前七项环境检查 GATE-RUN-7D"

    return full_glossary
