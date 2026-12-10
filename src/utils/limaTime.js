export const LIMA_TIMEZONE = 'America/Lima'

export function getTodayInLima(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: LIMA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function getCurrentTimeMinutesInLima(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: LIMA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return Number(values.hour) * 60 + Number(values.minute)
}

export function isPastTimeSlotInLima(dateStr, timeSlot, now = new Date()) {
  if (!dateStr || !timeSlot) return false
  const todayLima = getTodayInLima(now)
  if (dateStr < todayLima) return true
  if (dateStr > todayLima) return false

  const [hoursStr, minutesStr] = String(timeSlot).split(':')
  const slotHours = Number(hoursStr)
  const slotMinutes = Number(minutesStr)
  if (!Number.isFinite(slotHours) || !Number.isFinite(slotMinutes)) return false

  return slotHours * 60 + slotMinutes <= getCurrentTimeMinutesInLima(now)
}
