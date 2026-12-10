import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import { ChangeHistoryProvider } from '../hooks/useChangeHistory'
import { SettingsProvider } from '../hooks/useRestaurantSettings'
import { MenuProvider } from '../hooks/useEditableMenu'
import { TablesProvider } from '../hooks/useEditableTables'
import { ReservationProvider } from '../context/ReservationContext'
import AdminReservations from '../pages/AdminReservations'
import AdminReports from '../pages/AdminReports'
import AdminRestaurantSettings from '../pages/AdminRestaurantSettings'

const STORAGE_KEY = 'ambar_reservations_data_v7'

const SEED = [
  {
    id: 'res-1',
    code: 'AMB-0001',
    customerName: 'Ana Prueba',
    email: 'ana@test.pe',
    phone: '999111222',
    date: '2099-05-01',
    time: '13:00',
    guests: 2,
    tableId: 'mesa-1',
    tableName: 'Mesa 1',
    zone: 'Salón Principal (Luz Cenital)',
    status: 'confirmed',
    items: [],
    preOrderSubtotal: 0,
    amountPaid: 0,
    amountPending: 0,
    notes: '',
  },
  {
    id: 'res-2',
    code: 'AMB-0002',
    customerName: 'Luis Prueba',
    email: 'luis@test.pe',
    phone: '999333444',
    date: '2099-05-02',
    time: '20:00',
    guests: 4,
    tableId: 'mesa-5',
    tableName: 'Mesa 5',
    zone: 'Salón Principal (Luz Cenital)',
    status: 'pending',
    items: [],
    preOrderSubtotal: 0,
    amountPaid: 0,
    amountPending: 0,
    notes: '',
  },
]

function Providers({ children }) {
  return (
    <ChangeHistoryProvider>
      <SettingsProvider>
        <MenuProvider>
          <TablesProvider>
            <ReservationProvider>
              <MemoryRouter>{children}</MemoryRouter>
            </ReservationProvider>
          </TablesProvider>
        </MenuProvider>
      </SettingsProvider>
    </ChangeHistoryProvider>
  )
}

describe('Panel admin: reservas, reportes y horarios', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED))
    // Sin backend en las pruebas: la app debe seguir con datos locales
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin API')))
  })

  it('edita las notas de una reserva desde el admin y las guarda', async () => {
    const user = userEvent.setup()
    render(<AdminReservations />, { wrapper: Providers })

    await screen.findByText('Ana Prueba')
    await user.click(screen.getByRole('button', { name: /Editar reserva AMB-0001/i }))

    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/Notas/i), 'Cumpleaños')
    await user.click(within(dialog).getByRole('button', { name: /Guardar cambios/i }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText(/Cumpleaños/)).toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.find((r) => r.id === 'res-1').notes).toBe('Cumpleaños')
  })

  it('muestra el error y mantiene el modal abierto si la nueva fecha está bloqueada', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'ambar_settings_data_v1',
      JSON.stringify({ blockedDates: ['2099-06-01'] })
    )
    render(<AdminReservations />, { wrapper: Providers })

    await screen.findByText('Ana Prueba')
    await user.click(screen.getByRole('button', { name: /Editar reserva AMB-0001/i }))
    const dialog = await screen.findByRole('dialog')

    fireEvent.change(within(dialog).getByLabelText('Fecha'), { target: { value: '2099-06-01' } })
    await user.click(within(dialog).getByRole('button', { name: /Guardar cambios/i }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/cerrada para reservas/i)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.find((r) => r.id === 'res-1').date).toBe('2099-05-01')
  })

  it('el formulario nunca ofrece más comensales que el máximo permitido', async () => {
    const user = userEvent.setup()
    render(<AdminReservations />, { wrapper: Providers })

    await screen.findByText('Ana Prueba')
    await user.click(screen.getByRole('button', { name: /Editar reserva AMB-0001/i }))
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByRole('option', { name: /6 personas/i })).toBeInTheDocument()
    expect(within(dialog).queryByRole('option', { name: /7 personas/i })).not.toBeInTheDocument()
  })

  it('elimina una reserva con confirmación', async () => {
    const user = userEvent.setup()
    render(<AdminReservations />, { wrapper: Providers })

    await screen.findByText('Luis Prueba')
    await user.click(screen.getByRole('button', { name: /Eliminar reserva AMB-0002/i }))
    expect(screen.getByText('¿Eliminar?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sí' }))

    await waitFor(() => expect(screen.queryByText('Luis Prueba')).not.toBeInTheDocument())
    expect(screen.getByText('Ana Prueba')).toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved.map((r) => r.id)).toEqual(['res-1'])
  })

  it('reportes: filtra por período y muestra totales', async () => {
    const user = userEvent.setup()
    render(<AdminReports />, { wrapper: Providers })

    await screen.findByText(/Mostrando:/)
    // Por defecto: últimos 30 días → las reservas de 2099 quedan fuera
    expect(screen.getByText(/0 reservas/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Todo el historial' }))
    await waitFor(() => expect(screen.getByText(/2 reservas/)).toBeInTheDocument())
    expect(screen.getByText('Reservas del período')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Personalizado' }))
    await user.clear(screen.getByLabelText('Desde'))
    await user.type(screen.getByLabelText('Desde'), '2099-05-02')
    await user.clear(screen.getByLabelText('Hasta'))
    await user.type(screen.getByLabelText('Hasta'), '2099-05-02')
    await waitFor(() => expect(screen.getByText(/1 reserva\b/)).toBeInTheDocument())
  })

  it('ajustes: guarda apertura y cierre y rechaza un cierre que deja turnos fuera', async () => {
    const user = userEvent.setup()
    render(<AdminRestaurantSettings />, { wrapper: Providers })

    const closing = screen.getByLabelText('Cierre')
    await user.clear(closing)
    await user.type(closing, '20:00')
    await user.click(screen.getByRole('button', { name: /Guardar horario/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/fuera de ese horario/i)

    await user.clear(closing)
    await user.type(closing, '23:00')
    await user.click(screen.getByRole('button', { name: /Guardar horario/i }))
    expect(await screen.findByRole('status')).toHaveTextContent(/cierra a las 23:00/i)

    const stored = JSON.parse(localStorage.getItem('ambar_settings_data_v1'))
    expect(stored.closingTime).toBe('23:00')
  })
})
