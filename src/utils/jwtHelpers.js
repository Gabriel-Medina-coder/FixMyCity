/**
 * Funciones auxiliares para manejo de JWT.
 * Separadas del contexto React para evitar conflictos con react-refresh.
 */

export function decodeJwt(token) {
  const payload = token.split(".")[1];
  const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(base64));
}

export function isTokenExpired(token) {
  if (!token) return true;
  try {
    const claims = decodeJwt(token);
    const expirationTime = claims.exp * 1000; // convert to milliseconds
    return Date.now() >= expirationTime;
  } catch {
    return true;
  }
}

