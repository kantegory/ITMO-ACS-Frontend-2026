import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import type { AuthState } from "./context";
import type { User } from "./types";

type LoginResponse = {
  accessToken: string;
};

type TokenValidation = {
  valid: boolean;
  userId: string;
};

const accessTokenKey = "fitlife.accessToken";

export const useAuthProviderModel = (): AuthState => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem(accessTokenKey)),
  );

  const loadUser = useCallback(async (token: string, signal?: AbortSignal) => {
    const { data: validation } = await axios.post<TokenValidation>(
      "/api/auth/validate",
      { token },
      { signal },
    );
    if (!validation.valid) throw new Error("Session token is invalid");

    const { data: profile } = await axios.get<User>(
      `/api/users/${encodeURIComponent(validation.userId)}`,
      { signal },
    );
    return profile;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await axios.post<LoginResponse>("/api/auth/login", {
        email,
        password,
      });
      localStorage.setItem(accessTokenKey, data.accessToken);
      axios.defaults.headers.common.Authorization = `Bearer ${data.accessToken}`;
      try {
        setUser(await loadUser(data.accessToken));
      } catch (error) {
        localStorage.removeItem(accessTokenKey);
        delete axios.defaults.headers.common.Authorization;
        throw error;
      }
    },
    [loadUser],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(accessTokenKey);
    delete axios.defaults.headers.common.Authorization;
    setUser(null);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem(accessTokenKey);

    if (!token) return () => controller.abort();

    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    loadUser(token, controller.signal)
      .then(setUser)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          localStorage.removeItem(accessTokenKey);
          delete axios.defaults.headers.common.Authorization;
          setUser(null);
          return;
        }
        console.error("Error restoring session:", error);
        setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [loadUser]);

  return useMemo<AuthState>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
      setUser,
      setLoading: setIsLoading,
    }),
    [user, isLoading, login, logout],
  );
};
