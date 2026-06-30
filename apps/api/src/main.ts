import crypto from "node:crypto";
import path from "node:path";
import cookieParser from "cookie-parser";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import { z, type ZodType } from "zod";
import {
  apiEnvSchema,
  createGateSchema,
  createModelProfileSchema,
  createRunAttemptSchema,
  createRunnerSchema,
  createRunSchema,
  type AgentTestRepositories,
  type ApiEnv,
  type ConfigImportService,
  updateGateSchema,
  updateModelProfileSchema,
  updateRunAttemptSchema,
  updateRunnerSchema,
  updateRunSchema
} from "@agent-test/core";
import { createSqliteRepositories, dbConfig, importRosterFromFile } from "@agent-test/db";
import { exportReportCsv, exportReportJson, exportReportMarkdown, type ReportInput } from "@agent-test/report";
import { executeRun, type RunExecutionOptions } from "./run-execution";

type RepositoryServices = AgentTestRepositories & ConfigImportService;

export interface AuthConfig {
  password: string;
  secret: string;
  cookieName?: string;
  ttlSeconds?: number;
}

export interface ApiAppOptions {
  repositories: RepositoryServices;
  auth: AuthConfig;
  execution?: Omit<RunExecutionOptions, "repositories">;
}

interface SessionPayload {
  exp: number;
}

const defaultCookieName = "agent_test_session";
const defaultTtlSeconds = 60 * 60 * 8;
const jsonBody = express.json({ limit: "256kb" });
const reportFormats = ["markdown", "csv", "json"] as const;
const reportFormatSchema = z.enum(reportFormats);
type ReportFormat = z.infer<typeof reportFormatSchema>;
const executeRunSchema = z.object({
  runId: z.string().trim().min(1).max(120).regex(/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/).optional(),
  modelId: z.string().trim().min(1),
  gateId: z.string().trim().min(1),
  settings: z.record(z.string(), z.unknown()).optional()
});

