import { api } from './client'

export const modulosApi = {
  getAll:       ()     => api.get('/modules'),
  getByUser:    (username) => api.get(`/modules/user/${username}`),
}
