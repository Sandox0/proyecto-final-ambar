import React, { useMemo, useState } from 'react'
import { BarChart3, CalendarRange, CheckCircle2, Users, Wallet, AlertCircle } from 'lucide-react'
import { useCombinedReservations } from '../hooks/useCombinedReservations'
import { getTodayInLima } from '../utils/limaTime'
import {
  PERIOD_PRESETS,
  getPeriodRange,
  filterByPeriod,
  computeReport,
} from '../utils/reportStats'
import StatCard from '../components/admin/StatCard'

/**
 * Lista de barras horizontales simple (sin librerías externas).
 * Cada fila muestra etiqueta, barra proporcional y el conteo.
 */
function BarList({ title, rows, unit = 'reservas', emptyText = 'Sin datos en este período.' }) {
  const max = rows.reduce((acc, row) => Math.max(acc, row.count), 0)

  return (
    <section className="bg-white border border-[#101010]/20 p-6 space-y-4">
      <h2 className="font-serif-classic text-xl uppercase text-[#101010] pb-3 border-b border-[#101010]/15">
        {title}
      </h2>
      {rows.length === 0 ? (
        <p className="text-xs font-mono text-[#101010]/60 py-2">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.label}>
              <div className="flex items-baseline justify-between gap-3 text-xs font-mono mb-1">
                <span className="text-[#101010] font-semibold truncate">{row.label}</span>
                <span className="text-[#101010]/70 whitespace-nowrap">
                  <strong className="text-[#101010]">{row.count}</strong> {unit}
                  {row.guests > 0 ? ` · ${row.guests} pax` : ''}
                </span>
              </div>
              <div
                className="h-2.5 bg-[#EAEAEA]"
                role="img"
                aria-label={`${row.label}: ${row.count} ${unit}`}
              >
                <div
                  className="h-full bg-[#6F1D1B]"
                  style={{ width: `${max > 0 ? Math.max(4, (row.count / max) * 100) : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

const formatMoney = (n) =>
  `S/ ${Number(n).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/**
 * AdminReports (/admin/reportes):
 * Resumen estadístico de reservas para un período a elegir (presets o rango personalizado).
 */
export default function AdminReports() {
  const { reservations, isLoading } = useCombinedReservations()
  const today = useMemo(() => getTodayInLima(), [])

  const [preset, setPreset] = useState('30d')
  const [custom, setCustom] = useState({ from: today, to: today })

  const range = useMemo(() => getPeriodRange(preset, today, custom), [preset, today, custom])

  const periodReservations = useMemo(
    () => (range.error ? [] : filterByPeriod(reservations, range.from, range.to)),
    [reservations, range]
  )

  const report = useMemo(() => computeReport(periodReservations), [periodReservations])

  const rangeLabel = range.from
    ? range.from === range.to
      ? range.from
      : `${range.from} al ${range.to}`
    : 'Todo el historial'

  const statusRows = [
    { label: 'Confirmadas', count: report.confirmed, guests: 0 },
    { label: 'Pendientes', count: report.pending, guests: 0 },
    { label: 'Canceladas', count: report.cancelled, guests: 0 },
  ]

  return (
    <div className="space-y-8 font-golos text-[#101010]">
      <div className="pb-6 border-b border-[#101010]/15 space-y-2">
        <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight">
          Reportes
        </h1>
        <p className="text-xs text-[#101010]/70">
          Resumen estadístico de las reservas del período que elijas. Las reservas canceladas
          cuentan en el total pero no suman comensales ni ingresos.
        </p>
      </div>

      {/* Selector de período */}
      <section
        className="bg-white border border-[#101010]/20 p-5 space-y-4"
        aria-label="Seleccionar período del reporte"
      >
        <div className="flex items-center gap-2">
          <CalendarRange className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
          <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#101010]/70 font-semibold">
            Período
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Períodos predefinidos">
          {PERIOD_PRESETS.map((p) => {
            const selected = preset === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                aria-pressed={selected}
                className={`px-3.5 py-2 text-xs font-mono uppercase tracking-[0.12em] border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                  selected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] font-bold'
                    : 'bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/20'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>

        {preset === 'custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
            <div>
              <label
                htmlFor="report-from"
                className="block text-xs font-mono uppercase tracking-[0.15em] mb-1.5 font-semibold"
              >
                Desde
              </label>
              <input
                id="report-from"
                type="date"
                value={custom.from}
                onChange={(e) => setCustom((prev) => ({ ...prev, from: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#101010]/25 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
              />
            </div>
            <div>
              <label
                htmlFor="report-to"
                className="block text-xs font-mono uppercase tracking-[0.15em] mb-1.5 font-semibold"
              >
                Hasta
              </label>
              <input
                id="report-to"
                type="date"
                value={custom.to}
                onChange={(e) => setCustom((prev) => ({ ...prev, to: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-[#101010]/25 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
              />
            </div>
          </div>
        )}

        {range.error ? (
          <p
            role="alert"
            className="flex items-center gap-2 text-xs font-mono font-bold text-[#6F1D1B]"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {range.error}
          </p>
        ) : (
          <p className="text-xs font-mono text-[#101010]/70" aria-live="polite">
            Mostrando: <strong className="text-[#101010]">{rangeLabel}</strong> ·{' '}
            {report.total} {report.total === 1 ? 'reserva' : 'reservas'}
          </p>
        )}
      </section>

      {/* Indicadores principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Reservas del período"
          value={report.total}
          subtitle={`${report.activeCount} activas · ${report.cancelled} canceladas`}
          icon={BarChart3}
          isLoading={isLoading}
        />
        <StatCard
          title="Tasa de confirmación"
          value={`${report.confirmationRate}%`}
          subtitle={`Cancelación: ${report.cancellationRate}%`}
          icon={CheckCircle2}
          isLoading={isLoading}
        />
        <StatCard
          title="Comensales"
          value={report.totalGuests}
          subtitle={`Promedio ${String(report.averageGuests).replace('.', ',')} por reserva`}
          icon={Users}
          isLoading={isLoading}
        />
        <StatCard
          title="Cobrado por anticipos"
          value={formatMoney(report.revenuePaid)}
          subtitle={`Pendiente en local: ${formatMoney(report.revenuePending)}`}
          icon={Wallet}
          isLoading={isLoading}
        />
      </div>

      {/* Distribuciones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BarList title="Reservas por estado" rows={statusRows} />
        <BarList title="Reservas por zona" rows={report.byZone} />
        <BarList title="Reservas por turno" rows={report.bySlot} />
        <BarList title="Reservas por día de la semana" rows={report.byWeekday} />
        <div className="lg:col-span-2">
          <BarList
            title="Platos más pedidos (pre-pedido)"
            rows={report.topDishes}
            unit="uds."
            emptyText="No hay platos pre-pedidos en este período."
          />
        </div>
      </div>
    </div>
  )
}
