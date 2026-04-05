const BASE_URL = import.meta.env.VITE_API_URL

async function request(path, options = {}) {
  const token = localStorage.getItem('fmc_token')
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
    // Solo cerrar sesión en 401 (token inválido/expirado).
    // 403 significa autenticado pero sin permiso → no debe causar logout.
    if (response.status === 401) {
      const isAuthEndpoint = path.startsWith('/auth')
      if (!isAuthEndpoint) {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'))
      }
    }
    throw new Error(json?.message || `Error ${response.status} en la solicitud`)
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
