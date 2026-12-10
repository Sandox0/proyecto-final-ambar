/**
 * Funciones puras de cálculo de pre-pedido y pago simulado.
 */

export function countPreOrderItems(items = []) {
  return (items || []).reduce((acc, item) => acc + Number(item.quantity || 0), 0)
}

export function calculatePreOrderSubtotal(items = []) {
  return (items || []).reduce((acc, item) => {
    const qty = Number(item.quantity || 0)
    const price = Number(item.unitPrice ?? item.price ?? 0)
    const lineTotal = item.subtotal !== undefined ? Number(item.subtotal) : qty * price
    return acc + lineTotal
  }, 0)
}

export function calculatePayment(
  preOrderSubtotal = 0,
  guestsCount = 2,
  dishAdvancePercent = 50,
  depositPerGuest = 0
) {
  const dishesSubtotal = Number(preOrderSubtotal || 0)
  const pct = Number(dishAdvancePercent)

  const dishesAdvance = Number(((dishesSubtotal * pct) / 100).toFixed(2))
  const reservationDeposit = 0
  const amountPaid = dishesAdvance
  const amountPending = Number((dishesSubtotal - dishesAdvance).toFixed(2))

  return {
    dishesSubtotal,
    dishesAdvance,
    reservationDeposit,
    amountPaid,
    amountPending,
    dishAdvancePercent: pct,
    depositPerGuest: 0,
  }
}
