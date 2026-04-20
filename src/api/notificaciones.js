import { api } from './client'
import { buildQueryString } from './queryBuilder'

export const notificacionesApi = {
  getAll:      (params = {})   => api.get(`/notifications${buildQueryString(params)}`),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead:  (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: ()   => api.patch('/notifications/read-all'),
}
