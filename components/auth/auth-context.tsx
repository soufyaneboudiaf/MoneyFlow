"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider?: "email" | "google";
};

type AuthContextType = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
};

const AUTH_STORAGE_KEY = "moneyflow_auth_user";

const AuthContext = createContext<AuthContextType | null>(null);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, _password: string) => {
    await delay(800);
    const nextUser: AuthUser = {
      id: `u_${Math.random().toString(36).slice(2)}`,
      name: email.split("@")[0],
      email,
      provider: "email",
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const signup = async (name: string, email: string, _password: string) => {
    await delay(800);
    const nextUser: AuthUser = {
      id: `u_${Math.random().toString(36).slice(2)}`,
      name,
      email,
      provider: "email",
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const loginWithGoogle = async () => {
    await delay(1000);
    const nextUser: AuthUser = {
      id: `u_google_${Math.random().toString(36).slice(2)}`,
      name: "Google User",
      email: "user@gmail.com",
      avatar:
        "https://ui-avatars.com/api/?name=Google+User&background=168763&color=fff",
      provider: "google",
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, signup, loginWithGoogle, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
