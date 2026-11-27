// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import type { PersonaId } from '@/data/learningPersonas'
import {
  REPLACE_ASSETS,
  DOMAINS,
  DECISIONS,
  type DomainId,
  type ReplaceAsset,
} from '@/data/migrationAssets'
import { deprecatedProductCount } from '@/data/migrateData'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { logMigrateAction } from '@/utils/analytics'
import { formatDate } from '@/lib/format'
import { Chip, DataTable, FilterRow, RoleButton, type FacetOption } from '@/components/grammar'
import { AreaPicker } from './AreaPicker'
import { MigrateRecordViewer } from './MigrateRecordViewer'
import {
  productsForDomain,
  filterProducts,
  applyProductFacets,
  NO_FACETS,
  type ProductFacets,
} from './workbenchCatalog'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { getCertsForProduct } from '@/data/certificationXrefData'
import { HYBRID_FACET_LABEL, type HybridFacet } from '@/data/hybridSupport'
import { FilterDropdown } from '../../common/FilterDropdown'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import {
  parseFacets,
  pqcOfSupportSlug,
  supportSlugOfPqc,
  type ReplaceViewState,
} from './replaceTabParams'
import { productFipsBadge, productSupportWord } from './productStatus'
import { SUPPORT_WORDS, supportSlug } from './roadmapEntries'

const ASSET_BY_ID = new Map<string, ReplaceAsset>(REPLACE_ASSETS.map((a) => [a.id, a]))

const hasCertLink = (p: SoftwareItem) => getCertsForProduct(p.productId, p.softwareName).length > 0

interface ReplaceTabProps {
  persona: PersonaId | null
  /** Optional domain to pre-select (e.g. a sim catalog step opening 'discovery'). */
  initialDomain?: DomainId
  /** Optional text to pre-fill the in-domain filter with — added 2026-07-16
   *  (migrate-process remediation Phase 5, U8) so the /migrate?product=<name>
   *  deep link (from ProductDetail's Endorse/Flag buttons) actually lands on
   *  the right row instead of a default, unfiltered tab. */
  initialFilter?: string
  /** Optional exact product_id allow-list — added 2026-07-30 for the leader-
   *  detail "view N open-source projects" deep link (/migrate?productIds=a,b).
   *  Takes over from initialFilter's fuzzy text match entirely when present,
   *  since the caller already knows the exact ids (leader.migrateCatalogRefs). */
  initialProductIds?: string[]
  /** Empty-domain dead end (fix #6) routes here — MigrationWorkbench wires this
   *  to its own "Vendor roadmaps" tab. */
  onGoToRoadmaps?: () => void
  /** Identity of the active ?product=/?productIds= deep link (changes per link,
   *  so the same product linked twice still re-expands and re-scrolls). */
  deepLinkKey?: string
  /** The single deep-linked product to auto-expand, scroll to and highlight. */
  expandProductId?: string
  /** The reader changed the view themselves — picked a domain (always), or
   *  collapsed the linked row / edited the filter or facets while a link was
   *  active. The parent drops the one-off link params and writes ?domain=
   *  (null = reset to the default, which clears it). Deep-link PR 2. */
  onViewChange?: (domain: DomainId | null, state?: ReplaceViewState) => void
  /** The reader's own text filter (?rq=) and facets (?facet=) from the URL —
   *  seed the view on mount and re-sync it when the URL changes (Back, a
   *  second link). Undefined when embedded. */
  urlFilter?: string
  urlFacets?: string
  /** The support facet (?support=) from the URL, with the same rule. */
  urlSupport?: string
  /** The reader edited the text filter or facets while NO deep link is
   *  active — the parent mirrors them to ?rq= / ?facet= (replace). With a
   *  link active the same state rides on onViewChange instead, so both land
   *  in ONE URL write. */
  onFilterStateChange?: (state: ReplaceViewState) => void
  /** The product named by the URL's ?product= right now (resolved id) — a
   *  Back that removes it collapses the row that was opened. */
  openProductId?: string
  /** A row expanded by hand (parent pushes ?product=<id>). */
  onProductOpen?: (productId: string, domain: DomainId) => void
  /** A row collapsed by hand (parent drops ?product= if it names it). */
  onProductClose?: (productId: string) => void
}

