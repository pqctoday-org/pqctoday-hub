// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'
import { Play, BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { CertRotationChecklist } from './CertRotationChecklist'
import { Button } from '@/components/ui/button'

interface PKIExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopStep?: (step: number) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  workshopStep: number
}

export const PKIExercises: React.FC<PKIExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopStep,
}) => {
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()

  const scenarios: Scenario[] = [
    {
      id: 'classical-rsa',
      title: '1. Build a Classical PKI Chain (RSA)',
      description:
        'Generate an RSA-4096 Root CA, create an RSA-2048 CSR for a server certificate, sign it with the Root CA, then parse and verify the full chain.',
      badge: 'Classical',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Note the RSA key sizes (4096-bit for Root CA, 2048-bit for end entity), the sha256WithRSAEncryption signature algorithm, Basic Constraints (CA:TRUE vs CA:FALSE), and Key Usage extensions in the parsed output.',
      workshopStep: 0,
    },
    {
      id: 'pqc-mldsa',
      title: '2. PQC Certificate Chain (ML-DSA)',
      description:
        'Create a full post-quantum PKI chain using ML-DSA-87 for the Root CA and ML-DSA-44 for the end-entity certificate. Compare signature and key sizes with the RSA chain from Exercise 1.',
      badge: 'PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'ML-DSA-87 signatures are ~4,627 B vs ~512 B for RSA-4096. Public keys are ~2,592 B. Check the OID values in the parsed output — you will see ml-dsa-87 instead of rsaEncryption (not sourced in the Library).',
      workshopStep: 0,
    },
    {
      id: 'hash-based',
      title: '3. Hash-Based Signatures (SLH-DSA)',
      description:
        "Generate a Root CA using SLH-DSA-SHA2-256s (SPHINCS+, NIST category 5, the generator's small-signature SLH-DSA option) and compare its signature and public-key sizes with the Root CA from exercise 2 (ML-DSA-87, also category 5). Understand the trade-off between lattice-based and hash-based post-quantum signatures.",
      badge: 'Stateless Hash',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'At the same category (5), SLH-DSA-SHA2-256s has a 29,792 B signature and a 64 B public key, against 4,627 B and 2,592 B for ML-DSA-87 (FIPS 205 and FIPS 204, Table 2 in each). The signature is more than six times larger while the public key is far smaller. SLH-DSA relies only on hash-function properties (BSI TR-02102-1 section 5.3.4; FIPS 205 section 1.1). Expect SLH-DSA-SHA2-256s signing to be noticeably slower than ML-DSA-87 (in one OpenSSL 3.6.3 run, about 0.2 s against too fast to measure); timings vary with the implementation and machine. The trade-off is conservative security assumptions versus size and signing cost. The 128-bit variants (for example SLH-DSA-SHA2-128s, 7,856 B signatures) are not offered by this generator.',
      workshopStep: 1,
    },
    {
      id: 'cross-algo',
      title: '4. Cross-Algorithm Chain Verification',
      description:
        'Create a Root CA with one algorithm (e.g., ML-DSA-87) and sign an end-entity CSR that was generated with a different algorithm (e.g., RSA-2048). Parse the signed certificate and verify the chain.',
      badge: 'Chain Verify',
      badgeColor: 'bg-tertiary/20 text-tertiary border-tertiary/50',
      observe:
        'The signature algorithm field in the signed certificate reflects the CA key (ML-DSA-87), not the subject key (RSA). The Subject Public Key Info still shows the original RSA key. Use the "Verify Chain" button in Step 4 to confirm the chain is valid.',
      workshopStep: 0,
    },
    {
      id: 'profiles',
      title: '5. Industry Profile Comparison',
      description:
        'Generate CSRs using different industry certificate profiles — Financial (ETSI EN 319 412-2), General IT (CA/Browser Forum TLS BR), and Telecom (3GPP TS 33.310) — and compare the required X.509 attributes and extensions.',
      badge: 'Compliance',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Each profile requires different mandatory Subject DN fields and certificate extensions. Financial profiles require organizationIdentifier; Telecom profiles add NF Type extensions. Click the "Info" button next to each profile to read the full standard documentation.',
      workshopStep: 0,
    },
    {
      id: 'mtc-comparison',
      title: '6. MTC Size Analysis',
      description:
        'Compare the TLS handshake authentication size using traditional X.509 certificate chains versus Merkle Tree Certificates (MTCs). Toggle between ECDSA, ML-DSA-44, ML-DSA-87, and SLH-DSA to see how post-quantum signature bloat is addressed.',
      badge: 'MTC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        "With ML-DSA-44, the tool shows ~10.3 KB for the traditional chain: what a server sends (leaf and intermediate keys, two certificate signatures and the CertificateVerify signature, 9,884 B, as in the Introduction) plus 2 SCTs and metadata for two certificates (10,522 B in all; the root is in the client's trust store and is not sent). A standalone MTC is ~6.6 KB (server key, CertificateVerify signature, one CA cosignature, 384 B inclusion proof, metadata: 6,736 B), about 36% smaller. The reduction in bytes grows with SLH-DSA, whose signatures are larger. Note the tradeoff: standalone MTCs need relying parties to meet cosigner requirements, and landmark certificates need clients to synchronize trusted subtrees periodically.",
      workshopStep: 5,
    },
  ]

  const handleStartExercise = (scenario: Scenario) => {
    onSetWorkshopStep?.(scenario.workshopStep)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these exercises in order to explore classical and post-quantum PKI workflows.
          Each exercise guides you through the Workshop tab — click &quot;Start Exercise&quot; to
          jump to the right step. Compare your results across exercises to understand the trade-offs
          between algorithm families.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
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
              <Button
                variant="ghost"
                onClick={() => handleStartExercise(scenario)}
                className="btn inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground flex items-center gap-2 px-4 py-2 shrink-0 max-md:min-h-touch"
              >
                <Play size={14} fill="currentColor" /> Start Exercise
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Certificate Rotation Checklist */}
      <CertRotationChecklist />

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the PQC quiz to test what you&apos;ve learned about PKI and post-quantum
                  cryptography.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => navigate('/learn/quiz?category=pki-infrastructure')}
              className="btn inline-flex items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/80 flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
            >
              Take Quiz <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
