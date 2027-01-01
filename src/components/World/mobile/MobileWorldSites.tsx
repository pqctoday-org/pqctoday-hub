// SPDX-License-Identifier: AGPL-3.0-only
// Phone Sites & Routes directory (Globe equivalent): lists real-world infrastructure layers from
// globeCrypto, standalone Hub record cards from globeRecordCards, all shown sites & routes from
// worldSourcesData with quote provenance, and a Country Presence switcher — honoring ?sites=,
// ?country=, ?vendor=, ?site=, ?near= and ?layer= without loading the 3.5 MB 3D Globe iframe on phones.
import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, Globe, MapPin, Route, Search, ShieldCheck } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Chip, Expander, RoleButton, SegmentedControl, TagChip } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { timelineData } from '@/data/timelineData'
import { vendorMap } from '@/data/vendorData'
import {
  evidenceState,
  shownWorldRoutes,
  shownWorldSites,
  worldSources,
  type WorldRoute,
  type WorldSite,
  type WorldSource,
} from '@/data/worldSourcesData'
import { ALL_BUILDINGS } from '../cityBuildings'
import {
  GLOBE_LAYER_LINKS,
  globeCrypto,
  globeLayersOf,
  type GlobeLayerCrypto,
  type GlobeUse,
} from '../globeCrypto'
import {
  layerLabel,
  matchesCountry,
  normalizeCountryToken,
  placeHubLinks,
  routeDetail,
  routeReaches,
  samePlaceRecords,
  siteDisplayName,
} from '../globePlaceNames'
import {
  sourceStatement,
  translationOf,
  withoutMapNotes,
  type QuoteTranslation,
} from '../globeMapNotes'
import { countryLine, globePlace, NO_AI_SCENE, type PlaceScene } from '../globePlaces'
import { CountryFlag } from '@/components/common/CountryFlag'
import { globeRecordCards } from '../globeRecordCards'
import { GLOBE_COUNTRIES } from '../worldCoverage'
import type { BreakMode } from '../worldCrypto'

interface MobileWorldSitesProps {
  mode: BreakMode
  sitesOf: string | null
  country: string | null
  vendor: string | null
  /** A place's id or a route's. */
  site: string | null
  /** The places of one numbered marker of the Globe: "0127.0128". */
  near?: string | null
  layer: string | null
  onSelectCountry?: (country: string | null) => void
  onClearSitesFilter: () => void
  onOpenBuilding: (buildingId: string) => void
  onOpenSite: (siteId: string) => void
}

function outcomeText(layer: GlobeLayerCrypto, mode: BreakMode): string | undefined {
  const o = layer[mode]
  if (!o) return mode === 'ai' ? NO_AI_SCENE : undefined
  return `${o.indicator}. ${o.impact}`
}

const SOURCES_BY_RECORD = (() => {
  const m = new Map<string, WorldSource[]>()
  for (const src of worldSources) {
    if (!src.url) continue
    const list = m.get(src.recordId) ?? []
    list.push(src)
    m.set(src.recordId, list)
  }
  return m
})()

/** A quote in another language, said to be so, with our English translation under it. */
function InEnglish({ translation }: { translation: QuoteTranslation }) {
  return (
    <span className="mt-0.5 block not-italic text-fg2">
      <span className="font-semibold">
        In English (our translation from {translation.language}):
      </span>{' '}
      {translation.english}
    </span>
  )
}

function RecordProvenance({ recordId, illustrative }: { recordId: string; illustrative: boolean }) {
  const state = evidenceState(recordId)
  const sources = SOURCES_BY_RECORD.get(recordId) ?? []
  return (
    <div className="space-y-1.5 pt-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {state === 'verified' ? (
          <Chip family="evidence" word="Verified" />
        ) : (
          <TagChip>Place confirmed</TagChip>
        )}
        {illustrative && <TagChip>Illustrative geometry</TagChip>}
      </div>
      {sources.length > 0 && (
        <Expander title={sources.length === 1 ? 'Source' : `Sources (${sources.length})`} compact>
          <ul className="mt-1 grid gap-1.5 text-xs">
            {sources.map((src) => {
              const translation = translationOf(src.quote)
              return (
                <li
                  key={src.sourceRowId}
                  className="rounded-lg border border-border bg-background p-2 text-fg2"
                >
                  {src.quoteFound && src.quote.trim() && (
                    <p className="italic text-foreground">
                      <span lang={translation?.lang}>&ldquo;{src.quote}&rdquo;</span>
                      {translation && <InEnglish translation={translation} />}
                    </p>
                  )}
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
                  >
                    {src.title || 'Source document'}
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden />
                  </a>
                </li>
              )
            })}
          </ul>
        </Expander>
      )}
    </div>
  )
}

