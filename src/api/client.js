const BASE_URL = import.meta.env.VITE_API_URL
const TOKEN_STORAGE_KEY = 'fmc_token'

// ─── Caché en memoria para GET ────────────────────────────────────────────────
// Los datos se guardan solo mientras la pestaña está abierta.
// Se borran automáticamente al mutar datos (POST/PUT/PATCH/DELETE).
const CACHE_TTL = 60_000 // 60 segundos
const cache = new Map()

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
    if (response.status === 401) {
      const isAuthEndpoint = path.startsWith('/auth')
      if (!isAuthEndpoint) {
        clearAccessToken()
        clearCache()
        // Enviar evento con detalles
        window.dispatchEvent(new CustomEvent('auth:unauthorized', {
          detail: { reason: 'session_expired', status: 401 }
        }))
      }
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


