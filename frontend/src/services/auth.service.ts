import { apiClient } from "@/lib/api";
import { setTokens, clearTokens, setUser } from "@/lib/auth";
import type { User, UserLogin, UserRegister, UserSession } from "@/types/user";

interface BackendUser {
  id: string;
  email: string;
  name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  role?: string | null;
  is_active?: boolean;
  avatar_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface BackendTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  user: BackendUser;
}

function mapBackendUser(raw: BackendUser): User {
  return {
    id: String(raw.id),
    email: raw.email,
    name: raw.name ?? raw.email,
    firstName: raw.first_name ?? undefined,
    lastName: raw.last_name ?? undefined,
    role: raw.role ?? "user",
    isActive: raw.is_active ?? true,
    avatar: raw.avatar_url ?? undefined,
    createdAt: raw.created_at ?? new Date().toISOString(),
    updatedAt: raw.updated_at ?? raw.created_at ?? new Date().toISOString(),
  };
}

function applyTokenResponse(data: BackendTokenResponse): UserSession {
  const user = mapBackendUser(data.user);
  setTokens(data.access_token, data.refresh_token);
  setUser(user);
  return { accessToken: data.access_token, refreshToken: data.refresh_token, user };
}

export async function authLogin(credentials: UserLogin): Promise<UserSession> {
  const response = await apiClient.post<BackendTokenResponse>("/auth/login", credentials);
  return applyTokenResponse(response.data);
}

export async function authRegister(data: UserRegister): Promise<UserSession> {
  const response = await apiClient.post<BackendTokenResponse>("/auth/register", data);
  return applyTokenResponse(response.data);
}

export async function authRefresh(): Promise<UserSession> {
  const refreshToken =
    typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }
  const response = await apiClient.post<BackendTokenResponse>("/auth/refresh", {
    refresh_token: refreshToken,
  });
  return applyTokenResponse(response.data);
}

export async function authLogout(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } catch (err) {
    console.error("Logout API failed, clearing local tokens anyway", err);
  }
  clearTokens();
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<BackendUser>("/auth/me");
  return mapBackendUser(response.data);
}

export async function authVerifyTwoFactor(email: string, code: string): Promise<UserSession> {
  const response = await apiClient.post<BackendTokenResponse>("/auth/2fa/verify", {
    email,
    code,
  });
  return applyTokenResponse(response.data);
}

export async function authOAuth(provider: string, code: string): Promise<UserSession> {
  const response = await apiClient.post<BackendTokenResponse>("/auth/oauth/callback", {
    provider,
    code,
  });
  return applyTokenResponse(response.data);
}

export function getAccessToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("accessToken");
  }
  return null;
}

export const authService = {
  login: authLogin,
  register: authRegister,
  refresh: authRefresh,
  logout: authLogout,
  getMe: getCurrentUser,
  verifyTwoFactor: authVerifyTwoFactor,
  oauth: authOAuth,
  getToken: getAccessToken,
};
