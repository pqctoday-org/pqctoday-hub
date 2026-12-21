// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One Playground tool page, drawn in the grammar's tool frame (UX grammar v2.1, sections 7.1
 * and 7.2). The frame owns the header (T1), the brief (T2), the engine bar host (T3), the
 * operation log (T7), the PKCS#11 panel (T9), the "Check yourself" card (T10), the next steps
 * (T11) and the record bar (T12). The tool itself fills the setup, run and output slots.
 *
 * The tool inside hands the frame its engine session through `toolSession`; with no frame
 * (a Learn workshop that embeds the same tool) every hand-off is a no-op.
 */
import * as React from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { CopyButton } from '@/components/ui/CopyButton'
import { formatDuration } from '@/lib/format'
import { GraduationCap } from 'lucide-react'
import { MobileSheet } from '@/components/Mobile/primitives/Sheet'
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import {
  ARCHETYPE_SLOTS,
  CheckYourself,
  EmptyState,
  Expander,
  ForYouLine,
  LearningFrame,
  NextAction,
  NextCards,
  NoticeLine,
  HowItRunsChip,
  OperationLog,
  PageHeader,
  Pkcs11Panel,
  ProvenanceLine,
  RecordExportBar,
  RoleButton,
  ToolBriefCard,
  ToolPage,
  verbLabel,
  type ShapeSection,
  type OperationEntry,
  type Pkcs11Key,
  type Pkcs11OriginFilter,
  type ToolFrameSlots,
  type ToolSlot,
} from '@/components/grammar'
import { useSaveArtifact } from '@/components/BusinessCenter/architecturePack/saveArtifact'
import { NextStepCard } from '@/components/shared/NextStepCard'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { PERSONAS } from '@/data/learningPersonas'
import { personaBlocksFor } from '@/data/personaBlocks'
import { usePersonaStore } from '@/store/usePersonaStore'
import { RelatedContentPanel } from '@/components/shared/RelatedContentPanel'
import { RunProvenanceLine } from '@/components/shared/RunRecordActions'
import { EndorseButton } from '@/components/ui/EndorseButton'
import { FlagButton } from '@/components/ui/FlagButton'
import { ToolEvidenceNotice } from '@/components/ui/ToolEvidenceNotice'
import { byRecord, useRevisions } from '@/hooks/useRevisions'
import { playgroundToolRelations } from '@/data/toolRelations'
import { EVIDENCE_BUNDLE_LINK } from '@/data/runTools'
import { PILOT_HYBRID_ENCRYPT } from '@/data/pilotGrammarCopy'
import { getPlaygroundCapabilityChecklist } from '@/data/playgroundCapabilityChecklists'
import { runManifestSaveRequest } from '@/services/runEvidence'
import { runManifestSummaryMarkdown } from '@/services/runEvidence'
import { withEducationNoticeMarkdown } from '@/data/educationNotice'
import { downloadRunManifestJson } from '@/services/runRecordExport'
import type { RunManifest } from '@/services/runManifest'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { useSandboxStore, isSandboxAvailable } from '@/store/useSandboxStore'
import { useShellChromeStore } from '@/store/useShellChromeStore'
import { useOptionalHsmContext } from '../hsm/HsmContext'
import { additionalEvidenceLabels, evidenceForTool } from '../toolEvidence'
import { WORKSHOP_TOOLS } from '../workshopRegistry'
import { FEATURE_PLAYGROUNDS } from '../cryptoLabMeta'
import { PlaygroundCapabilityBanner } from '../common/PlaygroundCapabilityBanner'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { hasWorldTool } from '@/components/World/worldCoverage'
import { worldToolHref } from '@/components/World/worldHref'
import { ToolRunContext, ToolRunsLine } from './ToolRunContext'
import { toolCheckQuestions } from './toolChecks'
import { groupPkcs11Calls, pkcs11CallOrigin } from './pkcs11Calls'
import { playgroundToolMeta, routeKeyOfTool, type PlaygroundToolMeta } from './toolMeta'
import { buildToolRunManifest } from './toolRunRecord'
import {
  ToolSessionProvider,
  useCreateToolSession,
  useToolSession,
  type ToolOperation,
} from './toolSession'

