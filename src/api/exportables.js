import { api } from './client'

const toISO = (dateStr, endOfDay = false) =>
  `${dateStr}T${endOfDay ? '23:59:59' : '00:00:00'}`

export const exportablesApi = {
  getSummaryStats: (municipality, startDate, endDate) =>
    api.get(
      `/exportables/stats/summary?municipality=${encodeURIComponent(municipality)}&startDate=${toISO(startDate)}&endDate=${toISO(endDate, true)}`
    ),

  getSquadStats: (municipality, startDate, endDate) =>
    api.get(
      `/exportables/stats/squads?municipality=${encodeURIComponent(municipality)}&startDate=${toISO(startDate)}&endDate=${toISO(endDate, true)}`
    ),

  getReports: (municipality, startDate, endDate) =>
    api.get(
      `/exportables/reports?municipality=${encodeURIComponent(municipality)}&startDate=${toISO(startDate)}&endDate=${toISO(endDate, true)}`
    ),
}
