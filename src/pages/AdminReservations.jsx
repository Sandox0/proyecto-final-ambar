import React, { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react'
import { useCombinedReservations } from '../hooks/useCombinedReservations'
import DataTable from '../components/admin/DataTable'
import ReservationEditForm from '../components/admin/ReservationEditForm'
import { useRestaurantSettings } from '../hooks/useRestaurantSettings'
import { useEditableTables } from '../hooks/useEditableTables'

/**
 * AdminReservations (Estilo Editorial Étage):
 * - Gestor CRUD de reservas con líneas limpias, paleta blanco hueso/negro/burdeos.
 * - Sin píldoras ni tarjetas flotantes con backdrop-blur.
 * - Tipografía: Old Standard TT en títulos, Golos Text en descripciones, monospace en métricas y estados.
 */
export default function AdminReservations() {
  const {
    reservations: combinedReservations,
    stats: displayStats,
    isLoading,
    updateReservationStatus,
    updateReservation,
    deleteReservation,
  } = useCombinedReservations()
  const { settings } = useRestaurantSettings()
  const { activeTables } = useEditableTables()

  const [notification, setNotification] = useState('')
  const [errorAlert, setErrorAlert] = useState('')
  const [expandedReservationId, setExpandedReservationId] = useState(null)
  const [editingReservation, setEditingReservation] = useState(null)

  const handleToggleDetail = (id) => {
    setExpandedReservationId((prev) => (prev === id ? null : id))
  }

  const handleStatusChange = async (id, newStatus) => {
    setErrorAlert('')
    const result = await updateReservationStatus(id, newStatus)
    if (result.success) {
      setNotification(`Reserva #${id} actualizada a "${newStatus}".`)
      setTimeout(() => setNotification(''), 3000)
    } else {
      setNotification('')
      setErrorAlert(result.message || 'Sin aforo disponible en ese turno')
    }
  }

  const flashSuccess = (message) => {
    setErrorAlert('')
    setNotification(message)
    setTimeout(() => setNotification(''), 3000)
  }

  const handleSaveEdit = async (changes) => {
    const result = await updateReservation(editingReservation.id, changes)
    if (result.success) {
      setEditingReservation(null)
      flashSuccess(result.message)
    }
    return result
  }

  const handleDelete = async (id) => {
    const result = await deleteReservation(id)
    if (result.success) {
      if (expandedReservationId === id) setExpandedReservationId(null)
      flashSuccess(result.message)
    } else {
      setNotification('')
      setErrorAlert(result.message)
    }
  }

  return (
    <div className="space-y-8">
      {/* Encabezado del Gestor */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#101010]/15">
        <div>
          <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
            Gestor de Reservas
          </h1>
          <p className="text-xs text-[#101010]/70 font-golos mt-1">
            Administración centralizada de comensales, estados y asignación de mesas en Ámbar.
          </p>
        </div>

        {/* Resumen de contadores */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 bg-white px-3.5 py-2 border border-[#101010]/20 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {displayStats.confirmed}
            </span>
            <span className="text-[#101010]/30">•</span>
            <span className="flex items-center gap-1.5 text-amber-800 font-bold">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {displayStats.pending}
            </span>
            <span className="text-[#101010]/30">•</span>
            <span className="flex items-center gap-1.5 text-rose-800 font-bold">
              <XCircle className="w-3.5 h-3.5" aria-hidden="true" /> {displayStats.cancelled}
            </span>
          </div>
        </div>
      </div>

      {/* Alerta de error de aforo al reactivar */}
      {errorAlert && (
        <div
          role="alert"
          className="p-4 border-l-4 border-[#6F1D1B] bg-[#6F1D1B]/10 border border-[#6F1D1B]/30 text-[#6F1D1B] text-xs font-mono flex items-center justify-between"
        >
          <span className="font-bold">{errorAlert}</span>
          <button
            type="button"
            onClick={() => setErrorAlert('')}
            className="text-[#6F1D1B] hover:text-[#101010] font-bold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            aria-label="Cerrar alerta de error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Alerta de notificación temporal */}
      {notification && (
        <div
          role="status"
          className="p-4 border-l-4 border-[#6F1D1B] bg-white border border-[#101010]/20 text-[#101010] text-xs font-mono flex items-center justify-between"
        >
          <span className="font-semibold">✓ {notification}</span>
          <button
            type="button"
            onClick={() => setNotification('')}
            className="text-[#101010]/60 hover:text-[#101010] font-bold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      )}

      {/* Tabla Interactiva de Reservas */}
      <DataTable
        reservations={combinedReservations}
        onStatusChange={handleStatusChange}
        onEdit={setEditingReservation}
        onDelete={handleDelete}
        isLoading={isLoading}
        expandedReservationId={expandedReservationId}
        onToggleDetail={handleToggleDetail}
      />

      {editingReservation && (
        <ReservationEditForm
          reservation={editingReservation}
          reservations={combinedReservations}
          settings={settings}
          activeTables={activeTables}
          onSave={handleSaveEdit}
          onClose={() => setEditingReservation(null)}
        />
      )}
    </div>
  )
}
