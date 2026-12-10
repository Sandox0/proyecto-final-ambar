import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { useChangeHistory } from './useChangeHistory'
import { calculatePayment } from '../utils/pricing'
import { isSlotWithinHours, validateOpeningHours, timeToMinutes } from '../utils/openingHours'

const SETTINGS_STORAGE_KEY = 'ambar_settings_data_v1'

const DEFAULT_RESTAURANT_SETTINGS = {
  openingTime: '13:00',
  closingTime: '22:00',
  timeSlots: [
    '13:00',
    '13:30',
    '14:00',
    '14:30',
    '19:30',
    '20:00',
    '20:30',
    '21:00',
    '21:30',
  ],
  dishAdvancePercent: 50,
  depositPerGuest: 0,
  contactEmail: 'reservas@ambar.pe',
  contactPhone: '+51 (01) 477-9000',
  address: 'Av. San Martín 380, Barranco, Lima',
  maxGuestsPerReservation: 6,
  largeGroupMessage:
    'Para grupos mayores a 6 personas o eventos cerrados, contactar directamente a reservas@ambar.pe',
  blockedDates: [],
}

function loadInitialSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      const rawMaxGuests = Number(parsed.maxGuestsPerReservation)
      const normalizedMaxGuests =
        Number.isFinite(rawMaxGuests) && rawMaxGuests >= 1
          ? Math.min(6, Math.trunc(rawMaxGuests))
          : DEFAULT_RESTAURANT_SETTINGS.maxGuestsPerReservation

      const normalized = {
        ...DEFAULT_RESTAURANT_SETTINGS,
        ...parsed,
        timeSlots: Array.isArray(parsed.timeSlots) && parsed.timeSlots.length > 0
          ? [...parsed.timeSlots].sort()
          : DEFAULT_RESTAURANT_SETTINGS.timeSlots,
        blockedDates: Array.isArray(parsed.blockedDates) ? [...parsed.blockedDates].sort() : [],
        dishAdvancePercent:
          parsed.dishAdvancePercent !== undefined
            ? Number(parsed.dishAdvancePercent)
            : DEFAULT_RESTAURANT_SETTINGS.dishAdvancePercent,
        depositPerGuest: 0,
        maxGuestsPerReservation: normalizedMaxGuests,
      }

      // Datos guardados antes de existir apertura/cierre: ampliar la ventana para incluir sus turnos
      const sortedSlots = [...normalized.timeSlots].sort()
      const firstSlot = sortedSlots[0]
      const lastSlot = sortedSlots[sortedSlots.length - 1]
      if (!parsed.openingTime && firstSlot && timeToMinutes(firstSlot) < timeToMinutes(normalized.openingTime)) {
        normalized.openingTime = firstSlot
      }
      if (!parsed.closingTime && lastSlot && timeToMinutes(lastSlot) > timeToMinutes(normalized.closingTime)) {
        normalized.closingTime = lastSlot
      }

      if (rawMaxGuests > 6 || Number(parsed.depositPerGuest) !== 0) {
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized))
        } catch {
          // Ignorar si localStorage no permite escritura
        }
      }

      return normalized
    }
  } catch {
    // Usar valores por defecto si falla localStorage
  }
  return DEFAULT_RESTAURANT_SETTINGS
}

const SettingsContext = createContext(null)

/**
 * Proveedor global de configuración del restaurante (fuente única de verdad).
 */