/* ------------------------------------------------------------------ the brief (T2) */

/** The first sentence, whole, and what follows it. Nothing is cut inside a sentence. */
export function splitFirstSentence(text: string): { first: string; rest: string } {
  const t = text.trim()
  const m = /^(.+?[.!?])(\s+)(.+)$/s.exec(t)
  return m ? { first: m[1], rest: m[3] } : { first: t, rest: '' }
}

export interface ToolBriefText {
  whatYouWillDo: string
  workedExample?: string
  runtimeAndPrivacy?: string
}

/** The reader's own note inside the brief card: "For you, <role>: what this means" (or every claimed role when none is set). */
function ToolForYou({ route }: { route: string }) {
  const persona = usePersonaStore((st) => st.selectedPersona)
  const blocks = personaBlocksFor(route)
  if (!blocks) return null
  if (!persona) {
    return (
      <div className="type-small" data-for-you>
        <Expander compact title="For you: what this means">
          <div className="pt-2">
            <PersonaBlock route={route} bare />
          </div>
        </Expander>
      </div>
    )
  }
  // eslint-disable-next-line security/detect-object-injection -- PersonaId from the typed union
  if (!blocks[persona]) return null
  return (
    <ForYouLine
      // eslint-disable-next-line security/detect-object-injection -- PersonaId from the typed union
      roleName={PERSONAS[persona].label}
      content={<PersonaBlock route={route} bare className="type-small" />}
    />
  )
}

function ToolBrief({
  brief,
  routeKey,
  toolId,
  module,
  headerSaysFirst,
}: {
  brief: ToolBriefText
  routeKey: string
  toolId: string
  module?: { to: string; title: string }
  /** The page header's decision line already shows the first sentence: do not repeat it here. */
  headerSaysFirst?: boolean
}) {
  const { first, rest } = splitFirstSentence(brief.whatYouWillDo)
  const evidence = evidenceForTool(toolId)
  const labels = additionalEvidenceLabels(evidence, playgroundToolMeta(routeKey)?.howItRuns)
  const more = rest || evidence
  return (
    <ToolBriefCard
      whatYouWillDo={headerSaysFirst ? undefined : first}
      more={
        more ? (
          <>
            {rest && <p>{rest}</p>}
            {evidence && (
              <p>
                {labels.length > 0 && (
                  <>
                    <strong>{labels.join(' · ')}</strong>{' '}
                  </>
                )}
                {evidence.summary}
              </p>
            )}
          </>
        ) : undefined
      }
      forYou={<ToolForYou route={`/playground/${routeKey}`} />}
      workedExample={brief.workedExample}
      runtimeAndPrivacy={brief.runtimeAndPrivacy}
      practises={module}
      runsLine={<ToolRunsLine toolId={toolId} />}
    />
  )
}

/* ------------------------------------------------------------------ the header (T1) */

export interface ToolHeaderProps {
  name: string
  category: string
  meta: PlaygroundToolMeta
  /** The record the provenance line reads its review from. */
  ptId?: string
  routeKey: string
  module?: { to: string; title: string }
  /** The place Back goes: the catalogue, or the results a visitor came from. */
  back?: { label: string; onBack: () => void }
  endorse?: { toolId: string }
  decision?: string
  takeaway?: string
}

