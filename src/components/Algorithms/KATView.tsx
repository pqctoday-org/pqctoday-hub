// SPDX-License-Identifier: AGPL-3.0-only
import { algorithmLaunchHref } from '@/data/algorithmLaunch'
import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import {
  Shield,
  Lock,
  Info,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Loader2,
  AlertCircle,
  ShieldCheck,
  KeyRound,
  Hash,
  PenTool,
  Waypoints,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ClosedSection, Expander, LearningFrame } from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { ValidationDisclaimer, KatEvidenceChip } from '@/components/shared/ValidationDisclaimer'
import { runKAT, advertisedMechanisms, summarizeKatResults } from '@/utils/katRunner'
import type { KatTestSpec, KATResult, SlhDsaVariant } from '@/utils/katRunner'
import {
  KAT_EVIDENCE_META,
  evidenceForKind,
  evidenceRecordsForKind,
  katActionLabel,
  katRunAnnouncement,
  katRunTone,
  sourceForKind,
} from '@/utils/katEvidence'
import { useRestoreFocusAfterRun } from '@/hooks/useRestoreFocusAfterRun'
import { CaseEvidenceBadge } from '@/components/shared/CaseEvidenceBadge'
import { KatStatusBadge } from '@/components/shared/KatStatusBadge'
import type { UseHSMResult } from '@/hooks/useHSM'
import { TableScrollCue } from './TableScrollCue'
import {
  type KATTileConfig,
  ML_KEM_TILES,
  ML_DSA_TILES,
  STATEFUL_SIG_TILES,
  AES_TILES,
  HMAC_HASH_TILES,
  CLASSICAL_SIG_TILES,
  KDF_TILES,
  SLH_DSA_DROPDOWN_ITEMS,
  DEFAULT_SLH_DSA_VARIANT,
  toSlhDsaVariant,
  FIPS_205_URL,
} from './katTileConfig'

/** Render security level badge text — "Level X" for PQC (1-5), "X-bit" for classical */
function levelLabel(n: number): string {
  return n <= 5 ? `Level ${n}` : `${n}-bit`
}

// ── Run summary: skips are their own count, never passes ───────────────────

const TONE_CLASS = {
  success: 'text-status-success',
  warning: 'text-status-warning',
  error: 'text-status-error',
} as const

const KatCounts: React.FC<{ counts: ReturnType<typeof summarizeKatResults> }> = ({ counts }) => {
  const ran = counts.total - counts.skip
  // Green only when something actually passed: "0/0 passed · 2 not tested" is not a success.
  const tone = katRunTone(counts)
  return (
    <span data-testid="kat-counts" data-tone={tone} className={TONE_CLASS[tone]}>
      {counts.pass}/{ran} passed
      {counts.skip > 0 && <span className="text-status-warning"> · {counts.skip} not tested</span>}
    </span>
  )
}

/**
 * Polite live region: screen readers hear the outcome of a run when it ends.
 * Always mounted (empty until there is something to say) so the first
 * announcement is not missed.
 */
const KatRunStatus: React.FC<{
  name: string
  done: boolean
  error: string | null
  counts: ReturnType<typeof summarizeKatResults>
}> = ({ name, done, error, counts }) => (
  <p role="status" aria-live="polite" className="sr-only" data-testid="kat-run-status">
    {error
      ? `${name}: the checks could not run. ${error}`
      : done && counts.total > 0
        ? katRunAnnouncement(name, counts)
        : ''}
  </p>
)

// ── Results table (shared by all tiles) ─────────────────────────────────────

