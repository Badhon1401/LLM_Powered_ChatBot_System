"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface User {
  username: string;
  fullName: string;
  token: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const fullName = localStorage.getItem("fullName");
    if (token && username && fullName) {
      setUser({ token, username, fullName });
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    const res = await api.post("/api/auth/login", { username, password });
    const { token, fullName } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("fullName", fullName);
    setUser({ token, username, fullName });
    router.push("/chat");
  };

  const register = async (username: string, password: string, fullName: string) => {
    const res = await api.post("/api/auth/register", { username, password, fullName });
    const { token } = res.data;
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("fullName", fullName);
    setUser({ token, username, fullName });
    router.push("/chat");
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