function ToolHeader({
  name,
  category,
  meta,
  ptId,
  routeKey,
  module,
  back,
  endorse,
  decision,
  takeaway,
}: ToolHeaderProps) {
  const { revisions, isLoading, error, retry } = useRevisions()
  const latest = ptId ? byRecord(revisions, 'tool', ptId)[0] : undefined
  const worldToolId = endorse?.toolId ?? routeKey
  const showWorldLink = hasWorldTool(worldToolId)
  const focusMode = useShellChromeStore((s) => s.focusMode)
  const setFocusMode = useShellChromeStore((s) => s.setFocusMode)
  const details = `**Tool:** ${name}\n**Category:** ${category}`
  const backAction =
    routeKey === 'hsm-capacity' ? (
      <Link
        to="/playground"
        className="inline-flex min-h-touch items-center gap-1 type-small font-semibold text-primary-legible underline underline-offset-2"
      >
        Back to Playground
      </Link>
    ) : module ? (
      <Link
        to={module.to}
        className="inline-flex min-h-touch items-center gap-1 type-small font-semibold text-primary-legible underline underline-offset-2"
      >
        <GraduationCap className="h-4 w-4" aria-hidden="true" />
        Back to {module.title}
      </Link>
    ) : null
  return (
    <PageHeader
      titleClassName="page-title"
      breadcrumb={[{ label: 'Playground', href: '/playground' }, { label: category }]}
      title={name}
      decision={decision}
      takeaway={takeaway}
      titleAside={<HowItRunsChip word={meta.howItRuns} />}
      actions={
        <div className="flex flex-wrap items-center gap-3">
          {backAction}
          {!focusMode && (
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => setFocusMode(true)}
              className="hidden lg:inline-flex"
            >
              Focus
            </RoleButton>
          )}
        </div>
      }
      meta={
        <div className="flex flex-wrap items-center gap-2" data-tool-header>
          {ptId && error && (
            <RoleButton emphasis="quiet" dense onClick={retry}>
              Retry loading review history
            </RoleButton>
          )}
          {(!ptId || (!isLoading && !error)) && (
            <ProvenanceLine
              reviewed={Boolean(latest)}
              draftedByAi={latest?.authored_by_llm}
              verified={latest?.merge_timestamp}
              sourceHref={latest ? '/revisions' : undefined}
            />
          )}
          {showWorldLink && (
            <WorldLinkPill
              to={worldToolHref(worldToolId)}
              title="Open the City building and service that uses this tool"
              testId="tool-world-link"
            />
          )}
          {back && (
            <RoleButton emphasis="quiet" dense onClick={back.onBack}>
              {back.label}
            </RoleButton>
          )}
          {endorse && (
            <span className="ml-auto flex items-center gap-1" data-tool-feedback={routeKey}>
              <EndorseButton
                endorseUrl={buildEndorsementUrl({
                  category: 'pqc-tool-endorsement',
                  title: `Endorse: ${name}`,
                  resourceType: 'Playground Tool',
                  resourceId: endorse.toolId,
                  resourceDetails: details,
                  pageUrl: `/playground/${routeKey}`,
                })}
                resourceLabel={endorse.toolId}
                resourceType="playground-tool"
                variant="icon"
              />
              <FlagButton
                flagUrl={buildFlagUrl({
                  category: 'pqc-tool-endorsement',
                  title: `Flag: ${name}`,
                  resourceType: 'Playground Tool',
                  resourceId: endorse.toolId,
                  resourceDetails: details,
                  pageUrl: `/playground/${routeKey}`,
                })}
                resourceLabel={endorse.toolId}
                resourceType="playground-tool"
                variant="icon"
              />
            </span>
          )}
        </div>
      }
    />
  )
}

/* ------------------------------------------------------------------ next steps (T11) */

/** The next tools after this one in its category (up to two), in the registry's order. */
function nextToolsInCategory(currentToolId: string, currentCategory: string, sandbox = false) {
  const sameCat = WORKSHOP_TOOLS.filter((t) =>
    sandbox ? t.sandbox : !t.wip && t.category === currentCategory
  )
  const at = sameCat.findIndex((t) => t.id === currentToolId)
  const ordered = at === -1 ? sameCat : [...sameCat.slice(at + 1), ...sameCat.slice(0, at)]
  return ordered.slice(0, 2)
}

/* ------------------------------------------------------------------ PKCS#11 (T9) */

/* ------------------------------------------------------------------ HSM context bridge */

/**
 * The full playgrounds keep their engine session in the Playground's shared HSM context rather
 * than in a hook of their own. Once that session has done something, its calls and keys go to
 * the frame's PKCS#11 panel like any other tool's.
 */
function HsmContextBridge() {
  const ctx = useOptionalHsmContext()
  const session = useToolSession()
  const log = ctx?.hsmLog
  const keys = ctx?.hsmKeys
  const phase = ctx?.phase
  const mode = ctx?.engineMode
  const clearLog = ctx?.clearHsmLog
  React.useEffect(() => {
    if (!session || !log || !keys || !phase) return
    if (log.length === 0 && keys.length === 0 && phase === 'idle') {
      session.removeHsm('hsm-context')
      return
    }
    session.publishHsm('hsm-context', {
      log,
      clearLog,
      keys,
      phase: phase === 'session_open' ? 'session_open' : 'idle',
      engine: mode === 'cpp' ? 'cpp' : 'rust',
      error: null,
    })
  }, [session, log, keys, phase, mode, clearLog])
  React.useEffect(() => () => session?.removeHsm('hsm-context'), [session])
  return null
}

