// SPDX-License-Identifier: AGPL-3.0-only
// Phone Sites directory (Globe equivalent): lists real-world infrastructure layers from
// globeCrypto, standalone Hub record cards from globeRecordCards, and the 633 individual shown
// sites from worldSourcesData — honoring ?sites=, ?country=, ?vendor=, ?site=, and ?layer=
// without loading the 3.5 MB 3D Globe iframe on phones.
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Globe, MapPin, Search, ShieldCheck } from 'lucide-react'
import { RoleButton, SegmentedControl, TagChip } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { vendorMap } from '@/data/vendorData'
import { shownWorldSites, worldLayers, type WorldSite } from '@/data/worldSourcesData'
import { ALL_BUILDINGS } from '../cityBuildings'
import {
  GLOBE_LAYER_LINKS,
  globeCrypto,
  globeLayersOf,
  type GlobeLayerCrypto,
} from '../globeCrypto'
import { globeRecordCards } from '../globeRecordCards'
import type { BreakMode } from '../worldCrypto'

interface MobileWorldSitesProps {
  mode: BreakMode
  sitesOf: string | null
  country: string | null
  vendor: string | null
  site: string | null
  layer: string | null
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
  BRA: 'Brazil',
  CAN: 'Canada',
  CHE: 'Switzerland',
  CHL: 'Chile',
  CHN: 'China',
  COL: 'Colombia',
  CZE: 'Czech Republic',
  DEU: 'Germany',
  DNK: 'Denmark',
  EGY: 'Egypt',
  ESP: 'Spain',
  EST: 'Estonia',
  ETH: 'Ethiopia',
  FIN: 'Finland',
  FRA: 'France',
  GBR: 'United Kingdom',
  GHA: 'Ghana',
  HKG: 'Hong Kong',
  IDN: 'Indonesia',
  IND: 'India',
  IRL: 'Ireland',
  ISR: 'Israel',
  ITA: 'Italy',
  JOR: 'Jordan',
  JPN: 'Japan',
  KAZ: 'Kazakhstan',
  KEN: 'Kenya',
  KOR: 'South Korea',
  MEX: 'Mexico',
  MYS: 'Malaysia',
  NGA: 'Nigeria',
  NLD: 'Netherlands',
  NOR: 'Norway',
  NZL: 'New Zealand',
  PER: 'Peru',
  PHL: 'Philippines',
  POL: 'Poland',
  PRT: 'Portugal',
  QAT: 'Qatar',
  RUS: 'Russia',
  SAU: 'Saudi Arabia',
  SGP: 'Singapore',
  SWE: 'Sweden',
  THA: 'Thailand',
  TUR: 'Turkey',
  TWN: 'Taiwan',
  URY: 'Uruguay',
  USA: 'United States',
  VNM: 'Vietnam',
  ZAF: 'South Africa',
}

function siteDisplayName(s: WorldSite): string {
  if (s.vendorId) {
    const v = vendorMap.get(s.vendorId)
    if (v) return v.vendorDisplayName || v.vendorName
  }
  return s.operator || s.vendorId || s.siteId
}

/** Derive a site's country at runtime from vendor hqCountry, ISO-3 code, or place text. */
function siteCountryText(s: WorldSite): string {
  if (s.vendorId) {
    const hq = vendorMap.get(s.vendorId)?.hqCountry
    if (hq) return hq
  }
  if (s.country) {
    const mapped = ISO3_TO_COUNTRY[s.country.toUpperCase()]
    return mapped ?? s.country
  }
  return s.place
}

function matchesCountry(s: WorldSite, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  if (s.country && s.country.toLowerCase() === q) return true
  const derived = siteCountryText(s).toLowerCase()
  if (derived === q || derived.includes(q)) return true
  return s.place.toLowerCase().includes(q)
}

const PAGE_SIZE = 40

