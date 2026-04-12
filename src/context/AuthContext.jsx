import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { clearCache, clearAccessToken, getAccessToken, setAccessToken } from "../api/client";
import { modulosApi } from "../api/modulos";
import { useToast } from "../hooks/useToast";
import { decodeJwt, isTokenExpired } from "../utils/jwtHelpers";
import { normalizeUserModules } from "../constants/routePermissions";
import { AuthContext } from "./authContextStore";

async function fetchModulesForAdmin(username) {
  try {
    const response = await modulosApi.getByUser(username);
    const rawModules = Array.isArray(response?.data) ? response.data : [];
    return normalizeUserModules(rawModules);
  } catch {
    // Bloquear acceso a modulos restringidos si no se puede confirmar permisos.
    return [];
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const navigate = useNavigate();
  const { error } = useToast();
  const expiryTimerRef = useRef(null);

  const scheduleAutoLogout = useCallback((claims) => {
    if (expiryTimerRef.current) clearTimeout(expiryTimerRef.current);
    const msUntilExpiry = claims.exp * 1000 - Date.now();
    if (msUntilExpiry <= 0) return;
    expiryTimerRef.current = setTimeout(() => {
      clearAccessToken();
      clearCache();
      setUser(null);
      error("Tu sesión ha expirado. Inicia sesión de nuevo.", { duration: 5000 });
      navigate("/login", { replace: true, state: { reason: "session_expired" } });
    }, msUntilExpiry);
  }, [error, navigate]);

  // Inicializar usuario desde el token persistido en localStorage
  useEffect(() => {
    const initializeUser = async () => {
      const token = getAccessToken();
      if (token && !isTokenExpired(token)) {
        try {
          const claims = decodeJwt(token);

          // Validar que el rol sea permitido
          if (claims.role !== "ADMIN" && claims.role !== "SUPER_ADMIN") {
            clearAccessToken();
            setIsInitialized(true);
            return;
          }

          // Cargar módulos para ADMIN; SUPER_ADMIN obtiene null (acceso total)
          let modules = null;
          if (claims.role === "ADMIN") {
            modules = await fetchModulesForAdmin(claims.sub);
          }

          const userData = {
            username: claims.sub,
            userId: claims.userId,
            role: claims.role,
            modules,
          };
          setUser(userData);
          scheduleAutoLogout(claims);
        } catch {
          clearAccessToken();
        }
      } else {
        clearAccessToken();
      }
      setIsInitialized(true);
    };

    initializeUser();
  }, [scheduleAutoLogout]);

  const clearSession = useCallback(() => {
    if (expiryTimerRef.current) clearTimeout(expiryTimerRef.current);
    setUser(null);
    clearAccessToken();
    clearCache();
  }, []);

  // Escucha respuestas 401 del interceptor HTTP y limpia la sesión.
  useEffect(() => {
    const handleUnauthorized = (event) => {
      const reason = event.detail?.reason || "session_expired";
      const backendMessage = event.detail?.message || "Tu sesión ha expirado. Por favor, inicia sesión de nuevo.";
      clearSession();
      error(backendMessage, {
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

    // Validar rol ANTES de guardar el token
    const claims = decodeJwt(token);
    if (claims.role !== "ADMIN" && claims.role !== "SUPER_ADMIN") {
      throw new Error("Acceso denegado. Esta plataforma es solo para administradores.");
    }

    // Ahora sí guardamos el token
    setAccessToken(token);

    // Cargar módulos permitidos para ADMIN; SUPER_ADMIN obtiene null (acceso total)
    let modules = null;
    if (claims.role === "ADMIN") {
      modules = await fetchModulesForAdmin(claims.sub);
    }

    const userData = {
      username: claims.sub,
      userId: claims.userId,
      role: claims.role,
      modules,
    };
    setUser(userData);
    scheduleAutoLogout(claims);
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

