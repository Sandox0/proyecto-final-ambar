import React, { useState, useEffect } from 'react'
import { AlertCircle, Save, X } from 'lucide-react'
import { SALON_ZONES } from '../../data/tables'

const CAPACITY_OPTIONS = [2, 4, 6]

/**
 * TableForm:
 * - Formulario reutilizable para crear y editar mesas del salón.
 */
export default function TableForm({ initialTable = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialTable)

  const [form, setForm] = useState({
    name: '',
    zone: SALON_ZONES[1].name,
    capacity: 2,
    active: true,
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialTable) {
      setForm({
        name: initialTable.name || '',
        zone: initialTable.zone || SALON_ZONES[1].name,
        capacity: Number(initialTable.capacity || 2),
        active: initialTable.active !== false,
      })
    } else {
      setForm({
        name: '',
        zone: SALON_ZONES[1].name,
        capacity: 2,
        active: true,
      })
    }
    setErrorMessage('')
  }, [initialTable])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const result = await onSubmit(form)
      if (result && !result.success) {
        setErrorMessage(result.message || 'Verifica los datos de la mesa.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#101010]/20 p-6 sm:p-8 space-y-6 font-golos text-[#101010]"
    >
      <div className="pb-4 border-b border-[#101010]/15 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#6F1D1B] font-bold block mb-1">
            {isEditing ? `Editando ${initialTable.id}` : 'Nueva Mesa'}
          </span>
          <h2 className="font-serif-classic text-2xl uppercase tracking-tight text-[#101010]">
            {isEditing ? 'Editar Mesa' : 'Añadir Mesa Nueva'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Cerrar formulario de mesa"
          className="p-2 border border-[#101010]/20 hover:bg-[#F3F3F3] text-[#101010] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
        >
          <AlertCircle className="w-4 h-4 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label
            htmlFor="table-name"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Número / Nombre de Mesa *
          </label>
          <input
            id="table-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Ej. Mesa 11"
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>

        <div>
          <label
            htmlFor="table-zone"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Zona del Salón *
          </label>
          <select
            id="table-zone"
            value={form.zone}
            onChange={(e) => setForm((prev) => ({ ...prev, zone: e.target.value }))}
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            {SALON_ZONES.map(({ name: zoneName }) => (
              <option key={zoneName} value={zoneName}>
                {zoneName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="table-capacity"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Capacidad (2, 4 o 6) *
          </label>
          <select
            id="table-capacity"
            value={form.capacity}
            onChange={(e) => setForm((prev) => ({ ...prev, capacity: Number(e.target.value) }))}
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            {CAPACITY_OPTIONS.map((cap) => (
              <option key={cap} value={cap}>
                {cap} personas
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3 pt-1">
          <label
            htmlFor="table-active"
            className="inline-flex items-center gap-3 cursor-pointer select-none"
          >
            <input
              id="table-active"
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
              className="w-4 h-4 accent-[#6F1D1B] cursor-pointer"
            />
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[#101010]">
              Mesa activa (habilitada en el plano del cliente)
            </span>
          </label>
        </div>
      </div>

      <div className="pt-4 border-t border-[#101010]/15 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 border border-[#101010]/25 bg-white hover:bg-[#F3F3F3] text-[#101010] text-xs font-mono uppercase tracking-wider font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] disabled:opacity-60 disabled:cursor-not-allowed text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Guardar Mesa'}
          </span>
        </button>
      </div>
    </form>
  )
}
