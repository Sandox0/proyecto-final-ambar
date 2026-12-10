import React, { useMemo, memo } from 'react'
import { Check, Lock, Ban } from 'lucide-react'
import { getRequiredTableCapacity } from '../../utils/tables'
import { useApiTables } from '../../hooks/useApiTables'

// Posiciones (% x, % y) de cada mesa en el plano. Edítalas para mover las mesas.
const FLOOR_PLANS = {
  'Salón Principal (Luz Cenital)': {
    top: 'Ventanales', bottom: 'Entrada',
    slots: [[18, 28], [41, 66], [64, 28], [84, 66], [18, 66], [41, 28], [64, 66], [84, 28]],
  },
  'Cocina Abierta & Barra': {
    top: 'Cocina abierta · Barra', bottom: 'Pasillo al salón',
    slots: [[20, 30], [50, 30], [80, 30], [35, 70], [65, 70], [12, 70], [88, 70]],
  },
  'Terraza Botánica': {
    top: 'Jardín', bottom: 'Acceso desde el salón',
    slots: [[22, 65], [50, 32], [78, 65], [22, 28], [78, 28], [50, 70]],
  },
}

function getPosition(plan, index) {
  // Las mesas extra creadas por el admin se acomodan en filas
  return plan.slots[index] || [14 + ((index - plan.slots.length) % 5) * 18, 50]
}

function getChairs(capacity) {
  return Array.from({ length: capacity }, (_, i) => {
    const angle = (2 * Math.PI * i) / capacity - Math.PI
    return [50 + 43 * Math.cos(angle), 50 + 43 * Math.sin(angle)]
  })
}

const TableButton = memo(function TableButton({
  table,
  position,
  isOccupied,
  isIncompatible,
  isSelected,
  onSelectTable,
}) {
  const isDisabled = isOccupied || isIncompatible
  const statusLabel = isSelected
    ? 'seleccionada'
    : isOccupied
    ? 'ocupada'
    : isIncompatible
    ? `no apta, solo para grupos de ${table.capacity} personas`
    : 'disponible'

  const size = table.capacity >= 6 ? 112 : table.capacity >= 4 ? 96 : 80
  const chairColor = isSelected
    ? 'bg-[#6F1D1B]'
    : isOccupied
    ? 'bg-[#9A9A9A]'
    : isIncompatible
    ? 'bg-[#D8D8D8]'
    : 'bg-[#101010]/45 group-hover:bg-[#6F1D1B]'
  const topColor = isSelected
    ? 'bg-[#6F1D1B] border-[#6F1D1B] text-[#F3F3F3]'
    : isOccupied
    ? 'bg-[#D0D0D0] border-[#101010]/30 text-[#101010]/70'
    : isIncompatible
    ? 'bg-[#EAEAEA] border-dashed border-[#101010]/30 text-[#767676]'
    : 'bg-white border-[#101010]/50 text-[#101010] group-hover:border-[#6F1D1B]'

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => !isDisabled && onSelectTable(table)}
      aria-pressed={isSelected}
      aria-label={`${table.name}, ${table.capacity} personas, ${table.zone}, ${statusLabel}`}
      title={`${table.name} · ${table.capacity} personas · ${statusLabel}`}
      style={{ left: `${position[0]}%`, top: `${position[1]}%`, width: size, height: size }}
      className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
        isDisabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-110'
      } ${isSelected ? 'scale-110' : ''}`}
    >
      {getChairs(table.capacity).map(([x, y], i) => (
        <span
          key={i}
          aria-hidden="true"
          style={{ left: `${x}%`, top: `${y}%` }}
          className={`absolute w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${chairColor}`}
        />
      ))}
      <span className={`absolute inset-[18%] rounded-full border-2 flex flex-col items-center justify-center transition-colors ${topColor}`}>
        <span className="text-[11px] font-mono font-bold leading-none">{table.name.replace('Mesa ', 'M')}</span>
        {isSelected ? (
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
        ) : isOccupied ? (
          <Lock className="w-3 h-3" aria-hidden="true" />
        ) : (
          <span className="text-[9px] font-mono">{table.capacity}p</span>
        )}
      </span>
    </button>
  )
})

/**
 * TableSelector (Plano Arquitectónico del Salón — Estilo Editorial Étage):
 */
export default function TableSelector({
  guests = 2,
  selectedZone = 'Salón Principal (Luz Cenital)',
  selectedTableId = '',
  occupiedTableIds = [],
  onSelectTable,
}) {
  const { activeTables, apiFallback } = useApiTables()
  const guestsCount = Number(guests || 2)
  const requiredCapacity = getRequiredTableCapacity(guestsCount)

  const zoneTables = useMemo(
    () => activeTables.filter((t) => t.zone === selectedZone),
    [activeTables, selectedZone]
  )

  const plan = FLOOR_PLANS[selectedZone] || FLOOR_PLANS['Salón Principal (Luz Cenital)']

  return (
    <div className="space-y-6 font-golos text-[#101010]">
      {/* Leyenda de los 4 estados */}
      <div
        className="flex flex-wrap items-center gap-4 sm:gap-6 p-4 bg-white border border-[#101010]/20 text-[11px] font-mono"
        aria-label="Leyenda de estados de mesa"
      >
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-white border border-[#101010]/40 inline-block" aria-hidden="true" />
          <span>Disponible</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-[#6F1D1B] border border-[#6F1D1B] inline-block" aria-hidden="true" />
          <span>Seleccionada</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-[#D0D0D0] border border-[#101010]/30 inline-block" aria-hidden="true" />
          <span>Ocupada</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-[#EAEAEA] border border-dashed border-[#101010]/35 inline-block" aria-hidden="true" />
          <span>No apta para este grupo</span>
        </span>
      </div>

      {/* Aviso de validación de mesa */}
      {apiFallback && (
        <p className="text-[11px] font-mono text-[#101010]/65">
          API no disponible, usando datos locales
        </p>
      )}

      {/* Plano arquitectónico de la zona seleccionada */}
      <div className="bg-white border border-[#101010]/20 p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#101010]/15 text-[11px] font-mono uppercase tracking-[0.15em] text-[#101010]/75">
          <span className="font-bold text-[#6F1D1B]">{selectedZone}</span>
          <span>
            Tramo habilitado: mesas de {requiredCapacity ?? '—'} personas ({zoneTables.length}{' '}
            {zoneTables.length === 1 ? 'mesa' : 'mesas'} en esta zona)
          </span>
        </div>

        <div className="overflow-x-auto">
          <div className="relative min-w-[480px] h-80 border-2 border-[#101010]/25 bg-[#F3F3F3]/60">
            <span className="absolute top-0 inset-x-12 py-1 bg-[#101010] text-[#F3F3F3] text-center text-[10px] font-mono uppercase tracking-[0.3em]">
              {plan.top}
            </span>
            {zoneTables.map((table, index) => {
              const isOccupied = occupiedTableIds.includes(table.id)
              const isIncompatible = table.capacity !== requiredCapacity

              return (
                <TableButton
                  key={table.id}
                  table={table}
                  position={getPosition(plan, index)}
                  isOccupied={isOccupied}
                  isIncompatible={isIncompatible}
                  isSelected={selectedTableId === table.id && !isOccupied && !isIncompatible}
                  onSelectTable={onSelectTable}
                />
              )
            })}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 px-8 border-t-2 border-[#101010]/40 text-[10px] font-mono uppercase tracking-[0.2em] text-[#101010]/70">
              {plan.bottom}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}