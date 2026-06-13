import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(8, "Mínimo de 8 caracteres"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email().optional(),
  role: z.enum(["admin", "seller"]),
  avatarUrl: z.string().optional(),
});
export type User = z.infer<typeof userSchema>;

const avatarDataUrl = z
  .string()
  .regex(
    /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/,
    "Formato de avatar inválido",
  )
  .max(250_000, "Avatar excede o tamanho máximo");

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  avatarUrl: z.union([avatarDataUrl, z.literal("")]).optional(),
});
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const loginResponseSchema = z.object({
  token: z.string(),
  refreshToken: z.string().optional(),
  user: userSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const refreshResponseSchema = z.object({
  token: z.string(),
  refreshToken: z.string(),
});
export type RefreshResponse = z.infer<typeof refreshResponseSchema>;

export const registerSchema = z.object({
  name: z.string().min(1, "Obrigatório").max(100),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(8, "Mínimo de 8 caracteres"),
  role: z.enum(["admin", "seller"]),
});
export type RegisterInput = z.infer<typeof registerSchema>;
