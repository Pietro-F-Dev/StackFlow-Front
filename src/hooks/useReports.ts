import { useQuery } from "@tanstack/react-query";
import { getMonthlyReport } from "@/services/reports";

export const reportsKeys = {
  monthly: (year: number, month: number) => ["reports", "monthly", year, month] as const,
};

export function useMonthlyReport(year: number, month: number) {
  return useQuery({
    queryKey: reportsKeys.monthly(year, month),
    queryFn: () => getMonthlyReport(year, month),
  });
}

export function usePreviousMonthReport(year: number, month: number) {
  const prev = previousMonth(year, month);
  return useQuery({
    queryKey: reportsKeys.monthly(prev.year, prev.month),
    queryFn: () => getMonthlyReport(prev.year, prev.month),
  });
}

function previousMonth(year: number, month: number) {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}
