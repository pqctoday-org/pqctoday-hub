// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ManagementToolsWire — Command Center Fig 3 Management Tools zone data wire.
 *
 * CSWP.39 §4.3 + §5.2 — automated discovery, assessment, configuration, and
 * enforcement tooling. The user-facing "is my tool stack covered?" question is
 * answered by aggregating signals from elsewhere in the app:
 *   - bookmarked products on /migrate (vendor-managed crypto stack)
 *   - bookmarked playground tools on /playground (prototype tooling)
 *   - infrastructure layer coverage from the assessment
 *   - FIPS-validated count from the migrate catalog
 *
 * The zone's own artifacts (the management-tools audit and the crypto
 * vulnerability watch) are listed by the zone panel below this wire. The CBOM
 * belongs to the Assets zone, not this one. This wire is the zone's data summary.
 */
import React from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { RoleButton, StatTiles } from '@/components/grammar'
import type { BusinessMetrics } from '../../hooks/useBusinessMetrics'
import { useBookmarkStore } from '@/store/useBookmarkStore'

export interface ManagementToolsWireProps {
  metrics: BusinessMetrics
}

interface StatTile {
  label: string
  value: string | number
  hint: string
  href: string
}

export const ManagementToolsWire: React.FC<ManagementToolsWireProps> = ({ metrics }) => {
  const navigate = useNavigate()
  const myPlaygroundTools = useBookmarkStore((s) => s.myPlaygroundTools)
  const assessedLayers = metrics.infraLayerCoverage.filter((l) => l.assessed).length
  const totalLayers = metrics.infraLayerCoverage.length

  const tiles: StatTile[] = [
    {
      label: 'Products in CBOM scope',
      value: metrics.bookmarkedProducts.length,
      hint:
        metrics.bookmarkedProducts.length === 0
          ? 'Bookmark products on /migrate to track their crypto'
          : 'Bookmarked on /migrate',
      href: '/migrate',
    },
    {
      label: 'Playground tools tracked',
      value: myPlaygroundTools.length,
      hint:
        myPlaygroundTools.length === 0
          ? 'Bookmark prototype tools on /playground'
          : 'Bookmarked on /playground',
      href: '/playground',
    },
    {
      label: 'Infrastructure layers covered',
      value: `${assessedLayers}/${totalLayers}`,
      hint:
        assessedLayers === 0
          ? 'Complete the assessment to enumerate layers'
          : 'From your assessment',
      href: '/assess',
    },
    {
      label: 'FIPS 140-3 validated in your stack',
      value: metrics.fipsBreakdown.validated,
      hint:
        metrics.bookmarkedProducts.length === 0
          ? 'Bookmark products on /migrate to check CMVP status'
          : 'Of your bookmarked products (FIPS 140-3 certificate)',
      href: '/migrate',
    },
  ]

  return (
    <div className="space-y-3">
      <StatTiles
        title="Management tools signals"
        tiles={tiles.map((tile) => ({
          id: tile.label,
          label: tile.label,
          value: String(tile.value),
          hint: tile.hint,
          onSelect: () => navigate(tile.href),
        }))}
      />

      <p className="type-small text-muted-foreground italic">
        Per NIST CSWP.39 §4.3 + §5.2, the management-tools layer automates discovery and enforcement
        so the Information Repository stays current. The signals above are the user-side of that
        loop — bookmark products, playground prototypes, and infrastructure layers to keep them
        visible here.
      </p>

      <div className="flex flex-wrap gap-2">
        <RoleButton dense onClick={() => navigate('/migrate')}>
          Open Migrate <ArrowRight size={12} />
        </RoleButton>
        <RoleButton dense onClick={() => navigate('/playground')}>
          Open Playground <ArrowRight size={12} />
        </RoleButton>
      </div>
    </div>
  )
}
