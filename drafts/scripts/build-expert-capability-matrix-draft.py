#!/usr/bin/env python3
"""Build draft expert-capability matrix from read-only paper2skills evidence."""
from __future__ import annotations

import collections
import hashlib
import importlib.util
import json
import os
import re
from pathlib import Path

import yaml

def env_path(name: str, default: Path) -> Path:
    return Path(os.environ.get(name, str(default))).expanduser().resolve()

SAGE_ROOT = env_path('SAGE_NATIVE_SOUL_ROOT', Path(__file__).resolve().parents[2])
PROJECT_ROOT = SAGE_ROOT.parent.parent if SAGE_ROOT.parent.name == 'Sage_hub' else SAGE_ROOT.parent
P2S_ROOT = env_path('PAPER_TO_SKILLS_ROOT', PROJECT_ROOT / 'paper_to_skills')
SAGE_PRODUCT_ROOT = env_path('SAGE_PRODUCT_ROOT', SAGE_ROOT.parent / 'Sage')
VAULT = P2S_ROOT / 'paper2skills-vault'
CONFIG = P2S_ROOT / 'paper2skills-skills/playbook-generator/scripts/config'
HTML = SAGE_ROOT / 'docs/product/sage-prd-native-operating-system-blueprint-stable.html'
OUT_MD = SAGE_ROOT / 'drafts/analysis/analysis-expert-capability-matrix-draft-20261215.md'
OUT_JSON = SAGE_ROOT / 'drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json'

# Manual first-pass slot mapping. fit values:
# direct = direct method/mechanism candidate; eval = evaluation/acceptance harness candidate;
# partial = covers only part of the duty or an adjacent ability; context = scene/collaboration reference.
MAP: dict[str, list[tuple[str, str, str]]] = collections.defaultdict(list)

def m(slot: str, card: str, fit: str, note: str) -> None:
    MAP[slot].append((card, fit, note))

# AGT-001 衡远
m('SKILL-AGT-001-01','Skill-Business-World-Model-Goal-Driven-Planning','direct','目标驱动经营规划可支持目标拆解')
m('SKILL-AGT-001-01','Skill-TaskWeave-LongHorizon-Org-Dynamics','eval','长程组织动态仿真可评测目标跨层级传播')
m('SKILL-AGT-001-02','Skill-Business-World-Model-Goal-Driven-Planning','partial','有情景规划思想，未见资源配额算法')
m('SKILL-AGT-001-02','Skill-EnterpriseBench-Strategic-Decision-Eval','eval','可评测战略决策，不提供资源方案方法')
m('SKILL-AGT-001-03','Skill-ORGWorld-Coworker-Org-Eval','eval','组织工作日评测可作为复盘能力评测环境')
m('SKILL-AGT-001-03','Skill-TaskWeave-LongHorizon-Org-Dynamics','eval','可观察组织记忆与目标衰减，不是月度复盘 SOP')

# AGT-002 枢衡
m('SKILL-AGT-002-01','Skill-Dynamic-Workflow-Triage-Freeze-Recovery','direct','需求分诊与冻结恢复在同一工作流机制中')
m('SKILL-AGT-002-01','Skill-OIBAR-DecisionBoundary-Externalization','partial','决策边界外化可分诊机器/人工责任')
m('SKILL-AGT-002-02','Skill-Dynamic-Capability-Matching-Expert-Routing','direct','能力硬门禁与拥塞路由直接对应能力匹配')
m('SKILL-AGT-002-02','Skill-Agent-Human-Handoff-Competency-Eligibility-Gate','direct','按任务类别决定人、Agent 或复核承接')
m('SKILL-AGT-002-03','Skill-Cross-Chain-Dependency-Coordination-SLAs','direct','跨链依赖 SLA 直接对应依赖协调')
m('SKILL-AGT-002-03','Skill-OIBAR-DecisionBoundary-Externalization','partial','边界契约可支持跨链责任协调')
m('SKILL-AGT-002-04','Skill-Dynamic-Workflow-Triage-Freeze-Recovery','direct','冻结与恢复是直接机制')
m('SKILL-AGT-002-04','Skill-AlgorithmicManager-GigWorker-Oversight','eval','提供算法管理监督实证视角')

# AGT-003 明镜
m('SKILL-AGT-003-01','Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop','partial','企业分析反馈闭环可支持归因，未专指 GMV')
m('SKILL-AGT-003-01','Skill-Enterprise-Analytics-Asset-Flywheel','context','分析资产飞轮是归因资产化上下文')
m('SKILL-AGT-003-02','Skill-Business-World-Model-Goal-Driven-Planning','partial','世界模型可用于经营预测，但需业务化校准')
m('SKILL-AGT-003-02','Skill-Enterprise-Analytics-Asset-Flywheel','partial','分析资产复用可支持预测')
m('SKILL-AGT-003-03','Skill-Business-World-Model-Goal-Driven-Planning','direct','目标驱动世界模型可直接支持情景模拟')
m('SKILL-AGT-003-03','Skill-Provenance-Preserving-Knowledge-Experiment-Loop','partial','知识—实验闭环可保情景假设溯源')

# AGT-004 知人
m('SKILL-AGT-004-01','Skill-Role-Competency-Agent-Qualification-Audit','direct','岗位胜任力资格审查直接对应岗位能力分析')
m('SKILL-AGT-004-01','Skill-Agent-Human-Handoff-Competency-Eligibility-Gate','direct','把承接资格落到任务类别')
m('SKILL-AGT-004-01','Skill-OrgAIUsage-ChatGPT-Enterprise-Evidence','eval','组织 AI 使用实证可做能力基线分析')
m('SKILL-AGT-004-02','Skill-ResumeIdentityCues-LLM-Hiring-Bias','partial','招聘偏差证据可支持招聘审查')
m('SKILL-AGT-004-02','Skill-PromotionPipeline-AI-Screening','partial','晋升管道与 AI 筛选可支持培训/招聘制度设计')
m('SKILL-AGT-004-02','Skill-Oversight-Timing-Authority-Alignment-Design','partial','监督时机权限对齐可转化为带教复核安排')
m('SKILL-AGT-004-03','Skill-OrgAIUsage-ChatGPT-Enterprise-Evidence','context','只提供组织使用证据，不是人事行政流程 SOP')

# AGT-005 守衡
m('SKILL-AGT-005-01','Skill-Conflict-Of-Interest-Sampling-Audit','direct','抽样审计与利益冲突检查的概念候选')
m('SKILL-AGT-005-01','Skill-Hash-Chained-Source-Document-Audit-Trail','partial','哈希链可支持审计抽样留痕')
m('SKILL-AGT-005-02','Skill-Evidence-Certificate-Agent-Verifier-Pipeline','direct','证据证书式验证流水线直接对应证据复核')
m('SKILL-AGT-005-02','Skill-Verifier-Judgment-Transport-Provenance-Gate','direct','跨抽象传输与溯源修复直接对应证据复核')
m('SKILL-AGT-005-02','Skill-LLM-Judge-Semantic-Faithfulness-Probe','direct','裁判语义忠实度探针可复核评估结论')
m('SKILL-AGT-005-02','Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate','direct','证据新鲜度不足时弃权或升级')
m('SKILL-AGT-005-03','Skill-Conflict-Of-Interest-Sampling-Audit','direct','利益冲突抽样审计概念直接对应，但证据缺口最大')
m('SKILL-AGT-005-03','Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval','eval','可评估裁判一致性，不替代利益冲突制度')

# AGT-006 听澜
m('SKILL-AGT-006-01','Skill-LadderTeam-JTBD-Demand-Elicitation','direct','双 agent laddering 深访直接对应访谈分析')
m('SKILL-AGT-006-02','Skill-UserArena-Interactive-Shopping-User-Simulation','eval','购物用户仿真可评测分群假设')
m('SKILL-AGT-006-02','Skill-VOC-Context-Graph-Analysis','partial','客户上下文图谱可支持需求分群')
m('SKILL-AGT-006-03','Skill-VOC-Context-Graph-Analysis','direct','上下文图谱反馈分析直接支持 VOC 编码')
m('SKILL-AGT-006-03','Skill-LadderTeam-JTBD-Demand-Elicitation','partial','深访结果可作为 VOC 编码输入')

# AGT-007 望野
m('SKILL-AGT-007-01','Skill-Commercial-Deep-Research-Cognitive-Synthesis','direct','商业深度研究流水线可支持竞品研究')
m('SKILL-AGT-007-02','Skill-Commercial-Deep-Research-Cognitive-Synthesis','partial','可用于趋势资料综合，未见持续监测机制')
m('SKILL-AGT-007-02','Skill-OranSim-Prelaunch-Campaign-Simulation','context','发布前响应仿真不是趋势监测')
m('SKILL-AGT-007-03','Skill-MarketingSynth-Synthetic-Audience-Calibration','eval','合成受众校准可评估机会假设')
m('SKILL-AGT-007-03','Skill-OranSim-Prelaunch-Campaign-Simulation','eval','发布前消费者响应仿真可评估机会')

# AGT-008 拓新
m('SKILL-AGT-008-01','Skill-Idea-Diversity-Hedge-Portfolio-Scaling','direct','创意多样性对冲直接支持组合取舍')
m('SKILL-AGT-008-01','Skill-IdeaDiversityCollapse-ExAnte-Evaluation','eval','事前评估创意多样性坍缩')
m('SKILL-AGT-008-02','Skill-IdeaDiversityCollapse-ExAnte-Evaluation','eval','可设计创意组合的事前评估')
m('SKILL-AGT-008-02','Skill-Product-Concept-Multiagent-Review-Gate','eval','新品概念评审门可验收实验组合')
m('SKILL-AGT-008-03','Skill-Product-Concept-Multiagent-Review-Gate','eval','评审门可支持阶段投资建议，不替代投资模型')

# AGT-009 定形
m('SKILL-AGT-009-01','Skill-SpecificationParadox-Requirements-AIAge','direct','规格与领域知识直接对应产品需求定义')
m('SKILL-AGT-009-01','Skill-Requirement-Derivation-Chain-Quality-Gate','direct','需求派生链质量门直接支持需求定义')
m('SKILL-AGT-009-02','Skill-Product-Definition-Business-Case-Gate','direct','商业案例门禁概念直接对应')
m('SKILL-AGT-009-03','Skill-Requirement-Derivation-Chain-Quality-Gate','partial','需求链可支持范围追踪')
m('SKILL-AGT-009-03','Skill-SpecificationParadox-Requirements-AIAge','partial','规格管理可支持范围管理')

# AGT-010 映物
m('SKILL-AGT-010-01','Skill-User-Journey-Friction-Industrial-Design-Brief','direct','用户旅程摩擦与设计简报概念直接对应')
m('SKILL-AGT-010-02','Skill-User-Journey-Friction-Industrial-Design-Brief','direct','同一卡覆盖工业设计简报')
m('SKILL-AGT-010-02','Skill-Industrial-Design-Ergonomic-Usability-Validation','partial','人体工学可用性可补设计简报约束')
m('SKILL-AGT-010-03','Skill-Unboxing-First-Assembly-Zero-Friction-Verify','direct','开箱/首次装配零摩擦验证直接对应用性验证')
m('SKILL-AGT-010-03','Skill-Industrial-Design-Ergonomic-Usability-Validation','direct','人体工学可用性验证直接对应')

# AGT-011 砺器
m('SKILL-AGT-011-01','Skill-Hardware-Engineering-Requirement-Tolerance-Review','direct','硬件工程需求与公差审查直接对应')
m('SKILL-AGT-011-02','Skill-DFM-BOM-Material-Reliability-Analysis','direct','DFM/BOM/材料可靠性直接对应')
m('SKILL-AGT-011-02','Skill-Baby-Food-Contact-Material-Migration-Screening','partial','食品接触材料迁移筛查是材料子域')
m('SKILL-AGT-011-03','Skill-DFM-BOM-Material-Reliability-Analysis','direct','DFM 直接对应可制造性分析')

# AGT-012 灵枢
m('SKILL-AGT-012-01','Skill-Smart-Nursery-Software-Spec-Ecosystem-Plan','direct','软件规格与生态规划概念覆盖软件需求')
m('SKILL-AGT-012-02','Skill-Embedded-Firmware-Algorithm-Benchmarking','direct','嵌入式固件算法基准直接对应算法评估')
m('SKILL-AGT-012-03','Skill-Connected-Baby-App-Privacy-Telemetry','partial','隐私最小化遥测是应用生态约束')
m('SKILL-AGT-012-03','Skill-Smart-Nursery-Software-Spec-Ecosystem-Plan','direct','生态规划概念直接对应')

