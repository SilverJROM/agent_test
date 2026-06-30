import { Injectable } from "@angular/core";
import type {
  AuthStatusResponse,
  DashboardData,
  ExecuteRunRequest,
  ExecuteRunResponse,
  Gate,
  ModelProfile,
  ReportExportResponse,
  ReportFormat,
  Run,
  RunAttempt,
  Runner
} from "./api-types";

@Injectable({ providedIn: "root" })
export class ApiClientService {
  private apiBase = "/api";

  public setApiBase(apiBase: string): void {
    this.apiBase = apiBase;
  }

  public async authStatus(): Promise<AuthStatusResponse> {
    return this.request<AuthStatusResponse>("/auth/status");
  }

  public async login(password: string): Promise<AuthStatusResponse> {
    return this.request<AuthStatusResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ password })
    });
  }

  public async logout(): Promise<AuthStatusResponse> {
    return this.request<AuthStatusResponse>("/auth/logout", { method: "POST" });
  }

  public async dashboard(): Promise<DashboardData> {
    const [models, runners, gates, runs] = await Promise.all([
      this.request<{ models: ModelProfile[] }>("/models"),
      this.request<{ runners: Runner[] }>("/runners"),
      this.request<{ gates: Gate[] }>("/gates"),
      this.request<{ runs: Run[] }>("/runs")
    ]);

    return {
      models: models.models,
      runners: runners.runners,
      gates: gates.gates,
      runs: runs.runs
    };
  }

  public async executeRun(request: ExecuteRunRequest): Promise<ExecuteRunResponse> {
    return this.request<ExecuteRunResponse>("/runs/execute", {
      method: "POST",
      body: JSON.stringify(request)
    });
  }

  public async runAttempts(runId: string): Promise<RunAttempt[]> {
    const response = await this.request<{ attempts: RunAttempt[] }>(`/runs/${encodeURIComponent(runId)}/attempts`);
    return response.attempts;
  }

  public async report(format: ReportFormat): Promise<ReportExportResponse> {
    return this.request<ReportExportResponse>(`/reports?format=${encodeURIComponent(format)}`);
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.apiBase}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...init.headers
      }
    });

    if (!response.ok) {
      const message = await readErrorMessage(response);
      throw new Error(message || `Request failed with HTTP ${response.status}`);
    }

    return response.json() as Promise<T>;
  }
}

const readErrorMessage = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === "string" ? body.error : "";
  } catch {
    return "";
  }
};
