// SPDX-License-Identifier: AGPL-3.0-only
//
// AssessViewRedesign — the rebuilt /assess page (handoff: design_handoff_assess_redesign).
//
// Composition: outcome-framed track chooser → two-pane wizard (step-map rail +
// question pane with the single consolidated assist strip, reusing the real step
// components) → review → done. All legacy behaviours preserved from AssessView
// (deep links ?reset/?mode/?prefs/?phase/?step, persona auto-skip, resume/
// complete/phase banners, persona seeding, analytics, CSWP-3.9 badge). A
// completed assessment does NOT auto-redirect — the user decides.
//
// This is the DEFAULT /assess route.
import React, { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { RotateCcw, PlayCircle, FileBarChart, X, LayoutDashboard } from 'lucide-react'
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import type { AssessmentMode } from '../../../store/useAssessmentStore'
import { useComplianceSelectionStore } from '../../../store/useComplianceSelectionStore'
import { complianceFrameworks } from '../../../data/complianceData'
import { isSimResumePending } from '../../Simulation/simChrome'
import { metadata } from '../../../data/industryAssessConfig'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhaseFilter } from '../../../hooks/usePhaseFilter'
import { FRAMEWORK_PHASES } from '../../../data/frameworkPhases'
import { ASSESS_STEP_MAPPINGS } from '../../../data/assessStepToCswp39'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { PERSONA_NAV_PATHS, PERSONA_RECOMMENDED_MODE } from '../../../data/personaConfig'
import { useSeedAssessFromPersona } from '../../../hooks/assessment/useSeedAssessFromPersona'
import { NoticeLine, PageHeader, RoleButton } from '@/components/grammar'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { PILOT_ASSESS } from '@/data/pilotGrammarCopy'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { logAssessComplete } from '../../../utils/analytics'
import { AssessWizardScreen } from './AssessWizardScreen'
import { AssessReview } from './AssessReview'
import { AssessDone } from './AssessDone'
import { REFERENCE_ESTATES } from '@/data/assessmentScenarios'
import {
  keyAtStoreIndex,
  storeIndexOf,
  renderOrderFor,
  firstIncompleteStepStoreIndex,
  hasAnyAnswer,
  resumePosition,
  RENDER_ORDER_QUICK,
  type AssessStepKey,
} from './assessFlowModel'
import { formatDateTime } from '@/lib/format'
import { TRACK_INFO } from './assessFlowModel'

// Legacy-order step labels (the meaning of store.currentStep). Used by the
// resume banner + the phase overlay, identical to AssessView.
const STEP_LABELS = [
  'Industry',
  'Country',
  'Crypto',
  'Sensitivity',
  'Compliance',
  'Migration',
  'Use Cases',
  'Retention',
  'Credential',
  'Scale',
  'Agility',
  'Infra',
  'Timeline',
]

const ASSESS_STEP_LABELS: { key: string; label: string }[] = Object.keys(ASSESS_STEP_MAPPINGS).map(
  (key, i) => ({ key, label: STEP_LABELS[i] ?? key })
)