# AGT-013 求证
m('SKILL-AGT-013-01','Skill-RD-Critical-Chain-Lab-Schedule-Buffer','direct','研发关键链与实验排程缓冲直接对应研发计划')
m('SKILL-AGT-013-02','Skill-Stage-Gate-RD-Evidence-Verification','direct','阶段门测试与失败暴露证据包直接对应测试方案')
m('SKILL-AGT-013-02','Skill-TaskLevel-Verification-Audit-Ready-Pipeline','direct','任务级验证嵌入流水线可支持测试方案')
m('SKILL-AGT-013-03','Skill-EVT-DVT-PVT-Stage-Gate-Verification','direct','EVT/DVT/PVT 阶段验证直接对应')
m('SKILL-AGT-013-03','Skill-Stage-Gate-Requirement-Traceability-Completeness','direct','阶段门需求追踪完整性直接对应')
m('SKILL-AGT-013-03','Skill-SyntheticUsersFail-CrossDomain-Benchmark','eval','用于识别合成用户验证失效边界')

# AGT-014 择源
m('SKILL-AGT-014-01','Skill-Bilateral-Trade-Strategy-Grading-Eval','eval','可评估交易策略，不等于供应商评估')
m('SKILL-AGT-014-01','Skill-Negotiation-Diagnosis-Beyond-Deal-Rate','eval','谈判质量诊断可补供应商评估')
m('SKILL-AGT-014-03','Skill-Supplier-Negotiation-Equilibrium-Guardrail','partial','供应商谈判护栏支持 OEM 协作')
m('SKILL-AGT-014-03','Skill-Bilateral-Trade-Strategy-Grading-Eval','partial','双边交易策略可支持协作谈判')

# AGT-015 契约
m('SKILL-AGT-015-01','Skill-Supplier-Negotiation-Equilibrium-Guardrail','partial','谈判基准可支持比价，不覆盖采购比价全流程')
m('SKILL-AGT-015-02','Skill-CollabContracts-CrossOrg-Industrial-Agents','partial','跨组织协作契约可支持订单协调')
m('SKILL-AGT-015-02','Skill-Natural-Language-Contract-Execution-Eval','eval','合同执行评估可验收订单协调')
m('SKILL-AGT-015-03','Skill-Natural-Language-Contract-Execution-Eval','direct','合同履约执行评估直接对应履约跟踪')
m('SKILL-AGT-015-03','Skill-CollabContracts-CrossOrg-Industrial-Agents','partial','协作契约可支持履约责任追踪')

# AGT-016 知量
m('SKILL-AGT-016-01','Skill-JointSalesInventory-Forecasting-MultiTask','direct','销量库存联合预测直接对应需求预测')
m('SKILL-AGT-016-01','Skill-MerchandisePlanning-Integrated-RL','direct','预测库存定价一体化商品规划支持需求预测')
m('SKILL-AGT-016-01','Skill-Robust-Inventory-Advertising-Under-Returns','partial','广告与退货下的需求鲁棒规划')
m('SKILL-AGT-016-02','Skill-SPORD-Simulation-Propose-OR-Dispose','direct','仿真提候选、OR 裁决直接对应补货模拟')
m('SKILL-AGT-016-02','Skill-Inventory-Clarify-Optimize-Hybrid-Agent','direct','库存澄清-优化混合智能体直接对应')
m('SKILL-AGT-016-02','Skill-ECommerce-Yearlong-Operation-Harness','eval','全年经营仿真可评测补货策略')
m('SKILL-AGT-016-03','Skill-HumanLLMOR-Inventory-Complementarity','direct','人机运筹互补直接对应供需协调')
m('SKILL-AGT-016-03','Skill-Inventory-Decision-Bias-Audit-Bench','eval','库存决策偏差审计可验收协调质量')
m('SKILL-AGT-016-03','Skill-SupplierRelief-ExAnte-Timing-Estimation','partial','供应商断供救济 timing 支持供给协同')

# AGT-017 衡仓
m('SKILL-AGT-017-01','Skill-ORLA-MultiWarehouse-Allocation-SolverVerified','direct','多仓库存配置直接支持库存分层')
m('SKILL-AGT-017-01','Skill-SabreAgent-DesignTime-Inventory-Control','partial','设计期库存控制支持分层策略')
m('SKILL-AGT-017-02','Skill-Markdown-Perishable-Exit-Strategy','direct','易逝品清仓降价直接对应生命周期退出')
m('SKILL-AGT-017-02','Skill-Stocktake-Knowing-Doing-Inventory-Audit','eval','知行差距审计可评估生命周期管理')
m('SKILL-AGT-017-03','Skill-ORLA-MultiWarehouse-Allocation-SolverVerified','direct','多仓配置直接支持调拨')
m('SKILL-AGT-017-03','Skill-Markdown-Perishable-Exit-Strategy','direct','清仓降价直接支持清货建议')
m('SKILL-AGT-017-03','Skill-OfflineRL-Feasibility-Audit-SupplyOps','eval','审计历史日志是否足以训练自动决策')

# AGT-018 质守
m('SKILL-AGT-018-01','Skill-AutoIAD-Manager-Driven-Quality-Agent','direct','经理驱动质量智能体直接对应质量分析')
m('SKILL-AGT-018-01','Skill-DMAIC-Plan-Judge-Industrial-Anomaly-Detection','direct','DMAIC 异常检测直接对应质量分析')
m('SKILL-AGT-018-01','Skill-MODERN-QualityMonitoring-SmartManufacturing','direct','智能制造质量监控直接对应')
m('SKILL-AGT-018-02','Skill-Manufacturing-Tool-Orchestration-Reliability-Harness','partial','工具编排可靠性支持异常协调')
m('SKILL-AGT-018-02','Skill-DMAIC-Plan-Judge-Industrial-Anomaly-Detection','partial','异常检测可进入协调流程')
m('SKILL-AGT-018-03','Skill-Manufacturing-Causal-Diagnostic-Copilot','direct','因果诊断副驾直接对应根因与纠正预防')
m('SKILL-AGT-018-03','Skill-Pharma-Quality-VLM-Consensus-Gate','eval','质量视觉共识门可验收纠正措施')

# AGT-019 通途
m('SKILL-AGT-019-01','Skill-CrossBorderFC-DoublyRobust-Selection','direct','跨境履约中心选址直接支持物流方案')
m('SKILL-AGT-019-01','Skill-FreightSupplier-Staged-Nearshoring-Selection','direct','货运供应商分阶段选择直接支持物流方案')
m('SKILL-AGT-019-01','Skill-DeliveryPromise-Patience-Value-Tradeoff','partial','配送承诺成本权衡支持方案设计')
m('SKILL-AGT-019-02','Skill-HSCode-TrieHierarchy-SLM-Prediction','direct','HS 归类层级预测直接对应关务资料检查')
m('SKILL-AGT-019-03','Skill-SupChain-Disruption-EarlyWarning-MinimalShare','direct','供应链中断早期预警直接对应异常追踪')
m('SKILL-AGT-019-03','Skill-MANGOArena-Disrupted-Chain-Agent-Eval','eval','中断供应链评测可验收异常追踪')
m('SKILL-AGT-019-03','Skill-DriverMisconduct-LastMile-Productivity','partial','末端配送不端行为证据支持异常识别')

# AGT-020 行舟
m('SKILL-AGT-020-01','Skill-SupChain-SOP-Orchestration-Fidelity-Gate','partial','供应链 SOP 编排保真度支持履约异常控制')
m('SKILL-AGT-020-01','Skill-FraudBench-Refund-Evidence-Fake-Detection','eval','伪造退货凭证检测是履约/退货风险验收')
m('SKILL-AGT-020-02','Skill-FraudBench-Refund-Evidence-Fake-Detection','direct','退货凭证真假检测直接支持退货分流')
m('SKILL-AGT-020-02','Skill-PhoneValueBench-Recommerce-Inspection','eval','退货再售质检评分可验收分流')
m('SKILL-AGT-020-03','Skill-Eluna-Warehouse-SOP-DAG-Distillation','direct','仓储 SOP DAG 直接对应仓储协作')
m('SKILL-AGT-020-03','Skill-JointPicking-OrderBatching-Picking-Heuristics','direct','拣选四联优化直接支持仓储协作')
m('SKILL-AGT-020-03','Skill-RMFS-OrderRack-Joint-Optimization','direct','订单分配与货架联合优化支持仓储协作')

# AGT-021 北辰
m('SKILL-AGT-021-01','Skill-Amazon-Channel-Unit-Economics-Diagnostic','direct','Amazon 单位经济诊断直接对应渠道经营分析')
m('SKILL-AGT-021-01','Skill-InsightAgents-Seller-Ops-Granularity','direct','卖家洞察按粒度分解直接支持经营分析')
m('SKILL-AGT-021-01','Skill-Amazon-Catalog-Action-Portfolio-Review','partial','目录行动组合复盘包含渠道诊断')
m('SKILL-AGT-021-02','Skill-Amazon-Channel-Action-Portfolio-Review','direct','渠道行动组合复盘直接对应行动组合')
m('SKILL-AGT-021-02','Skill-Amazon-Catalog-Action-Portfolio-Review','direct','目录行动组合复盘直接对应行动组合')
m('SKILL-AGT-021-03','Skill-MerchantBench-Longterm-Coherence-Eval','eval','商家长程经营连贯性评测复盘能力')
m('SKILL-AGT-021-03','Skill-Crossborder-Shop-Arena-Long-Horizon-Eval','eval','跨境店铺长周期竞技场评测经营复盘')
m('SKILL-AGT-021-03','Skill-ECommerce-Yearlong-Operation-Harness','eval','全年经营仿真支持复盘验证')

# AGT-022 觅位
m('SKILL-AGT-022-01','Skill-Globe-Listing-Behavior-Handbook-Evolution','direct','字段级 listing 行为手册直接支持商品诊断')
m('SKILL-AGT-022-01','Skill-RelevanceAdjudicate-Verifier-MultiAgent','eval','相关性裁决可验收商品诊断')
m('SKILL-AGT-022-02','Skill-OneQuery-Multilingual-SeqToStructure','direct','多语电商查询理解直接对应搜索意图分析')
m('SKILL-AGT-022-02','Skill-QPP-DistributionShape-RetrievalQuality','eval','查询性能预测可评估搜索质量')
m('SKILL-AGT-022-02','Skill-RerankingDepth-Optimal-Efficiency','partial','重排深度优化支持搜索分析')
m('SKILL-AGT-022-03','Skill-SAMD2Q-Listing-Search-Demand-Alignment','direct','标题与搜索需求对齐直接对应 Listing 优化')
m('SKILL-AGT-022-03','Skill-EGEO-Generative-Engine-Visibility-Testbed','eval','生成引擎可见性测试台验收优化')
m('SKILL-AGT-022-03','Skill-GEO-Manipulation-Persuasion-Defense','partial','GEO 操纵防御约束优化边界')

# AGT-023 自航
m('SKILL-AGT-023-01','Skill-SimGym-Traffic-Grounded-Offline-AB','eval','流量接地离线实验可评测漏斗')
m('SKILL-AGT-023-01','Skill-TwinStore-Synthetic-Consumer-Platform','eval','合成店铺反事实可诊断漏斗假设')
m('SKILL-AGT-023-02','Skill-MerchantBench-Longterm-Coherence-Eval','eval','商家长程连贯性可评测站点运营')
m('SKILL-AGT-023-03','Skill-SimGym-Traffic-Grounded-Offline-AB','eval','离线 A/B 可评测转化策略')
m('SKILL-AGT-023-03','Skill-VISTA-Interactive-User-Simulation-Toolkit','eval','用户仿真工具包可验收转化假设')

# AGT-024 拓域
m('SKILL-AGT-024-01','Skill-MAS4BE-B2B-Ecosystem-Sandbox','eval','B2B 生态沙盒可做渠道研究')
m('SKILL-AGT-024-01','Skill-Crossborder-Shop-Arena-Long-Horizon-Eval','eval','跨境店铺竞技场可评测渠道路径')
m('SKILL-AGT-024-02','Skill-Crossborder-Shop-Arena-Long-Horizon-Eval','eval','长周期经营评测可验证市场进入')
m('SKILL-AGT-024-02','Skill-A2B-SharedRecords-Commitment-Design','partial','共享记录与承诺协议支持跨组织进入协作')
m('SKILL-AGT-024-03','Skill-StoreBench-LiveCommerce-Operator-Eval','eval','活 commerce 环境评测平台运营')
m('SKILL-AGT-024-03','Skill-Crossborder-Shop-Arena-Long-Horizon-Eval','eval','跨境店铺竞技场评测平台运营')

