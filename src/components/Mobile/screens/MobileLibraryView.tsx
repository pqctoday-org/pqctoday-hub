// SPDX-License-Identifier: AGPL-3.0-only
import { CmsSourceGuide, LibraryReviewProcess } from '@/components/common/LibrarySourceLabels'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { Search, Bookmark, BookmarkCheck, ExternalLink, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import {
  findLibraryItemByRef,
  findLibrarySuccessor,
  libraryData,
  type LibraryItem,
} from '@/data/libraryData'
import {
  LIBRARY_DOORS as DOORS,
  type LibraryPurposeSelection as PurposeSelection,
} from '@/data/libraryPurposeDoors'
import { LIBRARY_OPS_PICKS } from '@/data/libraryOpsPicks'
import { useLibraryPipeline } from '@/components/Library/redesign/useLibraryPipeline'
import {
  libraryWideningFor,
  topicParamAsSearch,
} from '@/components/Library/redesign/libraryDeepLink'
import { regionLabel } from '@/components/Library/redesign/libraryRegions'
import {
  libraryClassificationFacts,
  relatedLearnModules,
} from '@/components/Library/redesign/libraryDetailFacts'
import { industryLabel } from '@/data/sectorVocabularyData'
import {
  lifecycleLabel,
  formatLibDate,
  documentDatesText,
} from '@/components/Library/redesign/libraryPills'
import {
  RESEARCH_TOPIC_PARAM,
  researchTopicCounts,
  researchTopicLabel,
  resolveResearchTopicParam,
} from '@/data/researchTopics'
import { libraryEnrichments } from '@/data/libraryEnrichmentData'
import { DocumentAnalysis } from '@/components/common/DocumentAnalysis'
import { SuccessionLinks } from '@/components/common/SuccessionLinks'
import { parseLifecycleParam } from '@/utils/libraryLifecycle'
import { cn } from '@/lib/utils'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { MobileSheet } from '../primitives/Sheet'
import { resolveLibrarySourceAction } from '@/components/Library/librarySourceAction'
import { ruleBasedConfidenceLabel } from '@/components/Library/ruleBasedConfidence'
import { documentTypeDescription } from '@/components/Library/libraryDocumentTypes'
import {
  MISSING_REVIEWED_SUMMARY,
  SCOPE_VERIFICATION_NOTE,
  needsScopeVerification,
  paidSourceContext,
} from '@/components/Library/libraryClaimSemantics'
import { LIBRARY_PERSONAS } from '@/data/libraryPersonaConfig'

type QuickView = 'all' | 'new' | 'cert' | 'bookmarked'

const QUICK_VIEWS: { id: QuickView; label: string }[] = [
  { id: 'all', label: 'All documents' },
  { id: 'new', label: 'New & updated' },
  { id: 'cert', label: 'Certification starter set' },
  { id: 'bookmarked', label: 'Bookmarked' },
]

/**
 * Mobile Library (handoff Phase 7 — Reference set, design handoff §20).
 * Source: useLibraryPipeline.ts (the real filter/sort pipeline every
 * desktop Library surface already reads), libraryPills.ts, libraryData.ts.
 *
 * Three real corrections against the README's own §20 text, verified
 * before writing any UI:
 * - "Showing 7 of 214 · ... — search to reach the rest" doesn't exist
 *   anywhere in the codebase, and 214 matches no real denominator (full
 *   catalog is 916 active rows; Reference-purpose alone is ~696; the
 *   certification starter allowlist is 7). Replaced with the one real count line
 *   desktop itself renders: "{N} documents".
 * - The search placeholder ("assignee, algorithm or protocol") is a
 *   confirmed copy-paste from the Patents screen's own search — Library's
 *   real placeholder is `Search — try "ML-KEM", "FIPS 203", or "hybrid
 *   TLS"` (LibraryControlDeck.tsx), used verbatim here.
 * - "most cited this month" implies time-windowing that doesn't exist —
 *   `citationCount` is a real, all-time, dependency-graph in-degree with no
 *   monthly ranking. Not surfaced on this screen rather than mislabeled.
 *
 * Purpose-door labels/order match the real `LibraryPurposeDoors.tsx`
 * (Everything/Learn/Reference/Plan migration), not the mockup's reordering.
 * "Certification starter set" is stated as what it really is — a 7-item curated
 * allowlist (`LIBRARY_OPS_PICKS`), not a computed corpus-wide flag.
 *
 * Distilled: no geo/sector/trust-tier/algorithm-family/category/org controls,
 * no sort picker ('published', matching every persona's real current default,
 * unless a shared link carries desktop's `?sort`), no semantic-search supplement
 * (lexical only). Those filters still apply when a shared desktop link carries
 * them (shown as removable chips); the pipeline itself is the real one every
 * desktop Library surface uses, not a re-derivation.
 */
type LibrarySort = Parameters<typeof useLibraryPipeline>[0]['sortBy']
// Desktop's sort options (SortControl.tsx) — a `?sort` from a shared desktop
// link orders the phone list the same way; anything else keeps the default.
const SORT_OPTIONS: readonly LibrarySort[] = [
  'relevance',
  'newest',
  'published',
  'name',
  'referenceId',
  'urgency',
  'mostCited',
]

export function MobileLibraryView() {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const libraryBookmarks = useBookmarkStore((s) => s.libraryBookmarks)
  const toggleLibraryBookmark = useBookmarkStore((s) => s.toggleLibraryBookmark)

  // The open document lives in ?ref — the same param desktop reads — so a
  // shared /library?ref= link opens its sheet on a phone too, and Back closes it.
  // Shareable filters are URL state, so reload and Back/Forward restore the list.
  const [params, setParams] = useSearchParams()
  const prefsOff = params.get('prefs') === 'off'
  const personaLabel = LIBRARY_PERSONAS.find((persona) => persona.id === selectedPersona)?.label
  const purposeParam = params.get('purpose')
  const purpose: PurposeSelection = DOORS.some((door) => door.id === purposeParam)
    ? (purposeParam as PurposeSelection)
    : 'all'
  const quickViewParam = params.get('qv')
  const quickView: QuickView = QUICK_VIEWS.some((view) => view.id === quickViewParam)
    ? (quickViewParam as QuickView)
    : 'all'
  const updateFilter = useCallback(
    (key: 'purpose' | 'qv' | 'q', value: string) => {
      const next = new URLSearchParams(params)
      if (value === '' || (key !== 'q' && value === 'all')) next.delete(key)
      else next.set(key, value)
      if (next.toString() === params.toString()) return
      // Discrete filters are revisitable; typing does not create one history entry per key.
      setParams(next, { replace: key === 'q' })
    },
    [params, setParams]
  )
  const { text: searchText, update: setSearchText } = useUrlBackedText(
    params.get('q') ?? '',
    (value) => updateFilter('q', value)
  )
  // ?ref=<reference id>, or the shared form of a desktop link, ?open=LIB:<reference id>.
  const openParam = params.get('open')
  const detailRef = params.get('ref') ?? (openParam?.startsWith('LIB:') ? openParam.slice(4) : null)
  const sortParam = params.get('sort')
  const sortBy = SORT_OPTIONS.find((o) => o === sortParam)
  // A shared desktop link can carry ?lifecycle= (a label, or an old name such as
  // Published). The phone has no control for it, so it filters the list and shows as
  // a removable chip, as Community does for its link-only filters. A value that is
  // not a label filters nothing.
  const lifecycle = parseLifecycleParam(params.get('lifecycle')) ?? 'All'
  // ?topic= from a shared desktop link works the same way: it filters the list
  // and shows as a removable chip. An id with no tagged documents filters nothing.
  const libraryTopics = useMemo(() => researchTopicCounts(libraryData), [])
  const topic = resolveResearchTopicParam(params.get(RESEARCH_TOPIC_PARAM), libraryTopics)
  // The rest of desktop's shareable filters (?cat, ?org, ?geo, ?sector, ?tier,
  // ?algo, ?cswp39) work the same way: the phone has no control for them, so a
  // shared link filters the list and each shows as a removable chip.
  const activeCategory = params.get('cat') ?? 'All'
  const activeOrg = params.get('org') ?? 'All'
  // Read as desktop's filter hooks read them (those hooks live in desktop
  // dropdown components). A value desktop would not offer still shows as a chip,
  // so the reader can see and remove it.
  const geoFilter = params.getAll('geo')
  const sectorFilter = params.getAll('sector')
  const tierFilter = params.getAll('tier') as Parameters<typeof useLibraryPipeline>[0]['tierFilter']
  const algoFamilyFilter = params.getAll('algo')
  const cswp39Only = params.get('cswp39') === '1'
  // `?topic=CycloneDX` (a subject, not a topic id) arrives as a search.
  useEffect(() => {
    const moved = topicParamAsSearch(params)
    if (moved) setParams(moved, { replace: true })
  }, [params, setParams])
  // Same resolution as desktop's resolveLibraryDeepLink (live ref, else the
  // document that superseded it), read straight from libraryData.
  const selected: LibraryItem | null = useMemo(
    () =>
      detailRef
        ? (findLibraryItemByRef(detailRef) ?? findLibrarySuccessor(detailRef) ?? null)
        : null,
    [detailRef]
  )
  const selectedSourceAction = selected ? resolveLibrarySourceAction(selected) : null
  const setDetailRef = useCallback(
    (ref: string | null) => {
      const next = new URLSearchParams(params)
      if (ref) next.set('ref', ref)
      else next.delete('ref')
      // Opening pushes (Back closes the sheet); closing replaces.
      setParams(next, { replace: !ref })
    },
    [params, setParams]
  )

  // Retired ref → swap to its successor and say so; unknown ref → say so,
  // rather than opening nothing. Scroll the list to the linked card.
  const [notice, setNotice] = useState<{
    kind: 'not-found' | 'moved' | 'widened'
    message: string
    /** The filters before a widening, so the reader can put them back. */
    undoParams?: string
  } | null>(null)
  const [scrollTarget, setScrollTarget] = useState<string | null>(null)
  const certRelevantIdSet = useMemo(() => new Set(LIBRARY_OPS_PICKS.map((p) => p.referenceId)), [])
  useScrollToDeepLinkTarget(scrollTarget, scrollTarget ? deepLinkSelector(scrollTarget) : null)
  useEffect(() => {
    if (!detailRef) return
    if (!selected) {
      setNotice({
        kind: 'not-found',
        message: `No library document matches “${detailRef}”. It may have been retired, renamed or mistyped.`,
      })
      return
    }
    if (selected.referenceId !== detailRef && !findLibraryItemByRef(detailRef)) {
      setNotice({
        kind: 'moved',
        message: `“${detailRef}” has been superseded by ${selected.referenceId}. Showing it instead.`,
      })
      const next = new URLSearchParams(params)
      next.set('ref', selected.referenceId)
      setParams(next, { replace: true })
      return
    }
    // A linked document the current filters hide: widen just those filters (as
    // desktop does) so the card behind the sheet is in the list, and say so.
    // A ?topic= subject moving to ?q= in this render is judged as moved.
    const moved = topicParamAsSearch(params)
    const baseParams = moved ?? params
    const widening = libraryWideningFor(selected, {
      activePurpose: purpose,
      activeCategory,
      selectedPersona,
      prefsOff,
      activeOrg,
      filterText: moved ? (moved.get('q') ?? '') : searchText,
      geoFilter,
      sectorFilter,
      tierFilter,
      algoFamilyFilter,
      showOnlyLibraryBookmarks: quickView === 'bookmarked',
      libraryBookmarks,
      cswp39Only,
      certRelevantOnly: quickView === 'cert',
      certRelevantIdSet,
      lifecycleBucket: lifecycle,
      topicFilter: moved ? 'All' : topic,
      semanticIdSet: null,
      newOnly: quickView === 'new',
    })
    if (widening) {
      const next = new URLSearchParams(baseParams)
      for (const key of widening.drop) next.delete(key)
      if (widening.prefsOff) next.set('prefs', 'off')
      setParams(next, { replace: true })
      setNotice({
        kind: 'widened',
        message: `Filters widened to show ${selected.referenceId}.`,
        undoParams: baseParams.toString(),
      })
    }
    setScrollTarget(selected.referenceId)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per ref
  }, [detailRef])

  const pipeline = useLibraryPipeline({
    activePurpose: purpose,
    activeCategory,
    activeOrg,
    filterText: searchText,
    geoFilter,
    sectorFilter,
    tierFilter,
    algoFamilyFilter,
    showOnlyLibraryBookmarks: quickView === 'bookmarked',
    libraryBookmarks,
    cswp39Only,
    certRelevantOnly: quickView === 'cert',
    certRelevantIdSet,
    lifecycleBucket: lifecycle,
    topicFilter: topic,
    // A search is ranked by match quality unless a shared link carries a sort.
    sortBy: sortBy ?? (searchText.trim() ? 'relevance' : 'published'),
    sortExplicit: sortBy !== undefined,
    selectedPersona,
    prefsOff,
    semanticIdSet: null,
  })

  const clearLifecycle = useCallback(() => {
    const next = new URLSearchParams(params)
    next.delete('lifecycle')
    setParams(next, { replace: true })
  }, [params, setParams])

  const clearTopic = useCallback(() => {
    const next = new URLSearchParams(params)
    next.delete(RESEARCH_TOPIC_PARAM)
    setParams(next, { replace: true })
  }, [params, setParams])

  /** Remove one URL filter value (every value of `key` when `value` is omitted). */
  const clearParam = useCallback(
    (key: string, value?: string) => {
      const next = new URLSearchParams(params)
      const remaining = value === undefined ? [] : next.getAll(key).filter((v) => v !== value)
      next.delete(key)
      for (const v of remaining) next.append(key, v)
      setParams(next, { replace: true })
    },
    [params, setParams]
  )

  // Link-only filters shown as removable chips, in desktop's chip order.
  const linkChips: { id: string; kind: string; label: string; onClear: () => void }[] = []
  if (activeCategory !== 'All')
    linkChips.push({
      id: 'cat',
      kind: 'Category',
      label: activeCategory,
      onClear: () => clearParam('cat'),
    })
  if (activeOrg !== 'All')
    linkChips.push({
      id: 'org',
      kind: 'Organization',
      label: activeOrg,
      onClear: () => clearParam('org'),
    })
  if (lifecycle !== 'All')
    linkChips.push({ id: 'lifecycle', kind: 'Status', label: lifecycle, onClear: clearLifecycle })
  if (topic !== 'All')
    linkChips.push({
      id: 'topic',
      kind: 'Topic',
      label: researchTopicLabel(topic) ?? topic,
      onClear: clearTopic,
    })
  if (cswp39Only)
    linkChips.push({
      id: 'cswp39',
      kind: 'Mapped to',
      label: 'NIST CSWP 39',
      onClear: () => clearParam('cswp39'),
    })
  for (const code of geoFilter)
    linkChips.push({
      id: `geo:${code}`,
      kind: 'Region',
      label: regionLabel(code),
      onClear: () => clearParam('geo', code),
    })
  for (const code of sectorFilter)
    linkChips.push({
      id: `sector:${code}`,
      kind: 'Sector',
      label: industryLabel(code),
      onClear: () => clearParam('sector', code),
    })
  for (const tier of tierFilter)
    linkChips.push({
      id: `tier:${tier}`,
      kind: 'Trust',
      label: tier,
      onClear: () => clearParam('tier', tier),
    })
  for (const fam of algoFamilyFilter)
    linkChips.push({
      id: `algo:${fam}`,
      kind: 'Algorithm',
      label: fam,
      onClear: () => clearParam('algo', fam),
    })

  // The Certification starter set is a fixed list that role narrowing leaves alone
  // (see useLibraryPipeline), so while it is open the page does not claim the list
  // is narrowed for the role.
  const roleNarrowingApplies = pipeline.personaPreferredActive && !searchText

  const displayedItems =
    quickView === 'new'
      ? pipeline.sortedItems.filter((i) => i.status === 'New' || i.status === 'Updated')
      : pipeline.sortedItems

  return (
    <div className="px-4 pb-4 pt-4">
      <div className="mb-4">
        <h1 className="sr-only">Library</h1>
        <p className="text-[11.5px] text-muted-foreground" data-testid="library-count">
          {displayedItems.length} documents
          {selectedPersona &&
            roleNarrowingApplies &&
            ` · narrowed for ${personaLabel ?? selectedPersona}`}
        </p>
      </div>

      {selectedPersona && (prefsOff || roleNarrowingApplies) && (
        <div
          className="mb-3 rounded-xl border border-primary/20 bg-primary/[0.06] p-3"
          data-testid="library-mobile-role-scope"
        >
          <p className="text-[12px] font-semibold text-foreground">
            {prefsOff
              ? 'Showing the full active catalog'
              : `Narrowed for ${personaLabel ?? selectedPersona}`}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            {prefsOff
              ? `${libraryData.length} active sources are available. Your role can still provide a smaller starting view.`
              : `Your role highlights a smaller starting set from ${libraryData.length} active sources. Other relevant documents may be hidden.`}
          </p>
          <Button
            type="button"
            variant="link"
            onClick={() => {
              const next = new URLSearchParams(params)
              if (prefsOff) next.delete('prefs')
              else next.set('prefs', 'off')
              setParams(next, { replace: true })
            }}
            className="mt-1 h-auto p-0 text-[11.5px] font-semibold"
          >
            {prefsOff ? `Use ${personaLabel ?? selectedPersona} view` : 'Show full catalog'}
          </Button>
        </div>
      )}

      {notice && (
        <DeepLinkNotice
          kind={notice.kind}
          message={notice.message}
          onUndo={
            notice.undoParams
              ? () => {
                  // Restore the reader's filters but keep the open document.
                  const restored = new URLSearchParams(notice.undoParams)
                  if (detailRef) restored.set('ref', detailRef)
                  setParams(restored, { replace: true })
                  setNotice(null)
                }
              : undefined
          }
          onDismiss={() => {
            // An unknown ref is still in the URL; drop it along with the notice.
            if (detailRef && !selected) setDetailRef(null)
            setNotice(null)
          }}
        />
      )}

      <div className="-mx-4 mb-3 flex snap-x gap-1.5 overflow-x-auto px-4 pb-1">
        {DOORS.map((door) => {
          const Icon = door.icon
          const active = purpose === door.id
          return (
            <Button
              key={door.id}
              type="button"
              variant="ghost"
              onClick={() => updateFilter('purpose', door.id)}
              aria-pressed={active}
              className={cn(
                'h-auto shrink-0 snap-start flex-col items-start gap-0.5 rounded-[11px] border px-3 py-2 text-left',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground'
              )}
            >
              <span className="flex items-center gap-1.5 text-[12px] font-bold">
                <Icon size={13} aria-hidden="true" />
                {door.label}
              </span>
              <span
                className={cn(
                  'text-[10px]',
                  active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                )}
              >
                {door.hint}
              </span>
            </Button>
          )
        })}
      </div>

      <div className="mb-3 flex items-center gap-2 rounded-[10px] border border-border bg-card px-3">
        <Search size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          aria-label="Search Library"
          placeholder='Search — try "ML-KEM", "FIPS 203", or "hybrid TLS"'
          className="h-11 flex-1 bg-transparent text-[12.5px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      <div className="-mx-4 mb-4 flex snap-x gap-1.5 overflow-x-auto px-4 pb-1">
        {QUICK_VIEWS.map((qv) => (
          <Button
            key={qv.id}
            type="button"
            variant="ghost"
            onClick={() => updateFilter('qv', qv.id)}
            aria-pressed={quickView === qv.id}
            className={cn(
              'h-8 shrink-0 snap-start rounded-full border px-3 text-[11px] font-semibold',
              quickView === qv.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground'
            )}
          >
            {qv.label}
          </Button>
        ))}
      </div>

      {linkChips.length > 0 && (
        <div
          className="mb-3 flex flex-wrap items-center gap-1.5"
          data-testid="library-link-filters"
        >
          {linkChips.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-muted/60 py-0.5 pl-2.5 text-[11.5px]"
            >
              <span className="text-muted-foreground">{chip.kind}:</span>
              <span className="truncate font-medium text-foreground">{chip.label}</span>
              <Button
                type="button"
                variant="ghost"
                aria-label={`Remove ${chip.kind} filter`}
                onClick={chip.onClear}
                className="h-8 w-8 shrink-0 p-0 text-muted-foreground hover:bg-transparent"
              >
                <X size={12} aria-hidden="true" />
              </Button>
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {displayedItems.length === 0 && (
          <p className="text-[12.5px] text-muted-foreground">No documents match these filters.</p>
        )}
        {displayedItems.map((item) => {
          const bookmarked = libraryBookmarks.includes(item.referenceId)
          const dateLabel = item.lastVerified
            ? `verified ${formatLibDate(item.lastVerified)}`
            : item.lastUpdateDate
              ? `updated ${formatLibDate(item.lastUpdateDate)}`
              : formatLibDate(item.initialPublicationDate)
          return (
            <article
              key={item.referenceId}
              data-deeplink-id={item.referenceId}
              className="glass-panel rounded-2xl relative flex flex-col p-3.5"
            >
              <Button
                type="button"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleLibraryBookmark(item.referenceId)
                }}
                aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this document'}
                className={cn(
                  'absolute right-2.5 top-2.5 h-auto shrink-0 rounded p-1',
                  bookmarked ? 'text-warning' : 'text-muted-foreground/50'
                )}
              >
                {bookmarked ? (
                  <BookmarkCheck size={15} aria-hidden="true" />
                ) : (
                  <Bookmark size={15} aria-hidden="true" />
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDetailRef(item.referenceId)}
                aria-label={item.documentTitle}
                // Button's own base classes hard-code whitespace-nowrap; this
                // button wraps item.documentTitle (a real document title),
                // which inherited nowrap and would run off the right edge
                // instead of wrapping (2026-08-24, same defect class found
                // and fixed on Threats/Patents).
                className="h-auto w-full flex-col items-start gap-1 whitespace-normal rounded-none p-0 pr-8 text-left font-normal"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10.5px] text-muted-foreground">
                    {item.referenceId}
                  </p>
                  <h2 className="text-[13px] font-bold leading-snug text-foreground">
                    {item.documentTitle}
                  </h2>
                </div>
                <p className="text-[10.5px] text-muted-foreground">
                  {lifecycleLabel(item.lifecycleLabel)}
                  {dateLabel && ` · ${dateLabel}`}
                  {item.status && (
                    <span
                      className={cn(
                        'ml-1.5 rounded px-1.5 py-px text-sim-chip font-bold uppercase tracking-wide',
                        item.status === 'New'
                          ? 'bg-success/15 text-success-legible'
                          : 'bg-primary/15 text-primary'
                      )}
                    >
                      {item.status}
                    </span>
                  )}
                </p>
              </Button>
            </article>
          )
        })}
      </div>

      <p className="mt-4 border-t border-border pt-3 text-[10.5px] leading-relaxed text-muted-foreground">
        Category, organization, geography, trust-tier, and algorithm-family filters, sort options,
        and full-text semantic search are on a laptop.
      </p>

      <MobileSheet
        open={!!selected}
        onClose={() => setDetailRef(null)}
        title={selected?.referenceId}
        large
        shareUrl={selected ? `/library?ref=${encodeURIComponent(selected.referenceId)}` : undefined}
        testId="library-detail-sheet"
      >
        {selected && (
          <div className="flex flex-col gap-3">
            <div>
              <h2 className="text-[15px] font-bold leading-snug text-foreground">
                {selected.documentTitle}
              </h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {selected.authorsOrOrganization || 'Publisher not yet catalogued'}
                {' · '}
                {lifecycleLabel(selected.lifecycleLabel)}
                {documentDatesText(selected.initialPublicationDate, selected.lastUpdateDate) &&
                  ` · ${documentDatesText(selected.initialPublicationDate, selected.lastUpdateDate)}`}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                pqctoday catalog summary
              </p>
              <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                {selected.shortDescription?.trim() || MISSING_REVIEWED_SUMMARY}
              </p>
              <LibraryReviewProcess item={selected} />
              <CmsSourceGuide item={selected} />
              {needsScopeVerification(selected) && (
                <p className="rounded-lg border border-warning/40 bg-warning/10 p-2 text-[11px] leading-relaxed text-foreground">
                  {SCOPE_VERIFICATION_NOTE}
                </p>
              )}
              {paidSourceContext(selected) && (
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {paidSourceContext(selected)}
                </p>
              )}
            </div>
            <SuccessionLinks item={selected} onOpenRef={setDetailRef} />
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border pt-3">
              {[
                ['Type', selected.documentType],
                ['Catalog algorithm classification', selected.algorithmFamily],
                ['Catalog security-level tags', selected.securityLevels],
                ['Region', selected.regionScope],
                ['Migration urgency', selected.migrationUrgency],
                ['Confidence', ruleBasedConfidenceLabel(selected)],
                [
                  'Referenced by Library records',
                  selected.citationCount ? String(selected.citationCount) : undefined,
                ],
                ...libraryClassificationFacts(selected).map((f) => [f.label, f.value]),
              ]
                // Screen real estate is scarce here — a row that only says "N/A" or
                // "0" costs a line without telling the reader anything, so it's
                // dropped rather than shown as a placeholder (unlike desktop, which
                // has room to list every field for completeness).
                .filter(([, v]) => v && v !== '—' && v.trim().toUpperCase() !== 'N/A')
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sim-chip font-bold uppercase tracking-wide text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="mt-0.5 text-[11.5px] text-foreground">{value}</dd>
                  </div>
                ))}
            </dl>
            {(selected.algorithmFamily ||
              selected.securityLevels ||
              selected.protocolOrToolImpact ||
              selected.toolchainSupport) && (
              <p className="text-[10.5px] leading-relaxed text-muted-foreground">
                Catalog classifications and impact tags are pqctoday analysis, not necessarily
                publisher statements.
              </p>
            )}
            {documentTypeDescription(selected.documentType) && (
              <p
                data-testid="sheet-type-description"
                className="text-[10.5px] leading-relaxed text-muted-foreground"
              >
                <span className="font-semibold text-foreground/80">
                  Document type, {selected.documentType.trim()}:
                </span>{' '}
                {documentTypeDescription(selected.documentType)}
              </p>
            )}
            {selected.categories?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                {selected.categories.map((c) => (
                  <span
                    key={c}
                    className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] text-foreground"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
            {relatedLearnModules(selected).length > 0 && (
              <div className="border-t border-border pt-3" data-testid="sheet-learn-modules">
                <p className="mb-1.5 text-sim-chip font-bold uppercase tracking-wide text-muted-foreground">
                  Learn modules that use this document
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {relatedLearnModules(selected).map((m) => (
                    <li key={m.id}>
                      <Link
                        to={`/learn/${m.id}`}
                        className="inline-flex min-h-[32px] items-center rounded-md border border-border px-2 text-[11.5px] text-primary"
                      >
                        {m.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {libraryEnrichments[selected.referenceId] && (
              <div className="border-t border-border pt-3">
                <DocumentAnalysis enrichment={libraryEnrichments[selected.referenceId]} />
              </div>
            )}
            <div className="flex items-center gap-2 border-t border-border pt-3">
              {selectedSourceAction?.href ? (
                <a
                  href={selectedSourceAction.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={selectedSourceAction.description}
                  className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary text-[12.5px] font-bold text-primary-foreground"
                >
                  {selectedSourceAction.label}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : (
                <span className="flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-muted/50 text-[12px] font-semibold text-muted-foreground">
                  {selectedSourceAction?.label ?? 'Source link unavailable'}
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => toggleLibraryBookmark(selected.referenceId)}
                aria-pressed={libraryBookmarks.includes(selected.referenceId)}
                className="h-10 gap-1.5 px-3 text-[12.5px]"
              >
                <Bookmark
                  size={14}
                  className={
                    libraryBookmarks.includes(selected.referenceId)
                      ? 'fill-primary text-primary'
                      : ''
                  }
                  aria-hidden="true"
                />
                {libraryBookmarks.includes(selected.referenceId) ? 'Bookmarked' : 'Bookmark'}
              </Button>
            </div>
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              CSWP-39 requirements, trust/evidence detail, prior revisions and endorse/flag are on a
              laptop.
            </p>
          </div>
        )}
      </MobileSheet>
    </div>
  )
}
