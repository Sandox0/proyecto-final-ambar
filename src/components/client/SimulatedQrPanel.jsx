import React from 'react'
import { QrCode } from 'lucide-react'

/**
 * Panel reutilizable para pagos simulados por código QR (Yape y Plin).
 */
export default function SimulatedQrPanel({
  method,
  phoneNumber,
  amount,
  holder = 'Ámbar Prototipo S.A.C. (Ejemplo)',
  qrLabel = 'QR simulado',
}) {
  return (
    <div className="bg-white border border-[#101010]/20 p-6 flex flex-col sm:flex-row items-center gap-6">
      <div className="w-36 h-36 bg-[#F3F3F3] border-2 border-[#101010] flex flex-col items-center justify-center p-3 shrink-0 text-center">
        <QrCode className="w-16 h-16 text-[#101010]" aria-hidden="true" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6F1D1B] mt-2">
          {qrLabel}
        </span>
      </div>
      <div className="space-y-2 text-xs font-mono">
        <span className="inline-block px-2 py-0.5 bg-[#6F1D1B] text-[#F3F3F3] text-[10px] uppercase tracking-wider font-bold">
          {method} Simulado (Prototipo)
        </span>
        <p className="text-[#101010]">
          <strong>Número simulado:</strong> {phoneNumber}
        </p>
        <p className="text-[#101010]">
          <strong>Titular simulado:</strong> {holder}
        </p>
        <p className="text-[#101010]/70 font-golos">
          Datos ficticios de demostración. Monto a simular: <strong>S/ {amount}</strong>.
        </p>
      </div>
    </div>
  )
}
