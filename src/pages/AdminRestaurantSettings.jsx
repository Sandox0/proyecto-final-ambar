import React, { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { useRestaurantSettings } from '../hooks/useRestaurantSettings'
import SettingsHoursForm from '../components/admin/SettingsHoursForm'
import SettingsPaymentForm from '../components/admin/SettingsPaymentForm'
import SettingsInfoForm from '../components/admin/SettingsInfoForm'
import SettingsBlockedDatesForm from '../components/admin/SettingsBlockedDatesForm'

/**
 * AdminRestaurantSettings (/admin/ajustes):
 * - Panel unificado para editar horarios, fórmula de pago simulado, datos del restaurante y fechas bloqueadas.
 * - No toca /admin/configuracion (cambio de contraseña).
 */
export default function AdminRestaurantSettings() {
  const {
    settings,
    addTimeSlot,
    removeTimeSlot,
    updateOpeningHours,
    updatePaymentFormula,
    updateRestaurantInfo,
    addBlockedDate,
    removeBlockedDate,
  } = useRestaurantSettings()

  const [errorAlert, setErrorAlert] = useState('')
  const [notification, setNotification] = useState('')

  const showSuccess = (msg) => {
    setErrorAlert('')
    setNotification(msg)
    setTimeout(() => setNotification(''), 3500)
  }

  const showError = (msg) => {
    setNotification('')
    setErrorAlert(msg)
  }

  return (
    <div className="space-y-8 font-golos text-[#101010]">
      {/* Encabezado */}
      <div className="pb-6 border-b border-[#101010]/15 space-y-2">
        <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
          Ajustes del Restaurante
        </h1>
        <p className="text-xs text-[#101010]/70">
          Configura horarios, fórmula de pago simulado, datos de contacto y fechas cerradas. Los cambios aplican en vivo sin recargar.
        </p>
      </div>

      {errorAlert && (
        <div
          role="alert"
          className="p-4 border-l-4 border-[#6F1D1B] bg-[#6F1D1B]/10 border border-[#6F1D1B]/30 text-[#6F1D1B] text-xs font-mono flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2 font-bold">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{errorAlert}</span>
          </span>
          <button
            type="button"
            onClick={() => setErrorAlert('')}
            aria-label="Cerrar error"
            className="font-bold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            ✕
          </button>
        </div>
      )}

      {notification && (
        <div
          role="status"
          className="p-4 border-l-4 border-[#6F1D1B] bg-white border border-[#101010]/20 text-[#101010] text-xs font-mono flex items-center justify-between"
        >
          <span className="font-semibold">✓ {notification}</span>
          <button
            type="button"
            onClick={() => setNotification('')}
            aria-label="Cerrar notificación"
            className="text-[#101010]/60 hover:text-[#101010] font-bold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SettingsHoursForm
          openingTime={settings.openingTime}
          closingTime={settings.closingTime}
          onSaveHours={updateOpeningHours}
          timeSlots={settings.timeSlots}
          onAddTimeSlot={addTimeSlot}
          onRemoveTimeSlot={removeTimeSlot}
          onSuccess={showSuccess}
          onError={showError}
        />

        <SettingsPaymentForm
          initialDishAdvancePercent={settings.dishAdvancePercent}
          initialDepositPerGuest={settings.depositPerGuest}
          onSavePayment={updatePaymentFormula}
          onSuccess={showSuccess}
          onError={showError}
        />

        <SettingsInfoForm
          initialInfo={{
            contactEmail: settings.contactEmail,
            contactPhone: settings.contactPhone,
            address: settings.address,
            maxGuestsPerReservation: settings.maxGuestsPerReservation,
            largeGroupMessage: settings.largeGroupMessage,
          }}
          onSaveInfo={updateRestaurantInfo}
          onSuccess={showSuccess}
          onError={showError}
        />

        <SettingsBlockedDatesForm
          blockedDates={settings.blockedDates}
          onAddBlockedDate={addBlockedDate}
          onRemoveBlockedDate={removeBlockedDate}
          onSuccess={showSuccess}
          onError={showError}
        />
      </div>
    </div>
  )
}
