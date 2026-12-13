// SPDX-License-Identifier: AGPL-3.0-only
// Phone Atlas view for the World: illustrated cards for every City building, filtered by group
// and reacting live to the Protected / Quantum / AI mode switch.
import { useMemo, useState } from 'react'
import { ChevronRight, Eye, PenLine, Search, ShieldCheck, X } from 'lucide-react'
import { FacetPill } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { CITY_GROUPS, GROUP_SWATCH, type CityBuilding, type CityGroup } from '../cityBuildings'
import { placePicture } from '../cityPlaces'
import { CITY_ROOMS } from '../cityRooms'
import { ATTACK_KIND_TEXT, type BuildingThreats } from '../cityThreats'
import { isQuantumExposed, type BreakMode } from '../worldCrypto'
import { buildWorldSearchIndex, filterWorldSearch } from '../worldSearch'

type PlaceFilter = 'all' | CityGroup

interface MobileWorldPlacesProps {
  buildings: CityBuilding[]
  mode: BreakMode
  casesOf: (b: CityBuilding) => IndustryUseCase[]
  threats: Map<string, BuildingThreats>
  highlightIds?: ReadonlySet<string> | null
  roleLabel?: string | null
  roleFilter?: boolean
  onToggleRoleFilter?: () => void
  onSelectBuilding: (id: string) => void
}

function firstRoomOutcome(b: CityBuilding, mode: BreakMode) {
  return b.rooms.map((r) => CITY_ROOMS[r]?.[mode]).find(Boolean)
}

export function MobileWorldPlaces({
  buildings,
  mode,
  casesOf,
  threats,
  highlightIds = null,
  roleLabel,
  roleFilter,
  onToggleRoleFilter,
  onSelectBuilding,
}: MobileWorldPlacesProps) {
  const [group, setGroup] = useState<PlaceFilter>('all')
  const [query, setQuery] = useState('')

  const searchIndex = useMemo(() => buildWorldSearchIndex(buildings, casesOf), [buildings, casesOf])
  const searchBuildingIds = useMemo(() => {
    if (!query.trim()) return null
    const matches = filterWorldSearch(searchIndex, query, 50)
    return new Set(matches.flatMap((m) => m.buildingIds))
  }, [searchIndex, query])

  const filtered = useMemo(() => {
    return buildings.filter((b) => {
      if (group !== 'all' && b.group !== group) return false
      if (highlightIds && !highlightIds.has(b.id)) return false
      if (searchBuildingIds && !searchBuildingIds.has(b.id)) return false
      return true
    })
  }, [buildings, group, highlightIds, searchBuildingIds])

  return (
    <div className="space-y-3 p-3 pb-24" data-mobile-world-places>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg2"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search places, services, TLS, RSA, ML-KEM…"
          aria-label="Search places, services, protocols, or algorithms"
          className="min-h-touch w-full rounded-xl border border-border bg-card pl-9 pr-9 text-sm text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-primary"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2"
            onClick={() => setQuery('')}
          >
            <X className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter places by group"
        className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        <Button
          type="button"
          size="sm"
          variant={group === 'all' ? 'default' : 'outline'}
          className="shrink-0 rounded-full"
          aria-pressed={group === 'all'}
          onClick={() => setGroup('all')}
        >
          All ({filtered.length})
        </Button>
        {roleLabel && onToggleRoleFilter && (
          <div className="shrink-0">
            <FacetPill
              label={`For ${roleLabel}`}
              pressed={!!roleFilter}
              onToggle={onToggleRoleFilter}
            />
          </div>
        )}
        {CITY_GROUPS.map((g) => (
          <Button
            key={g.id}
            type="button"
            size="sm"
            variant={group === g.id ? 'default' : 'outline'}
            className="shrink-0 gap-1.5 rounded-full"
            aria-pressed={group === g.id}
            onClick={() => setGroup(g.id)}
          >
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full border border-ink ${GROUP_SWATCH[g.id]}`}
              aria-hidden
            />
            {g.label}
          </Button>
        ))}
      </div>

      <ul className="grid gap-2.5">
        {filtered.map((b) => {
          const cases = casesOf(b)
          const protectedCount = cases.filter((u) => u.migrationStatus === 'production').length
          const exposedCount = cases.filter(isQuantumExposed).length
          const bt = threats.get(b.id)
          const pic = placePicture(b.id)
          const outcome = firstRoomOutcome(b, mode)
          const groupMeta = CITY_GROUPS.find((g) => g.id === b.group)

          return (
            <li key={b.id}>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onSelectBuilding(b.id)}
                className="flex h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-2xl border border-border bg-card p-3 text-left font-normal transition-colors hover:border-primary hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {pic ? (
                  <img
                    src={pic.src}
                    alt=""
                    width={84}
                    height={64}
                    loading="lazy"
                    className="h-16 w-20 shrink-0 rounded-xl border border-border bg-muted object-cover"
                  />
                ) : (
                  <div
                    className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-border bg-muted"
                    aria-hidden
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full border border-ink ${GROUP_SWATCH[b.group]}`}
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="type-block-title leading-snug text-foreground">{b.name}</span>
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-fg2" aria-hidden />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {groupMeta && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 font-semibold text-foreground">
                        <span
                          className={`inline-block h-2 w-2 rounded-full ${GROUP_SWATCH[b.group]}`}
                          aria-hidden
                        />
                        {groupMeta.label}
                      </span>
                    )}

                    {mode === 'normal' && cases.length > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-status-success">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                        {protectedCount}/{cases.length} post-quantum
                      </span>
                    )}

                    {mode === 'quantum' && cases.length > 0 && (
                      <span className="font-semibold text-status-error">
                        {exposedCount}/{cases.length} exposed
                      </span>
                    )}

                    {mode === 'quantum' && bt && bt.status === 'attacks' && (
                      <>
                        {bt.decryptLater && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 font-semibold text-foreground">
                            <Eye className="h-3 w-3" aria-hidden />
                            {ATTACK_KIND_TEXT.decryptLater.label}
                          </span>
                        )}
                        {bt.forgeLater && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 font-semibold text-foreground">
                            <PenLine className="h-3 w-3" aria-hidden />
                            {ATTACK_KIND_TEXT.forgeLater.label}
                          </span>
                        )}
                      </>
                    )}

                    {mode === 'ai' && (
                      <span className="rounded-full border border-border bg-caution px-2 py-0.5 font-semibold text-caution-foreground">
                        Illustrative AI story
                      </span>
                    )}
                  </div>

                  {outcome && (
                    <p className="line-clamp-2 text-xs text-fg2">
                      <span className="font-semibold text-foreground">{outcome.indicator}.</span>{' '}
                      {outcome.impact}
                    </p>
                  )}
                </div>
              </Button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
