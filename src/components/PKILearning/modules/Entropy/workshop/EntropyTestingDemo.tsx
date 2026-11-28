// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback } from 'react'
import { Link } from 'react-router'
import { BarChart3, Play, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { OperationBar, PageTabBar, SetupSheet, ValueCard, Verdict } from '@/components/grammar'
import { PlaygroundToolOutput } from '@/components/Playground/toolFrame/PlaygroundToolOutput'
import { useToolParam } from '@/components/Playground/toolFrame/toolAddress'
import { useToolOperation } from '@/components/Playground/toolFrame/toolSession'
import { PlaygroundNextStep } from '@/components/Playground/components/PlaygroundNextStep'
import { Input } from '@/components/ui/input'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { getRandomBytes } from '@/utils/webCrypto'
import {
  runHealthTests,
  runVisualizationChecks,
  TEST_GROUP_LABELS,
  SP800_90B_MIN_SEQUENTIAL_SAMPLES,
  type TestResult,
} from '../utils/entropyTests'
import { binnedFrequency } from '../utils/outputFormatters'
import {
  BAD_SAMPLE_ZEROS,
  BAD_SAMPLE_PATTERN_1024,
  BAD_SAMPLE_INCREMENT,
} from '../utils/entropyConstants'
import { BitMatrixGrid } from '../components/BitMatrixGrid'
import { LagPlot } from '../components/LagPlot'
import { BitFlipExperiment } from '../components/BitFlipExperiment'
import { StreamingEntropyMonitor } from '../components/StreamingEntropyMonitor'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KATResult, KatTestSpec } from '@/utils/katRunner'
import { entropyTestingRunManifest } from '../utils/entropyRunRecords'
import { parseHexBytes } from '../utils/hexInput'
import { downloadRunManifestJson } from '@/services/runRecordExport'
import { RunRecordActions } from '@/components/shared/RunRecordActions'

// Group 4 (algorithm known-answer tests): these check the SHA-256 and HMAC
// primitives only. Until 2026-09-24 they were labelled "SP 800-90B" / "health
// test"; they are not entropy-source or RBG tests. The HMAC_DRBG known-answer
// check is in the DRBG State Machine step (utils/hmacDrbg.ts).
const PRIMITIVE_SELF_CHECK_SPECS: KatTestSpec[] = [
  {
    id: 'entropy-sha256-empty',
    useCase: 'SHA-256 (empty input)',
    standard: 'FIPS 180-4 (ACVP sample vector)',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    libraryRefId: 'FIPS-180-4',
    kind: { type: 'sha256-hash', testIndex: 0 },
  },
  {
    id: 'entropy-sha256-abc',
    useCase: 'SHA-256 (3 B input)',
    standard: 'FIPS 180-4 (ACVP sample vector)',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    libraryRefId: 'FIPS-180-4',
    kind: { type: 'sha256-hash', testIndex: 1 },
  },
  {
    id: 'entropy-hmac256-health',
    useCase: 'HMAC-SHA-256 verify',
    standard: 'FIPS 198-1 (ACVP sample vector)',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/HMAC-SHA2-256',
    // No FIPS-198-1 record in library CSV; external ACVP URL is the authoritative source
    kind: { type: 'hmac-verify', hashAlg: 'SHA-256' },
  },
  {
    id: 'entropy-hmac512-health',
    useCase: 'HMAC-SHA-512 verify',
    standard: 'FIPS 198-1 (ACVP sample vector)',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/HMAC-SHA2-512',
    // No FIPS-198-1 record in library CSV; external ACVP URL is the authoritative source
    kind: { type: 'hmac-verify', hashAlg: 'SHA-512' },
  },
]

type SampleType = 'good' | 'bad-zeros' | 'bad-pattern' | 'bad-increment'
type TestingMode = 'static' | 'bitflip' | 'streaming'

