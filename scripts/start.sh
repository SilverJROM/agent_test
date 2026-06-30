#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

PNPM_CMD="pnpm"
if ! command -v pnpm >/dev/null 2>&1; then
  if command -v corepack >/dev/null 2>&1; then
    PNPM_CMD="corepack pnpm"
  else
    echo "[agent_test][start] ERROR: pnpm is required; install Node+corepack or provide pnpm on PATH."
    exit 1
  fi
fi

if [ -f .env ]; then
  # shellcheck disable=SC1091
  set -o allexport
  source .env
  set +o allexport
fi

export AGENT_TEST_BIND_HOST="${AGENT_TEST_BIND_HOST:-0.0.0.0}"
export AGENT_TEST_WEB_PORT="${AGENT_TEST_WEB_PORT:-4200}"
export AGENT_TEST_API_PORT="${AGENT_TEST_API_PORT:-3000}"

printf '[agent_test] Starting local services on host %s\n' "$AGENT_TEST_BIND_HOST"
printf '[agent_test] API=%s:%s, Web=%s:%s\n' "$AGENT_TEST_BIND_HOST" "$AGENT_TEST_API_PORT" "$AGENT_TEST_BIND_HOST" "$AGENT_TEST_WEB_PORT"

$PNPM_CMD --parallel --filter @agent-test/web --filter @agent-test/api run dev
