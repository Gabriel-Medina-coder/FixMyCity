import { api } from './client'

export const reportesApi = {
  getAll:   (params = {})  => api.get('/reports', { params }),
  getById:  (id)           => api.get(`/reports/${id}`),
  assign:   (reportId, squadId) =>
    api.post('/assignments', { reportId, squadId }),
}
