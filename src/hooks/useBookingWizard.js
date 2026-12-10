import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReservationContext } from '../context/ReservationContext'
import { useApiMenu } from './useApiMenu'
import { useApiTables } from './useApiTables'
import { useApiDisponibilidad } from './useApiDisponibilidad'
import { useRestaurantSettings } from './useRestaurantSettings'
import { ApiError, createReserva } from '../services/api'
import { getRequiredTableCapacity } from '../utils/tables'
import { calculatePreOrderSubtotal } from '../utils/pricing'
import { getTodayInLima } from '../utils/limaTime'
import { validateStep1Slot } from '../utils/bookingValidation'

const INITIAL_RESERVATION_STATE = {
  date: '',
  time: '20:00',
  guests: 2,
  zone: 'Salón Principal (Luz Cenital)',
  tableId: '',
  tableApiId: null,
  tableName: '',
  tableLocation: 'Salón Principal (Luz Cenital)',
  items: [],
  paymentMethod: '',
  customerName: '',
  email: '',
  phone: '',
  notes: '',
}

export function useBookingWizard() {
  const navigate = useNavigate()
  const { getAvailability, getOccupiedTableIds, addReservation, isLoading } = useReservationContext()
  const { availableMenuItems, apiFallback: menuFallback } = useApiMenu()
  const { activeTables, apiFallback: tablesFallback } = useApiTables()
  const { settings } = useRestaurantSettings()

  const [currentStep, setCurrentStep] = useState(1)
  const [reservationState, setReservationState] = useState(() => ({
    ...INITIAL_RESERVATION_STATE,
    date: getTodayInLima(),
  }))

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState('')
  const [submitFallback, setSubmitFallback] = useState(false)
  const [step1Error, setStep1Error] = useState('')
  const [step2Error, setStep2Error] = useState('')
  const [collisionWarning, setCollisionWarning] = useState('')
  const [tableAlert, setTableAlert] = useState('')

  // Validación reactiva de disponibilidad del turno
  useEffect(() => {
    if (reservationState.date && reservationState.time && getAvailability) {
      const slotAvail = getAvailability(reservationState.date, reservationState.time)
      if (slotAvail.isFull || !slotAvail.isAvailable) {
        setCollisionWarning(
          `Atención: El turno de las ${reservationState.time} hrs para el ${reservationState.date} ha alcanzado su límite de aforo (${slotAvail.totalReservations} mesas ocupadas). Por favor elige otro horario disponible.`
        )
      } else {
        setCollisionWarning('')
      }
    }
  }, [reservationState.date, reservationState.time, getAvailability])

  // Sincronizar precios y disponibilidad del pre-pedido si el admin edita la carta
  useEffect(() => {
    setReservationState((prev) => {
      if (!prev.items || prev.items.length === 0) return prev
      const syncedItems = prev.items
        .map((entry) => {
          const liveDish = availableMenuItems.find((d) => d.id === entry.id)
          if (!liveDish) return null
          return {
            ...entry,
            name: liveDish.name,
            unitPrice: liveDish.price,
            subtotal: entry.quantity * liveDish.price,
          }
        })
        .filter(Boolean)

      const changed =
        syncedItems.length !== prev.items.length ||
        syncedItems.some(
          (item, i) =>
            item.unitPrice !== prev.items[i].unitPrice || item.name !== prev.items[i].name
        )

      return changed ? { ...prev, items: syncedItems } : prev
    })
  }, [availableMenuItems])

  // Limpiar selección de mesa si cambia el número de comensales, la zona o el turno y la mesa ya no sirve
  useEffect(() => {
    if (!reservationState.tableId) return

    const chosenTable = activeTables.find((t) => t.id === reservationState.tableId)
    const guestsCount = Number(reservationState.guests || 2)
    const requiredCapacity = getRequiredTableCapacity(guestsCount)
    const occupied = getOccupiedTableIds
      ? getOccupiedTableIds(reservationState.date, reservationState.time)
      : []

    if (!chosenTable || chosenTable.zone !== reservationState.zone) {
      setReservationState((prev) => ({
        ...prev,
        tableId: '',
        tableName: '',
      }))
      setTableAlert(
        `Se limpió la selección de ${chosenTable ? chosenTable.name : 'mesa'} porque cambiaste a la zona "${reservationState.zone}". Elige una mesa en el plano actual.`
      )
    } else if (chosenTable.capacity !== requiredCapacity) {
      setReservationState((prev) => ({
        ...prev,
        tableId: '',
        tableName: '',
      }))
      setTableAlert(
        `Se limpió la selección de ${chosenTable.name} (${chosenTable.capacity} personas) porque para ${guestsCount} comensales corresponde una mesa de ${requiredCapacity} personas.`
      )
    } else if (occupied.includes(chosenTable.id)) {
      setReservationState((prev) => ({
        ...prev,
        tableId: '',
        tableName: '',
      }))
      setTableAlert(
        `${chosenTable.name} está ocupada en el nuevo horario elegido (${reservationState.date} • ${reservationState.time} hrs). Selecciona otra mesa disponible.`
      )
    }
  }, [
    reservationState.guests,
    reservationState.zone,
    reservationState.date,
    reservationState.time,
    reservationState.tableId,
    getOccupiedTableIds,
    activeTables,
  ])

  const handleFieldChange = useCallback((field, value) => {
    setReservationState((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'zone' ? { tableLocation: value } : {}),
    }))
    setSubmissionError('')
    setStep1Error('')
    setStep2Error('')
    if (field !== 'guests' && field !== 'zone') {
      setTableAlert('')
    }
  }, [])

  const handleDateChange = useCallback(
    (val) => handleFieldChange('date', val),
    [handleFieldChange]
  )

  const handleTimeChange = useCallback(
    (val) => handleFieldChange('time', val),
    [handleFieldChange]
  )

  const handleGuestsChange = useCallback(
    (num) => handleFieldChange('guests', num),
    [handleFieldChange]
  )

  const handleZoneChange = useCallback(
    (zoneName) => handleFieldChange('zone', zoneName),
    [handleFieldChange]
  )

  const handleSelectPaymentMethod = useCallback(
    (method) => handleFieldChange('paymentMethod', method),
    [handleFieldChange]
  )

  const handleSelectTable = useCallback((table) => {
    setReservationState((prev) => ({
      ...prev,
      tableId: table.id,
      tableApiId: table.apiId ?? null,
      tableName: table.name,
      zone: table.zone,
      tableLocation: table.zone,
    }))
    setTableAlert('')
    setStep2Error('')
    setSubmissionError('')
  }, [])

  const handleUpdateItemQuantity = useCallback((dish, nextQuantity) => {
    setReservationState((prev) => {
      const existing = prev.items || []
      if (nextQuantity <= 0) {
        return {
          ...prev,
          items: existing.filter((item) => item.id !== dish.id),
        }
      }

      const exists = existing.some((item) => item.id === dish.id)
      const updatedItems = exists
        ? existing.map((item) =>
            item.id === dish.id
              ? {
                  ...item,
                  quantity: nextQuantity,
                  subtotal: nextQuantity * item.unitPrice,
                }
              : item
          )
        : [
            ...existing,
            {
              id: dish.id,
              apiId: dish.apiId ?? null,
              name: dish.name,
              unitPrice: dish.price,
              quantity: nextQuantity,
              subtotal: nextQuantity * dish.price,
            },
          ]

      return {
        ...prev,
        items: updatedItems,
      }
    })
  }, [])

  const localOccupiedTableIds = useMemo(
    () => getOccupiedTableIds(reservationState.date, reservationState.time),
    [getOccupiedTableIds, reservationState.date, reservationState.time]
  )

  const {
    occupiedTableIds,
    apiFallback: disponibilidadFallback,
  } = useApiDisponibilidad({
    fecha: reservationState.date,
    hora: reservationState.time,
    comensales: reservationState.guests,
    activeTables,
    localOccupiedIds: localOccupiedTableIds,
  })

  const showApiFallbackNotice =
    menuFallback || tablesFallback || disponibilidadFallback || submitFallback

  const preOrderSubtotal = useMemo(
    () => calculatePreOrderSubtotal(reservationState.items),
    [reservationState.items]
  )

  const isStep1NextDisabled = useMemo(() => {
    const step1Check = validateStep1Slot({
      date: reservationState.date,
      time: reservationState.time,
      blockedDates: settings.blockedDates,
    })
    if (!step1Check.isValid) return true
    if (isLoading) return true
    if (getAvailability) {
      const slotAvail = getAvailability(reservationState.date, reservationState.time)
      return slotAvail.isFull || !slotAvail.isAvailable
    }
    return false
  }, [
    reservationState.date,
    reservationState.time,
    settings.blockedDates,
    isLoading,
    getAvailability,
  ])

  const goToStep = useCallback((stepNumber) => {
    setCurrentStep(stepNumber)
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }, [])

  const handleProceedToStep2 = useCallback(() => {
    const step1Check = validateStep1Slot({
      date: reservationState.date,
      time: reservationState.time,
      blockedDates: settings.blockedDates,
    })
    if (!step1Check.isValid) {
      setStep1Error(step1Check.error)
      return
    }
    setStep1Error('')
    goToStep(2)
  }, [reservationState.date, reservationState.time, settings.blockedDates, goToStep])

  const handleProceedToStep3 = useCallback(() => {
    if (!reservationState.tableId) {
      setStep2Error('Selecciona una mesa disponible en el plano del salón antes de continuar.')
      return
    }
    setStep2Error('')
    goToStep(3)
  }, [reservationState.tableId, goToStep])

  const handleProceedToPayment = useCallback(() => {
    setSubmissionError('')
    goToStep(5)
  }, [goToStep])

  const handleConfirmPayment = useCallback(
    async (paymentData) => {
      if (!paymentData?.paymentMethod || paymentData?.paymentStatus !== 'pagado_simulado') {
        setSubmissionError('Debes completar el pago simulado antes de confirmar la reserva.')
        return
      }

      setIsSubmitting(true)
      setSubmissionError('')

      const preOrderItems = reservationState.items || []
      const localPreOrderSubtotal = calculatePreOrderSubtotal(preOrderItems)

      try {
        const chosenTable = activeTables.find((t) => t.id === reservationState.tableId)
        const resolvedMesaId =
          reservationState.tableApiId ?? chosenTable?.apiId ?? Number(reservationState.tableId)

        const apiReserva = await createReserva({
          cliente: {
            nombre_completo: reservationState.customerName,
            correo: reservationState.email,
            telefono: reservationState.phone,
          },
          idmesa: resolvedMesaId,
          fecha: reservationState.date,
          hora: reservationState.time,
          comensales: Number(reservationState.guests || 2),
          estado: 'pending',
          metodo_pago: paymentData.paymentMethod,
          notas: reservationState.notes?.trim() || null,
          platos: preOrderItems.map((entry) => ({
            idplato: Number(entry.apiId ?? entry.id),
            cantidad: Number(entry.quantity || 1),
          })),
        })

        setIsSubmitting(false)
        navigate('/reserva-exitosa', {
          state: {
            reservation: {
              id: String(apiReserva.idreserva),
              code: `AMB-${String(apiReserva.idreserva).padStart(4, '0')}`,
              customerName: reservationState.customerName,
              email: reservationState.email,
              phone: reservationState.phone,
              date: reservationState.date,
              time: reservationState.time,
              guests: Number(reservationState.guests || 2),
              zone: reservationState.zone,
              tableId: reservationState.tableId,
              tableName: reservationState.tableName,
              tableLocation: reservationState.zone,
              items: preOrderItems,
              preOrderSubtotal: Number(apiReserva.subtotal_prepedido ?? localPreOrderSubtotal),
              paymentMethod: paymentData.paymentMethod,
              cardLast4: paymentData.cardLast4 || '',
              amountPaid: Number(apiReserva.monto_pagado ?? paymentData.amountPaid),
              amountPending: Number(apiReserva.monto_pendiente ?? paymentData.amountPending),
              paymentStatus: 'pagado_simulado',
              notes: apiReserva.notas ?? reservationState.notes,
              status: apiReserva.estado || 'pending',
            },
          },
        })
      } catch (err) {
        if (err instanceof ApiError) {
          setIsSubmitting(false)
          setSubmissionError(err.message || 'No se pudo registrar la reserva.')
          return
        }

        setSubmitFallback(true)
        const result = addReservation({
          customerName: reservationState.customerName,
          email: reservationState.email,
          phone: reservationState.phone,
          date: reservationState.date,
          time: reservationState.time,
          guests: Number(reservationState.guests || 2),
          zone: reservationState.zone,
          tableId: reservationState.tableId,
          tableName: reservationState.tableName,
          tableLocation: reservationState.zone,
          items: preOrderItems,
          preOrderSubtotal: localPreOrderSubtotal,
          paymentMethod: paymentData.paymentMethod,
          cardLast4: paymentData.cardLast4 || '',
          amountPaid: paymentData.amountPaid,
          amountPending: paymentData.amountPending,
          paymentStatus: 'pagado_simulado',
          notes: reservationState.notes?.trim() || '',
          status: 'pending',
        })

        setIsSubmitting(false)

        if (result.success) {
          navigate('/reserva-exitosa', {
            state: { reservation: result.reservation },
          })
        } else {
          setSubmissionError(result.message || 'Error al procesar la reserva.')
        }
      }
    },
    [reservationState, activeTables, navigate, addReservation]
  )

  return {
    currentStep,
    reservationState,
    isSubmitting,
    submissionError,
    step1Error,
    step2Error,
    collisionWarning,
    tableAlert,
    showApiFallbackNotice,
    occupiedTableIds,
    preOrderSubtotal,
    isStep1NextDisabled,
    getAvailability,
    goToStep,
    handleFieldChange,
    handleDateChange,
    handleTimeChange,
    handleGuestsChange,
    handleZoneChange,
    handleSelectPaymentMethod,
    handleSelectTable,
    handleUpdateItemQuantity,
    handleProceedToStep2,
    handleProceedToStep3,
    handleProceedToPayment,
    handleConfirmPayment,
  }
}
