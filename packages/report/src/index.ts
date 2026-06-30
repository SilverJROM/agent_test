export interface ReportLine {
  message: string;
}

export const createReportLine = (message: string): ReportLine => ({ message });
