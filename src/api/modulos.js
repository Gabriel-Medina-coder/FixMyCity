import { api } from './client'

export const modulosApi = {
  getAll:       ()     => api.get('/modules'),
  getByUser:    (userId) => api.get(`/modules/user/${userId}`),
}
