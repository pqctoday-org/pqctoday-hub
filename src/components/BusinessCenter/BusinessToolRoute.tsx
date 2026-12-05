// SPDX-License-Identifier: AGPL-3.0-only
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { personaBlocksFor } from '@/data/personaBlocks'
import { nextStepFor } from '@/data/nextSteps'
import { PERSONAS } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'
import { byRecord, useRevisions } from '@/hooks/useRevisions'
import { businessToolEvidence } from '@/data/businessToolEvidence'
import { FRAMEWORK_PHASES } from '@/data/frameworkPhases'
import { useParams, useNavigate, useLocation, Link } from 'react-router'
import { ScenarioComparisonProvider } from '@/components/PKILearning/common/executive/ScenarioComparison'
import { Skeleton } from '../ui/skeleton'
import { ErrorBoundary } from '../ErrorBoundary'
import {
  BlockFrame,
  Chip,
  CheckYourself,
  ForYouLine,
  LearningFrame,
  NextCards,
  NoticeLine,
  OutputKindChip,
  PageHeader,
  PinSaveOnPhoneContext,
  ProvenanceLine,
  SeededFromLine,
  ToolBriefCard,
  ToolPage,
  type NextCard,
  type ShapeSection,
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
import {
  BlankModelInputs,
  supportsBlankModel,
  type ModelAssumptions,
} from './widgets/BlankModelInputs'
import { WorkedExampleText } from './lib/workedExampleText'
import { businessToolRelations } from '@/data/toolRelations'
import { getBusinessCapabilityChecklist } from '@/data/businessCapabilityChecklists'

const PolicyScopeExercise = lazy(() =>
  import('@/components/shared/PolicyScopeExercise').then((m) => ({
    default: m.PolicyScopeExercise,
  }))
)

const AUDIENCE_WORD = {
  business: 'Business',
  architect: 'Architect',
  developer: 'Developer',
} as const

export const BusinessToolRoute = () => {
  const { toolId } = useParams<{ toolId: string }>()
  return <BusinessToolWorkspace key={toolId} toolId={toolId} />
}

function BusinessToolWorkspace({ toolId }: { toolId: string | undefined }) {
  const navigate = useNavigate()
  const location = useLocation()
  const seedStore = useToolSeedStore()
  // The tool owns its sample and assessment mappings. Remember which starts it
  // registered before unmounting its inputs, calculations and export controls.
  const [blankModel, setBlankModel] = useState<{ assessment: boolean; note?: string } | null>(null)
  const [initialModelInput, setInitialModelInput] = useState<string>()
  const [initialAssumptions, setInitialAssumptions] = useState<ModelAssumptions>()
  const [initialChoices, setInitialChoices] = useState<Record<string, string>>()
  const [initialTier, setInitialTier] = useState<string>()
  const pendingStart = useRef<'loadSample' | 'seedFromAssessment' | null>(null)
  useEffect(() => {
    const action = pendingStart.current
    if (!action || blankModel) return
    const start = seedStore.starts.find((entry) => entry[action])?.[action]
    if (start) {
      pendingStart.current = null
      start()
    }
  }, [blankModel, seedStore.starts])
  const assessmentReady = useAssessmentStore((s) => s.assessmentStatus === 'complete')
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const { revisions } = useRevisions()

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

  const route = `/business/tools/${tool.id}`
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
  const modelCanBeEmpty = supportsBlankModel(tool.id)
  const clearModel = () =>
    setBlankModel({ assessment: Boolean(seedFromAssessment), note: seedNote })
  const startModel = (method: 'loadSample' | 'seedFromAssessment') => {
    setInitialAssumptions(undefined)
    setInitialChoices(undefined)
    setInitialTier(undefined)
    setInitialModelInput(undefined)
    pendingStart.current = method
    setBlankModel(null)
  }
  const latest = byRecord(revisions, 'tool', tool.id)[0]

  // T1: breadcrumb (it goes back to the catalogue view the tool was opened from), the one H1 with
  // the Output-kind chip beside it, then the standards chips, the feedback icons and provenance.
  const header = (
    <PageHeader
      breadcrumb={[
        {
          label: 'Business tools',
          href: businessToolsBackHref(location.state),
          onNavigate: handleBack,
        },
        { label: tool.category },
      ]}
      title={tool.name}
      titleClassName="page-title"
      decision={`Your decision: ${withFinalStop(tool.description)}`}
      takeaway={withFinalStop(tool.goodAnswer)}
      titleAside={
        <>
          <OutputKindChip word={tool.outputKind} />
          {/* Standards provenance: the CSWP.39 section the tool belongs to, once. */}
          <Cswp39SectionBadge
            sectionRef={tool.cswp39SectionRef}
            subSection={tool.cswp39SubSection}
          />
        </>
      }
      meta={
        <div className="flex flex-col gap-2" data-tool-header>
          <div className="flex flex-wrap items-center gap-2">
            <Chip family="category" word={AUDIENCE_WORD[tool.audience ?? 'business']} />
            <Chip
              family="category"
              word={phase.number === null ? phase.name : `Phase ${phase.number} · ${phase.name}`}
            />
            <span className="ml-auto flex items-center gap-1" data-tool-feedback={tool.id}>
              <EndorseButton
                endorseUrl={buildEndorsementUrl({
                  category: 'pqc-tool-endorsement',
                  title: `Endorse: ${tool.name}`,
                  resourceType: 'Business Tool',
                  resourceId: tool.id,
                  resourceDetails,
                  pageUrl: route,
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
                  pageUrl: route,
                })}
                resourceLabel={tool.id}
                resourceType="business-tool"
                variant="icon"
              />
            </span>
          </div>
          {/* The review line shows once the revision log holds a review record for this tool; none is claimed before. */}
          {latest && (
            <ProvenanceLine
              reviewed
              draftedByAi={latest.authored_by_llm}
              verified={latest.merge_timestamp}
              sourceHref="/revisions"
            />
          )}
        </div>
      }
    />
  )

  // B: the band; what the tool can and cannot establish is folded behind its More.
  const notice = evidence && (
    <NoticeLine
      compact
      notA={evidence.notA}
      moreLabel="What it can and cannot establish ›"
      more={
        <div className="flex flex-col gap-1 type-small text-muted-foreground">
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
      }
    />
  )

  // T2: what the reader will do, and the reader's own line ("For your role").
  const hasRoleNote =
    personaBlocksFor(route) !== undefined &&
    (selectedPersona ? Boolean(personaBlocksFor(route)?.[selectedPersona]) : true)
  const brief = (
    <ToolBriefCard
      whatYouWillDo={withFinalStop(tool.description)}
      forYou={
        hasRoleNote ? (
          <ForYouLine
            roleName={selectedPersona ? PERSONAS[selectedPersona].label : 'every role'}
            content={<PersonaBlock route={route} bare />}
          />
        ) : undefined
      }
    />
  )

  const related = businessToolRelations(tool.id)
  const capability = getBusinessCapabilityChecklist(tool.id)

  // T11: the declared next step, the CSWP.39 section in the Library, and a tool of the same phase.
  const next = nextStepFor(route, selectedPersona)
  const samePhase = related.find((r) => /phase/i.test(r.reason))
  const nextCards: NextCard[] = [
    ...(next
      ? [{ id: 'next', eyebrow: 'Next step', title: next.label, to: next.to, note: next.why }]
      : []),
    {
      id: 'hub-source',
      eyebrow: 'Hub source',
      title: `CSWP.39 ${tool.cswp39SectionRef} in the Library`,
      to: '/library?cswp39=1',
    },
    ...(samePhase
      ? [{ id: 'phase', eyebrow: samePhase.reason, title: samePhase.title, to: samePhase.to }]
      : []),
  ]

  // Everything else, as named closed sections after the tool (decisions 101 and 115).
  const sections: ShapeSection[] = [
    {
      id: 'about-this-tool',
      level: 'details',
      title: 'About this tool',
      summary: 'What a good answer looks like, a worked example, runtime and privacy',
      content: (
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
              className="text-primary-legible underline underline-offset-2"
              to="/business/tools"
            >
              Browse all Business tools
            </Link>
            {' · '}
            <Link className="text-primary-legible underline underline-offset-2" to="/learn">
              Browse PQC learning modules
            </Link>
          </p>
        </div>
      ),
    },
    {
      id: 'practice-exercise',
      level: 'evidence',
      title: 'Practice exercise',
      summary: 'Policy scope, algorithm use and retention risk, on a fictional scenario',
      content: (
        <Suspense fallback={null}>
          <PolicyScopeExercise moduleId={undefined} bare />
        </Suspense>
      ),
    },
    {
      id: 'recommended-resources',
      level: 'related',
      title: 'Recommended resources',
      summary: 'Examples in this app, authoritative references, the Playground',
      content: <RecommendedResourcesPanel stepId={primaryStepForZone(tool.cswp39Zone)} bare />,
    },
    ...(capability
      ? [
          {
            id: 'production-tool-capabilities',
            level: 'limits' as const,
            title: 'Production tool capabilities',
            summary: `What to require when you evaluate ${capability.productionToolCategory}`,
            content: <BusinessCapabilityFooter toolId={tool.id} bare />,
          },
        ]
      : []),
    ...(related.length > 0
      ? [
          {
            id: 'related-content',
            level: 'related' as const,
            title: 'Related content',
            summary: 'Neighbouring tools and the lesson for this phase',
            count: related.length,
            content: (
              <NextCards
                cards={related.map((r) => ({
                  id: r.to,
                  eyebrow: r.reason,
                  title: r.title,
                  to: r.to,
                }))}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    // On a phone the pinned Save (T12) sits at the foot of the screen, so the page keeps room below the tool.
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 max-md:pb-24">
      <PinSaveOnPhoneContext.Provider value>
        <ToolSeedContext.Provider value={seedStore.api}>
          <ToolPage
            archetype={tool.archetype}
            header={header}
            notice={notice || undefined}
            seeded={
              !blankModel && (seedSources.length > 0 || loadSample || seedFromAssessment) ? (
                <SeededFromLine
                  sources={seedSources}
                  details={seedDetails}
                  onStartBlank={
                    modelCanBeEmpty && loadSample
                      ? clearModel
                      : canStartBlank
                        ? seedStore.startBlank
                        : undefined
                  }
                  onLoadSample={loadSample}
                  onSeedFromAssessment={seedFromAssessment}
                  seedNote={seedNote}
                  assessmentReady={assessmentReady}
                />
              ) : undefined
            }
            brief={brief}
            // The tool itself: its inputs, actions, outputs and its one export bar (T12).
            output={
              blankModel ? (
                <BlankModelInputs
                  tool={tool.id}
                  title={tool.name}
                  starts={
                    <SeededFromLine
                      sources={[]}
                      onLoadSample={() => startModel('loadSample')}
                      onSeedFromAssessment={
                        blankModel.assessment ? () => startModel('seedFromAssessment') : undefined
                      }
                      seedNote={blankModel.note}
                      assessmentReady={assessmentReady}
                    />
                  }
                  onStart={(value, assumptions, tier, choices) => {
                    setInitialChoices(choices)
                    setInitialAssumptions(assumptions)
                    setInitialTier(tier)
                    setInitialModelInput(value)
                    setBlankModel(null)
                  }}
                />
              ) : (
                <ErrorBoundary
                  key={tool.id}
                  fallback={(retry) => (
                    <BlockFrame title={tool.name} status="error" onRetry={retry} />
                  )}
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
                        <Comp
                          initialModelInput={initialModelInput}
                          initialAssumptions={initialAssumptions}
                          initialTier={initialTier}
                          initialChoices={initialChoices}
                        />
                      </ScenarioComparisonProvider>
                    )}
                  </Suspense>
                  {evidence && (
                    <div className="mt-4">
                      <LearningFrame
                        variant="full"
                        shows={evidence.proves}
                        limits={evidence.doesNotProve}
                        withYourTools={
                          capability
                            ? `${capability.evaluationCriteria} (${capability.productionToolCategory}).`
                            : ''
                        }
                      />
                    </div>
                  )}
                </ErrorBoundary>
              )
            }
            checkYourself={
              checks.length > 0 ? (
                <CheckYourself questions={checks} caption="Predict before you run it." />
              ) : undefined
            }
            next={nextCards.length > 0 ? <NextCards cards={nextCards} /> : undefined}
            sections={sections}
          />
        </ToolSeedContext.Provider>
      </PinSaveOnPhoneContext.Provider>
    </div>
  )
}
