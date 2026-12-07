import { Hero } from '../../components/home/Hero'
import { ModeSelector } from '../../components/home/ModeSelector'
import { StatsStrip } from '../../components/home/StatsStrip'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

export function HomePage() {
  useDocumentTitle('Pokémon Explorer — Dispositivo de campo')

  return (
    <>
      <Hero />
      <ModeSelector />
      <StatsStrip />
    </>
  )
}
