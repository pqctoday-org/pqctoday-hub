// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import React, { useState, useMemo, useCallback } from 'react'
import { useSkippedSteps } from '@/components/PKILearning/common/useSkippedSteps'
import { useSyncedToolStep } from '@/components/Playground/toolFrame/toolAddress'
import { Shield, FileText, PenTool, Building2, CheckSquare } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { useHSM } from '@/hooks/useHSM'
import { WalletComponent } from './components/Wallet/WalletComponent'
import { PIDIssuerComponent } from './components/PIDIssuer/PIDIssuerComponent'
import { AttestationIssuerComponent } from './components/AttestationIssuer/AttestationIssuerComponent'
import { QESProviderComponent } from './components/QESProvider/QESProviderComponent'
import { RelyingPartyComponent } from './components/RelyingParty/RelyingPartyComponent'
import { OverviewComponent } from './components/Overview/OverviewComponent'
import { EudiTrustBoundaryVisual } from './components/DigitalIDVisuals'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { LearningFrame } from '@/components/grammar'
import { WorkshopStepHeader } from '../../common/WorkshopStepHeader'
import { WorkshopStartOver, WorkshopStepFooter } from '../../common/WorkshopStepNav'
import type { WalletInstance, CryptoKey, VerifiableCredential } from './types'
import { Button } from '@/components/ui/button'
import { DigitalIDExercises } from './components/DigitalIDExercises'
import manifest from './manifest'
import { getModuleDeepLink } from '@/hooks/useModuleDeepLink'

const MODULE_ID = 'digital-id'

// Initial State
const INITIAL_WALLET: WalletInstance = {
  id: 'wallet-001',
  owner: {
    legalName: 'María Elena García',
    birthDate: '1990-03-15',
    nationality: 'ES',
    address: 'Calle Mayor 42, 28013 Madrid',
  },
  keys: [],
  credentials: [],
  history: [],
}

// Metadata for workshop step navigation
const WORKSHOP_STEPS: WorkshopPart[] = [
  {
    id: 'wallet',
    title: 'Step 1: EUDI Wallet',
    description: 'View your credentials and secure keys.',
    icon: Shield,
    frame: {
      shows:
        "The sample EUDI wallet for a fictional holder, with each stored credential's recorded dates and a decoded view of its encoded fields.",
      limits:
        'The inspector reads stored metadata and parses the encoded sample. It does not verify signatures, disclosure digests, issuer trust or revocation status, so a clean display is not a validity result.',
      withYourTools:
        'Open a credential in your own wallet or a test wallet, decode its payload, and list which fields the holder can choose to disclose before you trust the display.',
    },
  },
  {
    id: 'pid-issuer',
    title: 'Step 2: PID Issuer',
    description: 'Issue your National Digital ID (PID).',
    icon: FileText,
    frame: {
      shows:
        'An OpenID4VCI-style issuance of a sample person identification credential as an mdoc, signed with a P-256 issuer key.',
      limits:
        'The issuer key and its document-signer certificate are generated in your browser for this run, and the authorization and server delays are scripted. No real Member State issuer, trust list or identity proofing is involved.',
      withYourTools:
        'Check the signature algorithm and validity period of the document-signer certificate in a test PID, for example with openssl x509 -in dsc.pem -text -noout.',
    },
  },
  {
    id: 'attestation',
    title: 'Step 3: University',
    description: 'Issue Diploma attestation (requires PID).',
    icon: CheckSquare,
    frame: {
      shows:
        'A university diploma issued as an SD-JWT credential. The PID key signs a challenge to show the wallet holds a PID; the diploma is then bound to a new holder key.',
      limits:
        "The key-binding signature and issued token are checked, but the PID issuer's trust, the identity attributes and the university's approval are assumed. A pass does not show the diploma is genuine.",
      withYourTools:
        'Decode an SD-JWT from a test issuer, split it at the tilde separators, and compare the disclosed claims with the digests listed in the signed part.',
    },
  },
  {
    id: 'relying-party',
    title: 'Step 4: Bank (RP)',
    description: 'Verify your ID to open an account.',
    icon: Building2,
    frame: {
      shows:
        "A bank asking for age_over_18 instead of the birth date, then checking the key-binding proof over a fresh nonce and the bank's audience.",
      limits:
        'Only the sample proofs are checked, not a full SD-JWT or mdoc verifier. Issuer-chain trust, status lists, freshness policy and the account decision are assumed. This step does not verify the issuer\u2019s signature on either credential, or make a device proof for the PID. age_over_18 is a simplified sample element: it is not in the PID data set of Implementing Regulation (EU) 2024/2977.',
      withYourTools:
        'Write down the exact claims your verifier asks for, then confirm with a test wallet that a request for one claim does not receive the others.',
    },
  },
  {
    id: 'qes',
    title: 'Step 5: QTSP (QES)',
    description: 'Sign documents digitally.',
    icon: PenTool,
    frame: {
      shows:
        'A sample document hash signed with an ECDSA or Ed25519 key after a scripted remote-signing authorization.',
      limits:
        'The key is a local sample key, no trust service provider is contacted and the self-signed certificate does not make the result a qualified electronic signature. Sole control is not tested.',
      withYourTools:
        'Ask your signing service which standard its remote-signing API follows and which certificate and trust list make a signature qualified, then verify a signed test file against them.',
    },
  },
]

