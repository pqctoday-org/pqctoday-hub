// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import React, { useEffect, useRef, useState } from 'react'
import { useSkippedSteps } from '@/components/PKILearning/common/useSkippedSteps'
import {
  FileKey,
  Key,
  ShieldCheck,
  FilePlus,
  Shield,
  FileCheck,
  FileSearch,
  XCircle,
  GitBranch,
  Globe,
  BarChart2,
} from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { PKIIntroduction } from './components/PKIIntroduction'
import { PKIExercises } from './components/PKIExercises'
import { WorkshopStepHeader } from '../../common/WorkshopStepHeader'
import { OptionalReferenceBadge } from '../../common/LearnPathPicker'
import { WorkshopStartOver, WorkshopStepFooter } from '../../common/WorkshopStepNav'
import { CSRGenerator } from './CSRGenerator'
import { RootCAGenerator } from './RootCAGenerator'
import { CertSigner } from './CertSigner'
import { CertParser } from './CertParser'
import { CRLGenerator } from './CRLGenerator'
import { MTCComparison } from './MTCComparison'
import { AcmePqcWalkthrough } from './AcmePqcWalkthrough'
import { CertCapacityCalculator } from './CertCapacityCalculator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { Expander, LearningFrame, RoleButton } from '@/components/grammar'
import { PlaygroundNextStep } from '@/components/Playground/components/PlaygroundNextStep'
import manifest from './manifest'
import { useSyncedToolStep } from '@/components/Playground/toolFrame/toolAddress'

const ARTIFACT_GROUPS = [
  {
    key: 'csrs' as const,
    label: 'CSRs',
    Icon: FileKey,
    colorClass: 'text-primary',
    bgClass: 'bg-primary/10',
  },
  {
    key: 'keys' as const,
    label: 'Keys',
    Icon: ShieldCheck,
    colorClass: 'text-accent',
    bgClass: 'bg-accent/10',
  },
  {
    key: 'certs' as const,
    label: 'Certs',
    Icon: Key,
    colorClass: 'text-status-success',
    bgClass: 'bg-status-success/10',
  },
]

