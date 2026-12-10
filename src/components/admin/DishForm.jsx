import React, { useState, useEffect } from 'react'
import { AlertCircle, Save, X } from 'lucide-react'
import { MENU_CATEGORIES } from '../../data/menu'

const CATEGORY_OPTIONS = MENU_CATEGORIES.filter((c) => c.id !== 'all')

/**
 * DishForm:
 * - Formulario reutilizable para crear y editar platos de la carta.
 */
export default function DishForm({ initialDish = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialDish)

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'entradas',
    image: '',
    available: true,
  })
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (initialDish) {
      setForm({
        name: initialDish.name || '',
        description: initialDish.description || '',
        price: initialDish.price ?? '',
        category: initialDish.category || 'entradas',
        image: initialDish.image || '',
        available: initialDish.available !== false,
      })
    } else {
      setForm({
        name: '',
        description: '',
        price: '',
        category: 'entradas',
        image: '',
        available: true,
      })
    }
    setErrorMessage('')
  }, [initialDish])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSubmitting) return
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const result = await onSubmit(form)
      if (result && !result.success) {
        setErrorMessage(result.message || 'Verifica los campos del formulario.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#101010]/20 p-6 sm:p-8 space-y-6 font-golos text-[#101010]"
    >
      <div className="pb-4 border-b border-[#101010]/15 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#6F1D1B] font-bold block mb-1">
            {isEditing ? `Editando ${initialDish.id}` : 'Nuevo Registro'}
          </span>
          <h2 className="font-serif-classic text-2xl uppercase tracking-tight text-[#101010]">
            {isEditing ? 'Editar Plato' : 'Añadir Plato Nuevo'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Cerrar formulario"
          className="p-2 border border-[#101010]/20 hover:bg-[#F3F3F3] text-[#101010] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
        >
          <AlertCircle className="w-4 h-4 text-[#6F1D1B] shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label
            htmlFor="dish-name"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Nombre del Plato *
          </label>
          <input
            id="dish-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Ej. Tiradito de Conchas en Fermento de Tumbo"
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>

        <div>
          <label
            htmlFor="dish-price"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Precio en Soles (S/) *
          </label>
          <input
            id="dish-price"
            type="number"
            min="1"
            step="0.5"
            value={form.price}
            onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
            placeholder="58"
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>

        <div>
          <label
            htmlFor="dish-category"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Categoría *
          </label>
          <select
            id="dish-category"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="dish-description"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            Descripción Corta
          </label>
          <textarea
            id="dish-description"
            rows="2"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Descripción técnica de ingredientes y preparación..."
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] resize-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="dish-image"
            className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
          >
            URL de Imagen (https://...)
          </label>
          <input
            id="dish-image"
            type="text"
            value={form.image}
            onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
            placeholder="https://images.unsplash.com/photo-..."
            className="w-full px-4 py-2.5 border border-[#101010]/25 bg-white text-sm font-mono text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          />
        </div>

        <div className="sm:col-span-2 pt-1">
          <label
            htmlFor="dish-available"
            className="inline-flex items-center gap-3 cursor-pointer select-none"
          >
            <input
              id="dish-available"
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm((prev) => ({ ...prev, available: e.target.checked }))}
              className="w-4 h-4 accent-[#6F1D1B] cursor-pointer"
            />
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-[#101010]">
              Disponible en la carta pública y pre-pedido
            </span>
          </label>
        </div>
      </div>

      <div className="pt-4 border-t border-[#101010]/15 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 border border-[#101010]/25 bg-white hover:bg-[#F3F3F3] text-[#101010] text-xs font-mono uppercase tracking-wider font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#6F1D1B] hover:bg-[#8B2624] disabled:opacity-60 disabled:cursor-not-allowed text-[#F3F3F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Guardar Plato'}
          </span>
        </button>
      </div>
    </form>
  )
}
