// SPDX-License-Identifier: AGPL-3.0-only
// Interactive 2D schematic city map for phones and WebGL fallback, projected directly from
// cityLayout.ts (Austin-to-Texas-Coast miniature: Lady Bird Lake, 3 bridges, CapMetro rail, and Gulf Bay)
// and cityLinks. Zero WebGL: crisp SVG touch markers, dependency arcs, pan/zoom, and group filters.
import { useMemo, useRef, useState } from 'react'
import {
  Bot,
  CarTaxiFront,
  Drone,
  Minus,
  Network,
  Package,
  Plus,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ChoiceChips } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { CITY_GROUPS, type CityBuilding, type CityGroup } from '../cityBuildings'
import {
  BRIDGE_XS,
  LAND,
  MACHINES,
  RAIL_Z,
  RIVER_MAX_Z,
  RIVER_MIN_Z,
  SHORE_X,
  type MachineLink,
} from '../cityLayout'
import type { CityLink } from '../cityLinks'
import type { BreakMode } from '../worldCrypto'

type MapFilter = 'all' | CityGroup

interface MobileCityMapProps {
  buildings: CityBuilding[]
  links: CityLink[]
  exposure: Map<string, number>
  mode: BreakMode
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

/** One still marker for each kind of machine that has a story, in clear space near where it moves
 *  in the 3D City. Positions are map units, so that no touch target covers a building's. */
export const MAP_MACHINES: {
  id: string
  name: string
  Icon: LucideIcon
  x: number
  y: number
  opens: MachineLink
}[] = [
  { id: 'cab', name: 'Cabs', Icon: CarTaxiFront, x: 72, y: 258, opens: MACHINES.cab },
  { id: 'rover', name: 'Rovers', Icon: Package, x: 128, y: 320, opens: MACHINES.deliveryRover },
  { id: 'robot', name: 'Robots', Icon: Bot, x: 216, y: 320, opens: MACHINES.robot },
  { id: 'drone', name: 'Drones', Icon: Drone, x: 306, y: 346, opens: MACHINES.drone },
]
const MACHINE_H = 30
/** 44 px on a 390 px wide phone, where one map unit is about 0.87 px. */
export const MACHINE_TOUCH_H = 51
export const machineWidth = (name: string) => name.length * 7.6 + 38

export function projectCityPoint(x: number, z: number, width = SVG_W, height = SVG_H) {
  const pad = 26
  const px = ((x - MIN_X) / (MAX_X - MIN_X)) * (width - pad * 2) + pad
  const py = ((z - MIN_Z) / (MAX_Z - MIN_Z)) * (height - pad * 2) + pad
  return [px, py] as const
}

function shortLabel(name: string): string {
  const first = name.split(' & ')[0]
  return first.length > 16 ? `${first.slice(0, 15)}…` : first
}

function markerStrokeClass(b: CityBuilding, mode: BreakMode, exp: number): string {
  if (mode === 'quantum' && exp > 0) return 'stroke-destructive'
  if (mode === 'ai' && b.useCaseIds.length > 0) return 'stroke-warning'
  if (b.group === 'life') return 'stroke-city-life'
  if (b.group === 'support') return 'stroke-city-support'
  return 'stroke-city-shared'
}

export function MobileCityMap({
  buildings,
  links,
  exposure,
  mode,
  selectedId,
  highlightIds = null,
  onSelectBuilding,
  onSelectMachine,
}: MobileCityMapProps) {
  const [group, setGroup] = useState<MapFilter>('all')
  const [showLinks, setShowLinks] = useState(true)
  const [showMachines, setShowMachines] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  const visible = useMemo(() => {
    const byGroup =
      group === 'all'
        ? buildings
        : buildings.filter((b) => b.group === group || b.group === 'shared')
    return highlightIds ? byGroup.filter((b) => highlightIds.has(b.id)) : byGroup
  }, [buildings, group, highlightIds])
  const visibleIds = useMemo(() => new Set(visible.map((b) => b.id)), [visible])
  const byId = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings])

  const visibleLinks = useMemo(() => {
    if (!showLinks) return []
    return links.filter((l) => visibleIds.has(l.from) && visibleIds.has(l.to))
  }, [links, showLinks, visibleIds])

  const vbW = SVG_W / zoom
  const vbH = SVG_H / zoom
  const vbX = (SVG_W - vbW) / 2 - pan.x
  const vbY = (SVG_H - vbH) / 2 - pan.y

  const [westPx] = projectCityPoint(LAND.minX, 0)
  const [shorePx] = projectCityPoint(SHORE_X, 0)
  const [, riverNorthPy] = projectCityPoint(0, RIVER_MIN_Z)
  const [, riverSouthPy] = projectCityPoint(0, RIVER_MAX_Z)
  const [, railPy] = projectCityPoint(0, RAIL_Z)

  const clampZoom = (next: number) => setZoom(Math.min(2.2, Math.max(0.9, Number(next.toFixed(2)))))
  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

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
            onClick={() => clampZoom(zoom - 0.25)}
          >
            <Minus className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="min-h-touch min-w-touch"
            aria-label="Zoom in"
            onClick={() => clampZoom(zoom + 0.25)}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="min-h-touch min-w-touch"
            aria-label="Reset map view"
            onClick={resetView}
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <svg
          role="img"
          aria-label="2D schematic map of the Austin-to-Gulf World city"
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          className="h-[54dvh] min-h-[320px] w-full touch-none select-none bg-background"
          onPointerDown={(e) => {
            if ((e.target as Element).closest('[data-map-building], [data-map-machine]')) return
            dragRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }
          }}
          onPointerMove={(e) => {
            if (!dragRef.current) return
            const scale = vbW / Math.max(1, e.currentTarget.clientWidth)
            setPan({
              x: dragRef.current.panX + (e.clientX - dragRef.current.x) * scale,
              y: dragRef.current.panY + (e.clientY - dragRef.current.y) * scale,
            })
          }}
          onPointerUp={() => {
            dragRef.current = null
          }}
          onPointerCancel={() => {
            dragRef.current = null
          }}
        >
          {/* Lady Bird Lake / Colorado River flowing into the Southeast Texas Gulf Bay */}
          <rect
            x={Math.max(0, westPx)}
            y={riverNorthPy}
            width={Math.max(0, shorePx - Math.max(0, westPx))}
            height={Math.max(6, riverSouthPy - riverNorthPy)}
            className="fill-primary/12"
          />
          <rect
            x={shorePx}
            y={riverNorthPy}
            width={Math.max(0, SVG_W - shorePx)}
            height={Math.max(0, SVG_H - riverNorthPy)}
            className="fill-primary/12"
          />

          {/* Three Austin bridges across Lady Bird Lake (Pennybacker, Congress Ave, I-35) */}
          {BRIDGE_XS.map((bx) => {
            const [bpx] = projectCityPoint(bx, 0)
            return (
              <line
                key={bx}
                x1={bpx}
                y1={riverNorthPy - 2}
                x2={bpx}
                y2={riverSouthPy + 2}
                className="stroke-border"
                strokeWidth={4}
                strokeLinecap="round"
              />
            )
          })}

          {/* Railway corridor south of South Austin */}
          <line
            x1={16}
            y1={railPy}
            x2={shorePx}
            y2={railPy}
            className="stroke-border"
            strokeWidth={2}
            strokeDasharray="6 4"
          />

          {/* Dependency links */}
          {visibleLinks.map((l) => {
            const a = byId.get(l.from)
            const b = byId.get(l.to)
            if (!a || !b) return null
            const [x1, y1] = projectCityPoint(a.x, a.z)
            const [x2, y2] = projectCityPoint(b.x, b.z)
            const mx = (x1 + x2) / 2
            const my = (y1 + y2) / 2 - 14
            const highlighted = selectedId === l.from || selectedId === l.to
            return (
              <path
                key={`${l.from}-${l.to}`}
                d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                fill="none"
                className={mode === 'quantum' ? 'stroke-destructive' : 'stroke-primary'}
                strokeWidth={highlighted ? 2.5 : 1.25}
                strokeDasharray="4 3"
                opacity={highlighted ? 0.9 : 0.35}
              />
            )
          })}

          {/* Building markers (generous hit area for touch) */}
          {visible.map((b) => {
            const [cx, cy] = projectCityPoint(b.x, b.z)
            const exp = exposure.get(b.id) ?? 0
            const selected = selectedId === b.id
            const strokeClass = markerStrokeClass(b, mode, exp)
            return (
              <g
                key={b.id}
                data-map-building={b.id}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${b.name}`}
                className="cursor-pointer"
                onClick={() => onSelectBuilding(b.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectBuilding(b.id)
                  }
                }}
              >
                {/* 44px-equivalent invisible touch target */}
                <circle cx={cx} cy={cy} r={22} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={selected ? 13 : 10}
                  className={`fill-card ${strokeClass}`}
                  strokeWidth={selected ? 3.5 : 2.5}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={3.5}
                  className={
                    mode === 'quantum' && exp > 0
                      ? 'fill-destructive'
                      : mode === 'ai' && b.useCaseIds.length > 0
                        ? 'fill-warning'
                        : 'fill-primary'
                  }
                />
                {(zoom >= 1.15 || selected || b.group === 'shared') && (
                  <text
                    x={cx}
                    y={cy + 23}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={selected ? 700 : 600}
                    className="fill-foreground"
                  >
                    {shortLabel(b.name)}
                  </text>
                )}
              </g>
            )
          })}

          {/* Machine markers: wider than buildings and always named; they follow their building's filter */}
          {showMachines &&
            MAP_MACHINES.filter((m) => visibleIds.has(m.opens.buildingId)).map((m) => {
              const w = machineWidth(m.name)
              const left = m.x - w / 2
              const open = () => onSelectMachine(m.opens)
              return (
                <g
                  key={m.id}
                  data-map-machine={m.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.name}. ${m.opens.label}`}
                  className="cursor-pointer"
                  onClick={open}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      open()
                    }
                  }}
                >
                  <rect
                    x={left}
                    y={m.y - MACHINE_TOUCH_H / 2}
                    width={w}
                    height={MACHINE_TOUCH_H}
                    fill="transparent"
                  />
                  <rect
                    x={left}
                    y={m.y - MACHINE_H / 2}
                    width={w}
                    height={MACHINE_H}
                    rx={MACHINE_H / 2}
                    className={`fill-card ${
                      mode === 'quantum'
                        ? 'stroke-destructive'
                        : mode === 'ai'
                          ? 'stroke-warning'
                          : 'stroke-primary'
                    }`}
                    strokeWidth={2.5}
                  />
                  <m.Icon
                    x={left + 9}
                    y={m.y - 8.5}
                    width={17}
                    height={17}
                    className="text-foreground"
                    aria-hidden
                  />
                  <text
                    x={left + 30}
                    y={m.y + 5}
                    fontSize={14}
                    fontWeight={600}
                    className="fill-foreground"
                  >
                    {m.name}
                  </text>
                </g>
              )
            })}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-3 py-2 text-xs text-fg2">
          <span>Drag to pan · tap a building or a machine</span>
          <FilterDropdown
            className="min-w-[11rem]"
            noContainer
            ariaLabel="Jump to building"
            defaultLabel="Jump to place…"
            hideDefaultOption
            searchable
            selectedId={selectedId ?? 'All'}
            onSelect={(id) => {
              if (id !== 'All') onSelectBuilding(id)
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
