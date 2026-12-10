import React, { useState } from 'react'
import { Clock, Plus, X } from 'lucide-react'

export default function SettingsHoursForm({
  openingTime,
  closingTime,
  onSaveHours,
  timeSlots,
  onAddTimeSlot,
  onRemoveTimeSlot,
  onSuccess,
  onError,
}) {
  const [newSlot, setNewSlot] = useState('')
  const [hours, setHours] = useState({ opening: openingTime, closing: closingTime })

  const handleSaveHours = (e) => {
    e.preventDefault()
    const res = onSaveHours({ openingTime: hours.opening, closingTime: hours.closing })
    if (res.success) {
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  const handleAddSlot = (e) => {
    e.preventDefault()
    const res = onAddTimeSlot(newSlot)
    if (res.success) {
      setNewSlot('')
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  const handleRemoveSlot = (slot) => {
    const res = onRemoveTimeSlot(slot)
    if (res.success) {
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  return (
    <section className="bg-white border border-[#101010]/20 p-6 space-y-5">
      <div className="pb-3 border-b border-[#101010]/15 flex items-center gap-2">
        <Clock className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
        <h2 className="font-serif-classic text-2xl uppercase text-[#101010]">
          Horarios de Atención
        </h2>
      </div>

      <form onSubmit={handleSaveHours} className="space-y-3">
        <p className="text-xs font-mono text-[#101010]/70">
          Horario de apertura y cierre del local. Los turnos de reserva deben quedar dentro de este rango.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="opening-time"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Apertura
            </label>
            <input
              id="opening-time"
              type="time"
              value={hours.opening}
              onChange={(e) => setHours((prev) => ({ ...prev, opening: e.target.value }))}
              className="px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <div>
            <label
              htmlFor="closing-time"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Cierre
            </label>
            <input
              id="closing-time"
              type="time"
              value={hours.closing}
              onChange={(e) => setHours((prev) => ({ ...prev, closing: e.target.value }))}
              className="px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-[#101010] hover:bg-[#333333] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            Guardar horario
          </button>
        </div>
      </form>

      <div className="pt-3 border-t border-[#101010]/15">
        <span className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-2 font-semibold">
          Turnos de reserva
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {timeSlots.map((slot) => (
          <div
            key={slot}
            className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#101010]/25 bg-[#F3F3F3] text-xs font-mono font-bold"
          >
            <span>{slot}</span>
            <button
              type="button"
              onClick={() => handleRemoveSlot(slot)}
              aria-label={`Quitar turno ${slot}`}
              className="text-[#6F1D1B] hover:text-[#101010] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddSlot} className="flex items-end gap-3 pt-2">
        <div className="flex-1">
          <label
            htmlFor="new-slot"
            className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
          >
            Añadir Turno (HH:MM)
          </label>
          <input
            id="new-slot"
            type="text"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
            placeholder="18:30"
            className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Añadir</span>
        </button>
      </form>
    </section>
  )
}
