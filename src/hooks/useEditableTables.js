import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { TABLES, SALON_ZONES, mapUiZoneToApi } from '../data/tables'
import { useChangeHistory } from './useChangeHistory'
import {
  ApiError,
  getMesas,
  createMesa,
  updateMesa,
  deleteMesa,
  normalizeApiMesa,
} from '../services/api'

const TABLES_STORAGE_KEY = 'ambar_tables_data_v1'
const VALID_CAPACITIES = [2, 4, 6]
const SALON_ZONE_NAMES = SALON_ZONES.map((z) => z.name)

function normalizeTable(item) {
  return {
    ...item,
    capacity: Number(item.capacity),
    active: item.active !== false,
  }
}

function saveTablesToStorage(items) {
  try {
    localStorage.setItem(TABLES_STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.warn('No se pudieron guardar las mesas en localStorage:', err)
  }
}

function notifyTablesUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ambar:tables-updated'))
  }
}

function resolveApiId(table) {
  return table?.apiId ? Number(table.apiId) : null
}

function buildApiMesaPayload(cleanTable, existingTable = null) {
  const payload = {
    nombremesa: cleanTable.name,
    ubicacionmesa: mapUiZoneToApi(cleanTable.zone),
    cantidadsillas: Number(cleanTable.capacity),
    estado: cleanTable.active !== false ? 'activa' : 'inactiva',
  }

  if (cleanTable.code || existingTable?.code) {
    payload.codigoinventario = cleanTable.code || existingTable.code
  }

  if (existingTable?.description) {
    payload.descripcionmesa = existingTable.description
  }

  return payload
}

function buildTableDiffs(prevTable, nextTable) {
  const diffs = []
  if (prevTable.name !== nextTable.name) diffs.push(`Nombre: ${prevTable.name} → ${nextTable.name}`)
  if (prevTable.zone !== nextTable.zone) diffs.push(`Zona: ${prevTable.zone} → ${nextTable.zone}`)
  if (Number(prevTable.capacity) !== Number(nextTable.capacity)) {
    diffs.push(`Capacidad: ${prevTable.capacity}p → ${nextTable.capacity}p`)
  }
  if (prevTable.active !== nextTable.active) {
    diffs.push(
      `Estado: ${prevTable.active ? 'Activa' : 'Inactiva'} → ${nextTable.active ? 'Activa' : 'Inactiva'}`
    )
  }
  return diffs
}

function loadInitialTables() {
  try {
    const saved = localStorage.getItem(TABLES_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeTable)
      }
    }
  } catch {
    // Usar semilla por defecto si falla localStorage
  }
  return TABLES.map(normalizeTable)
}

function normalizeTableName(rawInput) {
  const trimmed = (rawInput || '').trim()
  if (!trimmed) return ''
  if (/^\d+$/.test(trimmed)) {
    return `Mesa ${trimmed}`
  }
  return trimmed
}

function checkZonesMinimumCoverage(candidateTables) {
  const active = candidateTables.filter((t) => t.active !== false)
  for (const zone of SALON_ZONE_NAMES) {
    const zoneTables = active.filter((t) => t.zone === zone)
    for (const cap of VALID_CAPACITIES) {
      if (!zoneTables.some((t) => Number(t.capacity) === cap)) {
        return {
          valid: false,
          message: `La zona "${zone}" debe conservar al menos 1 mesa activa de ${cap} personas.`,
        }
      }
    }
  }
  return { valid: true }
}

function validateTableInput(data, existingTables, editingId = null) {
  const normalizedName = normalizeTableName(data.name)
  if (!normalizedName) {
    return { valid: false, message: 'El número o nombre de mesa es obligatorio.' }
  }

  const isDuplicate = existingTables.some(
    (t) =>
      t.id !== editingId &&
      t.name.trim().toLowerCase() === normalizedName.toLowerCase()
  )
  if (isDuplicate) {
    return { valid: false, message: `Ya existe una mesa registrada con el nombre "${normalizedName}".` }
  }

  if (!SALON_ZONE_NAMES.includes(data.zone)) {
    return { valid: false, message: 'Selecciona una zona válida del salón.' }
  }

  const capacity = Number(data.capacity)
  if (!VALID_CAPACITIES.includes(capacity)) {
    return { valid: false, message: 'La capacidad de la mesa debe ser 2, 4 o 6 personas.' }
  }

  return {
    valid: true,
    cleanTable: {
      name: normalizedName,
      zone: data.zone,
      capacity,
      active: data.active !== false,
    },
  }
}

