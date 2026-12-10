import React from 'react'
import { AlertTriangle, Home } from 'lucide-react'

/**
 * ErrorBoundary (Estilo Editorial Étage):
 * - Captura errores de renderizado en tiempo de ejecución para evitar pantallas en blanco.
 * - Muestra un aviso claro con opción de regresar al inicio.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary capturó un error en la interfaz:', error, errorInfo)
  }

  handleGoHome = () => {
    this.setState({ hasError: false })
    window.location.assign('/')
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-[#F3F3F3] text-[#101010] font-golos flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#101010]/20 p-8 sm:p-10 space-y-6">
            <div className="w-12 h-12 border border-[#6F1D1B] bg-[#6F1D1B]/10 flex items-center justify-center text-[#6F1D1B]">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>

            <div className="space-y-2 border-b border-[#101010]/15 pb-5">
              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#6F1D1B] font-bold block">
                Ámbar • Aviso del Sistema
              </span>
              <h1 className="font-serif-classic text-3xl uppercase tracking-tight text-[#101010]">
                Ocurrió un error inesperado
              </h1>
              <p className="text-xs sm:text-sm text-[#101010]/75 leading-relaxed">
                No se pudo mostrar esta vista correctamente. Puedes volver a la página principal para continuar navegando.
              </p>
            </div>

            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6F1D1B] hover:bg-[#8B2624] text-[#F3F3F3] text-xs font-mono font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Volver al Inicio</span>
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
