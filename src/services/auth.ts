import { api } from "./api";
import {
  loginResponseSchema,
  userSchema,
  type LoginInput,
  type LoginResponse,
  type RegisterInput,
  type UpdateProfileInput,
  type User,
} from "@/schemas/auth";

export async function login(input: LoginInput): Promise<LoginResponse> {
  const { data } = await api.post("/auth/login", input);
  return loginResponseSchema.parse(data);
}

export async function logout(refreshToken: string): Promise<void> {
  await api.post("/auth/logout", { refreshToken });
}

export async function registerUser(input: RegisterInput): Promise<User> {
  const { data } = await api.post("/auth/register", input);
  return userSchema.parse(data);
}

export async function updateProfile(input: UpdateProfileInput): Promise<User> {
  const { data } = await api.patch("/auth/me", input);
  return userSchema.parse(data);
}
