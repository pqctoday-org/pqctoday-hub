// SPDX-License-Identifier: AGPL-3.0-only
//
// AcvpSuiteWorkbench — the Build tab's Cryptographic Validation Workbench
// (historically "the ACVP suite"; it mixes evidence classes, so the visible
// heading no longer says ACVP — remediation plan WS-A, A-1) inside the shared
// Builder/Code shell (design handoff design_handoff_kmip_pkcs11_playground
// §3.6, D6). Palette = the 7 algorithm-family categories (checkbox each,
// All/None), canvas = live progress + the streamed result rows, aside =
// counts, evidence-class legend and the execution log. Code = a generated
// Python driver that runs the same selection through the `acvp_native`
// bridge. Execution is the untouched hsm/acvp/useAcvpSuite.ts runner —
// e2e/acvp-validator.spec.ts's testids and its `e2e:trigger_acvp` window
// event are preserved.
import { memo, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Play,
  CheckCircle,
  XCircle,
  MinusCircle,
  ExternalLink,
  Copy,
  Check,
  Loader2,
} from 'lucide-react'
import clsx from 'clsx'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Expander } from '@/components/grammar'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import { hidesWorkbench } from '@/utils/workbenchAccess'
import { useHsmContext } from '../../../hsm/HsmContext'
import {
  useAcvpSuite,
  CATEGORIES,
  ALL_CATEGORY_IDS,
  type TestResult,
} from '../../../hsm/acvp/useAcvpSuite'
import { ValidationDisclaimer } from '@/components/shared/ValidationDisclaimer'
import { CaseEvidenceBadge, coverageMatrixUrl } from '@/components/shared/CaseEvidenceBadge'
import { evidenceForRowId, loadAcvpRowEvidence } from '@/data/validation/acvpRowEvidence'
import {
  EVIDENCE_CLASSES,
  EVIDENCE_CLASS_SHORT,
  type EvidenceClassId,
} from '@/data/validation/evidenceClasses'
import { VALIDATION_DISCLAIMER_TEXT } from '@/data/validationDisclaimer'
import { SuiteShell, type SuiteView, type CodeRunOutput } from './SuiteShell'
import { emitAcvpSuite } from './suiteCodegen'
import {
  NO_FILTER,
  applyResultFilter,
  classesByRow,
  countByClass,
  isFiltered,
  type ClassFilter,
  type ResultFilter,
  type StatusFilter,
} from './acvpResultFilter'
import { createAcvpBridge, runSuiteScript } from './suiteBridges'

/**
 * What "test groups" and "test cases" mean on this page. The family list counts groups; the
 * results table has one row per case. Without this the two numbers look like they disagree.
 */
function GroupsVsCases({ className }: { className?: string }) {
  return (
    <p
      className={clsx('text-[10.5px] leading-relaxed text-muted-foreground', className)}
      data-testid="acvp-groups-explained"
    >
      <span className="font-medium text-foreground">Test group</span>: a block of related checks
      that run together, usually one algorithm with one parameter set.{' '}
      <span className="font-medium text-foreground">Test case</span>: one input and its expected
      result. Each row in the results table is one test case, and a group holds one or more cases,
      so a run shows more rows than groups.
    </p>
  )
}

const STATUS_CHIPS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pass', label: 'Pass' },
  { id: 'fail', label: 'Fail' },
  { id: 'skip', label: 'Skipped' },
]

/** Chip label for an evidence class ('none' = rows without an evidence badge). */
const classLabel = (c: EvidenceClassId | 'none') =>
  c === 'none' ? 'No badge' : EVIDENCE_CLASS_SHORT[c] // eslint-disable-line security/detect-object-injection -- closed union

function FilterChip({
  pressed,
  onClick,
  testId,
  children,
}: {
  pressed: boolean
  onClick: () => void
  testId: string
  children: ReactNode
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      data-testid={testId}
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(
        'h-6 shrink-0 rounded-full border px-2.5 text-[10.5px] font-semibold',
        pressed
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card text-foreground'
      )}
    >
      {children}
    </Button>
  )
}

