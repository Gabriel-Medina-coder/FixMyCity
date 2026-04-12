
import { api } from './client'
import { buildQueryString } from './queryBuilder'

export const cuadrillasApi = {
  getAll:                 (params = {})             => api.get(`/squads${buildQueryString(params)}`),
  getVolunteers:          ()                        => api.get('/users/volunteers?size=200'),
  getAvailableVolunteers:             (squadId)                       => api.get(`/squads/${squadId}/available-volunteers`),
  getAvailableVolunteersByMunicipality: (municipality)                 => api.get(`/squads/available-volunteers/${encodeURIComponent(municipality)}`),
  create:                 (municipality, description, usernames, initialLeaderUsername) =>
    api.post('/squads', { municipality, description, usernames, initialLeaderUsername }),
  getRemovableMembers:    (squadId)                 => api.get(`/squads/${squadId}/removable-members`),
  addMember:              (squadId, username)        => api.post(`/squads/${squadId}/members`, { username }),
  removeMember:           (squadId, userId)          => api.delete(`/squads/${squadId}/members/${userId}`),
  changeLeader:           (squadId, username)        => api.put(`/squads/${squadId}/leader`, { newLeaderUsername: username }),
  disable:                (squadId)                 => api.patch(`/squads/${squadId}/disable`),
  enable:                 (squadId)                 => api.patch(`/squads/${squadId}/enable`),
  deleteSquad:            (squadId)                  => api.delete(`/squads/${squadId}`),
}
