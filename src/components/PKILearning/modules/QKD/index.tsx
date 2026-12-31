// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Radio, Hash, Globe, Network, Server } from 'lucide-react'
import { QKDIntroduction } from './components/QKDIntroduction'
import { QKDExercises } from './components/QKDExercises'
import { QkdBb84SequenceVisual } from './components/QKDVisuals'
import { BB84Simulator } from './workshop/BB84Simulator'
import { PostProcessingDemo } from './workshop/PostProcessingDemo'
import { DeploymentExplorer } from './workshop/DeploymentExplorer'
import { ProtocolIntegrationDemo } from './workshop/ProtocolIntegrationDemo'
import { HSMKeyDerivationDemo } from './workshop/HSMKeyDerivationDemo'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'bb84-simulator',
    title: 'Part 1: BB84 Protocol',
    description: 'Visual simulation of the BB84 quantum key distribution protocol.',
    icon: Radio,
    frame: {
      shows:
        'One BB84 run between Alice and Bob, from random bit and basis choice through measurement, basis comparison and sifting to an error-rate check, with an optional eavesdropper who intercepts a chosen share of the qubits.',
      limits:
        "This is a software model, not photons: bits and bases come from the browser's random generator and a wrong-basis measurement is a coin flip. It uses 8, 16 or 32 qubits and a fixed 11 percent abort threshold, with no error correction, privacy amplification or finite-key analysis.",
      withYourTools:
        'Ask your QKD vendor which error-rate abort threshold and finite-key analysis the system uses, and what its logs report when you test it with a known tap on the link.',
    },
  },
  {
    id: 'post-processing',
    title: 'Part 2: Post-Processing',
    description: 'Parity counting, sample SHA-256 output and HKDF with placeholder input.',
    icon: Hash,
    frame: {
      shows:
        "How Alice's and Bob's sample bits are compared with parity messages, how an assumed entropy budget, leaked parity bits and a reserve fix the output length of a public-seed Toeplitz extraction, and how SHA-256 and HKDF then run on sample bytes.",
      limits:
        'The bit strings are generated samples, and the entropy and reserve figures are assumptions typed in, not estimates from an error rate. The page proves no secrecy, runs no real error-correction protocol and has no authenticated confirmation. The HKDF step uses random placeholder bytes, with no ML-KEM operation.',
      withYourTools:
        "Read your QKD system's post-processing documentation and list how it reconciles errors, how it counts leaked bits, how it sizes privacy amplification and where its authentication keys come from.",
    },
  },
  {
    id: 'deployment-explorer',
    title: 'Part 3: Global Deployments',
    description: 'Interactive explorer of worldwide QKD deployments and adoption trends.',
    icon: Globe,
    frame: {
      shows:
        "A filterable table of 18 QKD and quantum-network projects by region, operator type, technology and status, with each entry's start year, description and source link.",
      limits:
        "The list is a fixed sample of publicly documented projects, not a live register or a complete survey, and an entry's status was true only when its source was written. It does not rate how well any system works.",
      withYourTools:
        'Pick a deployment near your sector, open its cited paper, and note its distance, technology and trusted relay nodes, then compare them with what your own link would need.',
    },
  },
  {
    id: 'protocol-integration',
    title: 'Part 4: QKD + Classical Protocols',
    description:
      'Explore local sample-key and HKDF outputs and a real IKEv2 key derivation with an RFC 8784 preshared key beside protocol references; no handshake or standard importer is executed.',
    icon: Network,
    frame: {
      shows:
        'Four panels on feeding a QKD-style key into classical protocols: an RFC 9258 TLS imported-PSK derivation, an IKEv2 key schedule with and without an RFC 8784 preshared key, a MACsec-context HKDF and, for contrast, a conventional SSH exchange-hash signature that uses no QKD key.',
      limits:
        'Every peer, nonce and key is fictional, and all computation runs locally in the browser: one side only for TLS and MACsec, two in-memory peers for IKEv2 and SSH. No handshake, peer authentication, key installation or QKD link is involved, and the MACsec panel performs no key agreement.',
      withYourTools:
        'Check whether your IPsec software supports RFC 8784 preshared keys and how it fetches one, then bring up a test tunnel with the key missing on one side and record what the software does.',
    },
  },
  {
    id: 'hsm-derivation',
    title: 'Part 5: HSM Key Derivation',
    description:
      'Import a local sample secret and attempt the existing HSM derivation; inspect its browser-visible output and limits.',
    icon: Server,
    frame: {
      shows:
        'A sample secret standing in for a QKD key is imported into a software HSM and turned by a NIST SP 800-108 counter-mode derivation into a 32-byte session key, with a repeat run and a one-bit context change compared.',
      limits:
        'The QKD key retrieval is always simulated. With Live HSM on, the import and derivation run in a browser SoftHSM that is not a validated module, and the sample secret and derived bytes are visible in browser memory. With it off, the output is random bytes.',
      withYourTools:
        "List your HSM's mechanisms with pkcs11-tool --module your-module.so -M and look for a counter-mode KDF, then derive a key per session context and confirm the derived key cannot be exported.",
    },
  },
]

export const QKDModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<QkdBb84SequenceVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="Explore QKD fundamentals, BB84 protocol simulation, classical post-processing, global deployments, QKD with classical protocols, and HSM key derivation."
    learn={(api) => <QKDIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <QKDExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.part, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const c = config as
        | {
            eveEnabled?: boolean
            numQubits?: number
            protocol?: 'tls' | 'ikev2' | 'macsec' | 'ssh'
          }
        | undefined
      switch (index) {
        case 0:
          return (
            <BB84Simulator
              key={`bb84-${configKey}`}
              initialEveEnabled={c?.eveEnabled}
              initialNumQubits={c?.numQubits}
            />
          )
        case 1:
          return <PostProcessingDemo key={`post-${configKey}`} />
        case 2:
          return <DeploymentExplorer key={`deploy-${configKey}`} />
        case 3:
          return (
            <ProtocolIntegrationDemo key={`protocol-${configKey}`} initialProtocol={c?.protocol} />
          )
        case 4:
          return <HSMKeyDerivationDemo key={`hsm-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
