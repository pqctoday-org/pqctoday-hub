// SPDX-License-Identifier: AGPL-3.0-only
/**
 * KatValidationPanel — Inline KAT validation panel for learn module workshop steps.
 *
 * Self-manages its own HSM lifecycle via useHSM(). Runs use-case-specific
 * tests and displays results inline. Each row carries the evidence class of
 * its expected value (derived from the vector file's provenance by
 * katEvidence.ts), and the run button names that class only when every spec
 * shares it — a mixed set gets the neutral "Run known-answer checks".
 */
import { useState, lazy, Suspense } from 'react'
const CryptoTamperExercise = lazy(() =>
  import('./CryptoTamperExercise').then((m) => ({ default: m.CryptoTamperExercise }))
)
import { ShieldCheck, Loader2 } from 'lucide-react'
import { KnownAnswerTable, type KnownAnswerRow } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { useHSM } from '@/hooks/useHSM'
import { runKAT, advertisedMechanisms, summarizeKatResults } from '@/utils/katRunner'
import type { KATResult, KatTestSpec } from '@/utils/katRunner'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import { ErrorAlert } from '@/components/ui/error-alert'
import { KatEvidenceChip } from '@/components/shared/ValidationDisclaimer'
import {
  KAT_EVIDENCE_META,
  evidenceClassesFor,
  evidenceRecordsForKind,
  katActionLabel,
  katRunAnnouncement,
} from '@/utils/katEvidence'
import { useRestoreFocusAfterRun } from '@/hooks/useRestoreFocusAfterRun'
import { CaseEvidenceBadge } from '@/components/shared/CaseEvidenceBadge'

/** The results split into the groups a panel names; a result in no group goes in the last one. */
function groupedResults(
  groups: NonNullable<KatValidationPanelProps['groups']>,
  results: KATResult[]
): { id: string; heading?: string; results: KATResult[] }[] {
  const named = new Set(groups.flatMap((g) => g.specIds))
  return groups
    .map((g, i) => ({
      id: g.id,
      heading: g.heading,
      results: results.filter(
        (r) => g.specIds.includes(r.id) || (i === groups.length - 1 && !named.has(r.id))
      ),
    }))
    .filter((g) => g.results.length > 0)
}

interface KatValidationPanelProps {
  specs: KatTestSpec[]
  label: string
  authorityNote: string
  /**
   * One button runs every spec, but the results of unlike kinds are not counted together: each
   * group has its own table and its own "n of n passed" (a published vector comparison is not
   * pooled with algorithm tests). A spec in no group goes in the last table. `heading` names the
   * table.
   */
  groups?: { id: string; heading?: string; specIds: string[] }[]
  /** Called once a run finishes without an exception, with every result and the run's start/end times. */
  onComplete?: (results: KATResult[], run: { startedAt: string; finishedAt: string }) => void
}

