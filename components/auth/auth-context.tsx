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

/** Stable, non-reversible user id so a returning user finds their saved data. */
export const userIdForEmail = (email: string) => {
  const normalized = email.trim().toLowerCase();
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `u_${(hash >>> 0).toString(16).padStart(8, "0")}`;
};

const parseStoredUser = (raw: string | null): AuthUser | null => {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { id, name, email, avatar, provider } = value as Record<
      string,
      unknown
    >;
    if (
      typeof id !== "string" ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      !id ||
      !email
    ) {
      return null;
    }
    return {
      id,
      name,
      email,
      ...(typeof avatar === "string" ? { avatar } : {}),
      ...(provider === "email" || provider === "google" ? { provider } : {}),
    };
  } catch {
    return null;
  }
};

const readStoredUser = () => {
  try {
    return parseStoredUser(window.localStorage.getItem(AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
};

const writeStoredUser = (user: AuthUser) => {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Storage can be unavailable (private mode, quota). The session still works
    // for this tab; it just won't be remembered after a reload.
  }
};

const clearStoredUser = () => {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Nothing to clean up if storage is unavailable.
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = readStoredUser();
    if (saved) {
      setUser(saved);
    } else {
      clearStoredUser();
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, _password: string) => {
    await delay(800);
    const normalizedEmail = email.trim().toLowerCase();
    const nextUser: AuthUser = {
      id: userIdForEmail(normalizedEmail),
      name: normalizedEmail.split("@")[0],
      email: normalizedEmail,
      provider: "email",
    };
    writeStoredUser(nextUser);
    setUser(nextUser);
  };

  const signup = async (name: string, email: string, _password: string) => {
    await delay(800);
    const normalizedEmail = email.trim().toLowerCase();
    const nextUser: AuthUser = {
      id: userIdForEmail(normalizedEmail),
      name: name.trim(),
      email: normalizedEmail,
      provider: "email",
    };
    writeStoredUser(nextUser);
    setUser(nextUser);
  };

  const loginWithGoogle = async () => {
    await delay(1000);
    const nextUser: AuthUser = {
      id: userIdForEmail("user@gmail.com"),
      name: "Google User",
      email: "user@gmail.com",
      provider: "google",
    };
    writeStoredUser(nextUser);
    setUser(nextUser);
  };

  const logout = () => {
    clearStoredUser();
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
