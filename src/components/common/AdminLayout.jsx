import React, { useState, useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  ClipboardList,
  ArrowLeft,
  ExternalLink,
  Menu,
  X,
  CircleDot,
  User,
  KeyRound,
  LogOut,
  UtensilsCrossed,
  Grid,
  SlidersHorizontal,
  History,
  BarChart3,
} from 'lucide-react'
import { useCombinedReservations } from '../../hooks/useCombinedReservations'
import { useAdminAuth } from '../../context/AdminAuthContext'

/**
 * AdminLayout (Estilo Editorial Étage):
 * - Sidebar y encabezado móvil en bloque oscuro monolítico (#101010).
 * - Área principal en blanco hueso (#F3F3F3) con texto negro (#101010).
 */
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { adminEmail, logout } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { stats, isLoading } = useCombinedReservations(location.pathname)

  // Efecto secundario de UI: Título del documento
  useEffect(() => {
    const adminTitles = {
      '/admin/dashboard': 'Ámbar | Panel de Control (Dashboard)',
      '/admin/calendario': 'Ámbar | Calendario de Ocupación',
      '/admin/reservas': 'Ámbar | Gestor de Reservas',
      '/admin/reportes': 'Ámbar | Reportes',
      '/admin/carta': 'Ámbar | Gestión de Carta',
      '/admin/mesas': 'Ámbar | Gestión de Mesas',
      '/admin/ajustes': 'Ámbar | Ajustes del Restaurante',
      '/admin/configuracion': 'Ámbar | Cambiar Contraseña',
      '/admin/historial': 'Ámbar | Historial de Cambios',
    }
    document.title = adminTitles[location.pathname] || 'Ámbar | Panel de Control'
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  const navItems = [
    {
      name: 'Dashboard Operativo',
      to: '/admin/dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: 'Calendario de Ocupación',
      to: '/admin/calendario',
      icon: Calendar,
      badge: null,
    },
    {
      name: 'Gestor de Reservas',
      to: '/admin/reservas',
      icon: ClipboardList,
      badge: stats.pending > 0 ? `${stats.pending} pend.` : null,
    },
    {
      name: 'Reportes',
      to: '/admin/reportes',
      icon: BarChart3,
      badge: null,
    },
    {
      name: 'Gestión de Carta',
      to: '/admin/carta',
      icon: UtensilsCrossed,
      badge: null,
    },
    {
      name: 'Gestión de Mesas',
      to: '/admin/mesas',
      icon: Grid,
      badge: null,
    },
    {
      name: 'Ajustes del Restaurante',
      to: '/admin/ajustes',
      icon: SlidersHorizontal,
      badge: null,
    },
    {
      name: 'Historial de Cambios',
      to: '/admin/historial',
      icon: History,
      badge: null,
    },
    {
      name: 'Cambiar Contraseña',
      to: '/admin/configuracion',
      icon: KeyRound,
      badge: null,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F3F3F3] text-[#101010] font-golos flex flex-col md:flex-row selection:bg-[#6F1D1B] selection:text-[#F3F3F3]">
      {/* Encabezado Móvil (Bloque Oscuro) */}
      <header className="md:hidden bg-[#101010] text-[#F3F3F3] border-b border-[#F3F3F3]/15 px-6 py-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#6F1D1B]" aria-hidden="true" />
          <span className="font-serif-classic text-xl uppercase tracking-widest text-[#F3F3F3] font-bold">
            ÁMBAR <span className="text-[10px] text-[#919191] font-mono tracking-wider ml-1">Admin</span>
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-[#F3F3F3] hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          aria-label="Abrir Menú"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Fijo en Bloque Oscuro Monolítico (#101010) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#101010] text-[#F3F3F3] border-r border-[#F3F3F3]/15 flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo y Encabezado del Sidebar */}
          <div className="p-6 border-b border-[#F3F3F3]/15">
            <Link to="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 border border-[#6F1D1B] bg-[#6F1D1B]/20 flex items-center justify-center text-[#F3F3F3]">
                <span className="w-2 h-2 rounded-full bg-[#6F1D1B]" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-serif-classic text-xl font-normal uppercase tracking-wider text-[#F3F3F3]">
                  ÁMBAR
                </h1>
                <span className="text-[10px] font-mono tracking-[0.2em] text-[#919191] uppercase block">
                  Back-Office Analítico
                </span>
              </div>
            </Link>
          </div>

          {/* Estado de sincronización en tiempo real */}
          <div className="px-6 py-3.5 border-b border-[#F3F3F3]/10 bg-white/5 flex items-center justify-between text-xs font-mono">
            <span className="text-[#919191] flex items-center gap-2 text-[11px]">
              <CircleDot className="w-3 h-3 text-emerald-400 animate-pulse" />
              {isLoading ? 'Sincronizando...' : 'Enlace en vivo'}
            </span>
            <span className="px-2 py-0.5 text-[10px] border border-[#F3F3F3]/20 bg-black/40 text-[#F3F3F3]">
              {stats.total} reservas
            </span>
          </div>

          {/* Menú de Navegación del Administrador */}
          <nav className="p-4 space-y-1.5 font-mono text-xs">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 px-4 py-3 uppercase tracking-wider transition-colors duration-150 border focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
                      isActive
                        ? 'bg-[#6F1D1B] text-[#F3F3F3] border-[#6F1D1B] font-semibold'
                        : 'text-[#919191] hover:text-[#F3F3F3] hover:bg-white/5 border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#101010] text-[#F3F3F3] border border-[#F3F3F3]/30 whitespace-nowrap shrink-0">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Acciones al pie del Sidebar */}
        <div className="p-4 border-t border-[#F3F3F3]/15 space-y-2">
          {/* Perfil del Operador */}
          <div className="p-3 bg-white/5 border border-[#F3F3F3]/10 flex items-center gap-3 mb-2">
            <div className="w-7 h-7 border border-[#F3F3F3]/20 flex items-center justify-center text-[#F3F3F3]">
              <User className="w-3.5 h-3.5 text-[#F3F3F3]" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-mono font-medium text-[#F3F3F3] truncate">Maitre General</p>
              <p className="text-[10px] font-mono text-[#919191] truncate">{adminEmail}</p>
            </div>
          </div>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#919191] hover:text-[#F3F3F3] hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <div className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-[#F3F3F3]" />
              <span>Portal Público</span>
            </div>
            <span className="text-[10px] text-[#919191]">↗</span>
          </Link>

          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#919191] hover:text-[#F3F3F3] hover:bg-white/5 border border-transparent hover:border-[#F3F3F3]/20 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F3F3F3]" />
            <span>Volver a Inicio</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wider text-[#F3F3F3] bg-[#6F1D1B]/30 hover:bg-[#6F1D1B] border border-[#6F1D1B] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Backdrop Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/75 z-30 md:hidden"
        />
      )}

      {/* Contenido Principal con fondo blanco hueso (#F3F3F3) */}
      <main className="flex-1 bg-[#F3F3F3] text-[#101010] p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
