FROM python:3.12-slim AS builder

WORKDIR /app

COPY CONSTITUTION.md CONTEXT.md README.md AGENTS.md LICENSE ./
COPY docs/ ./docs/
COPY scripts/ ./scripts/

RUN test ! -e /app/drafts \
    && test -f /app/docs/constitution-manifest.json \
    && python3 scripts/build_soul_portal_data.py --db-out /tmp/soul_portal.sqlite3 \
    && chmod 0444 /tmp/soul_portal.sqlite3

FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    SAGE_PORTAL_DB_PATH=/app/var/soul_portal.sqlite3 \
    SAGE_PORTAL_DB_IMMUTABLE=1 \
    SAGE_PORTAL_NO_REBUILD=1 \
    SAGE_PORTAL_MAX_BODY_BYTES=262144

WORKDIR /app

RUN python3 -m pip install --no-cache-dir --disable-pip-version-check "jsonschema>=4.23,<5" \
    && useradd -r -u 10001 -M -d /nonexistent -s /usr/sbin/nologin sageportal \
    && mkdir -p /app/var /app/scripts/gates

COPY --from=builder /app/CONSTITUTION.md /app/CONTEXT.md /app/README.md /app/AGENTS.md /app/LICENSE ./
COPY --from=builder /app/docs ./docs
COPY --from=builder /app/scripts/serve_soul_portal.py /app/scripts/check_supply_pack_readiness.py /app/scripts/compile_supply_to_sagepack.py /app/scripts/sagepack_connector_lib.py ./scripts/
COPY --from=builder /app/scripts/gates/gate_data_substrate_contracts.py ./scripts/gates/
COPY --from=builder /app/scripts/portal_lib ./scripts/portal_lib
COPY --from=builder --chown=10001:10001 --chmod=0444 /tmp/soul_portal.sqlite3 /app/var/soul_portal.sqlite3

RUN test ! -e /app/drafts && test -f /app/var/soul_portal.sqlite3 \
    && python3 -c "import copy,json,pathlib,sys; sys.path.insert(0,'/app/scripts'); import serve_soul_portal as s; from portal_lib import sdp_sandbox_runner as r; root=pathlib.Path('/app'); cfg=s.PortalConfig.from_root(root); s.PortalStore(cfg).warmup(); s.SandboxService(cfg)._ensure_loaded(); b=r._load_bundle(root); pm={k:d for k,_,d in b.gate._build_positive_samples()}; sha=b.conn_lib.compute_operating_scope_sha256(pm['P06']['operating_scope']); slc={**copy.deepcopy(pm['P06']),'operating_scope_sha256':sha}; stl={**copy.deepcopy(pm['P04']),'operating_scope_sha256':sha,'sample_count':18,'quota_settlement_state':'settled_full','settled_credits':20}; con={'slug':'voc-review-radar','version':'1.0.0','capability_id':'D06-11','seat_id':'AGT-006','duty_slot_ids':['SKILL-AGT-006-01','SKILL-AGT-006-03'],'engine_interface_version':'svc-collector-v1','knowledge_tier':'K7','half_life_days':75,'channels':['amazon','reddit'],'bridge_endpoint':'/internal/connectors/voc-review-radar','bridge_required_scope':'store.connector.read','permission_tier':'read_only','automation_slot':False,'output_slice_kinds':['ReviewSlice'],'title_zh':'消费者评价只读雷达','summary_zh':'按限定经营范围只读拉取脱敏公开评价切片。'}; r1=r.run_sdp01_precheck(root,json.dumps(slc)); r2=r.run_sdp01_precheck(root,json.dumps(stl)); r3=r.run_sdp01_precheck(root,json.dumps(con)); r9=r.run_sdp01_precheck(root,json.dumps(copy.deepcopy(pm['P09']))); wb={**copy.deepcopy(pm['P10']),'operating_scope_sha256':b.conn_lib.compute_operating_scope_sha256(pm['P10']['operating_scope'])}; r10=r.run_sdp01_precheck(root,json.dumps(wb)); assert r1['ok'] is True and '<redacted:' not in r1['summary_zh'] and r2['ok'] is False and r3['ok'] is True and '<redacted:' not in r3['summary_zh'] and r9['ok'] is True and '<redacted:' not in r9['summary_zh'] and r10['ok'] is True and '<redacted:' not in r10['summary_zh'], (r1,r2,r3,r9,r10)"

USER 10001:10001

EXPOSE 8765

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD ["python3", "-c", "import json,sys,urllib.request; r=urllib.request.urlopen('http://127.0.0.1:8765/api/v1/health', timeout=2); d=json.loads(r.read().decode()); sys.exit(0 if r.status==200 and d.get('ok') else 1)"]

CMD ["python3", "scripts/serve_soul_portal.py", "--host", "0.0.0.0", "--port", "8765"]
