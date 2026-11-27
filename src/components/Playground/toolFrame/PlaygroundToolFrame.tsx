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
import { GraduationCap } from 'lucide-react'
import {
  ARCHETYPE_SLOTS,
  CheckYourself,
  Expander,
  HowItRunsChip,
  OperationLog,
  PageHeader,
  Pkcs11Panel,
  ProvenanceLine,
  RecordExportBar,
  RoleButton,
  ToolFrame,
  verbLabel,
  type OperationEntry,
  type Pkcs11Call,
  type Pkcs11Key,
  type ToolFrameSlots,
  type ToolSlot,
} from '@/components/grammar'
import { useSaveArtifact } from '@/components/BusinessCenter/architecturePack/saveArtifact'
import { NextStepCard } from '@/components/shared/NextStepCard'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { RelatedContentPanel } from '@/components/shared/RelatedContentPanel'
import { EndorseButton } from '@/components/ui/EndorseButton'
import { FlagButton } from '@/components/ui/FlagButton'
import { ToolEvidenceNotice } from '@/components/ui/ToolEvidenceNotice'
import { byRecord, useRevisions } from '@/hooks/useRevisions'
import { playgroundToolRelations } from '@/data/toolRelations'
import { EVIDENCE_BUNDLE_LINK } from '@/data/runTools'
import { runManifestSaveRequest } from '@/services/runEvidence'
import { runManifestSummaryMarkdown } from '@/services/runEvidence'
import { downloadRunManifestJson } from '@/services/runRecordExport'
import type { RunManifest } from '@/services/runManifest'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'
import { useOptionalHsmContext } from '../hsm/HsmContext'
import { evidenceForTool } from '../toolEvidence'
import { WORKSHOP_TOOLS } from '../workshopRegistry'
import { PlaygroundCapabilityBanner } from '../common/PlaygroundCapabilityBanner'
import { toolCheckQuestions } from './toolChecks'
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

