import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Save, X } from 'lucide-react'
import { getRequiredTableCapacity, getOccupiedTableIdsForSlot } from '../../utils/tables'
import { getTodayInLima } from '../../utils/limaTime'

const inputClass =
  'w-full px-3.5 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]'
const labelClass =
  'block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-1.5 font-semibold'

const STATUS_OPTIONS = [
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'pending', label: 'Pendiente' },
  { value: 'cancelled', label: 'Cancelada' },
]

/**
 * Modal de edición de una reserva (administrador).
 * Permite cambiar fecha, turno, comensales, mesa, notas y estado.
 * La mesa ofrecida respeta el tramo exacto de capacidad y marca las mesas ya ocupadas.
 */
export default function ReservationEditForm({
  reservation,
  reservations = [],
  settings,
  activeTables = [],
  onSave,
  onClose,
}) {
  const [form, setForm] = useState({
    date: reservation.date,
    time: reservation.time,
    guests: Number(reservation.guests),
    tableId: reservation.tableId,
    notes: reservation.notes || reservation.notas || '',
    status: reservation.status,
  })
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const firstFieldRef = useRef(null)

  const maxGuests = Number(settings?.maxGuestsPerReservation || 6)
  const today = getTodayInLima()

  // Turnos disponibles: los configurados + el actual de la reserva (por si ya no está en la lista)
  const timeOptions = useMemo(() => {
    const slots = new Set(settings?.timeSlots || [])
    if (reservation.time) slots.add(reservation.time)
    return [...slots].sort()
  }, [settings?.timeSlots, reservation.time])

  const requiredCapacity = getRequiredTableCapacity(form.guests)

  const occupiedIds = useMemo(
    () =>
      getOccupiedTableIdsForSlot(
        reservations.filter((r) => r.id !== reservation.id),
        form.date,
        form.time
      ),
    [reservations, reservation.id, form.date, form.time]
  )

  const tableOptions = useMemo(
    () => activeTables.filter((t) => t.capacity === requiredCapacity),
    [activeTables, requiredCapacity]
  )

  // Si cambian comensales/fecha/hora y la mesa elegida ya no sirve, proponer la primera libre.
  useEffect(() => {
    const current = tableOptions.find((t) => t.id === form.tableId)
    const isValid = current && !occupiedIds.includes(current.id)
    if (isValid || form.status === 'cancelled') return
    const firstFree = tableOptions.find((t) => !occupiedIds.includes(t.id))
    if (firstFree) {
      setForm((prev) => ({ ...prev, tableId: firstFree.id }))
    }
  }, [tableOptions, occupiedIds, form.tableId, form.status])

  useEffect(() => {
    firstFieldRef.current?.focus()
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const setField = (field) => (e) => {
    const value = field === 'guests' ? Number(e.target.value) : e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSaving(true)
    const result = await onSave(form)
    setIsSaving(false)
    if (!result.success) {
      setError(result.message)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101010]/60 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-reservation-title"
        className="bg-[#F3F3F3] border border-[#101010]/30 w-full max-w-2xl"
      >
        <div className="flex items-start justify-between gap-4 p-5 border-b border-[#101010]/15 bg-white">
          <div>
            <h2
              id="edit-reservation-title"
              className="font-serif-classic text-2xl uppercase text-[#101010]"
            >
              Editar reserva
            </h2>
            <p className="text-xs font-mono text-[#101010]/70 mt-1">
              {reservation.code || `#${reservation.id}`} · {reservation.customerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar edición"
            className="p-1.5 border border-[#101010]/25 hover:bg-[#101010] hover:text-[#F3F3F3] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="p-3 border-l-4 border-[#6F1D1B] bg-[#6F1D1B]/10 text-[#6F1D1B] text-xs font-mono flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-px" aria-hidden="true" />
              <span className="font-bold">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-date" className={labelClass}>
                Fecha
              </label>
              <input
                ref={firstFieldRef}
                id="edit-date"
                type="date"
                value={form.date}
                min={reservation.date < today ? reservation.date : today}
                onChange={setField('date')}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="edit-time" className={labelClass}>
                Turno
              </label>
              <select
                id="edit-time"
                value={form.time}
                onChange={setField('time')}
                className={`${inputClass} font-mono`}
              >
                {timeOptions.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot} hrs
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-guests" className={labelClass}>
                Comensales
              </label>
              <select
                id="edit-guests"
                value={form.guests}
                onChange={setField('guests')}
                className={`${inputClass} font-mono`}
              >
                {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'persona' : 'personas'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-table" className={labelClass}>
                Mesa ({requiredCapacity} sillas)
              </label>
              <select
                id="edit-table"
                value={form.tableId}
                onChange={setField('tableId')}
                disabled={form.status === 'cancelled' && tableOptions.length === 0}
                className={inputClass}
              >
                {!tableOptions.some((t) => t.id === form.tableId) && (
                  <option value={form.tableId}>{reservation.tableName || form.tableId}</option>
                )}
                {tableOptions.map((t) => {
                  const busy = occupiedIds.includes(t.id)
                  return (
                    <option key={t.id} value={t.id} disabled={busy}>
                      {t.name} — {t.zone}
                      {busy ? ' (ocupada)' : ''}
                    </option>
                  )
                })}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="edit-status" className={labelClass}>
                Estado
              </label>
              <select
                id="edit-status"
                value={form.status}
                onChange={setField('status')}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="edit-notes" className={labelClass}>
                Notas / indicaciones especiales
              </label>
              <textarea
                id="edit-notes"
                rows={3}
                maxLength={500}
                value={form.notes}
                onChange={setField('notes')}
                className={inputClass}
              />
              <p className="text-[11px] font-mono text-[#101010]/60 mt-1 text-right">
                {form.notes.length}/500
              </p>
            </div>
          </div>

          <p className="text-[11px] font-golos text-[#101010]/70">
            Si cambias los comensales, el anticipo se recalcula según la fórmula de pago vigente.
            Los datos del titular y el pre-pedido no se modifican aquí.
          </p>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#101010]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#101010]/25 bg-white hover:bg-[#EAEAEA] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] disabled:opacity-60 text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSaving ? 'Guardando...' : 'Guardar cambios'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
