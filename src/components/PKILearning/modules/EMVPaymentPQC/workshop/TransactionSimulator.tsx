// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Clock,
  AlertTriangle,
  ArrowDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TRANSACTION_FLOWS } from '../data/transactionFlowData'
import {
  TRANSACTION_MODE_LABELS,
  ACTOR_COLORS,
  ACTOR_LABELS,
  type TransactionMode,
  type TransactionFlowStep,
} from '../data/emvConstants'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'

export const EMV_KAT_SPECS: KatTestSpec[] = [
  {
    // CORRECTED 2026-08-22. This ran ML-DSA-44 over a message labelled "EMV ARQC"
    // and called it "EMV transaction authorization". An ARQC is not signed. It is a
    // symmetric MAC, and putting a post-quantum SIGNATURE on it taught two wrong
    // things at once: that EMV authorises transactions with a signature, and that
    // the symmetric side needs PQC migration.
    //
    // Bettale/De Oliveira/Dottax (IDEMIA), "Post-Quantum Protocols for Banking
    // Applications", NIST 4th PQC Standardization Conference 2022, is explicit:
    // EMV "make[s] use of asymmetric cryptography (RSA) for card authentication by
    // the terminal, and symmetric cryptography (usually TDES) for transaction
    // certificates intended for the issuer", the cryptograms being "computed thanks
    // to a MAC function - usually based on DES or Triple-DES". That paper selects
    // EMV CDA as the protocol to make post-quantum and implements it with Falcon
    // and CRYSTALS-Dilithium on real banking smart cards.
    //
    // EMVCo's own Quantum Position Statement agrees on the symmetric half: Grover
    // "is theoretically much faster than classical search for symmetric keys but is
    // completely impractical and therefore is not a concern for EMV."
    //
    // The demo is therefore repointed at Combined Data Authentication, which is the
    // RSA-based step that genuinely has to migrate. The ARPC entry below already
    // modelled the symmetric half correctly as AES-CMAC; the two are now consistent.
    id: 'emv-cda-sign',
    useCase: 'Experimental card authentication signature on sample data (ML-DSA-44)',
    standard: 'FIPS 204 primitive demonstration',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    kind: { type: 'mldsa-functional', variant: 44 },
    message:
      'EMV CDA dynamic application data: amount=99.50,currency=840,ATC=0042,unpredictable=A3F19C20',
  },
  {
    id: 'emv-card-ecdsa',
    useCase: 'Card authentication (ECDSA P-256)',
    standard: 'FIPS 186-5',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/186-5/final',
    kind: { type: 'ecdsa-sigver', curve: 'P-256' },
  },
  {
    id: 'emv-session-encrypt',
    useCase: 'Session key encryption (AES-256-GCM)',
    standard: 'SP 800-38D',
    referenceUrl: 'https://csrc.nist.gov/pubs/sp/800/38/d/final',
    kind: { type: 'aesgcm-functional' },
    message: 'EMV session: terminalId=T001,merchantId=M42,amount=99.50',
  },
  {
    id: 'emv-arpc-cmac',
    useCase: 'ARPC message authentication (AES-CMAC)',
    // Was 'EMVCo Book 2 + NIST SP 800-38B'. EMV-Book2-v4.3 was deprecated in the
    // library on 2026-08-13 as registration-gated — "a reader cannot obtain it
    // without an account, so it may not be cited as proof". Citing it here sent a
    // reader to a wall. SP 800-38B specifies CMAC and is open, and the symmetric
    // nature of the cryptograms is evidenced by the IDEMIA banking paper instead.
    standard: 'NIST SP 800-38B (CMAC)',
    referenceUrl: 'https://csrc.nist.gov/pubs/sp/800/38/b/final',
    kind: { type: 'aescmac-verify' },
  },
]

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const EMV_CHIP_SOURCE = 'https://www.emvco.com/emv-technologies/emv-contact-chip/'

function AuthorizationEvidencePractice() {
  const [card, setCard] = useState('Verified')
  const [issuer, setIssuer] = useState('Declined')
  return (
    <section
      aria-label="Separate card authentication from issuer authorization"
      className="glass-panel space-y-3 p-4"
    >
      <h3 className="type-block-title">Separate card authentication from issuer authorization</h3>
      <p className="text-sm text-muted-foreground">
        Change one observation in this fictional payment. Local card authentication is checked by
        the terminal. The issuer verifies the symmetric request cryptogram and makes a separate
        authorization decision.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Local card authentication
          {/* eslint-disable-next-line no-restricted-syntax -- Native <select className="max-md:min-h-touch"> preserved for form semantics and Playwright combobox/selectOption tests */}
          <select
            className="max-md:min-h-touch mt-1 block min-h-touch w-full rounded-md border border-border bg-background px-2"
            value={card}
            onChange={(event) => setCard(event.target.value)}
          >
            <option>Verified</option>
            <option>Failed</option>
            <option>Not performed</option>
          </select>
        </label>
        <label className="block text-sm">
          Issuer response
          {/* eslint-disable-next-line no-restricted-syntax -- Native <select className="max-md:min-h-touch"> preserved for form semantics and Playwright combobox/selectOption tests */}
          <select
            className="max-md:min-h-touch mt-1 block min-h-touch w-full rounded-md border border-border bg-background px-2"
            value={issuer}
            onChange={(event) => setIssuer(event.target.value)}
          >
            <option>Declined</option>
            <option>Approved</option>
            <option>No response</option>
          </select>
        </label>
      </div>
      <div role="status" aria-label="Recorded payment observations" className="space-y-1 text-sm">
        <p>Terminal card check — {card}</p>
        <p>Online issuer decision — {issuer}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        The payment scheme and terminal profile determine how the terminal handles each combination.
      </p>
      <a
        href={EMV_CHIP_SOURCE}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-primary underline"
      >
        EMVCo Contact Chip security and testing
      </a>
    </section>
  )
}

