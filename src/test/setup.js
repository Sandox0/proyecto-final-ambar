import '@testing-library/jest-dom'
import { vi, beforeEach } from 'vitest'

if (typeof window !== 'undefined' && !window.scrollTo) {
  window.scrollTo = () => {}
}

// Las versiones nuevas de Node traen un localStorage/sessionStorage propio (experimental)
// que tapa al de jsdom y no funciona sin --localstorage-file. Si el que hay no sirve,
// se reemplaza por uno simple en memoria para que las pruebas no dependan de la versión de Node.
function createMemoryStorage() {
  let store = {}
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value)
    },
    removeItem: (key) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
    key: (index) => Object.keys(store)[index] ?? null,
    get length() {
      return Object.keys(store).length
    },
  }
}

for (const name of ['localStorage', 'sessionStorage']) {
  let funciona = false
  try {
    funciona = typeof globalThis[name]?.clear === 'function'
  } catch {
    funciona = false
  }
  if (!funciona) {
    const storage = createMemoryStorage()
    Object.defineProperty(globalThis, name, { value: storage, configurable: true, writable: true })
    if (typeof window !== 'undefined' && window !== globalThis) {
      Object.defineProperty(window, name, { value: storage, configurable: true, writable: true })
    }
  }
}

// Las pruebas no deben depender de que el backend esté encendido: se simula que la API
// no responde y la app usa sus datos locales (igual que hace sin Laravel).
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin API')))
})