/** The three views, in the order they are drawn, with the slug of each visible label for ?tab=. */
const MODE_TABS: { mode: TestingMode; slug: string; label: string }[] = [
  { mode: 'static', slug: 'static-tests', label: 'Static tests' },
  { mode: 'bitflip', slug: 'bit-flipper', label: 'Bit flipper' },
  { mode: 'streaming', slug: 'live-monitor', label: 'Live monitor' },
]
const SAMPLE_TYPES: SampleType[] = ['good', 'bad-zeros', 'bad-pattern', 'bad-increment']

const ENTROPY_ASSUMPTIONS = [8, 4, 2, 1].map((bits) => ({
  id: String(bits),
  label: `${bits} ${bits === 1 ? 'bit' : 'bits'} per sample`,
}))

interface EntropyTestingDemoProps {
  initialSampleType?: SampleType
}

type SampleLoad = { data: Uint8Array; label: string } | { error: string }

function loadSampleBytes(type?: SampleType): SampleLoad | null {
  if (!type) return null
  switch (type) {
    case 'good':
      try {
        return { data: getRandomBytes(64), label: 'Random (64 B)' }
      } catch (error) {
        return {
          error:
            error instanceof Error ? error.message : 'The browser could not generate random bytes.',
        }
      }
    case 'bad-zeros':
      return { data: new Uint8Array(BAD_SAMPLE_ZEROS), label: 'All Zeros (64 B)' }
    case 'bad-pattern':
      return {
        data: new Uint8Array(BAD_SAMPLE_PATTERN_1024),
        label: 'Repeating Pattern (1,024 B)',
      }
    case 'bad-increment':
      return { data: new Uint8Array(BAD_SAMPLE_INCREMENT), label: 'Incrementing (64 B)' }
  }
}

