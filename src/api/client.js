import { isTokenExpired } from '../utils/jwtHelpers'

const BASE_URL = import.meta.env.VITE_API_URL
const TOKEN_STORAGE_KEY = 'fmc_token'

// ─── Caché en memoria para GET ────────────────────────────────────────────────
// Los datos se guardan solo mientras la pestaña está abierta.
// Se borran automáticamente al mutar datos (POST/PUT/PATCH/DELETE).
const CACHE_TTL = 60_000 // 60 segundos
const cache = new Map()
let authEventDispatched = false

function dispatchUnauthorized(detail) {
  if (authEventDispatched) return
  authEventDispatched = true
  window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail }))
}

function shouldTreat403AsAuthError(token, json) {
  if (!token) return false
  if (isTokenExpired(token)) return true

  const code = String(json?.errorCode ?? json?.code ?? '').toLowerCase()
  const message = String(json?.message ?? '').toLowerCase()

  const authCodePatterns = ['token', 'jwt', 'session', 'sesion', 'unauthorized', 'auth']
  const authMessagePatterns = ['token', 'jwt', 'session', 'sesion', 'expir', 'caduc', 'unauthorized', 'forbidden']

  return (
    authCodePatterns.some((pattern) => code.includes(pattern)) &&
    authMessagePatterns.some((pattern) => message.includes(pattern))
  )
}

function getCached(path) {
  const entry = cache.get(path)
  if (!entry) return null
  if (Date.now() - entry.ts > CACHE_TTL) { cache.delete(path); return null }
  return entry.data
}

function setCached(path, data) {
  cache.set(path, { data, ts: Date.now() })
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
// ──────────────────────────────────────────────────────────────────────────────

async function request(path, options = {}) {
  const method = (options.method ?? 'GET').toUpperCase()
  const token = getAccessToken()

  const isAuthEndpoint = path.startsWith('/auth')

  // Evita solicitar al backend con un token ya expirado.
  if (!isAuthEndpoint && token && isTokenExpired(token)) {
    clearAccessToken()
    clearCache()
    dispatchUnauthorized({ reason: 'session_expired', status: 401 })
    const expiredError = new Error('Tu sesion ha expirado. Inicia sesion de nuevo.')
    expiredError.code = 'TOKEN_EXPIRED'
    expiredError.status = 401
    throw expiredError
  }

  // Devolver desde caché si es GET y hay entrada válida
  if (method === 'GET') {
    const cached = getCached(path)
    if (cached !== null) return cached
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  const contentType = response.headers.get('content-type')
  const hasBody = contentType && contentType.includes('application/json')

  const json = hasBody ? await response.json() : null

  if (!response.ok) {
    if (!isAuthEndpoint && (response.status === 401 || (response.status === 403 && shouldTreat403AsAuthError(token, json)))) {
      clearAccessToken()
      clearCache()
      dispatchUnauthorized({ reason: 'session_expired', status: response.status })
    }
    const error = new Error(json?.message || `Error ${response.status} en la solicitud`)
    error.code = json?.errorCode || json?.code || `HTTP_${response.status}`
    error.status = response.status
    throw error
  }

  // Guardar en caché solo respuestas GET exitosas
  const payload = {
    data: json?.data ?? json,
    message: json?.message,
    status: json?.status ?? response.status,
  }

  if (method === 'GET') {
    setCached(path, payload)
  } else {
    // Cualquier mutación invalida todo el caché
    clearCache()
  }

  return payload
}

export const api = {
  get:    (path)        => request(path, { method: 'GET' }),
  post:   (path, body)  => request(path, { method: 'POST',  body: JSON.stringify(body) }),
  put:    (path, body)  => request(path, { method: 'PUT',   body: JSON.stringify(body) }),
  patch:  (path, body)  => request(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: (path)        => request(path, { method: 'DELETE' }),
}


