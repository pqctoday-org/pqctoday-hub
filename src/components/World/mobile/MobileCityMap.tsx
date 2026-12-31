// SPDX-License-Identifier: AGPL-3.0-only
// The phone's Map tab: the picture of the City with its filters, zoom buttons and place list.
import { useMemo, useRef, useState } from 'react'
import { Bot, Minus, Network, Plus, RotateCcw } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ChoiceChips } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { CITY_GROUPS, type CityBuilding, type CityGroup } from '../cityBuildings'
import { aiStoryBuildingIds } from '../cityAiStories'
import { CityPictureMap } from '../CityPictureMap'
import type { MachineLink } from '../cityLayout'
import type { CityLink } from '../cityLinks'
import { FOCUS_KEY, type QuantumAttackFocus, type QuantumFocusSets } from '../quantumFocusLevels'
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
}

const SVG_W = 420
const SVG_H = 440
const MIN_X = -86
const MAX_X = 128
const MIN_Z = -86
const MAX_Z = 100

export function projectCityPoint(x: number, z: number, width = SVG_W, height = SVG_H) {
  const pad = 26
  const px = ((x - MIN_X) / (MAX_X - MIN_X)) * (width - pad * 2) + pad
  const py = ((z - MIN_Z) / (MAX_Z - MIN_Z)) * (height - pad * 2) + pad
  return [px, py] as const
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
}: MobileCityMapProps) {
  const [group, setGroup] = useState<MapFilter>('all')
  const [showLinks, setShowLinks] = useState(false)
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

  return (
    <div className="flex flex-col gap-2.5 p-3 pb-24" data-mobile-city-map>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ChoiceChips
          label="Filter map by group"
          options={[
            { value: 'all', label: 'All' },
            ...CITY_GROUPS.map((g) => ({ value: g.id, label: g.label })),
          ]}
          value={group}
          onChange={(v) => setGroup(v as MapFilter)}
        />

        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant={showLinks ? 'default' : 'outline'}
            className="min-h-touch gap-1 rounded-full"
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
            className="min-h-touch gap-1 rounded-full"
            aria-pressed={showMachines}
            onClick={() => setShowMachines((v) => !v)}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden />
            Machines
          </Button>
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
            aria-label="Reset map view"
            onClick={() => cameraActionRef.current?.reset()}
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>

      {focusLevels && (
        <p className="text-xs text-fg2" data-focus-legend>
          On the map: {FOCUS_KEY.scenario}; {FOCUS_KEY.exposed}.
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative h-[56dvh] min-h-[320px]">
          <CityPictureMap
            phone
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

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-3 py-2 text-xs text-fg2">
          <span>
            Drag or pinch · tap a place or a machine
            {mode === 'ai' && ' · faded places have no AI story yet'}
          </span>
          <FilterDropdown
            className="min-w-[11rem]"
            noContainer
            ariaLabel="Jump to building"
            defaultLabel="Jump to place…"
            hideDefaultOption
            searchable
            selectedId={selectedId ?? 'All'}
            onSelect={(id) => {
              const b = buildings.find((x) => x.id === id)
              if (!b) return
              flyToRef.current?.(b.x, b.z)
              onSelectBuilding(id)
            }}
            items={CITY_GROUPS.flatMap((g) =>
              buildings
                .filter((b) => b.group === g.id)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((b) => ({
                  id: b.id,
                  label: b.name,
                  trailing: <span className="ml-3 text-xs text-fg2">{g.label}</span>,
                }))
            )}
          />
        </div>
      </div>
    </div>
  )
}
