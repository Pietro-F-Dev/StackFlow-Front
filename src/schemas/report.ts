import { z } from "zod";

export const topProductSchema = z.object({
  productId: z.string(),
  name: z.string(),
  qtySold: z.number().int().nonnegative(),
  grossRevenue: z.number().int().nonnegative(),
});
export type TopProduct = z.infer<typeof topProductSchema>;

export const dailyEntrySchema = z.object({
  day: z.number().int().min(1).max(31),
  grossRevenue: z.number().int().nonnegative(),
  netRevenue: z.number().int(),
});
export type DailyEntry = z.infer<typeof dailyEntrySchema>;

export const monthlyReportSchema = z.object({
  year: z.number().int(),
  month: z.number().int().min(1).max(12),
  grossRevenue: z.number().int().nonnegative(),
  netRevenue: z.number().int(),
  salesCount: z.number().int().nonnegative(),
  itemsSold: z.number().int().nonnegative(),
  topProducts: z.array(topProductSchema),
  dailySeries: z.array(dailyEntrySchema),
});
export type MonthlyReport = z.infer<typeof monthlyReportSchema>;
