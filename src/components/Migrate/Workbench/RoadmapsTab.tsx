// SPDX-License-Identifier: AGPL-3.0-only
//
// Vendor roadmaps: one list of every vendor that publishes a roadmap (or has an analysis), in the
// UX grammar's parts and blocks. Filter row (E) with the support facet and search, a record list
// (block 1) or table (block 2) 25 rows at a time, and the one record viewer (H) for the vendor or
// one of its products. It replaces the 139 vendor cards and their product expanders.

import { useCallback, useMemo, useState } from 'react'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import {
  crossSourceEnrichmentForRoadmap,
  enrichmentByVendorId,
  enrichmentForRoadmap,
} from '@/data/vendorRoadmapEnrichmentData'
import { vendorMap, softwareData } from '@/data/migrateData'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { formatDate, formatNumberOrMissing } from '@/lib/format'
import {
  Chip,
  DataTable,
  EmptyState,
  FilterRow,
  RecordList,
  RecordViewer,
  goPath,
  metaDate,
  verbLabel,
  type FacetOption,
  type ViewerRecord,
} from '@/components/grammar'
import { VendorRoadmapPanel } from '../VendorRoadmapPanel'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { ProductDetail } from './ProductDetail'
import { resolveProductRef, resolveVendorRef, vendorHasRoadmapCard } from './workbenchCatalog'
import {
  SUPPORT_WORDS,
  emptyEntriesFor,
  roadmapEntries,
  supportCounts,
  supportFromSlug,
  supportSlug,
  type RoadmapEntry,
} from './roadmapEntries'
import { productViewerRecord, vendorViewerRecord } from './migrateViewerRecords'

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

// Vendors present only via enrichment (no real published roadmap page), counted separately so the
// headline does not conflate the two.
const enrichmentOnlyCount = [...enrichmentByVendorId.keys()].filter(
  (id) => !roadmapByVendorId.has(id)
).length

interface RoadmapsTabProps {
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
  focusVendorId,
  focusKey,
  openRef,
  onOpenChange,
  support: supportProp,
  onSupportChange,
}: RoadmapsTabProps = {}) {
  const selectedProductIds = useSelectedProductIds()
  const askAssistant = useAskAssistant()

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
  useScrollToDeepLinkTarget(
    openTarget ? `${focusKey ?? ''}:${openToken}` : null,
    openTarget ? deepLinkSelector(openTarget.id) : null
  )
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
  const [view, setView] = useState<'cards' | 'table'>('cards')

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

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ordered.filter(
      (e) =>
        (!supportWord || e.support === supportWord) &&
        (!q || e.vendorName.toLowerCase().includes(q) || e.vendorId.toLowerCase().includes(q))
    )
  }, [ordered, query, supportWord])

  const facets: FacetOption[] = SUPPORT_WORDS.map((w) => ({
    slug: supportSlug(w),
    label: w,
    count: counts[w],
  }))
  const activeFilter = [
    supportWord ? `Support: ${supportWord}` : null,
    query.trim() ? `Search: ${query.trim()}` : null,
  ]
    .filter(Boolean)
    .join(' · ')
  const clearFilters = () => {
    setSupport(null)
    setQuery('')
  }

  // ── The viewer's record ──
  const viewerRecord = useMemo<ViewerRecord | null>(() => {
    if (!openTarget) return null
    if (openTarget.kind === 'product') {
      const product = softwareData.find((p) => p.productId === openTarget.id)
      return product
        ? productViewerRecord(product, { detail: <ProductDetail product={product} /> })
        : null
    }
    const vendorId = openTarget.id
    const roadmaps = roadmapByVendorId.get(vendorId) ?? []
    const vendorEnrichments = enrichmentByVendorId.get(vendorId) ?? []
    const website = vendorMap.get(vendorId)?.website
    return vendorViewerRecord(vendorId, {
      detail:
        roadmaps.length > 0 || vendorEnrichments.length > 0 ? (
          <div className="flex flex-col gap-4">
            {roadmaps.length > 0 ? (
              roadmaps.map((r) => (
                <VendorRoadmapPanel
                  key={r.compositeId}
                  roadmap={r}
                  enrichment={enrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
                  crossSource={crossSourceEnrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
                />
              ))
            ) : (
              <VendorRoadmapPanel roadmap={undefined} enrichment={vendorEnrichments[0]} />
            )}
          </div>
        ) : (
          <EmptyState thing="roadmaps" reason="not-recorded" />
        ),
      sourceAndTrust: website ? (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="type-small text-primary-legible underline underline-offset-2"
        >
          {verbLabel('source')}
        </a>
      ) : undefined,
    })
  }, [openTarget])

  const openTag = openTarget?.id ?? null
  const rowOf = (e: RoadmapEntry) => ({
    tag: e.vendorId,
    title: e.vendorName,
    meta: [
      myVendorIds.has(e.vendorId) ? 'Your vendor' : null,
      e.empty ? 'No published roadmap or enrichment data yet.' : metaDate('Verified', e.verified),
      `${e.productCount} ${e.productCount === 1 ? 'product' : 'products'}`,
    ]
      .filter((m): m is string => Boolean(m))
      .slice(0, 2),
    chips: <Chip family="support" word={e.support} />,
  })

  return (
    <div className="flex flex-col gap-4" data-deeplink-id={openTag ?? undefined}>
      <p className="type-small text-muted-foreground">
        <span className="text-foreground">{roadmapByVendorId.size}</span> vendors with a published
        PQC roadmap
        {enrichmentOnlyCount > 0 && (
          <>
            {' '}
            · <span className="text-foreground">{enrichmentOnlyCount}</span> more with
            enrichment-derived info only
          </>
        )}
        {COMMITTED_VENDOR_COUNT > 0 && (
          <>
            {' '}
            · of <span className="text-foreground">{COMMITTED_VENDOR_COUNT}</span> vendors with a
            stated PQC commitment
          </>
        )}
        . Published-roadmap rows link to public evidence. Enrichment-only cards summarize extracted
        context and are not themselves vendor roadmaps. Counts describe this catalog—not the whole
        market—and source claims should be rechecked before use.
      </p>

      <FilterRow
        facetKey="support"
        facets={facets}
        value={supportWord ? supportSlug(supportWord) : null}
        onFacetChange={setSupport}
        search={{ value: query, onChange: setQuery, label: 'Filter vendor roadmaps' }}
        view={{ value: view, onChange: setView }}
      />

      {openNotFound && dismissedNotice !== openToken && (
        <DeepLinkNotice
          kind="not-found"
          message={`No vendor roadmap matching “${openToken}” — it may not be a product with a published vendor roadmap.`}
          onDismiss={() => setDismissedNotice(openToken)}
        />
      )}

      {view === 'cards' ? (
        <RecordList
          title="Vendor roadmaps"
          hideTitle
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
          hideTitle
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
              render: (e) => <Chip family="support" word={e.support} />,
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

      <RecordViewer
        record={viewerRecord}
        onClose={() => setOpen(null)}
        onAskAssistant={() => viewerRecord && askAssistant(viewerRecord.title ?? viewerRecord.tag)}
        onCopyLink={(tag) => {
          void navigator.clipboard?.writeText(`${window.location.origin}${goPath(tag)}`)
        }}
        onOpenRelated={setOpen}
        className="z-panel md:z-panel"
      />
    </div>
  )
}
