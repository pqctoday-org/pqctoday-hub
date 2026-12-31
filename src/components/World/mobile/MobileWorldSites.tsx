// SPDX-License-Identifier: AGPL-3.0-only
// Phone Sites & Routes directory (Globe equivalent): lists real-world infrastructure layers from
// globeCrypto, standalone Hub record cards from globeRecordCards, all shown sites & routes from
// worldSourcesData with quote provenance, and a Country Presence switcher — honoring ?sites=,
// ?country=, ?vendor=, ?site=, and ?layer= without loading the 3.5 MB 3D Globe iframe on phones.
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, Globe, MapPin, Route, Search, ShieldCheck } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Chip, Expander, RoleButton, SegmentedControl, TagChip } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { vendorMap } from '@/data/vendorData'
import {
  evidenceState,
  shownWorldRoutes,
  shownWorldSites,
  worldLayers,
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
} from '../globeCrypto'
import { globeRecordCards } from '../globeRecordCards'
import { GLOBE_COUNTRIES, globeCountryName } from '../worldCoverage'
import type { BreakMode } from '../worldCrypto'

interface MobileWorldSitesProps {
  mode: BreakMode
  sitesOf: string | null
  country: string | null
  vendor: string | null
  site: string | null
  layer: string | null
  onSelectCountry?: (country: string | null) => void
  onClearSitesFilter: () => void
  onOpenBuilding: (buildingId: string) => void
}

const LAYER_LABEL = new Map(worldLayers.map((l) => [l.layerId, l.label]))

