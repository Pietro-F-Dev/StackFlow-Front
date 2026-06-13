import { z } from "zod";

export const stockMovementTypeSchema = z.enum(["in", "out", "sale", "adjustment"]);
export type StockMovementType = z.infer<typeof stockMovementTypeSchema>;

export const stockMovementSchema = z.object({
  id: z.string(),
  productId: z.string(),
  productName: z.string().optional(),
  type: stockMovementTypeSchema,
  qty: z.number().int(),
  reason: z.string().optional(),
  refSaleId: z.string().optional(),
  userId: z.string(),
  date: z.string(),
});
export type StockMovement = z.infer<typeof stockMovementSchema>;

export const stockMovementInputSchema = z.object({
  productId: z.string().min(1),
  type: z.enum(["in", "adjustment"]),
  qty: z.number().int().refine((n) => n !== 0, "Quantidade não pode ser zero"),
  reason: z.string().optional(),
});
export type StockMovementInput = z.infer<typeof stockMovementInputSchema>;
