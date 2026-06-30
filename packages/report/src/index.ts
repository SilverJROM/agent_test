import type { Gate, ModelProfile, Run, RunAttempt, Runner } from "@agent-test/core";

export interface ReportInput {
  runs: readonly Run[];
  attempts: readonly RunAttempt[];
  models: readonly ModelProfile[];
  gates: readonly Gate[];
  runners: readonly Runner[];
  generatedAt?: string;
}

export interface ReportAttempt {
  id: string;
  attemptNumber: number;
  status: string;
  durationMs?: number;
  exitCode?: number;
  changedFiles: string[];
  protectedEdits: string[];
  outsideAllowedEdits: string[];
  error?: string;
  artifactPath?: string;
}

export interface ReportRun {
  id: string;
  status: string;
  model: ReportEntity;
  runner: ReportEntity;
  gate: ReportEntity;
  attemptCount: number;
  durationMs?: number;
  tokensInput?: number;
  tokensOutput?: number;
  costUsd?: number;
  error?: string;
  artifactPath?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  attempts: ReportAttempt[];
}

export interface ReportEntity {
  id: string;
  name: string;
}

export interface ReportJson {
  generatedAt: string;
  totals: {
    runs: number;
    attempts: number;
    passed: number;
    failed: number;
    running: number;
    queued: number;
    cancelled: number;
  };
  runs: ReportRun[];
}

const emptyTotals = (): ReportJson["totals"] => ({
  runs: 0,
  attempts: 0,
  passed: 0,
  failed: 0,
  running: 0,
  queued: 0,
  cancelled: 0
});

export const createReportJson = (input: ReportInput): ReportJson => {
  const models = new Map(input.models.map((model) => [model.id, model]));
  const gates = new Map(input.gates.map((gate) => [gate.id, gate]));
  const runners = new Map(input.runners.map((runner) => [runner.id, runner]));
  const attemptsByRun = groupAttempts(input.attempts);
  const runs = sortRuns(input.runs).map((run) => {
    const model = models.get(run.modelId);
    const runner = runners.get(run.runnerId);
    const gate = gates.get(run.gateId);
    const attempts = attemptsByRun.get(run.id) ?? [];

    return {
      id: run.id,
      status: run.status,
      model: { id: run.modelId, name: model?.displayName ?? run.modelId },
      runner: { id: run.runnerId, name: runner?.displayName ?? run.runnerId },
      gate: { id: run.gateId, name: gate?.displayName ?? run.gateId },
      attemptCount: attempts.length,
      durationMs: run.durationMs,
      tokensInput: run.tokensInput,
      tokensOutput: run.tokensOutput,
      costUsd: run.costUsd,
      error: run.error,
      artifactPath: run.artifactPath,
      createdAt: run.createdAt,
      startedAt: run.startedAt,
      completedAt: run.completedAt,
      attempts: attempts.map((attempt) => ({
        id: attempt.id,
        attemptNumber: attempt.attemptNumber,
        status: attempt.status,
        durationMs: attempt.durationMs,
        exitCode: attempt.exitCode,
        changedFiles: [...attempt.changedFiles],
        protectedEdits: [...attempt.protectedEdits],
        outsideAllowedEdits: [...attempt.outsideAllowedEdits],
        error: attempt.error,
        artifactPath: attempt.artifactPath
      }))
    };
  });

  const totals = runs.reduce((accumulator, run) => {
    accumulator.runs += 1;
    accumulator.attempts += run.attemptCount;
    if (run.status in accumulator) {
      accumulator[run.status as keyof ReportJson["totals"]] += 1;
    }
    return accumulator;
  }, emptyTotals());

  return {
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    totals,
    runs
  };
};

export const exportReportJson = (input: ReportInput): string =>
  `${JSON.stringify(createReportJson(input), null, 2)}\n`;

export const exportReportCsv = (input: ReportInput): string => {
  const report = createReportJson(input);
  const header = [
    "run_id",
    "status",
    "model",
    "runner",
    "gate",
    "attempts",
    "duration_ms",
    "tokens_input",
    "tokens_output",
    "cost_usd",
    "error",
    "artifact_path",
    "created_at"
  ];
  const rows = report.runs.map((run) => [
    run.id,
    run.status,
    `${run.model.name} (${run.model.id})`,
    `${run.runner.name} (${run.runner.id})`,
    `${run.gate.name} (${run.gate.id})`,
    attemptSummary(run.attempts),
    formatOptionalNumber(run.durationMs),
    formatOptionalNumber(run.tokensInput),
    formatOptionalNumber(run.tokensOutput),
    formatOptionalNumber(run.costUsd),
    run.error ?? "",
    run.artifactPath ?? "",
    run.createdAt
  ]);

  return `${[header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n")}\n`;
};

