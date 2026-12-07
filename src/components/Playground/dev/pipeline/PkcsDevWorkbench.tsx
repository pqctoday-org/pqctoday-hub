// SPDX-License-Identifier: AGPL-3.0-only
/**
 * PkcsDevWorkbench — the PKCS#11 Developer tab's shared Builder/Code
 * workbench (dev-tabs-pkcs11-kmip plan, WS-D + WS-F; renamed from
 * PkcsPipelineBuilder as part of the Standard/ACVP/Conformance Test Suite
 * switcher — see DeveloperTab.tsx's TestSuite type).
 *
 * Ported from pqctoday-sandbox's ui/src/pages/sandbox/PipelinePage.tsx —
 * same interaction model (drag primitives onto a canvas, bind each step's
 * inputs to earlier steps' outputs, run), same underlying pipeline*
 * modules (pipelinePrimitives/Codegen/Bindings/Templates/Run, copied
 * verbatim into ./pipeline/) — re-skinned onto the hub's own Tailwind + UI
 * primitives instead of the sandbox's separate inline-style CSS system,
 * and with the run seam swapped from `/api/run` to the local Pyodide
 * runtime (P1).
 *
 * D1 (editor ↔ builder sync): one-way with detach. The builder is the
 * source of truth; the Monaco panel always shows freshly generated code
 * UNLESS the learner edits it, at which point the pipeline detaches into
 * "custom script" mode (builder greys out) until they explicitly revert.
 *
 * 2026-09-02 (design handoff design_handoff_kmip_pkcs11_playground, D6): the
 * ACVP and Conformance suites now live in their own workbenches
 * (suites/AcvpSuiteWorkbench.tsx, suites/ConformanceSuiteWorkbench.tsx) on
 * the shared suites/SuiteShell.tsx chrome — same header/Builder/Code shape
 * as this component. This one stays the Standard (p11 sequence) suite.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { Play, Loader2, Download, Save, Upload, Trash2, X, Pencil } from 'lucide-react'
import { Button } from '../../../ui/button'
import { Card } from '../../../ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../../ui/tabs'
import { Expander } from '@/components/grammar'
import { useHsmContext, type EngineMode } from '../../hsm/HsmContext'
import { ensureDevSlot, ensureDevSlotSession, DEV_SLOT_LABEL } from './devSlot'
import { discoverHsmObjectsOnSession } from '../../keystore/discoverHsmObjects'
import { DevSandboxDiffNote } from './DevSandboxDiffNote'
import { installMonacoSelfHost } from '../monacoSelfHost'
import { PRIMITIVES, opsFor, defaultOpFor, type Op } from './pipelinePrimitives'
import {
  emitPipeline,
  tryParsePipelineFromEditedCode,
  DEFAULT_PIPELINE_INPUT,
  type ParamValue,
  type PipelineStep,
  type StepStatus,
} from './pipelineCodegen'
import { StepInspectPanel } from './StepInspectPanel'
import { optionsFor, validate, type Finding } from './pipelineBindings'
import { SIGNATURE_EXERCISE_TEMPLATE, TEMPLATES, TEMPLATE_NAMES } from './pipelineTemplates'
import {
  loadStore,
  saveStore,
  exportPipelineJson,
  importPipelineJson,
  pipelineProvenanceHeader,
  type PipelineStore,
} from './pipelineRun'
import { PALETTE_ENTRIES, type PaletteEntry, type PrimitiveFamily } from './pipelineCatalogMeta'
import { runPython, getInterruptMode } from '../../../../services/python/pyRuntime'
import {
  beginAttempt,
  completeAttempt,
  failAttempt,
  attemptBinding,
  type PkcsAttempt,
  type PkcsAttemptInputs,
} from './pkcsPipelineAttempt'
import { createP11Bridge } from '../../../../services/python/pyodide/p11Bridge'

// W1.3: name the real engine — this used to just say "softhsmv3 (browser)"
// regardless of which one actually ran the pipeline, which mattered once G9
// proved both lanes genuinely work. 'dual' runs the pipeline on the primary
// (C++) module — the Rust module in dual mode is HsmContext's cross-check
// lane, not the execution lane moduleRef points at.
const ENGINE_LABEL: Record<EngineMode, string> = {
  cpp: 'C++',
  rust: 'Rust',
  dual: 'C++ (dual parity)',
  software: 'software',
}

// G9/W4: static for the session (crossOriginIsolated doesn't change mid-load) —
// tells a learner whether a runaway script's 15s deadline can actually kill it
// (preemptive, via pyRuntime's SharedArrayBuffer watchdog) or only report
// failure around it while the script keeps running in the background.
const TIMEOUT_LABEL: Record<ReturnType<typeof getInterruptMode>, string> = {
  preemptive: 'preemptive kill (15s)',
  'best-effort': 'best-effort only (15s)',
}

const OP_LABEL: Record<Op, string> = {
  generate: 'gen key',
  import: 'import key',
  encrypt: 'encrypt',
  decrypt: 'decrypt',
  encapsulate: 'encap',
  decapsulate: 'decap',
  derive: 'derive',
  digest: 'hash',
  sign: 'sign',
  verify: 'verify',
  assert: 'assert',
}

const STATUS_STYLE: Record<StepStatus, { cls: string; label: string } | null> = {
  idle: null,
  running: { cls: 'text-status-info', label: '· running' },
  ok: { cls: 'text-status-success', label: '✓ ran' },
  error: { cls: 'text-status-error', label: '✗ failed' },
  skipped: { cls: 'text-muted-foreground', label: '— skipped' },
}

let seq = 0
const newId = () => `step-${++seq}-${Math.random().toString(36).slice(2, 7)}`

function instantiate(steps: PipelineStep[]): PipelineStep[] {
  const map = new Map<string, string>()
  for (const s of steps) map.set(s.id, newId())
  return steps.map((s) => ({
    ...s,
    id: map.get(s.id) as string,
    status: 'idle' as StepStatus,
    output: null,
    params: Object.fromEntries(
      Object.entries(s.params).map(([k, v]) => {
        if ((v.bind === 'ref' || v.bind === 'key') && map.has(v.step)) {
          return [k, { ...v, step: map.get(v.step) as string }]
        }
        return [k, v]
      })
    ),
  }))
}

const FAMILIES: PrimitiveFamily[] = ['Signature', 'KEM', 'Symmetric', 'Hash']
const STORE_KEY = 'pqctoday-hub-pkcs11-pipelines-v1'
const EXPORT_SCHEMA = 'pqctoday-hub-pkcs11-pipeline-v1'

export interface PkcsDevWorkbenchProps {
  openPython?: boolean
  startSignatureExercise?: boolean
}

export const PkcsDevWorkbench: React.FC<PkcsDevWorkbenchProps> = ({
  openPython = false,
  startSignatureExercise = false,
}) => {
  const showSignatureExercise = openPython && startSignatureExercise
  const initialTemplate = showSignatureExercise
    ? SIGNATURE_EXERCISE_TEMPLATE
    : 'Encrypt + sign (PQ)'

  const hsmCtx = useHsmContext()
  const { moduleRef, rawModuleRef, isReady, autoInit, engineMode } = hsmCtx

  // A session on the Developer slot, kept open for the UI's own use —
  // querying a key's real attributes when the Key inspector is clicked, and
  // scanning for the objects a run created, after the script's OWN session
  // (opened/closed inside the generated Python) is long gone. Generated keys
  // are token=True specifically so this session can still find them (see
  // pipelineCodegen.ts's emitGenerate).
  //
  // This component deliberately does NOT own that session's lifecycle, and in
  // particular has no unmount cleanup for it. It used to (close + a
  // `forgetSession` purge of every key registered on it), which became a real
  // user-facing defect once the key inventory moved to its own Inspect › Keys
  // tab: HsmPlayground unmounts this panel on a tab switch, so walking from
  // Build to Inspect deleted the keys the user had just generated. Ownership
  // now sits with the WASM module's own lifetime, in devSlot.ts — see the
  // "ONE kept-open Developer-slot session" comment there for the full scope
  // argument and for what the original cleanup was protecting against.

  // G7: called from a `useEffect` (not module top level — see
  // monacoSelfHost.ts's header for why that broke a real production build),
  // and <Editor> below is gated on `monacoReady` (see monacoSelfHost.ts's
  // header for why that gate — not just call timing — is what actually
  // closes the race against @monaco-editor/react's one-shot loader).
  const [monacoReady, setMonacoReady] = useState(false)
  useEffect(() => {
    let cancelled = false
    void installMonacoSelfHost().then(() => {
      if (!cancelled) setMonacoReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const [pipelineName, setPipelineName] = useState(initialTemplate)
  const [pipeline, setPipeline] = useState<PipelineStep[]>(() =>
    instantiate(TEMPLATES[initialTemplate])
  )
  const [pipelineInput, setPipelineInput] = useState(DEFAULT_PIPELINE_INPUT)
  const [store, setStore] = useState<PipelineStore>(() => loadStore(STORE_KEY))
  const [notice, setNotice] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [runError, setRunError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState<PkcsAttempt | null>(null)
  const [templateName, setTemplateName] = useState<string | null>(initialTemplate)
  const runningRef = useRef(false)
  const attemptModule = useRef<unknown>(null)
  const elapsedMs = attempt?.elapsedMs ?? null
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  // D1: detach state. `detached` holds the learner's hand-edited script;
  // while set, the builder's own regeneration is not shown or run.
  const [detached, setDetached] = useState<string | null>(null)

  // Change 1: which pane of the Builder/Code switch is showing.
  const [activeView, setActiveView] = useState<'builder' | 'code'>(openPython ? 'code' : 'builder')
  // Change 2: the Code tab's editor opens read-only whenever it's showing
  // generated (synced) code — this is what has to be explicitly clicked
  // through before Monaco's onChange can ever fire at all, independent of
  // `detached` (which only becomes true once real edited text diverges).
  const [editUnlocked, setEditUnlocked] = useState(openPython)
  // Change 3: last "Try to apply to Builder" outcome, shown inline near its
  // button until the next edit or another apply attempt replaces it.
  const [applyMsg, setApplyMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  // D6: the Developer tab's OWN token slot, labeled 'DevSequences' and kept
  // separate from whatever slot the rest of the HSM playground shares —
  // see devSlot.ts's header comment for why (generated scripts call
  // s.logout(), which is TOKEN-WIDE, so sharing a slot would let a pipeline
  // run log the other HSM tabs out from under them).
  const [devSlot, setDevSlot] = useState<number | null>(null)
  const [slotError, setSlotError] = useState<string | null>(null)

  const dragPrim = useRef<string | null>(null)
  const dragFrom = useRef<number | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const generatedPy = useMemo(
    () => emitPipeline(pipeline, { input: pipelineInput, slot: devSlot ?? undefined }),
    [pipeline, pipelineInput, devSlot]
  )
  const activeCode = detached ?? generatedPy
  const currentAttemptInputs: PkcsAttemptInputs = {
    name: pipelineName,
    code: activeCode,
    steps: pipeline,
    input: pipelineInput,
    slot: devSlot ?? -1,
    engine: engineMode,
    detached: detached !== null,
    templateName,
  }
  const currentBinding = useRef('')
  currentBinding.current = attemptBinding(currentAttemptInputs)
  const attemptIsCurrent = Boolean(
    attempt &&
    attemptBinding(attempt.inputs) === currentBinding.current &&
    attemptModule.current === moduleRef.current
  )
  const findings = useMemo(() => validate(pipeline), [pipeline])
  const blocking = useMemo(() => findings.filter((f) => f.severity === 'error'), [findings])

  const flash = (msg: string) => {
    setNotice(msg)
    window.setTimeout(() => setNotice(null), 2600)
  }

  useEffect(() => {
    if (!isReady) void autoInit()
  }, [isReady, autoInit])

  useEffect(() => {
    if (!isReady || devSlot !== null || !moduleRef.current) return
    try {
      setDevSlot(ensureDevSlot(moduleRef.current))
    } catch (e) {
      setSlotError((e as Error).message)
    }
  }, [isReady, devSlot, moduleRef])

  /* ── palette + canvas drag/drop (unchanged from the sandbox port) ── */
  const onPaletteDragStart = (e: React.DragEvent, primId: string) => {
    dragPrim.current = primId
    dragFrom.current = null
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('application/x-pqc-primitive', primId)
    e.dataTransfer.setData('text/plain', primId)
  }
  const onStepDragStart = (e: React.DragEvent, i: number) => {
    dragPrim.current = null
    dragFrom.current = i
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('application/x-pqc-step', String(i))
    e.dataTransfer.setData('text/plain', String(i))
  }
  const onDragOver = useCallback((e: React.DragEvent, i: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = dragFrom.current !== null ? 'move' : 'copy'
    setDragOverIndex(i)
  }, [])

  const dropAt = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDragOverIndex(null)
    const dtStep = e.dataTransfer.getData('application/x-pqc-step')
    const dtPrim = e.dataTransfer.getData('application/x-pqc-primitive')
    if (dragFrom.current === null && dtStep !== '') dragFrom.current = Number(dtStep)
    if (dragPrim.current === null && dtPrim !== '') dragPrim.current = dtPrim

    if (dragFrom.current !== null) {
      const from = dragFrom.current
      dragFrom.current = null
      if (from === index) return
      setPipeline((prev) => {
        const next = [...prev]
        const [moved] = next.splice(from, 1)
        next.splice(from < index ? index - 1 : index, 0, moved)
        return next
      })
      return
    }
    if (dragPrim.current) {
      const primId = dragPrim.current
      dragPrim.current = null
      const spec = PRIMITIVES[primId]
      if (!spec) return
      const op = defaultOpFor(primId)
      const step: PipelineStep = {
        id: newId(),
        primId,
        op,
        params: spec.ops[op]?.requires.keyLabel
          ? { keyLabel: { bind: 'literal', value: primId } }
          : {},
        status: 'idle',
        output: null,
      }
      setPipeline((prev) => {
        const next = [...prev]
        next.splice(index, 0, step)
        return next
      })
    }
  }, [])

  const deleteStep = (id: string) =>
    setPipeline((prev) =>
      prev
        .filter((s) => s.id !== id)
        .map((s) => ({
          ...s,
          params: Object.fromEntries(
            Object.entries(s.params).filter(
              ([, v]) => !((v.bind === 'ref' || v.bind === 'key') && v.step === id)
            )
          ),
        }))
    )

  const setOp = (id: string, op: Op) =>
    setPipeline((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, op, params: {}, status: 'idle' as StepStatus, output: null } : s
      )
    )

  const setParam = (id: string, name: string, value: ParamValue | undefined) =>
    setPipeline((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        const params = { ...s.params }
        if (value === undefined) delete params[name]
        else params[name] = value
        return { ...s, params }
      })
    )

  // Change 2: the one place that both clears a custom script AND re-locks the
  // editor back to read-only-synced — used by the explicit "discard" action and
  // by everything that hands the editor a freshly generated pipeline (template/
  // import/load/a successful "Try to apply"). Deliberately NOT used by the
  // Monaco onChange handler's own exact-match auto-resync below: that path
  // fires mid-typing, and forcing a re-lock there would be a jarring surprise
  // for a learner who is still actively editing.
  const resyncToGenerated = useCallback(() => {
    setDetached(null)
    setEditUnlocked(false)
    setApplyMsg(null)
  }, [])

  // Change 3: the honest "Try to apply to Builder" action. Reverse-parses the
  // edited script via the scoped, never-guess algorithm in pipelineCodegen.ts;
  // on success, resyncs and switches back to the Builder tab automatically, on
  // failure it leaves the learner exactly where they were with a specific reason.
  const handleTryApply = useCallback(() => {
    if (detached == null) return
    const result = tryParsePipelineFromEditedCode(detached, pipeline)
    if (result.ok) {
      setPipeline(result.steps)
      setDetached(null)
      setEditUnlocked(false)
      setActiveView('builder')
      setApplyMsg({
        kind: 'ok',
        text: `Recognized ${result.steps.length} step${result.steps.length === 1 ? '' : 's'} — synced back to the Builder.`,
      })
      window.setTimeout(() => setApplyMsg(null), 3200)
    } else {
      setApplyMsg({ kind: 'error', text: result.reason })
    }
  }, [detached, pipeline])

  const applyTemplate = (name: string) => {
    setTemplateName(name)
    setPipelineName(name === 'Empty' ? 'Custom pipeline' : name)
    setPipeline(instantiate(TEMPLATES[name] ?? []))
    setRunError(null)
    resyncToGenerated()
  }

  /* ── run — the P1-proven Pyodide seam replaces /api/run ── */
  const runAll = useCallback(async () => {
    if (runningRef.current) return
    if (detached === null && blocking.length) {
      flash(`${blocking.length} problem(s) to fix before running`)
      return
    }
    const runModule = moduleRef.current
    const runRawModule = rawModuleRef.current
    if (!runModule || devSlot === null) {
      setAttempt(null)
      setRunError('Your Developer token is still initializing — try again in a moment.')
      return
    }
    const inputs: PkcsAttemptInputs = {
      name: pipelineName,
      code: detached ?? emitPipeline(pipeline, { input: pipelineInput, slot: devSlot }),
      steps: pipeline,
      input: pipelineInput,
      slot: devSlot,
      engine: engineMode,
      detached: detached !== null,
      templateName,
    }
    const started = beginAttempt(inputs)
    attemptModule.current = runModule
    setAttempt(started)
    runningRef.current = true
    setRunning(true)
    setRunError(null)
    if (!inputs.detached)
      setPipeline((prev) => prev.map((step) => ({ ...step, status: 'running', output: null })))
    const t0 = performance.now()
    try {
      const result = await runPython(started.inputs.code, {
        p11_bridge: createP11Bridge(runModule),
      })
      const finished = completeAttempt(started.inputs, result, Math.round(performance.now() - t0))
      setAttempt(finished)
      if (
        currentBinding.current === attemptBinding(started.inputs) &&
        moduleRef.current === runModule
      ) {
        setRunError(finished.error)
        if (!inputs.detached && finished.parsed) {
          const outcome = finished.parsed
          setPipeline((prev) =>
            prev.map((step) => ({
              ...step,
              status: outcome.status[step.id] ?? 'skipped',
              output:
                outcome.detail[step.id] || outcome.text[step.id]
                  ? {
                      text: outcome.text[step.id] ?? '',
                      status: outcome.status[step.id] === 'error' ? 'error' : 'ok',
                      detail: outcome.detail[step.id],
                    }
                  : null,
            }))
          )
        }
      }
      // Preserve the existing Developer-slot session and discovery interface.
      // Never attach an old engine's objects to a newly selected engine.
      if (
        !inputs.detached &&
        runRawModule &&
        rawModuleRef.current === runRawModule &&
        moduleRef.current === runModule
      ) {
        try {
          const devSession = ensureDevSlotSession(runRawModule, inputs.slot)
          discoverHsmObjectsOnSession(runRawModule, devSession, hsmCtx)
        } catch {
          // Discovery is best-effort; it does not establish a crypto outcome.
        }
      }
    } catch (error) {
      const failed = failAttempt(started.inputs, error, Math.round(performance.now() - t0))
      setAttempt(failed)
      if (
        currentBinding.current === attemptBinding(started.inputs) &&
        moduleRef.current === runModule
      ) {
        setRunError(failed.error)
        if (!inputs.detached)
          setPipeline((prev) => prev.map((step) => ({ ...step, status: 'idle', output: null })))
      }
    } finally {
      runningRef.current = false
      setRunning(false)
    }
  }, [
    pipeline,
    pipelineName,
    pipelineInput,
    templateName,
    engineMode,
    blocking.length,
    detached,
    moduleRef,
    rawModuleRef,
    devSlot,
    hsmCtx,
  ])

  // Ctrl/Cmd+Enter must always run the CURRENT runAll. A native listener
  // re-attached in a passive effect stays on the previous render's closure
  // until React flushes that effect, and a native event does not trigger the
  // flush. The ref is updated in a layout effect, so it is current as soon as
  // the render commits (same fix as the KMIP builder).
  const runAllRef = useRef(runAll)
  useLayoutEffect(() => {
    runAllRef.current = runAll
  })
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        void runAllRef.current()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  /* ── export / save / load (D2) ── */
  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }
  const slug = pipelineName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'pipeline'
  const exportPy = () =>
    downloadFile(
      pipelineProvenanceHeader('PKCS#11 v3.2') + activeCode,
      `${slug}.py`,
      'text/x-python'
    )
  const exportJson = () =>
    downloadFile(
      exportPipelineJson(EXPORT_SCHEMA, pipelineName, { steps: pipeline, input: pipelineInput }),
      `${slug}.json`,
      'application/json'
    )
  const importJson = async (file: File) => {
    const text = await file.text()
    const parsed = importPipelineJson<PipelineStep>(EXPORT_SCHEMA, text)
    if (!parsed) {
      flash('Not a valid pipeline export file')
      return
    }
    setTemplateName(null)
    setPipelineName(parsed.name)
    setPipeline(instantiate(parsed.pipeline.steps))
    setPipelineInput(parsed.pipeline.input)
    resyncToGenerated()
    setRunError(null)
    flash(`Imported "${parsed.name}"`)
  }

  const savePipeline = () => {
    const next = { ...store, [pipelineName]: { steps: pipeline, input: pipelineInput } }
    if (saveStore(STORE_KEY, next)) {
      setStore(next)
      flash(`Saved "${pipelineName}"`)
    } else flash('Could not save — browser storage is full')
  }
  const loadPipeline = (name: string) => {
    const saved = store[name]
    if (!saved) return
    setTemplateName(null)
    setPipelineName(name)
    setPipeline(saved.steps)
    setPipelineInput(saved.input)
    resyncToGenerated()
    setRunError(null)
  }
  const deleteSaved = (name: string) => {
    const next = { ...store }
    delete next[name]
    if (saveStore(STORE_KEY, next)) setStore(next)
  }

  const palette: Record<PrimitiveFamily, PaletteEntry[]> = {
    Signature: PALETTE_ENTRIES.filter((p) => p.family === 'Signature'),
    KEM: PALETTE_ENTRIES.filter((p) => p.family === 'KEM'),
    Symmetric: PALETTE_ENTRIES.filter((p) => p.family === 'Symmetric'),
    Hash: PALETTE_ENTRIES.filter((p) => p.family === 'Hash'),
    // Not rendered — FAMILIES (below) only lists the 4 real crypto families,
    // so 'Utility' entries (ACVP assert-equals) never appear in this manual
    // "drag onto canvas" palette, only via the "Start from" templates.
    Utility: PALETTE_ENTRIES.filter((p) => p.family === 'Utility'),
  }
  const inputBytes = new TextEncoder().encode(pipelineInput).length
  const lastStep = pipeline[pipeline.length - 1]
  const lastSpec = lastStep ? PRIMITIVES[lastStep.primId] : undefined

  const readOnly = detached === null && !editUnlocked
  // @monaco-editor/react (v4.7.0) only suppresses its onChange callback around
  // the CONTROLLED-value-update path it takes while the editor is EDITABLE
  // (`executeEdits`, guarded by an internal ref); while `readOnly` it instead
  // calls `editor.setValue()` UNGUARDED. Combined with effect-ordering (the
  // library's own value-sync effect fires before its onChange-resubscribe
  // effect on the same render), a programmatic value change made WHILE
  // read-only — importing a file, "Discard edits, resync", a successful "Try
  // to apply" — can invoke a stale `onChange` closure from the PREVIOUS
  // render, comparing the new code against an old `generatedPy` and wrongly
  // flipping into detached/custom-script state despite zero real keystrokes.
  // A ref assigned synchronously during render (not via useEffect, which
  // would itself run too late relative to the child Editor's effects) is
  // always current regardless of which render's onChange closure Monaco
  // happens to invoke, so gating on it — never trusting a change reported
  // while genuinely read-only, since Monaco itself blocks real typing then —
  // closes this race at its root instead of chasing each transition by hand.
  const readOnlyRef = useRef(readOnly)
  readOnlyRef.current = readOnly

  return (
    <Tabs
      value={activeView}
      onValueChange={(v) => setActiveView(v as 'builder' | 'code')}
      className={`flex flex-col min-h-[70vh] border rounded-lg overflow-hidden bg-background text-sm ${activeView === 'builder' ? 'lg:h-[70vh]' : ''}`}
    >
      <div className="p-4 border-b flex justify-between items-center gap-4 flex-wrap">
        <div className="min-w-0 flex-1">
          <input
            value={pipelineName}
            onChange={(e) => setPipelineName(e.target.value)}
            aria-label="Pipeline name"
            className="text-lg font-semibold bg-transparent border border-transparent focus:border-input rounded px-1.5 py-0.5 w-full max-w-md outline-none"
          />
        </div>
        <div className="flex w-full min-w-0 max-w-full items-center gap-2 flex-wrap sm:w-auto sm:shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            aria-label="Import pipeline JSON"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importJson(f)
              e.target.value = ''
            }}
          />
          <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5 mr-1" /> Import
          </Button>
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download className="h-3.5 w-3.5 mr-1" /> Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={exportPy}>
            <Download className="h-3.5 w-3.5 mr-1" /> Export .py
          </Button>
          <Button variant="outline" size="sm" onClick={savePipeline}>
            <Save className="h-3.5 w-3.5 mr-1" /> Save
          </Button>
          <Button
            data-tour="pkcs-dev-run"
            size="sm"
            disabled={running}
            onClick={() => {
              void runAll()
            }}
            title={
              detached === null && blocking.length
                ? `${blocking.length} problem(s) to fix first`
                : 'Run (⌘/Ctrl+Enter)'
            }
          >
            {running ? (
              <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 mr-1" />
            )}
            {running ? 'Running…' : 'Run'}
          </Button>
          <SyncStatusChip detached={detached !== null} />
          {/* data-tour scopes a guided-lesson `clickByText` to THIS tablist,
              distinct from HsmPlayground.tsx's own top-level `role="tab"` bar. */}
          <TabsList data-tour="pkcs-dev-view-tabs">
            <TabsTrigger value="builder">
              Builder · {pipeline.length} step{pipeline.length === 1 ? '' : 's'}
            </TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
        </div>
      </div>

      {/* Save/Import/Export feedback and Run/slot errors: rendered here,
          outside either TabsContent, so they're visible from both the
          Builder and Code tabs — same fix as Change 1 intended for the
          buttons that produce them (see that comment below). Previously
          lived inside the Code tab only, so a Builder-tab user (the default
          view) never saw a save confirmation or a run failure unless they
          happened to switch tabs. */}
      {notice && (
        <div className="px-4 py-2 text-xs font-mono text-status-info border-b">{notice}</div>
      )}
      {runError && (!attempt || attemptIsCurrent) && (
        <div className="px-4 py-2.5 text-xs font-mono text-status-error bg-status-error/5 border-b border-destructive/25">
          ✗ {runError}
        </div>
      )}
      {slotError && (
        <div className="px-4 py-2.5 text-xs font-mono text-status-error bg-status-error/5 border-b border-destructive/25">
          ✗ Could not set up your Developer token: {slotError}
        </div>
      )}

      {attempt && (
        <section
          aria-label="Recorded sample attempt"
          className="border-b p-4 text-xs space-y-2 break-words"
        >
          <p
            className={attempt.state === 'passed' ? 'text-status-success' : 'text-muted-foreground'}
          >
            {attempt.state === 'passed'
              ? 'Required sample steps completed.'
              : attempt.state === 'script-finished'
                ? 'Custom script finished without a reported runtime error; generated-step outcomes were not checked.'
                : attempt.state === 'running'
                  ? 'Sample attempt running.'
                  : attempt.state === 'incomplete'
                    ? 'Sample attempt incomplete.'
                    : 'Sample attempt failed.'}
          </p>
          <p>
            Attempt: {attempt.inputs.name} · {attempt.inputs.engine} · slot {attempt.inputs.slot} ·{' '}
            {attempt.inputs.detached
              ? 'custom script'
              : `${attempt.inputs.steps.length} generated steps`}
          </p>
          {!attemptIsCurrent && (
            <p className="text-status-warning">
              Inputs changed—run again. This retained attempt belongs to its original code, inputs
              and engine.
            </p>
          )}
          {attempt.error && (
            <p className="text-status-error whitespace-pre-wrap break-all">{attempt.error}</p>
          )}
          {attempt.state === 'passed' && attempt.explanation && (
            <p>
              <strong>What this sample demonstrated: </strong>
              {attempt.explanation}
            </p>
          )}
          {attempt.elapsedMs !== null && (
            <p>Original attempt ran in {(attempt.elapsedMs / 1000).toFixed(2)}s.</p>
          )}
          {attempt.inputs.detached && attemptIsCurrent && (attempt.stdout || attempt.stderr) && (
            <div className="space-y-1">
              <p className="font-semibold">Python output</p>
              <pre
                className="max-h-40 overflow-auto whitespace-pre-wrap break-all"
                aria-live="polite"
              >
                {[attempt.stdout, attempt.stderr].filter(Boolean).join('\n')}
              </pre>
            </div>
          )}
          <Expander
            compact
            title={
              attempt.inputs.detached && attemptIsCurrent
                ? 'Original inputs and submitted code'
                : 'Original inputs, submitted code and output'
            }
          >
            <p>
              Template origin: {attempt.inputs.templateName ?? 'not established'}; template
              explanations require unchanged generated steps.
            </p>
            <pre className="whitespace-pre-wrap break-all">{attempt.inputs.input}</pre>
            <pre className="whitespace-pre-wrap break-all">{attempt.inputs.code}</pre>
            {(!attempt.inputs.detached || !attemptIsCurrent) && (
              <pre className="whitespace-pre-wrap break-all">
                {[attempt.stdout, attempt.stderr].filter(Boolean).join('\n')}
              </pre>
            )}
          </Expander>
        </section>
      )}

      {/* ── BUILDER TAB: palette | canvas | run panel — unchanged from before Change 1 ── */}
      <TabsContent value="builder" className="mt-0 flex-1 min-h-0">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_320px] gap-0 h-full overflow-auto">
          {/* LEFT PALETTE */}
          <aside
            className="border-r p-3 overflow-auto flex flex-col gap-4"
            data-tour="pkcs-dev-palette"
          >
            <div>
              <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">
                Palette
              </div>
              <div className="text-xs text-muted-foreground">Drag primitives onto the canvas →</div>
            </div>
            {FAMILIES.map((fam) => (
              <div key={fam}>
                <div className="flex items-center justify-between px-1 pb-1.5">
                  <span className="text-[10.5px] font-semibold uppercase text-muted-foreground">
                    {fam}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {palette[fam].length}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  {palette[fam].map((p) => (
                    <PaletteRow key={p.id} p={p} onDragStart={(e) => onPaletteDragStart(e, p.id)} />
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-auto pt-3 border-t" data-tour="pkcs-dev-templates">
              <div className="text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                Start from
              </div>
              <div className="flex flex-col gap-1">
                {TEMPLATE_NAMES.map((t) => (
                  <Button
                    key={t}
                    variant="outline"
                    size="sm"
                    onClick={() => applyTemplate(t)}
                    className="justify-start font-normal"
                  >
                    {t}
                  </Button>
                ))}
              </div>
              {Object.keys(store).length > 0 && (
                <>
                  <div className="text-xs font-semibold uppercase text-muted-foreground mt-3 mb-1.5">
                    Saved
                  </div>
                  <div className="flex flex-col gap-1">
                    {Object.keys(store).map((name) => (
                      <div key={name} className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => loadPipeline(name)}
                          className="flex-1 min-w-0 truncate justify-start font-normal"
                        >
                          {name}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteSaved(name)}
                          className="px-1.5 text-status-error hover:opacity-80"
                          aria-label={`Delete saved pipeline ${name}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </aside>

          {/* CENTER */}
          <section aria-label="Pipeline canvas" className="flex flex-col overflow-auto">
            <DevSandboxDiffNote
              points={[
                `Module() resolves to the ${ENGINE_LABEL[engineMode]} build of softhsmv3, compiled to WebAssembly and running in this browser tab — not the real libsofthsmv3.so shared library the dev sandbox loads. Switch the Engine selector on this playground's other tabs to run your sequence on either build; the Engine row on the right names which one actually ran it.`,
                `Your own token is used, on a dedicated slot labeled "${DEV_SLOT_LABEL}" — the rest of the HSM playground shares a different one, so scripts here never disturb it (and vice versa).`,
                'One accommodation: CKA_PARAMETER_SET values from real sandbox samples arrive 8-byte-packed (native Linux convention); the shim narrows them to the 4 B this WASM build needs, for that one attribute only.',
                "finalize() is a deliberate no-op here (a real C_Finalize would tear down every other open Developer-tab session) — the real package's finalize() does call it.",
              ]}
            />

            <div
              className={`p-6 flex-1 overflow-auto ${detached !== null ? 'opacity-40 pointer-events-none' : ''}`}
              data-tour="pkcs-dev-canvas"
            >
              <div className="max-w-3xl mx-auto flex flex-col items-center">
                <div className="px-4 py-3 bg-muted/40 border border-dashed rounded text-center min-w-[340px]">
                  <div className="text-xs font-semibold uppercase text-muted-foreground">
                    Pipeline input
                  </div>
                  <input
                    value={pipelineInput}
                    onChange={(e) => setPipelineInput(e.target.value)}
                    aria-label="Pipeline input bytes"
                    className="mt-1.5 w-full font-mono text-xs bg-background border rounded px-2 py-1 outline-none"
                  />
                  <div className="font-mono text-[10.5px] text-muted-foreground mt-1">
                    pipeline_input · {inputBytes} B
                  </div>
                </div>

                <FlowArrow label="bytes" />

                {pipeline.length === 0 && (
                  <DropZone
                    active={dragOverIndex === 0}
                    label="Drop a primitive here"
                    onDragOver={(e) => onDragOver(e, 0)}
                    onDrop={(e) => dropAt(e, 0)}
                  />
                )}

                {pipeline.map((step, i) => (
                  <React.Fragment key={step.id}>
                    <div
                      className="w-full flex flex-col items-center"
                      onDragOver={(e) => onDragOver(e, i)}
                      onDrop={(e) => dropAt(e, i)}
                    >
                      {dragOverIndex === i && <InsertBar />}
                      <StepCard
                        step={attemptIsCurrent ? step : { ...step, status: 'idle', output: null }}
                        index={i}
                        steps={pipeline}
                        findings={findings.filter((f) => f.stepIndex === i)}
                        onDelete={() => deleteStep(step.id)}
                        onDragStart={(e) => onStepDragStart(e, i)}
                        onOpChange={(op) => setOp(step.id, op)}
                        onParam={(name, v) => setParam(step.id, name, v)}
                      />
                    </div>
                    {i < pipeline.length - 1 && <FlowArrow label={bindingLabel(pipeline, i + 1)} />}
                  </React.Fragment>
                ))}

                {pipeline.length > 0 && (
                  <div
                    className="w-full flex flex-col items-center"
                    onDragOver={(e) => onDragOver(e, pipeline.length)}
                    onDrop={(e) => dropAt(e, pipeline.length)}
                  >
                    {dragOverIndex === pipeline.length && <InsertBar />}
                    <DropZone
                      active={dragOverIndex === pipeline.length}
                      label="Drop here to append"
                      subtle
                    />
                  </div>
                )}

                <FlowArrow />
                <div
                  className="px-4 py-3 bg-status-success/5 border border-dashed border-success/40 rounded text-center min-w-[280px]"
                  data-tour="pkcs-dev-output"
                >
                  <div className="text-xs font-semibold uppercase text-status-success">
                    Planned output
                  </div>
                  <div className="font-mono text-xs mt-1">
                    {pipeline.length
                      ? `${lastSpec?.label ?? lastStep?.primId} · ${lastStep?.op}`
                      : 'empty pipeline'}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground mt-0.5">
                    {pipeline.length} step{pipeline.length === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT RAIL — run panel: summary + validation only, the editor lives in Code now */}
          <aside className="border-l p-4 flex flex-col gap-3 overflow-auto">
            <Card className="p-3.5">
              <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                Pipeline summary
              </div>
              <div className="flex flex-col gap-1.5 text-xs">
                <SummaryRow k="Steps" v={String(pipeline.length)} />
                <SummaryRow
                  k="PQ ops"
                  v={String(
                    pipeline.filter(
                      (s) => PALETTE_ENTRIES.find((p) => p.id === s.primId)?.pq === true
                    ).length
                  )}
                  c="text-accent"
                />
                <SummaryRow
                  k="Classical ops"
                  v={String(
                    pipeline.filter(
                      (s) => PALETTE_ENTRIES.find((p) => p.id === s.primId)?.pq === false
                    ).length
                  )}
                  c="text-status-warning"
                />
                <SummaryRow k="Language" v="Python · p11 v3.2" />
                <SummaryRow
                  k="Last run"
                  v={elapsedMs != null ? `${(elapsedMs / 1000).toFixed(2)}s` : 'not run yet'}
                />
                <SummaryRow
                  k="Engine"
                  v={
                    isReady ? `softhsmv3 · ${ENGINE_LABEL[engineMode]} (browser)` : 'initializing…'
                  }
                />
                <SummaryRow k="Timeout" v={TIMEOUT_LABEL[getInterruptMode()]} />
                <SummaryRow
                  k="Token slot"
                  v={
                    devSlot !== null
                      ? `${DEV_SLOT_LABEL} · slot ${devSlot}`
                      : slotError
                        ? 'unavailable'
                        : 'initializing…'
                  }
                />
              </div>
            </Card>

            <Card className="p-3.5">
              <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">
                Validation
              </div>
              <div className="flex flex-col gap-1.5 text-xs">
                {detached === null && findings.length === 0 && (
                  <ValRow ok text="Every step input is bound" />
                )}
                {detached === null &&
                  findings.map((f, i) => <ValRow key={i} ok={false} text={f.text} />)}
                {detached !== null && (
                  <ValRow ok text="Custom script — builder validation skipped" />
                )}
              </div>
            </Card>
          </aside>
        </div>
      </TabsContent>

      {/* ── CODE TAB: the editor at full width/height. Import/Export/Save/Run and
          the sync-status chip live in the persistent header above (visible from
          both tabs) since Change 1 — see the file-scope note there. ── */}
      <TabsContent value="code" className="mt-0 flex-1 min-h-0 flex flex-col">
        {showSignatureExercise && templateName === SIGNATURE_EXERCISE_TEMPLATE && (
          <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3 text-sm">
            <p className="font-semibold">Check which bytes a signature covers</p>
            <p>
              Run the original Python and check that verification passes. In the editor, find the
              <code className="mx-1">s.verify</code> call and change only its second argument from
              <code className="mx-1">pipeline_input</code> to
              <code className="mx-1">b'changed message'</code>. Run again and check that the
              verification fails. Restore the original argument and rerun.
            </p>
            <p>
              The browser runs PKCS#11 through the Hub’s Python adapter and its software token. Read
              the output to see which operation accepted or rejected the message.
            </p>
          </div>
        )}

        {/* Change 2: explicit "edit as custom script" gate — shown only while the
            editor is read-only-and-synced. */}
        {readOnly && (
          <div className="px-4 py-2 text-xs border-b flex items-center justify-between gap-3 flex-wrap">
            <span className="text-muted-foreground">
              Read-only — this is the code generated from the Builder.
            </span>
            <Button variant="outline" size="sm" onClick={() => setEditUnlocked(true)}>
              <Pencil className="h-3.5 w-3.5 mr-1" /> Edit as custom script
            </Button>
          </div>
        )}

        {/* Change 2 (banner) + Change 3 (the "Try to apply" action) */}
        {detached !== null && (
          <div className="px-4 py-2.5 text-xs bg-status-warning/5 border-b border-warning/25 flex flex-col gap-2">
            <span className="text-status-warning">
              ⚠ Custom script — edits won't appear in the Builder until resolved.
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={resyncToGenerated}>
                Discard edits, resync
              </Button>
              <Button variant="outline" size="sm" onClick={handleTryApply}>
                Try to apply to Builder
              </Button>
            </div>
            {applyMsg && (
              <div
                className={`font-mono text-[11px] ${applyMsg.kind === 'ok' ? 'text-status-success' : 'text-status-error'}`}
              >
                {applyMsg.kind === 'ok' ? '✓ ' : '✗ '}
                {applyMsg.text}
              </div>
            )}
          </div>
        )}

        <div className="relative min-h-80 flex-1">
          <div className="absolute inset-4 border rounded overflow-hidden">
            {monacoReady ? (
              <Editor
                height="100%"
                language="python"
                value={activeCode}
                theme="vs-dark"
                onChange={(val) => {
                  // Never trust a change reported while read-only — see
                  // readOnlyRef's comment above for why this must be a ref,
                  // not the `readOnly` closed-over variable.
                  if (readOnlyRef.current) return
                  setApplyMsg(null)
                  if (val !== generatedPy) setDetached(val ?? '')
                  else setDetached(null)
                }}
                options={{
                  fontSize: 12,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  readOnly,
                }}
              />
            ) : (
              <div className="h-full grid place-items-center text-xs text-muted-foreground font-mono">
                Loading editor…
              </div>
            )}
          </div>
        </div>
        <div className="p-3 border-t" data-tour="pkcs-dev-export">
          <Button variant="outline" size="sm" className="w-full" onClick={exportPy}>
            <Download className="h-3.5 w-3.5 mr-1" /> Download as .py
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  )
}

/* ─── helpers ─── */

/** Change 2: a small always-visible chip naming whether the Code tab is showing
 *  generated (synced) code or a hand-edited custom script — placed next to the
 *  Builder/Code switch so the state is visible from the Builder tab too, not just
 *  from inside the Code tab's own larger banner. */
const SyncStatusChip: React.FC<{ detached: boolean }> = ({ detached }) =>
  detached ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-warning/30 bg-status-warning/5 px-2 py-0.5 font-mono text-[10.5px] text-status-warning">
      ● custom script
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
      ✓ synced
    </span>
  )

function bindingLabel(steps: PipelineStep[], nextIndex: number): string {
  const prev = steps[nextIndex - 1]
  const next = steps[nextIndex]
  if (!prev || !next) return 'data'
  const uses = Object.values(next.params).some(
    (v) => (v.bind === 'ref' || v.bind === 'key') && v.step === prev.id
  )
  return uses ? `↓ from step ${nextIndex}` : 'independent'
}

const InsertBar: React.FC = () => (
  <div className="w-full max-w-xl h-1 bg-status-info rounded-full mb-1" />
)

const DropZone: React.FC<{
  active?: boolean
  label: string
  subtle?: boolean
  onDragOver?: React.DragEventHandler
  onDrop?: React.DragEventHandler
}> = ({ active, label, subtle, onDragOver, onDrop }) => (
  <div
    onDragOver={onDragOver}
    onDrop={onDrop}
    className={`w-full max-w-xl text-center rounded border border-dashed font-mono text-xs text-muted-foreground ${subtle ? 'py-2.5 mt-2' : 'py-6'} ${active ? 'border-info bg-status-info/5' : 'border-input'}`}
  >
    {label}
  </div>
)

const PaletteRow: React.FC<{ p: PaletteEntry; onDragStart: React.DragEventHandler }> = ({
  p,
  onDragStart,
}) => {
  const isPq = p.pq === true
  const dotColor = isPq ? 'bg-accent' : p.pq === false ? 'bg-status-warning' : 'bg-muted-foreground'
  const ops = opsFor(p.id)
  return (
    <div
      draggable
      onDragStart={onDragStart}
      title={ops.length ? `Supports: ${ops.join(', ')}` : 'Not available in the pipeline builder'}
      className="flex items-center gap-2 px-2.5 py-1.5 border rounded bg-card cursor-grab"
    >
      <span className="text-muted-foreground text-[11px]">⋮⋮</span>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span className="font-mono text-xs">{p.name}</span>
      <span className="font-mono text-[9.5px] text-muted-foreground ml-auto">{p.hex}</span>
    </div>
  )
}

interface StepCardProps {
  step: PipelineStep
  index: number
  steps: PipelineStep[]
  findings: Finding[]
  onDelete: () => void
  onDragStart: React.DragEventHandler
  onOpChange: (op: Op) => void
  onParam: (name: string, v: ParamValue | undefined) => void
}

const StepCard: React.FC<StepCardProps> = ({
  step,
  index,
  steps,
  findings,
  onDelete,
  onDragStart,
  onOpChange,
  onParam,
}) => {
  const [inspectOpen, setInspectOpen] = useState(false)
  const spec = PRIMITIVES[step.primId]
  const meta = PALETTE_ENTRIES.find((x) => x.id === step.primId)
  const isPq = meta?.pq === true
  const required = Object.entries(spec?.ops[step.op]?.requires ?? {})
  const statusStyle = STATUS_STYLE[step.status ?? 'idle']
  const borderColor = findings.length
    ? 'border-destructive/45'
    : isPq
      ? 'border-accent/30'
      : meta?.pq === false
        ? 'border-warning/30'
        : 'border-border'

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`w-full max-w-xl overflow-hidden rounded-lg border bg-card ${borderColor}`}
      data-tour={step.op === 'sign' ? 'pkcs-dev-step-sign' : undefined}
    >
      <div
        className={`h-0.5 ${isPq ? 'bg-accent' : meta?.pq === false ? 'bg-status-warning' : 'bg-status-info'}`}
      />
      <div className="p-3.5 flex items-start gap-3">
        <div className="w-6.5 h-6.5 rounded bg-muted grid place-items-center text-xs font-semibold font-mono flex-shrink-0 cursor-grab">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <span className="font-mono text-[13px] font-semibold">
              {spec?.label ?? step.primId}
            </span>
            {/* eslint-disable-next-line no-restricted-syntax -- FilterDropdown is a
                page-level filter control (portal-rendered menu); this is a dense,
                repeating inline chip inside a step card where a native select's
                compact footprint and inline caret are the point. */}
            <select
              value={step.op}
              onChange={(e) => onOpChange(e.target.value as Op)}
              aria-label={`Operation for step ${index + 1}`}
              className="px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wide bg-muted border cursor-pointer"
            >
              {opsFor(step.primId).map((op) => (
                <option key={op} value={op}>
                  {OP_LABEL[op] ?? op}
                </option>
              ))}
            </select>
            {isPq && (
              <span className="px-1.5 py-0.5 rounded text-[9.5px] bg-accent/15 text-accent font-mono">
                PQ
              </span>
            )}
            {spec?.stateful && (
              <>
                <span className="px-1.5 py-0.5 rounded text-[9.5px] text-status-warning border border-warning/30 font-mono">
                  stateful · {spec.maxSignatures} sigs
                </span>
                <Expander compact title="What this means">
                  Stateful: every signature consumes one of a finite set of one-time keys
                </Expander>
              </>
            )}
            {statusStyle && (
              <span className={`ml-auto text-[9.5px] font-mono ${statusStyle.cls}`}>
                {statusStyle.label}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            {required.length === 0 && (
              <span className="font-mono text-xs text-muted-foreground">no inputs</span>
            )}
            {required.map(([name, kind]) => {
              if (!kind) return null
              if (kind === 'label') {
                const v = step.params[name]
                return (
                  <ParamRow key={name} name={name}>
                    <input
                      className="flex-1 min-w-0 bg-background border rounded px-1.5 py-0.5 text-xs font-mono"
                      aria-label={`${name} for step ${index + 1}`}
                      value={v?.bind === 'literal' ? v.value : ''}
                      placeholder="key label"
                      onChange={(e) => onParam(name, { bind: 'literal', value: e.target.value })}
                    />
                  </ParamRow>
                )
              }
              const opts = optionsFor(kind, steps, index)
              const current = step.params[name]
              const currentKey = current ? JSON.stringify(current) : ''
              // A hex-literal binding (an ACVP known-answer test's own fixed vector
              // material — ParamValue's 'hex' variant) never comes from an earlier
              // step, so optionsFor never lists it. Without this branch, a correctly
              // wired ACVP step (pipelineCodegen.ts handles 'hex' directly and runs
              // it fine) rendered here as an unbound "— nothing compatible earlier —"
              // error, indistinguishable from an actually-missing binding.
              const hexLabel =
                current?.bind === 'hex' ? `fixed vector · ${current.value.length / 2} B hex` : null
              const known =
                hexLabel !== null || opts.some((o) => JSON.stringify(o.value) === currentKey)
              const select = (
                // eslint-disable-next-line no-restricted-syntax -- FilterDropdown's onSelect(id: string) can't carry this option's value, a full ParamValue object (a step reference/key-part pair, not a simple string id) — the option's real identity IS that object, encoded here as its JSON string only so the native select can compare it.
                <select
                  className={`flex-1 min-w-0 bg-background border rounded px-1.5 py-0.5 text-xs font-mono ${known ? '' : 'text-status-error'}`}
                  aria-label={`${name} for step ${index + 1}`}
                  value={known ? currentKey : ''}
                  onChange={(e) =>
                    onParam(
                      name,
                      e.target.value ? (JSON.parse(e.target.value) as ParamValue) : undefined
                    )
                  }
                >
                  <option value="">
                    {opts.length ? '— choose a source —' : '— nothing compatible earlier —'}
                  </option>
                  {hexLabel !== null && <option value={currentKey}>{hexLabel}</option>}
                  {opts.map((o) => (
                    <option key={o.label} value={JSON.stringify(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
              )

              // 'bytes' params (sign/verify/digest/encrypt's message data) can
              // also take a literal value typed right on the step, not just a
              // reference to the pipeline-wide input or an earlier step's
              // output — e.g. signing a different message per step.
              if (kind === 'bytes') {
                const mode: 'ref' | 'text' | 'hex' =
                  current?.bind === 'hex' ? 'hex' : current?.bind === 'bytes' ? 'text' : 'ref'
                return (
                  <ParamRow key={name} name={name}>
                    <div className="flex flex-1 min-w-0 gap-1.5">
                      <div className="flex rounded border border-border/60 overflow-hidden shrink-0">
                        {(['ref', 'text', 'hex'] as const).map((m) => (
                          <Button
                            key={m}
                            type="button"
                            variant="ghost"
                            size="sm"
                            className={`h-auto rounded-none px-1.5 py-0.5 text-[9.5px] ${mode === m ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}
                            onClick={() =>
                              onParam(
                                name,
                                m === 'ref'
                                  ? undefined
                                  : { bind: m === 'hex' ? 'hex' : 'bytes', value: '' }
                              )
                            }
                          >
                            {m}
                          </Button>
                        ))}
                      </div>
                      {mode === 'ref' ? (
                        select
                      ) : (
                        <input
                          className="flex-1 min-w-0 bg-background border rounded px-1.5 py-0.5 text-xs font-mono"
                          aria-label={`${name} for step ${index + 1}`}
                          value={
                            current?.bind === 'bytes' || current?.bind === 'hex'
                              ? current.value
                              : ''
                          }
                          placeholder={mode === 'hex' ? 'hex bytes' : 'literal text'}
                          onChange={(e) =>
                            onParam(name, {
                              bind: mode === 'hex' ? 'hex' : 'bytes',
                              value: e.target.value,
                            })
                          }
                        />
                      )}
                    </div>
                  </ParamRow>
                )
              }

              return (
                <ParamRow key={name} name={name}>
                  {select}
                </ParamRow>
              )
            })}
          </div>
          {findings.map((f, i) => (
            <div key={i} className="font-mono text-[10.5px] text-status-error mt-1.5">
              ✗ {f.text}
            </div>
          ))}
          {step.output && (
            <>
              <pre
                className="mt-2.5 p-2 bg-muted rounded text-[10.5px] font-mono whitespace-pre-wrap max-h-40 overflow-auto"
                style={{ color: step.output.status === 'error' ? undefined : undefined }}
              >
                <span className={step.output.status === 'error' ? 'text-status-error' : ''}>
                  {step.output.text}
                </span>
              </pre>
              {step.output.detail && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-1 h-auto p-0 text-[10.5px] text-muted-foreground hover:text-foreground hover:underline hover:bg-transparent"
                  onClick={() => setInspectOpen(!inspectOpen)}
                >
                  {inspectOpen ? '▼ Hide inspect' : '▶ Inspect'}
                </Button>
              )}
              {inspectOpen && step.output.detail && (
                <StepInspectPanel detail={step.output.detail} />
              )}
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-status-error hover:opacity-80 flex-shrink-0 h-auto w-auto p-1"
          onClick={onDelete}
          aria-label={`Remove step ${index + 1}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

const ParamRow: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => (
  <div className="flex items-center gap-2">
    <span className="font-mono text-[10.5px] text-muted-foreground w-[78px] flex-shrink-0 text-right">
      {name}
    </span>
    {children}
  </div>
)

const FlowArrow: React.FC<{ label?: string | null }> = ({ label }) => (
  <div className="flex flex-col items-center py-1 text-muted-foreground">
    <div className="w-px h-3.5 bg-border" />
    {label && (
      <span className="font-mono text-[10px] text-status-info px-2 py-0.5 bg-muted rounded-full border my-0.5 max-w-[320px] truncate">
        {label}
      </span>
    )}
    <div className="w-px h-3.5 bg-border" />
    <span className="text-status-info text-[10px] -mt-1">▼</span>
  </div>
)

const SummaryRow: React.FC<{ k: string; v: string; c?: string }> = ({ k, v, c = '' }) => (
  <div className="flex justify-between gap-2.5">
    <span className="text-muted-foreground">{k}</span>
    <span className={`font-mono text-right ${c}`}>{v}</span>
  </div>
)

const ValRow: React.FC<{ ok?: boolean; text: string }> = ({ ok, text }) => (
  <div className="flex gap-2 items-start">
    <span
      className={`w-3.5 h-3.5 rounded-full grid place-items-center text-[9px] flex-shrink-0 mt-0.5 ${ok ? 'bg-status-success/15 text-status-success' : 'bg-status-error/15 text-status-error'}`}
    >
      {ok ? '✓' : '!'}
    </span>
    <span className={ok ? 'text-muted-foreground' : 'text-status-error'}>{text}</span>
  </div>
)