export function MobileWorldSites({
  mode,
  sitesOf,
  country,
  vendor,
  site,
  layer,
  onClearSitesFilter,
  onOpenBuilding,
}: MobileWorldSitesProps) {
  const layers = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  const records = useMemo(() => globeRecordCards(), [])

  const hasSiteLevelFilter = Boolean(country || vendor || site)
  const filterKey = `${country ?? ''}|${vendor ?? ''}|${site ?? ''}`
  const [viewChoice, setViewChoice] = useState<{ key: string; view: 'layers' | 'sites' } | null>(
    null
  )
  const subView: 'layers' | 'sites' =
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

  const filterBuildingName = sitesOf ? ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name : undefined
  const vendorRecord = vendor ? vendorMap.get(vendor) : undefined
  const activeBanner =
    filterBuildingName || country || vendor || site || layer
      ? {
          text: filterBuildingName
            ? `Showing sites like ${filterBuildingName}.`
            : site
              ? `Showing site ${site}.`
              : vendor
                ? `Showing sites for ${vendorRecord?.vendorDisplayName || vendorRecord?.vendorName || vendor}.`
                : country
                  ? `Showing sites in ${country} (${filteredSites.length}).`
                  : `Showing layer: ${layerLabel(layer!)}.`,
        }
      : null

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
          {country && (
            <div className="flex flex-wrap gap-3 text-xs">
              <Link
                to={`/timeline?country=${encodeURIComponent(country)}`}
                className="font-semibold text-primary hover:underline"
              >
                Timeline
              </Link>
              <Link
                to={`/compliance?country=${encodeURIComponent(country)}`}
                className="font-semibold text-primary hover:underline"
              >
                Compliance
              </Link>
              <Link
                to={`/leaders?country=${encodeURIComponent(country)}`}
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
            setViewChoice({ key: filterKey, view: v as 'layers' | 'sites' })
            setVisibleCount(PAGE_SIZE)
          }}
          options={[
            { value: 'layers', label: `Layers (${layerEntries.length + recordEntries.length})` },
            { value: 'sites', label: `Sites (${filteredSites.length})` },
          ]}
        />
      </div>

      {subView === 'sites' && (
        <div className="space-y-2.5">
          <label className="relative block">
            <span className="sr-only">Search real-world sites</span>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg2"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder="Search sites, places, layers…"
              className="h-9 w-full rounded-xl border border-border bg-card pl-8 pr-3 text-xs text-foreground placeholder:text-fg2 focus-visible:outline-2 focus-visible:outline-ring"
            />
          </label>

          {filteredSites.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-3 text-xs text-fg2">
              No verified sites match this filter.
            </p>
          ) : (
            <>
              <ul className="grid gap-2.5" data-testid="mobile-world-individual-sites">
                {filteredSites.slice(0, visibleCount).map((s) => {
                  const link = GLOBE_LAYER_LINKS[s.layer]
                  const building = link
                    ? ALL_BUILDINGS.find((b) => b.id === link.building)
                    : undefined
                  return (
                    <li
                      key={s.siteId}
                      className="space-y-1.5 rounded-2xl border border-border bg-card p-3"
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

      {subView === 'layers' && (
        <>
          <p className="text-xs text-fg2">
            Real-world infrastructure site layers linked to the Hub&apos;s cryptography and threat
            records. Open any site&apos;s City building to inspect its rooms and use cases.
          </p>

          <ul className="grid gap-2.5">
            {layerEntries.map(([key, layerData]) => {
              const outcome = outcomeText(layerData, mode)
              return (
                <li key={key} className="space-y-2 rounded-2xl border border-border bg-card p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="type-block-title text-foreground">{layerLabel(key)}</h2>
                      <p className="text-xs text-fg2">{layerData.building.name}</p>
                    </div>
                    {mode === 'quantum' && layerData.exposed > 0 ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-chip-critical-border bg-chip-critical-bg px-2 py-0.5 text-xs font-bold text-chip-critical-fg">
                        {layerData.exposed}/{layerData.total} exposed
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-chip-ok-border bg-chip-ok-bg px-2 py-0.5 text-xs font-bold text-chip-ok-fg">
                        <ShieldCheck className="h-3 w-3" aria-hidden />
                        {layerData.migrated}/{layerData.total} PQC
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

            {recordEntries.map(([key, card]) => (
              <li key={key} className="space-y-2 rounded-2xl border border-border bg-card p-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="type-block-title text-foreground">{card.title}</h2>
                  <TagChip>Hub record</TagChip>
                </div>
                {card.lead.map((line) => (
                  <p key={line} className="text-xs text-fg2">
                    {line}
                  </p>
                ))}
                {card.items && card.items.length > 0 && (
                  <ul className="grid gap-1 rounded-xl border border-border bg-background p-2 text-xs">
                    {card.items.slice(0, 4).map((item) => (
                      <li key={item.label}>
                        <span className="font-semibold text-foreground">{item.label}</span>
                        {item.detail && <span className="text-fg2"> — {item.detail}</span>}
                      </li>
                    ))}
                  </ul>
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
            ))}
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
