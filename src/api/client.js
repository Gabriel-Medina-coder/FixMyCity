import { isTokenExpired } from '../utils/jwtHelpers'

const BASE_URL = import.meta.env.VITE_API_URL
const TOKEN_STORAGE_KEY = 'fmc_token'

// ─── Caché en memoria para GET ────────────────────────────────────────────────
// TTL diferenciado por tipo de recurso.
// 0 = sin caché (siempre va al backend).
const CACHE_TTLS = {
  '/notifications': 0,       // siempre fresco
  '/reports':       20_000,  // 20 s
  '/users':         30_000,  // 30 s
  '/squads':        60_000,  // 60 s
}
const DEFAULT_TTL = 60_000

const cache = new Map()
let authEventDispatched = false

function getCacheTTL(path) {
  for (const [prefix, ttl] of Object.entries(CACHE_TTLS)) {
    if (path.startsWith(prefix)) return ttl
  }
  return DEFAULT_TTL
}

function getCached(path) {
  const ttl = getCacheTTL(path)
  if (ttl === 0) return null
  const entry = cache.get(path)
  if (!entry) return null
  if (Date.now() - entry.ts > ttl) { cache.delete(path); return null }
  return entry.data
}

function setCached(path, data) {
  if (getCacheTTL(path) === 0) return
  cache.set(path, { data, ts: Date.now() })
}

// Invalida solo las entradas que empiecen por el prefijo dado.
// Ej: clearCacheByPrefix('/squads') borra /squads, /squads/1, /squads/1/members…
function clearCacheByPrefix(prefix) {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key)
  }
}

// Extrae el primer segmento de la ruta: /squads/1/members → /squads
function getInvalidationPrefix(path) {
  const match = path.match(/^(\/[^/?]+)/)
  return match ? match[1] : null
}

export function clearCache() {
  cache.clear()
}

export function getAccessToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setAccessToken(token) {
  if (!token) return
  const previousToken = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (previousToken !== token) {
    clearCache()
  }
  authEventDispatched = false
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAccessToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  clearCache()
}

function dispatchUnauthorized(detail) {
  if (authEventDispatched) return
  authEventDispatched = true
  window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail }))
}

// ──────────────────────────────────────────────────────────────────────────────

async function request(path, options = {}) {
  const { noCache, ...fetchOptions } = options
  const method = (fetchOptions.method ?? 'GET').toUpperCase()
  const token = getAccessToken()

  const isAuthEndpoint = path.startsWith('/auth')

  if (!isAuthEndpoint && token && isTokenExpired(token)) {
    clearAccessToken()
    clearCache()
    dispatchUnauthorized({
      reason: 'session_expired',
      status: 401,
      code: 'TOKEN_EXPIRED',
      message: 'Token expirado',
    })
    const expiredError = new Error('Tu sesion ha expirado. Inicia sesion de nuevo.')
    expiredError.code = 'TOKEN_EXPIRED'
    expiredError.status = 401
    throw expiredError
  }

  // Devolver desde caché si es GET, no se fuerza refresco y hay entrada válida
  if (method === 'GET' && !noCache) {
    const cached = getCached(path)
    if (cached !== null) return cached
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...fetchOptions.headers,
    },
    ...fetchOptions,
  })

  const contentType = response.headers.get('content-type')
  const hasBody = contentType && contentType.includes('application/json')

  const json = hasBody ? await response.json() : null

  if (!response.ok) {
    if (!isAuthEndpoint && response.status === 401) {
      clearAccessToken()
      clearCache()
      dispatchUnauthorized({
        reason: 'session_expired',
        status: response.status,
        code: json?.code || json?.errorCode || 'TOKEN_EXPIRED',
        message: json?.message || 'Token expirado',
      })
    }
    const STATUS_MESSAGES = {
      400: "Los datos enviados no son válidos.",
      401: "No autorizado. Verifica tus credenciales.",
      403: "No tienes permisos para realizar esta acción.",
      404: "No se encontró la información solicitada.",
      409: "Conflicto con el estado actual del recurso.",
      500: "Error interno del servidor. Intenta de nuevo.",
    }
    const error = new Error(json?.message || STATUS_MESSAGES[response.status] || `Error ${response.status} en la solicitud`)
    error.code = json?.errorCode || json?.code || `HTTP_${response.status}`
    error.status = response.status
    throw error
  }

  const payload = {
    data: json?.data ?? json,
    message: json?.message,
    status: json?.status ?? response.status,
  }

  if (method === 'GET') {
    setCached(path, payload)
  } else {
    // Mutación: invalida solo el recurso afectado, no todo el caché
    const prefix = getInvalidationPrefix(path)
    if (prefix) clearCacheByPrefix(prefix)
    else clearCache()
  }

  return payload
}

export const api = {
  get:    (path, options = {}) => request(path, { method: 'GET',    ...options }),
  post:   (path, body)         => request(path, { method: 'POST',   body: JSON.stringify(body) }),
  put:    (path, body)         => request(path, { method: 'PUT',    body: JSON.stringify(body) }),
  patch:  (path, body)         => request(path, { method: 'PATCH',  body: body ? JSON.stringify(body) : undefined }),
  delete: (path)               => request(path, { method: 'DELETE' }),
}
