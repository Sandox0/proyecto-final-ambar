import React, { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
  CalendarCheck,
  MapPin,
  UtensilsCrossed,
  Eye,
  X,
} from 'lucide-react'
import { useCombinedReservations } from '../hooks/useCombinedReservations'
import { getTodayInLima } from '../utils/limaTime'
import CalendarGrid from '../components/admin/CalendarGrid'
import ReservationDetailPanel from '../components/admin/ReservationDetailPanel'
import StatusBadge from '../components/common/StatusBadge'
import { mapApiZoneToUi } from '../data/tables'
import { countPreOrderItems } from '../utils/pricing'

/**
 * AdminCalendar (Estilo Editorial Étage):
 * - Mapa de calor y panel de detalle con arquitectura de líneas nítidas.
 * - Reservas canceladas agrupadas aparte con la etiqueta "Cancelada (no ocupa mesa)".
 * - Tipografía: Old Standard TT en títulos y nombres, Golos Text en soporte, monospace en tiempos y comensales.
 */
export default function AdminCalendar() {
  const { reservations, updateReservationStatus } = useCombinedReservations()

  // Fecha actual en America/Lima para inicializar el mes y la fecha seleccionada
  const todayLima = getTodayInLima()
  const [initialYear, initialMonth] = todayLima.split('-').map(Number)

  // Estado del mes y año en visualización
  const [currentYear, setCurrentYear] = useState(initialYear)
  const [currentMonth, setCurrentMonth] = useState(initialMonth - 1) // 0-indexed

  // Fecha seleccionada para inspección de detalle (por defecto hoy en Lima)
  const [selectedDate, setSelectedDate] = useState(todayLima)

  // Reserva con detalle expandido
  const [expandedId, setExpandedId] = useState(null)

  // Errores de reactivación por ID de reserva
  const [reactivationErrors, setReactivationErrors] = useState({})

  // Obtener reservas correspondientes a la fecha seleccionada
  const selectedDayReservations = reservations.filter((r) => r.date === selectedDate)
  // Separar reservas activas y canceladas (las canceladas no ocupan mesa)
  const activeDayReservations = selectedDayReservations.filter((r) => r.status !== 'cancelled')
  const cancelledDayReservations = selectedDayReservations.filter((r) => r.status === 'cancelled')

  const handleToggleDetail = (id) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }

  const handleStatusChange = async (id, newStatus) => {
    await updateReservationStatus(id, newStatus)
  }

  const handleReactivate = async (id) => {
    setReactivationErrors((prev) => {
      const copy = { ...prev }
      delete copy[id]
      return copy
    })

    const result = await updateReservationStatus(id, 'confirmed')
    if (result && !result.success) {
      setReactivationErrors((prev) => ({
        ...prev,
        [id]: result.message || 'Sin aforo disponible en ese turno',
      }))
    }
  }

  // Navegación de mes
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((prev) => prev - 1)
    } else {
      setCurrentMonth((prev) => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((prev) => prev + 1)
    } else {
      setCurrentMonth((prev) => prev + 1)
    }
  }

  const handleSelectDate = (dateStr) => {
    setSelectedDate(dateStr)
    setExpandedId(null)
  }

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ]

  return (
    <div className="space-y-8">
      {/* Encabezado del Calendario */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#101010]/15">
        <div>
          <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
            Calendario de Reservas
          </h1>
          <p className="text-xs text-[#101010]/70 font-golos mt-1">
            Visualización de densidad de ocupación por jornada (color acento burdeos <strong className="text-[#6F1D1B] font-mono font-bold">#6F1D1B</strong>).
          </p>
        </div>

        {/* Controles de Navegación de Mes */}
        <div className="flex items-center border border-[#101010]/20 bg-white">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-2.5 hover:bg-[#F3F3F3] text-[#101010] transition-colors cursor-pointer border-r border-[#101010]/15 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            title="Mes Anterior"
            aria-label="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-serif-classic text-base font-bold text-[#101010] px-5 min-w-[170px] text-center tracking-wide uppercase">
            {monthNames[currentMonth]} {currentYear}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2.5 hover:bg-[#F3F3F3] text-[#101010] transition-colors cursor-pointer border-l border-[#101010]/15 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            title="Mes Siguiente"
            aria-label="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Disposición Principal: Grilla de Calendario a la izquierda, Detalle del Día a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Columna Izquierda: Grilla del Mes */}
        <div className="lg:col-span-2 space-y-4">
          <CalendarGrid
            currentYear={currentYear}
            currentMonth={currentMonth}
            reservations={reservations}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
          />
        </div>

        {/* Columna Derecha: Detalle de Reservas del Día Seleccionado */}
        <div className="bg-white border border-[#101010]/20 p-6 sm:p-7 flex flex-col h-fit">
          <div className="flex items-center justify-between pb-4 border-b border-[#101010]/15 mb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#101010]/60 block font-semibold">
                Detalle del Día
              </span>
              <h2 className="font-serif-classic text-2xl font-normal text-[#101010]">
                {selectedDate || 'Selecciona un día'}
              </h2>
            </div>
            <span className="px-3 py-1 text-xs font-mono font-bold bg-[#101010] text-[#F3F3F3] border border-[#101010]">
              {activeDayReservations.length} {activeDayReservations.length === 1 ? 'mesa activa' : 'mesas activas'}
            </span>
          </div>

          {/* Lista de Reservas del Día */}
          <div className="space-y-4 overflow-y-auto max-h-[600px] pr-1">
            {selectedDayReservations.length === 0 ? (
              <div className="text-center py-12 text-[#101010]/40 space-y-2 border border-dashed border-[#101010]/15 p-6">
                <CalendarCheck className="w-8 h-8 mx-auto opacity-40 text-[#101010]" />
                <p className="text-xs font-golos text-[#101010]/70">No hay reservas programadas para este día.</p>
                <p className="text-[11px] font-mono text-[#101010]/50">
                  Haz clic en cualquier día de la cuadrícula para ver su actividad.
                </p>
              </div>
            ) : (
              <>
                {/* Reservas Activas (Ocupan mesa) */}
                {activeDayReservations.length === 0 && cancelledDayReservations.length > 0 && (
                  <p className="text-xs font-mono text-[#101010]/60 py-2 border-b border-[#101010]/10">
                    No hay mesas activas ocupadas para este día.
                  </p>
                )}

                {activeDayReservations.map((item) => {
                  const isExpanded = expandedId === item.id
                  const reservationNotes = item.notes || item.notas || ''

                  return (
                    <div
                      key={item.id}
                      className="bg-[#F3F3F3] p-4 border border-[#101010]/15 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#6F1D1B]">
                          #{item.id}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>

                      <div>
                        <h3 className="font-serif-classic text-lg font-bold text-[#101010]">
                          {item.customerName}
                        </h3>
                        <p className="text-[11px] text-[#101010]/60 font-golos">
                          {item.email} • {item.phone}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-white p-2.5 border border-[#101010]/15">
                        <div className="flex items-center gap-1.5 text-[#101010]">
                          <Clock className="w-3.5 h-3.5 text-[#6F1D1B]" />
                          <span>{item.time} hrs</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[#101010]">
                          <Users className="w-3.5 h-3.5 text-[#6F1D1B]" />
                          <span>{item.guests} comensales</span>
                        </div>
                      </div>

                      <div className="text-xs text-[#101010]/80 font-golos space-y-1">
                        <p className="flex items-center gap-1.5">
                          <UtensilsCrossed className="w-3.5 h-3.5 text-[#6F1D1B] shrink-0" />
                          <span className="truncate font-mono">
                            {item.items && item.items.length > 0
                              ? `${countPreOrderItems(item.items)} platos (S/ ${item.preOrderSubtotal ?? 0})`
                              : 'Sin pre-pedido'}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#6F1D1B] shrink-0" />
                          <span>
                            {item.tableName ? `${item.tableName} — ` : ''}
                            {mapApiZoneToUi(item.zone || item.tableLocation)}
                          </span>
                        </p>
                        {reservationNotes && (
                          <p className="italic text-[11px] text-[#101010] bg-white p-2.5 border-l-2 border-[#6F1D1B] mt-1 font-golos">
                            "{reservationNotes}"
                          </p>
                        )}
                      </div>

                      {/* Acciones de estado del día */}
                      <div className="pt-2 border-t border-[#101010]/15 flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleDetail(item.id)}
                          aria-expanded={isExpanded}
                          className={`inline-flex items-center gap-1 px-3 py-1 border text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                            isExpanded
                              ? 'bg-[#6F1D1B] text-[#F3F3F3] border-[#6F1D1B]'
                              : 'bg-[#101010] hover:bg-[#333333] text-[#F3F3F3] border-[#101010]'
                          }`}
                        >
                          {isExpanded ? (
                            <X className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{isExpanded ? 'Cerrar' : 'Detalle'}</span>
                        </button>
                        {item.status !== 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'confirmed')}
                            className="px-3 py-1 bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer border border-emerald-900 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            Confirmar
                          </button>
                        )}
                        {item.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item.id, 'cancelled')}
                            className="px-3 py-1 bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer border border-rose-900 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>

                      {isExpanded && (
                        <ReservationDetailPanel
                          reservation={item}
                          onClose={() => handleToggleDetail(item.id)}
                          variant="compact"
                        />
                      )}
                    </div>
                  )
                })}

                {/* Reservas Canceladas: se muestran aparte con su StatusBadge y el texto 'Cancelada (no ocupa mesa)' */}
                {cancelledDayReservations.length > 0 && (
                  <div className="pt-4 border-t border-[#101010]/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-rose-900 font-bold">
                        Canceladas ({cancelledDayReservations.length})
                      </span>
                      <span className="text-[11px] font-mono text-rose-800 font-medium italic">
                        No ocupa mesa
                      </span>
                    </div>

                    {cancelledDayReservations.map((item) => {
                      const isExpanded = expandedId === item.id

                      return (
                        <div
                          key={item.id}
                          className="bg-white p-4 border border-dashed border-[#101010]/25 space-y-3 opacity-85"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-[#101010]/50">
                              #{item.id}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono text-rose-800 font-medium">
                                Cancelada (no ocupa mesa)
                              </span>
                              <StatusBadge status={item.status} />
                            </div>
                          </div>

                          <div>
                            <h3 className="font-serif-classic text-base font-bold text-[#101010]/60 line-through">
                              {item.customerName}
                            </h3>
                            <p className="text-[11px] text-[#101010]/50 font-golos">
                              {item.email} • {item.phone}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 text-xs font-mono text-[#101010]/60">
                            <span>{item.time} hrs</span>
                            <span>•</span>
                            <span>{item.guests} comensales liberados</span>
                          </div>

                          {/* Reactivación de reserva y detalle */}
                          <div className="pt-2 border-t border-[#101010]/15 flex flex-wrap items-center justify-end gap-2">
                            {reactivationErrors[item.id] && (
                              <span
                                role="alert"
                                className="text-[11px] font-mono text-[#6F1D1B] font-bold bg-[#6F1D1B]/10 px-2 py-1 border border-[#6F1D1B]/30"
                              >
                                {reactivationErrors[item.id]}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleDetail(item.id)}
                              aria-expanded={isExpanded}
                              className={`inline-flex items-center gap-1 px-3 py-1 border text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                                isExpanded
                                  ? 'bg-[#6F1D1B] text-[#F3F3F3] border-[#6F1D1B]'
                                  : 'bg-[#101010] hover:bg-[#333333] text-[#F3F3F3] border-[#101010]'
                              }`}
                            >
                              {isExpanded ? (
                                <X className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <Eye className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>{isExpanded ? 'Cerrar' : 'Detalle'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReactivate(item.id)}
                              className="px-3 py-1 bg-[#101010] hover:bg-[#6F1D1B] text-[#F3F3F3] text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer border border-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                            >
                              Reactivar reserva
                            </button>
                          </div>

                          {isExpanded && (
                            <ReservationDetailPanel
                              reservation={item}
                              onClose={() => handleToggleDetail(item.id)}
                              variant="compact"
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
