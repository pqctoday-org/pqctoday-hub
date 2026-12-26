// SPDX-License-Identifier: AGPL-3.0-only
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router'
import { CrossOriginIsolationGuard } from './components/CrossOriginIsolationGuard'

import { logStreakMilestone } from './utils/analytics'
import { AnalyticsTracker } from './components/Router/AnalyticsTracker'
import { useEffect, useRef } from 'react'
import { Suspense } from 'react'
import { MainLayout } from './components/Layout/MainLayout'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useModuleStore } from './store/useModuleStore'
import { seedHistoryFromStores } from './services/history/seedHistory'
import { useAchievementChecker } from './hooks/useAchievementChecker'
import { AchievementSectionTracker } from './components/AchievementSectionTracker'
import { lazyWithRetry } from './utils/lazyWithRetry'
import { PageMeta } from './seo/PageMeta'
import { ListPageLoading } from './components/grammar/ListPageLoading'
import { BusinessToolsRouteState } from './components/BusinessCenter/BusinessToolsRouteState'
import {
  SimulationRouteBoundary,
  SimulationRouteLoading,
} from './components/Simulation/SimulationRouteLoading'
import { TRACK_INFO } from './components/Assess/redesign/assessFlowModel'
import { LearningActivityBoundary } from './components/PKILearning/LearningActivityBoundary'
import { ReadingRouteLoading } from './components/ReadingRouteLoading'
import { ExploreRouteLoading } from './components/Explore/ExploreRouteLoading'
import { LearnRouteBoundary } from './components/PKILearning/LearnRouteBoundary'
import { HtmlSuffixFallback } from './components/NotFound/HtmlSuffixFallback'
import { PrerenderRouteState } from './seo/PrerenderRouteState'
import { EmbedLayout } from './components/Layout/EmbedLayout'
import { EmbedRouteGuard } from './embed/EmbedRouteGuard'
import { EmbedNavigationGuard } from './embed/EmbedNavigationGuard'
import {
  AlgorithmsRouteLoading,
  TimelineRouteLoading,
  CommunityRouteLoading,
  PatentsRouteLoading,
  ThreatsRouteLoading,
} from './components/CatalogueRouteLoading'
import { LibraryViewSkeleton } from './components/Library/redesign/LibraryViewSkeleton'
import { MigrationWorkbenchSkeleton } from './components/Migrate/Workbench/MigrationWorkbenchSkeleton'

// dev-tabs-pkcs11-kmip plan, P1 proof harness ONLY — not product UI. Excluded
// from production entirely via import.meta.env.DEV below, so `import.meta.glob`
// with eager:false plus the DEV guard keeps it out of the prod bundle graph.
const P11ShimGate = import.meta.env.DEV
  ? lazyWithRetry(() => import('./dev-gate/P11ShimGate'))
  : null
const KmipShimGate = import.meta.env.DEV
  ? lazyWithRetry(() => import('./dev-gate/KmipShimGate'))
  : null
// The grammar's consistency sheet: every shared part in every variant (development only).
const GrammarGallery = import.meta.env.DEV
  ? lazyWithRetry(() => import('./dev-gate/GrammarGallery'))
  : null

