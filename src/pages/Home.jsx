import React from 'react'
import { useApiMenu } from '../hooks/useApiMenu'
import { useRestaurantSettings } from '../hooks/useRestaurantSettings'
import { useApiTables } from '../hooks/useApiTables'
import HomeHero from '../components/client/HomeHero'
import HomeSalon from '../components/client/HomeSalon'
import HomePhilosophy from '../components/client/HomePhilosophy'
import HomeMenuPreview from '../components/client/HomeMenuPreview'
import HomeClosing from '../components/client/HomeClosing'

/**
 * Home: Rediseño editorial de Ámbar bajo el sistema visual Étage.
 * - Ancho completo con alternancia de blanco hueso (#F3F3F3) y negro casi absoluto (#101010).
 * - Acento Burdeos (#6F1D1B).
 * - Titulares en Old Standard TT (serif clásica) y cuerpo en Golos Text.
 * - Video cinematográfico decorativo en el Hero visible tanto en móvil como en web.
 * - Sistema de reserva omnipresente con esquinas refinadas y foco accesible.
 */
export default function Home() {
  const { availableMenuItems, apiFallback } = useApiMenu()
  const { settings } = useRestaurantSettings()
  const { activeTables } = useApiTables()
  const totalActiveTables = activeTables.length
  const totalSeats = activeTables.reduce((sum, table) => sum + Number(table.capacity || 0), 0)
  const totalZones = new Set(activeTables.map((table) => table.zone).filter(Boolean)).size

  return (
    <div className="w-full bg-[#101010] text-[#F3F3F3] font-golos selection:bg-[#6F1D1B] selection:text-[#F3F3F3]">
      <HomeHero totalActiveTables={totalActiveTables} totalSeats={totalSeats} />
      <HomeSalon totalActiveTables={totalActiveTables} totalZones={totalZones} />
      <HomePhilosophy
        totalActiveTables={totalActiveTables}
        totalSeats={totalSeats}
        totalZones={totalZones}
        maxGuestsPerReservation={settings.maxGuestsPerReservation}
      />
      <HomeMenuPreview availableMenuItems={availableMenuItems} apiFallback={apiFallback} />
      <HomeClosing
        totalActiveTables={totalActiveTables}
        totalSeats={totalSeats}
        totalZones={totalZones}
        maxGuestsPerReservation={settings.maxGuestsPerReservation}
      />
    </div>
  )
}
