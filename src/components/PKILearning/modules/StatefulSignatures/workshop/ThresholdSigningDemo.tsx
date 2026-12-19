// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback } from 'react'
import {
  Users,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Network,
  Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  CRV_SIZE_TABLE,
  HSS_FRAMING_BYTES,
  THRESHOLD_DEMO_PARAMS,
  LMS_PARAMETER_SETS,
} from '../data/statefulSigsConstants'
import { RoleButton } from '@/components/grammar'

type Phase = 'config' | 'setup' | 'signing' | 'result'

interface TrusteeCard {
  id: number
  name: string
  shareHex: string
  selected: boolean
}

// FNV-1a 32-bit hash → deterministic 8-char hex, no external deps
function fnv1a(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

function generateTrustees(n: number, paramId: string): TrusteeCard[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    name: `Trustee ${i + 1}`,
    shareHex: fnv1a(`share-${paramId}-trustee-${i + 1}`),
    selected: false,
  }))
}

function simulateSignature(message: string, selectedIds: number[], paramId: string): string {
  const seed = `sig-${paramId}-${message}-${selectedIds.sort().join(',')}`
  const h1 = fnv1a(seed)
  const h2 = fnv1a(seed + '-ext')
  const h3 = fnv1a(seed + '-ext2')
  const h4 = fnv1a(seed + '-ext3')
  return `${h1}${h2}${h3}${h4}...`
}

const PARAM_LABELS: Record<string, string> = {
  'lms-h5-w1': 'LMS H5/W1 (32 sigs)',
  'lms-h5-w8': 'LMS H5/W8 (32 sigs, compact)',
  'lms-h10-w4': 'LMS H10/W4 (1 024 sigs)',
}