// Lazy load route components with automatic retry on chunk fetch failures
const TimelineView = lazyWithRetry(() =>
  import('./components/Timeline/TimelineView').then((module) => ({ default: module.TimelineView }))
)
const ThreatsDashboard = lazyWithRetry(() =>
  import('./components/Threats/ThreatsDashboard').then((module) => ({
    default: module.ThreatsDashboard,
  }))
)
const LeadersGrid = lazyWithRetry(() =>
  import('./components/Leaders/LeadersGrid').then((module) => ({ default: module.LeadersGrid }))
)
const AlgorithmsView = lazyWithRetry(() =>
  import('./components/Algorithms/AlgorithmsView').then((module) => ({
    default: module.AlgorithmsView,
  }))
)
const SimulationView = lazyWithRetry(() =>
  import('./components/Simulation/SimulationView').then((module) => ({
    default: module.SimulationView,
  }))
)
const PlaygroundShell = lazyWithRetry(() =>
  import('./components/Playground/PlaygroundShell').then((module) => ({
    default: module.PlaygroundShell,
  }))
)
const PlaygroundWorkshop = lazyWithRetry(() =>
  import('./components/Playground/PlaygroundWorkshop').then((module) => ({
    default: module.PlaygroundWorkshop,
  }))
)
// The four full playgrounds, each drawn in the shared tool frame (header, brief, record bar).
const PlaygroundView = lazyWithRetry(() =>
  import('./components/Playground/toolFrame/FullPlaygroundRoutes').then((module) => ({
    default: module.InteractivePage,
  }))
)
const HsmPlayground = lazyWithRetry(() =>
  import('./components/Playground/toolFrame/FullPlaygroundRoutes').then((module) => ({
    default: module.HsmPage,
  }))
)
const KmipPlaygroundView = lazyWithRetry(() =>
  import('./components/Playground/toolFrame/FullPlaygroundRoutes').then((module) => ({
    default: module.KmipPage,
  }))
)
const DockerPlaygroundView = lazyWithRetry(() =>
  import('./components/Playground/toolFrame/FullPlaygroundRoutes').then((module) => ({
    default: module.DockerPage,
  }))
)
const PlaygroundToolRoute = lazyWithRetry(() =>
  import('./components/Playground/PlaygroundToolRoute').then((module) => ({
    default: module.PlaygroundToolRoute,
  }))
)
const MigrationWorkbench = lazyWithRetry(() =>
  import('./components/Migrate/Workbench/MigrationWorkbench').then((module) => ({
    default: module.MigrationWorkbench,
  }))
)
const OpenSSLStudioView = lazyWithRetry(() =>
  import('./components/OpenSSLStudio/OpenSSLStudioView').then((module) => ({
    default: module.OpenSSLStudioView,
  }))
)
const AiView = lazyWithRetry(() =>
  import('./components/AI/AiView').then((module) => ({ default: module.AiView }))
)
const QuantumView = lazyWithRetry(() =>
  import('./components/Quantum/QuantumView').then((module) => ({ default: module.QuantumView }))
)
const LibraryViewRedesign = lazyWithRetry(() =>
  import('./components/Library/redesign/LibraryViewRedesign').then((module) => ({
    default: module.LibraryViewRedesign,
  }))
)
const AboutView = lazyWithRetry(() =>
  import('./components/About/AboutView').then((module) => ({ default: module.AboutView }))
)
const PKILearningView = lazyWithRetry(() =>
  import('./components/PKILearning/PKILearningView').then((module) => ({
    default: module.PKILearningView,
  }))
)
const ComplianceView = lazyWithRetry(() =>
  import('./components/Compliance/ComplianceView').then((module) => ({
    default: module.ComplianceView,
  }))
)
const ChangelogView = lazyWithRetry(() =>
  import('./components/Changelog/ChangelogView').then((module) => ({
    default: module.ChangelogView,
  }))
)
const LandingView = lazyWithRetry(() =>
  import('./components/Landing/LandingView').then((module) => ({
    default: module.LandingView,
  }))
)
const AssessViewRedesign = lazyWithRetry(() =>
  import('./components/Assess/redesign/AssessViewRedesign').then((module) => ({
    default: module.AssessViewRedesign,
  }))
)
const ReportView = lazyWithRetry(() =>
  import('./components/Report/ReportView').then((module) => ({ default: module.ReportView }))
)
const BusinessCenterShell = lazyWithRetry(() =>
  import('./components/BusinessCenter/BusinessCenterShell').then((module) => ({
    default: module.BusinessCenterShell,
  }))
)
const BusinessCenterView = lazyWithRetry(() =>
  import('./components/BusinessCenter/BusinessCenterView').then((module) => ({
    default: module.BusinessCenterView,
  }))
)
const BusinessToolsGrid = lazyWithRetry(() =>
  import('./components/BusinessCenter/BusinessToolsGrid').then((module) => ({
    default: module.BusinessToolsGrid,
  }))
)
const BusinessToolRoute = lazyWithRetry(() =>
  import('./components/BusinessCenter/BusinessToolRoute').then((module) => ({
    default: module.BusinessToolRoute,
  }))
)
const FAQPage = lazyWithRetry(() =>
  import('./components/FAQ/FAQPage').then((module) => ({
    default: module.FAQPage,
  }))
)
const TermsView = lazyWithRetry(() =>
  import('./components/Terms/TermsView').then((module) => ({
    default: module.TermsView,
  }))
)
const EditorialIndependenceView = lazyWithRetry(() =>
  import('./components/Editorial/EditorialIndependenceView').then((module) => ({
    default: module.EditorialIndependenceView,
  }))
)
const SponsorView = lazyWithRetry(() =>
  import('./components/Sponsor/SponsorView').then((module) => ({
    default: module.SponsorView,
  }))
)
const ExploreView = lazyWithRetry(() =>
  import('./components/Explore/ExploreView').then((module) => ({
    default: module.ExploreView,
  }))
)
const PatentsViewRedesign = lazyWithRetry(() =>
  import('./components/Patents/redesign/PatentsViewRedesign').then((module) => ({
    default: module.PatentsViewRedesign,
  }))
)
const GoRedirect = lazyWithRetry(() =>
  import('./components/Go/GoRedirect').then((module) => ({ default: module.GoRedirect }))
)
const WorldView = lazyWithRetry(() =>
  import('./components/World/WorldView').then((module) => ({
    default: module.WorldView,
  }))
)
const ForceClusterView = lazyWithRetry(() =>
  import('./components/Navigate/ForceClusterView').then((module) => ({
    default: module.ForceClusterView,
  }))
)
const RevisionsView = lazyWithRetry(() =>
  import('./components/Revisions/RevisionsView').then((module) => ({
    default: module.RevisionsView,
  }))
)

