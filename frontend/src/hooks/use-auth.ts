"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authSlice";
import { LOCAL_USER } from "@/lib/local-user";

interface AuthState {
  user: typeof LOCAL_USER;
  isAuthenticated: true;
  isLoading: false;
}

const LOCAL_STATE: AuthState = {
  user: LOCAL_USER,
  isAuthenticated: true,
  isLoading: false,
};

function createLocalMutation<T>(resolveValue: T) {
  let pending = false;
  return {
    mutate: (data: unknown, options?: { onSuccess?: (value: T) => void; onError?: (error: Error) => void }) => {
      pending = true;
      Promise.resolve().then(() => {
        pending = false;
        options?.onSuccess?.(resolveValue);
      });
    },
    mutateAsync: async (): Promise<T> => {
      pending = true;
      await Promise.resolve();
      pending = false;
      return resolveValue;
    },
    get isPending() {
      return pending;
    },
  };
}

export function useAuth() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const setTokens = useAuthStore((s) => s.setTokens);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const login = createLocalMutation(LOCAL_USER);
  const register = createLocalMutation(LOCAL_USER);
  const verifyTwoFactor = createLocalMutation(LOCAL_USER);
  const oauthCallback = createLocalMutation(LOCAL_USER);

  const logout = useCallback(async () => {
    clearAuth();
    setUser(LOCAL_USER);
    setTokens("", "");
    router.push("/dashboard");
  }, [router, clearAuth, setUser, setTokens]);

  return {
    user: LOCAL_STATE.user,
    isAuthenticated: LOCAL_STATE.isAuthenticated,
    isLoading: LOCAL_STATE.isLoading,
    logout,
    login,
    register,
    verifyTwoFactor,
    oauthCallback,
  };
}