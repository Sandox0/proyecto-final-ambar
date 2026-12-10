import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function HomeClosing({
  totalActiveTables,
  totalSeats,
  totalZones,
  maxGuestsPerReservation,
}) {
  return (
    <section className="bg-[#101010] text-[#F3F3F3] pt-24 sm:pt-36 pb-16 px-6 sm:px-12 lg:px-20 border-b border-[#F3F3F3]/15 text-center relative overflow-hidden">
      <div className="max-w-4xl mx-auto space-y-8 relative z-10">
        <h2 className="font-serif-classic text-3xl sm:text-5xl md:text-6xl uppercase tracking-tight text-[#F3F3F3]">
          Asegura tu Lugar en el Recorrido
        </h2>

        <p className="text-xs sm:text-sm text-[#F3F3F3]/80 font-golos max-w-xl mx-auto leading-relaxed">
          {totalActiveTables} mesas en {totalZones} zonas y {totalSeats} asientos por servicio, con un máximo de {maxGuestsPerReservation} comensales por reserva para asegurar una atención pausada y personal.
        </p>

        <div className="pt-4">
          <Link
            to="/reservar"
            className="inline-flex items-center gap-3 px-10 py-5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs sm:text-sm uppercase tracking-[0.25em] font-medium shadow-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer"
          >
            <span>Comenzar Asistente de Reserva</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Palabra ÁMBAR en formato monumental decorativo al pie de la sección */}
      <div className="pt-20 select-none pointer-events-none opacity-20">
        <span className="font-serif-classic text-[22vw] leading-none uppercase text-[#F3F3F3] tracking-tighter block">
          ÁMBAR
        </span>
      </div>
    </section>
  )
}
