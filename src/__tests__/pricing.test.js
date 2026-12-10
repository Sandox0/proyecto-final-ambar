import { describe, it, expect } from 'vitest'
import { calculatePreOrderSubtotal, calculatePayment } from '../utils/pricing'

describe('Utilidades de precios y pago simulado (pricing.js)', () => {
  it('calcula el subtotal del pre-pedido: 2 platos de S/ 58 y 1 de S/ 42 = S/ 158', () => {
    const items = [
      { id: 'ent-01', name: 'Tiradito', unitPrice: 58, quantity: 2, subtotal: 116 },
      { id: 'pos-01', name: 'Lúcuma', unitPrice: 42, quantity: 1, subtotal: 42 },
    ]
    expect(calculatePreOrderSubtotal(items)).toBe(158)
  })

  it('retorna subtotal 0 cuando no hay platos en el pre-pedido', () => {
    expect(calculatePreOrderSubtotal([])).toBe(0)
  })

  it('ejemplo de control: 2 comensales y S/ 120 en platos -> S/ 60 ahora y S/ 60 pendientes', () => {
    const result = calculatePayment(120, 2, 50, 0)
    expect(result.dishesAdvance).toBe(60)
    expect(result.reservationDeposit).toBe(0)
    expect(result.amountPaid).toBe(60)
    expect(result.amountPending).toBe(60)
  })

  it('sin platos: 2 comensales -> S/ 0 ahora y S/ 0 pendientes', () => {
    const result = calculatePayment(0, 2, 50, 0)
    expect(result.dishesAdvance).toBe(0)
    expect(result.reservationDeposit).toBe(0)
    expect(result.amountPaid).toBe(0)
    expect(result.amountPending).toBe(0)
  })

  it('fórmula personalizada (40% de platos): 2 comensales y S/ 120 -> S/ 48 ahora y S/ 72 pendientes', () => {
    const result = calculatePayment(120, 2, 40, 0)
    expect(result.dishesAdvance).toBe(48)
    expect(result.reservationDeposit).toBe(0)
    expect(result.amountPaid).toBe(48)
    expect(result.amountPending).toBe(72)
  })
})
