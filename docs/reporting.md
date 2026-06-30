# Reporting

`packages/report` turns persisted result history into deterministic markdown, CSV, and JSON strings.

```ts
import { exportReportCsv, exportReportJson, exportReportMarkdown } from "@agent-test/report";

const input = {
  generatedAt: new Date().toISOString(),
  runs,
  attempts,
  models,
  gates,
  runners
};

const markdown = exportReportMarkdown(input);
const csv = exportReportCsv(input);
const json = exportReportJson(input);
```

The helpers are pure and do not read from the database or filesystem. Callers provide records from the existing repository layer, then decide where to write the exported strings.
