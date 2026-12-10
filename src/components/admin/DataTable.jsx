import React, { useState, useMemo } from 'react'
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Eye,
  X,
  Pencil,
  Trash2,
} from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import ReservationDetailPanel from './ReservationDetailPanel'
import { mapApiZoneToUi } from '../../data/tables'
import { countPreOrderItems } from '../../utils/pricing'

/**
 * DataTable (Estilo Editorial Étage):
 * - Tabla interactiva para la administración y control de reservas en Ámbar.
 * - Bordes rectangulares nítidos, sin backdrop-blur ni sombras suaves flotantes.
 * - Tipografía: Old Standard TT en nombres, Golos Text en texto general, monospace en identificadores, turnos y comensales.
 */
export default function DataTable({
  reservations = [],
  onStatusChange,
  onEdit,
  onDelete,
  isLoading = false,
  expandedReservationId: controlledExpandedId,
  onToggleDetail,
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'confirmed' | 'pending' | 'cancelled'
  const [internalExpandedId, setInternalExpandedId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const expandedId =
    controlledExpandedId !== undefined ? controlledExpandedId : internalExpandedId

  const handleToggleDetail = (id) => {
    if (onToggleDetail) {
      onToggleDetail(id)
    } else {
      setInternalExpandedId((prev) => (prev === id ? null : id))
    }
  }

  // Filtrado reactivo en tiempo real
  const filteredReservations = useMemo(() => {
    return reservations.filter((item) => {
      // Filtro por estado
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false
      }

      // Filtro por término de búsqueda (nombre, email, id o fecha)
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase()
        const matchesName = item.customerName?.toLowerCase().includes(query)
        const matchesEmail = item.email?.toLowerCase().includes(query)
        const matchesId = item.id?.toLowerCase().includes(query)
        const matchesDate = item.date?.toLowerCase().includes(query)
        const matchesNotes = (item.notes || item.notas || '').toLowerCase().includes(query)
        return matchesName || matchesEmail || matchesId || matchesDate || matchesNotes
      }

      return true
    })
  }, [reservations, statusFilter, searchTerm])

  return (
    <div className="bg-white border border-[#101010]/20 overflow-hidden">
      {/* Barra de Filtros y Búsqueda */}
      <div className="p-5 sm:p-6 border-b border-[#101010]/15 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Input de Búsqueda */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#101010]/50 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por cliente, email, fecha o #ID..."
            aria-label="Buscar reservas"
            className="w-full pl-10 pr-4 py-2 border border-[#101010]/20 text-xs text-[#101010] bg-[#F3F3F3]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] font-golos"
          />
        </div>

        {/* Filtros por Estado (Estilo Editorial con bordes nítidos, sin píldoras) */}
        <div className="flex items-center gap-1 w-full md:w-auto overflow-x-auto pb-1 md:pb-0" role="tablist" aria-label="Filtro de estados">
          {[
            { id: 'all', label: 'Todas' },
            { id: 'confirmed', label: 'Confirmadas' },
            { id: 'pending', label: 'Pendientes' },
            { id: 'cancelled', label: 'Canceladas' },
          ].map((tab) => {
            const isSelected = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap border focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                  isSelected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010]'
                    : 'bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/15'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Contenedor de la Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F3F3F3] border-b border-[#101010]/20 text-[11px] font-mono uppercase tracking-wider text-[#101010]/80 font-bold">
              <th className="py-3.5 px-6">ID & Cliente</th>
              <th className="py-3.5 px-6">Fecha & Turno</th>
              <th className="py-3.5 px-6">Comensales & Mesa</th>
              <th className="py-3.5 px-6">Pre-pedido &amp; Pago</th>
              <th className="py-3.5 px-6">Estado</th>
              <th className="py-3.5 px-6 text-right">Acciones de Control</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#101010]/10 text-xs">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-[#101010]/60 font-mono">
                  Sincronizando reservas desde el estado global...
                </td>
              </tr>
            ) : filteredReservations.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-[#101010]/60 font-golos">
                  No se encontraron reservas que coincidan con los criterios de búsqueda.
                </td>
              </tr>
            ) : (
              filteredReservations.map((item) => {
                const isExpanded = expandedId === item.id
                const itemsList = Array.isArray(item.items) ? item.items : []
                const reservationNotes = item.notes || item.notas || ''
                const resolvedZone = mapApiZoneToUi(item.zone || item.tableLocation)

                return (
                  <React.Fragment key={item.id}>
                    <tr className="hover:bg-[#F3F3F3]/60 transition-colors group">
                      {/* ID & Cliente */}
                      <td className="py-4 px-6">
                        <span className="font-mono text-[11px] font-bold text-[#6F1D1B] block">
                          #{item.id}
                        </span>
                        <span className="font-serif-classic text-base font-bold text-[#101010] block mt-0.5">
                          {item.customerName}
                        </span>
                        <span className="text-[11px] text-[#101010]/60 font-golos block truncate max-w-[180px]">
                          {item.email} • {item.phone}
                        </span>
                      </td>

                      {/* Fecha & Turno */}
                      <td className="py-4 px-6 font-mono text-xs">
                        <span className="font-bold text-[#101010] block">{item.date}</span>
                        <span className="text-[#6F1D1B] font-semibold block mt-0.5">
                          {item.time} hrs
                        </span>
                      </td>

                      {/* Comensales & Zona */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#101010]">
                          <Users className="w-3.5 h-3.5 text-[#6F1D1B]" aria-hidden="true" />
                          {item.guests} personas
                        </span>
                        <span className="text-[11px] text-[#101010]/65 font-golos block mt-0.5">
                          {item.tableName ? `${item.tableName} — ` : ''}
                          {resolvedZone}
                        </span>
                      </td>

                      {/* Pre-pedido & Notas */}
                      <td className="py-4 px-6 max-w-xs">
                        {itemsList.length > 0 ? (
                          <span className="font-medium text-[#101010] font-mono block truncate">
                            {countPreOrderItems(itemsList)} platos • S/{' '}
                            {item.preOrderSubtotal ?? 0}
                          </span>
                        ) : (
                          <span className="font-medium text-[#101010]/70 font-mono block">
                            Sin pre-pedido
                          </span>
                        )}
                        <span className="text-[11px] text-[#6F1D1B] font-mono block mt-0.5">
                          Pagado: S/ {item.amountPaid ?? 0} ({item.paymentMethod || 'simulado'})
                        </span>
                        {reservationNotes ? (
                          <span
                            className="text-[11px] text-[#101010]/80 font-golos block truncate mt-0.5"
                            title={reservationNotes}
                          >
                            <strong className="font-mono text-[10px] uppercase tracking-wider text-[#6F1D1B] mr-1">
                              Notas:
                            </strong>
                            <span className="italic">"{reservationNotes}"</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#101010]/40 font-golos block mt-0.5">Sin notas especiales</span>
                        )}
                      </td>

                      {/* Estado */}
                      <td className="py-4 px-6">
                        <StatusBadge status={item.status} />
                      </td>

                      {/* Acciones de Gestión de Estado */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleDetail(item.id)}
                            aria-expanded={isExpanded}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 border text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                              isExpanded
                                ? 'bg-[#6F1D1B] text-[#F3F3F3] border-[#6F1D1B]'
                                : 'bg-[#101010] hover:bg-[#333333] text-[#F3F3F3] border-[#101010]'
                            }`}
                            title={isExpanded ? 'Cerrar Detalle' : 'Ver Detalle de Reserva'}
                          >
                            {isExpanded ? (
                              <X className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Eye className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span className="hidden sm:inline">
                              {isExpanded ? 'Cerrar' : 'Detalle'}
                            </span>
                          </button>

                          {item.status !== 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(item.id, 'confirmed')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-900 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                              title="Confirmar Reserva"
                            >
                              <CheckCircle className="w-3 h-3" aria-hidden="true" />
                              <span className="hidden sm:inline">Confirmar</span>
                            </button>
                          )}

                          {item.status !== 'pending' && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(item.id, 'pending')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white border border-amber-800 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                              title="Poner en Pendiente"
                            >
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              <span className="hidden sm:inline">Pendiente</span>
                            </button>
                          )}

                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              aria-label={`Editar reserva ${item.code || item.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#EAEAEA] text-[#101010] border border-[#101010]/40 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                              title="Editar Reserva"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span className="hidden sm:inline">Editar</span>
                            </button>
                          )}

                          {item.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(item.id, 'cancelled')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-700 hover:bg-rose-800 text-white border border-rose-900 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                              title="Cancelar Reserva"
                            >
                              <XCircle className="w-3 h-3" aria-hidden="true" />
                              <span className="hidden sm:inline">Cancelar</span>
                            </button>
                          )}

                          {onDelete &&
                            (confirmDeleteId === item.id ? (
                              <span className="inline-flex items-center gap-1.5 pl-1">
                                <span className="text-[10px] font-mono font-bold uppercase text-[#6F1D1B]">
                                  ¿Eliminar?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDelete(item.id)
                                    setConfirmDeleteId(null)
                                  }}
                                  className="px-2 py-1 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 border border-[#101010]/30 bg-white text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                                >
                                  No
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label={`Eliminar reserva ${item.code || item.id}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#6F1D1B] hover:text-[#F3F3F3] text-[#6F1D1B] border border-[#6F1D1B] text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                                title="Eliminar Reserva"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                <span className="hidden sm:inline">Eliminar</span>
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-[#F8F8F7]">
                        <td colSpan="6" className="p-6 border-t border-[#101010]/15">
                          <ReservationDetailPanel
                            reservation={item}
                            onClose={() => handleToggleDetail(item.id)}
                          />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Resumen inferior */}
      <div className="px-6 py-4 bg-[#F3F3F3] border-t border-[#101010]/15 flex items-center justify-between text-xs font-mono text-[#101010]/70">
        <span>Mostrando {filteredReservations.length} de {reservations.length} reservas registradas</span>
        <span className="text-[#6F1D1B] font-bold uppercase tracking-wider">Ámbar Back-Office System</span>
      </div>
    </div>
  )
}