/** One service recorded for a kind of place, with its record and lesson. */
function PlaceUses({ uses }: { uses: GlobeUse[] }) {
  return (
    <ul className="grid gap-1.5">
      {uses.map((u) => (
        <li key={u.id} className="rounded-lg border border-border bg-background p-2 text-fg2">
          <Link to={u.href} className="font-semibold text-primary hover:underline">
            {u.label}
          </Link>
          <span className="block">
            {[
              u.today.length && `Today: ${u.today.join(', ')}`,
              u.fix.length && `Post-quantum replacement: ${u.fix.join(', ')}`,
              u.status,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          {u.learn && (
            <Link to={u.learn.href} className="font-medium text-primary hover:underline">
              Lesson: {u.learn.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}

/** What the chosen mode shows at a place: the scene, who gains, how exposed it is, the sources. */
function SceneBlock({ scene }: { scene: PlaceScene }) {
  if (!scene.text && !scene.exposure) return null
  return (
    <div className="space-y-1 rounded-lg border border-border bg-background p-2" data-place-scene>
      <p className="font-semibold text-foreground">{scene.title}</p>
      {scene.illustrative && (
        <p className="text-fg2">Illustrative scenario, not a report about this place:</p>
      )}
      {scene.text && <p className="text-foreground">{scene.text}</p>}
      {scene.gain && <p className="text-foreground">Who gains: {scene.gain}</p>}
      {scene.exposure && <p className="text-foreground">{scene.exposure}</p>}
      {scene.sources && scene.sources.length > 0 && (
        <p className="text-fg2">
          {scene.sources.length === 1 ? 'Source: ' : 'Sources: '}
          {scene.sources.map((src, i) => (
            <Fragment key={src.href}>
              {i > 0 && '; '}
              <a
                href={src.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                {src.label}
              </a>
            </Fragment>
          ))}
        </p>
      )}
    </div>
  )
}

/** What the Hub's records say about one place or route: the same facts, in the same order, as the
 *  Globe's card. In the quantum and AI views the scene comes first. */
function PlaceRecord({ recordId, mode }: { recordId: string; mode: BreakMode }) {
  const place = globePlace(recordId)
  if (!place) return null
  // eslint-disable-next-line security/detect-object-injection -- mode is one of three fixed words
  const scene = place.scenes[mode]
  const normal = mode === 'normal'
  return (
    <div className="space-y-1.5 text-xs">
      <h3 className="type-eyebrow">{scene.heading}</h3>
      {!normal && (
        <>
          <p className="text-foreground">{place.what}</p>
          <SceneBlock scene={scene} />
        </>
      )}
      <p className="text-foreground">
        {normal ? place.why : place.why.replace(`${place.what} `, '')}
      </p>
      {normal && <SceneBlock scene={scene} />}
      <Expander
        title={
          place.uses.length || place.elsewhere
            ? 'Services, threats and deadlines'
            : 'Threats and deadlines'
        }
        compact
      >
        <div className="mt-1 space-y-2 text-xs">
          <p className="text-fg2">{place.general}</p>
          {place.uses.length > 0 && <PlaceUses uses={place.uses} />}
          {place.total > place.uses.length && (
            <p className="text-fg2">
              {place.total - place.uses.length} more{' '}
              {place.total - place.uses.length === 1 ? 'service' : 'services'} in the City.
            </p>
          )}
          {place.elsewhere && (
            <>
              <p className="font-semibold text-foreground">{place.elsewhere.label}</p>
              <PlaceUses uses={place.elsewhere.uses} />
            </>
          )}
          {place.deadline && (
            <div className="space-y-1 text-fg2">
              <p>
                <span className="font-semibold text-foreground">
                  Next post-quantum deadline on record here:
                </span>{' '}
                <Link to={place.deadline.href} className="text-primary hover:underline">
                  {place.deadline.text}
                </Link>
              </p>
              {place.deadline.note && <p>{place.deadline.note}</p>}
            </div>
          )}
          {place.threats.length > 0 ? (
            <>
              <p className="font-semibold text-foreground">
                Recorded threats that fit this kind of place ({place.threatsTotal})
              </p>
              <ul className="grid gap-1">
                {place.threats.map((t) => (
                  <li key={t.id}>
                    <Link to={t.href} className="text-primary hover:underline">
                      {t.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-fg2">
              The Hub&apos;s Threats page has no record that fits this kind of place here.
            </p>
          )}
          {place.threatsHref && (
            <Link to={place.threatsHref} className="font-medium text-primary hover:underline">
              All threats recorded for this industry
            </Link>
          )}
        </div>
      </Expander>
    </div>
  )
}

interface ItemProps {
  mode: BreakMode
  onOpenBuilding: (buildingId: string) => void
}

/** What the record says about the place, or what its source says: never a note of our own. */
function RecordLine({
  recordId,
  detail,
  claim,
}: {
  recordId: string
  detail: string
  claim: string
}) {
  const { says, quote, translation } = sourceStatement(recordId, claim)
  if (withoutMapNotes(detail) || says)
    return <p className="text-xs text-foreground">{withoutMapNotes(detail) || says}</p>
  return quote ? (
    <p className="text-xs text-foreground">
      <span className="font-semibold">What the source says:</span>{' '}
      <span lang={translation?.lang}>&ldquo;{quote}&rdquo;</span>
      {translation && <InEnglish translation={translation} />}
    </p>
  ) : null
}

/** One place in the list. */
function SiteItem({
  site: s,
  mode,
  onOpenBuilding,
  onOpenSite,
}: ItemProps & { site: WorldSite; onOpenSite: (siteId: string) => void }) {
  const others = samePlaceRecords(s).filter((o) => o !== s)
  // In the quantum and AI views the scene comes before the record's own line.
  const claim = <RecordLine recordId={s.siteId} detail={s.detail} claim={s.claim} />
  const link = GLOBE_LAYER_LINKS[s.layer]
  const building = link ? ALL_BUILDINGS.find((b) => b.id === link.building) : undefined
  return (
    <li className="min-w-0 space-y-1.5 rounded-2xl border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="type-block-title text-foreground">{siteDisplayName(s)}</h2>
          <p className="flex items-center gap-1 text-xs text-fg2">
            <MapPin className="h-3 w-3 shrink-0" aria-hidden />
            {s.place}
          </p>
        </div>
        <TagChip>{layerLabel(s.layer)}</TagChip>
      </div>

      {mode === 'normal' && claim}

      <PlaceRecord recordId={s.siteId} mode={mode} />
      {mode !== 'normal' && claim}

      {others.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" data-also-listed>
          <span className="font-semibold text-foreground">Also on the Globe as</span>
          {others.map((o) => (
            <Button
              key={o.siteId}
              type="button"
              variant="link"
              className="h-auto p-0 text-xs font-bold"
              onClick={() => onOpenSite(o.siteId)}
            >
              {layerLabel(o.layer)}
            </Button>
          ))}
        </div>
      )}

      <RecordProvenance recordId={s.siteId} illustrative={s.illustrative} />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {building && (
          <Button
            type="button"
            variant="link"
            className="h-auto gap-1 p-0 text-xs font-bold"
            onClick={() => onOpenBuilding(building.id)}
          >
            Open {building.name} in City
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Button>
        )}
        {placeHubLinks(s).map((l) => (
          <Link
            key={l.href}
            to={l.href}
            className="text-xs font-semibold text-primary hover:underline"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </li>
  )
}

/** One route in the list. */
function RouteItem({ route: r, mode, onOpenBuilding }: ItemProps & { route: WorldRoute }) {
  const link = GLOBE_LAYER_LINKS[r.layer]
  const building = link ? ALL_BUILDINGS.find((b) => b.id === link.building) : undefined
  return (
    <li className="min-w-0 space-y-1.5 rounded-2xl border border-border bg-card p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="type-block-title text-foreground">{r.name}</h2>
          <p className="flex items-center gap-1 text-xs text-fg2">
            <Route className="h-3 w-3 shrink-0" aria-hidden />
            {layerLabel(r.layer)}
          </p>
        </div>
        <TagChip>Corridor</TagChip>
      </div>
      <RecordLine recordId={r.routeId} detail={routeDetail(r)} claim={r.claim} />
      <PlaceRecord recordId={r.routeId} mode={mode} />
      <RecordProvenance recordId={r.routeId} illustrative={r.illustrative} />
      {building && (
        <div className="pt-1">
          <Button
            type="button"
            variant="link"
            className="h-auto gap-1 p-0 text-xs font-bold"
            onClick={() => onOpenBuilding(building.id)}
          >
            Open {building.name} in City
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Button>
        </div>
      )}
    </li>
  )
}

const PAGE_SIZE = 40
/** Matching routes shown under a search's sites; the rest are one tap away. */
const ROUTES_WITH_SITES = 5

type SitesSubView = 'layers' | 'sites' | 'routes'

export function MobileWorldSites({
  mode,
  sitesOf,
  country,
  vendor,
  site,
  near = null,
  layer,
  onSelectCountry,
  onClearSitesFilter,
  onOpenBuilding,
  onOpenSite,
}: MobileWorldSitesProps) {
  const layers = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  const records = useMemo(() => globeRecordCards(), [])

  const linkedRoute = site
    ? shownWorldRoutes.find((r) => r.routeId === site || r.legacyId === site)
    : undefined
  const nearIds = useMemo(
    () => (near ? new Set(near.split('.').map((n) => `WS-${n}`)) : null),
    [near]
  )
  const hasSiteLevelFilter = Boolean(country || vendor || site || near)
  const filterKey = `${country ?? ''}|${vendor ?? ''}|${site ?? ''}|${near ?? ''}`
  const [viewChoice, setViewChoice] = useState<{ key: string; view: SitesSubView } | null>(null)
  const subView: SitesSubView =
    viewChoice && viewChoice.key === filterKey
      ? viewChoice.view
      : hasSiteLevelFilter
        ? linkedRoute
          ? 'routes'
          : 'sites'
        : 'layers'
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const allowedLayerKeys = useMemo(() => {
    if (layer) return new Set([layer])
    if (sitesOf) return new Set(globeLayersOf(sitesOf))
    return null
  }, [layer, sitesOf])

  const layerEntries = useMemo(() => {
    const all = Object.entries(layers)
    return allowedLayerKeys ? all.filter(([k]) => allowedLayerKeys.has(k)) : all
  }, [layers, allowedLayerKeys])

  const recordEntries = useMemo(() => {
    const all = Object.entries(records)
    return allowedLayerKeys ? all.filter(([k]) => allowedLayerKeys.has(k)) : all
  }, [records, allowedLayerKeys])

  const filteredSites = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matching = shownWorldSites.filter((s) => {
      if (allowedLayerKeys && !allowedLayerKeys.has(s.layer)) return false
      if (site && s.siteId !== site && s.legacyId !== site) return false
      if (nearIds && !nearIds.has(s.siteId)) return false
      if (vendor && s.vendorId !== vendor) return false
      if (country && !matchesCountry(s, country)) return false
      if (q) {
        const hay =
          `${siteDisplayName(s)} ${s.place} ${layerLabel(s.layer)} ${withoutMapNotes(s.claim)}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    // One organization at one place is one entry, whatever kinds of site it is.
    const seen = new Set<WorldSite[]>()
    return matching.filter((s) => {
      const group = samePlaceRecords(s)
      if (seen.has(group)) return false
      seen.add(group)
      return true
    })
  }, [allowedLayerKeys, site, nearIds, vendor, country, query])

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return shownWorldRoutes.filter((r: WorldRoute) => {
      if (allowedLayerKeys && !allowedLayerKeys.has(r.layer)) return false
      if (site && r.routeId !== site && r.legacyId !== site) return false
      // A link to a company or to a numbered marker names places, never a route.
      if (vendor || nearIds) return false
      if (country && !routeReaches(r.routeId, country)) return false
      if (q) {
        const hay =
          `${r.name} ${routeDetail(r)} ${layerLabel(r.layer)} ${withoutMapNotes(r.claim)}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [allowedLayerKeys, site, nearIds, vendor, country, query])

  const canonicalCountry = country ? (normalizeCountryToken(country) ?? country) : null
  const filterBuildingName = sitesOf ? ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name : undefined
  const vendorRecord = vendor ? vendorMap.get(vendor) : undefined
  const knownCountry = !canonicalCountry || GLOBE_COUNTRIES.has(canonicalCountry)
  const siteRecord = site
    ? shownWorldSites.find((s) => s.siteId === site || s.legacyId === site)
    : undefined
  const bannerFlag =
    canonicalCountry && !siteRecord
      ? timelineData.find((c) => c.countryName === canonicalCountry)?.flagCode
      : undefined
  const activeBanner =
    filterBuildingName || canonicalCountry || vendor || site || near || layer
      ? {
          text: filterBuildingName
            ? `Showing sites like ${filterBuildingName}.`
            : site
              ? siteRecord
                ? `Showing ${siteDisplayName(siteRecord)}, ${siteRecord.place}.`
                : linkedRoute
                  ? `Showing ${linkedRoute.name}.`
                  : 'This link names a place that is not on the Globe.'
              : near
                ? filteredSites.length
                  ? `Showing ${filteredSites.length} places that share one marker on the Globe.`
                  : 'This link names a place that is not on the Globe.'
                : vendor
                  ? `Showing sites for ${vendorRecord?.vendorDisplayName || vendorRecord?.vendorName || vendor}.`
                  : !knownCountry
                    ? 'This link names a country that is not on the Globe.'
                    : canonicalCountry
                      ? `Showing sites in ${canonicalCountry} (${filteredSites.length}).`
                      : `Showing layer: ${layerLabel(layer!)}.`,
        }
      : null

  const alsoRoutes = query.trim() !== '' && filteredRoutes.length > 0

  const countryItems = useMemo(
    () => [...GLOBE_COUNTRIES].sort((a, b) => a.localeCompare(b)).map((c) => ({ id: c, label: c })),
    []
  )

  return (
    <div className="space-y-3 p-3 pb-24" data-mobile-world-sites>
      {activeBanner && (
        <div
          className="space-y-2 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-foreground"
          data-testid="mobile-world-sites-filter-banner"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              {bannerFlag && (
                <CountryFlag code={bannerFlag} alt="" width={24} className="mr-2 align-middle" />
              )}
              {activeBanner.text}
            </span>
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-xs font-bold"
              onClick={onClearSitesFilter}
            >
              Show everything
            </Button>
          </div>
          {canonicalCountry && knownCountry && !siteRecord && (
            <p>{countryLine(canonicalCountry)}</p>
          )}
          {canonicalCountry && knownCountry && (
            <div className="flex flex-wrap gap-3 text-xs">
              <Link
                to={`/timeline?country=${encodeURIComponent(canonicalCountry)}`}
                className="font-semibold text-primary hover:underline"
              >
                Timeline
              </Link>
              <Link
                to={`/compliance?country=${encodeURIComponent(canonicalCountry)}`}
                className="font-semibold text-primary hover:underline"
              >
                Compliance
              </Link>
              <Link
                to={`/leaders?country=${encodeURIComponent(canonicalCountry)}`}
                className="font-semibold text-primary hover:underline"
              >
                Community
              </Link>
            </div>
          )}
          {vendor && (
            <div>
              <Link
                to={`/migrate?vendor=${encodeURIComponent(vendor)}`}
                className="font-semibold text-primary hover:underline"
              >
                Open vendor in Migrate
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="Sites view mode"
          look="tool"
          value={subView}
          onChange={(v) => {
            setViewChoice({ key: filterKey, view: v as SitesSubView })
            setVisibleCount(PAGE_SIZE)
          }}
          options={[
            { value: 'layers', label: `Layers (${layerEntries.length + recordEntries.length})` },
            { value: 'sites', label: `Sites (${filteredSites.length})` },
            { value: 'routes', label: `Routes (${filteredRoutes.length})` },
          ]}
        />
        {onSelectCountry && (
          <FilterDropdown
            className="min-w-[10.5rem]"
            noContainer
            ariaLabel="Inspect country presence"
            defaultLabel="All countries"
            searchable
            selectedId={canonicalCountry ?? 'All'}
            onSelect={(id) => onSelectCountry(id === 'All' ? null : id)}
            items={countryItems}
          />
        )}
      </div>

      <p className="text-xs text-fg2">
        Everyone sees the same places and cards here, whatever role, region or industry is chosen.
      </p>

      {(subView === 'sites' || subView === 'routes') && (
        <label className="relative block">
          <span className="sr-only">Search real-world sites and routes</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg2"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
            placeholder={
              subView === 'routes'
                ? 'Search routes: cables, pipelines, railways…'
                : 'Search sites and routes…'
            }
            className="type-field min-h-touch w-full rounded-xl border border-border bg-card pl-9 pr-3 text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
      )}

      {subView === 'sites' && (
        <div className="space-y-2.5">
          {filteredSites.length === 0 ? (
            <p
              className="rounded-xl border border-border bg-card p-3 text-xs text-fg2"
              role="status"
            >
              {alsoRoutes
                ? 'No site matches, but the routes do:'
                : 'No site or route on the Globe matches.'}
            </p>
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-2.5" data-testid="mobile-world-individual-sites">
                {filteredSites.slice(0, visibleCount).map((s) => (
                  <SiteItem
                    key={s.siteId}
                    site={s}
                    mode={mode}
                    onOpenBuilding={onOpenBuilding}
                    onOpenSite={onOpenSite}
                  />
                ))}
              </ul>

              {visibleCount < filteredSites.length && (
                <div className="flex justify-center pt-1">
                  <RoleButton
                    type="button"
                    emphasis="quiet"
                    dense
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Show more ({filteredSites.length - visibleCount} remaining)
                  </RoleButton>
                </div>
              )}
            </>
          )}
          {alsoRoutes && (
            <section className="space-y-2.5" aria-label="Matching routes">
              <h2 className="type-eyebrow pt-2">Routes that match ({filteredRoutes.length})</h2>
              <ul className="grid grid-cols-1 gap-2.5">
                {filteredRoutes.slice(0, ROUTES_WITH_SITES).map((r) => (
                  <RouteItem
                    key={r.routeId}
                    route={r}
                    mode={mode}
                    onOpenBuilding={onOpenBuilding}
                  />
                ))}
              </ul>
              {filteredRoutes.length > ROUTES_WITH_SITES && (
                <RoleButton
                  type="button"
                  emphasis="quiet"
                  dense
                  onClick={() => setViewChoice({ key: filterKey, view: 'routes' })}
                >
                  Show all {filteredRoutes.length} matching routes
                </RoleButton>
              )}
            </section>
          )}
        </div>
      )}

      {subView === 'routes' && (
        <div className="space-y-2.5">
          {filteredRoutes.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-3 text-xs text-fg2">
              No route on the Globe matches.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-2.5" data-testid="mobile-world-individual-routes">
              {filteredRoutes.map((r) => (
                <RouteItem key={r.routeId} route={r} mode={mode} onOpenBuilding={onOpenBuilding} />
              ))}
            </ul>
          )}
        </div>
      )}

      {subView === 'layers' && (
        <>
          <p className="text-xs text-fg2">
            Real-world infrastructure site layers linked to the Hub&apos;s cryptography and threat
            records. Open any site&apos;s City building to inspect its rooms and use cases.
          </p>

          <ul className="grid grid-cols-1 gap-2.5">
            {layerEntries.map(([key, layerData]) => {
              const outcome = outcomeText(layerData, mode)
              return (
                <li
                  key={key}
                  className="min-w-0 space-y-2 rounded-2xl border border-border bg-card p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="type-block-title text-foreground">{layerLabel(key)}</h2>
                      <p className="text-xs text-fg2">{layerData.building.name}</p>
                    </div>
                    {mode === 'quantum' && layerData.exposed > 0 ? (
                      <span className="type-small inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-chip-critical-border bg-chip-critical-bg px-2 py-0.5 font-bold text-chip-critical-fg">
                        {layerData.exposed} of {layerData.total} exposed
                      </span>
                    ) : (
                      // Green with a tick only where every service has changed.
                      <span
                        className={`type-small inline-flex max-w-[45%] shrink-0 items-center gap-1 rounded-[4px] border px-2 py-0.5 font-bold ${
                          layerData.migrated === layerData.total
                            ? 'border-chip-ok-border bg-chip-ok-bg text-chip-ok-fg'
                            : 'border-border bg-muted text-fg2'
                        }`}
                      >
                        {layerData.migrated === layerData.total && (
                          <ShieldCheck className="h-3 w-3" aria-hidden />
                        )}
                        {layerData.migrated} of {layerData.total} post-quantum
                      </span>
                    )}
                  </div>

                  {outcome && <p className="text-xs text-foreground">{outcome}</p>}

                  {layerData.note && (
                    <p className="rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-fg2">
                      {layerData.note}
                    </p>
                  )}

                  {layerData.uses.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {layerData.uses.slice(0, 3).map((u) => (
                        <TagChip key={u.id}>{u.label}</TagChip>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto gap-1 p-0 text-xs font-bold"
                      onClick={() => onOpenBuilding(layerData.building.id)}
                    >
                      Open {layerData.building.name} in City
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                    {layerData.threatsHref && layerData.threatsTotal > 0 && (
                      <Link
                        to={layerData.threatsHref}
                        className="text-xs font-semibold text-fg2 hover:text-primary hover:underline"
                      >
                        {layerData.threatsTotal} threat record
                        {layerData.threatsTotal === 1 ? '' : 's'}
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}

            {recordEntries.map(([key, card]) => {
              const label = layerLabel(key)
              const fullTitle = card.title.toLowerCase().includes(label.toLowerCase())
                ? card.title
                : `${label}: ${card.title}`
              return (
                <li
                  key={key}
                  className="min-w-0 space-y-2 rounded-2xl border border-border bg-card p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="type-block-title text-foreground">{fullTitle}</h2>
                    <TagChip>Hub record</TagChip>
                  </div>
                  {mode === 'ai' && <p className="text-xs text-foreground">{card.noAi}</p>}
                  {card.lead.map((line) => (
                    <p key={line} className="text-xs text-fg2">
                      {line}
                    </p>
                  ))}
                  {card.items && card.items.length > 0 && (
                    <div className="space-y-1.5">
                      <ul className="grid gap-1 rounded-xl border border-border bg-background p-2 text-xs">
                        {card.items.slice(0, 4).map((item) => (
                          <li key={item.label}>
                            <span className="font-semibold text-foreground">{item.label}</span>
                            {item.detail && <span className="text-fg2"> — {item.detail}</span>}
                          </li>
                        ))}
                      </ul>
                      {card.items.length > 4 && (
                        <Expander title={`Show all ${card.items.length} listed records`} compact>
                          <ul className="mt-1 grid gap-1 rounded-xl border border-border bg-background p-2 text-xs">
                            {card.items.slice(4).map((item) => (
                              <li key={item.label}>
                                <span className="font-semibold text-foreground">{item.label}</span>
                                {item.detail && <span className="text-fg2"> — {item.detail}</span>}
                              </li>
                            ))}
                          </ul>
                        </Expander>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {card.building && (
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto gap-1 p-0 text-xs font-bold"
                        onClick={() => onOpenBuilding(card.building!.id)}
                      >
                        Open {card.building.name} in City
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </Button>
                    )}
                    {card.links?.map((l) => (
                      <Link
                        key={l.href}
                        to={l.href}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <p className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border px-3 py-2 text-center text-xs text-fg2">
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Interactive 3D Globe is available on tablets, unfolded foldables, and computers.
      </p>
    </div>
  )
}
