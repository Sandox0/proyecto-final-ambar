import React from 'react'

/**
 * Valida el formato de los campos de tarjeta simulada y extrae los últimos 4 dígitos.
 */
export function validateCardForm(cardForm) {
  const cleanNumber = (cardForm?.number || '').replace(/\s+/g, '')
  if (!/^\d{16}$/.test(cleanNumber)) {
    return {
      valid: false,
      error: 'Ingresa un número de tarjeta simulado válido de 16 dígitos.',
      cardLast4: '',
    }
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((cardForm?.expiry || '').trim())) {
    return {
      valid: false,
      error: 'Ingresa una fecha de vencimiento válida en formato MM/AA.',
      cardLast4: '',
    }
  }
  if (!/^\d{3}$/.test((cardForm?.cvv || '').trim())) {
    return {
      valid: false,
      error: 'Ingresa un CVV válido de 3 dígitos.',
      cardLast4: '',
    }
  }
  if (!(cardForm?.holder || '').trim()) {
    return {
      valid: false,
      error: 'Ingresa el nombre del titular de la tarjeta.',
      cardLast4: '',
    }
  }

  return {
    valid: true,
    error: '',
    cardLast4: cleanNumber.slice(-4),
  }
}

/**
 * Formulario de tarjeta de crédito/débito simulada con formateo y validación de formato.
 */
export default function CardPaymentForm({ cardForm, onFieldChange }) {
  const handleCardNumberChange = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 16)
    const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
    onFieldChange('number', formatted)
  }

  const handleExpiryChange = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
    onFieldChange('expiry', formatted)
  }

  const handleCvvChange = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 3)
    onFieldChange('cvv', digits)
  }

  return (
    <div className="bg-white border border-[#101010]/20 p-6 space-y-5">
      <div className="pb-3 border-b border-[#101010]/15 flex items-center justify-between">
        <h3 className="font-serif-classic text-xl uppercase text-[#101010]">
          Datos de Tarjeta (Simulado)
        </h3>
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#6F1D1B] font-bold">
          Solo validación de formato
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor="card-number"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-1.5 font-semibold"
          >
            Número de Tarjeta (16 dígitos) *
          </label>
          <input
            id="card-number"
            type="text"
            inputMode="numeric"
            value={cardForm.number}
            onChange={(e) => handleCardNumberChange(e.target.value)}
            placeholder="4532 0000 0000 1234"
            className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="card-expiry"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-1.5 font-semibold"
            >
              Vencimiento (MM/AA) *
            </label>
            <input
              id="card-expiry"
              type="text"
              inputMode="numeric"
              value={cardForm.expiry}
              onChange={(e) => handleExpiryChange(e.target.value)}
              placeholder="12/28"
              className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
          <div>
            <label
              htmlFor="card-cvv"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-1.5 font-semibold"
            >
              CVV (3 dígitos) *
            </label>
            <input
              id="card-cvv"
              type="password"
              inputMode="numeric"
              value={cardForm.cvv}
              onChange={(e) => handleCvvChange(e.target.value)}
              placeholder="123"
              className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="card-holder"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-1.5 font-semibold"
          >
            Nombre en la Tarjeta *
          </label>
          <input
            id="card-holder"
            type="text"
            value={cardForm.holder}
            onChange={(e) => onFieldChange('holder', e.target.value)}
            placeholder="VALERIA MENDOZA"
            className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>
      </div>
    </div>
  )
}
