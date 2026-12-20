// SPDX-License-Identifier: AGPL-3.0-only
import { ChartBlockBoundary as BlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { buildFlagUrl } from '@/utils/endorsement'
import { InventoryAnswerComparison } from '@/components/ui/InventoryAnswerComparison'
import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'
import { flushSync } from 'react-dom'
import { FileBarChart, AlertCircle } from 'lucide-react'
import { ReportContent } from './ReportContent'
import { ReportToc } from './ReportToc'
import { ReportNextSteps } from './ReportNextSteps'
import { useAssessmentStore } from '../../store/useAssessmentStore'
import { useAssessmentResultStore } from '../../store/useAssessmentResultStore'
import { computeAssessment } from '../../hooks/assessmentUtils'
import { computeAssessmentAsync } from '../../hooks/assessment/orchestrator'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import { useModuleStore } from '../../store/useModuleStore'
import { useWorkflowPhaseTracker } from '@/hooks/useWorkflowPhaseTracker'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import {
  useResolvedSharedReportState,
  sampleReportView,
  REPORT_LINK_PARAMS,
} from '@/hooks/useResolvedSharedReport'
import { buildReportToc } from './reportTocModel'
import { usePhaseFilter } from '@/hooks/usePhaseFilter'
import {
  LearningFrame,
  ListPage,
  NoticeLine,
  PageHeader,
  BlockFrame,
  TagChip,
  type ShapeSection,
} from '@/components/grammar'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'
import { HubLensRow } from '@/components/shared/HubLensRow'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { logReportViewed, logReportCta } from '@/utils/analytics'
import { PersonaSuggestionCard } from '@/components/Assess/PersonaSuggestionCard'
import { getBeltTierLabel } from '@/data/personaConfig'
import { useAwarenessScore } from '@/hooks/useAwarenessScore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildReportShareUrl } from './sections/reportContentActions'
import { ReportSummary, answersGiven } from './ReportSummary'
import { hasAnyAnswer, TRACK_INFO } from '@/components/Assess/redesign/assessFlowModel'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { globeCountryName } from '@/components/World/worldCoverage'
import { worldGlobeCountryHref, worldIndustryHref } from '@/components/World/worldHref'

const planningIssueUrl = buildFlagUrl({
  category: 'pqc-tool-endorsement',
  title: 'Report summary failed to load',
  resourceType: 'Hub page',
  resourceId: 'Assessment report',
  resourceDetails: 'The assessment report summary could not load.',
  pageUrl: '/report',
})

/**
 * Persona-flavored maturity tier chip rendered just under the page header
 * (P15-P1-04). Only renders for personas with a tier-label override
 * (executive, curious) per CC-13.
 */
function MaturityTierChip() {
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const { hasStarted, belt } = useAwarenessScore()
  if (!hasStarted) return null
  const tier = getBeltTierLabel(selectedPersona, belt.name)
  if (!tier) return null
  return (
    <div className="mb-4 -mt-2 flex justify-center sm:justify-start">
      <TagChip>{`${tier} · ${belt.name}`}</TagChip>
    </div>
  )
}

/** Mounted only for the recipient's own report, never shared/example resolution. */
function OwnReportProgressTracker() {
  useWorkflowPhaseTracker('assess')
  const assessmentStatus = useAssessmentStore((state) => state.assessmentStatus)
  useEffect(() => {
    if (assessmentStatus !== 'complete') return
    useModuleStore.getState().updateModuleProgress('assess', {
      status: 'completed',
      completedSteps: ['assessment-completed'],
    })
  }, [assessmentStatus])
  return null
}

export const ReportView: React.FC<{ simEmbed?: boolean }> = ({ simEmbed = false }) => {
  // simEmbed: rendered headless inside the simulation — the page chrome
  // (breadcrumb + PageHeader) is hidden so the sim's own header stays on top.
  // ReportView only reads searchParams (no writes), so no URL isolation is needed.
  const phoneGutter = usePhoneGutter(simEmbed)
  const isPhone = useIsMobileShell()
  const forYou = usePersonaForYou('/report')
  const assessmentState = useAssessmentStore()
  const { assessmentStatus, getInput, setResult, lastResult } = assessmentState
  const livePersona = usePersonaStore((state) => state.selectedPersona)
  const [searchParams] = useSearchParams()
  const { view: linkedView, pending: linkResolutionPending } =
    useResolvedSharedReportState(livePersona)
  const carriesLink = REPORT_LINK_PARAMS.some((param) => searchParams.has(param))
  const sharedLinkPending = carriesLink && linkResolutionPending
  const linkedScope = !!linkedView || sharedLinkPending
  const input = getInput()
  const hasOwnAnswers = hasAnyAnswer(assessmentState) || !!input
  // `getInput()` builds a fresh AssessmentInput on every store read, so plain
  // useMemo([input]) never hits. Key on a stable serialization instead — the
  // input is ~30 small primitive/array fields, so stringify is cheap relative
  // to the 10-stage computeAssessment pipeline this guards against re-running
  // on every render (was firing on every persona toggle, module-store update,
  // or unrelated remount).
  const inputKey = input ? JSON.stringify(input) : null

  // Async report-compute path: runs the 10-stage pipeline with yields between
  // stages so React can paint a progress log while the pipeline grinds.
  // First-mount on a comprehensive assessment is 800-1500ms on slow machines;
  // each yield gives the browser ~16ms to paint, so the bar animates.
  const [computeAttempt, setComputeAttempt] = useState(0)
  const [computeState, setComputeState] = useState<{
    result: ReturnType<typeof computeAssessment> | null
    /** The input `result` was computed from — lags `inputKey` while a recompute runs. */
    resultInputKey: string | null
    log: LogEntry[]
    computing: boolean
  }>({ result: null, resultInputKey: null, log: [], computing: false })

  useEffect(() => {
    let cancelled = false
    if (linkedScope) return
    if (
      (assessmentStatus === 'complete' || assessmentStatus === 'in-progress' || hasOwnAnswers) &&
      input
    ) {
      // Re-using a previously-computed result if the inputKey is unchanged
      // (avoids re-running the pipeline on every render — same purpose the
      // earlier useMemo served).
      // A run still in flight is restarted rather than skipped: this effect's
      // cleanup cancels it, so skipping would leave the stale result on screen.
      if (
        computeState.resultInputKey === inputKey &&
        computeState.result &&
        !computeState.computing
      )
        return
      setComputeState((prev) => ({
        // Keep the previously-computed result on screen while we re-run, so a
        // persona toggle or answer edit updates the report in place instead of
        // swapping it for the loading screen (which also drops scroll position
        // and every section's open/closed state).
        result: prev.result,
        resultInputKey: prev.resultInputKey,
        log: [],
        computing: true,
      }))
      computeAssessmentAsync(input, (label, durationMs) => {
        if (cancelled) return
        setComputeState((prev) => ({
          ...prev,
          log: [...prev.log, { status: 'success', message: label, durationMs }],
        }))
      })
        .then((r) => {
          if (cancelled) return
          setComputeState((prev) => ({
            ...prev,
            result: r,
            resultInputKey: inputKey,
            computing: false,
          }))
        })
        .catch((err) => {
          if (cancelled) return
          setComputeState((prev) => ({
            ...prev,
            computing: false,
            log: [
              ...prev.log,
              {
                status: 'error',
                message: `Assessment failed — ${err instanceof Error ? err.message : String(err)}`,
              },
            ],
          }))
        })
    } else if (assessmentStatus === 'complete' && lastResult) {
      setComputeState({
        result: lastResult,
        resultInputKey: null,
        log: [],
        computing: false,
      })
    } else {
      setComputeState({
        result: null,
        resultInputKey: null,
        log: [],
        computing: false,
      })
    }
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputKey, assessmentStatus, hasOwnAnswers, lastResult, linkedScope, computeAttempt])

  const ownResult = computeState.result
  const reportComputing = computeState.computing
  const reportLogEntries = computeState.log
  const resultInputKey = computeState.resultInputKey
  // The input key whose result was last persisted (`undefined` = nothing yet),
  // so a recompute after an answer edit or persona change is written again.
  const persistedKeyRef = useRef<string | null | undefined>(undefined)
  // "The full report" is a closed section: a tile or card that points into it opens it first.
  const [fullOpen, setFullOpen] = useState(false)
  const [printing, setPrinting] = useState(false)
  useEffect(() => {
    // Browsers snapshot the DOM immediately after beforeprint returns.
    const before = () => flushSync(() => setPrinting(true))
    const after = () => setPrinting(false)
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [])
  const reveal = useCallback((sectionId: string) => {
    setFullOpen(true)
    window.setTimeout(
      () =>
        document
          .getElementById(`report-section-${sectionId}`)
          ?.scrollIntoView({ behavior: 'smooth' }),
      80
    )
  }, [])
  const [expandToken, setExpandToken] = useState(0)
  const [collapseToken, setCollapseToken] = useState(0)
  const handleExpandAll = useCallback(() => setExpandToken((t) => t + 1), [])
  const handleCollapseAll = useCallback(() => setCollapseToken((t) => t + 1), [])

  // ACCURACY-0708-2: a shared/example report is an ephemeral, in-memory view
  // — decoding a `?share=` link NEVER writes into the recipient's own
  // persisted assessment or persona store (no `markComplete`, no
  // `setPersona`), so it's safe to render regardless of whatever the
  // recipient's own assessment state already is. `approximate` is true for
  // pre-snapshot links (v1 token or the even older per-param format), which
  // have no sender score to honor and must be recomputed best-effort.
  //
  // Resolution itself lives in `useResolvedSharedReport` (shared with
  // a hook) — so a same-route `?share=`/`?example=` change re-resolves instead of being
  // missed by a mount-only guard.
  // No link and no assessment of their own: show the worked example (with a
  // "sample" banner) instead of an empty page. Never inside the simulation,
  // and never while a link is still resolving (the hook sets it in an effect).
  const showSample =
    !linkedView && !simEmbed && !carriesLink && assessmentStatus === 'not-started' && !hasOwnAnswers
  const sharedView = useMemo(
    () => linkedView ?? (showSample ? sampleReportView(livePersona) : null),
    [linkedView, showSample, livePersona]
  )

  const selectedPersona = sharedView ? sharedView.persona : livePersona
  const isShared = !!sharedView
  // The summary/full switch lives here so the contents list follows it.
  const [showFullReport, setShowFullReport] = useState(false)
  const { activePhase } = usePhaseFilter()
  const hasOwnInput = !!input
  const tocSections = useMemo(
    () =>
      sharedView || ownResult
        ? buildReportToc({
            result: (sharedView ? sharedView.result : ownResult)!,
            persona: selectedPersona,
            showFullReport,
            activePhase,
            shared: isShared,
            hasOwnInput,
          })
        : [],
    [sharedView, ownResult, selectedPersona, showFullReport, activePhase, isShared, hasOwnInput]
  )

  // Persist result and mark module complete. Deliberately keyed on
  // `ownResult` (the recipient's own live-store-driven compute), never on
  // `sharedView` — a shared/example view must not write into the
  // recipient's own persisted result/history.
  useEffect(() => {
    if (linkedScope || sharedView) return
    if (assessmentStatus === 'not-started') {
      persistedKeyRef.current = undefined
      return
    }
    // `ownResult` can be the previous input's result while a recompute runs;
    // persist only once it belongs to the current input.
    if (ownResult && resultInputKey === inputKey && persistedKeyRef.current !== inputKey) {
      if (persistedKeyRef.current === undefined) {
        logReportViewed(useAssessmentStore.getState().industry, ownResult.riskLevel)
      }
      persistedKeyRef.current = inputKey
      setResult(ownResult)
      // Tag with the input that produced this result so the sim's self-unlock
      // effect can tell it's already current and skip its own (coarser) recompute.
      useAssessmentResultStore.setState({ sourceInputKey: inputKey })
      // Only comprehensive assessments feed the progress trend — the legacy path
      // emits coarse categoryScores for the sim/KPIs, so gate on the profile mode
      // (not categoryScores presence) to avoid polluting the trend with quick runs.
      if (
        assessmentStatus === 'complete' &&
        ownResult.assessmentProfile?.mode === 'comprehensive' &&
        ownResult.categoryScores
      ) {
        const store = useAssessmentStore.getState()
        store.pushSnapshot({
          completedAt: store.completedAt ?? ownResult.generatedAt,
          riskScore: ownResult.riskScore,
          categoryScores: ownResult.categoryScores,
          riskLevel: ownResult.riskLevel,
          industry: store.industry,
          preBoostScore: ownResult.preBoostScore,
          boosts: ownResult.boosts,
        })
      }
    }
  }, [assessmentStatus, ownResult, resultInputKey, setResult, linkedScope, sharedView, inputKey])

  // What actually renders: the sender's ephemeral snapshot when viewing a
  // shared/example link, otherwise the recipient's own live result.
  const result = sharedView ? sharedView.result : ownResult

  // Register this page's Share URL with the global top bar (BUG FIX,
  // Grade-A remediation Phase 2 — top-bar Share, per
  // PLAN-02-CORE-FUNNEL.md/PLAN-00-TOP-CONNECTING-PLAN.md §6): the top bar's
  // ShareButton (rendered in MainLayout.tsx) otherwise falls back to
  // `window.location.href`, which on /report is just the bare `/report`
  // path — a recipient who opens it lands on "No Report Yet" while the
  // sender gets a success toast implying it worked. `buildReportShareUrl` is
  // the same token-minting mechanism `shareReport` uses for the native share
  // sheet (mobile's MobileHeader calls this same top-bar registration — see
  // reportContentActions.ts). Gated on `!simEmbed`, same pattern as
  // ThreatsDashboard/TimelineView, and on `result` being present — with no
  // report yet there is nothing meaningful to share, so the top bar keeps
  // its generic bare-path fallback.
  useEffect(() => {
    if (simEmbed || !result || sharedLinkPending) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'PQC Assessment Report',
      url: buildReportShareUrl(result, isShared),
    })
    return () => clearPageActions()
  }, [simEmbed, result, isShared, sharedLinkPending])

  if (!sharedView && !sharedLinkPending && reportLogEntries.at(-1)?.status === 'error') {
    return (
      <div className={phoneGutter}>
        {!simEmbed && <PageHeader title="PQC Assessment Report" titleClassName="page-title" />}
        <BlockFrame
          title="Assessment report"
          status="error"
          errorThing="your assessment report"
          onReport={() => window.open(planningIssueUrl, '_blank', 'noopener,noreferrer')}
          onRetry={() => setComputeAttempt((attempt) => attempt + 1)}
        />
      </div>
    )
  }

  if (sharedLinkPending) {
    return (
      <div role="status" className={cn('p-6 text-sm text-muted-foreground', phoneGutter)}>
        Opening shared report…
      </div>
    )
  }

  // Active compute state: assessment exists, result still pending. Show
  // the progress log so users see the 10-stage pipeline grinding rather
  // than a blank page or stale spinner. Never applies to a shared view —
  // that result is already fully computed.
  if (!sharedView && !result && reportComputing) {
    return (
      <div className={phoneGutter}>
        <div className="max-w-xl mx-auto py-12">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center p-4 rounded-full bg-muted mb-4">
              <FileBarChart className="text-primary" size={28} />
            </div>
            {/* h2, not h1: this loading message isn't the page's primary
                heading (PageHeader owns that) — matters when simEmbed
                (WP5.7) since this branch renders regardless of simEmbed and
                an embedded pane must stay headless. */}
            <h2 className="type-section-title mb-2">Generating your report…</h2>
            <p className="text-sm text-muted-foreground">
              Running the 10-stage scoring pipeline. This takes 0.5–2 seconds on most machines.
            </p>
          </div>
          <WorkshopOperationLog entries={reportLogEntries} className="max-h-72" />
        </div>
      </div>
    )
  }

  // Empty state: no assessment started, no persisted result, and no
  // decodable shared/example link either (an undecodable token is ignored
  // rather than surfaced as an error — falls through to this same screen).
  if (!result) {
    const isInProgress = assessmentStatus === 'in-progress' || hasOwnAnswers
    const isCurious = selectedPersona === 'curious'
    const emptyNote = isInProgress
      ? 'Your assessment is in progress with partial answers, but a few more required answers are needed before a priority score can be computed. Resume where you left off to finish your report.'
      : `${
          isCurious
            ? 'Curious what a finished report looks like? Browse an example before committing to the assessment, or jump straight in.'
            : 'Complete the PQC Risk Assessment to generate an educational priority report with transparent assumptions, candidate migration actions and suggested learning steps, or open a worked example first.'
        } The report turns assessment answers into a learning view of possible cryptographic exposure, candidate priorities, and evidence to investigate. Use the example to understand the model, then complete the assessment when you are ready to explore how different answers change the output.`
    const emptyTitle = isInProgress
      ? 'Assessment in progress — finish a few more questions to view your report.'
      : 'No report yet.'
    const emptyAction = isInProgress
      ? { label: 'Resume assessment →', href: '/assess' }
      : { label: 'Start assessment', href: '/assess' }
    // Inside the simulation the pane stays headless: the block alone, under an H2.
    if (simEmbed)
      return (
        <div className={phoneGutter}>
          <BlockFrame
            title={isInProgress ? 'Assessment in progress' : 'No Report Yet'}
            hideTitle={false}
            status="empty"
            emptyTitle={emptyTitle}
            emptyNote={emptyNote}
            emptyAction={emptyAction}
          />
        </div>
      )
    return (
      <ListPage
        className={phoneGutter}
        header={
          <PageHeader
            title="PQC Assessment Report"
            decision={PILOT_SITE_PAGES.report.decision}
            takeaway={PILOT_SITE_PAGES.report.takeaway}
            titleClassName="page-title"
            forYou={forYou}
          />
        }
        notice={
          <NoticeLine
            compact
            notA="a system scan or a legal or compliance determination"
            action={{
              label: 'See an example report',
              href: '/report?example=1',
              onClick: () => logReportCta('view-example'),
            }}
          />
        }
        main={
          <BlockFrame
            title="Your report"
            hideTitle={false}
            status="empty"
            emptyTitle={emptyTitle}
            emptyNote={emptyNote}
            emptyAction={emptyAction}
          />
        }
      />
    )
  }

  const filters = (
    <HubLensRow
      facetKey="report"
      persona={selectedPersona}
      locked={!!sharedView}
      isPhone={isPhone}
    />
  )

  const noticeMore = (
    <div className="flex flex-col gap-2">
      <p>
        <strong className="text-foreground">How to read this report:</strong> use it to learn,
        compare priorities and decide what evidence to collect next. It is not a system scan,
        measured risk probability, legal or compliance determination, certification result, or
        substitute for an organization-specific engineering review.
      </p>
      {sharedView && (
        <p>
          This shared assessment includes the sender&apos;s result and provided profile. Saved
          CBOMs, Simulation runs, assessment history, programme ownership, product selections and
          interactive ROI scenarios are not included. Current Hub catalogue examples are reference
          context, not the sender&apos;s inventory.
        </p>
      )}
      {!sharedView && <MaturityTierChip />}
    </div>
  )

  // Status bands: each one line, in the notice slot.
  const bands = (
    <>
      {sharedView && !sharedView.sample && (
        <div data-notice className="type-small flex items-center gap-2">
          <FileBarChart size={16} className="shrink-0 text-primary-legible" aria-hidden="true" />
          <span>
            Viewing a shared report. This is a read-only snapshot — your own assessment is
            unaffected.
          </span>
        </div>
      )}
      {sharedView?.approximate && (
        <div data-notice className="type-small flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0 text-warning-legible" aria-hidden="true" />
          <span>
            This is an older share link — an approximate view recomputed from what it carries, which
            may not exactly match the score the sender saw.
          </span>
        </div>
      )}
      {!sharedView &&
        (assessmentStatus === 'in-progress' ||
          (assessmentStatus === 'not-started' && hasOwnAnswers)) && (
          <div
            data-notice
            data-testid="report-partial-resume-banner"
            className="type-small flex flex-wrap items-center gap-2"
          >
            <AlertCircle size={16} className="shrink-0 text-warning-legible" aria-hidden="true" />
            <span>Assessment in progress — this partial report reflects your current answers.</span>
            <Link
              to="/assess"
              onClick={() => logReportCta('complete-assessment')}
              className="font-semibold text-primary-legible underline underline-offset-2"
            >
              Resume assessment →
            </Link>
          </div>
        )}
      {!sharedView && (
        <div data-notice className="empty:hidden">
          <PersonaSuggestionCard />
        </div>
      )}
    </>
  )

  const reportIndustry = result.assessmentProfile?.industry?.trim()
  const reportGlobeCountry = globeCountryName(result.assessmentProfile?.country)
  const header = (
    <PageHeader
      eyebrow="POST-QUANTUM CRYPTOGRAPHY · BOARD BRIEF"
      title="PQC Assessment Report"
      editorialQuestion="Where should we start?"
      decision={
        sharedView?.sample
          ? PILOT_SITE_PAGES.report.sampleDecision
          : PILOT_SITE_PAGES.report.decision
      }
      takeaway={
        sharedView?.sample
          ? PILOT_SITE_PAGES.report.sampleTakeaway
          : PILOT_SITE_PAGES.report.takeaway
      }
      count={
        result.assessmentProfile
          ? {
              value: answersGiven(result.assessmentProfile),
              unit:
                result.assessmentProfile.mode === 'quick'
                  ? `of ${TRACK_INFO.quick.count} Fast answers`
                  : `of ${TRACK_INFO.comprehensive.count} answers`,
            }
          : undefined
      }
      titleClassName="page-title"
      forYou={forYou}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <WorldLinkPill
            to={
              reportIndustry ? worldIndustryHref(reportIndustry) : '/world?level=city&mode=quantum'
            }
            label={reportIndustry ? 'See sector in the World' : 'See it in the World'}
            title={
              reportIndustry
                ? `Open the World City at the building for ${reportIndustry}`
                : 'Open the World City in Quantum mode'
            }
            testId="report-world-link"
          />
          {reportGlobeCountry && (
            <WorldLinkPill
              to={worldGlobeCountryHref(reportGlobeCountry)}
              label={`${reportGlobeCountry} on the Globe`}
              title={`Open ${reportGlobeCountry} on the World Globe`}
              testId="report-world-globe-link"
            />
          )}
        </div>
      }
    />
  )
  const notice = (
    <>
      <NoticeLine
        compact
        about={
          sharedView?.sample
            ? 'a sample report for a fictional US bank'
            : !sharedView
              ? result.assessmentProfile?.mode === 'quick'
                ? `your fast-track report from ${answersGiven(result.assessmentProfile)} of ${TRACK_INFO.quick.count} answers (${TRACK_INFO.comprehensive.count} in full track)`
                : result.assessmentProfile
                  ? `your assessment report from ${answersGiven(result.assessmentProfile)} of ${TRACK_INFO.comprehensive.count} answers`
                  : 'your assessment report'
              : result.assessmentProfile?.mode === 'quick'
                ? `a fast-track report from ${answersGiven(result.assessmentProfile)} of ${TRACK_INFO.quick.count} answers (${TRACK_INFO.comprehensive.count} in full track)`
                : undefined
        }
        notA="a system scan or a legal or compliance determination"
        more={noticeMore}
      />
      {bands}
    </>
  )

  const sampleStickyBar = sharedView?.sample ? (
    <div
      data-testid="report-sample-sticky-bar"
      className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-2 border-y border-border bg-background/95 px-3 py-1.5 backdrop-blur-sm print:static print:bg-transparent"
    >
      <span className="type-small text-muted-foreground">
        <strong className="font-semibold text-foreground">Sample report</strong> · Fictional US bank
        — illustrative inputs only, not your assessment.
      </span>
      <Link
        to="/assess"
        onClick={() => logReportCta('start-assessment')}
        className="type-small font-semibold text-primary hover:underline print:hidden"
      >
        Start your assessment →
      </Link>
    </div>
  ) : null

  const fullReport = (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      <ReportToc
        sections={tocSections}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
      />
      <div className="flex-1 min-w-0 w-full">
        <ReportContent
          result={result}
          expandToken={expandToken}
          collapseToken={collapseToken}
          showFullReport={showFullReport}
          onShowFullReportChange={setShowFullReport}
          sharedView={
            sharedView ? { persona: sharedView.persona, sample: sharedView.sample } : undefined
          }
        />
      </div>
    </div>
  )

  // Headless inside the simulation: the contents rail and the sections only.
  if (simEmbed) return <div className={phoneGutter}>{fullReport}</div>

  const sections: ShapeSection[] = [
    {
      id: 'full-report',
      open: fullOpen || printing,
      onOpenChange: setFullOpen,
      title: 'The full report',
      summary: 'Every section, with its contents list, exports and the Ask Assistant links',
      count: `${tocSections.length} sections`,
      content: fullReport,
    },
    ...(!sharedView && input && resultInputKey === inputKey
      ? [
          {
            id: 'compare-answer',
            title: 'Compare one assessment answer',
            summary: 'Change one answer and see what moves in the result',
            content: <InventoryAnswerComparison key={inputKey} input={input} result={result} />,
          },
        ]
      : []),
    ...(!sharedView
      ? [
          {
            id: 'next-steps',
            title: 'Next steps',
            summary:
              'Where the report leads: the simulation, the migration plan, the business tools',
            content: <ReportNextSteps result={result} />,
          },
        ]
      : []),
  ]

  return (
    <>
      {/* Above the whole page, so it stays in view all the way down. */}
      {sampleStickyBar}
      <ListPage
        className={phoneGutter}
        header={
          <>
            {!sharedView && <OwnReportProgressTracker />}
            {header}
          </>
        }
        notice={notice}
        learningFrame={
          <LearningFrame
            variant="light"
            label="What this report establishes"
            establishes={
              sharedView?.sample
                ? 'An educational priority index, candidate algorithm transitions, and evidence-gathering prompts derived from the sample profile’s illustrative inputs and stated defaults.'
                : 'An educational priority index, candidate algorithm transitions, and evidence-gathering prompts derived from your self-reported answers and stated defaults.'
            }
            doesNot="Scan deployed systems, verify cryptographic implementations, determine legal compliance, or substitute for an organization-specific engineering and legal review."
          />
        }
        filters={filters}
        tiles={
          <ReportSummary
            result={result}
            shared={isShared}
            sample={sharedView?.sample}
            reveal={reveal}
            part="tiles"
          />
        }
        main={
          <BlockBoundary
            title="Assessment report"
            errorThing="the report summary"
            reportUrl={planningIssueUrl}
          >
            <ReportSummary
              result={result}
              shared={isShared}
              sample={sharedView?.sample}
              reveal={reveal}
              part="main"
            />
          </BlockBoundary>
        }
        sections={sections}
      />
    </>
  )
}

export default ReportView