export function ReplaceTab({
  persona,
  initialDomain,
  initialFilter,
  initialProductIds,
  onGoToRoadmaps,
  deepLinkKey,
  expandProductId,
  onViewChange,
  urlFilter,
  urlFacets,
  urlSupport,
  onFilterStateChange,
  openProductId,
  onProductOpen,
  onProductClose,
}: ReplaceTabProps) {
  const plan = useMigrateSelectionStore((s) => s.plan)
  const choice = useMigrateSelectionStore((s) => s.choice)
  const togglePlanAsset = useMigrateSelectionStore((s) => s.togglePlanAsset)
  const chooseProduct = useMigrateSelectionStore((s) => s.chooseProduct)

  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(initialDomain ?? 'tls')
  // The open product (the record viewer): the address when the page owns it, else this tab's own.
  const [localOpen, setLocalOpen] = useState<string | null>(null)
  const [filter, setFilter] = useState(initialFilter ?? urlFilter ?? '')
  const [productIdFilter, setProductIdFilter] = useState<string[] | undefined>(initialProductIds)
  const [facets, setFacets] = useState<ProductFacets>(() =>
    urlFacets || urlSupport ? parseFacets(urlFacets, urlSupport) : NO_FACETS
  )
  // Follow ?rq= / ?facet= when they change under a mounted tab (Back/Forward,
  // a second shared link). Our own edits write exactly the value they set,
  // so they are a no-op here; keyed on the raw strings so a deep link's own
  // filter (?q=, ?product=) is never overwritten unless these change.
  useEffect(() => {
    if (urlFilter === undefined) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync
    setFilter((prev) => (prev === urlFilter ? prev : urlFilter))
  }, [urlFilter])
  // Facets follow the URL only when ?facet= is PRESENT: in-app links never
  // carry it, and the reader's facets must survive those (a link that they
  // hide is revealed with an Undo instead — see the deep-link effect below).
  useEffect(() => {
    if (!urlFacets && !urlSupport) return
    const next = parseFacets(urlFacets, urlSupport)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync
    setFacets((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
  }, [urlFacets, urlSupport])
  // Facets the reader had before a deep link widened them (Undo restores them).
  const [facetsBeforeLink, setFacetsBeforeLink] = useState<ProductFacets | null>(null)
  const facetsRef = useRef(facets)
  const urlFilterRef = useRef(urlFilter)
  useEffect(() => {
    urlFilterRef.current = urlFilter
  }, [urlFilter])
  useEffect(() => {
    facetsRef.current = facets
  }, [facets])

  // FIXED 2026-07-16 (Phase 5, U8 — caught by a failing regression test):
  // ReplaceTab is already mounted (tab defaults to 'replace') by the time
  // MigrationWorkbench's ?product= effect resolves the domain/filter a
  // render later, so useState's initial value never saw them — a
  // useState(initialFilter ?? '') initializer only runs on first mount.
  // Sync explicitly instead, once these actually arrive.
  // Domain on its own dependency (PR 2): it also follows ?domain=, and a link
  // being consumed must not re-apply the URL's previous domain for the one
  // render in which the router has not committed the new URL yet.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync when a linked/URL domain arrives
    if (initialDomain) setSelectedDomain(initialDomain)
  }, [initialDomain])
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync when the deep-link values arrive, not on every parent re-render (same pattern as the ?share=/?product= effects in MigrationWorkbench.tsx) */
    if (initialFilter) setFilter(initialFilter)
    // PR 2: a link that carries no id set (?q=, ?layer=, ?domain=) must not
    // inherit the previous link's exact-id filter or text.
    if (deepLinkKey && !initialProductIds) {
      setProductIdFilter(undefined)
      // ?domain= alone is a link too: keep the reader's own ?rq= text.
      if (!initialFilter) setFilter(urlFilterRef.current ?? '')
    }
    if (initialProductIds) {
      setProductIdFilter(initialProductIds)
      setFilter('')
      // Deep-link remediation PR 1: a linked product hidden by the reader's
      // own facet picks is revealed by clearing the facets (the only thing
      // that can hide an exact-id match), with an Undo to restore them.
      const current = facetsRef.current
      if (initialDomain && Object.values(current).some((v) => v !== 'all')) {
        const wanted = new Set(initialProductIds)
        const targets = productsForDomain(initialDomain).filter((p) => wanted.has(p.productId))
        if (applyProductFacets(targets, current, hasCertLink).length < targets.length) {
          setFacetsBeforeLink(current)
          setFacets(NO_FACETS)
        }
      }
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [initialDomain, initialFilter, initialProductIds, deepLinkKey])

  // Any reader-driven change of domain / filter / facets ends the deep-linked view.
  // The reader's current filter/facets ride along so the URL stays in step.
  const consumeDeepLink = (state: ReplaceViewState = { filter, facets }) => {
    if (deepLinkKey) onViewChange?.(selectedDomain, state)
  }
  // Filter/facet edit: one URL write either way (see onFilterStateChange).
  const reportFilterState = (state: ReplaceViewState) => {
    if (deepLinkKey) consumeDeepLink({ filter, facets, ...state })
    else onFilterStateChange?.(state)
  }

  const onSelect = (d: DomainId) => {
    setSelectedDomain(d)
    setFilter('')
    setProductIdFilter(undefined)
    onViewChange?.(d, { filter: '' })
  }

  // A catalog-wide product search (the area picker's search box) jumping
  // straight to one specific product — set its domain AND narrow the list to
  // just that product, rather than landing on the domain's full, unfiltered list.
  const onSelectProduct = (d: DomainId, productId: string) => {
    setSelectedDomain(d)
    setFilter('')
    setProductIdFilter([productId])
    onViewChange?.(d, { filter: '' })
  }

  const setFacet = (next: (f: ProductFacets) => ProductFacets) => {
    const nextFacets = next(facets)
    setFacets(nextFacets)
    setFacetsBeforeLink(null)
    reportFilterState({ facets: nextFacets })
  }

  const asset = selectedDomain ? (ASSET_BY_ID.get(selectedDomain) ?? null) : null
  const products = useMemo(
    () => (selectedDomain ? productsForDomain(selectedDomain) : []),
    [selectedDomain]
  )
  const filtered = useMemo(
    () =>
      applyProductFacets(filterProducts(products, filter, productIdFilter), facets, hasCertLink),
    [products, filter, productIdFilter, facets]
  )

  // With the address in charge (the page passes onProductOpen) the open product is ?open=; Back
  // that drops it closes the viewer. Embedded, the tab keeps it itself.
  const viewerTag = onProductOpen
    ? (openProductId ?? expandProductId ?? null)
    : (localOpen ?? expandProductId ?? null)
  const openProduct = (tag: string) => {
    setLocalOpen(tag)
    if (selectedDomain) onProductOpen?.(tag, selectedDomain)
  }
  const closeViewer = () => {
    const closing = viewerTag
    setLocalOpen(null)
    if (closing) onProductClose?.(closing)
  }

  const supportCounts = useMemo(() => {
    const out = Object.fromEntries(SUPPORT_WORDS.map((w) => [w, 0])) as Record<
      (typeof SUPPORT_WORDS)[number],
      number
    >
    for (const p of products) out[productSupportWord(p)] += 1
    return out
  }, [products])
  const supportFacets: FacetOption[] = SUPPORT_WORDS.map((w) => ({
    slug: supportSlug(w),
    label: w,
    count: supportCounts[w],
  }))
  const activeFilterText = [
    filter.trim() ? `Search: ${filter.trim()}` : null,
    ...Object.entries(facets)
      .filter(([, v]) => v !== 'all')
      .map(([k, v]) => `${k}: ${v}`),
  ]
    .filter(Boolean)
    .join(' · ')
  const clearAllFilters = () => {
    setFilter('')
    setProductIdFilter(undefined)
    setFacets(NO_FACETS)
    setFacetsBeforeLink(null)
    reportFilterState({ filter: '', facets: NO_FACETS })
  }

  return (
    <div className="flex flex-col gap-4">
      <AreaPicker
        persona={persona}
        selectedDomain={selectedDomain}
        onSelect={onSelect}
        onSelectProduct={onSelectProduct}
      />

      <div className="min-w-0">
        {asset ? (
          <>
            <AssetDetailCard
              asset={asset}
              inPlan={plan.includes(asset.id)}
              onToggle={() => togglePlanAsset(asset.id)}
            />
            {(asset.decision === 'mitigate' || asset.decision === 'roadmap') && (
              <div className="mt-3">
                <GapCard asset={asset} hasCandidates={products.length > 0} />
              </div>
            )}
          </>
        ) : selectedDomain ? (
          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="type-section-title">{DOMAINS[selectedDomain].label}</h2>
            <p className="mt-1 type-small text-muted-foreground">
              Foundational building blocks &amp; tooling — browse the full set below.
            </p>
          </div>
        ) : null}

        {selectedDomain && (
          <div className="mt-4 flex flex-col gap-3">
            <FilterRow
              facetKey="support"
              facets={supportFacets}
              value={facets.pqc === 'all' ? null : supportSlugOfPqc(facets.pqc)}
              onFacetChange={(slug) => setFacet((f) => ({ ...f, pqc: pqcOfSupportSlug(slug) }))}
              search={{
                value: filter,
                label: 'Filter products',
                onChange: (v) => {
                  setFilter(v)
                  // Typing a fresh search must win over a stale deep-link id set —
                  // filterProducts() would otherwise keep ignoring it.
                  setProductIdFilter(undefined)
                  reportFilterState({ filter: v })
                },
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <FilterDropdown
                size="sm"
                ariaLabel="Filter by catalogue population"
                defaultLabel="All products"
                items={[
                  { id: 'pqc_relevant', label: 'PQC capability or plan' },
                  { id: 'migration_baseline', label: 'Migration baseline (no confirmed PQC)' },
                ]}
                selectedId={facets.population === 'all' ? 'All' : facets.population}
                onSelect={(id) =>
                  setFacet((f) => ({
                    ...f,
                    population: (id === 'All' || !id ? 'all' : id) as ProductFacets['population'],
                  }))
                }
              />
              <FilterDropdown
                size="sm"
                ariaLabel="Filter by certification link"
                defaultLabel="Any certification"
                items={[
                  { id: 'linked', label: 'Has a certification link' },
                  { id: 'none', label: 'No certification link' },
                ]}
                selectedId={facets.certified === 'all' ? 'All' : facets.certified}
                onSelect={(id) =>
                  setFacet((f) => ({
                    ...f,
                    certified: (id === 'All' || !id ? 'all' : id) as ProductFacets['certified'],
                  }))
                }
              />
              <FilterDropdown
                size="sm"
                ariaLabel="Filter by hybrid support"
                defaultLabel="Any hybrid support"
                items={(Object.keys(HYBRID_FACET_LABEL) as HybridFacet[]).map((id) => ({
                  id,
                  label: HYBRID_FACET_LABEL[id],
                }))}
                selectedId={facets.hybrid === 'all' ? 'All' : facets.hybrid}
                onSelect={(id) =>
                  setFacet((f) => ({
                    ...f,
                    hybrid: (id === 'All' || !id ? 'all' : id) as ProductFacets['hybrid'],
                  }))
                }
              />
            </div>
            {facetsBeforeLink && (
              <DeepLinkNotice
                kind="widened"
                message="The linked product was hidden by your filters, so they were cleared to show it."
                onUndo={() => {
                  setFacets(facetsBeforeLink)
                  setFacetsBeforeLink(null)
                  // Restoring facets is not "moving on" — the link stays.
                  onFilterStateChange?.({ facets: facetsBeforeLink })
                }}
                onDismiss={() => setFacetsBeforeLink(null)}
              />
            )}
            {deprecatedProductCount > 0 && (
              <p className="type-small text-muted-foreground">
                {deprecatedProductCount} additional catalog{' '}
                {deprecatedProductCount === 1 ? 'entry is' : 'entries are'} currently hidden pending
                downloadable proof.
              </p>
            )}

            {products.length === 0 ? (
              <DataTable
                title={asset ? 'Products that replace this' : 'Products'}
                columns={[{ key: 'softwareName', header: 'Product' }]}
                rows={[]}
                getTag={(p: SoftwareItem) => p.productId}
                onOpen={() => {}}
                emptyThing="products mapped here"
                onSuggest={
                  onGoToRoadmaps
                    ? () => {
                        logMigrateAction(
                          'Check Vendor Roadmaps Instead',
                          selectedDomain ?? undefined
                        )
                        onGoToRoadmaps()
                      }
                    : undefined
                }
              />
            ) : (
              <DataTable
                title={`${asset ? 'Products that replace this' : 'Products'} · ${products.length} in catalog`}
                rows={filtered}
                pageSize={25}
                getTag={(p) => p.productId || p.softwareName}
                onOpen={openProduct}
                openTag={viewerTag}
                emptyThing="products"
                activeFilter={activeFilterText || undefined}
                onClearFilters={clearAllFilters}
                columns={[
                  { key: 'softwareName', header: 'Product', phone: 'title' },
                  { key: 'categoryName', header: 'Category', phone: 'meta' },
                  {
                    key: 'support',
                    header: 'Support',
                    phone: 'status',
                    render: (p) => <Chip family="support" word={productSupportWord(p)} />,
                  },
                  {
                    key: 'fips',
                    header: 'FIPS 140-3',
                    render: (p) => {
                      const fips = productFipsBadge(p)
                      return fips ? <Chip family="category" word={fips.label} /> : null
                    },
                  },
                  {
                    key: 'verified',
                    header: 'Verified',
                    phone: 'meta',
                    render: (p) =>
                      p.lastVerifiedDate ? formatDate(p.lastVerifiedDate, 'day') : 'Not recorded',
                  },
                  {
                    key: 'choose',
                    header: 'Plan',
                    render: (p) => (
                      <ChooseButton
                        product={p}
                        chosen={(choice[selectedDomain] ?? []).includes(p.softwareName)}
                        onChoose={() => chooseProduct(selectedDomain, p.softwareName)}
                      />
                    ),
                  },
                ]}
              />
            )}
          </div>
        )}
      </div>

      <MigrateRecordViewer
        tag={viewerTag}
        onOpen={(tag) => (tag ? openProduct(tag) : closeViewer())}
        productActions={(product) => (
          <ChooseButton
            product={product}
            chosen={(choice[selectedDomain ?? 'tls'] ?? []).includes(product.softwareName)}
            onChoose={() => selectedDomain && chooseProduct(selectedDomain, product.softwareName)}
          />
        )}
      />
    </div>
  )
}

/** Choose a product for the plan, or take it out: one button wherever a product is listed. */
function ChooseButton({
  product,
  chosen,
  onChoose,
}: {
  product: SoftwareItem
  chosen: boolean
  onChoose: () => void
}) {
  return (
    <RoleButton
      dense
      emphasis={chosen ? 'secondary' : 'quiet'}
      aria-pressed={chosen}
      onClick={(e) => {
        e.stopPropagation()
        onChoose()
      }}
      onKeyDown={(e) => e.stopPropagation()}
      aria-label={
        chosen ? `Remove ${product.softwareName} from plan` : `Choose ${product.softwareName}`
      }
    >
      {chosen ? 'In plan' : 'Choose'}
    </RoleButton>
  )
}

function AssetDetailCard({
  asset,
  inPlan,
  onToggle,
}: {
  asset: ReplaceAsset
  inPlan: boolean
  onToggle: () => void
}) {
  const decision = DECISIONS[asset.decision]
  return (
    <div className="glass-panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="type-section-title">{asset.label}</h2>
          <Chip family="category" word={decision.label} />
        </div>
        <RoleButton
          emphasis={inPlan ? 'secondary' : 'primary'}
          onClick={onToggle}
          aria-pressed={inPlan}
          aria-label={inPlan ? `Remove ${asset.label} from plan` : `Add ${asset.label} to plan`}
        >
          {inPlan ? 'In your plan' : 'Add to plan'}
        </RoleButton>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground">{asset.where}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          {asset.classical}
        </span>
        <ArrowRight size={14} className="text-muted-foreground" aria-hidden />
        <span className="rounded-md border border-status-success/30 bg-status-success/10 px-2 py-0.5 font-mono text-[11px] text-status-success">
          {asset.target}
        </span>
        <span className="ml-auto text-[11px] text-muted-foreground">Illustrative action</span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-foreground/80">{asset.note}</p>
    </div>
  )
}

function GapCard({ asset, hasCandidates }: { asset: ReplaceAsset; hasCandidates: boolean }) {
  const isRoadmap = asset.decision === 'roadmap'
  const decision = DECISIONS[asset.decision]
  const toneClass = isRoadmap
    ? { border: 'border-status-warning/40', bg: 'bg-status-warning/5', text: 'text-status-warning' }
    : { border: 'border-status-error/40', bg: 'bg-status-error/5', text: 'text-status-error' }

  return (
    <div className={`rounded-xl border border-dashed ${toneClass.border} ${toneClass.bg} p-4`}>
      <div className={`flex items-center gap-2 ${toneClass.text}`}>
        <AlertTriangle size={16} aria-hidden />
        <span className="text-sm font-semibold">
          {isRoadmap ? 'Roadmap evidence needs review' : 'Use an interim-control discussion'}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{asset.note}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        Lands in Wave {asset.wave}, flagged{' '}
        <strong className={toneClass.text}>{decision.label}</strong>.
        {isRoadmap
          ? ' Check the vendor roadmaps tab and verify the current source before planning.'
          : hasCandidates &&
            ' Catalog candidates are listed below; validate suitability and current evidence.'}
      </p>
    </div>
  )
}
