import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { refreshTokenStore, setOnUnauthorized, tokenStore } from "@/services/api";
import {
  login as loginRequest,
  logout as logoutRequest,
  updateProfile as updateProfileRequest,
} from "@/services/auth";
import type { LoginInput, UpdateProfileInput, User } from "@/schemas/auth";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const USER_KEY = "stockflow.user";

const readStoredUser = (): User | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser);

  const logout = useCallback(() => {
    const refreshToken = refreshTokenStore.get();
    if (refreshToken) {
      // Best-effort revocation; ignore network errors so the local logout always succeeds.
      logoutRequest(refreshToken).catch(() => {});
    }
    tokenStore.clear();
    refreshTokenStore.clear();
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const res = await loginRequest(input);
    const merged: User = { ...res.user, email: res.user.email ?? input.email };
    tokenStore.set(res.token);
    if (res.refreshToken) refreshTokenStore.set(res.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(merged));
    setUser(merged);
  }, []);

  const updateProfile = useCallback(async (input: UpdateProfileInput) => {
    const updated = await updateProfileRequest(input);
    setUser((prev) => {
      const merged: User = { ...(prev ?? updated), ...updated };
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      return merged;
    });
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => logout());
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      logout,
      updateProfile,
    }),
    [user, login, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