export const ThresholdSigningDemo: React.FC = () => {
  const [phase, setPhase] = useState<Phase>('config')
  const [n, setN] = useState(3)
  const [t, setT] = useState(2)
  const [paramId, setParamId] = useState<string>(THRESHOLD_DEMO_PARAMS[0])
  const [trustees, setTrustees] = useState<TrusteeCard[]>([])
  const [message, setMessage] = useState('Hello PQC World')
  const [signature, setSignature] = useState<string | null>(null)
  const [aggregating, setAggregating] = useState(false)
  const [insufficientShares, setInsufficientShares] = useState(false)

  const selectedCount = trustees.filter((tr) => tr.selected).length
  const paramSet = LMS_PARAMETER_SETS.find((p) => p.id === paramId)

  const handleBeginSetup = useCallback(() => {
    setTrustees(generateTrustees(n, paramId))
    setSignature(null)
    setInsufficientShares(false)
    setPhase('setup')
  }, [n, paramId])

  const handleProceedToSigning = useCallback(() => {
    setPhase('signing')
  }, [])

  const toggleTrustee = useCallback((id: number) => {
    setTrustees((prev) => prev.map((tr) => (tr.id === id ? { ...tr, selected: !tr.selected } : tr)))
    setInsufficientShares(false)
    setSignature(null)
  }, [])

  const handleAggregate = useCallback(async () => {
    const selected = trustees.filter((tr) => tr.selected)
    if (selected.length < t) {
      setInsufficientShares(true)
      return
    }
    setAggregating(true)
    await new Promise((r) => setTimeout(r, 800))
    setSignature(
      simulateSignature(
        message,
        selected.map((tr) => tr.id),
        paramId
      )
    )
    setAggregating(false)
    setPhase('result')
  }, [trustees, t, message, paramId])

  const handleReset = useCallback(() => {
    setPhase('config')
    setTrustees([])
    setSignature(null)
    setInsufficientShares(false)
    setN(3)
    setT(2)
    setParamId(THRESHOLD_DEMO_PARAMS[0])
    setMessage('Hello PQC World')
  }, [])

  const handleTryInsufficient = useCallback(() => {
    setTrustees((prev) => prev.map((tr) => ({ ...tr, selected: false })))
    setSignature(null)
    setInsufficientShares(false)
    setPhase('signing')
  }, [])

  return (
    <div className="space-y-6">
      {/* Phase stepper */}
      <div className="flex items-center gap-2 text-sm">
        {(['config', 'setup', 'signing', 'result'] as Phase[]).map((p, i) => {
          const labels = ['1. Configure', '2. Dealer Setup', '3. Sign', '4. Result']
          const active = p === phase
          const done = (['config', 'setup', 'signing', 'result'] as Phase[]).indexOf(phase) > i
          return (
            <React.Fragment key={p}>
              <span
                className={`px-2 py-0.5 rounded font-medium ${
                  active
                    ? 'bg-primary/20 text-primary'
                    : done
                      ? 'text-status-success'
                      : 'text-muted-foreground'
                }`}
              >
                {labels[i]}
              </span>
              {i < 3 && <ChevronRight size={14} className="text-muted-foreground shrink-0" />}
            </React.Fragment>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main panel */}
        <div className="xl:col-span-2 space-y-6">
          {/* ── Phase 1: Config ── */}
          {phase === 'config' && (
            <div className="rounded-xl border border-border bg-card p-6 space-y-6">
              <div className="flex items-center gap-3">
                <Network size={20} className="text-primary" />
                <h3 className="type-section-title">Configure Threshold</h3>
              </div>

              <p className="text-sm text-muted-foreground">
                Set the number of trustees <em>n</em> and the signing threshold <em>t</em>. Any{' '}
                <em>t</em> of <em>n</em> trustees can produce a valid signature. Only single-level
                LMS is supported — HSS hypertrees are impractical (see CRV table →).
              </p>

              {/* n/t selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Trustees (n): <span className="text-primary font-bold">{n}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        const next = Math.max(2, n - 1)
                        setN(next)
                        if (t > next) setT(next)
                      }}
                      className="w-9 h-9 p-0 max-md:min-w-touch max-md:min-h-touch"
                    >
                      −
                    </Button>
                    <div className="type-stat flex-1 text-center">{n}</div>
                    <Button
                      variant="outline"
                      onClick={() => setN(Math.min(5, n + 1))}
                      className="w-9 h-9 p-0 max-md:min-w-touch max-md:min-h-touch"
                    >
                      +
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Range: 2–5 (this demo&apos;s limit)
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Threshold (t): <span className="text-primary font-bold">{t}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setT(Math.max(1, t - 1))}
                      className="w-9 h-9 p-0 max-md:min-w-touch max-md:min-h-touch"
                    >
                      −
                    </Button>
                    <div className="type-stat flex-1 text-center">{t}</div>
                    <Button
                      variant="outline"
                      onClick={() => setT(Math.min(n, t + 1))}
                      className="w-9 h-9 p-0 max-md:min-w-touch max-md:min-h-touch"
                    >
                      +
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Must be ≤ n</p>
                </div>
              </div>

              {/* LMS param selector */}
              <div className="space-y-2">
                <span className="text-sm font-medium text-foreground">LMS Parameter Set</span>
                <div className="flex flex-wrap gap-2">
                  {THRESHOLD_DEMO_PARAMS.map((pid) => (
                    <RoleButton
                      emphasis={paramId === pid ? 'primary' : 'secondary'}
                      aria-pressed={paramId === pid}
                      key={pid}
                      onClick={() => setParamId(pid)}
                      className="text-sm"
                    >
                      {PARAM_LABELS[pid]}
                    </RoleButton>
                  ))}
                </div>
                {paramSet && (
                  <p className="text-xs text-muted-foreground">
                    Sig size: {paramSet.signatureSize.toLocaleString()} B (includes{' '}
                    {HSS_FRAMING_BYTES} B PKCS#11 HSS Nspk framing;{' '}
                    {(paramSet.signatureSize - HSS_FRAMING_BYTES).toLocaleString()} B bare RFC 8554
                    LMS) · Max sigs: {paramSet.maxSignatures.toLocaleString()}
                  </p>
                )}
              </div>

              <Button variant="default" onClick={handleBeginSetup} className="w-full py-3">
                Begin Dealer Setup →
              </Button>
            </div>
          )}

          {/* ── Phase 2: Dealer Setup ── */}
          {phase === 'setup' && (
            <div className="rounded-xl border border-border bg-card p-6 space-y-6">
              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className="text-primary" />
                <h3 className="type-section-title">
                  Dealer Setup — {t}-of-{n} Threshold
                </h3>
              </div>

              <p className="text-sm text-muted-foreground">
                A trusted dealer generates an LMS key pair and splits the Winternitz OTS tables into
                shares using a PRF. Each trustee receives a secret share. The Common Reference Value
                (CRV) holds correction values for each Merkle tree node; it is published and
                accessible to an aggregator.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Dealer */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-primary text-sm">
                    <ShieldCheck size={16} />
                    Trusted Dealer
                  </div>
                  <p className="text-xs text-muted-foreground">Generates LMS key pair</p>
                  <code className="block text-xs font-mono text-foreground bg-muted/60 rounded px-2 py-1 break-all">
                    pk: {fnv1a(`pk-${paramId}`)}…
                  </code>
                  <code className="block text-xs font-mono text-muted-foreground bg-muted/60 rounded px-2 py-1 break-all">
                    sk: {fnv1a(`sk-${paramId}`)}…
                  </code>
                </div>

                {/* CRV */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
                    <Network size={16} className="text-primary" />
                    CRV (Published)
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Correction values for each tree node (toy demo tree H=
                    {paramSet?.treeHeight ?? 5}). Kelsey, Lucks &amp; Lang (2025) report roughly
                    0.1–10 GiB across typical single-tree parameters; our illustrative {t}-of-{n}{' '}
                    scaling estimate for H=20 is{' '}
                    {n <= 3
                      ? CRV_SIZE_TABLE[1].twoOfThree
                      : n <= 5
                        ? CRV_SIZE_TABLE[1].threeOfFive
                        : CRV_SIZE_TABLE[1].fiveOfTen}
                    .
                  </p>
                  <div className="space-y-1">
                    {Array.from({ length: 4 }, (_, i) => (
                      <div
                        key={i}
                        className="text-xs font-mono text-muted-foreground bg-muted/60 rounded px-2 py-0.5"
                      >
                        node[{i}]: {fnv1a(`crv-${paramId}-node-${i}`)}…
                      </div>
                    ))}
                    <div className="text-xs text-muted-foreground pl-2">
                      + {Math.pow(2, paramSet?.treeHeight ?? 5) - 4} more…
                    </div>
                  </div>
                </div>

                {/* Trustees */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
                    <Users size={16} className="text-primary" />
                    Trustees ({n})
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Each receives a secret share of the OTS key material.
                  </p>
                  <div className="space-y-1">
                    {trustees.map((tr) => (
                      <div
                        key={tr.id}
                        className="flex items-center justify-between text-xs font-mono bg-muted/60 rounded px-2 py-0.5"
                      >
                        <span className="text-foreground">{tr.name}</span>
                        <span className="text-muted-foreground">{tr.shareHex}…</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Button variant="default" onClick={handleProceedToSigning} className="w-full py-3">
                Proceed to Signing →
              </Button>
            </div>
          )}

          {/* ── Phase 3: Signing ── */}
          {phase === 'signing' && (
            <div className="rounded-xl border border-border bg-card p-6 space-y-6">
              <div className="flex items-center gap-3">
                <Users size={20} className="text-primary" />
                <h3 className="type-section-title">
                  Threshold Signing — select {t} of {n} trustees
                </h3>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="threshold-message"
                  className="text-sm font-medium text-foreground max-md:min-h-touch"
                >
                  Message to sign
                </label>
                <input
                  id="threshold-message"
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 max-md:min-h-touch"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    Select participating trustees
                  </span>
                  <span
                    className={`text-sm font-semibold ${selectedCount >= t ? 'text-status-success' : 'text-status-warning'}`}
                  >
                    {selectedCount} / {t} required selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {trustees.map((tr) => (
                    <Button
                      key={tr.id}
                      variant="ghost"
                      onClick={() => toggleTrustee(tr.id)}
                      className={`h-auto rounded-lg border p-3 text-left transition-colors flex-col items-start max-md:min-h-touch ${
                        tr.selected
                          ? 'border-primary/60 bg-primary/10 text-foreground'
                          : 'border-border bg-muted/20 text-muted-foreground hover:border-primary/30 hover:bg-primary/5'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-medium text-sm">{tr.name}</span>
                        {tr.selected ? (
                          <CheckCircle2 size={16} className="text-status-success" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-border" />
                        )}
                      </div>
                      <code className="text-xs text-muted-foreground mt-1 block">
                        share: {tr.shareHex}…
                      </code>
                    </Button>
                  ))}
                </div>
              </div>

              {insufficientShares && (
                <div className="flex items-center gap-2 rounded-lg border border-status-warning/40 bg-status-warning/10 px-3 py-2 text-sm text-status-warning">
                  <AlertTriangle size={16} className="shrink-0" />
                  Insufficient shares — need at least {t} trustees to produce a valid signature.
                </div>
              )}

              <Button
                variant="default"
                onClick={handleAggregate}
                disabled={aggregating}
                className="w-full py-3"
              >
                {aggregating ? 'Aggregating shares…' : `Aggregate & Sign (${selectedCount}/${t})`}
              </Button>
            </div>
          )}

          {/* ── Phase 4: Result ── */}
          {phase === 'result' && signature && (
            <div className="rounded-xl border border-border bg-card p-6 space-y-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={20} className="text-status-success" />
                <h3 className="type-section-title">Signature Produced</h3>
              </div>

              <div className="space-y-1">
                <span className="type-eyebrow text-muted-foreground">Simulated LMS Signature</span>
                <code className="block text-xs font-mono text-foreground bg-muted/60 rounded px-3 py-2 break-all">
                  {signature}
                </code>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-status-success/40 bg-status-success/10 px-3 py-2 text-sm text-status-success">
                <CheckCircle2 size={16} className="shrink-0" />
                Verified against LMS public key (simulation)
              </div>

              {/* Key reuse prevention comparison */}
              <div className="space-y-2">
                <h4 className="type-block-title">Key Reuse Prevention</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-status-error/30 bg-status-error/5 p-3 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-status-error">
                      <XCircle size={14} />
                      Single Signer
                    </div>
                    <p className="text-xs text-muted-foreground">
                      One device crash or bug → same OTS leaf reused → forgery becomes feasible.
                      Catastrophic.
                    </p>
                  </div>
                  <div className="rounded-lg border border-status-success/30 bg-status-success/5 p-3 space-y-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-status-success">
                      <CheckCircle2 size={14} />
                      {t}-of-{n} Threshold
                    </div>
                    <p className="text-xs text-muted-foreground">
                      All {t} trustees must independently reuse the same leaf. Significantly harder
                      to trigger accidentally.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  onClick={handleTryInsufficient}
                  className="flex-1 text-sm"
                >
                  Try Insufficient Shares
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleReset}
                  className="flex-1 flex items-center justify-center gap-2 text-sm max-md:min-h-touch"
                >
                  <RotateCcw size={14} />
                  Reset Demo
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* ── Side Panel ── */}
        <div className="space-y-4">
          {/* CRV size table */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Network size={16} className="text-primary" />
              <h4 className="type-block-title">CRV Size vs. Tree Height &amp; HSS Levels</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              Kelsey, Lucks &amp; Lang (<em>Communications in Cryptology</em>, 2025) report roughly{' '}
              <strong>0.1–10 GiB</strong> for typical single-tree LMS parameters and mark
              multi-level HSS hypertrees impractical. The per-coalition cells below are an{' '}
              <strong>illustrative scaling model</strong> (proportional to 2<sup>H</sup> leaves and
              C = (n choose t) coalitions within that 0.1–10 GiB envelope), not per-configuration
              measurements from the paper.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-muted-foreground border-b border-border">
                    <th className="text-left py-1 pr-2 font-medium">Scheme / Params</th>
                    <th className="text-right py-1 px-1 font-medium">2-of-3</th>
                    <th className="text-right py-1 px-1 font-medium">3-of-5</th>
                    <th className="text-right py-1 pl-1 font-medium">5-of-10</th>
                  </tr>
                </thead>
                <tbody>
                  {CRV_SIZE_TABLE.map((row) => (
                    <tr
                      key={row.id}
                      className={`border-b border-border/50 ${!row.practical ? 'opacity-60' : ''}`}
                    >
                      <td className="py-1 pr-2 text-foreground">
                        <div>{row.label}</div>
                        <div className="type-small text-muted-foreground">{row.paramBasis}</div>
                      </td>
                      <td
                        className={`text-right py-1 px-1 font-mono ${row.twoOfThree === 'Impractical' ? 'text-status-error' : 'text-foreground'}`}
                      >
                        {row.twoOfThree}
                      </td>
                      <td
                        className={`text-right py-1 px-1 font-mono ${row.threeOfFive === 'Impractical' ? 'text-status-error' : 'text-foreground'}`}
                      >
                        {row.threeOfFive}
                      </td>
                      <td
                        className={`text-right py-1 pl-1 font-mono ${row.fiveOfTen === 'Impractical' ? 'text-status-error' : 'text-foreground'}`}
                      >
                        {row.fiveOfTen}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Why not HSS multi-level */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2 border border-status-warning/30">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-status-warning" />
              <h4 className="type-block-title">Why Not HSS Multi-Level?</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              HSS hypertrees require correction values for <em>every node at every level</em>. Each
              authorised signing subset needs its own set of correction values. For 2+ levels the
              CRV reaches GB–TB scale, making the Haystack construction{' '}
              <strong className="text-status-warning">explicitly impractical</strong> for HSS.
            </p>
            <p className="text-xs text-muted-foreground">
              RFC 8554 and RFC 9858 define no threshold variant. This demo is restricted to
              single-level LMS only.
            </p>
          </div>

          {/* Research citation */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Info size={16} className="text-primary" />
              <h4 className="type-block-title">Research Basis</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Haystack (Kelsey, Lucks &amp; Lang)</strong>
              <br />
              Threshold stateful hash-based signatures (published in Communications in Cryptology,
              2025) via a trusted dealer and a common reference value of roughly 0.1 to 10 GiB for
              typical parameters. Each signing coalition receives only a share of the key&apos;s
              one-time keys, so the number of coalitions has to stay small (the authors&apos;
              example: fewer than about 100): a 5-of-10 threshold on a 2<sup>20</sup>-key LMS tree
              leaves about 4,161 signatures per coalition, a 10-of-20 threshold only five. The
              authors say applying it to hypertrees or to stateless hash-based signatures would
              generally need an impractically large setup and reference string.
            </p>
            <p className="text-xs text-muted-foreground">
              FROST (RFC 9591) is a different kind of scheme: a threshold Schnorr signature that
              depends on the discrete logarithm problem, and RFC 9591 lists post-quantum security
              among the goals it does not aim for, so it is not a post-quantum alternative to this
              construction. Threshold versions of lattice-based signatures are research: one example
              is the arXiv preprint 2601.20917 on FIPS 204-compatible threshold ML-DSA. Neither a
              standard nor a ranking of practicality for larger thresholds is established here.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
