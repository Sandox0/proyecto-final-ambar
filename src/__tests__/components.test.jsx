import React, { useState } from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import { SettingsProvider } from '../hooks/useRestaurantSettings'
import { MenuProvider } from '../hooks/useEditableMenu'
import { TablesProvider } from '../hooks/useEditableTables'
import { ReservationProvider } from '../context/ReservationContext'

import TableSelector from '../components/client/TableSelector'
import PreOrderSelector from '../components/client/PreOrderSelector'
import PaymentStep from '../components/client/PaymentStep'
import BookingWizard from '../pages/BookingWizard'
import BookingSuccess from '../pages/BookingSuccess'

function AllProviders({ children, initialEntries = ['/reservar'] }) {
  return (
    <SettingsProvider>
      <MenuProvider>
        <TablesProvider>
          <ReservationProvider>
            <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
          </ReservationProvider>
        </TablesProvider>
      </MenuProvider>
    </SettingsProvider>
  )
}

describe('Pruebas de componentes con Testing Library', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('TableSelector: con 2 comensales solo habilita mesas de 2; con 6, solo las de 6', () => {
    const onSelect = vi.fn()
    const { rerender } = render(
      <TablesProvider>
        <TableSelector
          guests={2}
          selectedZone="Salón Principal (Luz Cenital)"
          occupiedTableIds={[]}
          onSelectTable={onSelect}
        />
      </TablesProvider>
    )

    const mesa1 = screen.getByRole('button', { name: /Mesa 1, 2 personas/i })
    const mesa5 = screen.getByRole('button', { name: /Mesa 5, 4 personas/i })
    const mesa9 = screen.getByRole('button', { name: /Mesa 9, 6 personas/i })

    expect(mesa1).not.toBeDisabled()
    expect(mesa5).toBeDisabled()
    expect(mesa9).toBeDisabled()

    rerender(
      <TablesProvider>
        <TableSelector
          guests={6}
          selectedZone="Salón Principal (Luz Cenital)"
          occupiedTableIds={[]}
          onSelectTable={onSelect}
        />
      </TablesProvider>
    )

    expect(screen.getByRole('button', { name: /Mesa 1, 2 personas/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Mesa 5, 4 personas/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Mesa 9, 6 personas/i })).not.toBeDisabled()
  })

  it('PreOrderSelector: añadir 2 veces un plato sube el subtotal al doble y quitarlo lo baja', async () => {
    const user = userEvent.setup()

    function PreOrderWrapper() {
      const [items, setItems] = useState([])
      const handleUpdate = (dish, nextQty) => {
        if (nextQty <= 0) {
          setItems((prev) => prev.filter((i) => i.id !== dish.id))
        } else if (items.some((i) => i.id === dish.id)) {
          setItems((prev) =>
            prev.map((i) =>
              i.id === dish.id
                ? { ...i, quantity: nextQty, subtotal: nextQty * i.unitPrice }
                : i
            )
          )
        } else {
          setItems((prev) => [
            ...prev,
            {
              id: dish.id,
              name: dish.name,
              unitPrice: dish.price,
              quantity: nextQty,
              subtotal: nextQty * dish.price,
            },
          ])
        }
      }
      return (
        <PreOrderSelector
          items={items}
          onUpdateItemQuantity={handleUpdate}
          onBack={vi.fn()}
          onNext={vi.fn()}
        />
      )
    }

    render(
      <MenuProvider>
        <PreOrderWrapper />
      </MenuProvider>
    )

    expect(screen.getByText('Sin pre-pedido')).toBeInTheDocument()

    const addBtn = screen.getByRole('button', {
      name: /Añadir Tiradito de Conchas en Fermento de Tumbo/i,
    })
    const removeBtn = screen.getByRole('button', {
      name: /Quitar Tiradito de Conchas en Fermento de Tumbo/i,
    })

    await user.click(addBtn)
    expect(screen.getByText(/Subtotal Pre-pedido \(1 plato\)/i)).toBeInTheDocument()

    await user.click(addBtn)
    expect(screen.getByText(/Subtotal Pre-pedido \(2 platos\)/i)).toBeInTheDocument()
    expect(screen.getByText('S/ 116', { selector: 'strong' })).toBeInTheDocument()

    await user.click(removeBtn)
    expect(screen.getByText(/Subtotal Pre-pedido \(1 plato\)/i)).toBeInTheDocument()
    expect(screen.getByText('S/ 58', { selector: 'strong' })).toBeInTheDocument()
  })

  it('PaymentStep: sin elegir método muestra role="alert"; con tarjeta válida muestra total correcto', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()

    function PaymentWrapper() {
      const [method, setMethod] = useState('')
      return (
        <PaymentStep
          guests={2}
          items={[{ id: 'ent-01', name: 'Plato', unitPrice: 120, quantity: 1, subtotal: 120 }]}
          preOrderSubtotal={120}
          paymentMethod={method}
          onSelectPaymentMethod={setMethod}
          onConfirmPayment={onConfirm}
          onBack={vi.fn()}
        />
      )
    }

    render(
      <SettingsProvider>
        <PaymentWrapper />
      </SettingsProvider>
    )

    // Total visible para 2 comensales + S/ 120 platos = S/ 60 ahora y S/ 60 pendientes
    expect(screen.getAllByText('S/ 60').length).toBeGreaterThanOrEqual(2)

    await user.click(screen.getByRole('button', { name: /Confirmar Pago Simulado y Reservar/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Debes seleccionar un método de pago simulado/i
    )
    expect(onConfirm).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /Tarjeta/i }))
    await user.type(screen.getByLabelText(/Número de Tarjeta/i), '4532000000001234')
    await user.type(screen.getByLabelText(/Vencimiento/i), '1228')
    await user.type(screen.getByLabelText(/CVV/i), '123')
    await user.type(screen.getByLabelText(/Nombre en la Tarjeta/i), 'Valeria Mendoza')

    await user.click(screen.getByRole('button', { name: /Confirmar Pago Simulado y Reservar/i }))

    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: 'tarjeta',
        cardLast4: '1234',
        amountPaid: 60,
        amountPending: 60,
        paymentStatus: 'pagado_simulado',
      })
    )
  })

  it('BookingWizard: el flujo completo de 6 pasos llega al voucher con mesa, zona, platos y pago', async () => {
    const user = userEvent.setup()

    render(
      <AllProviders initialEntries={['/reservar']}>
        <Routes>
          <Route path="/reservar" element={<BookingWizard />} />
          <Route path="/reserva-exitosa" element={<BookingSuccess />} />
        </Routes>
      </AllProviders>
    )

    // Esperar a que termine la carga inicial simulada (600ms) en useReservations
    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: /Continuar a Mesa y Zona/i })).toBeInTheDocument()
      },
      { timeout: 10000 }
    )

    // Seleccionar una fecha futura disponible y el turno 20:00 hrs para que el test sea independiente de la hora actual en Lima
    const dayButtons = screen.getAllByRole('button', {
      name: /\d+ de (Ene|Feb|Mar|Abr|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)/i,
    })
    const futureDayBtn = dayButtons.find(
      (btn, idx) => idx > 0 && !btn.getAttribute('aria-label')?.toLowerCase().includes('cerrado')
    )
    if (futureDayBtn) {
      await user.click(futureDayBtn)
    }
    await user.click(screen.getByRole('button', { name: /Turno 20:00 hrs/i }))

    const step1Next = await waitFor(
      () => {
        const btn = screen.getByRole('button', { name: /Continuar a Mesa y Zona/i })
        expect(btn).not.toBeDisabled()
        return btn
      },
      { timeout: 10000 }
    )
    await user.click(step1Next)

    // Paso 2: Comensales (2 por defecto), Zona (Salón Principal por defecto), elegir Mesa 1
    await user.click(screen.getByRole('button', { name: /Mesa 1, 2 personas/i }))
    await user.click(screen.getByRole('button', { name: /Continuar a Carta \/ Pre-pedido/i }))

    // Paso 3: Añadir un plato (Tiradito S/ 58)
    await user.click(
      screen.getByRole('button', {
        name: /Añadir Tiradito de Conchas en Fermento de Tumbo/i,
      })
    )
    await user.click(screen.getByRole('button', { name: /Continuar a Datos del Titular/i }))

    // Paso 4: Datos del titular
    await user.type(screen.getByLabelText(/Nombre Completo/i), 'Valeria Mendoza')
    await user.type(screen.getByLabelText(/Teléfono/i), '+51 987 654 321')
    await user.type(screen.getByLabelText(/Correo Electrónico/i), 'valeria@ambar.pe')
    await user.click(screen.getByRole('button', { name: /Continuar a Pago Simulado/i }))

    // Paso 5: Elegir Yape y confirmar (50% de 58 = S/ 29 ahora y S/ 29 pendientes)
    await user.click(screen.getByRole('button', { name: /Yape/i }))
    await user.click(screen.getByRole('button', { name: /Confirmar Pago Simulado y Reservar/i }))

    // Paso 6: Voucher en /reserva-exitosa
    await waitFor(
      () => {
        expect(screen.getByText(/Te Esperamos en Ámbar/i)).toBeInTheDocument()
      },
      { timeout: 10000 }
    )

    expect(screen.getByText('Mesa 1')).toBeInTheDocument()
    expect(screen.getByText(/Salón Principal \(Luz Cenital\)/i)).toBeInTheDocument()
    expect(
      screen.getByText(/1 × Tiradito de Conchas en Fermento de Tumbo/i)
    ).toBeInTheDocument()
    expect(screen.getAllByText('S/ 29')).toHaveLength(2)
  }, 30000)
})
