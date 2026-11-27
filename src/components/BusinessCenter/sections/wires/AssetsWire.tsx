// SPDX-License-Identifier: AGPL-3.0-only
/**
 * AssetsWire — Command Center Fig 3 Assets zone data wire.
 *
 * Pulls the user's "My Products" selection from the Migrate page
 * (`metrics.bookmarkedProducts`, sourced from `useMigrateSelectionStore.myProducts`)
 * and surfaces it inside the Assets panel grouped by infrastructure layer.
 * Empty-state points the user back to /migrate.
 */
import React, { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Boxes, Package } from 'lucide-react'
import { Chip, RoleButton } from '@/components/grammar'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { productFipsBadge, productSupportWord } from '@/components/Migrate/Workbench/productStatus'
import type { BusinessMetrics } from '../../hooks/useBusinessMetrics'
import { INFRA_LAYERS } from '../../hooks/useBusinessMetrics'

export interface AssetsWireProps {
  metrics: BusinessMetrics
}

interface ProductRowProps {
  product: SoftwareItem
}

/** Compact product chip-row used in the layer groups. */
function ProductRow({ product }: ProductRowProps) {
  // Same label and tone rules as the Migrate page. The badge only appears when
  // a FIPS 140-3 record backs it (certified, in process, or CAVP-only); a
  // "No" or FIPS 140-2 / "Trusted" value gets no badge.
  const fips = productFipsBadge(product)
  return (
    <div className="flex items-center gap-2 p-2 rounded border border-border bg-card/50">
      <Package size={14} className="text-muted-foreground shrink-0" />
      <span className="text-sm text-foreground truncate flex-1 min-w-0">
        {product.softwareName}
      </span>
      {fips && (
        <Chip family="category" word={fips.label} title={`FIPS: ${product.fipsValidated}`} />
      )}
      <Chip
        family="support"
        word={productSupportWord(product)}
        title={product.pqcSupport || undefined}
      />
    </div>
  )
}

export const AssetsWire: React.FC<AssetsWireProps> = ({ metrics }) => {
  const navigate = useNavigate()
  const products = metrics.bookmarkedProducts

  /** Group products by infrastructureLayer in INFRA_LAYERS order; products with
   *  unknown/missing layers fall into a trailing "Other" group. */
  const groups = useMemo(() => {
    const byLayer = new Map<string, SoftwareItem[]>()
    for (const p of products) {
      const layer = p.infrastructureLayer || 'Other'
      const list = byLayer.get(layer) ?? []
      list.push(p)
      byLayer.set(layer, list)
    }
    const ordered: Array<{ layer: string; items: SoftwareItem[] }> = []
    for (const layer of INFRA_LAYERS) {
      const items = byLayer.get(layer)
      if (items && items.length > 0) ordered.push({ layer, items })
    }
    // Append any "Other" / unknown layer at the end.
    for (const [layer, items] of byLayer) {
      if (!INFRA_LAYERS.includes(layer as (typeof INFRA_LAYERS)[number])) {
        ordered.push({ layer, items })
      }
    }
    return ordered
  }, [products])

  if (products.length === 0) {
    return (
      <div className="glass-panel border-dashed p-4 space-y-3">
        <div className="flex items-start gap-3">
          <Boxes size={20} className="text-muted-foreground shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold font-display text-heading">
              No infrastructure components selected yet
            </h4>
            <p className="text-xs text-muted-foreground mt-1">
              Pick the products in your stack on the Migrate page using the &ldquo;My
              Products&rdquo; control on each card. They&rsquo;ll appear here grouped by
              infrastructure layer (Hardware, Cloud, Network, Database, etc.).
            </p>
          </div>
        </div>
        <RoleButton emphasis="primary" onClick={() => navigate('/migrate')}>
          Open Migrate page
          <ArrowRight size={14} />
        </RoleButton>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
          Your infrastructure ({products.length} component{products.length !== 1 ? 's' : ''})
        </div>
        <RoleButton emphasis="quiet" dense onClick={() => navigate('/migrate')}>
          Edit on Migrate
          <ArrowRight size={12} className="ml-0.5" />
        </RoleButton>
      </div>
      <div className="space-y-3">
        {groups.map(({ layer, items }) => (
          <div key={layer}>
            <div className="text-[10px] font-semibold text-muted-foreground/80 uppercase tracking-wide mb-1">
              {layer} · {items.length}
            </div>
            <div className="space-y-1.5">
              {items.map((p) => (
                <ProductRow key={p.productId} product={p} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
