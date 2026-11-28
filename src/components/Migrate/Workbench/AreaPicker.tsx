// SPDX-License-Identifier: AGPL-3.0-only
//
// "Pick an area": the areas of what a reader runs as compact cards (UX grammar block 6). The
// foundations are a group of the Replace tab's facet column; the search and the role lens sit in
// the filter row above (the Replace tab owns them); this part only draws the cards.

import { useMemo } from 'react'
import { REPLACE_ASSETS, DECISIONS, type DomainId } from '@/data/migrationAssets'
import { domainProductCount } from './workbenchCatalog'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { CardGrid, Chip, RoleButton, type GridCard } from '@/components/grammar'

interface AreaPickerProps {
  selectedDomain: DomainId | null
  /** The areas to show (role narrowing and the search have already been applied). */
  areaIds: DomainId[]
  onSelect: (domain: DomainId) => void
  /** The search words, for the empty state's active-filter line. */
  searchText?: string
  onClearSearch?: () => void
  onShowAll?: () => void
}

export function AreaPicker({
  selectedDomain,
  areaIds,
  onSelect,
  searchText,
  onClearSearch,
  onShowAll,
}: AreaPickerProps) {
  const plan = useMigrateSelectionStore((s) => s.plan)
  const togglePlanAsset = useMigrateSelectionStore((s) => s.togglePlanAsset)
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
    body: (
      <span className="flex flex-col items-start gap-2">
        <span>
          {asset.classical} → {asset.target}
        </span>
        <span>{domainProductCount(asset.id).toLocaleString('en-GB')} catalogue products</span>
        <RoleButton
          dense
          aria-label={
            plan.includes(asset.id)
              ? `Remove ${asset.label} from plan`
              : `Add ${asset.label} to plan`
          }
          aria-pressed={plan.includes(asset.id)}
          onClick={() => togglePlanAsset(asset.id)}
        >
          {plan.includes(asset.id) ? 'Remove from plan' : 'Add to plan'}
        </RoleButton>
      </span>
    ),
    action: {
      label: 'Open area ›',
      ariaLabel: `Open area ${asset.label}`,
      onClick: () => onSelect(asset.id),
    },
  }))

  return assetCards.length === 0 ? (
    <CardGrid
      title="Pick an area"
      cards={[]}
      status="empty"
      emptyThing="areas"
      activeFilter={searchText ? `Search: ${searchText}` : undefined}
      onClearFilters={onClearSearch}
    />
  ) : (
    <CardGrid
      title="Pick an area"
      hideTitle={false}
      aside={
        <>
          <span>
            {assetCards.length} of {REPLACE_ASSETS.length} areas
          </span>
          {onShowAll && (
            <RoleButton dense onClick={onShowAll}>
              Show all areas
            </RoleButton>
          )}
        </>
      }
      cards={assetCards}
    />
  )
}
