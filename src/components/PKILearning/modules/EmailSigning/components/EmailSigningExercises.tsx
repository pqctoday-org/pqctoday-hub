// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Play, BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'

export interface WorkshopConfig {
  step: number
}

interface EmailSigningExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  productionCheck: string
  config: WorkshopConfig
}

export const EmailSigningExercises: React.FC<EmailSigningExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'cert-comparison',
      title: '1. RSA vs ML-DSA Certificate Fields',
      description:
        'Compare the captured RSA-3072 / CMS RSA-PSS and ML-DSA-65 samples. Distinguish the public-key component from complete SPKI, certificate DER/PEM, CMS and MIME bytes. Change the unsigned outer Subject and PEM line endings; identify which totals change.',
      badge: 'Certificates',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The RSA modulus is only one component of its encoded public key. Inspect each actual issuer, certificate signature, extensions and validity; the certificate ratio is specific to these samples. Outer Subject changes MIME size without changing signed content, while PEM line endings change textual bytes without changing DER. These samples are not a proof of email-purpose profile compliance or equal security.',
      productionCheck:
        'Decision & evidence: Verify your CA issues separate signing (digitalSignature) and encryption (keyEncipherment for ML-KEM per RFC 9935 §5) S/MIME profiles with id-kp-emailProtection and rfc822Name SAN, and test target mail clients against actual DER chains.',
      config: { step: 0 },
    },
    {
      id: 'signing-pipeline',
      title: '2. CMS SignedData Pipeline',
      description:
        'Walk through the four-stage signing pipeline: content preparation, SHA-256 hashing, signature generation, and CMS wrapping. Step through each stage and observe how the ASN.1 tree builds up.',
      badge: 'Signing',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'The CMS SignedData structure is algorithm-agnostic by design. The signer info contains the algorithm OID and signature bytes, but the overall structure is the same for ECDSA and ML-DSA.',
      productionCheck:
        'Decision & evidence: Confirm whether your email gateways, DLP appliances, and archival systems can parse RFC 9882 (standalone ML-DSA) or RFC 10082 (composite ML-DSA) CMS SignedData without stripping signatures or breaking long-term archive verification.',
      config: { step: 1 },
    },
    {
      id: 'kem-vs-transport',
      title: '3. KEM vs Key Transport for Encryption',
      description:
        'Toggle between RSA key transport and ML-KEM encryption modes. Compare how the CEK is delivered to the recipient in each case. Pay attention to the extra KDF and key-wrap steps in the KEM flow.',
      badge: 'Encryption',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        "RSA directly encrypts the CEK (one step). ML-KEM requires three steps: encapsulation, key derivation (HKDF), and key wrapping (AES-WRAP). The ML-KEM shared secret does not rest on RSA or elliptic curves, which Shor's algorithm breaks. A KEM alone is not the point: RSA-KEM (RFC 9690) uses the same KEM interface but still rests on RSA.",
      productionCheck:
        'Decision & evidence: Confirm recipient mail clients and gateways implement RFC 9629 KEMRecipientInfo with ML-KEM (RFC 9936) rather than RSA-KEM alone, and validate end-to-end decryptability on representative recipients before enforcing PQ encryption.',
      config: { step: 2 },
    },
    {
      id: 'recipient-info',
      title: '4. KEMRecipientInfo Deep Dive',
      description:
        'Study the RecipientInfo comparison table in the encryption demo. Understand every field of KEMRecipientInfo (RFC 9629) and how it differs from the classical KeyTransRecipientInfo.',
      badge: 'RFC 9629',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'KEMRecipientInfo adds fields for the KEM: kem (algorithm), kemct (KEM ciphertext), kdf (key derivation function), kekLength, an optional ukm, and wrap (key wrap algorithm). It keeps an encryptedKey field, so kemct and encryptedKey are two separate ciphertexts: kemct lets the recipient recompute the key-encryption key with their private key, and encryptedKey is the CEK wrapped under that key. In the CMS structure it sits in the ori choice of RecipientInfo: oriType is the id-ori-kem object identifier (1.2.840.113549.1.9.16.13.3) and oriValue is the KEMRecipientInfo.',
      productionCheck:
        'Decision & evidence: Inspect captured CMS envelopes from candidate S/MIME tools to confirm id-ori-kem, kemct, kdf, and wrap OIDs match RFC 9629 / RFC 9936 and that decryption fails cleanly if kemct or encryptedKey is tampered.',
      config: { step: 2 },
    },
    {
      id: 'migration-strategy',
      title: '5. Dual-Algorithm Migration Strategy',
      description:
        'Review the S/MIME extensions in the certificate viewer, then examine what smimeCapabilities tells a sender about the algorithms a correspondent can handle. Consider how an organization would maintain both RSA and ML-DSA certificates during transition.',
      badge: 'Migration',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'A sender can put both a KeyTransRecipientInfo (RSA) and a KEMRecipientInfo (ML-KEM) in one message for the same recipient, but both entries wrap the same CEK, so anyone who can break the RSA entry can read the message: the weakest permitted decryption path sets the confidentiality. That is multiple-recipient fallback, not a hybrid KEM, which combines the shared secrets of two algorithms into one key-encryption key. The smimeCapabilities attribute is a partial list of the algorithms a signer says it can handle, in order of preference.',
      productionCheck:
        'Decision & evidence: Document your policy for mixed-capability recipients (including when classical fallback is unacceptable for HNDL-sensitive mail) and test directory/LDAP and smimeCapabilities discovery across internal and external partners.',
      config: { step: 0 },
    },
    {
      id: 'live-hsm-custody',
      title: '6. Route CMS Operations Through a Live PKCS#11 Provider',
      description:
        'Initialize the in-browser PKCS#11 v3.2 software token (softhsmv3) in the Live HSM Provider step, then observe how ML-DSA signing and ML-KEM key operations are routed via provider URIs rather than raw PEM key files.',
      badge: 'Live HSM',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'Provider initialization separates application CMS code from key-custody mechanics, but a software token running in the same process does not provide hardware tamper resistance or host isolation.',
      productionCheck:
        'Decision & evidence: For production S/MIME gateways and signing servers, verify your hardware HSM firmware and PKCS#11 provider support ML-DSA and ML-KEM mechanisms, enforce non-extractable token keys, and review the vendor FIPS 140-3 Security Policy.',
      config: { step: 3 },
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
          Work through these scenarios to understand S/MIME certificate structure, CMS signing, and
          KEM-based encryption. Each exercise opens the relevant Workshop step &mdash; click
          &quot;Load &amp; Run&quot; to begin.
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
                <p className="text-xs text-muted-foreground mb-1">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
                <p className="text-xs text-muted-foreground">
                  <strong>{scenario.productionCheck.split(':')[0]}:</strong>
                  {scenario.productionCheck.slice(scenario.productionCheck.indexOf(':') + 1)}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => handleLoadAndRun(scenario)}
                className="max-md:min-h-touch btn inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground flex items-center gap-2 px-4 py-2 shrink-0"
              >
                <Play size={14} fill="currentColor" /> Load &amp; Run
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about email and document signing.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigate('/learn/quiz?category=email-signing')}
            className="max-md:min-h-touch btn inline-flex items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/80 flex items-center gap-2 px-4 py-2"
          >
            Take Quiz <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}
