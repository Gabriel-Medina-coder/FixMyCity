import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { api, clearCache, clearAccessToken, getAccessToken, setAccessToken } from "../api/client";
import { useToast } from "../hooks/useToast";

const AuthContext = createContext(null);

function decodeJwt(token) {
  const payload = token.split(".")[1];
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(base64));
}

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const claims = decodeJwt(token);
    const expirationTime = claims.exp * 1000; // convert to milliseconds
    return Date.now() >= expirationTime;
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const navigate = useNavigate();
  const { error } = useToast();

  // Inicializar usuario desde el token persistido en localStorage
  useEffect(() => {
    const token = getAccessToken();
    if (token && !isTokenExpired(token)) {
      try {
        const claims = decodeJwt(token);
        const userData = {
          username: claims.sub,
          userId: claims.userId,
          role: claims.role,
          modules: null,
        };
        setUser(userData);
      } catch (err) {
        console.error("Error decoding token:", err);
        clearAccessToken();
      }
    } else {
      clearAccessToken();
    }
    setIsInitialized(true);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    clearAccessToken();
    clearCache();
  }, []);

  // Escucha respuestas 401 del interceptor HTTP y limpia la sesión.
  useEffect(() => {
    const handleUnauthorized = (event) => {
      const reason = event.detail?.reason || "session_expired";
      clearSession();
      error("Tu sesión ha expirado. Por favor, inicia sesión de nuevo.", {
        duration: 5000,
      });
      navigate("/login", { replace: true, state: { reason } });
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [clearSession, navigate, error]);

  const login = async (username, password) => {
    const res = await authApi.login(username, password);
    const token = res?.data?.token;
    if (!token) {
      throw new Error("No se recibió un token válido del servidor.");
    }

    setAccessToken(token);
    const claims = decodeJwt(token);

    if (claims.role !== "ADMIN" && claims.role !== "SUPER_ADMIN") {
      throw new Error("Acceso denegado. Esta plataforma es solo para administradores.");
    }

    // El frontend usa el token para enviar Authorization: Bearer en cada request

    // Fetch permitted modules (only relevant for ADMIN; SUPER_ADMIN gets null = unrestricted)
    let modules = null;
    if (claims.role === "ADMIN") {
      try {
        const res = await api.get(`/modules/user/${claims.sub}`);
        const raw = Array.isArray(res?.data) ? res.data : [];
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
    <AuthContext.Provider value={{ user, login, logout, isInitialized }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
