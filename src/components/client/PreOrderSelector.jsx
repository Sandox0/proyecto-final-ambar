import React, { useState, useMemo, memo } from 'react'
import { Plus, Minus, ArrowLeft, ArrowRight, UtensilsCrossed } from 'lucide-react'
import {
  MENU_CATEGORIES,
  MENU_FALLBACK_IMAGE,
  CATEGORY_ORDER,
  CATEGORY_META,
} from '../../data/menu'
import { useApiMenu } from '../../hooks/useApiMenu'
import { calculatePreOrderSubtotal, countPreOrderItems } from '../../utils/pricing'

const PreOrderDishRow = memo(function PreOrderDishRow({ dish, quantity, onUpdateItemQuantity }) {
  return (
    <article
      className={`bg-white border p-4 flex flex-col sm:flex-row gap-4 justify-between transition-colors ${
        quantity > 0 ? 'border-[#6F1D1B]' : 'border-[#101010]/20'
      }`}
    >
      <div className="flex gap-4 items-start flex-1 min-w-0">
        <div className="w-20 h-20 bg-[#181818] border border-[#101010]/15 overflow-hidden shrink-0">
          <img
            src={dish.image || MENU_FALLBACK_IMAGE}
            alt={dish.name}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== MENU_FALLBACK_IMAGE) {
                e.currentTarget.src = MENU_FALLBACK_IMAGE
              }
            }}
            className="w-full h-full object-cover contrast-105"
          />
        </div>

        <div className="space-y-1 min-w-0">
          <h4 className="font-serif-classic text-lg sm:text-xl text-[#101010] leading-snug">
            {dish.name}
          </h4>
          <p className="text-xs text-[#101010]/75 font-golos leading-relaxed">
            {dish.description}
          </p>
          <span className="inline-block font-mono text-xs font-bold text-[#6F1D1B] pt-1">
            S/ {dish.price}
          </span>
        </div>
      </div>

      {/* Controles de cantidad */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#101010]/10">
        <div className="inline-flex items-center border border-[#101010]/25 bg-[#F3F3F3]">
          <button
            type="button"
            disabled={quantity === 0}
            onClick={() => onUpdateItemQuantity(dish, quantity - 1)}
            aria-label={`Quitar ${dish.name}`}
            className="w-9 h-9 flex items-center justify-center text-[#101010] hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span
            className="w-10 text-center font-mono text-xs font-bold text-[#101010]"
            aria-live="polite"
          >
            {quantity}
          </span>

          <button
            type="button"
            onClick={() => onUpdateItemQuantity(dish, quantity + 1)}
            aria-label={`Añadir ${dish.name}`}
            className="w-9 h-9 flex items-center justify-center bg-[#101010] hover:bg-[#6F1D1B] text-[#F3F3F3] cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {quantity > 0 && (
          <span className="font-mono text-[11px] font-bold text-[#101010]">
            S/ {quantity * dish.price}
          </span>
        )}
      </div>
    </article>
  )
})

/**
 * PreOrderSelector (Paso 3 del Wizard — Opcional):
 * - Reutiliza src/data/menu.js sin duplicar platos.
 * - Permite añadir o quitar platos por categoría con controles accesibles.
 * - Muestra subtotal en vivo (S/) y resumen de platos elegidos o "Sin pre-pedido".
 */
