import { useState, useEffect, useMemo } from 'react'
import { getDisponibilidad, normalizeApiMesa } from '../services/api'
import { getRequiredTableCapacity } from '../utils/tables'

export function useApiDisponibilidad({
  fecha,
  hora,
  comensales,
  activeTables,
  localOccupiedIds = [],
}) {
  const [freeMesaIds, setFreeMesaIds] = useState(null)
  const [apiFallback, setApiFallback] = useState(false)

  useEffect(() => {
    if (!fecha || !hora || !comensales) return

    const controller = new AbortController()
    let mounted = true

    async function load() {
      try {
        const data = await getDisponibilidad(fecha, hora, comensales, {
          signal: controller.signal,
        })
        if (!mounted) return
        const freeList = Array.isArray(data?.mesas)
          ? data.mesas.map(normalizeApiMesa)
          : []
        setFreeMesaIds(new Set(freeList.map((m) => m.id)))
        setApiFallback(false)
      } catch (err) {
        if (!mounted || err.name === 'AbortError') return
        setFreeMesaIds(null)
        setApiFallback(true)
      }
    }

    load()

    return () => {
      mounted = false
      controller.abort()
    }
  }, [fecha, hora, comensales])

  const occupiedTableIds = useMemo(() => {
    if (apiFallback || !freeMesaIds) {
      return localOccupiedIds
    }

    const requiredCap = getRequiredTableCapacity(Number(comensales || 2))
    return activeTables
      .filter((t) => t.capacity === requiredCap && !freeMesaIds.has(t.id))
      .map((t) => t.id)
  }, [apiFallback, freeMesaIds, activeTables, comensales, localOccupiedIds])

  return {
    occupiedTableIds,
    apiFallback,
  }
}
