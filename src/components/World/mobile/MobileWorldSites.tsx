// SPDX-License-Identifier: AGPL-3.0-only
// Phone Sites directory (Globe equivalent): lists real-world infrastructure layers from
// globeCrypto and standalone Hub record cards from globeRecordCards without loading the 4.2 MB
// 3D Globe iframe on phones.
import { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Globe, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from '../cityBuildings'
import { globeCrypto, globeLayersOf, type GlobeLayerCrypto } from '../globeCrypto'
import { globeRecordCards } from '../globeRecordCards'
import type { BreakMode } from '../worldCrypto'

interface MobileWorldSitesProps {
  mode: BreakMode
  sitesOf: string | null
  onClearSitesFilter: () => void
  onOpenBuilding: (buildingId: string) => void
}

function formatLayerTitle(key: string): string {
  return key
    .split('-')
    .map((word) => {
      if (word === 'ai' || word === 'hsm' || word === 'tpm' || word === 'emv' || word === 'dns')
        return word.toUpperCase()
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

function outcomeText(layer: GlobeLayerCrypto, mode: BreakMode): string | undefined {
  const o = layer[mode]
  if (!o) return undefined
  return `${o.indicator}. ${o.impact}`
}

export function MobileWorldSites({
  mode,
  sitesOf,
  onClearSitesFilter,
  onOpenBuilding,
}: MobileWorldSitesProps) {
  const layers = useMemo(() => globeCrypto(loadIndustryLandscape().useCases), [])
  const records = useMemo(() => globeRecordCards(), [])

  const allowedLayerKeys = useMemo(() => (sitesOf ? new Set(globeLayersOf(sitesOf)) : null), [sitesOf])

  const layerEntries = useMemo(() => {
    const all = Object.entries(layers)
    return allowedLayerKeys ? all.filter(([k]) => allowedLayerKeys.has(k)) : all
  }, [layers, allowedLayerKeys])

  const recordEntries = useMemo(() => {
    const all = Object.entries(records)
    return allowedLayerKeys ? all.filter(([k]) => allowedLayerKeys.has(k)) : all
  }, [records, allowedLayerKeys])

  const filterBuildingName = sitesOf ? ALL_BUILDINGS.find((b) => b.id === sitesOf)?.name : undefined

  return (
    <div className="space-y-3 p-3 pb-24" data-mobile-world-sites>
      {filterBuildingName && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-foreground">
          <span>
            Showing sites like <strong>{filterBuildingName}</strong>.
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
      )}

      <p className="text-xs text-fg2">
        Real-world infrastructure site layers linked to the Hub&apos;s cryptography and threat
        records. Open any site&apos;s City building to inspect its rooms and use cases.
      </p>

      <ul className="grid gap-2.5">
        {layerEntries.map(([key, layer]) => {
          const outcome = outcomeText(layer, mode)
          return (
            <li
              key={key}
              className="space-y-2 rounded-2xl border border-border bg-card p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="type-block-title text-foreground">{formatLayerTitle(key)}</h2>
                  <p className="text-xs text-fg2">{layer.building.name}</p>
                </div>
                {mode === 'quantum' && layer.exposed > 0 ? (
                  <span className="shrink-0 rounded-full border border-border bg-status-error px-2 py-0.5 text-xs font-semibold text-status-error">
                    {layer.exposed}/{layer.total} exposed
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-status-success px-2 py-0.5 text-xs font-semibold text-status-success">
                    <ShieldCheck className="h-3 w-3" aria-hidden />
                    {layer.migrated}/{layer.total} PQC
                  </span>
                )}
              </div>

              {outcome && <p className="text-xs text-foreground">{outcome}</p>}

              {layer.note && (
                <p className="rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-fg2">
                  {layer.note}
                </p>
              )}

              {layer.uses.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {layer.uses.slice(0, 3).map((u) => (
                    <span
                      key={u.id}
                      className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs text-foreground"
                    >
                      {u.label}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="link"
                  className="h-auto gap-1 p-0 text-xs font-bold"
                  onClick={() => onOpenBuilding(layer.building.id)}
                >
                  Open {layer.building.name} in City
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Button>
                {layer.threatsHref && layer.threatsTotal > 0 && (
                  <Link
                    to={layer.threatsHref}
                    className="text-xs font-semibold text-fg2 hover:text-primary hover:underline"
                  >
                    {layer.threatsTotal} threat record{layer.threatsTotal === 1 ? '' : 's'}
                  </Link>
                )}
              </div>
            </li>
          )
        })}

        {recordEntries.map(([key, card]) => (
          <li
            key={key}
            className="space-y-2 rounded-2xl border border-border bg-card p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="type-block-title text-foreground">{card.title}</h2>
              <span className="shrink-0 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                Hub record
              </span>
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

      <p className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border px-3 py-2 text-center text-xs text-fg2">
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden />
        Interactive 3D Globe is available on tablets, unfolded foldables, and computers.
      </p>
    </div>
  )
}