export const exportReportMarkdown = (input: ReportInput): string => {
  const report = createReportJson(input);
  const lines = [
    "# agent_test Results Report",
    "",
    `Generated: ${report.generatedAt}`,
    "",
    `Runs: ${report.totals.runs} | Attempts: ${report.totals.attempts} | Passed: ${report.totals.passed} | Failed: ${report.totals.failed}`,
    "",
    "| Run | Status | Model | Runner | Gate | Attempts | Duration | Cost | Artifact |",
    "| --- | --- | --- | --- | --- | ---: | ---: | ---: | --- |"
  ];

  for (const run of report.runs) {
    lines.push(
      [
        markdownCell(run.id),
        markdownCell(run.status),
        markdownCell(`${run.model.name} (${run.model.id})`),
        markdownCell(`${run.runner.name} (${run.runner.id})`),
        markdownCell(`${run.gate.name} (${run.gate.id})`),
        String(run.attemptCount),
        markdownCell(formatDuration(run.durationMs)),
        markdownCell(formatCost(run.costUsd)),
        markdownCell(run.artifactPath ?? "-")
      ].join(" | ")
    );
  }

  for (const run of report.runs) {
    lines.push("", `## ${run.id}`, "", `Status: ${run.status}`);
    if (run.error) {
      lines.push(`Error: ${run.error}`);
    }
    lines.push("", "| Attempt | Status | Duration | Exit | Changed | Protected | Outside | Error |");
    lines.push("| ---: | --- | ---: | ---: | ---: | ---: | ---: | --- |");
    for (const attempt of run.attempts) {
      lines.push(
        [
          String(attempt.attemptNumber),
          markdownCell(attempt.status),
          markdownCell(formatDuration(attempt.durationMs)),
          markdownCell(attempt.exitCode === undefined ? "-" : String(attempt.exitCode)),
          String(attempt.changedFiles.length),
          String(attempt.protectedEdits.length),
          String(attempt.outsideAllowedEdits.length),
          markdownCell(attempt.error ?? "-")
        ].join(" | ")
      );
    }
  }

  return `${lines.join("\n")}\n`;
};

const groupAttempts = (attempts: readonly RunAttempt[]): Map<string, ReportAttempt[]> => {
  const grouped = new Map<string, ReportAttempt[]>();
  for (const attempt of sortAttempts(attempts)) {
    const existing = grouped.get(attempt.runId) ?? [];
    existing.push({
      id: attempt.id,
      attemptNumber: attempt.attemptNumber,
      status: attempt.status,
      durationMs: attempt.durationMs,
      exitCode: attempt.exitCode,
      changedFiles: [...attempt.changedFiles],
      protectedEdits: [...attempt.protectedEdits],
      outsideAllowedEdits: [...attempt.outsideAllowedEdits],
      error: attempt.error,
      artifactPath: attempt.artifactPath
    });
    grouped.set(attempt.runId, existing);
  }
  return grouped;
};

const sortRuns = (runs: readonly Run[]): Run[] =>
  [...runs].sort((left, right) => {
    const created = Date.parse(right.createdAt) - Date.parse(left.createdAt);
    return created === 0 ? left.id.localeCompare(right.id) : created;
  });

const sortAttempts = (attempts: readonly RunAttempt[]): RunAttempt[] =>
  [...attempts].sort((left, right) => {
    const run = left.runId.localeCompare(right.runId);
    if (run !== 0) return run;
    const attempt = left.attemptNumber - right.attemptNumber;
    return attempt === 0 ? left.id.localeCompare(right.id) : attempt;
  });

const attemptSummary = (attempts: readonly ReportAttempt[]): string => {
  if (attempts.length === 0) {
    return "0";
  }
  const counts = attempts.reduce<Record<string, number>>((accumulator, attempt) => {
    accumulator[attempt.status] = (accumulator[attempt.status] ?? 0) + 1;
    return accumulator;
  }, {});
  return `${attempts.length} (${Object.entries(counts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([status, count]) => `${status}:${count}`)
    .join(" ")})`;
};

const csvCell = (value: string): string => {
  if (!/[",\n\r]/.test(value)) {
    return value;
  }
  return `"${value.replaceAll("\"", "\"\"")}"`;
};

const markdownCell = (value: string): string => value.replaceAll("|", "\\|").replace(/\s+/g, " ").trim();

const formatDuration = (durationMs: number | undefined): string => {
  if (durationMs === undefined) {
    return "-";
  }
  if (durationMs < 1000) {
    return `${durationMs} ms`;
  }
  return `${(durationMs / 1000).toFixed(1)} s`;
};

const formatCost = (costUsd: number | undefined): string => (costUsd === undefined ? "-" : `$${costUsd.toFixed(6)}`);

const formatOptionalNumber = (value: number | undefined): string => (value === undefined ? "" : String(value));
