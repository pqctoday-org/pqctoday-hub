// SPDX-License-Identifier: AGPL-3.0-only
import { algorithmLaunchError } from '@/data/algorithmLaunch'
import React, { Suspense, useEffect, useState } from 'react'
import { useLocation, useParams, useNavigate, useSearchParams, Link } from 'react-router'
import { playgroundCatalogReturn } from '@/hooks/usePlaygroundCatalogState'
import { Skeleton } from '../ui/skeleton'
import {
  WORKSHOP_TOOLS,
  TOOL_COMPONENTS,
  ONBACK_COMPONENTS,
  type WorkshopTool,
} from './workshopRegistry'
import { useAchievementStore } from '@/store/useAchievementStore'
import { usePageActionsStore } from '@/store/usePageActionsStore'
import { moduleIdFromToolLink } from '@/data/moduleToolLinks'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { SANDBOX_SCENARIOS } from '@/data/sandboxScenarios'
import { PlaygroundToolFrame } from './toolFrame/PlaygroundToolFrame'
import { routeKeyOfTool, sandboxCounterpart } from './toolFrame/toolMeta'
import { TOOL_CHANGE_MARK } from './toolFrame/toolAddress'
import { lastWrittenStep, stepIndexFromParam } from './toolFrame/stepAddress'

export { stepIndexFromParam }

/**
 * The frame of one registry tool: its name, brief, module link and (for a sandbox scenario)
 * the in-browser tool that teaches the same thing, all read from the tool registry. The page
 * body is the tool itself.
 */
export function RegistryToolFrame({
  tool,
  back,
  exitInLayout,
  children,
}: {
  tool: WorkshopTool
  back?: { label: string; onBack: () => void }
  /** The page layout already draws the declared next step and related content. */
  exitInLayout?: boolean
  children?: React.ReactNode
}) {
  // The reverse of ModuleShell's "Related tool" footer link: a visitor who arrived from a module
  // (or a "Practice on your phone" card) has a way back to it.
  const relatedModuleId = moduleIdFromToolLink(tool.moduleLink)
  // eslint-disable-next-line security/detect-object-injection -- relatedModuleId is derived from the tool's own registry-declared moduleLink, not user input
  const relatedModuleTitle = relatedModuleId ? MODULE_CATALOG[relatedModuleId]?.title : undefined
  // A sandbox scenario page is generated from its scenario record, with the whole text.
  const scenario = tool.sandbox
    ? SANDBOX_SCENARIOS.find((s) => `sbx-${s.id}` === tool.id)
    : undefined
  const counterpartKey = tool.sandbox ? sandboxCounterpart(tool.id) : null
  const counterpart = counterpartKey
    ? WORKSHOP_TOOLS.find((t) => routeKeyOfTool(t.id) === counterpartKey)
    : undefined

  const runtimeAndPrivacy = tool.sandbox
    ? 'This scenario requires a separately operated, access-gated Docker runtime. The public page explains the exercise but does not send inputs to or start a container unless you configure and connect that runtime.'
    : ['cert-capacity', 'hsm-capacity'].includes(tool.id)
      ? 'This educational calculator performs arithmetic in your browser; it does not run cryptographic benchmarks or measure hardware. Use synthetic planning inputs.'
      : 'The cryptographic exercise runs in this browser. Review the site privacy terms before entering sensitive material; use synthetic inputs for learning and evaluation.'
  const workedExample =
    tool.intro?.workedExample ??
    (tool.sandbox
      ? `Connect the separately operated Docker sandbox, open the ${tool.name} scenario, and compare its ${tool.algorithms.join(', ') || 'cryptographic'} workflow with the stated migration goal.`
      : `Choose the supplied example inputs, run the ${tool.name} workflow, and inspect the resulting ${tool.algorithms.join(', ') || 'cryptographic'} operations before changing one input and comparing the output.`)

  return (
    <PlaygroundToolFrame
      routeKey={routeKeyOfTool(tool.id)}
      toolId={tool.id}
      name={tool.name}
      category={tool.category}
      ptId={tool.pt_id}
      version={tool.version}
      module={
        relatedModuleId && relatedModuleTitle
          ? { to: tool.moduleLink, title: relatedModuleTitle }
          : undefined
      }
      brief={{
        whatYouWillDo: scenario?.useCase ?? tool.intro?.whatYouWillDo ?? tool.description,
        workedExample,
        runtimeAndPrivacy,
      }}
      back={back}
      exitInLayout={exitInLayout}
      tryInBrowser={
        counterpart
          ? { to: `/playground/${routeKeyOfTool(counterpart.id)}`, name: counterpart.name }
          : undefined
      }
    >
      {children}
    </PlaygroundToolFrame>
  )
}

