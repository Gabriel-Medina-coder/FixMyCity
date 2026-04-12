import { api } from './client'
import { buildQueryString } from './queryBuilder'

export const reportesApi = {
  getAll:             (params = {})          => api.get(`/reports${buildQueryString(params)}`),
  getById:            (id)                   => api.get(`/reports/${id}`),
  assign:             (reportId, squadId)    => api.post('/assignments', { reportId, squadId }),
  getBySquad:         (squadId, params = {}) => api.get(`/reports/squad/${squadId}${buildQueryString(params)}`),
  deleteReport:       (id)                   => api.delete(`/reports/${id}`),
}
