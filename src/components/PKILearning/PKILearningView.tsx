// SPDX-License-Identifier: AGPL-3.0-only
import { LearningActivityBoundary } from './LearningActivityBoundary'
import React, { useEffect, useRef, useState, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router'
import { LearnRedesignView } from './redesign/LearnRedesignView'
import { ArrowLeft } from 'lucide-react'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { lazyWithRetry } from '@/utils/lazyWithRetry'
import { ModuleCompletionWatcher } from './ModuleCompletionWatcher'
import { CuriousModuleView } from './common/CuriousModuleView'
import { ProductionCapabilityChecklist } from './common/ProductionCapabilityChecklist'
import { WorkshopEvidenceNavigation } from './common/workshopEvidenceNavigation'
import { LEARN_SECTIONS, MODULE_CATALOG, LM_ID_MAP } from './moduleData'
import { MANIFESTS } from './manifest/registry'
import {
  SPLIT_MODULE_REDIRECTS,
  MOVED_CONTENT_REDIRECTS,
  REORDERED_WORKSHOP_STEPS,
  RENAMED_MODULE_TABS,
  resolveSplitRedirect,
} from './manifest/moduleRedirects'
import { MovedContentGate } from './MovedContentGate'
import { LearnModuleNotFound } from './LearnModuleNotFound'
import { ReviewedBadge } from '../ui/ReviewedBadge'
import { RevisionDrilldownPanel } from '../ui/RevisionDrilldownPanel'
import { useRevisions, byRecord } from '@/hooks/useRevisions'
import { usePersonaStore } from '../../store/usePersonaStore'
import { isCuriousReader } from '@/utils/curiousReader'
import { useIsEmbedded } from '../../embed/EmbedProvider'
import { Button } from '@/components/ui/button'

const CommonGroundPath = lazyWithRetry(() =>
  import('./CommonGroundPath').then((module) => ({ default: module.CommonGroundPath }))
)

// Single source of truth for module routes. Every catalog module declares a
// `load` in its co-located manifest (modules/<X>/manifest.ts); the route table
// is derived from those manifests — the same source `simEmbedModules` uses — so
// a module is registered ONCE (its manifest) and is automatically routable. A
// Map keeps the lazy wrappers at module scope (created once, stable identity —
// not per render) and sidesteps dynamic object-index lint. Verified against the
// previous hand-maintained route list by manifest/routes.test.ts.
const MODULE_COMPONENTS = new Map<string, ComponentType>(
  MANIFESTS.filter((m) => m.load).map((m) => [m.id, lazyWithRetry(m.load!)])
)

// `custom` modules (the quiz) own their whole body — ModuleShell returns their
// children directly and never renders its header, so they get NO back link from
// it, catalog entry or not. They need this view's standalone one.
const CUSTOM_MODULE_IDS = new Set(MANIFESTS.filter((m) => m.custom).map((m) => m.id))

// Legacy/short path aliases that resolve to a canonical module id.
const ROUTE_ALIASES: Record<string, string> = { mls: 'mls-group-messaging' }
const ROUTE_ALIAS_ENTRIES = Object.entries(ROUTE_ALIASES)
  .map(([alias, target]) => ({ alias, Component: MODULE_COMPONENTS.get(target) }))
  .filter((e): e is { alias: string; Component: ComponentType } => Boolean(e.Component))

/** An old URL of a module that was split: redirect to the successor its `?path=` picks. */
const SplitModuleRedirect = ({ from }: { from: string }) => {
  const { search, hash } = useLocation()
  return <Navigate to={resolveSplitRedirect(from, search, hash) ?? '/learn'} replace />
}

export const PKILearningView: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const contentRef = useRef<HTMLDivElement>(null)
  const worksheetRef = useRef<HTMLDetailsElement>(null)
  const [returnTarget, setReturnTarget] = useState<{
    moduleId: string
    trigger: HTMLButtonElement
  } | null>(null)
  const [revisionDrilldownOpen, setRevisionDrilldownOpen] = useState(false)
  const { revisions } = useRevisions()
  // The dashboard owns its header via the shared PageHeader and needs no back
  // link — it IS the destination that link points at. (The legacy five-mode
  // dashboard at /learn/legacy is retired and redirects to /learn.)
  const isDashboard = location.pathname === '/learn' || location.pathname === '/learn/'

  const isEmbed = useIsEmbedded()

  // Derive moduleId from URL path (e.g. '/learn/pqc-101' or '/learn/pqc-101/sub' → 'pqc-101')
  const rawLearnSubpath = location.pathname.replace(/^\/learn\/?/, '')
  const moduleId = rawLearnSubpath.split('/')[0] ?? ''
  const isKnownLearnRoute =
    isDashboard ||
    moduleId === 'legacy' ||
    moduleId === 'common-ground' ||
    MODULE_COMPONENTS.has(moduleId) ||
    Object.prototype.hasOwnProperty.call(ROUTE_ALIASES, moduleId) ||
    SPLIT_MODULE_REDIRECTS.has(moduleId)
  // Show progress sidebar for known module pages (not dashboard, not quiz, not 404)
  const showSidebar = isKnownLearnRoute && !isDashboard && moduleId !== 'quiz' && moduleId !== ''
  const sectionCount = LEARN_SECTIONS[moduleId]?.length // eslint-disable-line security/detect-object-injection -- a module route indexes the catalogue
  const moduleMeta = MODULE_CATALOG[moduleId] // eslint-disable-line security/detect-object-injection

  const searchParams = new URLSearchParams(location.search)
  const diveDeeper = searchParams.get('diveDeeper') === 'true'

  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const isCuriousMode = isCuriousReader(selectedPersona, experienceLevel) && !diveDeeper

  // This view used to open with its own utility row — back link on the left,
  // then Endorse/Flag/Share/WIP/Reviewed/Glossary/Guide on the right. The
  // persona-journeys top bar now carries Share/Glossary/Guide globally on every
  // route, so that row read as a duplicate of the bar directly above it
  // (HEADER-TOPBAR-STANDARDIZATION-PLAN-2026-08-01.md §2.2/§4). The row is gone:
  //   - Endorse/Flag/Share + the WIP and Reviewed badges register into the top
  //     bar's page-action strip below, same mechanism Timeline prototyped.
  //   - Glossary/Guide are simply dropped — the bar has them (Guide only since
  //     `pageIdForNestedRoute` in MainLayout started matching `/learn/*`).
  //   - "Back to Dashboard" moved down into the module's own chip row, in
  //     ModuleShell/CuriousModuleView. Routes that render neither (the
  //     common-ground path, which has no catalog entry; the quiz, whose
  //     `custom` manifest skips ModuleShell's header) keep the standalone link
  //     below — without it they'd have no way back at all.
  const hasOwnBackLink = Boolean(moduleMeta) && !CUSTOM_MODULE_IDS.has(moduleId)
  // The quiz's setup page has its own breadcrumb back to Learn; unknown slugs
  // render LearnModuleNotFound which includes its own Back to Learn button.
  const showStandaloneBackLink =
    isKnownLearnRoute && !isDashboard && !isEmbed && !hasOwnBackLink && moduleId !== 'quiz'

  const openWorksheet = (trigger: HTMLButtonElement) => {
    const worksheet = worksheetRef.current
    const checklist = worksheet?.parentElement?.closest('details')
    if (!worksheet || !checklist) return

    // The fold-outs keep their text hidden until React draws them open, and a hidden button
    // cannot take focus: draw the open state first, then move focus to the worksheet's row.
    flushSync(() => {
      checklist.open = true
      worksheet.open = true
      setReturnTarget({ moduleId, trigger })
    })
    worksheet.querySelector('summary')?.focus()
  }

  const returnToWorkshop = () => {
    const trigger = returnTarget?.trigger
    const worksheet = worksheetRef.current
    if (worksheet) worksheet.open = false
    setReturnTarget(null)
    if (trigger?.isConnected) trigger.focus()
    else worksheet?.querySelector('summary')?.focus()
  }

  const showModuleActions = showSidebar && Boolean(moduleMeta)
  const hasReviewRecord = Boolean(LM_ID_MAP[moduleId])

  useEffect(() => {
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    if (!showModuleActions || !moduleMeta) {
      clearPageActions()
      return
    }
    const resourceDetails = [
      `**Module:** ${moduleMeta.title}`,
      `**Duration:** ${moduleMeta.duration}`,
      `**Difficulty:** ${moduleMeta.difficulty}`,
      `**Description:** ${moduleMeta.description}`,
    ].join('\n')
    setPageActions({
      title: moduleMeta.title,
      shareTitle: moduleMeta.title,
      shareText: `Learn about ${moduleMeta.title} — PQC Timeline`,
      endorseUrl: buildEndorsementUrl({
        category: 'learn-module-endorsement',
        title: `Endorse: ${moduleMeta.title}`,
        resourceType: 'Learn Module',
        resourceId: moduleMeta.title,
        resourceDetails,
        pageUrl: `/learn/${moduleId}`,
      }),
      endorseLabel: moduleMeta.title,
      endorseResourceType: 'Learn Module',
      flagUrl: buildFlagUrl({
        category: 'learn-module-endorsement',
        title: `Flag: ${moduleMeta.title}`,
        resourceType: 'Learn Module',
        resourceId: moduleMeta.title,
        resourceDetails,
        pageUrl: `/learn/${moduleId}`,
      }),
      flagLabel: moduleMeta.title,
      flagResourceType: 'Learn Module',
      extra: (
        <>
          {hasReviewRecord && (
            <ReviewedBadge
              domain="module"
              entityId={moduleId}
              compact
              onOpenDrilldown={() => setRevisionDrilldownOpen(true)}
            />
          )}
        </>
      ),
    })
    return () => clearPageActions()
  }, [showModuleActions, moduleMeta, moduleId, hasReviewRecord])

  return (
    <div className="">
      {showStandaloneBackLink && (
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/learn')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </Button>
        </div>
      )}

      {revisionDrilldownOpen && LM_ID_MAP[moduleId] && (
        <RevisionDrilldownPanel
          domain="module"
          entityId={moduleId}
          entityLabel={`${LM_ID_MAP[moduleId]} · ${moduleId}`}
          revisions={byRecord(revisions, 'module', moduleId)}
          onClose={() => setRevisionDrilldownOpen(false)}
        />
      )}

      <div className="flex flex-col items-start">
        {/* Main module content: the lesson takes the full width. Reading progress is kept on
            each section (SectionReadControl) and read by the module header, not shown in a side box. */}
        <div ref={contentRef} className="flex-1 min-w-0 w-full">
          {/* A4 — the completion-card moment (fires once when this module hits
              'completed'; not in the embedded sim). Keyed so each module watches
              only itself. */}
          {showSidebar && !isEmbed && (
            <ModuleCompletionWatcher key={`completion-${moduleId}`} moduleId={moduleId} />
          )}

          {/* A retired id has no Curious page: let the route below redirect it first. */}
          {isCuriousMode && showSidebar && !SPLIT_MODULE_REDIRECTS.has(moduleId) ? (
            <CuriousModuleView moduleId={moduleId} />
          ) : (
            <LearningActivityBoundary
              key={moduleId}
              summary={moduleMeta?.description}
              count={
                moduleId !== 'quiz' && sectionCount
                  ? { value: sectionCount, unit: 'sections' }
                  : undefined
              }
              activity={moduleId === 'quiz' ? 'quiz' : moduleMeta ? 'lesson' : undefined}
              title={moduleId === 'quiz' ? 'PQC Knowledge Quiz' : (moduleMeta?.title ?? 'Learn')}
            >
              <WorkshopEvidenceNavigation.Provider
                value={showSidebar && !isEmbed && moduleMeta ? openWorksheet : null}
              >
                <Routes>
                  <Route index element={<LearnRedesignView />} />
                  {/* The legacy five-mode dashboard is retired (learn.md remediation item 8):
                    no in-app links point to it, it was already excluded from SEO indexing
                    as a legacy duplicate (routeMeta.ts), and the redesign restores its
                    useful deep-link params (?track=, ?persona=, ?mode=) on /learn itself.
                    Redirect rather than 404 in case an old bookmark/external link remains. */}
                  <Route path="legacy" element={<Navigate to="/learn" replace />} />
                  {/* Module routes — derived from the manifests (single source). */}
                  {[...MODULE_COMPONENTS].map(([path, Component]) => (
                    <Route
                      key={path}
                      path={path}
                      element={
                        MOVED_CONTENT_REDIRECTS.has(path) ||
                        REORDERED_WORKSHOP_STEPS.has(path) ||
                        RENAMED_MODULE_TABS.has(path) ? (
                          // This module gave content to another one, reordered its workshop steps or renamed a tab: old links move on.
                          <MovedContentGate from={path}>
                            <Component />
                          </MovedContentGate>
                        ) : (
                          <Component />
                        )
                      }
                    />
                  ))}
                  {/* Legacy/short aliases that resolve to a canonical module. */}
                  {ROUTE_ALIAS_ENTRIES.map(({ alias, Component }) => (
                    <Route key={alias} path={alias} element={<Component />} />
                  ))}
                  {/* Old URLs of modules that were split into several. */}
                  {[...SPLIT_MODULE_REDIRECTS.keys()].map((from) => (
                    <Route key={from} path={from} element={<SplitModuleRedirect from={from} />} />
                  ))}
                  {/* Non-module journey path (no manifest). */}
                  <Route path="common-ground" element={<CommonGroundPath />} />
                  {/* Unknown /learn/<slug> fallback — never render a blank shell. */}
                  <Route path="*" element={<LearnModuleNotFound slug={moduleId} />} />
                </Routes>
              </WorkshopEvidenceNavigation.Provider>
            </LearningActivityBoundary>
          )}
          {showSidebar && !isEmbed && (
            <ProductionCapabilityChecklist
              key={`checklist-${moduleId}`}
              moduleId={moduleId}
              worksheetRef={worksheetRef}
              onReturn={returnTarget?.moduleId === moduleId ? returnToWorkshop : undefined}
            />
          )}
          {showSidebar && (
            <p className="type-small text-muted-foreground text-center mt-4">
              Learning module content can be inaccurate. Please double-check its information. Report
              inaccuracies in{' '}
              <a
                href="https://github.com/pqctoday-org/pqctoday-hub/discussions"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground transition-colors"
              >
                PQC Today GitHub Discussions
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
