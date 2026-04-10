import { api } from './client'
import { buildQueryString } from './queryBuilder'

export const notificacionesApi = {
  getAll:      (params = {})   => api.get(`/notifications${buildQueryString(params)}`),
  markAsRead:  (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: ()   => api.patch('/notifications/read-all'),
}
