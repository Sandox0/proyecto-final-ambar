/**
 * Calcula métricas agregadas sobre una lista de reservas.
 */
export function computeReservationStats(reservations = []) {
  const list = Array.isArray(reservations) ? reservations : []
  const total = list.length
  const confirmed = list.filter((r) => r.status === 'confirmed').length
  const pending = list.filter((r) => r.status === 'pending').length
  const cancelled = list.filter((r) => r.status === 'cancelled').length
  const totalGuests = list
    .filter((r) => r.status !== 'cancelled')
    .reduce((acc, curr) => acc + Number(curr.guests || 0), 0)

  return {
    total,
    confirmed,
    pending,
    cancelled,
    totalGuests,
    occupancyRate: total > 0 ? Math.round((confirmed / total) * 100) : 0,
  }
}