/** Status and evidence-class chips over the result table; counts come from the finished run. */
function AcvpResultFilters({
  filter,
  onChange,
  total,
  statusCounts,
  classCounts,
  shown,
}: {
  filter: ResultFilter
  onChange: (next: ResultFilter) => void
  total: number
  statusCounts: Record<Exclude<StatusFilter, 'all'>, number>
  /** null while the run is still streaming: the class chips wait for the finished run. */
  classCounts: Map<EvidenceClassId | 'none', number> | null
  shown: number
}) {
  const classIds = classCounts
    ? [...classCounts.keys()].sort((a, b) =>
        a === 'none' ? 1 : b === 'none' ? -1 : classLabel(a).localeCompare(classLabel(b))
      )
    : []
  const countOf = (id: StatusFilter) => (id === 'all' ? total : statusCounts[id]) // eslint-disable-line security/detect-object-injection -- closed union
  const toggleClass = (c: ClassFilter) =>
    onChange({ ...filter, evidenceClass: filter.evidenceClass === c ? null : c })
  return (
    <div className="space-y-1.5" data-testid="acvp-result-filters">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-semibold uppercase text-muted-foreground">Status</span>
        {STATUS_CHIPS.filter((c) => c.id === 'all' || countOf(c.id) > 0).map((c) => (
          <FilterChip
            key={c.id}
            testId={`acvp-filter-status-${c.id}`}
            pressed={filter.status === c.id}
            onClick={() => onChange({ ...filter, status: c.id })}
          >
            {c.label} {countOf(c.id)}
          </FilterChip>
        ))}
      </div>
      {classIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase text-muted-foreground">
            Evidence
          </span>
          {classIds.map((c) => (
            <FilterChip
              key={c}
              testId={`acvp-filter-class-${c}`}
              pressed={filter.evidenceClass === c}
              onClick={() => toggleClass(c)}
            >
              {classLabel(c)} {classCounts?.get(c)}
            </FilterChip>
          ))}
        </div>
      )}
      {isFiltered(filter) && (
        <p className="text-[10.5px] text-muted-foreground" aria-live="polite">
          Showing {shown} of {total} rows.{' '}
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 text-[10.5px]"
            data-testid="acvp-filter-clear"
            onClick={() => onChange(NO_FILTER)}
          >
            Show all rows
          </Button>
        </p>
      )}
    </div>
  )
}

/**
 * One streamed result row, memoized on the result object.
 *
 * Why memo (2026-09-25 slow-run fix): the runner streams ~1100 rows and
 * commits them in batches, and without this every commit re-rendered every
 * row's whole subtree — a CATEGORIES lookup, an `evidenceForRowId` lookup, a
 * CaseEvidenceBadge and two lucide SVGs each. That is O(rows × commits) real
 * render work and it dominated the full-suite wall time (measured 173.8 s →
 * 122.5 s from batching alone, then 122.5 s → see the spec's timing comment
 * from this memo). `res` objects are created once by pushResult and never
 * mutated, so reference equality is a sound bail-out.
 */
