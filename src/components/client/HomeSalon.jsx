import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function HomeSalon({ totalActiveTables, totalZones }) {
  return (
    <section className="bg-[#101010] text-[#F3F3F3] py-20 sm:py-32 px-6 sm:px-12 lg:px-20 border-b border-[#F3F3F3]/10">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#F3F3F3]/15">
          <div>
            <h2 className="font-serif-classic text-3xl sm:text-5xl uppercase tracking-tight text-[#F3F3F3]">
              El Salón & La Cocina Abierta
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#919191] max-w-md font-golos leading-relaxed">
            Iluminación cenital atenuada, piedra volcánica y maderas nativas. Una cocina concebida como taller de experimentación sin barreras visuales.
          </p>
        </div>

        {/* Composición asimétrica de 2 fotografías gigantes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Foto 1: Salón en plano cinematográfico amplio */}
          <div className="lg:col-span-7 relative group overflow-hidden bg-[#181818] min-h-[380px] sm:min-h-[520px]">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80"
              alt="Vista íntima del salón con luz tenue y arquitectura sobria"
              loading="lazy"
              className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
            />
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#F3F3F3]">
                Salón Cenital — {totalActiveTables} mesas en {totalZones} zonas
              </span>
            </div>
          </div>

          {/* Foto 2: Fuego vivo y cocinero en acción */}
          <div className="lg:col-span-5 relative group overflow-hidden bg-[#181818] min-h-[380px] sm:min-h-[520px]">
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=80"
              alt="Cocina abierta en servicio con fuego y precisión culinaria"
              loading="lazy"
              className="w-full h-full object-cover contrast-110 group-hover:scale-105 transition-all duration-700 ease-out"
            />
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#F3F3F3]">
                Laboratorio de Cocción & Fuego de Leña
              </span>
            </div>
          </div>
        </div>

        {/* Sistema de reserva intercalado */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-[#F3F3F3]/10">
          <span className="text-xs uppercase font-mono tracking-[0.2em] text-[#919191]">
            Servicio de almuerzo y cena con aforo garantizado
          </span>
          <Link
            to="/reservar"
            className="inline-flex items-center gap-3 px-8 py-3.5 border border-[#6F1D1B] bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer"
          >
            <span>Reservar tu Mesa</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
