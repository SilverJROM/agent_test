---
date: 2026-06-30
project: agent_test
type: autonomous-call
trigger: architecture scope confirmation
source: projcore
priority: high
search_hooks: [local-first, cloudflare-ready, kloo]
---

**Decision:** Build v1 as local-first Linux/macOS app with Cloudflare-friendly boundaries only.

**Counterfactual:** Build Cloudflare-native control plane immediately.

**Reasoning:** Cloudflare Workers cannot directly run Kloo, tmux, generic local CLIs, local verifiers, or local model endpoints. The user's priority is a working agent test appliance using Kloo/generic CLI now.

**Impact:** Use local Node API and SQLite in v1. Keep DB/runner/artifact boundaries swappable for future Cloudflare control-plane work.

