// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'

interface PKIEnrollmentExercisesProps {
  onNavigateToWorkshop: (step?: number) => void
}

interface Scenario {
  id: string
  title: string
  step: number
  stepLabel: string
  prompt: string
  selfCheck: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'cmp-vs-est-mldsa',
    title: '1. Compare CMP (RFC 9810) and EST (RFC 7030) for ML-DSA-65 enrollment',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'Generate an ML-DSA-65 end-entity key in Step 1, issue a certificate via CMP Initial Request (Step 2) and via EST simpleenroll (Step 3), and then inspect the issued certificate in Step 6. Compare the message artifacts and proof-of-possession flows to decide which protocol fits your CA and client fleet.',
    selfCheck:
      'CMP (RFC 9810, which obsoletes RFC 4210 and RFC 9480) exchanges CRMF/PKIMessage structures with built-in MAC or signature protection, while EST (RFC 7030) posts a signed PKCS#10 CSR over HTTPS and returns PKCS#7 SignedData. Note that the workshop uses an in-browser mock CA with no network TLS or real authorization—validate transport authentication and CA policy against your own test CA.',
  },
  {
    id: 'est-mlkem-pop-failure',
    title: '2. Diagnose why EST simpleenroll rejects an ML-KEM key',
    step: 2,
    stepLabel: 'Open Step 3',
    prompt:
      'Generate an ML-KEM-768 key in Step 1 and then open Step 3 (EST simpleenroll) and attempt enrollment. Use the resulting error to determine why KEM-only certificates require an alternative proof-of-possession mechanism instead of a self-signed PKCS#10 CSR.',
    selfCheck:
      'EST simpleenroll expects a PKCS#10 CSR signed by the applicant’s private key, but ML-KEM is a key encapsulation mechanism and cannot produce digital signatures. For KEM certificates, you need indirect proof of possession such as encrypted certificate recovery (demonstrated in CMP Step 4) or an out-of-band/RA-verified flow supported by your CA.',
  },
  {
    id: 'cmp-kem-key-update-failures',
    title: '3. Test ML-KEM key update recovery and negative rejection cases',
    step: 3,
    stepLabel: 'Open Step 4',
    prompt:
      'In Step 4 (ML-KEM certificate key update), run the authorized key update first to trace how a separate ML-DSA-65 signing identity authorizes the renewal, the CA returns an encrypted certificate, and the client confirms its hash. Then switch the prior-certificate authorization selector to the different prior enrollment case to see the rejection, and use it to identify the failure tests you should run against your production CA.',
    selfCheck:
      "In the authorized run, proof of possession of the new ML-KEM-768 private key is established when the client decrypts the returned certificate and confirms its hash in certConf. Negative cases (the sample's different prior enrollment, and in your own tests an unauthorized signer or altered encrypted certificate) must fail closed before issuance completes. Because this step runs against a local sample server, repeat these positive and negative tests with openssl cmp -cmd kur against your own staging CA.",
  },
  {
    id: 'parallel-vs-composite-chains',
    title: '4. Separate parallel certificate issuance from composite certificates',
    step: 4,
    stepLabel: 'Open Step 5',
    prompt:
      'After issuing a post-quantum leaf in Step 2 or Step 3, run Step 5 (Parallel certificate issuance) to issue a separate ECDSA P-256 leaf under the sample ML-DSA-65 CA, then verify the decoded certificate in Step 6. Decide what your relying parties must support before deploying parallel chains versus waiting for composite standards.',
    selfCheck:
      'Step 5 issues two independent leaves—an ECDSA P-256 leaf and an ML-DSA leaf—chained to an ML-DSA-65 CA root; it does not create a composite certificate or cryptographically bind the two leaves together. Even the classical ECDSA leaf requires every validator in the path to verify the ML-DSA-65 CA signature, so inventory verifier support and run openssl verify -CAfile ca.pem leaf.pem on every target platform.',
  },
]

export const PKIEnrollmentExercises: FC<PKIEnrollmentExercisesProps> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-6 w-full">
    <section className="glass-panel p-6 space-y-2">
      <h2 className="type-section-title">Guided Exercises</h2>
      <p className="text-sm text-muted-foreground">
        Practice selecting and testing PQC enrollment protocols—CMP (RFC 9810), EST (RFC 7030),
        ML-KEM encrypted certificate renewal, and parallel issuance. All runs use throwaway browser
        keys and a mock CA and do not certify a production PKI.
      </p>
    </section>

    <div className="space-y-4">
      {SCENARIOS.map((scenario) => (
        <article key={scenario.id} className="glass-panel p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <h3 className="type-block-title">{scenario.title}</h3>
              <p className="text-sm text-foreground/80">{scenario.prompt}</p>
            </div>
            <Button
              type="button"
              variant="gradient"
              onClick={() => onNavigateToWorkshop(scenario.step)}
              className="flex items-center gap-2 shrink-0 max-md:min-h-touch"
            >
              <Play size={14} fill="currentColor" aria-hidden="true" /> {scenario.stepLabel}
            </Button>
          </div>
          <Expander compact title="What to observe & self-check">
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.selfCheck}</p>
          </Expander>
        </article>
      ))}
    </div>
  </div>
)
