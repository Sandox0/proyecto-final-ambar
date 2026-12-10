import { useState, useEffect, useMemo, useCallback } from 'react'
import { useReservationContext } from '../context/ReservationContext'
import {
  getReservas,
  normalizeApiReserva,
  updateReserva,
  deleteReserva,
} from '../services/api'
import { computeReservationStats } from '../utils/reservations'
import { validateReservationEdit, describeReservationChanges } from '../utils/reservationEdit'
import { useRestaurantSettings } from './useRestaurantSettings'
import { useEditableTables } from './useEditableTables'
import { useChangeHistory } from './useChangeHistory'

const VALID_API_PAYMENT_METHODS = ['tarjeta', 'yape', 'plin', 'transferencia']
const RESERVATIONS_UPDATED_EVENT = 'ambar:reservations-updated'

/**
 * Combina reservas provenientes de la API de Laravel con las reservas locales,
 * haciendo fallback silencioso a datos locales si la API no está disponible.
 */
export function useCombinedReservations(refreshKey = '') {
  const {
    reservations: localReservations,
    stats: localStats,
    isLoading,
    updateReservationStatus: localUpdateReservationStatus,
    updateReservation: localUpdateReservation,
    deleteReservation: localDeleteReservation,
  } = useReservationContext()
  const { settings } = useRestaurantSettings()
  const { activeTables } = useEditableTables()
  const { recordChange } = useChangeHistory()

  const [apiReservations, setApiReservations] = useState([])
  const [syncTick, setSyncTick] = useState(0)

  useEffect(() => {
    const handleSync = () => setSyncTick((prev) => prev + 1)
    window.addEventListener(RESERVATIONS_UPDATED_EVENT, handleSync)
    return () => window.removeEventListener(RESERVATIONS_UPDATED_EVENT, handleSync)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    getReservas({ signal: controller.signal })
      .then((data) => {
        if (!mounted || !Array.isArray(data)) return
        setApiReservations(data.map(normalizeApiReserva))
      })
      .catch(() => {
        // Fallback silencioso a datos locales si la API no está disponible
      })

    return () => {
      mounted = false
      controller.abort()
    }
  }, [refreshKey, syncTick])

  const reservations = useMemo(
    () => [...apiReservations, ...localReservations],
    [apiReservations, localReservations]
  )

  const stats = useMemo(() => {
    if (apiReservations.length === 0) return localStats
    return computeReservationStats(reservations)
  }, [apiReservations.length, reservations, localStats])

  const updateReservationStatus = useCallback(
    async (id, newStatus) => {
      const apiTarget = apiReservations.find((r) => r.id === id)
      if (!apiTarget) {
        return localUpdateReservationStatus(id, newStatus)
      }

      try {
        const metodoPago = VALID_API_PAYMENT_METHODS.includes(apiTarget.paymentMethod)
          ? apiTarget.paymentMethod
          : null

        const updatedApi = await updateReserva(apiTarget.apiId, {
          idcliente: apiTarget.clientApiId,
          idmesa: apiTarget.tableApiId,
          fecha: apiTarget.date,
          hora: apiTarget.time,
          comensales: apiTarget.guests,
          estado: newStatus,
          metodo_pago: metodoPago,
          notas: apiTarget.notes || null,
        })

        const normalized = normalizeApiReserva(updatedApi)
        setApiReservations((prev) => prev.map((r) => (r.id === id ? normalized : r)))
        window.dispatchEvent(new Event(RESERVATIONS_UPDATED_EVENT))

        return {
          success: true,
          message: `La reserva #${id} ahora está "${newStatus}".`,
        }
      } catch (err) {
        return {
          success: false,
          message: err?.message || 'No se pudo actualizar el estado de la reserva.',
        }
      }
    },
    [apiReservations, localUpdateReservationStatus]
  )

  /**
   * Editar una reserva (fecha, hora, comensales, mesa, notas, estado).
   * Reservas de la API: PUT /api/reservas/{id}; reservas locales: estado local.
   */
  const updateReservation = useCallback(
    async (id, changes) => {
      const apiTarget = apiReservations.find((r) => r.id === id)
      if (!apiTarget) {
        return localUpdateReservation(id, changes)
      }

      const validation = validateReservationEdit({
        original: apiTarget,
        changes,
        settings,
        activeTables,
        reservations,
      })
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      const { next, table } = validation
      const tableApiId = table?.apiId ? Number(table.apiId) : apiTarget.tableApiId
      if (!tableApiId) {
        return {
          success: false,
          message: 'La mesa elegida no está registrada en la base de datos del servidor.',
        }
      }

      try {
        const metodoPago = VALID_API_PAYMENT_METHODS.includes(apiTarget.paymentMethod)
          ? apiTarget.paymentMethod
          : null

        const updatedApi = await updateReserva(apiTarget.apiId, {
          idcliente: apiTarget.clientApiId,
          idmesa: tableApiId,
          fecha: next.date,
          hora: next.time,
          comensales: next.guests,
          estado: next.status,
          metodo_pago: metodoPago,
          notas: next.notes || null,
        })

        const normalized = normalizeApiReserva(updatedApi)
        setApiReservations((prev) => prev.map((r) => (r.id === id ? normalized : r)))
        window.dispatchEvent(new Event(RESERVATIONS_UPDATED_EVENT))

        recordChange({
          section: 'Reservas',
          action: 'editar',
          item: `${apiTarget.code} (${apiTarget.customerName})`,
          change: describeReservationChanges(apiTarget, { ...next, table }),
        })

        return { success: true, message: `Reserva #${id} actualizada correctamente.` }
      } catch (err) {
        return {
          success: false,
          message: err?.message || 'No se pudo actualizar la reserva.',
        }
      }
    },
    [apiReservations, reservations, settings, activeTables, localUpdateReservation, recordChange]
  )

  /**
   * Eliminar una reserva definitivamente (DELETE /api/reservas/{id} si viene de la API).
   */
  const deleteReservation = useCallback(
    async (id) => {
      const apiTarget = apiReservations.find((r) => r.id === id)
      if (!apiTarget) {
        return localDeleteReservation(id)
      }

      try {
        await deleteReserva(apiTarget.apiId)
        setApiReservations((prev) => prev.filter((r) => r.id !== id))
        window.dispatchEvent(new Event(RESERVATIONS_UPDATED_EVENT))

        recordChange({
          section: 'Reservas',
          action: 'eliminar',
          item: `${apiTarget.code} (${apiTarget.customerName})`,
          change: `Reserva eliminada: ${apiTarget.date} ${apiTarget.time} hrs, ${apiTarget.guests} pax`,
        })

        return { success: true, message: `Reserva #${id} eliminada.` }
      } catch (err) {
        return {
          success: false,
          message: err?.message || 'No se pudo eliminar la reserva.',
        }
      }
    },
    [apiReservations, localDeleteReservation, recordChange]
  )

  return {
    reservations,
    stats,
    isLoading,
    updateReservationStatus,
    updateReservation,
    deleteReservation,
  }
}
