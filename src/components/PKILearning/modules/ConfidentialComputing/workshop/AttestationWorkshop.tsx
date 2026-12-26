// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import {
  Play,
  Pause,
  SkipBack,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ShieldAlert,
  Shield,
  Info,
} from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Button } from '@/components/ui/button'
import { ATTESTATION_FLOWS } from '../data/attestationData'
import { ACTOR_LABELS, ACTOR_COLORS } from '../data/ccConstants'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { AmdSnpReportVerifier } from './AmdSnpReportVerifier'
import { TagChip, RoleButton } from '@/components/grammar'

// These four checks run generic algorithm operations on the engine. None of them parses an
// attestation quote, verifies a certificate chain, appraises a measurement, runs DICE or uses
// hardware sealing, so each label says only what the operation does.
const CC_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'cc-attestation-sign',
    useCase: 'ML-DSA-65 sign and verify of a sample text message (not a quote)',
    standard: 'FIPS 204',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    kind: { type: 'mldsa-functional', variant: 65 },
    message: 'Sample text message for an ML-DSA-65 round trip (not a TEE quote)',
  },
  {
    id: 'cc-enclave-kem',
    useCase: 'ML-KEM-768 encapsulate and decapsulate round trip (not enclave provisioning)',
    standard: 'FIPS 203',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/203/final',
    kind: { type: 'mlkem-encap-roundtrip', variant: 768 },
  },
  {
    id: 'cc-measurement-hash',
    useCase: 'SHA-256 digest of an ACVP test vector (not an enclave measurement)',
    standard: 'FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 2 },
  },
  {
    id: 'cc-sealing-kwp',
    useCase: 'AES-KWP wrap and unwrap of a generic secret (not hardware sealing)',
    standard: 'RFC 5649 + SP 800-38F',
    referenceUrl: 'https://www.rfc-editor.org/rfc/rfc5649',
    kind: { type: 'aes-kwp-wrap' },
  },
]

