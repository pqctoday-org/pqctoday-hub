// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Cpu, FileCode, Network, Link2, KeyRound, Radio } from 'lucide-react'
import { IoTPQCIntroduction } from './components/IoTPQCIntroduction'
import { IoTChainByteBarVisual } from './components/IoTPQCVisuals'
import { IoTPQCExercises } from './components/IoTPQCExercises'
import {
  ConstrainedAlgorithmExplorer,
  type AlgorithmExplorerConfig,
} from './workshop/ConstrainedAlgorithmExplorer'
import {
  FirmwareSigningSimulator,
  type FirmwareSigningConfig,
} from './workshop/FirmwareSigningSimulator'
import {
  ConstrainedHandshakeVisualizer,
  type HandshakeConfig,
} from './workshop/ConstrainedHandshakeVisualizer'
import { CertChainAnalyzer, type CertChainConfig } from './workshop/CertChainAnalyzer'
import { FleetKeyManager } from './workshop/FleetKeyManager'
import { LpwanAirtimeSimulator, type LpwanConfig } from './workshop/LpwanAirtimeSimulator'
import type { FleetConfig } from './data/fleetTypes'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

// ids must equal manifest.workshopSteps[].id, in the same order (parity test)
const PARTS: WorkshopPart[] = [
  {
    id: 'constrained-algorithm',
    frame: {
      shows:
        'Which KEMs and signature schemes fit one of five device classes by RAM and flash, for verifying, signing or key establishment, using published Cortex-M4 cycle, stack and code-size benchmarks.',
      limits:
        'Fit is a rule of thumb: green means at most half the available RAM (and half the class flash where code size is reported), and the classes are representative points in the RFC 7228 and 7228bis ranges. Cycle counts come from four fixed Cortex-M4 benchmark sources and change with implementation, compiler and clock.',
      withYourTools:
        "Take your target microcontroller's RAM and flash from its datasheet, pick the matching class, enter the RAM you can spare for cryptography as a custom budget, and compare the verdicts with the pqm4 benchmarks.md figures for the scheme you plan to use.",
    },
    title: 'Step 1: Algorithm Explorer',
    description:
      'Check which KEMs and signatures fit each device class when the device verifies, signs or runs key establishment — with Cortex-M4 benchmark sources.',
    icon: Cpu,
  },
  {
    id: 'firmware-signing',
    frame: {
      shows:
        'A JSON update manifest signed and verified with ML-DSA or LMS in the in-browser token, a tampered copy failing verification, and the signature overhead for the chosen device and link, next to the image.',
      limits:
        'XMSS, FN-DSA and ECDSA only show sizes and compute no signature. The COSE and SUIT envelope is a sketch that is never encoded or verified, and the signed bytes are a JSON sample over an illustrative image, not a real update.',
      withYourTools:
        "Sign your own update manifest with your build pipeline's signing tool, then verify it with the public key the device holds, and flip one byte of the manifest to confirm verification fails.",
    },
    title: 'Step 2: Firmware Signing',
    description:
      'Sign and verify sample JSON-manifest bytes with ML-DSA or LMS; inspect a separate conceptual envelope sketch and the stated sample limits.',
    icon: FileCode,
  },
  {
    id: 'constrained-handshake',
    frame: {
      shows:
        'Byte counts, datagrams and 802.15.4 radio frames for a DTLS 1.3 and an EDHOC handshake with a chosen PQC KEM and signature, plus BLE Mesh provisioning key and ciphertext segments and Matter attestation chain sizes.',
      limits:
        'Every number is a model built from exact key and signature sizes and the message layout, with no stated error band and no packet capture. It counts one clean pass and does not simulate loss or retransmission, so a lossy link costs more.',
      withYourTools:
        "Capture one real DTLS or EDHOC exchange from your device with Wireshark, add up the bytes in each flight, and compare the totals with this step's model for the same algorithms.",
    },
    title: 'Step 3: Constrained Handshake',
    description:
      'Compare DTLS 1.3 and EDHOC sizes, datagrams and 802.15.4 frames, and what PQC keys cost in BLE Mesh and Matter provisioning.',
    icon: Network,
  },
  {
    id: 'cert-chain',
    frame: {
      shows:
        'The size of a root, intermediate and leaf certificate chain for each signature algorithm you pick, with the root not sent, and how compression, C509, raw public keys, a Merkle Tree Certificate proof or resumption change the bytes delivered.',
      limits:
        'Each certificate is modeled as about 300 B of X.509 structure (about 140 for C509) plus exact key and signature sizes, so real certificates with long names and extensions differ. Each delivery mode carries its own caveat, and the landmark-relative Merkle Tree Certificate proof only works if the relying party holds up-to-date landmarks.',
      withYourTools:
        "Measure the real chain a device receives with openssl x509 -in cert.pem -outform DER | wc -c for each certificate, then compare the total with this step's estimate for the same algorithms.",
    },
    title: 'Step 4: Certificate Chain',
    description:
      'Size a chain with the issuer’s signature in each certificate, the root left out, and compare compression, C509, raw keys, MTC and resumption.',
    icon: Link2,
  },
  {
    id: 'fleet-key-manager',
    frame: {
      shows:
        'How long a fleet-wide key update takes when each cell or collector works in parallel and a shared head-end HSM does one encapsulation and one signature per device, and which of the two is the larger time.',
      limits:
        'The network time counts only the KEM public key, the ciphertext and fixed framing, and leaves out the signature, so it is an incomplete comparison, not the full rotation time. HSM ratings are illustrative and the profile sizes are sample fleets.',
      withYourTools:
        "Look up your head-end HSM's rated signing and key-establishment operations per second in its datasheet, time one key update against a test device, and use both figures in your own rollout estimate instead of this step's preset rates.",
    },
    title: 'Step 5: Fleet Key Manager',
    description:
      'Plan a fleet-wide key rotation: per-cell network time against head-end HSM throughput, with known-answer tests for the primitives.',
    icon: KeyRound,
  },
  {
    id: 'lpwan-airtime',
    frame: {
      shows:
        'The channel time (Wi-SUN, NB-IoT) or duty-cycle wall-clock time (LoRaWAN) to deliver a signed firmware image, how much of the update the signature takes, and whether it fits a 24-hour window, with the same update signed with ECDSA beside it.',
      limits:
        'All airtime figures are model estimates from a fixed link efficiency and, for LoRaWAN, one spreading factor, a 1% duty cycle and a 13-byte MAC overhead, not a packet capture. Real retries, network load and regional rules change the result.',
      withYourTools:
        "Look up the maximum payload and time on air per frame at your data rate and your region's duty-cycle limit, divide your image-plus-signature size by the payload, multiply by the time on air and divide by the duty cycle.",
    },
    title: 'Step 6: LPWAN Airtime',
    description:
      'Deliver a signed firmware update over Wi-SUN, NB-IoT or LoRaWAN and see what the signature really costs next to the image and delivery mode.',
    icon: Radio,
  },
]

