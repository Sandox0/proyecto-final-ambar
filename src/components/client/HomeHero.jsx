import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const MANIFESTO_WORDS = [
  'Territorio',
  'Fermentos',
  'Tiempo',
  'Fuego',
  'Exclusividad',
]

export default function HomeHero({ totalActiveTables, totalSeats }) {
  const [videoError, setVideoError] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      setPrefersReducedMotion(mq.matches)
      const handler = (e) => setPrefersReducedMotion(e.matches)
      mq.addEventListener('change', handler)
      return () => mq.removeEventListener('change', handler)
    }
  }, [])

  // Forzar autoplay real con muted=true a nivel de propiedad DOM para iOS WebKit y Android
  useEffect(() => {
    if (videoRef.current && !prefersReducedMotion && !videoError) {
      videoRef.current.muted = true
      const playPromise = videoRef.current.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay silenciado bloqueado por directiva del dispositivo; el poster permanece visible
        })
      }
    }
  }, [prefersReducedMotion, videoError])

  return (
    <>
      {/* ========================================================
          1. HERO A PANTALLA COMPLETA
          ======================================================== */}
      <section className="relative min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#101010]">
        {/* Video cinematográfico de fondo con poster de respaldo (visible en móvil y desktop) */}
        <div
          className="absolute inset-0 z-0 bg-[#151515] pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          {prefersReducedMotion || videoError ? (
            /* Respaldo: Imagen estática original si hay reducción de movimiento o error de video */
            <img
              src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=2000&q=80"
              alt="Mesa servida con luz tenue de velas y copas en el salón de Ámbar"
              loading="eager"
              fetchpriority="high"
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=2000&q=80"
              onError={() => setVideoError(true)}
              className="w-full h-full object-cover object-center pointer-events-none select-none motion-reduce:hidden"
              aria-hidden="true"
            >
              <source
                src="https://framerusercontent.com/assets/0mUlJ8E4YeFQ4zePbKgm0GWKk.mp4"
                type="video/mp4"
              />
            </video>
          )}

          {/* Velo oscuro para garantizar contraste accesible >= 4.5:1 sobre texto y botones */}
          <div className="absolute inset-0 bg-black/65 pointer-events-none select-none" aria-hidden="true" />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-black/40 pointer-events-none select-none"
            aria-hidden="true"
          />
        </div>

        {/* Encabezado sutil superior del Hero */}
        <div className="relative z-10 px-6 sm:px-12 lg:px-20 pt-10 flex items-center justify-between border-b border-[#F3F3F3]/15 pb-6">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#6F1D1B]" aria-hidden="true" />
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#F3F3F3]/80 font-mono">
              Cocina Experimental • Barranco, Lima
            </span>
          </div>
          <span className="hidden sm:inline text-[11px] uppercase tracking-[0.25em] text-[#919191] font-mono">
            {totalActiveTables} Mesas • {totalSeats} Asientos
          </span>
        </div>

        {/* Centro del Hero: Texto editorial y botón de reserva */}
        <div className="relative z-10 px-6 sm:px-12 lg:px-20 py-12 max-w-4xl">
          <p className="text-sm sm:text-base md:text-lg text-[#F3F3F3]/90 font-serif-classic italic max-w-2xl leading-relaxed mb-8">
            "Investigación gastronómica del territorio peruano, fermentos milenarios y fuego vivo."
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/reservar"
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-all duration-200 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer"
            >
              <span>Reservar tu Mesa</span>
              <ArrowRight className="w-4 h-4 text-[#F3F3F3]" aria-hidden="true" />
            </Link>

            <a
              href="#filosofia"
              className="inline-flex items-center gap-2 px-6 py-4 border border-[#F3F3F3]/30 hover:border-[#F3F3F3] text-[#F3F3F3] text-xs uppercase tracking-[0.2em] font-medium transition-colors hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-[#F3F3F3] focus:ring-offset-2 focus:ring-offset-[#101010] cursor-pointer"
            >
              Manifiesto
            </a>
          </div>
        </div>

        {/* Título Monumental en la parte inferior del Hero recortado estéticamente */}
        <div className="relative z-10 px-6 sm:px-12 lg:px-20 overflow-hidden select-none pointer-events-none">
          <h1 className="font-serif-classic text-[18vw] sm:text-[19vw] lg:text-[20vw] font-normal leading-[0.78] tracking-tight text-[#F3F3F3] uppercase translate-y-3 sm:translate-y-6">
            ÁMBAR
          </h1>
        </div>
      </section>

      {/* ========================================================
          2. FRANJA MANIFIESTO CON PALABRAS EN SECUENCIA
          ======================================================== */}
      <section className="bg-[#F3F3F3] text-[#101010] py-8 sm:py-12 border-y border-[#101010]/20 overflow-hidden">
        <div className="px-6 sm:px-12 lg:px-20">
          <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-6 text-sm sm:text-base md:text-xl font-serif-classic uppercase tracking-[0.3em]">
            {MANIFESTO_WORDS.map((word, idx) => (
              <React.Fragment key={word}>
                <span className="font-normal hover:text-[#6F1D1B] transition-colors">
                  {word}
                </span>
                {idx < MANIFESTO_WORDS.length - 1 && (
                  <span className="text-[#6F1D1B] font-mono text-xs select-none" aria-hidden="true">
                    /
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
