import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { getTodayInLima } from '../utils/limaTime'

const HISTORY_STORAGE_KEY = 'ambar_change_history_v1'
const MAX_HISTORY_ENTRIES = 100
const DEFAULT_ADMIN_USER = 'admin@ambar.pe'

function loadHistoryFromStorage() {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_HISTORY_ENTRIES)
      }
    }
  } catch {
    // Si falla localStorage, devolver lista vacía
  }
  return []
}

function saveHistoryToStorage(entries) {
  try {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ENTRIES))
    )
  } catch (err) {
    console.warn('No se pudo guardar el historial de cambios en localStorage:', err)
  }
}

function buildEntry({ section, action, item, change, user = DEFAULT_ADMIN_USER }) {
  const now = new Date()
  return {
    id: `chg-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now.toISOString(),
    date: getTodayInLima(now),
    user,
    section,
    action,
    item: String(item || '—'),
    change: String(change || '—'),
  }
}

const ChangeHistoryContext = createContext(null)

/**
 * Proveedor global del historial de cambios administrativos (solo lectura, máx. 100 entradas).
 */
export function ChangeHistoryProvider({ children }) {
  const [entries, setEntries] = useState(loadHistoryFromStorage)

  const recordChange = useCallback((payload) => {
    const entry = buildEntry(payload)
    setEntries((prev) => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY_ENTRIES)
      saveHistoryToStorage(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      entries,
      recordChange,
    }),
    [entries, recordChange]
  )

  return React.createElement(ChangeHistoryContext.Provider, { value }, children)
}

/**
 * Hook único para consultar y registrar cambios en localStorage (ambar_change_history_v1).
 * Si se invoca fuera de ChangeHistoryProvider (p. ej. pruebas aisladas), persiste directo en localStorage.
 */
export function useChangeHistory() {
  const context = useContext(ChangeHistoryContext)

  const fallbackRecordChange = useCallback((payload) => {
    const entry = buildEntry(payload)
    const current = loadHistoryFromStorage()
    const next = [entry, ...current].slice(0, MAX_HISTORY_ENTRIES)
    saveHistoryToStorage(next)
  }, [])

  if (!context) {
    return {
      entries: loadHistoryFromStorage(),
      recordChange: fallbackRecordChange,
    }
  }

  return context
}
