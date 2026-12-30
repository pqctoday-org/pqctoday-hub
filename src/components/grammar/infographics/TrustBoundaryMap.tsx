// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared trust-boundary and layered architecture infographic primitive.
 * Contrasts untrusted/external zones (dashed border) against protected boundaries (solid primary
 * border), supports click-to-inspect node details without nested bordered cards (R-Depth), and
 * includes a "Show as table" accessibility fallback.
 */
import * as React from 'react'
import { ArrowRight, ChevronRight, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS, ToneDot } from '../Chip'
import { ChoiceChips } from '../ChoiceChips'
import type { ChipTone } from '../chipRegistry'

export type TrustZoneKind = 'untrusted' | 'boundary' | 'protected' | 'external'

export interface TrustBoundaryNode {
  id: string
  label: string
  sublabel?: string
  badge?: string
  tone?: ChipTone
  /** Optional expanded detail shown below the map when selected. */
  detail?: string
  /** Optional residual risk or limitation note. */
  risk?: string
}

export interface TrustBoundaryZone {
  id: string
  label?: string
  title?: string
  sublabel?: string
  badge?: string
  kind: TrustZoneKind
  nodes: readonly TrustBoundaryNode[]
}

export interface TrustBoundaryFlow {
  id: string
  fromLabel: string
  toLabel: string
  label: string
  tone?: ChipTone
}

export interface TrustBoundaryCrossing {
  id: string
  from: string
  to: string
  label: string
  tone?: ChipTone
}

export interface TrustBoundaryVariant {
  id: string
  label: string
  summary?: string
  zones: readonly TrustBoundaryZone[]
  flows?: readonly TrustBoundaryFlow[]
  crossings?: readonly TrustBoundaryCrossing[]
}

export interface TrustBoundaryMapProps extends BlockBase {
  zones?: readonly TrustBoundaryZone[]
  flows?: readonly TrustBoundaryFlow[]
  crossings?: readonly TrustBoundaryCrossing[]
  variants?: readonly TrustBoundaryVariant[]
  defaultVariantId?: string
  defaultSelectedNodeId?: string | null
  variantLabel?: string
  source?: string
  note?: React.ReactNode
}

const ZONE_STYLE: Record<TrustZoneKind, string> = {
  untrusted: 'border-dashed border-chip-warn-border bg-muted/30',
  boundary: 'border-solid border-border bg-muted/20',
  protected: 'border-solid border-primary bg-primary/5',
  external: 'border-dotted border-border bg-muted/10',
}

const ZONE_TAG: Record<TrustZoneKind, string> = {
  untrusted: 'Untrusted zone',
  boundary: 'Interface / control plane',
  protected: 'Protected boundary',
  external: 'External / target',
}

function resolveZoneTitle(zone: TrustBoundaryZone): string {
  return zone.label ?? zone.title ?? ZONE_TAG[zone.kind]
}

function gridClassForZoneCount(count: number): string {
  if (count === 1) return 'grid-cols-1'
  if (count === 2) return 'grid-cols-1 md:grid-cols-2'
  if (count === 4) return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
  return 'grid-cols-1 md:grid-cols-3'
}

