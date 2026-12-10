import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ReservationProvider } from './context/ReservationContext'
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext'
import { MenuProvider } from './hooks/useEditableMenu'
import { TablesProvider } from './hooks/useEditableTables'
import { SettingsProvider } from './hooks/useRestaurantSettings'
import { ChangeHistoryProvider } from './hooks/useChangeHistory'

// Layouts
import ClientLayout from './components/common/ClientLayout'
import AdminLayout from './components/common/AdminLayout'
import ErrorBoundary from './components/common/ErrorBoundary'

// Páginas del Módulo Cliente (Code Splitting por ruta)
const Home = lazy(() => import('./pages/Home'))
const Menu = lazy(() => import('./pages/Menu'))
const BookingWizard = lazy(() => import('./pages/BookingWizard'))
const BookingSuccess = lazy(() => import('./pages/BookingSuccess'))

// Páginas del Módulo Administrador (Code Splitting por ruta)
const AdminLogin = lazy(() => import('./pages/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminCalendar = lazy(() => import('./pages/AdminCalendar'))
const AdminReservations = lazy(() => import('./pages/AdminReservations'))
const AdminReports = lazy(() => import('./pages/AdminReports'))
const AdminMenu = lazy(() => import('./pages/AdminMenu'))
const AdminTables = lazy(() => import('./pages/AdminTables'))
const AdminRestaurantSettings = lazy(() => import('./pages/AdminRestaurantSettings'))
const AdminSettings = lazy(() => import('./pages/AdminSettings'))
const AdminHistory = lazy(() => import('./pages/AdminHistory'))

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex items-center justify-center bg-[#F3F3F3] text-[#101010] font-mono text-xs uppercase tracking-[0.25em]"
    >
      Cargando vista...
    </div>
  )
}

function AdminProtectedRoute({ children }) {
  const { isAuthenticated } = useAdminAuth()
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }
  return children
}

/**
 * Enrutador principal de la aplicación Ámbar.
 * Provee carga diferida (React.lazy + Suspense) por ruta para separar cliente y admin.
 */
export default function App() {
  return (
    <ErrorBoundary>
      <AdminAuthProvider>
      <ChangeHistoryProvider>
      <SettingsProvider>
        <MenuProvider>
          <TablesProvider>
            <ReservationProvider>
              <BrowserRouter>
                <Suspense fallback={<PageFallback />}>
                  <Routes>
                    {/* =========================================
                        MÓDULO CLIENTE (Rutas Públicas)
                       ========================================= */}
                    <Route element={<ClientLayout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/carta" element={<Menu />} />
                      <Route path="/reservar" element={<BookingWizard />} />
                      <Route path="/reserva-exitosa" element={<BookingSuccess />} />
                    </Route>

                    {/* =========================================
                        MÓDULO ADMINISTRADOR (Login único + Rutas protegidas)
                       ========================================= */}
                    <Route path="/admin/login" element={<AdminLogin />} />

                    <Route
                      path="/admin"
                      element={
                        <AdminProtectedRoute>
                          <AdminLayout />
                        </AdminProtectedRoute>
                      }
                    >
                      <Route index element={<Navigate to="/admin/dashboard" replace />} />
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="calendario" element={<AdminCalendar />} />
                      <Route path="reservas" element={<AdminReservations />} />
                      <Route path="reportes" element={<AdminReports />} />
                      <Route path="carta" element={<AdminMenu />} />
                      <Route path="mesas" element={<AdminTables />} />
                      <Route path="ajustes" element={<AdminRestaurantSettings />} />
                      <Route path="configuracion" element={<AdminSettings />} />
                      <Route path="historial" element={<AdminHistory />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Route>

                    {/* Ruta por defecto (404 redirect) */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ReservationProvider>
          </TablesProvider>
        </MenuProvider>
      </SettingsProvider>
      </ChangeHistoryProvider>
    </AdminAuthProvider>
    </ErrorBoundary>
  )
}
