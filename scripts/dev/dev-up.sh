#!/usr/bin/env bash
# Preflight and start the local devkit stack (stub IdP + mock-store) for the Sage workspace.
# D-84/D-86 #20: never invent a service; require an explicit devkit root.
set -uo pipefail

SOUL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HUB_ROOT="$(cd "$SOUL_ROOT/.." && pwd)"
DEVKIT_DIR="${SAGE_DEVKIT_DIR:-}"

pick_repo_dir() {
  local override="$1"
  shift
  if [[ -n "$override" ]]; then
    echo "$override"
    return 0
  fi
  local cand
  for cand in "$@"; do
    if [[ -f "$cand/contracts-pin.json" || -d "$cand/.git" || -d "$cand/apps/sage-shell" ]]; then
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

DESKTOP_REPO="$(pick_repo_dir "${SAGE_DESKTOP_REPO:-${SAGE_SANBAO_REPO:-}}" "$HUB_ROOT/Sanbao" "$HUB_ROOT/Sage")"
STORE_REPO="$(pick_repo_dir "${SAGE_STORE_REPO:-}" "$HUB_ROOT/Sage-2.0")"

for repo_path in "$DESKTOP_REPO" "$STORE_REPO" "$SOUL_ROOT"; do
  if [[ ! -d "$repo_path" ]]; then
    echo "missing sibling repo: $repo_path (set SAGE_DESKTOP_REPO / SAGE_STORE_REPO or checkout ../Sanbao or ../Sage)" >&2
    exit 1
  fi
done

if [[ -z "$DEVKIT_DIR" ]]; then
  for candidate in "$HUB_ROOT/devkit" "$DESKTOP_REPO/devkit" "$HUB_ROOT/Sage/devkit" "$HUB_ROOT/Sanbao/devkit"; do
    if [[ -d "$candidate" ]]; then DEVKIT_DIR="$candidate"; break; fi
  done
fi

if [[ -z "$DEVKIT_DIR" || ! -d "$DEVKIT_DIR" ]]; then
  echo "SAGE_DEVKIT_DIR not set and no devkit directory found (expected stub IdP + mock-store)." >&2
  echo "Set SAGE_DEVKIT_DIR to the devkit checkout, then re-run." >&2
  exit 1
fi

if [[ -x "$DEVKIT_DIR/bin/devkit" ]]; then
  exec "$DEVKIT_DIR/bin/devkit" up
elif [[ -x "$DEVKIT_DIR/scripts/dev-up.sh" ]]; then
  exec "$DEVKIT_DIR/scripts/dev-up.sh"
else
  echo "devkit found at $DEVKIT_DIR but no bin/devkit or scripts/dev-up.sh entry" >&2
  exit 1
fi
