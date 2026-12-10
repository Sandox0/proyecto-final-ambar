import { useEditableTables } from './useEditableTables'

/**
 * Expone las mesas activas y el estado de respaldo desde la fuente única TablesProvider.
 */
export function useApiTables() {
  const { activeTables, apiFallback } = useEditableTables()

  return {
    activeTables,
    apiFallback,
  }
}
