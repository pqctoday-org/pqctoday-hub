// SPDX-License-Identifier: AGPL-3.0-only
import { ChartBlockBoundary as BlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { buildFlagUrl } from '@/utils/endorsement'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import {
  REPLACE_ASSETS,
  DOMAINS,
  DECISIONS,
  type DomainId,
  type ReplaceAsset,
} from '@/data/migrationAssets'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { logMigrateAction } from '@/utils/analytics'
import { formatDate } from '@/lib/format'
import {
  Chip,
  ChipRow,
  FacetColumn,
  FacetPill,
  FilterRow,
  LensBar,
  ListPage,
  MonoBox,
  RecordList,
  RoleButton,
  StatTiles,
  type FacetColumnGroup,
  type FacetOption,
  type ShapeSection,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { StickerCard } from '@/components/storybook'
import { deprecatedProductCount, vendorMap } from '@/data/migrateData'
import { AreaPicker } from './AreaPicker'
import type { MigrateFrame } from './migrateFrame'
import { HybridSupportBadges } from './HybridSupportBadges'
import { MtcSupportBadges } from './MtcSupportBadges'
import { proofFreshness } from './proofFreshness'
import { MigrateRecordViewer } from './MigrateRecordViewer'
import {
  allCatalogProducts,
  domainOfProduct,
  domainProductCount,
  productsInArea,
  productsForDomain,
  filterProducts,
  applyProductFacets,
  groupArchitectureVariants,
  NO_FACETS,
  type ProductFacets,
  type ProductListEntry,
} from './workbenchCatalog'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { getCertsForProduct } from '@/data/certificationXrefData'
import { HYBRID_FACET_LABEL, type HybridFacet } from '@/data/hybridSupport'
import { FilterDropdown } from '../../common/FilterDropdown'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import {
  CERT_SCHEMES,
  parseCertScheme,
  parseFacets,
  pqcOfSupportSlug,
  supportSlugOfPqc,
  type CertScheme,
  type ReplaceViewState,
} from './replaceTabParams'
import { productFipsBadge, productSupportWord, productVerificationBadge } from './productStatus'
import { supportSlug, type SupportWord } from './roadmapEntries'

const planningIssueUrl = buildFlagUrl({
  category: 'pqc-tool-endorsement',
  title: 'Migrate products failed to load',
  resourceType: 'Hub page',
  resourceId: 'Products',
  resourceDetails: 'The catalogue product list could not load.',
  pageUrl: '/migrate',
})

const ASSET_BY_ID = new Map<string, ReplaceAsset>(REPLACE_ASSETS.map((a) => [a.id, a]))

/** The support pills in the page mockup's order; a word with no product in the list is left out. */
const SUPPORT_PILL_ORDER: readonly SupportWord[] = [
  'Available',
  'Partial',
  'Planned',
  'PSK only',
  'Not determined',
  'None',
]

/** The four stat tiles over the catalogue: each filters the list it counts. */
const SUPPORT_TILES: { id: string; label: string; pqc: ProductFacets['pqc'] }[] = [
  { id: 'available', label: 'available', pqc: 'available' },
  { id: 'partial', label: 'partial', pqc: 'partial' },
  { id: 'planned', label: 'planned or on a roadmap', pqc: 'planned' },
  { id: 'unsupported', label: 'none or not determined (incl. PSK)', pqc: 'unsupported' },
]

const hasCertLink = (p: SoftwareItem) => getCertsForProduct(p.productId, p.softwareName).length > 0

interface ReplaceTabProps {
  /** The header, notice band and tab strip the workbench fills once. */
  frame: MigrateFrame
  /** Role-picked panels, as closed sections after the list. */
  roleSections?: ShapeSection[]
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
  /** The certificate scheme (?scheme=) from the URL, with the same rule. */
  urlScheme?: string
  /** The reader edited the text filter or facets while NO deep link is
   *  active — the parent mirrors them to ?rq= / ?facet= (replace). With a
   *  link active the same state rides on onViewChange instead, so both land
   *  in ONE URL write. */
  onFilterStateChange?: (state: ReplaceViewState) => void
  /** The product named by the URL's ?product= right now (resolved id) — a
   *  Back that removes it collapses the row that was opened. */
  openProductId?: string
  /** A row expanded by hand (parent pushes ?product=<id>). */
  onProductOpen?: (productId: string, domain?: DomainId) => void
  /** A row collapsed by hand (parent drops ?product= if it names it). */
  onProductClose?: (productId: string) => void
}

const CERT_SCHEME_LABEL: Record<Exclude<CertScheme, 'all'>, string> = {
  'fips140-3': 'FIPS 140-3',
  cavp: 'CAVP / ACVP PQC',
  cc: 'Common Criteria',
}

/** Only a certificate on record counts, and only of the scheme named: a FIPS 140-2 certificate is
 * not FIPS 140-3, and an algorithm certificate without a post-quantum algorithm is not a PQC one. */
function matchesCertScheme(p: SoftwareItem, scheme: CertScheme): boolean {
  if (scheme === 'all') return true
  return getCertsForProduct(p.productId, p.softwareName).some((c) =>
    scheme === 'fips140-3'
      ? c.certType === 'FIPS 140-3'
      : scheme === 'cavp'
        ? c.certType === 'ACVP' && !c.classicalOnly
        : c.certType === 'Common Criteria'
  )
}

export function ReplaceTab({
  frame,
  roleSections,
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
  urlScheme,
  onFilterStateChange,
  openProductId,
  onProductOpen,
  onProductClose,
}: ReplaceTabProps) {
  const plan = useMigrateSelectionStore((s) => s.plan)
  const choice = useMigrateSelectionStore((s) => s.choice)
  const togglePlanAsset = useMigrateSelectionStore((s) => s.togglePlanAsset)
  const chooseProduct = useMigrateSelectionStore((s) => s.chooseProduct)

  // No area is open until the reader (or a link) opens one: the page starts on the areas.
  const [selectedDomain, setSelectedDomain] = useState<DomainId | null>(initialDomain ?? null)
  // The persona whose narrowed set the reader cleared with the Role pill: tracking the persona,
  // not a boolean, brings narrowing back when another persona is chosen.
  const [dismissedFor, setDismissedFor] = useState<PersonaId | null>(null)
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
  const [certScheme, setCertScheme] = useState<CertScheme>(() => parseCertScheme(urlScheme))
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL→state sync
    if (urlScheme) setCertScheme(parseCertScheme(urlScheme))
  }, [urlScheme])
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
  const consumeDeepLink = (state: ReplaceViewState = { filter, facets, certScheme }) => {
    if (deepLinkKey) onViewChange?.(selectedDomain, state)
  }
  // Filter/facet edit: one URL write either way (see onFilterStateChange).
  const reportFilterState = (state: ReplaceViewState) => {
    if (deepLinkKey) consumeDeepLink({ filter, facets, certScheme, ...state })
    else onFilterStateChange?.(state)
  }

  const onSelect = (d: DomainId | null) => {
    setSelectedDomain(d)
    setProductIdFilter(undefined)
    if (d !== null) {
      // Opening a specific area starts with a clean in-area search.
      setFilter('')
      onViewChange?.(d, { filter: '', facets, certScheme })
    } else {
      // Clearing an active area chip preserves the reader's search query (?rq=).
      onViewChange?.(null, { filter, facets, certScheme })
    }
  }

  const setFacet = (next: (f: ProductFacets) => ProductFacets) => {
    const nextFacets = next(facets)
    setFacets(nextFacets)
    setFacetsBeforeLink(null)
    reportFilterState({ facets: nextFacets })
  }

  const chooseCertScheme = (next: CertScheme) => {
    setCertScheme(next)
    reportFilterState({ certScheme: next })
  }

  const asset = selectedDomain ? (ASSET_BY_ID.get(selectedDomain) ?? null) : null
  // The list: one area's products when an area is open, else the whole catalogue.
  // Cryptographic hardware includes HSMs so searching "HSM" inside Hardware never returns 0.
  const products = useMemo(() => {
    if (!selectedDomain) return allCatalogProducts
    return productsInArea(selectedDomain)
  }, [selectedDomain])
  const filtered = useMemo(
    () =>
      applyProductFacets(
        filterProducts(products, filter, productIdFilter),
        facets,
        hasCertLink
      ).filter((p) => matchesCertScheme(p, certScheme)),
    [products, filter, productIdFilter, facets, certScheme]
  )
  const groupedEntries = useMemo<ProductListEntry[]>(
    () =>
      productIdFilter
        ? filtered.map((p) => ({
            product: p,
            displayName: p.softwareName,
            variants: [p],
            variantLabels: [],
          }))
        : groupArchitectureVariants(filtered),
    [filtered, productIdFilter]
  )
  const categoryCount = useMemo(
    () => new Set(filtered.map((p) => p.categoryName || '')).size,
    [filtered]
  )

  // Role narrowing: on for the reader's role by default, shown as the Role pill, cleared with
  // "All roles". Researcher and curious readers have no narrowed set.
  const narrowed = useMemo(
    () => (persona ? REPLACE_ASSETS.filter((a) => a.focusPersonas.includes(persona)) : []),
    [persona]
  )
  const narrowingActive = narrowed.length > 0 && dismissedFor !== persona
  const q = filter.trim().toLowerCase()
  const areaIds = useMemo(
    () =>
      [...(narrowingActive ? narrowed : REPLACE_ASSETS)]
        .sort((a, b) => a.wave - b.wave)
        .filter((a) => !q || a.label.toLowerCase().includes(q))
        .map((a) => a.id),
    [narrowingActive, narrowed, q]
  )
  // With the address in charge (the page passes onProductOpen) the open product is ?open=; Back
  // that drops it closes the viewer. Embedded, the tab keeps it itself.
  const viewerTag = onProductOpen
    ? (openProductId ?? expandProductId ?? null)
    : (localOpen ?? expandProductId ?? null)
  const openProduct = (tag: string) => {
    setLocalOpen(tag)
    onProductOpen?.(tag, selectedDomain ?? undefined)
  }
  const closeViewer = () => {
    const closing = viewerTag
    setLocalOpen(null)
    if (closing) onProductClose?.(closing)
  }

  // Counts come from the same facet the pill and the tile set, so a pill's number is the list's length.
  const supportCount = (pqc: ProductFacets['pqc']): number =>
    applyProductFacets(products, { ...NO_FACETS, pqc }, hasCertLink).length
  const supportFacets: FacetOption[] = SUPPORT_PILL_ORDER.map((w) => ({
    slug: supportSlug(w),
    label: w,
    count: supportCount(pqcOfSupportSlug(supportSlug(w))),
  })).filter((f) => (f.count ?? 0) > 0 || f.slug === supportSlugOfPqc(facets.pqc))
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
    setCertScheme('all')
    setFacetsBeforeLink(null)
    reportFilterState({ filter: '', facets: NO_FACETS, certScheme: 'all' })
  }

  const productRow = (entry: ProductListEntry) => {
    const p = entry.product
    const isGrouped = entry.variants.length > 1
    const fips = productFipsBadge(p)
    const domain = domainOfProduct(p) ?? selectedDomain
    const vendor = p.vendorId ? vendorMap.get(p.vendorId) : undefined
    const proof = proofFreshness(p)
    const verification = productVerificationBadge(p)
    const certs = isGrouped
      ? new Set(
          entry.variants.flatMap((v) =>
            getCertsForProduct(v.productId, v.softwareName).map((c) => c.certId)
          )
        ).size
      : getCertsForProduct(p.productId, p.softwareName).length
    return {
      tag: p.productId || p.softwareName,
      title: entry.displayName,
      before: <Chip family="category" word="Product" />,
      // Line 2: category and version, the vendor, when it was last checked, then the one-line summary.
      meta: [
        [p.categoryName, p.latestVersion].filter(Boolean).join(' · '),
        vendor?.vendorDisplayName || vendor?.vendorName || '',
        p.lastVerifiedDate ? `Verified ${formatDate(p.lastVerifiedDate, 'day')}` : '',
      ].filter(Boolean),
      metaLimit: 3,
      summary: p.pqcSupport?.trim() || undefined,
      chips: (
        <>
          <Chip family="support" word={productSupportWord(p)} />
          {fips && <Chip family="category" word={fips.label} />}
          {isGrouped && <Chip family="category" word={`${entry.variants.length} CPU builds`} />}
        </>
      ),
      // Behind the row's expand: how the claim is backed, hybrid and Merkle Tree Certificate support,
      // the certificates, and grouped builds.
      details: (
        <>
          <ChipRow
            chips={[
              { family: 'evidence', word: verification.word, title: verification.title },
              { family: 'category', word: proof.label, title: proof.detail },
            ]}
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <HybridSupportBadges product={p} />
            <MtcSupportBadges product={p} />
            {certs > 0 && (
              <Chip family="category" word={`${certs} ${certs === 1 ? 'cert' : 'certs'}`} />
            )}
          </div>
          {isGrouped && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="type-small text-muted-foreground">CPU builds:</span>
              {entry.variants.map((variant, i) => (
                <RoleButton
                  key={variant.productId || variant.softwareName}
                  dense
                  emphasis="quiet"
                  onClick={(e) => {
                    e.stopPropagation()
                    openProduct(variant.productId || variant.softwareName)
                  }}
                >
                  {entry.variantLabels[i] ?? variant.softwareName}
                </RoleButton>
              ))}
            </div>
          )}
          <p className="type-small text-muted-foreground">
            {[p.categoryName, p.vendorId, proof.detail].filter(Boolean).join(' · ')}
          </p>
        </>
      ),
      actions: domain ? (
        <ChooseButton
          product={p}
          chosen={(choice[domain] ?? []).includes(p.softwareName)}
          onChoose={() => chooseProduct(domain, p.softwareName)}
        />
      ) : undefined,
    }
  }

  const tiles = SUPPORT_TILES.map((t) => ({
    id: t.id,
    label: t.label,
    value: supportCount(t.pqc).toLocaleString('en-GB'),
    action: 'Filter the list ›',
    pressed: facets.pqc === t.pqc,
    onSelect: () => setFacet((f) => ({ ...f, pqc: f.pqc === t.pqc ? 'all' : t.pqc })),
  }))

  const lensBar = (
    <LensBar
      dimensions={[
        {
          dimension: 'Role',
          available: true,
          options: [],
          value: null,
          // The reader's chosen role narrows the areas; the pill shows it and "All roles" clears it.
          control: (
            <FilterDropdown
              pill="Role"
              disabled={narrowed.length === 0}
              items={[
                { id: 'All', label: 'All roles' },
                ...(persona && narrowed.length > 0
                  ? [{ id: persona, label: PERSONAS[persona].label }]
                  : []),
              ]}
              selectedId={persona && narrowingActive ? persona : 'All'}
              onSelect={(id) => {
                if (id === 'All') {
                  logMigrateAction('See All Clicked', persona ?? undefined)
                  setDismissedFor(persona)
                } else setDismissedFor(null)
              }}
              defaultLabel="All roles"
              ariaLabel="Role"
            />
          ),
        },
        { dimension: 'Industry', available: false, options: [], value: null },
        { dimension: 'Geography', available: false, options: [], value: null },
        { dimension: 'NICE area', available: false, options: [], value: null },
        { dimension: 'Proficiency', available: false, options: [], value: null },
      ]}
      onChange={() => {}}
    />
  )

  const searchProps = {
    value: filter,
    label: 'Search migrate',
    onChange: (v: string) => {
      setFilter(v)
      // Typing a fresh search must win over a stale deep-link id set —
      // filterProducts() would otherwise keep ignoring it.
      setProductIdFilter(undefined)
      reportFilterState({ filter: v })
    },
  }
  const noExtra =
    facets.pqc === 'unsupported' ? (
      <FacetPill
        label="None or not determined (incl. PSK)"
        pressed
        onToggle={() => setFacet((f) => ({ ...f, pqc: 'all' }))}
      />
    ) : undefined
  const supportRow = (withLens: boolean, withSearch: boolean) => (
    <FilterRow
      facetKey="support"
      label="PQC support"
      lens={withLens ? lensBar : undefined}
      facets={supportFacets}
      value={facets.pqc === 'all' ? null : supportSlugOfPqc(facets.pqc)}
      onFacetChange={(slug) => setFacet((f) => ({ ...f, pqc: pqcOfSupportSlug(slug) }))}
      extra={noExtra}
      search={withSearch ? searchProps : undefined}
    />
  )

  // ── The facet column (desktop) and the Filters sheet (phone): the groups the row does not hold ──
  const facetOf = (patch: Partial<ProductFacets>) =>
    applyProductFacets(
      filterProducts(products, filter, productIdFilter),
      { ...facets, ...patch },
      hasCertLink
    ).length
  const choice3 = <K extends 'population' | 'certified' | 'hybrid'>(
    key: K,
    value: ProductFacets[K],
    label: string
  ) => ({
    id: `${key}-${String(value)}`,
    label,
    count: facetOf({ [key]: value } as Partial<ProductFacets>),
    pressed: facets[key] === value,
    onToggle: (on: boolean) =>
      setFacet((f) => ({ ...f, [key]: on ? value : 'all' }) as ProductFacets),
  })
  const allFoundationIds = (
    Object.values(DOMAINS) as { id: DomainId; label: string; kind: string }[]
  )
    .filter((d) => d.kind === 'foundation')
    .map((d) => d.id)
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'categories',
      title: 'Foundations & infrastructure',
      active: !!selectedDomain && allFoundationIds.includes(selectedDomain),
      items: allFoundationIds.map((id) => ({
        id,
        label: DOMAINS[id].label,
        count: domainProductCount(id),
        pressed: selectedDomain === id,
        onToggle: (on: boolean) => onSelect(on ? id : null),
      })),
    },
    {
      id: 'population',
      title: 'Population',
      items: [
        choice3('population', 'all', 'All products'),
        choice3('population', 'pqc_relevant', 'PQC capability or plan'),
        choice3('population', 'migration_baseline', 'Migration baseline (no confirmed PQC)'),
      ],
    },
    {
      id: 'certification',
      title: 'Certification link',
      active: facets.certified !== 'all' || certScheme !== 'all',
      items: [
        choice3('certified', 'linked', 'Has a certification link'),
        choice3('certified', 'none', 'No certification link'),
        ...CERT_SCHEMES.map((s) => ({
          id: `scheme-${s}`,
          label: CERT_SCHEME_LABEL[s],
          count: applyProductFacets(
            filterProducts(products, filter, productIdFilter),
            facets,
            hasCertLink
          ).filter((p) => matchesCertScheme(p, s)).length,
          pressed: certScheme === s,
          onToggle: (on: boolean) => chooseCertScheme(on ? s : 'all'),
        })),
      ],
    },
    {
      id: 'hybrid',
      title: 'Hybrid support',
      items: (Object.keys(HYBRID_FACET_LABEL) as HybridFacet[]).map((id) =>
        choice3('hybrid', id, HYBRID_FACET_LABEL[id])
      ),
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the products" />

  const activeChips: { id: string; label: string; onClear: () => void }[] = [
    ...(filter.trim()
      ? [
          {
            id: 'q',
            label: `Search: ${filter.trim()}`,
            onClear: () => {
              setFilter('')
              reportFilterState({ filter: '' })
            },
          },
        ]
      : []),
    ...(selectedDomain
      ? [
          {
            id: 'area',
            label: `Area: ${DOMAINS[selectedDomain].label}`,
            onClear: () => onSelect(null),
          },
        ]
      : []),
    ...(['population', 'certified', 'hybrid'] as const)
      .filter((k) => facets[k] !== 'all')
      .map((k) => ({
        id: k,
        label:
          k === 'population'
            ? `Population: ${facets.population === 'pqc_relevant' ? 'PQC capability or plan' : 'Migration baseline'}`
            : k === 'certified'
              ? `Certification: ${facets.certified === 'linked' ? 'has a link' : 'no link'}`
              : `Hybrid: ${HYBRID_FACET_LABEL[facets.hybrid as HybridFacet]}`,
        onClear: () => setFacet((f) => ({ ...f, [k]: 'all' })),
      })),
    ...(certScheme !== 'all'
      ? [
          {
            id: 'cert-scheme',
            label: `Certificate: ${CERT_SCHEME_LABEL[certScheme]}`,
            onClear: () => chooseCertScheme('all'),
          },
        ]
      : []),
  ]

  // Phone: one row, the Filters sheet and the search; the sheet holds the lens, the support pills
  // and the facet groups.
  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {lensBar}
            {supportRow(false, false)}
            {facetColumn}
          </>
        }
        activeFilterCount={activeChips.length + (facets.pqc === 'all' ? 0 : 1)}
        onClearAll={clearAllFilters}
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

  const isSearching = filter.trim().length > 0
  const tilesBlock = isSearching ? null : (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="grouped by each product's stated PQC support level"
      tiles={tiles}
    />
  )

  const main = (
    <>
      {!selectedDomain && (
        <AreaPicker
          selectedDomain={selectedDomain}
          areaIds={areaIds}
          onSelect={onSelect}
          onShowAll={narrowingActive && !q ? () => setDismissedFor(persona) : undefined}
          searchText={filter.trim()}
          onClearSearch={() => {
            setFilter('')
            reportFilterState({ filter: '' })
          }}
        />
      )}

      {selectedDomain && (
        <div className="flex flex-col gap-3">
          <RoleButton emphasis="quiet" dense onClick={() => onSelect(null)} className="self-start">
            ‹ All areas
          </RoleButton>
          {asset ? (
            <>
              <AssetDetailCard
                asset={asset}
                inPlan={plan.includes(asset.id)}
                onToggle={() => togglePlanAsset(asset.id)}
              />
              {(asset.decision === 'mitigate' || asset.decision === 'roadmap') && (
                <GapCard asset={asset} hasCandidates={products.length > 0} />
              )}
            </>
          ) : (
            <StickerCard>
              <h2 className="type-section-title">{DOMAINS[selectedDomain].label}</h2>
              <p className="mt-1 type-small text-muted-foreground">
                Foundational building blocks &amp; tooling — browse the full set below.
              </p>
            </StickerCard>
          )}
        </div>
      )}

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

      <BlockBoundary title="Products" errorThing="products" reportUrl={planningIssueUrl}>
        {selectedDomain && products.length === 0 ? (
          <RecordList
            title={asset ? 'Products that replace this' : 'Products'}
            hideTitle={false}
            rows={[] as ProductListEntry[]}
            toRow={productRow}
            onOpen={() => {}}
            emptyThing="products mapped here"
            onSuggest={
              onGoToRoadmaps
                ? () => {
                    logMigrateAction('Check Vendor Roadmaps Instead', selectedDomain ?? undefined)
                    onGoToRoadmaps()
                  }
                : undefined
            }
          />
        ) : (
          <RecordList
            key={`${selectedDomain ?? 'all'}:${filter}:${JSON.stringify(facets)}`}
            title={asset ? 'Products that replace this' : 'Products'}
            hideTitle={false}
            aside={
              <>
                {/* The total, not the rows on screen: the list shows 25 at a time and its footer
                    says "Showing 1–25 of <total>", as on the other list pages. */}
                <span>
                  {filtered.length.toLocaleString('en-GB')}{' '}
                  {filtered.length === 1 ? 'product' : 'products'} in{' '}
                  {categoryCount.toLocaleString('en-GB')}{' '}
                  {categoryCount === 1 ? 'category' : 'categories'}
                </span>
                {deprecatedProductCount > 0 && (
                  <span>
                    {deprecatedProductCount.toLocaleString('en-GB')} catalogue-wide pending proof
                  </span>
                )}
              </>
            }
            rows={groupedEntries}
            total={groupedEntries.length}
            toRow={productRow}
            onOpen={openProduct}
            openTag={
              viewerTag
                ? (() => {
                    const match = groupedEntries.find((e) =>
                      e.variants.some((v) => (v.productId || v.softwareName) === viewerTag)
                    )
                    return match ? match.product.productId || match.product.softwareName : viewerTag
                  })()
                : null
            }
            emptyThing="products"
            activeFilter={activeFilterText || undefined}
            onClearFilters={clearAllFilters}
          />
        )}
      </BlockBoundary>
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
      activeFilters={{ filters: activeChips, onClearAll: clearAllFilters }}
      roleNarrowing={
        persona && narrowingActive
          ? {
              // eslint-disable-next-line security/detect-object-injection -- persona is the typed PersonaId union
              role: PERSONAS[persona].label,
              onClear: () => {
                logMigrateAction('See All Clicked', persona)
                setDismissedFor(persona)
              },
            }
          : null
      }
      tiles={tilesBlock}
      facets={frame.isPhone ? undefined : facetColumn}
      facetsLabel="Filter the products"
      main={main}
      sections={roleSections}
      viewer={
        <MigrateRecordViewer
          tag={viewerTag}
          onOpen={(tag) => (tag ? openProduct(tag) : closeViewer())}
          productActions={(product) => {
            const domain = domainOfProduct(product) ?? selectedDomain
            return domain ? (
              <ChooseButton
                product={product}
                chosen={(choice[domain] ?? []).includes(product.softwareName)}
                onChoose={() => chooseProduct(domain, product.softwareName)}
              />
            ) : null
          }}
        />
      }
    />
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
      title={
        chosen
          ? `Remove ${product.softwareName} from plan`
          : `Add ${product.softwareName} (and its replacement area) to your plan`
      }
      aria-label={
        chosen ? `Remove ${product.softwareName} from plan` : `Add product ${product.softwareName}`
      }
    >
      {chosen ? 'In plan' : 'Add product'}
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
    <StickerCard>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="type-section-title">{asset.label}</h2>
          <Chip family="category" word={decision.label} />
        </div>
        <RoleButton
          emphasis={inPlan ? 'secondary' : 'primary'}
          onClick={onToggle}
          aria-pressed={inPlan}
          aria-label={inPlan ? `Remove ${asset.label} from plan` : `Add area only: ${asset.label}`}
        >
          {inPlan ? 'In your plan' : 'Add area only'}
        </RoleButton>
      </div>
      <p className="mt-1 type-small text-muted-foreground">
        {asset.where}
        {!inPlan && ' · Adding a product below also adds this area to your plan.'}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <MonoBox>{asset.classical}</MonoBox>
        <ArrowRight size={14} className="text-muted-foreground" aria-hidden />
        <MonoBox>{asset.target}</MonoBox>
        <span className="ml-auto type-small text-muted-foreground">Illustrative action</span>
      </div>

      <p className="mt-3 type-body">{asset.note}</p>
    </StickerCard>
  )
}

function GapCard({ asset, hasCandidates }: { asset: ReplaceAsset; hasCandidates: boolean }) {
  const isRoadmap = asset.decision === 'roadmap'
  const decision = DECISIONS[asset.decision]
  return (
    <StickerCard>
      <div className="flex flex-wrap items-center gap-2">
        <AlertTriangle size={16} aria-hidden />
        <h3 className="type-block-title">
          {isRoadmap ? 'Roadmap evidence needs review' : 'Use an interim-control discussion'}
        </h3>
        <Chip family="category" word={decision.label} />
      </div>
      <p className="mt-2 type-small text-muted-foreground">{asset.note}</p>
      <p className="mt-2 type-small text-muted-foreground">
        Lands in Wave {asset.wave}, flagged {decision.label}.
        {isRoadmap
          ? ' Check the vendor roadmaps tab and verify the current source before planning.'
          : hasCandidates &&
            ' Catalog candidates are listed below; validate suitability and current evidence.'}
      </p>
    </StickerCard>
  )
}