export const EntropyTestingDemo: React.FC<EntropyTestingDemoProps> = ({ initialSampleType }) => {
  // ?tab= is the view and ?alg= the sample that is loaded: both are kept in the address (P3).
  const [tabParam, setTabParam] = useToolParam('tab', {
    allowed: MODE_TABS.map((t) => t.slug),
    initial: 'static-tests',
  })
  const [sampleParam, setSampleParam] = useToolParam('alg', { allowed: SAMPLE_TYPES })
  const mode = MODE_TABS.find((t) => t.slug === tabParam)?.mode ?? 'static'
  const runOperation = useToolOperation()
  const [initialSample] = useState(() =>
    loadSampleBytes((sampleParam as SampleType | undefined) ?? initialSampleType)
  )
  const [sampleData, setSampleData] = useState<Uint8Array | null>(() =>
    initialSample && 'data' in initialSample ? initialSample.data : null
  )
  const [sampleLabel, setSampleLabel] = useState(() =>
    initialSample && 'label' in initialSample ? initialSample.label : ''
  )
  const [sampleError, setSampleError] = useState(() =>
    initialSample && 'error' in initialSample ? initialSample.error : null
  )
  const [assumedMinEntropy, setAssumedMinEntropy] = useState(8)
  const [testResults, setTestResults] = useState<{
    visual: TestResult[]
    health: TestResult[]
  } | null>(null)
  const [showPasteInput, setShowPasteInput] = useState(false)
  const [pasteHex, setPasteHex] = useState('')
  const [pasteHexError, setPasteHexError] = useState<string | null>(null)
  const [selfCheckRun, setSelfCheckRun] = useState<{
    results: KATResult[]
    startedAt: string
    finishedAt: string
  } | null>(null)

  const loadSample = useCallback(
    (type: SampleType) => {
      const sample = loadSampleBytes(type)
      if (!sample) return
      if ('error' in sample) {
        setSampleError(sample.error)
        return
      }
      setSampleError(null)
      setSampleParam(type)
      setTestResults(null)
      setShowPasteInput(false)
      setPasteHexError(null)
      setSampleData(sample.data)
      setSampleLabel(sample.label)
    },
    [setSampleParam]
  )

  const handlePasteHex = useCallback(() => {
    const parsed = parseHexBytes(pasteHex)
    if (!parsed.ok) {
      setPasteHexError(parsed.error)
      return
    }
    setSampleError(null)
    setSampleData(parsed.bytes)
    setSampleLabel(`Pasted Hex (${parsed.bytes.length} B)`)
    setSampleParam(undefined)
    setTestResults(null)
    setPasteHexError(null)
  }, [pasteHex, setSampleParam])

  const handleRunTests = useCallback(async () => {
    if (!sampleData) return
    // Groups are computed and shown separately and never totalled (P0.4).
    const results = await runOperation('Run the checks', () => ({
      visual: runVisualizationChecks(sampleData),
      health: runHealthTests(sampleData, assumedMinEntropy),
    }))
    setTestResults(results)
  }, [sampleData, assumedMinEntropy, runOperation])

  const handleSelfChecksComplete = useCallback(
    (results: KATResult[], run: { startedAt: string; finishedAt: string }) =>
      setSelfCheckRun({ results, ...run }),
    []
  )

  const buildRunManifestRecord = useCallback(() => {
    if (!selfCheckRun) return null
    return entropyTestingRunManifest({
      specs: PRIMITIVE_SELF_CHECK_SPECS,
      results: selfCheckRun.results,
      startedAt: selfCheckRun.startedAt,
      finishedAt: selfCheckRun.finishedAt,
      sample:
        sampleData && testResults
          ? {
              label: sampleLabel,
              lengthBytes: sampleData.length,
              assumedMinEntropy,
              visual: testResults.visual,
              health: testResults.health,
            }
          : undefined,
    })
  }, [selfCheckRun, sampleData, sampleLabel, assumedMinEntropy, testResults])

  const handleDownloadRunRecord = useCallback(() => {
    const manifest = buildRunManifestRecord()
    if (manifest) downloadRunManifestJson(manifest, 'entropy-self-check-run')
  }, [buildRunManifestRecord])

  const bins = sampleData ? binnedFrequency(sampleData, 16) : null
  const maxBinCount = bins ? Math.max(...bins) : 0

  // Render alternate modes (KAT panel shown in all modes — it tests conditioning
  // functions that are independent of the active testing mode)
  return (
    <div className="space-y-6">
      <PageTabBar
        label="Testing mode"
        tabs={MODE_TABS.map((t) => ({ slug: t.slug, label: t.label }))}
        value={MODE_TABS.find((t) => t.mode === mode)!.slug}
        onChange={(slug) => setTabParam(slug)}
        tabId={(slug) => `entropy-tab-${slug}`}
        panelId={(slug) => `entropy-panel-${slug}`}
      />

      {mode !== 'static' && (
        <p className="text-xs text-muted-foreground leading-relaxed">
          This mode shows the visual checks and the SP 800-90B health tests side by side. Read them
          as separate groups: a count of passing checks is not an entropy verdict, and the health
          tests only mean something on raw noise-source samples.
        </p>
      )}

      <div
        role="tabpanel"
        id="entropy-panel-bit-flipper"
        aria-labelledby="entropy-tab-bit-flipper"
        className={mode === 'bitflip' ? 'block' : 'hidden'}
      >
        <div className="space-y-6">
          <BitFlipExperiment />
        </div>
      </div>

      <div
        role="tabpanel"
        id="entropy-panel-live-monitor"
        aria-labelledby="entropy-tab-live-monitor"
        className={mode === 'streaming' ? 'block' : 'hidden'}
      >
        <div className="space-y-6">
          <StreamingEntropyMonitor />
        </div>
      </div>

      <div
        role="tabpanel"
        id="entropy-panel-static-tests"
        aria-labelledby="entropy-tab-static-tests"
        className={mode === 'static' ? 'block space-y-6' : 'hidden'}
      >
        {/* Header */}
        <div>
          <h2 className="text-lg font-bold text-foreground mb-2">Entropy Testing Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            Load a data sample and run the checks. Results appear in four separate groups: visual
            checks, SP 800-90B health tests, SP 800-90B entropy estimators (not run here) and
            primitive self-checks. None of them, alone or added up, tells you whether a source is
            unpredictable.
          </p>
        </div>

        <SetupSheet count={2} current={sampleLabel || 'No sample'}>
          {/* Data source selector */}
          <div className="glass-panel p-4">
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
              Data Source
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="gradient" size="sm" onClick={() => loadSample('good')}>
                Generate Random
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadSample('bad-zeros')}>
                All Zeros
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadSample('bad-pattern')}>
                Repeating Pattern
              </Button>
              <Button variant="outline" size="sm" onClick={() => loadSample('bad-increment')}>
                Incrementing
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowPasteInput(!showPasteInput)
                  if (showPasteInput) {
                    setPasteHex('')
                    setPasteHexError(null)
                  }
                }}
              >
                Paste Hex
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground leading-relaxed">
              Samples are 64 B, except Repeating Pattern: it is 1,024 B, so the Adaptive Proportion
              test runs on full 512-sample windows as SP 800-90B &sect;4.4.2 specifies and the
              1,024-sample startup minimum (&sect;4.3 item 4) is met.
            </p>

            {sampleError && (
              <PlaygroundToolOutput
                label="Random sample"
                state="error"
                error={sampleError}
                onRetry={() => loadSample('good')}
              />
            )}

            {/* Paste hex input */}
            {showPasteInput && (
              <div className="mt-3">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    aria-label="Sample bytes in hexadecimal"
                    value={pasteHex}
                    onChange={(e) => {
                      const val = e.target.value
                      setPasteHex(val)
                      if (!val.trim()) setPasteHexError(null)
                      else {
                        const parsed = parseHexBytes(val)
                        setPasteHexError(parsed.ok ? null : parsed.error)
                      }
                    }}
                    placeholder="e.g. deadbeef01020304..."
                    className="flex-1 font-mono"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePasteHex}
                    disabled={pasteHex.length === 0 || pasteHexError !== null}
                  >
                    Load
                  </Button>
                </div>
                {pasteHexError && (
                  <p
                    role="alert"
                    className="mt-1.5 text-xs flex items-center gap-1 text-status-error"
                  >
                    <AlertTriangle size={12} />
                    {pasteHexError}
                  </p>
                )}
              </div>
            )}

            {sampleData && (
              <div className="mt-4 max-w-xs space-y-1">
                <p className="text-xs font-medium">Assumed min-entropy</p>
                <FilterDropdown
                  noContainer
                  ariaLabel="Assumed min-entropy"
                  hideDefaultOption
                  selectedId={String(assumedMinEntropy)}
                  items={ENTROPY_ASSUMPTIONS}
                  onSelect={(value) => {
                    const bits = Number(value)
                    if (bits === assumedMinEntropy) return
                    setAssumedMinEntropy(bits)
                    setTestResults(null)
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Use an assumed min-entropy H<sub>min</sub> = &minus;log<sub>2</sub>(max p
                  <sub>i</sub>) to compare cutoffs. The sample does not estimate it.
                </p>
              </div>
            )}
          </div>
        </SetupSheet>

        {/* Hex data display + Bit Matrix */}
        {sampleData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ValueCard
              label={`Sample data: ${sampleLabel}`}
              note="Loaded sample bytes from the chosen input (Generate Random, All Zeros, Incrementing, Repeating Pattern, or Paste Hex), treated as raw noise-source output."
              value={sampleData}
              onCopy={(full) => void navigator.clipboard?.writeText(full)}
            />

            <div className="glass-panel p-4">
              <BitMatrixGrid data={sampleData} />
            </div>
          </div>
        )}

        {/* Visualizations side by side */}
        {sampleData && bins && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Byte Frequency Histogram */}
            <div className="glass-panel p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 size={16} className="text-primary" />
                <span className="text-sm font-bold text-foreground">
                  Byte Frequency Distribution (16 bins)
                </span>
              </div>
              <div className="flex items-end gap-1 h-32">
                {bins.map((count, i) => {
                  const height = maxBinCount > 0 ? (count / maxBinCount) * 100 : 0
                  const rangeStart = i * 16
                  const rangeEnd = rangeStart + 15
                  return (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center justify-end h-full group"
                    >
                      {/* Bar */}
                      <div
                        className="w-full rounded-t bg-primary/70 group-hover:bg-primary transition-colors relative"
                        style={{ height: `${Math.max(height, 2)}%` }}
                        title={`Bin ${i} (0x${rangeStart.toString(16).padStart(2, '0')}-0x${rangeEnd.toString(16).padStart(2, '0')}): ${count}`}
                      >
                        {/* Count label on hover */}
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {count}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              {/* Bin labels */}
              <div className="flex gap-1 mt-1">
                {bins.map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 text-center text-[7px] text-muted-foreground font-mono"
                  >
                    {(i * 16).toString(16).padStart(2, '0')}
                  </div>
                ))}
              </div>
              <div className="text-[10px] text-muted-foreground mt-2 text-center">
                Byte value range (hex) — a flat histogram is consistent with uniform output; it does
                not show the source is unpredictable
              </div>
            </div>

            {/* Lag Plot */}
            <div className="glass-panel p-4">
              <LagPlot data={sampleData} />
            </div>
          </div>
        )}

        <OperationBar
          operations={[
            {
              id: 'run',
              label: 'Run the checks',
              onRun: () => void handleRunTests(),
              done: testResults !== null,
              disabled: !sampleData,
            },
          ]}
        />

        <PlaygroundToolOutput
          state={testResults ? 'done' : 'ready'}
          label="Check results"
          firstVerb="Run the checks"
        >
          {/* Test Results — four separate groups, no combined verdict (P0.4) */}
          {testResults && (
            <div className="space-y-4">
              <ResultGroup
                title={`1. ${TEST_GROUP_LABELS.visualization}`}
                note="Describe this buffer only. Math.random() or a linear congruential generator usually lands within range here — that is the expected lesson: these statistics cannot tell a predictable generator from an unpredictable one, so no security verdict comes from this group."
                results={testResults.visual}
                okLabel="Within range"
                badLabel="Outside range"
              />
              <ResultGroup
                title={`2. ${TEST_GROUP_LABELS.health}`}
                note={`SP 800-90B defines these checks on raw noise-source samples before conditioning (§4.3 item 6). This example treats each byte as one sample with assumed H = ${assumedMinEntropy} bits per sample. The checks can flag gross failures. Web Crypto output is DRBG output and serves here as demonstration data.`}
                results={testResults.health}
                okLabel="No failure signalled"
                badLabel="Failure signalled"
              />
              <div className="glass-panel p-4 space-y-2">
                <h3 className="text-sm font-bold text-foreground">
                  3. {TEST_GROUP_LABELS.estimator} — not run here
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  An SP 800-90B entropy estimate needs at least{' '}
                  {SP800_90B_MIN_SEQUENTIAL_SAMPLES.toLocaleString('en-US')} sequential raw
                  noise-source samples taken directly from the noise source (&sect;3.1.1). One
                  estimator on a {sampleData?.length ?? 0} B buffer would be a fake result, so this
                  step does not compute one. Run the estimators with the NIST SP 800-90B Entropy
                  Assessment tool (link below) on real raw data; the module&rsquo;s entropy-evidence
                  workshop is where that belongs.
                </p>
              </div>
              <div className="glass-panel p-4 space-y-1">
                <h3 className="text-sm font-bold text-foreground">4. {TEST_GROUP_LABELS.kat}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The primitive self-checks for SHA-256 and HMAC are below; the HMAC_DRBG
                  known-answer check is in the DRBG State Machine step. They show an algorithm is
                  computed correctly and say nothing about entropy.
                </p>
              </div>

              {/* Run again button */}
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTestResults(null)}
                  className="gap-2"
                >
                  <Play size={14} />
                  Reset &amp; Choose New Sample
                </Button>
              </div>
              {pasteHexError && <p className="mt-1 text-xs text-status-error">{pasteHexError}</p>}
            </div>
          )}
        </PlaygroundToolOutput>

        {/* Educational note */}
        <div className="glass-panel p-4 border-l-4 border-l-warning">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-warning shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              These are simplified educational implementations. An SP 800-90B entropy assessment
              uses the NIST SP 800-90B EntropyAssessment tool (
              <a
                href="https://github.com/usnistgov/SP800-90B_EntropyAssessment"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                github.com/usnistgov/SP800-90B_EntropyAssessment
              </a>
              ) on at least 1,000,000 raw noise-source samples plus restart data (SP 800-90B
              &sect;3.1.1).
            </p>
          </div>
        </div>

        {/* Related products note */}
        <div className="glass-panel p-4">
          <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
            Related Products
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Hardware entropy sources and HSMs that provide NIST-validated entropy for production use
            are tracked in the{' '}
            <a href="/migrate?domain=hsm" className="text-primary underline">
              Migrate catalog → Hardware Security Modules
            </a>
            . NIST entropy source validation certificates are listed under{' '}
            <Link to="/compliance?tab=records&rtab=esv" className="text-primary underline">
              Compliance, Entropy (ESV)
            </Link>
            . No standalone entropy-source products are currently cataloged; contributions welcome
            via the{' '}
            <a
              href="https://github.com/pqctoday-org/pqctoday-hub/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              issue tracker
            </a>
            .
          </p>
        </div>
      </div>

      <KatValidationPanel
        specs={PRIMITIVE_SELF_CHECK_SPECS}
        label="Primitive self-checks (SHA-256, HMAC) — not entropy or RBG tests"
        authorityNote="FIPS 180-4 · FIPS 198-1 — algorithm correctness only"
        onComplete={handleSelfChecksComplete}
      />
      <RunRecordActions
        onDownload={handleDownloadRunRecord}
        getManifest={buildRunManifestRecord}
        canDownload={!!selfCheckRun}
        testId="entropy-run-record"
      />
      <PlaygroundNextStep
        toolId="source-combining"
        name="Source Combining"
        description="Health-test raw source samples before conditioning, and see why random-looking conditioned output is not evidence about the source."
      />
    </div>
  )
}

