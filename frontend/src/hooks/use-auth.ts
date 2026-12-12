"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApiMutation } from "@/hooks/use-api";
import {
  authLogin,
  authRegister,
  authLogout,
  authRefresh,
  authVerifyTwoFactor,
  authOAuth,
  getAccessToken,
  getCurrentUser,
} from "@/services/auth.service";
import { clearTokens, getUser } from "@/lib/auth";
import { useAuthStore } from "@/store/authSlice";
import type { User } from "@/types/user";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const ANONYMOUS: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!getAccessToken()) {
        if (!cancelled) setState(ANONYMOUS);
        return;
      }
      try {
        const user = await getCurrentUser();
        if (!cancelled) {
          setState({ user, isAuthenticated: true, isLoading: false });
          useAuthStore.getState().setUser(user);
        }
      } catch {
        try {
          const session = await authRefresh();
          if (!cancelled) {
            setState({
              user: session.user,
              isAuthenticated: true,
              isLoading: false,
            });
            useAuthStore.getState().setUser(session.user);
            useAuthStore
              .getState()
              .setTokens(session.accessToken, session.refreshToken);
          }
        } catch {
          clearTokens();
          useAuthStore.getState().clearAuth();
          if (!cancelled) setState(ANONYMOUS);
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const onSession = useCallback((data: { user: User; accessToken: string; refreshToken: string }) => {
    setState({ user: data.user, isAuthenticated: true, isLoading: false });
    useAuthStore.getState().setUser(data.user);
    useAuthStore.getState().setTokens(data.accessToken, data.refreshToken);
  }, []);

  const login = useApiMutation(authLogin, {
    onSuccess: onSession,
  });

  const register = useApiMutation(authRegister, {
    onSuccess: onSession,
  });

  const verifyTwoFactor = useApiMutation(
    async (code: string) => {
      const stored = getUser() as User | null;
      const email = stored?.email;
      if (!email) {
        throw new Error("Email requis pour la vérification en deux étapes");
      }
      return authVerifyTwoFactor(email, code);
    },
    {
      onSuccess: onSession,
    }
  );

  const oauthCallback = useApiMutation(
    async (token: string) => authOAuth("oauth", token),
    {
      onSuccess: onSession,
    }
  );

  const logout = useCallback(async () => {
    await authLogout();
    useAuthStore.getState().clearAuth();
    setState(ANONYMOUS);
    router.push("/login");
  }, [router]);

  return {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    logout,
    isLoading: state.isLoading,
    login,
    register,
    verifyTwoFactor,
    oauthCallback,
  };
}
