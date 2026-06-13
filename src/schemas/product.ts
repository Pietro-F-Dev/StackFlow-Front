import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string(),
  category: z.string(),
  costPrice: z.number().int().nonnegative(),
  salePrice: z.number().int().nonnegative(),
  taxCents: z.number().int().default(0),
  shippingCents: z.number().int().default(0),
  quantity: z.number().int().nonnegative(),
  minStock: z.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Product = z.infer<typeof productSchema>;

export const productInputSchema = z.object({
  name: z.string().min(1, "Obrigatório"),
  sku: z.string().min(1, "Obrigatório"),
  category: z.string().min(1, "Obrigatório"),
  costPrice: z.number().int().nonnegative(),
  salePrice: z.number().int().nonnegative(),
  taxCents: z.number().int(),
  shippingCents: z.number().int(),
  quantity: z.number().int().nonnegative(),
  minStock: z.number().int().nonnegative(),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const paginatedProductsSchema = z.object({
  data: z.array(productSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});
export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;
