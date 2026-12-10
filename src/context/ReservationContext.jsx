import React, { createContext, useContext } from 'react'
import { useReservations } from '../hooks/useReservations'

const ReservationContext = createContext(null)

/**
 * Proveedor global de estado de reservas.
 * Permite que tanto el Módulo Cliente como el Módulo Administrador compartan
 * la misma fuente de verdad en memoria y reactividad sincronizada.
 */
export function ReservationProvider({ children }) {
  const reservationState = useReservations()

  return (
    <ReservationContext.Provider value={reservationState}>
      {children}
    </ReservationContext.Provider>
  )
}

/**
 * Hook para consumir el contexto de reservas en cualquier componente.
 */
export function useReservationContext() {
  const context = useContext(ReservationContext)
  if (!context) {
    throw new Error('useReservationContext debe ser utilizado dentro de un ReservationProvider')
  }
  return context
}
