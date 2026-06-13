import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  deleteProduct,
  listLowStock,
  listProducts,
  updateProduct,
  type ProductsQuery,
} from "@/services/products";
import type { ProductInput } from "@/schemas/product";

export const productsKeys = {
  all: ["products"] as const,
  list: (params: ProductsQuery) => ["products", "list", params] as const,
  lowStock: () => ["products", "low-stock"] as const,
};

export function useProductsList(params: ProductsQuery) {
  return useQuery({
    queryKey: productsKeys.list(params),
    queryFn: () => listProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useLowStockProducts() {
  return useQuery({
    queryKey: productsKeys.lowStock(),
    queryFn: listLowStock,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ProductInput) => createProduct(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: productsKeys.all }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ProductInput> }) =>
      updateProduct(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: productsKeys.all }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: productsKeys.all }),
  });
}
