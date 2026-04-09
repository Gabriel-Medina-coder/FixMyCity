
import { api } from './client'

export const cuadrillasApi = {
  getAll:                 ()                        => api.get('/squads'),
  getVolunteers:          ()                        => api.get('/users/volunteers'),
  getAvailableVolunteers: (squadId)                 => api.get(`/squads/${squadId}/available-volunteers`),
  create:                 (municipality, description, usernames, initialLeaderUsername) =>
    api.post('/squads', { municipality, description, usernames, initialLeaderUsername }),
  getRemovableMembers:    (squadId)                 => api.get(`/squads/${squadId}/removable-members`),
  addMember:              (squadId, username)        => api.post(`/squads/${squadId}/members`, { username }),
  removeMember:           (squadId, userId)          => api.delete(`/squads/${squadId}/members/${userId}`),
  changeLeader:           (squadId, username)        => api.put(`/squads/${squadId}/leader`, { newLeaderUsername: username }),
  deleteSquad:            (squadId)                  => api.delete(`/squads/${squadId}`),
}
