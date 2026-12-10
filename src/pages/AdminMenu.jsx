import React, { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, CheckCircle2, XCircle } from 'lucide-react'
import { MENU_CATEGORIES, MENU_FALLBACK_IMAGE } from '../data/menu'
import { useEditableMenu } from '../hooks/useEditableMenu'
import DishForm from '../components/admin/DishForm'

const CATEGORY_LABELS = {
  entradas: 'Entradas',
  platos: 'Platos',
  postres: 'Postres',
  bebidas: 'Bebidas',
}

/**
 * AdminMenu (/admin/carta):
 * - Gestión completa de la carta desde el Back-Office (añadir, editar, eliminar y activar/desactivar).
 * - Usa DishForm reutilizable y useEditableMenu como fuente única de verdad.
 */
export default function AdminMenu() {
  const { menuItems, addDish, updateDish, deleteDish } = useEditableMenu()

  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingDish, setEditingDish] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [notification, setNotification] = useState('')
  const [errorNotice, setErrorNotice] = useState('')

  const filteredDishes = useMemo(() => {
    if (categoryFilter === 'all') return menuItems
    return menuItems.filter((item) => item.category === categoryFilter)
  }, [menuItems, categoryFilter])

  const showNotice = (msg) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 3500)
  }

  const handleOpenCreate = () => {
    setEditingDish(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenEdit = (dish) => {
    setEditingDish(dish)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFormSubmit = async (formData) => {
    setErrorNotice('')
    const result = editingDish
      ? await updateDish(editingDish.id, formData)
      : await addDish(formData)

    if (result?.success) {
      setShowForm(false)
      setEditingDish(null)
      showNotice(result.message)
    }
    return result
  }

  const handleConfirmDelete = async (id) => {
    setErrorNotice('')
    setDeletingId(id)
    try {
      const result = await deleteDish(id)
      if (result?.success) {
        showNotice(result.message)
      } else {
        setErrorNotice(result?.message || 'No se pudo eliminar el plato.')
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
          <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
            Gestión de Carta
          </h1>
          <p className="text-xs text-[#101010]/70 mt-1">
            Los cambios realizados aquí se reflejan inmediatamente en /carta, el Home y el pre-pedido del cliente.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer border border-[#6F1D1B] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Añadir Plato</span>
        </button>
      </div>

      {/* Notificación de guardado / eliminación */}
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

      {errorNotice && (
        <div
          role="alert"
          className="p-4 border-l-4 border-rose-700 bg-rose-50 border border-rose-600/30 text-rose-950 text-xs font-mono flex items-center justify-between"
        >
          <span className="font-semibold">{errorNotice}</span>
          <button
            type="button"
            onClick={() => setErrorNotice('')}
            aria-label="Cerrar alerta"
            className="text-rose-900/70 hover:text-rose-950 font-bold px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            ✕
          </button>
        </div>
      )}

      {/* Formulario reutilizable para crear o editar */}
      {showForm && (
        <DishForm
          initialDish={editingDish}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingDish(null)
          }}
        />
      )}

      {/* Filtro por categoría */}
      <div className="bg-white border border-[#101010]/20 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#101010]/15 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filtrar platos por categoría"
            className="flex flex-wrap items-center gap-1.5"
          >
            {MENU_CATEGORIES.map((cat) => {
              const isSelected = categoryFilter === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                    isSelected
                      ? 'bg-[#101010] text-[#F3F3F3] border-[#101010]'
                      : 'bg-[#F3F3F3] hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/15'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          <span className="text-xs font-mono text-[#101010]/70">
            Mostrando {filteredDishes.length} registros
          </span>
        </div>

        {/* Tabla de Platos */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3F3F3] border-b border-[#101010]/20 text-[11px] font-mono uppercase tracking-wider text-[#101010]/80 font-bold">
                <th className="py-3.5 px-6">Plato</th>
                <th className="py-3.5 px-6">Categoría</th>
                <th className="py-3.5 px-6">Precio</th>
                <th className="py-3.5 px-6">Estado</th>
                <th className="py-3.5 px-6 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101010]/10 text-xs">
              {filteredDishes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-[#101010]/60 font-mono">
                    No hay platos registrados en esta categoría.
                  </td>
                </tr>
              ) : (
                filteredDishes.map((dish) => {
                  const isAvailable = dish.available !== false
                  const isConfirmingDelete = confirmDeleteId === dish.id

                  return (
                    <tr key={dish.id} className="hover:bg-[#F3F3F3]/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-[#181818] border border-[#101010]/15 overflow-hidden shrink-0">
                            <img
                              src={dish.image || MENU_FALLBACK_IMAGE}
                              alt={dish.name}
                              loading="lazy"
                              onError={(e) => {
                                if (e.currentTarget.src !== MENU_FALLBACK_IMAGE) {
                                  e.currentTarget.src = MENU_FALLBACK_IMAGE
                                }
                              }}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-md">
                            <span className="font-serif-classic text-base font-bold text-[#101010] block">
                              {dish.name}
                            </span>
                            {dish.description && (
                              <span className="text-[11px] text-[#101010]/65 font-golos block truncate">
                                {dish.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 font-mono uppercase text-[11px] text-[#101010]/80">
                        {CATEGORY_LABELS[dish.category] || dish.category}
                      </td>

                      <td className="py-4 px-6 font-mono font-bold text-sm text-[#6F1D1B] whitespace-nowrap">
                        S/ {dish.price}
                      </td>

                      <td className="py-4 px-6">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border bg-emerald-50 text-emerald-950 border-emerald-600/40">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>Disponible</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider border bg-rose-50 text-rose-950 border-rose-600/40">
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                            <span>No disponible</span>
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
                              disabled={deletingId === dish.id}
                              onClick={() => handleConfirmDelete(dish.id)}
                              className="px-2.5 py-1 bg-rose-700 hover:bg-rose-800 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[10px] font-mono font-bold uppercase tracking-wider border border-rose-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                            >
                              {deletingId === dish.id ? 'Eliminando...' : 'Confirmar'}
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
                              onClick={() => handleOpenEdit(dish)}
                              aria-label={`Editar ${dish.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#101010] hover:bg-[#6F1D1B] text-[#F3F3F3] text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(dish.id)}
                              aria-label={`Eliminar ${dish.name}`}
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
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