export const PlaygroundToolRoute = () => {
  const { toolId } = useParams<{ toolId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  // ?step=N opens a step-based workshop tool at that step (1-based, like every other step
  // address). Each tool clamps the value into its own range; anything that is not a whole
  // number is ignored. (suci-flow reads its own ?profile= / ?pqcMode= in SuciFlowRoute.)
  const stepParam = searchParams.get('step')
  const initialStep = stepIndexFromParam(stepParam)
  // A step the tool wrote into the address itself must not start the tool over; only a link does.
  // Tools mark their own writes either in the navigation state or by noting the step they wrote.
  const changedByTool =
    Boolean((location.state as Record<string, unknown> | null)?.[TOOL_CHANGE_MARK]) ||
    (stepParam !== null && stepParam === lastWrittenStep())
  const [keyStep, setKeyStep] = useState(initialStep)
  if (!changedByTool && keyStep !== initialStep) setKeyStep(initialStep)

  const tool = toolId ? WORKSHOP_TOOLS.find((t) => t.id === toolId) : null

  useEffect(() => {
    // Arithmetic exploration must not award the "ran real cryptography" achievement.
    if (tool && !['cert-capacity', 'hsm-capacity'].includes(tool.id)) {
      useAchievementStore.getState().recordPlaygroundToolUsage(tool.id)
    }
  }, [tool])

  // Share lives ONLY in the top bar (2026-08-27 remediation) — register this
  // tool's title/text so the global ShareButton (MainLayout.tsx) shows the
  // right copy instead of the generic route fallback. The URL itself needs no
  // override: `/playground/${toolId}` is already the shareable deep link.
  useEffect(() => {
    if (!tool) return
    const { setPageActions, clearPageActions } = usePageActionsStore.getState()
    setPageActions({
      shareTitle: `${tool.name} — PQC Playground`,
      shareText: `Try the ${tool.name} tool in the PQC Today Playground`,
    })
    return () => clearPageActions()
  }, [tool])

  if (!tool) {
    return (
      <section className="mx-auto max-w-2xl space-y-4 py-12 text-center">
        <h1 className="page-title">Crypto Lab tool not found</h1>
        <p className="text-muted-foreground">
          No supported Crypto Lab tool matches this address. It may have moved or the link may be
          incomplete.
        </p>
        <Link className="inline-flex text-primary hover:underline" to="/playground">
          Browse all Crypto Lab tools
        </Link>
      </section>
    )
  }

  const catalogReturn = playgroundCatalogReturn(location.state)
  const handleBack = () =>
    navigate(catalogReturn?.to ?? '/playground', {
      state: catalogReturn?.state,
      replace: Boolean(catalogReturn),
    })

  const isOnBack = toolId ? toolId in ONBACK_COMPONENTS : false
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Comp: React.ComponentType<any> | undefined = isOnBack
    ? ONBACK_COMPONENTS[toolId!]
    : TOOL_COMPONENTS[toolId!]

  const algorithmError = algorithmLaunchError(toolId ?? '', searchParams.toString())
  const body = (
    <Suspense
      fallback={
        <div className="space-y-4 p-4" aria-busy="true">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }
    >
      {algorithmError ? (
        <p role="alert">{algorithmError}</p>
      ) : (
        Comp &&
        (isOnBack ? (
          <Comp onBack={handleBack} />
        ) : tool.sandbox ? (
          <Comp hideTitle hideUseCase />
        ) : (
          <Comp
            key={`${toolId}:${searchParams.get('launchAlgo')}:${keyStep ?? ''}`}
            initialStep={initialStep}
          />
        ))
      )}
    </Suspense>
  )

  return (
    <RegistryToolFrame
      tool={tool}
      back={catalogReturn ? { label: 'Back to tool results', onBack: handleBack } : undefined}
    >
      {body}
    </RegistryToolFrame>
  )
}
