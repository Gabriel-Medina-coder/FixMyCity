import { api } from './client'
import { buildQueryString } from './queryBuilder'

export const usuariosApi = {
  getAll:             (params = {})    => api.get(`/users${buildQueryString(params)}`),
  getById:            (id)             => api.get(`/users/by-id/${id}`),
  registerAdmin:      (data)           => api.post('/users', data),
  updatePermissions:  (userId, moduleIds) =>
    api.put(`/users/permissions/${userId}`, { moduleIds }),
  disable:            (id)             => api.patch(`/users/${id}`),
  enable:             (id)             => api.patch(`/users/${id}/enable`),
}
