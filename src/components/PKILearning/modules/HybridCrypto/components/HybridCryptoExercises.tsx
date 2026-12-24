// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton, TagChip } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
  category?: 'kem' | 'signature'
}

interface HybridCryptoExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  observe: string
  config: WorkshopConfig
}

export const HybridCryptoExercises: React.FC<HybridCryptoExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()

  const scenarios: Scenario[] = [
    {
      id: 'kem-key-sizes',
      title: '1. KEM Key Size Comparison',
      description:
        'Generate X25519, ML-KEM-768, and X25519MLKEM768 key pairs side-by-side. Compare their public key sizes to see how much overhead the hybrid approach adds.',
      badge: 'KEM',
      observe:
        'X25519MLKEM768 public key (1,216 B) is roughly X25519 (32 B) + ML-KEM-768 (1,184 B). The hybrid overhead is minimal compared to the PQC component alone.',
      config: { step: 0, category: 'kem' },
    },
    {
      id: 'sig-key-sizes',
      title: '2. Signature Key Size Impact',
      description:
        'Switch to signature mode and generate ECDSA P-256 and ML-DSA-65 key pairs. See the dramatic difference in key and signature sizes between classical and PQC.',
      badge: 'Signatures',
      observe:
        'ML-DSA-65 private keys (4,032 B) are 126x larger than ECDSA P-256 (32 B). Signatures are 3,309 B vs 64 B (raw ECDSA; ~72 B when DER-encoded). This is the main PQC migration challenge for bandwidth-constrained systems.',
      config: { step: 0, category: 'signature' },
    },
    {
      id: 'kem-encap-decap',
      title: '3. Hybrid KEM Combiner Round-Trip',
      description:
        'In Step 2 (Hybrid KEM), run the 6-step X25519 + ML-KEM-768 PKCS#11 combiner workflow to derive a shared 32-byte session key, then compare the HKDF combiner against the X-Wing-style and plain-concatenation combiners.',
      badge: 'Hybrid KEM',
      observe:
        'The 6-step flow executes X25519 key agreement and ML-KEM-768 encapsulation/decapsulation through PKCS#11 calls and joins both shared secrets with HKDF into one 32-byte session key. Comparing HKDF, X-Wing-style, and plain concatenation shows why deployed combiners bind ciphertexts/public keys and domain labels rather than concatenating raw secrets.',
      config: { step: 1 },
    },
    {
      id: 'hpke-rfc9180',
      title: '4. HPKE (RFC 9180) Call Sequences',
      description:
        'In Step 3 (HPKE), run an RFC 9180 sender and recipient round trip across the three PKCS#11 call sequences: composed from v3.2 primitives, the v3.3 working-draft composite KEM, and the PQCToday single-call proposal, for post-quantum-only and hybrid suites.',
      badge: 'HPKE',
      observe:
        'Composing HPKE from PKCS#11 v3.2 primitives requires multiple token calls and exposes intermediate derivation steps, whereas the v3.3 draft composite KEM and single-call proposal reduce token round trips. Because keys are random in this lab, verify real library conformance against RFC 9180 Appendix A test vectors in your own harness.',
      config: { step: 2 },
    },
    {
      id: 'hybrid-signatures-swap',
      title: '5. Hybrid Signatures & Component-Swap Test',
      description:
        'In Step 4 (Hybrid Signatures), compare concatenated, nested, and shared-binding hybrid signatures over an elliptic-curve component and an ML-DSA component. Run individual component verification and the public-only replacement experiment that swaps in a replacement ML-DSA key while keeping the original EC signature.',
      badge: 'Hybrid Sigs',
      observe:
        'Independent component checks show why a verifier that accepts either half alone breaks hybrid security. Comparing concatenation, nesting, and the shared-binding model under a component swap illustrates how binding both components lets a verifier that requires both detect stripping or mix-and-match attacks. Confirm in your own verifier that removing either half causes rejection.',
      config: { step: 3 },
    },
    {
      id: 'sign-verify',
      title: '6. Classical vs PQC Sign/Verify',
      description:
        'In Step 1, open the signature view and run the test panel under the key table: it signs and verifies with ECDSA P-256 and with ML-DSA-65. Compare the run times with the signature sizes in the key table.',
      badge: 'Crypto',
      observe:
        'ECDSA is faster for individual operations, but ML-DSA-65 provides quantum resistance. In a composite scheme, both signatures would be generated and verified together.',
      config: { step: 0, category: 'signature' },
    },
    {
      id: 'pqc-certificate',
      title: '7. PQC Certificate Generation',
      description:
        'In Step 5 (CA Setup), generate self-signed root certificates with both ECDSA P-256 and ML-DSA-65. Inspect the certificate fields to see how PQC algorithm OIDs and PEM sizes differ from classical ones.',
      badge: 'Certs',
      observe:
        'The ML-DSA-65 certificate is significantly larger than ECDSA. The parsed output shows different algorithm OIDs and much larger public key and signature fields embedded in the certificate structure.',
      config: { step: 4 },
    },
    {
      id: 'hybrid-cert-formats',
      title: '8. Compare Hybrid X.509 Certificate Formats',
      description:
        'In Step 6 (Hybrid Formats), generate and compare the seven current X.509 designs — Pure ML-DSA-65 (RFC 9881), Pure SLH-DSA-128s (RFC 9909), Composite ML-DSA (RFC 10073), Alt-Sig / Catalyst, Related Certificates (RFC 9763), Pure ML-KEM-768 (RFC 9935), and Composite ML-KEM — and run the TLS authentication check.',
      badge: 'Hybrid Formats',
      observe:
        'Compare wire credential DER sizes against trust-anchor compatibility: Composite ML-DSA (RFC 10073) binds both signatures under one OID (breaking legacy parsers such as stock OpenSSL x509), Alt-Sig embeds PQC keys/signatures in X.509v3 extensions that classical verifiers ignore, and Related Certificates keep Cert A untouched while Cert B hashes Cert A. Note why ML-KEM subject keys (keyEncipherment) cannot sign TLS CertificateVerify.',
      config: { step: 5 },
    },
    {
      id: 'hybrid-cert-inspector',
      title: '9. Inspect DER Trees & Six IETF Reference Certificates',
      description:
        'In Step 7 (Inspect & Compare), inspect the ASN.1 DER structure and byte breakdown (public key, signature, and framing overhead) of your Step 6 workspace certificates alongside the six embedded IETF Hackathon, RFC 9909, and LAMPS composite reference vectors.',
      badge: 'Inspector',
      observe:
        'Switch between Tree, Raw Output, and Size Breakdown views across the six reference certificates (Composite MLDSA65-ECDSA-P256, Composite MLDSA87-Ed448, Catalyst ECDSA+ML-DSA-44, Pure ML-DSA-65, Pure SLH-DSA-SHA2-128s, and historical Chameleon). Observe how public-key and signature bytes dominate total DER size while ASN.1 framing overhead stays small.',
      config: { step: 6 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to understand hybrid cryptography in practice. Each exercise
          opens the relevant Workshop step with a guided scenario &mdash; click the &quot;Open
          step&quot; button on a card to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip>{scenario.badge}</TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.step ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the Hybrid Cryptography quiz to test what you&apos;ve learned.
                </p>
              </div>
            </div>
            <RoleButton
              emphasis="secondary"
              onClick={() => navigate('/learn/quiz?category=hybrid-crypto')}
              className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
            >
              Take Quiz <ArrowRight size={14} />
            </RoleButton>
          </div>
        </div>
      )}
    </div>
  )
}
