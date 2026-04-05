import { api } from './client'

export const aplicacionesApi = {
  approve: (id) => api.patch(`/applications/${id}/approve`),
  reject:  (id) => api.patch(`/applications/${id}/reject`),
}
