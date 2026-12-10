import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Percent,
  Clock,
  Users,
  Calendar,
  ClipboardList,
  ArrowRight,
} from 'lucide-react'
import { useCombinedReservations } from '../hooks/useCombinedReservations'
import { getTodayInLima } from '../utils/limaTime'
import StatCard from '../components/admin/StatCard'
import StatusBadge from '../components/common/StatusBadge'

/**
 * AdminDashboard (Estilo Editorial Étage):
 * - Fondo blanco hueso (#F3F3F3), bordes finos (#101010/20) y tipografía Old Standard TT / Golos Text.
 * - Toda la lógica analítica se mantiene 100% intacta:
 *   * Reservas 30 oct (día del prototipo) filtrando canceladas.
 *   * Tasa de confirmación con subtítulo dinámico.
 *   * Promedio real de 3,4 comensales por mesa activa.
 *   * Orden de prioritarias: pendientes primero, luego confirmadas, luego canceladas por fecha/hora.
 */
export default function AdminDashboard() {
  const { reservations, stats, isLoading, updateReservationStatus } = useCombinedReservations()
  const todayLima = useMemo(() => getTodayInLima(), [])

  // Calcular reservas de hoy en Lima, filtrando canceladas para que al cancelar el conteo baje
  const todayReservations = useMemo(
    () => reservations.filter((r) => r.date === todayLima && r.status !== 'cancelled'),
    [reservations, todayLima]
  )

  // Reservas activas y cálculo del promedio real de comensales por mesa activa
  const activeReservations = useMemo(
    () => reservations.filter((r) => r.status !== 'cancelled'),
    [reservations]
  )
  const averageGuests = useMemo(() => {
    if (activeReservations.length === 0) return '0'
    const totalActiveGuests = activeReservations.reduce(
      (acc, curr) => acc + Number(curr.guests || 0),
      0
    )
    return (totalActiveGuests / activeReservations.length).toFixed(1).replace('.', ',')
  }, [activeReservations])

  // Próximas reservas prioritarias (pendientes primero, luego confirmadas, luego canceladas, y dentro de cada grupo por fecha y hora)
  const priorityReservations = useMemo(() => {
    const statusPriority = {
      pending: 1,
      confirmed: 2,
      cancelled: 3,
    }

    return [...reservations]
      .sort((a, b) => {
        const pA = statusPriority[a.status] || 99
        const pB = statusPriority[b.status] || 99
        if (pA !== pB) {
          return pA - pB
        }
        const dateComparison = a.date.localeCompare(b.date)
        if (dateComparison !== 0) return dateComparison
        return a.time.localeCompare(b.time)
      })
      .slice(0, 5)
  }, [reservations])

  return (
    <div className="space-y-10 font-golos text-[#101010]">
      {/* Encabezado Editorial del Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 pb-6 border-b border-[#101010]/20">
        <div>
          <h1 className="font-serif-classic text-3xl sm:text-5xl uppercase tracking-tight text-[#101010]">
            Dashboard Operativo
          </h1>
          <p className="text-xs sm:text-sm text-[#101010]/70 font-golos mt-1">
            Supervisión analítica de aforo, tasa de confirmación y ritmo de servicio en Ámbar.
          </p>
        </div>

        {/* Acceso rápido a herramientas con esquinas refinadas */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin/calendario"
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#101010]/25 bg-white hover:bg-[#F3F3F3] text-[#101010] text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <Calendar className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
            <span>Ver Calendario</span>
          </Link>
          <Link
            to="/admin/reservas"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span>Gestor de Reservas</span>
          </Link>
        </div>
      </div>

      {/* Grid de 4 StatCards Analíticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Reservas de hoy"
          value={todayReservations.length}
          subtitle="Turnos de almuerzo y cena activos"
          icon={CalendarDays}
          trend="Servicio activo"
          isLoading={isLoading}
        />

        <StatCard
          title="Tasa de confirmación"
          value={`${stats.occupancyRate}%`}
          subtitle={`${stats.confirmed} de ${stats.total} reservas confirmadas`}
          icon={Percent}
          trend="Sin datos comparativos en el prototipo"
          isLoading={isLoading}
        />

        <StatCard
          title="Reservas Pendientes"
          value={stats.pending}
          subtitle="Requieren confirmación del Maitre"
          icon={Clock}
          trend={stats.pending > 0 ? 'Atención requerida' : 'Al día'}
          isLoading={isLoading}
        />

        <StatCard
          title="Comensales Programados"
          value={stats.totalGuests}
          subtitle="Cubiertos asignados en salón"
          icon={Users}
          trend={`Promedio ${averageGuests}p / mesa`}
          isLoading={isLoading}
        />
      </div>

      {/* Sección Inferior: Reservas Prioritarias y Reglas de Exclusividad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Tabla / Lista de Reservas Prioritarias (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-[#101010]/20 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#101010]/15">
            <div>
              <h2 className="font-serif-classic text-2xl uppercase tracking-tight text-[#101010]">
                Reservas Prioritarias
              </h2>
            </div>
            <Link
              to="/admin/reservas"
              className="text-xs font-mono uppercase tracking-wider text-[#6F1D1B] hover:text-[#8B2624] flex items-center gap-1.5 transition-colors font-semibold"
            >
              <span>Ver todas ({reservations.length})</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-[#101010]/10">
            {isLoading ? (
              <p className="py-8 text-center text-xs text-[#101010]/60 font-mono">
                Cargando reservas prioritarias...
              </p>
            ) : priorityReservations.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#101010]/60 font-mono">
                No hay reservas registradas en este momento.
              </p>
            ) : (
              priorityReservations.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="min-w-10 h-10 px-2 border border-[#101010]/20 bg-[#F3F3F3] flex items-center justify-center font-mono font-bold text-xs text-[#101010] shrink-0">
                      #{item.id.replace('res-', '')}
                    </div>
                    <div>
                      <h3 className="font-serif-classic font-bold text-base text-[#101010]">
                        {item.customerName}
                      </h3>
                      <p className="text-xs text-[#101010]/70 font-mono">
                        {item.date} • {item.time} hrs •{' '}
                        <strong className="text-[#6F1D1B]">{item.guests} comensales</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <StatusBadge status={item.status} />

                    {item.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => updateReservationStatus(item.id, 'confirmed')}
                        className="px-3 py-1.5 border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-mono font-semibold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-700"
                      >
                        Aprobar
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Panel Lateral: Bloque Oscuro de Reglas de Capacidad (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#101010] text-[#F3F3F3] p-6 sm:p-8 border border-[#F3F3F3]/15 space-y-6">
            <div className="border-b border-[#F3F3F3]/15 pb-4">
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#919191] block mb-1">
                Protocolo de Sala
              </span>
              <h2 className="font-serif-classic text-2xl uppercase tracking-tight text-[#F3F3F3]">
                Reglas de Exclusividad
              </h2>
            </div>

            <p className="text-xs text-[#919191] font-golos leading-relaxed">
              Ámbar opera con <strong>10 mesas y 40 asientos</strong> distribuidos en 3 zonas, asignación por tramo exacto y un máximo de 6 personas por reserva.
            </p>

            <div className="border-t border-[#F3F3F3]/15 pt-4 space-y-3 text-xs font-mono">
              <div className="flex justify-between text-[#919191]">
                <span>Mesas / Turno:</span>
                <strong className="text-[#F3F3F3]">10 mesas</strong>
              </div>
              <div className="flex justify-between text-[#919191]">
                <span>Asientos / Turno:</span>
                <strong className="text-[#F3F3F3]">40 asientos</strong>
              </div>
              <div className="flex justify-between text-[#919191]">
                <span>Tramo exacto:</span>
                <strong className="text-[#F3F3F3]">1–2→2p · 3–4→4p · 5–6→6p</strong>
              </div>
              <div className="flex justify-between text-[#919191]">
                <span>Pago simulado:</span>
                <strong className="text-[#F3F3F3]">50% del total de platos</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
