#!/usr/bin/env bash
# Local contract/pin preflight for the three-repo Sage workspace (D-84/D-86 #20).
# Does not start services and does not touch real商家/客户数据.
set -uo pipefail

SOUL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HUB_ROOT="$(cd "$SOUL_ROOT/.." && pwd)"
FAIL=0

pick_repo() {
  local override="$1"
  shift
  if [[ -n "$override" ]]; then
    echo "$override"
    return 0
  fi
  local cand
  for cand in "$@"; do
    if [[ -f "$cand/contracts-pin.json" || -d "$cand/.git" ]]; then
      echo "$cand"
      return 0
    fi
  done
  for cand in "$@"; do
    if [[ -d "$cand" ]]; then
      echo "$cand"
      return 0
    fi
  done
  echo "$1"
}

DESKTOP_REPO="$(pick_repo "${SAGE_DESKTOP_REPO:-${SAGE_SANBAO_REPO:-}}" "$HUB_ROOT/Sanbao" "$HUB_ROOT/Sage")"
STORE_REPO="$(pick_repo "${SAGE_STORE_REPO:-}" "$HUB_ROOT/Sage-2.0")"

echo "== contracts check =="
if ! node "$SOUL_ROOT/scripts/check-contracts.mjs"; then
  FAIL=1
fi

for entry in "soul:$SOUL_ROOT" "desktop:$DESKTOP_REPO" "store:$STORE_REPO"; do
  role="${entry%%:*}"
  repo_path="${entry#*:}"
  repo_name="$(basename "$repo_path")"
  if [[ "$role" == "soul" ]]; then
    PIN="$SOUL_ROOT/docs/contracts/contracts-pin.json"
    ROLE_ARGS=()
  else
    PIN="$repo_path/contracts-pin.json"
    ROLE_ARGS=(--consumer-role "$role")
  fi
  if [[ -f "$PIN" ]]; then
    echo "== pin: $repo_name =="
    if ! node "$SOUL_ROOT/scripts/dev/verify-pin.mjs" "$PIN" "$SOUL_ROOT" ${ROLE_ARGS[@]+"${ROLE_ARGS[@]}"}; then
      FAIL=1
    fi
  else
    echo "missing pin: $PIN" >&2
    FAIL=1
  fi
done

echo "== local consumer test entry =="
cat <<EOF
export SAGE_CONTRACTS_DIR="$SOUL_ROOT/docs/contracts"
Sage:  cd "$DESKTOP_REPO/apps/sage-shell" && pnpm exec vitest run test/desktop-bearer-contract.spec.ts test/access-plan-contract.spec.ts
Store: cd "$STORE_REPO" && SAGE_ENV=test .venv/bin/python manage.py test backend.desktop_contract_tests
EOF

if [[ "$FAIL" -ne 0 ]]; then
  echo "dev-check: FAIL" >&2
  exit 1
fi
echo "dev-check: PASS"
