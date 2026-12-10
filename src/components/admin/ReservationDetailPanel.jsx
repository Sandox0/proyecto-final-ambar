import React from 'react'
import { X } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import { mapApiZoneToUi } from '../../data/tables'
import { calculatePreOrderSubtotal, countPreOrderItems } from '../../utils/pricing'

/**
 * Panel reutilizable de detalle completo de una reserva en administración.
 * Soporta variante 'wide' (tabla en Gestor de Reservas) y 'compact' (barra lateral en Calendario).
 */
export default function ReservationDetailPanel({ reservation, onClose, variant = 'wide' }) {
  if (!reservation) {
    return null
  }

  const isCompact = variant === 'compact'
  const itemsList = Array.isArray(reservation.items) ? reservation.items : []
  const totalPreOrderItems = countPreOrderItems(itemsList)
  const preOrderSubtotal = reservation.preOrderSubtotal ?? calculatePreOrderSubtotal(itemsList)
  const reservationNotes = reservation.notes || reservation.notas || ''
  const resolvedZone = mapApiZoneToUi(reservation.zone || reservation.tableLocation)

  const titularAndTableSection = (
    <>
      <div>
        <span
          className={`text-[10px] font-mono uppercase tracking-[0.2em] text-[#6F1D1B] font-bold block ${
            isCompact ? 'mb-2' : 'mb-1'
          }`}
        >
          Titular &amp; Mesa
        </span>
        <p
          className={`font-serif-classic font-bold text-[#101010] ${
            isCompact ? 'text-base' : 'text-lg'
          }`}
        >
          {reservation.customerName}
        </p>
        <p
          className={`font-mono text-[#101010]/70 ${
            isCompact ? 'text-[11px]' : 'text-xs mt-1'
          }`}
        >
          {reservation.email || 'Sin correo'}
        </p>
        <p
          className={`font-mono text-[#101010]/70 ${
            isCompact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          {reservation.phone || 'Sin teléfono'}
        </p>
      </div>

      <div
        className={`border-t border-[#101010]/10 font-mono ${
          isCompact ? 'pt-2 space-y-1 text-[11px]' : 'pt-3 space-y-1.5 text-xs'
        }`}
      >
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/60">Fecha &amp; Hora:</span>
          <strong className="text-[#101010]">
            {reservation.date} • {reservation.time} hrs
          </strong>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/60">Zona:</span>
          <strong className="text-[#101010] text-right">{resolvedZone}</strong>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/60">Mesa &amp; Aforo:</span>
          <strong className="text-[#101010]">
            {reservation.tableName || 'Por asignar'} ({reservation.guests} pax)
          </strong>
        </div>
      </div>
    </>
  )

  const preOrderSection = (
    <div
      className={
        isCompact
          ? 'pt-3 border-t border-[#101010]/10 space-y-2'
          : 'lg:col-span-5 lg:border-x lg:border-[#101010]/10 lg:px-6 space-y-3'
      }
    >
      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6F1D1B] font-bold block">
        Detalle del Pre-pedido
      </span>

      {itemsList.length === 0 || totalPreOrderItems === 0 ? (
        <p className={`text-xs font-mono text-[#101010]/60 ${isCompact ? 'py-1' : 'py-2'}`}>
          Sin pre-pedido registrado.
        </p>
      ) : (
        <ul className="divide-y divide-[#101010]/10 text-xs">
          {itemsList.map((dish, idx) => {
            const unitPrice = dish.unitPrice ?? dish.price ?? 0
            const lineSubtotal = dish.subtotal ?? Number(dish.quantity || 1) * Number(unitPrice)
            return (
              <li
                key={dish.id || `${reservation.id}-dish-${idx}`}
                className={`first:pt-0 flex items-start justify-between ${
                  isCompact ? 'py-1.5 gap-3' : 'py-2 gap-4'
                }`}
              >
                <div className="min-w-0">
                  <span className="font-golos font-semibold text-[#101010] block">
                    {dish.quantity} × {dish.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#101010]/60">
                    S/ {unitPrice} c/u
                  </span>
                </div>
                <span className="font-mono font-bold text-[#101010] whitespace-nowrap shrink-0">
                  S/ {lineSubtotal}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      <div
        className={`flex items-center justify-between text-xs font-mono border-t ${
          isCompact ? 'pt-2 border-[#101010]/10' : 'pt-3 border-[#101010]/15'
        }`}
      >
        <span className="text-[#101010]/70 uppercase tracking-wider">
          Subtotal de platos:
        </span>
        <strong className="text-[#101010] whitespace-nowrap">
          S/ {preOrderSubtotal}
        </strong>
      </div>
    </div>
  )

  const paymentSection = (
    <div
      className={
        isCompact
          ? 'pt-3 border-t border-[#101010]/10 space-y-1.5 font-mono text-[11px]'
          : 'lg:col-span-3 space-y-3'
      }
    >
      <span
        className={`text-[10px] font-mono uppercase tracking-[0.2em] text-[#6F1D1B] font-bold block ${
          isCompact ? 'mb-1' : ''
        }`}
      >
        Liquidación de Pago
      </span>

      <div className={isCompact ? 'space-y-1.5' : 'space-y-2 text-xs font-mono'}>
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/65">Método de pago:</span>
          <strong className="text-[#101010] uppercase">
            {reservation.paymentMethod || 'simulado'}
          </strong>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/65">Subtotal platos:</span>
          <strong className="text-[#101010] whitespace-nowrap">
            S/ {preOrderSubtotal}
          </strong>
        </div>
        <div
          className={`flex justify-between gap-2 border-t border-[#101010]/10 ${
            isCompact ? 'pt-1.5' : 'pt-2'
          }`}
        >
          <span className="text-[#101010] font-bold">Pagado ahora:</span>
          <strong className="text-[#6F1D1B] whitespace-nowrap">
            S/ {reservation.amountPaid ?? 0}
          </strong>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#101010]/65">Pendiente en local:</span>
          <strong className="text-[#101010] whitespace-nowrap">
            S/ {reservation.amountPending ?? 0}
          </strong>
        </div>
      </div>
    </div>
  )

  const notesSection = (
    <div className="pt-3 border-t border-[#101010]/10">
      <span className="text-[10px] font-mono uppercase tracking-wider text-[#6F1D1B] font-bold block mb-1">
        Notas / Indicaciones Especiales
      </span>
      <p className="text-xs font-golos text-[#101010]/85 italic">
        {reservationNotes || 'Sin notas especiales registradas.'}
      </p>
    </div>
  )

  return (
    <div
      className={`bg-white border border-[#101010]/20 ${
        isCompact ? 'p-4 space-y-4 mt-2' : 'p-5 sm:p-6 space-y-5'
      }`}
    >
      {/* Cabecera del detalle */}
      <div
        className={`border-b border-[#101010]/15 flex flex-wrap items-center justify-between ${
          isCompact ? 'pb-3 gap-2' : 'pb-4 gap-4'
        }`}
      >
        <div className={`flex flex-wrap items-center ${isCompact ? 'gap-2' : 'gap-3'}`}>
          <span className="font-mono text-xs font-bold text-[#6F1D1B] uppercase tracking-wider">
            #{reservation.id}
          </span>
          {reservation.code && (
            <span className="font-mono text-[11px] text-[#101010]/70 border border-[#101010]/20 px-2 py-0.5 bg-[#F3F3F3]">
              {reservation.code}
            </span>
          )}
          <StatusBadge status={reservation.status} />
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center border border-[#101010]/25 bg-[#F3F3F3] hover:bg-[#101010] hover:text-[#F3F3F3] text-[#101010] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] ${
              isCompact ? 'gap-1 px-2.5 py-1 text-[10px]' : 'gap-1.5 px-3 py-1 text-[11px]'
            }`}
          >
            <X className={isCompact ? 'w-3 h-3' : 'w-3.5 h-3.5'} aria-hidden="true" />
            <span>Cerrar</span>
          </button>
        )}
      </div>

      {/* Cuerpo del detalle */}
      {isCompact ? (
        <div className="space-y-4 text-xs">
          <div className="space-y-2">{titularAndTableSection}</div>
          {preOrderSection}
          {paymentSection}
          {notesSection}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            {titularAndTableSection}
            {notesSection}
          </div>
          {preOrderSection}
          {paymentSection}
        </div>
      )}
    </div>
  )
}
