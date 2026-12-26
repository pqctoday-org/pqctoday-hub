// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState, useCallback } from 'react'
import {
  User,
  Key,
  FileCheck,
  PenLine,
  Database,
  Trash2,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { SIGSTORE_STEPS } from '../constants'

/** Map icon string names to actual components */
const ICON_MAP: Record<string, React.FC<{ size?: number; className?: string }>> = {
  User,
  Key,
  FileCheck,
  PenLine,
  Database,
  Trash2,
  CheckCircle,
}

/** Generate realistic-looking hex string */
function generateHex(bytes: number): string {
  const chars = '0123456789abcdef'
  let result = ''
  for (let i = 0; i < bytes * 2; i++) {
    result += chars[Math.floor(Math.random() * 16)]
  }
  return result
}

interface LogEntry {
  uuid: string
  logIndex: number
  body: string
  integratedTime: string
  logID: string
  artifactHash: string
}

function generateLogEntry(): LogEntry {
  return {
    uuid: generateHex(32),
    logIndex: Math.floor(Math.random() * 90000000) + 10000000,
    body: generateHex(256),
    integratedTime: new Date().toISOString(),
    logID: generateHex(32),
    artifactHash: generateHex(32),
  }
}

const STEP_DETAILS: Record<number, { classical: string; pqc: string; detail: string }> = {
  1: {
    classical: 'OIDC identity token (a signed JWT)',
    pqc: 'OIDC identity token (a signed JWT)',
    detail:
      'The developer logs in via GitHub/Google/Microsoft OIDC. The identity provider issues a JWT that Fulcio uses to bind an identity to a certificate. This step is algorithm-agnostic.',
  },
  2: {
    classical: 'ECDSA P-256 keypair (ephemeral, in memory)',
    pqc: 'ML-DSA-65 keypair (ephemeral, in memory)',
    detail:
      'A short-lived keypair is generated in memory on the signing machine. The private key is destroyed shortly after signing. Private key: ECDSA P-256 = 32 B, ML-DSA-65 = 4,032 B. The ML-DSA-65 public key is 1,952 B.',
  },
  3: {
    classical: 'X.509 cert with ECDSA P-256 public key',
    pqc: 'X.509 cert with ML-DSA-65 public key',
    detail:
      'Fulcio issues a certificate binding the OIDC identity (e.g., "name@example.com") to the ephemeral public key. The certificate is short-lived (valid for 10 minutes) and published to a certificate transparency log.',
  },
  4: {
    classical: 'ECDSA signature (64 B)',
    pqc: 'ML-DSA-65 signature (3,309 B)',
    detail:
      'The artifact (e.g., container image, npm package) is signed with the ephemeral private key. With ECDSA P-256 the artifact is hashed (SHA-256) and the hash is signed. Sigstore lists ML-DSA only in its pure form, which signs the message itself. This is the core signing operation.',
  },
  5: {
    classical: 'Rekor entry with ECDSA signature (about 200 B, certificate not counted; estimate)',
    pqc: 'Rekor entry with ML-DSA-65 signature (3,309 B + ~300 B ≈ 3,600 B, certificate not counted; estimate)',
    detail:
      'The signature, certificate, and artifact hash are recorded in Rekor, an immutable, append-only transparency log. Each entry gets a unique log index and UUID. Once recorded, the entry cannot be modified or deleted.',
  },
  6: {
    classical: 'ECDSA private key securely erased',
    pqc: 'ML-DSA-65 private key securely erased',
    detail:
      "The ephemeral private key is destroyed shortly after signing, so there is no long-term artifact-signing key to protect, rotate, or revoke. The certificate expires within minutes; the transparency log's signed timestamp lets a verifier check later that the signature was made while the certificate was valid.",
  },
  7: {
    classical:
      'Verify ECDSA sig + expected identity and issuer + cert chain to trust root + Rekor inclusion',
    pqc: 'Verify ML-DSA-65 sig + expected identity and issuer + cert chain to trust root + Rekor inclusion',
    detail:
      "Verification checks four things: (1) the signature is valid for the artifact under the public key in the certificate; (2) the certificate's identity and OIDC issuer match the identity and issuer the verifier expects, which the verifier must supply as policy (for example cosign's --certificate-identity and --certificate-oidc-issuer); (3) the certificate chains to Fulcio's root, taken from a trust root that verifiers must obtain and keep current (Sigstore distributes it, with Rekor's public key, using TUF); and (4) the Rekor entry carries an inclusion proof and a signed timestamp showing the signature was made while the short-lived certificate was valid. Keyless signing removes long-lived artifact-signing keys; it does not remove trust-root distribution or the need for an identity policy.",
  },
}

export const SigstoreFlow: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0)
  const [compareMode, setCompareMode] = useState<'classical' | 'pqc'>('pqc')
  const [logEntry, setLogEntry] = useState<LogEntry | null>(null)
  const [showLogEntry, setShowLogEntry] = useState(false)

  const currentSigstoreStep = SIGSTORE_STEPS[activeStep]
  const stepDetail = STEP_DETAILS[currentSigstoreStep.step]

  const handleNext = useCallback(() => {
    if (activeStep < SIGSTORE_STEPS.length - 1) {
      setActiveStep((prev) => prev + 1)
      // Generate log entry when reaching the transparency log step
      if (activeStep + 1 === 4) {
        setLogEntry(generateLogEntry())
      }
    }
  }, [activeStep])

  const handlePrev = useCallback(() => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1)
    }
  }, [activeStep])

  const handleReset = () => {
    setActiveStep(0)
    setLogEntry(null)
    setShowLogEntry(false)
  }

  const selectStep = (idx: number) => {
    setActiveStep(idx)
    if (idx >= 4 && !logEntry) {
      setLogEntry(generateLogEntry())
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Sigstore Keyless Signing Flow</h3>
        <p className="text-sm text-muted-foreground">
          Step through the 7 stages of Sigstore keyless signing. Compare how classical ECDSA and PQC
          ML-DSA-65 differ at each stage.
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="ghost"
          onClick={() => setCompareMode('classical')}
          className={`max-md:min-h-touch flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            compareMode === 'classical'
              ? 'bg-warning/20 text-warning border border-warning/50'
              : 'bg-muted/50 text-muted-foreground border border-border hover:border-warning/30'
          }`}
        >
          Classical (ECDSA P-256)
        </Button>
        <Button
          variant="ghost"
          onClick={() => setCompareMode('pqc')}
          className={`max-md:min-h-touch flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            compareMode === 'pqc'
              ? 'bg-success/20 text-success border border-success/50'
              : 'bg-muted/50 text-muted-foreground border border-border hover:border-success/30'
          }`}
        >
          PQC (ML-DSA-65)
        </Button>
      </div>

      {/* Vertical Stepper */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="space-y-1">
          {SIGSTORE_STEPS.map((step, idx) => {
            const StepIcon = ICON_MAP[step.icon] ?? CheckCircle
            const isActive = idx === activeStep
            const isCompleted = idx < activeStep

            return (
              <div key={step.step} className="flex items-stretch gap-3">
                {/* Vertical line + icon */}
                <div className="flex flex-col items-center">
                  <Button
                    variant="ghost"
                    onClick={() => selectStep(idx)}
                    className={`max-md:min-h-touch max-md:min-w-touch w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors shrink-0 ${
                      isActive
                        ? 'border-primary text-primary bg-primary/10'
                        : isCompleted
                          ? 'border-success text-success bg-success/10'
                          : 'border-border text-muted-foreground bg-muted/50'
                    }`}
                    aria-label={`Step ${step.step}: ${step.title}`}
                  >
                    {isCompleted ? <CheckCircle size={14} /> : <StepIcon size={14} />}
                  </Button>
                  {idx < SIGSTORE_STEPS.length - 1 && (
                    <div
                      className={`w-0.5 flex-1 min-h-[16px] ${
                        isCompleted ? 'bg-success/50' : 'bg-border'
                      }`}
                    />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0 pb-4">
                  <Button
                    variant="ghost"
                    onClick={() => selectStep(idx)}
                    className="h-auto whitespace-normal flex-col items-start text-left w-full max-md:min-h-touch"
                  >
                    <div
                      className={`text-sm font-bold ${
                        isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-foreground'
                      }`}
                    >
                      {step.step}. {step.title}
                    </div>
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  </Button>

                  {/* Expanded detail for active step */}
                  {isActive && stepDetail && (
                    <div className="mt-2 space-y-2">
                      <div
                        className={`rounded-lg p-3 border ${
                          compareMode === 'pqc'
                            ? 'bg-success/5 border-success/20'
                            : 'bg-warning/5 border-warning/20'
                        }`}
                      >
                        <div className="text-xs font-bold text-foreground mb-1">
                          {compareMode === 'pqc' ? 'PQC (ML-DSA-65)' : 'Classical (ECDSA P-256)'}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          {compareMode === 'pqc' ? stepDetail.pqc : stepDetail.classical}
                        </p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3 border border-border">
                        <p className="text-xs text-muted-foreground">{stepDetail.detail}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={activeStep === 0}
          className="text-sm"
        >
          <ChevronLeft size={14} className="mr-1" /> Previous
        </Button>
        <Button variant="ghost" onClick={handleReset} className="text-sm max-md:min-h-touch">
          <RotateCcw size={14} className="mr-1" /> Reset
        </Button>
        <Button
          variant="outline"
          onClick={handleNext}
          disabled={activeStep === SIGSTORE_STEPS.length - 1}
          className="text-sm"
        >
          Next <ChevronRight size={14} className="ml-1" />
        </Button>
      </div>

      {/* Transparency Log Entry */}
      {logEntry && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Database size={16} className="text-primary" />
              <h4 className="type-block-title">Rekor Transparency Log Entry</h4>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-3 border border-border space-y-1 text-xs">
            <div>
              <span className="text-muted-foreground">UUID:</span>{' '}
              <span className="font-mono text-foreground">{logEntry.uuid}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Log Index:</span>{' '}
              <span className="font-mono text-foreground">
                {logEntry.logIndex.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Integrated Time:</span>{' '}
              <span className="font-mono text-foreground">{logEntry.integratedTime}</span>
            </div>
          </div>

          <Expander
            compact
            title="Rekor entry details"
            open={showLogEntry}
            onOpenChange={setShowLogEntry}
            className="mt-3"
          >
            {showLogEntry && (
              <div className="mt-1 bg-background rounded-lg p-3 border border-border font-mono type-code text-foreground">
                <div className="text-muted-foreground mb-2">
                  # rekor-cli get --uuid {logEntry.uuid.slice(0, 16)}...
                </div>
                <div className="space-y-1">
                  <div>
                    <span className="text-primary">LogIndex:</span> {logEntry.logIndex}
                  </div>
                  <div>
                    <span className="text-primary">RekordObj:</span>
                  </div>
                  <div className="ml-4">
                    <span className="text-primary">Hash:</span>
                  </div>
                  <div className="ml-8">
                    <span className="text-muted-foreground">Algorithm:</span> sha256
                  </div>
                  <div className="ml-8">
                    <span className="text-muted-foreground">Value:</span> {logEntry.artifactHash}
                  </div>
                  <div className="ml-4">
                    <span className="text-primary">Signature:</span>
                  </div>
                  <div className="ml-8">
                    <span className="text-muted-foreground">Format:</span>{' '}
                    {compareMode === 'pqc' ? 'ml-dsa-65' : 'x509'}
                  </div>
                  <div className="ml-8">
                    <span className="text-muted-foreground">Content:</span>{' '}
                    {compareMode === 'pqc' ? '3,309 B' : '64 B'}
                  </div>
                  <div className="ml-4">
                    <span className="text-primary">PublicKey:</span>
                  </div>
                  <div className="ml-8">
                    <span className="text-muted-foreground">Content:</span>{' '}
                    {compareMode === 'pqc' ? '1,952 B (ML-DSA-65)' : '65 B (ECDSA P-256)'}
                  </div>
                  <div>
                    <span className="text-primary">IntegratedTime:</span> {logEntry.integratedTime}
                  </div>
                  <div>
                    <span className="text-primary">LogID:</span> {logEntry.logID.slice(0, 32)}...
                  </div>
                </div>
              </div>
            )}
          </Expander>
        </div>
      )}

      {/* Size Comparison */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-block-title mb-3">Classical vs PQC Sigstore: Size Impact</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-2 text-muted-foreground font-medium">Component</th>
                <th className="text-right p-2 font-bold">
                  <span className="text-warning">ECDSA P-256</span>
                </th>
                <th className="text-right p-2 font-bold">
                  <span className="text-success">ML-DSA-65</span>
                </th>
                <th className="text-right p-2 text-muted-foreground font-medium">Increase</th>
              </tr>
            </thead>
            <tbody>
              {[
                { component: 'Public Key (SEC 1 uncompressed for ECDSA)', ecdsa: 65, mldsa: 1952 },
                { component: 'Signature', ecdsa: 64, mldsa: 3309 },
                { component: 'Certificate (estimate)', ecdsa: 600, mldsa: 6000 },
                {
                  component:
                    'Rekor Entry (signature + metadata, certificate not counted; estimate)',
                  ecdsa: 200,
                  mldsa: 3600,
                },
              ].map((row) => (
                <tr key={row.component} className="border-b border-border/50">
                  <td className="p-2 text-foreground font-medium">{row.component}</td>
                  <td className="p-2 text-right font-mono text-xs text-foreground">
                    {row.ecdsa.toLocaleString()} B
                  </td>
                  <td className="p-2 text-right font-mono text-xs text-foreground">
                    {row.mldsa.toLocaleString()} B
                  </td>
                  <td className="p-2 text-right font-mono text-xs text-muted-foreground">
                    {(row.mldsa / row.ecdsa).toFixed(1)}x
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="type-small text-muted-foreground mt-2">
          Rekor log storage grows with every entry, and the certificate recorded with each entry
          adds to the figures in the last row. For individual developers, the difference is
          negligible &mdash; signing and verification remain sub-second.
        </p>
      </div>

      {/* Key Advantage */}
      <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
        <div className="text-xs font-bold text-primary mb-2">
          What Sigstore Changes in a PQC Migration
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-muted-foreground">
          <div>
            <strong className="text-foreground">Traditional code signing:</strong> Every developer
            manages long-term private keys, so PQC migration means generating new keys, updating
            signing configurations, and distributing new public keys or certificates.
          </div>
          <div>
            <strong className="text-foreground">Sigstore keyless signing:</strong> Developers hold
            no long-term artifact-signing keys to replace, because each signature uses an ephemeral
            key. Migration is still not automatic: the signing client must generate keys and request
            certificates for the new algorithm, Fulcio and Rekor must support it, and verifiers must
            support it and obtain updated trust roots and an identity policy. Signatures already
            made stay as they were.
          </div>
        </div>
      </div>

      {/* Educational note */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Note:</strong> This walkthrough simulates the Sigstore keyless signing flow with
          realistic data structures. Sigstore is backed by the OpenSSF under the Linux Foundation.
          The ML-DSA-65 view illustrates how a post-quantum flow could look; check Sigstore&apos;s
          documentation for what it currently supports. The transparency log entries shown are for
          educational purposes only.
        </p>
      </div>
    </div>
  )
}
