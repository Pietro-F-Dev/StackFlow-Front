import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelSale, createSale, getSale, listSales, type SalesQuery } from "@/services/sales";
import type { SaleInput } from "@/schemas/sale";

export const salesKeys = {
  all: ["sales"] as const,
  list: (params: SalesQuery) => ["sales", "list", params] as const,
  detail: (id: string) => ["sales", "detail", id] as const,
};

export function useSalesList(params: SalesQuery) {
  return useQuery({
    queryKey: salesKeys.list(params),
    queryFn: () => listSales(params),
    placeholderData: (prev) => prev,
  });
}

export function useSale(id: string | null) {
  return useQuery({
    queryKey: salesKeys.detail(id ?? ""),
    queryFn: () => getSale(id!),
    enabled: !!id,
  });
}

export function useCreateSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SaleInput) => createSale(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: salesKeys.all });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["stock"] });
    },
  });
}

export function useCancelSale() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => cancelSale(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: salesKeys.all });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["reports"] });
      qc.invalidateQueries({ queryKey: ["stock"] });
    },
  });
}
