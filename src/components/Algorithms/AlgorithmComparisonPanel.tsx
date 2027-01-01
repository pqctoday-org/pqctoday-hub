// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Compare (block 3) for algorithms: one column for every pick, after the classical algorithms they are
 * compared with, the same rows the table and the export use, a missing value as "Not recorded". Under it
 * the live benchmark: its controls, its log and its results as a data table (block 2) whose rows
 * open the algorithm in the one record viewer.
 */
import { comparisonParts } from './comparisonParts'
import { useCallback, useMemo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import {
  Chip,
  CompareBlock,
  DataTable,
  PairedSlider,
  RoleButton,
  type DataColumn,
} from '@/components/grammar'
import { SpacedMissingAwareText } from './MissingValueCue'
import { SizeText } from './sizeWords'
import { TableScrollCue } from './TableScrollCue'
import { TrustScoreBadge } from '../ui/TrustScoreBadge'
import {
  type AlgorithmDetail,
  type AlgorithmSizeField,
  isClassical,
  algorithmSizeBytes,
  formatAesEquivalent,
  formatAlgorithmSize,
  formatSecurityLevel,
  formatStackRam,
  stackRamState,
  statusTierLabel,
} from '../../data/pqcAlgorithmsData'
import {
  resolveEngine,
  getEngineLabel,
  runBenchmark,
} from '../../services/crypto/algorithmEngineResolver'
import { WorkshopOperationLog, type LogEntry } from '../PKILearning/common/WorkshopOperationLog'

interface ComparisonField {
  key: string
  label: string
  /** Numeric value for best-in-row, or text; null when the field is missing. */
  getValue: (algo: AlgorithmDetail) => string | number | null
  /** The cell text — the same words the table, drawer and export use. */
  format?: (algo: AlgorithmDetail) => string
  compare?: 'lower-better' | 'higher-better'
  /** The size this row shows, when it is one. */
  size?: AlgorithmSizeField
}

/** A size row: compared on its stated bytes, shown with the shared text. */
function sizeField(key: string, label: string, field: AlgorithmSizeField): ComparisonField {
  return {
    key,
    label,
    getValue: (a) => algorithmSizeBytes(a, field),
    format: (a) => formatAlgorithmSize(a, field),
    compare: 'lower-better',
    size: field,
  }
}

const DETAIL_FIELDS: ComparisonField[] = [
  { key: 'cryptoFamily', label: 'Crypto Family', getValue: (a) => a.cryptoFamily },
  { key: 'maturity', label: 'Maturity', getValue: (a) => statusTierLabel(a.statusTier) },
  { key: 'securityLevel', label: 'Security Level', getValue: (a) => formatSecurityLevel(a) },
  { key: 'aesEquivalent', label: 'AES Equivalent', getValue: (a) => formatAesEquivalent(a) },
  sizeField('publicKeySize', 'Public Key', 'publicKey'),
  sizeField('privateKeySize', 'Private Key', 'privateKey'),
  sizeField('sigCt', 'Sig / Ciphertext', 'signatureOrCiphertext'),
  {
    key: 'stackRam',
    label: 'Stack RAM',
    getValue: (a) => (stackRamState(a) === 'stated' ? a.stackRAM : null),
    // Keeps the "~" of an estimate, exactly as the table and export do.
    format: (a) => formatStackRam(a),
    compare: 'lower-better',
  },
  { key: 'fips', label: 'FIPS Standard', getValue: (a) => a.fipsStandard },
  { key: 'useCase', label: 'Use Case', getValue: (a) => a.useCaseNotes },
]

const listed = new Intl.ListFormat('en-GB', { type: 'conjunction' })

function formatValue(val: string | number | null): string {
  if (val === null || val === undefined) return ''
  if (typeof val === 'number') return val.toLocaleString() + ' B'
  return val
}

interface AlgorithmComparisonPanelProps {
  algorithms: AlgorithmDetail[]
  baseline: AlgorithmDetail | null
  activeTab: 'transition' | 'detailed'
  onClose: () => void
  /** Takes one pick out of the comparison. Without it the columns have no Remove. */
  onRemove?: (name: string) => void
  /** Opens an algorithm in the record viewer (a benchmark row). */
  onOpenAlgorithm?: (algo: AlgorithmDetail) => void
}

export function AlgorithmComparisonPanel({
  algorithms,
  baseline,
  onClose,
  onRemove,
  onOpenAlgorithm,
}: AlgorithmComparisonPanelProps) {
  if (algorithms.length < 2) return null

  const { compared, against } = comparisonParts(algorithms, baseline)
  const shown = [...against, ...compared]

  const columns = shown.map((a) => {
    const isBase = baseline?.name === a.name
    return {
      id: a.name,
      title: a.name,
      fixed: isBase || !onRemove,
      note: isBase ? 'baseline' : isClassical(a) ? 'classical' : 'post-quantum',
      values: {
        ...Object.fromEntries(
          DETAIL_FIELDS.map((field) => {
            const val = field.getValue(a)
            const rowMin =
              field.compare === 'lower-better'
                ? Math.min(
                    ...shown
                      .map((x) => field.getValue(x))
                      .filter((v): v is number => typeof v === 'number')
                  )
                : Infinity
            const isBest = Number.isFinite(rowMin) && typeof val === 'number' && val === rowMin
            const text = field.format ? field.format(a) : formatValue(val)
            const node =
              field.key === 'cryptoFamily' && typeof val === 'string' && val ? (
                <Chip family="category" word={val} />
              ) : text.trim() === '' ? null : (
                <>
                  {isBest && shown.length > 1 && (
                    <span className="mr-0.5" title="Smallest in this row">
                      <span aria-hidden="true">✓</span>
                      <span className="sr-only">Smallest in this row: </span>
                    </span>
                  )}
                  {field.size ? (
                    <SizeText algo={a} field={field.size} />
                  ) : (
                    <SpacedMissingAwareText text={text} />
                  )}
                </>
              )
            return [field.key, node]
          })
        ),
        trust: <TrustScoreBadge resourceType="algorithm" resourceId={a.name} size="sm" />,
      },
    }
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="type-small text-muted-foreground">
          Sizes can be compared between these parameter sets. A ✓ marks the smallest value in its
          row; smaller does not mean stronger. Speeds are not shown, because the published figures
          come from different machines and test methods. To compare speed, run the live benchmark
          below in your browser, or read the measured hardware case study on the Detailed Comparison
          tab.
        </p>
        <RoleButton dense onClick={onClose} aria-label="Close comparison">
          Close
        </RoleButton>
      </div>
      <TableScrollCue />
      <CompareBlock
        title={`Comparing ${compared.length} algorithms${
          against.length > 0 ? ` against ${listed.format(against.map((a) => a.name))}` : ''
        }`}
        maxColumns={shown.length}
        fields={[
          ...DETAIL_FIELDS.map((f) => ({ key: f.key, label: f.label })),
          { key: 'trust', label: 'Trust' },
        ]}
        columns={columns}
        onRemove={(name) => onRemove?.(name)}
      />
      <BenchmarkSection algorithms={shown} baseline={baseline} onOpenAlgorithm={onOpenAlgorithm} />
    </div>
  )
}

// ── Benchmark sub-component ──

interface BenchmarkRun {
  algoName: string
  engine: string
  runIndex: number
  keyGenMs: number
  signEncapsTps: number
  verifyDecapsTps: number
  error?: string
}

interface BenchmarkSummary {
  algoName: string
  engine: string
  count: number
  errors: number
  avgKeyGenMs: number
  avgSignEncapsTps: number
  avgVerifyDecapsTps: number
  minKeyGenMs: number
  maxKeyGenMs: number
  minSignEncapsTps: number
  maxSignEncapsTps: number
  minVerifyDecapsTps: number
  maxVerifyDecapsTps: number
}

/** The mean of a series, with its range when several runs went into it; a failed series is a dash with its word. */
function Measure({
  avg,
  min,
  max,
  digits,
}: {
  avg: number
  min: number
  max: number
  digits: number
}) {
  if (avg < 0) return <span className="text-muted-foreground">Not measured</span>
  return (
    <span className="flex flex-col font-mono">
      <span>{avg.toFixed(digits)}</span>
      {min !== max && (
        <span className="type-small text-muted-foreground">
          ({min.toFixed(digits)}–{max.toFixed(digits)})
        </span>
      )}
    </span>
  )
}

function BenchmarkSection({
  algorithms,
  baseline,
  onOpenAlgorithm,
}: {
  algorithms: AlgorithmDetail[]
  baseline: AlgorithmDetail | null
  onOpenAlgorithm?: (algo: AlgorithmDetail) => void
}) {
  const classicalNameSet = useMemo(
    () => new Set(algorithms.filter((a) => isClassical(a)).map((a) => a.name)),
    [algorithms]
  )
  const [opsCount, setOpsCount] = useState(1)
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState('')
  const [runs, setRuns] = useState<BenchmarkRun[]>([])
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  const summaries = useMemo<BenchmarkSummary[]>(() => {
    if (runs.length === 0) return []
    const groups = new Map<string, BenchmarkRun[]>()
    for (const run of runs) {
      const existing = groups.get(run.algoName)
      if (existing) existing.push(run)
      else groups.set(run.algoName, [run])
    }
    return Array.from(groups.entries()).map(([algoName, algoRuns]) => {
      const successRuns = algoRuns.filter((r) => r.keyGenMs >= 0)
      const errorCount = algoRuns.length - successRuns.length
      if (successRuns.length === 0) {
        return {
          algoName,
          engine: algoRuns[0].engine,
          count: algoRuns.length,
          errors: errorCount,
          avgKeyGenMs: -1,
          avgSignEncapsTps: -1,
          avgVerifyDecapsTps: -1,
          minKeyGenMs: -1,
          maxKeyGenMs: -1,
          minSignEncapsTps: -1,
          maxSignEncapsTps: -1,
          minVerifyDecapsTps: -1,
          maxVerifyDecapsTps: -1,
        }
      }
      const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
      const keyGens = successRuns.map((r) => r.keyGenMs)
      const signTps = successRuns.map((r) => r.signEncapsTps)
      const verifyTps = successRuns.map((r) => r.verifyDecapsTps)
      return {
        algoName,
        engine: successRuns[0].engine,
        count: algoRuns.length,
        errors: errorCount,
        avgKeyGenMs: avg(keyGens),
        avgSignEncapsTps: avg(signTps),
        avgVerifyDecapsTps: avg(verifyTps),
        minKeyGenMs: Math.min(...keyGens),
        maxKeyGenMs: Math.max(...keyGens),
        minSignEncapsTps: Math.min(...signTps),
        maxSignEncapsTps: Math.max(...signTps),
        minVerifyDecapsTps: Math.min(...verifyTps),
        maxVerifyDecapsTps: Math.max(...verifyTps),
      }
    })
  }, [runs])

  const handleRun = useCallback(async () => {
    setRunning(true)
    setRuns([])
    setLogEntries([])
    const allRuns: BenchmarkRun[] = []

    for (const algo of algorithms) {
      const engine = resolveEngine(algo.name)
      if (!engine) {
        setLogEntries((prev) => [
          ...prev,
          { status: 'error', message: `${algo.name}: exact benchmark unavailable` },
        ])
        continue
      }

      setProgress(`Running ${algo.name}...`)
      for (let i = 0; i < opsCount; i++) {
        const opLabel = `${algo.name} — run ${i + 1}/${opsCount}`
        const startedAt = performance.now()
        setLogEntries((prev) => [...prev, { status: 'pending', message: opLabel }])
        try {
          const result = await runBenchmark(algo.name)
          allRuns.push({
            algoName: algo.name,
            engine: getEngineLabel(result.engine),
            runIndex: i + 1,
            keyGenMs: result.keyGenMs,
            signEncapsTps: result.signEncapsMs > 0 ? 1000 / result.signEncapsMs : 0,
            verifyDecapsTps: result.verifyDecapsMs > 0 ? 1000 / result.verifyDecapsMs : 0,
          })
          setRuns([...allRuns])
          const signTps = result.signEncapsMs > 0 ? 1000 / result.signEncapsMs : 0
          const verifyTps = result.verifyDecapsMs > 0 ? 1000 / result.verifyDecapsMs : 0
          setLogEntries((prev) => {
            const next = [...prev]
            next[next.length - 1] = {
              status: 'success',
              message: `${opLabel} — keyGen ${result.keyGenMs.toFixed(1)}ms · sign/encap ${signTps.toFixed(0)} ops/s · verify/decap ${verifyTps.toFixed(0)} ops/s`,
              durationMs: Math.round(performance.now() - startedAt),
            }
            return next
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unknown error'
          console.error(`[Benchmark] ${algo.name} run ${i + 1} failed:`, err)
          allRuns.push({
            algoName: algo.name,
            engine: getEngineLabel(engine),
            runIndex: i + 1,
            keyGenMs: -1,
            signEncapsTps: -1,
            verifyDecapsTps: -1,
            error: message,
          })
          setRuns([...allRuns])
          setLogEntries((prev) => {
            const next = [...prev]
            next[next.length - 1] = {
              status: 'error',
              message: `${opLabel} — ${message}`,
              durationMs: Math.round(performance.now() - startedAt),
            }
            return next
          })
        }
      }
    }

    setProgress('')
    setRunning(false)
  }, [algorithms, opsCount])

  const roleOf = (name: string) =>
    baseline && name === baseline.name
      ? 'baseline'
      : classicalNameSet.has(name)
        ? 'classical'
        : 'pqc'
  const columns: DataColumn<BenchmarkSummary>[] = [
    {
      key: 'algorithm',
      header: 'Algorithm',
      phone: 'title',
      phoneText: (r) => r.algoName,
      render: (r) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{r.algoName}</span>
          <Chip family="category" word={roleOf(r.algoName)} />
        </span>
      ),
    },
    {
      key: 'engine',
      header: 'Engine',
      phone: 'meta',
      render: (r) => r.engine,
      phoneText: (r) => r.engine,
    },
    {
      key: 'runs',
      header: opsCount > 1 ? 'Runs' : 'Run #',
      phone: 'meta',
      phoneText: (r) =>
        r.errors > 0 ? `${r.count - r.errors} ok, ${r.errors} err` : `${r.count} ok`,
      render: (r) => (
        <span>
          {opsCount > 1 ? `${r.count - r.errors} ok` : '1'}
          {r.errors > 0 && <span className="ml-1 text-destructive">{r.errors} err</span>}
        </span>
      ),
    },
    {
      key: 'keygen',
      header: 'KeyGen (ms)',
      render: (r) => (
        <Measure avg={r.avgKeyGenMs} min={r.minKeyGenMs} max={r.maxKeyGenMs} digits={1} />
      ),
    },
    {
      key: 'sign',
      header: 'Sign/Encaps TPS',
      render: (r) => (
        <Measure
          avg={r.avgSignEncapsTps}
          min={r.minSignEncapsTps}
          max={r.maxSignEncapsTps}
          digits={0}
        />
      ),
    },
    {
      key: 'verify',
      header: 'Verify/Decaps TPS',
      render: (r) => (
        <Measure
          avg={r.avgVerifyDecapsTps}
          min={r.minVerifyDecapsTps}
          max={r.maxVerifyDecapsTps}
          digits={0}
        />
      ),
    },
  ]

  return (
    <section className="flex flex-col gap-3" aria-label="Live Benchmark">
      <div className="flex flex-wrap items-end gap-3">
        <h3 className="type-block-title">Live Benchmark</h3>
        <PairedSlider
          id="benchmark-ops"
          label="Operations"
          min={1}
          max={10}
          value={opsCount}
          onChange={setOpsCount}
          disabled={running}
          className="w-56"
        />
        <RoleButton emphasis="primary" dense disabled={running} onClick={handleRun}>
          {running && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
          {running ? progress || 'Running...' : 'Run benchmark'}
        </RoleButton>
      </div>

      {logEntries.length > 0 && <WorkshopOperationLog entries={logEntries} className="max-h-48" />}

      {summaries.length > 0 && (
        <DataTable
          title="Benchmark results"
          hideTitle
          caption="Live benchmark results for the compared algorithms in this browser"
          columns={columns}
          rows={summaries}
          getTag={(r) => r.algoName}
          onOpen={(name) => {
            const algo = algorithms.find((a) => a.name === name)
            if (algo) onOpenAlgorithm?.(algo)
          }}
        />
      )}
    </section>
  )
}