const ArtifactSummaryStrip: React.FC = () => {
  const { artifacts } = useModuleStore()
  const [expanded, setExpanded] = useState(false)

  const csrs = artifacts.csrs
  const keys = artifacts.keys
  const certs = artifacts.certificates
  const total = csrs.length + keys.length + certs.length

  if (total === 0) return null

  const groups = [
    {
      ...ARTIFACT_GROUPS[0],
      items: csrs.map((c) => ({ id: c.id, name: c.name, detail: '' })),
    },
    {
      ...ARTIFACT_GROUPS[1],
      items: keys.map((k) => ({ id: k.id, name: k.name, detail: k.algorithm })),
    },
    {
      ...ARTIFACT_GROUPS[2],
      items: certs.map((c) => ({ id: c.id, name: c.name, detail: '' })),
    },
  ]

  return (
    <div className="mb-4 overflow-hidden">
      <Expander
        title={
          <div className="flex items-center gap-1 flex-wrap">
            <span className="type-eyebrow text-muted-foreground mr-2">Session Artifacts</span>
            {groups.map((g) => (
              <div
                key={g.label}
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${g.bgClass}`}
              >
                <g.Icon size={11} className={g.colorClass} />
                <span className={`text-xs font-bold ${g.colorClass}`}>{g.items.length}</span>
                <span className="text-xs text-muted-foreground">{g.label}</span>
              </div>
            ))}
          </div>
        }
        open={expanded}
        onOpenChange={setExpanded}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border border-t border-border">
          {groups.map((g) => (
            <div key={g.label} className="p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <g.Icon size={12} className={g.colorClass} />
                <span className="type-block-title text-foreground">{g.label}</span>
                <span className="text-xs text-muted-foreground ml-auto">{g.items.length}</span>
              </div>
              {g.items.length === 0 ? (
                <p className="text-xs text-muted-foreground/50 italic">None yet</p>
              ) : (
                <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                  {g.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5 min-w-0">
                      <span className="text-xs font-mono text-foreground/80 break-words">
                        {item.name}
                      </span>
                      {item.detail && (
                        <span className="text-xs text-muted-foreground shrink-0">
                          · {item.detail}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Expander>
    </div>
  )
}

const MODULE_ID = 'pki-workshop'
const OPTIONAL_STEP_IDS = new Set(
  (manifest.workshopSteps ?? []).filter((step) => step.optional).map((step) => step.id)
)

const ALL_PARTS: WorkshopPart[] = [
  {
    id: 'csr',
    title: 'Step 1: Generate CSR',
    description: 'Create a Certificate Signing Request using a key pair.',
    icon: FilePlus,
    frame: {
      shows:
        'A key pair and a signed PKCS#10 request generated by OpenSSL in the browser, for the algorithm and subject you choose.',
      limits:
        "OpenSSL runs for real here, but the key and request stay in the browser and prove nothing about who owns the name. Whether a request is accepted depends on a CA's own policy.",
      withYourTools:
        'Generate a request in your own tools with openssl req -new -key key.pem -out req.csr, then read it back with openssl req -in req.csr -noout -text -verify.',
    },
  },
  {
    id: 'root-ca',
    title: 'Step 2: Create Root CA',
    description: 'Generate a self-signed Root Certificate Authority.',
    icon: Shield,
    frame: {
      shows:
        'A self-signed root certificate created by OpenSSL with CA:TRUE basic constraints, in the algorithm you pick.',
      limits:
        'This root is a throwaway workshop root saved only in this browser, with no offline key storage, key ceremony or policy. Do not use it to issue anything real.',
      withYourTools:
        'Inspect a root from your own trust store with openssl x509 -in root.pem -noout -text, and check its basic constraints, key usage and validity period.',
    },
  },
  {
    id: 'sign',
    title: 'Step 3: Certificate Issuance',
    description: 'Use your Root CA to sign the CSR from Step 1.',
    icon: FileCheck,
    frame: {
      shows:
        "Your workshop root checking the Step 1 request's signature and issuing a certificate for its key.",
      limits:
        "The CA verifies only the request signature and that the chosen key usage fits the request's key type, with no approval workflow or identity check. Extensions come from the sample profile, not from your own CA's template.",
      withYourTools:
        'Issue a test certificate yourself with openssl x509 -req -in req.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out leaf.crt -days 365 -sha256, and pass an extension file for anything beyond defaults.',
    },
  },
  {
    id: 'parse',
    title: 'Step 4: Parse Certificate',
    description: 'Inspect the details of your generated certificate.',
    icon: FileSearch,
    frame: {
      shows:
        'A certificate decoded field by field, with a chain check against a sample issuer and an optional CRL check at the current time.',
      limits:
        'The chain check is a direct sample test against the issuer and full CRL you select. It does not cover OCSP, path building across intermediates, or any policy of your own relying party.',
      withYourTools:
        'Decode a certificate from your own estate with openssl x509 -in cert.pem -noout -text, then run openssl verify -CAfile ca.pem cert.pem and read the failure it gives.',
    },
  },
  {
    id: 'revoke',
    title: 'Step 5: Revocation (CRL)',
    description:
      'Queue certificates for revocation and generate a signed Certificate Revocation List (CRL) for your Root CA.',
    icon: XCircle,
    frame: {
      shows:
        'A certificate revocation list signed by your workshop root, with entries you can queue for revocation and a decoded view of the result.',
      limits:
        'The CRL number starts from a random value, where a real CA stores and increments it. A CRL tells nothing about OCSP or about how soon relying parties fetch it.',
      withYourTools:
        'Generate and read a CRL from a test CA with openssl ca -gencrl -config ca.cnf -out ca.crl and openssl crl -in ca.crl -noout -text, then check a revoked certificate with openssl verify -crl_check.',
    },
  },
  {
    id: 'mtc',
    title: 'Step 6: MTC Comparison',
    description: 'Compare traditional certificate chains with Merkle Tree Certificates.',
    icon: GitBranch,
    frame: {
      shows:
        'A byte-count comparison of a traditional chain against a Merkle Tree Certificate for the algorithm you select, with the reduction in percent.',
      limits:
        'The sizes come from fixed constants for each algorithm and a draft-based batch assumption, not from a running Merkle Tree CA. Real figures depend on batch size and the final specification.',
      withYourTools:
        'Measure your own chain by exporting each certificate in DER form and adding up the byte counts, then compare that total with the signature sizes in this table and the public-key sizes in the cards above it.',
    },
  },
  {
    id: 'acme',
    title: 'Step 7: ACME + PQC',
    description:
      'Explore simulated ACME transport and generate a real ML-DSA-65 sample CSR with its matching public key.',
    icon: Globe,
    frame: {
      shows:
        'An ACME flow with a real ML-DSA-65 key, its public key and a self-checked PKCS#10 request for example.com.',
      limits:
        "Only the key and the request are real. Account requests, challenges, HTTP exchanges and the CA's answers are scripted, and nothing here proves control of a domain or issues a certificate.",
      withYourTools:
        'Generate a post-quantum request with openssl genpkey -algorithm ML-DSA-65 and openssl req -new, then ask your ACME CA whether it accepts that key type.',
    },
  },
  {
    id: 'capacity',
    title: 'Step 8: Cert Capacity',
    description:
      'Estimate certificate-related TLS payload and annual leaf issuance storage for classical and PQC chains (no CPU prediction).',
    icon: BarChart2,
    frame: {
      shows:
        'An estimate of the certificate bytes in a TLS chain and the yearly leaf-issuance storage for classical and ML-DSA chains.',
      limits:
        'The model uses published key and signature sizes plus an illustrative template allowance. It leaves out handshake framing, OCSP, SCT and client authentication, and it predicts no latency or CPU cost.',
      withYourTools:
        'Capture your own chain with openssl s_client -connect host:443 -showcerts, convert each certificate with openssl x509 -outform DER, and count the bytes to calibrate the model.',
    },
  },
]

interface PKIWorkshopProps {
  /** When true: renders only the 5-step workshop panel (no module tabs, no Step 6+). */
  playgroundMode?: boolean
  initialStep?: number
}

export const PKIWorkshop: React.FC<PKIWorkshopProps> = ({
  playgroundMode = false,
  initialStep = 0,
}) => {
  const parts = playgroundMode ? ALL_PARTS.slice(0, 5) : ALL_PARTS

  // Learn uses the shell's step state, including its URL and embedded step.
  // The standalone five-step Playground keeps its own local state.
  const [playgroundStep, setPlaygroundStep] = useSyncedToolStep(parts.length, initialStep)
  const { updateModuleProgress, markStepComplete, resetModuleProgress } = useModuleStore()
  const [workshopRevision, setWorkshopRevision] = useState(0)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const resetBarRef = useRef<HTMLDivElement>(null)
  const pendingResetFocusRef = useRef<'confirm' | 'start-over' | null>(null)
  useEffect(() => {
    if (!confirmingReset) return
    const timer = window.setTimeout(() => {
      if (resetBarRef.current?.contains(document.activeElement)) {
        pendingResetFocusRef.current = 'start-over'
      }
      setConfirmingReset(false)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [confirmingReset])
  useEffect(() => {
    const target = pendingResetFocusRef.current
    if (!target) return
    pendingResetFocusRef.current = null
    const firstBtn = resetBarRef.current?.querySelector<HTMLButtonElement>('button')
    firstBtn?.focus()
  }, [confirmingReset])
  const completedSteps = useModuleStore((state) => state.modules[MODULE_ID]?.completedSteps)
  const { skipped, skip } = useSkippedSteps(completedSteps)
  const requiredParts = parts.filter((part) => !OPTIONAL_STEP_IDS.has(part.id))
  // Finish records the last step itself, so it waits only for the required steps before it.
  const stepsBeforeFinish = requiredParts.filter((part) => part !== parts[parts.length - 1])
  const readyToFinish = stepsBeforeFinish.every((part) => completedSteps?.includes(part.id))

  const recordStep = (stepIndex: number) => {
    const part = ALL_PARTS.at(stepIndex)
    if (!part) return
    if (!useModuleStore.getState().modules[MODULE_ID]) {
      updateModuleProgress(MODULE_ID, {})
    }
    markStepComplete(MODULE_ID, part.id, stepIndex)
  }

  const renderWorkshopPanel = (currentStep: number, setCurrentStep: (step: number) => void) => {
    const currentPart = parts[currentStep]
    const currentOptional = OPTIONAL_STEP_IDS.has(currentPart.id)

    const handlePartChange = (newStep: number) => {
      if (newStep > currentStep) recordStep(currentStep)
      setCurrentStep(newStep)
    }

    const executeConfirmedReset = () => {
      pendingResetFocusRef.current = 'start-over'
      setConfirmingReset(false)
      resetModuleProgress(MODULE_ID)
      setCurrentStep(0)
      setWorkshopRevision((revision) => revision + 1)
    }

    return (
      <div className="max-w-7xl mx-auto space-y-3">
        <div ref={resetBarRef} className="flex justify-end gap-2">
          {confirmingReset ? (
            <>
              <RoleButton emphasis="primary" dense onClick={executeConfirmedReset}>
                Confirm reset
              </RoleButton>
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => {
                  pendingResetFocusRef.current = 'start-over'
                  setConfirmingReset(false)
                }}
              >
                Cancel
              </RoleButton>
            </>
          ) : (
            <WorkshopStartOver
              onClick={() => {
                pendingResetFocusRef.current = 'confirm'
                setConfirmingReset(true)
              }}
            />
          )}
        </div>

        {/* Content Area */}
        <div
          key={workshopRevision}
          className="glass-panel p-4 sm:p-5 min-h-[400px] md:min-h-[600px]"
        >
          {currentOptional ? <OptionalReferenceBadge className="mb-2" /> : null}
          <WorkshopStepHeader
            moduleId={MODULE_ID}
            stepId={currentPart.id}
            stepTitle={currentPart.title}
            stepDescription={currentPart.description}
            stepIndex={currentStep}
            totalSteps={parts.length}
            steps={parts.map((p) => ({
              id: p.id,
              label: OPTIONAL_STEP_IDS.has(p.id) ? `${p.title} (optional reference)` : p.title,
            }))}
            skippedSteps={skipped}
            onStepClick={setCurrentStep}
          />

          <ArtifactSummaryStrip />

          {currentStep === 0 && <CSRGenerator onComplete={() => recordStep(0)} />}
          {currentStep === 1 && <RootCAGenerator onComplete={() => recordStep(1)} />}
          {currentStep === 2 && <CertSigner onComplete={() => recordStep(2)} />}
          {currentStep === 3 && <CertParser onComplete={() => recordStep(3)} />}
          {currentStep === 4 && <CRLGenerator onComplete={() => recordStep(4)} />}
          {currentStep === 5 && <MTCComparison onComplete={() => recordStep(5)} />}
          {currentStep === 6 && <AcmePqcWalkthrough />}
          {currentStep === 7 && <CertCapacityCalculator />}
          {currentPart.frame ? (
            <LearningFrame
              key={`frame-${currentPart.id}`}
              className="mt-6"
              shows={currentPart.frame.shows}
              limits={currentPart.frame.limits}
              withYourTools={currentPart.frame.withYourTools}
            />
          ) : null}
        </div>

        {/* Part Navigation */}
        {currentStep === parts.length - 1 && !readyToFinish ? (
          <p className="text-xs text-muted-foreground text-right">
            Complete Steps 1–{stepsBeforeFinish.length} to finish the workshop.
          </p>
        ) : null}
        <WorkshopStepFooter
          position={currentStep}
          total={parts.length}
          onBack={() => handlePartChange(Math.max(0, currentStep - 1))}
          onSkip={() => {
            skip(currentPart.id)
            setCurrentStep(Math.min(parts.length - 1, currentStep + 1))
          }}
          onNext={() => handlePartChange(Math.min(parts.length - 1, currentStep + 1))}
          onFinish={() => recordStep(currentStep)}
          finishDisabled={!readyToFinish || Boolean(completedSteps?.includes(currentPart.id))}
        />
      </div>
    )
  }

  // Playground embed: the 5-step workshop stands alone (no tabs/header) plus a
  // hand-off to the capacity calculator.
  if (playgroundMode) {
    return (
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Browser learning sandbox — keys and certificates are generated in-memory via OpenSSL WASM
          and must not be used in production. Verify CA policy, HSM key protection, and chain
          validation with your production PKI tools.
        </p>
        {renderWorkshopPanel(playgroundStep, setPlaygroundStep)}
        <PlaygroundNextStep
          toolId="cert-capacity"
          name="Cert Capacity Calculator"
          description="Estimate certificate-related TLS payload and annual leaf issuance storage for classical and PQC chains (no CPU prediction)."
        />
      </div>
    )
  }

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      title="PKI Workshop"
      description={
        <>
          Learn PKI fundamentals, build certificate chains hands-on, and explore PQC migration.
          <span className="block text-xs text-muted-foreground mt-1">
            Learning sandbox — private keys are stored in your browser and should not be used in
            production.
          </span>
        </>
      }
      learn={(api) => <PKIIntroduction onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />}
      workshop={(api) => renderWorkshopPanel(api.currentWorkshopStep, api.selectWorkshopStep)}
      exercises={(api) => (
        <PKIExercises
          onNavigateToWorkshop={() => api.goToWorkshop()}
          onSetWorkshopStep={api.selectWorkshopStep}
        />
      )}
    />
  )
}
