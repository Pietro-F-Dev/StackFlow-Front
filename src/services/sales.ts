import { api } from "./api";
import {
  paginatedSalesSchema,
  saleSchema,
  type PaginatedSales,
  type Sale,
  type SaleInput,
} from "@/schemas/sale";

export interface SalesQuery {
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function listSales(params: SalesQuery = {}): Promise<PaginatedSales> {
  const { data } = await api.get("/sales", { params });
  return paginatedSalesSchema.parse(data);
}

export async function getSale(id: string): Promise<Sale> {
  const { data } = await api.get(`/sales/${id}`);
  return saleSchema.parse(data);
}

export async function createSale(input: SaleInput): Promise<Sale> {
  const { data } = await api.post("/sales", input);
  return saleSchema.parse(data);
}

export async function cancelSale(id: string, reason: string): Promise<Sale> {
  const { data } = await api.post(`/sales/${id}/cancel`, { reason });
  return saleSchema.parse(data);
}
