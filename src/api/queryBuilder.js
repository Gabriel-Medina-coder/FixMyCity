/**
 * Construye query string a partir de parámetros, útil para endpoints paginados.
 * Ejemplo: buildQueryString({ page: 0, size: 20, sort: 'createdAt,desc' })
 * => '?page=0&size=20&sort=createdAt,desc'
 */
export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    searchParams.append(key, String(value))
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

