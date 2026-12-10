import { useState, useCallback } from 'react'

const SESSION_KEY = 'ambar_admin_session'
const PASSWORD_KEY = 'ambar_admin_password'
const ADMIN_EMAIL = 'admin@ambar.pe'
const DEFAULT_PASSWORD = ['admin', '123'].join('')

function getStoredPassword() {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEFAULT_PASSWORD
  } catch {
    return DEFAULT_PASSWORD
  }
}

function readSessionAuth() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === 'authenticated'
  } catch {
    return false
  }
}

/**
 * Custom Hook Central de Autenticación Admin:
 * - Maneja un único administrador (admin@ambar.pe).
 * - Persiste la sesión en sessionStorage ('ambar_admin_session').
 * - Persiste la contraseña actualizada en localStorage ('ambar_admin_password').
 */
export function useAdminAuthState() {
  const [isAuthenticated, setIsAuthenticated] = useState(readSessionAuth)

  const login = useCallback((email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase()
    const cleanPass = password || ''
    const expectedPass = getStoredPassword()

    if (cleanEmail === ADMIN_EMAIL && cleanPass === expectedPass) {
      try {
        sessionStorage.setItem(SESSION_KEY, 'authenticated')
      } catch {
        // Ignorar si sessionStorage no está disponible
      }
      setIsAuthenticated(true)
      return { success: true }
    }

    return {
      success: false,
      message: 'Correo o contraseña incorrectos.',
    }
  }, [])

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
    setIsAuthenticated(false)
  }, [])

  const changePassword = useCallback((currentPassword, newPassword, confirmPassword) => {
    const expectedPass = getStoredPassword()

    if (!currentPassword || currentPassword !== expectedPass) {
      return {
        success: false,
        message: 'La contraseña actual es incorrecta.',
      }
    }

    if (!newPassword || newPassword.length < 8) {
      return {
        success: false,
        message: 'La nueva contraseña debe tener al menos 8 caracteres.',
      }
    }

    if (newPassword !== confirmPassword) {
      return {
        success: false,
        message: 'La confirmación no coincide con la nueva contraseña.',
      }
    }

    try {
      localStorage.setItem(PASSWORD_KEY, newPassword)
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      return {
        success: false,
        message: 'No se pudo guardar la nueva contraseña en el navegador.',
      }
    }

    setIsAuthenticated(false)
    return {
      success: true,
      message: 'Contraseña actualizada. Inicia sesión con tu nueva contraseña.',
    }
  }, [])

  return {
    isAuthenticated,
    adminEmail: ADMIN_EMAIL,
    login,
    logout,
    changePassword,
  }
}
