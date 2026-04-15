const NETWORK_ERROR_PATTERNS = [
  "failed to fetch",
  "networkerror",
  "network request failed",
  "load failed",
];

function isNetworkError(error) {
  const message = String(error?.message || "").toLowerCase();
  return (
    error?.name === "TypeError" ||
    NETWORK_ERROR_PATTERNS.some((pattern) => message.includes(pattern))
  );
}

export function isValidationError(error) {
  const status = error?.status ?? error?.response?.status;
  return status === 400 || status === 409 || status === 422;
}

export function formatApiError(error, options = {}) {
  const {
    action = "completar la solicitud",
    fallback = `No se pudo ${action}. Intenta de nuevo.`,
  } = options;

  if (!error) return fallback;

  if (isNetworkError(error)) {
    return "No se pudo conectar con el servidor. Revisa tu conexion e intenta de nuevo.";
  }

  const status = error?.status ?? error?.response?.status;
  const backendMessage = typeof error?.message === "string" ? error.message.trim() : "";

  if (status === 401) {
    return backendMessage || "Tu sesion no es valida o ya expiro. Inicia sesion nuevamente.";
  }

  if (status === 403) {
    return backendMessage || "No tienes permisos para realizar esta accion.";
  }

  if (status === 404) {
    return backendMessage || "No se encontro la informacion solicitada.";
  }

  if (isValidationError(error)) {
    return backendMessage || `Revisa los datos para ${action}.`;
  }

  if (typeof status === "number" && status >= 500) {
    return "Ocurrio un error interno del servidor. Intenta nuevamente en unos minutos.";
  }

  return backendMessage || fallback;
}

