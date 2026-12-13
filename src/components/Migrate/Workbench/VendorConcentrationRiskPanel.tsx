// SPDX-License-Identifier: AGPL-3.0-only
//
// Educational catalog evidence cues. These statistics describe the tracked
// rows only; they are not an estate, vendor-risk or compliance assessment.
import { useMemo, useState } from 'react'
import { ChartPanel, FilterRow, ListPage, StatTiles } from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { BARE_FRAME, NotMappedLens, type MigrateFrame } from './migrateFrame'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { classifyProductDomain } from '@/data/migrationAssets'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { useVendorConcentrationRisks, useVendorHqCounts } from './vendorConcentrationRisk'
import { resolveDomainRef, resolveProductRef } from './workbenchCatalog'

export function VendorConcentrationRiskPanel({
  frame = BARE_FRAME,
  openRef,
}: {
  frame?: MigrateFrame
  openRef?: string
}) {
  const risks = useVendorConcentrationRisks()
  const hq = useVendorHqCounts()
  const selectedCount = useSelectedProductIds().length

  // Resolve a deep-linked product to its educational catalog domain.
  const openDomain = useMemo(() => {
    if (!openRef) return null
    const product = resolveProductRef(openRef)?.product
    return product
      ? classifyProductDomain(product.categoryName, product.infrastructureLayer, product)
      : resolveDomainRef(openRef)
  }, [openRef])
  const [dismissed, setDismissed] = useState<string | null>(null)
  const lens = <NotMappedLens />
  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer filterContent={lens} activeFilterCount={0} onClearAll={() => {}} />
    </div>
  ) : (
    <FilterRow facetKey="gaps" facets={[]} value={null} onFacetChange={() => {}} lens={lens} />
  )
  const note = (
    <>
      {openRef && !openDomain && dismissed !== openRef && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={`No product or category matching “${openRef}”.`}
            onDismiss={() => setDismissed(openRef)}
          />
        </div>
      )}
      {openRef && openDomain && (
        <p role="status" data-notice className="type-small text-muted-foreground">
          Showing catalog-wide evidence cues. The linked item maps to the{' '}
          <strong className="text-foreground">{openDomain}</strong> category; inspect its product
          evidence on the Replace tab.
        </p>
      )}
    </>
  )
  const shown = hq.slice(0, 7)
  return (
    <ListPage
      className={frame.className}
      header={frame.header}
      notice={
        <>
          {frame.notice}
          {note}
        </>
      }
      tabs={frame.tabs}
      tabPanel={frame.tabPanel}
      filters={filters}
      tiles={
        <StatTiles
          title="At a glance"
          hideTitle={false}
          aside="counted from the catalogue"
          info={
            <>
              <p>
                {selectedCount > 0
                  ? `Describes the ${selectedCount} catalog example${selectedCount !== 1 ? 's' : ''} you selected; it is not an assessment of your estate or suppliers.`
                  : 'Describes the full tracked catalog. These review cues are not likelihood, vendor-risk, suitability or compliance scores.'}
              </p>
              {frame.isPhone && (
                <ul>
                  {risks.map((risk) => (
                    <li key={risk.key}>{risk.detail}</li>
                  ))}
                </ul>
              )}
            </>
          }
          tiles={risks.map((risk) => ({
            id: risk.key,
            label: risk.title,
            value: risk.headline,
            hint: risk.detail,
            cue: risk.severe ? 'Review cue' : undefined,
          }))}
        />
      }
      main={
        <ChartPanel
          title="Vendor headquarters"
          hideTitle={false}
          aside="as recorded: “US” and “United States” are separate values today"
          status={shown.length === 0 ? 'empty' : 'ready'}
          emptyThing="vendor headquarters"
          layout="columns"
          bars={shown}
          table={{
            columns: ['Headquarters country', 'Vendors'],
            rows: hq.map((h) => [h.label, h.value]),
          }}
          source="From the hq_country field of the vendor records."
        />
      }
    />
  )
}
