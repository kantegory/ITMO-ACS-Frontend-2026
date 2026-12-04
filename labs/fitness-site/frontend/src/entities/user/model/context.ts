import { createContext } from "react";

import type { User } from "../../../entities/user/model/types";

export type AuthState = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setLoading: (v: boolean) => void;
};

export const AuthContext = createContext<AuthState | null>(null);