# AGT-025 联商
m('SKILL-AGT-025-01','Skill-Javo-SalesAgent-Wild-Field-Evidence','eval','销售实地证据可评估线索质量')
m('SKILL-AGT-025-01','Skill-B2B-Multisession-Sales-Strategy-Evolution','direct','B2B 多会话策略进化支持线索评估')
m('SKILL-AGT-025-02','Skill-B2B-Quote-Confidence-Gated-Delegation','partial','报价置信门控支持渠道方案，不覆盖渠道设计')
m('SKILL-AGT-025-03','Skill-B2B-Quote-Confidence-Gated-Delegation','direct','报价委派门控直接支持商务交付协调')
m('SKILL-AGT-025-03','Skill-Sales-Rule-to-Action-Compliance-Gap-Gate','direct','销售规则到行动合规差距支持交付协调')

# AGT-026 衡价
m('SKILL-AGT-026-01','Skill-CausalPricingGov-ActWaitExperiment','direct','定价三态决策直接支持价格敏感性判断')
m('SKILL-AGT-026-01','Skill-AIGP-LongTerm-Value-Pricing-Alignment','direct','长期价值对齐定价直接支持价格敏感性')
m('SKILL-AGT-026-01','Skill-Auction-Pricing-Competence-Benchmark','eval','动态拍卖定价基准可评测能力')
m('SKILL-AGT-026-02','Skill-Joint-Pricing-Advertising-Sequential-LLM','direct','定价与广告序贯联合决策支持促销规划')
m('SKILL-AGT-026-02','Skill-CausalPricingGov-ActWaitExperiment','direct','行动/等待/实验门直接支持促销规划')
m('SKILL-AGT-026-02','Skill-ReturnCostSharing-Policy-Advertising','partial','退货成本分担改变广告价值，需纳入促销边界')
m('SKILL-AGT-026-03','Skill-BasketCompletion-Product-Interaction','direct','互补替代情境判断直接支持组合设计')
m('SKILL-AGT-026-03','Skill-AssortmentControl-MixedLastMile-Pricing','direct','配送组合控制与定价联动直接支持组合设计')
m('SKILL-AGT-026-03','Skill-SellerCompetition-Commission-Ranking-Pricing','partial','佣金竞价下定价与排名博弈支持组合边界')

# AGT-027 守店
m('SKILL-AGT-027-01','Skill-C2C-Marketplace-Delegation-Safety-Eval','eval','市场委托安全失败类型可支持账号诊断')
m('SKILL-AGT-027-02','Skill-Sales-Rule-to-Action-Compliance-Gap-Gate','partial','销售规则合规差距支持规则监测')
m('SKILL-AGT-027-02','Skill-Merchant-Listing-Honesty-Reputation-Penalty','partial','listing 诚实声誉惩罚支持规则风险识别')

# AGT-028 译境
m('SKILL-AGT-028-01','Skill-StructurePreserving-DocTranslation-Pipeline','direct','结构保持文档翻译直接对应本地化')
m('SKILL-AGT-028-01','Skill-Multilingual-Terminology-Context-Guard','direct','多语术语与语境门控直接支持本地化')
m('SKILL-AGT-028-02','Skill-Cultural-Taboo-Regulatory-Context-Screening','direct','文化禁忌与监管语境筛查直接对应市场语境审查')
m('SKILL-AGT-028-02','Skill-MultilingualABSA-ZeroShot-Prompting','eval','多语情感分析结果可审查语境反应')
m('SKILL-AGT-028-03','Skill-Cross-Market-Terminology-Localization-Governance','direct','跨市场术语本地化治理直接对应')
m('SKILL-AGT-028-03','Skill-Multilingual-Terminology-Context-Guard','direct','多语术语治理直接对应')

# AGT-029 立言
m('SKILL-AGT-029-01','Skill-BrandEval-Crisis-Communication-Dual-Track','partial','危机传播评估可检验定位一致性，不生成定位')
m('SKILL-AGT-029-02','Skill-BrandEval-Crisis-Communication-Dual-Track','eval','危机传播双轨评估直接支持传播规划')
m('SKILL-AGT-029-02','Skill-AICrawlerAccess-GEO-RobotsStrategy','partial','AI 搜索准入影响品牌传播可见性')
m('SKILL-AGT-029-03','Skill-BrandEval-Crisis-Communication-Dual-Track','eval','传播双轨评估可作为品牌反馈机制')
m('SKILL-AGT-029-03','Skill-GEO-Manipulation-Persuasion-Defense','partial','生成引擎操纵风险是品牌反馈风险信号')

# AGT-030 叙事
m('SKILL-AGT-030-01','Skill-MarketingBench-BrandVoice-Remediation-Eval','eval','营销内容修复力评估可验收内容策划')
m('SKILL-AGT-030-01','Skill-CrisisBench-Strategic-Ambiguity-Reputation','context','危机声誉仿真提供内容风险场景')
m('SKILL-AGT-030-02','Skill-MarketingBench-BrandVoice-Remediation-Eval','eval','品牌声音修复评估可验收创意简报')
m('SKILL-AGT-030-03','Skill-MarketingBench-BrandVoice-Remediation-Eval','eval','修复力评估可用于内容实验')
m('SKILL-AGT-030-03','Skill-CrisisBench-Strategic-Ambiguity-Reputation','eval','战略模糊与声誉评估可用于内容实验')

# AGT-031 绘影
m('SKILL-AGT-031-01','Skill-Visual-Creative-Brief-Scene-Specification','direct','视觉创意简报与场景规格概念直接对应')
m('SKILL-AGT-031-01','Skill-Visual-Brief-Asset-Version-Control','direct','视觉简报规范与版本追溯概念直接对应')
m('SKILL-AGT-031-02','Skill-Video-Production-Collaboration-Shot-Compliance','direct','视频制作协作与镜头合规概念直接对应')
m('SKILL-AGT-031-02','Skill-EndtoEnd-Agentic-Ad-Production-Consistency','direct','端到端广告视频生产直接对应')
m('SKILL-AGT-031-02','Skill-Reward-Guided-Agentic-Ad-Video-Generation','partial','奖励引导视频生成支持制作协作')
m('SKILL-AGT-031-03','Skill-Visual-Brief-Asset-Version-Control','direct','素材版本追溯概念直接对应')
m('SKILL-AGT-031-03','Skill-Creative-Gene-Experience-Memory-Ad-Video','partial','创意基因经验记忆支持素材复用')

# AGT-032 点火
m('SKILL-AGT-032-01','Skill-Ad-Analytics-Trajectory-Aware-Eval','eval','轨迹感知广告分析评估投放诊断能力')
m('SKILL-AGT-032-01','Skill-Cannibalization-Corrected-Attribution-Calibration','direct','食人修正归因直接支持投放诊断')
m('SKILL-AGT-032-01','Skill-MMM-Experimental-Benchmark-Spec-Selection','partial','MMM 规范选型支持投放诊断')
m('SKILL-AGT-032-02','Skill-FirstPriceBidding-BudgetRoS-OnlineLearning','direct','预算与 RoS 双约束出价直接对应预算分配')
m('SKILL-AGT-032-02','Skill-FlexibleBudget-Adwords-Pacing','direct','日预算弹性 pacing 直接对应预算分配')
m('SKILL-AGT-032-02','Skill-MediaTrading-Censored-Auction-Control','partial','审查价格下媒体采买支持预算控制')
m('SKILL-AGT-032-03','Skill-GeoExperiment-Structural-MMM-Calibration','direct','geo 实验结构校准直接支持广告实验')
m('SKILL-AGT-032-03','Skill-MMM-Experimental-Benchmark-Spec-Selection','direct','实验基准对齐的 MMM 选型支持广告实验')
m('SKILL-AGT-032-03','Skill-Cannibalization-Corrected-Attribution-Calibration','direct','实验校准的归因修正支持广告实验')

# AGT-033 结伴
m('SKILL-AGT-033-01','Skill-KOL-Cascade-Search-Cost-Aware-Matching','direct','KOL 三级级联匹配直接对应达人筛选')
m('SKILL-AGT-033-02','Skill-Platform-Policy-DigitalTwin-Simulation','direct','达人激励政策仿真直接支持联盟运营')
m('SKILL-AGT-033-02','Skill-HierarchicalGTV-Container-Item-Measurement','partial','直播间 GTV 粒度测量支持运营判断')
m('SKILL-AGT-033-03','Skill-HierarchicalGTV-Container-Item-Measurement','direct','GTV 粒度测量直接支持合作复盘')
m('SKILL-AGT-033-03','Skill-GPUB-Livestream-Product-Grounding','eval','直播商品理解评测支持内容/商品复盘')

# AGT-034 续缘
m('SKILL-AGT-034-01','Skill-Agentic-CRM-Longitudinal-RCT-Curation','direct','CRM 策展到自治路径支持用户分群')
m('SKILL-AGT-034-01','Skill-RepurchaseRationale-Evidence-NextBasket','partial','复购理由证据支持分群解释')
m('SKILL-AGT-034-02','Skill-Agentic-Messaging-Retention-Effect-Measure','direct','代理化消息留存效应测量直接支持生命周期触达')
m('SKILL-AGT-034-02','Skill-CRMAgent-MultiAgent-Message-Template','direct','CRM 消息模板生成直接支持生命周期触达')
m('SKILL-AGT-034-03','Skill-Agentic-Messaging-Retention-Effect-Measure','direct','留存效应测量直接支持复购实验')
m('SKILL-AGT-034-03','Skill-RetentionFocused-Recommendation-FieldExp','direct','留存导向推荐在线实验直接支持复购实验')

# AGT-035 试真
m('SKILL-AGT-035-01','Skill-GeoExperiment-Structural-MMM-Calibration','direct','geo 实验结构校准直接支持实验设计')
m('SKILL-AGT-035-01','Skill-MMM-Experimental-Benchmark-Spec-Selection','direct','实验基准对齐 MMM 选型直接支持设计')
m('SKILL-AGT-035-02','Skill-Cannibalization-Corrected-Attribution-Calibration','direct','食人修正归因直接对应增量分析')
m('SKILL-AGT-035-02','Skill-GeoExperiment-Structural-MMM-Calibration','direct','geo 结构估计支持增量分析')
m('SKILL-AGT-035-03','Skill-MMM-Experimental-Benchmark-Spec-Selection','direct','MMM 规范选型直接支持因果局限审查')
m('SKILL-AGT-035-03','Skill-Cannibalization-Corrected-Attribution-Calibration','partial','食人修正揭示归因偏差边界')

# AGT-036 安心
m('SKILL-AGT-036-01','Skill-PreSales-Grounded-Product-QA-Compatibility','direct','售前产品问答兼容直接对应产品问答')
m('SKILL-AGT-036-01','Skill-Shopping-Reasoning-Rubric-Harness','eval','导购推理细则评估问答质量')
m('SKILL-AGT-036-02','Skill-PreSales-Need-Discovery-Guided-Selection','direct','需求发现引导选购直接对应选购指导')
m('SKILL-AGT-036-02','Skill-Session-Control-Shopping-Agent-State-Track','direct','会话状态控制导购支持选购指导')
m('SKILL-AGT-036-03','Skill-PreSales-Need-Discovery-Guided-Selection','direct','需求发现直接对应需求识别')
m('SKILL-AGT-036-03','Skill-EComStage-TriPhase-Agent-Eval','eval','三阶段电商 agent 评测识别/规划/行动')

# AGT-037 解忧
m('SKILL-AGT-037-01','Skill-Complaint-Handling-Information-Asymmetry-Harness','eval','客诉信息不对称仿真支持客诉分诊')
m('SKILL-AGT-037-01','Skill-AlibabaCS-GenAI-FieldExperiment-Aftersales','eval','售后助手实地证据可评估分诊价值')
m('SKILL-AGT-037-02','Skill-AlibabaCS-GenAI-FieldExperiment-Aftersales','direct','生成式 AI 售后助手直接支持售后处理')
m('SKILL-AGT-037-02','Skill-CSHallucination-MultiAgent-Mitigation','direct','客服幻觉抑制直接约束售后处理')
m('SKILL-AGT-037-03','Skill-Dispute-MultiJuror-Deliberation-Verdict','eval','多陪审团裁决可评估补救方案')
m('SKILL-AGT-037-03','Skill-Complaint-Handling-Information-Asymmetry-Harness','eval','客诉处理仿真直接支持补救设计')

# AGT-038 回声
m('SKILL-AGT-038-01','Skill-Complaint-Clustering-Quality-Feedback-Loop','direct','客诉聚类质量反馈闭环概念直接对应')
m('SKILL-AGT-038-01','Skill-ACER-Multimodal-ABSA-Evidence-Reasoning','partial','多模态方面级证据推理支持客诉聚类')
m('SKILL-AGT-038-01','Skill-EmergingTopics-ServiceFeedback-Detection','direct','服务反馈新兴主题探测支持客诉聚类')
m('SKILL-AGT-038-02','Skill-VOCNeeds-LLM-Extraction-Transform','direct','客户需求抽取直接支持体验分析')
m('SKILL-AGT-038-02','Skill-VOC-Context-Graph-Analysis','direct','客户上下文图谱反馈分析直接对应')
m('SKILL-AGT-038-02','Skill-FeedbackInstability-RunToRun-Measurement','eval','运行间不稳定性测量约束体验分析可信度')
m('SKILL-AGT-038-03','Skill-Post-Fix-Experience-Retest-Verifier','direct','改进后同口径复测概念直接对应')
m('SKILL-AGT-038-03','Skill-Pharma-Quality-VLM-Consensus-Gate','eval','质量共识门可借鉴为改进验证机制')

