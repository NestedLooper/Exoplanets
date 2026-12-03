import { notFound } from 'next/navigation'
import { fetchPlanet } from '@/lib/tap'
import { PlanetScene } from '@/components/three/PlanetScene'
import { Planet } from '@/components/three/Planet'
import { StatPanel } from '@/components/ui/StatPanel'
import type { Metadata } from 'next'

interface Props { params: Promise<{ name: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await params
  const decoded = decodeURIComponent(name)
  return { title: `${decoded} — Exoplanets` }
}

export default async function PlanetPage({ params }: Props) {
  const { name } = await params
  const decoded = decodeURIComponent(name)
  const planet = await fetchPlanet(decoded)
  if (!planet) notFound()

  const type = planet.planetType ?? 'unknown'

  return (
    <>
    {/* A phone stacks the viewer over the stats and the page scrolls; from lg up they sit side by side, as tall as the
        window less the nav bar (73px: py-4 + text + border ≈ 73px). */}
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 lg:h-[calc(100dvh-73px)] lg:flex-row">
      {/* The 3D viewer: 45% of the window's height on a phone, 60% of the width on a desktop */}
      <div className="relative h-[45dvh] min-h-[280px] shrink-0 bg-[#03030f] lg:h-auto lg:flex-[3]">
        <PlanetScene hostSpecType={planet.st_spectype} fill className="absolute inset-0">
          <Planet
            name={planet.pl_name}
            type={type}
            temp={planet.pl_eqt ?? 300}
            large
          />
        </PlanetScene>
      </div>

      {/* The stats: below the viewer on a phone; 40% width, header fixed, body scrolling, on a desktop */}
      <div className="flex flex-col border-t border-slate-800 bg-slate-950 lg:flex-[2] lg:overflow-hidden lg:border-l lg:border-t-0">
        <StatPanel planet={planet} />
      </div>
    </div>
    </>
  )
}