// `evidenceReady` is part of the memo key: the evidence file loads on demand,
// so a row rendered before it resolved must re-render once it has.
const AcvpResultRow = memo(({ res }: { res: TestResult; evidenceReady: boolean }) => (
  <tr
    data-testid="acvp-result-row"
    // The stable per-case id, so a test can address ONE row instead of
    // text-filtering it. Text filters are ambiguous here: the evidence badge
    // renders each record's limitations, and those quote the vector file's
    // subset policy, which itself names every upstream negative reason — so
    // filtering rows by e.g. 'invalid signature - too small' also matches the
    // POSITIVE case of the same parameter set (found 2026-09-25).
    data-row-id={res.id}
    data-category={res.category}
    data-status={res.status}
    className="hover:bg-muted/30 transition-colors"
  >
    {/* Cell order is a contract (e2e reads Details as the 5th cell). The table is fixed-layout
        (see the <colgroup> below), so a long label wraps inside its cell and Details truncates
        with its full text in the hover title; nothing widens the table past its panel. */}
    <td className="px-1.5 py-2 text-[10.5px] text-muted-foreground break-words">
      {CATEGORIES.find((c) => c.id === res.category)?.label ?? res.category}
    </td>
    <td className="px-1.5 py-2 font-medium text-foreground break-words">{res.algorithm}</td>
    <td className="px-1.5 py-2 text-muted-foreground break-words">
      {res.testCase}
      <CaseEvidenceBadge records={evidenceForRowId(res.id)} className="mt-1" />
    </td>
    <td className="px-1.5 py-2">
      <span
        className={clsx(
          'px-2 py-0.5 rounded text-[10px] uppercase font-bold flex items-center gap-1 w-fit',
          res.status === 'pass'
            ? 'bg-status-success/20 text-status-success'
            : res.status === 'skip'
              ? 'bg-status-warning/20 text-status-warning'
              : 'bg-destructive/20 text-destructive'
        )}
      >
        {res.status === 'pass' ? (
          <CheckCircle size={12} />
        ) : res.status === 'skip' ? (
          <MinusCircle size={12} />
        ) : (
          <XCircle size={12} />
        )}
        {res.status}
      </span>
    </td>
    <td className="px-1.5 py-2 text-muted-foreground truncate" title={res.details}>
      {res.details}
    </td>
    <td className="px-1.5 py-2">
      <a
        href={res.referenceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:text-primary/70 transition-colors"
        title={res.referenceUrl}
      >
        <ExternalLink size={12} />
      </a>
    </td>
  </tr>
))
AcvpResultRow.displayName = 'AcvpResultRow'

export const AcvpSuiteWorkbench = () => {
  const role = usePersonaStore((s) => s.selectedPersona)
  const compactViewport = useIsBelowLgViewport()
  const certificationView = role === 'cert-engineer'
  const viewAccess = usePersonaStore((s) => s.viewAccess)
  const workbenchHidden = hidesWorkbench(role, viewAccess)
  const { engineMode } = useHsmContext()
  const suite = useAcvpSuite()
  // The per-case evidence file (10.8 MB) loads on demand, not with the app.
  const [evidenceReady, setEvidenceReady] = useState(false)
  useEffect(() => {
    let live = true
    loadAcvpRowEvidence()
      .then(() => live && setEvidenceReady(true))
      .catch((e: unknown) => console.error('[AcvpSuiteWorkbench] evidence load failed', e))
    return () => {
      live = false
    }
  }, [])
  const {
    results,
    loading,
    progress,
    logs,
    logCopied,
    setLogCopied,
    logCopyTimerRef,
    selectedCategories,
    setSelectedCategories,
    runTests,
    totalChecks,
    passed,
    failed,
    skipped,
    executed,
  } = suite
  const [view, setView] = useState<SuiteView>('builder')
  const [codeRunning, setCodeRunning] = useState(false)
  const [codeOutput, setCodeOutput] = useState<CodeRunOutput | null>(null)
  const [mobileAdvancedOpen, setMobileAdvancedOpen] = useState(false)
  const [mobileTraceOpen, setMobileTraceOpen] = useState(false)
  const [filter, setFilter] = useState<ResultFilter>(NO_FILTER)
  // A new run starts from the whole table: derived-state reset, no effect.
  const [wasLoading, setWasLoading] = useState(loading)
  if (loading !== wasLoading) {
    setWasLoading(loading)
    if (loading) setFilter(NO_FILTER)
  }
  // Row → evidence classes, once per finished run. Not while rows stream in: that would walk
  // every row on each ~150 ms commit, the O(rows × commits) cost the batching avoids.
  const rowClasses = useMemo(
    () =>
      loading
        ? null
        : classesByRow(results, (id) => evidenceForRowId(id).map((r) => r.evidenceClass)),
    // evidenceReady: the evidence file loads on demand, so the classes are empty until it has.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [results, loading, evidenceReady]
  )
  const classCounts = useMemo(() => (rowClasses ? countByClass(rowClasses) : null), [rowClasses])
  const visibleResults = useMemo(
    () => applyResultFilter(results, filter, rowClasses),
    [results, filter, rowClasses]
  )

  const code = useMemo(
    () => emitAcvpSuite(selectedCategories, engineMode),
    [selectedCategories, engineMode]
  )

  // Per-category pass/fail counts in one pass over `results`, memoized.
  // This used to be 3 full `results.filter()` scans per category (21 scans of a
  // ~1100-row array) on every render, and the runner renders on every batched
  // commit during a run — part of the same O(rows × commits) cost the memoized
  // row above addresses.
  const catCounts = useMemo(() => {
    const acc = new Map<string, { total: number; passed: number; failed: number; errors: number }>()
    for (const r of results) {
      let e = acc.get(r.category)
      if (!e) {
        e = { total: 0, passed: 0, failed: 0, errors: 0 }
        acc.set(r.category, e)
      }
      e.total += 1
      if (r.status === 'pass') e.passed += 1
      else if (r.status === 'fail') {
        e.failed += 1
        if (r.caseMeta?.error === true) e.errors += 1
      }
    }
    return acc
  }, [results])

  // Engineering-workbench surface — same gate as the suite trigger in
  // DeveloperTab; belt and braces for a stale/hand-crafted deep link.
  if (workbenchHidden) return null

  const runCode = async () => {
    setCodeRunning(true)
    setCodeOutput(null)
    try {
      setCodeOutput(await runSuiteScript(code, { acvp_native: createAcvpBridge(suite) }))
    } catch (e) {
      setCodeOutput({ ok: false, text: `Could not run: ${(e as Error).message}` })
    } finally {
      setCodeRunning(false)
    }
  }

  const running = loading || codeRunning

  if (compactViewport) {
    return (
      <section
        className="min-w-0 space-y-4 rounded-lg border border-border bg-background p-3"
        data-testid="acvp-suite-workbench"
      >
        <div className="space-y-1">
          <h3 className="text-base font-bold text-foreground">Compact validation runner</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Choose focused algorithm families, run them against the same WASM PKCS#11 engine as the
            desktop workbench, then expand a result for evidence and technical details.
          </p>
        </div>

        <ValidationDisclaimer />

        <div className="rounded-lg border border-border bg-muted/20 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Test families
            </p>
            <span className="text-[11px] text-muted-foreground">
              {selectedCategories.size}/{CATEGORIES.length} selected
            </span>
          </div>
          <GroupsVsCases className="mb-2" />
          <div className="space-y-1.5">
            {CATEGORIES.map((cat) => (
              <label
                key={cat.id}
                className="flex min-h-touch items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs"
              >
                <input
                  type="checkbox"
                  aria-label={cat.label}
                  data-testid={`acvp-category-checkbox-${cat.id}`}
                  className="accent-primary"
                  checked={selectedCategories.has(cat.id)}
                  onChange={(e) =>
                    setSelectedCategories((prev) => {
                      const next = new Set(prev)
                      if (e.target.checked) next.add(cat.id)
                      else next.delete(cat.id)
                      return next
                    })
                  }
                />
                <span className="min-w-0 flex-1 font-medium text-foreground">{cat.label}</span>
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  {cat.groups} groups
                </span>
              </label>
            ))}
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              data-testid="acvp-select-all"
              onClick={() => setSelectedCategories(new Set(ALL_CATEGORY_IDS))}
            >
              Select all
            </Button>
            <Button
              variant="ghost"
              size="sm"
              data-testid="acvp-select-none"
              onClick={() => setSelectedCategories(new Set())}
            >
              Clear
            </Button>
          </div>
        </div>

        <Button
          className="min-h-touch w-full"
          data-testid="acvp-run-selected"
          disabled={running || selectedCategories.size === 0}
          aria-busy={loading}
          onClick={() => void runTests()}
        >
          {loading ? (
            <Loader2 size={15} className="mr-2 animate-spin" />
          ) : (
            <Play size={15} className="mr-2" />
          )}
          {loading ? 'Running selected families…' : 'Run selected families'}
        </Button>

        {(loading || totalChecks > 0) && (
          <div className="space-y-2" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">
                {loading ? progress?.current || 'Preparing validation run…' : 'Run complete'}
              </span>
              <span className="text-muted-foreground">
                {passed} passed · {failed} failed · {skipped} not tested
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={clsx(
                  'h-full w-full rounded-full',
                  loading
                    ? 'animate-pulse bg-primary'
                    : failed > 0
                      ? 'bg-destructive'
                      : skipped > 0
                        ? 'bg-status-warning'
                        : 'bg-status-success'
                )}
              />
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-foreground">Results</h4>
            {CATEGORIES.filter((cat) => results.some((r) => r.category === cat.id)).map((cat) => {
              const groupResults = results.filter((r) => r.category === cat.id)
              const groupFailed = groupResults.filter((r) => r.status === 'fail').length
              // Failed rows whose engine call failed for an operational reason (not a wrong answer).
              const groupErrors = groupResults.filter(
                (r) => r.status === 'fail' && r.caseMeta?.error === true
              ).length
              const groupSkipped = groupResults.filter((r) => r.status === 'skip').length
              return (
                <Expander
                  key={cat.id}
                  className="rounded-lg border border-border bg-card px-3"
                  title={
                    <span className="text-xs font-semibold text-foreground">
                      {cat.label} · {groupResults.length - groupFailed - groupSkipped} passed
                      {groupFailed > 0
                        ? ` · ${groupFailed} failed${groupErrors > 0 ? ` (${groupErrors} ${groupErrors === 1 ? 'error' : 'errors'})` : ''}`
                        : ''}
                      {groupSkipped > 0 ? ` · ${groupSkipped} not tested` : ''}
                    </span>
                  }
                >
                  <div className="mt-1 space-y-2">
                    {groupResults.map((res) => (
                      <div key={res.id} className="rounded-md bg-muted/30 p-2 text-[11px]">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-medium text-foreground">{res.testCase}</span>
                          <span
                            className={clsx(
                              'shrink-0 font-bold uppercase',
                              res.status === 'pass'
                                ? 'text-status-success'
                                : res.status === 'skip'
                                  ? 'text-status-warning'
                                  : 'text-destructive'
                            )}
                          >
                            {res.status === 'skip' ? 'not tested' : res.status}
                          </span>
                        </div>
                        <p className="mt-1 break-words text-muted-foreground">{res.details}</p>
                        <CaseEvidenceBadge records={evidenceForRowId(res.id)} className="mt-1.5" />
                      </div>
                    ))}
                  </div>
                </Expander>
              )
            })}
          </div>
        )}

        {!certificationView && totalChecks > 0 && (
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs">
            <p className="font-semibold text-foreground">What this run shows</p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              The selected cases exercised this browser&apos;s WASM build. Passing cases support
              only their named operation, parameters, evidence source, build, and target—not product
              certification or exhaustive conformance.
            </p>
          </div>
        )}

        {logs.length > 0 && (
          <Expander
            open={certificationView && mobileTraceOpen}
            onOpenChange={setMobileTraceOpen}
            className="rounded-lg border border-border bg-card px-3"
            title={
              <span className="text-xs font-semibold text-foreground">
                {certificationView ? 'Technical execution trace' : 'Technical details'} ·{' '}
                {logs.length} entries
              </span>
            }
          >
            <pre className="mt-1 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded bg-muted/40 p-2 font-mono text-[10px] text-muted-foreground">
              {logs.join('\n')}
            </pre>
          </Expander>
        )}

        <Expander
          open={mobileAdvancedOpen}
          onOpenChange={setMobileAdvancedOpen}
          className="rounded-lg border border-border bg-card px-3"
          title={<span className="text-xs font-semibold text-foreground">Advanced</span>}
        >
          <Button
            variant="outline"
            size="sm"
            className="mt-2 w-full"
            data-testid="acvp-run-all"
            disabled={running}
            onClick={() => void runTests(ALL_CATEGORY_IDS)}
          >
            Run every family
          </Button>
          <p className="mt-2 text-[10.5px] leading-relaxed text-muted-foreground">
            A full run may take significantly longer and produces a large technical trace.
          </p>
        </Expander>
      </section>
    )
  }

  const palette = (
    <>
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase text-muted-foreground">
          Categories — click to include/exclude
        </div>
        <div className="flex items-center gap-2 text-[10.5px]">
          <Button
            variant="link"
            data-testid="acvp-select-all"
            className="h-auto p-0 text-[10.5px]"
            onClick={() => setSelectedCategories(new Set(ALL_CATEGORY_IDS))}
          >
            All
          </Button>
          <span className="text-muted-foreground">·</span>
          <Button
            variant="link"
            data-testid="acvp-select-none"
            className="h-auto p-0 text-[10.5px]"
            onClick={() => setSelectedCategories(new Set())}
          >
            None
          </Button>
        </div>
      </div>
      <div className="space-y-1">
        {CATEGORIES.map((cat) => {
          const c = catCounts.get(cat.id)
          const catPassed = c?.passed ?? 0
          const catFailed = c?.failed ?? 0
          const catErrors = c?.errors ?? 0
          return (
            <label
              key={cat.id}
              data-testid={`acvp-category-row-${cat.id}`}
              className="flex items-start gap-2 p-1.5 rounded-md hover:bg-muted/50 cursor-pointer text-xs"
            >
              <input
                type="checkbox"
                aria-label={cat.label}
                data-testid={`acvp-category-checkbox-${cat.id}`}
                className="mt-0.5 accent-primary"
                checked={selectedCategories.has(cat.id)}
                onChange={(e) =>
                  setSelectedCategories((prev) => {
                    const next = new Set(prev)
                    if (e.target.checked) next.add(cat.id)
                    else next.delete(cat.id)
                    return next
                  })
                }
              />
              <span className="flex-1 min-w-0">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{cat.label}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{cat.groups}</span>
                </span>
                {(c?.total ?? 0) > 0 && (
                  <span className="block text-[10.5px] text-muted-foreground">
                    <span className="text-status-success">{catPassed} ok</span>
                    {catFailed > 0 && (
                      <>
                        {' '}
                        <span className="text-destructive">
                          {catFailed} fail
                          {catErrors > 0
                            ? ` (${catErrors} ${catErrors === 1 ? 'error' : 'errors'})`
                            : ''}
                        </span>
                      </>
                    )}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
      <div className="mt-auto pt-3 border-t text-[10.5px] text-muted-foreground">
        <div className="font-semibold uppercase mb-1">Engine</div>
        <div className="font-mono">
          {engineMode === 'cpp' ? 'C++' : engineMode === 'rust' ? 'Rust' : 'C++ + Rust (dual)'}
        </div>
      </div>
    </>
  )

  const canvas = (
    <div className="space-y-3 flex flex-col min-h-0 flex-1">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-base font-bold">Cryptographic Validation Workbench</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Replays sampled test cases across the WASM PKCS#11 FFI. Evidence is mixed: selected
            public{' '}
            <a
              href="https://github.com/usnistgov/ACVP-Server"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline text-primary"
            >
              NIST ACVP-Server reference samples
            </a>
            , published-standard KATs, OpenSSL-oracle comparisons and functional round-trips. Hover
            a row&apos;s status badge for its evidence tier; rows without a tier icon are functional
            or behavioral checks with no external expected value.
          </p>
        </div>
      </div>

      <ValidationDisclaimer />

      {(loading || totalChecks > 0) && (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              {loading ? (
                <>
                  <Loader2 size={13} className="animate-spin text-primary" aria-hidden="true" />
                  Running validation tests…
                  {progress ? ` ${progress.current} (${progress.done} done)` : ''}
                </>
              ) : (
                <>
                  <CheckCircle size={13} className="text-status-success" aria-hidden="true" />
                  Validation complete
                </>
              )}
            </span>
            <span className="tabular-nums text-muted-foreground">
              {totalChecks} {totalChecks === 1 ? 'row' : 'rows'}
              {skipped > 0 && ` (${executed} executed, ${skipped} skipped)`} ·{' '}
              <span className="text-status-success">{passed} passed</span>
              {failed > 0 && (
                <>
                  {' '}
                  · <span className="text-destructive">{failed} failed</span>
                </>
              )}
              {skipped > 0 && (
                <>
                  {' '}
                  · <span className="text-status-warning">{skipped} skipped</span>
                </>
              )}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={clsx(
                'h-full rounded-full transition-all w-full',
                loading
                  ? 'animate-pulse bg-primary'
                  : failed > 0
                    ? 'bg-destructive'
                    : skipped > 0
                      ? 'bg-status-warning'
                      : 'bg-status-success'
              )}
            />
          </div>
        </div>
      )}

      {results.length > 0 && (
        // Stays in view while the canvas scrolls past the header, so the filters are never lost.
        <div className="sticky top-0 z-10 -mx-4 bg-background px-4 py-1.5">
          <AcvpResultFilters
            filter={filter}
            onChange={setFilter}
            total={totalChecks}
            statusCounts={{ pass: passed, fail: failed, skip: skipped }}
            classCounts={classCounts}
            shown={visibleResults.length}
          />
        </div>
      )}

      {/* min-h floor: on a 900 px-high window the header, notice and chips leave about 134 px
          here, one row at a time; the canvas scrolls instead of squeezing the table. */}
      <div
        className="bg-muted/30 border border-border rounded-lg overflow-hidden flex-1 min-h-[28rem] overflow-y-auto custom-scrollbar"
        data-testid="acvp-results-scroller"
      >
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-left text-xs">
            <colgroup>
              <col className="w-[13%]" />
              <col className="w-[17%]" />
              <col className="w-[30%]" />
              <col className="w-[12%]" />
              <col className="w-[22%]" />
              <col className="w-[6%]" />
            </colgroup>
            <thead className="bg-muted/30 text-muted-foreground uppercase text-[10px] sticky top-0 backdrop-blur-md">
              <tr>
                <th className="px-1.5 py-2 font-bold">Category</th>
                <th className="px-1.5 py-2 font-bold">Algorithm</th>
                <th className="px-1.5 py-2 font-bold">Test Case</th>
                <th className="px-1.5 py-2 font-bold">Status</th>
                <th className="px-1.5 py-2 font-bold">Details</th>
                <th className="px-1.5 py-2 font-bold">Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground/80 italic">
                    No results yet. Press Run for the ticked categories, or tick others on the left
                    first.
                  </td>
                </tr>
              ) : visibleResults.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground/80 italic">
                    No rows match this filter.
                  </td>
                </tr>
              ) : (
                visibleResults.map((res) => (
                  <AcvpResultRow key={res.id} res={res} evidenceReady={evidenceReady} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  const aside = (
    <>
      <Card className="p-3.5">
        <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">Selection</div>
        <div className="flex flex-col gap-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Categories</span>
            <span className="font-mono">
              {selectedCategories.size}/{CATEGORIES.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Test groups</span>
            <span className="font-mono">
              {CATEGORIES.filter((c) => selectedCategories.has(c.id)).reduce(
                (n, c) => n + c.groups,
                0
              )}
              /{CATEGORIES.reduce((n, c) => n + c.groups, 0)}
            </span>
          </div>
          {totalChecks > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last run</span>
              <span className="font-mono">
                {passed}✓ {failed}✗ {skipped}○
              </span>
            </div>
          )}
        </div>
        <GroupsVsCases className="mt-2 border-t border-border pt-2" />
      </Card>
      <Card className="p-3.5">
        <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">
          {certificationView ? 'Evidence classes' : 'How to read this run'}
        </div>
        {certificationView ? (
          <>
            <p className="mb-1.5 text-[10.5px] text-muted-foreground">
              Each row&apos;s class, case, parameters, source and limits come from the reviewed
              vector manifest and test registry. Rows with no badge are skips, errors, or checks
              that exercise no mechanism on this engine (for example a rejected key import); they
              are not evidence for a vector.
            </p>
            <dl className="flex flex-col gap-1 text-[11px]" data-testid="acvp-evidence-legend">
              {Object.values(EVIDENCE_CLASSES).map((c) => (
                <div key={c.id}>
                  <dt className="font-medium text-foreground">{EVIDENCE_CLASS_SHORT[c.id]}</dt>
                  <dd className="text-muted-foreground">{c.permittedClaim}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <div className="space-y-2 text-[11px] leading-relaxed text-muted-foreground">
            <p>
              A pass means the named case produced its expected behavior in this browser build. It
              does not certify the implementation or cover every permitted parameter.
            </p>
            <p>
              Open a row&apos;s evidence badge to see whether its expectation came from a public
              reference sample, a standard, an independent oracle, or a functional round trip.
            </p>
          </div>
        )}
        <a
          href={coverageMatrixUrl()}
          className="mt-2 inline-block text-[11px] text-primary hover:underline"
          data-testid="acvp-coverage-link"
        >
          Full coverage matrix and open gaps →
        </a>
        {/* The repository's validation-contribution issue template had no
            in-app entry point before 2026-09-29; the workbench is where a
            lab practitioner would spot a missing or wrong vector. */}
        <a
          href="https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=validation_contribution.yml"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 flex items-center gap-1 text-[11px] text-primary hover:underline"
          data-testid="acvp-contribute-link"
        >
          Propose a vector or correction
          <ExternalLink size={10} aria-hidden="true" />
        </a>
      </Card>
      <Card className="p-3.5 flex-1 min-h-0 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-semibold uppercase text-muted-foreground">
            {certificationView ? 'Execution log' : 'Technical details'}
          </div>
          {logs.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                void navigator.clipboard
                  .writeText([VALIDATION_DISCLAIMER_TEXT, '', ...logs].join('\n'))
                  .then(() => {
                    setLogCopied(true)
                    if (logCopyTimerRef.current) clearTimeout(logCopyTimerRef.current)
                    logCopyTimerRef.current = setTimeout(() => setLogCopied(false), 2000)
                  })
              }}
              className="h-6 gap-1 px-1.5 text-[10.5px] text-muted-foreground hover:text-foreground"
              title="Copy log to clipboard"
            >
              {logCopied ? <Check size={11} className="text-status-success" /> : <Copy size={11} />}
              {logCopied ? 'Copied' : 'Copy'}
            </Button>
          )}
        </div>
        {certificationView ? (
          <div
            data-testid="acvp-execution-log"
            className="bg-muted/50 border border-border rounded-md p-2 font-mono text-[10.5px] text-status-success/80 overflow-y-auto custom-scrollbar flex-1 min-h-[6rem] max-h-64"
          >
            {logs.length === 0 ? (
              <span className="text-muted-foreground/80 italic">Ready to engage HSM suite…</span>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="mb-0.5 whitespace-pre-wrap break-all">
                  {log}
                </div>
              ))
            )}
          </div>
        ) : (
          <Expander
            compact
            className="rounded-md border border-border bg-muted/30 p-2"
            title={`Show raw execution trace ${logs.length > 0 ? `(${logs.length})` : ''}`}
          >
            <div
              data-testid="acvp-execution-log"
              className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words font-mono text-[10px] text-muted-foreground"
            >
              {logs.length === 0 ? 'No run yet.' : logs.join('\n')}
            </div>
          </Expander>
        )}
      </Card>
    </>
  )

  return (
    <SuiteShell
      title="Cryptographic Validation Workbench"
      subtitle="Selected NIST ACVP-Server reference samples, standard KATs, oracle comparisons and functional round-trips, replayed against the WASM engine"
      actions={
        <Button
          variant="ghost"
          size="sm"
          data-testid="acvp-run-all"
          onClick={() => void runTests(ALL_CATEGORY_IDS)}
          disabled={running}
          aria-busy={loading}
          title="Run every category regardless of the selection"
        >
          <Play size={14} className="mr-1" /> Run all
        </Button>
      }
      running={running}
      runLabel="Run"
      runTestId="acvp-run-selected"
      runDisabled={view === 'builder' && selectedCategories.size === 0}
      runTitle={
        view === 'code'
          ? 'Run the generated script through the acvp_native bridge'
          : selectedCategories.size === 0
            ? 'Check at least one category first'
            : `Run the ${selectedCategories.size} checked ${selectedCategories.size === 1 ? 'category' : 'categories'}`
      }
      onRun={() => (view === 'code' ? void runCode() : void runTests())}
      palette={palette}
      canvas={canvas}
      aside={aside}
      code={code}
      downloadName="acvp-suite.py"
      codeOutput={codeOutput}
      view={view}
      onViewChange={setView}
      testId="acvp-suite-workbench"
    />
  )
}
