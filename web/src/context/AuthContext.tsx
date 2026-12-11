"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import {
  clearStoredAuthToken,
  getStoredAuthToken,
  setStoredAuthToken,
} from "@/lib/api/client";
import type { LoginPayload, RegisterPayload, User } from "@/lib/api/types";
import { clearOfflineVoucherWallet } from "@/lib/vouchers/offlineCache";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (nextUser: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provides Sanctum token persistence and authenticated user state after client hydration.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const restoreSession = useCallback(async () => {
    const storedToken = getStoredAuthToken();

    if (!storedToken) {
      await Promise.resolve();
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      const currentUser = await fetchCurrentUser(storedToken);
      setToken(storedToken);
      setUser(currentUser);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearStoredAuthToken();
        setToken(null);
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    const hydrate = async () => {
      const storedToken = getStoredAuthToken();

      if (!storedToken) {
        if (isActive) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await fetchCurrentUser(storedToken);
        if (isActive) {
          setToken(storedToken);
          setUser(currentUser);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearStoredAuthToken();
          if (isActive) {
            setToken(null);
          }
        }
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void hydrate();

    return () => {
      isActive = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const response = await loginAccount(payload);

    setStoredAuthToken(response.token);
    setToken(response.token);
    setUser(response.user);
    setIsLoading(false);

    return response.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const response = await registerAccount(payload);

      setStoredAuthToken(response.token);
      setToken(response.token);
      setUser(response.user);
      setIsLoading(false);

      return response.user;
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (getStoredAuthToken()) {
        await logoutAccount();
      }
    } catch {
      // Clear local session even if the server token was already invalidated.
    } finally {
      clearStoredAuthToken();
      clearOfflineVoucherWallet();
      setToken(null);
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((nextUser: User): void => {
    setUser(nextUser);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      refreshUser: restoreSession,
      updateUser,
    }),
    [
      user,
      token,
      isLoading,
      login,
      register,
      logout,
      restoreSession,
      updateUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Access the authenticated user session and auth actions from AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de um AuthProvider.");
  }

  return context;
}
