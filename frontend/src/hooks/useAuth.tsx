import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { authStorage, setUnauthorizedHandler } from "../api/client";
import { authApi } from "../api/services";
import type { User } from "../types/models";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, fullName: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = () => {
    authStorage.clear();
    setUser(null);
  };

  const refreshProfile = async () => {
    const currentUser = await authApi.me();
    setUser(currentUser);
  };

  const login = async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    authStorage.setTokens(response.tokens.access_token, response.tokens.refresh_token);
    setUser(response.user);
  };

  const register = async (email: string, fullName: string, password: string) => {
    const response = await authApi.register(email, fullName, password);
    authStorage.setTokens(response.tokens.access_token, response.tokens.refresh_token);
    setUser(response.user);
  };

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });

    const bootstrap = async () => {
      const token = authStorage.getAccessToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        await refreshProfile();
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshProfile
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
