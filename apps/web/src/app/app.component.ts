import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ApiClientService } from "./api-client.service";
import type { DashboardData, ModelProfile, ReportExportResponse, ReportFormat, Run, RunAttempt } from "./api-types";
import { loadApiBase, saveApiBase } from "./api-base";
import {
  activeGates,
  activeModels,
  buildExecuteRunRequest,
  conciseText,
  countDashboardData,
  countFiles,
  dashboardFilterOptions,
  emptyDashboardData,
  emptyHistoryFilters,
  emptyRosterFilters,
  formatByteLength,
  filteredModels,
  filteredRecentRuns,
  filteredRuns,
  formatDuration,
  hasActiveHistoryFilters,
  hasActiveRosterFilters,
  latestRunSummary,
  launcherDisabledReason,
  launcherValidationMessage,
  reportFormatLabel,
  reportFormatOptions,
  selectedRun,
  statusClass,
  syncLauncherSelection,
  verifierSummary
} from "./dashboard-view-model";
import type { HistoryFilters, LatestRunSummary, RosterFilters, RunLauncherState } from "./dashboard-view-model";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.component.html"
})
export class AppComponent implements OnInit {
  public apiBase = "/api";
  public password = "";
  public authenticated = false;
  public authLoading = true;
  public dashboardLoading = false;
  public authError = "";
  public dashboardError = "";
  public executionError = "";
  public detailError = "";
  public reportError = "";
  public data: DashboardData = emptyDashboardData();
  public launcher: RunLauncherState = {
    modelId: "",
    gateId: "",
    maxAttempts: null,
    runnerTimeoutMs: null,
    keepWorkspace: false
  };
  public executing = false;
  public attemptsLoading = false;
  public reportLoading = false;
  public reportFormat: ReportFormat = "markdown";
  public currentReport?: ReportExportResponse;
  public selectedRunId = "";
  public selectedAttempts: RunAttempt[] = [];
  public rosterFilters: RosterFilters = emptyRosterFilters();
  public historyFilters: HistoryFilters = emptyHistoryFilters();

  public readonly activeModels = activeModels;
  public readonly activeGates = activeGates;
  public readonly countDashboardData = countDashboardData;
  public readonly countFiles = countFiles;
  public readonly conciseText = conciseText;
  public readonly statusClass = statusClass;
  public readonly formatDuration = formatDuration;
  public readonly launcherValidationMessage = launcherValidationMessage;
  public readonly launcherDisabledReason = launcherDisabledReason;
  public readonly verifierSummary = verifierSummary;
  public readonly reportFormatOptions = reportFormatOptions;
  public readonly reportFormatLabel = reportFormatLabel;
  public readonly formatByteLength = formatByteLength;

  public constructor(private readonly apiClient: ApiClientService) {}

  public get selectedRun(): Run | undefined {
    return selectedRun(this.data, this.selectedRunId);
  }

  public get rosterFilterOptions(): ReturnType<typeof dashboardFilterOptions>["roster"] {
    return dashboardFilterOptions(this.data, this.historyFilters.gateId).roster;
  }

  public get historyFilterOptions(): ReturnType<typeof dashboardFilterOptions>["history"] {
    return dashboardFilterOptions(this.data, this.historyFilters.gateId).history;
  }

  public get visibleModels(): ModelProfile[] {
    return filteredModels(this.data, this.rosterFilters, this.historyFilters.gateId);
  }

  public get visibleRuns(): Run[] {
    return filteredRecentRuns(this.data.runs, this.historyFilters);
  }

  public get filteredRunCount(): number {
    return filteredRuns(this.data.runs, this.historyFilters).length;
  }

  public get hasRosterFilters(): boolean {
    return hasActiveRosterFilters(this.rosterFilters);
  }

  public get hasHistoryFilters(): boolean {
    return hasActiveHistoryFilters(this.historyFilters);
  }

  public get launchDisabledReason(): string {
    return launcherDisabledReason(this.data, this.launcher, this.dashboardLoading, this.executing);
  }

  public async ngOnInit(): Promise<void> {
    this.apiBase = loadApiBase(globalThis.localStorage);
    this.apiClient.setApiBase(this.apiBase);
    await this.checkStatus();
  }

