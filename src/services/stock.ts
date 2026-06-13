import { api } from "./api";
import {
  stockMovementSchema,
  type StockMovement,
  type StockMovementInput,
  type StockMovementType,
} from "@/schemas/stock";
import { z } from "zod";

export interface StockQuery {
  productId?: string;
  type?: StockMovementType;
  page?: number;
  limit?: number;
}

const paginatedSchema = z.object({
  data: z.array(stockMovementSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export async function listMovements(params: StockQuery = {}) {
  const { data } = await api.get("/stock/movements", { params });
  return paginatedSchema.parse(data);
}

export async function createMovement(input: StockMovementInput): Promise<StockMovement> {
  const { data } = await api.post("/stock/movements", input);
  return stockMovementSchema.parse(data);
}
