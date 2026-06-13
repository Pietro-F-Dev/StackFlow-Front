import axios, { AxiosError } from "axios";
import type { AxiosRequestConfig } from "axios";
import { toast } from "sonner";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

export const api = axios.create({ baseURL });

const TOKEN_KEY = "stockflow.token";
const REFRESH_TOKEN_KEY = "stockflow.refreshToken";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const refreshTokenStore = {
  get: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  set: (token: string) => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  clear: () => localStorage.removeItem(REFRESH_TOKEN_KEY),
};

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function isPlainTraversable(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  if (value instanceof Date) return false;
  if (typeof Blob !== "undefined" && value instanceof Blob) return false;
  if (typeof FormData !== "undefined" && value instanceof FormData) return false;
  if (typeof ArrayBuffer !== "undefined" && value instanceof ArrayBuffer) return false;
  return true;
}

function mapMongoIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(mapMongoIds);
  if (isPlainTraversable(value)) {
    const source = value;
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(source)) {
      if (k === "__v") continue;
      if (k === "_id" && !("id" in source)) {
        result.id = typeof v === "string" ? v : String(v);
        continue;
      }
      result[k] = mapMongoIds(v);
    }
    return result;
  }
  return value;
}

let onUnauthorized: (() => void) | null = null;
export const setOnUnauthorized = (fn: () => void) => {
  onUnauthorized = fn;
};

let lastRateLimitToastAt = 0;

// Single in-flight refresh request shared by all concurrent 401s.
let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  const refreshToken = refreshTokenStore.get();
  if (!refreshToken) return null;
  try {
    // Bare axios call — bypass `api` so this request itself does not loop through
    // the response interceptor and trigger another refresh.
    const res = await axios.post(
      `${baseURL}/auth/refresh`,
      { refreshToken },
      { headers: { "Content-Type": "application/json" } },
    );
    const newToken = res.data?.token as string | undefined;
    const newRefresh = res.data?.refreshToken as string | undefined;
    if (!newToken || !newRefresh) return null;
    tokenStore.set(newToken);
    refreshTokenStore.set(newRefresh);
    return newToken;
  } catch {
    refreshTokenStore.clear();
    return null;
  }
}

interface RetryableConfig extends AxiosRequestConfig {
  _retried?: boolean;
}

function isAuthEndpoint(url: string | undefined): boolean {
  if (!url) return false;
  return url.includes("/auth/login") || url.includes("/auth/refresh") || url.includes("/auth/logout");
}

api.interceptors.response.use(
  (response) => {
    if (response.data) response.data = mapMongoIds(response.data);
    return response;
  },
  async (err: AxiosError) => {
    const status = err?.response?.status;
    const config = err.config as RetryableConfig | undefined;

    if (status === 401 && config && !config._retried && !isAuthEndpoint(config.url)) {
      config._retried = true;
      refreshPromise = refreshPromise ?? performRefresh();
      const newToken = await refreshPromise;
      refreshPromise = null;
      if (newToken) {
        config.headers = { ...(config.headers ?? {}), Authorization: `Bearer ${newToken}` };
        return api.request(config);
      }
      onUnauthorized?.();
    } else if (status === 401 && config && isAuthEndpoint(config.url)) {
      // Refresh itself failed — fall through to the unauth handler.
      onUnauthorized?.();
    } else if (status === 429) {
      const now = Date.now();
      if (now - lastRateLimitToastAt > 4000) {
        lastRateLimitToastAt = now;
        const retryAfter = Number(err.response?.headers?.["retry-after"]);
        const suffix =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? ` Tente novamente em ${Math.ceil(retryAfter)}s.`
            : " Aguarde alguns instantes.";
        toast.error("Muitas tentativas em pouco tempo." + suffix);
      }
    }
    return Promise.reject(err);
  },
);
