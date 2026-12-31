// SPDX-License-Identifier: AGPL-3.0-only
// The phone's Map tab: the whole City with a number on every place, the numbered names under it, zoom
// buttons, and the filters folded away so that the map gets the height.
import { useMemo, useRef, useState } from 'react'
import { Bot, Minus, Network, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { ChoiceChips } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { CITY_BUILDINGS, CITY_GROUPS, type CityBuilding, type CityGroup } from '../cityBuildings'
import { aiStoryBuildingIds } from '../cityAiStories'
import { CityLinkKey } from '../CityLinkKey'
import { CityPictureMap } from '../CityPictureMap'
import type { MachineLink } from '../cityLayout'
import type { CityLink } from '../cityLinks'
import {
  FOCUS_KEY,
  focusCountsInWords,
  type QuantumAttackFocus,
  type QuantumFocusSets,
} from '../quantumFocusLevels'
import type { BreakMode } from '../worldCrypto'

type MapFilter = 'all' | CityGroup

interface MobileCityMapProps {
  buildings: CityBuilding[]
  links: CityLink[]
  exposure: Map<string, number>
  mode: BreakMode
  focusLevels?: { focus: QuantumAttackFocus; sets: QuantumFocusSets }
  selectedId: string | null
  highlightIds?: ReadonlySet<string> | null
  onSelectBuilding: (id: string) => void
  onSelectMachine: (machine: MachineLink) => void
  onHowItWorks: () => void
}

export function MobileCityMap({
  buildings,
  links,
  exposure,
  mode,
  focusLevels,
  selectedId,
  highlightIds = null,
  onSelectBuilding,
  onSelectMachine,
  onHowItWorks,
}: MobileCityMapProps) {
  const [group, setGroup] = useState<MapFilter>('all')
  const [showLinks, setShowLinks] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [showMachines, setShowMachines] = useState(true)
  const flyToRef = useRef<((x: number, z: number) => void) | null>(null)
  const cameraActionRef = useRef<{ reset: () => void; zoom: (factor: number) => void } | null>(null)

  const visible = useMemo(() => {
    const byGroup =
      group === 'all'
        ? buildings
        : buildings.filter((b) => b.group === group || b.group === 'shared')
    return highlightIds ? byGroup.filter((b) => highlightIds.has(b.id)) : byGroup
  }, [buildings, group, highlightIds])
  const visibleIds = useMemo(() => new Set(visible.map((b) => b.id)), [visible])

  // Every link at once hides the City, so they show on request; the open place always shows its own.
  const visibleLinks = useMemo(
    () =>
      links.filter((l) =>
        showLinks
          ? visibleIds.has(l.from) && visibleIds.has(l.to)
          : l.from === selectedId || l.to === selectedId
      ),
    [links, showLinks, visibleIds, selectedId]
  )

  // What the folded filters are doing, so that a dimmed or crowded map explains itself.
  const chosen = [
    group === 'all' ? null : CITY_GROUPS.find((g) => g.id === group)?.label,
    showLinks ? 'links' : null,
  ].filter(Boolean)

  return (
    <div className="flex flex-col gap-1.5 p-3 pb-4 pt-2" data-mobile-city-map>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="min-h-touch min-w-0 shrink gap-1"
          aria-expanded={filtersOpen}
          aria-controls="mobile-map-filters"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">Filters{chosen.length > 0 && `: ${chosen.join(', ')}`}</span>
        </Button>
        <Button
          type="button"
          variant="link"
          className="min-h-touch px-1.5 text-xs font-bold"
          onClick={onHowItWorks}
        >
          How it works
        </Button>
        <span className="grow" />
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="min-h-touch min-w-touch"
          aria-label="Zoom out"
          onClick={() => cameraActionRef.current?.zoom(1.6)}
        >
          <Minus className="h-4 w-4" aria-hidden />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="min-h-touch min-w-touch"
          aria-label="Zoom in"
          onClick={() => cameraActionRef.current?.zoom(1 / 1.6)}
        >
          <Plus className="h-4 w-4" aria-hidden />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="min-h-touch min-w-touch"
          aria-label="Show the whole City"
          onClick={() => cameraActionRef.current?.reset()}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
        </Button>
      </div>

      <div
        id="mobile-map-filters"
        hidden={!filtersOpen}
        className="space-y-2 rounded-[6px] border border-border bg-card p-2"
      >
        <ChoiceChips
          label="Filter map by group"
          options={[
            { value: 'all', label: 'All places' },
            ...CITY_GROUPS.map((g) => ({ value: g.id, label: g.label })),
          ]}
          value={group}
          onChange={(v) => setGroup(v as MapFilter)}
        />
        <div className="flex flex-wrap gap-1">
          <Button
            type="button"
            size="sm"
            variant={showLinks ? 'default' : 'outline'}
            className="min-h-touch gap-1"
            aria-pressed={showLinks}
            onClick={() => setShowLinks((v) => !v)}
          >
            <Network className="h-3.5 w-3.5" aria-hidden />
            Links
          </Button>
          <Button
            type="button"
            size="sm"
            variant={showMachines ? 'default' : 'outline'}
            className="min-h-touch gap-1"
            aria-pressed={showMachines}
            onClick={() => setShowMachines((v) => !v)}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden />
            Machines
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div
          className={`relative min-h-[500px] ${
            mode === 'quantum' ? 'h-[calc(100dvh-24.25rem)]' : 'h-[calc(100dvh-20.75rem)]'
          }`}
        >
          <CityPictureMap
            phone
            legend
            buildings={buildings}
            links={visibleLinks}
            exposure={exposure}
            mode={mode}
            focusLevels={focusLevels}
            selectedId={selectedId}
            // In AI mode the places with an AI-assisted attack story stand out.
            isFaded={(b) =>
              !visibleIds.has(b.id) || (mode === 'ai' && !aiStoryBuildingIds().has(b.id))
            }
            onSelectBuilding={onSelectBuilding}
            onSelectMachine={onSelectMachine}
            flyToRef={flyToRef}
            cameraActionRef={cameraActionRef}
            showMachines={showMachines}
          />
        </div>
      </div>

      {showLinks && <CityLinkKey mode={mode} />}
      {focusLevels && (
        <p className="text-xs text-fg2" data-focus-legend>
          {focusCountsInWords(focusLevels.focus, focusLevels.sets, CITY_BUILDINGS.length)} On the
          map: {FOCUS_KEY.scenario}; {FOCUS_KEY.exposed}.
        </p>
      )}
      <p className="text-xs text-fg2">
        Tap a place to open it. Zoom in or pinch to see its building; drag to move.
        {mode === 'ai' && ' Faded places have no AI story yet.'}
      </p>
    </div>
  )
}
