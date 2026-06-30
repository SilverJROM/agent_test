#!/usr/bin/env bash
set -euo pipefail

ok=1

if ! command -v node >/dev/null 2>&1; then
  echo "[agent_test][doctor] MISSING: node"
  ok=0
else
  echo "[agent_test][doctor] node: $(node -v)"
fi

if command -v corepack >/dev/null 2>&1; then
  echo "[agent_test][doctor] corepack: $(corepack -v | head -n 1)"
else
  echo "[agent_test][doctor] MISSING: corepack (used to activate pnpm on clean machines)"
  ok=0
fi

if command -v pnpm >/dev/null 2>&1; then
  echo "[agent_test][doctor] pnpm: $(pnpm -v | head -n 1)"
elif command -v corepack >/dev/null 2>&1; then
  echo "[agent_test][doctor] pnpm: not on PATH, but available through 'corepack pnpm' (run: corepack pnpm -v)"
else
  echo "[agent_test][doctor] MISSING: pnpm and corepack"
  ok=0
fi

if [ ! -f .env ]; then
  echo "[agent_test][doctor] MISSING: .env file (copy from .env.example)"
  ok=0
else
  echo "[agent_test][doctor] found .env"
fi

for tool in rg cat; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "[agent_test][doctor] WARN: optional tool '$tool' is not available"
  fi

done

if [ "$ok" -eq 0 ]; then
  echo "[agent_test][doctor] FAIL: environment not ready"
  exit 1
fi

echo "[agent_test][doctor] PASS: environment ready for local-first startup"
