import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import { MENU_ITEMS } from '../data/menu'
import { useChangeHistory } from './useChangeHistory'
import {
  ApiError,
  getPlatos,
  createPlato,
  updatePlato,
  deletePlato,
  normalizeApiPlato,
  mapUiCategoryToApi,
} from '../services/api'

const MENU_STORAGE_KEY = 'ambar_menu_data_v1'
const VALID_CATEGORIES = ['entradas', 'platos', 'postres', 'bebidas']

function normalizeDish(item) {
  return {
    ...item,
    price: Number(item.price),
    available: item.available !== false,
  }
}

function saveMenuToStorage(items) {
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.warn('No se pudo guardar la carta en localStorage:', err)
  }
}

function notifyMenuUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ambar:menu-updated'))
  }
}

function buildApiPlatoPayload(cleanDish) {
  return {
    nombre: cleanDish.name,
    descripcion: cleanDish.description || null,
    precio: Number(cleanDish.price),
    categoria: mapUiCategoryToApi(cleanDish.category),
    imagen_url: cleanDish.image ? cleanDish.image : null,
    disponible: cleanDish.available !== false,
  }
}

function resolveApiId(dish, id) {
  if (dish?.apiId) return Number(dish.apiId)
  return /^\d+$/.test(String(id)) ? Number(id) : null
}

function buildDishDiffs(prevDish, nextDish) {
  const diffs = []
  if (prevDish.name !== nextDish.name) diffs.push(`Nombre: ${prevDish.name} → ${nextDish.name}`)
  if (Number(prevDish.price) !== Number(nextDish.price)) {
    diffs.push(`Precio: S/ ${prevDish.price} → S/ ${nextDish.price}`)
  }
  if (prevDish.category !== nextDish.category) {
    diffs.push(`Categoría: ${prevDish.category} → ${nextDish.category}`)
  }
  if (prevDish.description !== nextDish.description) {
    diffs.push('Descripción actualizada')
  }
  if (prevDish.available !== nextDish.available) {
    diffs.push(
      `Estado: ${prevDish.available ? 'Activo' : 'Inactivo'} → ${nextDish.available ? 'Activo' : 'Inactivo'}`
    )
  }
  return diffs
}

function loadInitialMenu() {
  try {
    const saved = localStorage.getItem(MENU_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(normalizeDish)
      }
    }
  } catch {
    // Usar semilla por defecto si falla localStorage
  }
  return MENU_ITEMS.map(normalizeDish)
}

function validateDishInput(data) {
  const name = (data.name || '').trim()
  if (!name) {
    return { valid: false, message: 'El nombre del plato es obligatorio.' }
  }

  const price = Number(data.price)
  if (!Number.isFinite(price) || price <= 0) {
    return { valid: false, message: 'El precio debe ser un número mayor a 0.' }
  }

  if (!VALID_CATEGORIES.includes(data.category)) {
    return { valid: false, message: 'Selecciona una categoría válida.' }
  }

  const image = (data.image || '').trim()
  if (image) {
    try {
      const parsedUrl = new URL(image)
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        return { valid: false, message: 'La URL de imagen debe comenzar con http:// o https://.' }
      }
    } catch {
      return { valid: false, message: 'La URL de imagen ingresada no tiene un formato válido.' }
    }
  }

  return {
    valid: true,
    cleanDish: {
      name,
      description: (data.description || '').trim(),
      price,
      category: data.category,
      image,
      allergens: data.allergens || null,
      available: data.available !== false,
    },
  }
}

const MenuContext = createContext(null)

/**
 * Proveedor global de la carta editable (API principal con respaldo en localStorage).
 */
