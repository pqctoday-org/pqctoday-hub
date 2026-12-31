// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useCallback, type FC } from 'react'
import { Key, Lock, Shield, Layers, Search, Fingerprint, LockKeyhole } from 'lucide-react'
import { HybridCryptoIntroduction } from './components/HybridCryptoIntroduction'
import { HybridSignatureDecisionVisual } from './components/HybridSignatureDecisionVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { HybridCryptoExercises } from './components/HybridCryptoExercises'
import { HybridKeyGeneration } from './workshop/HybridKeyGeneration'
import { HybridEncryptionDemo } from './workshop/HybridEncryptionDemo'
import { HybridCASetup } from './workshop/HybridCASetup'
import { HybridCertFormats } from './workshop/HybridCertFormats'
import { HybridCertInspector } from './workshop/HybridCertInspector'
import { HybridSignatures } from './workshop/HybridSignatures'
import { HpkeWorkshop } from './workshop/HpkeWorkshop'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { useOpenSSLStore } from '@/components/OpenSSLStudio/store'
import type { CertResult } from './services/HybridCryptoService'
import manifest from './manifest'

interface SavedCASummary {
  classicalLabel?: string
  pqcLabel?: string
}

const PARTS: WorkshopPart[] = [
  {
    id: 'key-generation',
    frame: {
      shows:
        'Key, ciphertext or signature sizes and generation times for X25519, ECDH P-256, ML-KEM-768 and the X25519MLKEM768 pair, or for ECDSA P-256, ML-DSA-65 and a shared-binding signature model, side by side.',
      limits:
        'Timings are one browser run in the in-browser OpenSSL build and vary by device. The hybrid KEM row is X25519 and ML-KEM-768 generated as two separate keys, not one fused object, and the shared-binding signature row runs in JavaScript, not OpenSSL.',
      withYourTools:
        'With OpenSSL 3.5 or later, export each public key, for example openssl genpkey -algorithm ML-KEM-768 | openssl pkey -pubout -out mlkem768.pub and the same for X25519, then compare the two file sizes.',
    },
    title: 'Step 1: Key Generation',
    description: 'Compare classical, PQC, and hybrid key generation.',
    icon: Key,
  },
  {
    id: 'encrypt-sign',
    frame: {
      shows:
        "One X25519 exchange and one ML-KEM-768 encapsulation run through the token's PKCS#11 calls, their two shared secrets joined by HKDF into a single 32-byte session key, then compared with X-Wing-style and plain-concatenation combiners.",
      limits:
        "The demo's combiner mixes in only the two secrets and a fixed label, not the key shares or public keys that deployed combiners bind, so it shows the idea and not a design to copy. It runs in a browser sandbox engine that is not a validated HSM.",
      withYourTools:
        'In the documentation or source of the TLS or KMS library you use, find how its X25519MLKEM768 hybrid joins the two shared secrets (their order and the key derivation that follows), and compare that with the combiner built in this step.',
    },
    title: 'Step 2: Hybrid KEM',
    description:
      'X25519 ECDH plus ML-KEM-768 encapsulation, combined into one session key; compare combiners.',
    icon: Lock,
  },
  {
    id: 'hpke',
    frame: {
      shows:
        'An RFC 9180 HPKE sender and recipient built from PKCS#11 calls, in three call sequences: composed from v3.2 pieces, the PKCS#11 v3.3 working-draft composite KEM, and a single-call proposal, for post-quantum-only and hybrid suites.',
      limits:
        'PKCS#11 v3.2 and the v3.3 draft have no HPKE mechanism, and the single-call form is a proposal that is part of no standard. Keys are random here, so a round trip does not show conformance to the published seed-based HPKE vectors.',
      withYourTools:
        'Take one test vector from RFC 9180 Appendix A, feed its keys and info to your HPKE library, and check that it reproduces the published enc value and ciphertext.',
    },
    title: 'Step 3: HPKE',
    description:
      'RFC 9180 Hybrid Public Key Encryption: composed from PKCS#11 v3.2 pieces, shown beside the v3.3 draft composite KEM and a PQCToday single-call proposal.',
    icon: LockKeyhole,
  },
  {
    id: 'hybrid-signatures',
    frame: {
      shows:
        'Concatenated, nested and shared-binding hybrid signatures over an elliptic-curve component and an ML-DSA component, with each component checked on its own and a test that swaps in a replacement ML-DSA key while keeping the original EC signature.',
      limits:
        'In concatenation and nesting only the ML-DSA-65 half runs in the in-browser token engine and the EC-Schnorr half runs in JavaScript; in the shared-binding model both run in JavaScript. That model is a local learning construction inspired by ePrint 2025/2059, not the published scheme, its proof, or an RFC 10073 implementation.',
      withYourTools:
        'Take a composite or concatenated signature from your own system, remove one component, and confirm whether your verifier still accepts the other half on its own.',
    },
    title: 'Step 4: Hybrid Signatures',
    description:
      'Concatenation, nesting and a local shared-binding model: execute component checks and a public-only replacement experiment, not a published-scheme security proof.',
    icon: Fingerprint,
  },
  {
    id: 'ca-setup',
    frame: {
      shows:
        'A self-signed ECDSA P-256 root and a self-signed ML-DSA-65 root, each made with an OpenSSL req command line, with the parsed certificate and its PEM size shown.',
      limits:
        'Both roots are throwaway 365-day sandbox CAs kept in the browser session, with no policy, revocation or key protection. The step does not test whether any relying party accepts an ML-DSA root.',
      withYourTools:
        'Create a test root yourself with openssl genpkey -algorithm ML-DSA-65 -out ca.key, then openssl req -new -x509 -key ca.key -out ca.crt -days 365 -subj /CN=TestRoot -addext "basicConstraints=critical,CA:TRUE" -addext "keyUsage=critical,keyCertSign,cRLSign" on OpenSSL 3.5 or later.',
    },
    title: 'Step 5: CA Setup',
    description: 'Generate classical and PQC root CAs for the certificate sandbox.',
    icon: Shield,
  },
  {
    id: 'hybrid-formats',
    frame: {
      shows:
        'Several certificate designs minted under fresh workshop CAs, including pure ML-DSA, SLH-DSA, composite, alternative-signature, related-certificate and ML-KEM forms, with the checks each design passes and its structure.',
      limits:
        'The checks cover the listed signature, advertisement and profile items, not full PKIX validation: validity time, revocation, trust anchors and path policy are not evaluated. Stock OpenSSL cannot read the composite certificates, and the certificate-discovery format uses a draft encoding with unassigned OIDs.',
      withYourTools:
        'Dump the structure of any certificate your OpenSSL cannot parse with openssl asn1parse -in cert.pem -i, and check the algorithm OID against the standard that defines it.',
    },
    title: 'Step 6: Hybrid Formats',
    description: 'Generate and compare hybrid X.509 certificate approaches.',
    icon: Layers,
  },
  {
    id: 'inspect-compare',
    frame: {
      shows:
        'The encoded fields and byte sizes of the certificates saved in Step 6, and of six reference certificates from the IETF PQC hackathon repository, RFC 9909 Appendix C.3 and the pinned LAMPS composite test vectors.',
      limits:
        'It parses and displays bytes, and for a saved composite certificate runs one self-signature check; no signature check runs on the reference certificates. The saved files are sandbox samples whose names do not prove origin, and no trust path or revocation is evaluated.',
      withYourTools:
        'Run openssl x509 -in cert.pem -text -noout on a certificate from your own PKI, and read the signature algorithm line, the public key size and the extensions.',
    },
    title: 'Step 7: Inspect & Compare',
    description: 'Deep-dive into certificate structures with IETF reference artifacts.',
    icon: Search,
  },
]