type StepConfig = Record<string, unknown> | undefined

export const IoTPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="PQC for constrained devices — algorithm fit by device class, firmware signing, constrained handshakes, certificate size, fleet keys and LPWAN airtime."
    learn={(api) => <IoTPQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<IoTChainByteBarVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <IoTPQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config?: StepConfig) => {
      const initial = config && (config as { step?: number }).step === index ? config : undefined
      switch (index) {
        case 0:
          return (
            <ConstrainedAlgorithmExplorer
              key={`constrained-${configKey}`}
              initial={initial as AlgorithmExplorerConfig | undefined}
            />
          )
        case 1:
          return (
            <FirmwareSigningSimulator
              key={`firmware-${configKey}`}
              initial={initial as FirmwareSigningConfig | undefined}
            />
          )
        case 2:
          return (
            <ConstrainedHandshakeVisualizer
              key={`handshake-${configKey}`}
              initial={initial as HandshakeConfig | undefined}
            />
          )
        case 3:
          return (
            <CertChainAnalyzer
              key={`cert-chain-${configKey}`}
              initial={initial as CertChainConfig | undefined}
            />
          )
        case 4:
          return (
            <FleetKeyManager
              key={`fleet-${configKey}`}
              initial={initial as Partial<FleetConfig> | undefined}
            />
          )
        case 5:
          return (
            <LpwanAirtimeSimulator
              key={`lpwan-${configKey}`}
              initial={initial as LpwanConfig | undefined}
            />
          )
        default:
          return null
      }
    }}
  />
)
