import { getTodayInLima, isPastTimeSlotInLima } from './limaTime'

/**
 * Valida la selección del Paso 1 del wizard (fecha, turno y fechas bloqueadas en hora de Lima).
 * Fuente única usada por DateSelector y useBookingWizard.
 */
export function validateStep1Slot({
  date,
  time,
  blockedDates = [],
  now = new Date(),
} = {}) {
  const todayLima = getTodayInLima(now)
  const blockedList = Array.isArray(blockedDates) ? blockedDates : []
  const isMissing = !date || !time
  const isPastDate = Boolean(date && date < todayLima)
  const isPastTime = Boolean(date && time && isPastTimeSlotInLima(date, time, now))
  const isBlockedDate = Boolean(date && blockedList.includes(date))

  if (isMissing) {
    return {
      isValid: false,
      reason: 'missing',
      error: 'Por favor selecciona una fecha y una hora antes de continuar.',
      isPastDate,
      isPastTime,
      isBlockedDate,
    }
  }

  if (isPastDate) {
    return {
      isValid: false,
      reason: 'past_date',
      error:
        'No se pueden realizar reservas en fechas pasadas. Selecciona hoy o una fecha posterior.',
      isPastDate,
      isPastTime,
      isBlockedDate,
    }
  }

  if (isPastTime) {
    return {
      isValid: false,
      reason: 'past_time',
      error: 'El horario seleccionado ya pasó para el día de hoy. Elige un turno disponible.',
      isPastDate,
      isPastTime,
      isBlockedDate,
    }
  }

  if (isBlockedDate) {
    return {
      isValid: false,
      reason: 'blocked_date',
      error: `La fecha ${date} está cerrada. Elige otra fecha disponible.`,
      isPastDate,
      isPastTime,
      isBlockedDate,
    }
  }

  return {
    isValid: true,
    reason: null,
    error: '',
    isPastDate: false,
    isPastTime: false,
    isBlockedDate: false,
  }
}