export function TrustBoundaryMap({
  zones,
  flows,
  crossings,
  variants,
  defaultVariantId,
  defaultSelectedNodeId = null,
  variantLabel = 'Architecture pattern',
  source,
  note,
  ...frame
}: TrustBoundaryMapProps) {
  const variantLabelId = React.useId()
  const [asTable, setAsTable] = React.useState(false)
  const [variantId, setVariantId] = React.useState(defaultVariantId ?? variants?.[0]?.id ?? '')
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(defaultSelectedNodeId)

  const activeVariant = variants?.find((v) => v.id === variantId) ?? variants?.[0]
  const activeZones = React.useMemo(
    () => activeVariant?.zones ?? zones ?? [],
    [activeVariant, zones]
  )

  const activeCrossings = React.useMemo(() => {
    const rawFlows = activeVariant?.flows ?? flows ?? []
    const rawCrossings = activeVariant?.crossings ?? crossings ?? []
    const zoneTitleById = new Map(activeZones.map((z) => [z.id, resolveZoneTitle(z)]))

    return [
      ...rawFlows.map((f) => ({
        id: f.id,
        fromLabel: f.fromLabel,
        toLabel: f.toLabel,
        label: f.label,
        tone: f.tone,
      })),
      ...rawCrossings.map((c) => ({
        id: c.id,
        fromLabel: zoneTitleById.get(c.from) ?? c.from,
        toLabel: zoneTitleById.get(c.to) ?? c.to,
        label: c.label,
        tone: c.tone,
      })),
    ]
  }, [activeVariant, flows, crossings, activeZones])

  const allNodes = React.useMemo(
    () =>
      activeZones.flatMap((zone) => {
        const zoneLabel = resolveZoneTitle(zone)
        return zone.nodes.map((node) => ({ zoneLabel, zoneKind: zone.kind, node }))
      }),
    [activeZones]
  )
  const selectedEntry = allNodes.find((e) => e.node.id === selectedNodeId) ?? null

  const tableRows = allNodes.map(({ zoneLabel, zoneKind, node }) => [
    `${zoneLabel} (${ZONE_TAG[zoneKind]})`, // eslint-disable-line security/detect-object-injection
    node.label,
    [node.sublabel, node.detail].filter(Boolean).join(' — ') || '—',
    node.risk ?? '—',
  ])

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (activeZones.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'architecture zones'}
    >
      <div className="flex flex-col gap-3" data-infographic="trust-boundary-map">
        {variants && variants.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <span id={variantLabelId} className="type-eyebrow text-muted-foreground">
              {variantLabel}
            </span>
            <ChoiceChips
              labelledBy={variantLabelId}
              value={activeVariant?.id ?? ''}
              onChange={(next) => {
                setVariantId(next)
                setSelectedNodeId(null)
              }}
              options={variants.map((v) => ({ value: v.id, label: v.label }))}
            />
            {activeVariant?.summary && (
              <p className="type-small text-muted-foreground">{activeVariant.summary}</p>
            )}
          </div>
        )}

        {asTable ? (
          <PlainTable
            columns={['Zone', 'Component', 'Role / Detail', 'Risk / Limit']}
            rows={tableRows}
          />
        ) : (
          <div className="space-y-3">
            <div
              className={cn('grid gap-3', gridClassForZoneCount(activeZones.length))}
              role="group"
              aria-label={`${frame.title}${activeVariant ? ` — ${activeVariant.label}` : ''}`}
            >
              {activeZones.map((zone) => {
                const zoneTitle = resolveZoneTitle(zone)
                return (
                  <div
                    key={zone.id}
                    data-zone-kind={zone.kind}
                    className={cn(
                      'flex flex-col gap-2 rounded-[8px] border-2 p-3',
                      ZONE_STYLE[zone.kind]
                    )}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="type-eyebrow text-muted-foreground">
                          {ZONE_TAG[zone.kind]}
                        </span>
                        {zone.badge && (
                          <span className="inline-flex items-center rounded-[4px] border border-border bg-card px-1.5 py-0.5 type-chip text-muted-foreground">
                            {zone.badge}
                          </span>
                        )}
                      </div>
                      <div className="type-block-title flex items-center gap-1.5 text-foreground">
                        {zone.kind === 'protected' && (
                          <Shield size={14} className="shrink-0 text-primary" aria-hidden="true" />
                        )}
                        <span>{zoneTitle}</span>
                      </div>
                      {zone.sublabel && (
                        <p className="type-small text-muted-foreground">{zone.sublabel}</p>
                      )}
                    </div>

                    <div className="divide-y divide-border border-t border-border">
                      {zone.nodes.map((node) => {
                        const interactive = Boolean(node.detail || node.risk)
                        const isSelected = selectedNodeId === node.id
                        const inner = (
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {node.tone && <ToneDot tone={node.tone} className="h-2 w-2" />}
                                <span className="type-small font-semibold text-foreground">
                                  {node.label}
                                </span>
                                {node.badge && (
                                  <span
                                    className={cn(
                                      'rounded-[4px] border px-1.5 py-0.5 type-chip',
                                      node.tone
                                        ? TONE_CLASS[node.tone]
                                        : 'border-border bg-card text-muted-foreground'
                                    )}
                                  >
                                    {node.badge}
                                  </span>
                                )}
                              </div>
                              {node.sublabel && (
                                <span className="type-small text-muted-foreground">
                                  {node.sublabel}
                                </span>
                              )}
                            </div>
                            {interactive && (
                              <ChevronRight
                                size={14}
                                aria-hidden="true"
                                className={cn(
                                  'mt-0.5 shrink-0 transition-transform',
                                  isSelected ? 'rotate-90 text-primary' : 'text-muted-foreground'
                                )}
                              />
                            )}
                          </div>
                        )
                        return interactive ? (
                          // eslint-disable-next-line no-restricted-syntax -- selectable diagram node
                          <button
                            key={node.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                            className={cn(
                              'w-full min-h-[38px] max-md:min-h-touch cursor-pointer rounded-[4px] border px-2 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                              isSelected
                                ? 'border-highlight-border bg-highlight/40 shadow-[inset_3px_0_0_hsl(var(--highlight-border))]'
                                : 'border-transparent hover:bg-background/70'
                            )}
                          >
                            {inner}
                          </button>
                        ) : (
                          <div key={node.id} className="px-2 py-2">
                            {inner}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {activeCrossings.length > 0 && (
              <div className="space-y-2 border-t border-border pt-3">
                <span className="type-eyebrow block text-muted-foreground">Boundary crossings</span>
                <div className="flex flex-wrap gap-2">
                  {activeCrossings.map((flow) => (
                    <span
                      key={flow.id}
                      className="inline-flex flex-wrap items-center gap-1.5 rounded-[6px] border border-border bg-card px-2.5 py-1.5 type-small text-foreground"
                    >
                      {flow.tone && <ToneDot tone={flow.tone} className="h-2 w-2" />}
                      <span className="font-semibold text-foreground">{flow.fromLabel}</span>
                      <ArrowRight
                        size={12}
                        className="shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-foreground">{flow.toLabel}</span>
                      <span
                        className={cn(
                          'rounded-[4px] border px-1.5 py-0.5 type-chip',
                          flow.tone
                            ? TONE_CLASS[flow.tone]
                            : 'border-border bg-muted/40 text-muted-foreground'
                        )}
                      >
                        {flow.label}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!asTable && selectedEntry && (
          <div
            role="status"
            className="grid grid-cols-1 gap-3 rounded-[6px] border border-border border-l-[3px] border-l-primary bg-muted/30 px-3.5 py-2.5 md:grid-cols-2 type-small"
          >
            <div>
              <p className="font-semibold text-foreground">
                {selectedEntry.node.label}{' '}
                <span className="font-normal text-muted-foreground">
                  ({selectedEntry.zoneLabel})
                </span>
              </p>
              {selectedEntry.node.detail && (
                <p className="mt-0.5 text-muted-foreground">{selectedEntry.node.detail}</p>
              )}
            </div>
            {selectedEntry.node.risk && (
              <div>
                <p className="font-semibold text-foreground">Boundary risk / limit</p>
                <p className="mt-0.5 text-muted-foreground">{selectedEntry.node.risk}</p>
              </div>
            )}
          </div>
        )}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
