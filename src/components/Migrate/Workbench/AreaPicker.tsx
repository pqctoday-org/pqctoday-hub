// SPDX-License-Identifier: AGPL-3.0-only
//
// "Pick an area": the nine areas of what a reader runs as compact cards (UX grammar block 6), and
// the eight foundations as one row of choice chips under them. The search and the role lens sit in
// the rows above (the Replace tab owns them); this part only draws what they leave.

import { useMemo } from 'react'
import { REPLACE_ASSETS, DOMAINS, DECISIONS, type DomainId } from '@/data/migrationAssets'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { CardGrid, ChoiceChips, Chip, type GridCard } from '@/components/grammar'
import { domainProductCount } from './workbenchCatalog'

interface AreaPickerProps {
  selectedDomain: DomainId | null
  /** The areas to show (role narrowing and the search have already been applied). */
  areaIds: DomainId[]
  /** The foundations to show (the search has already been applied). */
  foundationIds: DomainId[]
  onSelect: (domain: DomainId) => void
  /** The search words, for the empty state's active-filter line. */
  searchText?: string
  onClearSearch?: () => void
}

/** The one plain line every area card carries (the page mockup's wording). */
const AREA_LINE = 'Products, actions and evidence for this area.'

export function AreaPicker({
  selectedDomain,
  areaIds,
  foundationIds,
  onSelect,
  searchText,
  onClearSearch,
}: AreaPickerProps) {
  const plan = useMigrateSelectionStore((s) => s.plan)
  const assets = useMemo(() => REPLACE_ASSETS.filter((a) => areaIds.includes(a.id)), [areaIds])

  const assetCards: GridCard[] = assets.map((asset) => ({
    id: asset.id,
    title: asset.label,
    selected: selectedDomain === asset.id,
    data: { 'workshop-target': `migrate-domain-${asset.id}` },
    chips: (
      <div className="flex flex-wrap gap-1.5">
        {asset.hndl && <Chip family="category" word="HNDL" />}
        <Chip family="category" word={DECISIONS[asset.decision].label} />
        {plan.includes(asset.id) && <Chip family="category" word="In your plan" />}
      </div>
    ),
    body: AREA_LINE,
    action: {
      label: 'Open area ›',
      ariaLabel: `Open area ${asset.label}`,
      onClick: () => onSelect(asset.id),
    },
  }))

  const nothing = areaIds.length === 0 && foundationIds.length === 0

  return (
    <div className="flex flex-col gap-4">
      {nothing ? (
        <CardGrid
          title="Pick an area"
          cards={[]}
          status="empty"
          emptyThing="areas"
          activeFilter={searchText ? `Search: ${searchText}` : undefined}
          onClearFilters={onClearSearch}
        />
      ) : (
        <>
          {assetCards.length > 0 && (
            <CardGrid
              title="Pick an area"
              hideTitle={false}
              aside={`${assetCards.length} areas`}
              cards={assetCards}
            />
          )}
          {foundationIds.length > 0 && (
            <section aria-labelledby="migrate-foundations-label" className="flex flex-col gap-2">
              <p id="migrate-foundations-label" className="type-eyebrow text-muted-foreground">
                Foundations &amp; infrastructure
              </p>
              <ChoiceChips
                labelledBy="migrate-foundations-label"
                value={
                  selectedDomain && foundationIds.includes(selectedDomain) ? selectedDomain : ''
                }
                onChange={(v) => onSelect(v as DomainId)}
                options={foundationIds.map((id) => ({
                  value: id,
                  label: `${DOMAINS[id].label} ${domainProductCount(id)}`,
                  testId: `migrate-domain-${id}`,
                }))}
              />
            </section>
          )}
        </>
      )}
    </div>
  )
}