export const AssessViewRedesign: React.FC<{
  /** When true, renders headless inside the simulation: breadcrumb + PageHeader +
   *  the report/business-center banners are hidden, deep-link params are backed by
   *  local state (so it never corrupts the /simulation route), and completing the
   *  assessment calls `onComplete` (close the embed) instead of navigating away. */
  simEmbed?: boolean
  onComplete?: () => void
}> = ({ simEmbed = false, onComplete }) => {
  const phone = useIsMobileShell()
  const phoneGutter = usePhoneGutter(simEmbed)
  const forYou = usePersonaForYou('/assess')
  const navigate = useNavigate()
  // In the sim embed, back the deep-link params with LOCAL state so the wizard
  // never reads/writes the /simulation route (it can't nest its own Router).
  const [realSearchParams, realSetSearchParams] = useSearchParams()
  const [editingFromReview, setEditingFromReview] = useState(false)
  const [embedSearchParams, setEmbedSearchParamsState] = useState(() => new URLSearchParams())
  const searchParams = simEmbed ? embedSearchParams : realSearchParams
  const setSearchParams: typeof realSetSearchParams = simEmbed
    ? (nextInit) =>
        setEmbedSearchParamsState((prev) => {
          const next = new URLSearchParams(
            typeof nextInit === 'function'
              ? (nextInit(prev) as URLSearchParams)
              : (nextInit as URLSearchParams)
          )
          return next.toString() === prev.toString() ? prev : next
        })
    : realSetSearchParams
  const {
    assessmentStatus,
    markComplete,
    reset,
    currentStep,
    setStep,
    lastWizardUpdate,
    assessmentMode,
    setAssessmentMode,
    industry,
  } = useAssessmentStore()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const { myFrameworks, snapshotFrameworks } = useComplianceSelectionStore()
  const recommendedMode = selectedPersona ? PERSONA_RECOMMENDED_MODE[selectedPersona] : null
  const [showResumeBanner, setShowResumeBanner] = useState(false)
  // Local view state: which screen of the flow is showing. A completed
  // assessment does NOT auto-jump anywhere — the user lands on the wizard (their
  // saved answers) and chooses: edit + regenerate, or use the "View Report" banner.
  // Seeded from ?screen= so a refresh on the review/done screen stays there
  // (only honored once the assessment is complete, else fall back to the wizard).
  const [screen, setScreen] = useState<'wizard' | 'review' | 'done'>(() => {
    const s = searchParams.get('screen')
    if ((s === 'review' || s === 'done') && assessmentStatus === 'complete') return s
    return 'wizard'
  })

  // Mirror the active screen into ?screen= (default 'wizard' omitted) so it's
  // refresh-restorable. The embed-aware setSearchParams keeps this off the real
  // /simulation route when embedded.
  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (screen === 'wizard') next.delete('screen')
        else next.set('screen', screen)
        return next
      },
      { replace: true }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen])

  // Migration-Program phase overlay (additive), identical to AssessView.
  const { activePhase, matches } = usePhaseFilter()
  const phase = activePhase ? FRAMEWORK_PHASES[activePhase] : null
  const phaseSteps = activePhase
    ? ASSESS_STEP_LABELS.filter(({ key }) =>
        // eslint-disable-next-line security/detect-object-injection
        matches(ASSESS_STEP_MAPPINGS[key].frameworkPhase)
      )
    : []

  const clearPhase = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('phase')
        return next
      },
      { replace: true }
    )
  }

  // A workshop reset starts a fresh answer set while retaining its chosen profile.
  // Consume the flag so question deep links cannot reset the next answer again.
  const resetHandled = useRef(false)
  useEffect(() => {
    if (searchParams.get('reset') !== '1') {
      resetHandled.current = false
      return
    }
    const firstReset = !resetHandled.current
    if (firstReset) {
      resetHandled.current = true
      const profile = useAssessmentStore.getState()
      const previousIndustry = profile.industry
      const previousCountry = profile.country
      reset()
      const fresh = useAssessmentStore.getState()
      if (previousIndustry) fresh.setIndustry(previousIndustry)
      if (previousCountry) fresh.setCountry(previousCountry)
      setScreen('wizard')
      setShowResumeBanner(false)
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('reset')
        if (firstReset) next.delete('step')
        return next
      },
      { replace: true }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // A finished fast-track assessment moving to the full track: the full order asks
  // use cases, retention and credential lifetime BEFORE migration, so keeping the
  // old step index would drop the reader past all three. Land on the first
  // question the full track still needs instead (fast-track steps count as seen).
  const upgradeToFullStep = (): number | null =>
    firstIncompleteStepStoreIndex(
      'comprehensive',
      useAssessmentStore.getState(),
      RENDER_ORDER_QUICK
    )

  // Switch track without falsely marking an untouched 0-answer wizard as "in-progress"
  // (merely browsing Full Track before answering any question should keep Command Center
  // at "not-started").
  const applyModeSelection = (mode: AssessmentMode | null) => {
    const before = useAssessmentStore.getState()
    const untouched = before.assessmentStatus === 'not-started' && !hasAnyAnswer(before)
    setAssessmentMode(mode)
    if (untouched) {
      useAssessmentStore.setState({ assessmentStatus: 'not-started' })
    }
  }

  // ?mode=quick|comprehensive — force track, once. The param is consumed so it
  // cannot override a later track pick or switch the next time the URL changes
  // (the wizard rewrites ?step= on every move).
  useEffect(() => {
    const m = searchParams.get('mode')
    if (m !== 'quick' && m !== 'comprehensive') return
    const current = useAssessmentStore.getState().assessmentMode
    if (current !== m) {
      applyModeSelection(m)
      if (current === 'quick' && m === 'comprehensive') {
        const landing = upgradeToFullStep()
        if (landing !== null) setStep(landing)
      }
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('mode')
        return next
      },
      { replace: true }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  // The page opens on step 1 of Fast track under the Fast / Full tabs (there is no chooser); the
  // reader's own pick of a tab is kept. The role's recommended track is named in the report line.
  const effectiveAssessmentMode: AssessmentMode = assessmentMode ?? 'quick'
  // Once the reader has answered the first question, store the active track and mark the
  // assessment in-progress (never downgrading an already-completed assessment).
  useEffect(() => {
    if (!industry) return
    if (!assessmentMode && assessmentStatus !== 'complete') {
      setAssessmentMode('quick')
    } else if (assessmentStatus === 'not-started') {
      useAssessmentStore.setState({ assessmentStatus: 'in-progress' })
    }
  }, [assessmentMode, assessmentStatus, industry, setAssessmentMode])

  // From the second question on, the header is its title line: the question and Continue stay on
  // one screen. The chooser, review and done screens keep the full header.
  const compactHeader = screen === 'wizard' && currentStep > 0

  const personaSeesBusinessCenter = selectedPersona
    ? (PERSONA_NAV_PATHS[selectedPersona]?.includes('/business') ?? false)
    : false

  useSeedAssessFromPersona()

  // Back to the start (Retake): no track picked, so the page opens on step 1 again.
  const backToStart = () => {
    applyModeSelection(null)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('mode')
        return next
      },
      { replace: true }
    )
  }

  /**
   * Load a reference estate and go straight to review — B+ remediation 4.4.
   *
   * Straight to REVIEW, not to the wizard: every question is already answered,
   * so walking the reader through thirteen pre-filled steps would waste their
   * time and imply they are expected to edit an estate that is deliberately
   * fixed. Review is also where they can see the whole profile at once, which
   * is what someone evaluating the tool actually wants to look at.
   */
  const handleStartScenario = (estateId: string) => {
    useAssessmentStore.getState().loadReferenceEstate(estateId)
    setScreen('review')
  }

  // Switch track from the control deck / rail. Preserve the current question
  // across the switch when it exists in the new track; otherwise restart at step 0.
  const handleSwitchTrack = (mode: AssessmentMode) => {
    if (mode === effectiveAssessmentMode) return
    const curKey = keyAtStoreIndex(effectiveAssessmentMode, currentStep)
    applyModeSelection(mode)
    const upgradeLanding =
      effectiveAssessmentMode === 'quick' && mode === 'comprehensive' ? upgradeToFullStep() : null
    if (upgradeLanding !== null) {
      setStep(upgradeLanding)
    } else if (curKey && renderOrderFor(mode).includes(curKey)) {
      setStep(storeIndexOf(mode, curKey))
    } else {
      setStep(0)
    }
  }

  // Last wizard step → review (no silent jump to the report).
  const goToReview = () => setScreen('review')

  // Edit a specific answer from the review screen.
  const editFromReview = (key: AssessStepKey) => {
    setStep(storeIndexOf(effectiveAssessmentMode, key))
    setEditingFromReview(true)
    setScreen('wizard')
  }

  // Generate from review → mark complete and open the report, which carries the
  // full-track offer. The done screen is only reached by its own address.
  const generate = () => {
    // Snapshot the live CSV facts for every assessed framework so the Report
    // can later detect if a deadline or label changed after this assessment.
    const { importComplianceSelection, complianceRequirements } = useAssessmentStore.getState()
    const assessedFrameworks = importComplianceSelection
      ? complianceFrameworks.filter((f) => myFrameworks.includes(f.id))
      : complianceFrameworks.filter((f) => complianceRequirements.includes(f.label))
    const snapshots = assessedFrameworks.map((fw) => ({
      id: fw.id,
      label: fw.label,
      deadline: fw.deadline,
      deadlineYear: fw.deadlineYear ?? undefined,
    }))
    snapshotFrameworks(snapshots)
    markComplete()
    logAssessComplete(selectedPersona ?? 'unknown')
    // Embedded in the sim → close back to the board (the sim owns the next move);
    // never navigate away from /simulation or show the standalone done screen.
    if (simEmbed) {
      onComplete?.()
      return
    }
    // Came from a sim run (the locked-sim gate sent the player to /assess) →
    // return to the now-unlocked simulation instead of stranding them on the
    // done/report screen. The report stays reachable from inside the sim.
    if (isSimResumePending()) {
      navigate('/simulation')
      return
    }
    navigate('/report')
  }

  // Retake from done → clear answers, back to the chooser.
  const retake = () => {
    reset()
    backToStart()
    setScreen('wizard')
  }

  // Fast-track upsell → switch to full track at the first full-only question.
  const continueToFull = () => {
    setAssessmentMode('comprehensive')
    const landing = upgradeToFullStep()
    if (landing !== null) setStep(landing)
    setScreen('wizard')
  }

  // No auto-redirect for completed assessments — the user decides what to do.

  // Resume banner for a saved in-progress assessment (<24h).
  useEffect(() => {
    if (searchParams.get('reset') === '1') return
    if (assessmentStatus === 'complete') return
    const state = useAssessmentStore.getState()
    if (state.assessmentMode !== null && state.industry && state.lastWizardUpdate) {
      const ageMs = Date.now() - new Date(state.lastWizardUpdate).getTime()
      if (ageMs < 24 * 60 * 60 * 1000) {
        setShowResumeBanner(true)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Position + label as the wizard's own rail shows them (render order), not the
  // legacy-order number that `currentStep` indexes.
  const resume = resumePosition(effectiveAssessmentMode, currentStep)

  // Register this page's actions with the global top bar (page-action-strip
  // rollout, 2026-08-01) — info/endorse/flag render there now, not as a row
  // on the page itself. Mirrors TimelineView.tsx's pattern. Gated on
  // `!simEmbed` — PageHeader itself (and everything it used to render here)
  // was already suppressed for the embedded/sim case, so this preserves that.
  useEffect(() => {
    if (simEmbed) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      title: 'PQC Risk Assessment',
      dataSource: metadata ? { name: metadata.filename, updated: metadata.lastUpdate } : undefined,
      endorseUrl: buildEndorsementUrl({
        category: 'pqc-tool-endorsement',
        title: 'Endorse: PQC Risk Assessment',
        resourceType: 'Assess Tool',
        resourceId: 'PQC Risk Assessment',
        resourceDetails:
          '**Tool:** PQC Risk Assessment — an educational priority model, migration questions, and suggested learning actions based on self-reported answers.',
        pageUrl: '/assess',
      }),
      endorseLabel: 'Assess Tool',
      endorseResourceType: 'Assess',
      flagUrl: buildFlagUrl({
        category: 'pqc-tool-endorsement',
        title: 'Flag: PQC Risk Assessment',
        resourceType: 'Assess Tool',
        resourceId: 'PQC Risk Assessment',
        resourceDetails:
          '**Tool:** PQC Risk Assessment — an educational priority model, migration questions, and suggested learning actions based on self-reported answers.',
        pageUrl: '/assess',
      }),
      flagLabel: 'Assess Tool',
      flagResourceType: 'Assess',
    })
    return () => clearPageActions()
  }, [simEmbed])

  // The reference-estate offer: its own closed section after the step, only at the start of an
  // untouched wizard. It goes as soon as the reader answers anything, so it never sits over work in
  // progress.
  const estateOffer =
    screen === 'wizard' && currentStep === 0 && assessmentStatus !== 'complete' && !industry ? (
      <>
        <p className="type-small text-muted-foreground">
          Assess a documented example organization instead — every question pre-answered, and the
          report says on its face that it came from a reference estate.
        </p>
        <div className="mt-2 flex flex-col border-t border-border">
          {REFERENCE_ESTATES.map((estate) => (
            <div
              key={estate.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="type-small font-semibold text-foreground">{estate.label}</p>
                <p className="type-small text-muted-foreground">{estate.summary}</p>
              </div>
              <RoleButton emphasis="secondary" dense onClick={() => handleStartScenario(estate.id)}>
                {estate.label}
              </RoleButton>
            </div>
          ))}
        </div>
      </>
    ) : null

  // The page header (decisions 114 and 25: from the second question on, its title line only).
  const header = simEmbed ? undefined : (
    <PageHeader
      title="PQC Risk Assessment"
      // On a phone the room goes to the first question and its answers.
      editorialQuestion={compactHeader || phone ? undefined : 'Where should we start?'}
      decision={compactHeader ? undefined : PILOT_ASSESS.decision}
      takeaway={compactHeader ? undefined : PILOT_ASSESS.takeaway}
      count={{ value: TRACK_INFO[effectiveAssessmentMode].count, unit: 'questions' }}
      titleClassName="page-title"
      forYou={compactHeader ? undefined : forYou}
    />
  )

  // The notice band: one slim line whose More holds the full note. A phase overlay, a finished
  // assessment and a saved one in progress are notes of the same band (decision 115: no second banner
  // above the step), each one line with its own actions.
  const showCompleteNote = !simEmbed && assessmentStatus === 'complete' && screen === 'wizard'
  const showResumeNote =
    showResumeBanner && !!lastWizardUpdate && assessmentStatus !== 'complete' && screen === 'wizard'
  const notice = simEmbed ? undefined : (
    <>
      <NoticeLine
        compact
        notA="a scan, audit, or compliance determination"
        more={
          <>
            <strong className="text-foreground">Educational self-assessment.</strong> Results are a
            transparent prioritization model based on your answers and stated defaults. They are not
            a scan, audit, compliance determination, certification result, or prediction of when a
            cryptographically relevant quantum computer will arrive.
          </>
        }
      />
      {phase && (
        <div data-testid="assess-phase-banner">
          <NoticeLine
            text={
              <>
                <strong>
                  {phase.number !== null ? `Phase ${phase.number} — ` : ''}
                  {phase.name}
                </strong>
                . {phase.tagline}
                {phaseSteps.length > 0 && (
                  <> Assess steps for this phase: {phaseSteps.map((s) => s.label).join(' · ')}</>
                )}
              </>
            }
            actions={
              <RoleButton
                emphasis="quiet"
                dense
                onClick={clearPhase}
                data-testid="assess-clear-phase"
              >
                <X size={12} aria-hidden="true" />
                Clear phase
              </RoleButton>
            }
          />
        </div>
      )}
      {showCompleteNote && (
        <NoticeLine
          text="Your assessment is complete. Edit any answer below to update it, view your educational report, or open the Command Center to explore next steps."
          actions={
            <>
              <RoleButton emphasis="quiet" dense onClick={() => navigate('/report')}>
                <FileBarChart size={12} aria-hidden="true" />
                View Report
              </RoleButton>
              {personaSeesBusinessCenter && (
                <RoleButton emphasis="quiet" dense onClick={() => navigate('/business')}>
                  <LayoutDashboard size={12} aria-hidden="true" />
                  Command Center
                </RoleButton>
              )}
            </>
          }
        />
      )}
      {showResumeNote && (
        <NoticeLine
          text={
            <>
              <strong>Resume saved assessment?</strong> You left off at step{' '}
              {resume ? `${resume.position} of ${resume.total}` : currentStep + 1}
              {resume ? ` (${resume.label})` : ''} on {formatDateTime(lastWizardUpdate!)}.
            </>
          }
          actions={
            <>
              <RoleButton emphasis="quiet" dense onClick={() => setShowResumeBanner(false)}>
                <PlayCircle size={12} aria-hidden="true" />
                Continue
              </RoleButton>
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => {
                  reset()
                  setShowResumeBanner(false)
                }}
              >
                <RotateCcw size={12} aria-hidden="true" />
                Start over
              </RoleButton>
            </>
          }
        />
      )}
    </>
  )

  return (
    <div className={phoneGutter}>
      {screen === 'review' ? (
        <AssessReview
          header={header}
          notice={notice}
          mode={effectiveAssessmentMode}
          onEdit={editFromReview}
          onBack={() => setScreen('wizard')}
          onGenerate={generate}
        />
      ) : screen === 'done' ? (
        <AssessDone
          header={header}
          notice={notice}
          mode={effectiveAssessmentMode}
          onViewReport={() => navigate('/report')}
          onRetake={retake}
          onContinueToFull={continueToFull}
          onPlaySimulation={() => navigate('/simulation')}
        />
      ) : (
        <AssessWizardScreen
          header={header}
          notice={notice}
          mode={effectiveAssessmentMode}
          onComplete={goToReview}
          onSwitchTrack={handleSwitchTrack}
          recommendedMode={recommendedMode}
          offer={estateOffer}
          onSaveEdit={
            editingFromReview
              ? () => {
                  setEditingFromReview(false)
                  setScreen('review')
                }
              : undefined
          }
          onCancelEdit={
            editingFromReview
              ? () => {
                  setEditingFromReview(false)
                  setScreen('review')
                }
              : undefined
          }
          searchParams={searchParams}
          setSearchParams={setSearchParams}
        />
      )}
    </div>
  )
}