export const DigitalIDModule: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const resetModuleProgress = useModuleStore((state) => state.resetModuleProgress)
  const markStepComplete = useModuleStore((state) => state.markStepComplete)
  const completedSteps = useModuleStore((state) => state.modules[MODULE_ID]?.completedSteps)
  const { skipped, skip } = useSkippedSteps(completedSteps)

  // The workshop is a bespoke shared-state stepper (the EUDI actors pass one
  // `wallet` between them), so it rides the ModuleShell `workshop` slot verbatim
  // rather than the generic stepper. ModuleShell owns the tabs, header, deep-link
  // and time tracking; this component owns only the workshop's own step state.
  // `?step=N` opens that actor's step, like the generic stepper does.
  const [currentStep, setCurrentStep] = useSyncedToolStep(
    WORKSHOP_STEPS.length,
    getModuleDeepLink({ maxStep: WORKSHOP_STEPS.length - 1 }).initialStep
  )
  const [wallet, setWallet] = useState<WalletInstance>(INITIAL_WALLET)
  // One PKCS#11 session for the whole workshop: the wallet is a single physical
  // device, so a key generated in one actor's step (e.g. PID Issuer) must still
  // be a valid handle when reused in a later step (e.g. Bank Relying Party).
  // Per-screen useHSM() instances would each open their own session, and since
  // SoftHSM keys are session objects (CKA_TOKEN=false), a handle from a closed
  // or different session fails with CKR_KEY_HANDLE_INVALID.
  const hsm = useHSM()

  const handleReset = () => {
    if (confirm('Reset this workshop and clear the sample wallet’s credentials and keys?')) {
      resetModuleProgress(MODULE_ID)
      // Close the shared PKCS#11 session too — otherwise the HSM Key Registry
      // (and any orphaned session-object key handles) survives the reset even
      // though wallet.keys is now empty. The next screen's LiveHSMToggle
      // auto-inits a fresh session on mount.
      hsm.finalize()
      setWallet(INITIAL_WALLET)
      setCurrentStep(0)
    }
  }

  // --- Actions ---
  const handleCredentialIssued = (cred: VerifiableCredential, key: CryptoKey) => {
    setWallet((prev) => ({
      ...prev,
      credentials: [...prev.credentials, cred],
      keys: prev.keys.some((k) => k.id === key.id) ? prev.keys : [...prev.keys, key],
      history: [
        ...prev.history,
        {
          id: Math.random().toString(),
          timestamp: new Date().toISOString(),
          type: 'ISSUANCE',
          actor: cred.issuer,
          details: `Issued ${cred.type.join(', ')}`,
          status: 'SUCCESS',
        },
      ],
    }))
  }

  const navigateTo = useCallback(
    (stepId: string) => {
      const idx = WORKSHOP_STEPS.findIndex((s) => s.id === stepId)
      if (idx !== -1) setCurrentStep(idx)
    },
    [setCurrentStep]
  )

  // Components mapping for workshop steps
  const currentStepComponent = useMemo(() => {
    /* eslint-disable-next-line security/detect-object-injection */
    const step = WORKSHOP_STEPS[currentStep]
    if (!step) return null

    switch (step.id) {
      case 'wallet':
        return <WalletComponent wallet={wallet} onAddCredential={() => navigateTo('pid-issuer')} />
      case 'pid-issuer':
        return (
          <PIDIssuerComponent
            wallet={wallet}
            hsm={hsm}
            onCredentialIssued={handleCredentialIssued}
            onBack={() => navigateTo('wallet')}
          />
        )
      case 'attestation':
        return (
          <AttestationIssuerComponent
            wallet={wallet}
            hsm={hsm}
            onCredentialIssued={handleCredentialIssued}
            onBack={() => navigateTo('wallet')}
          />
        )
      case 'relying-party':
        return (
          <RelyingPartyComponent wallet={wallet} hsm={hsm} onBack={() => navigateTo('wallet')} />
        )
      case 'qes':
        return (
          <QESProviderComponent wallet={wallet} hsm={hsm} onBack={() => navigateTo('wallet')} />
        )
      default:
        return null
    }
    // hsm is a fresh object every render (useHSM doesn't memoize its return),
    // so it must stay in deps — otherwise the step component would keep the
    // hsm snapshot from whenever this memo last recomputed (e.g. phase stuck
    // on 'loading' after the session actually opened).
  }, [currentStep, wallet, navigateTo, hsm])

  const workshopContent = (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-muted/10 p-4 border-b border-border rounded-t-xl mb-6">
        <h2 className="type-section-title">EUDI Wallet Architecture</h2>
        {onBack && (
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-sm border border-border px-4 py-2 hover:bg-muted rounded text-muted-foreground transition-colors max-md:min-h-touch"
          >
            &larr; Back to Tools
          </Button>
        )}
      </div>
      <div className="min-h-touch">
        {(wallet.keys.length > 0 || wallet.credentials.length > 0) && (
          <WorkshopStartOver onClick={handleReset} />
        )}
      </div>

      {/* Content Area */}
      <div className="glass-panel p-4 min-h-[400px] md:min-h-[600px] overflow-y-auto">
        <WorkshopStepHeader
          moduleId={MODULE_ID}
          stepId={WORKSHOP_STEPS[currentStep].id}
          stepTitle={WORKSHOP_STEPS[currentStep].title}
          stepDescription={WORKSHOP_STEPS[currentStep].description}
          stepIndex={currentStep}
          totalSteps={WORKSHOP_STEPS.length}
          steps={WORKSHOP_STEPS.map((s) => ({ id: s.id, label: s.title }))}
          skippedSteps={skipped}
          onStepClick={setCurrentStep}
        />
        {currentStepComponent}
        {WORKSHOP_STEPS[currentStep].frame ? (
          <LearningFrame
            key={`frame-${WORKSHOP_STEPS[currentStep].id}`}
            className="mt-6"
            shows={WORKSHOP_STEPS[currentStep].frame.shows}
            limits={WORKSHOP_STEPS[currentStep].frame.limits}
            withYourTools={WORKSHOP_STEPS[currentStep].frame.withYourTools}
          />
        ) : null}
      </div>

      {/* Navigation */}
      <WorkshopStepFooter
        position={currentStep}
        total={WORKSHOP_STEPS.length}
        onBack={() => setCurrentStep(Math.max(0, currentStep - 1))}
        onSkip={() => {
          skip(WORKSHOP_STEPS[currentStep].id)
          setCurrentStep(currentStep + 1)
        }}
        onNext={() => {
          markStepComplete(MODULE_ID, WORKSHOP_STEPS[currentStep].id, currentStep)
          setCurrentStep(currentStep + 1)
        }}
        onFinish={() => markStepComplete(MODULE_ID, WORKSHOP_STEPS[currentStep].id, currentStep)}
      />

      <div className="text-center text-xs text-muted-foreground max-w-2xl mx-auto">
        <p>
          This is an educational simulation of the EUDI Wallet Architecture and Reference Framework
          (ARF). Cryptographic keys are generated in-browser using WebCrypto/WASM (OpenSSL) and
          stored in memory.
        </p>
      </div>
    </div>
  )

  // Playground embed (workshopRegistry mounts this with onBack): the workshop
  // stands alone, no tabs/header.
  if (onBack) {
    return workshopContent
  }

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      title="EUDI Digital Identity Wallet"
      description="Explore the European Digital Identity ecosystem: Issuance, Presentation, and Signing."
      visual={(api) => (
        <ModuleVisualTab
          moduleId={manifest.id}
          diagram={<EudiTrustBoundaryVisual />}
          onOpenWorkshop={() => api.goToWorkshop()}
        />
      )}
      learn={(api) => <OverviewComponent onNavigateTo={() => api.goToWorkshop()} />}
      workshop={workshopContent}
      exercises={(api) => (
        <DigitalIDExercises
          onNavigateToWorkshop={() => api.goToWorkshop()}
          onNavigateToStep={(stepIndex) => setCurrentStep(stepIndex)}
        />
      )}
    />
  )
}
