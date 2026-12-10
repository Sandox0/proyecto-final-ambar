import { describe, it, expect } from 'vitest'
import {
  addDays,
  getPeriodRange,
  filterByPeriod,
  computeReport,
} from '../utils/reportStats'
import { validateReservationEdit, describeReservationChanges } from '../utils/reservationEdit'
import { validateOpeningHours, isSlotWithinHours } from '../utils/openingHours'

const reservations = [
  { id: 'a', date: '2026-12-01', time: '13:00', guests: 2, status: 'confirmed', zone: 'Barra', amountPaid: 50, amountPending: 50, items: [{ name: 'Ceviche', quantity: 2 }] },
  { id: 'b', date: '2026-12-05', time: '20:00', guests: 4, status: 'pending', zone: 'Terraza', amountPaid: 100, amountPending: 100, items: [{ name: 'Ceviche', quantity: 1 }, { name: 'Pisco', quantity: 4 }] },
  { id: 'c', date: '2026-12-05', time: '20:00', guests: 6, status: 'cancelled', zone: 'Terraza', amountPaid: 300, amountPending: 0, items: [] },
  { id: 'd', date: '2026-11-20', time: '13:30', guests: 2, status: 'confirmed', zone: 'Barra', amountPaid: 0, amountPending: 0, items: [] },
]

describe('Reportes: períodos', () => {
  it('addDays suma y resta días cruzando meses', () => {
    expect(addDays('2026-12-01', -1)).toBe('2026-11-30')
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })

  it('getPeriodRange calcula los presets', () => {
    expect(getPeriodRange('today', '2026-12-09')).toEqual({ from: '2026-12-09', to: '2026-12-09' })
    expect(getPeriodRange('7d', '2026-12-09')).toEqual({ from: '2026-12-03', to: '2026-12-09' })
    expect(getPeriodRange('month', '2026-12-09')).toEqual({ from: '2026-12-01', to: '2026-12-09' })
    expect(getPeriodRange('all', '2026-12-09')).toEqual({ from: null, to: null })
  })

  it('rango personalizado inválido devuelve error', () => {
    expect(getPeriodRange('custom', '2026-12-09', { from: '', to: '' }).error).toBeTruthy()
    expect(getPeriodRange('custom', '2026-12-09', { from: '2026-12-10', to: '2026-12-01' }).error).toBeTruthy()
    expect(getPeriodRange('custom', '2026-12-09', { from: '2026-12-01', to: '2026-12-09' }).error).toBeUndefined()
  })

  it('filterByPeriod incluye los extremos del rango', () => {
    const result = filterByPeriod(reservations, '2026-12-01', '2026-12-05')
    expect(result.map((r) => r.id)).toEqual(['a', 'b', 'c'])
  })
})

describe('Reportes: estadísticas', () => {
  const report = computeReport(filterByPeriod(reservations, '2026-12-01', '2026-12-05'))

  it('cuenta reservas por estado y tasas', () => {
    expect(report.total).toBe(3)
    expect(report.confirmed).toBe(1)
    expect(report.pending).toBe(1)
    expect(report.cancelled).toBe(1)
    expect(report.confirmationRate).toBe(33)
    expect(report.cancellationRate).toBe(33)
  })

  it('excluye canceladas de comensales e ingresos', () => {
    expect(report.totalGuests).toBe(6)
    expect(report.averageGuests).toBe(3)
    expect(report.revenuePaid).toBe(150)
    expect(report.revenuePending).toBe(150)
  })

  it('agrupa por zona, turno y platos más pedidos', () => {
    expect(report.byZone.map((z) => [z.label, z.count])).toEqual([['Barra', 1], ['Terraza', 1]])
    expect(report.bySlot.map((s) => s.label)).toEqual(['13:00', '20:00'])
    expect(report.topDishes[0]).toMatchObject({ label: 'Pisco', count: 4 })
  })

  it('lista vacía no rompe ni divide por cero', () => {
    const empty = computeReport([])
    expect(empty.total).toBe(0)
    expect(empty.confirmationRate).toBe(0)
    expect(empty.averageGuests).toBe(0)
  })
})

