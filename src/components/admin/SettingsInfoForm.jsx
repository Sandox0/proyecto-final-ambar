import React, { useState } from 'react'
import { Building2, Save } from 'lucide-react'

export default function SettingsInfoForm({
  initialInfo,
  onSaveInfo,
  onSuccess,
  onError,
}) {
  const [infoForm, setInfoForm] = useState({
    contactEmail: initialInfo.contactEmail,
    contactPhone: initialInfo.contactPhone,
    address: initialInfo.address,
    maxGuestsPerReservation: initialInfo.maxGuestsPerReservation,
    largeGroupMessage: initialInfo.largeGroupMessage,
  })

  const handleSaveInfo = (e) => {
    e.preventDefault()
    const res = onSaveInfo(infoForm)
    if (res.success) {
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  return (
    <section className="bg-white border border-[#101010]/20 p-6 space-y-5">
      <div className="pb-3 border-b border-[#101010]/15 flex items-center gap-2">
        <Building2 className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
        <h2 className="font-serif-classic text-2xl uppercase text-[#101010]">
          Datos del Restaurante
        </h2>
      </div>

      <form onSubmit={handleSaveInfo} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Correo de Reservas *
            </label>
            <input
              id="contact-email"
              type="email"
              value={infoForm.contactEmail}
              onChange={(e) =>
                setInfoForm((prev) => ({ ...prev, contactEmail: e.target.value }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <div>
            <label
              htmlFor="contact-phone"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Teléfono
            </label>
            <input
              id="contact-phone"
              type="text"
              value={infoForm.contactPhone}
              onChange={(e) =>
                setInfoForm((prev) => ({ ...prev, contactPhone: e.target.value }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="restaurant-address"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Dirección
            </label>
            <input
              id="restaurant-address"
              type="text"
              value={infoForm.address}
              onChange={(e) =>
                setInfoForm((prev) => ({ ...prev, address: e.target.value }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <div>
            <label
              htmlFor="max-guests"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Máx. Personas (1–6)
            </label>
            <input
              id="max-guests"
              type="number"
              min="1"
              max="6"
              value={infoForm.maxGuestsPerReservation}
              onChange={(e) =>
                setInfoForm((prev) => ({
                  ...prev,
                  maxGuestsPerReservation: e.target.value,
                }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="large-group-msg"
            className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
          >
            Mensaje para Grupos Mayores
          </label>
          <textarea
            id="large-group-msg"
            rows="2"
            value={infoForm.largeGroupMessage}
            onChange={(e) =>
              setInfoForm((prev) => ({ ...prev, largeGroupMessage: e.target.value }))
            }
            className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] resize-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Guardar Datos</span>
        </button>
      </form>
    </section>
  )
}
