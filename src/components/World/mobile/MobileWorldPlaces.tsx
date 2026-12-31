// SPDX-License-Identifier: AGPL-3.0-only
// Phone Atlas view for the World: illustrated cards for every City building, filtered by group
// and reacting live to the Protected / Quantum / AI mode switch.
import { useMemo, useState } from 'react'
import {
  Bot,
  ChevronRight,
  CircleDashed,
  Eye,
  Images,
  PenLine,
  Search,
  ShieldCheck,
  ShieldHalf,
  X,
} from 'lucide-react'
import { ChoiceChips, FacetPill, TagChip } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { CITY_GROUPS, GROUP_SWATCH, type CityBuilding, type CityGroup } from '../cityBuildings'
import { aiStoriesInWords } from '../cityAiStories'
import { placePicture } from '../cityPlaces'
import { storiesInBuilding } from '../cityProgress'
import { CITY_ROOMS } from '../cityRooms'
import { ATTACK_KIND_TEXT, type BuildingThreats } from '../cityThreats'
import { isQuantumExposed, type BreakMode } from '../worldCrypto'
import { buildWorldSearchIndex, filterWorldSearch, type WorldSearchEntry } from '../worldSearch'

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
  onOpenStory: (entry: WorldSearchEntry) => void
}

function firstRoomOutcome(b: CityBuilding, mode: BreakMode) {
  return b.rooms.map((r) => CITY_ROOMS[r]?.[mode]).find(Boolean)
}

