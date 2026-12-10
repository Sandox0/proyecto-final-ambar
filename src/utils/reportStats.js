/**
 * Funciones puras para el módulo de Reportes del administrador.
 * Todas las fechas son strings 'YYYY-MM-DD' (zona horaria de Lima ya resuelta por el llamador).
 */

export const PERIOD_PRESETS = [
  { id: 'today', label: 'Hoy' },
  { id: '7d', label: 'Últimos 7 días' },
  { id: '30d', label: 'Últimos 30 días' },
  { id: 'month', label: 'Este mes' },
  { id: 'all', label: 'Todo el historial' },
  { id: 'custom', label: 'Personalizado' },
]

const WEEKDAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function parseUtc(dateStr) {
  const [y, m, d] = String(dateStr).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function formatUtc(date) {
  return date.toISOString().slice(0, 10)
}

/** Suma (o resta) días a una fecha 'YYYY-MM-DD'. */
export function addDays(dateStr, days) {
  const date = parseUtc(dateStr)
  date.setUTCDate(date.getUTCDate() + Number(days))
  return formatUtc(date)
}

/**
 * Devuelve el rango { from, to } (inclusivo) para un preset.
 * Para 'all' devuelve { from: null, to: null } (sin límites).
 * Para 'custom' usa los valores recibidos; si son inválidos devuelve { error }.
 */
export function getPeriodRange(preset, today, custom = {}) {
  switch (preset) {
    case 'today':
      return { from: today, to: today }
    case '7d':
      return { from: addDays(today, -6), to: today }
    case '30d':
      return { from: addDays(today, -29), to: today }
    case 'month':
      return { from: `${today.slice(0, 7)}-01`, to: today }
    case 'all':
      return { from: null, to: null }
    case 'custom': {
      const { from, to } = custom
      if (!DATE_RE.test(from || '') || !DATE_RE.test(to || '')) {
        return { from: null, to: null, error: 'Selecciona la fecha de inicio y la fecha de fin.' }
      }
      if (from > to) {
        return { from, to, error: 'La fecha de inicio no puede ser posterior a la fecha de fin.' }
      }
      return { from, to }
    }
    default:
      return { from: null, to: null }
  }
}

/** Filtra reservas por rango inclusivo de fecha de la reserva. */
export function filterByPeriod(reservations = [], from, to) {
  return reservations.filter((r) => {
    if (!r.date) return false
    if (from && r.date < from) return false
    if (to && r.date > to) return false
    return true
  })
}

function bump(map, key, guests) {
  const current = map.get(key) || { label: key, count: 0, guests: 0 }
  current.count += 1
  current.guests += guests
  map.set(key, current)
}

function toSortedList(map, compare) {
  return [...map.values()].sort(compare)
}

const round1 = (n) => Math.round(n * 10) / 10

/**
 * Calcula el resumen estadístico de una lista de reservas ya filtrada por período.
 * Las reservas canceladas cuentan en el total y en la tasa de cancelación,
 * pero no suman comensales, ingresos ni ocupación de zonas/turnos.
 */
export function computeReport(reservations = []) {
  const list = Array.isArray(reservations) ? reservations : []
  const total = list.length
  const confirmed = list.filter((r) => r.status === 'confirmed').length
  const pending = list.filter((r) => r.status === 'pending').length
  const cancelled = list.filter((r) => r.status === 'cancelled').length
  const active = list.filter((r) => r.status !== 'cancelled')

  const totalGuests = active.reduce((acc, r) => acc + Number(r.guests || 0), 0)
  const revenuePaid = active.reduce((acc, r) => acc + Number(r.amountPaid || 0), 0)
  const revenuePending = active.reduce((acc, r) => acc + Number(r.amountPending || 0), 0)

  const zones = new Map()
  const slots = new Map()
  const weekdays = new Map()
  const dishes = new Map()

  active.forEach((r) => {
    const guests = Number(r.guests || 0)
    bump(zones, r.zone || r.tableLocation || 'Sin zona', guests)
    bump(slots, r.time || 'Sin hora', guests)
    if (DATE_RE.test(r.date || '')) {
      bump(weekdays, WEEKDAYS[parseUtc(r.date).getUTCDay()], guests)
    }
    ;(Array.isArray(r.items) ? r.items : []).forEach((item) => {
      const qty = Number(item.quantity || 1)
      const current = dishes.get(item.name) || { label: item.name, count: 0, guests: 0 }
      current.count += qty
      dishes.set(item.name, current)
    })
  })

  return {
    total,
    confirmed,
    pending,
    cancelled,
    activeCount: active.length,
    confirmationRate: total > 0 ? Math.round((confirmed / total) * 100) : 0,
    cancellationRate: total > 0 ? Math.round((cancelled / total) * 100) : 0,
    totalGuests,
    averageGuests: active.length > 0 ? round1(totalGuests / active.length) : 0,
    revenuePaid: Math.round(revenuePaid * 100) / 100,
    revenuePending: Math.round(revenuePending * 100) / 100,
    byZone: toSortedList(zones, (a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    bySlot: toSortedList(slots, (a, b) => a.label.localeCompare(b.label)),
    byWeekday: WEEKDAYS.filter((name) => weekdays.has(name)).map((name) => weekdays.get(name)),
    topDishes: toSortedList(dishes, (a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 5),
  }
}
