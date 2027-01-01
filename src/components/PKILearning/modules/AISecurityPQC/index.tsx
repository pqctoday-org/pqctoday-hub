// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import {
  Database,
  FileCheck,
  Lock,
  UserCheck,
  ShoppingCart,
  Network,
  Calculator,
} from 'lucide-react'
import { Introduction } from './components/Introduction'
import { AISecurityExercises } from './components/AISecurityExercises'
import { AiPipelineBoundaryMap } from './components/AISecurityVisuals'
import { DataProtectionAnalyzer } from './workshop/DataProtectionAnalyzer'
import { DataAuthenticityVerifier } from './workshop/DataAuthenticityVerifier'
import { ModelWeightVault } from './workshop/ModelWeightVault'
import { AgentAuthDesigner } from './workshop/AgentAuthDesigner'
import { AgenticCommerceSimulator } from './workshop/AgenticCommerceSimulator'
import { Agent2AgentProtocol } from './workshop/Agent2AgentProtocol'
import { ScaleEncryptionPlanner } from './workshop/ScaleEncryptionPlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'data-protection-analyzer',
    title: 'Step 1: Data Protection Analyzer',
    description:
      'Audit AI pipeline crypto operations — identify quantum-vulnerable touchpoints and HNDL exposure at each stage.',
    icon: Database,
    frame: {
      shows:
        'Which stages of four sample AI pipelines (LLM pre-training, fine-tuning, RAG and model inference) use quantum-vulnerable public-key cryptography such as ECDH P-256, which hold data exposed to harvest-now-decrypt-later, and the PQC replacement named for each.',
      limits:
        'The pipelines, stage descriptions, priorities and replacement algorithms are a fixed authored sample, not an audit of a real system. Nothing is scanned or run, and the counts depend only on the flags written into the sample.',
      withYourTools:
        'List the key exchanges and signatures in one of your own AI data pipelines (TLS endpoints, storage wrapping keys, signing steps) and mark which have data that must stay secret for years.',
    },
  },
  {
    id: 'data-authenticity-verifier',
    title: 'Step 2: Data Authenticity Verifier',
    description:
      'Evaluate fictional tool observations and compare accuracy with recall. Distinguish provenance claims from content truth and fictional model-collapse scores.',
    icon: FileCheck,
    frame: {
      shows:
        'That a signed model manifest proves only which bytes the publisher signed, and that detector and matcher results need their own labeled evaluation, where accuracy can hide a recall of zero.',
      limits:
        'The manifest check really runs ML-DSA-65 and SHA-256 in your browser, and the three primitive checks are two round trips (ML-DSA-65, AES-GCM) and one SHA-256 reference test. The observations, collapse scores and signing times are fictional or planning figures, not measurements of any product.',
      withYourTools:
        "Sign one model file's SHA-256 digest with your own signing service, verify it on a second machine, and for any synthetic-content detector keep labeled examples to count its false positives and false negatives.",
    },
  },
  {
    id: 'model-weight-vault',
    title: 'Step 3: Model Weight Vault',
    description:
      'Configure encryption, key wrapping, and signing for model weights. Compare classical vs PQC overhead.',
    icon: Lock,
    frame: {
      shows:
        'How the choice of key-wrapping algorithm, model-signing algorithm, model size and deployment profile changes the sample size and overhead figures for protecting model weights.',
      limits:
        'No encryption, signing, attestation or deployment runs here. Byte sizes are the standard key and signature sizes, but the operation times, file-size limits and deployment profiles are fictional, and choosing PQC algorithms does not show a model is protected.',
      withYourTools:
        'Check whether your key-management service can wrap a data key with ML-KEM and sign a model file with ML-DSA, and record the signature size and signing time you measure.',
    },
  },
  {
    id: 'agent-auth-designer',
    title: 'Step 4: Agent Auth Designer',
    description:
      'Design authentication architectures and delegation chains for AI agents with PQC credentials.',
    icon: UserCheck,
    frame: {
      shows:
        'How credential sizes add up along sample AI-agent delegation chains when classical and PQC sizes are compared hop by hop, and which classical links in each chain are quantum-vulnerable.',
      limits:
        'The agent types, chains and token sizes are authored sample figures, not the output of a real identity system. No token is issued or verified, and the totals ignore compression and transport overhead.',
      withYourTools:
        "Trace one real agent request across its hops, note what credential each hop presents and its signature algorithm, then check the hop's header size limit against a larger PQC signature.",
    },
  },
  {
    id: 'agentic-commerce-simulator',
    title: 'Step 5: Agentic Commerce Simulator',
    description:
      'Step through agent-to-agent transaction flows with quantum overlay to identify vulnerable crypto.',
    icon: ShoppingCart,
    frame: {
      shows:
        'Where in four sample agent-to-agent flows the cryptography is quantum-vulnerable, and how the authored classical and PQC step latencies add up.',
      limits:
        'The flows are scripted, and every latency is an authored scenario figure, not a measurement. No payment, signature or key exchange is executed, and the percentage is the relative change between the summed classical and PQC latencies.',
      withYourTools:
        'Draw one real agent-to-agent transaction as steps, mark each signature or key exchange, and time the steps in your own environment before comparing with a PQC option.',
    },
  },
  {
    id: 'agent-to-agent-protocol',
    title: 'Step 6: Agent-to-Agent Protocol',
    description: 'Design PQC-secured communication protocols for autonomous agent interactions.',
    icon: Network,
    frame: {
      shows:
        'How picking a transport, authentication method, message signature, session KEM and message format changes the estimated handshake size, message overhead and bandwidth of an agent-to-agent protocol.',
      limits:
        'The estimate uses the standard ML-KEM and ML-DSA sizes, but latency and bandwidth are model estimates, and the star ratings are a teaching rubric. No handshake or interoperability check runs, and a KEM category does not rate the whole protocol.',
      withYourTools:
        'Capture a real handshake between two of your agents with a packet tool, read the certificate and key-share sizes, and compare them with the estimate for the same choices.',
    },
  },
  {
    id: 'scale-encryption-planner',
    title: 'Step 7: Scale Encryption Planner',
    description:
      'Calculate PQC migration requirements at enterprise scale — key counts, KMS ops, HNDL risk windows.',
    icon: Calculator,
    frame: {
      shows:
        'How data volume, model count, regions, inference rate and retention years turn into estimated key counts, key-management operations per day and a retention-window band.',
      limits:
        'The formulas, the 2026 base year, the Low, Medium and High bands and the four-phase schedule are fixed example assumptions. They are not a capacity plan, a measured throughput or a forecast of quantum arrival.',
      withYourTools:
        "Count the data keys, key-encryption keys and daily key-management calls in one of your own AI systems, then compare them with the planner's figures for a similar size.",
    },
  },
]

export const AISecurityPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<AiPipelineBoundaryMap />} />}
    description="Quantum threats to AI systems — data pipeline protection, model weight security, agent authentication, agentic commerce, and encryption at scale."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <AISecurityExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <DataProtectionAnalyzer key={`dpa-${configKey}`} />
        case 1:
          return <DataAuthenticityVerifier key={`dav-${configKey}`} />
        case 2:
          return <ModelWeightVault key={`mwv-${configKey}`} />
        case 3:
          return <AgentAuthDesigner key={`aad-${configKey}`} />
        case 4:
          return <AgenticCommerceSimulator key={`acs-${configKey}`} />
        case 5:
          return <Agent2AgentProtocol key={`a2a-${configKey}`} />
        case 6:
          return <ScaleEncryptionPlanner key={`sep-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
