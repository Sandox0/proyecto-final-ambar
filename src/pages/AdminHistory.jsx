import React, { useState, useMemo } from 'react'
import { History } from 'lucide-react'
import { useChangeHistory } from '../hooks/useChangeHistory'

const SECTIONS = ['Todas', 'Carta', 'Mesas', 'Ajustes', 'Reservas']

function formatDateTime(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return date.toLocaleString('es-PE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export default function AdminHistory() {
  const { entries } = useChangeHistory()
  const [sectionFilter, setSectionFilter] = useState('Todas')
  const [dateFilter, setDateFilter] = useState('')

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (sectionFilter !== 'Todas' && entry.section !== sectionFilter) {
        return false
      }
      if (dateFilter && entry.date !== dateFilter) {
        return false
      }
      return true
    })
  }, [entries, sectionFilter, dateFilter])

  return (
    <div className="space-y-8 font-golos text-[#101010]">
      <header className="pb-6 border-b border-[#101010]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-classic text-3xl sm:text-5xl uppercase tracking-tight text-[#101010]">
            Historial de Cambios
          </h1>
          <p className="text-xs sm:text-sm text-[#101010]/70 mt-1">
            Registro de las últimas 100 modificaciones realizadas en Carta, Mesas, Ajustes y Reservas.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 border border-[#101010]/20 bg-white px-4 py-2.5 text-xs font-mono text-[#101010]/75 self-start sm:self-auto">
          <History className="w-4 h-4 text-[#6F1D1B]" aria-hidden="true" />
          <span>{filteredEntries.length} registros mostrados</span>
        </div>
      </header>

      {/* FILTROS */}
      <section
        aria-label="Filtros del historial"
        className="bg-white border border-[#101010]/20 p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4"
      >
        <div className="space-y-2">
          <span className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#101010]/70 font-semibold">
            Sección
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por sección">
            {SECTIONS.map((sec) => {
              const isSelected = sectionFilter === sec
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setSectionFilter(sec)}
                  aria-pressed={isSelected}
                  className={`px-3.5 py-2 text-xs font-mono uppercase tracking-[0.15em] border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                    isSelected
                      ? 'bg-[#101010] text-[#F3F3F3] border-[#101010] font-bold'
                      : 'bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/20'
                  }`}
                >
                  {sec}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex items-end gap-3">
          <div>
            <label
              htmlFor="history-date-filter"
              className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#101010]/70 font-semibold mb-1.5"
            >
              Fecha
            </label>
            <input
              id="history-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-[#101010]/25 bg-[#F3F3F3] px-3 py-2 text-xs font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>

          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="px-3 py-2 text-xs font-mono uppercase tracking-wider border border-[#101010]/25 bg-white hover:bg-[#F3F3F3] text-[#101010] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            >
              Limpiar fecha
            </button>
          )}
        </div>
      </section>

      {/* TABLA DE HISTORIAL */}
      <section className="bg-white border border-[#101010]/20 overflow-x-auto">
        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif-classic text-xl text-[#101010]">
              No hay cambios registrados todavía
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#101010] text-[#F3F3F3] text-[11px] font-mono uppercase tracking-[0.18em]">
                <th scope="col" className="py-3.5 px-4 font-semibold">Fecha y hora</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Usuario</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Sección</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Acción</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Elemento</th>
                <th scope="col" className="py-3.5 px-4 font-semibold">Cambio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101010]/15 text-xs">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#F3F3F3]/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[#101010]/80 whitespace-nowrap">
                    {formatDateTime(entry.timestamp)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#101010]/70 whitespace-nowrap">
                    {entry.user}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-[#101010] whitespace-nowrap">
                    {entry.section}
                  </td>
                  <td className="py-3.5 px-4 font-mono uppercase text-[11px] text-[#6F1D1B] font-bold whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#101010]">
                    {entry.item}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#101010]/85">
                    {entry.change}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
