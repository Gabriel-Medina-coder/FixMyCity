import { api } from './client'

export const cuadrillasApi = {
  getAll:                 ()                        => api.get('/squads'),
  getVolunteers:          ()                        => api.get('/users/volunteers'),
  getAvailableVolunteers: (squadId)                 => api.get(`/squads/${squadId}/available-volunteers`),
  create:                 (municipality, description, usernames) =>
    api.post('/squads', { municipality, description, usernames }),
  addMember:              (squadId, username)       => api.post(`/squads/${squadId}/members`, { username }),
  removeMember:           (squadId, userId)         => api.delete(`/squads/${squadId}/members/${userId}`),
}