/** How many services have moved. Only a place where all have is shown as a success, with a tick. */
function MovedCount({ moved, total }: { moved: number; total: number }) {
  const state = moved === total ? 'all' : moved > 0 ? 'some' : 'none'
  const Icon = { all: ShieldCheck, some: ShieldHalf, none: CircleDashed }[state]
  return (
    <span
      data-moved={state}
      className={`inline-flex items-center gap-1 font-semibold ${
        state === 'all' ? 'text-status-success' : 'text-fg2'
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {state === 'none'
        ? `None of ${total} services post-quantum yet`
        : `${moved} of ${total} services post-quantum`}
    </span>
  )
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
  onOpenStory,
}: MobileWorldPlacesProps) {
  const [group, setGroup] = useState<PlaceFilter>('all')
  const [query, setQuery] = useState('')

  const searchIndex = useMemo(() => buildWorldSearchIndex(buildings, casesOf), [buildings, casesOf])
  const searchBuildingIds = useMemo(() => {
    if (!query.trim()) return null
    const matches = filterWorldSearch(searchIndex, query, 50)
    return new Set(matches.flatMap((m) => m.buildingIds))
  }, [searchIndex, query])

  const foundStories = useMemo(
    () =>
      query.trim()
        ? filterWorldSearch(
            searchIndex.filter((e) => e.kind === 'story'),
            query,
            5
          )
        : [],
    [searchIndex, query]
  )

  const filtered = useMemo(() => {
    return buildings.filter((b) => {
      if (group !== 'all' && b.group !== group && (group === 'shared' || b.group !== 'shared'))
        return false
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
          placeholder="Search places, stories, TLS, RSA, ML-KEM…"
          aria-label="Search places, services, stories, protocols, or algorithms"
          className="type-field min-h-touch w-full rounded-xl border border-border bg-card pl-9 pr-11 text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-primary"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            className="absolute right-0.5 top-1/2 min-h-touch min-w-touch -translate-y-1/2"
            onClick={() => setQuery('')}
          >
            <X className="h-4 w-4" aria-hidden />
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pb-0.5">
        <ChoiceChips
          label="Filter places by group"
          options={[
            { value: 'all', label: `All (${buildings.length})` },
            ...CITY_GROUPS.map((g) => ({ value: g.id, label: g.label })),
          ]}
          value={group}
          onChange={(v) => setGroup(v as PlaceFilter)}
        />
        {roleLabel && onToggleRoleFilter && (
          <FacetPill
            label={`For ${roleLabel}`}
            pressed={!!roleFilter}
            onToggle={onToggleRoleFilter}
          />
        )}
      </div>

      {foundStories.length > 0 && (
        <section aria-label="Stories found">
          <h2 className="type-eyebrow mb-1">Stories</h2>
          <ul className="grid gap-1.5">
            {foundStories.map((s) => (
              <li key={s.id}>
                <Button
                  type="button"
                  variant="outline"
                  data-story={s.targetStoryId}
                  className="h-auto min-h-touch w-full justify-start gap-2 whitespace-normal text-left"
                  onClick={() => onOpenStory(s)}
                >
                  <Images className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1">
                    {s.label} <span className="text-xs font-normal text-fg2">· {s.detail}</span>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No places match your active filters"
          description="Clear the search query or switch back to All places."
          action={{
            label: 'Reset filters',
            onClick: () => {
              setQuery('')
              setGroup('all')
            },
          }}
        />
      ) : (
        <ul className="grid gap-2.5">
          {filtered.map((b) => {
            const cases = casesOf(b)
            const protectedCount = cases.filter((u) => u.migrationStatus === 'production').length
            const exposedCount = cases.filter(isQuantumExposed).length
            const bt = threats.get(b.id)
            const pic = placePicture(b.id)
            const outcome = firstRoomOutcome(b, mode)
            const groupMeta = CITY_GROUPS.find((g) => g.id === b.group)
            const isTower = b.id === 'pqc-today'
            const storyCount = storiesInBuilding(b).length

            return (
              <li key={b.id}>
                <Button
                  type="button"
                  variant="ghost"
                  data-place={b.id}
                  onClick={() => onSelectBuilding(b.id)}
                  className="flex h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-2xl border border-border bg-card p-3 text-left font-normal transition-colors hover:border-primary hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {pic ? (
                    <img
                      src={pic.src}
                      alt=""
                      width={96}
                      height={64}
                      loading="lazy"
                      className="h-16 w-24 shrink-0 rounded-xl border border-border bg-muted/40 object-contain"
                    />
                  ) : (
                    <div
                      className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-border bg-muted"
                      aria-hidden
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full border border-border ${GROUP_SWATCH[b.group]}`}
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="type-block-title leading-snug text-foreground">{b.name}</h2>
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-fg2" aria-hidden />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {groupMeta && (
                        <TagChip>
                          <span
                            className={`mr-1 inline-block h-2 w-2 rounded-full ${GROUP_SWATCH[b.group]}`}
                            aria-hidden
                          />
                          {groupMeta.label}
                        </TagChip>
                      )}

                      {mode === 'normal' && cases.length > 0 && (
                        <MovedCount moved={protectedCount} total={cases.length} />
                      )}

                      {mode === 'quantum' && cases.length > 0 && (
                        <span
                          className={`font-semibold ${exposedCount > 0 ? 'text-status-error' : 'text-fg2'}`}
                        >
                          {exposedCount > 0 ? 'Up to ' : ''}
                          {exposedCount} of {cases.length} exposed
                        </span>
                      )}

                      {mode === 'quantum' && bt && bt.status === 'attacks' && (
                        <>
                          {bt.decryptLater && (
                            <TagChip>
                              <Eye className="mr-1 inline h-3 w-3" aria-hidden />
                              {ATTACK_KIND_TEXT.decryptLater.label}
                            </TagChip>
                          )}
                          {bt.forgeLater && (
                            <TagChip>
                              <PenLine className="mr-1 inline h-3 w-3" aria-hidden />
                              {ATTACK_KIND_TEXT.forgeLater.label}
                            </TagChip>
                          )}
                        </>
                      )}

                      {mode === 'ai' && !isTower && (
                        <span className="inline-flex items-center gap-1 font-semibold text-fg2">
                          <Bot className="h-3.5 w-3.5" aria-hidden />
                          {aiStoriesInWords(b)}
                        </span>
                      )}
                      {mode !== 'ai' && storyCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-fg2">
                          <Images className="h-3.5 w-3.5" aria-hidden />
                          {storyCount} {storyCount === 1 ? 'story' : 'stories'}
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
      )}
    </div>
  )
}