  public async applyApiBase(): Promise<void> {
    this.apiBase = saveApiBase(globalThis.localStorage, this.apiBase);
    this.apiClient.setApiBase(this.apiBase);
    this.authError = "";
    this.dashboardError = "";
    await this.checkStatus();
  }

  public async login(): Promise<void> {
    this.authLoading = true;
    this.authError = "";
    try {
      const response = await this.apiClient.login(this.password);
      this.password = "";
      this.authenticated = response.authenticated;
      if (this.authenticated) {
        await this.loadDashboard();
      }
    } catch (error) {
      this.authenticated = false;
      this.authError = messageFromError(error);
    } finally {
      this.authLoading = false;
    }
  }

  public async logout(): Promise<void> {
    this.authLoading = true;
    this.authError = "";
    try {
      const response = await this.apiClient.logout();
      this.authenticated = response.authenticated;
      this.data = emptyDashboardData();
      this.selectedRunId = "";
      this.selectedAttempts = [];
      this.resetFilters();
      this.executionError = "";
      this.detailError = "";
      this.clearReport();
    } catch (error) {
      this.authError = messageFromError(error);
    } finally {
      this.authLoading = false;
    }
  }

  public async refresh(): Promise<void> {
    await this.loadDashboard();
  }

  public async executeRun(): Promise<void> {
    this.executionError = "";
    this.detailError = "";
    const validationMessage = launcherDisabledReason(this.data, this.launcher, this.dashboardLoading, this.executing);
    if (validationMessage) {
      this.executionError = validationMessage;
      return;
    }

    this.executing = true;
    try {
      const result = await this.apiClient.executeRun(buildExecuteRunRequest(this.launcher));
      await this.loadDashboard();
      this.upsertRun(result.run);
      this.selectedRunId = result.run.id;
      this.selectedAttempts = [...result.attempts];
    } catch (error) {
      this.executionError = messageFromError(error);
    } finally {
      this.executing = false;
    }
  }

  public async selectRun(run: Run): Promise<void> {
    this.selectedRunId = run.id;
    this.selectedAttempts = [];
    this.detailError = "";
    this.attemptsLoading = true;
    try {
      this.selectedAttempts = await this.apiClient.runAttempts(run.id);
    } catch (error) {
      this.detailError = messageFromError(error);
    } finally {
      this.attemptsLoading = false;
    }
  }

  public async generateReport(): Promise<void> {
    this.reportError = "";
    this.reportLoading = true;
    try {
      this.currentReport = await this.apiClient.report(this.reportFormat);
    } catch (error) {
      this.reportError = messageFromError(error);
    } finally {
      this.reportLoading = false;
    }
  }

  public resetFilters(): void {
    this.rosterFilters = emptyRosterFilters();
    this.historyFilters = emptyHistoryFilters();
  }

  public modelLatestSummary(model: ModelProfile): LatestRunSummary | undefined {
    return latestRunSummary(this.data.runs, model.id, this.historyFilters.gateId);
  }

  private async checkStatus(): Promise<void> {
    this.authLoading = true;
    try {
      const response = await this.apiClient.authStatus();
      this.authenticated = response.authenticated;
      if (this.authenticated) {
        await this.loadDashboard();
      }
    } catch (error) {
      this.authenticated = false;
      this.authError = messageFromError(error);
    } finally {
      this.authLoading = false;
    }
  }

  private async loadDashboard(): Promise<void> {
    this.dashboardLoading = true;
    this.dashboardError = "";
    try {
      this.data = await this.apiClient.dashboard();
      this.syncLauncherDefaults();
      if (this.selectedRunId && !this.selectedRun) {
        this.selectedRunId = "";
        this.selectedAttempts = [];
      }
    } catch (error) {
      this.dashboardError = messageFromError(error);
    } finally {
      this.dashboardLoading = false;
    }
  }

  private syncLauncherDefaults(): void {
    this.launcher = syncLauncherSelection(this.data, this.launcher);
  }

  private upsertRun(run: Run): void {
    this.data = {
      ...this.data,
      runs: [run, ...this.data.runs.filter((existingRun) => existingRun.id !== run.id)]
    };
  }

  private clearReport(): void {
    this.reportError = "";
    this.reportLoading = false;
    this.currentReport = undefined;
  }
}

const messageFromError = (error: unknown): string =>
  error instanceof Error ? error.message : "Request failed";
