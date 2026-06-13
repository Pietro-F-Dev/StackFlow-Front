import { z } from "zod";

export const saleItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  qty: z.number().int().positive(),
  unitPrice: z.number().int().nonnegative(),
  unitCost: z.number().int().nonnegative(),
});
export type SaleItem = z.infer<typeof saleItemSchema>;

export const saleSchema = z.object({
  id: z.string(),
  date: z.string(),
  items: z.array(saleItemSchema),
  grossTotal: z.number().int().nonnegative(),
  netTotal: z.number().int(),
  discountCents: z.number().int().nonnegative().default(0),
  taxCents: z.number().int().default(0),
  shippingCents: z.number().int().default(0),
  totalPaid: z.number().int().nonnegative(),
  notes: z.string().optional(),
  userId: z.string(),
  cancelledAt: z.string().optional(),
  cancelledBy: z.string().optional(),
  cancellationReason: z.string().optional(),
});
export type Sale = z.infer<typeof saleSchema>;

export const saleInputSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        qty: z.number().int().positive(),
      }),
    )
    .min(1, "Adicione ao menos um item"),
  discountCents: z.number().int().nonnegative().optional(),
  taxCents: z.number().int().optional(),
  shippingCents: z.number().int().optional(),
  notes: z.string().optional(),
});
export type SaleInput = z.infer<typeof saleInputSchema>;

export const paginatedSalesSchema = z.object({
  data: z.array(saleSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});
export type PaginatedSales = z.infer<typeof paginatedSalesSchema>;