/** Canonical label from world_layers, with an acronym-aware fallback for any unmapped slug. */
function layerLabel(key: string): string {
  const fromCsv = LAYER_LABEL.get(key)
  if (fromCsv) return fromCsv
  return key
    .split('-')
    .map((word) => {
      if (
        word === 'ai' ||
        word === 'hsm' ||
        word === 'tpm' ||
        word === 'emv' ||
        word === 'dns' ||
        word === 'hq'
      )
        return word.toUpperCase()
      if (word === 'llms') return 'LLMs'
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

function outcomeText(layer: GlobeLayerCrypto, mode: BreakMode): string | undefined {
  const o = layer[mode]
  if (!o) return undefined
  return `${o.indicator}. ${o.impact}`
}

/** ISO-3 → canonical country name for sites whose country column carries an ISO-3 code. */
const ISO3_TO_COUNTRY: Record<string, string> = {
  ARE: 'United Arab Emirates',
  ARG: 'Argentina',
  AUS: 'Australia',
  AUT: 'Austria',
  BEL: 'Belgium',
  BGR: 'Bulgaria',
  BHR: 'Bahrain',
  BRA: 'Brazil',
  CAN: 'Canada',
  CHE: 'Switzerland',
  CHL: 'Chile',
  CHN: 'China',
  COL: 'Colombia',
  CRI: 'Costa Rica',
  CYP: 'Cyprus',
  CZE: 'Czech Republic',
  DEU: 'Germany',
  DNK: 'Denmark',
  DOM: 'Dominican Republic',
  EGY: 'Egypt',
  ESP: 'Spain',
  EST: 'Estonia',
  ETH: 'Ethiopia',
  FIN: 'Finland',
  FRA: 'France',
  GBR: 'United Kingdom',
  GHA: 'Ghana',
  GRC: 'Greece',
  HKG: 'Hong Kong',
  HRV: 'Croatia',
  HUN: 'Hungary',
  IDN: 'Indonesia',
  IND: 'India',
  IRL: 'Ireland',
  ISL: 'Iceland',
  ISR: 'Israel',
  ITA: 'Italy',
  JOR: 'Jordan',
  JPN: 'Japan',
  KAZ: 'Kazakhstan',
  KEN: 'Kenya',
  KOR: 'South Korea',
  LTU: 'Lithuania',
  LUX: 'Luxembourg',
  LVA: 'Latvia',
  MEX: 'Mexico',
  MLT: 'Malta',
  MYS: 'Malaysia',
  NGA: 'Nigeria',
  NLD: 'Netherlands',
  NOR: 'Norway',
  NZL: 'New Zealand',
  OMN: 'Oman',
  PAK: 'Pakistan',
  PER: 'Peru',
  PHL: 'Philippines',
  POL: 'Poland',
  PRT: 'Portugal',
  QAT: 'Qatar',
  ROU: 'Romania',
  RUS: 'Russia',
  SAU: 'Saudi Arabia',
  SGP: 'Singapore',
  SVK: 'Slovakia',
  SVN: 'Slovenia',
  SWE: 'Sweden',
  THA: 'Thailand',
  TUN: 'Tunisia',
  TUR: 'Turkey',
  TWN: 'Taiwan',
  UKR: 'Ukraine',
  URY: 'Uruguay',
  USA: 'United States',
  VNM: 'Vietnam',
  ZAF: 'South Africa',
}

const KNOWN_COUNTRY_LOWER = new Map<string, string>([
  ...Object.values(ISO3_TO_COUNTRY).map((c): [string, string] => [c.toLowerCase(), c]),
  ...[...GLOBE_COUNTRIES].map((c): [string, string] => [c.toLowerCase(), c]),
  ['usa', 'United States'],
  ['u.s.', 'United States'],
  ['u.s.a.', 'United States'],
  ['united states of america', 'United States'],
  ['uk', 'United Kingdom'],
  ['great britain', 'United Kingdom'],
  ['england', 'United Kingdom'],
  ['scotland', 'United Kingdom'],
  ['uae', 'United Arab Emirates'],
  ['türkiye', 'Turkey'],
  ['czechia', 'Czech Republic'],
  ['republic of korea', 'South Korea'],
])

const SOURCES_BY_RECORD = (() => {
  const m = new Map<string, WorldSource[]>()
  for (const src of worldSources) {
    if (!src.quoteFound || !src.quote.trim()) continue
    const list = m.get(src.recordId) ?? []
    list.push(src)
    m.set(src.recordId, list)
  }
  return m
})()

function normalizeCountryToken(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const clean = raw.trim()
  if (!clean) return undefined
  const upper = clean.toUpperCase()
  if (ISO3_TO_COUNTRY[upper]) return ISO3_TO_COUNTRY[upper]
  return globeCountryName(clean) ?? KNOWN_COUNTRY_LOWER.get(clean.toLowerCase())
}

function siteDisplayName(s: WorldSite): string {
  if (s.vendorId) {
    const v = vendorMap.get(s.vendorId)
    if (v) return v.vendorDisplayName || v.vendorName
  }
  return s.operator || s.vendorId || s.siteId
}

/**
 * Derive a site's physical country FIRST (from ISO-3 `s.country` or trailing `s.place` country),
 * falling back to `vendor.hqCountry` ONLY for headquarters pins (`migrate-hq`) or when no physical
 * country is present — preventing a French vendor's Austin HSM site from matching "France".
 */
export function sitePhysicalCountry(s: WorldSite): string | undefined {
  if (s.country) {
    const fromIso = normalizeCountryToken(s.country)
    if (fromIso) return fromIso
  }
  if (s.place) {
    const parts = s.place
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
    for (let i = parts.length - 1; i >= Math.max(0, parts.length - 2); i--) {
      const hit = normalizeCountryToken(parts[i])
      if (hit) return hit
    }
  }
  if (s.vendorId && (s.layer === 'migrate-hq' || (!s.country && !s.place))) {
    const hq = vendorMap.get(s.vendorId)?.hqCountry
    if (hq) return normalizeCountryToken(hq) ?? hq.trim()
  }
  return undefined
}

/** Whole-country match (never raw substring `.includes`, so "Niger" never matches "Nigeria"). */
export function matchesCountry(s: WorldSite, query: string): boolean {
  const trimmed = query.trim()
  if (!trimmed) return true
  const target = (normalizeCountryToken(trimmed) ?? trimmed).toLowerCase()
  if (s.country && s.country.trim().toLowerCase() === trimmed.toLowerCase()) return true
  const physical = sitePhysicalCountry(s)
  if (physical && physical.toLowerCase() === target) return true
  const segments = s.place
    .split(/[,;/]/)
    .map((seg) => (normalizeCountryToken(seg) ?? seg.trim()).toLowerCase())
    .filter(Boolean)
  return segments.includes(target)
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
        <Expander
          title={`Verified source ${sources.length === 1 ? 'quote' : `quotes (${sources.length})`}`}
          compact
        >
          <ul className="mt-1 grid gap-1.5 text-xs">
            {sources.map((src) => (
              <li
                key={src.sourceRowId}
                className="rounded-lg border border-border bg-background p-2 text-fg2"
              >
                <p className="italic text-foreground">&ldquo;{src.quote}&rdquo;</p>
                {src.url && (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
                  >
                    Primary source ({src.supports || src.role})
                    <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Expander>
      )}
    </div>
  )
}

const PAGE_SIZE = 40

type SitesSubView = 'layers' | 'sites' | 'routes'

export function MobileWorldSites({
  mode,
  sitesOf,
  country,
  vendor,
  site,
  layer,
  onSelectCountry,
  onClearSitesFilter,
  onOpenBuilding,
}: MobileWorldSitesProps) {
  const layers = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  const records = useMemo(() => globeRecordCards(), [])

  const hasSiteLevelFilter = Boolean(country || vendor || site)
  const filterKey = `${country ?? ''}|${vendor ?? ''}|${site ?? ''}`
  const [viewChoice, setViewChoice] = useState<{ key: string; view: SitesSubView } | null>(null)
  const subView: SitesSubView =
    viewChoice && viewChoice.key === filterKey
      ? viewChoice.view
      : hasSiteLevelFilter
        ? 'sites'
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
    return shownWorldSites.filter((s) => {
      if (allowedLayerKeys && !allowedLayerKeys.has(s.layer)) return false
      if (site && s.siteId !== site && s.legacyId !== site) return false
      if (vendor && s.vendorId !== vendor) return false
      if (country && !matchesCountry(s, country)) return false
      if (q) {
        const hay =
          `${siteDisplayName(s)} ${s.place} ${layerLabel(s.layer)} ${s.claim}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [allowedLayerKeys, site, vendor, country, query])

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase()
    return shownWorldRoutes.filter((r: WorldRoute) => {
      if (allowedLayerKeys && !allowedLayerKeys.has(r.layer)) return false
      if (country) {
        const target = (normalizeCountryToken(country) ?? country).toLowerCase()
        const hay = `${r.name} ${r.claim}`.toLowerCase()
        if (!hay.includes(target)) return false
      }
      if (q) {
        const hay = `${r.name} ${layerLabel(r.layer)} ${r.claim}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [allowedLayerKeys, country, query])

  const canonicalCountry = country ? (normalizeCountryToken(country) ?? country) : null
  const filterBuildingName = sitesOf ? ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name : undefined
  const vendorRecord = vendor ? vendorMap.get(vendor) : undefined
  const activeBanner =
    filterBuildingName || canonicalCountry || vendor || site || layer
      ? {
          text: filterBuildingName
            ? `Showing sites like ${filterBuildingName}.`
            : site
              ? `Showing site ${site}.`
              : vendor
                ? `Showing sites for ${vendorRecord?.vendorDisplayName || vendorRecord?.vendorName || vendor}.`
                : canonicalCountry
                  ? `Showing sites in ${canonicalCountry} (${filteredSites.length}).`
                  : `Showing layer: ${layerLabel(layer!)}.`,
        }
      : null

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
            <span className="font-semibold">{activeBanner.text}</span>
            <Button
              type="button"
              variant="link"
              className="h-auto p-0 text-xs font-bold"
              onClick={onClearSitesFilter}
            >
              Show everything
            </Button>
          </div>
          {canonicalCountry && (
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
                Leaders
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
                ? 'Search submarine cables & shipping routes…'
                : 'Search sites, places, layers…'
            }
            className="type-field min-h-touch w-full rounded-xl border border-border bg-card pl-9 pr-3 text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-ring"
          />
        </label>
      )}

      {subView === 'sites' && (
        <div className="space-y-2.5">
          {filteredSites.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-3 text-xs text-fg2">
              No verified sites match this filter.
            </p>
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-2.5" data-testid="mobile-world-individual-sites">
                {filteredSites.slice(0, visibleCount).map((s) => {
                  const link = GLOBE_LAYER_LINKS[s.layer]
                  const building = link
                    ? ALL_BUILDINGS.find((b) => b.id === link.building)
                    : undefined
                  return (
                    <li
                      key={s.siteId}
                      className="min-w-0 space-y-1.5 rounded-2xl border border-border bg-card p-3"
                    >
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

                      {s.claim && <p className="text-xs text-foreground">{s.claim}</p>}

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
                        {s.vendorId && (
                          <Link
                            to={`/migrate?vendor=${encodeURIComponent(s.vendorId)}`}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            Migrate vendor
                          </Link>
                        )}
                      </div>
                    </li>
                  )
                })}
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
        </div>
      )}

      {subView === 'routes' && (
        <div className="space-y-2.5">
          {filteredRoutes.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-3 text-xs text-fg2">
              No verified routes match this filter.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-2.5" data-testid="mobile-world-individual-routes">
              {filteredRoutes.map((r) => {
                const link = GLOBE_LAYER_LINKS[r.layer]
                const building = link
                  ? ALL_BUILDINGS.find((b) => b.id === link.building)
                  : undefined
                return (
                  <li
                    key={r.routeId}
                    className="min-w-0 space-y-1.5 rounded-2xl border border-border bg-card p-3"
                  >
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
                    {r.claim && <p className="text-xs text-foreground">{r.claim}</p>}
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
              })}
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
