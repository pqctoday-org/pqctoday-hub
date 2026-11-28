// SPDX-License-Identifier: AGPL-3.0-only
//
// OpenSslLearnView — OpenSSL Studio's "Learn" tab: 11 guided lessons whose
// steps run REAL `openssl` commands against the same WASM engine the
// Workbench tab drives (via runCommand, sourced once from useOpenSSL() at
// the OpenSSLStudioView level — see WorkbenchPreview.tsx for why). Mirrors
// TpmLearnView / HsmLearnView: lesson nav rail, per-step Run with honest
// refusals as first-class outcomes, compare table + notes + quiz gated on
// completion, "try it in the Workbench" chips, and the shared glossary
// rail. The GlossaryProvider lives in OpenSSLStudioView so the Workbench's
// own command preview could (in a later pass) share the same glossary
// session; for now this view is its own consumer.
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  BlockFrame,
  ChoiceRows,
  EmptyState,
  Expander,
  FramePanel,
  FramePanels,
  Heading,
  MonoBox,
  OutputPane,
  RoleButton,
} from '@/components/grammar'
import { StoryRow } from '@/components/storybook'
import { cn } from '@/lib/utils'
import { logEvent } from '../../../utils/analytics'
import { tokenizeCommand } from '../../../utils/opensslDocsData'
import { GlossaryRail } from '../../Playground/learnkit/GlossaryRail'
import { QuizCard } from '../../Playground/learnkit/QuizCard'
import { Term } from '../../Playground/learnkit/Term'
import { useOpenSSLStore } from '../store'
import type { OpenSSLCategory } from '../categories'
import { OPENSSL_LESSONS, isMeasuredByteLength, openSslRunComparison } from './opensslLessons'
import { OPENSSL_QUIZZES } from './opensslQuiz'
import { resolveGlossaryKey } from './opensslGlossary'
import type { OpenSslLearnContext } from './opensslLearnContext'
import type { OpenSslLessonStep, OpenSslStepResult } from './opensslLessons'

type StepStatus = 'pending' | 'running' | 'ok' | 'refused-ok' | 'failed'

/** One real `ctx.run()` call a step made — the actual command and the
 * actual openssl output (or the real error, for a refused/failed call).
 * Captured automatically by the ctx.run wrapper below, not authored by
 * lesson content, so every step gets one with no risk of being missed. */
interface LogEntry {
  cmd: string
  output: string
  failed: boolean
}

interface StepRunState {
  status: StepStatus
  detail?: string
  result?: OpenSslStepResult
  log?: LogEntry[]
}

function OpTokens({ op }: { op: string }) {
  return (
    <>
      {tokenizeCommand(op).map((tok, i) => (
        <Term key={i} glossaryKey={resolveGlossaryKey(tok.text)}>
          {tok.text}
        </Term>
      ))}
    </>
  )
}

function StepRow({
  step,
  index,
  state,
  selected,
  onSelect,
  onRun,
  runDisabled,
}: {
  step: OpenSslLessonStep
  index: number
  state: StepRunState
  selected: boolean
  onSelect: () => void
  onRun: () => void
  runDisabled: boolean
}) {
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {/* eslint-disable-next-line no-restricted-syntax -- the whole step line is the control that picks which command Run uses */}
          <button
            type="button"
            onClick={onSelect}
            aria-current={selected ? 'true' : undefined}
            className="min-h-[28px] text-left type-small font-semibold text-foreground max-md:min-h-[44px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            {index + 1}. {step.label}
          </button>
          <MonoBox
            className={cn(
              'break-all border-2',
              selected ? 'border-highlight-border bg-highlight' : 'border-transparent'
            )}
          >
            <OpTokens op={step.op} />
          </MonoBox>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:flex-col">
          <RoleButton
            emphasis={selected ? 'primary' : 'secondary'}
            onClick={onRun}
            disabled={runDisabled}
            aria-label={`${state.status === 'failed' ? 'Retry' : 'Run'} step ${index + 1}`}
          >
            {state.status === 'failed' ? 'Retry' : 'Run'}
          </RoleButton>
          {state.status === 'running' && (
            <Loader2 size={15} className="animate-spin text-primary" aria-label="Running" />
          )}
          {state.status === 'ok' && (
            <CheckCircle2 size={15} className="text-status-success" aria-label="Done" />
          )}
          {state.status === 'refused-ok' && (
            <span className="rounded bg-status-success/15 px-1.5 py-0.5 text-[10px] font-semibold text-status-success">
              Refused, as expected
            </span>
          )}
          {state.status === 'failed' && (
            <XCircle size={15} className="text-destructive" aria-label="Failed" />
          )}
        </div>
      </div>
      {state.detail && (
        <p
          className={cn(
            'border-l-2 py-1.5 pl-2.5 type-small',
            state.status === 'failed'
              ? 'border-destructive/60 bg-destructive/5 text-destructive'
              : 'border-primary/60 bg-muted/30 text-muted-foreground'
          )}
        >
          {state.detail}
        </p>
      )}
    </li>
  )
}

