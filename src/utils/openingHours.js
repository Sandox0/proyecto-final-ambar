/**
 * Reglas del horario de apertura y cierre del local.
 * Los turnos de reserva deben quedar dentro de la ventana [apertura, cierre].
 */

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function isValidTime(value) {
  return TIME_RE.test(String(value || '').trim())
}

export function timeToMinutes(value) {
  const [h, m] = String(value).split(':').map(Number)
  return h * 60 + m
}

export function isSlotWithinHours(slot, openingTime, closingTime) {
  if (!isValidTime(slot) || !isValidTime(openingTime) || !isValidTime(closingTime)) return false
  const t = timeToMinutes(slot)
  return t >= timeToMinutes(openingTime) && t <= timeToMinutes(closingTime)
}

/**
 * Valida un nuevo horario de apertura y cierre contra los turnos existentes.
 * Devuelve { valid: true } o { valid: false, message }.
 */
export function validateOpeningHours(openingTime, closingTime, timeSlots = []) {
  if (!isValidTime(openingTime) || !isValidTime(closingTime)) {
    return { valid: false, message: 'Ingresa la hora de apertura y de cierre en formato HH:MM.' }
  }
  if (timeToMinutes(closingTime) <= timeToMinutes(openingTime)) {
    return { valid: false, message: 'La hora de cierre debe ser posterior a la hora de apertura.' }
  }
  const outside = timeSlots.filter((slot) => !isSlotWithinHours(slot, openingTime, closingTime))
  if (outside.length > 0) {
    return {
      valid: false,
      message: `Hay turnos fuera de ese horario (${outside.join(', ')}). Quítalos primero o amplía el horario.`,
    }
  }
  return { valid: true }
}
