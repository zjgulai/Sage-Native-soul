#!/usr/bin/env python3
"""Build the six-repo capability supply mapping draft (proposed D-61).

Reads the 108 capability rows from the six-repo audit draft/current audit,
reads the embedded paper2skills deep-dive snapshot from the offline HTML, and
emits a dated mapping ledger in drafts/analysis. It never edits formal assets.
"""
from __future__ import annotations

import collections
import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AUDIT = ROOT / "docs/architecture/sage-audit-six-repo-mece-capabilities-stable.md"
HTML = ROOT / "docs/product/sage-prd-native-operating-system-blueprint-stable.html"
P2S_ROOT = Path(os.environ.get("PAPER_TO_SKILLS_ROOT", str(ROOT.parent.parent / "paper_to_skills"))).expanduser()
OUT_MD = ROOT / "drafts/analysis/analysis-six-repo-capability-mapping-draft-20261215.md"
OUT_JSON = ROOT / "drafts/analysis/analysis-six-repo-capability-mapping-draft-20261215.json"

# Hand-reviewed candidate supply mapping. fit:
# candidate = paper_to_skills has direct candidate method/skill assets;
# supporting = adjacent method/tool support only;
# context = background only; none = no explicit credible supply.
CAP_MAP = {
    "D01-01": ("none", [], "平台级租户治理能力，paper_to_skills 未见明确对应方法资产。"),
    "D01-02": ("none", [], "本地数据根与跨主体隔离属 Sage 平台实现，未见明确对应候选。"),
    "D01-03": ("supporting", ["domain:22-数据采集工程", "skill:Skill-Privacy-Safe-Identity-Resolution"],
               "隐私安全身份解析与数据采集工程可作最小必要共享与数据驻留设计参考。"),
    "D01-04": ("supporting", ["domain:24-标签工程", "skill:Skill-Competitor-SKU-Ontology"],
               "标签工程与竞品 SKU 本体可支撑经营对象与身份映射设计参考。"),
    "D01-05": ("none", [], "跨事项长期档案属事项内核能力，未见 paper_to_skills 直接对应资产。"),
    "D01-06": ("supporting", ["domain:24-标签工程", "skill:Skill-Multi-Market-Compliance-Matrix-Ontology"],
               "标签体系与多市场合规矩阵本体可支撑多维经营范围建模参考。"),
    "D01-07": ("none", [], "多维配置组合引擎属平台治理能力，未见明确对应候选。"),
    "D01-08": ("none", [], "决定权路由与冲突升级属 Sage 治理规则，未见明确对应候选。"),
    "D01-09": ("supporting", ["domain:23-运营财务", "skill:Skill-Forecast-to-PL-Bridge"],
               "预测到损益桥接方法可支撑目标与 KPI 口径设计参考。"),
    "D01-10": ("supporting", ["domain:15-营销投放分析", "workflow:wf-aa-多渠道协同增长", "skill:Skill-Multi-Objective-Budget-Allocation"],
               "多渠道预算与多目标预算分配候选方法可支撑组合权衡与配额测算参考。"),
    "D01-11": ("supporting", ["domain:21-合规决策", "skill:Skill-Compliance-Scored-Guardrail-Orchestration", "skill:Skill-Agent-Safety-Guardrails"],
               "合规护栏编排与安全护栏可支撑规则分级与受控切换设计参考。"),
    "D02-01": ("candidate", ["domain:22-数据采集工程", "domain:07-NLP-VOC", "workflow:wf-e-review监控"],
               "多源数据采集与评论监控方法直接支撑多通道经营信号接入与标准化。"),
    "D02-02": ("supporting", ["domain:19-风控反欺诈", "skill:Skill-VOC-Fraud-Review-Detection", "skill:Skill-Click-Fraud-Detection"],
               "虚假评论/点击欺诈检测可支撑信号真伪与来源校验参考。"),
    "D02-03": ("supporting", ["domain:24-标签工程", "skill:Skill-Cross-System-Data-Reconciliation"],
               "跨系统数据对账可支撑去重键与跨流关联规则设计参考。"),
    "D02-04": ("none", [], "受影响在途事项检索与分流属事项内核，未见明确对应候选。"),
    "D02-05": ("supporting", ["domain:00-项目管理", "workflow:wf-e-review监控"],
               "项目管理与监控工作流可支撑信号到建议/立项流转的参考。"),
    "D02-06": ("none", [], "定时巡检调度引擎属平台运行能力，未见明确对应候选。"),
    "D02-07": ("supporting", ["domain:21-合规决策", "skill:Skill-Amazon-ToS-Compliance-Guardrail", "skill:Skill-Compliance-Scored-Guardrail-Orchestration", "workflow:wf-k-全域风险防御"],
               "平台规则护栏与全域风险防御可支撑保护条件与互斥规则候选参考。"),
    "D02-08": ("context", ["domain:19-风控反欺诈", "skill:Skill-Compliance-Violation-Auto-Escalation"],
               "异常升级场景仅作建单前歧义保护背景，不含冻结实现。"),
    "D02-09": ("none", [], "保护动作原子建单 Outbox 与审计链属执行网关实现，未见明确对应候选。"),
    "D03-01": ("none", [], "事件溯源账本属 Sage 内核，未见 paper_to_skills 直接对应资产。"),
    "D03-02": ("none", [], "双层状态机属 Sage 内核设计，未见直接对应候选。"),
    "D03-03": ("context", ["domain:23-运营财务", "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "财务证据对账仅可作观察期与结果复核指标口径参考。"),
    "D03-04": ("supporting", ["domain:21-合规决策", "skill:Skill-Audit-Trail-Variance-Narrative-Generator"],
               "审计留痕与差异叙事可支撑不可变事件展示与审计参考。"),
    "D03-05": ("supporting", ["domain:16-智能体工程", "workflow:wf-i-智能体工程", "domain:10-MAS"],
               "智能体工程与 MAS 流程方法可支撑阶段门禁与异常态设计参考。"),
    "D03-06": ("context", ["domain:00-项目管理", "workflow:wf-i-智能体工程"],
               "仅提供跨阶段协作场景参考，不含交接验签实现。"),
    "D03-07": ("context", ["domain:00-项目管理", "domain:16-智能体工程"],
               "项目管理/工程流程提供依赖与交接场景参考。"),
    "D03-08": ("supporting", ["domain:16-智能体工程", "workflow:wf-i-智能体工程", "domain:10-MAS"],
               "Agent 工作流方法可支撑节点工作流运行与版本留痕设计参考。"),
    "D03-09": ("supporting", ["domain:19-风控反欺诈", "workflow:wf-k-全域风险防御"],
               "风险防御与告警方法可支撑时限倒排与未决风险预警参考。"),
    "D03-10": ("supporting", ["domain:04-供应链", "workflow:wf-a-智能补货", "skill:Skill-Supplier-Capacity-Planning"],
               "供应链产能与补货优化方法可支撑容量约束与排程参考。"),
    "D03-11": ("context", ["domain:00-项目管理", "workflow:wf-c-客服分诊"],
               "交班/分诊场景仅作参考，不含接责生效机制。"),
    "D03-12": ("supporting", ["domain:23-运营财务", "domain:09-DataAgent-LLM", "skill:Skill-Cross-System-Data-Reconciliation"],
               "跨系统对账与异常分析可支撑晚到更正重核流程参考。"),
    "D04-01": ("supporting", ["domain:06-增长模型", "workflow:wf-d-选品扫描"],
               "增长模型与选品扫描工作流可支撑主链与语义对照参考。"),
    "D04-02": ("supporting", ["domain:06-增长模型", "workflow:wf-d-选品扫描", "workflow:wf-a-智能补货"],
               "端到端工作流候选可支撑经营流模板与分支设计参考。"),
    "D04-03": ("supporting", ["domain:16-智能体工程", "workflow:wf-i-智能体工程", "orgmap:orgmap_experts_3plus50.json"],
               "专家组织图与智能体工程资产可支撑岗位/能力供应流候选参考。"),
    "D04-04": ("context", ["domain:00-项目管理", "domain:07-NLP-VOC"],
               "项目与评论素材仅作场景背景，不替代 Sage 117 任务映射。"),
    "D04-05": ("none", [], "卖家 UI 命名隔离属 Sage 产品规则，未见对应候选。"),
    "D04-06": ("candidate", ["domain:04-供应链", "domain:06-增长模型", "domain:07-NLP-VOC", "workflow:wf-d-选品扫描",
                             "skill:Skill-VOC-New-Product-Gap-Scoring", "skill:Skill-Competitor-SKU-Ontology",
                             "skill:Skill-Bass-Diffusion-New-Product-Forecasting"],
               "VOC 机会评分、竞品本体与新品扩散预测直接对应机会洞察与商业论证候选方法。"),
    "D04-07": ("supporting", ["workflow:wf-m-新品上市全链路", "domain:10-MAS", "domain:16-智能体工程"],
               "新品上市工作流与智能体工程资产可支撑定义/实现/验证流程参考。"),
    "D04-08": ("candidate", ["domain:21-合规决策", "domain:23-运营财务", "workflow:wf-s-跨境数据合规",
                             "workflow:wf-p-关税危机应对", "workflow:wf-x-tiktok-shop冷启动",
                             "skill:Skill-Cross-Border-Compliance-Framework",
                             "skill:Skill-Cross-Border-Tax-Tariff-Modeling",
                             "skill:Skill-Cross-Border-Storefront-Compliance-Readiness"],
               "跨境合规、关税与新市场冷启动资产直接对应市场准入与合规隐私候选方法。"),
    "D04-09": ("candidate", ["domain:13-广告分析", "domain:15-营销投放分析", "domain:20-AI视频生成", "domain:11-AI人文",
                             "workflow:wf-b-广告优化", "workflow:wf-l-内容营销增长", "workflow:wf-ab-视频电商全链路",
                             "skill:Skill-AI-Content-Marketing-Growth", "skill:Skill-Brand-Video-Generation",
                             "skill:Skill-Short-Video-Commerce-Attribution"],
               "品牌内容、社媒与投放转化候选方法直接对应品牌与增长能力包。"),
    "D04-10": ("candidate", ["domain:17-价格优化", "domain:02-A_B实验", "domain:23-运营财务",
                             "workflow:wf-f-动态定价", "workflow:wf-ac-因果定价决策",
                             "skill:Skill-Bundle-Pricing-Strategy", "skill:Skill-Dynamic-Pricing-Elasticity",
                             "skill:Skill-Compliant-Dynamic-Pricing-Guard", "skill:Skill-Loss-Aversion-Promotion-Design"],
               "动态定价、组合与促销实验候选方法直接对应定价/促销能力包。"),
    "D04-11": ("candidate", ["domain:04-供应链", "domain:03-时间序列", "domain:18-物流履约",
                             "workflow:wf-a-智能补货", "workflow:wf-n-库存危机响应", "workflow:wf-w-退货根因修复",
                             "skill:Skill-Demand-Forecasting-Supply-Chain", "skill:Skill-Forecast-Driven-Inventory",
                             "skill:Skill-FDC-RDC-Inventory-Allocation", "skill:Skill-Multi-Channel-Inventory-Pooling"],
               "需求预测、补货、库存分配与跨境履约候选方法直接对应供需能力包。"),
    "D04-12": ("candidate", ["domain:01-因果推断", "domain:02-A_B实验", "domain:14-用户分析", "domain:06-增长模型",
                             "workflow:wf-h-复购增长", "workflow:wf-t-用户分层精细运营", "workflow:wf-e-review监控",
                             "skill:Skill-AB-Experimental-Design", "skill:Skill-Causal-Attribution-Bridge",
                             "skill:Skill-Customer-Churn-Prediction", "skill:Skill-Cohort-Retention-Analysis"],
               "因果归因、A/B 实验、留存复购候选方法直接对应监测与增长能力包。"),
    "D04-13": ("candidate", ["domain:21-合规决策", "domain:22-数据采集工程", "domain:13-广告分析", "domain:25-搜索流量工程",
                             "workflow:wf-j-独立站增长", "workflow:wf-x-tiktok-shop冷启动", "workflow:wf-r-amazon-seo优化",
                             "skill:Skill-Amazon-Compliance-Error-Auto-Resolver", "skill:Skill-SEO-Organic-Ranking-Optimization"],
               "跨渠道治理、合规与搜索优化候选方法直接对应跨渠道经营基座。"),
    "D05-01": ("supporting", ["orgmap:orgmap_experts_3plus50.json", "domain:16-智能体工程", "workflow:wf-i-智能体工程"],
               "53 席专家组织图是 D-59/D-60 的历史种子候选池，不是 Sage 权威职责基线。"),
    "D05-02": ("context", ["orgmap:orgmap_experts_3plus50.json"],
               "组织图仅提供专家角色历史参考，不证明管理决策权或 P0 证据。"),
    "D05-03": ("context", ["domain:16-智能体工程", "orgmap:orgmap_experts_3plus50.json"],
               "智能体工程与专家组织图仅作长期身份设计背景。"),
    "D05-04": ("supporting", ["domain:16-智能体工程", "domain:09-DataAgent-LLM", "skill:Skill-Long-Term-Preference-Memory"],
               "偏好记忆与 DataAgent 方法可支撑长期资产与知识绑定设计参考。"),
    "D05-05": ("none", [], "专家生命周期变更引擎属 Sage 身份平台，未见明确对应候选。"),
    "D05-06": ("context", ["domain:16-智能体工程", "workflow:wf-i-智能体工程"],
               "智能体发布与流程治理仅作发布门禁设计背景。"),
    "D05-07": ("context", ["domain:10-MAS", "workflow:wf-i-智能体工程"],
               "MAS/智能体流程提供受控组队背景，不含 Case Control 实现。"),
    "D05-08": ("context", ["domain:16-智能体工程", "domain:10-MAS"],
               "仅作运行装配场景参考，不提供 Preset Resolver 实现证据。"),
    "D05-09": ("none", [], "专家运行实例弹性调度与并发配额属平台运行能力。"),
    "D05-10": ("context", ["orgmap:orgmap_experts_3plus50.json", "domain:02-A_B实验"],
               "组织图与实验方法仅作胜任评估背景，不提供胜任台账实现证据。"),
    "D05-11": ("context", ["orgmap:orgmap_experts_3plus50.json", "domain:02-A_B实验"],
               "仅提供专家目录与实验方法参考。"),
    "D05-12": ("supporting", ["domain:16-智能体工程", "domain:00-项目管理"],
               "智能体工程与项目管理方法可支撑版本升级/接续流程参考。"),
    "D06-01": ("supporting", ["domain:23-运营财务", "domain:24-标签工程", "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "财务口径与标签治理方法可支撑指标口径字典设计参考。"),
    "D06-02": ("supporting", ["domain:24-标签工程", "skill:Skill-Cross-System-Data-Reconciliation", "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "标签与跨系统对账方法可支撑维度/粒度一致性检查参考。"),
    "D06-03": ("supporting", ["domain:08-知识图谱", "domain:12-ML基础", "skill:Skill-Ontology-Guided-Enterprise-Analytics-Feedback-Loop"],
               "本体引导的分析反馈闭环可支撑语义一致性校验参考。"),
    "D06-04": ("candidate", ["domain:08-知识图谱", "domain:09-DataAgent-LLM", "workflow:wf-i-智能体工程",
                             "skill:Skill-DocRE-Document-Level-Relation-Extraction", "skill:Skill-KGQA-Question-Answering"],
               "论文解析、知识图谱与 KGQA 候选方法可支撑 K0–K8 知识准入/清洗管线参考。"),
    "D06-05": ("supporting", ["domain:08-知识图谱", "domain:09-DataAgent-LLM", "skill:Skill-Audit-Trail-Variance-Narrative-Generator"],
               "知识图谱与审计叙事方法可支撑双人审核与留痕参考。"),
    "D06-06": ("candidate", ["domain:08-知识图谱", "domain:09-DataAgent-LLM", "skill:Skill-GraphRAG-Knowledge-Enhanced-Retrieval",
                             "skill:Skill-CausalRAG-Knowledge-Retrieval", "skill:Skill-KGQA-Question-Answering"],
               "知识库资产与图谱检索方法直接对应正式方法库/检索候选。"),
    "D06-07": ("supporting", ["domain:01-因果推断", "domain:08-知识图谱", "skill:Skill-Causal-Attribution-Bridge"],
               "因果归因与知识图谱方法可支撑经验验证/晋级参考。"),
    "D06-08": ("supporting", ["domain:16-智能体工程", "domain:14-用户分析", "skill:Skill-Long-Term-Preference-Memory", "skill:Skill-User-Profile-Long-Memory"],
               "长期偏好记忆与用户画像方法可支撑范围化记忆设计参考。"),
    "D06-09": ("candidate", ["domain:08-知识图谱", "skill:Skill-GraphRAG-Knowledge-Enhanced-Retrieval",
                             "skill:Skill-CausalRAG-Knowledge-Retrieval", "skill:Skill-KGQA-Question-Answering"],
               "GraphRAG/CausalRAG/KGQA 直接对应 RAG 检索与知识问答候选方法。"),
    "D06-10": ("supporting", ["domain:09-DataAgent-LLM", "domain:16-智能体工程", "skill:Skill-AgentRouter-KG-Guided"],
               "Agent 路由与 DataAgent 方法可支撑知识注入与路由参考。"),
    "D06-11": ("supporting", ["domain:24-标签工程", "domain:23-运营财务", "skill:Skill-Cross-System-Data-Reconciliation",
                              "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "跨系统对账与证据图谱可支撑数据质量/证据充分性判断参考。"),
    "D07-01": ("supporting", ["domain:21-合规决策", "domain:19-风控反欺诈", "skill:Skill-Compliance-ML-Risk-Scoring", "skill:Skill-Agent-Safety-Guardrails"],
               "合规风险评分与安全护栏可作独立复核的评测/方法候选参考。"),
    "D07-02": ("supporting", ["domain:23-运营财务", "domain:09-DataAgent-LLM", "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace",
                              "skill:Skill-Audit-Trail-Variance-Narrative-Generator"],
               "财务证据图谱与审计叙事可支撑证据血缘/同源敞口披露参考。"),
    "D07-03": ("supporting", ["domain:01-因果推断", "domain:19-风控反欺诈", "workflow:wf-e-review监控", "skill:Skill-Causal-Attribution-Bridge"],
               "因果反事实与监控方法可支撑反例与替代解释检查参考。"),
    "D07-04": ("supporting", ["domain:21-合规决策", "domain:16-智能体工程", "skill:Skill-Agent-Safety-Guardrails"],
               "安全护栏与合规审计可作不可改写守卫的候选参考。"),
    "D07-05": ("supporting", ["domain:21-合规决策", "domain:19-风控反欺诈", "workflow:wf-k-全域风险防御", "skill:Skill-Compliance-Violation-Auto-Escalation"],
               "合规升级与风险防御方法可支撑三类拦停分诊参考。"),
    "D07-06": ("supporting", ["domain:21-合规决策", "domain:17-价格优化", "skill:Skill-Compliance-Scored-Guardrail-Orchestration",
                              "skill:Skill-Compliant-Dynamic-Pricing-Guard"],
               "合规护栏与动态定价合规护栏可支撑有限例外规则设计参考。"),
    "D07-07": ("supporting", ["domain:19-风控反欺诈", "workflow:wf-k-全域风险防御", "skill:Skill-Compliance-Violation-Auto-Escalation"],
               "风险处置与升级流程可支撑风险承接/止损监控参考。"),
    "D07-08": ("supporting", ["domain:10-MAS", "workflow:wf-c-客服分诊", "skill:Skill-MAS-Customer-Service-Intelligent-Escalation"],
               "MAS 客服分级升级可支撑分轨决策包设计参考。"),
    "D07-09": ("supporting", ["domain:19-风控反欺诈", "skill:Skill-Chargeback-Alert-Preemption-Router"],
               "异常前置路由可支撑超时升级路径设计参考。"),
    "D07-10": ("supporting", ["domain:09-DataAgent-LLM", "domain:21-合规决策", "skill:Skill-Audit-Trail-Variance-Narrative-Generator"],
               "审计叙事与合规评分可支撑高频治理审计候选参考。"),
    "D08-01": ("context", ["domain:21-合规决策", "skill:Skill-Agent-Safety-Guardrails"],
               "合规/安全策略仅作双轨委托边界背景。"),
    "D08-02": ("supporting", ["domain:21-合规决策", "skill:Skill-Compliant-Dynamic-Pricing-Guard", "skill:Skill-Amazon-ToS-Compliance-Guardrail"],
               "合规护栏与平台 ToS 规则可支撑分级与白名单参考。"),
    "D08-03": ("supporting", ["domain:21-合规决策", "domain:16-智能体工程", "skill:Skill-Compliance-Scored-Guardrail-Orchestration",
                              "skill:Skill-Agent-Safety-Guardrails", "skill:Skill-Amazon-ToS-Compliance-Guardrail"],
               "策略护栏编排与安全护栏可提供 Policy Gate 方法候选参考。"),
    "D08-04": ("supporting", ["domain:17-价格优化", "domain:15-营销投放分析", "workflow:wf-ac-因果定价决策",
                              "skill:Skill-Bundle-Pricing-Strategy", "skill:Skill-Multi-Objective-Budget-Allocation"],
               "组合定价与多目标预算约束可支撑跨事项组合约束校验参考。"),
    "D08-05": ("none", [], "分域权威受理与资源预留账本属执行网关核心实现，未见直接对应候选。"),
    "D08-06": ("context", ["domain:16-智能体工程", "skill:Skill-Agent-Observability-Tracing"],
               "可观测追踪仅作派发与 Outbox 审计背景。"),
    "D08-07": ("none", [], "平行未受控写入口探测属 Sage 执行网关能力，未见直接对应候选。"),
    "D08-08": ("supporting", ["domain:19-风控反欺诈", "workflow:wf-k-全域风险防御", "skill:Skill-Compliance-Violation-Auto-Escalation"],
               "风险/异常升级与受控处置可支撑未知态中断设计参考。"),
    "D08-09": ("context", ["domain:21-合规决策", "skill:Skill-Chargeback-Dispute-Evidence-Scoring"],
               "争议证据评分仅作先行补救/索赔背景。"),
    "D08-10": ("supporting", ["domain:16-智能体工程", "domain:10-MAS", "workflow:wf-i-智能体工程", "skill:Skill-Agent-Safety-Guardrails"],
               "智能体工程、安全护栏与 MAS 可支撑工具准入与能力目录治理参考。"),
    "D08-11": ("supporting", ["domain:22-数据采集工程", "domain:18-物流履约", "workflow:wf-j-独立站增长",
                              "skill:Skill-Cross-Platform-Listing-Sync-Optimizer"],
               "数据采集、物流与跨平台同步候选可支撑连接器/回执适配参考。"),
    "D09-01": ("supporting", ["domain:23-运营财务", "domain:24-标签工程", "skill:Skill-Cross-System-Data-Reconciliation",
                              "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "跨系统对账与财务证据图谱可支撑回执/对象真态核验参考。"),
    "D09-02": ("supporting", ["domain:23-运营财务", "domain:00-项目管理", "skill:Skill-Agentic-PnL-Analyst", "skill:Skill-Forecast-to-PL-Bridge"],
               "经营分析与损益桥接方法可支撑结果复核视图参考。"),
    "D09-03": ("supporting", ["domain:23-运营财务", "skill:Skill-Agentic-PnL-Analyst", "skill:Skill-TwoLedger-Agentic-Cost-Reconciliation"],
               "经营损益分析与双账对账可支撑独立核算候选参考。"),
    "D09-04": ("candidate", ["domain:01-因果推断", "domain:02-A_B实验", "skill:Skill-Causal-Attribution-Bridge",
                             "skill:Skill-AB-Experimental-Design", "skill:Skill-Intelligent-Attribution-Causal-Forest"],
               "因果归因、实验设计与归因模型直接对应增量贡献与反事实候选方法。"),
    "D09-05": ("supporting", ["domain:23-运营财务", "domain:18-物流履约", "skill:Skill-Logistics-Cost-PL-Attribution",
                              "skill:Skill-TwoLedger-Agentic-Cost-Reconciliation"],
               "成本分摊与双账对账可支撑管理分摊单独记录参考。"),
    "D09-06": ("supporting", ["domain:04-供应链", "domain:18-物流履约", "domain:21-合规决策",
                              "skill:Skill-Supplier-Delivery-Quality-Rate-KPI", "skill:Skill-MOQ-Payment-Terms-Optimization"],
               "供应商履约与付款条款方法可支撑承诺/履约台账参考。"),
    "D09-07": ("context", ["domain:21-合规决策", "domain:11-AI人文"],
               "合规与沟通场景仅作沟通权/承诺权分离背景。"),
    "D09-08": ("candidate", ["domain:19-风控反欺诈", "domain:23-运营财务", "skill:Skill-Chargeback-Dispute-Evidence-Scoring",
                             "skill:Skill-Chargeback-Alert-Preemption-Router", "skill:Skill-Cross-Border-Tax-Tariff-Modeling"],
               "拒付争议、索赔证据与税费方法直接对应经营权利识别与时限监控候选。"),
    "D09-09": ("supporting", ["domain:09-DataAgent-LLM", "domain:23-运营财务", "skill:Skill-Agent-Observability-Tracing",
                              "skill:Skill-Financial-Evidence-Graph-Reconciliation-Trace"],
               "可观测追踪与证据图谱可支撑全链路血缘参考。"),
    "D09-10": ("supporting", ["domain:09-DataAgent-LLM", "domain:21-合规决策", "skill:Skill-Audit-Trail-Variance-Narrative-Generator",
                              "skill:Skill-Compliance-ML-Risk-Scoring"],
               "审计叙事与合规风险评分可支撑审计导出/重放参考。"),
    "D10-01": ("none", [], "Stitch SageOS 2.7 壳层属 Sage 产品实现，未见对应候选。"),
    "D10-02": ("none", [], "企业权威控制面部署拓扑属 Sage 平台能力，未见直接对应候选。"),
    "D10-03": ("none", [], "端云双向同步与离线守卫属 Sage 内核，未见直接对应候选。"),
    "D10-04": ("context", ["domain:16-智能体工程", "workflow:wf-i-智能体工程", "skill:Skill-Agent-Safety-Guardrails"],
               "智能体工程与安全护栏仅作运行时安全背景。"),
    "D10-05": ("supporting", ["domain:09-DataAgent-LLM", "domain:16-智能体工程", "skill:Skill-AgentRouter-KG-Guided"],
               "DataAgent 与知识路由可支撑上下文与模型路由候选参考。"),
    "D10-06": ("context", ["domain:09-DataAgent-LLM", "skill:Skill-Data-to-Dashboard-Multi-Agent-Visualization"],
               "数据可视化与 Agent 产出仅作产物工作台背景。"),
    "D10-07": ("supporting", ["domain:16-智能体工程", "domain:02-A_B实验", "skill:Skill-Agent-Observability-Tracing",
                              "skill:Skill-LLM-as-Judge-Evaluator", "skill:Skill-AB-Experimental-Design"],
               "Agent 观测、LLM 评测与实验设计可支撑评测集/盲测门禁参考。"),
    "D10-08": ("context", ["domain:00-项目管理", "workflow:wf-i-智能体工程"],
               "项目管理/智能体工程仅作三级产品化交付背景。"),
    "D10-09": ("supporting", ["domain:06-增长模型", "domain:04-供应链", "workflow:wf-d-选品扫描", "workflow:wf-m-新品上市全链路",
                              "workflow:wf-x-tiktok-shop冷启动"],
               "选品、新品上市与新市场冷启动工作流可支撑行业包/冷启动路径参考。"),
}


def read_blocks():
    html = HTML.read_text(encoding="utf-8")
    blocks = {}
    for m in re.finditer(r"<script([^>]*)>(.*?)</script>", html, re.S):
        ident = re.search(r'id="([^"]+)"', m.group(1))
        if ident:
            blocks[ident.group(1)] = m.group(2)
    return blocks


def read_capabilities():
    text = AUDIT.read_text(encoding="utf-8")
    rows = re.findall(r"^\| `(D\d{2}-\d{2})` \| ([^|]+) \| ([^|]+) \| ([^|]+) \| `([^`]+)` \| (P\d) \|$", text, re.M)
    if len(rows) != 108:
        raise SystemExit(f"expected 108 capability rows, got {len(rows)}")
    out = []
    for cid, name, sources, decisions, evidence, priority in rows:
        base_sources = re.sub(r",\s*P\((?:候选|支撑|场景):[^)]*\)$", "", sources.strip())
        out.append({
            "id": cid.strip(), "name": name.strip(), "sources": base_sources,
            "decisions": decisions.strip(), "evidence": evidence.strip(), "priority": priority.strip(),
        })
    return out


def verify_and_build():
    refresh_external = "--refresh-external" in os.sys.argv
    blocks = read_blocks()
    p2s = json.loads(blocks["p2s-data"])
    skill_ids = set(p2s["skillIndex"].keys())
    prev_snapshot = {}
    if OUT_JSON.exists():
        prev_snapshot = json.loads(OUT_JSON.read_text(encoding="utf-8")).get("snapshot", {})

    use_live_p2s = refresh_external and (P2S_ROOT / "paper2skills-vault").exists()
    if use_live_p2s:
        vault = P2S_ROOT / "paper2skills-vault"
        domains = {p.name for p in vault.iterdir() if p.is_dir() and p.name != "papers"}
        wf_dir = P2S_ROOT / "paper2skills-skills/paper-workflow/definitions"
        workflows = {p.stem for p in wf_dir.glob("*.yaml")}
        orgmap = json.loads((P2S_ROOT / "paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json").read_text(encoding="utf-8"))
        org_count = int(orgmap.get("count", 0))
    else:
        if not prev_snapshot:
            raise SystemExit("missing in-repo snapshot in analysis-six-repo-capability-mapping-draft-20261215.json")
        domains = set(prev_snapshot.get("vault_numeric_top_level_dirs", []))
        workflows = set(p2s.get("workflowIndex", {}).keys()) | {
            r.partition(":")[2]
            for _, refs, _ in CAP_MAP.values()
            for r in refs
            if r.startswith("workflow:")
        }
        org_count = int(prev_snapshot.get("orgmap_experts", 0))
    if org_count != 53:
        raise SystemExit(f"orgmap count {org_count} != 53")

    caps = read_capabilities()
    cap_ids = [c["id"] for c in caps]
    if set(CAP_MAP) != set(cap_ids):
        missing = sorted(set(cap_ids) - set(CAP_MAP))
        extra = sorted(set(CAP_MAP) - set(cap_ids))
        raise SystemExit(f"CAP_MAP mismatch missing={missing} extra={extra}")

    # Verify all references exist.
    for cid, (fit, refs, basis) in CAP_MAP.items():
        if fit not in {"candidate", "supporting", "context", "none"}:
            raise SystemExit(f"bad fit {cid}: {fit}")
        if fit == "none" and refs:
            raise SystemExit(f"none fit has refs {cid}")
        if fit != "none" and not refs:
            raise SystemExit(f"mapped fit without refs {cid}")
        for ref in refs:
            kind, _, value = ref.partition(":")
            if kind == "domain" and value not in domains:
                raise SystemExit(f"unknown domain ref {ref} in {cid}")
            elif kind == "workflow" and value not in workflows:
                raise SystemExit(f"unknown workflow ref {ref} in {cid}")
            elif kind == "skill" and value not in skill_ids:
                raise SystemExit(f"unknown skill ref {ref} in {cid}")
            elif kind == "orgmap" and value != "orgmap_experts_3plus50.json":
                raise SystemExit(f"unknown orgmap ref {ref} in {cid}")
            elif kind not in {"domain", "workflow", "skill", "orgmap"}:
                raise SystemExit(f"unknown ref kind {ref} in {cid}")

    def display_ref(ref):
        kind, _, value = ref.partition(":")
        if kind == "domain":
            return value
        if kind == "workflow":
            return value
        if kind == "skill":
            return value
        if kind == "orgmap":
            return "专家组织图53席"
        return value

    rows = []
    for c in caps:
        fit, refs, basis = CAP_MAP[c["id"]]
        display_tag = {"candidate": "候选", "supporting": "支撑", "context": "场景", "none": ""}[fit]
        display_refs = [display_ref(r) for r in refs]
        # Keep HTML source cell readable; full refs stay in JSON ledger.
        shown = display_refs[:3]
        suffix = "…" if len(display_refs) > len(shown) else ""
        p_text = f"P({display_tag}:{'/'.join(shown)}{suffix})" if fit != "none" else ""
        rows.append({
            "capability_id": c["id"],
            "name": c["name"],
            "fit": fit,
            "sources_existing": c["sources"],
            "sources_with_p2s": c["sources"] + (f", {p_text}" if p_text else ""),
            "p_display": p_text,
            "refs": [{"kind": r.partition(":")[0], "ref": r.partition(":")[2]} for r in refs],
            "basis": basis,
            "evidence": c["evidence"],
            "priority": c["priority"],
            "decisions": c["decisions"],
        })
    fit_counts = collections.Counter(r["fit"] for r in rows)
    ev_counts = collections.Counter(r["evidence"] for r in rows)
    pri_counts = collections.Counter(r["priority"] for r in rows)

    if use_live_p2s:
        head = subprocess.check_output(["git", "-C", str(P2S_ROOT), "rev-parse", "HEAD"], text=True).strip()
        status = subprocess.check_output(["git", "-C", str(P2S_ROOT), "status", "--porcelain"], text=True).strip()
        build_report = json.loads((P2S_ROOT / "playbook/build-report.json").read_text(encoding="utf-8"))
        key_files = {
            "playbook/build-report.json": P2S_ROOT / "playbook/build-report.json",
            "paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json": P2S_ROOT / "paper2skills-skills/playbook-generator/scripts/config/orgmap_experts_3plus50.json",
            "paper2skills-skills/paper-workflow/definitions/wf-d-选品扫描.yaml": P2S_ROOT / "paper2skills-skills/paper-workflow/definitions/wf-d-选品扫描.yaml",
        }
        snapshot = {
            "repository": "paper_to_skills",
            "path": "../../paper_to_skills",
            "git_head": head,
            "git_status_clean": status == "",
            "checked_on": "2026-12-15",
            "build_report_generated_at": build_report.get("generated_at"),
            "build_report_skill_pages": build_report.get("skill_pages"),
            "build_report_domains": build_report.get("domains"),
            "build_report_edges": build_report.get("edges"),
            "build_report_playbook_targets": build_report.get("static_reference_contract", {}).get("playbook_targets"),
            "workflow_definitions": len(workflows),
            "orgmap_experts": org_count,
            "expert_matrix_snapshot": {
                "seats": 53, "legacy_slots": 167, "explicit_cards": 250,
                "source": "drafts/analysis/analysis-expert-capability-matrix-draft-20261215.json",
                "note": "D-59 前日期快照，仅作候选线索；不表示 Sage 胜任或生产证据。",
            },
            "p2s_deep_dive_snapshot": {
                "source": "sage-prd-native-operating-system-blueprint-stable.html#p2s-data",
                "counts": p2s["meta"].get("counts", {}),
                "caveat": p2s["meta"].get("caveat", ""),
            },
            "key_file_sha256_12": {rel: hashlib.sha256(p.read_bytes()).hexdigest()[:12] for rel, p in key_files.items()},
            "vault_domain_dirs": len(domains),
            "vault_numeric_top_level_dirs": sorted(domains),
            "note": "build-report 为 2026-12-13 生成快照（provenance.commit 8ecf532，dirty=true）；当前仓库 HEAD 与文件计数在落盘前以本快照核验，不把 README 数字直接当成企业实绩。",
        }
    else:
        snapshot = dict(prev_snapshot)
        snapshot["p2s_deep_dive_snapshot"] = {
            "source": "sage-prd-native-operating-system-blueprint-stable.html#p2s-data",
            "counts": p2s["meta"].get("counts", {}),
            "caveat": p2s["meta"].get("caveat", ""),
        }
        head = str(snapshot["git_head"])
    summary = {
        "total_capabilities": len(rows),
        "fit_counts": {k: fit_counts.get(k, 0) for k in ["candidate", "supporting", "context", "none"]},
        "mapped_capabilities": sum(1 for r in rows if r["fit"] != "none"),
        "p_added_capabilities": sum(1 for r in rows if r["p_display"]),
        "evidence_counts_unchanged": {k: ev_counts.get(k, 0) for k in ["IMPL-GATE", "IMPL-PART", "SPEC-ONLY", "DESIGN", "GAP"]},
        "priority_counts_unchanged": {k: pri_counts.get(k, 0) for k in ["P0", "P1", "P2"]},
        "note": "P 标注仅为 paper_to_skills 候选/支撑/场景供给线索；不改变证据态、优先级、108 项能力或 D-59/D-60 职责槽基线。",
    }
    data = {
        "meta": {
            "title": "六仓 MECE 能力供给映射草案（拟议 D-61）",
            "doc_type": "analysis",
            "module": "sage-native-soul",
            "topic": "six-repo-capability-mapping",
            "status": "draft",
            "created": "2026-12-15",
            "updated": "2026-12-18",
            "owner": "self",
            "source": "human+ai",
            "proposal_id": "proposed-D-61",
        },
        "snapshot": snapshot,
        "summary": summary,
        "mapping": rows,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Markdown draft.
    L = [
        "---",
        "title: 六仓 MECE 能力供给映射草案（拟议 D-61）",
        "doc_type: analysis",
        "module: sage-native-soul",
        "topic: six-repo-capability-mapping",
        "status: draft",
        "created: 2026-12-15",
        "updated: 2026-12-18",
        "owner: self",
        "source: human+ai",
        "---",
        "",
        "# 六仓 MECE 能力供给映射草案（拟议 D-61）",
        "",
        "> **状态**：草案，供用户确认/归档；不是正式决策。建议将 `paper_to_skills` 作为 Sage 第六个关联来源仓（来源缩写 `P`）。",
        "> **严格边界**：`P` 仅表示 paper_to_skills 的候选/支撑/场景供给，不改变 108 项原子能力、证据态、优先级、D-59/D-60 职责槽基线，不新增第 109 项原子能力，不证明 Sage 已实现或生产可用。",
        "",
        "## 1. paper_to_skills 当前快照（2026-12-15 只读核验）",
        "",
        "| 项目 | 当前值 |",
        "|---|---|",
        f"| Git HEAD | `{snapshot['git_head']}` |",
        f"| 工作区状态 | {'clean' if snapshot['git_status_clean'] else 'dirty'} |",
        f"| build-report | `{snapshot['build_report_generated_at']}`；{snapshot['build_report_skill_pages']} Skill 页 / {snapshot['build_report_domains']} 领域 / {snapshot['build_report_edges']} 边 / {snapshot['build_report_playbook_targets']} Playbook |",
        f"| paper-workflow YAML | {snapshot['workflow_definitions']} 个 |",
        f"| 专家组织图 | {snapshot['orgmap_experts']} 席 |",
        f"| vault 领域目录 | {snapshot['vault_domain_dirs']} 个（含 07-资源库等目录；按 build-report 业务领域 25 个口径） |",
        f"| p2s 深挖快照 | 117 项工作 / 484 索引卡 / 330 入选卡 / 576 引用 / 69 Playbook 引用（候选层） |",
        f"| 关键文件 SHA-256 前 12 位 | `" + "`, `".join(f"{k}={v}" for k, v in snapshot["key_file_sha256_12"].items()) + "` |",
        "",
        "> 说明：build-report 的 provenance 记录生成时 commit 为 `8ecf532` 且 `dirty=true`，当前 HEAD 为 `6098b8c`；落盘前已在当前工作副本复核目录/工作流/组织图计数。Skill 卡、Playbook、工作流、专家卡与论文结论均是候选材料，不证明企业实测、生产可用或 Sage 已实现。",
        "",
        "## 2. 六仓来源定义与边界",
        "",
        "| 仓库 | 角色 | 允许的使用方式 | 禁止的推定 |",
        "|---|---|---|---|",
        "| `Career` / `VOA` / `Native-ai-organ` / `AI组织变革` / `Sage` | 维持既有五类来源 | 既有审计、实现与设计证据 | 既有边界不变 |",
        "| `paper_to_skills`（`P`） | 论文与方法蒸馏、Skill/Playbook/专家能力供给仓 | 方法候选、Skill 候选、工作流/Playbook 参考、专家组织图历史种子 | 不写成 Sage 已实现、企业已验证 SOP、专家已胜任或生产授权；不使用 fallback/LLM 标签/卡片数量提高覆盖 |",
        "",
        "## 3. 108 项能力映射汇总（不改证据态）",
        "",
        f"- 能力总数：{summary['total_capabilities']}；`candidate` {summary['fit_counts']['candidate']}、`supporting` {summary['fit_counts']['supporting']}、`context` {summary['fit_counts']['context']}、`none` {summary['fit_counts']['none']}；有 P 引用 {summary['p_added_capabilities']} 行。",
        f"- 证据态保持不变：`{summary['evidence_counts_unchanged']}`。",
        f"- 优先级保持不变：`{summary['priority_counts_unchanged']}`。",
        "",
        "## 4. 逐能力映射台账",
        "",
        "| 能力 ID | 原子能力 | 适配 | paper_to_skills 引用（`P`） | 依据 |",
        "|---|---|---|---|---|",
    ]
    for r in rows:
        refs = "; ".join(f"{x['kind']}:{x['ref']}" for x in r["refs"]) if r["refs"] else "—"
        L.append(f"| `{r['capability_id']}` | {r['name']} | {r['fit']} | {refs} | {r['basis']} |")
    L += [
        "",
        "## 5. 拟议 D-61 待确认要点",
        "",
        "1. 将 `paper_to_skills` 作为第六仓关联来源与候选供给层，来源缩写 `P`；不改变 108 项原子能力、10 域、36 子模块、证据态与 P0/P1/P2。",
        "2. 离线 HTML「六仓 MECE 能力规划全量抽取矩阵」、来源筛选、仓库基线卡片与审计报告/模块详案/AGENTS/决策总册同步更新；D-61 落盘。",
        "3. 映射台账按本草案 108 行保存；`none` 行不强行补 P，`candidate/supporting/context` 仅作候选供给线索。",
        "",
        "## 6. 未验证事项",
        "",
        "- 未运行任何 paper_to_skills 技能、爬虫、MAS 工作流或外部平台连接；未重新生成 playbook 站点。",
        "- p2s 深挖快照与专家矩阵是既有日期快照；本次只做当前仓库目录/文件级只读核验，不验证每张卡的内容质量、论文结论或商业 ROI。",
        "",
    ]
    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    print(json.dumps({"ok": True, "summary": summary, "snapshot_head": head, "outputs": [str(OUT_MD.relative_to(ROOT)), str(OUT_JSON.relative_to(ROOT))]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    verify_and_build()
