// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Cpu, ShieldCheck, Lock, Link2, AlertTriangle } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { TeeTrustBoundaryVisual } from './components/ConfidentialComputingVisuals'
import { ConfidentialComputingExercises } from './components/ConfidentialComputingExercises'
import { TEEArchitectureExplorer } from './workshop/TEEArchitectureExplorer'
import { AttestationWorkshop } from './workshop/AttestationWorkshop'
import { EncryptionMechanisms } from './workshop/EncryptionMechanisms'
import { TEEHSMTrustedChannel } from './workshop/TEEHSMTrustedChannel'
import { QuantumThreatMigration } from './workshop/QuantumThreatMigration'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'tee-architecture-explorer',
    title: 'Step 1: TEE Architecture Explorer',
    description:
      'Compare 7 TEE architectures by isolation scope, encryption, attestation, and PQC readiness.',
    icon: Cpu,
    frame: {
      shows:
        'Seven TEE architectures (Intel SGX and TDX, ARM TrustZone and CCA, AMD SEV-SNP, RISC-V Keystone, AWS Nitro Enclaves) compared by isolation scope, memory encryption, attestation and post-quantum readiness.',
      limits:
        'The entries are fixed data written from public vendor documentation as of November 2026, and the PQC migration dates are estimates. Vendor roadmaps change, so check them before a deployment decision.',
      withYourTools:
        "Pick the TEE your own platform uses and compare this step's isolation scope and attestation fields with the vendor's current documentation for your CPU generation and firmware.",
    },
  },
  {
    id: 'attestation-workshop',
    title: 'Step 2: Attestation Workshop',
    description:
      'Step through remote attestation flows for Intel DCAP, ARM CCA, AMD SEV-SNP, and AWS Nitro.',
    icon: ShieldCheck,
    frame: {
      shows:
        'The message flows of Intel DCAP, ARM CCA, AMD SEV-SNP and AWS Nitro attestation with the quantum-vulnerable steps marked, and a real appraisal of one recorded AMD SEV-SNP report.',
      limits:
        'The flow stepper only displays simplified flows. The AMD checks (certificate chain, report signature, pinned measurement, challenge) run for real in your browser, but on one recorded report from an open-source project, with its recorded challenge; the binding to a post-quantum key is simulated, and guest policy, revocation and minimum TCB are not appraised. The algorithm checks at the end run ML-DSA and ML-KEM on the engine without parsing any quote.',
      withYourTools:
        "Fetch an attestation report from a confidential VM you run and verify its certificate chain and signature with the vendor's own verification tool or your cloud's attestation service before you trust its measurement.",
    },
  },
  {
    id: 'encryption-mechanisms',
    title: 'Step 3: Encryption Mechanisms',
    description:
      'Explore memory encryption engines, sealing key derivation, and Grover impact on AES key sizes.',
    icon: Lock,
    frame: {
      shows:
        'How the memory encryption engines of the compared TEE platforms protect memory and what each one covers, and the idealized Grover key-search cost for AES-128, AES-192 and AES-256.',
      limits:
        'The Grover figure is the idealized 2^(n/2) iteration count, an illustration and not a prediction: it ignores the long circuit depth and the fault-tolerant quantum computer a real attack would need. Engine behavior also varies with CPU generation and firmware.',
      withYourTools:
        "Look up which memory encryption mode and AES key width your own confidential-VM hosts use, in the vendor documentation or the platform's attestation report, and compare them with this table.",
    },
  },
  {
    id: 'tee-hsm-channel',
    title: 'Step 4: TEE-HSM Trusted Channel',
    description:
      'Design mutual authentication and PQC key provisioning between TEE enclaves and HSMs.',
    icon: Link2,
    frame: {
      shows:
        'A key-provisioning channel between a TEE and an HSM built from real SoftHSM3 operations: ML-DSA-65 signing, ML-KEM-768 encapsulation and AES-256 key wrap, or the classical ECDSA P-256 path.',
      limits:
        'When you switch the live engine on, those PKCS#11 calls really run in your browser, but the enclave measurement, the report_data binding and the sample signer are simulated, and no SGX, TDX or SEV-SNP quote is parsed. SoftHSM3 here is a teaching engine, not a validated HSM or a hardware TEE.',
      withYourTools:
        "Check your HSM vendor's documentation for which attestation evidence it can verify before releasing a key to an enclave, and which signature and KEM algorithms it offers for that channel.",
    },
  },
  {
    id: 'quantum-threat-migration',
    title: 'Step 5: Quantum Threat Migration',
    description:
      'Assess quantum risks per TEE component and build a prioritized PQC migration plan.',
    icon: AlertTriangle,
    frame: {
      shows:
        'Five quantum threat vectors against TEE components, sorted by severity, migration priority and effort, with assumed planning timelines and the vectors that expose recorded data to harvest-now-decrypt-later.',
      limits:
        "Severity, priority and effort are fixed ratings written into the Hub, and the timeline years are this lesson's own planning assumptions, not published vendor roadmaps. Nothing here is scored from your own estate.",
      withYourTools:
        'List the attestation signatures, key-wrapping keys and sealed-storage keys your own TEE workloads depend on, and order them by how long the data they protect must stay secret.',
    },
  },
]

export const ConfidentialComputingModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="TEE architectures, remote attestation, memory encryption, TEE-HSM integration, and quantum threat analysis for confidential computing."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<TeeTrustBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <ConfidentialComputingExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <TEEArchitectureExplorer key={`tee-arch-${configKey}`} />
        case 1:
          return <AttestationWorkshop key={`attestation-${configKey}`} />
        case 2:
          return <EncryptionMechanisms key={`encryption-${configKey}`} />
        case 3:
          return <TEEHSMTrustedChannel key={`tee-hsm-${configKey}`} />
        case 4:
          return <QuantumThreatMigration key={`quantum-threat-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
