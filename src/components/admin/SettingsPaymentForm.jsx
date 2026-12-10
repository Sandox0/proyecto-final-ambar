import React, { useState } from 'react'
import { CreditCard, Save } from 'lucide-react'

export default function SettingsPaymentForm({
  initialDishAdvancePercent,
  initialDepositPerGuest,
  onSavePayment,
  onSuccess,
  onError,
}) {
  const [paymentForm, setPaymentForm] = useState({
    dishAdvancePercent: initialDishAdvancePercent,
    depositPerGuest: initialDepositPerGuest,
  })

  const handleSavePayment = (e) => {
    e.preventDefault()
    const res = onSavePayment(paymentForm)
    if (res.success) {
      onSuccess(res.message)
    } else {
      onError(res.message)
    }
  }

  return (
    <section className="bg-white border border-[#101010]/20 p-6 space-y-5">
      <div className="pb-3 border-b border-[#101010]/15 flex items-center gap-2">
        <CreditCard className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
        <h2 className="font-serif-classic text-2xl uppercase text-[#101010]">
          Fórmula de Pago Simulado
        </h2>
      </div>

      <form onSubmit={handleSavePayment} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="dish-advance-pct"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              % Platos Ahora (0–100)
            </label>
            <input
              id="dish-advance-pct"
              type="number"
              min="0"
              max="100"
              value={paymentForm.dishAdvancePercent}
              onChange={(e) =>
                setPaymentForm((prev) => ({ ...prev, dishAdvancePercent: e.target.value }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <div>
            <label
              htmlFor="deposit-per-guest"
              className="block text-xs font-mono uppercase tracking-wider text-[#101010] mb-1.5 font-semibold"
            >
              Reserva por Persona (S/)
            </label>
            <input
              id="deposit-per-guest"
              type="number"
              min="0"
              value={paymentForm.depositPerGuest}
              onChange={(e) =>
                setPaymentForm((prev) => ({ ...prev, depositPerGuest: e.target.value }))
              }
              className="w-full px-3.5 py-2 border border-[#101010]/25 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        <p className="text-[11px] font-mono text-[#101010]/65">
          Fórmula vigente: 50% del total de platos (depósito por persona en S/ 0).
        </p>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Guardar Fórmula</span>
        </button>
      </form>
    </section>
  )
}