export const createApiApp = (options: ApiAppOptions): express.Express => {
  const app = express();
  const auth = normalizeAuthConfig(options.auth);

  app.use(jsonBody);
  app.use(cookieParser());

  app.get("/api/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.post("/api/auth/login", validateBody(z.object({ password: z.string() })), (request, response) => {
    const password = (request.body as { password: string }).password;
    if (!constantTimeEqual(password, auth.password)) {
      response.status(401).json({ error: "Invalid password" });
      return;
    }

    response.cookie(auth.cookieName, signSession({ exp: nowSeconds() + auth.ttlSeconds }, auth.secret), {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
      maxAge: auth.ttlSeconds * 1000,
      path: "/"
    });
    response.json({ authenticated: true });
  });

  app.post("/api/auth/logout", (_request, response) => {
    response.clearCookie(auth.cookieName, { path: "/" });
    response.json({ authenticated: false });
  });

  app.get("/api/auth/status", (request, response) => {
    response.json({ authenticated: Boolean(readSession(request, auth)) });
  });

  app.use("/api", requireAuth(auth));

  app.get("/api/reports", asyncHandler(async (request, response) => {
    const parsedFormat = reportFormatSchema.safeParse(parseStringQuery(request.query.format) ?? "json");
    if (!parsedFormat.success) {
      response.status(400).json({ error: "Unsupported report format", formats: reportFormats });
      return;
    }

    const generatedAt = new Date().toISOString();
    const [runs, attempts, models, gates, runners] = await Promise.all([
      options.repositories.runs.list(),
      options.repositories.attempts.list(),
      options.repositories.models.list(),
      options.repositories.gates.list(),
      options.repositories.runners.list()
    ]);
    const reportInput: ReportInput = { runs, attempts, models, gates, runners, generatedAt };
    const format = parsedFormat.data;
    const content = exportReport(format, reportInput);

    response.json({
      format,
      contentType: reportContentType(format),
      generatedAt,
      byteLength: Buffer.byteLength(content, "utf8"),
      content
    });
  }));

  app.get("/api/runners", asyncHandler(async (request, response) => {
    response.json({ runners: await options.repositories.runners.list(toListFilters(request.query)) });
  }));
  app.post("/api/runners", validateBody(createRunnerSchema), asyncHandler(async (request, response) => {
    response.status(201).json({ runner: await options.repositories.runners.create(request.body) });
  }));
  app.patch("/api/runners/:id", validateBody(updateRunnerSchema), asyncHandler(async (request, response) => {
    response.json({ runner: await options.repositories.runners.update(requiredParam(request.params.id, "id"), request.body) });
  }));

  app.get("/api/models", asyncHandler(async (request, response) => {
    response.json({ models: await options.repositories.models.list(toListFilters(request.query)) });
  }));
  app.post("/api/models", validateBody(createModelProfileSchema), asyncHandler(async (request, response) => {
    response.status(201).json({ model: await options.repositories.models.create(request.body) });
  }));
  app.patch("/api/models/:id", validateBody(updateModelProfileSchema), asyncHandler(async (request, response) => {
    response.json({ model: await options.repositories.models.update(requiredParam(request.params.id, "id"), request.body) });
  }));

  app.get("/api/gates", asyncHandler(async (request, response) => {
    response.json({ gates: await options.repositories.gates.list(toListFilters(request.query)) });
  }));
  app.post("/api/gates", validateBody(createGateSchema), asyncHandler(async (request, response) => {
    response.status(201).json({ gate: await options.repositories.gates.create(request.body) });
  }));
  app.patch("/api/gates/:id", validateBody(updateGateSchema), asyncHandler(async (request, response) => {
    response.json({ gate: await options.repositories.gates.update(requiredParam(request.params.id, "id"), request.body) });
  }));

  app.get("/api/runs", asyncHandler(async (request, response) => {
    response.json({ runs: await options.repositories.runs.list(toListFilters(request.query)) });
  }));
  app.post("/api/runs/execute", validateBody(executeRunSchema), asyncHandler(async (request, response) => {
    const result = await executeRun(request.body, {
      repositories: options.repositories,
      ...options.execution
    });
    response.status(201).json(result);
  }));
  app.post("/api/runs", validateBody(createRunSchema), asyncHandler(async (request, response) => {
    response.status(201).json({ run: await options.repositories.runs.create(request.body) });
  }));
  app.patch("/api/runs/:id", validateBody(updateRunSchema), asyncHandler(async (request, response) => {
    response.json({ run: await options.repositories.runs.update(requiredParam(request.params.id, "id"), request.body) });
  }));

  app.get("/api/attempts", asyncHandler(async (request, response) => {
    if (typeof request.query.runId === "string") {
      response.json({ attempts: await options.repositories.attempts.listByRun(request.query.runId) });
      return;
    }
    response.json({ attempts: await options.repositories.attempts.list(toListFilters(request.query)) });
  }));
  app.get("/api/runs/:runId/attempts", asyncHandler(async (request, response) => {
    response.json({ attempts: await options.repositories.attempts.listByRun(requiredParam(request.params.runId, "runId")) });
  }));
  app.post("/api/attempts", validateBody(createRunAttemptSchema), asyncHandler(async (request, response) => {
    response.status(201).json({ attempt: await options.repositories.attempts.create(request.body) });
  }));
  app.patch("/api/attempts/:id", validateBody(updateRunAttemptSchema), asyncHandler(async (request, response) => {
    response.json({ attempt: await options.repositories.attempts.update(requiredParam(request.params.id, "id"), request.body) });
  }));

  app.use(errorHandler);
  return app;
};

export const loadApiEnv = (env: NodeJS.ProcessEnv = process.env): ApiEnv => apiEnvSchema.parse(env);

export const startApiServer = async (env = loadApiEnv()): Promise<void> => {
  const repositories = await createSqliteRepositories(
    dbConfig(env.AGENT_TEST_DB_PATH ?? path.join(env.AGENT_TEST_DATA_DIR, "agent_test.sqlite"))
  );

  if (env.AGENT_TEST_SEED_CONFIG) {
    await importRosterFromFile(repositories, env.AGENT_TEST_SEED_CONFIG);
  }

  const app = createApiApp({
    repositories,
    auth: {
      password: env.AGENT_TEST_LOCAL_PASSWORD,
      secret: env.AGENT_TEST_AUTH_SECRET,
      cookieName: env.AGENT_TEST_AUTH_COOKIE_NAME,
      ttlSeconds: env.AGENT_TEST_AUTH_TTL_SECONDS
    },
    execution: {
      workspaceRoot: path.join(env.AGENT_TEST_DATA_DIR, "workspaces"),
      artifactRoot: path.join(env.AGENT_TEST_DATA_DIR, "results")
    }
  });

  app.listen(env.AGENT_TEST_API_PORT, env.AGENT_TEST_BIND_HOST, () => {
    console.info(`[agent_test][api] listening on ${env.AGENT_TEST_BIND_HOST}:${env.AGENT_TEST_API_PORT}`);
  });
};