export const AttestationWorkshop: React.FC = () => {
  const [selectedFlowId, setSelectedFlowId] = useState(ATTESTATION_FLOWS[0].id)
  const [currentStep, setCurrentStep] = useState(-1) // -1 = not started
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const flow = useMemo(
    () => ATTESTATION_FLOWS.find((f) => f.id === selectedFlowId) ?? ATTESTATION_FLOWS[0],
    [selectedFlowId]
  )

  const flowItems = useMemo(() => ATTESTATION_FLOWS.map((f) => ({ id: f.id, label: f.name })), [])

  const vulnerableStepCount = useMemo(
    () => flow.steps.filter((s) => s.quantumVulnerable).length,
    [flow]
  )

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  // Auto-advance logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          const next = prev + 1
          if (next >= flow.steps.length) {
            setIsRunning(false)
            if (intervalRef.current) clearInterval(intervalRef.current)
            return flow.steps.length - 1
          }
          return next
        })
      }, 1500)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isRunning, flow.steps.length])

  const handleFlowChange = useCallback((id: string) => {
    setSelectedFlowId(id)
    setCurrentStep(-1)
    setIsRunning(false)
  }, [])

  const handleRunPause = useCallback(() => {
    if (isRunning) {
      setIsRunning(false)
    } else {
      // If at end, restart from beginning
      if (currentStep >= flow.steps.length - 1) {
        setCurrentStep(-1)
      }
      setIsRunning(true)
    }
  }, [isRunning, currentStep, flow.steps.length])

  const handleReset = useCallback(() => {
    setIsRunning(false)
    setCurrentStep(-1)
  }, [])

  const handlePrevious = useCallback(() => {
    setIsRunning(false)
    setCurrentStep((prev) => Math.max(-1, prev - 1))
  }, [])

  const handleNext = useCallback(() => {
    setIsRunning(false)
    setCurrentStep((prev) => Math.min(flow.steps.length - 1, prev + 1))
  }, [flow.steps.length])

  const getStepStatus = (stepIndex: number): 'completed' | 'current' | 'future' => {
    if (stepIndex < currentStep) return 'completed'
    if (stepIndex === currentStep) return 'current'
    return 'future'
  }

  const getStepBorderClass = (status: 'completed' | 'current' | 'future'): string => {
    switch (status) {
      case 'completed':
        return 'border-status-success'
      case 'current':
        return 'border-primary ring-2 ring-primary/30'
      case 'future':
        return 'border-border'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Attestation Flow Simulator</h3>
        <p className="text-sm text-muted-foreground">
          Step through the stages of real attestation protocols to understand how TEEs prove their
          identity to relying parties. The stepper only displays each flow; the AMD SEV-SNP
          verification below it is the part that runs real checks on real evidence.
          Quantum-vulnerable steps are highlighted with PQC replacement recommendations.
        </p>
      </div>

      {/* Flow Selector */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <FilterDropdown
          items={flowItems}
          selectedId={selectedFlowId}
          onSelect={handleFlowChange}
          label="Attestation Flow"
          defaultLabel="Select Flow"
          defaultIcon={<Shield size={16} className="text-primary" />}
          noContainer
        />
      </div>

      {/* Certificate Chain Info */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-eyebrow mb-3">Flow Configuration</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">Root of Trust:</span>
            <div className="font-mono text-foreground mt-0.5">{flow.rootOfTrust}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Signing Algorithm:</span>
            <div className="font-mono text-foreground mt-0.5">{flow.signingAlgorithm}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Hash Algorithm:</span>
            <div className="font-mono text-foreground mt-0.5">{flow.hashAlgorithm}</div>
          </div>
        </div>
        {flow.pqcMigrationNotes && (
          <div className="mt-3 text-xs text-muted-foreground bg-muted/50 rounded p-2 border border-border">
            <Info size={12} className="inline mr-1 text-primary" />
            {flow.pqcMigrationNotes}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="sm" onClick={handleReset} disabled={currentStep === -1}>
          <SkipBack size={14} className="mr-1" />
          Reset
        </Button>
        <Button variant="outline" size="sm" onClick={handlePrevious} disabled={currentStep <= -1}>
          <ChevronLeft size={14} className="mr-1" />
          Previous
        </Button>
        <RoleButton emphasis="primary" dense onClick={handleRunPause}>
          {isRunning ? (
            <>
              <Pause size={14} className="mr-1" />
              Pause
            </>
          ) : (
            <>
              <Play size={14} className="mr-1" />
              {currentStep >= flow.steps.length - 1 ? 'Restart' : 'Run Attestation'}
            </>
          )}
        </RoleButton>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentStep >= flow.steps.length - 1}
        >
          Next
          <ChevronRight size={14} className="ml-1" />
        </Button>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-1">
        {flow.steps.map((step, idx) => {
          const status = getStepStatus(idx)
          return (
            <div key={step.id} className="flex items-center">
              <div
                className={`w-3 h-3 rounded-full border-2 transition-colors ${
                  status === 'completed'
                    ? 'bg-status-success border-status-success'
                    : status === 'current'
                      ? 'bg-primary border-primary'
                      : 'bg-muted border-border'
                }`}
              />
              {idx < flow.steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 ${
                    status === 'completed' ? 'bg-status-success' : 'bg-border'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {flow.steps.map((step, idx) => {
          const status = getStepStatus(idx)
          const borderClass = getStepBorderClass(status)

          return (
            <div
              key={step.id}
              className={`rounded-2xl border border-border bg-card p-4 border-2 transition-all ${borderClass} ${
                status === 'future' ? 'border-dashed' : ''
              }`}
            >
              {/* Step Header */}
              <div className="flex items-center justify-between mb-2">
                <span className="type-code font-mono text-muted-foreground">Step {step.order}</span>
                {/* Actor Badge */}
                <TagChip className={`px-2 py-0.5 rounded border ${ACTOR_COLORS[step.actor]}`}>
                  {ACTOR_LABELS[step.actor]}
                </TagChip>
              </div>

              {/* Step Label */}
              <h5 className="type-block-title mb-2">{step.label}</h5>

              {/* Description */}
              <p className="text-xs text-muted-foreground mb-3">{step.description}</p>

              {/* Crypto Used */}
              <div className="mb-2">
                <span className="type-small font-bold text-muted-foreground">Crypto:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {step.cryptoUsed.map((algo) => (
                    <span
                      key={algo}
                      className="type-code px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono"
                    >
                      {algo}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quantum Vulnerability */}
              {step.quantumVulnerable && (
                <div className="bg-status-error/10 border border-status-error/30 rounded p-2 mt-2">
                  <div className="flex items-center gap-1 mb-1">
                    <ShieldAlert size={12} className="text-status-error" />
                    <span className="type-small font-bold text-status-error">
                      Quantum Vulnerable
                    </span>
                  </div>
                  {step.pqcReplacement && (
                    <span className="type-small text-foreground">
                      PQC Replacement:{' '}
                      <span className="font-mono font-bold text-primary">
                        {step.pqcReplacement}
                      </span>
                    </span>
                  )}
                </div>
              )}

              {/* Data Exchanged */}
              <div className="mt-2 type-small">
                <span className="text-muted-foreground">Data:</span>{' '}
                <span className="font-mono text-foreground">{step.dataExchanged}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quantum Vulnerability Summary */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={16} className="text-status-warning" />
          <h4 className="type-block-title">Quantum Vulnerability Summary</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">Vulnerable Steps:</span>{' '}
            <span className="font-bold text-status-error">
              {vulnerableStepCount} of {flow.steps.length}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">PQC Migration Status:</span>{' '}
            <span className="font-bold text-foreground capitalize">
              {flow.pqcMigrationStatus.replace('-', ' ')}
            </span>
          </div>
        </div>

        {flow.steps.some((s) => s.quantumVulnerable) && (
          <div className="mt-3 bg-status-warning/10 border border-status-warning/30 rounded p-3">
            <div className="flex items-start gap-2">
              <ShieldAlert size={14} className="text-status-warning shrink-0 mt-0.5" />
              <div className="text-xs text-foreground">
                <strong>Forgery Warning:</strong> Attestation flows using ECDSA signatures are
                quantum vulnerable. Once a cryptographically relevant quantum computer is available,
                an adversary can forge attestation evidence and impersonate legitimate enclaves.
                This is a signature-forgery risk, not harvest-now-decrypt-later, which concerns
                encrypted data (NIST IR 8547, final, October 2026).
              </div>
            </div>
          </div>
        )}

        {/* Per-step vulnerability list */}
        <div className="mt-3 space-y-1">
          {flow.steps
            .filter((s) => s.quantumVulnerable)
            .map((step) => (
              <div key={step.id} className="flex items-center gap-2 text-xs">
                <ShieldAlert size={10} className="text-status-error shrink-0" />
                <span className="text-muted-foreground">
                  Step {step.order}: {step.label}
                </span>
                {step.pqcReplacement && (
                  <span className="font-mono text-primary type-code">{step.pqcReplacement}</span>
                )}
              </div>
            ))}
        </div>
      </div>

      {/* Educational Disclaimer */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Note:</strong> Attestation flows are simplified for educational purposes. Real
          implementations include additional error handling, retry logic, certificate caching, and
          collateral management. The PQC replacements shown are this lesson&apos;s suggestions,
          based on NIST FIPS 203/204. Intel plans ML-DSA attestation for TDX, not for SGX; we found
          no published plan from AMD, Arm or AWS.
        </p>
      </div>

      <AmdSnpReportVerifier />

      <KatValidationPanel
        specs={CC_KAT_SPECS}
        label="Algorithm checks used in attestation systems"
        authorityNote="FIPS 203 · FIPS 204 · FIPS 180-4 · RFC 5649. Algorithm checks only: they do not parse a quote, verify a certificate chain, run TCG DICE or seal anything."
      />
    </div>
  )
}
