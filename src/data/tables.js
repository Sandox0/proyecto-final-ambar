/**
 * Única fuente de verdad de las mesas del salón — Ámbar Cocina Experimental
 * Total: 10 mesas, 40 asientos.
 * - Cocina Abierta & Barra: Mesa 3 (2p), Mesa 6 (4p), Mesa 4 (6p) -> 12 asientos
 * - Salón Principal (Luz Cenital): Mesa 1 (2p), Mesa 5 (4p), Mesa 8 (4p), Mesa 9 (6p) -> 16 asientos
 * - Terraza Botánica: Mesa 2 (2p), Mesa 7 (4p), Mesa 10 (6p) -> 12 asientos
 */

export const DEFAULT_SALON_ZONE = 'Salón Principal (Luz Cenital)'

export const SALON_ZONES = [
  {
    name: 'Cocina Abierta & Barra',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: DEFAULT_SALON_ZONE,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Terraza Botánica',
    image: 'https://images.unsplash.com/photo-1569096651661-820d0de8b4ab?auto=format&fit=crop&w=800&q=80',
  },
]

const API_ZONE_TO_UI = {
  'Salón Principal': DEFAULT_SALON_ZONE,
}

const UI_ZONE_TO_API = {
  [DEFAULT_SALON_ZONE]: 'Salón Principal',
}

/**
 * Mapea el nombre de zona proveniente de la API (o datos legados) al nombre completo en UI.
 */
export function mapApiZoneToUi(rawZone) {
  if (!rawZone) return DEFAULT_SALON_ZONE
  return API_ZONE_TO_UI[rawZone] ?? rawZone
}

/**
 * Mapea el nombre de zona usado en UI al nombre esperado por la API de Laravel.
 */
export function mapUiZoneToApi(uiZone) {
  if (!uiZone) return 'Salón Principal'
  return UI_ZONE_TO_API[uiZone] ?? uiZone
}

/**
 * Devuelve la imagen de la zona seleccionada, con respaldo en Salón Principal.
 */
export function getZoneImage(zoneName) {
  const normalizedZone = mapApiZoneToUi(zoneName)
  const matched = SALON_ZONES.find((zone) => zone.name === normalizedZone)
  const fallback =
    SALON_ZONES.find((zone) => zone.name === DEFAULT_SALON_ZONE) || SALON_ZONES[1]
  return matched?.image || fallback.image
}

export const TABLES = [
  // Cocina Abierta & Barra (3 mesas, 12 asientos)
  {
    id: 'mesa-3',
    name: 'Mesa 3',
    capacity: 2,
    zone: 'Cocina Abierta & Barra',
  },
  {
    id: 'mesa-6',
    name: 'Mesa 6',
    capacity: 4,
    zone: 'Cocina Abierta & Barra',
  },
  {
    id: 'mesa-4',
    name: 'Mesa 4',
    capacity: 6,
    zone: 'Cocina Abierta & Barra',
  },

  // Salón Principal (Luz Cenital): 16 asientos
  {
    id: 'mesa-1',
    name: 'Mesa 1',
    capacity: 2,
    zone: 'Salón Principal (Luz Cenital)',
  },
  {
    id: 'mesa-5',
    name: 'Mesa 5',
    capacity: 4,
    zone: 'Salón Principal (Luz Cenital)',
  },
  {
    id: 'mesa-8',
    name: 'Mesa 8',
    capacity: 4,
    zone: 'Salón Principal (Luz Cenital)',
  },
  {
    id: 'mesa-9',
    name: 'Mesa 9',
    capacity: 6,
    zone: 'Salón Principal (Luz Cenital)',
  },

  // Terraza Botánica (3 mesas, 12 asientos)
  {
    id: 'mesa-2',
    name: 'Mesa 2',
    capacity: 2,
    zone: 'Terraza Botánica',
  },
  {
    id: 'mesa-7',
    name: 'Mesa 7',
    capacity: 4,
    zone: 'Terraza Botánica',
  },
  {
    id: 'mesa-10',
    name: 'Mesa 10',
    capacity: 6,
    zone: 'Terraza Botánica',
  },
]