export const KatValidationPanel: React.FC<KatValidationPanelProps> = ({
  specs,
  label,
  authorityNote,
  groups,
  onComplete,
}) => {
  const sampleKind = specs.find((spec) =>
    ['mldsa-functional', 'mldsa-sigver', 'mlkem-encap-roundtrip', 'mlkem-decap'].includes(
      spec.kind.type
    )
  )?.kind
  const tamperSample =
    sampleKind &&
    (sampleKind.type === 'mldsa-functional' ||
      sampleKind.type === 'mldsa-sigver' ||
      sampleKind.type === 'mlkem-encap-roundtrip' ||
      sampleKind.type === 'mlkem-decap')
      ? sampleKind
      : null
  const hsm = useHSM()
  const [results, setResults] = useState<KATResult[]>([])
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])
  const { ref: runButtonRef, markRunStart } = useRestoreFocusAfterRun(running)

  const runKATs = async () => {
    markRunStart()
    setRunning(true)
    setError(null)
    setResults([])
    setLogEntries([])
    const startedAt = new Date().toISOString()

    const beginOp = (message: string) => {
      const startedAt = performance.now()
      setLogEntries((prev) => [...prev, { status: 'pending', message }])
      return (status: Exclude<LogEntry['status'], 'pending'>, label: string) => {
        setLogEntries((prev) => [
          ...prev.slice(0, -1),
          { status, message: label, durationMs: Math.round(performance.now() - startedAt) },
        ])
      }
    }

    try {
      if (!hsm.isReady) {
        const op = beginOp('Initializing softhsmv3 HSM module…')
        try {
          await hsm.initialize()
          if (!hsm.moduleRef.current || !hsm.hSessionRef.current) {
            throw new Error('The HSM did not open a session. Retry initialization.')
          }
          op('success', 'softhsmv3 HSM module ready')
        } catch (e) {
          op('error', `HSM init failed — ${e instanceof Error ? e.message : String(e)}`)
          throw e
        }
      }
      const M = hsm.moduleRef.current!
      const hSession = hsm.hSessionRef.current
      const advertised = advertisedMechanisms(M, hsm.slotRef.current)
      const out: KATResult[] = []
      for (const spec of specs) {
        hsm.addStepLog(`Test · ${spec.useCase || spec.id}`)
        const op = beginOp(`Running ${spec.useCase || spec.id} via PKCS#11…`)
        try {
          const r = await runKAT(M, hSession, spec, { advertised })
          out.push(r)
          setResults([...out])
          const algorithm = r.algorithm || spec.id
          if (r.status === 'pass') {
            op('success', `Passed ${algorithm} — ${r.details || 'all vectors validated'}`)
          } else if (r.status === 'skip') {
            op('skipped', `Not tested ${algorithm} — ${r.details}`)
          } else {
            op(
              'error',
              `${r.status === 'fail' ? 'Failed' : 'Error'} ${algorithm} — ${r.details || 'no details'}`
            )
          }
        } catch (e) {
          op('error', `${spec.useCase || spec.id} — ${e instanceof Error ? e.message : String(e)}`)
          throw e
        }
      }
      onComplete?.(out, { startedAt, finishedAt: new Date().toISOString() })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }

  const counts = summarizeKatResults(results)
  const toRow = (r: KATResult): KnownAnswerRow => {
    const spec = specs.find((sp) => sp.id === r.id)
    const records = spec ? evidenceRecordsForKind(spec.kind) : []
    return {
      id: r.id,
      status: r.status === 'pass' ? 'Pass' : r.status === 'skip' ? 'Warning' : 'Fail',
      rawStatus: r.status,
      check: r.useCase,
      algorithm: r.algorithm,
      source: r.standard,
      sourceHref: r.referenceUrl || undefined,
      detail: r.details,
      evidence: (
        <span className="mt-1 flex flex-col gap-0.5">
          {records.length > 0 ? (
            <CaseEvidenceBadge records={records} />
          ) : (
            <KatEvidenceChip evidence={r.evidence} />
          )}
          {r.libraryRefId && (
            <a
              href={`/library?ref=${r.libraryRefId}`}
              className="type-small text-muted-foreground hover:text-primary hover:underline"
            >
              View in Library →
            </a>
          )}
        </span>
      ),
    }
  }

  const done = results.length === specs.length && !running
  const actionLabel = katActionLabel(specs)
  const evidenceClasses = evidenceClassesFor(specs)
  const hasReferenceSample = evidenceClasses.includes('nist-acvp-reference-sample')

  return (
    <section aria-label={label} className="glass-panel p-5 space-y-4">
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-primary shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-semibold text-sm font-display text-heading">{label}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{authorityNote}</p>
          </div>
        </div>
        <Button
          ref={runButtonRef}
          variant="outline"
          size="sm"
          onClick={runKATs}
          disabled={running}
          className="flex items-center gap-2 shrink-0"
        >
          {running ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Running…
            </>
          ) : (
            <>
              <ShieldCheck size={14} />
              {actionLabel}
            </>
          )}
        </Button>
      </div>

      {/* Polite live region: the run's outcome is announced when it ends */}
      <p role="status" aria-live="polite" className="sr-only" data-testid="kat-run-status">
        {error
          ? `${label}: the checks could not run. ${error}`
          : done && counts.total > 0
            ? groups
              ? groupedResults(groups, results)
                  .map((g) =>
                    katRunAnnouncement(g.heading ?? label, summarizeKatResults(g.results))
                  )
                  .join(' ')
              : katRunAnnouncement(label, counts)
            : ''}
      </p>

      {tamperSample && (
        <Suspense fallback={<p>Loading failure exercise…</p>}>
          <CryptoTamperExercise
            operation={tamperSample.type.startsWith('mldsa') ? 'signature' : 'encapsulation'}
            variant={tamperSample.variant}
          />
        </Suspense>
      )}
      {/* Operation log + progress bar (A7) */}
      {logEntries.length > 0 && <WorkshopOperationLog entries={logEntries} className="max-h-48" />}

      {/* Error banner */}
      {error && <ErrorAlert message={error} onRetry={() => void runKATs()} />}

      {/* Results: the grammar's known-answer table, with "n of n passed" */}
      {results.length > 0 &&
        (groups ? (
          groupedResults(groups, results).map((g) => (
            <section key={g.id} aria-label={g.heading ?? label} className="space-y-2">
              {g.heading && <h4 className="text-xs font-semibold text-foreground">{g.heading}</h4>}
              <KnownAnswerTable rows={g.results.map(toRow)} />
            </section>
          ))
        ) : (
          <KnownAnswerTable rows={results.map(toRow)} />
        ))}

      {/* Empty state */}
      {results.length === 0 && !running && !error && (
        <p className="text-xs text-muted-foreground italic">
          Click <strong>{actionLabel}</strong> to run {specs.length} use-case scenario
          {specs.length !== 1 ? 's' : ''}. Evidence in this set:{' '}
          {evidenceClasses.map((c) => KAT_EVIDENCE_META[c].label.replace(/\.$/, '')).join('; ')}.
        </p>
      )}

      {/* Authority footnote */}
      <p className="text-[10px] text-muted-foreground border-t border-border pt-3">
        {hasReferenceSample && (
          <>
            Reference samples from the public{' '}
            <a
              href="https://github.com/usnistgov/ACVP-Server"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              NIST ACVP-Server
            </a>{' '}
            repository ·{' '}
          </>
        )}
        {authorityNote} · Generated keys are for educational use only.
      </p>
    </section>
  )
}