# AGT-039 同行
m('SKILL-AGT-039-01','Skill-Stage-Aware-Parenting-Education-Loop','direct','月龄阶段用户教育闭环概念直接对应')
m('SKILL-AGT-039-01','Skill-Postpartum-SenseMaking-AI-Care','partial','产后意义建构研究支持教育内容设计')
m('SKILL-AGT-039-02','Skill-Tiered-Member-Campaign-Lifecycle-Activation','direct','分层会员活动生命周期激活直接对应会员活动')
m('SKILL-AGT-039-02','Skill-ExitVoice-Community-Governance-Reddit','eval','社区退出/发声研究可评估社区治理')
m('SKILL-AGT-039-03','Skill-Member-Community-Feedback-CoCreation-Loop','direct','会员社区反馈共创闭环直接对应用户反馈')
m('SKILL-AGT-039-03','Skill-UGC-Community-Resonance-Social-CoT','eval','UGC 共鸣评估支持反馈分析')

# AGT-040 清账
m('SKILL-AGT-040-01','Skill-Financial-Evidence-Graph-Reconciliation-Trace','direct','财务证据图对账追溯直接对应渠道对账')
m('SKILL-AGT-040-01','Skill-TwoLedger-Agentic-Cost-Reconciliation','direct','双账本交易粒度成本核算直接支持渠道对账')
m('SKILL-AGT-040-02','Skill-TwoLedger-Agentic-Cost-Reconciliation','direct','交易粒度成本核算直接对应收入费用核对')
m('SKILL-AGT-040-02','Skill-Payment-Finality-Effect-Oracle-Gate','direct','支付终局效果门支持收入确认核对')
m('SKILL-AGT-040-02','Skill-Temporal-Financial-KG-Construction-Quality-Gate','partial','时序财务 KG 支持费用关系核对')
m('SKILL-AGT-040-03','Skill-Financial-Evidence-Graph-Reconciliation-Trace','direct','证据图追溯直接对应差异追踪')
m('SKILL-AGT-040-03','Skill-Hash-Chained-Source-Document-Audit-Trail','direct','原始文档哈希链支持差异追踪')

# AGT-041 守金
m('SKILL-AGT-041-01','Skill-AccountingGT-SmallBiz-MultiKPI-Forecast','direct','小企业多 KPI 联合预测直接支持资金预测')
m('SKILL-AGT-041-01','Skill-ECommerce-Yearlong-Operation-Harness','eval','全年经营仿真可评测资金预测')
m('SKILL-AGT-041-02','Skill-ECommerce-Yearlong-Operation-Harness','eval','全年经营仿真可评测预算策略')
m('SKILL-AGT-041-03','Skill-TwoLedger-Agentic-Cost-Reconciliation','direct','成本核算直接支持经济性分析')
m('SKILL-AGT-041-03','Skill-B2B-Quote-Confidence-Gated-Delegation','partial','报价置信门控支持单位经济性判断')

# AGT-042 合账
m('SKILL-AGT-042-01','Skill-TaxCode-SLM-Structured-Prediction','direct','结构化税则编码直接支持税务资料')
m('SKILL-AGT-042-01','Skill-InvoiceCategorise-SLM-Embedding-Geometry','direct','发票分类直接支持税务资料')
m('SKILL-AGT-042-01','Skill-VAT-Agent-Decomposition-Controlled-Sweep','eval','VAT 分解粒度对照实验评测资料处理')
m('SKILL-AGT-042-02','Skill-VAT-Agent-Decomposition-Controlled-Sweep','direct','跨境 VAT 判定支持实体口径核对')
m('SKILL-AGT-042-02','Skill-FiscalFeedback-Compliance-TippingDynamics','partial','财政反馈合规动力学支持口径风险判断')
m('SKILL-AGT-042-03','Skill-VATSplitPayment-Realtime-Compliance-Architecture','direct','实时 VAT 分账合规架构支持申报协作')
m('SKILL-AGT-042-03','Skill-Tax-Practice-Risk-Planning-Benchmark','eval','税务实务风险分层评估申报协作能力')

# AGT-043 律衡
m('SKILL-AGT-043-01','Skill-EULaw-Agent-Compliance-Architecture','partial','EU AI Agent 合规架构支持合同/责任审查')
m('SKILL-AGT-043-02','Skill-PriorArtSearch-LLM-Benchmark-Eval','direct','在先技术检索直接对应知识产权检索')
m('SKILL-AGT-043-02','Skill-Patent-Agent-Task-Suite-Benchmark','eval','专利任务套件评估检索/起草能力')
m('SKILL-AGT-043-02','Skill-CrossLingualPatent-PCT-Drafting-Dataset','partial','跨语专利数据支持知识产权检索')
m('SKILL-AGT-043-03','Skill-PatentClaim-Verbalization-Bottleneck','partial','专利权利要求生成瓶颈支持证据组织边界')
m('SKILL-AGT-043-03','Skill-EULaw-Agent-Compliance-Architecture','partial','合规架构支持争议证据责任链')

# AGT-044 安界
m('SKILL-AGT-044-01','Skill-TERE4AI-AIAct-Requirements-Tailoring','direct','法规要求裁剪直接支持产品准入核对')
m('SKILL-AGT-044-01','Skill-EULaw-Agent-Compliance-Architecture','direct','欧盟法 Agent 合规架构支持准入核对')
m('SKILL-AGT-044-02','Skill-EULaw-Agent-Compliance-Architecture','partial','合规架构支持宣称审查，未见母婴宣称专项')
m('SKILL-AGT-044-02','Skill-TERE4AI-AIAct-Requirements-Tailoring','partial','法规要求裁剪支持宣称约束')
m('SKILL-AGT-044-03','Skill-CTrace-Runtime-GDPR-Conformance','direct','运行时 GDPR 合规验证直接对应隐私需求分析')
m('SKILL-AGT-044-03','Skill-TERE4AI-AIAct-Requirements-Tailoring','partial','法规裁剪支持隐私需求识别')

# AGT-045 同尺
m('SKILL-AGT-045-01','Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop','direct','本体引导经营分析反馈支持指标契约')
m('SKILL-AGT-045-01','Skill-Consensus-Sensitive-Judge-Human-Ceiling-Eval','eval','共识敏感裁判可评估口径一致性判断')
m('SKILL-AGT-045-02','Skill-LLM-Native-Disambiguated-KB-Construction','direct','消歧知识库构建直接支持账号商品映射')
m('SKILL-AGT-045-02','Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction','partial','本体知识图谱支持对象映射')
m('SKILL-AGT-045-03','Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction','direct','本体锚定 KG 直接支持主数据治理')
m('SKILL-AGT-045-03','Skill-Ontology-Learning-Benchmark-Evaluation-Harness','eval','本体学习基准评估主数据治理能力')

# AGT-046 清源
m('SKILL-AGT-046-01','Skill-LoRaWAN-DataQuality-Audit-Pipeline','direct','长期数据质量审计直接对应数据质量')
m('SKILL-AGT-046-01','Skill-ArrivalBench-Pipeline-Replay-Silent-Failure','eval','管道重放静默失败审计数据质量')
m('SKILL-AGT-046-02','Skill-ArrivalBench-Pipeline-Replay-Silent-Failure','direct','数据管道对抗重放直接对应数据管道')
m('SKILL-AGT-046-03','Skill-Temporal-Financial-KG-Construction-Quality-Gate','partial','时序财务 KG 质量门支持溯源监测')
m('SKILL-AGT-046-03','Skill-ArrivalBench-Pipeline-Replay-Silent-Failure','partial','重放审计支持溯源监测')

# AGT-047 接桥
m('SKILL-AGT-047-01','Skill-CRM-Stateful-Execution-Contract-Bench','direct','有状态执行合同直接对应接口契约')
m('SKILL-AGT-047-01','Skill-Enterprise-Agent-Composite-EGI-Scorecard','eval','EGI 计分卡可评估契约完备性')
m('SKILL-AGT-047-02','Skill-ATAT-Trace-Driven-Toolset-Optimization','direct','轨迹驱动工具集优化直接对应业务工具实现')
m('SKILL-AGT-047-02','Skill-BRIA-Branch-Inspect-Adopt-Tool-Library','direct','工具库分支探索与采纳直接对应')
m('SKILL-AGT-047-02','Skill-Enterprise-Corpus-Skill-Navigation-Compiler','direct','企业语料到 Skill 编译器直接对应')
m('SKILL-AGT-047-03','Skill-RITE-Silent-ToolError-Resilience-Eval','eval','静默工具错误评估集成韧性')
m('SKILL-AGT-047-03','Skill-SLATE-LongHorizon-ToolSelection-Benchmark','eval','长程工具选择基准评估集成能力')
m('SKILL-AGT-047-03','Skill-Manufacturing-Tool-Orchestration-Reliability-Harness','direct','工具编排可靠性线束直接对应集成验证')
m('SKILL-AGT-047-03','Skill-Agent-Goal-Shift-Recovery-Bench','eval','目标偏移恢复基准评估集成恢复')

# AGT-048 积知
m('SKILL-AGT-048-01','Skill-Provenance-Preserving-Knowledge-Experiment-Loop','direct','溯源保持的知识—实验闭环直接对应知识溯源')
m('SKILL-AGT-048-01','Skill-Expert-Review-Knowledge-Expansion-RoA-Gate','direct','专家审阅知识扩边门支持知识溯源')
m('SKILL-AGT-048-01','Skill-Ontology-Grounded-Neuro-Symbolic-KG-Construction','partial','本体 KG 支持知识结构化')
m('SKILL-AGT-048-02','Skill-Enterprise-Corpus-Skill-Navigation-Compiler','direct','语料到 Skill 编译器直接对应技能版本生产')
m('SKILL-AGT-048-02','Skill-Context-Aware-Capability-Drift-Detection','direct','能力漂移检测直接支持技能版本治理')
m('SKILL-AGT-048-02','Skill-Capability-Lifecycle-Drift-Audit-State-Machine','direct','能力生命周期漂移审计概念直接对应')
m('SKILL-AGT-048-02','Skill-Experience-Candidate-Isolation-Quarantine-Workflow','direct','经验候选隔离审查直接支持版本晋级')
m('SKILL-AGT-048-03','Skill-Agent-Autonomy-Completion-Eligibility-Bench','eval','自治完成资格基准评估 playbook 可承接性')
m('SKILL-AGT-048-03','Skill-Agent-Error-Recovery-Checkpoint-Harness','eval','错误恢复检查点评估 playbook 可靠性')
m('SKILL-AGT-048-03','Skill-Enterprise-Transactional-Agent-Reliability-Gym','eval','事务完整性测试场评估 playbook 执行')
m('SKILL-AGT-048-03','Skill-Intervention-Value-Oversight-Routing','direct','干预价值监督路由支持 playbook 评估')
m('SKILL-AGT-048-03','Skill-Verifier-Judgment-Transport-Provenance-Gate','direct','验证器溯源修复门支持 playbook 评估')

# AGT-049 稳行
m('SKILL-AGT-049-01','Skill-Intervention-Value-Oversight-Routing','direct','干预价值监督路由直接支持运行监测')
m('SKILL-AGT-049-01','Skill-Evidence-Certificate-Agent-Verifier-Pipeline','direct','证据证书验证流水线支持运行监测')
m('SKILL-AGT-049-01','Skill-Agent-Autonomy-Completion-Eligibility-Bench','eval','自治资格基准评估运行完成能力')
m('SKILL-AGT-049-02','Skill-Agent-Autonomy-Completion-Eligibility-Bench','eval','完成资格基准间接评估容量边界')
m('SKILL-AGT-049-02','Skill-Enterprise-Transactional-Agent-Reliability-Gym','eval','事务可靠性测试场可压测容量边界')
m('SKILL-AGT-049-03','Skill-Agent-Error-Recovery-Checkpoint-Harness','eval','错误恢复检查点评估失败恢复')
m('SKILL-AGT-049-03','Skill-Enterprise-Transactional-Agent-Reliability-Gym','eval','事务完整性测试场评估失败恢复')
m('SKILL-AGT-049-03','Skill-Machine-Checked-Agent-Memory-Integrity-Gate','partial','记忆完整性门是恢复前预防控制，不是恢复执行')
m('SKILL-AGT-049-03','Skill-Risk-Aware-Abstention-Evidence-Freshness-Gate','partial','证据过期时弃权是预防控制，不是恢复执行')

