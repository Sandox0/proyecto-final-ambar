import React, { useState, useMemo } from 'react'
import {
  CreditCard,
  Smartphone,
  Building2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings'
import SimulatedQrPanel from './SimulatedQrPanel'
import CardPaymentForm, { validateCardForm } from './CardPaymentForm'

const PAYMENT_METHODS = [
  {
    id: 'tarjeta',
    label: 'Tarjeta',
    subtitle: 'Crédito / Débito (simulado)',
    icon: CreditCard,
  },
  {
    id: 'yape',
    label: 'Yape',
    subtitle: 'QR y número simulado',
    icon: Smartphone,
  },
  {
    id: 'plin',
    label: 'Plin',
    subtitle: 'QR y número simulado',
    icon: Smartphone,
  },
  {
    id: 'transferencia',
    label: 'Transferencia',
    subtitle: 'Cuenta bancaria simulada',
    icon: Building2,
  },
]

/**
 * PaymentStep (Paso 5 del Wizard — Pago Simulado para Prototipo):
 * - Aviso explícito: "Pago simulado para prototipo, no se realiza ningún cobro real".
 * - Fórmula exacta: Total ahora = 50% del total de platos; Pendiente en local = otro 50% del total de platos.
 * - 4 métodos obligatorios: Tarjeta (validación de formato, solo últimos 4 dígitos), Yape, Plin, Transferencia.
 */
export default function PaymentStep({
  guests = 2,
  items = [],
  preOrderSubtotal = 0,
  paymentMethod = '',
  onSelectPaymentMethod,
  onConfirmPayment,
  onBack,
  isSubmitting = false,
  errorMessage = '',
}) {
  const [cardForm, setCardForm] = useState({
    number: '',
    expiry: '',
    cvv: '',
    holder: '',
  })
  const [validationError, setValidationError] = useState('')

  const { calculatePaymentBreakdown } = useRestaurantSettings()
  const guestsCount = Number(guests || 2)
  const {
    dishesSubtotal,
    dishesAdvance,
    amountPaid,
    amountPending,
    dishAdvancePercent,
  } = useMemo(
    () => calculatePaymentBreakdown(preOrderSubtotal, guestsCount),
    [calculatePaymentBreakdown, preOrderSubtotal, guestsCount]
  )

  const handleCardFieldChange = (field, value) => {
    setCardForm((prev) => ({ ...prev, [field]: value }))
    if (validationError) setValidationError('')
  }

  const validateAndSubmit = (e) => {
    e.preventDefault()
    setValidationError('')

    if (!paymentMethod) {
      setValidationError('Debes seleccionar un método de pago simulado antes de continuar.')
      return
    }

    let cardLast4 = ''
    if (paymentMethod === 'tarjeta') {
      const cardCheck = validateCardForm(cardForm)
      if (!cardCheck.valid) {
        setValidationError(cardCheck.error)
        return
      }
      // Guardar exclusivamente los últimos 4 dígitos
      cardLast4 = cardCheck.cardLast4
    }

    onConfirmPayment({
      paymentMethod,
      cardLast4,
      amountPaid,
      amountPending,
      paymentStatus: 'pagado_simulado',
    })
  }

  return (
    <form onSubmit={validateAndSubmit} className="space-y-10 font-golos text-[#101010]">
      {/* AVISO OBLIGATORIO DE PAGO SIMULADO */}
      <div
        role="note"
        className="p-4 sm:p-5 bg-[#101010] text-[#F3F3F3] border-l-4 border-[#6F1D1B] flex items-center gap-3 text-xs sm:text-sm font-mono"
      >
        <ShieldAlert className="w-5 h-5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
        <strong className="font-semibold">
          Pago simulado para prototipo, no se realiza ningún cobro real
        </strong>
      </div>

      {/* Errores de validación o de servidor/aforo */}
      {(validationError || errorMessage) && (
        <div
          role="alert"
          className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>{validationError || errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* COLUMNA IZQUIERDA: SELECCIÓN DE MÉTODO DE PAGO SIMULADO (7 COLS) */}
        <div className="lg:col-span-7 space-y-8">
          <fieldset className="border-0 p-0 m-0 space-y-4">
            <div className="pb-3 border-b border-[#101010]/15">
              <legend className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
                Elige un Método Simulado
              </legend>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon
                const isSelected = paymentMethod === method.id
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => {
                      onSelectPaymentMethod(method.id)
                      if (validationError) setValidationError('')
                    }}
                    aria-pressed={isSelected}
                    className={`p-4 border text-left transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 flex items-start gap-3 ${
                      isSelected
                        ? 'bg-[#101010] text-[#F3F3F3] border-[#6F1D1B] ring-1 ring-[#6F1D1B]'
                        : 'bg-white hover:bg-[#F3F3F3] text-[#101010] border-[#101010]/20'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        isSelected ? 'text-[#F3F3F3]' : 'text-[#6F1D1B]'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-serif-classic text-lg uppercase block leading-tight">
                        {method.label}
                      </span>
                      <span
                        className={`text-[11px] font-mono block mt-0.5 ${
                          isSelected ? 'text-[#919191]' : 'text-[#101010]/65'
                        }`}
                      >
                        {method.subtitle}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {/* PANEL DE DETALLE DEL MÉTODO ELEGIDO */}
          {paymentMethod === 'tarjeta' && (
            <CardPaymentForm cardForm={cardForm} onFieldChange={handleCardFieldChange} />
          )}

          {paymentMethod === 'yape' && (
            <SimulatedQrPanel
              method="Yape"
              phoneNumber="999 000 000 (Ejemplo)"
              amount={amountPaid}
              qrLabel="QR simulado"
            />
          )}

          {paymentMethod === 'plin' && (
            <SimulatedQrPanel
              method="Plin"
              phoneNumber="999 111 111 (Ejemplo)"
              amount={amountPaid}
              qrLabel="QR simulado"
            />
          )}

          {paymentMethod === 'transferencia' && (
            <div className="bg-white border border-[#101010]/20 p-6 space-y-3 text-xs font-mono">
              <span className="inline-block px-2 py-0.5 bg-[#6F1D1B] text-[#F3F3F3] text-[10px] uppercase tracking-wider font-bold">
                Transferencia Simulada (Prototipo)
              </span>
              <div className="divide-y divide-[#101010]/10 pt-1">
                <p className="py-2 flex justify-between gap-4">
                  <span className="text-[#101010]/70">Banco (simulado):</span>
                  <strong className="text-[#101010]">Banco Ejemplo Perú</strong>
                </p>
                <p className="py-2 flex justify-between gap-4">
                  <span className="text-[#101010]/70">Cuenta Soles (simulada):</span>
                  <strong className="text-[#101010]">000-0000000-0-00</strong>
                </p>
                <p className="py-2 flex justify-between gap-4">
                  <span className="text-[#101010]/70">CCI (simulado):</span>
                  <strong className="text-[#101010]">000-000-000000000000-00</strong>
                </p>
                <p className="py-2 flex justify-between gap-4">
                  <span className="text-[#101010]/70">Titular (simulado):</span>
                  <strong className="text-[#101010]">Ámbar Prototipo S.A.C.</strong>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: DESGLOSE COMPLETO DEL PAGO (5 COLS) */}
        <aside className="lg:col-span-5 bg-[#101010] text-[#F3F3F3] p-6 sm:p-8 border border-[#F3F3F3]/15 space-y-6">
          <div className="border-b border-[#F3F3F3]/15 pb-4">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#919191] block mb-1">
              Desglose de Cobro Simulado
            </span>
            <h3 className="font-serif-classic text-2xl uppercase tracking-tight text-[#F3F3F3]">
              Resumen de Pago
            </h3>
          </div>

          <div className="space-y-3 text-xs font-mono divide-y divide-[#F3F3F3]/10">
            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Subtotal de platos ({items.length} ítems):</span>
              <strong className="text-[#F3F3F3]">S/ {dishesSubtotal}</strong>
            </div>

            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Pago ahora ({dishAdvancePercent}% del total de platos):</span>
              <strong className="text-[#F3F3F3]">S/ {dishesAdvance}</strong>
            </div>

            <div className="pt-3 flex justify-between items-baseline">
              <span className="uppercase tracking-wider text-[#F3F3F3] font-bold">
                Total a pagar ahora:
              </span>
              <strong className="text-2xl text-[#F3F3F3]">S/ {amountPaid}</strong>
            </div>

            <div className="pt-3 flex justify-between items-center text-[#919191]">
              <span>Saldo pendiente en el local ({100 - dishAdvancePercent}% del total de platos):</span>
              <strong className="text-[#F3F3F3]">S/ {amountPending}</strong>
            </div>
          </div>
        </aside>
      </div>

      {/* NAVEGACIÓN Y CONFIRMACIÓN */}
      <div className="pt-6 border-t border-[#101010]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 border border-[#101010]/30 hover:border-[#101010] text-[#101010] text-xs uppercase tracking-[0.2em] font-medium transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Datos del Titular</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer disabled:opacity-50"
        >
          <span>{isSubmitting ? 'Procesando Reserva...' : 'Confirmar Pago Simulado y Reservar'}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
