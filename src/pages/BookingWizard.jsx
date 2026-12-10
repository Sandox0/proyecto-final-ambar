import React from 'react'
import { AlertCircle, ArrowRight } from 'lucide-react'
import { useBookingWizard } from '../hooks/useBookingWizard'
import DateSelector from '../components/client/DateSelector'
import TableStep from '../components/client/TableStep'
import PreOrderSelector from '../components/client/PreOrderSelector'
import ReservationForm from '../components/client/ReservationForm'
import PaymentStep from '../components/client/PaymentStep'

const WIZARD_STEPS = [
  { id: 1, label: '01 • FECHA & TURNO' },
  { id: 2, label: '02 • MESA & ZONA' },
  { id: 3, label: '03 • PRE-PEDIDO' },
  { id: 4, label: '04 • DATOS' },
  { id: 5, label: '05 • PAGO' },
  { id: 6, label: '06 • VOUCHER', indicatorOnly: true },
]

export default function BookingWizard() {
  const {
    currentStep,
    reservationState,
    isSubmitting,
    submissionError,
    step1Error,
    step2Error,
    collisionWarning,
    tableAlert,
    showApiFallbackNotice,
    occupiedTableIds,
    preOrderSubtotal,
    isStep1NextDisabled,
    getAvailability,
    goToStep,
    handleFieldChange,
    handleDateChange,
    handleTimeChange,
    handleGuestsChange,
    handleZoneChange,
    handleSelectPaymentMethod,
    handleSelectTable,
    handleUpdateItemQuantity,
    handleProceedToStep2,
    handleProceedToStep3,
    handleProceedToPayment,
    handleConfirmPayment,
  } = useBookingWizard()

  return (
    <div className="w-full bg-[#F3F3F3] text-[#101010] font-golos py-12 px-6 sm:px-12 lg:px-20 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* ENCABEZADO EDITORIAL DEL ASISTENTE */}
        <header className="pb-8 border-b border-[#101010]/20 space-y-6">
          <div className="space-y-4">
            <div>
              <h1 className="font-serif-classic text-4xl sm:text-6xl uppercase tracking-tight text-[#101010]">
                Reserva tu Mesa
              </h1>
              <p className="text-sm sm:text-base text-[#101010]/75 font-serif-classic italic mt-2 max-w-xl">
                "Un recorrido sensorial a través de la geografía, fermentos y cocina viva del Perú."
              </p>
            </div>

            <nav
              aria-label="Progreso de la reserva"
              className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-mono pt-2"
            >
              {WIZARD_STEPS.map((step, index) => {
                const isActive = currentStep === step.id
                const isCompleted = currentStep > step.id && !step.indicatorOnly
                const canClick = isCompleted

                return (
                  <React.Fragment key={step.id}>
                    {step.indicatorOnly ? (
                      <div className="px-3 py-2 border bg-white/30 text-[#101010]/40 border-[#101010]/10">
                        {step.label}
                      </div>
                    ) : canClick ? (
                      <button
                        type="button"
                        onClick={() => goToStep(step.id)}
                        aria-label={`Volver al paso ${step.id}: ${step.label}`}
                        className="px-3 py-2 border bg-white hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/25 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2"
                      >
                        {step.label}
                      </button>
                    ) : (
                      <div
                        aria-current={isActive ? 'step' : undefined}
                        className={`px-3 py-2 border transition-all ${
                          isActive
                            ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] font-bold'
                            : 'bg-white/50 text-[#101010]/50 border-[#101010]/15'
                        }`}
                      >
                        {step.label}
                      </div>
                    )}

                    {index < WIZARD_STEPS.length - 1 && (
                      <span className="text-[#101010]/40" aria-hidden="true">
                        —
                      </span>
                    )}
                  </React.Fragment>
                )
              })}
            </nav>
          </div>
        </header>

        {/* AVISO DISCRETO DE RESPALDO LOCAL */}
        {showApiFallbackNotice && (
          <p className="text-[11px] font-mono text-[#101010]/65">
            API no disponible, usando datos locales
          </p>
        )}

        {/* ALERTA DE COLISIÓN O AFORO MÁXIMO */}
        {collisionWarning && (
          <div
            role="alert"
            aria-live="polite"
            className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
          >
            <span className="font-bold uppercase tracking-wider text-[#6F1D1B]">Aviso de Aforo:</span>
            <span>{collisionWarning}</span>
          </div>
        )}

        {/* ERROR DE VALIDACIÓN DEL PASO 1 */}
        {step1Error && (
          <div
            role="alert"
            className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
            <span>{step1Error}</span>
          </div>
        )}

        {/* CONTENIDO DEL WIZARD */}
        <main className="space-y-8">
          {currentStep === 1 && (
            <div className="space-y-12">
              <DateSelector
                selectedDate={reservationState.date}
                onDateChange={handleDateChange}
                selectedTime={reservationState.time}
                onTimeChange={handleTimeChange}
                getAvailability={getAvailability}
              />

              <div className="pt-8 border-t border-[#101010]/20 flex justify-end">
                <button
                  type="button"
                  onClick={handleProceedToStep2}
                  disabled={isStep1NextDisabled}
                  className="inline-flex items-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Continuar a Mesa y Zona</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <TableStep
              guests={reservationState.guests}
              zone={reservationState.zone}
              tableId={reservationState.tableId}
              occupiedTableIds={occupiedTableIds}
              tableAlert={tableAlert}
              stepError={step2Error}
              onGuestsChange={handleGuestsChange}
              onZoneChange={handleZoneChange}
              onSelectTable={handleSelectTable}
              onBack={() => goToStep(1)}
              onNext={handleProceedToStep3}
            />
          )}

          {currentStep === 3 && (
            <PreOrderSelector
              items={reservationState.items}
              onUpdateItemQuantity={handleUpdateItemQuantity}
              onBack={() => goToStep(2)}
              onNext={() => goToStep(4)}
            />
          )}

          {currentStep === 4 && (
            <ReservationForm
              formData={reservationState}
              onChange={handleFieldChange}
              onSubmit={handleProceedToPayment}
              onBack={() => goToStep(3)}
              onGoToPreOrder={() => goToStep(3)}
              selectedDate={reservationState.date}
              selectedTime={reservationState.time}
              isSubmitting={isSubmitting}
              errorMessage={submissionError}
            />
          )}

          {currentStep === 5 && (
            <PaymentStep
              guests={reservationState.guests}
              items={reservationState.items}
              preOrderSubtotal={preOrderSubtotal}
              paymentMethod={reservationState.paymentMethod}
              onSelectPaymentMethod={handleSelectPaymentMethod}
              onConfirmPayment={handleConfirmPayment}
              onBack={() => goToStep(4)}
              isSubmitting={isSubmitting}
              errorMessage={submissionError}
            />
          )}
        </main>

        {/* PIE TÉCNICO DE CONDICIONES */}
        <footer className="pt-8 border-t border-[#101010]/15 flex flex-wrap items-center justify-between gap-4 text-[11px] font-mono text-[#101010]/70">
          <div className="flex items-center gap-6">
            <span>Cancelación gratuita hasta 24h antes</span>
            <span>•</span>
            <span>Atención a restricciones alimentarias</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
