import React, { useState, useMemo } from 'react'
import { Grid, Plus, Pencil, Trash2, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { SALON_ZONES } from '../data/tables'
import { useEditableTables } from '../hooks/useEditableTables'
import { useCombinedReservations } from '../hooks/useCombinedReservations'
import TableForm from '../components/admin/TableForm'

/**
 * AdminTables (/admin/mesas):
 * - Gestión de mesas del salón desde el Back-Office (añadir, editar, activar/desactivar, eliminar).
 * - Protege la regla de cobertura mínima por zona (1 de 2p, 1 de 4p y 1 de 6p) y bloquea
 *   el borrado de mesas con reservas activas.
 */
export default function AdminTables() {
  const {
    tables,
    totalActiveTables,
    totalActiveSeats,
    addTable,
    updateTable,
    deleteTable,
  } = useEditableTables()
  const { reservations } = useCombinedReservations()

  const [zoneFilter, setZoneFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingTable, setEditingTable] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [notification, setNotification] = useState('')
  const [errorAlert, setErrorAlert] = useState('')

  const filteredTables = useMemo(() => {
    if (zoneFilter === 'all') return tables
    return tables.filter((t) => t.zone === zoneFilter)
  }, [tables, zoneFilter])

  const showNotice = (msg) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 3500)
  }

  const handleOpenCreate = () => {
    setErrorAlert('')
    setEditingTable(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenEdit = (table) => {
    setErrorAlert('')
    setEditingTable(table)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFormSubmit = async (formData) => {
    setErrorAlert('')
    const result = editingTable
      ? await updateTable(editingTable.id, formData)
      : await addTable(formData)

    if (result?.success) {
      setShowForm(false)
      setEditingTable(null)
      showNotice(result.message)
    }
    return result
  }

  const handleConfirmDelete = async (id) => {
    setErrorAlert('')
    setDeletingId(id)
    try {
      const result = await deleteTable(id, reservations)
      if (result?.success) {
        showNotice(result.message)
      } else {
        setErrorAlert(result?.message || 'No se pudo eliminar la mesa.')
      }
    } finally {
      setDeletingId(null)
      setConfirmDeleteId(null)
    }
  }

  return (
    <div className="space-y-8 font-golos text-[#101010]">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#101010]/15">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-[#101010]/20 bg-white text-[#6F1D1B] text-[10px] font-mono font-bold uppercase tracking-wider mb-2">
            <Grid className="w-3.5 h-3.5" aria-hidden="true" />
            {totalActiveTables} mesas activas • {totalActiveSeats} asientos totales
          </div>
          <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
            Gestión de Mesas
          </h1>
          <p className="text-xs text-[#101010]/70 mt-1">
            Cada zona debe conservar al menos 1 mesa activa de 2, 4 y 6 personas. Las mesas inactivas no aparecen en el plano del cliente.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer border border-[#6F1D1B] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Añadir Mesa</span>
        </button>
      </div>

      {/* Alertas */}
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
            aria-label="Cerrar alerta de error"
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

      {/* Formulario reutilizable */}
      {showForm && (
        <TableForm
          initialTable={editingTable}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingTable(null)
          }}
        />
      )}

      {/* Filtro por zona y tabla */}
      <div className="bg-white border border-[#101010]/20 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#101010]/15 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filtrar mesas por zona"
            className="flex flex-wrap items-center gap-1.5"
          >
            {[{ id: 'all', label: 'Todas las zonas' }, ...SALON_ZONES.map((z) => ({ id: z.name, label: z.name }))].map(
              (tab) => {
                const isSelected = zoneFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setZoneFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                      isSelected
                        ? 'bg-[#101010] text-[#F3F3F3] border-[#101010]'
                        : 'bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/15'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              }
            )}
          </div>

          <span className="text-xs font-mono text-[#101010]/70">
            Mostrando {filteredTables.length} de {tables.length} mesas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3F3F3] border-b border-[#101010]/20 text-[11px] font-mono uppercase tracking-wider text-[#101010]/80 font-bold">
                <th className="py-3.5 px-6">Mesa</th>
                <th className="py-3.5 px-6">Zona</th>
                <th className="py-3.5 px-6">Capacidad</th>
                <th className="py-3.5 px-6">Estado</th>
                <th className="py-3.5 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101010]/10 text-xs">
              {filteredTables.map((table) => {
                const isActive = table.active !== false
                const isConfirmingDelete = confirmDeleteId === table.id

                return (
                  <tr key={table.id} className="hover:bg-[#F3F3F3]/50 transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-serif-classic text-base font-bold text-[#101010] block">
                        {table.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#101010]/50">{table.id}</span>
                    </td>

                    <td className="py-4 px-6 font-mono text-xs text-[#101010]/85">
                      {table.zone}
                    </td>

                    <td className="py-4 px-6 font-mono font-bold text-sm text-[#6F1D1B]">
                      {table.capacity} personas
                    </td>

                    <td className="py-4 px-6">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border bg-emerald-50 text-emerald-950 border-emerald-600/40">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Activa</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border bg-rose-50 text-rose-950 border-rose-600/40">
                          <XCircle className="w-3 h-3" aria-hidden="true" />
                          <span>Inactiva</span>
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      {isConfirmingDelete ? (
                        <div className="inline-flex items-center gap-2">
                          <span className="text-[11px] font-mono text-[#6F1D1B] font-bold">
                            ¿Eliminar?
                          </span>
                          <button
                            type="button"
                            disabled={deletingId === table.id}
                            onClick={() => handleConfirmDelete(table.id)}
                            className="px-2.5 py-1 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[10px] font-mono font-bold uppercase tracking-wider border border-rose-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            {deletingId === table.id ? 'Eliminando...' : 'Confirmar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 bg-white hover:bg-[#F3F3F3] text-[#101010] text-[10px] font-mono font-bold uppercase tracking-wider border border-[#101010]/25 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(table)}
                            aria-label={`Editar ${table.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#101010] hover:bg-[#6F1D1B] text-[#F3F3F3] text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            <Pencil className="w-3 h-3" aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(table.id)}
                            aria-label={`Eliminar ${table.name}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-800 border border-rose-600/40 text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                          >
                            <Trash2 className="w-3 h-3" aria-hidden="true" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
