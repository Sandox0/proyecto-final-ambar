import React from 'react'

export default function HomePhilosophy({
  totalActiveTables,
  totalSeats,
  totalZones,
  maxGuestsPerReservation,
}) {
  return (
    <section
      id="filosofia"
      className="bg-[#F3F3F3] text-[#101010] py-24 sm:py-36 px-6 sm:px-12 lg:px-20 border-b border-[#101010]/20"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="font-serif-classic text-4xl sm:text-6xl uppercase tracking-tight text-[#101010]">
              Tres Pilares Innegociables
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#101010]/80 font-serif-classic italic max-w-md">
            "No seguimos recetas fijas. El ecosistema dicta los tiempos y la maduración biológica define el sabor."
          </p>
        </div>

        {/* Lista editorial con numeración romana y fotos al costado */}
        <div className="divide-y divide-[#101010]/20 border-y border-[#101010]/20">
          {/* Pilar I */}
          <article className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-2">
              <span className="font-serif-classic text-5xl sm:text-7xl font-normal text-[#6F1D1B] block">
                I
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#101010]/60 block mt-1">
                Bioma & Origen
              </span>
            </div>
            <div className="md:col-span-6 space-y-3">
              <h3 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
                Territorio Puro
              </h3>
              <p className="text-xs sm:text-sm text-[#101010]/80 leading-relaxed font-golos">
                Trazabilidad directa con pequeñas comunidades de agricultores andinos y pescadores artesanales de anzuelo. Cada producto proviene de pisos ecológicos específicos entre los 0 y los 4,200 metros sobre el nivel del mar.
              </p>
            </div>
            <div className="md:col-span-4 h-48 sm:h-56 bg-[#E5E5E5] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=800&q=80"
                alt="Tubérculos y raíces nativas recolectadas en los Andes peruanos"
                loading="lazy"
                className="w-full h-full object-cover contrast-110 hover:scale-105 transition-transform duration-500"
              />
            </div>
          </article>

          {/* Pilar II */}
          <article className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-2">
              <span className="font-serif-classic text-5xl sm:text-7xl font-normal text-[#6F1D1B] block">
                II
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#101010]/60 block mt-1">
                Microbiología
              </span>
            </div>
            <div className="md:col-span-6 space-y-3">
              <h3 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
                Fermentos & Tiempo
              </h3>
              <p className="text-xs sm:text-sm text-[#101010]/80 leading-relaxed font-golos">
                Nuestra bodega de fermentación biológica alberga misos de quinua y kiwicha, vinagres de frutas amazónicas silvestres, garums de conchas y kombuchas botánicas. Dejamos que los microorganismos transformen los ingredientes durante meses.
              </p>
            </div>
            <div className="md:col-span-4 h-48 sm:h-56 bg-[#E5E5E5] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80"
                alt="Vasijas de vidrio oscuro y fermentos botánicos en maduración lenta"
                loading="lazy"
                className="w-full h-full object-cover contrast-110 hover:scale-105 transition-transform duration-500"
              />
            </div>
          </article>

          {/* Pilar III */}
          <article className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-2">
              <span className="font-serif-classic text-5xl sm:text-7xl font-normal text-[#6F1D1B] block">
                III
              </span>
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#101010]/60 block mt-1">
                Capacidad Fija
              </span>
            </div>
            <div className="md:col-span-6 space-y-3">
              <h3 className="font-serif-classic text-2xl sm:text-3xl uppercase tracking-tight text-[#101010]">
                Exclusividad Íntima
              </h3>
              <p className="text-xs sm:text-sm text-[#101010]/80 leading-relaxed font-golos">
                Salón de <strong>{totalActiveTables} mesas y {totalSeats} asientos</strong> distribuidos en {totalZones} zonas, con un máximo de <strong>{maxGuestsPerReservation} personas por reserva</strong>. Cada mesa recibe atención directa del equipo de sala a ritmo sosegado.
              </p>
            </div>
            <div className="md:col-span-4 h-48 sm:h-56 bg-[#E5E5E5] overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80"
                alt="Mesa reservada para cuatro comensales bajo luz focalizada"
                loading="lazy"
                className="w-full h-full object-cover contrast-110 hover:scale-105 transition-transform duration-500"
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