# AGT-050 门卫
m('SKILL-AGT-050-01','Skill-Agent-Tool-Scope-Policy-Decision-Gate','direct','工具权限范围策略门直接对应访问控制')
m('SKILL-AGT-050-01','Skill-Least-Privilege-Action-Authorization-Gate','direct','最小权限动作授权概念直接对应')
m('SKILL-AGT-050-02','Skill-Agent-Open-Privilege-Exposure-Audit','direct','开放权限暴露审计直接对应授权审查')
m('SKILL-AGT-050-02','Skill-Agent-Tool-Scope-Policy-Decision-Gate','direct','工具权限策略门支持授权审查')
m('SKILL-AGT-050-03','Skill-Security-Incident-Containment-Credential-Revoke','direct','安全事件 containment 与凭据撤销概念直接对应')
m('SKILL-AGT-050-03','Skill-Machine-Checked-Agent-Memory-Integrity-Gate','partial','记忆完整性门支持事件后可信恢复')


# 首轮席位池补映射：这些卡仍只是候选，不因入槽而提高证据等级。
m('SKILL-AGT-019-01','Skill-BinDimensioning-Fulfillment-Packaging','partial','履约箱型规格支持物流方案包装约束')
m('SKILL-AGT-019-01','Skill-LastMile-CustomerPreference-BilevelRouting','partial','末端配送客户偏好支持物流方案设计')
m('SKILL-AGT-020-03','Skill-SorterBandits-Warehouse-Realtime-Optimization','direct','分拣机实时优化直接支持仓储协作')
m('SKILL-AGT-021-01','Skill-CatalogAgent-Catalog-Attribute-SelfLearning','partial','目录属性自学习支持渠道商品质量分析')
m('SKILL-AGT-021-02','Skill-ExperimentIncentive-Alignment-AB','partial','实验激励对齐支持行动组合设计')
m('SKILL-AGT-021-02','Skill-PFN-OffPolicy-Evaluation-InContext','eval','离线策略评估可评估行动组合')
m('SKILL-AGT-022-01','Skill-HonestyMechanism-Marketplace-Agent-Reputation','partial','listing 诚实声誉机制支持商品诊断风险识别')
m('SKILL-AGT-022-03','Skill-GCAST-Governed-Continual-SelfTraining','partial','受治理持续自训练支持 listing 优化边界')
m('SKILL-AGT-022-03','Skill-Toolflation-GEO-Spontaneous-Distortion-Risk','partial','生成引擎操纵失真风险约束 listing 优化')
m('SKILL-AGT-026-01','Skill-EPMRL-Product-Mapping-Price-Monitoring','partial','跨渠道同款价格监控支持价格敏感性判断')
m('SKILL-AGT-032-02','Skill-Coevolutionary-Multiagent-Ad-Delivery','partial','共进化广告投放系统支持预算分配机制')
m('SKILL-AGT-037-02','Skill-Multilingual-ToolUse-Decay-Launch-Gate','eval','多语客服工具使用衰减门禁评估售后处理')
m('SKILL-AGT-048-02','Skill-Experience-Candidate-Evidence-Promotion','direct','经验候选证据晋级概念直接支持技能版本治理')
m('SKILL-AGT-048-02','Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration','direct','经验记忆复用迁移风险校准支持技能版本治理')
m('SKILL-AGT-048-02','Skill-Semantic-Boundary-Agent-Memory-Evolution','direct','语义边界记忆演化支持技能版本治理')
m('SKILL-AGT-049-03','Skill-Semantic-Boundary-Agent-Memory-Evolution','partial','语义边界记忆演化支持恢复后的记忆一致性')
m('SKILL-MGT-002-05','Skill-Experience-Candidate-Evidence-Promotion','partial','经验证据晋级可支持规则下沉判定')
m('SKILL-MGT-002-05','Skill-Experience-Memory-Reuse-Transfer-Risk-Calibration','partial','经验迁移风险校准支持规则下沉边界')

# MGT-001 天時
m('SKILL-MGT-001-01','Skill-Global-Portfolio-Ranking-Resource-Reallocation','direct','全局组合排序与资源再分配概念直接对应')
m('SKILL-MGT-001-01','Skill-Strategic-Stop-And-Reallocation-Gate','direct','战略停止与再分配门支持组合排序')
m('SKILL-MGT-001-02','Skill-Global-Portfolio-Ranking-Resource-Reallocation','direct','资源再分配概念直接对应')
m('SKILL-MGT-001-02','Skill-Strategic-Stop-And-Reallocation-Gate','direct','停止后资源再分配门直接支持')
m('SKILL-MGT-001-03','Skill-Strategic-Stop-Kill-Decision-Criteria','direct','战略停止 kill 决策标准概念直接对应')
m('SKILL-MGT-001-03','Skill-Strategic-Stop-And-Reallocation-Gate','direct','战略停止门概念直接对应')
m('SKILL-MGT-001-04','Skill-Executive-Self-Dealing-Recusal-Screening','direct','高管自涉回避筛查概念直接对应')

# MGT-002 地利
m('SKILL-MGT-002-01','Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix','partial','异常队列与促销内容组合概念支持增长组合')
m('SKILL-MGT-002-01','Skill-Enterprise-Agent-Composite-EGI-Scorecard','eval','EGI 计分卡可评估增长组合执行质量')
m('SKILL-MGT-002-02','Skill-Counterfactual-Incrementality-Holdout-Builder','direct','反事实增量 holdout 构造直接对应')
m('SKILL-MGT-002-02','Skill-Growth-Portfolio-Counterfactual-Rule-Sink','direct','增长组合反事实归因与规则下沉概念直接对应')
m('SKILL-MGT-002-03','Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix','direct','促销与内容组合调度概念直接对应')
m('SKILL-MGT-002-04','Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix','direct','异常队列分派概念直接对应')
m('SKILL-MGT-002-05','Skill-Settlement-Reconciliation-Rule-Sink-Audit','direct','结算 reconciliation 规则下沉审计概念直接对应')
m('SKILL-MGT-002-05','Skill-Growth-Portfolio-Counterfactual-Rule-Sink','direct','规则下沉概念直接对应')

# MGT-003 人和
m('SKILL-MGT-003-01','Skill-Settlement-Reconciliation-Rule-Sink-Audit','direct','结算 reconciliation 审计直接对应')
m('SKILL-MGT-003-01','Skill-Financial-Evidence-Graph-Reconciliation-Trace','direct','财务证据图对账追溯直接对应')
m('SKILL-MGT-003-01','Skill-Payment-Finality-Effect-Oracle-Gate','direct','支付终局效果门支持结算差异分析')
m('SKILL-MGT-003-02','Skill-Cash-Runway-Resource-Constraint-Stress-Model','direct','现金跑道与资源约束压力模型概念直接对应')
m('SKILL-MGT-003-02','Skill-Inventory-Decision-Bias-Audit-Bench','eval','库存偏差审计可反映资源约束决策风险')
m('SKILL-MGT-003-03','Skill-Governance-Boundary-Cadence-Audit','direct','治理边界与节拍审计概念直接对应')
m('SKILL-MGT-003-03','Skill-Governance-Cadence-Constraint-Boundary-Engine','direct','约束边界引擎概念直接对应')
m('SKILL-MGT-003-04','Skill-Experience-Root-Cause-Quality-Incident-State','direct','体验根因与质量事件状态概念直接对应')
m('SKILL-MGT-003-04','Skill-Inventory-Decision-Bias-Audit-Bench','partial','库存偏差审计支持质量事件分析')
m('SKILL-MGT-003-05','Skill-Capability-Lifecycle-Drift-Audit-State-Machine','direct','能力生命周期漂移审计概念直接对应')
m('SKILL-MGT-003-05','Skill-Context-Aware-Capability-Drift-Detection','direct','上下文能力漂移检测直接对应')
m('SKILL-MGT-003-05','Skill-Requirement-Change-Impact-Propagation-Review','direct','变更影响传播评审支持能力供给审计')
m('SKILL-MGT-003-05','Skill-CRM-Stateful-Execution-Contract-Bench','eval','有状态执行合同基准评估运行约束')
m('SKILL-MGT-003-06','Skill-Governance-Boundary-Cadence-Audit','direct','治理边界与节拍审计概念直接对应')
m('SKILL-MGT-003-06','Skill-Governance-Cadence-Constraint-Boundary-Engine','direct','管理节拍约束引擎概念直接对应')
m('SKILL-MGT-003-07','Skill-Executive-Self-Dealing-Recusal-Screening','direct','高管自涉回避筛查概念直接对应')


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def load_frontmatter(md: Path) -> tuple[dict, str]:
    txt = md.read_text(encoding='utf-8', errors='replace')
    try:
        fm = yaml.safe_load(txt.split('---', 2)[1]) or {}
    except Exception:
        fm = {}
    return fm, txt


def collect_cards():
    cards = {}
    byseat = collections.defaultdict(list)
    for md in VAULT.rglob('Skill-*.md'):
        if 'papers' in md.parts:
            continue
        fm, txt = load_frontmatter(md)
        seats = fm.get('expert_seats') or []
        if isinstance(seats, str):
            seats = [seats]
        if not seats:
            continue
        title = str(fm.get('title') or md.stem)
        source = str(fm.get('source') or '')
        rel = str(md.relative_to(P2S_ROOT))
        cards[md.stem] = {
            'id': md.stem,
            'title': title,
            'source': source,
            'seats': seats,
            'path': rel,
            'text': txt,
        }
        for seat in seats:
            byseat[seat].append(md.stem)
    return cards, byseat


def collect_evidence(cards):
    claim_idx = collections.defaultdict(list)
    ver_idx = collections.defaultdict(list)
    papers = VAULT / 'papers'
    if papers.exists():
        for f in papers.rglob('claim-ledger.json'):
            claim_idx[f.parent.name].append(f)
        for f in papers.rglob('claim-ledger.md'):
            claim_idx[f.parent.name].append(f)
        for f in papers.rglob('verification_report.md'):
            ver_idx[f.parent.name].append(f)
        for f in papers.rglob('verification_report.json'):
            ver_idx[f.parent.name].append(f)
    arx_re = re.compile(r'(?<!\d)(\d{4}\.\d{4,5})(?:v\d+)?(?!\d)')
    out = {}
    for sid, c in cards.items():
        fm_source = c['source']
        # Evidence linkage is intentionally limited to the card frontmatter source.
        # Do not mine arXiv IDs from body text: related-work references must not
        # contaminate this card's evidence chain.
        arx = []
        for x in arx_re.findall(fm_source):
            if x not in arx:
                arx.append(x)
        dirs = []
        for a in arx:
            for d in (a, a+'v1', a+'v2', a+'v3', a+'v4'):
                if (d in claim_idx or d in ver_idx) and d not in dirs:
                    dirs.append(d)
        cfiles = []
        vfiles = []
        for d in dirs:
            cfiles += claim_idx[d]
            vfiles += ver_idx[d]
        local = False
        biz = False
        local_grades = []
        claims_complete = False
        for f in cfiles:
            if f.suffix != '.json':
                continue
            try:
                dat = json.loads(f.read_text(encoding='utf-8', errors='replace'))
            except Exception:
                continue
            claims_complete |= bool(dat.get('material_claims_complete'))
            for cl in dat.get('claims') or []:
                if cl.get('evidence_type') == 'LOCAL_REPRO' and cl.get('supports_candidate_verification'):
                    local = True
                    grade = str(cl.get('evidence_grade') or 'missing')
                    if grade not in local_grades:
                        local_grades.append(grade)
                if cl.get('evidence_type') == 'BUSINESS_ASSUMPTION':
                    biz = True
        if local and biz:
            tier = 'E3'
        elif local:
            tier = 'E2'
        elif cfiles or vfiles:
            tier = 'E1'
        else:
            tier = 'E0'
        out[sid] = {
            'tier': tier,
            'claim_files': len(cfiles),
            'verification_files': len(vfiles),
            'arxiv_dirs': dirs,
            'local_repro': local,
            'local_repro_grades': local_grades,
            'business_boundary': biz,
            'claims_complete': claims_complete,
            'source_kind': ('literature-review' if 'literature-review' in c['source'] else 'arxiv-search' if 'arxiv-search' in c['source'] else 'arxiv-id' if arx else 'other'),
        }
    return out


