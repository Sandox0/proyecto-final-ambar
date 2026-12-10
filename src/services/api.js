import { MENU_FALLBACK_IMAGE } from '../data/menu'
import { mapApiZoneToUi } from '../data/tables'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

function extractLaravelError(payload, fallbackMessage) {
  if (!payload || typeof payload !== 'object') return fallbackMessage
  if (payload.errors && typeof payload.errors === 'object') {
    const firstKey = Object.keys(payload.errors)[0]
    const firstErr = firstKey ? payload.errors[firstKey] : null
    if (Array.isArray(firstErr) && firstErr.length > 0) {
      return firstErr[0]
    }
  }
  return payload.message || fallbackMessage
}

async function requestJson(path, options = {}) {
  const url = `${API_BASE_URL}${path}`
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const message = extractLaravelError(
      payload,
      `Error HTTP ${response.status} al comunicarse con la API.`
    )
    throw new ApiError(message, response.status, payload)
  }

  return payload
}

export function normalizeApiPlato(plato) {
  return {
    id: String(plato.idplato),
    apiId: Number(plato.idplato),
    name: plato.nombre,
    description: plato.descripcion || '',
    price: Number(plato.precio),
    category: String(plato.categoria || '').toLowerCase(),
    image: plato.imagen_url || MENU_FALLBACK_IMAGE,
    allergens: plato.allergens ?? null,
    available: Boolean(plato.disponible),
  }
}

export function normalizeApiMesa(mesa) {
  const rawZone = mesa.ubicacionmesa || ''
  const zone = rawZone ? mapApiZoneToUi(rawZone) : ''
  const numericMatch = String(mesa.nombremesa || '').match(/\d+/)
  const slugId = numericMatch ? `mesa-${numericMatch[0]}` : `mesa-${mesa.idmesa}`

  return {
    id: slugId,
    apiId: Number(mesa.idmesa),
    code: mesa.codigoinventario || '',
    name: mesa.nombremesa,
    description: mesa.descripcionmesa || '',
    zone,
    capacity: Number(mesa.cantidadsillas),
    active: mesa.estado === 'activa',
  }
}

const UI_CATEGORY_TO_API = {
  entradas: 'Entradas',
  platos: 'Platos',
  postres: 'Postres',
  bebidas: 'Bebidas',
}

export function mapUiCategoryToApi(category) {
  const key = String(category || '').toLowerCase()
  return UI_CATEGORY_TO_API[key] || 'Platos'
}

export async function getMesas({ signal } = {}) {
  return requestJson('/mesas', { method: 'GET', signal })
}

