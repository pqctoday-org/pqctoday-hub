// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The list-shape frame of a page (decisions 113 to 116). The page's header, notice band and tab bar
 * come from the page (`chrome`); a list fills the rest of the slots (the one filter row, filters in
 * force, At a glance tiles, the facet column, the main block, the closed sections). The frame builds
 * the desktop filter row (lens, pills, search) and the phone's Filters sheet from the same pieces,
 * so no page draws a row of its own. First used by Compliance, then Changelog and Revisions.
 */
import type { ReactNode } from 'react'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import {
  FacetColumn,
  FilterRow,
  ListPage,
  type ActiveFiltersProps,
  type FacetColumnGroup,
  type FacetOption,
  type FilterRowProps,
  type RoleNarrowing,
  type ShapeSection,
} from '@/components/grammar'

/** What the page gives every tab: the shared slots and the lens. */
export interface ListChrome {
  header: ReactNode
  notice: ReactNode
  tabs?: ReactNode
  /** The lens bar; `roleNarrows` says whether the Role pill is a live control on this tab (decision 47). */
  lensFor?: (roleNarrows: boolean) => ReactNode
  isPhone: boolean
  /** The phone gutter class of the page's root. */
  className?: string
  /** The one record viewer of the page (the framework viewer), shared by the tabs that open frameworks. */
  viewer?: ReactNode
  /** R-Next (ladder level 3): `NextAction` rendered after the main answer. */
  nextAction?: ReactNode
  /** The reader's role narrowing in force (the Role pill's preset), for the tabs where it is live. */
  role?: RoleNarrowing | null
}

export interface ListPills {
  facetKey: string
  /** The word before the pills ("Requires PQC"). */
  label: string
  facets: FacetOption[]
  value: string | null
  onChange: (slug: string | null) => void
  allLabel?: string
  maxVisible?: number
  /** A switch or toggles that sit with the pills but filter by another key. */
  extra?: ReactNode
}

export interface ListPageFrameProps {
  chrome: ListChrome
  /** The Role pill filters or orders this tab's list. */
  roleNarrows?: boolean
  /** A notice of the tab's own (a deep link widened a filter), after the page's notice band. */
  notice?: ReactNode
  pills?: ListPills
  search?: FilterRowProps['search']
  activeFilters?: ActiveFiltersProps
  tiles?: ReactNode
  facets?: FacetColumnGroup[]
  facetsLabel?: string
  main: ReactNode
  /** R-Next (ladder level 3): overrides `chrome.nextAction` for this tab when provided. */
  nextAction?: ReactNode
  sections?: ShapeSection[]
  viewer?: ReactNode
  /** Phone: the number on the Filters button when filters sit outside `activeFilters`. */
  activeFilterCount?: number
}

export function ListPageFrame({
  chrome,
  roleNarrows = false,
  notice,
  pills,
  search,
  activeFilters,
  tiles,
  facets,
  facetsLabel,
  main,
  nextAction,
  sections,
  viewer,
  activeFilterCount,
}: ListPageFrameProps) {
  const lens = chrome.lensFor?.(roleNarrows)
  const column = facets && facets.length > 0 ? <FacetColumn groups={facets} /> : null
  const pillRow = (withLens: boolean, withSearch: boolean) => (
    <FilterRow
      facetKey={pills?.facetKey ?? 'q'}
      label={pills?.label}
      lens={withLens ? lens : undefined}
      facets={pills?.facets ?? []}
      value={pills?.value ?? null}
      onFacetChange={pills?.onChange ?? (() => undefined)}
      allLabel={pills?.allLabel}
      maxVisible={pills?.maxVisible}
      extra={pills?.extra}
      search={withSearch ? search : undefined}
    />
  )
  const filtered = activeFilters?.filters.length ?? 0

  // Phone: one row, the Filters sheet button and the search; the lens, the pills and the column are in the sheet.
  const filters = chrome.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {lens}
            {pills ? pillRow(false, false) : null}
            {column}
          </>
        }
        activeFilterCount={activeFilterCount ?? filtered}
        onClearAll={activeFilters?.onClearAll ?? (() => undefined)}
      />
      {search && (
        <div className="min-w-0 flex-1">
          <FilterRow
            facetKey="q"
            facets={[]}
            value={null}
            onFacetChange={() => undefined}
            search={search}
          />
        </div>
      )}
    </div>
  ) : (
    pillRow(true, true)
  )

  return (
    <ListPage
      className={chrome.className}
      header={chrome.header}
      notice={
        notice ? (
          <>
            {chrome.notice}
            {notice}
          </>
        ) : (
          chrome.notice
        )
      }
      tabs={chrome.tabs}
      filters={filters}
      activeFilters={activeFilters}
      roleNarrowing={roleNarrows ? chrome.role : null}
      tiles={tiles}
      facets={chrome.isPhone ? undefined : column}
      facetsLabel={facetsLabel ?? 'Filter the list'}
      main={main}
      nextAction={nextAction ?? chrome.nextAction}
      sections={sections}
      viewer={viewer ?? chrome.viewer}
    />
  )
}
