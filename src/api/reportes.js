import { api } from './client'

export const reportesApi = {
  getAll:   ()             => api.get('/reports'),
  getById:  (id)           => api.get(`/reports/${id}`),
  assign:   (reportId, squadId) =>
    api.post('/assignments', { reportId, squadId }),
}
