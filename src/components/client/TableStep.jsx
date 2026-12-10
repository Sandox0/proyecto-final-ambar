import React from 'react'
import { AlertCircle, ArrowLeft, ArrowRight } from 'lucide-react'
import { SALON_ZONES } from '../../data/tables'
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings'
import TableSelector from './TableSelector'

/**
 * TableStep (Paso 2 del Wizard):
 * - 01: Selección de cantidad de comensales (1 a 6).
 * - 02: Selección de zona del salón.
 * - 03: Plano del salón filtrado por zona con tramo exacto.
 */
export default function TableStep({
  guests,
  zone,
  tableId,
  occupiedTableIds = [],
  tableAlert = '',
  stepError = '',
  onGuestsChange,
  onZoneChange,
  onSelectTable,
  onBack,
  onNext,
}) {
  const { settings } = useRestaurantSettings()
  const maxGuests = Number(settings.maxGuestsPerReservation || 6)
  const guestsOptions = Array.from({ length: maxGuests }, (_, idx) => idx + 1)

  return (
    <div className="space-y-12 font-golos text-[#101010]">
      {stepError && (
        <div
          role="alert"
          className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>{stepError}</span>
        </div>
      )}

      {/* SECCIÓN 01 • NÚMERO DE COMENSALES */}
      <fieldset className="border-0 p-0 m-0 space-y-4">
        <div className="pb-3 border-b border-[#101010]/15 flex items-center justify-between">
          <div>
            <legend className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
              Número de Comensales
            </legend>
          </div>
          <span className="text-[11px] font-mono text-[#101010]/60 hidden sm:inline">
            Máximo {maxGuests} por reserva online
          </span>
        </div>

        <p className="text-xs text-[#101010]/70">
          {settings.largeGroupMessage}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {guestsOptions.map((num) => {
            const isSelected = Number(guests) === num
            return (
              <button
                key={num}
                type="button"
                onClick={() => onGuestsChange(num)}
                aria-pressed={isSelected}
                aria-label={`${num} comensales`}
                className={`w-12 h-12 border font-mono text-base font-bold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 ${
                  isSelected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] shadow-md ring-1 ring-[#6F1D1B]'
                    : 'bg-white hover:bg-[#F3F3F3] text-[#101010] border-[#101010]/20'
                }`}
              >
                {num}
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* SECCIÓN 02 • SELECTOR DE ZONA DEL SALÓN */}
      <fieldset className="border-0 p-0 m-0 space-y-4">
        <div className="pb-3 border-b border-[#101010]/15">
          <legend className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
            Elige la Zona
          </legend>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SALON_ZONES.map(({ name: zoneName }) => {
            const isSelected = zone === zoneName
            return (
              <button
                key={zoneName}
                type="button"
                onClick={() => onZoneChange(zoneName)}
                aria-pressed={isSelected}
                className={`p-3.5 border text-xs text-left transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 ${
                  isSelected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] font-semibold'
                    : 'bg-white hover:bg-[#F3F3F3] text-[#101010] border-[#101010]/20'
                }`}
              >
                <span className="font-mono block leading-snug">{zoneName}</span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* SECCIÓN 03 • PLANO DEL SALÓN */}
      <fieldset className="border-0 p-0 m-0 space-y-4">
        <div className="pb-3 border-b border-[#101010]/15 flex items-center justify-between">
          <div>
            <legend className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
              Elige tu Mesa
            </legend>
          </div>
          <span className="text-[11px] font-mono text-[#101010]/60 hidden sm:inline">
            {guests || 2} {(guests || 2) === 1 ? 'comensal' : 'comensales'}
          </span>
        </div>

        {tableAlert && (
          <div
            role="alert"
            className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 text-[#6F1D1B] shrink-0" aria-hidden="true" />
            <span>{tableAlert}</span>
          </div>
        )}

        <TableSelector
          guests={guests}
          selectedZone={zone}
          selectedTableId={tableId}
          occupiedTableIds={occupiedTableIds}
          onSelectTable={onSelectTable}
        />
      </fieldset>

      {/* NAVEGACIÓN DEL PASO 2 */}
      <div className="pt-6 border-t border-[#101010]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 border border-[#101010]/30 hover:border-[#101010] text-[#101010] text-xs uppercase tracking-[0.2em] font-medium transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Fecha y Turno</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
        >
          <span>Continuar a Carta / Pre-pedido</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