const TablesContext = createContext(null)

/**
 * Proveedor global de mesas editables (API principal con respaldo en localStorage).
 */
export function TablesProvider({ children }) {
  const [tables, setTables] = useState(loadInitialTables)
  const [apiFallback, setApiFallback] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)
  const { recordChange } = useChangeHistory()

  useEffect(() => {
    const handleTablesUpdated = () => setRefreshTick((prev) => prev + 1)
    window.addEventListener('ambar:tables-updated', handleTablesUpdated)
    return () => window.removeEventListener('ambar:tables-updated', handleTablesUpdated)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    async function loadFromApi() {
      try {
        const data = await getMesas({ signal: controller.signal })
        if (!mounted) return
        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map(normalizeApiMesa)
          setTables(normalized)
          saveTablesToStorage(normalized)
          setApiFallback(false)
        } else {
          setApiFallback(true)
        }
      } catch (err) {
        if (!mounted || err.name === 'AbortError') return
        setApiFallback(true)
      }
    }

    loadFromApi()

    return () => {
      mounted = false
      controller.abort()
    }
  }, [refreshTick])

  const persistTables = useCallback((updatedTables) => {
    setTables(updatedTables)
    saveTablesToStorage(updatedTables)
  }, [])

  const addTable = useCallback(
    async (tableData) => {
      const validation = validateTableInput(tableData, tables, null)
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      try {
        const created = await createMesa(buildApiMesaPayload(validation.cleanTable))
        const newTable = normalizeApiMesa(created)
        setTables((prev) => {
          const updated = [...prev, newTable]
          saveTablesToStorage(updated)
          return updated
        })
        setApiFallback(false)
        recordChange({
          section: 'Mesas',
          action: 'crear',
          item: newTable.name,
          change: `Zona: ${newTable.zone} | Capacidad: ${newTable.capacity} personas`,
        })
        notifyTablesUpdated()
        return {
          success: true,
          table: newTable,
          fromApi: true,
          message: `${newTable.name} añadida correctamente.`,
        }
      } catch (err) {
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          return { success: false, message: err.message }
        }

        const newTable = {
          id: `mesa-${Date.now().toString().slice(-4)}`,
          ...validation.cleanTable,
        }

        setTables((prev) => {
          const updated = [...prev, newTable]
          saveTablesToStorage(updated)
          return updated
        })
        setApiFallback(true)
        recordChange({
          section: 'Mesas',
          action: 'crear',
          item: newTable.name,
          change: `Zona: ${newTable.zone} | Capacidad: ${newTable.capacity} personas`,
        })
        notifyTablesUpdated()
        return {
          success: true,
          table: newTable,
          fromApi: false,
          message: `${newTable.name} añadida en modo local (API no disponible).`,
        }
      }
    },
    [tables, recordChange]
  )

  const updateTable = useCallback(
    async (id, tableData) => {
      const validation = validateTableInput(tableData, tables, id)
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      const prevTable = tables.find((t) => t.id === id)
      if (!prevTable) {
        return { success: false, message: 'La mesa seleccionada no existe.' }
      }

      const candidate = tables.map((t) =>
        t.id === id ? { ...prevTable, ...validation.cleanTable } : t
      )

      const zoneCheck = checkZonesMinimumCoverage(candidate)
      if (!zoneCheck.valid) {
        return { success: false, message: zoneCheck.message }
      }

      const recordTableEdit = (nextTable) => {
        const diffs = buildTableDiffs(prevTable, nextTable)
        const onlyAvailabilityChanged =
          prevTable.active !== nextTable.active && diffs.length === 1

        recordChange({
          section: 'Mesas',
          action: onlyAvailabilityChanged
            ? nextTable.active
              ? 'activar'
              : 'desactivar'
            : 'editar',
          item: nextTable.name,
          change: diffs.length > 0 ? diffs.join(' | ') : 'Sin cambios de valor',
        })
      }

      const apiId = resolveApiId(prevTable)
      if (apiId) {
        try {
          const updatedApi = await updateMesa(
            apiId,
            buildApiMesaPayload(validation.cleanTable, prevTable)
          )
          const nextTable = normalizeApiMesa(updatedApi)
          setTables((prev) => {
            const updated = prev.map((t) => (t.id === id ? nextTable : t))
            saveTablesToStorage(updated)
            return updated
          })
          setApiFallback(false)
          recordTableEdit(nextTable)
          notifyTablesUpdated()
          return {
            success: true,
            table: nextTable,
            fromApi: true,
            message: `${nextTable.name} actualizada correctamente.`,
          }
        } catch (err) {
          if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
            return { success: false, message: err.message }
          }
        }
      }

      const nextTable = { ...prevTable, ...validation.cleanTable }
      persistTables(candidate)
      setApiFallback(true)
      recordTableEdit(nextTable)
      notifyTablesUpdated()

      return {
        success: true,
        table: nextTable,
        fromApi: false,
        message: apiId
          ? `${validation.cleanTable.name} actualizada en modo local (API no disponible).`
          : `${validation.cleanTable.name} actualizada correctamente.`,
      }
    },
    [tables, persistTables, recordChange]
  )

  const deleteTable = useCallback(
    async (id, reservations = []) => {
      const target = tables.find((t) => t.id === id)
      if (!target) {
        return { success: false, message: 'La mesa no fue encontrada.' }
      }

      const hasActiveReservations = reservations.some(
        (r) =>
          r.status !== 'cancelled' &&
          (r.tableId === id ||
            r.tableName === target.name ||
            (target.apiId && Number(r.tableApiId) === Number(target.apiId)))
      )
      if (hasActiveReservations) {
        return {
          success: false,
          message: `No se puede eliminar ${target.name} porque tiene reservas activas (confirmadas o pendientes).`,
        }
      }

      const candidate = tables.filter((t) => t.id !== id)
      const zoneCheck = checkZonesMinimumCoverage(candidate)
      if (!zoneCheck.valid) {
        return { success: false, message: zoneCheck.message }
      }

      const apiId = resolveApiId(target)
      if (apiId) {
        try {
          await deleteMesa(apiId)
          setTables((prev) => {
            const updated = prev.filter((t) => t.id !== id)
            saveTablesToStorage(updated)
            return updated
          })
          setApiFallback(false)
          recordChange({
            section: 'Mesas',
            action: 'eliminar',
            item: target.name,
            change: `Eliminada (${target.zone}, ${target.capacity}p)`,
          })
          notifyTablesUpdated()
          return {
            success: true,
            fromApi: true,
            message: `${target.name} eliminada del salón.`,
          }
        } catch (err) {
          if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
            return { success: false, message: err.message }
          }
        }
      }

      persistTables(candidate)
      setApiFallback(true)
      recordChange({
        section: 'Mesas',
        action: 'eliminar',
        item: target.name,
        change: `Eliminada (${target.zone}, ${target.capacity}p)`,
      })
      notifyTablesUpdated()
      return {
        success: true,
        fromApi: false,
        message: apiId
          ? `${target.name} eliminada en modo local (API no disponible).`
          : `${target.name} eliminada del salón.`,
      }
    },
    [tables, persistTables, recordChange]
  )

  const activeTables = useMemo(
    () => tables.filter((t) => t.active !== false),
    [tables]
  )

  const totalActiveTables = activeTables.length
  const totalActiveSeats = useMemo(
    () => activeTables.reduce((sum, t) => sum + Number(t.capacity || 0), 0),
    [activeTables]
  )

  const value = useMemo(
    () => ({
      tables,
      activeTables,
      totalActiveTables,
      totalActiveSeats,
      apiFallback,
      addTable,
      updateTable,
      deleteTable,
    }),
    [tables, activeTables, totalActiveTables, totalActiveSeats, apiFallback, addTable, updateTable, deleteTable]
  )

  return React.createElement(TablesContext.Provider, { value }, children)
}

export function useEditableTables() {
  const context = useContext(TablesContext)
  if (!context) {
    throw new Error('useEditableTables debe utilizarse dentro de un TablesProvider')
  }
  return context
}