export default function PreOrderSelector({
  items = [],
  onUpdateItemQuantity,
  onBack,
  onNext,
}) {
  const { availableMenuItems, apiFallback } = useApiMenu()
  const [activeCategory, setActiveCategory] = useState('all')

  const quantityById = useMemo(() => {
    const map = {}
    items.forEach((entry) => {
      map[entry.id] = entry.quantity
    })
    return map
  }, [items])

  const subtotal = useMemo(() => calculatePreOrderSubtotal(items), [items])

  const totalDishesCount = useMemo(
    () => countPreOrderItems(items),
    [items]
  )

  const sections = useMemo(() => {
    const keys = activeCategory === 'all' ? CATEGORY_ORDER : [activeCategory]
    return keys.map((key) => ({
      key,
      title: `${CATEGORY_META[key].code} • ${CATEGORY_META[key].title}`,
      dishes: availableMenuItems.filter((dish) => dish.category === key),
    }))
  }, [activeCategory, availableMenuItems])

  return (
    <div className="space-y-10 font-golos text-[#101010]">
      {apiFallback && (
        <p className="text-[11px] font-mono text-[#101010]/65">
          API no disponible, usando datos locales
        </p>
      )}
      {/* Encabezado y filtro de categorías */}
      <div className="pb-6 border-b border-[#101010]/15 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-serif-classic text-3xl sm:text-4xl uppercase tracking-tight text-[#101010]">
              Carta / Pre-pedido
            </h2>
            <p className="text-xs sm:text-sm text-[#101010]/70 mt-1">
              Puedes adelantar tu selección de platos o continuar sin pre-pedido y ordenar directamente en mesa.
            </p>
          </div>
        </div>

        {/* Pestañas de categoría */}
        <div
          role="tablist"
          aria-label="Filtrar platos para pre-pedido"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          {MENU_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category.id)}
                className={`px-3.5 py-2 text-xs font-mono uppercase tracking-[0.16em] font-semibold border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 ${
                  isSelected
                    ? 'bg-[#101010] text-[#F3F3F3] border-[#101010]'
                    : 'bg-white hover:bg-[#EAEAEA] text-[#101010] border-[#101010]/20'
                }`}
              >
                {category.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Layout 2 columnas: Catálogo de platos + Resumen en vivo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Lista de platos por categoría */}
        <div className="lg:col-span-8 space-y-12">
          {sections.map((section) => (
            <section key={section.key} className="space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#6F1D1B] font-bold pb-2 border-b border-[#101010]/15">
                {section.title}
              </h3>

              <div className="space-y-4">
                {section.dishes.map((dish) => (
                  <PreOrderDishRow
                    key={dish.id}
                    dish={dish}
                    quantity={quantityById[dish.id] || 0}
                    onUpdateItemQuantity={onUpdateItemQuantity}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Panel lateral oscuro: Resumen del Pre-pedido en vivo */}
        <aside className="lg:col-span-4 bg-[#101010] text-[#F3F3F3] p-6 sm:p-8 border border-[#F3F3F3]/15 lg:sticky lg:top-28 space-y-6">
          <div className="border-b border-[#F3F3F3]/15 pb-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#919191] block mb-1">
                Resumen de Carta
              </span>
              <h3 className="font-serif-classic text-2xl uppercase tracking-tight text-[#F3F3F3]">
                Tu Pre-pedido
              </h3>
            </div>
            <UtensilsCrossed className="w-5 h-5 text-[#6F1D1B]" aria-hidden="true" />
          </div>

          {items.length === 0 ? (
            <div className="py-6 border border-dashed border-[#F3F3F3]/20 p-4 text-center space-y-1">
              <p className="font-mono text-xs font-bold text-[#F3F3F3] uppercase tracking-wider">
                Sin pre-pedido
              </p>
              <p className="text-[11px] text-[#919191] font-golos">
                Puedes continuar al Paso 4 sin elegir platos o añadir los que desees desde la carta.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#F3F3F3]/10 text-xs font-mono max-h-72 overflow-y-auto pr-1">
              {items.map((entry) => (
                <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[#F3F3F3] block">
                      {entry.quantity} × {entry.name}
                    </span>
                    <span className="text-[10px] text-[#919191]">
                      S/ {entry.unitPrice} c/u
                    </span>
                  </div>
                  <span className="text-[#F3F3F3] font-bold whitespace-nowrap shrink-0">
                    S/ {entry.subtotal}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-4 border-t border-[#F3F3F3]/15 flex items-baseline justify-between gap-4 font-mono">
            <span className="text-xs uppercase tracking-wider text-[#919191] min-w-0">
              Subtotal Pre-pedido ({totalDishesCount} {totalDishesCount === 1 ? 'plato' : 'platos'})
            </span>
            <strong className="text-2xl text-[#F3F3F3] whitespace-nowrap shrink-0">S/ {subtotal}</strong>
          </div>
        </aside>
      </div>

      {/* Navegación del Paso 3 */}
      <div className="pt-6 border-t border-[#101010]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 border border-[#101010]/30 hover:border-[#101010] text-[#101010] text-xs uppercase tracking-[0.2em] font-medium transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver a Mesa y Zona</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 cursor-pointer"
        >
          <span>Continuar a Datos del Titular</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