describe('Edición de reservas', () => {
  const settings = {
    maxGuestsPerReservation: 6,
    timeSlots: ['13:00', '13:30', '20:00'],
    blockedDates: ['2099-01-10'],
  }
  const activeTables = [
    { id: 'mesa-1', name: 'Mesa 1', capacity: 2, zone: 'Barra' },
    { id: 'mesa-2', name: 'Mesa 2', capacity: 2, zone: 'Barra' },
    { id: 'mesa-3', name: 'Mesa 3', capacity: 4, zone: 'Terraza' },
  ]
  const original = {
    id: 'r1', date: '2099-05-01', time: '13:00', guests: 2, tableId: 'mesa-1',
    tableName: 'Mesa 1', status: 'confirmed', notes: '',
  }
  const others = [{ id: 'r2', date: '2099-05-02', time: '20:00', tableId: 'mesa-2', status: 'confirmed' }]
  const run = (changes, extra = {}) =>
    validateReservationEdit({
      original, changes, settings, activeTables, reservations: [original, ...others], ...extra,
    })

  it('permite cambiar solo las notas', () => {
    const res = run({ notes: 'Alergia al maní' })
    expect(res.valid).toBe(true)
    expect(res.next.notes).toBe('Alergia al maní')
  })

  it('rechaza comensales fuera de rango', () => {
    expect(run({ guests: 7 }).valid).toBe(false)
    expect(run({ guests: 0 }).valid).toBe(false)
  })

  it('rechaza una mesa de capacidad distinta al tramo', () => {
    const res = run({ guests: 4, tableId: 'mesa-1' })
    expect(res.valid).toBe(false)
    expect(res.message).toMatch(/personas/)
  })

  it('acepta cambiar a 4 comensales con una mesa de 4', () => {
    expect(run({ guests: 4, tableId: 'mesa-3' }).valid).toBe(true)
  })

  it('rechaza mesa ocupada en el nuevo turno pero ignora la propia reserva', () => {
    expect(run({ date: '2099-05-02', time: '20:00', tableId: 'mesa-2' }).valid).toBe(false)
    expect(run({ date: '2099-05-02', time: '20:00', tableId: 'mesa-1' }).valid).toBe(true)
  })

  it('rechaza turnos inexistentes y fechas bloqueadas', () => {
    expect(run({ time: '15:00' }).valid).toBe(false)
    expect(run({ date: '2099-01-10' }).valid).toBe(false)
  })

  it('rechaza mover la reserva al pasado', () => {
    expect(run({ date: '2020-01-01' }).valid).toBe(false)
  })

  it('describe los cambios para el historial', () => {
    const res = run({ date: '2099-05-03', notes: 'x' })
    expect(describeReservationChanges(original, { ...res.next, table: res.table })).toMatch(/Fecha: 2099-05-01 → 2099-05-03/)
  })
})

describe('Horario de apertura y cierre', () => {
  const slots = ['13:00', '14:30', '21:30']

  it('acepta un horario que contiene todos los turnos', () => {
    expect(validateOpeningHours('12:00', '22:00', slots).valid).toBe(true)
  })

  it('rechaza cierre anterior o igual a la apertura', () => {
    expect(validateOpeningHours('22:00', '13:00', slots).valid).toBe(false)
    expect(validateOpeningHours('13:00', '13:00', slots).valid).toBe(false)
  })

  it('rechaza si deja turnos fuera y los nombra', () => {
    const res = validateOpeningHours('13:00', '20:00', slots)
    expect(res.valid).toBe(false)
    expect(res.message).toContain('21:30')
  })

  it('rechaza formatos inválidos', () => {
    expect(validateOpeningHours('25:00', '22:00', slots).valid).toBe(false)
    expect(isSlotWithinHours('13:00', '13:00', '22:00')).toBe(true)
    expect(isSlotWithinHours('22:30', '13:00', '22:00')).toBe(false)
  })
})