def role_tags(card_id: str, title: str) -> list[str]:
    low = (card_id + ' ' + title).lower()
    tags = []
    if any(k in low for k in ['bench','eval','harness','gym','testbed','arena','scorecard','probe','simulation','simulator','world-model','field-evidence','measurement','measure']):
        tags.append('评测')
    if any(k in low for k in ['gate','audit','oversight','abstention','authorization','privilege','policy','guardrail','recusal','boundary','compliance','containment']):
        tags.append('监督')
    if any(k in low for k in ['routing','workflow','orchestration','coordination','dispatcher','contract','commitment','handoff','triage','queue']):
        tags.append('编排')
    if any(k in low for k in ['tool','compiler','library','pipeline','kg','kb','memory','ontology','graph','data-quality']):
        tags.append('工具/知识')
    if not tags:
        tags.append('方法')
    elif '方法' not in tags and not any(k in low for k in ['bench','eval','harness','gym','testbed','arena','scorecard','probe']):
        tags.insert(0, '方法')
    return tags


def load_sage_context():
    html = HTML.read_text(encoding='utf-8', errors='replace')
    prd = json.loads(re.search(r'<script id="prd-data" type="application/json">(.*?)</script>', html, re.S).group(1))
    p2s = json.loads(re.search(r'<script type="application/json" id="p2s-data">(.*?)</script>', html, re.S).group(1))
    experts = {e['id']: e for e in prd['experts']}
    selected = collections.defaultdict(set)
    works = collections.defaultdict(set)
    for w in p2s['works']:
        for r in w['skillRefs']:
            selected[r['id']].add(r['evidenceClass'])
            works[r['id']].add(w['id'])
    return experts, selected, works


def load_product_registry():
    p = SAGE_PRODUCT_ROOT / 'apps/sage-shell/src/product/expert-registry.generated.ts'
    txt = p.read_text(encoding='utf-8', errors='replace')
    prod = {}
    for mo in re.finditer(r'\{"id":"(?:AGT|MGT)-\d{3}".*?\}', txt):
        try:
            e = json.loads(mo.group(0))
            prod[e['id']] = e
        except Exception:
            pass
    return prod


