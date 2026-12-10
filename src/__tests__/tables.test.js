import { describe, it, expect } from 'vitest'
import {
  getRequiredTableCapacity,
  getOccupiedTableIdsForSlot,
  isTableAvailableForSlot,
} from '../utils/tables'
import { TABLES } from '../data/tables'

const SAMPLE_RESERVATIONS = [
  { id: 'res-101', date: '2026-10-30', time: '19:30', status: 'confirmed', tableId: 'mesa-1' },
  { id: 'res-107', date: '2026-10-30', time: '19:30', status: 'confirmed', tableId: 'mesa-7' },
  { id: 'res-108', date: '2026-10-30', time: '19:30', status: 'confirmed', tableId: 'mesa-3' },
  { id: 'res-109', date: '2026-10-30', time: '19:30', status: 'confirmed', tableId: 'mesa-5' },
]

describe('Reglas de mesas y disponibilidad (tables.js)', () => {
  it('asigna capacidad por tramo exacto para 1 a 6 comensales y null para 7', () => {
    expect(getRequiredTableCapacity(1)).toBe(2)
    expect(getRequiredTableCapacity(2)).toBe(2)
    expect(getRequiredTableCapacity(3)).toBe(4)
    expect(getRequiredTableCapacity(4)).toBe(4)
    expect(getRequiredTableCapacity(5)).toBe(6)
    expect(getRequiredTableCapacity(6)).toBe(6)
    expect(getRequiredTableCapacity(7)).toBeNull()
  })

  it('con reservas mock, el 2026-10-30 a las 19:30 están ocupadas mesas 1, 3, 5 y 7 y libres las demás', () => {
    const occupied = getOccupiedTableIdsForSlot(SAMPLE_RESERVATIONS, '2026-10-30', '19:30')
    expect(occupied.sort()).toEqual(['mesa-1', 'mesa-3', 'mesa-5', 'mesa-7'])

    const freeTables = TABLES.filter((t) =>
      isTableAvailableForSlot(SAMPLE_RESERVATIONS, '2026-10-30', '19:30', t.id)
    ).map((t) => t.id)

    expect(freeTables.sort()).toEqual([
      'mesa-10',
      'mesa-2',
      'mesa-4',
      'mesa-6',
      'mesa-8',
      'mesa-9',
    ])
  })

  it('libera la mesa cuando la reserva se marca como cancelled', () => {
    const withCancelled = SAMPLE_RESERVATIONS.map((r) =>
      r.id === 'res-101' ? { ...r, status: 'cancelled' } : r
    )
    expect(isTableAvailableForSlot(withCancelled, '2026-10-30', '19:30', 'mesa-1')).toBe(true)
  })
})