export async function createMesa(payload) {
  return requestJson('/mesas', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateMesa(apiId, payload) {
  return requestJson(`/mesas/${apiId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteMesa(apiId) {
  return requestJson(`/mesas/${apiId}`, {
    method: 'DELETE',
  })
}

export async function getPlatos({ signal } = {}) {
  return requestJson('/platos', { method: 'GET', signal })
}

export async function createPlato(payload) {
  return requestJson('/platos', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updatePlato(apiId, payload) {
  return requestJson(`/platos/${apiId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deletePlato(apiId) {
  return requestJson(`/platos/${apiId}`, {
    method: 'DELETE',
  })
}

export async function getDisponibilidad(fecha, hora, comensales, { signal } = {}) {
  const params = new URLSearchParams({
    fecha: String(fecha),
    hora: String(hora),
    comensales: String(comensales),
  })
  return requestJson(`/disponibilidad?${params.toString()}`, {
    method: 'GET',
    signal,
  })
}

function isDuplicateCorreoError(err) {
  const rawCorreoErrors = err?.payload?.errors?.correo
  const correoErrors = Array.isArray(rawCorreoErrors)
    ? rawCorreoErrors
    : rawCorreoErrors
      ? [rawCorreoErrors]
      : []

  if (correoErrors.length === 0) {
    return false
  }

  return correoErrors.some((msg) =>
    /taken|already|registrad|duplicad|existe|uso|unique/i.test(String(msg))
  )
}

async function resolveClienteId(clienteData) {
  try {
    const created = await requestJson('/clientes', {
      method: 'POST',
      body: JSON.stringify(clienteData),
    })
    return created.idcliente
  } catch (err) {
    if (
      err instanceof ApiError &&
      err.status === 422 &&
      isDuplicateCorreoError(err)
    ) {
      const clientes = await requestJson('/clientes', { method: 'GET' })
      const existing = Array.isArray(clientes)
        ? clientes.find(
            (c) =>
              String(c.correo || '').toLowerCase() ===
              String(clienteData.correo || '').toLowerCase()
          )
        : null
      if (existing?.idcliente) {
        return existing.idcliente
      }
    }
    throw err
  }
}

export function normalizeApiReserva(reserva) {
  const mesa = reserva.mesa ? normalizeApiMesa(reserva.mesa) : null
  const zone = mesa?.zone || mapApiZoneToUi(reserva.mesa?.ubicacionmesa || '')
  const platos = Array.isArray(reserva.platos)
    ? reserva.platos.map((plato) => {
        const cantidad = Number(plato.pivot?.cantidad ?? plato.cantidad ?? 1)
        const precioUnitario = Number(plato.pivot?.precio_unitario ?? plato.precio ?? 0)
        return {
          id: String(plato.idplato),
          apiId: Number(plato.idplato),
          name: plato.nombre,
          unitPrice: precioUnitario,
          quantity: cantidad,
          subtotal: cantidad * precioUnitario,
        }
      })
    : []

  const notes = reserva.notas || ''

  return {
    id: `api-${reserva.idreserva}`,
    apiId: Number(reserva.idreserva),
    clientApiId: Number(reserva.idcliente),
    tableApiId: Number(reserva.idmesa),
    code: `AMB-${String(reserva.idreserva).padStart(4, '0')}`,
    customerName: reserva.cliente?.nombre_completo || 'Cliente',
    email: reserva.cliente?.correo || '',
    phone: reserva.cliente?.telefono || '',
    date: reserva.fecha,
    time: String(reserva.hora || '').slice(0, 5),
    guests: Number(reserva.comensales || 2),
    tableId: mesa?.id || `mesa-${reserva.idmesa}`,
    tableName: mesa?.name || `Mesa ${reserva.idmesa}`,
    zone,
    tableLocation: zone,
    items: platos,
    preOrderSubtotal: Number(reserva.subtotal_prepedido ?? 0),
    amountPaid: Number(reserva.monto_pagado ?? 0),
    amountPending: Number(reserva.monto_pendiente ?? 0),
    paymentMethod: reserva.metodo_pago || 'simulado',
    notes,
    notas: notes,
    status: reserva.estado || 'pending',
    fromApi: true,
  }
}

export async function getReservas({ signal } = {}) {
  return requestJson('/reservas', { method: 'GET', signal })
}

export async function createReserva(datos) {
  let idcliente = datos.idcliente
  if (!idcliente && datos.cliente) {
    idcliente = await resolveClienteId(datos.cliente)
  }

  const rawNotes = datos.notas ?? datos.notes ?? ''
  const notas =
    typeof rawNotes === 'string' && rawNotes.trim() !== '' ? rawNotes.trim() : null

  return requestJson('/reservas', {
    method: 'POST',
    body: JSON.stringify({
      idcliente,
      idmesa: datos.idmesa,
      fecha: datos.fecha,
      hora: datos.hora,
      comensales: datos.comensales,
      estado: datos.estado || 'pending',
      metodo_pago: datos.metodo_pago,
      notas,
      platos: datos.platos || [],
    }),
  })
}

export async function updateReserva(apiId, payload) {
  return requestJson(`/reservas/${apiId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteReserva(apiId) {
  return requestJson(`/reservas/${apiId}`, {
    method: 'DELETE',
  })
}
