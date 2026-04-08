const BASE_URL = import.meta.env.VITE_API_URL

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
// ──────────────────────────────────────────────────────────────────────────────

async function request(path, options = {}) {
  const method = (options.method ?? 'GET').toUpperCase()
  const token = localStorage.getItem('fmc_token')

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
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      }
    }
    throw new Error(json?.message || `Error ${response.status} en la solicitud`)
  }

  // Guardar en caché solo respuestas GET exitosas
  if (method === 'GET') {
    setCached(path, json)
  } else {
    // Cualquier mutación invalida todo el caché
    clearCache()
  }

  return json
}

export const api = {
  get:    (path)        => request(path, { method: 'GET' }),
  post:   (path, body)  => request(path, { method: 'POST',  body: JSON.stringify(body) }),
  put:    (path, body)  => request(path, { method: 'PUT',   body: JSON.stringify(body) }),
  patch:  (path, body)  => request(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: (path)        => request(path, { method: 'DELETE' }),
}

// ─── Keep-alive ───────────────────────────────────────────────────────────────
// Hace un ping silencioso al backend para que Railway no esté dormido
// cuando el usuario empiece a interactuar.
export function pingBackend() {
  const token = localStorage.getItem('fmc_token')
  if (!token) return
  fetch(`${BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => { /* silencioso — solo es un calentamiento */ })
}
