// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { KeyRound, GitBranch, ShieldAlert, Fingerprint, Network } from 'lucide-react'
import { StatefulSigsIntroduction } from './components/StatefulSigsIntroduction'
import { StatefulSignerBoundaryVisual } from './components/StatefulSigsVisuals'
import { StatefulSigsExercises } from './components/StatefulSigsExercises'
import { LMSKeyGenDemo } from './workshop/LMSKeyGenDemo'
import { XMSSKeyGenDemo } from './workshop/XMSSKeyGenDemo'
import { StateManagementVisualizer } from './workshop/StateManagementVisualizer'
import { SLHDSALiveDemo } from './workshop/SLHDSALiveDemo'
import { ThresholdSigningDemo } from './workshop/ThresholdSigningDemo'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'lms-keygen',
    title: 'Step 1: LMS Key Generation',
    description: 'Explore LMS parameter sets, Merkle tree structure, and key/signature sizes.',
    icon: KeyRound,
    frame: {
      shows:
        'A real LMS or HSS key pair for the parameter set you pick, generated in the browser HSM, and a signature from that key whose parts the page decodes.',
      limits:
        'The tree drawing is a sketch that shows at most five levels of the tree, and the signature is decoded for display, not verified. Sets above height 15 are marked production-only because key generation takes minutes.',
      withYourTools:
        'Generate an HSS or LMS key with your own signing tool, sign the same message the page uses, and compare the signature length with the size the Performance Matrix reports, allowing 4 B for HSS framing if your tool emits a bare LMS signature.',
    },
  },
  {
    id: 'xmss-keygen',
    title: 'Step 2: XMSS Key Generation',
    description: 'Compare XMSS with LMS at equivalent security levels.',
    icon: GitBranch,
    frame: {
      shows:
        'An XMSS key pair for the hash family and tree height you choose, or an XMSS^MT key pair, generated and signed in the browser HSM, with the remaining signature count read back from the engine after each signature.',
      limits:
        'The single-tree height 20 key is not generated here because key generation takes about ten minutes, and the SHAKE256 family is offered only at heights 16 and 20. Signatures are not verified, single-tree entries show a static layout schematic, and a hash and height combination the engine lacks is refused with an error.',
      withYourTools:
        'Check the XMSS parameter sets your HSM vendor documents as supported (the PKCS#11 mechanism list names only the XMSS mechanism, not the hash families or heights), then test key generation at the family and height you plan to deploy.',
    },
  },
  {
    id: 'state-management',
    title: 'Step 3: State Management',
    description:
      'Sign with a real HSS key, run it to exhaustion, and try to roll its state back to see what the HSM refuses.',
    icon: ShieldAlert,
    frame: {
      shows:
        'A real HSS key signing in the browser HSM until its leaves are used up, and the HSM reply to each attempt to roll its leaf counter back.',
      limits:
        'The rollback attempts are PKCS#11 calls against this one key, and the HSM refuses all of them, so the page shows the refusal rather than what a restored or cloned signer would do. The default tree is height 5, multi-level keys above total height 32 only show a capacity preview, and the emulator refusals do not show that a certified HSM enforces the same rule.',
      withYourTools:
        'For a stateful signing key you run, find where its leaf counter is stored, then check that a VM snapshot, a backup restore or a cloned signer cannot bring back an earlier counter value.',
    },
  },
  {
    id: 'slh-dsa-live',
    title: 'Step 4: SLH-DSA Live Demo',
    description:
      'Generate real SLH-DSA keys, sign, and verify via PKCS#11 — compare stateless vs stateful.',
    icon: Fingerprint,
    frame: {
      shows:
        'The FIPS 205 variant you pick is generated, signed and verified inside the browser PKCS#11 emulator (SoftHSM3, PKCS#11 v3.2), including a verification with a changed signing context.',
      limits:
        'The emulator is a WebAssembly build for this page and is not a certified module, so a successful round trip shows only that the engine agrees with itself. A key pair is a very large set of few-time FORS keys, and each signature uses part of the digest to select one of them, so its security degrades gradually as signatures accumulate, up to 2^64 signatures per key (FIPS 205 section 11). Because SLH-DSA keeps no counter, a copy of the private key cannot cause the one-time key reuse that NIST SP 800-208 section 9.1 warns about for LMS and XMSS, but all copies share the 2^64 limit, and FIPS 205 gives no rules for backing up or replicating keys. The ACVP sample panel below runs fixed sample vectors from the data folder, not your keys.',
      withYourTools:
        'With OpenSSL 3.5 or later, run openssl genpkey -algorithm SLH-DSA-SHA2-128s -out slh.pem, then run openssl pkey -in slh.pem -text -noout and compare the public key length with the size this page lists for that variant.',
    },
  },
  {
    id: 'threshold-signing',
    title: 'Step 5: Threshold Signing',
    description:
      'Distributed key control via the Haystack coalition construction (Kelsey, Lang, Lucks) — t-of-n trustees, simulated.',
    icon: Network,
    frame: {
      shows:
        'How the threshold you set decides whether enough trustee shares are selected to produce one signature, and how a single signer compares on key reuse risk.',
      limits:
        'The shares and the signature are deterministic stand-in values, not LMS cryptography, and the verified line on the result is a simulated label. The side-panel CRV sizes are rough figures by level count and threshold, and the demo caps the trustee count at 2 to 5.',
      withYourTools:
        'Check the side-panel CRV scale for your level count and threshold, then confirm that the aggregator can store and serve the published CRV alongside the trustee shares you plan to issue.',
    },
  },
]

export const StatefulSignaturesModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Stateful Hash Signatures (LMS/XMSS)"
    description="Master hash-based digital signatures — LMS and XMSS standardized in NIST SP 800-208, with security based on hash function properties rather than new hardness assumptions."
    learn={(api) => <StatefulSigsIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<StatefulSignerBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <StatefulSigsExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const c = config as { paramId?: string } | undefined
      switch (index) {
        case 0:
          return <LMSKeyGenDemo key={`lms-${configKey}`} initialParamId={c?.paramId} />
        case 1:
          return <XMSSKeyGenDemo key={`xmss-${configKey}`} initialParamId={c?.paramId} />
        case 2:
          return <StateManagementVisualizer key={`state-${configKey}`} />
        case 3:
          return <SLHDSALiveDemo key={`slhdsa-${configKey}`} context="stateful" />
        case 4:
          return <ThresholdSigningDemo key={`threshold-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