const ResultsTable: React.FC<{ results: KATResult[]; specs: readonly KatTestSpec[] }> = ({
  results,
  specs,
}) => (
  <div>
    <TableScrollCue />
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-xs text-left">
        <thead>
          <tr className="type-eyebrow bg-muted/40 border-b border-border text-muted-foreground">
            <th className="sticky left-0 z-10 bg-background px-3 py-2 font-semibold">Use Case</th>
            <th className="px-3 py-2 font-semibold">Algorithm</th>
            <th className="px-3 py-2 font-semibold">Evidence</th>
            <th className="px-3 py-2 font-semibold">Status</th>
            <th className="px-3 py-2 font-semibold">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {results.map((r) => (
            <tr key={r.id} className="hover:bg-muted/20 transition-colors">
              <td className="sticky left-0 z-10 bg-background px-3 py-2 font-medium text-foreground">
                {r.useCase}
              </td>
              <td className="px-3 py-2 font-mono text-foreground">{r.algorithm}</td>
              <td className="px-3 py-2 min-w-[9rem]">
                {(() => {
                  const spec = specs.find((s) => s.id === r.id)
                  const records = spec ? evidenceRecordsForKind(spec.kind) : []
                  return records.length > 0 ? (
                    <CaseEvidenceBadge records={records} />
                  ) : (
                    <KatEvidenceChip evidence={r.evidence} />
                  )
                })()}
              </td>
              <td className="px-3 py-2">
                <KatStatusBadge status={r.status} />
              </td>
              <td className="px-3 py-2 text-muted-foreground">{r.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)

// ── Tile components ─────────────────────────────────────────────────────────

interface KATTileProps {
  config: KATTileConfig
  hsm: UseHSMResult
}

const KATTile: React.FC<KATTileProps> = ({ config, hsm }) => {
  const [results, setResults] = useState<KATResult[]>([])
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultsOpen, setResultsOpen] = useState(false)
  const { ref: runButtonRef, markRunStart } = useRestoreFocusAfterRun(running)

  const counts = summarizeKatResults(results)
  const done = results.length === config.specs.length && !running
  const specs = config.specs
  // Only a spec that actually reads a NIST ACVP-Server file earns a link to
  // one — and it is that file's own pinned upstream URL, not a folder guess.
  const referenceSampleUrl = config.specs
    .filter((s) => evidenceForKind(s.kind) === 'nist-acvp-reference-sample')
    .map((s) => sourceForKind(s.kind)?.url)
    .find(Boolean)

  const handleRun = useCallback(async () => {
    markRunStart()
    setRunning(true)
    setError(null)
    setResults([])
    setResultsOpen(true)
    try {
      if (!hsm.isReady) await hsm.initialize()
      const M = hsm.moduleRef.current!
      const hSession = hsm.hSessionRef.current
      const advertised = advertisedMechanisms(M, hsm.slotRef.current)
      const out: KATResult[] = []
      for (const spec of config.specs) {
        hsm.addStepLog(`Test · ${spec.useCase || spec.id}`)
        const r = await runKAT(M, hSession, spec, { advertised })
        out.push(r)
        setResults([...out])
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }, [hsm, config.specs, markRunStart])

  return (
    <div className="border border-border rounded-lg p-5 bg-muted/30 hover:border-primary/50 transition-colors space-y-4">
      <div className="flex items-start justify-between">
        <h5 className="type-block-title">{config.name}</h5>
        <span
          className="text-xs px-2 py-1 rounded bg-primary/20 text-primary border border-primary/30"
          title={config.strengthNote}
        >
          {config.strengthNote
            ? `${levelLabel(config.securityLevel)} hash category`
            : levelLabel(config.securityLevel)}
        </span>
      </div>
      {config.strengthNote && (
        <p className="-mt-2 text-xs text-muted-foreground" data-testid="kat-strength-note">
          {config.strengthNote}
        </p>
      )}

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Standard</span>
          <a
            href={config.fipsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-mono text-xs inline-flex items-center gap-1"
          >
            {config.standard}
            <ExternalLink size={10} />
          </a>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted-foreground shrink-0">Tests</span>
          <span className="text-foreground text-xs text-right">
            {config.specs.map((spec, i) => (
              <span key={spec.id} className="block">
                {config.operations[i]}{' '}
                <span className="text-muted-foreground">
                  ({KAT_EVIDENCE_META[evidenceForKind(spec.kind)].short})
                </span>
              </span>
            ))}
          </span>
        </div>
        {referenceSampleUrl && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Reference sample</span>
            <div className="flex flex-col items-end">
              <a
                href={referenceSampleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline text-xs inline-flex items-center gap-1"
              >
                NIST ACVP-Server
                <ExternalLink size={10} />
              </a>
              <Expander compact title="What this means">
                Pinned upstream NIST ACVP-Server file this tile's reference-sample test reads
              </Expander>
            </div>
          </div>
        )}
      </div>

      {/* Run button */}
      <Button
        ref={runButtonRef}
        variant="outline"
        size="sm"
        onClick={handleRun}
        disabled={running}
        className="w-full"
      >
        {running ? (
          <>
            <Loader2 size={14} className="animate-spin mr-2" />
            Running...
          </>
        ) : (
          <>
            <ShieldCheck size={14} className="mr-2" />
            {katActionLabel(config.specs)}
          </>
        )}
      </Button>
      <KatRunStatus name={config.name} done={done} error={error} counts={counts} />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-status-error bg-destructive/12 rounded-lg px-3 py-2">
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Collapsible results */}
      {results.length > 0 && (
        <div className="border-t border-border pt-3">
          <Button
            variant="ghost"
            onClick={() => setResultsOpen(!resultsOpen)}
            className="flex items-center gap-2 w-full justify-start text-sm font-medium text-foreground hover:text-primary px-0"
          >
            {resultsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Results</span>
            {done && (
              <span className="ml-auto text-xs text-muted-foreground">
                <KatCounts counts={counts} />
              </span>
            )}
          </Button>
          {resultsOpen && (
            <div className="mt-2">
              <ResultsTable results={results} specs={specs} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── SLH-DSA grouped tile ────────────────────────────────────────────────────

const SLHDSATile: React.FC<{
  hsm: UseHSMResult
  katParam?: string | null
  onUpdateParams?: (updates: Record<string, string | null>) => void
}> = ({ hsm, katParam, onUpdateParams }) => {
  const [variant, setVariant] = useState<SlhDsaVariant>(() => toSlhDsaVariant(katParam))
  const [results, setResults] = useState<KATResult[]>([])
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultsOpen, setResultsOpen] = useState(false)
  const variantRef = useRef(variant)
  variantRef.current = variant
  const { ref: runButtonRef, markRunStart } = useRestoreFocusAfterRun(running)

  // ?kat: re-read on same-route navigation. A different variant drops the
  // previous variant's results, as picking it in the dropdown does.
  const linkedVariant = toSlhDsaVariant(katParam)
  useEffect(() => {
    if (variant === linkedVariant) return

    setVariant(linkedVariant)
    setResults([])
    setError(null)
    setResultsOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs only when the URL value changes
  }, [linkedVariant])

  // An arriving ?kat link scrolls to this tile (it sits well below the top of
  // the KAT section); a variant the reader then picks here does not.
  const [arrivalKat] = useState(katParam)
  const scrollKey = katParam && katParam === arrivalKat ? `kat|${katParam}` : null
  useScrollToDeepLinkTarget(scrollKey, scrollKey ? deepLinkSelector('kat-slhdsa') : null)

  const level = variant.includes('128') ? 1 : variant.includes('192') ? 3 : 5

  const specs: KatTestSpec[] = useMemo(
    () => [
      {
        id: `kat-algo-slhdsa-${variant}`,
        useCase: `SLH-DSA-${variant} sign+verify round-trip`,
        standard: 'FIPS 205',
        referenceUrl: FIPS_205_URL,
        kind: { type: 'slhdsa-functional' as const, variant },
      },
      {
        id: `kat-algo-slhdsa-${variant}-sigver`,
        useCase: `SLH-DSA-${variant} verify of the NIST sigGen output`,
        standard: 'FIPS 205',
        referenceUrl: FIPS_205_URL,
        kind: { type: 'slhdsa-sigver' as const, variant },
      },
    ],
    [variant]
  )

  const counts = summarizeKatResults(results)
  const done = results.length === specs.length && !running

  const handleRun = useCallback(async () => {
    const runVariant = variantRef.current
    markRunStart()
    setRunning(true)
    setError(null)
    setResults([])
    setResultsOpen(true)
    try {
      if (!hsm.isReady) await hsm.initialize()
      const M = hsm.moduleRef.current!
      const hSession = hsm.hSessionRef.current
      const advertised = advertisedMechanisms(M, hsm.slotRef.current)
      const out: KATResult[] = []
      for (const spec of specs) {
        hsm.addStepLog(`Test · ${spec.useCase || spec.id}`)
        const r = await runKAT(M, hSession, spec, { advertised })
        out.push(r)
        if (variantRef.current !== runVariant) return
        setResults([...out])
      }
    } catch (err: unknown) {
      if (variantRef.current === runVariant)
        setError(err instanceof Error ? err.message : String(err))
    } finally {
      setRunning(false)
    }
  }, [hsm, specs, markRunStart])

  const handleVariantChange = (id: string) => {
    if (running) return
    // The dropdown's own "default" row reports 'All' — that is the default variant.
    const next = toSlhDsaVariant(id)
    setVariant(next)
    setResults([])
    setError(null)
    setResultsOpen(false)
    onUpdateParams?.({ kat: next === DEFAULT_SLH_DSA_VARIANT ? null : next })
  }

  return (
    <div
      className="border border-border rounded-lg p-5 bg-muted/30 hover:border-primary/50 transition-colors space-y-4 md:col-span-2 lg:col-span-3"
      data-testid="kat-slhdsa-tile"
      data-deeplink-id="kat-slhdsa"
    >
      <div className="flex items-start justify-between flex-wrap gap-3">
        <h5 className="type-block-title">SLH-DSA (Stateless Hash-Based)</h5>
        <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary border border-primary/30">
          Level {level}
        </span>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm text-muted-foreground">Variant:</span>
        <FilterDropdown
          items={SLH_DSA_DROPDOWN_ITEMS}
          selectedId={variant}
          onSelect={handleVariantChange}
          disabled={running}
          defaultLabel={DEFAULT_SLH_DSA_VARIANT}
          variant="ghost"
        />
      </div>

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Standard</span>
          <a
            href={FIPS_205_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline font-mono text-xs inline-flex items-center gap-1"
          >
            FIPS 205
            <ExternalLink size={10} />
          </a>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Tests</span>
          <span className="text-foreground text-xs text-right">
            {specs.map((sp, i) => (
              <span key={sp.id} className="block">
                {i === 0 ? 'Sign+verify round-trip' : 'Verify of the NIST sigGen output'}{' '}
                <span className="text-muted-foreground">
                  ({KAT_EVIDENCE_META[evidenceForKind(sp.kind)].short})
                </span>
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* Run button */}
      <Button ref={runButtonRef} variant="outline" size="sm" onClick={handleRun} disabled={running}>
        {running ? (
          <>
            <Loader2 size={14} className="animate-spin mr-2" />
            Running...
          </>
        ) : (
          <>
            <ShieldCheck size={14} className="mr-2" />
            {katActionLabel(specs)}
          </>
        )}
      </Button>
      <KatRunStatus name={`SLH-DSA-${variant}`} done={done} error={error} counts={counts} />

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-status-error bg-destructive/12 rounded-lg px-3 py-2">
          <AlertCircle size={13} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Collapsible results */}
      {results.length > 0 && (
        <div className="border-t border-border pt-3">
          <Button
            variant="ghost"
            onClick={() => setResultsOpen(!resultsOpen)}
            className="flex items-center gap-2 w-full justify-start text-sm font-medium text-foreground hover:text-primary px-0"
          >
            {resultsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Results</span>
            {done && (
              <span className="ml-auto text-xs text-muted-foreground">
                <KatCounts counts={counts} />
              </span>
            )}
          </Button>
          {resultsOpen && (
            <div className="mt-2">
              <ResultsTable results={results} specs={specs} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main KATView ────────────────────────────────────────────────────────────

interface KATViewProps {
  /** `?kat=` — the SLH-DSA variant to preselect (default SHA2-128s, omitted). */
  katParam?: string | null
  /** URL writer (replace). Omitted → the variant stays local state. */
  onUpdateParams?: (updates: Record<string, string | null>) => void
}

export const KATView: React.FC<KATViewProps> = ({ katParam, onUpdateParams } = {}) => {
  const hsm = useHSM()
  const certificationView = usePersonaStore((s) => s.selectedPersona === 'cert-engineer')
  const [diagOpen, setDiagOpen] = useState(false)

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        X-Wing construction KATs, NIST ML-KEM component samples and published HPKE-9 JWE checks are
        available in{' '}
        <a className="text-primary underline" href={algorithmLaunchHref('X-Wing')!}>
          X-Wing reference checks
        </a>
        . Draft KATs remain quarantined pending source review.
      </p>
      {/* Intro banner */}
      <div className="flex items-start gap-3 p-4 bg-status-info border border-border rounded-2xl">
        <Info className="text-primary flex-shrink-0 mt-0.5" size={20} />
        <div className="text-sm">
          <p className="font-semibold mb-1 text-foreground">Known-answer and functional tests</p>
          <p className="text-muted-foreground">
            Run pinned test vectors in-browser against a WebAssembly PKCS#11 implementation. Each
            test is labeled with its evidence class: a public NIST ACVP-Server reference sample, a
            published standard&apos;s own example, an OpenSSL-oracle comparison, or a functional
            round-trip with no external expected value. Every tile runs a single sampled case per
            operation, not a full ACVP test matrix.
          </p>
          <Expander compact title="Why KATs matter" className="mt-2">
            <div className="mt-2 space-y-1.5 text-xs text-muted-foreground">
              <p>
                Known Answer Tests verify that an implementation produces the{' '}
                <span className="font-medium text-foreground">exact same outputs</span> as the NIST
                reference specification for known inputs. This catches subtle implementation bugs
                (polynomial arithmetic errors, endianness issues, off-by-one in sampling) that could
                silently weaken security without being obvious.
              </p>
              <p>
                FIPS 140-3 modules run their own power-on KAT self-tests, and algorithm validation
                (CAVP) is established through ACVTS-issued vector sets &mdash; neither happens here.
                Running these tests in-browser shows that{' '}
                <span className="font-medium text-foreground">your copy</span> of the WASM library
                reproduces the pinned expected values for the sampled cases shown, and nothing more.
              </p>
            </div>
          </Expander>
          <ValidationDisclaimer className="mt-3" />
        </div>
      </div>

      {/* Key Encapsulation — ML-KEM */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <Lock className="text-primary" size={20} />
          Key Encapsulation (ML-KEM)
          <span className="text-sm font-normal text-muted-foreground">FIPS 203</span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ML_KEM_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* Digital Signatures — ML-DSA + SLH-DSA + LMS/HSS */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <Shield className="text-primary" size={20} />
          Digital Signatures (ML-DSA, SLH-DSA, LMS/HSS)
          <span className="text-sm font-normal text-muted-foreground">
            FIPS 204, FIPS 205, SP 800-208
          </span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ML_DSA_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
          <SLHDSATile hsm={hsm} katParam={katParam} onUpdateParams={onUpdateParams} />
          {STATEFUL_SIG_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* AES Symmetric */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <KeyRound className="text-primary" size={20} />
          AES Symmetric
          <span className="text-sm font-normal text-muted-foreground">
            SP 800-38D, SP 800-38A, RFC 3394
          </span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {AES_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* HMAC / Hash */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <Hash className="text-primary" size={20} />
          HMAC / Hash
          <span className="text-sm font-normal text-muted-foreground">FIPS 198-1, FIPS 180-4</span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {HMAC_HASH_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* Classical Signatures */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <PenTool className="text-primary" size={20} />
          Classical Signatures
          <span className="text-sm font-normal text-muted-foreground">FIPS 186-5, RFC 8032</span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {CLASSICAL_SIG_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* Key Derivation */}
      <div className="glass-panel p-6">
        <h4 className="type-block-title mb-4 flex items-center gap-2">
          <Waypoints className="text-primary" size={20} />
          Key Derivation
          <span className="text-sm font-normal text-muted-foreground">RFC 8018, RFC 5869</span>
        </h4>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KDF_TILES.map((tile) => (
            <KATTile key={tile.id} config={tile} hsm={hsm} />
          ))}
        </div>
      </div>

      {/* Learning frame under KAT results (Decision 3) */}
      <LearningFrame
        shows="In-browser execution of pinned NIST ACVP-Server samples, published standard examples, OpenSSL-oracle checks, and round-trip tests against the Hub's WebAssembly PKCS#11 engine."
        limits="Runs a single sampled vector per tile in a browser WASM build — not a full ACVTS test matrix, not a CAVP algorithm validation, and not a FIPS 140-3 module certificate or side-channel evaluation."
        withYourTools="Request the ACVP/CAVP algorithm certificate and FIPS 140-3 module boundary documentation from your library or HSM vendor, and run official NIST ACVP vectors against your target deployment build."
      />

      {/* PKCS#11 Diagnostics — collapsible */}
      <ClosedSection
        id="pkcs11-diagnostics"
        title="PKCS#11 Diagnostics"
        summary="Activity log and key inspector for all KAT operations"
        count={hsm.log.length > 0 ? `${hsm.log.length} operations` : 'No activity yet'}
        open={diagOpen}
        onOpenChange={setDiagOpen}
      >
        <div className="space-y-6 pt-2">
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            title="PKCS#11 Call Log — Known-answer checks"
            defaultOpen
            showBeginnerMode
            defaultBeginnerMode={!certificationView}
            emptyMessage="Run a KAT to see PKCS#11 operations here."
          />

          <HsmKeyInspector
            keys={hsm.keys}
            moduleRef={hsm.moduleRef}
            hSessionRef={hsm.hSessionRef}
            onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
            onClear={hsm.clearKeys}
            title="HSM Key Registry — KAT Session"
          />
        </div>
      </ClosedSection>
    </div>
  )
}
