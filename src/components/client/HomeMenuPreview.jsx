import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { MENU_FALLBACK_IMAGE, CATEGORY_ORDER, CATEGORY_META } from '../../data/menu'

export default function HomeMenuPreview({ availableMenuItems, apiFallback }) {
  const menuPreviewCategories = CATEGORY_ORDER.map((key) => {
    const { title } = CATEGORY_META[key]
    const catItems = availableMenuItems.filter((item) => item.category === key)
    return {
      key,
      title,
      countLabel: `${catItems.length} ${catItems.length === 1 ? 'propuesta' : 'propuestas'}`,
      items: catItems.slice(0, 2),
    }
  })

  return (
    <section className="bg-[#101010] text-[#F3F3F3] py-24 sm:py-36 px-6 sm:px-12 lg:px-20 border-b border-[#F3F3F3]/15">
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#F3F3F3]/15">
          <div>
            <h2 className="font-serif-classic text-4xl sm:text-6xl uppercase tracking-tight text-[#F3F3F3]">
              La Carta de Ámbar
            </h2>
          </div>
          <Link
            to="/carta"
            className="inline-flex items-center gap-3 px-6 py-3.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-[0.2em] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer self-start md:self-auto"
          >
            <span>Ver Carta Completa</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Vista previa editorial por categoría */}
        {apiFallback && (
          <p className="text-[11px] font-mono text-[#919191]">
            API no disponible, usando datos locales
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {menuPreviewCategories.map((cat) => (
            <div
              key={cat.key}
              className="border border-[#F3F3F3]/15 bg-[#151515] p-6 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#F3F3F3]/15">
                  <div>
                    <h3 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#F3F3F3]">
                      {cat.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#919191] uppercase tracking-wider">
                    {cat.countLabel}
                  </span>
                </div>

                <ul className="divide-y divide-[#F3F3F3]/10">
                  {cat.items.map((item) => (
                    <li key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-4">
                      <div className="w-20 h-20 bg-[#181818] border border-[#F3F3F3]/15 overflow-hidden shrink-0">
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
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="font-serif-classic text-lg text-[#F3F3F3]">
                            {item.name}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#F3F3F3] whitespace-nowrap shrink-0">
                            S/ {item.price}
                          </span>
                        </div>
                        <p className="text-xs text-[#919191] font-golos leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#F3F3F3]/10 flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#919191]">Selección destacada</span>
                <Link
                  to="/carta"
                  className="text-[#F3F3F3] hover:text-[#6F1D1B] uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
                >
                  <span>Explorar {cat.title}</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
