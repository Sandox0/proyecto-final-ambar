import { useEditableMenu } from './useEditableMenu'

/**
 * Expone los platos disponibles y el estado de respaldo desde la fuente única MenuProvider.
 */
export function useApiMenu() {
  const { availableMenuItems, apiFallback } = useEditableMenu()

  return {
    availableMenuItems,
    apiFallback,
  }
}
