import React, { createContext, useContext } from 'react'
import { useAdminAuthState } from '../hooks/useAdminAuth'

const AdminAuthContext = createContext(null)

/**
 * Proveedor global de autenticación administrativa.
 * Centraliza la sesión del administrador para todas las rutas /admin/*.
 */
export function AdminAuthProvider({ children }) {
  const auth = useAdminAuthState()

  return (
    <AdminAuthContext.Provider value={auth}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth debe ser utilizado dentro de un AdminAuthProvider')
  }
  return context
}
