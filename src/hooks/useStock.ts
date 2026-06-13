import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMovement, listMovements, type StockQuery } from "@/services/stock";
import type { StockMovementInput } from "@/schemas/stock";

export const stockKeys = {
  all: ["stock"] as const,
  movements: (params: StockQuery) => ["stock", "movements", params] as const,
};

export function useMovementsList(params: StockQuery) {
  return useQuery({
    queryKey: stockKeys.movements(params),
    queryFn: () => listMovements(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateMovement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StockMovementInput) => createMovement(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: stockKeys.all });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