const MODE_ORDER: TransactionMode[] = [
  'online',
  'offline-dda',
  'offline-cda',
  'contactless',
  'mobile-pay',
]

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 2000 },
  { label: '1x', ms: 1000 },
  { label: '2x', ms: 500 },
]

// ---------------------------------------------------------------------------
// TransactionSimulator
// ---------------------------------------------------------------------------

export const TransactionSimulator: React.FC = () => {
  const [selectedMode, setSelectedMode] = useState<TransactionMode>('online')
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speedIndex, setSpeedIndex] = useState(1) // default 1x
  const [quantumExposure, setQuantumExposure] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flow = useMemo(
    () => TRANSACTION_FLOWS.find((f) => f.mode === selectedMode)!,
    [selectedMode]
  )

  const vulnerableCount = flow.quantumVulnerableSteps
  const totalLatency = flow.totalLatencyMs
  const maxLatency = Math.max(...flow.steps.map((s) => s.latencyMs))

  // Auto-play logic
  const advanceStep = useCallback(() => {
    setActiveStepIndex((prev) => {
      if (prev === null) return 0
      const next = prev + 1
      if (next >= flow.steps.length) {
        setIsPlaying(false)
        return prev
      }
      return next
    })
  }, [flow.steps.length])

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearTimeout(timerRef.current)
      return
    }
    timerRef.current = setTimeout(advanceStep, SPEED_OPTIONS[speedIndex].ms)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isPlaying, activeStepIndex, advanceStep, speedIndex])

  const handlePlay = () => {
    if (activeStepIndex !== null && activeStepIndex >= flow.steps.length - 1) {
      // restart from beginning
      setActiveStepIndex(0)
    }
    setIsPlaying(true)
  }

  const handlePause = () => setIsPlaying(false)

  const handleReset = () => {
    setIsPlaying(false)
    setActiveStepIndex(null)
  }

  const handleModeChange = (mode: TransactionMode) => {
    setIsPlaying(false)
    setActiveStepIndex(null)
    setSelectedMode(mode)
  }

  // Determine if a step should be dimmed in quantum exposure mode
  const isStepDimmed = (step: TransactionFlowStep): boolean => {
    return quantumExposure && !step.quantumVulnerable
  }

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-2">
        {MODE_ORDER.map((mode) => (
          <Button
            key={mode}
            variant={selectedMode === mode ? 'gradient' : 'outline'}
            size="sm"
            aria-pressed={selectedMode === mode}
            className="min-h-touch"
            onClick={() => handleModeChange(mode)}
          >
            {TRANSACTION_MODE_LABELS[mode]}
          </Button>
        ))}
      </div>

      {/* Flow description */}
      <div className="glass-panel p-4">
        <h3 className="type-block-title mb-1">{flow.name}</h3>
        <p className="text-sm text-muted-foreground">{flow.description}</p>
      </div>

      {selectedMode === 'online' && <AuthorizationEvidencePractice />}

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-3 text-center">
          <Zap size={18} className="mx-auto text-primary mb-1" />
          <div className="type-stat">{flow.steps.length}</div>
          <div className="text-xs text-muted-foreground">Total Steps</div>
        </div>
        <div className="glass-panel p-3 text-center">
          <ShieldAlert size={18} className="mx-auto text-status-error mb-1" />
          <div className="type-stat text-status-error">{vulnerableCount}</div>
          <div className="text-xs text-muted-foreground">Steps flagged for PQC review</div>
        </div>
        <div className="glass-panel p-3 text-center">
          <Clock size={18} className="mx-auto text-primary mb-1" />
          <div className="type-stat">{totalLatency} ms</div>
          <div className="text-xs text-muted-foreground">Illustrative total latency</div>
        </div>
      </div>

      {/* Playback controls */}
      <div className="flex items-center gap-3 flex-wrap">
        {isPlaying ? (
          <Button variant="outline" size="sm" onClick={handlePause}>
            <Pause size={14} className="mr-1" /> Pause
          </Button>
        ) : (
          <Button variant="gradient" size="sm" onClick={handlePlay}>
            <Play size={14} className="mr-1" /> Play
          </Button>
        )}
        <Button className="max-md:min-h-touch" variant="ghost" size="sm" onClick={handleReset}>
          <RotateCcw size={14} className="mr-1" /> Reset
        </Button>

        {/* Speed control */}
        <div className="flex items-center gap-1 ml-2">
          <span className="text-xs text-muted-foreground mr-1">Speed:</span>
          {SPEED_OPTIONS.map((opt, i) => (
            <Button
              key={opt.label}
              variant={speedIndex === i ? 'secondary' : 'ghost'}
              size="sm"
              className="px-2 py-1 text-xs max-md:min-h-touch"
              onClick={() => setSpeedIndex(i)}
            >
              {opt.label}
            </Button>
          ))}
        </div>

        {/* Quantum exposure toggle */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Quantum Exposure</span>
          <Button
            variant="ghost"
            role="switch"
            aria-checked={quantumExposure}
            aria-label="Quantum exposure"
            onClick={() => setQuantumExposure((p) => !p)}
            className={`max-md:min-h-touch max-md:min-w-touch relative w-10 h-5 rounded-full transition-colors ${
              quantumExposure ? 'bg-status-error' : 'bg-muted'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-foreground transition-transform ${
                quantumExposure ? 'translate-x-5' : ''
              }`}
            />
          </Button>
        </div>
      </div>

      {/* Flow steps */}
      <div className="space-y-2">
        {flow.steps.map((step, index) => {
          const isActive = activeStepIndex === index
          const isPast = activeStepIndex !== null && index < activeStepIndex
          const dimmed = isStepDimmed(step)

          return (
            <div key={step.id}>
              {/* Connection arrow between steps */}
              {index > 0 && (
                <div className="flex justify-center py-1">
                  <ArrowDown size={16} className="text-muted-foreground opacity-40" />
                </div>
              )}

              <div
                role="button"
                tabIndex={0}
                aria-label={`Step ${step.order}: ${step.label}`}
                aria-current={isActive ? 'step' : undefined}
                className={`glass-panel p-4 max-md:min-h-touch transition-all duration-300 cursor-pointer ${
                  isActive ? 'ring-2 ring-primary' : ''
                } ${isPast ? 'opacity-60' : ''} ${dimmed ? 'opacity-30' : ''} ${
                  quantumExposure && step.quantumVulnerable
                    ? 'border-l-4 border-l-status-error'
                    : ''
                }`}
                onClick={() => {
                  if (!isPlaying) setActiveStepIndex(index)
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isPlaying) {
                    e.preventDefault()
                    setActiveStepIndex(index)
                  }
                }}
              >
                <div className="flex items-start gap-3">
                  {/* Step number */}
                  <div className="shrink-0 w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground">
                    {step.order}
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    {/* Label row */}
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="type-block-title">{step.label}</h4>
                      {step.quantumVulnerable ? (
                        <span className="flex items-center gap-1 text-xs text-status-error">
                          <ShieldAlert size={13} /> PQC review
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-status-success">
                          <ShieldCheck size={13} /> Outside this PQC example
                        </span>
                      )}
                    </div>

                    {/* Actor badges */}
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded border ${ACTOR_COLORS[step.fromActor]}`}
                      >
                        {ACTOR_LABELS[step.fromActor]}
                      </span>
                      <span className="text-muted-foreground">&rarr;</span>
                      <span className={`px-2 py-0.5 rounded border ${ACTOR_COLORS[step.toActor]}`}>
                        {ACTOR_LABELS[step.toActor]}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground">{step.description}</p>

                    {/* Crypto & metadata */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      {step.cryptoUsed.length > 0 && (
                        <div className="text-muted-foreground">
                          <span className="font-medium text-secondary">Crypto:</span>{' '}
                          {step.cryptoUsed.join(', ')}
                        </div>
                      )}
                      {step.pqcReplacement && (
                        <div className="text-muted-foreground">
                          <span className="font-medium text-secondary">
                            Illustrative migration option:
                          </span>{' '}
                          {step.pqcReplacement}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{step.dataSize}</span>
                      <span>{step.latencyMs} ms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Latency bar */}
      <div className="glass-panel p-4 space-y-3">
        <h3 className="type-block-title flex items-center gap-2">
          <AlertTriangle size={14} className="text-status-warning" />
          Latency Contribution
        </h3>
        <div className="space-y-2">
          {flow.steps.map((step) => {
            const pct = maxLatency > 0 ? (step.latencyMs / maxLatency) * 100 : 0
            return (
              <div key={step.id} className="flex items-center gap-2 text-xs">
                <span className="w-6 text-right text-muted-foreground font-mono">{step.order}</span>
                <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      step.quantumVulnerable ? 'bg-status-error' : 'bg-primary'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-12 text-right text-muted-foreground">{step.latencyMs} ms</span>
              </div>
            )
          })}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        These primitive tests operate on sample data. Card and terminal profiles need their own
        interoperability and approval evidence.
      </p>
      <KatValidationPanel
        specs={EMV_KAT_SPECS}
        label="EMV Payment PQC Known Answer Tests"
        authorityNote="EMVCo · FIPS 204 · FIPS 186-5 · SP 800-38D"
      />
    </div>
  )
}
