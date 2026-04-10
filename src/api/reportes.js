import { api } from './client'

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    searchParams.append(key, String(value))
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

export const reportesApi = {
  getAll:   (params = {})  => api.get(`/reports${buildQueryString(params)}`),
  getById:  (id)           => api.get(`/reports/${id}`),
  assign:   (reportId, squadId) =>
    api.post('/assignments', { reportId, squadId }),
}
