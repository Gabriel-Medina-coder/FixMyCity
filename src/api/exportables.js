import { api } from './client'

const hoyStr = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const toISO = (dateStr, endOfDay = false) => {
  if (!endOfDay) return `${dateStr}T00:00:00`
  // Si es hoy, usar la hora actual para no superar NOW() en el backend
  if (dateStr === hoyStr()) {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    const ss = String(now.getSeconds()).padStart(2, '0')
    return `${dateStr}T${hh}:${mm}:${ss}`
  }
  return `${dateStr}T23:59:59`
}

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
