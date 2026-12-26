// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { Package, ExternalLink, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useMigrateSelectionStore, useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { softwareData } from '@/data/migrateData'
import { LAYERS } from '@/data/infrastructureLayers'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { FipsStatusBadge } from '@/components/common/FipsStatusBadge'
import { TagChip, RoleButton } from '@/components/grammar'

/** Resolve product keys to SoftwareItem objects, grouped by infrastructure layer */
function resolveSelections(keys: string[]): Map<string, SoftwareItem[]> {
  const keySet = new Set(keys)
  const lookup = new Map<string, SoftwareItem>()
  for (const item of softwareData) {
    const key = item.productId
    if (keySet.has(key)) {
      lookup.set(key, item)
    }
  }

  const grouped = new Map<string, SoftwareItem[]>()
  for (const key of keys) {
    const item = lookup.get(key)
    if (!item) continue
    const layers = item.infrastructureLayer.split(',').map((l) => l.trim())
    for (const layerId of layers) {
      const list = grouped.get(layerId) ?? []
      list.push(item)
      grouped.set(layerId, list)
    }
  }
  return grouped
}

function renderPqcBadge(support: string) {
  const lower = (support || '').toLowerCase()
  let badgeClass: string
  if (lower.startsWith('yes')) {
    badgeClass = 'bg-status-success text-status-success'
  } else if (lower.startsWith('partial') || lower.startsWith('limited')) {
    badgeClass = 'bg-status-warning text-status-warning'
  } else if (lower.startsWith('planned') || lower.startsWith('in progress')) {
    badgeClass = 'bg-primary/10 text-primary border-primary/20'
  } else {
    badgeClass = 'bg-destructive/10 text-status-error border-destructive/20'
  }
  return (
    <TagChip className={`inline-flex items-center px-1.5 py-0.5 border ${badgeClass}`}>
      {support || 'Unknown'}
    </TagChip>
  )
}

export const InfrastructureSelector: React.FC = () => {
  const navigate = useNavigate()
  // Effective selection = legacy myProducts ∪ the /migrate redesign's choice
  // picks (see useSelectedProductIds' docstring). Remove/clear route through
  // the cross-store actions so they stay consistent whichever path added the
  // product — mirrors BookmarksPanel.tsx's established pattern.
  const myProducts = useSelectedProductIds()
  const removeSelectedProduct = useMigrateSelectionStore((s) => s.removeSelectedProduct)
  const clearMyProducts = useMigrateSelectionStore((s) => s.clearMyProducts)
  const clearPlan = useMigrateSelectionStore((s) => s.clearPlan)
  const handleClearAll = () => {
    clearMyProducts()
    clearPlan()
  }

  const groupedByLayer = useMemo(() => resolveSelections(myProducts), [myProducts])

  // Ordered layers matching LAYERS constant order
  const orderedLayers = useMemo(
    () => LAYERS.filter((l) => groupedByLayer.has(l.id)),
    [groupedByLayer]
  )

  // Products whose catalogue layer is none of the named ones are listed under "Other".
  const sections = useMemo(() => {
    const listed = new Set(
      orderedLayers.flatMap((l) => (groupedByLayer.get(l.id) ?? []).map((i) => i.productId))
    )
    const other = [...groupedByLayer.values()]
      .flat()
      .filter((item, i, all) => !listed.has(item.productId) && all.indexOf(item) === i)
    const named = orderedLayers.map((l) => ({
      id: l.id as string,
      label: l.label,
      Icon: l.icon,
      tone: `${l.borderColor} ${l.iconColor}`,
      items: groupedByLayer.get(l.id) ?? [],
    }))
    return other.length > 0
      ? [
          ...named,
          {
            id: 'other',
            label: 'Other',
            Icon: Package,
            tone: 'border-border text-primary',
            items: other,
          },
        ]
      : named
  }, [groupedByLayer, orderedLayers])

  if (myProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="p-4 rounded-full bg-muted/50 border border-border">
          <Package size={32} className="text-muted-foreground" />
        </div>
        <h3 className="type-block-title">No infrastructure products selected</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          Visit the Migrate catalog to select the products that make up your infrastructure. Your
          selections will persist and be used to personalize the Vendor Scorecard and Supply Chain
          Matrix.
        </p>
        <RoleButton emphasis="primary" onClick={() => navigate('/migrate')}>
          <ExternalLink size={16} className="mr-2" />
          Go to Migrate Catalog
        </RoleButton>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="text-foreground font-semibold">{myProducts.length}</span> product
          {myProducts.length !== 1 ? 's' : ''} selected across{' '}
          <span className="text-foreground font-semibold">{sections.length}</span> group
          {sections.length !== 1 ? 's' : ''}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/migrate')}>
            <ExternalLink size={14} className="mr-1.5" />
            Edit in Migrate
          </Button>
          <Button className="max-md:min-h-touch" variant="ghost" size="sm" onClick={handleClearAll}>
            <Trash2 size={14} className="mr-1.5" />
            Clear All
          </Button>
        </div>
      </div>

      {/* Grouped product list */}
      <div className="space-y-4">
        {sections.map(({ id, label, Icon, tone, items }) => {
          return (
            <div key={id} className="glass-panel p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg bg-muted/20 border ${tone}`}>
                  <Icon size={18} />
                </div>
                <h3 className="type-block-title">{label}</h3>
                <span className="text-xs text-muted-foreground">
                  {items.length} product{items.length !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="space-y-1">
                {items.map((item) => {
                  const key = item.productId
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 py-1.5 px-2 rounded hover:bg-muted/30 transition-colors group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm text-foreground truncate">
                          {item.softwareName}
                        </span>
                        {renderPqcBadge(item.pqcSupport)}
                        <FipsStatusBadge
                          fipsValidated={item.fipsValidated}
                          productId={item.productId}
                          softwareName={item.softwareName}
                          hideNegative
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive max-md:min-h-touch"
                        onClick={() => removeSelectedProduct(key)}
                      >
                        Remove
                      </Button>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
