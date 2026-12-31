// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { PenLine, ShieldCheck, Package, Globe, Cpu } from 'lucide-react'
import { CodeSigningIntroduction } from './components/CodeSigningIntroduction'
import { SecureBootChainMap } from './components/SecureBootChainMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CodeSigningExercises } from './components/CodeSigningExercises'
import { BinarySigning } from './workshop/BinarySigning'
import { CertChainBuilder } from './workshop/CertChainBuilder'
import { PackageSigning } from './workshop/PackageSigning'
import { SigstoreFlow } from './workshop/SigstoreFlow'
import { SecureBootChain } from './workshop/SecureBootChain'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'binary-signing',
    title: 'Step 1: Binary Signing',
    description: 'Explore a signing walkthrough or sign and check a sample message with ML-DSA.',
    icon: PenLine,
    frame: {
      shows:
        'Signing a sample message with ML-DSA, either as an illustrative walkthrough with example output sizes or in live mode, where a key pair is generated and the message is signed and checked, with its SHA-256 value shown separately as a fingerprint.',
      limits:
        'Live mode runs real ML-DSA in the SoftHSM3 WASM engine, but the keys are throwaway sample keys, and a passing check says nothing about publisher identity, release policy, timestamps or safe installation. Illustrative mode shows placeholder bytes and runs no signature check.',
      withYourTools:
        "Sign one of your own release artifacts with your signing tool's post-quantum option if it has one, verify it on a clean machine, and compare the signature size with the ML-DSA sizes shown here.",
    },
  },
  {
    id: 'cert-chain',
    title: 'Step 2: Certificate Chain',
    description: 'Build a PQC code signing certificate chain.',
    icon: ShieldCheck,
    frame: {
      shows:
        "A three-level ML-DSA code-signing chain, with an ML-DSA-87 root, an ML-DSA-65 intermediate and an ML-DSA-44 signing key, where each certificate's signature algorithm and size come from its issuer's key.",
      limits:
        "The certificates are generated with random bytes in X.509v3-shaped fields, so there are no real signatures and no path validation. Real profile, validity and key-protection rules come from the issuing CA's policy, and for public trust from the CA/Browser Forum Code Signing Baseline Requirements.",
      withYourTools:
        'Inspect a code-signing certificate you already use with openssl x509 -in cert.pem -noout -text, and confirm its Extended Key Usage lists Code Signing (1.3.6.1.5.5.7.3.3).',
    },
  },
  {
    id: 'package-signing',
    title: 'Step 3: Package Signing',
    description: 'Simulate RPM-style hybrid ML-DSA-87+Ed448 package signing.',
    icon: Package,
    frame: {
      shows:
        'RPM-style package signing in classical RSA-4096, ML-DSA-87 and hybrid ML-DSA-87 plus Ed448 modes, comparing signature size, verification time and which systems can verify each.',
      limits:
        'Nothing is signed: sizes and times are fixed figures and the signature bytes are random placeholders. The hybrid case follows what Red Hat describes for RHEL 10.1, where older systems verify only the RSA signature; signing your own packages this way is a Technology Preview, and no package manager is tested.',
      withYourTools:
        'Run rpm --checksig on a package from your own repository to see which signatures it carries, and check which RPM version your systems run.',
    },
  },
  {
    id: 'sigstore-flow',
    title: 'Step 4: Sigstore Flow',
    description: 'Walk through keyless signing and transparency logs.',
    icon: Globe,
    frame: {
      shows:
        'The Sigstore keyless signing flow step by step, from identity verification to a transparency log entry and the discarded short-lived key, with an ECDSA P-256 or an ML-DSA-65 view.',
      limits:
        "It is a walkthrough with fixed sample data: no Sigstore service is contacted and the log entries are invented. The ML-DSA-65 view only illustrates what a post-quantum flow could look like, so check Sigstore's documentation for what it supports today.",
      withYourTools:
        'Verify a real signed artifact with cosign, naming the certificate identity and issuer you expect, then look up its entry in the Rekor transparency log.',
    },
  },
  {
    id: 'secure-boot',
    title: 'Step 5: Secure Boot Chain',
    description: 'Explore firmware signing trust chain with LMS, XMSS, and ML-DSA.',
    icon: Cpu,
    frame: {
      shows:
        'A firmware signing and secure boot trust chain, stage by stage, with LMS/HSS, XMSS or ML-DSA-65 signing a sample firmware image, and what each algorithm costs in key size, signature size and state handling.',
      limits:
        'The run is a staged simulation on a mock firmware image with fixed sizes, and no real firmware is signed or verified. In production, LMS and XMSS signing keys must sit in a hardware cryptographic module (SP 800-208), ML-DSA keys usually do, and verification is anchored in hardware such as ROM, a TPM or a secure element.',
      withYourTools:
        "Find out from your device vendor's documentation which signature algorithm your boot ROM or firmware signing service supports, and whether it needs state kept for each signature.",
    },
  },
]

export const CodeSigningModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Code Signing & Supply Chain Security"
    description="Protect software distribution — from classical code signing to post-quantum ML-DSA package integrity."
    learn={(api) => <CodeSigningIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<SecureBootChainMap />} />}
    exercises={(api) => (
      <CodeSigningExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <BinarySigning key={`binary-signing-${configKey}`} />
        case 1:
          return <CertChainBuilder key={`cert-chain-${configKey}`} />
        case 2:
          return <PackageSigning key={`package-signing-${configKey}`} />
        case 3:
          return <SigstoreFlow key={`sigstore-flow-${configKey}`} />
        case 4:
          return <SecureBootChain key={`secure-boot-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
