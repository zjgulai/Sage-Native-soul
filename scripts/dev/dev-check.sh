#!/usr/bin/env bash
# Local contract/pin preflight for the three-repo Sage workspace (D-84/D-86 #20).
# Does not start services and does not touch real商家/客户数据.
set -uo pipefail

SOUL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HUB_ROOT="$(cd "$SOUL_ROOT/.." && pwd)"
FAIL=0

echo "== contracts check =="
if ! node "$SOUL_ROOT/scripts/check-contracts.mjs"; then
  FAIL=1
fi

for repo in Sage Sage-2.0; do
  PIN="$HUB_ROOT/$repo/contracts-pin.json"
  if [[ -f "$PIN" ]]; then
    echo "== pin: $repo =="
    if ! node "$SOUL_ROOT/scripts/dev/verify-pin.mjs" "$PIN" "$SOUL_ROOT"; then
      FAIL=1
    fi
  else
    echo "skip pin: $repo/contracts-pin.json not found"
  fi
done

echo "== local consumer test entry =="
cat <<EOF
export SAGE_CONTRACTS_DIR="$SOUL_ROOT/docs/contracts"
Sage:  cd "$HUB_ROOT/Sage/apps/sage-shell" && pnpm exec vitest run test/desktop-bearer-contract.spec.ts test/access-plan-contract.spec.ts
Store: cd "$HUB_ROOT/Sage-2.0" && SAGE_ENV=test .venv/bin/python manage.py test backend.desktop_contract_tests
EOF

if [[ "$FAIL" -ne 0 ]]; then
  echo "dev-check: FAIL" >&2
  exit 1
fi
echo "dev-check: PASS"