/** One result group: its own heading, note and cards — never totalled with other groups. */
const ResultGroup: React.FC<{
  title: string
  note: string
  results: TestResult[]
  okLabel: string
  badLabel: string
}> = ({ title, note, results, okLabel, badLabel }) => (
  <div className="glass-panel p-4 space-y-3">
    <div>
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed mt-1">{note}</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
      {results.map((result) => (
        <div
          key={result.name}
          role="group"
          aria-label={result.name}
          className={`rounded-lg p-4 border-l-4 border border-border ${
            result.insufficientData
              ? 'bg-muted/30'
              : result.passed
                ? 'border-l-success bg-status-success/10'
                : 'border-l-destructive bg-status-error/10'
          }`}
        >
          <div className="flex items-center justify-between mb-2 gap-2">
            <span className="text-sm font-bold text-foreground">{result.name}</span>
            {result.insufficientData ? (
              <Verdict word="Warning" detail="Insufficient data" />
            ) : result.passed ? (
              <Verdict word="Pass" detail={okLabel} />
            ) : (
              <Verdict word="Fail" detail={badLabel} />
            )}
          </div>
          {!result.insufficientData && (
            <div className="flex gap-4 mb-2 text-xs">
              <div>
                <span className="text-muted-foreground">Value: </span>
                <span className="font-mono font-bold text-foreground">
                  {result.value.toFixed(4)}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Cutoff: </span>
                <span className="font-mono text-foreground">{result.threshold.toFixed(4)}</span>
              </div>
            </div>
          )}
          <p className="text-[11px] text-muted-foreground mb-1">{result.description}</p>
          {!result.insufficientData && (
            <p className="text-[10px] text-muted-foreground/80 font-mono mb-2">{result.detail}</p>
          )}
          <p className="text-[10px] text-muted-foreground border-t border-border pt-1.5">
            <strong>Limit:</strong> {result.sampleLimit}
          </p>
        </div>
      ))}
    </div>
  </div>
)
