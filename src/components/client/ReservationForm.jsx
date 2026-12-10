import React, { useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { calculatePreOrderSubtotal } from '../../utils/pricing'
import { DEFAULT_SALON_ZONE, getZoneImage } from '../../data/tables'

/**
 * ReservationForm (Paso 4 del Wizard — Datos del Titular):
 * - Solicita identificación del titular y restricciones/alergias.
 * - Muestra resumen lateral en vivo con fecha, turno, zona, mesa, comensales y pre-pedido.
 * - Sin selector de menú fijo ni cobro/pago todavía.
 */
export default function ReservationForm({
  formData,
  onChange,
  onSubmit,
  onBack,
  onGoToPreOrder,
  selectedDate,
  selectedTime,
  isSubmitting = false,
  errorMessage = '',
}) {
  const [touched, setTouched] = useState({})

  const preOrderItems = formData.items || []
  const preOrderSubtotal = calculatePreOrderSubtotal(preOrderItems)
  const selectedZone = formData.zone || formData.tableLocation || DEFAULT_SALON_ZONE
  const zoneImage = getZoneImage(selectedZone)

  // Validaciones de formulario
  const errors = {
    customerName: !formData.customerName?.trim() ? 'El nombre completo es requerido.' : '',
    email: !formData.email?.trim()
      ? 'El correo electrónico es requerido.'
      : !/\S+@\S+\.\S+/.test(formData.email)
      ? 'Ingresa un correo electrónico con formato válido.'
      : '',
    phone: !formData.phone?.trim()
      ? 'El teléfono de contacto es requerido.'
      : !/^[0-9+\s()-]{7,20}$/.test(formData.phone.trim())
      ? 'Ingresa un teléfono válido (7 a 20 dígitos, puede incluir +, espacios o guiones).'
      : '',
  }

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({
      customerName: true,
      email: true,
      phone: true,
    })

    const hasErrors = Object.values(errors).some((err) => !!err)
    if (!hasErrors) {
      onSubmit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="font-golos text-[#101010]">
      {/* Mensaje de error general del servidor o colisión de mesa */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-8 p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* COLUMNA PRINCIPAL: DATOS DEL TITULAR Y RESTRICCIONES (8 COLS) */}
        <div className="lg:col-span-8 space-y-12">
          {/* SECCIÓN 01 • DATOS DEL TITULAR */}
          <div className="space-y-6">
            <div className="pb-3 border-b border-[#101010]/15">
              <h2 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
                Datos del Titular
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Nombre Completo */}
              <div>
                <label
                  htmlFor="customerName"
                  className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
                >
                  Nombre Completo *
                </label>
                <input
                  id="customerName"
                  type="text"
                  autoComplete="name"
                  value={formData.customerName || ''}
                  onChange={(e) => onChange('customerName', e.target.value)}
                  onBlur={() => handleBlur('customerName')}
                  placeholder="Ej. Valeria Mendoza"
                  aria-required="true"
                  aria-invalid={touched.customerName && !!errors.customerName ? 'true' : 'false'}
                  aria-describedby={
                    touched.customerName && errors.customerName ? 'customerName-error' : undefined
                  }
                  className={`w-full px-4 py-3 border text-sm text-[#101010] bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                    touched.customerName && errors.customerName
                      ? 'border-[#6F1D1B] focus:border-[#6F1D1B]'
                      : 'border-[#101010]/25'
                  }`}
                />
                {touched.customerName && errors.customerName && (
                  <p id="customerName-error" role="alert" className="text-xs text-[#6F1D1B] font-mono mt-1.5">
                    {errors.customerName}
                  </p>
                )}
              </div>

              {/* Teléfono de Contacto */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
                >
                  Teléfono (WhatsApp) *
                </label>
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={formData.phone || ''}
                  onChange={(e) => onChange('phone', e.target.value)}
                  onBlur={() => handleBlur('phone')}
                  placeholder="+51 987 654 321"
                  aria-required="true"
                  aria-invalid={touched.phone && !!errors.phone ? 'true' : 'false'}
                  aria-describedby={touched.phone && errors.phone ? 'phone-error' : undefined}
                  className={`w-full px-4 py-3 border text-sm text-[#101010] bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                    touched.phone && errors.phone
                      ? 'border-[#6F1D1B] focus:border-[#6F1D1B]'
                      : 'border-[#101010]/25'
                  }`}
                />
                {touched.phone && errors.phone && (
                  <p id="phone-error" role="alert" className="text-xs text-[#6F1D1B] font-mono mt-1.5">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Correo Electrónico */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="email"
                  className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
                >
                  Correo Electrónico (para voucher digital) *
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email || ''}
                  onChange={(e) => onChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="valeria@ejemplo.com"
                  aria-required="true"
                  aria-invalid={touched.email && !!errors.email ? 'true' : 'false'}
                  aria-describedby={touched.email && errors.email ? 'email-error' : undefined}
                  className={`w-full px-4 py-3 border text-sm text-[#101010] bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                    touched.email && errors.email
                      ? 'border-[#6F1D1B] focus:border-[#6F1D1B]'
                      : 'border-[#101010]/25'
                  }`}
                />
                {touched.email && errors.email && (
                  <p id="email-error" role="alert" className="text-xs text-[#6F1D1B] font-mono mt-1.5">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SECCIÓN 02 • RESTRICCIONES ALIMENTARIAS */}
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#101010]/15">
              <label
                htmlFor="notes"
                className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010] block"
              >
                Restricciones &amp; Alergias
              </label>
            </div>
            <textarea
              id="notes"
              rows="3"
              value={formData.notes || ''}
              onChange={(e) => onChange('notes', e.target.value)}
              placeholder="Ej. Celebración de aniversario. Un comensal celíaco."
              className="w-full px-4 py-3 border border-[#101010]/25 text-sm text-[#101010] bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] resize-none placeholder:text-[#767676]"
            ></textarea>
          </div>

          {/* BOTONES DE NAVEGACIÓN Y CONFIRMACIÓN */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#101010]/15">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 border border-[#101010]/30 hover:border-[#101010] text-[#101010] text-xs uppercase tracking-[0.2em] font-medium transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver a Pre-pedido</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Procesando...' : 'Continuar a Pago Simulado'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* COLUMNA LATERAL: PANEL OSCURO DE RESUMEN EN VIVO (4 COLS) */}
        <aside className="lg:col-span-4 bg-[#101010] text-[#F3F3F3] p-6 sm:p-8 border border-[#F3F3F3]/15 lg:sticky lg:top-28 space-y-6">
          <div className="border-b border-[#F3F3F3]/15 pb-4">
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#919191] block mb-1">
              Ficha Resumen
            </span>
            <h3 className="font-serif-classic text-2xl uppercase tracking-tight text-[#F3F3F3]">
              Tu Mesa en Ámbar
            </h3>
          </div>

          <div className="relative h-40 overflow-hidden bg-[#181818] border border-[#F3F3F3]/10">
            <img
              src={zoneImage}
              alt={`${selectedZone} en el salón de Ámbar`}
              loading="lazy"
              className="w-full h-full object-cover grayscale contrast-125"
            />
            <div className="absolute bottom-0 inset-x-0 p-3 bg-black/85">
              <span className="text-[10px] font-mono text-[#F3F3F3] tracking-wider uppercase">
                {selectedZone}
              </span>
            </div>
          </div>

          {/* Datos técnicos del turno y mesa */}
          <div className="space-y-3 text-xs font-mono divide-y divide-[#F3F3F3]/10">
            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Fecha:</span>
              <strong className="text-[#F3F3F3]">{selectedDate}</strong>
            </div>
            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Horario:</span>
              <strong className="text-[#F3F3F3]">{selectedTime} hrs</strong>
            </div>
            <div className="pt-2 flex justify-between items-start gap-3 text-[#919191]">
              <span>Zona:</span>
              <strong className="text-[#F3F3F3] text-right">
                {formData.zone || formData.tableLocation || 'Salón Principal (Luz Cenital)'}
              </strong>
            </div>
            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Mesa:</span>
              <strong className="text-[#F3F3F3]">{formData.tableName || 'Por asignar'}</strong>
            </div>
            <div className="pt-2 flex justify-between items-center text-[#919191]">
              <span>Comensales:</span>
              <strong className="text-[#F3F3F3]">{formData.guests || 2} personas</strong>
            </div>
          </div>

          {/* Resumen del Pre-pedido */}
          <div className="pt-4 border-t border-[#F3F3F3]/15 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#919191]">Pre-pedido</span>
              <strong className="text-[#F3F3F3]">S/ {preOrderSubtotal}</strong>
            </div>

            {preOrderItems.length === 0 ? (
              <p className="text-[11px] font-mono text-[#919191]">Sin pre-pedido</p>
            ) : (
              <ul className="space-y-1.5 text-[11px] font-mono text-[#F3F3F3]/85 max-h-40 overflow-y-auto">
                {preOrderItems.map((entry) => (
                  <li key={entry.id} className="flex justify-between gap-2">
                    <span className="truncate">
                      {entry.quantity}× {entry.name}
                    </span>
                    <span className="shrink-0">S/ {entry.subtotal}</span>
                  </li>
                ))}
              </ul>
            )}

            {onGoToPreOrder && (
              <button
                type="button"
                onClick={onGoToPreOrder}
                className="w-full py-2.5 border border-[#F3F3F3]/25 hover:border-[#F3F3F3] text-[#F3F3F3] text-[11px] font-mono uppercase tracking-[0.15em] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer"
              >
                Modificar Pre-pedido
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-[#F3F3F3]/10 text-[11px] text-[#919191] font-mono space-y-1">
            <p>• Cancelación gratuita hasta 24h antes.</p>
          </div>
        </aside>
      </div>
    </form>
  )
}
