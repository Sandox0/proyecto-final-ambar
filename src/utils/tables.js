/**
 * Funciones puras de reglas de mesas y disponibilidad por turno.
 */

export function getRequiredTableCapacity(guestsCount) {
  const n = Number(guestsCount)
  if (!Number.isFinite(n) || n < 1 || n > 6) return null
  if (n <= 2) return 2
  if (n <= 4) return 4
  return 6
}

export function getOccupiedTableIdsForSlot(reservations = [], date, time) {
  if (!date || !time) return []
  const occupied = []
  reservations.forEach((r) => {
    if (r.status !== 'cancelled' && r.date === date && r.time === time && r.tableId) {
      if (!occupied.includes(r.tableId)) {
        occupied.push(r.tableId)
      }
    }
  })
  return occupied
}

export function isTableAvailableForSlot(reservations = [], date, time, tableId) {
  if (!date || !time || !tableId) return false
  const occupied = getOccupiedTableIdsForSlot(reservations, date, time)
  return !occupied.includes(tableId)
}

export function findFirstAvailableTable(activeTables = [], occupiedIds = [], guests) {
  const requiredCapacity = getRequiredTableCapacity(guests)
  if (!requiredCapacity || !Array.isArray(activeTables)) return null
  const occupied = Array.isArray(occupiedIds) ? occupiedIds : []
  return (
    activeTables.find(
      (table) => !occupied.includes(table.id) && table.capacity === requiredCapacity
    ) || null
  )
}
