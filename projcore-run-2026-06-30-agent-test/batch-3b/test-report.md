# Batch 3b Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/gates run build`
- PASS: `corepack pnpm --filter @agent-test/gates run test`
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`

## Targeted Coverage

- PASS: workspace copy isolation from source.
- PASS: deterministic workspace snapshot path list.
- PASS: allowed edit passes and workspace cleanup removes the workspace.
- PASS: protected edit fails and reports `protectedEdits`.
- PASS: outside-allowed edit fails and reports `outsideAllowedEdits`.
- PASS: verifier non-zero exit captures exit code and stdout/stderr excerpts.
- PASS: verifier timeout captures `timedOut`.
- PASS: explicit keep flag keeps workspace even when manifest cleanup behavior is `always`.
- PASS: unsafe path inputs are rejected.
