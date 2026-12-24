// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'

interface DigitalIDExercisesProps {
  onNavigateToWorkshop: () => void
  onNavigateToStep?: (stepIndex: number) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  stepIndex: number
}

const SCENARIOS: Scenario[] = [
  {
    id: 'wallet-key-audit',
    title: '1. Wallet Cryptographic Key Audit',
    description:
      'Issue a PID (Step 2) and a University Diploma (Step 3), then open the EUDI Wallet (Step 1) and examine the key store. How many keys does María hold? Identify the key algorithm and purpose for each key slot. Consider: which keys are used for credential binding vs. device authentication, and what PQC replacements exist for each.',
    badge: 'Key Management',
    badgeColor: 'bg-primary/20 text-primary border-primary/50',
    observe:
      'The wallet holds ECDSA keys (P-256 and P-384/ES384 in this simulation); the diploma holder key signs the presentation proofs sent to relying parties. Once a CRQC exists, an attacker could recover an ECDSA private key from its public key and forge presentation proofs (an active impersonation and forgery risk rather than harvest-now-decrypt-later of encrypted data). ML-DSA-65 (FIPS 204) is the parameter set this module points to for future wallet device keys (the workshop itself uses ECDSA): BSI TR-02102-1 recommends the hedged variant of ML-DSA with all parameter sets at NIST security categories 3 and 5.',
    stepIndex: 0,
  },
  {
    id: 'pid-issuance-flow',
    title: '2. PID Issuance and Trust Chain',
    description:
      'Use the PID Issuer (Step 2) to issue a Person Identification Data credential. After issuance, answer: What format is the PID (mso_mdoc or SD-JWT VC)? Who signed it? Where is the issuer certificate anchored? What does the EU Coordinated Implementation Roadmap for PQC ask of high-risk use cases, and does the EUDI ARF set a PQC deadline for national PID issuers?',
    badge: 'PID Issuance',
    badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
    observe:
      'In this workshop the PID is issued in mso_mdoc format (ISO 18013-5); a real PID Provider also issues it as SD-JWT VC. It is signed by the national PID Issuer using ECDSA P-256. The PID Provider\u2019s trust anchor is published in the List of Trusted Entities (LoTE) for PID Providers, not in a national Trusted List (which lists trust service providers). The EU Coordinated Implementation Roadmap for PQC recommends national PQC roadmaps by 2026 and migration of high-risk use cases by 2030 — a policy recommendation rather than a binding EUDI ARF mandate.',
    stepIndex: 1,
  },
  {
    id: 'selective-disclosure-privacy',
    title: '3. Selective Disclosure at the Bank',
    description:
      "First ensure María's wallet holds both a PID (Step 2) and a University Diploma (Step 3), then navigate to the Bank (Relying Party, Step 4). The bank asks for your name, your degree, and age_over_18 — note it does NOT ask for birth_date. (age_over_18 is a simplified sample element: it is not in the PID data set of Implementing Regulation (EU) 2024/2977.) At the disclosure step you choose what to share. First run it as offered and read the log: which PID elements have their digests checked, and which never leave the wallet? Then run it again and untick age_over_18 — what does the bank do, and is the proof itself still valid? Finally: what's the risk if the presentation proof's signature algorithm is broken by a CRQC?",
    badge: 'Privacy by Design',
    badgeColor: 'bg-warning/20 text-warning border-warning/50',
    observe:
      'Inspect which selected elements are sent and which are withheld. The sample checks disclosure digests against its saved credential data and verifies the holder proof and its challenge bindings. The sample bank requires PID claims and the diploma’s degree. Compare a missing claim with an audience mismatch, then try the complete presentation for the intended bank. It does not verify the issuer\u2019s signature on either credential, or make a device proof for the PID. Issuer-chain trust and revocation/status remain simulated assumptions, and this is not a complete production verifier. A post-quantum migration must address the relevant holder and issuer signatures, credential/protocol profiles and trust configuration; changing one signature algorithm alone does not establish a complete fix.',
    stepIndex: 3,
  },
  {
    id: 'qes-qtsp-selection',
    title: '4. QTSP Selection for QES Signing',
    description:
      "Use the QTSP provider (Step 5) to sign a document with a Qualified Electronic Signature. Note which algorithms the QTSP uses for signature creation. Then evaluate: why does QES require SCAL2 (Sole Control Assurance Level 2), and what makes a QTSP 'qualified' under eIDAS 2.0? Which ETSI standard sets requirements for providers that issue certificates?",
    badge: 'QES / QTSP',
    badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
    observe:
      "QES requires SCAL2 because the signing key must be under the sole control of the signatory — the QTSP must ensure no third party (including the QTSP itself) can sign on the user's behalf without their active authorization. QTSPs that issue qualified certificates follow ETSI EN 319 411, while remote QES signing with SCAL2 is governed by the CEN standards for server signing (the remote QSCD combines a signature activation module under the CEN protection profile EN 419 241-2 with a cryptographic module certified against EN 419 221-5 — those standards come from CEN/TC 224, not ETSI); QTSPs are listed on National Trusted Lists. The CSC API v2 (Cloud Signature Consortium) standardizes the remote signing protocol.",
    stepIndex: 4,
  },
  {
    id: 'pqc-migration-roadmap',
    title: '5. EUDI Wallet PQC Migration Timeline',
    description:
      "Review the full wallet workflow (all 5 steps). Then map the three-phase EU PQC migration roadmap for digital identity systems: end of 2026 (national strategies), end of 2030 (high-risk use cases), 2035 (medium-risk use cases completed, low-risk as far as feasible). For each of the five workshop actors (Wallet, PID Issuer, University, Bank, QTSP), identify which phase applies and which algorithm they'd migrate first.",
    badge: 'PQC Roadmap',
    badgeColor: 'bg-success/20 text-success border-success/50',
    observe:
      'PID Issuers and QTSPs sign the PIDs, attestations and qualified certificates that relying parties verify, so placing them in Phase 2 (2030) or earlier is a planning judgement rather than a requirement: the NIS Cooperation Group roadmap asks for high-risk use cases to be migrated by the end of 2030 and does not name PID Issuers. The wallet device key is the key a Wallet Unit uses to sign data from the relying party when it proves that a PID or device-bound attestation is bound to it, and relying parties also verify the signature of the PID Provider or Attestation Provider on the credential, so both kinds of key matter for a post-quantum migration. A university attestation issuer also signs credentials that relying parties verify, and a bank, as a relying party, verifies the signatures on the credentials it receives; the roadmap does not rank these actors, so their order is a planning choice too.',
    stepIndex: 0,
  },
]

export const DigitalIDExercises: React.FC<DigitalIDExercisesProps> = ({
  onNavigateToWorkshop,
  onNavigateToStep,
}) => {
  const navigate = useNavigate()

  const handleLoadAndRun = (scenario: Scenario) => {
    onNavigateToStep?.(scenario.stepIndex)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to master the EUDI Wallet ecosystem: audit wallet keys, trace
          PID issuance trust chains, explore selective disclosure privacy, evaluate QTSP
          requirements, and map the EU PQC migration roadmap. Each exercise navigates directly to
          the relevant workshop step &mdash; click &quot;Open step&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {SCENARIOS.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span
                    className={`text-xs font-semibold tracking-wide px-2 py-0.5 rounded border ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.stepIndex}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" aria-hidden="true" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to check what you&apos;ve learned about digital identity and eIDAS
                2.0.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigate('/learn/quiz?category=digital-id')}
            className="btn inline-flex items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/80 flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}
