// SPDX-License-Identifier: AGPL-3.0-only
//
// Vendor roadmaps: one list of every vendor that publishes a roadmap (or has an analysis), in the
// UX grammar's parts and blocks. Filter row (E) with the support facet and search, a record list
// (block 1) or table (block 2) 25 rows at a time, and the one record viewer (H) for the vendor or
// one of its products. It replaces the 139 vendor cards and their product expanders.

import { useCallback, useMemo, useState } from 'react'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import { enrichmentByVendorId } from '@/data/vendorRoadmapEnrichmentData'
import { vendorMap, softwareData } from '@/data/migrateData'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { formatDate, formatNumberOrMissing } from '@/lib/format'
import {
  Chip,
  DataTable,
  FacetColumn,
  FilterRow,
  ListPage,
  RecordList,
  StatTiles,
  ViewSwitch,
  metaDate,
  type FacetColumnGroup,
  type FacetOption,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { BARE_FRAME, NotMappedLens, type MigrateFrame } from './migrateFrame'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { MigrateRecordViewer } from './MigrateRecordViewer'
import { resolveProductRef, resolveVendorRef, vendorHasRoadmapCard } from './workbenchCatalog'
import {
  SUPPORT_WORDS,
  emptyEntriesFor,
  isPublishedRoadmapRow,
  roadmapEntries,
  supportCounts,
  supportFromSlug,
  supportSlug,
  type RoadmapEntry,
} from './roadmapEntries'

/** productId → vendorId, to resolve the user's cross-page product selection
 *  (see {@link useSelectedProductIds}) back to the vendors that own them. */
const VENDOR_ID_BY_PRODUCT_ID = new Map<string, string>(
  softwareData
    .filter((s): s is typeof s & { vendorId: string } => Boolean(s.vendorId))
    .map((s) => [s.productId, s.vendorId])
)

const ROADMAP_ENTRIES = roadmapEntries()

/**
 * Vendors that have publicly committed to PQC in some form — the honest denominator for "how much
 * of the field publishes a roadmap". The maintenance framework scores this source's completeness
 * as (vendors with a tracked roadmap row) / (vendors with a PQC commitment) and the ceiling is
 * structural: most vendors do not publish a PQC roadmap, and this catalogue is proof-gated, so a
 * row cannot exist without a real published document. The page says so rather than letting a bare
 * count read as the whole field.
 */
const COMMITTED_VENDOR_COUNT = [...vendorMap.values()].filter((vendor) =>
  ['Active', 'Partial', 'Announced'].includes(vendor.pqcCommitment)
).length

const hasPublishedRoadmap = (vendorId: string): boolean =>
  (roadmapByVendorId.get(vendorId) ?? []).some(isPublishedRoadmapRow)

const publishedRoadmapCount = ROADMAP_ENTRIES.filter((e) => hasPublishedRoadmap(e.vendorId)).length

// Vendors present only via enrichment (no real published roadmap page), counted separately so the
// headline does not conflate the two.
const enrichmentOnlyCount = ROADMAP_ENTRIES.filter(
  (e) => !hasPublishedRoadmap(e.vendorId) && enrichmentByVendorId.has(e.vendorId)
).length

interface RoadmapsTabProps {
  /** The header, notice band and tab strip the workbench fills once. */
  frame?: MigrateFrame
  /** ?vendor= deep link: this vendor's record opens in the viewer. */
  focusVendorId?: string
  /** Identity of that link — a second link to the same vendor re-applies. */
  focusKey?: string
  /** ?open=<tag>: a vendor id, or a product id (its record opens). */
  openRef?: string
  /** The reader opened a record (its tag) or closed the viewer (null). With it the address holds
   *  the open record (?open=); without it (embedded in the Simulation) the tab keeps it itself. */
  onOpenChange?: (tag: string | null) => void
  /** The support facet (?support=) and its change, with the same rule. */
  support?: string | null
  onSupportChange?: (slug: string | null) => void
}

export function RoadmapsTab({
  frame = BARE_FRAME,
  focusVendorId,
  focusKey,
  openRef,
  onOpenChange,
  support: supportProp,
  onSupportChange,
}: RoadmapsTabProps = {}) {
  const selectedProductIds = useSelectedProductIds()

  // ── The open record: the address when the page owns it, else this tab's own state ──
  const [localOpen, setLocalOpen] = useState<string | null>(null)
  const [seenFocus, setSeenFocus] = useState(focusKey)
  if (seenFocus !== focusKey) {
    setSeenFocus(focusKey)
    setLocalOpen(null)
  }
  const openToken = onOpenChange
    ? (openRef ?? focusVendorId ?? null)
    : (localOpen ?? focusVendorId ?? openRef ?? null)
  const openTarget = useMemo(() => {
    if (!openToken) return null
    const vendorId = resolveVendorRef(openToken)
    if (vendorId && vendorHasRoadmapCard(vendorId)) return { kind: 'vendor' as const, id: vendorId }
    const product = resolveProductRef(openToken)?.product
    if (product) return { kind: 'product' as const, id: product.productId }
    // A vendor of the reader's with no roadmap row still has a record to show.
    if (vendorId) return { kind: 'vendor' as const, id: vendorId }
    return null
  }, [openToken])
  const openNotFound = !!openToken && !openTarget
  const [dismissedNotice, setDismissedNotice] = useState<string | null>(null)
  const setOpen = useCallback(
    (tag: string | null) => {
      if (onOpenChange) onOpenChange(tag)
      else setLocalOpen(tag)
    },
    [onOpenChange]
  )

  // ── Filter state: the support facet, the search text, the view ──
  const [localSupport, setLocalSupport] = useState<string | null>(null)
  const supportSlugValue = onSupportChange ? (supportProp ?? null) : localSupport
  const supportWord = supportFromSlug(supportSlugValue)
  const setSupport = (slug: string | null) => {
    if (onSupportChange) onSupportChange(slug)
    else setLocalSupport(slug)
  }
  const [query, setQuery] = useState('')
  const [view, setView] = useState<'rows' | 'table'>('rows')
  // The evidence a vendor's row rests on: a published roadmap, or the analysis of other sources.
  const [basisFilter, setBasisFilter] = useState<'Published roadmap' | 'Enrichment only' | null>(
    null
  )

  const myVendorIds = useMemo(() => {
    const ids = new Set<string>()
    for (const productId of selectedProductIds) {
      const vendorId = VENDOR_ID_BY_PRODUCT_ID.get(productId)
      if (vendorId) ids.add(vendorId)
    }
    return ids
  }, [selectedProductIds])

  // The reader's vendors with no roadmap and no analysis stay on the list, as vendors with nothing
  // published yet: "does my vendor even have a public roadmap yet?" is the signal a planner needs.
  const emptyEntries = useMemo(() => emptyEntriesFor(myVendorIds), [myVendorIds])
  const all = useMemo<RoadmapEntry[]>(() => [...ROADMAP_ENTRIES, ...emptyEntries], [emptyEntries])
  const ordered = useMemo(
    () =>
      [...all].sort(
        (a, b) =>
          Number(myVendorIds.has(b.vendorId)) - Number(myVendorIds.has(a.vendorId)) ||
          a.vendorName.localeCompare(b.vendorName)
      ),
    [all, myVendorIds]
  )
  const counts = useMemo(() => supportCounts(all), [all])

  // A second chip says what the vendor's row rests on: a published roadmap, or only the analysis of
  // other sources. A vendor with neither (listed because the reader chose its products) has no chip.
  const basisOf = (e: RoadmapEntry): 'Published roadmap' | 'Enrichment only' | null => {
    if (hasPublishedRoadmap(e.vendorId)) return 'Published roadmap'
    return enrichmentByVendorId.has(e.vendorId) ? 'Enrichment only' : null
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ordered.filter(
      (e) =>
        (!supportWord || e.support === supportWord) &&
        (!basisFilter || basisOf(e) === basisFilter) &&
        (!q || e.vendorName.toLowerCase().includes(q) || e.vendorId.toLowerCase().includes(q))
    )
  }, [ordered, query, supportWord, basisFilter])

  const facets: FacetOption[] = SUPPORT_WORDS.map((w) => ({
    slug: supportSlug(w),
    label: w,
    count: counts[w],
  }))
  const activeFilter = [
    supportWord ? `Support: ${supportWord}` : null,
    basisFilter ? `Evidence: ${basisFilter}` : null,
    query.trim() ? `Search: ${query.trim()}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const clearFilters = () => {
    setSupport(null)
    setBasisFilter(null)
    setQuery('')
  }

  const openTag = openTarget?.id ?? null
  const chipsOf = (e: RoadmapEntry) => {
    const basis = basisOf(e)
    return (
      <>
        <Chip family="support" word={e.support} />
        {basis && <Chip family="category" word={basis} />}
      </>
    )
  }
  const rowOf = (e: RoadmapEntry) => ({
    tag: e.vendorId,
    title: e.vendorName,
    before: <Chip family="category" word="Vendor" />,
    meta: [
      myVendorIds.has(e.vendorId) ? 'Your vendor' : null,
      e.empty ? null : metaDate('Verified', e.verified),
      `${e.productCount} ${e.productCount === 1 ? 'product' : 'products'}`,
    ].filter((m): m is string => Boolean(m)),
    metaLimit: 3,
    // Line 2 ends with the roadmap's own title; a vendor with none says so.
    summary: e.empty
      ? 'No published roadmap or enrichment data yet.'
      : roadmapByVendorId.get(e.vendorId)?.find((r) => r.roadmapTitle)?.roadmapTitle || undefined,
    chips: chipsOf(e),
  })

  const searchProps = { value: query, onChange: setQuery, label: 'Filter vendor roadmaps' }
  const supportRow = (withLens: boolean, withSearch: boolean) => (
    <FilterRow
      facetKey="support"
      label="PQC support"
      lens={withLens ? <NotMappedLens /> : undefined}
      facets={facets}
      value={supportWord ? supportSlug(supportWord) : null}
      onFacetChange={setSupport}
      search={withSearch ? searchProps : undefined}
    />
  )
  const evidenceCount = (basis: 'Published roadmap' | 'Enrichment only') =>
    all.filter((e) => basisOf(e) === basis).length
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'evidence-type',
      title: 'Evidence type',
      items: (['Published roadmap', 'Enrichment only'] as const).map((basis) => ({
        id: basis,
        label: basis,
        count: evidenceCount(basis),
        pressed: basisFilter === basis,
        onToggle: (on: boolean) => setBasisFilter(on ? basis : null),
      })),
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the vendors" />
  const activeChips = [
    ...(supportWord
      ? [{ id: 'support', label: `Support: ${supportWord}`, onClear: () => setSupport(null) }]
      : []),
    ...(basisFilter
      ? [{ id: 'basis', label: `Evidence: ${basisFilter}`, onClear: () => setBasisFilter(null) }]
      : []),
    ...(query.trim()
      ? [{ id: 'q', label: `Search: ${query.trim()}`, onClear: () => setQuery('') }]
      : []),
  ]

  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            <NotMappedLens />
            {supportRow(false, false)}
            {facetColumn}
          </>
        }
        activeFilterCount={activeChips.length}
        onClearAll={clearFilters}
      />
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={searchProps}
        />
      </div>
    </div>
  ) : (
    supportRow(true, true)
  )

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="vendors and their roadmaps"
      info="Published-roadmap rows link to public evidence. Enrichment-only cards summarize extracted context and are not themselves vendor roadmaps. Counts describe this catalog—not the whole market—and source claims should be rechecked before use."
      tiles={[
        {
          id: 'published',
          value: String(publishedRoadmapCount),
          label: 'vendors with a published PQC roadmap',
          action: 'See the list ›',
          pressed: basisFilter === 'Published roadmap',
          onSelect: () =>
            setBasisFilter(basisFilter === 'Published roadmap' ? null : 'Published roadmap'),
        },
        ...(enrichmentOnlyCount > 0
          ? [
              {
                id: 'enrichment',
                value: String(enrichmentOnlyCount),
                label: 'more with enrichment-derived info only',
                action: 'See the list ›',
                pressed: basisFilter === 'Enrichment only',
                onSelect: () =>
                  setBasisFilter(basisFilter === 'Enrichment only' ? null : 'Enrichment only'),
              },
            ]
          : []),
        ...(COMMITTED_VENDOR_COUNT > 0
          ? [
              {
                id: 'committed',
                value: String(COMMITTED_VENDOR_COUNT),
                label: 'vendors with a stated PQC commitment',
                hint: 'the field this catalogue measures roadmaps against',
              },
            ]
          : []),
      ]}
    />
  )

  const viewTools = (
    <ViewSwitch
      options={[
        { value: 'rows', label: 'Rows' },
        { value: 'table', label: 'Table' },
      ]}
      value={view}
      onChange={setView}
    />
  )

  const main = (
    <>
      {openNotFound && dismissedNotice !== openToken && (
        <DeepLinkNotice
          kind="not-found"
          message={`No vendor roadmap matching “${openToken}” — it may not be a product with a published vendor roadmap.`}
          onDismiss={() => setDismissedNotice(openToken)}
        />
      )}

      {view === 'rows' ? (
        <RecordList
          title="Vendor roadmaps"
          hideTitle={false}
          aside={viewTools}
          rows={rows}
          total={rows.length}
          toRow={rowOf}
          onOpen={setOpen}
          openTag={openTag}
          emptyThing="vendors"
          activeFilter={activeFilter || undefined}
          onClearFilters={activeFilter ? clearFilters : undefined}
        />
      ) : (
        <DataTable
          title="Vendor roadmaps"
          hideTitle={false}
          aside={viewTools}
          rows={rows}
          pageSize={25}
          getTag={(e) => e.vendorId}
          onOpen={setOpen}
          openTag={openTag}
          emptyThing="vendors"
          activeFilter={activeFilter || undefined}
          onClearFilters={activeFilter ? clearFilters : undefined}
          columns={[
            { key: 'vendorName', header: 'Vendor', phone: 'title' },
            {
              key: 'support',
              header: 'Support',
              phone: 'status',
              render: chipsOf,
            },
            {
              key: 'productCount',
              header: 'Products',
              numeric: true,
              phone: 'meta',
              render: (e) => formatNumberOrMissing(e.productCount),
            },
            {
              key: 'verified',
              header: 'Verified',
              phone: 'meta',
              render: (e) => (e.verified ? formatDate(e.verified, 'day') : 'Not recorded'),
            },
          ]}
        />
      )}
    </>
  )

  return (
    <ListPage
      className={frame.className}
      header={frame.header}
      notice={frame.notice}
      tabs={frame.tabs}
      tabPanel={frame.tabPanel}
      filters={filters}
      activeFilters={{ filters: activeChips, onClearAll: clearFilters }}
      tiles={query.trim().length > 0 ? null : tiles}
      facets={frame.isPhone ? undefined : facetColumn}
      facetsLabel="Filter the vendors"
      main={main}
      viewer={<MigrateRecordViewer tag={openTag} onOpen={setOpen} />}
    />
  )
}