export function OpenSslLearnView({
  isReady,
  loadError,
  retryLoad,
  runCommand,
  onTryInWorkbench,
  filesPanel,
  onEditConfig,
}: {
  isReady: boolean
  loadError?: string | null
  retryLoad?: () => void
  runCommand: (cmd: string) => Promise<{ stdout: string }>
  onTryInWorkbench: (category: OpenSSLCategory) => void
  /** The Files row of the side panel (the engine's file manager); the Studio passes it. */
  filesPanel?: ReactNode
  /** Opens openssl.cnf in the config editor (the Studio switches to the Workbench, where it lives). */
  onEditConfig?: () => void
}) {
  const comparisonSummaryId = useId()
  const [lessonIdx, setLessonIdx] = useState(0)
  const lesson = OPENSSL_LESSONS.at(lessonIdx)!
  const [stepStates, setStepStates] = useState<StepRunState[]>(() =>
    lesson.steps.map(() => ({ status: 'pending' }))
  )

  // The step Run uses (null: the first step not done yet) and the step whose output shows.
  const [picked, setPicked] = useState<number | null>(null)
  const [outputIdx, setOutputIdx] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const generation = useRef(0)
  const mounted = useRef(true)
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const selectLesson = (idx: number) => {
    generation.current++
    setLessonIdx(idx)
    setPicked(null)
    setOutputIdx(null)
    setStepStates(OPENSSL_LESSONS.at(idx)!.steps.map(() => ({ status: 'pending' })))
  }

  const executeStep = async (i: number, token: number): Promise<boolean> => {
    const current = () => mounted.current && generation.current === token
    const requireCurrent = () => {
      if (!current()) throw new Error('Lesson changed; this attempt is no longer current.')
    }
    const logs: LogEntry[] = []
    let commandError: unknown
    const step = lesson.steps.at(i)!
    const ctx: OpenSslLearnContext = {
      run: async (cmd) => {
        requireCurrent()
        try {
          const result = await runCommand(cmd)
          requireCurrent()
          logs.push({ cmd, output: result.stdout, failed: false })
          return result
        } catch (error) {
          requireCurrent()
          commandError = error
          logs.push({
            cmd,
            output: error instanceof Error ? error.message : String(error),
            failed: true,
          })
          throw error
        }
      },
      readFile: (name) => {
        requireCurrent()
        const f = useOpenSSLStore.getState().getFile(name)
        if (!f) return undefined
        return f.content instanceof Uint8Array ? f.content : new TextEncoder().encode(f.content)
      },
      writeFile: (name, content) => {
        requireCurrent()
        const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content
        useOpenSSLStore.getState().addFile({
          name,
          type: 'text',
          content: bytes,
          size: bytes.length,
          timestamp: Date.now(),
        })
      },
    }
    if (!current()) return false
    setOutputIdx(i)
    setStepStates((prev) => prev.map((s, j) => (j === i ? { status: 'running' } : s)))
    try {
      const result = await step.run(ctx)
      if (!current()) return false
      const needsMeasurement =
        step.expect !== 'refusal' &&
        step.expect !== 'pending' &&
        lesson.measuredComparisons?.some((row) => row.aStep === i || row.bStep === i)
      const measured = !needsMeasurement || isMeasuredByteLength(result.byteLength)
      const met = step.expect !== 'refusal' && step.expect !== 'pending' && measured
      setStepStates((prev) =>
        prev.map((s, j) =>
          j === i
            ? {
                status: met ? 'ok' : 'failed',
                result: met ? result : undefined,
                detail: met
                  ? result.detail
                  : step.expect === 'refusal'
                    ? 'The expected refusal was not observed. This step remains incomplete.'
                    : !measured
                      ? 'The current output-file measurement is missing. This step remains incomplete.'
                      : 'The expected outcome was not established. This step remains incomplete.',
                log: logs,
              }
            : s
        )
      )
      return met
    } catch (error) {
      if (!current()) return false
      // These exact CLI boundaries were observed in the bundled OpenSSL 3.6.3.
      // A generic exit/error, another command, or a throw outside ctx.run is not evidence.
      const log = logs.length === 1 ? logs[0] : undefined
      const observed =
        step.expect === 'refusal' &&
        error === commandError &&
        !!log?.failed &&
        log.cmd === step.op &&
        ((lesson.id === 'honest-lms' &&
          step.op === 'genpkey -algorithm LMS -out learn-l5-lms.key' &&
          /Error initializing LMS context/.test(log.output) &&
          /inner_evp_generic_fetch:unsupported/.test(log.output) &&
          /Algorithm \(LMS : 0\)/.test(log.output)) ||
          (lesson.id === 'honest-lms' &&
            step.op === 'genpkey -algorithm HSS -out learn-l5-hss.key' &&
            /genpkey: Error generating HSS key/.test(log.output) &&
            /pkcs11:p11prov_hss_gen:The token was not present in its slot when the function was invoked/.test(
              log.output
            ) &&
            /hss Key generation failed/.test(log.output)) ||
          (lesson.id === 'symmetric-myth' &&
            step.op ===
              'enc -aes-256-gcm -in learn-l6-data.txt -out learn-l6-data-gcm.enc -pass pass:learnkit -pbkdf2' &&
            /(?:^|\n)enc: AEAD ciphers not supported(?:\n|$)/.test(log.output)))
      const status = observed ? 'refused-ok' : 'failed'
      logEvent('Playground', 'OpenSSL Learn Step', `${lesson.id}:${i}:${status}`)
      setStepStates((prev) =>
        prev.map((s, j) =>
          j === i
            ? {
                status,
                detail: observed
                  ? step.op === 'genpkey -algorithm HSS -out learn-l5-hss.key'
                    ? 'The observed provider/token setup limitation was reproduced; this does not establish that HSS is unsupported.'
                    : 'The expected command-specific boundary was observed; this is a sample check of this build only.'
                  : `Step incomplete: ${error instanceof Error ? error.message : String(error)}`,
                log: logs,
              }
            : s
        )
      )
      return observed
    }
  }

  const runSteps = async (indices: number[]) => {
    if (!isReady || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    const token = generation.current
    try {
      for (const i of indices) {
        if (!(await executeStep(i, token))) break
      }
    } finally {
      // Keep the local lock until the outstanding backend call actually settles.
      busyRef.current = false
      if (mounted.current) {
        setBusy(false)
        setPicked(null)
      }
    }
  }

  const runAll = () =>
    runSteps(
      lesson.steps.flatMap((_, i) =>
        stepStates.at(i)!.status === 'ok' || stepStates.at(i)!.status === 'refused-ok' ? [] : [i]
      )
    )

  const comparison = openSslRunComparison(
    lesson,
    stepStates.map((state) => state.result)
  )
  const isDone = (st: StepRunState) => st.status === 'ok' || st.status === 'refused-ok'
  const allDone = stepStates.every(isDone)
  const firstPending = stepStates.findIndex((st) => !isDone(st))
  const selectedIdx = picked ?? (firstPending === -1 ? 0 : firstPending)
  const shownIdx = outputIdx ?? null
  const shownState = shownIdx === null ? undefined : stepStates.at(shownIdx)

  return (
    <BlockFrame title="Lessons" aside="controls · run · output stay together">
      <FramePanels
        start={
          <FramePanel label="Lessons">
            <ChoiceRows
              label="Lessons"
              value={lesson.id}
              onChange={(id) => selectLesson(OPENSSL_LESSONS.findIndex((l) => l.id === id))}
              options={OPENSSL_LESSONS.map((l) => ({ value: l.id, label: `L${l.n} ${l.title}` }))}
            />
          </FramePanel>
        }
        main={
          <FramePanel label="Command" className="gap-3">
            {loadError ? (
              <p className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-[12px] text-destructive">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  The OpenSSL WASM engine failed to load, so steps can&apos;t run in this session.
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={retryLoad}
                    className="mt-1 h-auto inline-flex items-center gap-1 p-0 text-[12px] font-bold text-destructive underline underline-offset-2 hover:bg-transparent hover:no-underline"
                  >
                    <RotateCcw size={11} />
                    Retry
                  </Button>
                  , or reload the page.
                </span>
              </p>
            ) : (
              !isReady && (
                <p className="rounded-lg border border-status-warning/30 bg-status-warning/10 px-3 py-2 text-[12px] text-status-warning">
                  Waiting for the OpenSSL WASM engine to initialize — steps enable once it&apos;s
                  ready.
                </p>
              )
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                  {lesson.tag}
                </span>
                <Heading className="type-block-title text-heading">{lesson.title}</Heading>
              </div>
              <p className="mt-1.5 type-small text-muted-foreground">{lesson.blurb}</p>
              <StoryRow padding="none" className="mt-2 px-3 py-2 type-small text-foreground">
                {lesson.setup}
              </StoryRow>
            </div>

            <div className="flex items-center justify-between gap-2">
              <p className="type-eyebrow text-muted-foreground">Steps</p>
              <div className="flex items-center gap-2">
                {onEditConfig && (
                  <RoleButton emphasis="quiet" onClick={onEditConfig}>
                    Edit config
                  </RoleButton>
                )}
                <RoleButton onClick={runAll} disabled={allDone || !isReady || busy}>
                  Run all
                </RoleButton>
              </div>
            </div>
            <ol className="flex flex-col gap-2" aria-label="Steps">
              {lesson.steps.map((step, i) => (
                <StepRow
                  key={i}
                  step={step}
                  index={i}
                  state={stepStates.at(i)!}
                  selected={i === selectedIdx}
                  onSelect={() => {
                    setPicked(i)
                    if (stepStates.at(i)!.status !== 'pending') setOutputIdx(i)
                  }}
                  onRun={() => void runSteps([i])}
                  runDisabled={busy || !isReady || isDone(stepStates.at(i)!)}
                />
              ))}
            </ol>

            <OutputPane
              emptyLine={
                loadError
                  ? 'Retry loading the engine to run a command.'
                  : !isReady
                    ? 'Waiting for the OpenSSL engine.'
                    : 'Run the command to see its output here. Nothing runs until you press Run.'
              }
              minHeight={160}
            >
              {shownState?.log && shownState.log.length > 0
                ? shownState.log.map((e, i) => (
                    <div key={i} className={e.failed ? 'text-destructive' : undefined}>
                      <span className="select-none text-primary/70">$ </span>openssl {e.cmd}
                      {'\n'}
                      {e.output.trim() || '(no console output — succeeded silently)'}
                    </div>
                  ))
                : undefined}
            </OutputPane>

            {allDone && comparison && (
              <div className="overflow-x-auto rounded-xl border border-border bg-card p-4">
                <table
                  className="w-full text-[12px]"
                  aria-describedby={comparison.summary ? comparisonSummaryId : undefined}
                >
                  <caption className="mb-2 text-left text-[11px] font-bold uppercase tracking-wide text-foreground">
                    Compare
                  </caption>
                  <thead>
                    <tr className="text-left text-muted-foreground">
                      {(lesson.compareHeaders ?? ['Aspect', 'First option', 'Second option']).map(
                        (header) => (
                          <th key={header} scope="col" className="pb-1.5 pr-3 font-semibold">
                            {header}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.rows.map((row) => (
                      <tr key={row.label} className="border-t border-border">
                        <th
                          scope="row"
                          className="py-1.5 pr-3 text-left font-medium text-foreground"
                        >
                          {row.label}
                        </th>
                        <td
                          className={cn(
                            'py-1.5 pr-3',
                            row.same ? 'text-muted-foreground' : 'text-status-warning'
                          )}
                        >
                          {row.a}
                        </td>
                        <td
                          className={cn(
                            'py-1.5 pr-3',
                            row.same ? 'text-muted-foreground' : 'text-status-warning'
                          )}
                        >
                          {row.b}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {comparison.summary && (
                  <p id={comparisonSummaryId} className="mt-2 text-[12px] text-muted-foreground">
                    {comparison.summary}
                  </p>
                )}
              </div>
            )}

            {allDone && (
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-foreground">
                  Notes
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[12px] leading-relaxed text-muted-foreground">
                  {lesson.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
                <p className="mt-3 text-[12.5px] leading-relaxed text-foreground">
                  <span className="font-semibold">Why it matters · </span>
                  {lesson.whyItMatters}
                </p>
              </div>
            )}

            {allDone && (
              <QuizCard
                key={lesson.id}
                lessonId={lesson.id}
                questions={OPENSSL_QUIZZES[lesson.id]}
                namespace="openssl-learn"
                analyticsCategory="OpenSSL Learn Quiz"
              />
            )}

            {allDone && lesson.tryRef.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground">
                  Try it yourself in the Workbench:
                </span>
                {lesson.tryRef.map((cat) => (
                  <Button
                    key={cat}
                    size="sm"
                    variant="outline"
                    onClick={() => onTryInWorkbench(cat as OpenSSLCategory)}
                    className="h-6 gap-1 px-2 text-[10.5px]"
                  >
                    {cat} <ChevronRight size={11} />
                  </Button>
                ))}
              </div>
            )}

            {allDone && lesson.crossPlaygroundLink && (
              <Link
                to={lesson.crossPlaygroundLink.to}
                className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
              >
                {lesson.crossPlaygroundLink.label} <ExternalLink size={11} aria-hidden="true" />
              </Link>
            )}
          </FramePanel>
        }
        end={
          <FramePanel label="Side panel">
            <GlossaryRail
              variant="panel"
              extraSections={
                filesPanel ? (
                  <Expander title="Files">{filesPanel}</Expander>
                ) : (
                  <Expander title="Files">
                    <EmptyState thing="files" reason="not-recorded" />
                  </Expander>
                )
              }
            />
          </FramePanel>
        }
      />
    </BlockFrame>
  )
}