export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(loadInitialSettings)
  const { recordChange } = useChangeHistory()

  const persistSettings = useCallback((updated) => {
    setSettings(updated)
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated))
    } catch (err) {
      console.warn('No se pudo guardar la configuración en localStorage:', err)
    }
  }, [])

  const addTimeSlot = useCallback(
    (rawSlot) => {
      const slot = (rawSlot || '').trim()
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot)) {
        return {
          success: false,
          message: 'Ingresa un horario válido en formato HH:MM (ej. 18:30).',
        }
      }
      if (settings.timeSlots.includes(slot)) {
        return {
          success: false,
          message: `El turno ${slot} ya existe en la lista de horarios.`,
        }
      }
      if (!isSlotWithinHours(slot, settings.openingTime, settings.closingTime)) {
        return {
          success: false,
          message: `El turno ${slot} está fuera del horario de atención (${settings.openingTime} – ${settings.closingTime}). Ajusta primero la apertura o el cierre.`,
        }
      }
      const nextSlots = [...settings.timeSlots, slot].sort()
      persistSettings({ ...settings, timeSlots: nextSlots })
      recordChange({
        section: 'Ajustes',
        action: 'crear',
        item: 'Turnos de atención',
        change: `Añadido turno ${slot} hrs (${settings.timeSlots.length} → ${nextSlots.length} turnos)`,
      })
      return { success: true, message: `Turno ${slot} hrs añadido correctamente.` }
    },
    [settings, persistSettings, recordChange]
  )

  const removeTimeSlot = useCallback(
    (slot) => {
      if (settings.timeSlots.length <= 1) {
        return {
          success: false,
          message: 'Debe quedar al menos un horario de atención disponible.',
        }
      }
      const nextSlots = settings.timeSlots.filter((s) => s !== slot)
      persistSettings({ ...settings, timeSlots: nextSlots })
      recordChange({
        section: 'Ajustes',
        action: 'eliminar',
        item: 'Turnos de atención',
        change: `Eliminado turno ${slot} hrs (${settings.timeSlots.length} → ${nextSlots.length} turnos)`,
      })
      return { success: true, message: `Turno ${slot} hrs eliminado.` }
    },
    [settings, persistSettings, recordChange]
  )

  const updateOpeningHours = useCallback(
    ({ openingTime, closingTime }) => {
      const opening = (openingTime || '').trim()
      const closing = (closingTime || '').trim()
      const validation = validateOpeningHours(opening, closing, settings.timeSlots)
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      if (opening === settings.openingTime && closing === settings.closingTime) {
        return { success: true, message: 'El horario de atención ya estaba configurado así.' }
      }

      persistSettings({ ...settings, openingTime: opening, closingTime: closing })
      recordChange({
        section: 'Ajustes',
        action: 'editar',
        item: 'Horario de apertura y cierre',
        change: `Apertura: ${settings.openingTime} → ${opening} | Cierre: ${settings.closingTime} → ${closing}`,
      })
      return {
        success: true,
        message: `Horario actualizado: abre a las ${opening} hrs y cierra a las ${closing} hrs.`,
      }
    },
    [settings, persistSettings, recordChange]
  )

  const updatePaymentFormula = useCallback(
    ({ dishAdvancePercent, depositPerGuest }) => {
      const pct = Number(dishAdvancePercent)
      const dep = Number(depositPerGuest)

      if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
        return {
          success: false,
          message: 'El porcentaje a pagar ahora debe estar entre 0 y 100.',
        }
      }
      if (!Number.isFinite(dep) || dep < 0) {
        return {
          success: false,
          message: 'El monto de reserva por persona debe ser mayor o igual a 0.',
        }
      }

      persistSettings({
        ...settings,
        dishAdvancePercent: pct,
        depositPerGuest: dep,
      })
      recordChange({
        section: 'Ajustes',
        action: 'editar',
        item: 'Fórmula de pago',
        change: `Anticipo platos: ${settings.dishAdvancePercent}% → ${pct}% | Depósito/persona: S/ ${settings.depositPerGuest} → S/ ${dep}`,
      })
      return {
        success: true,
        message: 'Fórmula de pago simulado actualizada.',
      }
    },
    [settings, persistSettings, recordChange]
  )

  const updateRestaurantInfo = useCallback(
    ({ contactEmail, contactPhone, address, maxGuestsPerReservation, largeGroupMessage }) => {
      const email = (contactEmail || '').trim()
      if (!email || !/\S+@\S+\.\S+/.test(email)) {
        return {
          success: false,
          message: 'Ingresa un correo de reservas con formato válido.',
        }
      }

      const maxGuests = Number(maxGuestsPerReservation)
      if (!Number.isInteger(maxGuests) || maxGuests < 1 || maxGuests > 6) {
        return {
          success: false,
          message: 'El máximo de personas por reserva debe estar entre 1 y 6.',
        }
      }

      const nextPhone = (contactPhone || '').trim() || settings.contactPhone
      const nextAddress = (address || '').trim() || settings.address

      persistSettings({
        ...settings,
        contactEmail: email,
        contactPhone: nextPhone,
        address: nextAddress,
        maxGuestsPerReservation: maxGuests,
        largeGroupMessage:
          (largeGroupMessage || '').trim() ||
          `Para grupos mayores a ${maxGuests} personas o eventos cerrados, contactar directamente a ${email}`,
      })

      const diffs = []
      if (settings.contactEmail !== email) diffs.push(`Correo: ${settings.contactEmail} → ${email}`)
      if (settings.contactPhone !== nextPhone) diffs.push(`Teléfono: ${settings.contactPhone} → ${nextPhone}`)
      if (settings.address !== nextAddress) diffs.push(`Dirección: ${settings.address} → ${nextAddress}`)
      if (Number(settings.maxGuestsPerReservation) !== maxGuests) {
        diffs.push(`Máx. comensales: ${settings.maxGuestsPerReservation} → ${maxGuests}`)
      }

      recordChange({
        section: 'Ajustes',
        action: 'editar',
        item: 'Datos del restaurante',
        change: diffs.length > 0 ? diffs.join(' | ') : 'Datos actualizados',
      })

      return {
        success: true,
        message: 'Datos del restaurante actualizados.',
      }
    },
    [settings, persistSettings, recordChange]
  )

  const addBlockedDate = useCallback(
    (rawDate) => {
      const dateStr = (rawDate || '').trim()
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return {
          success: false,
          message: 'Selecciona una fecha válida en formato YYYY-MM-DD.',
        }
      }
      if (settings.blockedDates.includes(dateStr)) {
        return {
          success: false,
          message: `La fecha ${dateStr} ya se encuentra bloqueada.`,
        }
      }
      const nextBlocked = [...settings.blockedDates, dateStr].sort()
      persistSettings({ ...settings, blockedDates: nextBlocked })
      recordChange({
        section: 'Ajustes',
        action: 'crear',
        item: 'Fechas bloqueadas',
        change: `Fecha bloqueada: — → ${dateStr}`,
      })
      return {
        success: true,
        message: `Fecha ${dateStr} bloqueada para nuevas reservas.`,
      }
    },
    [settings, persistSettings, recordChange]
  )

  const removeBlockedDate = useCallback(
    (dateStr) => {
      const nextBlocked = settings.blockedDates.filter((d) => d !== dateStr)
      persistSettings({ ...settings, blockedDates: nextBlocked })
      recordChange({
        section: 'Ajustes',
        action: 'eliminar',
        item: 'Fechas bloqueadas',
        change: `Fecha habilitada: ${dateStr} → disponible`,
      })
      return {
        success: true,
        message: `Fecha ${dateStr} habilitada nuevamente.`,
      }
    },
    [settings, persistSettings, recordChange]
  )

  const calculatePaymentBreakdown = useCallback(
    (preOrderSubtotal = 0, guestsCount = 2) =>
      calculatePayment(
        preOrderSubtotal,
        guestsCount,
        settings.dishAdvancePercent,
        0
      ),
    [settings.dishAdvancePercent]
  )

  const value = useMemo(
    () => ({
      settings,
      addTimeSlot,
      removeTimeSlot,
      updateOpeningHours,
      updatePaymentFormula,
      updateRestaurantInfo,
      addBlockedDate,
      removeBlockedDate,
      calculatePaymentBreakdown,
    }),
    [
      settings,
      addTimeSlot,
      removeTimeSlot,
      updateOpeningHours,
      updatePaymentFormula,
      updateRestaurantInfo,
      addBlockedDate,
      removeBlockedDate,
      calculatePaymentBreakdown,
    ]
  )

  return React.createElement(SettingsContext.Provider, { value }, children)
}

export function useRestaurantSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useRestaurantSettings debe utilizarse dentro de un SettingsProvider')
  }
  return context
}
