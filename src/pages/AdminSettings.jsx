import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, AlertCircle, ShieldCheck } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

/**
 * AdminSettings (/admin/configuracion):
 * - Permite al administrador único cambiar su contraseña.
 * - Valida contraseña actual, longitud mínima de 8 caracteres y confirmación coincidente.
 * - Al guardar, cierra sesión y redirige a /admin/login.
 */
export default function AdminSettings() {
  const { adminEmail, changePassword } = useAdminAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrorMessage('')

    const result = changePassword(currentPassword, newPassword, confirmPassword)
    if (!result.success) {
      setErrorMessage(result.message || 'No se pudo actualizar la contraseña.')
      return
    }

    navigate('/admin/login', {
      replace: true,
      state: { notice: result.message },
    })
  }

  return (
    <div className="space-y-8 font-golos text-[#101010] max-w-2xl">
      {/* Encabezado Editorial */}
      <div className="pb-6 border-b border-[#101010]/20 space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-[#101010]/20 bg-white text-[#6F1D1B] text-[10px] font-mono font-bold uppercase tracking-wider">
          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
          Seguridad del Administrador
        </div>
        <h1 className="font-serif-classic text-3xl sm:text-5xl font-normal uppercase tracking-tight text-[#101010]">
          Cambiar Contraseña
        </h1>
        <p className="text-xs sm:text-sm text-[#101010]/70">
          Cuenta activa: <strong className="font-mono text-[#101010]">{adminEmail}</strong>. Al actualizar la contraseña se cerrará tu sesión actual.
        </p>
      </div>

      {/* Formulario de Cambio de Contraseña */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#101010]/20 p-6 sm:p-8 space-y-6"
      >
        {errorMessage && (
          <div
            role="alert"
            className="p-4 bg-[#6F1D1B]/10 border-l-4 border-[#6F1D1B] text-[#6F1D1B] text-xs font-mono flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 text-[#6F1D1B] shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
            >
              Contraseña Actual *
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
            >
              Nueva Contraseña (mínimo 8 caracteres) *
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-xs font-mono uppercase tracking-[0.15em] text-[#101010] mb-2 font-semibold"
            >
              Confirmar Nueva Contraseña *
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-[#101010]/25 bg-white text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#101010]/15 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Actualizar Contraseña</span>
          </button>
        </div>
      </form>
    </div>
  )
}
