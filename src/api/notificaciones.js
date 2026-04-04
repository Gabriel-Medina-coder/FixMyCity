import { api } from './client'

export const notificacionesApi = {
  getAll:      ()   => api.get('/notifications'),
  markAsRead:  (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: ()   => api.patch('/notifications/read-all'),
}
