// SPDX-License-Identifier: AGPL-3.0-only
//
// Top-level "PQC Migration Workbench" — the asset-first /migrate redesign.
// Header + posture command center + two tabs (Replace what you own / Plan &
// sequence). Tab state is URL-synced (?tab=) when standalone, store-only when
// embedded in the Simulation page.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Undo2 } from 'lucide-react'
import {
  NoticeLine,
  PageHeader,
  PageTabBar,
  TAB_KEY_ALIASES,
  type PageTab,
} from '@/components/grammar'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { Button } from '../../ui/button'
import { usePersonaStore } from '@/store/usePersonaStore'
import { softwareMetadata, softwareData, findHistoricalProductById } from '@/data/migrateData'
import { HistoricalProductDetail } from './HistoricalProductDetail'
import {
  useMigrateSelectionStore,
  selectedProductIds,
  type MigrateTab,
} from '@/store/useMigrateSelectionStore'
import { useHistoryStore } from '@/store/useHistoryStore'
import { encodeMigrateShareToken, decodeMigrateShareToken } from '@/utils/migrateShareToken'
import { DOMAINS, type DomainId } from '@/data/migrationAssets'
import { useMigrationPlan } from './useMigrationPlan'
import { PostureCommandCenter } from './PostureCommandCenter'
import { ReplaceTab } from './ReplaceTab'
import {
  REPLACE_FACET_PARAM,
  REPLACE_SUPPORT_PARAM,
  REPLACE_FILTER_PARAM,
  writeReplaceViewState,
  type ReplaceViewState,
} from './replaceTabParams'
import { PlanTab } from './PlanTab'
import { RoadmapsTab } from './RoadmapsTab'
import { VendorConcentrationRiskPanel } from './VendorConcentrationRiskPanel'
import { VulnerabilitiesTab } from './VulnerabilitiesTab'
import { WhoHasMovedPanel } from './WhoHasMovedPanel'
import { CatalogScopeNote } from './CatalogScopeNote'
import { MigrationEducationScope } from '@/components/shared/MigrationEducationScope'
import { VendorCommitmentPanel, ClaimsAndEvidencePanel } from './VendorCommitmentPanel'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { MobileMigrateView } from '@/components/Mobile/screens/MobileMigrateView'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { DeepLinkNotice } from '../../common/DeepLinkNotice'
import {
  resolveMigrateLink,
  resolveProductRef,
  resolveDomainRef,
  migrateLinkKey,
  MIGRATE_LINK_PARAMS,
  MIGRATE_TRANSIENT_LINK_PARAMS,
  type MigrateLinkIntent,
} from './workbenchCatalog'
import { formatDataSourceLine } from '@/lib/format'

interface MigrationWorkbenchProps {
  /** When embedded in the Simulation, hide the PageHeader and don't touch the URL. */
  embedded?: boolean
  /** When embedded from a sim catalog step, which view to open on. The tab is a
   *  one-time LOCAL seed (it never writes the shared store, so standalone /migrate
   *  is untouched); the domain pre-selects a ReplaceTab domain (e.g. 'discovery'). */
  focus?: { tab?: MigrateTab; domain?: DomainId }
}

/** URL params that mean ONE item (product row, vendor card, Plan row) is open. */
const ITEM_VIEW_PARAMS = ['product', 'productIds', 'vendor', 'open'] as const

/** The five tabs, in order. The address holds the slug of the visible label (?tab=vendor-roadmaps);
 *  the first tab has no parameter. The old keys (?tab=roadmaps) stay as aliases. */
const MIGRATE_TABS: Array<PageTab & { slug: string; key: MigrateTab }> = [
  { key: 'replace', slug: 'replace-what-you-own', label: 'Replace what you own' },
  { key: 'plan', slug: 'plan-sequence', label: 'Plan & sequence' },
  { key: 'roadmaps', slug: 'vendor-roadmaps', label: 'Vendor roadmaps' },
  { key: 'vendorrisk', slug: 'evidence-gaps', label: 'Evidence gaps' },
  { key: 'vulns', slug: 'vulnerabilities', label: 'Vulnerabilities' },
]

