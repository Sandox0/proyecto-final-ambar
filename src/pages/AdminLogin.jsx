import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom'
import { Lock, ArrowRight, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

/**
 * AdminLogin (Estilo Editorial Étage):
 * - Login para un solo administrador (admin@ambar.pe).
 * - Si ya está autenticado en sessionStorage, redirige a /admin/dashboard.
 * - Aviso visible: "Acceso simulado para prototipo, no es autenticación real".
 */
export default function AdminLogin() {
  const { isAuthenticated, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('admin@ambar.pe')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const notice = location.state?.notice || ''
  const videoRef = useRef(null)

  useEffect(() => {
    document.title = 'Ámbar | Acceso Administrativo'
  }, [])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true
      const playPromise = videoRef.current.play()
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay bloqueado por directiva del navegador; el fondo oscuro permanece visible
        })
      }
    }
  }, [])

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMessage('')

    const result = login(email, password)
    if (result.success) {
      navigate('/admin/dashboard', { replace: true })
    } else {
      setErrorMessage(result.message || 'Credenciales incorrectas.')
    }
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#101010] text-[#F3F3F3] flex items-center justify-center p-6 font-golos overflow-hidden">
      {/* Video cinematográfico de fondo */}
      <div
        className="absolute inset-0 z-0 bg-[#151515] pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover object-center pointer-events-none select-none"
          aria-hidden="true"
        >
          <source
            src="https://framerusercontent.com/assets/iMCCVi9vyK9lyjzUZ1HkXlcRY.mp4"
            type="video/mp4"
          />
        </video>

        {/* Overlay oscuro para legibilidad del formulario */}
        <div
          className="absolute inset-0 bg-black/70 pointer-events-none select-none"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 w-full max-w-md bg-[#101010]/90 border border-[#F3F3F3]/20 p-8 sm:p-10 space-y-6">
        {/* Cabecera Editorial */}
        <div className="border-b border-[#F3F3F3]/15 pb-6 text-center space-y-2">
          <div className="w-10 h-10 mx-auto border border-[#6F1D1B] bg-[#6F1D1B]/20 flex items-center justify-center text-[#F3F3F3]">
            <Lock className="w-4 h-4 text-[#F3F3F3]" aria-hidden="true" />
          </div>
          <h1 className="font-serif-classic text-3xl font-normal uppercase tracking-wider text-[#F3F3F3]">
            ÁMBAR
          </h1>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#919191] block">
            Portal Administrador • Maitre de Sala
          </span>
        </div>

        {/* Aviso visible de acceso simulado */}
        <div className="p-4 border border-[#F3F3F3]/20 bg-white/5 space-y-1 text-xs font-mono">
          <p className="text-[#F3F3F3] font-semibold">
            Acceso simulado para prototipo, no es autenticación real.
          </p>
          <p className="text-[#919191] text-[11px]">
            Credenciales iniciales: <strong className="text-[#F3F3F3]">admin@ambar.pe</strong> /{' '}
            <strong className="text-[#F3F3F3]">admin123</strong>
          </p>
        </div>

        {notice && (
          <div
            role="status"
            className="p-3.5 border-l-2 border-emerald-500 bg-emerald-950/40 text-[#F3F3F3] text-xs font-mono flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-3.5 border-l-2 border-[#6F1D1B] bg-[#6F1D1B]/20 text-[#F3F3F3] text-xs font-mono flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-[#F3F3F3] shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#919191] mb-1.5 font-medium"
            >
              Correo Administrativo
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ambar.pe"
              required
              className="w-full px-4 py-3 bg-[#181818] border border-[#F3F3F3]/20 text-[#F3F3F3] text-sm font-golos focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#919191] mb-1.5 font-medium"
            >
              Contraseña
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 bg-[#181818] border border-[#F3F3F3]/20 text-[#F3F3F3] text-sm font-golos focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono uppercase tracking-[0.2em] font-semibold transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2 focus:ring-offset-[#101010]"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Acceder al Panel</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#F3F3F3]/10 text-center">
          <Link
            to="/"
            className="text-xs font-mono uppercase tracking-wider text-[#919191] hover:text-[#F3F3F3] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            ← Volver al sitio público de Ámbar
          </Link>
        </div>
      </div>
    </div>
  )
}
