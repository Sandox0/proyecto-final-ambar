import { useState, useEffect, useCallback, useMemo } from 'react'
import { INITIAL_RESERVATIONS } from '../data/mockReservations'
import {
  getRequiredTableCapacity,
  getOccupiedTableIdsForSlot,
  findFirstAvailableTable,
} from '../utils/tables'
import { calculatePreOrderSubtotal } from '../utils/pricing'
import { computeReservationStats } from '../utils/reservations'
import { validateReservationEdit, describeReservationChanges } from '../utils/reservationEdit'
import { useEditableTables } from './useEditableTables'
import { useRestaurantSettings } from './useRestaurantSettings'
import { useChangeHistory } from './useChangeHistory'

const STORAGE_KEY = 'ambar_reservations_data_v7'

/**
 * Custom Hook Central: useReservations
 * Maneja el estado en memoria de reservas, simulación de carga asíncrona,
 * persistencia y recálculo reactivo de disponibilidad mediante useEffect.
 */
export function useReservations() {
  const { activeTables, totalActiveTables, totalActiveSeats } = useEditableTables()
  const { settings, calculatePaymentBreakdown } = useRestaurantSettings()
  const { recordChange } = useChangeHistory()
  const [reservations, setReservations] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Mapa de disponibilidad calculado dinámicamente: { "YYYY-MM-DD__HH:mm": { ... } }
  const [availabilityMap, setAvailabilityMap] = useState({})

  // 1. Simulación asíncrona de carga inicial
  useEffect(() => {
    setIsLoading(true)

    const timer = setTimeout(() => {
      try {
        const savedData = localStorage.getItem(STORAGE_KEY)
        if (savedData) {
          setReservations(JSON.parse(savedData))
        } else {
          setReservations(INITIAL_RESERVATIONS)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_RESERVATIONS))
        }
      } catch (err) {
        console.error('Error al inicializar reservas:', err)
        setReservations(INITIAL_RESERVATIONS)
      } finally {
        setIsLoading(false)
      }
    }, 600)

    return () => clearTimeout(timer)
  }, [])

  // Sincronización con localStorage al cambiar las reservas
  const persistReservations = useCallback((updatedReservations) => {
    setReservations(updatedReservations)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedReservations))
    } catch (err) {
      console.warn('Fallo de almacenamiento local:', err)
    }
  }, [])

  /**
   * 2. useEffect: Recálculo reactivo y dinámico de disponibilidad por mesa.
   * Se ejecuta cada vez que 'reservations' muta (confirmación, creación o cancelación).
   */
  useEffect(() => {
    const newMap = {}

    // Filtrar únicamente reservas activas (confirmadas y pendientes ocupan mesa; canceladas liberan mesa)
    const activeReservations = reservations.filter((r) => r.status !== 'cancelled')

    // Agrupar reservas por clave de fecha y hora
    activeReservations.forEach((reservation) => {
      const key = `${reservation.date}__${reservation.time}`

      if (!newMap[key]) {
        newMap[key] = {
          date: reservation.date,
          time: reservation.time,
          totalReservations: 0,
          currentGuests: 0,
          occupiedTableIds: [],
        }
      }

      newMap[key].totalReservations += 1
      newMap[key].currentGuests += Number(reservation.guests || 2)
    })

    // Complementar con los límites y estados de aforo por mesa
    Object.keys(newMap).forEach((key) => {
      const slot = newMap[key]
      slot.occupiedTableIds = getOccupiedTableIdsForSlot(reservations, slot.date, slot.time)
      const occupiedCount =
        slot.occupiedTableIds.length > 0 ? slot.occupiedTableIds.length : slot.totalReservations
      slot.availableTables = Math.max(0, totalActiveTables - occupiedCount)
      slot.remainingSeats = Math.max(0, totalActiveSeats - slot.currentGuests)
      slot.isAvailable = slot.availableTables > 0
      slot.isFull = slot.availableTables === 0
      slot.densityRatio = totalActiveTables > 0 ? Math.min(1, occupiedCount / totalActiveTables) : 1
    })

    setAvailabilityMap(newMap)
  }, [reservations, totalActiveTables, totalActiveSeats])

  /**
   * 3. Consulta de disponibilidad puntual para un día y horario
   */
  const getAvailability = useCallback(
    (date, time) => {
      if (!date || !time) {
        return {
          totalReservations: 0,
          currentGuests: 0,
          occupiedTableIds: [],
          availableTables: totalActiveTables,
          remainingSeats: totalActiveSeats,
          isAvailable: totalActiveTables > 0,
          isFull: totalActiveTables === 0,
          densityRatio: 0,
        }
      }

      const key = `${date}__${time}`
      const slotData = availabilityMap[key]

      if (slotData) {
        return slotData
      }

      // Si no hay reservas registradas en el mapa para esa fecha y hora, está 100% disponible
      return {
        date,
        time,
        totalReservations: 0,
        currentGuests: 0,
        occupiedTableIds: [],
        availableTables: totalActiveTables,
        remainingSeats: totalActiveSeats,
        isAvailable: totalActiveTables > 0,
        isFull: totalActiveTables === 0,
        densityRatio: 0,
      }
    },
    [availabilityMap, totalActiveTables, totalActiveSeats]
  )

  /**
   * Mesas ocupadas para un turno específico
   */
  const getOccupiedTableIds = useCallback(
    (date, time) => getOccupiedTableIdsForSlot(reservations, date, time),
    [reservations]
  )

  /**
   * 5. Agregar una nueva reserva validando prevención de colisiones por mesa y tramo exacto
   */
  const addReservation = useCallback(
    (newReservationData) => {
      const { date, time, guests, tableId } = newReservationData
      const guestsCount = Number(guests || 2)

      if (settings.blockedDates.includes(date)) {
        return {
          success: false,
          message: `La fecha ${date} se encuentra cerrada para nuevas reservas.`,
        }
      }

      if (guestsCount < 1 || guestsCount > Number(settings.maxGuestsPerReservation || 6)) {
        return {
          success: false,
          message: `Las reservas online admiten entre 1 y ${settings.maxGuestsPerReservation || 6} comensales.`,
        }
      }

      const requiredCap = getRequiredTableCapacity(guestsCount)
      const slot = getAvailability(date, time)
      const occupiedIds = getOccupiedTableIdsForSlot(reservations, date, time)

      if (slot.isFull || slot.availableTables <= 0) {
        return {
          success: false,
          message: `El turno de las ${time} hrs para el ${date} se encuentra totalmente agotado (${totalActiveTables}/${totalActiveTables} mesas ocupadas).`,
        }
      }

      let targetTable = null
      if (tableId) {
        targetTable = activeTables.find((t) => t.id === tableId)
        if (!targetTable) {
          return {
            success: false,
            message: 'La mesa seleccionada no existe o no está activa en el salón.',
          }
        }
        if (targetTable.capacity !== requiredCap) {
          return {
            success: false,
            message: `${targetTable.name} es solo para grupos de ${targetTable.capacity} personas y no corresponde a ${guestsCount} comensales.`,
          }
        }
        if (occupiedIds.includes(targetTable.id)) {
          return {
            success: false,
            message: `${targetTable.name} ya se encuentra ocupada en el turno de las ${time} hrs del ${date}.`,
          }
        }
      } else {
        targetTable = findFirstAvailableTable(activeTables, occupiedIds, guestsCount)
        if (!targetTable) {
          return {
            success: false,
            message: `No hay mesas disponibles para grupos de ${requiredCap} personas en el turno de las ${time} hrs.`,
          }
        }
      }

      const resolvedZone = newReservationData.zone || targetTable.zone
      const items = Array.isArray(newReservationData.items) ? newReservationData.items : []
      const preOrderSubtotal = calculatePreOrderSubtotal(items)
      const breakdown = calculatePaymentBreakdown(preOrderSubtotal, guestsCount)
      const amountPaid =
        newReservationData.amountPaid !== undefined
          ? Number(newReservationData.amountPaid)
          : breakdown.amountPaid
      const amountPending =
        newReservationData.amountPending !== undefined
          ? Number(newReservationData.amountPending)
          : breakdown.amountPending

      const createdReservation = {
        id: `res-${Date.now().toString().slice(-5)}`,
        status: newReservationData.status || 'pending',
        createdAt: new Date().toISOString(),
        ...newReservationData,
        tableId: targetTable.id,
        tableName: targetTable.name,
        zone: resolvedZone,
        tableLocation: resolvedZone,
        items,
        preOrderSubtotal,
        paymentMethod: newReservationData.paymentMethod || 'simulado',
        cardLast4: newReservationData.cardLast4 || '',
        amountPaid,
        amountPending,
        paymentStatus: newReservationData.paymentStatus || 'pagado_simulado',
        notes: String(newReservationData.notes ?? newReservationData.notas ?? '').trim(),
        guests: guestsCount,
      }

      const updated = [createdReservation, ...reservations]
      persistReservations(updated)

      return {
        success: true,
        reservation: createdReservation,
        message: 'Reserva registrada exitosamente en Ámbar.',
      }
    },
    [
      reservations,
      getAvailability,
      persistReservations,
      activeTables,
      totalActiveTables,
      settings.blockedDates,
      settings.maxGuestsPerReservation,
      calculatePaymentBreakdown,
    ]
  )

  /**
   * 6. Actualizar estado de una reserva (Confirmed, Pending, Cancelled)
   * Valida disponibilidad de la mesa y aforo al reactivar reservas canceladas.
   */
  const updateReservationStatus = useCallback(
    (id, newStatus) => {
      const targetReservation = reservations.find((r) => r.id === id)
      if (!targetReservation) {
        return { success: false, message: 'Reserva no encontrada.' }
      }

      // Validar mesa/aforo ÚNICAMENTE si la reserva previa estaba 'cancelled' y se reactiva
      if (
        targetReservation.status === 'cancelled' &&
        (newStatus === 'confirmed' || newStatus === 'pending')
      ) {
        const slot = getAvailability(targetReservation.date, targetReservation.time)
        const guestsCount = Number(targetReservation.guests || 2)
        const occupiedIds = getOccupiedTableIdsForSlot(
          reservations,
          targetReservation.date,
          targetReservation.time
        )

        const isAssignedTableBusy =
          targetReservation.tableId &&
          occupiedIds.includes(targetReservation.tableId)

        if (isAssignedTableBusy || slot.availableTables < 1 || slot.remainingSeats < guestsCount) {
          return {
            success: false,
            message: 'Sin aforo disponible en ese turno',
          }
        }
      }

      const updated = reservations.map((reservation) => {
        if (reservation.id === id) {
          return {
            ...reservation,
            status: newStatus,
            updatedAt: new Date().toISOString(),
          }
        }
        return reservation
      })

      persistReservations(updated)

      if (targetReservation.status !== newStatus) {
        const action =
          targetReservation.status === 'cancelled' &&
          (newStatus === 'confirmed' || newStatus === 'pending')
            ? 'activar'
            : newStatus === 'confirmed'
            ? 'confirmar'
            : newStatus === 'cancelled'
            ? 'cancelar'
            : 'editar'

        recordChange({
          section: 'Reservas',
          action,
          item: `${targetReservation.code || targetReservation.id} (${targetReservation.customerName})`,
          change: `Estado: ${targetReservation.status} → ${newStatus}`,
        })
      }

      return {
        success: true,
        message: `La reserva #${id} ahora está "${newStatus}".`,
      }
    },
    [
      reservations,
      getAvailability,
      persistReservations,
      recordChange,
    ]
  )

  /**
   * 6b. Editar una reserva existente (fecha, hora, comensales, mesa, notas y estado).
   * Valida turno, aforo, tramo de mesa y colisiones ignorando la propia reserva.
   */
  const updateReservation = useCallback(
    (id, changes) => {
      const target = reservations.find((r) => r.id === id)
      if (!target) {
        return { success: false, message: 'Reserva no encontrada.' }
      }

      const validation = validateReservationEdit({
        original: target,
        changes,
        settings,
        activeTables,
        reservations,
      })
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      const { next, table } = validation
      const guestsChanged = next.guests !== Number(target.guests)
      const subtotal = target.preOrderSubtotal ?? calculatePreOrderSubtotal(target.items || [])
      const breakdown = guestsChanged ? calculatePaymentBreakdown(subtotal, next.guests) : null
      const resolvedZone = table?.zone || target.zone

      const updatedReservation = {
        ...target,
        date: next.date,
        time: next.time,
        guests: next.guests,
        notes: next.notes,
        status: next.status,
        tableId: table?.id ?? target.tableId,
        tableName: table?.name ?? target.tableName,
        zone: resolvedZone,
        tableLocation: resolvedZone,
        amountPaid: breakdown ? breakdown.amountPaid : target.amountPaid,
        amountPending: breakdown ? breakdown.amountPending : target.amountPending,
        updatedAt: new Date().toISOString(),
      }

      persistReservations(reservations.map((r) => (r.id === id ? updatedReservation : r)))

      recordChange({
        section: 'Reservas',
        action: 'editar',
        item: `${target.code || target.id} (${target.customerName})`,
        change: describeReservationChanges(target, { ...next, table }),
      })

      return { success: true, message: `Reserva #${id} actualizada correctamente.` }
    },
    [
      reservations,
      settings,
      activeTables,
      calculatePaymentBreakdown,
      persistReservations,
      recordChange,
    ]
  )

  /**
   * 6c. Eliminar definitivamente una reserva (libera la mesa en ese turno).
   */
  const deleteReservation = useCallback(
    (id) => {
      const target = reservations.find((r) => r.id === id)
      if (!target) {
        return { success: false, message: 'Reserva no encontrada.' }
      }

      persistReservations(reservations.filter((r) => r.id !== id))

      recordChange({
        section: 'Reservas',
        action: 'eliminar',
        item: `${target.code || target.id} (${target.customerName})`,
        change: `Reserva eliminada: ${target.date} ${target.time} hrs, ${target.guests} pax`,
      })

      return { success: true, message: `Reserva #${id} eliminada.` }
    },
    [reservations, persistReservations, recordChange]
  )

  /**
   * 7. Estadísticas globales derivadas
   */
  const stats = useMemo(() => computeReservationStats(reservations), [reservations])

  return {
    reservations,
    isLoading,
    addReservation,
    updateReservationStatus,
    updateReservation,
    deleteReservation,
    getAvailability,
    getOccupiedTableIds,
    stats,
  }
}