const normalizeAuthConfig = (config: AuthConfig): Required<AuthConfig> => {
  if (!config.password) {
    throw new Error("AGENT_TEST_LOCAL_PASSWORD is required");
  }
  if (!config.secret || config.secret.length < 32) {
    throw new Error("AGENT_TEST_AUTH_SECRET must be at least 32 characters");
  }
  return {
    password: config.password,
    secret: config.secret,
    cookieName: config.cookieName ?? defaultCookieName,
    ttlSeconds: config.ttlSeconds ?? defaultTtlSeconds
  };
};

const requiredParam = (value: string | string[] | undefined, name: string): string => {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Invalid route parameter: ${name}`);
  }
  return value;
};

const toListFilters = (query: express.Request["query"]) => ({
  active: parseBooleanQuery(query.active),
  provider: parseStringQuery(query.provider),
  runnerId: parseStringQuery(query.runnerId),
  gateId: parseStringQuery(query.gateId),
  modelId: parseStringQuery(query.modelId),
  status: parseStringQuery(query.status),
  tag: parseStringQuery(query.tag),
  capability: parseStringQuery(query.capability),
  costTier: parseStringQuery(query.costTier) as undefined | "free" | "low" | "medium" | "high" | "self-hosted" | "unknown"
});

const parseStringQuery = (value: unknown): string | undefined => {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  return undefined;
};

const parseBooleanQuery = (value: unknown): boolean | undefined => {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

const exportReport = (format: ReportFormat, input: ReportInput): string => {
  switch (format) {
    case "markdown":
      return exportReportMarkdown(input);
    case "csv":
      return exportReportCsv(input);
    case "json":
      return exportReportJson(input);
  }
};

const reportContentType = (format: ReportFormat): string => {
  switch (format) {
    case "markdown":
      return "text/markdown; charset=utf-8";
    case "csv":
      return "text/csv; charset=utf-8";
    case "json":
      return "application/json; charset=utf-8";
  }
};

const validateBody =
  <T>(schema: ZodType<T>): RequestHandler =>
  (request, response, next) => {
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Invalid request body", issues: parsed.error.issues });
      return;
    }
    request.body = parsed.data;
    next();
  };

const requireAuth =
  (auth: Required<AuthConfig>): RequestHandler =>
  (request, response, next) => {
    if (!readSession(request, auth)) {
      response.status(401).json({ error: "Authentication required" });
      return;
    }
    next();
  };

const readSession = (request: express.Request, auth: Required<AuthConfig>): SessionPayload | undefined => {
  const token = request.cookies?.[auth.cookieName];
  if (typeof token !== "string") {
    return undefined;
  }
  const payload = verifySession(token, auth.secret);
  if (!payload || payload.exp <= nowSeconds()) {
    return undefined;
  }
  return payload;
};

const signSession = (payload: SessionPayload, secret: string): string => {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
};

const verifySession = (token: string, secret: string): SessionPayload | undefined => {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) {
    return undefined;
  }
  const expected = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  if (!constantTimeEqual(signature, expected)) {
    return undefined;
  }

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return undefined;
  }
};

const constantTimeEqual = (left: string, right: string): boolean => {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    crypto.timingSafeEqual(leftBuffer, leftBuffer);
    return false;
  }
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

const asyncHandler =
  (handler: RequestHandler): RequestHandler =>
  (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof z.ZodError) {
    response.status(400).json({ error: "Invalid request", issues: error.issues });
    return;
  }

  if (error instanceof Error && /not found/i.test(error.message)) {
    response.status(404).json({ error: error.message });
    return;
  }

  response.status(500).json({ error: "Internal server error" });
};

const nowSeconds = (): number => Math.floor(Date.now() / 1000);

if (require.main === module) {
  startApiServer().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
