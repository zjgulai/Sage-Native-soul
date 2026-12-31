/* Sage Native AgenticOS 全站术语悬停白话词典引擎（纯安全 DOM、零内边框、视口防溢出） */
(function (global) {
  'use strict';

  const TARGET_SELECTOR = '[data-lineage-id], [data-glossary-key], code, .mono, .pill, .chip-btn, .clock-id';
  const OPEN_DELAY_MS = 190;
  const CLOSE_DELAY_MS = 150;

  const SEED_ROWS = [
    ['INV-01', '经营结果大于工单验收', '经营事项才是最终考核标准；单张工单做完验收通过，不代表生意目标已经达成。', '误把交付完成当成业绩达标，跳过 14 天观察复核直接结案。', 'INV-01'],
    ['INV-02', '事项与工单严格分层', '上层经营事项管目标与结果（9 种状态），下层工单管具体交付（8 个阶段），两者不能混为一谈。', '把工单状态直接写回经营事项，造成状态机错乱或跳过观察期。', 'INV-02'],
    ['INV-03', '跨端协议单一真源', '跨端接口、字段、错误码与公式先在灵魂仓定稿并锁定指纹，云端商城与客户端按锁同步。', '下游单边改字段或枚举，导致客户端与云端接口协议漂移。', 'INV-03'],
    ['INV-04', '测试零静默跳过', '自动化质检必须完整跑通跨端契约校验，任何跳过测试都会直接判红拦停发布。', '通过跳过失败的跨端测试制造表面全绿。', 'INV-04'],
    ['INV-05', '卖家界面零内部代号泄漏', '面向卖家的页面与接口自动拦截 24 类内部代号、席位号、真实商品号与内部成本字段。', '在卖家页面或报错提示里直接露出 AGT-006、D04-05 或内部表名。', 'INV-05'],
    ['INV-06', '上架检查与运行检查分离', '商城上架七项准入检查与客户端运行七项环境灯严格分域，任一必选灯未亮即锁定暂停。', '把「商城已上架」当成「客户端已可直接自动运行」。', 'INV-06'],
    ['INV-07', '商城评测与企业上岗分离', '云端商城合成技术验证（M2）只证明包本身合格，绝不等于企业已批准真店上岗（M3/M4）。', '拿云端上架记录直接冒充企业内部职责胜任证据或动作授权。', 'INV-07'],
    ['INV-08', '三人分权互不兼任', '官方商城上架与发布验收强制三权分离：提报人、复核人、终裁人须为三位不同实名员工。', '由同一人既提交能力包又自己点击审核通过。', 'INV-08'],
    ['INV-09', '外部写封顶与超时必对账', '外部店铺改价、调预算等高危写权限按等级封顶；遇超时状态不明时必须先核账再处理。', '把网络超时当失败立刻重发，导致重复改价或重复扣费。', 'INV-09'],
    ['INV-10', '资金算账禁用大模型心算', '毛利、保本广告回报、运费、合规阈值与采购阶梯价必须走确定性纯函数，缺参即拒算。', '让大模型口算或用普通浮点数算钱，导致精度误差或编造报价。', 'INV-10'],
    ['INV-11', '三类开关解耦与零停机升级', '套餐开售、沙盒供给激活、按次实扣与写穿透三条轨道解耦；数据库升级只增不删零停机。', '把沙盒激活当成真钱实扣开闸，或升级库表时锁表中断服务。', 'INV-11'],
    ['INV-12', '净室合规与桌面零遥测', '禁抽红灯源、真实商品号与本机路径严禁入仓；桌面客户端启动 30 秒内零后台静默上报。', '把未清洗受限素材带入代码库，或在桌面端偷跑埋点上报。', 'INV-12'],
    ['D01', '经营目标与治理域', '管企业目标、租户边界、范围配置与跨事项冲突统筹，是整个系统的顶层方向盘。', '把治理租户与计费账户混成同一张表。', 'D01'],
    ['D02', '需求洞察与新品立项域', '管评论分析、需求证据采集与新品商业立项验证，确保先有证据再投入。', '把零散市场信号直接当成立项决定。', 'D02'],
    ['D03', '研发实现与市场准入域', '管产品实现、合规核查与跨市场准入建档，守住当地禁限售底线。', '拿单站点合规档案直接当成全市场准入凭证。', 'D03'],
    ['D04', '商品内容与目录脱敏域', '管商品页内容改版、目录导购与 24 条对外脱敏规则，保证卖家面零内部黑话。', '在卖家可见文案里透出内部能力号或研发术语。', 'D04'],
    ['D05', '采购寻源与跨境履约域', '管供应商寻源、阶梯采购、补货预测与头程物流履约，守住库存与交期。', '把未确认的口头交期当成确定履约承诺。', 'D05'],
    ['D06', '广告投放与品牌增长域', '管广告异动诊断、品牌内容、达人协作与店铺复购增长。', '凭单日波动盲目调高预算，忽略观察窗归因。', 'D06'],
    ['D07', '客诉售后与体验复盘域', '管售前售后补救、情绪监测与退货归因，把高频差评反哺到商品改进。', '只做个案退款，不把共性退货根因回流改版。', 'D07'],
    ['D08', '权限审批与独立保障域', '管授权审批、独立复核、幂等防重与停跑/释额双轨对账。', '把任务停跑当成额度已退回，或跳过独立复核。', 'D08'],
    ['D09', '经营分析与确定性核算域', '管确定性财务运费核算、知识保鲜衰减与跨端证据追溯。', '用 AI 心算代替确定性核算函数，或跨表混算统计分母。', 'D09'],
    ['D10', '平台连接与装配底座域', '管工具网关、能力装配、发版列车与运行底座，支撑三端协同。', '不更新跨端指纹锁就私自改单端接口协议。', 'D10'],
    ['D04-05', '卖家隐私与内部代号 24 条脱敏规则', '服务端与客户端双重拦截 24 类内部代号、席位号、真实商品号和内部成本词。', '只做前端遮挡，忘了接口返回值仍携带内部编号。', 'D04-05'],
    ['K0', 'K0 法规与官方硬规则', '法律法规与平台官方底线规则，可信度最高。', '未经复核用经验总结覆盖官方硬法规。', 'glossary:K0–K8 知识准入分层'],
    ['K1', 'K1 平台官方操作文档', '平台正式发布的卖家政策与接口规范原文。', '把二手攻略当成平台官方原文。', 'glossary:K0–K8 知识准入分层'],
    ['K2', 'K2 权威标准与冻结口径', '行业公认标准及经治理冻结的企业指标口径。', '拿未冻结草案口径参与正式经营汇报。', 'glossary:K0–K8 知识准入分层'],
    ['K3', 'K3 企业已验证规则', '经企业真实或对照试跑验证后正式发布的内部 SOP。', '未经范围验证直接把外源方法升格为 K3。', 'glossary:K0–K8 知识准入分层'],
    ['K4', 'K4 独立复核通过的经验', '带明确适用条件与边界的复用经验资产。', '忽略类目和站点前提跨市场硬套。', 'glossary:K0–K8 知识准入分层'],
    ['K5', 'K5 结构化复盘案例', '来自业务复盘与对照实验的案例结论，需定期保鲜复查。', '过期后不复验仍当高权重依据。', 'glossary:K0–K8 知识准入分层'],
    ['K6', 'K6 公开行业方法论', '专业研究报告与整理后的通用分析框架。', '把通用框架直接当成本店确定结论。', 'glossary:K0–K8 知识准入分层'],
    ['K7', 'K7 学术论文原型卡', '论文与候选库提炼的原始方法思路，保鲜期较短。', '跳过清洗验证直接面向卖家上线。', 'glossary:K0–K8 知识准入分层'],
    ['K8', 'K8 原始社区反馈与草稿', '零散原声或临时工作草稿，可信度最低。', '把未核实的草稿直接写入正式知识库。', 'glossary:K0–K8 知识准入分层'],
    ['K0-K2', 'K0–K2 法规与官方基线层', '最高可信度层，半衰期 180 天，衰减低于 0.50 须复核。', '以为官方规则永久不变而不做版本追踪。', 'glossary:K0–K8 知识准入分层'],
    ['K3-K4', 'K3–K4 企业已验证规则层', '企业沉淀的标准规则，半衰期 270 天，受经营范围约束。', '跨品牌复用时不重核适用范围。', 'glossary:K0–K8 知识准入分层'],
    ['K5-K6', 'K5–K6 行业经验与案例层', '中等保鲜度方法案例，半衰期 135 天，过期标待复验。', '继续把已降权的过期案例当高可信依据。', 'glossary:K0–K8 知识准入分层'],
    ['K7-K8', 'K7–K8 论文原矿与草稿层', '候选原矿层，半衰期仅 75 天，严禁直接作为正式交付依据。', '跳过 M0→M4 晋升阶梯直接上线。', 'glossary:K0–K8 知识准入分层'],
    ['M0', 'M0 原始素材阶段', '刚从论文或外源仓采集的原始卡片，仅限内部参考不可直接运行。', '把 M0 数量当成已上线可运行产品数。', 'D-61'],
    ['M1', 'M1 合规重写与协议对齐', '完成版权核查、净室重写并补齐跨端契约字段的候选包。', '写完清单就跳过合成夹具验证。', 'D-61'],
    ['M2', 'M2 云端模拟验证通过', '已通过合成数据和五道硬门禁校验，达到商城技术准入标准。', '把云端 M2 误当成企业真店胜任（M3/M4）。', 'D-61'],
    ['M3', 'M3 企业受控试跑验收', '在企业限定范围内完成只读观察或影子对照，形成首轮胜任证据。', '试跑一次就直接全店铺放开自动写权限。', 'D-61'],
    ['M4', 'M4 企业实战胜任 SOP', '经多轮复核证实稳定达标、可在授权边界内持续履责的正式能力。', '平台政策变动后不复验继续盲目沿用。', 'D-61'],
    ['M0→M4', '能力五级成熟度认证', '能力资产从 M0 原始素材 → M1 合规重写 → M2 模拟验证 → M3 受控试跑 → M4 实战胜任的逐级通关阶梯。', '跳过中间验证直接把原始素材报成可上线成品。', 'D-61'],
    ['ST-001', '工业级内容审核（商城工作流）', '首发核心流，标价 10 Credits/图，用于图文与宣称合规审核；已过三权五门正式上架。', '注意：当前按次真实扣费开关关闭（LIVE_CHARGE=False），不会产生真钱实扣。', 'ST-001'],
    ['ST-002', '商品分镜（商城工作流）', '已过三权五门正式上架，标价 300 Credits/次，聚焦商品短视频与主图分镜脚本生成。', '注意：当前按次真实扣费开关关闭（LIVE_CHARGE=False），避免缺关键帧时虚构画面镜头。', 'ST-002'],
    ['ST-003', '外部数据采集（商城工作流）', '首发核心流，标价 20 Credits/次，受控采集公开评价与商品数据；已过三权五门正式上架。', '注意：采集范围受配额与合法公开边界限制，且 LIVE_CHARGE=False 不扣真钱。', 'ST-003'],
    ['ST-004', '广告诊断（商城工作流）', '首发核心流，标价 200 Credits/次，只读排查近 30 天广告转化异动；已过三权五门正式上架。', '注意：仅输出只读诊断建议，避免误当自动修改广告预算（LIVE_CHARGE=False）。', 'ST-004'],
    ['ST-005', '爆款复刻（商城工作流）', '已过三权五门正式上架，标价 300 Credits/次，拆解高转化结构并合规改写。', '注意：当前按次实扣关闭（LIVE_CHARGE=False），低样本自动触发零扣保护，避免误当已扣真钱。', 'ST-005'],
    ['ST-006', '用户情绪分析（商城工作流）', '首发核心流，标价 200 Credits/次，对客户评论做情绪倾向与痛点聚类。', '当前按次实扣关闭，情绪分布须结合来源差异解读。', 'ST-006'],
    ['ST-007', 'VOC 机会点洞察（商城工作流）', '首发核心流，标价 200 Credits/次，串联差评根因与商品页改版机会。', '洞察报告验收不等于商品页转化已经提升。', 'ST-007'],
    ['ST-008', 'VOC NPS 测算（商城工作流）', '首发核心流，标价 150 Credits/次，量化口碑净推荐值趋势。', '需在相同口径与时间窗下对比，不可跨店混算。', 'ST-008'],
    ['ST-009', '跨站定价复盘（已登记缺口项）', '明确登记的供给缺口项（永久禁签），用于承接需求反馈而非可运行流。', '严禁为显式缺口项强行生成可执行挂载方案。', 'ST-009'],
    ['GATE-ADM-7D', '商城上架七项准入检查', '能力包进入商城目录前必过的七项治理审核（许可、签名、安全、独立验收、授权、依赖、有效期）。', '把商城上架通过误认为客户端马上就能自动派发运行。', 'glossary:供给准入七维门禁（GATE-ADM-7D）'],
    ['GATE-RUN-7D', '客户端运行前七项环境检查', '能力包安装到客户端后的七盏实时独立绿灯，缺任一必选灯即自动锁停。', '把七盏灯简化成一个总开关，遮盖授权或兼容问题。', 'glossary:运行就绪七维门禁（GATE-RUN-7D）'],
    ['RG-01', '历史回放校验 RG-01：事件连续性', '回放事项事件时核验顺序、幂等键与必填上下文连续无断链。', '跳过缺失事件硬拼状态，掩盖历史断层。', 'RG-01'],
    ['RG-02', '历史回放校验 RG-02：防跳结案', '核验交付验收后是否完整走过观察期与经营结果复核，禁止直跳结案。', '把工单完成直接当成经营事项达标。', 'RG-02'],
    ['RG-03', '历史回放校验 RG-03：独立复核', '核验复核方是否真正独立且披露了同源敞口风险。', '用同一模型重跑冒充独立复核。', 'RG-03'],
    ['RG-04', '历史回放校验 RG-04：风险承接留痕', '核验真人限时风险放行时是否原样保留了原始保障结论与止损条件。', '放行后篡改原本的退回或补证结论。', 'RG-04'],
    ['RG-05', '历史回放校验 RG-05：防重与超时对账', '核验外部动作具备唯一幂等键，超时挂起态在重试前完成了对账。', '网络超时后直接重发造成重复执行。', 'RG-05'],
    ['RG-06', '历史回放校验 RG-06：停跑释额双轨', '核验任务物理停跑事实与额度释放/退费流水是否分开记账。', '把任务停跑当成额度已自动退回。', 'RG-06'],
    ['RG-07', '历史回放校验 RG-07：未结责任闭环', '核验结案或重开时是否妥善接续全部未结责任，杜绝责任悬空。', '归档时把未履行的承诺顺手清零。', 'RG-07'],
    ['RT-01', '运行准入校验 RT-01：范围与账户', '执行前强制核验经营范围六维元组与显式计费账户，缺项即拦停。', '缺账户头时静默退回个人账户扣费。', 'RT-01'],
    ['RT-02', '运行准入校验 RT-02：七灯全绿', '核验客户端 GATE-RUN-7D 七盏环境灯，缺必选灯锁定 partial_blocked。', '只看开关已开就放行自动派发。', 'RT-02'],
    ['RT-03', '运行准入校验 RT-03：写权限封顶', '按 WR-L0..L4 检查是否越界写外部店铺，未受控平行入口自动封顶 WR-L1。', '在只读流程中夹带外部店铺写操作。', 'RT-03'],
    ['RT-04', '运行准入校验 RT-04：确定性核算', '涉及资金、运费与合规阈值时强制调用纯函数核算，缺参即拒算。', '允许大模型口算价格或利润数字。', 'RT-04'],
    ['RT-05', '运行准入校验 RT-05：脱敏与回执', '对外输出前强制过 D04-05 24 条脱敏规则并校验 24h 幂等回执。', '把内部错误堆栈或代号直接露给卖家。', 'RT-05'],
    ['Epoch 1.6', '跨端接口标准 v1.6', '灵魂仓现行锁定的跨端契约纪元（51 份受锁契约 / 27 份 Schema），增量纳入 D-69.1 桌面手机验证码首登静默建档 v2 契约簇，既有前 48 份零字节改动。', '误区：私自改动既有 48 份受锁契约或跳过 SHA-256 指纹锁单边修改接口字段。', 'docs/contracts/contracts-pin.json'],
    ['Epoch v1.6', '跨端接口标准 v1.6', '现行受锁跨端协议版本（51 份受锁契约 / 27 份 Schema，防篡改指纹一致），增量纳入 identity-provisioning-v2 契约簇；Sanbao v0.4.1 保持 D-84 44/44 子集过渡窗，Sage-2.0 锁步消费。', '注意：既有 [0..47] 受锁契约保持零字节改动，严禁把过渡窗口误当永久免同步。', 'docs/contracts/contracts-pin.json'],
    ['Epoch 1.5', '跨端接口标准 v1.5（SDP-01 晋升基线）', 'SDP-01 数据底座契约晋升纪元（48 份受锁契约 / 26 份 Schema），作为 Epoch 1.6 前 48 项严格不可变子集。', '误区：私自改动既有 48 份受锁契约或跳过 SHA-256 指纹锁单边修改接口字段。', 'docs/contracts/contracts-pin.json'],
    ['Epoch v1.5', '跨端接口标准 v1.5（SDP-01 晋升基线）', '正式纳入四大 SDP-01 数据底座契约的受锁协议版本（48 份受锁契约 / 26 份 Schema），现已增量演进至 Epoch v1.6（51/51）。', '注意：既有 48 份受锁契约保持零字节改动，严禁把过渡窗口误当永久免同步。', 'docs/contracts/contracts-pin.json'],
    ['Epoch 1.4', '跨端接口标准 v1.4（桌面端过渡子集）', '历史封口契约版本（锁定 44 份协议指纹零漂移），当前桌面端 Sanbao 按 D-84 处于 44/44 子集过渡窗口。', '单边改动某个仓库的接口字段而不同步刷新跨端指纹锁。', 'docs/contracts/contracts-pin.json'],
    ['Epoch v1.4', '跨端接口标准 v1.4（桌面端过渡子集）', '历史封口跨端协议版本（44 份受锁契约，作为 Epoch 1.5 前 44 项严格不可变子集）。', '混用未受控旧纪元字段导致跨端校验拒签。', 'docs/contracts/contracts-pin.json'],
    ['R-Wave-2', '当前阶段：首发核心链路已就绪', '三端协议与核心能力链路已对齐，正处于三人分权上架前的商业实扣保护阶段。', '把当前阶段误认为已开放真钱按次扣费与自动改店。', 'D-88'],
    ['WR-L2..L4', '外部高风险自动写权限（默认关闭）', '指系统直接改外部店铺价格、广告预算等高风险写操作；当前阶段全部关闭，仅开放只读分析。', '误以为接入店铺只读分析就会自动改价或扣广告费。', 'INV-09'],
    ['WR-L0..L4', '外部写操作五级风险梯度', '从 WR-L0 纯只读到 WR-L4 边界内自动执行的五级控制阶梯，未纳管入口自动封顶 WR-L1。', '把外部写等级与管理审批权限混为一谈。', 'INV-09'],
    ['SoD', '三人分权互不兼任审核', '官方商城上架实行提报、复核、终裁三人相互独立，防止既当运动员又当裁判员。', '同一员工既提交能力包又自己审批上线。', 'INV-08'],
    ['is_staff', '官方实名审核员账号', '用于三人分权评审的实名员工账号（职音提报 / 李梁复核 / 周健终裁），互不兼任。', '用公共测试账号走完三步官方审批。', 'INV-08'],
    ['CTM', '跨端代码追溯清单', '记录 108 项能力与决策、协议、代码文件、测试和门禁脚本关联关系的机器台账。', '把 CTM 指标与六仓历史盘点直接混算或相减。', 'docs/contracts/bindings/capability-trace-manifest.v1.json'],
    ['trace_status', '跨端代码校验接通率状态', 'CTM 中标记能力是否已挂接真实代码符号、测试与门禁文件的状态维度。', '拿代码接通率直接冒充业务上线完成率。', 'docs/contracts/bindings/capability-trace-manifest.v1.json'],
    ['StoreRun', '商城单次工作流执行记录', '在云端商城发起一次工作流调用产生的受控运行实例，带报价单、幂等键与交付回执。', '把一次工作流跑通当成整个经营目标已盈利结案。', 'sage_run'],
    ['Idempotency-Key', '24 小时防重提交凭证键', '调用报价、运行或回执接口附带的唯一防重键，确保网络重发不会重复扣点或建两单。', '每次重试都换新键，触发重复扣费。', 'sage_run'],
    ['#WO-*', '具体交付工单编号', '追踪单次专业任务的工单号；工单验收后仍须回到经营事项做 14 天经营结果复核。', '以为工单关单了就不用再盯店铺真实结果。', 'INV-01'],
    ['INDETERMINATE_MISSING_INPUT', '缺必填参数诚实拒算信号', '确定性核算器在缺少成本、尺寸或税率等必要输入时返回的标准拒算码，绝不让 AI 猜数。', '缺参数时硬填假成本算毛利，误导商业决策。', 'INV-10'],
    ['AccessPlan', '客户端版本化安装清单', '云端签发给桌面端的安装方案，写明要挂载的资产、必选边界与校验摘要。', '绕过清单直接手工把脚本丢进客户端运行。', 'docs/contracts/sage-access-plan-v1.schema.json'],
    ['AccessReceipt', '客户端分项安装核验回执', '桌面端安装后回传的四态核验回执；必选组件未全绿时整方案锁定 partial_blocked。', '忽略回执里的部分阻断告警，直接报安装成功。', 'docs/contracts/sage-access-plan-v1.schema.json'],
    ['.sagepack', '官方签名只读能力资产包', '用 Ed25519 数字签名封装的标准知识与能力包，客户端用内置公钥环验签后只读挂载。', '信任包里自带的公钥字段或试图本地篡改官方包。', 'docs/contracts/schemas/sage-artifact-bundle-v1.schema.json'],
    ['DEV-10', '平台运营与合规底座工程', '涵盖零停机迁移、计费账务、可观测与合规的 16 个底座施工包（25 条依赖边无环）。', '只做界面功能而跳过迁移、对账和审计底座。', 'D-81'],
    ['UD-29', '商业定价与毛利冻结参数', '已冻结的 SaaS 套餐与弹性点数包参数锁（1 Credit=0.10 元、成本上限 25%、毛利≥75%）。', '把套餐冻结开售误当成按次工作流实扣也已解封。', 'UD-29'],
    ['STORE_WORKFLOW_LIVE_CHARGE_ENABLED', '工作流按次真实扣费开关', '当前硬锁为 False：试用跑通流程零真实扣点，待第四阶段财税与写穿透验收后再解封。', '看到页面标价就误以为现在会实时扣真钱。', 'INV-11'],
    ['MGT-001', '总览 · 经营总控（管理席）', '管理决策平面只读聚合席位，负责跨事项态势总览与资源统筹，不直接执行外部改店。', '席位编号固定不可增删第 54 席，管理席不替代专业复核。', 'MGT-001'],
    ['AGT-006', '听澜 · 消费者需求与评论研究专家', '专业执行席位，主责客户评论洞察、差评根因聚类与商品页改版机会提炼。', '席位编号固定不可增删第 54 席，启用模板不等于自动获得外部操作授权。', 'AGT-006'],
    ['D-54', '6×4 企业知识分层治理裁决', '确立横向 6 类归属域 × 纵向 4 层成熟度知识体系，官方包强制只读防污染。', '把临时工作草稿直接混进正式冻结口径库。', 'D-54'],
    ['D-60', '职责胜任三实体物理分域裁决', '确立企业控制面胜任证据与云端商城 M2 上架台账物理分库，严禁混认。', '拿云端上架通过记录直接替代企业上岗授权。', 'D-60'],
    ['D-61', '六仓能力基线与外源池裁决', '锁定六仓能力基线与 M0→M4 晋升阶梯，外源仓库仅作候选供给不改能力分母。', '把外源候选仓库直接算进已落地能力总数。', 'D-61'],
    ['D-68', '跨产品契约单一真源裁决', '指定灵魂仓 docs/contracts/ 为三端唯一契约真源并实行 SHA-256 指纹锁。', '在下游仓库私自改接口而不回灵魂仓更新锁。', 'D-68'],
    ['D-70', '治理租户与计费账户物理分离', 'Tenant 管组织权限与数据隔离，BillingAccount 管账务与点数，缺账户头必须拒收。', '把治理租户和计费账户混表或静默回退个人账户。', 'D-70'],
    ['D-71', '桌面端令牌作用域拆分裁决', '细化桌面 Bearer JWT 作用域与写操作边界，高危治理写作用域受过渡时钟控制。', '用宽泛万能令牌让只读桌面端获得后台写权限。', 'D-71'],
    ['D-72', '三端鉴权通路收敛裁决', '收敛为桌面 Bearer JWT、浏览器 Session+CSRF、工具 API Key 三条隔离通道。', '在桌面 API 里偷偷回退接受浏览器 Cookie。', 'D-72'],
    ['D-74', 'AccessPlan 桌面实现与深链裁决', '规范桌面端按版本化 AccessPlan 装配五类资源，并严控深链单参数校验。', '放行旧版遗留深链路由或跳过摘要校验直接安装。', 'D-74'],
    ['D-84', '三仓锁步发版列车裁决', '规定按灵魂仓→云端商城→客户端五站顺序锁步发版，异常按 R1–R4 分级止损。', '跳站抢先发布下游客户端，引发跨端契约不兼容。', 'D-84'],
    ['D-85', '首链闭环与专家组合裁决', '聚焦评论洞察→Shopify 商品页改版首条业务链，并实行合成夹具与评测集物理隔离。', '把首链合成夹具与独立评测题库混在一起算通过率。', 'D-85'],
    ['D-87', '八项宪法口径统一总裁决', '统一双层状态机、RG/RT 拆号、三开关解耦、RACI 隔离与 6×4 知识体系。', '沿用被 D-87 覆盖的历史旧口径。', 'D-87'],
    ['D-88', 'Epoch 1.4 运行时契约封口裁决', '正式签发 44 份受锁契约 v1.4，明确经营范围双层解耦与过渡时钟窗口。', '把 v1.4 协议完备误当成 Wave 4 真钱实扣已开闸。', 'D-88'],
  ];

  const store = Object.create(null);
  const normIndex = Object.create(null);

  function normalizeKey(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function registerEntry(key, entry) {
    if (!key || !entry || typeof entry !== 'object') return;
    const cleanKey = String(key).trim();
    if (!cleanKey) return;
    const item = {
      code: String(entry.code || cleanKey),
      title: String(entry.title || cleanKey),
      plain: String(entry.plain || ''),
      pitfall: String(entry.pitfall || '该工程概念有严格治理边界，不可按日常口语泛化替代正式复核或授权。'),
      lineage_id: String(entry.lineage_id || cleanKey),
    };
    store[cleanKey] = item;
    normIndex[normalizeKey(cleanKey)] = item;
    if (item.code && item.code !== cleanKey) normIndex[normalizeKey(item.code)] = item;
  }

  for (let i = 0; i < SEED_ROWS.length; i += 1) {
    const r = SEED_ROWS[i];
    registerEntry(r[0], { code: r[0], title: r[1], plain: r[2], pitfall: r[3], lineage_id: r[4] });
  }

  function ingest(map) {
    if (!map || typeof map !== 'object') return count();
    const keys = Object.keys(map);
    for (let i = 0; i < keys.length; i += 1) registerEntry(keys[i], map[keys[i]]);
    refresh();
    return count();
  }

  function count() {
    return Object.keys(store).length;
  }

  function directLookup(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    if (store[s]) return store[s];
    const nk = normalizeKey(s);
    if (normIndex[nk]) return normIndex[nk];
    if (s.indexOf('glossary:') === 0) {
      const bare = s.slice(9).trim();
      return store[bare] || normIndex[normalizeKey(bare)] || null;
    }
    if (s === 'docs/contracts/contracts-pin.json' || s === 'contracts-pin.json') {
      return store['Epoch 1.6'] || store['Epoch 1.5'] || store['Epoch 1.4'] || null;
    }
    if (s === 'docs/contracts/bindings/capability-trace-manifest.v1.json') {
      return store.CTM || null;
    }
    if (s === 'docs/contracts/sage-access-plan-v1.schema.json') {
      return store.AccessPlan || null;
    }
    if (s === 'docs/contracts/schemas/sage-artifact-bundle-v1.schema.json') {
      return store['.sagepack'] || null;
    }
    return null;
  }

  const TOKEN_PATTERNS = [
    /GATE-(?:ADM|RUN)-7D/i,
    /INDETERMINATE_MISSING_INPUT/,
    /STORE_WORKFLOW_LIVE_CHARGE_ENABLED/,
    /STORE_SUPPLY_ACTIVATION_ENABLED/,
    /TR-[A-Z0-9-]+/,
    /BUNDLE-COLD-0[1-3]/,
    /CB-(?:FC|V2)-\d{3}/,
    /Epoch\s*v?1\.[456]/i,
    /R-Wave-2/i,
    /WR-L[0-4]\.\.L[0-4]/,
    /MDT-L[0-4]\.\.L[0-4]/,
    /M0\s*[→\-]\s*M4/,
    /K[0-8][-–]K[0-8]/,
    /INV-(?:0[1-9]|1[0-2])/,
    /ST-00[1-9]/,
    /(?:AGT|MGT)-\d{3}/,
    /(?:RG|RT)-0[1-7]/,
    /(?:BVS|CVS)-0[1-9]/,
    /D(?:0[1-9]|10)-\d{2}/,
    /\bD-(?:0[1-9]|[1-7][0-9]|8[0-8])\b/,
    /\bD(?:0[1-9]|10)\b/,
    /\bLOOP-0[1-8]\b/,
    /\bM(?:0[1-9]|1[0-3])\b/,
    /\bSVC-0[1-8]\b/,
    /\bWP-(?:D\d{2}-\d{2}|ST-DISCOVERY)\b/,
    /\bUD-(?:0[1-9]|[12]\d|30)\b/,
    /\bGAP-(?:0[1-9]|1\d|20)\b/,
    /\b(?:SOUL-2[67]|STORE-16|XREPO-0[26])\b/,
    /\b(?:K[0-8]|M[0-4])\b/,
    /Idempotency-Key/i,
    /X-Billing-Account/i,
    /OperatingScope/,
    /AccessReceipt|AccessPlan/,
    /\.sagepack/,
    /StoreRun/,
    /trace_status|evidence_status|partial_blocked|unknown_timeout/,
    /is_staff/,
    /\b(?:SoD|CTM|DEV-10|UD-29)\b/,
    /#WO-[A-Za-z0-9*_-]*/,
  ];

  function dynamicFallback(token) {
    if (/^#WO-/i.test(token)) return store['#WO-*'] || null;
    if (/^AGT-\d{3}$/.test(token)) {
      return {
        code: token,
        title: '专业执行专家席位 · ' + token,
        plain: '53 位固定数字专家编制中的专业执行席位，按职责槽承接可验证的专业交付。',
        pitfall: '席位编号固定不可增删第 54 席，启用模板不等于自动获得外部操作授权。',
        lineage_id: token,
      };
    }
    if (/^MGT-00[1-3]$/.test(token)) {
      return {
        code: token,
        title: '管理决策监督席位 · ' + token,
        plain: '管理平面只读聚合席位，负责跨事项态势统筹与风险把关，不直接执行外部改店。',
        pitfall: '席位编号固定不可增删第 54 席，管理席不替代独立复核与审批授权。',
        lineage_id: token,
      };
    }
    if (/^D(?:0[1-9]|10)-\d{2}$/.test(token)) {
      const dom = token.slice(0, 3);
      return {
        code: token,
        title: '标准原子能力 · ' + token,
        plain: '隶属 ' + dom + ' 能力域的 MECE 标准业务能力单元，通过跨端协议与职责槽落地。',
        pitfall: '能力已登记或完成文档规划，不代表已在生产环境放开外部自动写权限。',
        lineage_id: token,
      };
    }
    return null;
  }

  function lookup(raw) {
    const hit = directLookup(raw);
    if (hit) return hit;
    const text = String(raw || '').trim();
    if (!text || text.length > 180) return null;
    for (let i = 0; i < TOKEN_PATTERNS.length; i += 1) {
      const m = text.match(TOKEN_PATTERNS[i]);
      if (m) {
        const tok = m[0].replace(/\s*→\s*/, '→').replace(/\s+/g, ' ');
        const found = directLookup(tok) || dynamicFallback(tok);
        if (found) return found;
      }
    }
    return null;
  }

  function resolveEntryForElement(el) {
    if (!el || !el.getAttribute) return null;
    const explicitKey = el.getAttribute('data-glossary-key');
    if (explicitKey) {
      const e0 = lookup(explicitKey);
      if (e0) return e0;
    }
    const txt = (el.textContent || '').trim();
    if (txt && txt.length <= 120) {
      const e1 = directLookup(txt);
      if (e1) return e1;
    }
    const lin = el.getAttribute('data-lineage-id');
    if (lin) {
      const e2 = directLookup(lin);
      if (e2) return e2;
    }
    if (txt && txt.length <= 140) {
      const e3 = lookup(txt);
      if (e3) return e3;
    }
    if (lin) {
      const e4 = lookup(lin);
      if (e4) return e4;
    }
    return null;
  }

  let popoverEl = null;
  let activeTrigger = null;
  let openTimer = null;
  let closeTimer = null;
  let observer = null;

  function clearTimers() {
    if (openTimer) { global.clearTimeout(openTimer); openTimer = null; }
    if (closeTimer) { global.clearTimeout(closeTimer); closeTimer = null; }
  }

  function elCreate(tag, cls, text, styles) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (styles) Object.assign(node.style, styles);
    return node;
  }

  function ensurePopover() {
    if (popoverEl && popoverEl.parentNode) return popoverEl;
    const existing = document.getElementById('plain-glossary-popover');
    if (existing) {
      popoverEl = existing;
    } else {
      popoverEl = elCreate('aside', 'plain-glossary-popover', null);
      popoverEl.id = 'plain-glossary-popover';
      popoverEl.setAttribute('role', 'tooltip');
      popoverEl.setAttribute('aria-live', 'polite');
      popoverEl.hidden = true;
      document.body.appendChild(popoverEl);
    }
    popoverEl.addEventListener('mouseenter', function () {
      if (closeTimer) { global.clearTimeout(closeTimer); closeTimer = null; }
    });
    popoverEl.addEventListener('mouseleave', scheduleHide);
    return popoverEl;
  }

  function hide() {
    clearTimers();
    activeTrigger = null;
    if (popoverEl) popoverEl.hidden = true;
  }

  function scheduleHide() {
    if (openTimer) { global.clearTimeout(openTimer); openTimer = null; }
    if (closeTimer) global.clearTimeout(closeTimer);
    closeTimer = global.setTimeout(function () {
      closeTimer = null;
      activeTrigger = null;
      if (popoverEl) popoverEl.hidden = true;
    }, CLOSE_DELAY_MS);
  }

  function positionPopover(pop, anchorEl) {
    const vw = global.innerWidth || document.documentElement.clientWidth || 1024;
    const vh = global.innerHeight || document.documentElement.clientHeight || 768;
    const margin = 12;
    const rect = anchorEl.getBoundingClientRect();
    const popW = Math.min(340, Math.max(240, vw - margin * 2));
    Object.assign(pop.style, { width: popW + 'px', maxWidth: 'calc(100vw - 24px)', position: 'fixed', left: margin + 'px', top: margin + 'px' });
    pop.hidden = false;

    const popRect = pop.getBoundingClientRect();
    const popH = popRect.height || 180;
    const actualW = popRect.width || popW;

    let left = rect.left + rect.width / 2 - actualW / 2;
    if (left < margin) left = margin;
    if (left + actualW > vw - margin) left = Math.max(margin, vw - actualW - margin);

    let top = rect.bottom + 8;
    if (top + popH > vh - margin) {
      const above = rect.top - popH - 8;
      top = above >= margin ? above : Math.max(margin, vh - popH - margin);
    }
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  function renderPopoverContent(pop, entry) {
    while (pop.firstChild) pop.removeChild(pop.firstChild);

    const head = elCreate('div', 'pgp-head', null, { border: 'none', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' });
    head.appendChild(elCreate('strong', 'pgp-title', entry.title, { border: 'none', fontSize: '14px', lineHeight: '1.35', color: '#0D253D' }));
    head.appendChild(elCreate('span', 'pill pill-info mono pgp-code', entry.code, { border: 'none', flexShrink: '0' }));
    pop.appendChild(head);

    const plainBox = elCreate('div', 'pgp-plain-box', null, { border: 'none', marginBottom: '10px' });
    plainBox.appendChild(elCreate('div', 'pgp-label', '一句话大白话解释', { border: 'none', fontSize: '11px', fontWeight: '700', color: '#5B718B', marginBottom: '3px' }));
    plainBox.appendChild(elCreate('p', 'pgp-plain', entry.plain, { border: 'none', margin: '0', fontSize: '13px', lineHeight: '1.55', color: '#0D253D' }));
    pop.appendChild(plainBox);

    const pitBox = elCreate('div', 'pgp-pitfall', null, { border: 'none', background: '#FFF3D6', color: '#663C00', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px', fontSize: '12px', lineHeight: '1.5' });
    pitBox.appendChild(elCreate('div', 'pgp-pitfall-label', '常见误区提醒', { border: 'none', fontWeight: '700', marginBottom: '2px' }));
    pitBox.appendChild(elCreate('div', 'pgp-pitfall-text', entry.pitfall, { border: 'none' }));
    pop.appendChild(pitBox);

    const foot = elCreate('div', 'pgp-foot', null, { border: 'none', display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '8px' });
    const readBtn = elCreate('button', 'btn-secondary pgp-read-action', '精读原文章节 →', { border: 'none', fontSize: '12.5px', padding: '7px 11px' });
    readBtn.type = 'button';
    readBtn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      hide();
      if (global.SoulDeeplinkTour && typeof global.SoulDeeplinkTour.openTermInReader === 'function') global.SoulDeeplinkTour.openTermInReader(entry);
    });
    const btn = elCreate('button', 'btn-secondary pgp-action', '点击查看完整上下游关联 →', { border: 'none', fontSize: '12.5px', padding: '7px 12px' });
    btn.type = 'button';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      const targetId = entry.lineage_id || entry.code;
      hide();
      if (global.SoulApp && typeof global.SoulApp.openLineage === 'function') global.SoulApp.openLineage(targetId);
    });
    foot.appendChild(readBtn);
    foot.appendChild(btn);
    pop.appendChild(foot);
  }

  function showForElement(el) {
    if (!el || (popoverEl && popoverEl.contains(el))) return false;
    const entry = resolveEntryForElement(el);
    if (!entry) return false;
    clearTimers();
    activeTrigger = el;
    const pop = ensurePopover();
    renderPopoverContent(pop, entry);
    positionPopover(pop, el);
    return true;
  }

  function findTrigger(node) {
    if (!node || !node.closest) return null;
    if (popoverEl && popoverEl.contains(node)) return null;
    let cur = node.closest(TARGET_SELECTOR);
    while (cur) {
      if (popoverEl && popoverEl.contains(cur)) return null;
      if (resolveEntryForElement(cur)) return cur;
      cur = cur.parentElement ? cur.parentElement.closest(TARGET_SELECTOR) : null;
    }
    return null;
  }

  function scheduleOpen(el) {
    if (closeTimer) { global.clearTimeout(closeTimer); closeTimer = null; }
    if (activeTrigger === el && popoverEl && !popoverEl.hidden) return;
    if (openTimer) global.clearTimeout(openTimer);
    openTimer = global.setTimeout(function () { openTimer = null; showForElement(el); }, OPEN_DELAY_MS);
  }

  function refresh(rootNode) {
    const scope = rootNode && rootNode.querySelectorAll ? rootNode : document;
    if (!scope || !scope.querySelectorAll) return;
    const nodes = scope.querySelectorAll(TARGET_SELECTOR);
    for (let i = 0; i < nodes.length; i += 1) {
      const el = nodes[i];
      if ((popoverEl && popoverEl.contains(el)) || el.getAttribute('data-glossary-key')) continue;
      const entry = resolveEntryForElement(el);
      if (entry) el.setAttribute('data-glossary-key', entry.code);
    }
  }

  function initDomBindings() {
    document.addEventListener('mouseover', function (ev) {
      const trig = findTrigger(ev.target);
      if (trig) scheduleOpen(trig);
    });
    document.addEventListener('mouseout', function (ev) {
      if (!activeTrigger && !openTimer) return;
      const related = ev.relatedTarget;
      if (related && ((popoverEl && popoverEl.contains(related)) || (activeTrigger && activeTrigger.contains(related)))) return;
      if (findTrigger(ev.target)) scheduleHide();
    });
    document.addEventListener('focusin', function (ev) {
      const trig = findTrigger(ev.target);
      if (trig) scheduleOpen(trig);
    });
    document.addEventListener('focusout', function (ev) {
      const related = ev.relatedTarget;
      if (related && popoverEl && popoverEl.contains(related)) return;
      if (activeTrigger || openTimer) scheduleHide();
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') hide(); });
    document.addEventListener('click', function (ev) {
      if (!popoverEl || popoverEl.hidden) return;
      if (!popoverEl.contains(ev.target) && (!activeTrigger || !activeTrigger.contains(ev.target))) hide();
    });
    global.addEventListener('scroll', hide, { passive: true });
    global.addEventListener('resize', hide, { passive: true });

    if (typeof MutationObserver === 'function' && document.body) {
      let pending = false;
      observer = new MutationObserver(function (mutations) {
        let relevant = false;
        for (let i = 0; i < mutations.length; i += 1) {
          const t = mutations[i].target;
          if (popoverEl && (t === popoverEl || popoverEl.contains(t))) continue;
          if (mutations[i].addedNodes && mutations[i].addedNodes.length) { relevant = true; break; }
        }
        if (!relevant || pending) return;
        pending = true;
        global.setTimeout(function () { pending = false; refresh(document.body); }, 80);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
    refresh(document.body);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initDomBindings);
  else initDomBindings();

  global.SoulPlainGlossary = { ingest: ingest, lookup: lookup, refresh: refresh, showForElement: showForElement, hide: hide, count: count };
}(window));
