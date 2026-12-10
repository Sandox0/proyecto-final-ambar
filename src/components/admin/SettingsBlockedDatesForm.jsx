import React, { useState } from 'react'
import { CalendarX, Plus, X } from 'lucide-react'

export default function SettingsBlockedDatesForm({
  blockedDates,
  onAddBlockedDate,
  onRemoveBlockedDate,
  onSuccess,
  onError,
}) {
  const [newBlockedDate, setNewBlockedDate] = useState('')

  const handleAddBlockedDate = (e) => {
    e.preventDefault()
    const res = onAddBlockedDate(newBlockedDate)
    if (res.success) {
      setNewBlockedDate('')
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  const handleRemoveBlockedDate = (dateStr) => {
    const res = onRemoveBlockedDate(dateStr)
    if (res.success) {
      onSuccess(res.message)
    }
  }

  return (
    <section className="bg-white border border-[#101010]/20 p-6 space-y-5">
      <div className="pb-3 border-b border-[#101010]/15 flex items-center gap-2">
        <CalendarX className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
        <h2 className="font-serif-classic text-2xl uppercase text-[#101010]">
          Bloqueo de Fechas
        </h2>
      </div>

      <p className="text-xs text-[#101010]/70">
        Las fechas bloqueadas impiden nuevas reservas en el calendario del cliente sin eliminar reservas ya existentes.
      </p>

      {blockedDates.length === 0 ? (
        <p className="text-xs font-mono text-[#101010]/50 py-2">
          No hay fechas bloqueadas actualmente.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {blockedDates.map((d) => (
            <div
              key={d}
              className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#6F1D1B]/40 bg-[#6F1D1B]/10 text-[#6F1D1B] text-xs font-mono font-bold"
            >
              <span>{d}</span>
              <button
                type="button"
                onClick={() => handleRemoveBlockedDate(d)}
                aria-label={`Desbloquear fecha ${d}`}
                className="hover:text-[#101010] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAddBlockedDate} className="flex items-end gap-3 pt-2">
        <div className="flex-1">
          <label
            htmlFor="new-blocked-date"
            className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
          >
            Bloquear Fecha
          </label>
          <input
            id="new-blocked-date"
            type="date"
            value={newBlockedDate}
            onChange={(e) => setNewBlockedDate(e.target.value)}
            className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#101010] hover:bg-[#6F1D1B] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Bloquear</span>
        </button>
      </form>
    </section>
  )
}