/* ------------------------------------------------------------------ the frame */

export interface PlaygroundToolFrameProps {
  /** The path segment after `/playground/`. */
  routeKey: string
  /** The registry id when it differs from the route (the KMIP control plane). */
  toolId?: string
  name: string
  category: string
  ptId?: string
  version?: string
  module?: { to: string; title: string }
  brief: ToolBriefText
  /** Only where a visitor came from a filtered catalogue: Back to tool results. */
  back?: { label: string; onBack: () => void }
  /** What fills the setup, run and output of the tool (T5). */
  children?: React.ReactNode
  /** Extra slot content a tool fills itself (T4 tabs on a full playground, for example). */
  slots?: ToolFrameSlots
  /** The page layout already draws the declared next step and related content after the page. */
  exitInLayout?: boolean
  /** The sandbox counterpart link, when this page is a scenario. */
  tryInBrowser?: { to: string; name: string }
}

export function PlaygroundToolFrame({
  routeKey,
  toolId: toolIdProp,
  name,
  category,
  ptId,
  version,
  module,
  brief,
  back,
  children,
  slots: extraSlots,
  tryInBrowser,
  exitInLayout = false,
}: PlaygroundToolFrameProps) {
  const toolId = toolIdProp ?? routeKey
  const meta = playgroundToolMeta(routeKey)
  const session = useCreateToolSession()
  const [params, setParams] = useSearchParams()
  const smallViewport = useIsBelowLgViewport()
  const location = useLocation()
  const navigate = useNavigate()
  const startedAt = React.useRef(new Date())
  const engineBarHostRef = React.useCallback(
    (el: HTMLDivElement | null) => session.setEngineBarHost(el),
    [session]
  )
  const [savedAt, setSavedAt] = React.useState<number | null>(null)
  const [originFilter, setOriginFilter] = React.useState<Pkcs11OriginFilter>('all')
  const saveArtifact = useSaveArtifact()
  const sandboxStatus = useSandboxStore((st) => st.status)

  // The provider below wraps the whole frame, so this component reads the store directly.
  const live = React.useSyncExternalStore(session.subscribe, session.getState, session.getState)

  if (!meta) throw new Error(`No Playground frame facts for "${routeKey}"`)
  const used = ARCHETYPE_SLOTS[meta.archetype]
  const has = (slot: ToolSlot) => used.includes(slot)
  // The learning notes go in the side column beside a tool's controls, except on a full playground:
  // a workbench needs its whole width, so its notes stay below it.
  const notesBeside = has('T9') && meta.archetype !== 'fullPlayground'

  const panelParam = params.get('panel')
  const panelTab: 'calls' | 'keys' | null =
    panelParam === 'calls' ? 'calls' : panelParam === 'keys' ? 'keys' : null
  const setPanel = (tab: 'calls' | 'keys' | null) => {
    const next = new URLSearchParams(params)
    if (tab) next.set('panel', tab)
    else next.delete('panel')
    setParams(next, { replace: true, state: location.state, preventScrollReset: true })
  }

  const snapshots = [...live.hsm.values()]
  const allLog = snapshots.flatMap((s) => s.log)
  // The counts the frame reports are everything the engine recorded; the panel lists what the origin filter keeps.
  const allCalls = groupPkcs11Calls(allLog)
  const callCount = allCalls.reduce((total, call) => total + call.count, 0)
  const displayedLog =
    originFilter === 'all'
      ? allLog
      : allLog.filter((entry) => pkcs11CallOrigin(entry) === originFilter)
  const calls = groupPkcs11Calls(displayedLog)
  const sourcesWithCalls = snapshots.filter((snapshot) => snapshot.log.length > 0)
  const keys: Pkcs11Key[] = snapshots.flatMap((s) =>
    s.keys.map((k) => ({
      handle: String(k.handle),
      label: k.label,
      role: k.role,
      size: k.variant ?? '',
    }))
  )
  const hasEngine = snapshots.length > 0

  const entries: OperationEntry[] = live.operations.map((o: ToolOperation) => ({
    id: o.id,
    status: o.status,
    label: o.label,
    durationMs: o.durationMs,
  }))

  const urlState: Record<string, string> = {}
  for (const k of ['alg', 'step', 'tab', 'panel']) {
    const v = params.get(k)
    if (v) urlState[k] = v
  }
  const getManifest = async (): Promise<RunManifest | null> => {
    if (live.manifest) {
      const own = await live.manifest()
      if (own) return own
    }
    return buildToolRunManifest({
      toolId,
      title: name,
      version,
      howItRuns: meta.howItRuns,
      state: live,
      urlState,
      startedAt: startedAt.current,
    })
  }

  const onDownloadRunRecord = async () => {
    const m = await getManifest()
    if (m) downloadRunManifestJson(m, `run-record-${routeKey}`)
  }
  const onSave = async () => {
    const m = await getManifest()
    if (!m) return
    const request = await runManifestSaveRequest(m)
    saveArtifact({ ...request, data: withEducationNoticeMarkdown(request.data) })
    setSavedAt(Date.now())
  }
  const onCopySummary = async () => {
    const m = await getManifest()
    if (!m) return
    try {
      await navigator.clipboard.writeText(
        withEducationNoticeMarkdown(runManifestSummaryMarkdown(m))
      )
    } catch {
      // The clipboard can be unavailable; the download still works.
    }
  }

  const pilotHybrid = routeKey === 'hybrid-encrypt' ? PILOT_HYBRID_ENCRYPT : undefined
  const capSpec = getPlaygroundCapabilityChecklist(toolId)
  const toolDecision =
    pilotHybrid?.decision ??
    `How ${name} behaves on sample inputs and what capabilities to verify in your own tools.`
  const toolTakeaway = pilotHybrid?.takeaway ?? capSpec.productionToolRequirements[0] ?? ''

  const questions = toolCheckQuestions(toolId)
  const slots: ToolFrameSlots = {}
  slots.T1 = (
    <ToolHeader
      name={name}
      category={category}
      meta={meta}
      ptId={ptId}
      routeKey={routeKey}
      module={module}
      back={back}
      endorse={{ toolId }}
      decision={toolDecision}
      takeaway={toolTakeaway}
    />
  )
  if (has('B') && !isSandboxAvailable(sandboxStatus))
    slots.B = (
      <NoticeLine text="Runs in an access-gated Docker container. Connect the sandbox runtime to launch it. No scenario inputs are sent until you connect." />
    )
  slots.T2 = (
    <div className="flex flex-col gap-1.5">
      <ToolBrief
        brief={brief}
        routeKey={routeKey}
        toolId={toolId}
        module={module}
        headerSaysFirst={true}
      />
      {!notesBeside && has('T7') && <ToolRunContext toolId={toolId} />}
      {meta.archetype === 'sandboxScenario' && children}
    </div>
  )
  if (has('T3'))
    slots.T3 = <div ref={engineBarHostRef} data-engine-bar-host className="empty:hidden" />
  if (has('T5') && children !== undefined)
    slots.T5 = (
      <>
        {/* Block 10's name, so the page has a level-two heading between its title and the tool's own. */}
        <h2 className="sr-only">Workbench</h2>
        {children}
      </>
    )
  if (has('T7') && ((entries.length > 0 && live.outputClaims === 0) || hasEngine)) {
    slots.T7 = (
      <div className="flex flex-col gap-2">
        {entries.length > 0 && live.outputClaims === 0 && <OperationLog entries={entries} />}
        {hasEngine && has('T9') && (
          <div
            data-testid="pkcs11-frame"
            data-pkcs11-calls={callCount}
            data-pkcs11-crypto-calls={allCalls
              .filter((c) => c.cryptographic)
              .reduce((n, c) => n + c.count, 0)}
            data-pkcs11-keys={keys.length}
          >
            {(panelTab === null || smallViewport) && (
              <div className="flex flex-wrap items-center gap-2">
                <RoleButton onClick={() => setPanel('calls')}>
                  {verbLabel('showPkcs11Calls')}
                </RoleButton>
                <span className="type-small text-muted-foreground">
                  {callCount} {callCount === 1 ? 'call' : 'calls'} · {keys.length}{' '}
                  {keys.length === 1 ? 'key' : 'keys'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }
  if (has('T9') && panelTab !== null) {
    const panel = (
      <div data-pkcs11-panel className="flex flex-col gap-2">
        {!smallViewport && (
          <div className="flex justify-end">
            <RoleButton emphasis="quiet" dense onClick={() => setPanel(null)}>
              {verbLabel('close')}
            </RoleButton>
          </div>
        )}
        <Pkcs11Panel
          calls={calls}
          keys={keys}
          tab={panelTab}
          onTabChange={(t) => setPanel(t)}
          origin={originFilter}
          onOriginChange={setOriginFilter}
        />
        {panelTab === 'calls' && calls.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton
              label="Copy displayed calls"
              text={displayedLog
                .filter((entry) => !entry.isStepHeader)
                .map(
                  (entry) =>
                    `[${entry.timestamp}] ${entry.fn}(${entry.args}) → ${entry.rvName} ${entry.rvHex} ${formatDuration(entry.ms, 'ms')}`
                )
                .join('\n')}
            />
            {sourcesWithCalls.every((snapshot) => snapshot.clearLog) && (
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => sourcesWithCalls.forEach((snapshot) => snapshot.clearLog?.())}
              >
                Clear call log
              </RoleButton>
            )}
          </div>
        )}
        {panelTab === 'keys' && keys.length === 0 && (
          <EmptyState thing="session keys" reason="not-recorded" />
        )}
      </div>
    )
    slots.T9 = smallViewport ? (
      <MobileSheet open onClose={() => setPanel(null)} title="PKCS#11 calls and keys">
        {panel}
      </MobileSheet>
    ) : (
      panel
    )
  }
  const checkYourself = questions.length > 0 && (
    <CheckYourself
      questions={questions}
      caption="1. Predict before you run it. 2. Run or change the tool above. 3. Explain what the result shows."
    />
  )
  if (has('T10')) slots.T10 = checkYourself
  if (has('T11')) {
    slots.T11 = (
      <div className="flex flex-col gap-4">
        <NextCards
          cards={[
            ...(tryInBrowser
              ? [
                  {
                    id: 'try-in-browser',
                    eyebrow: 'Try it in the browser',
                    title: tryInBrowser.name,
                    to: tryInBrowser.to,
                  },
                ]
              : []),
            ...(module
              ? [
                  {
                    id: 'learn',
                    eyebrow: 'Practise in Learn',
                    title: module.title,
                    to: module.to,
                  },
                ]
              : []),
            ...nextToolsInCategory(toolId, category, meta.archetype === 'sandboxScenario').map(
              (t) => ({
                id: t.id,
                eyebrow:
                  meta.archetype === 'sandboxScenario'
                    ? 'Also in the sandbox'
                    : `Next in ${category}`,
                title: t.name,
                to: `/playground/${routeKeyOfTool(t.id)}`,
              })
            ),
            // A full playground has no registry category: its next cards are the other full playgrounds.
            ...(category === 'Full playgrounds'
              ? FEATURE_PLAYGROUNDS.filter((f) => f.to !== `/playground/${routeKey}`).map((f) => ({
                  id: f.to,
                  eyebrow: `Next in ${category}`,
                  title: f.title,
                  to: f.to,
                }))
              : []),
          ]
            .filter((c, i, all) => all.findIndex((o) => o.to === c.to) === i)
            .slice(0, 3)}
        />
      </div>
    )
  }
  if (has('T12')) {
    slots.T12 = (
      <div className="flex flex-col gap-2">
        <ToolEvidenceNotice toolId={toolId} resultBoundary boundaryOnly />
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="type-block-title">Run record</h2>
          <p className="type-small text-muted-foreground">
            Inputs, outputs, versions and calls of this run
          </p>
        </div>
        {live.manifest && <RunProvenanceLine />}
        <RecordExportBar
          onSave={() => void onSave()}
          saved={
            savedAt
              ? { store: 'my evidence', at: savedAt, onOpen: () => navigate(EVIDENCE_BUNDLE_LINK) }
              : undefined
          }
          onCopySummary={() => void onCopySummary()}
          downloads={[
            {
              id: 'run-record',
              label: 'Download run record (JSON)',
              onSelect: () => void onDownloadRunRecord(),
            },
            ...live.downloads,
          ]}
        />
      </div>
    )
  }
  for (const [k, v] of Object.entries(extraSlots ?? {}) as [ToolSlot, React.ReactNode][]) {
    if (used.includes(k) && v !== undefined) slots[k] = v
  }

  const sections: ShapeSection[] = []
  if (meta.archetype === 'fullPlayground' && checkYourself) {
    sections.push({
      id: 'workbench-questions',
      title: 'Check yourself',
      count: questions.length,
      content: checkYourself,
    })
  }
  if (!exitInLayout && has('T11')) {
    sections.push({
      id: 'next-and-related',
      level: 'related',
      title: 'Next step and related content',
      summary: 'Where this tool leads and what else covers it',
      content: (
        <div className="flex flex-col gap-4">
          <NextStepCard route={`/playground/${routeKey}`} />
          <RelatedContentPanel id={toolId} entries={playgroundToolRelations(toolId)} />
        </div>
      ),
    })
  }
  if (has('T11')) {
    sections.push({
      id: 'production-capabilities',
      level: 'limits',
      title: 'Production tool capabilities and verification',
      summary: 'What this sample check establishes and what to require in production',
      content: <PlaygroundCapabilityBanner toolId={toolId} bare />,
    })
  }

  const learningFrameNode = (
    <LearningFrame
      layout={notesBeside ? 'stack' : 'grid'}
      shows={pilotHybrid ? pilotHybrid.learningFrame.shows : capSpec.whatCheckEstablishes}
      limits={pilotHybrid ? pilotHybrid.learningFrame.limits : capSpec.sandboxLimitation}
      withYourTools={
        pilotHybrid
          ? pilotHybrid.learningFrame.withYourTools
          : (capSpec.productionToolRequirements[1] ?? capSpec.productionToolRequirements[0] ?? '')
      }
    />
  )
  const nextActionNode = (
    <NextAction
      hubStep={
        pilotHybrid
          ? pilotHybrid.nextAction.hubStep
          : module
            ? { label: `Continue ${module.title}`, href: module.to }
            : { label: 'Compare PQC products in Migrate', href: '/migrate' }
      }
      ownToolsStep={
        pilotHybrid
          ? pilotHybrid.nextAction.ownToolsStep
          : (capSpec.productionToolRequirements[2] ?? capSpec.productionToolRequirements[0] ?? '')
      }
    />
  )

  // Place LearningFrame + RunContext contiguously in the right-hand side column (T9) on
  // archetypes that have T9, so limits & own-tools guidance stay right beside the workbench.
  const sidePanelSlot = notesBeside ? (
    <div className="flex flex-col gap-4">
      {slots.T9}
      <ToolRunContext toolId={toolId} />
      {learningFrameNode}
    </div>
  ) : (
    slots.T9
  )

  const outputSlot = has('T7') ? (
    <div className="flex flex-col gap-4">
      {slots.T7}
      {!notesBeside && learningFrameNode}
      {nextActionNode}
    </div>
  ) : (
    slots.T7
  )
  const briefSlot = !has('T7') ? (
    <div className="flex flex-col gap-4">
      {slots.T2}
      {!notesBeside && <ToolRunContext toolId={toolId} />}
      {!notesBeside && learningFrameNode}
      {nextActionNode}
    </div>
  ) : (
    slots.T2
  )

  return (
    <ToolSessionProvider value={session}>
      <HsmContextBridge />
      <ToolPage
        archetype={meta.archetype}
        header={slots.T1}
        notice={slots.B}
        seeded={slots.S}
        brief={briefSlot}
        engine={slots.T3}
        tabs={slots.T4}
        setup={slots.T5}
        run={slots.T6}
        output={outputSlot}
        checks={slots.T8}
        panel={sidePanelSlot}
        checkYourself={slots.T10}
        next={slots.T11}
        record={slots.T12}
        sections={sections}
        className="max-md:px-4 [&_[data-tool-slot=T3]:has(>div:empty)]:hidden"
      />
    </ToolSessionProvider>
  )
}
