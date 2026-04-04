import { createContext, useContext, useState } from "react";
import { authApi } from "../api/auth";

const AuthContext = createContext(null);

function decodeJwt(token) {
  const payload = token.split(".")[1];
  return JSON.parse(atob(payload));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("fmc_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (username, password) => {
    const res = await authApi.login(username, password);
    const { token } = res.data;
    const claims = decodeJwt(token);

    if (claims.role !== "ADMIN" && claims.role !== "SUPER_ADMIN") {
      throw new Error("Acceso denegado. Esta plataforma es solo para administradores.");
    }

    const userData = {
      username: claims.sub,
      userId: claims.userId,
      role: claims.role,
    };
    setUser(userData);
    localStorage.setItem("fmc_user", JSON.stringify(userData));
    localStorage.setItem("fmc_token", token);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      localStorage.removeItem("fmc_user");
      localStorage.removeItem("fmc_token");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
