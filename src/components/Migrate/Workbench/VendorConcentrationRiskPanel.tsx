// SPDX-License-Identifier: AGPL-3.0-only
//
// Educational catalog evidence cues. These statistics describe the tracked
// rows only; they are not an estate, vendor-risk or compliance assessment.
import { useMemo, useState } from 'react'
import { StatTiles } from '@/components/grammar'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { classifyProductDomain } from '@/data/migrationAssets'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { useVendorConcentrationRisks } from './vendorConcentrationRisk'
import { resolveDomainRef, resolveProductRef } from './workbenchCatalog'

export function VendorConcentrationRiskPanel({ openRef }: { openRef?: string } = {}) {
  const risks = useVendorConcentrationRisks()
  const selectedCount = useSelectedProductIds().length

  // Resolve a deep-linked product to its educational catalog domain.
  const openDomain = useMemo(() => {
    if (!openRef) return null
    const product = resolveProductRef(openRef)?.product
    return product
      ? classifyProductDomain(product.categoryName, product.infrastructureLayer)
      : resolveDomainRef(openRef)
  }, [openRef])
  const [dismissed, setDismissed] = useState<string | null>(null)
  return (
    <div className="mb-4 space-y-3">
      {openRef && !openDomain && dismissed !== openRef && (
        <DeepLinkNotice
          kind="not-found"
          message={`No product or category matching “${openRef}”.`}
          onDismiss={() => setDismissed(openRef)}
        />
      )}
      {openRef && openDomain && (
        <p
          role="status"
          className="rounded-2xl border border-border bg-muted/30 p-3 text-xs text-muted-foreground"
        >
          Showing catalog-wide evidence cues. The linked item maps to the{' '}
          <strong className="text-foreground">{openDomain}</strong> category; inspect its product
          evidence on the Replace tab.
        </p>
      )}
      <StatTiles
        title="Catalog concentration & evidence signals"
        hideTitle={false}
        tiles={risks.map((risk) => ({
          id: risk.key,
          label: risk.title,
          value: risk.headline,
          hint: risk.detail,
          cue: risk.severe ? 'Review cue' : undefined,
          origin: { word: 'Catalogue' as const },
        }))}
      />
      <p className="type-small text-muted-foreground">
        {selectedCount > 0
          ? `Describes the ${selectedCount} catalog example${selectedCount !== 1 ? 's' : ''} you selected; it is not an assessment of your estate or suppliers.`
          : 'Describes the full tracked catalog. These review cues are not likelihood, vendor-risk, suitability or compliance scores.'}
      </p>
    </div>
  )
}
