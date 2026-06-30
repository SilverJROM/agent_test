#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

ok=1

pass() {
  echo "[agent_test][doctor] PASS: $1"
}

warn() {
  echo "[agent_test][doctor] WARN: $1"
}

missing() {
  echo "[agent_test][doctor] MISSING: $1"
  ok=0
}

fail() {
  echo "[agent_test][doctor] FAIL: $1"
  ok=0
}

env_value() {
  local key="$1"
  local value="${!key-}"
  if [ -n "$value" ]; then
    printf '%s' "$value"
    return
  fi
  if [ ! -f .env ]; then
    return
  fi
  local line
  line="$(grep -E "^[[:space:]]*${key}=" .env | tail -n 1 || true)"
  if [ -z "$line" ]; then
    return
  fi
  value="${line#*=}"
  value="${value%%#*}"
  value="${value%\"}"
  value="${value#\"}"
  value="${value%\'}"
  value="${value#\'}"
  printf '%s' "$value" | sed -e 's/[[:space:]]*$//'
}

ensure_writable_dir() {
  local label="$1"
  local dir="$2"
  if [ -z "$dir" ]; then
    fail "${label} is empty"
    return
  fi
  if mkdir -p "$dir" 2>/dev/null && [ -w "$dir" ]; then
    pass "${label} is writable (${dir})"
  else
    fail "${label} is not writable or creatable (${dir})"
  fi
}

if ! command -v node >/dev/null 2>&1; then
  missing "node"
else
  pass "node $(node -v)"
fi

if command -v corepack >/dev/null 2>&1; then
  pass "corepack $(corepack -v | head -n 1)"
else
  missing "corepack (used to activate pnpm on clean machines)"
fi

if command -v pnpm >/dev/null 2>&1; then
  pass "pnpm $(pnpm -v | head -n 1)"
elif command -v corepack >/dev/null 2>&1; then
  pass "pnpm available through corepack"
else
  missing "pnpm and corepack"
fi

if [ -f .env ]; then
  pass "found .env"
else
  missing ".env file (copy from .env.example)"
fi

local_password="$(env_value AGENT_TEST_LOCAL_PASSWORD)"
auth_secret="$(env_value AGENT_TEST_AUTH_SECRET)"
data_dir="$(env_value AGENT_TEST_DATA_DIR)"
results_dir="$(env_value AGENT_TEST_RESULTS_DIR)"
workspaces_dir="$(env_value AGENT_TEST_WORKSPACES_DIR)"
db_path="$(env_value AGENT_TEST_DB_PATH)"
kloo_command="$(env_value KLOO_COMMAND)"
require_kloo="$(env_value AGENT_TEST_REQUIRE_KLOO)"

data_dir="${data_dir:-./data}"
results_dir="${results_dir:-./results}"
workspaces_dir="${workspaces_dir:-./workspaces}"
db_path="${db_path:-${data_dir}/agent_test.sqlite}"
kloo_command="${kloo_command:-kloo}"

if [ -n "$local_password" ]; then
  pass "AGENT_TEST_LOCAL_PASSWORD is configured"
else
  fail "AGENT_TEST_LOCAL_PASSWORD is required"
fi

if [ "${#auth_secret}" -ge 32 ]; then
  pass "AGENT_TEST_AUTH_SECRET is configured with at least 32 characters"
else
  fail "AGENT_TEST_AUTH_SECRET must be at least 32 characters"
fi

ensure_writable_dir "AGENT_TEST_DATA_DIR" "$data_dir"
ensure_writable_dir "AGENT_TEST_RESULTS_DIR" "$results_dir"
ensure_writable_dir "AGENT_TEST_WORKSPACES_DIR" "$workspaces_dir"
ensure_writable_dir "AGENT_TEST_DB_PATH parent" "$(dirname "$db_path")"

if node -e "require(require.resolve('better-sqlite3', { paths: [process.cwd() + '/packages/db'] }));" >/dev/null 2>&1; then
  pass "better-sqlite3 runtime can be loaded"
else
  fail "better-sqlite3 runtime cannot be loaded; run install again"
fi

if command -v "$kloo_command" >/dev/null 2>&1; then
  pass "optional Kloo command found (${kloo_command})"
elif [ "$require_kloo" = "true" ]; then
  fail "Kloo command required but not found (${kloo_command})"
else
  warn "optional Kloo command not found (${kloo_command}); generic-cli smoke still works"
fi

for tool in rg cat; do
  if command -v "$tool" >/dev/null 2>&1; then
    pass "optional tool '${tool}' found"
  else
    warn "optional tool '${tool}' is not available"
  fi
done

if [ "$ok" -eq 0 ]; then
  echo "[agent_test][doctor] FAIL: environment not ready"
  exit 1
fi

echo "[agent_test][doctor] PASS: environment ready for local-first startup"
