#!/usr/bin/env bash
# Preflight and start the local devkit stack (stub IdP + mock-store) for the Sage workspace.
# D-84/D-86 #20: never invent a service; require an explicit devkit root.
set -uo pipefail

SOUL_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
HUB_ROOT="$(cd "$SOUL_ROOT/.." && pwd)"
DEVKIT_DIR="${SAGE_DEVKIT_DIR:-}"

for repo in Sage Sage-2.0 Sage-Native-soul; do
  if [[ ! -d "$HUB_ROOT/$repo" ]]; then
    echo "missing sibling repo: $HUB_ROOT/$repo" >&2
    exit 1
  fi
done

if [[ -z "$DEVKIT_DIR" ]]; then
  for candidate in "$HUB_ROOT/devkit" "$HUB_ROOT/Sage/devkit"; do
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
