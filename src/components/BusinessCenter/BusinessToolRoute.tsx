// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense, useEffect, useState } from 'react'
import { NextStepCard } from '@/components/shared/NextStepCard'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { RelatedContentPanel } from '@/components/shared/RelatedContentPanel'
import { businessToolRelations } from '@/data/toolRelations'
import { businessToolEvidence } from '@/data/businessToolEvidence'
import { FRAMEWORK_PHASES } from '@/data/frameworkPhases'
import { useParams, useNavigate, useLocation, Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { ScenarioComparisonProvider } from '@/components/PKILearning/common/executive/ScenarioComparison'
import { Skeleton } from '../ui/skeleton'
import { ErrorBoundary } from '../ErrorBoundary'
import {
  BlockFrame,
  Chip,
  CheckYourself,
  Expander,
  NoticeLine,
  OutputKindChip,
  PageHeader,
  PinSaveOnPhoneContext,
  RoleButton,
  SeededFromLine,
  ToolFrame,
} from '@/components/grammar'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { BUSINESS_TOOL_COMPONENTS } from './businessToolComponents'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { EndorseButton } from '../ui/EndorseButton'
import { FlagButton } from '../ui/FlagButton'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { useAchievementStore } from '@/store/useAchievementStore'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { logBusinessToolOpen } from '@/utils/analytics'
import { Cswp39SectionBadge } from './widgets/Cswp39SectionBadge'
import { RecommendedResourcesPanel } from './widgets/RecommendedResourcesPanel'
import { primaryStepForZone } from './lib/cswp39Tier'
import { BusinessCapabilityFooter } from './common/BusinessCapabilityFooter'
import { businessToolsBackHref } from './lib/businessToolsBackLink'
import { withFinalStop } from '@/utils/finalStop'
import { businessCheckQuestions } from './lib/businessCheckQuestions'
import { ToolSeedContext, useToolSeedStore } from './lib/toolSeedContext'
import { WorkedExampleText } from './lib/workedExampleText'

const AUDIENCE_WORD = {
  business: 'Business',
  architect: 'Architect',
  developer: 'Developer',
} as const

export const BusinessToolRoute = () => {
  const { toolId } = useParams<{ toolId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const seedStore = useToolSeedStore()
  const assessmentReady = useAssessmentStore((s) => s.assessmentStatus === 'complete')
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [retry, setRetry] = useState(0)

  const tool = toolId ? BUSINESS_TOOLS.find((t) => t.id === toolId) : null

  useEffect(() => {
    if (tool) {
      logBusinessToolOpen(tool.id, tool.name)
      useAchievementStore.getState().recordBusinessToolUsage(tool.id)
    }
  }, [tool])

  // Share lives ONLY in the top bar (2026-08-27 remediation) — register this
  // tool's title/text so the global ShareButton (MainLayout.tsx) shows the
  // right copy instead of the generic route fallback. The URL itself needs no
  // override: `/business/tools/${toolId}` is already the shareable deep link.
  useEffect(() => {
    if (!tool) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      shareTitle: `${tool.name} — PQC Business Tools`,
      shareText: `Try the ${tool.name} tool in the PQC Today Business Center`,
    })
    return () => clearPageActions()
  }, [tool])

  if (!tool) {
    return (
      <section className="mx-auto max-w-2xl space-y-4 px-4 py-12 text-center">
        <h1 className="page-title">Business tool not found</h1>
        <p className="text-muted-foreground">
          No supported business tool matches this address. It may have moved or the link may be
          incomplete.
        </p>
        <Link className="inline-flex text-primary hover:underline" to="/business/tools">
          Browse all business tools
        </Link>
      </section>
    )
  }

  // Back to the catalogue view the tool was opened from, filters included.
  const fromCatalog = typeof location.state?.fromToolsSearch === 'string'
  const handleBack = () =>
    navigate(businessToolsBackHref(location.state), {
      state: fromCatalog ? { focusBusinessTool: tool.id } : undefined,
      replace: fromCatalog,
    })

  const Comp = toolId ? BUSINESS_TOOL_COMPONENTS[toolId] : undefined
  const evidence = businessToolEvidence(tool.id)
  const phase = FRAMEWORK_PHASES[tool.frameworkPhase]
  const checks = businessCheckQuestions(tool.id)
  const resourceDetails = `**Tool:** ${tool.name}\n**Category:** ${tool.category}`
  const seedSources = [...new Set(seedStore.seeds.flatMap((s) => s.sources))]
  const seedDetails = seedStore.seeds.flatMap((s) => (s.details ? [s.details] : []))
  const canStartBlank = seedStore.seeds.some((s) => s.onClear)
  const loadSample = seedStore.starts.find((s) => s.loadSample)?.loadSample
  const seedFromAssessment = seedStore.starts.find((s) => s.seedFromAssessment)?.seedFromAssessment
  const seedNote = seedStore.starts.find((s) => s.seedFromAssessment)?.seedNote

  const header = (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <RoleButton emphasis="quiet" onClick={handleBack}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          All Tools
        </RoleButton>
        <div className="ml-auto flex items-center gap-1">
          <EndorseButton
            endorseUrl={buildEndorsementUrl({
              category: 'pqc-tool-endorsement',
              title: `Endorse: ${tool.name}`,
              resourceType: 'Business Tool',
              resourceId: tool.id,
              resourceDetails,
              pageUrl: `/business/tools/${tool.id}`,
            })}
            resourceLabel={tool.id}
            resourceType="business-tool"
            variant="icon"
          />
          <FlagButton
            flagUrl={buildFlagUrl({
              category: 'pqc-tool-endorsement',
              title: `Flag: ${tool.name}`,
              resourceType: 'Business Tool',
              resourceId: tool.id,
              resourceDetails,
              pageUrl: `/business/tools/${tool.id}`,
            })}
            resourceLabel={tool.id}
            resourceType="business-tool"
            variant="icon"
          />
        </div>
      </div>
      {/* The tool name is the page's one level-one heading (Page title style); the breadcrumb sits above it. */}
      <PageHeader
        breadcrumb={[
          {
            label: 'Business tools',
            href: '/business/tools',
            onNavigate: () => navigate('/business/tools'),
          },
          { label: tool.category },
        ]}
        title={tool.name}
        titleClassName="page-title"
      />
      <div className="flex flex-wrap items-center gap-2">
        <OutputKindChip word={tool.outputKind} />
        {/* Standards provenance: the CSWP.39 section the tool belongs to, once. */}
        <Cswp39SectionBadge sectionRef={tool.cswp39SectionRef} subSection={tool.cswp39SubSection} />
        <Chip family="category" word={AUDIENCE_WORD[tool.audience ?? 'business']} />
        <Chip
          family="category"
          word={phase.number === null ? phase.name : `Phase ${phase.number} · ${phase.name}`}
        />
      </div>
    </div>
  )

  const notice = evidence && (
    <div className="flex flex-col gap-2">
      <NoticeLine notA={evidence.notA} onMore={() => setNoticeOpen((o) => !o)} />
      {noticeOpen && (
        <div className="rounded-2xl border border-border bg-card p-3 type-small text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">What it can show:</span>{' '}
            {evidence.proves}
          </p>
          <p>
            <span className="font-semibold text-foreground">What it cannot establish:</span>{' '}
            {evidence.doesNotProve}
          </p>
          <p>
            Validate inputs, sources, owners and approvals before using an export in a real
            decision.
          </p>
        </div>
      )}
    </div>
  )

  const brief = (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border border-border bg-card p-3">
        <p className="type-body">{withFinalStop(tool.description)}</p>
        <Expander title="More">
          <div className="flex flex-col gap-2 type-small text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">What a good answer looks like:</span>{' '}
              {tool.goodAnswer}
            </p>
            {/* One concrete run, written from the tool's real inputs, so "using it" is pictured before the form. */}
            {tool.workedExample && (
              <p>
                <span className="font-semibold text-foreground">Worked example:</span>{' '}
                <WorkedExampleText text={tool.workedExample} />
              </p>
            )}
            <p>
              <span className="font-semibold text-foreground">Runtime and privacy:</span> This
              planning tool runs in your browser. Use synthetic or approved organizational data and
              review the site privacy terms before entering sensitive material.
            </p>
            <p>
              <Link
                className="text-primary underline-offset-2 hover:underline"
                to="/business/tools"
              >
                Browse all Business tools
              </Link>
              {' · '}
              <Link className="text-primary underline-offset-2 hover:underline" to="/learn">
                Browse PQC learning modules
              </Link>
            </p>
          </div>
        </Expander>
      </div>
      {/* "For your role" (src/data/personaBlocks.ts): the role line of the brief. */}
      <PersonaBlock route={`/business/tools/${tool.id}`} />
    </div>
  )

  return (
    // On a phone the pinned Save (T12) sits at the foot of the screen, so the page keeps room below the tool.
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 max-md:pb-24">
      <PinSaveOnPhoneContext.Provider value>
        <ToolSeedContext.Provider value={seedStore.api}>
          <ToolFrame
            archetype={tool.archetype}
            slots={{
              T1: header,
              B: notice || undefined,
              S:
                seedSources.length > 0 || loadSample || seedFromAssessment ? (
                  <SeededFromLine
                    sources={seedSources}
                    details={seedDetails}
                    onStartBlank={canStartBlank ? seedStore.startBlank : undefined}
                    onLoadSample={loadSample}
                    onSeedFromAssessment={seedFromAssessment}
                    seedNote={seedNote}
                    assessmentReady={assessmentReady}
                  />
                ) : undefined,
              T2: brief,
              // The tool itself: its inputs, actions, outputs and its one export bar (T12).
              T7: (
                <ErrorBoundary
                  key={retry}
                  fallback={
                    <BlockFrame
                      title={tool.name}
                      status="error"
                      onRetry={() => setRetry((n) => n + 1)}
                    />
                  }
                >
                  <Suspense
                    fallback={
                      <div
                        role="status"
                        className="space-y-4 p-4"
                        aria-busy="true"
                        aria-label={`Loading ${tool.name}`}
                      >
                        <Skeleton className="h-8 w-64" />
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-32 w-full" />
                      </div>
                    }
                  >
                    {Comp && (
                      <ScenarioComparisonProvider key={tool.id} toolId={tool.id}>
                        <Comp />
                      </ScenarioComparisonProvider>
                    )}
                  </Suspense>
                </ErrorBoundary>
              ),
              T10: checks.length > 0 ? <CheckYourself questions={checks} /> : undefined,
              // Hub source, production tools to evaluate, the next tool in the phase, related content.
              T11: (
                <div className="flex flex-col gap-4">
                  <div className="glass-panel p-4">
                    <RecommendedResourcesPanel stepId={primaryStepForZone(tool.cswp39Zone)} />
                  </div>
                  <BusinessCapabilityFooter toolId={tool.id} />
                  <NextStepCard route={`/business/tools/${tool.id}`} />
                  <RelatedContentPanel id={tool.id} entries={businessToolRelations(tool.id)} />
                </div>
              ),
            }}
          />
        </ToolSeedContext.Provider>
      </PinSaveOnPhoneContext.Provider>
    </div>
  )
}