function ToolBrief({ brief, evidenceSummary }: { brief: ToolBriefText; evidenceSummary?: string }) {
  const { first, rest } = splitFirstSentence(brief.whatYouWillDo)
  const hasMore = Boolean(rest || brief.workedExample || brief.runtimeAndPrivacy || evidenceSummary)
  return (
    <section aria-label="What you will do" data-tool-brief className="flex flex-col gap-2">
      <p className="type-body">{first}</p>
      {hasMore && (
        <Expander title="More">
          <div className="flex flex-col gap-2 type-small">
            {rest && <p>{rest}</p>}
            {brief.workedExample && (
              <p>
                <span className="font-semibold">Worked example: </span>
                {brief.workedExample}
              </p>
            )}
            {brief.runtimeAndPrivacy && (
              <p>
                <span className="font-semibold">Runtime and privacy: </span>
                {brief.runtimeAndPrivacy}
              </p>
            )}
            {evidenceSummary && <p>{evidenceSummary}</p>}
          </div>
        </Expander>
      )}
    </section>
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
}: ToolHeaderProps) {
  const { revisions } = useRevisions()
  const latest = ptId ? byRecord(revisions, 'tool', ptId)[0] : undefined
  const details = `**Tool:** ${name}\n**Category:** ${category}`
  return (
    <PageHeader
      titleClassName="page-title"
      breadcrumb={[
        { label: 'Playground', href: '/playground' },
        { label: category },
        { label: name },
      ]}
      title={name}
      meta={
        <div className="flex flex-col gap-2" data-tool-header>
          <div className="flex flex-wrap items-center gap-2">
            <HowItRunsChip word={meta.howItRuns} />
            <ProvenanceLine
              reviewed={Boolean(latest)}
              draftedByAi={latest?.authored_by_llm}
              verified={latest?.merge_timestamp}
              sourceHref={latest ? '/revisions' : undefined}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {back && (
              <RoleButton emphasis="quiet" dense onClick={back.onBack}>
                {back.label}
              </RoleButton>
            )}
            {module && (
              <Link
                to={module.to}
                className="inline-flex min-h-[44px] items-center gap-1 type-small text-primary-legible underline underline-offset-2"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Back to {module.title}
              </Link>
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
        </div>
      }
    />
  )
}

/* ------------------------------------------------------------------ next steps (T11) */

function NextToolSuggestion({
  currentToolId,
  currentCategory,
}: {
  currentToolId: string
  currentCategory: string
}) {
  const sameCat = WORKSHOP_TOOLS.filter((t) => t.category === currentCategory && !t.wip)
  const at = sameCat.findIndex((t) => t.id === currentToolId)
  const ordered = at === -1 ? sameCat : [...sameCat.slice(at + 1), ...sameCat.slice(0, at)]
  const suggestions = ordered.slice(0, 2)
  if (suggestions.length === 0) return null
  return (
    <section aria-label={`Next in ${currentCategory}`} className="flex flex-col gap-2">
      <h2 className="type-block-title">Next in {currentCategory}</h2>
      <ul className="flex flex-wrap gap-2">
        {suggestions.map((t) => {
          const Icon = t.icon
          return (
            <li key={t.id}>
              <Link
                to={`/playground/${routeKeyOfTool(t.id)}`}
                className="flex min-h-[44px] items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 hover:border-primary"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="type-button">{t.name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------------ PKCS#11 (T9) */

const CRYPTOGRAPHIC_CALL =
  /^C_(GenerateKey|GenerateKeyPair|Sign|Verify|Encrypt|Decrypt|Digest|Wrap|Unwrap|Derive|Encapsulate|Decapsulate|GenerateRandom|SeedRandom|SignMessage|VerifyMessage|EncryptMessage|DecryptMessage|WrapKey|UnwrapKey|DeriveKey)/

/** Calls grouped by function: the function, its return, and how many times it ran. */
export function groupPkcs11Calls(
  log: readonly { fn: string; rvName: string; isStepHeader?: true }[]
): Pkcs11Call[] {
  const by = new Map<string, Pkcs11Call>()
  for (const e of log) {
    if (e.isStepHeader) continue
    const row = by.get(e.fn)
    if (row) {
      row.count += 1
      if (e.rvName && row.returned !== e.rvName) row.returned = 'mixed'
    } else {
      by.set(e.fn, {
        fn: e.fn,
        returned: e.rvName || 'CKR_OK',
        count: 1,
        cryptographic: CRYPTOGRAPHIC_CALL.test(e.fn),
      })
    }
  }
  return [...by.values()]
}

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
  React.useEffect(() => {
    if (!session || !log || !keys || !phase) return
    if (log.length === 0 && keys.length === 0 && phase === 'idle') {
      session.removeHsm('hsm-context')
      return
    }
    session.publishHsm('hsm-context', {
      log,
      keys,
      phase: phase === 'session_open' ? 'session_open' : 'idle',
      engine: mode === 'cpp' ? 'cpp' : 'rust',
      error: null,
    })
  }, [session, log, keys, phase, mode])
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
  const location = useLocation()
  const navigate = useNavigate()
  const startedAt = React.useRef(new Date())
  // The tool's own choices (?alg=, ?step=) are written to the address through the frame, which
  // replaces the history entry and keeps every other parameter.
  React.useEffect(() => {
    session.setParamWriter((key, value) =>
      setParams(
        (prev) => {
          if (prev.get(key) === value || (value === null && !prev.has(key))) return prev
          const next = new URLSearchParams(prev)
          if (value === null) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true, state: location.state, preventScrollReset: true }
      )
    )
    return () => session.setParamWriter(null)
  }, [session, setParams, location.state])
  const engineBarHostRef = React.useCallback(
    (el: HTMLDivElement | null) => session.setEngineBarHost(el),
    [session]
  )
  const [savedAt, setSavedAt] = React.useState<number | null>(null)
  const saveArtifact = useSaveArtifact()

  // The provider below wraps the whole frame, so this component reads the store directly.
  const live = React.useSyncExternalStore(session.subscribe, session.getState, session.getState)

  if (!meta) throw new Error(`No Playground frame facts for "${routeKey}"`)
  const used = ARCHETYPE_SLOTS[meta.archetype]
  const has = (slot: ToolSlot) => used.includes(slot)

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
  const calls = groupPkcs11Calls(snapshots.flatMap((s) => s.log))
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
    saveArtifact(await runManifestSaveRequest(m))
    setSavedAt(Date.now())
  }
  const onCopySummary = async () => {
    const m = await getManifest()
    if (!m) return
    try {
      await navigator.clipboard.writeText(runManifestSummaryMarkdown(m))
    } catch {
      // The clipboard can be unavailable; the download still works.
    }
  }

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
    />
  )
  slots.T2 = (
    <div className="flex flex-col gap-3">
      <ToolBrief brief={brief} evidenceSummary={evidenceForTool(toolId)?.summary} />
      <PersonaBlock route={`/playground/${routeKey}`} />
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
            data-pkcs11-calls={calls.reduce((n, c) => n + c.count, 0)}
            data-pkcs11-crypto-calls={calls
              .filter((c) => c.cryptographic)
              .reduce((n, c) => n + c.count, 0)}
            data-pkcs11-keys={keys.length}
          >
            {panelTab === null && (
              <RoleButton onClick={() => setPanel('calls')}>
                {verbLabel('showPkcs11Calls')}
              </RoleButton>
            )}
          </div>
        )}
      </div>
    )
  }
  if (has('T9') && panelTab !== null) {
    slots.T9 = (
      <div
        data-pkcs11-panel
        className="flex flex-col gap-2 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:max-h-[70dvh] max-lg:overflow-y-auto max-lg:rounded-t-2xl max-lg:border max-lg:border-border max-lg:bg-background max-lg:p-3"
      >
        <div className="flex justify-end">
          <RoleButton emphasis="quiet" dense onClick={() => setPanel(null)}>
            {verbLabel('close')}
          </RoleButton>
        </div>
        <Pkcs11Panel calls={calls} keys={keys} tab={panelTab} onTabChange={(t) => setPanel(t)} />
      </div>
    )
  }
  if (has('T10') && questions.length > 0) slots.T10 = <CheckYourself questions={questions} />
  if (has('T11')) {
    slots.T11 = (
      <div className="flex flex-col gap-4">
        {tryInBrowser && (
          <Link
            to={tryInBrowser.to}
            className="inline-flex min-h-[44px] items-center type-button text-primary-legible underline underline-offset-2"
          >
            Try it in the browser: {tryInBrowser.name}
          </Link>
        )}
        {!exitInLayout && <NextStepCard route={`/playground/${routeKey}`} />}
        {!exitInLayout && (
          <RelatedContentPanel id={toolId} entries={playgroundToolRelations(toolId)} />
        )}
        <NextToolSuggestion currentToolId={toolId} currentCategory={category} />
        {meta.archetype !== 'sandboxScenario' && <PlaygroundCapabilityBanner toolId={toolId} />}
      </div>
    )
  }
  if (has('T12')) {
    slots.T12 = (
      <div className="flex flex-col gap-2">
        <ToolEvidenceNotice toolId={toolId} resultBoundary boundaryOnly />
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

  return (
    <ToolSessionProvider value={session}>
      <HsmContextBridge />
      <ToolFrame
        archetype={meta.archetype}
        slots={slots}
        className="max-md:px-4 [&>[data-tool-slot=T3]:has(>div:empty)]:hidden"
      />
    </ToolSessionProvider>
  )
}