import { ScrollToTop } from './components/Router/ScrollToTop'
import { SpecDrawerHost } from './components/Library/SpecDrawerHost'
import { TryToolModalHost } from './components/Playground/TryToolModalHost'
import { GlossaryAddressHost } from './components/common/GlossaryAddressHost'
import { useTheme } from './hooks/useTheme'
import { useUrlPersonaOverride } from './hooks/useUrlPersonaOverride'

function ThemeApplier() {
  useTheme()
  return null
}

function UrlPersonaOverride() {
  useUrlPersonaOverride()
  return null
}

function AchievementChecker() {
  useAchievementChecker()
  return null
}

// Matches achievementCatalog.ts's streak-3/7/14/30 badges.
const STREAK_MILESTONES = new Set([3, 7, 14, 30])

function DailyVisitTracker() {
  const trackDailyVisit = useModuleStore((s) => s.trackDailyVisit)
  const currentStreak = useModuleStore((s) => s.sessionTracking?.currentStreak ?? 0)
  // Guards against re-firing on every reload when the streak already sat on
  // a milestone from a previous day — only a real change during this session
  // should log an event, the same change-detection ComplianceView already
  // uses for compliance_framework_selection.
  const prevStreakRef = useRef(currentStreak)

  useEffect(() => {
    trackDailyVisit()
  }, [trackDailyVisit])

  useEffect(() => {
    if (currentStreak !== prevStreakRef.current && STREAK_MILESTONES.has(currentStreak)) {
      logStreakMilestone(currentStreak)
    }
    prevStreakRef.current = currentStreak
  }, [currentStreak])

  return null
}

function HistorySeeder() {
  useEffect(() => {
    seedHistoryFromStores()
  }, [])
  return null
}

/** `/playground/cacp-kmip` is the same view as `/playground/cacp`: send it to
 * the one canonical address, keeping `?tab=` and any `#hash`. */
function KmipToolRedirect() {
  const { search, hash, state } = useLocation()
  return <Navigate to={{ pathname: '/playground/cacp', search, hash }} state={state} replace />
}

