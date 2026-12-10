import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { Sun, Moon, AlertCircle, Check, Lock } from 'lucide-react'
import { useEditableTables } from '../../hooks/useEditableTables'
import { useRestaurantSettings } from '../../hooks/useRestaurantSettings'
import { LIMA_TIMEZONE, getTodayInLima } from '../../utils/limaTime'
import { validateStep1Slot } from '../../utils/bookingValidation'

/**
 * DateSelector (Paso 1 del Wizard - Estilo Editorial Étage):
 * - Lista editorial de fechas y turnos estructurada sin cajas flotantes genéricas.
 * - Turnos agotados tratados como estado operativo (Agotado 10/10 mesas) y con indicación
 *   del siguiente turno libre visible.
 * - Tipografía Old Standard TT (titulares) y Golos Text (cuerpo), paleta #6F1D1B / #101010 / #F3F3F3.
 * - Accesibilidad completa: navegación por teclado, contraste >= 4.5:1 y foco visible.
 */
export default function DateSelector({
  selectedDate,
  onDateChange,
  selectedTime,
  onTimeChange,
  getAvailability,
}) {
  const { totalActiveTables } = useEditableTables()
  const { settings } = useRestaurantSettings()
  const [nowTick, setNowTick] = useState(() => Date.now())

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNowTick(Date.now())
    }, 30000)
    return () => clearInterval(intervalId)
  }, [])

  const currentNow = useMemo(() => new Date(nowTick), [nowTick])
  const todayLima = useMemo(() => getTodayInLima(currentNow), [currentNow])
  const dateValidation = useMemo(
    () =>
      validateStep1Slot({
        date: selectedDate,
        time: '',
        blockedDates: settings.blockedDates,
        now: currentNow,
      }),
    [selectedDate, settings.blockedDates, currentNow]
  )
  const isPastSelected = dateValidation.isPastDate
  const isDateBlocked = dateValidation.isBlockedDate

  // Corregir automáticamente si la fecha seleccionada está vacía o es anterior a hoy en Lima
  useEffect(() => {
    if (!selectedDate || selectedDate < todayLima) {
      onDateChange(todayLima)
    }
  }, [selectedDate, todayLima, onDateChange])

  // Próximos 10 días desde hoy en America/Lima para la franja editorial
  const upcomingDays = useMemo(() => {
    const days = []
    const [baseYear, baseMonth, baseDay] = todayLima.split('-').map(Number)

    for (let i = 0; i < 10; i++) {
      const d = new Date(Date.UTC(baseYear, baseMonth - 1, baseDay + i, 17, 0, 0))

      const year = d.getUTCFullYear()
      const month = String(d.getUTCMonth() + 1).padStart(2, '0')
      const day = String(d.getUTCDate()).padStart(2, '0')
      const isoDate = `${year}-${month}-${day}`

      const dayName = d.toLocaleDateString('es-ES', {
        weekday: 'short',
        timeZone: LIMA_TIMEZONE,
      })
      const dayNumber = d.getUTCDate()
      const monthName = d.toLocaleDateString('es-ES', {
        month: 'short',
        timeZone: LIMA_TIMEZONE,
      })

      days.push({
        isoDate,
        dayName: dayName.toUpperCase().replace('.', ''),
        dayNumber,
        monthName: monthName.toUpperCase().replace('.', ''),
      })
    }
    return days
  }, [todayLima])

  // Deseleccionar turno si la fecha cambia y el horario actual está agotado, bloqueado o ya pasó
  useEffect(() => {
    if (selectedDate && selectedTime) {
      const slotCheck = validateStep1Slot({
        date: selectedDate,
        time: selectedTime,
        blockedDates: settings.blockedDates,
        now: currentNow,
      })
      if (!slotCheck.isValid) {
        onTimeChange('')
        return
      }
      if (getAvailability) {
        const slotAvail = getAvailability(selectedDate, selectedTime)
        if (slotAvail.isFull || !slotAvail.isAvailable) {
          onTimeChange('')
        }
      }
    }
  }, [
    selectedDate,
    selectedTime,
    settings.blockedDates,
    currentNow,
    getAvailability,
    onTimeChange,
  ])

  // Agrupación de turnos entre Almuerzo y Cena desde useRestaurantSettings
  const allSlots = settings.timeSlots
  const lunchSlots = useMemo(
    () => allSlots.filter((slot) => parseInt(slot.split(':')[0], 10) < 17),
    [allSlots]
  )
  const dinnerSlots = useMemo(
    () => allSlots.filter((slot) => parseInt(slot.split(':')[0], 10) >= 17),
    [allSlots]
  )

  // Encontrar el siguiente horario disponible para un turno agotado
  const getNextAvailableSlot = useCallback(
    (currentSlot) => {
      if (!getAvailability || isDateBlocked || isPastSelected) return null
      const currentIndex = allSlots.indexOf(currentSlot)
      for (let i = currentIndex + 1; i < allSlots.length; i++) {
        const next = allSlots[i]
        const nextCheck = validateStep1Slot({
          date: selectedDate,
          time: next,
          blockedDates: settings.blockedDates,
          now: currentNow,
        })
        if (!nextCheck.isValid) continue
        const avail = getAvailability(selectedDate, next)
        if (!avail.isFull && avail.isAvailable) {
          return next
        }
      }
      return null
    },
    [
      allSlots,
      getAvailability,
      isDateBlocked,
      isPastSelected,
      settings.blockedDates,
      currentNow,
      selectedDate,
    ]
  )

  // Renderizador de botón de turno horario
  const renderSlotButton = (slot) => {
    const availability = getAvailability
      ? getAvailability(selectedDate, slot)
      : { isAvailable: true, availableTables: totalActiveTables, isFull: false, totalReservations: 0 }

    const slotCheck = validateStep1Slot({
      date: selectedDate,
      time: slot,
      blockedDates: settings.blockedDates,
      now: currentNow,
    })
    const isPastSlot = slotCheck.isPastTime
    const isSoldOut =
      slotCheck.isBlockedDate ||
      slotCheck.isPastDate ||
      availability.isFull ||
      !availability.isAvailable
    const isDisabled = !slotCheck.isValid || isSoldOut
    const isSelected = selectedTime === slot && !isDisabled
    const nextSlot = isSoldOut && !isPastSlot ? getNextAvailableSlot(slot) : null

    return (
      <button
        key={slot}
        type="button"
        disabled={isDisabled}
        onClick={() => !isDisabled && onTimeChange(slot)}
        aria-pressed={isSelected}
        aria-label={`Turno ${slot} hrs, ${
          isPastSlot
            ? 'Horario pasado, no disponible hoy'
            : isSoldOut
            ? `Agotado (${totalActiveTables} de ${totalActiveTables} mesas ocupadas). Próximo libre: ${nextSlot || 'consultar otra fecha'}`
            : `${availability.availableTables} mesas disponibles`
        }`}
        className={`group relative p-4 border text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 ${
          isDisabled
            ? 'bg-[#EAEAEA] text-[#767676] border-[#D0D0D0] cursor-not-allowed select-none opacity-80'
            : isSelected
            ? 'bg-[#6F1D1B] text-[#F3F3F3] border-[#6F1D1B] shadow-md cursor-pointer'
            : 'bg-white hover:bg-[#F3F3F3] text-[#101010] border-[#101010]/20 hover:border-[#6F1D1B] cursor-pointer'
        }`}
      >
        <div className="flex items-center justify-between font-mono">
          <span
            className={`text-lg font-bold tracking-tight ${
              isDisabled ? 'line-through text-[#767676]' : ''
            }`}
          >
            {slot} hrs
          </span>
          {isSelected && <Check className="w-4 h-4 text-[#F3F3F3]" aria-hidden="true" />}
          {!isPastSlot && isSoldOut && (
            <span
              className="text-[10px] font-mono uppercase tracking-widest text-[#6F1D1B] flex items-center gap-1"
              title="Aforo completo en este turno"
            >
              <Lock className="w-3 h-3 text-[#6F1D1B]" aria-hidden="true" />
              <span>Lleno</span>
            </span>
          )}
        </div>

        {/* Estado operativo (no como error, sino como disponibilidad real) */}
        <div className="mt-2 text-xs font-golos">
          {isPastSlot && !isDateBlocked ? (
            <span className="text-[#767676] font-medium block text-[11px] font-mono">
              No disponible
            </span>
          ) : isSoldOut ? (
            <div className="space-y-0.5">
              <span className="text-[#6F1D1B] font-semibold block text-[11px] font-mono">
                Agotado ({totalActiveTables}/{totalActiveTables} mesas)
              </span>
              {nextSlot ? (
                <span className="text-[#101010] text-[10px] font-mono block">
                  Próximo libre: <strong>{nextSlot} hrs</strong>
                </span>
              ) : (
                <span className="text-[#767676] text-[10px] font-mono block">
                  Sin cupos posteriores hoy
                </span>
              )}
            </div>
          ) : isSelected ? (
            <span className="text-[#F3F3F3] font-medium block text-[11px] font-mono">
              Turno Seleccionado
            </span>
          ) : availability.availableTables === 1 ? (
            <span className="text-[#6F1D1B] font-bold block text-[11px] font-mono">
              ¡Última mesa disponible!
            </span>
          ) : (
            <span className="text-[#101010]/70 font-mono text-[11px] block">
              {availability.availableTables} mesas libres
            </span>
          )}
        </div>
      </button>
    )
  }

  return (
    <div className="space-y-12 font-golos text-[#101010]">
      {/* 1. SELECCIÓN DE FECHA */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#101010]/15">
          <div>
            <h2 className="font-serif-classic text-3xl sm:text-4xl uppercase tracking-tight text-[#101010]">
              Selecciona la Fecha
            </h2>
          </div>

          {/* Selector de fecha nativo de respaldo */}
          <div className="flex items-center gap-2 font-mono text-xs text-[#101010]/80">
            <label htmlFor="custom-date" className="font-medium">
              Fecha específica:
            </label>
            <input
              id="custom-date"
              type="date"
              value={selectedDate && selectedDate >= todayLima ? selectedDate : todayLima}
              min={todayLima}
              onChange={(e) => {
                const nextDate = e.target.value
                if (!nextDate) return
                onDateChange(nextDate < todayLima ? todayLima : nextDate)
              }}
              className="px-3 py-1.5 border border-[#101010]/25 bg-white text-xs text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        {/* Franja editorial de días (cuadrícula austera y técnica) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {upcomingDays.map((item) => {
            const isSelected = selectedDate === item.isoDate
            const isPastDate = item.isoDate < todayLima
            const isDayClosed = settings.blockedDates.includes(item.isoDate)
            return (
              <button
                key={item.isoDate}
                type="button"
                disabled={isPastDate}
                onClick={() => !isPastDate && onDateChange(item.isoDate)}
                aria-pressed={isSelected}
                aria-label={`${item.dayName} ${item.dayNumber} de ${item.monthName}${isPastDate ? ', fecha pasada' : isDayClosed ? ', cerrado' : ''}`}
                className={`py-4 px-2 border text-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 ${
                  isPastDate
                    ? 'bg-[#EAEAEA] text-[#767676] border-[#101010]/15 cursor-not-allowed opacity-50'
                    : isSelected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] shadow-md ring-1 ring-[#6F1D1B] cursor-pointer'
                    : isDayClosed
                    ? 'bg-[#EAEAEA] text-[#767676] border-[#101010]/15 cursor-pointer'
                    : 'bg-white hover:bg-[#F3F3F3] text-[#101010] border-[#101010]/15 hover:border-[#101010] cursor-pointer'
                }`}
              >
                <span
                  className={`block text-[10px] font-mono tracking-widest font-semibold ${
                    isSelected ? 'text-[#F3F3F3]/80' : 'text-[#101010]/60'
                  }`}
                >
                  {item.dayName}
                </span>
                <span className="block font-serif-classic text-2xl sm:text-3xl font-normal my-1">
                  {item.dayNumber}
                </span>
                <span
                  className={`block text-[9px] tracking-widest font-mono uppercase ${
                    isDayClosed
                      ? 'text-[#6F1D1B] font-bold'
                      : isSelected
                      ? 'text-[#6F1D1B] font-bold'
                      : 'text-[#101010]/50'
                  }`}
                >
                  {isDayClosed ? 'Cerrado' : item.monthName}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. SELECCIÓN DE TURNO CON ESTADO CLARO */}
      <section className="space-y-8">
        <div className="pb-4 border-b border-[#101010]/15">
          <h2 className="font-serif-classic text-3xl sm:text-4xl uppercase tracking-tight text-[#101010]">
            Horarios Disponibles
          </h2>
          <p className="text-xs sm:text-sm text-[#101010]/70 mt-1 font-golos">
            Salón de {totalActiveTables} mesas activas por turno. Los bloques sin mesas libres muestran el siguiente horario disponible.
          </p>
        </div>

        {isDateBlocked && (
          <div
            role="alert"
            className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Fecha cerrada: el restaurante no atiende reservas el día <strong>{selectedDate}</strong>. Selecciona otra fecha disponible.
            </span>
          </div>
        )}

        {/* Turno Almuerzo */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.2em] text-[#101010] pb-2 border-b border-[#101010]/10">
            <Sun className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
            <span>Turno Almuerzo (13:00 — 15:30 hrs)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {lunchSlots.map(renderSlotButton)}
          </div>
        </div>

        {/* Turno Cena */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-[0.2em] text-[#101010] pb-2 border-b border-[#101010]/10">
            <Moon className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
            <span>Turno Cena (19:30 — 23:00 hrs)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {dinnerSlots.map(renderSlotButton)}
          </div>
        </div>
      </section>

      {/* Estado del turno seleccionado */}
      {selectedDate && selectedTime ? (
        <div className="p-5 bg-[#101010] text-[#F3F3F3] border border-[#F3F3F3]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 border border-[#6F1D1B] bg-[#6F1D1B]/30 flex items-center justify-center text-[#F3F3F3]">
              <Check className="w-4 h-4 text-[#F3F3F3]" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#919191] block">
                Turno Elegido
              </span>
              <p className="font-serif-classic text-lg text-[#F3F3F3]">
                {selectedDate} • <strong className="text-[#F3F3F3]">{selectedTime} hrs</strong>
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#919191] uppercase tracking-wider">
            Mesa disponible verificada en tiempo real
          </span>
        </div>
      ) : (
        <div className="p-4 bg-[#F3F3F3] border border-[#101010]/20 text-[#101010] flex items-center gap-3 text-xs font-mono">
          <AlertCircle className="w-4 h-4 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>
            Selecciona un día y un horario con cupo disponible para avanzar a la ficha de reserva.
          </span>
        </div>
      )}
    </div>
  )
}
