#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PM_VERSION="9.15.4"

if ! command -v node >/dev/null 2>&1; then
  echo "[agent_test] ERROR: node is required but not installed."
  exit 1
fi

PNPM_CMD=""
if command -v pnpm >/dev/null 2>&1; then
  PNPM_CMD="pnpm"
elif command -v corepack >/dev/null 2>&1; then
  echo "[agent_test] pnpm not found; activating via corepack (pnpm@${PM_VERSION})..."
  corepack prepare "pnpm@${PM_VERSION}" --activate
  if command -v pnpm >/dev/null 2>&1; then
    PNPM_CMD="pnpm"
  elif command -v corepack >/dev/null 2>&1; then
    PNPM_CMD="corepack pnpm"
  fi
else
  echo "[agent_test] ERROR: pnpm is required and corepack is not available."
  exit 1
fi

if [ -z "$PNPM_CMD" ]; then
  echo "[agent_test] ERROR: unable to activate pnpm."
  exit 1
fi

cd "$ROOT_DIR"

echo "[agent_test] Installing workspace dependencies with ${PNPM_CMD} --ignore-scripts..."
$PNPM_CMD install --ignore-scripts

if [ ! -f .env ]; then
  cp .env.example .env
  echo "[agent_test] Created .env from .env.example"
fi

echo "[agent_test] Ensuring runtime directories exist"
mkdir -p data results workspaces gates

echo "[agent_test] Install completed."