/** A ?tab= value (a slug, or an old key) as a tab, or null. */
function tabFromParam(v: string | null): MigrateTab | null {
  if (!v) return null
  const old = TAB_KEY_ALIASES['/migrate']?.[v]
  return MIGRATE_TABS.find((t) => t.slug === (old ?? v) || t.key === v)?.key ?? null
}

const tabSlug = (key: MigrateTab): string => MIGRATE_TABS.find((t) => t.key === key)!.slug

export function MigrationWorkbench({ embedded = false, focus }: MigrationWorkbenchProps) {
  const isMobileShell = useIsMobileShell()
  const forYou = usePersonaForYou('/migrate')
  const [showScope, setShowScope] = useState(false)
  const persona = usePersonaStore((s) => s.selectedPersona)
  const posture = useMigrationPlan()

  const tab = useMigrateSelectionStore((s) => s.tab)
  const setTabStore = useMigrateSelectionStore((s) => s.setTab)
  const plan = useMigrateSelectionStore((s) => s.plan)
  const choice = useMigrateSelectionStore((s) => s.choice)
  const myProducts = useMigrateSelectionStore((s) => s.myProducts)
  const nameToProductId = useMigrateSelectionStore((s) => s.nameToProductId)
  const applySharedSelection = useMigrateSelectionStore((s) => s.applySharedSelection)
  const [searchParams, setSearchParams] = useSearchParams()
  const addHistoryEvent = useHistoryStore((s) => s.addEvent)

  // Fire history event on selection change (debounced 1.5s) — mirrors
  // ComplianceView's compliance_framework_selection pattern. selectedProductIds
  // is the store's own documented "single join" of myProducts ∪ choice, so this
  // counts a pick made through either selection path, not just one of them.
  const selectedCount = selectedProductIds(myProducts, choice, nameToProductId).length
  const prevSelectedCountRef = useRef(selectedCount)
  useEffect(() => {
    if (selectedCount === prevSelectedCountRef.current) return
    prevSelectedCountRef.current = selectedCount
    if (selectedCount === 0) return
    const timer = setTimeout(() => {
      addHistoryEvent({
        type: 'migrate_product_selection',
        timestamp: Date.now(),
        title: 'Updated migration plan',
        detail: `${selectedCount} product${selectedCount === 1 ? '' : 's'} selected`,
        route: '/migrate',
      })
    }, 1500)
    return () => clearTimeout(timer)
  }, [selectedCount, addHistoryEvent])

  // ── Shared-selection deep link (?share=<token>) ───────────────────────────
  // A /migrate link can carry the user's product selection so a colleague sees
  // the same plan. Hydrate once on load (standalone only), snapshotting the
  // visitor's own selection so they can undo back to it. Disabled when embedded.
  const [priorSelection, setPriorSelection] = useState<{
    plan: string[]
    choice: Record<string, string[]>
  } | null>(null)
  const hydratedRef = useRef(false)
  useEffect(() => {
    if (embedded || hydratedRef.current) return
    const token = searchParams.get('share')
    if (!token) return
    hydratedRef.current = true
    // Strip the token from the URL so a refresh doesn't re-apply it.
    const sp = new URLSearchParams(searchParams)
    sp.delete('share')
    setSearchParams(sp, { replace: true })
    const decoded = decodeMigrateShareToken(token)
    if (!decoded) return
    const { plan: priorPlan, choice: priorChoice } = useMigrateSelectionStore.getState()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydrate from the ?share= link
    setPriorSelection({ plan: priorPlan, choice: priorChoice })
    applySharedSelection(decoded.plan, decoded.choice)
  }, [embedded, searchParams, setSearchParams, applySharedSelection])

  const undoSharedSelection = useCallback(() => {
    if (priorSelection) applySharedSelection(priorSelection.plan, priorSelection.choice)
    setPriorSelection(null)
  }, [priorSelection, applySharedSelection])

  // ── Deep links (?product=, ?productIds=, ?domain=, ?vendor=, ?q= …) ─────
  // ?product= is emitted by ProductDetail's Endorse/Flag buttons (2026-07-16,
  // U8) and ?productIds= by the leader-detail "view N open-source projects"
  // link (2026-07-30). Deep-link remediation PR 1 (2026-09-28) reworked both:
  //  - each token resolves by product_id, exact name (case-insensitive) or a
  //    former name (resolveProductLink), then filters by EXACT id — never the
  //    old substring name filter that also showed sibling products;
  //  - a single resolved product is auto-expanded, scrolled to and ringed;
  //  - unknown/retired tokens show a "not found" notice instead of nothing;
  //  - the params stay in the URL (reload/share keep working) and are dropped
  //    only when the reader collapses the row or moves on (domain, filter,
  //    facets, another tab);
  //  - hydration re-runs whenever the param VALUE changes, so a second link
  //    while the page is mounted works (was a one-shot ref).
  // PR 2 (2026-09-29) widened this to every param other pages already emit
  // (resolveMigrateLink): ?domain= (Replace-tab domain, written when the
  // reader picks one), ?vendor= (Roadmaps tab, that vendor's card opened),
  // ?q=/?search=/?highlight=, ?layer=/?cat=/?category=/?subcat= and
  // ?industry= (ignored). A retired product id resolves to its successor.
  // ?productIds= spanning several domains shows the first product's domain
  // plus a notice linking to the others. Our own URL writes set
  // productLinkKeyRef first, so they never re-hydrate as a new link.
  // On the phone shell MobileMigrateView reads these params itself.
  const linkKey = migrateLinkKey((k) => searchParams.get(k))
  const historicalRef = searchParams.get('product')
  const historicalProduct =
    !embedded && historicalRef && !resolveProductRef(historicalRef)
      ? findHistoricalProductById(historicalRef)
      : undefined
  const hasLinkParams = MIGRATE_LINK_PARAMS.some((k) => searchParams.has(k))
  const [productLink, setProductLink] = useState<{
    key: string
    domain: DomainId
    filter?: string
    productIds?: string[]
    expandId?: string
  } | null>(null)
  const [vendorLink, setVendorLink] = useState<{ key: string; vendorId: string } | null>(null)
  const [elsewhereProducts, setElsewhereProducts] = useState<MigrateLinkIntent['elsewhere']>([])
  const [productLinkNotice, setProductLinkNotice] = useState<string | null>(null)
  const productLinkKeyRef = useRef<string | null>(null)
  useEffect(() => {
    if (embedded || isMobileShell) return
    if (!hasLinkParams) {
      productLinkKeyRef.current = null
      return
    }
    if (productLinkKeyRef.current === linkKey) return
    productLinkKeyRef.current = linkKey
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from explicit same-record historical URL */
    if (historicalProduct) {
      setProductLinkNotice(null)
      setElsewhereProducts([])
      setProductLink(null)
      setVendorLink(null)
      return
    }
    const intent = resolveMigrateLink((k) => searchParams.get(k))
    setProductLinkNotice(intent.notice)
    setElsewhereProducts(intent.elsewhere)
    setVendorLink(intent.vendorId ? { key: linkKey, vendorId: intent.vendorId } : null)
    setProductLink(
      intent.domain
        ? {
            key: linkKey,
            domain: intent.domain,
            filter: intent.filter,
            productIds: intent.productIds,
            expandId: intent.expandId,
          }
        : null
    )
    if (!intent.tab) return
    setTabStore(intent.tab)
    /* eslint-enable react-hooks/set-state-in-effect */
    // A vendor link (?vendor=) is an old record key: it becomes ?open=<vendor id> (replace).
    const vendorAlias = intent.tab === 'roadmaps' && intent.vendorId
    // A single linked product (?product=) is an old record key too: it becomes ?open=<product id>.
    const productAlias = intent.tab === 'replace' && intent.expandId
    const urlTabNow = tabFromParam(searchParams.get('tab'))
    const tabMismatch =
      intent.tab === 'replace'
        ? urlTabNow !== null && urlTabNow !== 'replace'
        : urlTabNow !== intent.tab
    if (tabMismatch || vendorAlias || productAlias) {
      const sp = new URLSearchParams(searchParams)
      if (intent.tab === 'replace') sp.delete('tab')
      else sp.set('tab', tabSlug(intent.tab))
      if (vendorAlias) {
        sp.delete('vendor')
        sp.set('open', intent.vendorId!)
      }
      if (productAlias) {
        sp.delete('product')
        sp.set('open', intent.expandId!)
      }
      productLinkKeyRef.current = migrateLinkKey((k) => sp.get(k))
      setSearchParams(sp, { replace: true })
    }
  }, [
    embedded,
    isMobileShell,
    hasLinkParams,
    linkKey,
    searchParams,
    setSearchParams,
    setTabStore,
    historicalProduct,
  ])

  /** One URL write that never re-hydrates as a link (the key is recorded
   *  first). react-router doesn't queue functional updates, so every change
   *  a click makes goes through a single call. */
  const writeLinkParams = useCallback(
    (mutate: (sp: URLSearchParams) => void, replace: boolean) => {
      if (embedded) return
      setSearchParams(
        (prev) => {
          const sp = new URLSearchParams(prev)
          mutate(sp)
          productLinkKeyRef.current = migrateLinkKey((k) => sp.get(k))
          return sp
        },
        { replace }
      )
    },
    [embedded, setSearchParams]
  )

  /** The reader moved on from the linked view (collapsed the row, changed
   *  domain, filter or facets): forget the link and drop its params (replace —
   *  a filter-style change, not a new history entry). The domain they are
   *  now on is written as ?domain= (null = reset to the default: cleared),
   *  and their own text filter / facets as ?rq= / ?facet= in the same write. */
  const onReplaceViewChange = useCallback(
    (domain: DomainId | null, state: ReplaceViewState = {}) => {
      setProductLink(null)
      setElsewhereProducts([])
      writeLinkParams((sp) => {
        for (const k of MIGRATE_TRANSIENT_LINK_PARAMS) sp.delete(k)
        if (domain) sp.set('domain', domain)
        else sp.delete('domain')
        writeReplaceViewState(sp, state)
      }, true)
    },
    [writeLinkParams]
  )

  /** Replace-tab text filter / facets edited with no link active: mirror them
   *  to ?rq= / ?facet= (replace) so a reload or share keeps them. Neither is a
   *  link param, so this never re-hydrates or drops anything else. */
  const onReplaceFilterStateChange = useCallback(
    (state: ReplaceViewState) => writeLinkParams((sp) => writeReplaceViewState(sp, state), true),
    [writeLinkParams]
  )

  /** A Replace-tab product opened in the record viewer: ?open=<product id> (push). */
  const onProductOpen = useCallback(
    (productId: string, domain: DomainId) =>
      writeLinkParams((sp) => {
        for (const k of MIGRATE_TRANSIENT_LINK_PARAMS) sp.delete(k)
        sp.set('domain', domain)
        sp.set('open', productId)
      }, false),
    [writeLinkParams]
  )

  /** …and the viewer closed: ?open= and the link that opened it are dropped together (replace). */
  const onProductClose = useCallback(
    (productId: string) => {
      setProductLink(null)
      writeLinkParams((sp) => {
        for (const k of MIGRATE_TRANSIENT_LINK_PARAMS) sp.delete(k)
        const current = sp.get('open')
        if (current && resolveProductRef(current)?.product.productId === productId)
          sp.delete('open')
      }, true)
    },
    [writeLinkParams]
  )

  /** Roadmaps tab: a record (vendor or product) opened in the viewer (push ?open=<tag>) or the
   *  viewer closed (replace). Any one-off link param is dropped with it. */
  const onRoadmapOpenChange = useCallback(
    (tag: string | null) => {
      writeLinkParams((sp) => {
        for (const k of MIGRATE_TRANSIENT_LINK_PARAMS) sp.delete(k)
        if (tag) sp.set('open', tag)
        else sp.delete('open')
      }, !tag)
    },
    [writeLinkParams]
  )

  /** Roadmaps tab: the support facet (?support=), a filter change (replace). */
  const onSupportChange = useCallback(
    (slug: string | null) =>
      writeLinkParams((sp) => {
        if (slug) sp.set('support', slug)
        else sp.delete('support')
      }, true),
    [writeLinkParams]
  )

  /** Plan / Roadmaps / Vendor-risk ?open=<productId|domainId>: written when a
   *  Plan row is expanded (push), cleared when it is collapsed (replace). */
  const openParam = embedded ? null : searchParams.get('open')
  const onOpenChange = useCallback(
    (ref: string | null) => {
      if (!ref && !searchParams.get('open')) return
      writeLinkParams((sp) => {
        if (ref) sp.set('open', ref)
        else sp.delete('open')
      }, !ref)
    },
    [searchParams, writeLinkParams]
  )

  // The Replace tab's domain survives a tab switch and a reload via ?domain=
  // (ReplaceTab remounts when its tab is re-selected).
  const domainParam = embedded ? null : searchParams.get('domain')
  const urlReplaceFilter = embedded ? undefined : (searchParams.get(REPLACE_FILTER_PARAM) ?? '')
  const urlReplaceFacets = embedded ? undefined : (searchParams.get(REPLACE_FACET_PARAM) ?? '')
  const urlReplaceSupport = embedded ? undefined : (searchParams.get(REPLACE_SUPPORT_PARAM) ?? '')
  const urlDomain = domainParam ? resolveDomainRef(domainParam) : null
  const urlProductId = useMemo(() => {
    const v = embedded ? null : (searchParams.get('open') ?? searchParams.get('product'))
    return v ? resolveProductRef(v)?.product.productId : undefined
  }, [embedded, searchParams])

  const shareUrl = useMemo(
    () =>
      `${window.location.origin}${window.location.pathname}?share=${encodeMigrateShareToken(plan, choice)}`,
    [plan, choice]
  )
  const hasSelection = plan.length > 0 || Object.keys(choice).length > 0
  // While ONE item is open (a ?product= row, a ?vendor= card, a ?productIds=
  // link or a Plan ?open= row) the top-bar Share must share that item view,
  // not the plan token — so the plan URL is registered only when no item is
  // open. Phones included: the phone header reads the same page actions.
  const itemOpen = !embedded && ITEM_VIEW_PARAMS.some((k) => searchParams.has(k))

  // Embedded-from-a-catalog-step tab is LOCAL state seeded once from focus.tab, so
  // opening the embed never mutates the shared store that standalone /migrate reads.
  const [embedTab, setEmbedTab] = useState<MigrateTab | null>(
    embedded && focus?.tab ? focus.tab : null
  )

  // URL is the source of truth when standalone; the local seed (then store) when embedded.
  const urlTab = tabFromParam(searchParams.get('tab'))
  const activeTab: MigrateTab = embedded ? (embedTab ?? tab) : (urlTab ?? tab)

  const setTab = useCallback(
    (next: string) => {
      const t: MigrateTab = tabFromParam(next) ?? 'replace'
      if (embedded) {
        setEmbedTab(t) // local only — don't pollute the global store
        return
      }
      setTabStore(t)
      const sp = new URLSearchParams(searchParams)
      // The first tab has no ?tab=; the others carry the slug of their visible label.
      if (t === 'replace') sp.delete('tab')
      else sp.set('tab', tabSlug(t))
      sp.delete('support')
      // Leaving a tab ends a product deep link — otherwise returning to the
      // tab would silently re-apply a stale filter.
      // PR 2: the same goes for every one-off link param (?vendor=, ?q=, ?open=
      // …) on any tab switch; ?domain= is view state and stays.
      for (const k of MIGRATE_TRANSIENT_LINK_PARAMS) sp.delete(k)
      sp.delete('open')
      setProductLink(null)
      setVendorLink(null)
      setElsewhereProducts([])
      productLinkKeyRef.current = migrateLinkKey((k) => sp.get(k))
      setSearchParams(sp, { replace: true })
    },
    [embedded, searchParams, setSearchParams, setTabStore]
  )

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info renders there now, not as a row on the page
  // itself. Mirrors TimelineView.tsx's pattern. Gated on `!embedded`, same as
  // the PageHeader render below.
  useEffect(() => {
    if (embedded) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'PQC Migration Workbench',
      // ADDED 2026-07-16 (migrate-process remediation Phase 5, U1): the
      // catalog snapshot date was loaded (softwareMetadata) but never
      // surfaced anywhere on this page — a reviewer had no way to tell how
      // current the whole product list is, only individual rows' own
      // verified-pill tooltips (which needed expanding to see).
      dataSource: softwareMetadata
        ? formatDataSourceLine(softwareMetadata.filename, softwareMetadata.lastUpdate)
        : undefined,
      // FIX 2026-08-02 (Grade-A remediation): this page used to render its
      // own second ShareButton next to PageHeader — the exact "one control,
      // not two" mistake the dataSource note above already fixed once for
      // Sources. Share lives ONLY in the top bar; when there's a selection
      // worth sharing, register its self-contained token URL here instead,
      // same pattern ReportView.tsx uses. No selection -> url stays
      // undefined -> top bar falls back to its normal bare-URL share.
      ...(hasSelection && !itemOpen
        ? {
            url: shareUrl,
            shareTitle: 'PQC Migration plan',
            shareText: "Here's my PQC migration product selection",
          }
        : null),
    })
    return () => clearPageActions()
  }, [embedded, hasSelection, itemOpen, shareUrl])

  // Placed after every hook above (React rules; the desktop-only ones just
  // run and are discarded) but before the desktop JSX — a pure early return
  // with zero risk to the flag-off path (Rule 1). MigrateWorkbenchEmbed.tsx
  // renders this same component inside the simulation via `embedded` (this
  // page's own equivalent of Threats/Library/Compliance's `simEmbed` prop —
  // a different name, same real risk), so `embedded` must win over
  // isMobileShell regardless of viewport width.
  if (isMobileShell && !embedded) {
    return <MobileMigrateView />
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 pb-12 pt-4 sm:px-6">
      {!embedded && (
        <PageHeader
          title="PQC Migration Workbench"
          summary="Explore catalog evidence and build an illustrative post-quantum migration sequence."
          titleClassName="page-title"
          forYou={persona ? forYou : undefined}
        />
      )}

      {!embedded && (
        <div className="mt-2">
          <NoticeLine
            notA="a readiness or compliance assessment"
            onMore={() => setShowScope((v) => !v)}
          />
        </div>
      )}

      {!embedded && showScope && (
        <div className="mt-2 flex flex-col gap-2">
          <MigrationEducationScope />
          <CatalogScopeNote items={softwareData} />
        </div>
      )}

      {/* B+ remediation 4.6 (2026-08-10): a newcomer meets an unfiltered vendor
          catalog they have no basis to evaluate. Their question is not "which
          product" but "is anyone actually doing this" — answered here, from the
          live catalog, and counting only products whose support we hold a proof
          document for. */}
      {!embedded && persona === 'curious' && <WhoHasMovedPanel />}

      {/* B+ remediation 4.6 (2026-08-10): the page answers a question neither
          of these roles asked. An executive wants to know whether their
          suppliers have committed; a researcher wants the corpus of claims and
          what backs each. Both are rendered from data the catalog already
          holds, so neither can assert more than the rows support. */}
      {!embedded && persona === 'executive' && <VendorCommitmentPanel />}
      {!embedded && persona === 'researcher' && <ClaimsAndEvidencePanel />}

      {!embedded && priorSelection && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
          <span>Viewing a shared product selection.</span>
          <Button variant="outline" size="sm" onClick={undoSharedSelection} className="gap-1.5">
            <Undo2 size={14} aria-hidden />
            Restore my selection
          </Button>
        </div>
      )}

      {!embedded && historicalProduct && (
        <div className="my-4">
          <Button
            variant="ghost"
            onClick={() =>
              setSearchParams(
                (sp) => {
                  const next = new URLSearchParams(sp)
                  next.delete('product')
                  return next
                },
                { replace: true }
              )
            }
          >
            Close historical record
          </Button>
          <HistoricalProductDetail record={historicalProduct} />
        </div>
      )}

      {!embedded && productLinkNotice && (
        <div className="mt-3">
          <DeepLinkNotice
            kind="not-found"
            message={productLinkNotice}
            onDismiss={() => setProductLinkNotice(null)}
          />
        </div>
      )}

      {!embedded && elsewhereProducts.length > 0 && (
        <div
          role="status"
          data-testid="deeplink-elsewhere"
          className="mt-3 rounded-2xl border border-border bg-muted/30 p-3 text-sm"
        >
          <p>Some linked products are in other categories:</p>
          <ul className="mt-1 list-disc pl-5">
            {elsewhereProducts.map((g) => (
              <li key={g.domain}>
                <Link
                  to={`/migrate?productIds=${g.products
                    .map((p) => encodeURIComponent(p.productId))
                    .join(',')}`}
                  className="text-primary underline underline-offset-2"
                >
                  {DOMAINS[g.domain].label}
                </Link>
                {' — '}
                {g.products.map((p) => p.softwareName).join(', ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-2">
        <PostureCommandCenter posture={posture} onGoToReplace={() => setTab('replace')} />
      </div>

      <PageTabBar
        tabs={MIGRATE_TABS.map((t) => ({
          slug: t.slug,
          label: t.label,
          count:
            t.key === 'plan' && posture.plannedAssets.length > 0
              ? posture.plannedAssets.length
              : undefined,
        }))}
        value={tabSlug(activeTab)}
        onChange={setTab}
        label="Migrate"
        className="mt-5"
      />

      <div role="tabpanel" aria-labelledby={`tab-${tabSlug(activeTab)}`} className="mt-4">
        {activeTab === 'replace' && (
          <ReplaceTab
            persona={persona}
            initialDomain={productLink?.domain ?? urlDomain ?? focus?.domain}
            initialFilter={productLink?.filter}
            initialProductIds={productLink?.productIds}
            deepLinkKey={productLink?.key}
            expandProductId={productLink?.expandId}
            openProductId={urlProductId}
            onViewChange={embedded ? undefined : onReplaceViewChange}
            urlFilter={urlReplaceFilter}
            urlFacets={urlReplaceFacets}
            urlSupport={urlReplaceSupport}
            onFilterStateChange={embedded ? undefined : onReplaceFilterStateChange}
            onProductOpen={embedded ? undefined : onProductOpen}
            onProductClose={embedded ? undefined : onProductClose}
            onGoToRoadmaps={() => setTab('roadmaps')}
          />
        )}
        {activeTab === 'plan' && (
          <PlanTab
            posture={posture}
            onGoToReplace={() => setTab('replace')}
            openRef={openParam ?? undefined}
            onOpenChange={embedded ? undefined : onOpenChange}
          />
        )}
        {activeTab === 'roadmaps' && (
          <RoadmapsTab
            focusVendorId={vendorLink?.vendorId}
            focusKey={vendorLink?.key}
            openRef={openParam ?? undefined}
            onOpenChange={embedded ? undefined : onRoadmapOpenChange}
            support={embedded ? undefined : searchParams.get('support')}
            onSupportChange={embedded ? undefined : onSupportChange}
          />
        )}
        {activeTab === 'vendorrisk' && (
          <VendorConcentrationRiskPanel openRef={openParam ?? undefined} />
        )}
        {activeTab === 'vulns' && <VulnerabilitiesTab />}
      </div>
    </div>
  )
}