def collect_chain_refs():
    wf_refs = collections.Counter()
    for f in (P2S_ROOT / 'paper2skills-skills/paper-workflow/definitions').glob('*.yaml'):
        try:
            dat = yaml.safe_load(f.read_text(encoding='utf-8', errors='replace'))
        except Exception:
            continue
        for st in dat.get('steps') or []:
            for sid in st.get('skills') or []:
                wf_refs[str(sid)] += 1
    pb_refs = collections.Counter()
    mod_path = CONFIG / 'playbooks_data.py'
    spec = importlib.util.spec_from_file_location('playbooks_data', mod_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    for pb in getattr(mod, 'TOB_PLAYBOOKS', []) or []:
        for st in pb.get('steps') or []:
            for sid in st.get('skills') or []:
                pb_refs[str(sid)] += 1
    risk_refs = collections.Counter()
    risk = yaml.safe_load((CONFIG / 'risk_events_ontology.yaml').read_text(encoding='utf-8', errors='replace'))
    for ev in risk.get('events') or []:
        for ph in (ev.get('phases') or {}).values():
            for st in ph or []:
                if st.get('skill_id'):
                    risk_refs[str(st['skill_id'])] += 1
    agent_refs = collections.Counter()
    spec = importlib.util.spec_from_file_location('agents_data', CONFIG / 'agents_data.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    for a in getattr(mod, 'AGENT_CATALOG', []) or []:
        for sid in a.get('linked_skills') or []:
            agent_refs[str(sid)] += 1
    return wf_refs, pb_refs, risk_refs, agent_refs


def slot_status(cands):
    # cands: list of dicts with fit/tier
    if not cands:
        return 'GAP', '未定位到可信候选'
    best_direct = [c for c in cands if c['fit'] == 'direct']
    best_eval = [c for c in cands if c['fit'] == 'eval']
    best_partial = [c for c in cands if c['fit'] == 'partial']
    def best_tier(items):
        order = {'E3': 3, 'E2': 2, 'E1': 1, 'E0': 0}
        return max((order[x['tier']] for x in items), default=-1)
    if best_direct and best_tier(best_direct) == 3:
        return 'A候选', '有 direct 候选且证据达到 E3；仍需 Sage 任务评测'
    if best_direct and best_tier(best_direct) == 2:
        return 'B候选', '有 direct 候选且证据达到 E2；商业边界需补强'
    if best_direct and best_tier(best_direct) == 1:
        return 'B候选', '有 direct 候选且有 claim/report；缺本地复现'
    if best_direct:
        return 'D待补证', '有 direct 概念候选但无可用 claim/report'
    if best_eval and best_tier(best_eval) >= 1:
        return 'C参考', '主要价值是评测或验收，不证明业务执行方法'
    if best_partial and best_tier(best_partial) >= 1:
        return 'C参考', '只有部分/相邻能力证据'
    if best_eval or best_partial:
        return 'D待补证', '只有评测或部分概念候选且无可用证据'
    return 'C参考', '仅有场景或编排上下文'


def main():
    refresh_external = '--refresh-external' in os.sys.argv
    sage_experts, selected, selected_works = load_sage_context()
    ext_ready = (
        refresh_external
        and (CONFIG / 'orgmap_experts_3plus50.json').exists()
        and VAULT.exists()
        and (SAGE_PRODUCT_ROOT / 'apps/sage-shell/src/product/expert-registry.generated.ts').exists()
    )
    if not ext_ready and OUT_JSON.exists():
        prev = json.loads(OUT_JSON.read_text(encoding='utf-8'))
        summary = dict(prev['summary'])
        summary['inputs'] = dict(summary['inputs'])
        summary['inputs']['sage_html_sha256_12'] = sha(HTML)
        seat_rows = []
        for sr in prev['seats']:
            row = dict(sr)
            seat_id = row['seat']
            if seat_id in sage_experts:
                row['plane'] = sage_experts[seat_id].get('plane', row.get('plane', ''))
                row['mission_prd'] = sage_experts[seat_id].get('mission', row.get('mission_prd', ''))
            seat_rows.append(row)
        slot_rows = prev['slots']
        card_rows = prev['cards']
    else:
        org = json.loads((CONFIG / 'orgmap_experts_3plus50.json').read_text(encoding='utf-8'))['experts']
        cards, byseat = collect_cards()
        evidence = collect_evidence(cards)
        prod = load_product_registry()
        wf_refs, pb_refs, risk_refs, agent_refs = collect_chain_refs()

        errors = []
        explicit_ids = set(cards)
        seats_by_card = {sid: set(c['seats']) for sid, c in cards.items()}
        orgslots = {}
        for e in org:
            for s in e['skills']:
                orgslots[s['skill_id']] = (e['seat_id'], s)
        for slot_id, rows in MAP.items():
            if slot_id not in orgslots:
                errors.append(f'unknown slot {slot_id}')
                continue
            seat = orgslots[slot_id][0]
            for cid, fit, note in rows:
                if cid not in explicit_ids:
                    errors.append(f'{slot_id}: unknown card {cid}')
                elif seat not in seats_by_card[cid]:
                    errors.append(f'{slot_id}: {cid} not explicit for {seat}')
                if fit not in {'direct','eval','partial','context'}:
                    errors.append(f'{slot_id}: bad fit {fit}')
        if errors:
            raise SystemExit('mapping validation failed:\n' + '\n'.join(errors[:80]))

        # Build slot rows.
        slot_rows = []
        seat_stats = collections.defaultdict(lambda: collections.Counter())
        card_used = collections.defaultdict(list)
        card_fits = collections.defaultdict(list)
        for e in org:
            seat = e['seat_id']
            for s in e['skills']:
                slot_id = s['skill_id']
                rows = []
                for cid, fit, note in MAP.get(slot_id, []):
                    ev = evidence[cid]
                    rows.append({
                        'id': cid,
                        'fit': fit,
                        'note': note,
                        'tier': ev['tier'],
                        'source_kind': ev['source_kind'],
                        'roles': role_tags(cid, cards[cid]['title']),
                        'title': cards[cid]['title'],
                        'selected117': sorted(selected.get(cid, [])),
                        'workflowRefs': wf_refs[cid],
                        'playbookRefs': pb_refs[cid],
                        'riskRefs': risk_refs[cid],
                        'agentRefs': agent_refs[cid],
                    })
                    card_used[cid].append(slot_id)
                    card_fits[cid].append(fit)
                status, reason = slot_status(rows)
                order = {'direct': 0, 'eval': 1, 'partial': 2, 'context': 3}
                tier_order = {'E3': 0, 'E2': 1, 'E1': 2, 'E0': 3}
                rows.sort(key=lambda x: (order[x['fit']], tier_order[x['tier']], x['id']))
                slot_rows.append({
                    'slot_id': slot_id,
                    'seat': seat,
                    'alias': e['nickname'],
                    'seat_title': e['title'],
                    'slot_name': s['name'],
                    'legacy_kind': s['kind'],
                    'status': status,
                    'reason': reason,
                    'candidates': rows,
                    'seat_pool_count': len(byseat.get(seat, [])),
                })
                seat_stats[seat]['slots'] += 1
                seat_stats[seat]['legacy_' + s['kind']] += 1
                seat_stats[seat][status] += 1
                if any(c['fit'] == 'direct' for c in rows):
                    seat_stats[seat]['slots_with_direct'] += 1
                if any(c['tier'] == 'E3' for c in rows):
                    seat_stats[seat]['slots_with_e3'] += 1
                direct_rows = [c for c in rows if c['fit'] == 'direct']
                if any(c['tier'] == 'E3' for c in direct_rows):
                    seat_stats[seat]['direct_E3'] += 1
                elif any(c['tier'] == 'E2' for c in direct_rows):
                    seat_stats[seat]['direct_E2'] += 1
                elif any(c['tier'] == 'E1' for c in direct_rows):
                    seat_stats[seat]['direct_E1'] += 1
                elif direct_rows:
                    seat_stats[seat]['direct_E0_only'] += 1
                elif rows:
                    seat_stats[seat]['no_direct_with_reference'] += 1
                else:
                    seat_stats[seat]['no_candidate'] += 1

        # Seat summary.
        seat_rows = []
        for e in org:
            seat = e['seat_id']
            prd_mission = sage_experts.get(seat, {}).get('mission', '')
            prod_mission = prod.get(seat, {}).get('mission', '')
            p2s_mission = e['mission']
            if p2s_mission == prod_mission:
                align = 'mission：p2s=产品注册表'
            else:
                align = 'mission：p2s≠产品注册表'
            prod_title = prod.get(seat, {}).get('title', '')
            if prod_title and prod_title != e['title']:
                align += f"；title：p2s《{e['title']}》≠产品《{prod_title}》"
            if seat in {'AGT-008','AGT-029'}:
                align += '；品牌特例需裁定'
            if seat == 'AGT-048':
                align += '；治理对象扩展需裁定'
            seat_rows.append({
                'seat': seat,
                'alias': e['nickname'],
                'title': e['title'],
                'plane': sage_experts.get(seat, {}).get('plane', ''),
                'mission_p2s': p2s_mission,
                'mission_prd': prd_mission,
                'mission_product': prod_mission,
                'identity_note': align,
                'explicit_cards': len(byseat.get(seat, [])),
                **seat_stats[seat],
            })

        # Card rows.
        card_rows = []
        for cid, c in sorted(cards.items()):
            ev = evidence[cid]
            mapped_slots = card_used.get(cid, [])
            fits = card_fits.get(cid, [])
            if ev['tier'] == 'E3':
                recommendation = 'A候选评审池' if 'direct' in fits else 'A评测/参考评审池'
            elif ev['tier'] == 'E2':
                recommendation = 'B补商业边界' if 'direct' in fits else 'C评测/参考-补边界'
            elif ev['tier'] == 'E1':
                recommendation = 'B补本地复现' if 'direct' in fits else 'C评测/场景参考'
            elif 'direct' in fits:
                recommendation = 'D概念候选-先补证'
            else:
                recommendation = 'D观察/席位池'
            card_rows.append({
                'id': cid,
                'title': c['title'],
                'seats': c['seats'],
                'source': c['source'],
                'source_kind': ev['source_kind'],
                'tier': ev['tier'],
                'claim_files': ev['claim_files'],
                'verification_files': ev['verification_files'],
                'arxiv_dirs': ev['arxiv_dirs'],
                'local_repro': ev['local_repro'],
                'business_boundary': ev['business_boundary'],
                'claims_complete': ev['claims_complete'],
                'roles': role_tags(cid, c['title']),
                'local_repro_grades': ev['local_repro_grades'],
                'mapped_slots': mapped_slots,
                'seat_pool_only': not bool(mapped_slots),
                'recommendation': recommendation,
                'selected117': sorted(selected.get(cid, [])),
                'selected_work_count': len(selected_works.get(cid, [])),
                'workflowRefs': wf_refs[cid],
                'playbookRefs': pb_refs[cid],
                'riskRefs': risk_refs[cid],
                'agentRefs': agent_refs[cid],
                'path': c['path'],
            })

        summary = {
            'seat_count': len(org),
            'slot_count': len(slot_rows),
            'legacy_kind': dict(collections.Counter(x[1]['kind'] for x in orgslots.values())),
            'explicit_card_count': len(cards),
            'card_seat_links': sum(len(c['seats']) for c in cards.values()),
            'slot_status': dict(collections.Counter(r['status'] for r in slot_rows)),
            'direct_coverage': dict(collections.Counter(
                ('direct_E3' if any(c['fit'] == 'direct' and c['tier'] == 'E3' for c in r['candidates']) else
                 'direct_E2' if any(c['fit'] == 'direct' and c['tier'] == 'E2' for c in r['candidates']) else
                 'direct_E1' if any(c['fit'] == 'direct' and c['tier'] == 'E1' for c in r['candidates']) else
                 'direct_E0_only' if any(c['fit'] == 'direct' for c in r['candidates']) else
                 'no_direct_with_reference' if r['candidates'] else 'no_candidate')
                for r in slot_rows
            )),
            'card_recommendations': dict(collections.Counter(c['recommendation'] for c in card_rows)),
            'evidence_tiers': dict(collections.Counter(ev['tier'] for ev in evidence.values())),
            'source_kinds': dict(collections.Counter(ev['source_kind'] for ev in evidence.values())),
            'local_repro_grade_card_counts': dict(collections.Counter(g for ev in evidence.values() for g in ev['local_repro_grades'])),
            'local_repro_grade_by_tier': {
                tier: dict(collections.Counter(g for c in card_rows if c['tier'] == tier for g in c['local_repro_grades']))
                for tier in ['E3','E2']
            },
            'mapped_card_count': len(card_used),
            'seat_pool_only_card_count': len(cards) - len(card_used),
            'inputs': {
                'orgmap': 'paper_to_skills/paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json',
                'orgmap_sha256_12': sha(CONFIG / 'orgmap_experts_3plus50.json'),
                'sage_html_sha256_12': sha(HTML),
                'product_registry_sha256_12': sha(SAGE_PRODUCT_ROOT / 'apps/sage-shell/src/product/expert-registry.generated.ts'),
            },
        }

    data = {
        'summary': summary,
        'seats': seat_rows,
        'slots': slot_rows,
        'cards': card_rows,
    }
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # Markdown rendering helpers.
    def esc(x):
        return str(x).replace('|','\\|').replace('\n','<br>')
    def cand_text(c):
        refs = []
        if c['selected117']:
            refs.append('117:' + '/'.join(x.replace('-candidate','') for x in c['selected117']))
        if c['workflowRefs']:
            refs.append(f"WF×{c['workflowRefs']}")
        if c['playbookRefs']:
            refs.append(f"PB×{c['playbookRefs']}")
        if c['riskRefs']:
            refs.append(f"Risk×{c['riskRefs']}")
        if c['agentRefs']:
            refs.append(f"Agent×{c['agentRefs']}")
        ref = '；' + '，'.join(refs) if refs else ''
        return f"`{c['id']}`〔{c['fit']}/{c['tier']}/{'+'.join(c['roles'])}〕—{c['note']}{ref}"

    lines = []
    lines.extend([
        '---',
        'title: 53席专家能力矩阵草稿',
        'doc_type: analysis',
        'module: sage-native-soul',
        'topic: expert-capability-matrix',
        'status: draft',
        'created: 2026-12-15',
        'updated: 2026-12-18',
        'owner: self',
        'source: human+ai',
        '---',
        '',
        '# 53席专家能力矩阵草稿',
        '',
        '> 本文件是草稿，不是 Sage 正式 PRD，不是专家已胜任证明。它把 paper2skills 中的专家职责槽、显式专家 Skill 卡、论文/本地证据、117 项工作引用和协作链引用先拆成可审查矩阵。',
        '',
        '## 1. 使用边界',
        '',
        '- `direct / eval / partial / context` 是本轮人工首审的职责适配标签，仍需业务 owner 复核。`direct` 指可作为该职责核心方法的一环；`eval` 指主要用于评测或验收；`partial` 指只覆盖相邻或局部环节；`context` 指仅提供场景背景。预防、监测、评估和恢复执行被分开标记；不能把预防门或评测 harness 当作恢复能力。',
        '- `A候选 / B候选 / C参考 / D待补证 / GAP` 是**职责槽级候选状态**，不是专家绩效评级。',
        '- `A候选` 也只表示可以进入 Sage 任务评测设计，不表示 AI 已能独立完成。',
        '- `E0–E3` 只描述 paper2skills 文件内证据链。即使 E3 也多数只是卡片模板 fixture/dry-run 复现，不是算法正确性或业务效果证明。`E4` 必须是 Sage fixture 任务评测，`E5` 必须是影子或生产结果；本矩阵没有任何 E4/E5。',
        '- fallback、业务节点宽映射、Agent ROI、workflow/playbook/risk 顺序均不作为胜任证据。证据链只按卡片 frontmatter 的 `source` arXiv ID 关联；正文中的相关工作引用不回填为当前卡证据。',
        '- paper2skills 的 `orgmap` 接近 Sage 产品静态注册表，但不是最新 PRD 职责详案。所有职责槽均需做版本裁定。',
        '',
        '## 2. 输入快照',
        '',
        f"- 专家职责槽：`{summary['inputs']['orgmap']}`，sha256 前 12 位 `{summary['inputs']['orgmap_sha256_12']}`。",
        f"- Sage 离线 PRD 快照：`Sage-Native-soul/docs/product/sage-prd-native-operating-system-blueprint-stable.html`，sha256 前 12 位 `{summary['inputs']['sage_html_sha256_12']}`。",
        f"- Sage 产品静态专家注册表：sha256 前 12 位 `{summary['inputs']['product_registry_sha256_12']}`。",
        '- 机器可读矩阵草稿：`tmp/expert-capability-matrix-draft.json`（临时产物，用于后续生成正式资产）。',
        '',
        '## 3. 总体结果',
        '',
        '| 指标 | 数量 |',
        '|---|---:|',
        f"| 专家席位 | {summary['seat_count']} |",
        f"| legacy 职责槽 | {summary['slot_count']} |",
        f"| legacy direct / partial / gap | {summary['legacy_kind'].get('direct',0)} / {summary['legacy_kind'].get('partial',0)} / {summary['legacy_kind'].get('gap',0)} |",
        f"| 显式 expert_seats 卡 | {summary['explicit_card_count']} |",
        f"| 卡—席位显式链接 | {summary['card_seat_links']} |",
        f"| 本轮已映射到至少一个职责槽的卡 | {summary['mapped_card_count']} |",
        f"| 仍只在席位池未入槽的卡 | {summary['seat_pool_only_card_count']} |",
        f"| 与 117 项工作快照重叠的显式专家卡 | {sum(1 for c in card_rows if c['selected117'])} |",
        f"| 117 direct-candidate / supporting 引用 | {sum(1 for c in card_rows if 'direct-candidate' in c['selected117'])} / {sum(1 for c in card_rows if 'supporting' in c['selected117'])} |",
        f"| WF / playbook / risk / Agent exact-ID 重叠 | {sum(c['workflowRefs'] for c in card_rows)} / {sum(c['playbookRefs'] for c in card_rows)} / {sum(c['riskRefs'] for c in card_rows)} / {sum(c['agentRefs'] for c in card_rows)} |",
        '',
        '注：exact-ID 重叠为 0 表示这些显式专家卡尚未被协作链或 Agent 包装精确引用；不表示没有语义相近能力。117 重叠引用沿用上一轮业务工作快照标签，不是专家胜任证据。',
        '',
        '### 3.1 职责槽状态',
        '',
        '| 状态 | 数量 | 含义 |',
        '|---|---:|---|',
    ])
    status_meaning = {
        'A候选':'有 direct 候选且证据达到 E3；可进入 Sage 评测设计',
        'B候选':'有 direct 候选且有 E1/E2；需补证据或商业边界',
        'C参考':'主要是评测、上下文或部分能力参考',
        'D待补证':'有概念候选但无可用 claim/report',
        'GAP':'未定位到可信候选',
    }
    for st in ['A候选','B候选','C参考','D待补证','GAP']:
        lines.append(f"| {st} | {summary['slot_status'].get(st,0)} | {status_meaning[st]} |")
    lines.extend([
        '',
        '### 3.2 职责槽 direct 证据覆盖（更诚实的覆盖口径）',
        '',
        '这一口径只看人工首审为 `direct` 的候选，不把 eval/partial/context 当作覆盖。它比「席位有卡」更接近真实能力缺口。',
        '',
        '| direct 覆盖层 | 数量 | 含义 |',
        '|---|---:|---|',
        f"| direct E3 | {summary['direct_coverage'].get('direct_E3',0)} | 至少一张 direct 候选达到 E3 |",
        f"| direct E2 | {summary['direct_coverage'].get('direct_E2',0)} | 最高 direct 证据为 E2 |",
        f"| direct E1 | {summary['direct_coverage'].get('direct_E1',0)} | 最高 direct 证据为 E1，缺本地复现 |",
        f"| direct 仅 E0 | {summary['direct_coverage'].get('direct_E0_only',0)} | 有 direct 概念候选但无可用证据 |",
        f"| 无 direct，仅有 eval/partial/context | {summary['direct_coverage'].get('no_direct_with_reference',0)} | 不能视为职责覆盖 |",
        f"| 无候选 | {summary['direct_coverage'].get('no_candidate',0)} | 硬缺口 |",
        '',
        '### 3.3 卡片证据等级',
        '',
        '| 等级 | 数量 | 定义 |',
        '|---|---:|---|',
        f"| E3 | {summary['evidence_tiers'].get('E3',0)} | 有机器可读本地复现，且披露商业假设边界 |",
        f"| E2 | {summary['evidence_tiers'].get('E2',0)} | 有机器可读本地复现，但商业假设边界未机器明示 |",
        f"| E1 | {summary['evidence_tiers'].get('E1',0)} | 有 claim/report 或论文证据链接，但无机器可读本地复现 |",
        f"| E0 | {summary['evidence_tiers'].get('E0',0)} | 无可用 claim/report 证据链接 |",
        '',
        f"证据边界：E2/E3 中的 `LOCAL_REPRO` 不是生产验证。当前 {summary['evidence_tiers'].get('E3',0)} 张 E3 全部是 L2 fixture/dry-run；{summary['evidence_tiers'].get('E2',0)} 张 E2 中 {summary['local_repro_grade_by_tier']['E2'].get('L1-public-or-runtime',0)} 张为 L1 public/runtime、{summary['local_repro_grade_by_tier']['E2'].get('L2-fixture-or-dry-run',0)} 张为 L2 fixture/dry-run。L2 通常只证明卡片代码模板跨进程可重复、退出码为 0 并输出标记；不证明算法正确、业务有效或 Sage 可承接。因此 E3 表示证据边界最干净，不表示技术证据最强；E2 中的 L1 卡可能在运行证据上更强，但商业假设边界未机器明示。机械复核还发现：若从正文相关工作引用补 arXiv ID，会把 `2608.30730` 的 L1 证据错误挂到 `Skill-Crossborder-Shop-Arena-Long-Horizon-Eval`；因此证据链只按 frontmatter `source` 关联。",
        '',
        '### 3.4 卡片推荐处置',
        '',
        '| 推荐处置 | 数量 |',
        '|---|---:|',
    ])
    for key in ['A候选评审池','A评测/参考评审池','B补商业边界','B补本地复现','C评测/参考-补边界','C评测/场景参考','D概念候选-先补证','D观察/席位池']:
        lines.append(f"| {key} | {summary['card_recommendations'].get(key,0)} |")
    lines.extend([
        '',
        '## 4. 53 席总览',
        '',
        '| 席位 | 职责槽 direct/partial/gap | 显式卡 | A/B/C/D/GAP | direct证据 E3/E2/E1/E0 | 无direct/无候选 | 身份版本备注 |',
        '|---|---:|---:|---:|---:|---:|---|',
    ])
    for r in seat_rows:
        ab = f"{r.get('A候选',0)}/{r.get('B候选',0)}/{r.get('C参考',0)}/{r.get('D待补证',0)}/{r.get('GAP',0)}"
        dcov = f"{r.get('direct_E3',0)}/{r.get('direct_E2',0)}/{r.get('direct_E1',0)}/{r.get('direct_E0_only',0)}"
        nodirect = f"{r.get('no_direct_with_reference',0)}/{r.get('no_candidate',0)}"
        lines.append(
            f"| `{r['seat']}` {r['alias']} {esc(r['title'])}<br>{esc(r['plane'])} | {r.get('legacy_direct',0)}/{r.get('legacy_partial',0)}/{r.get('legacy_gap',0)} | {r['explicit_cards']} | {ab} | {dcov} | {nodirect} | {esc(r['identity_note'])} |"
        )
    lines.extend([
        '',
        '## 5. 逐职责槽矩阵',
        '',
        '说明：`〔direct/E3/监督+方法〕` 依次表示职责适配、证据等级、候选角色。`eval` 表示更适合做评测或验收工具，不直接证明业务执行方法。',
    ])
    cur_seat = None
    for r in slot_rows:
        if r['seat'] != cur_seat:
            cur_seat = r['seat']
            seat_info = next(x for x in seat_rows if x['seat'] == cur_seat)
            lines.extend([
                '',
                f"### {cur_seat}｜{r['alias']}｜{r['seat_title']}",
                '',
                f"- plane/group：{seat_info['plane'] or '未在 prd-data 中定位'}",
                f"- paper2skills mission：{seat_info['mission_p2s']}",
                f"- 产品注册表 mission：{seat_info['mission_product'] or '未定位'}",
                f"- Sage PRD mission：{seat_info['mission_prd'] or '未在 prd-data 中定位'}",
                f"- 身份版本备注：{seat_info['identity_note']}。PRD mission 与 paper2skills/product 版本不逐字一致，必须按 seat ID 对齐并人工裁定职责演进。",
                '',
                '| 职责槽 | legacy | 状态 | 候选与证据 | 下一步 |',
                '|---|---|---|---|---|',
            ])
        if r['candidates']:
            cand = '<br>'.join(cand_text(c) for c in r['candidates'][:4])
            if len(r['candidates']) > 4:
                cand += f"<br>另有 {len(r['candidates'])-4} 条候选，见 JSON。"
        else:
            cand = '未定位到可信候选。'
        if r['status'] == 'A候选':
            nxt = '进入 Sage fixture 评测设计；仍不得授权执行。'
        elif r['status'] == 'B候选':
            nxt = '补商业边界或本地复现后进入评测设计。'
        elif r['status'] == 'C参考':
            nxt = '只作评测、场景或协作参考；另找方法候选。'
        elif r['status'] == 'D待补证':
            nxt = '先补论文证据链；未补前不得写成能力。'
        else:
            nxt = '列入能力缺口；不得用相邻 Skill 填充。'
        lines.append(f"| `{r['slot_id']}` {esc(r['slot_name'])} | {r['legacy_kind']} | **{r['status']}**<br>{esc(r['reason'])} | {cand} | {nxt} |")

    lines.extend([
        '',
        '## 6. PRD 版本演进缺口（不计入 167 个 legacy 槽）',
        '',
        '以下不是正式新职责槽，而是从 Sage PRD mission 与 paper2skills legacy mission 的差异中抽出的候选新增能力面。它们说明：即使 legacy 槽看似有候选，也不能据此认定新版职责已覆盖。',
        '',
        '| 席位 | PRD 新增/强化信号 | legacy 覆盖判断 | 建议处置 |',
        '|---|---|---|---|',
        '| `AGT-004` 知人 | 组织能力供需、岗位产品化（CVS-01）、胜任评估与协作安排 | legacy 仍是培训、招聘、人事行政；核心职责已明显漂移 | 新增职责槽；把承接资格、岗位能力图谱、人机协作安排分开评测 |',
        '| `AGT-005` 守衡 | 高风险 STG-06 独立复核、同源敞口核查、证伪门禁、高频特批审计 | legacy 只有抽样审计、证据复核、利益冲突检查；未覆盖同源敞口与证伪门禁 | 新增独立复核门禁槽；优先复用证据证书、溯源、弃权候选 |',
        '| `AGT-047` 接桥 | BVS-06/CVS-03、商业 MCP、幂等适配器、回执核验工具 | legacy 接口契约/工具实现/集成验证方向接近，但没有幂等、回执、商业 MCP 的明确槽 | 细化接口契约槽；外部写动作仍只验证草稿、审批链、幂等与回执设计 |',
        '| `AGT-048` 积知 | K0–K8 入库、四步经验晋级、Skill 盲测、行业版本评估 | legacy 知识溯源/技能版本/Playbook 评估只覆盖一部分 | 新增知识分层、经验晋级、版本接续评估槽；这是第一批评测重点 |',
        '| `AGT-049` 稳行 | RoleReleaseBundle 七态门禁、观测告警、故障隔离、接管恢复 | legacy 运行监测/容量/失败恢复方向接近，但缺少发布包状态门禁 | 新增发布包门禁槽；容量管理仍缺方法候选 |',
        '| `AGT-050` 门卫 | 能力登记准入、双轨委托边界、最小权限、凭据隔离、平行入口检测 | legacy 访问控制/授权审查/安全事件处理只覆盖一部分 | 新增委托边界与平行入口检测槽；不得把能力候选当授权 |',
        '| `MGT-001/002/003` | 全局组合、需求侧 38 岗、财务合规与平台 12 岗的跨域治理责任 | legacy 已有治理方向，但关键槽多为 gap 或 E0 概念候选 | 先补证和 fixture 化，不得写成已具备治理能力 |',
        '',
        '## 7. 第一评审队列',
        '',
        '### 7.1 E3 证据候选（30 张）',
        '',
        '这些卡片具备当前最完整的 paper2skills 内部证据链。注意：30 张全部是 L2 fixture/dry-run 级本地复现，不是算法正确性、业务效果或生产运行证明；仍需职责适配复核和 Sage fixture 评测。',
        '',
        '| Skill | 席位 | 已映射职责槽 | 117 工作引用 | 链引用 |',
        '|---|---|---|---|---|',
    ])
    for c in [x for x in card_rows if x['tier'] == 'E3']:
        chain = []
        if c['workflowRefs']: chain.append(f"WF×{c['workflowRefs']}")
        if c['playbookRefs']: chain.append(f"PB×{c['playbookRefs']}")
        if c['riskRefs']: chain.append(f"Risk×{c['riskRefs']}")
        if c['agentRefs']: chain.append(f"Agent×{c['agentRefs']}")
        lines.append(f"| `{c['id']}` | {', '.join(c['seats'])} | {len(c['mapped_slots'])} | {', '.join(c['selected117']) or '—'} | {', '.join(chain) or '—'} |")
    lines.extend([
        '',
        '### 7.2 E2 证据候选（需补商业边界）',
        '',
        '| Skill | 席位 | 已映射职责槽 | 备注 |',
        '|---|---|---:|---|',
    ])
    for c in [x for x in card_rows if x['tier'] == 'E2']:
        lines.append(f"| `{c['id']}` | {', '.join(c['seats'])} | {len(c['mapped_slots'])} | 有本地复现；商业假设边界未机器明示 |")
    lines.extend([
        '',
        '### 7.3 关键但必须先补证的概念候选',
        '',
        '| Skill | 席位 | 原因 |',
        '|---|---|---|',
    ])
    key_no = [
        'Skill-Role-Competency-Agent-Qualification-Audit',
        'Skill-Dynamic-Capability-Matching-Expert-Routing',
        'Skill-Conflict-Of-Interest-Sampling-Audit',
        'Skill-Capability-Lifecycle-Drift-Audit-State-Machine',
        'Skill-Experience-Candidate-Evidence-Promotion',
        'Skill-Least-Privilege-Action-Authorization-Gate',
        'Skill-Strategic-Stop-And-Reallocation-Gate',
        'Skill-Global-Portfolio-Ranking-Resource-Reallocation',
        'Skill-Growth-Portfolio-Counterfactual-Rule-Sink',
        'Skill-Governance-Boundary-Cadence-Audit',
        'Skill-Settlement-Reconciliation-Rule-Sink-Audit',
        'Skill-Anomaly-Queue-Dispatch-Promo-Content-Mix',
        'Skill-Cash-Runway-Resource-Constraint-Stress-Model',
        'Skill-Executive-Self-Dealing-Recusal-Screening',
    ]
    byid = {c['id']: c for c in card_rows}
    for cid in key_no:
        c = byid.get(cid)
        if c:
            lines.append(f"| `{cid}` | {', '.join(c['seats'])} | {c['tier']} / {c['source_kind']}；对专家治理关键，但当前不能作为能力证据 |")

    lines.extend([
        '',
        '## 8. 全量显式专家卡索引（250 张）',
        '',
        '`槽数=0` 表示本轮尚未人工映射到具体职责槽；它仍在席位池内，不能自动视为覆盖。`117` 列沿用上一轮业务工作快照中的 `direct-candidate/supporting` 标签，只表示业务方法交叉，不表示专家胜任。',
        '',
        '| Skill | 席位 | 证据 | 推荐处置 | 来源类型 | 角色初判 | 槽数 | 117 | WF/PB/Risk/Agent |',
        '|---|---|---|---|---|---|---:|---|---|',
    ])
    for c in card_rows:
        chain = f"{c['workflowRefs']}/{c['playbookRefs']}/{c['riskRefs']}/{c['agentRefs']}"
        lines.append(f"| `{c['id']}` | {', '.join(c['seats'])} | {c['tier']} | {c['recommendation']} | {c['source_kind']} | {'+'.join(c['roles'])} | {len(c['mapped_slots'])} | {', '.join(c['selected117']) or '—'} | {chain} |")

    lines.extend([
        '',
        '## 9. missing lookup reconciliation',
        '',
        '| 查询名 | 结论 | 处理 |',
        '|---|---|---|',
        '| `Skill-Business-World-Model-Strategic-Alignment` | 当前 paper2skills 全仓 0 个文件、0 个引用；最接近且实际存在的是 `Skill-Business-World-Model-Goal-Driven-Planning`。 | 视为上一轮抽取时的陈旧或误写 lookup，不作为缺失证据卡。 |',
        '| `Skill-VOC-Aspect-Extraction` | 不是当前库缺失卡；`skill-aliases.json` 标记为 `__MIGRATED_TO_AI_NLP_VOC__`，候选队列为 `external_migrated`。 | 只作外部迁移审计线索，不纳入本矩阵 250 卡。 |',
        '',
        '## 10. 本轮初步判断',
        '',
        f"1. 只有 {summary['direct_coverage'].get('direct_E3',0)+summary['direct_coverage'].get('direct_E2',0)+summary['direct_coverage'].get('direct_E1',0)}/167 个职责槽有至少一张 E1+ direct 候选；{summary['direct_coverage'].get('direct_E3',0)+summary['direct_coverage'].get('direct_E2',0)}/167 有 E2/E3 direct 候选。其余 {summary['direct_coverage'].get('direct_E0_only',0)+summary['direct_coverage'].get('no_direct_with_reference',0)+summary['direct_coverage'].get('no_candidate',0)}/167 连弱证据 direct 候选都不足。",
        '2. 专家能力体系的相对优先候选不在普通业务运营层，而在 AGT-005/047/048/049/050 与部分 AGT-002/004 的治理、承接、复核、工具、权限和运行可靠性能力。',
        '3. MGT 三席职责方向非常关键，但多数核心候选处于 E0 或概念状态，必须先补证，不能写成已具备。',
        '4. 多数业务运营席位已有论文化方法或评测环境，但距离「在特定任务范围和支持条件下独立胜任」仍缺 Sage fixture 评测。',
        '5. 117 项工作候选与专家显式卡的交集较小。后续应交叉链接，而不是把业务方法重复塞进专家目录。',
        '6. 下一步应先由业务 owner 复核本矩阵中的 direct/partial/eval 标签，再决定是否进入正式 PRD 与离线 HTML。',
        '',
        '## 11. 待业务确认的问题',
        '',
        '1. `AGT-008` 与 `AGT-029` 的品牌特例 mission 是否仅作为历史来源保留？',
        '2. `AGT-004` 是否按 PRD 新使命新增「组织能力供需、岗位产品化、胜任评估、协作安排」四类职责槽？',
        '3. `AGT-048` 是否正式从「Playbook治理」升级为「知识技能与工作流治理」，并新增 K0–K8、经验四步晋级、Skill 盲测、行业版本评估职责槽？',
        '4. `AGT-049` 是否新增 RoleReleaseBundle 七态门禁与接管恢复职责槽？',
        '5. MGT 三席的 gap 槽是否确认为 P0 治理缺口，优先补证而非先用概念卡占位？',
        '6. `AGT-005`、`AGT-047`、`AGT-050` 是否也按新版 mission 分别新增同源敞口/证伪门禁、幂等回执/商业 MCP、委托边界/平行入口检测职责槽？',
        '',
    ])
    OUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUT_MD.write_text('\n'.join(lines).rstrip('\n') + '\n', encoding='utf-8')
    print(json.dumps({
        'markdown': str(OUT_MD.relative_to(SAGE_ROOT)),
        'json': str(OUT_JSON.relative_to(SAGE_ROOT)),
        'summary': summary,
        'markdown_lines': len(lines),
    }, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
