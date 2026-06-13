import { api } from "./api";
import { monthlyReportSchema, type MonthlyReport } from "@/schemas/report";

export async function getMonthlyReport(year: number, month: number): Promise<MonthlyReport> {
  const { data } = await api.get("/reports/monthly", { params: { year, month } });
  return monthlyReportSchema.parse(data);
}

export type ReportFormat = "csv" | "pdf";

export async function downloadMonthlyReport(
  year: number,
  month: number,
  format: ReportFormat,
): Promise<void> {
  const response = await api.get<Blob>("/reports/monthly/export", {
    params: { year, month, format },
    responseType: "blob",
    transformResponse: [(data) => data],
  });
  const blob = new Blob([response.data], {
    type: format === "pdf" ? "application/pdf" : "text/csv;charset=utf-8",
  });
  const filename = `stockflow-report-${year}-${String(month).padStart(2, "0")}.${format}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
