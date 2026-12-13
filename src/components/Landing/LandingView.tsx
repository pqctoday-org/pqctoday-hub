// SPDX-License-Identifier: AGPL-3.0-only
import { lazy, Suspense, useState, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import toast from 'react-hot-toast'
import {
  CardGrid,
  ListPage,
  PageHeader,
  RoleButton,
  StatTiles,
  roleButtonClass,
  type ShapeSection,
} from '@/components/grammar'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import type { PersonaId } from '@/data/learningPersonas'
import {
  ALGORITHM_COUNT_ESTIMATE,
  TIMELINE_EVENT_COUNT_ESTIMATE,
  LIBRARY_COUNT_ESTIMATE,
} from '@/data/landingCounts.generated'
import { usePersonaStore, type Region } from '@/store/usePersonaStore'
import { useRoleBoardVariantStore } from '@/store/useRoleBoardVariantStore'
import { resolveRoleBoardVariant, RESEARCHER_FIELD_WATCH_VARIANT_ID } from '@/data/personaConfig'
import { UnifiedStorageService } from '@/services/storage/UnifiedStorageService'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { useModuleStore } from '@/store/useModuleStore'
import { LEARN_MODULE_COUNT } from '@/components/PKILearning/moduleData'
const ScoreCard = lazy(() => import('./ScoreCard').then((m) => ({ default: m.ScoreCard })))
import { OnboardingCTAs } from './OnboardingCTAs'
import { LANDING_QUESTION } from '@/utils/askAssistantQuestions'
import { AskAssistantButton } from '../ui/AskAssistantButton'
import { TransparencyBanner } from './TransparencyBanner'
import { ReleaseNotice } from './ReleaseNotice'
import { UpdatedSinceLastVisit } from './UpdatedSinceLastVisit'
import { ResumeBanner } from '@/components/common/ResumeBanner'
import { CuriousGuide } from '@/components/common/CuriousGuide'
import { logEvent, personaLabel, logPersonaSelected } from '@/utils/analytics'
import { RoleHomeView } from '@/components/RoleHome/RoleHomeView'
import { PersonaBoardView } from '@/components/PersonaJourney/PersonaBoardView'
import { CuriousMobileBoard } from '@/components/PersonaJourney/CuriousMobileBoard'
const ResearcherFieldWatchCard = lazy(() =>
  import('@/components/PersonaJourney/ResearcherFieldWatchCard').then((m) => ({
    default: m.ResearcherFieldWatchCard,
  }))
)
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
const MobileHomeBoard = lazy(() =>
  import('@/components/Mobile/screens/MobileHomeBoard').then((m) => ({
    default: m.MobileHomeBoard,
  }))
)
import { MobileRoleSelection } from '@/components/Mobile/shell/MobileRoleSelection'

const PERSONA_HERO_CTA: Record<
  string,
  { primary: { label: string; path: string }; secondary: { label: string; path: string } }
> = {
  executive: {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Open Command Center', path: '/business' },
  },
  developer: {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Jump to Playground', path: '/playground' },
  },
  architect: {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Jump to Timeline', path: '/timeline' },
  },
  researcher: {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Jump to Algorithms', path: '/algorithms?tab=detailed-comparison' },
  },
  'cert-engineer': {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Jump to Validation', path: '/algorithms?tab=validation' },
  },
  ops: {
    primary: { label: 'Start the Journey', path: '/learn' },
    secondary: { label: 'Jump to Migration Workbench', path: '/migrate' },
  },
  curious: {
    primary: { label: 'Start Learning', path: '/learn' },
    secondary: { label: 'What Is the Quantum Threat?', path: '/learn/pqc-101' },
  },
}

// Persona-specific second-line urgency framing under the hero copy. Speaks to
// each role's natural worry: deadlines for execs, library choices for devs,
// hierarchy redesign for architects, evidence for researchers, fleet rotation
// for ops, and "what is this" for the curious.
//
// {{nssDeadline}} and {{latestRfc}} are placeholders resolved at render time
// from live timeline/library data (see NSS_DEADLINE_FALLBACK / LATEST_RFC_FALLBACK
// and the useEffect below) so these two facts can't silently age out the way a
// hand-dated string would — word-count/keyword tests below run against the raw
// template, not the substituted value.
export const PERSONA_HERO_TAGLINE: Record<string, string> = {
  executive:
    'Boards are asking now. CNSA 2.0 deadlines are already landing; {{nssDeadline}}. Get a defensible answer before the next audit cycle.',
  developer:
    'OpenSSL 3.x, BoringSSL, and JOSE are already shipping PQC. See the algorithms, test the libraries, and find the one that fits your stack.',
  architect:
    'Hybrid certs, composite signatures, and multi-fold key/signature growth reshape every PKI. Map the redesign before it maps you.',
  researcher:
    'FIPS 203/204/205 are out, {{latestRfc}}, and ACVP vectors are live. Trace the citations and KATs end-to-end.',
  'cert-engineer':
    'Our expectation: ML-KEM, ML-DSA and SLH-DSA can be CAVP-tested today; the module certificate is the long pole. Run the vectors, then trace the path.',
  ops: 'Cert rotations get longer, keys get bigger, HSMs get pickier. Plan the cutover before the next renewal window.',
  curious:
    "No publicly known quantum computer can break today's encryption. But what runs the padlock icon is already changing — here's the short version.",
}

const DEFAULT_HERO_CTA = {
  primary: { label: 'Start the Journey', path: '/learn' },
  secondary: { label: 'Explore the Timeline', path: '/timeline' },
}

/**
 * Progress export/import, persona-independent: two cards (Export, Import) in the Backup & Restore
 * closed section. Shared by the persona board and the "Show me everything" page.
 */
const BackupRestoreCards = () => (
  <CardGrid
    title="Backup & Restore progress"
    hideTitle
    cards={[
      {
        id: 'export-backup',
        title: 'Export Backup',
        body: 'Downloads all progress — modules, assessment, persona, quiz mastery, artifacts, and settings.',
        action: {
          label: 'Export',
          ariaLabel: 'Export backup — download all progress and settings',
          onClick: () => {
            try {
              UnifiedStorageService.downloadSnapshot()
            } catch (error) {
              console.error('Failed to export backup:', error)
              toast.error('Failed to export backup')
            }
          },
        },
      },
      {
        id: 'import-backup',
        title: 'Import Backup',
        body: 'Restore from a previously exported backup file to resume all progress and settings.',
        action: {
          label: 'Import',
          ariaLabel: 'Import backup — restore from a previously exported backup file',
          onClick: () => {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = '.json'
            input.onchange = async (e) => {
              const file = (e.target as HTMLInputElement).files?.[0]
              if (!file) return
              try {
                const snapshot = await UnifiedStorageService.importSnapshot(file)
                UnifiedStorageService.restoreSnapshot(snapshot)
                toast.success('Backup restored successfully. The page will now reload.')
                setTimeout(() => window.location.reload(), 500)
              } catch (error) {
                console.error('Failed to restore backup:', error)
                toast.error(error instanceof Error ? error.message : 'Failed to restore backup')
              }
            }
            input.click()
          },
        },
      },
    ]}
  />
)

/**
 * What every Home page adds to its main block: the notice band (what this resource is, the
 * "Updated to <release>" line, the "updated since your last visit" line, the resume link) and the closed sections after it (the
 * doors, the learning journey and belt, Backup & Restore).
 */
function homeExtras(persona: PersonaId | null, region: Region | null) {
  const notice = (
    <>
      <TransparencyBanner />
      <ReleaseNotice />
      <UpdatedSinceLastVisit />
      <div data-notice className="empty:hidden">
        <ResumeBanner dismissKey="landing-persona-board" />
      </div>
    </>
  )
  const extraSections: ShapeSection[] = [
    {
      id: 'start',
      title: 'Where would you like to start?',
      summary: 'A guided tour, the workshops, or the learning modules',
      count: 3,
      content: <OnboardingCTAs persona={persona} region={region} />,
    },
    {
      id: 'journey',
      title: 'Learning journey',
      summary: 'Your belt, your score and how scoring works',
      content: (
        <Suspense fallback={null}>
          <ScoreCard />
        </Suspense>
      ),
    },
    {
      id: 'backup',
      title: 'Backup & Restore progress',
      summary: 'Export or import your saved progress',
      count: 2,
      content: <BackupRestoreCards />,
    },
  ]
  return { notice, extraSections }
}

export const LandingView = () => {
  const {
    selectedPersona,
    selectedRegion,
    setPersona,
    hasSkippedPersonalization,
    skipPersonalization,
  } = usePersonaStore()
  const assessmentStatus = useAssessmentStore((s) => s.assessmentStatus)

  // Board-option selection. Precedence is `?variant=` over the persisted
  // choice, so a shared or bookmarked link always shows what the sender saw —
  // the reader's own stored preference must not silently rewrite someone
  // else's link. PersonaBoardView falls back to the role's order-1 board when
  // neither resolves to a real variant, which is what makes a stale stored id
  // or a hand-typed URL harmless.
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedVariantByRole = useRoleBoardVariantStore((s) => s.selectedVariantByRole)
  const selectVariant = useRoleBoardVariantStore((s) => s.selectVariant)
  const urlVariant = searchParams.get('variant') ?? undefined
  const activeVariantId =
    urlVariant ??
    // eslint-disable-next-line security/detect-object-injection -- selectedPersona is the typed PersonaId union, not user input
    (selectedPersona ? selectedVariantByRole[selectedPersona] : undefined)

  const handleSelectVariant = (variantId: string) => {
    if (selectedPersona) selectVariant(selectedPersona, variantId)
    // Keep the URL honest about what is on screen, so copying the address bar
    // shares the board actually being read. `replace` — switching options is
    // not a navigation the back button should have to walk through.
    const next = new URLSearchParams(searchParams)
    next.set('variant', variantId)
    setSearchParams(next, { replace: true })
  }
  // Persona-journeys A-grade redesign (2026-08-01): Curious's mobile board is
  // a structurally different, standalone layout (own header/bottom-tab-bar —
  // see CuriousMobileBoard.tsx), not a responsive variant of PersonaBoardView.
  // `useIsBelowLgViewport` is the SAME breakpoint MainLayout.tsx's rail uses
  // (`hidden lg:flex` / `lg:hidden`) so the two components can never disagree
  // about which viewport width means "mobile" here — see the hook's own docs.
  const navigate = useNavigate()
  const isBelowLg = useIsBelowLgViewport()
  const isMobileShell = useIsMobileShell()
  const [homeRoleSwitchOpen, setHomeRoleSwitchOpen] = useState(false)
  const forYou = usePersonaForYou('/')

  const moduleModules = useModuleStore((s) => s.modules)

  const hasLearningProgress = useMemo(
    () => Object.values(moduleModules).some((m) => m.status !== 'not-started'),
    [moduleModules]
  )

  // Context-aware hero CTA — evolves based on user progress
  const heroCta = useMemo(() => {
    // eslint-disable-next-line security/detect-object-injection
    const base = (selectedPersona && PERSONA_HERO_CTA[selectedPersona]) || DEFAULT_HERO_CTA
    if (assessmentStatus === 'complete') {
      return {
        primary: { label: 'View Your Report', path: '/report' },
        secondary: base.secondary,
      }
    }
    if (hasLearningProgress) {
      return {
        primary: { label: 'Continue Your Journey', path: '/learn' },
        secondary: base.secondary,
      }
    }
    return base
  }, [selectedPersona, hasLearningProgress, assessmentStatus])

  // Seeded from build-time counts (src/data/landingCounts.generated.ts) so the
  // hero counters render exact numbers on first paint without downloading 5+ MB
  // of library/timeline CSV chunks on the landing route.
  const algorithmCount = ALGORITHM_COUNT_ESTIMATE
  const timelineEventCount = TIMELINE_EVENT_COUNT_ESTIMATE
  const libraryCount = LIBRARY_COUNT_ESTIMATE

  // The reader's role board: one list page at every width (the phone adds its role row on top).
  // A reader who has not picked a role and has not skipped the choice sees the role chooser.
  const { notice, extraSections } = homeExtras(selectedPersona, selectedRegion)

  if (isMobileShell && selectedPersona) {
    return (
      <>
        <Suspense fallback={null}>
          <MobileHomeBoard
            persona={selectedPersona}
            variantId={activeVariantId}
            onSelectVariant={handleSelectVariant}
            onOpenRoleSwitch={() => setHomeRoleSwitchOpen(true)}
            notice={notice}
            extraSections={extraSections}
          />
        </Suspense>
        <MobileRoleSelection
          variant="switch"
          open={homeRoleSwitchOpen}
          onClose={() => setHomeRoleSwitchOpen(false)}
        />
      </>
    )
  }
  if (isMobileShell && !selectedPersona && !hasSkippedPersonalization) return null

  // Role Home is the pre-personalization front door: shown until the reader either picks a role or
  // explicitly skips ("Show me everything" sets `hasSkippedPersonalization`).
  if (!selectedPersona && !hasSkippedPersonalization) {
    return (
      <RoleHomeView
        onSelectPersona={(id) => {
          setPersona(id)
          logPersonaSelected(id, 'picker')
        }}
        onSkip={skipPersonalization}
        onExploreWorld={() => {
          logEvent('Landing', 'Home to World Bridge', 'role-home')
          navigate('/world?mode=quantum')
        }}
      />
    )
  }

  // Curious on a narrow screen with the phone shell switched off: its own standalone board.
  if (selectedPersona === 'curious' && isBelowLg) {
    return <CuriousMobileBoard variantId={activeVariantId} onSelectVariant={handleSelectVariant} />
  }

  if (selectedPersona) {
    return (
      <div className="w-full">
        <PersonaBoardView
          personaId={selectedPersona}
          variantId={activeVariantId}
          onSelectVariant={handleSelectVariant}
          notice={notice}
          extraSections={extraSections}
          customSideCard={
            selectedPersona === 'researcher' &&
            resolveRoleBoardVariant(selectedPersona, activeVariantId).id ===
              RESEARCHER_FIELD_WATCH_VARIANT_ID ? (
              <Suspense fallback={null}>
                <ResearcherFieldWatchCard />
              </Suspense>
            ) : undefined
          }
        />
        <CuriousGuide />
      </div>
    )
  }

  // hasSkippedPersonalization === true && selectedPersona === null: "Show me everything", unfiltered.
  const count = (n: number | null) => (n !== null ? n.toLocaleString('en-GB') : '...')
  return (
    <div className="w-full">
      <ListPage
        header={
          <PageHeader
            eyebrow="Prepare for the Quantum Era"
            title="The quantum era is here."
            titleClassName="type-hero"
            summary="Quantum computers will break today's encryption. This free platform walks you from understanding the threat to deploying quantum-resistant cryptography — step by step."
            forYou={forYou}
            actions={
              <>
                <Link
                  to={heroCta.primary.path}
                  onClick={() =>
                    logEvent('Landing', 'Hero CTA Primary', personaLabel(heroCta.primary.path))
                  }
                  className={roleButtonClass('primary')}
                  data-workshop-target="landing-cta-primary"
                >
                  {heroCta.primary.label}
                </Link>
                <Link
                  to={heroCta.secondary.path}
                  onClick={() =>
                    logEvent('Landing', 'Hero CTA Secondary', personaLabel(heroCta.secondary.path))
                  }
                  className={roleButtonClass('secondary')}
                  data-workshop-target="landing-cta-secondary"
                >
                  {heroCta.secondary.label}
                </Link>
                <Link
                  to="/world?mode=quantum"
                  onClick={() => logEvent('Landing', 'Home to World Bridge', 'unfiltered')}
                  className={roleButtonClass('secondary')}
                >
                  Explore the World
                </Link>
                <AskAssistantButton
                  variant="text"
                  label="Ask the PQC Assistant"
                  className="block sm:inline-block"
                  question={LANDING_QUESTION}
                />
                {isMobileShell && (
                  <RoleButton emphasis="quiet" onClick={() => setHomeRoleSwitchOpen(true)}>
                    Pick a role
                  </RoleButton>
                )}
              </>
            }
          />
        }
        notice={notice}
        tiles={
          <StatTiles
            title="At a glance"
            hideTitle={false}
            aside="The Hub in numbers"
            tiles={[
              { id: 'algorithms', label: 'Algorithms', value: count(algorithmCount) },
              { id: 'events', label: 'Timeline events', value: count(timelineEventCount) },
              { id: 'library', label: 'Library documents', value: count(libraryCount) },
              { id: 'modules', label: 'Learning modules', value: String(LEARN_MODULE_COUNT) },
            ]}
          />
        }
        main={<OnboardingCTAs persona={null} region={selectedRegion} />}
        sections={extraSections.filter((x) => x.id !== 'start')}
      />
      <CuriousGuide />
      {isMobileShell && (
        <MobileRoleSelection
          variant="switch"
          open={homeRoleSwitchOpen}
          onClose={() => setHomeRoleSwitchOpen(false)}
        />
      )}
    </div>
  )
}
