// SPDX-License-Identifier: AGPL-3.0-only
// Every place in the City as a plain list of buttons: the way in for keyboards and screen readers,
// which cannot reach the buildings drawn in 3D. It stays open beside the building it opens.
import { useMemo } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { CITY_GROUPS, GROUP_SWATCH, type CityBuilding } from './cityBuildings'
import { useReadingPanel } from './useReadingPanel'
import { READING_CARD } from './worldCardLayout'
import { aiStoriesInWords } from './cityAiStories'
import { buildingThreats } from './cityThreats'
import { QuantumLevels } from './QuantumLevels'
import { exposureInWords, type BreakMode, type QuantumFocus } from './worldCrypto'

export function CityPlacesList({
  buildings,
  casesOf,
  mode = 'normal',
  quantumFocus = 'all',
  selectedId,
  onSelect,
  onClose,
}: {
  buildings: readonly CityBuilding[]
  casesOf: (b: CityBuilding) => IndustryUseCase[]
  /** In AI mode the list says what each place's AI stories rest on, not its quantum counts. */
  mode?: BreakMode
  /** In quantum mode each place says its level for this filter, or for both attacks. */
  quantumFocus?: QuantumFocus
  selectedId: string | null
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const ref = useReadingPanel(onClose)
  const threats = useMemo(
    () =>
      mode === 'quantum'
        ? new Map(buildings.map((b) => [b.id, buildingThreats(b, casesOf(b))]))
        : null,
    [mode, buildings, casesOf]
  )
  return (
    <aside
      ref={ref}
      tabIndex={-1}
      className={READING_CARD}
      aria-label="All places in the City"
      data-world-places
    >
      <header className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h2 className="type-section-title">All places</h2>
          <p className="text-xs text-fg2">Choose a place to open it beside this list.</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="min-h-touch min-w-touch"
          onClick={onClose}
          aria-label="Close the list of places"
        >
          <X className="h-4 w-4" aria-hidden />
        </Button>
      </header>
      {CITY_GROUPS.map((g) => (
        <section key={g.id} className="mb-3" aria-labelledby={`world-places-${g.id}`}>
          <h3 id={`world-places-${g.id}`} className="type-eyebrow mb-1 flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full border border-border ${GROUP_SWATCH[g.id]}`}
              aria-hidden
            />
            {g.label}
          </h3>
          <ul className="grid gap-0.5">
            {buildings
              .filter((b) => b.group === g.id)
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((b) => (
                <li key={b.id}>
                  <Button
                    variant="ghost"
                    type="button"
                    data-place={b.id}
                    aria-current={b.id === selectedId ? 'true' : undefined}
                    className={`flex h-auto min-h-touch w-full flex-wrap items-center justify-between gap-x-3 gap-y-0 whitespace-normal px-2 py-1.5 text-left text-sm ${
                      b.id === selectedId ? 'bg-highlight' : ''
                    }`}
                    onClick={() => onSelect(b.id)}
                  >
                    <span className="font-semibold text-foreground">{b.name}</span>{' '}
                    <span className="text-xs font-normal text-fg2">
                      {mode === 'ai' && casesOf(b).length > 0
                        ? aiStoriesInWords(b)
                        : exposureInWords(casesOf(b))}
                    </span>
                    {threats && (
                      <QuantumLevels
                        cases={casesOf(b)}
                        bt={threats.get(b.id)}
                        focus={quantumFocus}
                      />
                    )}
                  </Button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </aside>
  )
}
