// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Algorithms page: one list shape (decision 116) with five tabs. The page gives every tab the
 * same header, notice band and tab bar (`shell`); each tab fills the rest of the shape's slots: the
 * filter row, the At a glance tiles, the left facet column, the main block, named closed sections and
 * the one record viewer. Nothing sits between two slots.
 */
import { Fragment, useRef, useState, useMemo, useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { AlgorithmComparison } from './AlgorithmComparison'
import { NIST_ASD_SYMMETRIC_NOTE, NIST_ASD_SYMMETRIC_SOURCES } from './transitionGuidance'
import { AlgorithmDetailedComparison } from './AlgorithmDetailedComparison'
import { PQCProtocolMatrix } from './PQCProtocolMatrix'
import { IndustryLandscapeView } from './IndustryLandscapeView'
import { AlgorithmValidationView } from './AlgorithmValidationView'
import { AlgorithmCompareBar } from './AlgorithmCompareBar'
import { AlgorithmComparisonPanel } from './AlgorithmComparisonPanel'
import { comparisonParts } from './comparisonParts'
import { TabIntro } from './TabIntro'
import { transitionCounts } from './transitionCounts'
import { AlgorithmsTabFrame, type AlgorithmsShell } from './AlgorithmsTabFrame'
import { useCatalogueSlots } from './catalogueSlots'
import { TransitionCharts } from './TransitionCharts'
import { TransitionWizardPanel } from './TransitionWizardPanel'
import { HardwareBenchmarkEvidence } from './HardwareBenchmarkEvidence'
import { BlockFrame } from '@/components/grammar/BlockFrame'
import { algorithmTabs } from './algorithmTabs'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { AlgorithmInfoSection } from './AlgorithmInfoSection'
import { AlgorithmEntryDoors, personaEntryIntents, useEntryDismissed } from './AlgorithmEntryStrip'
import { Cnsa20Panel } from './Cnsa20Panel'
import { AlgorithmViewer } from './AlgorithmViewer'
import { usePersonaStore } from '../../store/usePersonaStore'
import { getAlgorithmDefaults } from '../../data/personaConfig'
import type { PersonaId } from '../../data/learningPersonas'
import {
  ALGORITHM_TAB_SLUGS,
  MAX_COMPARE,
  tabIdOfParam,
  useAlgorithmExplorer,
} from './useAlgorithmExplorer'
import { useScrollReturn } from './useScrollReturn'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { logAlgorithmView } from '@/utils/analytics'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import type { AlgorithmTransition } from '@/data/algorithmsData'
import {
  getCatalogueFreshness,
  getWithheldCatalogueRows,
  isClassical,
} from '@/data/pqcAlgorithmsData'
import {
  algoMatchesHighlight,
  highlightRowSelector,
  parseHighlight,
  transitionMatchesHighlight,
  transitionRowId,
  transitionRowSlug,
} from './highlightMatch'

import {
  CardGrid,
  DataSourceLine,
  LearningFrame,
  NextAction,
  NoticeLine,
  PageHeader,
  PageTabBar,
  RoleButton,
  StatTiles,
  type ShapeSection,
  type StatTile,
} from '@/components/grammar'
import { PILOT_ALGORITHMS } from '@/data/pilotGrammarCopy'

/** What each role can do with the list, in a sentence or two. */
const ALGO_PERSONA_HINTS: Record<PersonaId, string> = {
  executive:
    'Ask which of your systems still rely on RSA or elliptic curves, and whether their suppliers have a date for ML-KEM and ML-DSA. Under NIST guidance those classical algorithms are deprecated after 2030 and disallowed after 2035.',
  developer:
    'Before you swap an algorithm, check that the new keys, ciphertexts and signatures fit your buffers, packets and certificates: most are larger. Build on a published standard, and measure on your own target.',
  architect:
    'Treat each path as a starting point, not a drop-in replacement. Check that your protocol already has a specification for the new algorithm, and that your keys can be rotated to it.',
  grc: 'Use the transition dates to rank findings: a system on a listed classical algorithm needs a plan before the date its authority sets. This list does not decide which rules apply to you, and a standard here does not show that a product complies.',
  researcher:
    'Check the status and its source before you build on a scheme: some were withdrawn or not selected. Where a size or level is missing, take it from the specification, not from a neighbouring row.',
  'cert-engineer':
    'Plan the algorithm tests first. A CAVP validation of each algorithm comes before the module certificate; it is not the certificate itself.',
  ops: "Find which of your services still negotiate these classical algorithms. Before you turn on a replacement, check your exact product's documentation and validation status.",
  curious:
    'These algorithms protect web pages, messages and software updates. A large quantum computer could break the classical ones; the replacements are designed to resist it. Three common starting points are marked: ML-KEM-768, ML-DSA-65 and SLH-DSA-SHA2-128s.',
}

/** The two lists behind this page, as a reader would call them. */
const TRANSITION_DATA_NAME = 'PQC Today list of algorithm transitions'
const CATALOGUE_DATA_NAME = 'PQC Today list of algorithms and parameter sets'

const num = (n: number) => n.toLocaleString('en-GB')

export function AlgorithmsView({
  simEmbed = false,
  simEmbedParams,
}: {
  /** Rendered inside the simulation: no page header, and filters/tab state kept
   *  local so /simulation's own URL is never read or written. */
  simEmbed?: boolean
  /** Embedded only: the starting params, e.g. `tab=validation`. */
  simEmbedParams?: string
} = {}) {
  const phoneGutter = usePhoneGutter(simEmbed)
  const isPhone = useIsMobileShell()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const selectedRegion = usePersonaStore((s) => s.selectedRegion)
  const viewAccess = usePersonaStore((s) => s.viewAccess)
  const setAdvancedViewsUnlocked = usePersonaStore((s) => s.setAdvancedViewsUnlocked)

  // Persona-derived defaults — used to seed first-paint tab / filter / highlight
  // state when no URL params are present. Deep-links always win.
  const personaDefaults = useMemo(() => getAlgorithmDefaults(selectedPersona), [selectedPersona])

  // Shared explorer state (filters, comparison, tabs, data load) lives in the
  // hook so the standalone page and any embedded host behave identically.
  const explorer = useAlgorithmExplorer(personaDefaults, {
    urlSync: !simEmbed,
    initialParams: simEmbed ? (simEmbedParams ?? '') : '',
  })
  const {
    metadata,
    transitionMetadata,
    algorithmData,
    isLoading,
    cnsaLens,
    quickView,
    filterFunction,
    filterStatus,
    searchParams,
    updateSearchParams,
    handleTabChange,
    handleClearAllFilters,
    detailMode,
    handleDetailModeChange,
    handleToggleCompare,
    handleToggleTransitionRow,
    canCompareTransition,
    handleClearCompare,
    handleOpenComparison,
    handleExportCsv,
    compareKeys,
    showComparison,
    setShowComparison,
    compareType,
    baselineName,
    baselineAlgo,
    comparisonAlgos,
    compareSet,
    comparisonPanelRef,
    filteredAlgorithms,
    filteredTransitions,
    activeTab,
    highlightNotice,
    undoHighlightWidening,
    dismissHighlightNotice,
    selectedAlgo,
    algoNotFound,
    openAlgorithm,
    closeAlgorithm,
    selectedTransitionId,
    transitionNotFound,
    closeTransition,
  } = explorer

  // Back from a Library record, a lesson or another tab: the same place in the list.
  const pageRef = useRef<HTMLDivElement>(null)
  useScrollReturn(pageRef, !simEmbed)

  const catalogueFreshness = getCatalogueFreshness(metadata?.date)
  const catalogueQuality = useMemo(
    () => ({
      missingSource: algorithmData.filter((row) => !row.trustedSourceId || !row.statusUrl).length,
      researchGaps: algorithmData.filter((row) => row.hasResearchGap).length,
      // Read after load: the loader counts the rows it withholds as it parses.
      withheld: getWithheldCatalogueRows(),
    }),
    [algorithmData]
  )
  const withheldTotal =
    catalogueQuality.withheld.unclassified + catalogueQuality.withheld.placeholder
  const withheldParts = [
    catalogueQuality.withheld.unclassified > 0
      ? `${catalogueQuality.withheld.unclassified} unclassified`
      : null,
    catalogueQuality.withheld.placeholder > 0
      ? `${catalogueQuality.withheld.placeholder} placeholder${catalogueQuality.withheld.placeholder === 1 ? '' : 's'}`
      : null,
  ].filter(Boolean)

  const sectionParam = searchParams.get('section')
  const attackParam = searchParams.get('attack')
  const [infoOpen, setInfoOpen] = useState(false)
  const [entryDismissed, dismissEntry] = useEntryDismissed()

  // A link to a specific resource or sub-view bypasses the Curious preview
  // card — otherwise it swallows the very thing the link points at.
  const hasResourceParams =
    [
      'protocol',
      'industry',
      'mechanism',
      'usecase',
      'standard',
      'construction',
      'section',
      'attack',
      'engine',
      'case',
      'polarity',
      'kat',
      'compare',
      'highlight',
      'algo',
      'transition',
      'matrixHighlight',
    ].some((k) => searchParams.has(k)) || searchParams.get('mode') === 'compare'
  const isCuriousPreview =
    selectedPersona === 'curious' && viewAccess === 'preview' && !hasResourceParams

  // The five questions are hidden when the page has any pre-set filter/tab/search state
  const hasActiveParams = useMemo(() => {
    const watched = [
      'tab',
      'highlight',
      'family',
      'fn',
      'level',
      'region',
      'status',
      'q',
      'compare',
      'section',
      'cnsa',
      'gap',
      'quickview',
      'mode',
      'protocol',
      'matrixView',
      'matrixQ',
      'matrixStatus',
      'matrixAvailability',
      'matrixSort',
      'matrixHighlight',
      'landscapeQ',
      'algo',
      'usecase',
      'standard',
      'construction',
      'attack',
      'engine',
      'case',
      'polarity',
      'kat',
      'transition',
    ]
    return watched.some((key) => searchParams.has(key))
  }, [searchParams])

  // --- Highlight: URL deep-link wins, otherwise persona defaults apply when
  //     no other URL state is present (executive / curious land with pinned
  //     NIST picks; everyone else gets undefined). ---
  const highlightAlgorithms = useMemo(() => {
    const raw = searchParams.get('highlight')
    if (raw) {
      return new Set(
        raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    }
    if (personaDefaults.highlight && !hasActiveParams) {
      return new Set(personaDefaults.highlight)
    }
    return undefined
  }, [searchParams, personaDefaults.highlight, hasActiveParams])

  // Scroll to (and ring) the first visible row a ?highlight link names, on
  // Detailed and Transition. Persona-default highlights don't scroll.
  const urlHighlightNames = useMemo(
    () => parseHighlight(searchParams.get('highlight')),
    [searchParams]
  )
  // ?transition: the one linked Transition row (all rows sharing its id are
  // tinted; the scroll goes to the first) once it's visible —
  // useAlgorithmExplorer widens the filters first when it's hidden. It wins
  // over a ?highlight scroll on the same tab.
  const transitionRowVisible =
    !!selectedTransitionId &&
    activeTab === 'transition' &&
    filteredTransitions.some((t) => transitionRowId(t) === selectedTransitionId)
  useScrollToDeepLinkTarget(
    transitionRowVisible ? `transition-row|${selectedTransitionId}` : null,
    transitionRowVisible ? highlightRowSelector(deepLinkSelector(selectedTransitionId)) : null
  )

  const highlightTargetId = useMemo(() => {
    if (isLoading || urlHighlightNames.length === 0) return null
    if (transitionRowVisible) return null
    if (activeTab === 'detailed') {
      const row = filteredAlgorithms.find((a) =>
        urlHighlightNames.some((h) => algoMatchesHighlight(a.name, h))
      )
      return row ? row.name : null
    }
    if (activeTab === 'transition') {
      const row = filteredTransitions.find((t) =>
        urlHighlightNames.some((h) => transitionMatchesHighlight(t, h))
      )
      return row ? transitionRowId(row) : null
    }
    return null
  }, [
    isLoading,
    urlHighlightNames,
    activeTab,
    filteredAlgorithms,
    filteredTransitions,
    transitionRowVisible,
  ])
  useScrollToDeepLinkTarget(
    highlightTargetId ? `${activeTab}|${highlightTargetId}` : null,
    highlightTargetId ? highlightRowSelector(deepLinkSelector(highlightTargetId)) : null
  )

  // ?algo: scroll to (and ring) the linked row on Detailed once it's visible
  // (useAlgorithmExplorer widens the filters first when it's hidden).
  const algoRowVisible =
    !!selectedAlgo &&
    activeTab === 'detailed' &&
    filteredAlgorithms.some((a) => a.id === selectedAlgo.id)
  useScrollToDeepLinkTarget(
    algoRowVisible ? `algo|${selectedAlgo.id}` : null,
    algoRowVisible ? highlightRowSelector(deepLinkSelector(selectedAlgo.name)) : null
  )

  // A row of the Transition Guide opens in the one record viewer; its address is ?transition=<row slug>
  // (a new history entry, so Back closes it).
  const openTransition = (t: AlgorithmTransition) =>
    updateSearchParams({ transition: transitionRowSlug(t) }, { push: true })

  // 2026-08-02 (design_handoff_2026_pages/IMPLEMENTATION-PLAN-ALGORITHMS-
  // 2026-08-01.md §3.2): the curious-only Protocol Support lock (P2.3,
  // formerly gated on algorithmsTabsVisited/markAlgorithmsTabVisited in
  // usePersonaStore) is removed — "a reference table teaches nothing by
  // being hidden." The tab is unlocked from first paint for every persona
  // now. algorithmsTabsVisited/markAlgorithmsTabVisited are left in
  // usePersonaStore itself (not read anywhere else) rather than removed —
  // pruning a field from that widely-shared, version-9 persisted store is a
  // separate, higher-risk cleanup than this fix calls for.

  // One view event each time an algorithm's detail opens (by click or by deep link).
  const selectedAlgoName = selectedAlgo?.name
  useEffect(() => {
    if (selectedAlgoName) logAlgorithmView(selectedAlgoName)
  }, [selectedAlgoName])

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info/export/endorse/flag render there now, not as
  // a row on the page itself. Mirrors TimelineView.tsx's pattern.
  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'Post-Quantum Algorithms & Protocols',
      // Each tab draws its own Data source line under its list; Info goes to it.
      dataSource: {
        name: `${TRANSITION_DATA_NAME}, ${CATALOGUE_DATA_NAME}`,
        updated: metadata?.date ?? transitionMetadata?.date,
        inPage: true,
      },
      onExport: handleExportCsv,
      endorseUrl: buildEndorsementUrl({
        category: 'algorithm-endorsement',
        title: 'Endorse: PQC Algorithms & Protocols',
        resourceType: 'Algorithms Page',
        resourceId: 'Post-Quantum Algorithms & Protocols',
        resourceDetails:
          '**Page:** Post-Quantum Algorithms & Protocols — compare PQC algorithms and IETF protocol support.',
        pageUrl: '/algorithms',
      }),
      endorseLabel: 'Algorithms Page',
      endorseResourceType: 'Algorithms',
      flagUrl: buildFlagUrl({
        category: 'algorithm-endorsement',
        title: 'Flag: PQC Algorithms & Protocols',
        resourceType: 'Algorithms Page',
        resourceId: 'Post-Quantum Algorithms & Protocols',
        resourceDetails:
          '**Page:** Post-Quantum Algorithms & Protocols — compare PQC algorithms and IETF protocol support.',
        pageUrl: '/algorithms',
      }),
      flagLabel: 'Algorithms Page',
      flagResourceType: 'Algorithms',
    })
    return () => clearPageActions()
  }, [handleExportCsv, metadata, transitionMetadata])

  // ── Header (part A): the role's note, its hint and its entries are the one For-you line ──
  const personaNote = usePersonaForYou('/algorithms')
  const entryIntents = personaEntryIntents(selectedPersona, selectedRegion)
  const forYou = personaNote
    ? {
        role: personaNote.role,
        content: (
          <div className="flex flex-col gap-2">
            {personaNote.content}
            {selectedPersona && <p>{ALGO_PERSONA_HINTS[selectedPersona]}</p>}
            {entryIntents.map((intent) => (
              <div key={intent.label} className="flex flex-wrap items-center gap-2">
                <RoleButton dense onClick={() => updateSearchParams(intent.params)}>
                  {intent.label}
                </RoleButton>
                <span className="type-small text-muted-foreground">{intent.description}</span>
              </div>
            ))}
          </div>
        ),
      }
    : undefined

  // The count beside the title is the open tab's own list, whole: the filters change the strip below it.
  const headerCount = (() => {
    // The simplified view shows no list, so it gives only the one number its card explains.
    if (isCuriousPreview) return undefined
    switch (activeTab) {
      case 'transition':
        return {
          value: transitionCounts(explorer.transitionData).rows,
          unit: 'transition rows',
          title:
            'One row for each classical algorithm, key size, purpose and region, before filters.',
        }
      case 'detailed':
        return {
          value: algorithmData.length,
          unit: 'parameter sets',
          title: `Each named size of an algorithm is one parameter set. ${catalogueFreshness.label}. This is the imported file date, not proof that every row was reviewed on that date.`,
        }
      case 'support':
        return {
          value: PROTOCOL_MATRIX.filter((p) => !p.historical).length,
          unit: 'protocols',
          title: 'Protocols in use, before filters. Deprecated ones are listed on request.',
        }
      case 'landscape':
        return {
          value: loadIndustryLandscape().useCases.length,
          unit: 'use cases',
          title: 'Use cases in every industry, before filters.',
        }
      default:
        return undefined
    }
  })()

  const header = simEmbed ? null : (
    <PageHeader
      title="Post-Quantum Algorithms & Protocols"
      decision={PILOT_ALGORITHMS.decision}
      // On a phone the advice waits in "How to read this list", so the first record is on the first screen.
      takeaway={isPhone ? undefined : PILOT_ALGORITHMS.takeaway}
      count={headerCount?.value ? headerCount : undefined}
      forYou={forYou}
      titleClassName="page-title"
    />
  )

  // ── Notice band (part B): the educational boundary and the catalogue health fold into More ──
  const algoNotFoundNotice = algoNotFound ? (
    <div data-notice>
      <DeepLinkNotice
        kind="not-found"
        message={`No algorithm matches "${algoNotFound}" — it may have been renamed or retired.`}
        onDismiss={closeAlgorithm}
      />
    </div>
  ) : null
  const transitionNotFoundNotice =
    activeTab === 'transition' && transitionNotFound ? (
      <div data-notice>
        <DeepLinkNotice
          kind="not-found"
          message={`No Transition Guide row matches "${transitionNotFound}" — it may have been renamed or retired.`}
          onDismiss={closeTransition}
        />
      </div>
    ) : null
  const highlightNoticeEls =
    (activeTab === 'detailed' || activeTab === 'transition') && highlightNotice ? (
      <>
        {highlightNotice.widened && (
          <div data-notice>
            <DeepLinkNotice
              kind="widened"
              message={highlightNotice.widened.message}
              onUndo={undoHighlightWidening}
              onDismiss={dismissHighlightNotice}
            />
          </div>
        )}
        {highlightNotice.notFound && (
          <div data-notice>
            <DeepLinkNotice
              kind="not-found"
              message={highlightNotice.notFound}
              onDismiss={dismissHighlightNotice}
            />
          </div>
        )}
      </>
    ) : null
  const notice = (
    <>
      <div ref={pageRef}>
        <NoticeLine
          compact
          notA={
            isPhone
              ? 'product or compliance advice'
              : 'algorithm certification, product validation, compliance, or a performance prediction'
          }
          more={
            <div className="flex flex-col gap-2">
              <section aria-label="Educational boundary">
                <strong className="text-foreground">Educational boundary.</strong> This explorer
                compares algorithm standards, catalog records, protocol maturity, and tests included
                in PQC Today. It does not certify an algorithm, validate a product, establish
                compliance, or predict performance on your system. Follow each source and measure
                your own implementation before making a deployment decision.
              </section>
              <section aria-label="Catalog evidence health" className="text-muted-foreground">
                <p>
                  <strong className="text-foreground">Catalog evidence health:</strong>{' '}
                  {catalogueFreshness.label}. This is the imported file date, not proof that every
                  row was reviewed on that date. The source file does not yet record a row reviewer,
                  verification method, source locator, or next-review date.
                </p>
                <p className="mt-1" data-testid="catalogue-row-counts">
                  {algorithmData.length} catalog rows shown
                  {withheldTotal > 0 &&
                    `; ${withheldTotal} withheld (${withheldParts.join(', ')}) because they cannot support a defensible comparison yet`}
                  . Of the rows shown, {catalogueQuality.missingSource} lack either a source
                  identifier or status link and {catalogueQuality.researchGaps} have at least one
                  missing or unresearched field. Open a row to inspect its available provenance.
                </p>
              </section>
            </div>
          }
        />
      </div>
      {algoNotFoundNotice}
      {transitionNotFoundNotice}
      {highlightNoticeEls}
    </>
  )

  // ── Tab bar (part C): the five tabs ──
  const tabs = (
    <PageTabBar
      tabs={algorithmTabs}
      value={ALGORITHM_TAB_SLUGS[activeTab]}
      onChange={(slug) => handleTabChange(tabIdOfParam(slug) ?? 'transition')}
      label="Algorithms views"
    />
  )

  const learningFrame = (
    <LearningFrame
      variant="light"
      establishes={PILOT_ALGORITHMS.learningFrame.establishes}
      doesNot={PILOT_ALGORITHMS.learningFrame.doesNot}
    />
  )
  const shell: AlgorithmsShell = {
    header,
    notice,
    // On a phone it follows the list, which a reader came for.
    learningFrame: simEmbed || isPhone ? undefined : learningFrame,
    nextAction: simEmbed ? undefined : (
      <div className="flex flex-col gap-3">
        <NextAction
          hubStep={PILOT_ALGORITHMS.nextAction.hubStep}
          ownToolsStep={PILOT_ALGORITHMS.nextAction.ownToolsStep}
        />
        {isPhone && learningFrame}
      </div>
    ),
    tabs,
    className: cn('pb-24', phoneGutter),
  }

  // ── The filter slots Transition Guide and Detailed Comparison share ──
  const catalogueTab = activeTab === 'detailed' ? 'detailed' : 'transition'
  const slots = useCatalogueSlots({
    x: explorer,
    tab: catalogueTab,
    selectedPersona,
    personaDefaults,
  })
  const noFilters = slots.activeFilters.filters.length === 0

  const tilesFor = (tiles: StatTile[], aside: string) => (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={aside}
      phoneLayout="two-column-actions"
      tiles={tiles}
    />
  )

  // Sections every catalogue tab can carry.
  const catalogueSections = (): ShapeSection[] => {
    const out: ShapeSection[] = []
    if (!simEmbed && !selectedPersona && !hasActiveParams && !entryDismissed)
      out.push({
        id: 'what-are-you-trying-to-do',
        title: 'What are you trying to do?',
        summary: 'Five ways in, each going to its tab',
        count: 5,
        defaultOpen: true,
        content: (
          <AlgorithmEntryDoors
            onApply={(params) => {
              updateSearchParams(params)
              dismissEntry()
            }}
          />
        ),
      })
    // Executive mandate readout — turns the comparison workbench into a
    // "what must I adopt, and where are the deadlines" answer. Exec only.
    if (selectedPersona === 'executive')
      out.push({
        id: 'high-assurance-profile',
        title: 'What one high-assurance profile specifies',
        summary: 'CNSA 2.0 for US National Security Systems',
        content: (
          <div className="flex flex-col gap-2 type-body">
            <p>
              For US National Security Systems, CNSA 2.0 requires <strong>ML-KEM-1024</strong> for
              key establishment and <strong>ML-DSA-87</strong> for signatures. ML-KEM-768 /
              ML-DSA-65 are useful general-purpose NIST examples, but publication in a FIPS does not
              itself create a universal federal mandate. The tables below teach the engineering
              differences; consult the primary policy for the system, agency, sector, and region in
              scope.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/compliance"
                className="type-button text-primary-legible underline underline-offset-4"
              >
                Compliance deadlines →
              </Link>
              <Link
                to="/timeline"
                className="type-button text-primary-legible underline underline-offset-4"
              >
                Migration timeline →
              </Link>
            </div>
          </div>
        ),
      })
    if (cnsaLens)
      out.push({
        id: 'cnsa-2-0',
        title: 'CNSA 2.0 suite',
        summary: 'What the lens narrows to, its timeline and the hybrid guidance',
        defaultOpen: true,
        content: <Cnsa20Panel bare />,
      })
    // Cross-link to PQC Candidates module when filtering by Candidate status
    if (filterStatus === 'candidate' || filterStatus === 'Candidate')
      out.push({
        id: 'pqc-candidates',
        title: 'PQC Candidates & Standardization Lifecycle',
        summary: 'What an active candidate is, and where to read about it',
        defaultOpen: true,
        content: (
          <p className="type-body">
            These are NIST Additional Signatures Round 3 candidates, not yet standardized. To
            understand the standardization lifecycle — the four math families, the cryptanalysis
            events, and the worldwide parallel tracks (KpqC, CACR, ISO/IEC) — see the{' '}
            <Link
              to="/learn/pqc-candidates"
              className="font-semibold text-primary-legible underline underline-offset-4"
            >
              PQC Candidates &amp; Standardization Lifecycle
            </Link>{' '}
            learn module.
          </p>
        ),
      })
    return out
  }

  // ── The Curious preview: the heavy tables wait until the reader unlocks them ──
  if (isCuriousPreview) {
    return (
      <AlgorithmsTabFrame
        shell={{ ...shell, tabs: undefined }}
        main={
          <CardGrid
            title={`${algorithmData.length || 'Dozens of'} catalog entries — three common starting points`}
            hideTitle={false}
            columns={1}
            cards={[
              {
                id: 'starting-points',
                title: 'Three common starting points',
                body: (
                  <div className="flex flex-col gap-2">
                    <p>
                      NIST published its first three post-quantum standards in August 2024 (FIPS 203
                      / 204 / 205): one for key establishment (ML-KEM), one for general-purpose
                      signatures (ML-DSA), and a hash-based backup (SLH-DSA). The rest of this page
                      also covers hash-based signatures already standardized for firmware (LMS /
                      XMSS), algorithms selected but not yet published (FN-DSA, HQC), other
                      countries&apos; standards, and the classical algorithms being retired.
                    </p>
                    <ul className="flex list-disc flex-col gap-1.5 pl-5">
                      <li>
                        <strong>ML-KEM-768</strong> — a parameter set of the ML-KEM
                        key-encapsulation mechanism, and the default FIPS 203 recommends; a
                        candidate for key establishment where RSA or ECDH is used today, not a
                        drop-in replacement. Public key ~1.2 KB, ciphertext ~1.1 KB.
                      </li>
                      <li>
                        <strong>ML-DSA-65</strong> — a mid-level ML-DSA parameter set; a candidate
                        for digital signatures where RSA or ECDSA is used today. Signature ~3.3 KB.
                      </li>
                      <li>
                        <strong>SLH-DSA-SHA2-128s</strong> — hash-based backup signature whose
                        security rests only on hash functions. Much larger signatures: ~7.8 KB.
                      </li>
                    </ul>
                  </div>
                ),
                startAction: {
                  label: 'Show full algorithm comparison',
                  onClick: () => setAdvancedViewsUnlocked(true),
                },
                action: { label: 'Learn the basics first', href: '/learn/pqc-101' },
              },
            ]}
          />
        }
      />
    )
  }

  // ── Loading: the shape's own skeleton ──
  if (isLoading) {
    return (
      <AlgorithmsTabFrame shell={shell} main={<BlockFrame title="Algorithms" status="loading" />} />
    )
  }
  if (
    (activeTab === 'detailed' && explorer.failedSources.catalogue) ||
    (activeTab === 'transition' && explorer.failedSources.transitions)
  ) {
    const title = activeTab === 'transition' ? 'Algorithm transition' : 'Detailed comparison'
    return (
      <AlgorithmsTabFrame
        shell={shell}
        main={
          <BlockFrame
            title={title}
            status="error"
            errorThing={title.toLowerCase()}
            onRetry={explorer.retrySources}
            onReport={() =>
              window.open(
                buildFlagUrl({
                  category: 'algorithm-endorsement',
                  title: 'Flag: ' + title,
                  resourceType: 'Algorithms Page',
                  resourceId: title,
                  resourceDetails: 'The algorithm records could not load.',
                  pageUrl: '/algorithms',
                }),
                '_blank',
                'noopener,noreferrer'
              )
            }
          />
        }
      />
    )
  }

  // The snapshot the rows come from, under the list so its date stays next to the rows.
  const dataLine = (name: string, file: { date: Date | null } | null | undefined) =>
    file ? <DataSourceLine name={name} updated={file.date ?? undefined} /> : null

  const infoModal = (
    <AlgorithmInfoSection
      open={infoOpen}
      onOpenChange={(next) => {
        setInfoOpen(next)
        // The info control opens the section under the list: bring it into view.
        if (next)
          requestAnimationFrame(() =>
            document
              .getElementById('algorithm-about-data')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          )
      }}
    />
  )
  const withModal = (node: ReactNode) => (
    <>
      {node}
      {infoModal}
    </>
  )

  // ── Transition Guide ──
  if (activeTab === 'transition') {
    // Every number is counted from the rows in view, so the strip and the list always agree.
    const shown = transitionCounts(filteredTransitions)
    const all = transitionCounts(explorer.transitionData)
    const outOf = (n: number, total: number) => (n !== total ? `of ${num(total)}` : undefined)
    const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)
    const tiles: StatTile[] = [
      {
        id: 'rows',
        label: plural(shown.rows, 'row in the list', 'rows in the list'),
        shortLabel: isPhone ? plural(shown.rows, 'row', 'rows') : undefined,
        value: num(shown.rows),
        valueTestId: 'transition-rows',
        hint: outOf(shown.rows, all.rows),
        title: 'One row for each classical algorithm, key size, purpose and region',
        action: 'See the list ›',
        pressed: noFilters,
        onSelect: handleClearAllFilters,
      },
      {
        id: 'paths',
        label: plural(shown.paths, 'transition path', 'transition paths'),
        shortLabel: isPhone ? plural(shown.paths, 'path', 'paths') : undefined,
        value: num(shown.paths),
        valueTestId: 'transition-paths',
        hint: outOf(shown.paths, all.paths),
        title: 'One path for each possible successor on a row, whatever its status',
      },
      {
        id: 'classical',
        label: plural(
          shown.classicalAlgorithms.length,
          'distinct classical algorithm',
          'distinct classical algorithms'
        ),
        shortLabel: isPhone ? 'classical' : undefined,
        value: num(shown.classicalAlgorithms.length),
        valueTestId: 'transition-classical',
        hint: outOf(shown.classicalAlgorithms.length, all.classicalAlgorithms.length),
        title: `Key sizes, curves and padding schemes are not counted separately: ${shown.classicalAlgorithms.join(', ')}`,
      },
      {
        id: 'final',
        label: plural(
          shown.finalNistStandards.length,
          'final NIST standard cited',
          'final NIST standards cited'
        ),
        shortLabel: isPhone ? 'final NIST' : undefined,
        value: num(shown.finalNistStandards.length),
        valueTestId: 'transition-final-standards',
        hint: outOf(shown.finalNistStandards.length, all.finalNistStandards.length),
        title: `Each standard is counted once: ${shown.finalNistStandards.join(', ') || 'none in these rows'}`,
      },
    ]
    const sections = catalogueSections()
    if (showComparison && comparisonAlgos.length >= 2)
      sections.push({
        id: 'comparison',
        title: 'Comparison',
        summary: 'The picked rows side by side, with their classical baseline',
        count: comparisonParts(comparisonAlgos, baselineAlgo).compared.length,
        defaultOpen: true,
        content: (
          <div ref={comparisonPanelRef}>
            <AlgorithmComparisonPanel
              algorithms={comparisonAlgos}
              baseline={baselineAlgo}
              activeTab={activeTab}
              onClose={() => setShowComparison(false)}
              onRemove={handleToggleCompare}
              onOpenAlgorithm={openAlgorithm}
            />
          </div>
        ),
      })
    sections.push({
      id: 'transition-size-security',
      title: 'Key sizes, signature sizes and security levels',
      content: (
        <TransitionCharts
          onOpen={(name) =>
            updateSearchParams({ tab: ALGORITHM_TAB_SLUGS.detailed, algo: name }, { push: true })
          }
        />
      ),
    })
    sections.push({
      id: 'what-are-you-replacing',
      title: 'What are you replacing?',
      summary: 'A guided pick for a phone: RSA, ECDH, X25519 or signatures',
      className: 'md:hidden',
      content: <TransitionWizardPanel data={filteredTransitions} />,
    })
    return withModal(
      <AlgorithmsTabFrame
        shell={shell}
        intro={<TabIntro tab="transition" />}
        filters={slots.filters}
        activeFilters={slots.activeFilters}
        tiles={tilesFor(tiles, 'Counts follow your filters')}
        facets={slots.facets}
        facetsLabel="Filter the algorithms"
        main={
          <>
            <AlgorithmComparison
              highlightAlgorithms={highlightAlgorithms}
              selectedRowId={selectedTransitionId}
              filteredData={filteredTransitions}
              compareSet={compareSet}
              compareType={compareType}
              maxCompareReached={compareKeys.length >= MAX_COMPARE}
              canPick={canCompareTransition}
              onToggleTransitionRow={handleToggleTransitionRow}
              onOpenRow={openTransition}
              onCloseRow={closeTransition}
              onClearFilters={slots.clearFilters}
            />
            <p className="type-small text-muted-foreground">
              {NIST_ASD_SYMMETRIC_NOTE} Sources:{' '}
              {NIST_ASD_SYMMETRIC_SOURCES.map((s, i) => (
                <Fragment key={s.href}>
                  {i > 0 && ', '}
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 text-primary-legible font-semibold"
                  >
                    {s.label}
                  </a>
                </Fragment>
              ))}
              .
            </p>
            {dataLine(TRANSITION_DATA_NAME, transitionMetadata)}
            <AlgorithmCompareBar
              compareKeys={compareKeys}
              baselineName={baselineName}
              compareType={compareType}
              classicalNames={comparisonAlgos.filter(isClassical).map((a) => a.name)}
              onRemove={(key) => handleToggleCompare(key)}
              onClearAll={handleClearCompare}
              onCompare={handleOpenComparison}
            />
          </>
        }
        sections={sections}
      />
    )
  }

  // ── Detailed Comparison ──
  if (activeTab === 'detailed') {
    const total = slots.countWith({
      quickView: 'none',
      family: 'All',
      fn: 'All',
      level: 'All',
      region: 'All',
      status: 'All',
      cnsa: false,
      gap: false,
      q: '',
    })
    const tiles: StatTile[] = [
      {
        id: 'algorithms',
        label: 'parameter sets',
        shortLabel: isPhone ? 'sets' : undefined,
        value: num(filteredAlgorithms.length),
        hint: filteredAlgorithms.length !== total ? `of ${num(total)}` : undefined,
        action: 'See the list ›',
        pressed: noFilters,
        onSelect: handleClearAllFilters,
      },
      {
        id: 'signatures',
        label: 'signature parameter sets',
        shortLabel: isPhone ? 'signature' : undefined,
        value: num(slots.countWith({ fn: 'Signature' })),
        action: 'Filter the list ›',
        pressed: filterFunction === 'Signature',
        onSelect: () => explorer.handleFunctionChange('Signature'),
      },
      {
        id: 'kems',
        label: 'KEM parameter sets',
        shortLabel: isPhone ? 'KEM' : undefined,
        value: num(slots.countWith({ fn: 'KEM' })),
        action: 'Filter the list ›',
        pressed: filterFunction === 'KEM',
        onSelect: () => explorer.handleFunctionChange('KEM'),
      },
      {
        id: 'final',
        label: 'in Final NIST standards',
        shortLabel: isPhone ? 'final NIST' : undefined,
        value: num(slots.countWith({ quickView: 'final-nist-standards' })),
        action: 'Filter the list ›',
        pressed: quickView === 'final-nist-standards',
        onSelect: () => explorer.handleQuickView('final-nist-standards'),
      },
    ]
    const sections = catalogueSections()
    sections.push({
      id: 'hardware-case-study',
      title: 'Measured hardware case study: signing throughput',
      summary: 'Four-worker PKCS#11 signing results on one bench, compared within the table only',
      content: <HardwareBenchmarkEvidence bare />,
    })
    return withModal(
      <AlgorithmsTabFrame
        shell={shell}
        intro={<TabIntro tab="detailed" />}
        filters={slots.filters}
        activeFilters={slots.activeFilters}
        tiles={tilesFor(tiles, `from ${num(total)} parameter sets`)}
        facets={slots.facets}
        facetsLabel="Filter the algorithms"
        main={
          <>
            <AlgorithmDetailedComparison
              highlightAlgorithms={highlightAlgorithms}
              onInfoOpen={() => setInfoOpen(true)}
              filteredAlgorithms={filteredAlgorithms}
              compareSet={compareSet}
              compareType={compareType}
              maxCompareReached={compareKeys.length >= MAX_COMPARE}
              onToggleCompare={handleToggleCompare}
              detailMode={detailMode}
              onDetailModeChange={handleDetailModeChange}
              comparisonAlgos={comparisonAlgos}
              baselineAlgo={baselineAlgo}
              selectedAlgoId={selectedAlgo?.id ?? null}
              onOpenAlgorithm={openAlgorithm}
              onClearFilters={slots.clearFilters}
            />
            {dataLine(CATALOGUE_DATA_NAME, metadata)}
          </>
        }
        sections={sections}
        viewer={<AlgorithmViewer algorithm={selectedAlgo} onClose={closeAlgorithm} />}
      />
    )
  }

  // ── Protocol Support, Industry Landscape, Validation: each tab fills the same slots itself ──
  if (activeTab === 'support')
    return withModal(<PQCProtocolMatrix shell={shell} embedded={simEmbed} />)
  if (activeTab === 'landscape') return withModal(<IndustryLandscapeView shell={shell} />)
  return withModal(
    <AlgorithmValidationView
      shell={shell}
      sectionParam={sectionParam}
      attackParam={attackParam}
      engineParam={searchParams.get('engine')}
      caseParam={searchParams.get('case')}
      polarityParam={searchParams.get('polarity')}
      katParam={searchParams.get('kat')}
      onUpdateParams={updateSearchParams}
    />
  )
}
