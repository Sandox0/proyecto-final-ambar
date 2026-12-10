import React, { useState, useMemo, memo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, AlertCircle } from 'lucide-react'
import {
  MENU_CATEGORIES,
  MENU_FALLBACK_IMAGE,
  CATEGORY_ORDER,
  CATEGORY_META,
} from '../data/menu'
import { useApiMenu } from '../hooks/useApiMenu'

const MenuCard = memo(function MenuCard({ item }) {
  return (
    <article className="bg-white border border-[#101010]/20 flex flex-col justify-between overflow-hidden">
      <div>
        <div className="h-56 sm:h-64 w-full bg-[#181818] overflow-hidden border-b border-[#101010]/15">
          <img
            src={item.image || MENU_FALLBACK_IMAGE}
            alt={item.name}
            loading="lazy"
            onError={(e) => {
              if (e.currentTarget.src !== MENU_FALLBACK_IMAGE) {
                e.currentTarget.src = MENU_FALLBACK_IMAGE
              }
            }}
            className="w-full h-full object-cover contrast-105"
          />
        </div>

        <div className="p-6 space-y-3">
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#101010]/10">
            <h3 className="font-serif-classic text-xl sm:text-2xl text-[#101010] leading-snug">
              {item.name}
            </h3>
            <span className="font-mono text-base font-bold text-[#6F1D1B] whitespace-nowrap shrink-0">
              S/ {item.price}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#101010]/80 font-golos leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {item.allergens && (
        <div className="px-6 pb-6 pt-3 border-t border-[#101010]/10 flex items-center text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 text-[#101010]/75">
            <AlertCircle className="w-3.5 h-3.5 text-[#6F1D1B] shrink-0" aria-hidden="true" />
            <span>Alérgenos: {item.allergens}</span>
          </span>
        </div>
      )}
    </article>
  )
})

/**
 * Menu (/carta — Estilo Editorial Étage):
 * - Presenta la carta completa de cocina experimental peruana agrupada por categorías.
 * - Filtro accesible por categoría (Todas, Entradas, Platos, Postres, Bebidas).
 * - Sistema visual #6F1D1B / #101010 / #F3F3F3, Old Standard TT + Golos Text + mono, sin pills ni gradientes.
 */
export default function Menu() {
  const { availableMenuItems, apiFallback } = useApiMenu()
  const [activeCategory, setActiveCategory] = useState('all')

  const visibleSections = useMemo(() => {
    const keysToRender = activeCategory === 'all' ? CATEGORY_ORDER : [activeCategory]

    return keysToRender.map((catKey) => ({
      key: catKey,
      meta: CATEGORY_META[catKey],
      items: availableMenuItems.filter((item) => item.category === catKey),
    }))
  }, [activeCategory, availableMenuItems])

  const totalVisible = useMemo(
    () => visibleSections.reduce((acc, section) => acc + section.items.length, 0),
    [visibleSections]
  )

  return (
    <div className="w-full bg-[#F3F3F3] text-[#101010] font-golos py-12 sm:py-16 px-6 sm:px-12 lg:px-20 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* ENCABEZADO EDITORIAL DE LA CARTA */}
        <header className="pb-8 border-b border-[#101010]/20 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-serif-classic text-4xl sm:text-6xl uppercase tracking-tight text-[#101010]">
                Carta Experimental
              </h1>
              <p className="text-sm sm:text-base text-[#101010]/75 font-serif-classic italic mt-2 max-w-2xl">
                "Cocina peruana de investigación. Cada plato responde a la estación, la maduración biológica y el territorio."
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-2">
              <div className="text-xs font-mono text-[#101010]/70 border border-[#101010]/20 bg-white px-4 py-2.5 self-start lg:self-auto">
                <span>{totalVisible} propuestas mostradas</span>
              </div>
              {apiFallback && (
                <p className="text-[11px] font-mono text-[#101010]/65">
                  API no disponible, usando datos locales
                </p>
              )}
            </div>
          </div>

          {/* FILTRO DE CATEGORÍAS (SIN PILLS, BORDES RECTOS) */}
          <div
            role="tablist"
            aria-label="Filtrar carta por categoría"
            className="flex flex-wrap items-center gap-2 pt-2"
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
                  className={`px-4 py-2 text-xs font-mono uppercase tracking-[0.18em] font-semibold border transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#F3F3F3] ${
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
        </header>

        {/* LISTADO DE CATEGORÍAS Y PLATOS */}
        <div className="space-y-16">
          {visibleSections.map((section) => (
            <section
              key={section.key}
              aria-labelledby={`cat-heading-${section.key}`}
              className="space-y-6"
            >
              {/* Cabecera de Sección */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#101010]/20">
                <div>
                  <h2
                    id={`cat-heading-${section.key}`}
                    className="font-serif-classic text-3xl sm:text-4xl uppercase tracking-tight text-[#101010]"
                  >
                    {section.meta.title}
                  </h2>
                </div>
                <p className="text-xs font-golos text-[#101010]/70 max-w-md">
                  {section.meta.subtitle}
                </p>
              </div>

              {/* Grilla editorial de platos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {section.items.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* CIERRE EDITORIAL CON CTA A RESERVA */}
        <section className="bg-[#101010] text-[#F3F3F3] p-8 sm:p-12 border border-[#101010] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#F3F3F3]">
              ¿Deseas Reservar tu Mesa en Ámbar?
            </h2>
            <p className="text-xs sm:text-sm text-[#919191] font-golos">
              Selecciona fecha y turno disponible en nuestro asistente de reservas. Precios expresados en soles (S/), incluyen IGV.
            </p>
          </div>

          <Link
            to="/reservar"
            className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-[0.2em] font-semibold transition-colors border border-[#6F1D1B] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] shrink-0"
          >
            <span>Reservar Mesa</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  )
}