export const HybridCryptoModule: FC = () => {
  const [savedCAs, setSavedCAs] = useState<SavedCASummary | null>(null)

  const handleCAGenerated = useCallback(
    (cas: {
      classical: (CertResult & { label: string }) | null
      pqc: (CertResult & { label: string }) | null
    }) => {
      const { addFile, removeFile } = useOpenSSLStore.getState()
      const encoder = new TextEncoder()
      removeFile('step5-classical-ecdsa-root-ca.pem')
      removeFile('step5-pqc-mldsa65-root-ca.pem')
      if (cas.classical?.pem && !cas.classical.error) {
        const bytes = encoder.encode(cas.classical.pem)
        addFile({
          name: 'step5-classical-ecdsa-root-ca.pem',
          type: 'cert',
          content: bytes,
          size: bytes.length,
          timestamp: Date.now(),
        })
      }
      if (cas.pqc?.pem && !cas.pqc.error) {
        const bytes = encoder.encode(cas.pqc.pem)
        addFile({
          name: 'step5-pqc-mldsa65-root-ca.pem',
          type: 'cert',
          content: bytes,
          size: bytes.length,
          timestamp: Date.now(),
        })
      }
      setSavedCAs({
        classicalLabel:
          cas.classical?.pem && !cas.classical.error ? cas.classical.label : undefined,
        pqcLabel: cas.pqc?.pem && !cas.pqc.error ? cas.pqc.label : undefined,
      })
    },
    []
  )

  return (
    <ModuleShell
      manifest={manifest}
      title="Hybrid & Composite Cryptography"
      description="Combine classical and PQC algorithms for defense in depth during the quantum transition."
      learn={(api) => <HybridCryptoIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
      visual={
        <ModuleVisualTab moduleId={manifest.id} diagram={<HybridSignatureDecisionVisual />} />
      }
      exercises={(api) => (
        <HybridCryptoExercises
          onNavigateToWorkshop={api.goToWorkshop}
          onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
        />
      )}
      workshopParts={PARTS}
      onReset={() => {
        const { removeFile } = useOpenSSLStore.getState()
        removeFile('step5-classical-ecdsa-root-ca.pem')
        removeFile('step5-pqc-mldsa65-root-ca.pem')
        setSavedCAs(null)
      }}
      renderWorkshopStep={(index, configKey, config) => {
        const c = config as { category?: 'kem' | 'signature' } | undefined
        switch (index) {
          case 0:
            return <HybridKeyGeneration key={`keygen-${configKey}`} initialCategory={c?.category} />
          case 1:
            return <HybridEncryptionDemo key={`enc-${configKey}`} />
          case 2:
            return <HpkeWorkshop key={`hpke-${configKey}`} />
          case 3:
            return <HybridSignatures key={`hybrid-sigs-${configKey}`} />
          case 4:
            return (
              <div className="space-y-4" key={`ca-${configKey}`}>
                <HybridCASetup onCAGenerated={handleCAGenerated} />
                {(savedCAs?.classicalLabel || savedCAs?.pqcLabel) && (
                  <p className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                    <strong className="text-foreground">Saved to OpenSSL Studio workspace:</strong>{' '}
                    {[savedCAs.classicalLabel, savedCAs.pqcLabel].filter(Boolean).join(' and ')}.
                    Note: Step 6 mints dedicated per-format SoftHSMv3 CAs so each of the seven
                    hybrid/PQC certificate formats is verified independently across engines.
                  </p>
                )}
              </div>
            )
          case 5:
            return <HybridCertFormats key={`formats-${configKey}`} />
          case 6:
            return <HybridCertInspector key={`inspect-${configKey}`} />
          default:
            return null
        }
      }}
    />
  )
}
