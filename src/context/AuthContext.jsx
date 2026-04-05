import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { api } from "../api/client";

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

  const navigate = useNavigate();

  const clearSession = useCallback(() => {
    setUser(null);
    localStorage.removeItem("fmc_user");
    localStorage.removeItem("fmc_token");
  }, []);

  // Escucha respuestas 401 del interceptor HTTP y limpia la sesión.
  // PrivateRoute se encarga de redirigir a /login cuando user queda null.
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const login = async (username, password) => {
    const res = await authApi.login(username, password);
    const { token } = res.data;
    const claims = decodeJwt(token);

    if (claims.role !== "ADMIN" && claims.role !== "SUPER_ADMIN") {
      throw new Error("Acceso denegado. Esta plataforma es solo para administradores.");
    }

    // Store token first so the next API call is authenticated
    localStorage.setItem("fmc_token", token);

    // Fetch permitted modules (only relevant for ADMIN; SUPER_ADMIN gets null = unrestricted)
    let modules = null;
    if (claims.role === "ADMIN") {
      try {
        const res = await api.get(`/modules/user/${claims.sub}`);
        const raw = res?.data ?? [];
        modules = raw.map((m) => (typeof m === "object" ? m.name : m)).filter(Boolean);
      } catch {
        // Fallback: show all modules if fetch fails
      }
    }

    const userData = {
      username: claims.sub,
      userId: claims.userId,
      role: claims.role,
      modules,
    };
    setUser(userData);
    localStorage.setItem("fmc_user", JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
      navigate("/login", { replace: true });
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
