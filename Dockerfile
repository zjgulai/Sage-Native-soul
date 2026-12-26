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

RUN useradd -r -u 10001 -M -d /nonexistent -s /usr/sbin/nologin sageportal \
    && mkdir -p /app/var

COPY --from=builder /app/CONSTITUTION.md /app/CONTEXT.md /app/README.md /app/AGENTS.md /app/LICENSE ./
COPY --from=builder /app/docs ./docs
COPY --from=builder /app/scripts/serve_soul_portal.py /app/scripts/check_supply_pack_readiness.py /app/scripts/sagepack_connector_lib.py ./scripts/
COPY --from=builder /app/scripts/portal_lib ./scripts/portal_lib
COPY --from=builder --chown=10001:10001 --chmod=0444 /tmp/soul_portal.sqlite3 /app/var/soul_portal.sqlite3

RUN test ! -e /app/drafts && test -f /app/var/soul_portal.sqlite3 \
    && python3 -c "import pathlib,sys; sys.path.insert(0,'/app/scripts'); import serve_soul_portal as s; cfg=s.PortalConfig.from_root(pathlib.Path('/app')); s.PortalStore(cfg).warmup(); s.SandboxService(cfg)._ensure_loaded()"

USER 10001:10001

EXPOSE 8765

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD ["python3", "-c", "import json,sys,urllib.request; r=urllib.request.urlopen('http://127.0.0.1:8765/api/v1/health', timeout=2); d=json.loads(r.read().decode()); sys.exit(0 if r.status==200 and d.get('ok') else 1)"]

CMD ["python3", "scripts/serve_soul_portal.py", "--host", "0.0.0.0", "--port", "8765"]