export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState(loadInitialMenu)
  const [apiFallback, setApiFallback] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)
  const { recordChange } = useChangeHistory()

  useEffect(() => {
    const handleMenuUpdated = () => setRefreshTick((prev) => prev + 1)
    window.addEventListener('ambar:menu-updated', handleMenuUpdated)
    return () => window.removeEventListener('ambar:menu-updated', handleMenuUpdated)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    async function loadFromApi() {
      try {
        const data = await getPlatos({ signal: controller.signal })
        if (!mounted) return
        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map(normalizeApiPlato)
          setMenuItems(normalized)
          saveMenuToStorage(normalized)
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

  const persistMenu = useCallback((updatedItems) => {
    setMenuItems(updatedItems)
    saveMenuToStorage(updatedItems)
  }, [])

  const addDish = useCallback(
    async (dishData) => {
      const validation = validateDishInput(dishData)
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      try {
        const created = await createPlato(buildApiPlatoPayload(validation.cleanDish))
        const newDish = normalizeApiPlato(created)
        setMenuItems((prev) => {
          const updated = [newDish, ...prev]
          saveMenuToStorage(updated)
          return updated
        })
        setApiFallback(false)
        recordChange({
          section: 'Carta',
          action: 'crear',
          item: newDish.name,
          change: `Categoría: ${newDish.category} | Precio: S/ ${newDish.price}`,
        })
        notifyMenuUpdated()
        return {
          success: true,
          dish: newDish,
          fromApi: true,
          message: `Plato "${newDish.name}" añadido a la carta.`,
        }
      } catch (err) {
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          return { success: false, message: err.message }
        }

        const prefix = validation.cleanDish.category.slice(0, 3)
        const newDish = {
          id: `${prefix}-${Date.now().toString().slice(-4)}`,
          ...validation.cleanDish,
        }

        setMenuItems((prev) => {
          const updated = [newDish, ...prev]
          saveMenuToStorage(updated)
          return updated
        })
        setApiFallback(true)
        recordChange({
          section: 'Carta',
          action: 'crear',
          item: newDish.name,
          change: `Categoría: ${newDish.category} | Precio: S/ ${newDish.price}`,
        })
        notifyMenuUpdated()
        return {
          success: true,
          dish: newDish,
          fromApi: false,
          message: `Plato "${newDish.name}" añadido en modo local (API no disponible).`,
        }
      }
    },
    [recordChange]
  )

  const updateDish = useCallback(
    async (id, dishData) => {
      const validation = validateDishInput(dishData)
      if (!validation.valid) {
        return { success: false, message: validation.message }
      }

      const prevDish = menuItems.find((item) => item.id === id)
      if (!prevDish) {
        return { success: false, message: 'El plato seleccionado no existe.' }
      }

      const recordDishEdit = (nextDish) => {
        const diffs = buildDishDiffs(prevDish, nextDish)
        const onlyAvailabilityChanged =
          prevDish.available !== nextDish.available && diffs.length === 1

        recordChange({
          section: 'Carta',
          action: onlyAvailabilityChanged
            ? nextDish.available
              ? 'activar'
              : 'desactivar'
            : 'editar',
          item: nextDish.name,
          change: diffs.length > 0 ? diffs.join(' | ') : 'Sin cambios de valor',
        })
      }

      const apiId = resolveApiId(prevDish, id)
      if (apiId) {
        try {
          const updatedApi = await updatePlato(apiId, buildApiPlatoPayload(validation.cleanDish))
          const nextDish = normalizeApiPlato(updatedApi)
          setMenuItems((prev) => {
            const updated = prev.map((item) => (item.id === id ? nextDish : item))
            saveMenuToStorage(updated)
            return updated
          })
          setApiFallback(false)
          recordDishEdit(nextDish)
          notifyMenuUpdated()
          return {
            success: true,
            dish: nextDish,
            fromApi: true,
            message: `Plato "${nextDish.name}" actualizado correctamente.`,
          }
        } catch (err) {
          if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
            return { success: false, message: err.message }
          }
        }
      }

      const nextDish = { ...prevDish, ...validation.cleanDish }
      const updated = menuItems.map((item) => (item.id === id ? nextDish : item))
      persistMenu(updated)
      setApiFallback(true)
      recordDishEdit(nextDish)
      notifyMenuUpdated()

      return {
        success: true,
        dish: nextDish,
        fromApi: false,
        message: apiId
          ? `Plato "${validation.cleanDish.name}" actualizado en modo local (API no disponible).`
          : `Plato "${validation.cleanDish.name}" actualizado correctamente.`,
      }
    },
    [menuItems, persistMenu, recordChange]
  )

  const deleteDish = useCallback(
    async (id) => {
      const target = menuItems.find((item) => item.id === id)
      if (!target) {
        return { success: false, message: 'El plato no fue encontrado.' }
      }

      const apiId = resolveApiId(target, id)
      if (apiId) {
        try {
          await deletePlato(apiId)
          setMenuItems((prev) => {
            const updated = prev.filter((item) => item.id !== id)
            saveMenuToStorage(updated)
            return updated
          })
          setApiFallback(false)
          recordChange({
            section: 'Carta',
            action: 'eliminar',
            item: target.name,
            change: `Eliminado (S/ ${target.price}, ${target.category})`,
          })
          notifyMenuUpdated()
          return {
            success: true,
            fromApi: true,
            message: `Plato "${target.name}" eliminado de la carta.`,
          }
        } catch (err) {
          if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
            return { success: false, message: err.message }
          }
        }
      }

      const updated = menuItems.filter((item) => item.id !== id)
      persistMenu(updated)
      setApiFallback(true)
      recordChange({
        section: 'Carta',
        action: 'eliminar',
        item: target.name,
        change: `Eliminado (S/ ${target.price}, ${target.category})`,
      })
      notifyMenuUpdated()
      return {
        success: true,
        fromApi: false,
        message: apiId
          ? `Plato "${target.name}" eliminado en modo local (API no disponible).`
          : `Plato "${target.name}" eliminado de la carta.`,
      }
    },
    [menuItems, persistMenu, recordChange]
  )

  const availableMenuItems = useMemo(
    () => menuItems.filter((item) => item.available !== false),
    [menuItems]
  )

  const value = useMemo(
    () => ({
      menuItems,
      availableMenuItems,
      apiFallback,
      addDish,
      updateDish,
      deleteDish,
    }),
    [menuItems, availableMenuItems, apiFallback, addDish, updateDish, deleteDish]
  )

  return React.createElement(MenuContext.Provider, { value }, children)
}

/**
 * Custom Hook Central: useEditableMenu
 * Expone la carta editable compartida para cliente y administrador.
 */
export function useEditableMenu() {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error('useEditableMenu debe utilizarse dentro de un MenuProvider')
  }
  return context
}
