import type { ReportData, AgedReport } from "@/types/report";
import { apiClient } from "@/lib/api";

export async function getBilan(date?: string): Promise<ReportData> {
  void date;
  return {} as ReportData;
}

export async function getCompteRendu(period?: string): Promise<ReportData> {
  void period;
  return {} as ReportData;
}

export async function getTVAReport(period?: string): Promise<unknown> {
  void period;
  return {};
}

export async function getFECReport(dateFrom: string, dateTo: string): Promise<unknown[]> {
  void dateFrom;
  void dateTo;
  return [];
}

export async function exportReport(format: "pdf" | "csv" | "xlsx", reportType: string): Promise<void> {
  void format;
  void reportType;
  throw new Error("Export de rapport non disponible : le backend n'expose aucun endpoint d'export générique.");
}

export async function exportFEC(dateFrom: string, dateTo: string): Promise<Blob> {
  const exercice = Number.parseInt(String(dateFrom).slice(0, 4), 10);
  if (!Number.isFinite(exercice)) {
    throw new Error("Date de début invalide pour l'export FEC.");
  }
  const response = await apiClient.get<unknown>(`/roadmap/fec?exercice=${exercice}`);
  const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: "application/json" });
  const blobUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = blobUrl;
  a.download = `fec_${dateFrom}_${dateTo}.json`;
  a.click();
  window.URL.revokeObjectURL(blobUrl);
  return blob;
}

export const reportsService = {
  async balanceSheet(date?: string): Promise<ReportData> {
    return getCompteRendu(date) as unknown as Promise<ReportData>;
  },
  async incomeStatement(start?: string, end?: string): Promise<ReportData> {
    return getCompteRendu(`${start}-${end}`) as unknown as Promise<ReportData>;
  },
  async trialBalance(date?: string): Promise<ReportData> {
    return getCompteRendu(date) as unknown as Promise<ReportData>;
  },
  async cashFlow(start?: string, end?: string): Promise<ReportData> {
    void start;
    void end;
    return getBilan() as unknown as Promise<ReportData>;
  },
  async agedReceivables(date?: string): Promise<AgedReport> {
    return { id: "", name: "Aged Receivables", period: date || "", date: date || "", categories: [], total: 0 };
  },
  async agedPayables(date?: string): Promise<AgedReport> {
    return { id: "", name: "Aged Payables", period: date || "", date: date || "", categories: [], total: 0 };
  },
  async fecExport(start: string, end: string): Promise<Blob> {
    return exportFEC(start, end);
  },
};
