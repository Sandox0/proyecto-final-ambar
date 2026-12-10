import { getRequiredTableCapacity, getOccupiedTableIdsForSlot } from './tables'
import { isPastTimeSlotInLima } from './limaTime'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function fail(message) {
  return { valid: false, message }
}

/**
 * Valida los cambios que el administrador hace sobre una reserva existente.
 * Funciona igual para reservas locales y de la API (la API vuelve a validar en el servidor).
 *
 * Reglas:
 * - Fecha válida, comensales entre 1 y el máximo configurado, notas de hasta 500 caracteres.
 * - Si cambia la fecha u hora: el turno debe existir en los horarios configurados,
 *   no puede estar en el pasado y la fecha no puede estar bloqueada.
 * - Si la reserva queda activa (no cancelada) y cambia fecha, hora, comensales, mesa
 *   o se reactiva: la mesa debe estar activa, tener la capacidad exacta del tramo
 *   y estar libre en ese turno (ignorando la propia reserva).
 */
export function validateReservationEdit({
  original,
  changes = {},
  settings,
  activeTables = [],
  reservations = [],
  now = new Date(),
}) {
  const next = {
    date: changes.date ?? original.date,
    time: changes.time ?? original.time,
    guests: Number(changes.guests ?? original.guests),
    tableId: changes.tableId ?? original.tableId,
    notes: String(changes.notes ?? original.notes ?? original.notas ?? '').trim(),
    status: changes.status ?? original.status,
  }

  if (!DATE_RE.test(next.date || '')) return fail('Selecciona una fecha válida.')

  const maxGuests = Number(settings?.maxGuestsPerReservation || 6)
  if (!Number.isInteger(next.guests) || next.guests < 1 || next.guests > maxGuests) {
    return fail(`Los comensales deben estar entre 1 y ${maxGuests}.`)
  }

  if (next.notes.length > 500) return fail('Las notas no pueden superar los 500 caracteres.')

  const slotChanged = next.date !== original.date || next.time !== original.time
  if (slotChanged) {
    if (!(settings?.timeSlots || []).includes(next.time)) {
      return fail('Selecciona un turno de la lista de horarios de atención.')
    }
    if (isPastTimeSlotInLima(next.date, next.time, now)) {
      return fail('La nueva fecha y hora ya pasaron. Elige un turno posterior.')
    }
    if (next.date !== original.date && (settings?.blockedDates || []).includes(next.date)) {
      return fail(`La fecha ${next.date} está cerrada para reservas.`)
    }
  }

  const reactivated = original.status === 'cancelled' && next.status !== 'cancelled'
  const guestsChanged = next.guests !== Number(original.guests)
  const tableChanged = next.tableId !== original.tableId
  const needsTableCheck =
    next.status !== 'cancelled' && (slotChanged || guestsChanged || tableChanged || reactivated)

  let table = activeTables.find((t) => t.id === next.tableId) || null

  if (needsTableCheck) {
    if (!table) return fail('La mesa seleccionada no existe o no está activa.')

    const requiredCapacity = getRequiredTableCapacity(next.guests)
    if (table.capacity !== requiredCapacity) {
      return fail(
        `${table.name} es para ${table.capacity} personas y no corresponde a ${next.guests} comensales. Elige otra mesa.`
      )
    }

    const others = reservations.filter((r) => r.id !== original.id)
    const occupied = getOccupiedTableIdsForSlot(others, next.date, next.time)
    if (occupied.includes(table.id)) {
      return fail(`${table.name} ya está ocupada el ${next.date} a las ${next.time} hrs.`)
    }
  }

  return { valid: true, next, table }
}

/** Texto legible con las diferencias entre la reserva original y la editada (para el historial). */
export function describeReservationChanges(original, next) {
  const diffs = []
  if (original.date !== next.date) diffs.push(`Fecha: ${original.date} → ${next.date}`)
  if (original.time !== next.time) diffs.push(`Hora: ${original.time} → ${next.time}`)
  if (Number(original.guests) !== Number(next.guests)) {
    diffs.push(`Comensales: ${original.guests} → ${next.guests}`)
  }
  if (next.table && original.tableId !== next.table.id) {
    diffs.push(`Mesa: ${original.tableName || original.tableId} → ${next.table.name}`)
  }
  const prevNotes = String(original.notes ?? original.notas ?? '').trim()
  if (prevNotes !== next.notes) diffs.push('Notas modificadas')
  if (original.status !== next.status) diffs.push(`Estado: ${original.status} → ${next.status}`)
  return diffs.length > 0 ? diffs.join(' | ') : 'Sin cambios'
}