function App() {
  const commonRoutes = (
    <>
      <Route
        path="timeline"
        element={
          <ErrorBoundary>
            <Suspense fallback={<TimelineRouteLoading />}>
              <TimelineView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="algorithms"
        element={
          <ErrorBoundary>
            <Suspense fallback={<AlgorithmsRouteLoading />}>
              <AlgorithmsView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="ai"
        element={
          <ErrorBoundary>
            <Suspense fallback={<LibraryViewSkeleton />}>
              <AiView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="quantum"
        element={
          <ErrorBoundary>
            <Suspense fallback={<LibraryViewSkeleton />}>
              <QuantumView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="library"
        element={
          <ErrorBoundary>
            {/* Route-local Suspense so the wait for the /library chunk paints a
                page-shaped skeleton instead of the app-wide splash. */}
            <Suspense fallback={<LibraryViewSkeleton />}>
              <LibraryViewRedesign />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="learn/*"
        element={
          <LearnRouteBoundary>
            <PKILearningView />
          </LearnRouteBoundary>
        }
      />
      <Route
        path="playground"
        element={
          <ErrorBoundary>
            <PlaygroundShell />
          </ErrorBoundary>
        }
      >
        <Route index element={<PlaygroundWorkshop />} />
        <Route path="interactive" element={<PlaygroundView />} />
        <Route path="hsm" element={<HsmPlayground />} />
        <Route path="cacp" element={<KmipPlaygroundView />} />
        <Route path="cacp-kmip" element={<KmipToolRedirect />} />
        <Route path="docker" element={<DockerPlaygroundView />} />
        <Route path=":toolId" element={<PlaygroundToolRoute />} />
      </Route>
      {P11ShimGate && <Route path="dev-gate/p11-shim" element={<P11ShimGate />} />}
      {KmipShimGate && <Route path="dev-gate/kmip-shim" element={<KmipShimGate />} />}
      {GrammarGallery && <Route path="dev-gate/grammar" element={<GrammarGallery />} />}
      <Route
        path="openssl"
        element={
          <ErrorBoundary>
            <OpenSSLStudioView />
          </ErrorBoundary>
        }
      />
      <Route
        path="threats"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ThreatsRouteLoading />}>
              <ThreatsDashboard />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="leaders"
        element={
          <ErrorBoundary>
            <Suspense fallback={<CommunityRouteLoading />}>
              <LeadersGrid />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="compliance"
        element={
          <ErrorBoundary>
            <Suspense
              fallback={
                <ListPageLoading
                  eyebrow="Compliance"
                  title="Standardization, Certification & Compliance"
                  summary="Learn who defines algorithms, how products are validated or evaluated, and how to investigate which regulatory sources may matter in a real engagement."
                  filters={['Industry', 'Geography']}
                  sections={[{ title: 'Compliance records' }]}
                  showTiles={true}
                />
              }
            >
              <ComplianceView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="changelog"
        element={
          <ErrorBoundary>
            <Suspense
              fallback={
                <ListPageLoading
                  eyebrow="Changelog"
                  title="Changelog"
                  summary="Release notes and changes by date."
                  filters={['Role', 'Search changelog entries']}
                  sections={[{ title: 'Releases' }]}
                  showTiles={false}
                />
              }
            >
              <ChangelogView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="migrate"
        element={
          <ErrorBoundary>
            {/* Route-local Suspense — same reasoning as /library above. */}
            <Suspense fallback={<MigrationWorkbenchSkeleton />}>
              <MigrationWorkbench />
            </Suspense>
          </ErrorBoundary>
        }
      />
      {/* /migrate and /migrate/workbench rendered the byte-identical component with
          no internal link ever pointing at /workbench — collapse the silent
          duplicate into a redirect rather than keep two routes for one page. */}
      <Route path="migrate/workbench" element={<Navigate to="/migrate" replace />} />
      <Route path="my-work" element={<Navigate to="/learn?mode=journey&jview=my-work" replace />} />
      <Route
        path="about"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ReadingRouteLoading page="about" />}>
              <AboutView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="assess"
        element={
          <LearningActivityBoundary
            activity="assessment"
            title="PQC Risk Assessment"
            summary="Explore how self-reported inputs can shape PQC priorities, migration questions, and next learning steps."
            count={{ value: TRACK_INFO.comprehensive.count, unit: 'questions' }}
          >
            <AssessViewRedesign />
          </LearningActivityBoundary>
        }
      />
      <Route
        path="report"
        element={
          <ErrorBoundary>
            <Suspense
              fallback={
                <ListPageLoading
                  eyebrow="Report"
                  title="PQC Assessment Report"
                  summary="An educational PQC prioritization report derived from your self-reported answers and model assumptions."
                  filters={['Filters']}
                  sections={[
                    { title: 'Do this first' },
                    { title: 'CSWP.39 view of this report' },
                    { title: 'Prioritized backlog' },
                  ]}
                />
              }
            >
              <ReportView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="business"
        element={
          <ErrorBoundary>
            <BusinessCenterShell />
          </ErrorBoundary>
        }
      >
        <Route
          index
          element={
            <Suspense
              fallback={
                <ListPageLoading
                  eyebrow="Planning"
                  title="Command Center"
                  summary="Your PQC readiness command center."
                  filters={['Filters']}
                  showTiles={false}
                  sections={[
                    { title: 'CSWP.39 crypto-agility plan' },
                    { title: 'Architecture pack' },
                  ]}
                />
              }
            >
              <BusinessCenterView />
            </Suspense>
          }
        />
        <Route
          path="tools"
          element={
            <ErrorBoundary fallback={(retry) => <BusinessToolsRouteState onRetry={retry} />}>
              <Suspense fallback={<BusinessToolsRouteState />}>
                <BusinessToolsGrid />
              </Suspense>
            </ErrorBoundary>
          }
        />
        <Route path="tools/:toolId" element={<BusinessToolRoute />} />
      </Route>
      <Route
        path="faq"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ReadingRouteLoading page="faq" />}>
              <FAQPage />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="terms"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ReadingRouteLoading page="terms" />}>
              <TermsView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="editorial-independence"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ReadingRouteLoading page="editorial" />}>
              <EditorialIndependenceView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="sponsor"
        element={
          <ErrorBoundary>
            <SponsorView />
          </ErrorBoundary>
        }
      />
      <Route
        path="explore"
        element={
          <ErrorBoundary>
            <Suspense fallback={<ExploreRouteLoading />}>
              <ExploreView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="patents"
        element={
          <ErrorBoundary>
            <Suspense fallback={<PatentsRouteLoading />}>
              <PatentsViewRedesign />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="world"
        element={
          <ErrorBoundary>
            <Suspense fallback={null}>
              <WorldView />
            </Suspense>
          </ErrorBoundary>
        }
      />
      <Route
        path="navigate"
        element={
          <ErrorBoundary>
            <ForceClusterView />
          </ErrorBoundary>
        }
      />
      <Route
        path="go/*"
        element={
          <ErrorBoundary>
            <GoRedirect />
          </ErrorBoundary>
        }
      />
      <Route
        path="revisions"
        element={
          <ErrorBoundary>
            <Suspense
              fallback={
                <ListPageLoading
                  eyebrow="Revisions"
                  title="Content Revisions"
                  summary="This feed shows recorded changes to Hub content and data."
                  filters={['Role', 'Search revisions']}
                  sections={[{ title: 'Revision log' }]}
                  showTiles={true}
                />
              }
            >
              <RevisionsView />
            </Suspense>
          </ErrorBoundary>
        }
      />
    </>
  )

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AnalyticsTracker />
      <ThemeApplier />
      <UrlPersonaOverride />
      <EmbedNavigationGuard />
      <AchievementChecker />
      <AchievementSectionTracker />
      <DailyVisitTracker />
      <HistorySeeder />
      <CrossOriginIsolationGuard />
      <PageMeta />
      <PrerenderRouteState />
      <Suspense
        fallback={
          <div className="flex h-screen w-full items-center justify-center bg-black">
            <div className="text-xl font-bold text-gradient">
              Initializing Secure Environment...
            </div>
          </div>
        }
      >
        <Routes>
          <Route
            path="/embed"
            element={
              <EmbedRouteGuard>
                <EmbedLayout />
              </EmbedRouteGuard>
            }
          >
            <Route index element={<Navigate to={`learn${window.location.search}`} replace />} />
            {commonRoutes}
            <Route path="*" element={<Navigate to={`/embed${window.location.search}`} replace />} />
          </Route>

          {/* Full-viewport console — rendered OUTSIDE MainLayout (no nav shell). */}
          <Route
            path="/simulation"
            element={
              <SimulationRouteBoundary>
                <Suspense fallback={<SimulationRouteLoading />}>
                  <SimulationView />
                </Suspense>
              </SimulationRouteBoundary>
            }
          />

          <Route element={<MainLayout />}>
            <Route
              path="/"
              element={
                <ErrorBoundary>
                  <LandingView />
                </ErrorBoundary>
              }
            />
            {commonRoutes}
            {/* Redirect prerendered *.html paths (e.g. /changelog.html) to their SPA route; otherwise render NotFoundView (noindex). */}
            <Route path="*" element={<HtmlSuffixFallback />} />
          </Route>
        </Routes>
      </Suspense>
      {/* After <Routes> on purpose: on desktop the drawer and the page header
          are both z-50, so DOM order decides which paints on top. In the phone
          shell the sticky header / bottom nav are z-nav (70), so both hosts
          switch to the sheet layers (z-overlay / z-dialog) there instead. */}
      <SpecDrawerHost />
      <TryToolModalHost />
      <GlossaryAddressHost />
    </BrowserRouter>
  )
}

export default App
