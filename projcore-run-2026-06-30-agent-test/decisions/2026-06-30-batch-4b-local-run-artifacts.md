# Batch 4b Local Run Artifacts

## Decision

Persist prompt artifacts under the configured artifact root and create disposable gate workspaces under the configured workspace root.

## Why

The run/attempt records need a stable artifact path after workspace cleanup, while gate verification needs an isolated mutable workspace that can be deleted after metadata capture.

## Consequences

- Attempt `artifactPath` points to a persistent attempt directory containing `prompt.md`.
- Runner execution receives the prompt through `{{promptFile}}`.
- Workspace cleanup can remove copied gate fixtures without losing the prompt evidence for the run.
