import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ApiClientService } from "./api-client.service";
import type { DashboardData } from "./api-types";
import { loadApiBase, saveApiBase } from "./api-base";
import {
  countDashboardData,
  emptyDashboardData,
  formatDuration,
  recentRuns,
  statusClass
} from "./dashboard-view-model";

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
  public data: DashboardData = emptyDashboardData();

  public readonly countDashboardData = countDashboardData;
  public readonly recentRuns = recentRuns;
  public readonly statusClass = statusClass;
  public readonly formatDuration = formatDuration;

  public constructor(private readonly apiClient: ApiClientService) {}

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
    } catch (error) {
      this.authError = messageFromError(error);
    } finally {
      this.authLoading = false;
    }
  }

  public async refresh(): Promise<void> {
    await this.loadDashboard();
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
    } catch (error) {
      this.dashboardError = messageFromError(error);
    } finally {
      this.dashboardLoading = false;
    }
  }
}

const messageFromError = (error: unknown): string =>
  error instanceof Error ? error.message : "Request failed";
