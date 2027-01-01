// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Map, Clock, Container, Shield, Activity, GitBranch } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { PlatformEngExercises } from './components/PlatformEngExercises'
import { CicdPipelineBoundaryMap } from './components/PlatformEngVisuals'
import { PipelineCryptoInventory } from './workshop/PipelineCryptoInventory'
import { QuantumThreatTimeline } from './workshop/QuantumThreatTimeline'
import { ContainerSigningMigration } from './workshop/ContainerSigningMigration'
import { PolicyAsCodeEnforcer } from './workshop/PolicyAsCodeEnforcer'
import { CryptoPostureMonitor } from './workshop/CryptoPostureMonitor'
import { PlatformMigrationPlanner } from './workshop/PlatformMigrationPlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'pipeline-crypto-inventory',
    title: 'Step 1: Pipeline Crypto Inventory',
    description:
      'Map every cryptographic primitive embedded in your CI/CD pipeline from source control to runtime. Identify HNDL exposure per stage.',
    icon: Map,
    frame: {
      shows:
        'Which cryptographic assets a sample CI/CD pipeline holds at each stage from source control to runtime, which of them a quantum computer could break, and how long each stays exposed to harvest-now-decrypt-later.',
      limits:
        'The stages, assets and exposure windows are a fixed teaching sample reflecting common configurations as of early 2026. Your tool versions and settings decide the real algorithms, so confirm them with a scanner.',
      withYourTools:
        'Pick one pipeline stage you run and, for each certificate or key it uses, record the algorithm and key size, for example with openssl x509 -in cert.pem -noout -text, then note how long its data must stay secret.',
    },
  },
  {
    id: 'quantum-threat-timeline',
    title: 'Step 2: Quantum Threat Timeline',
    description:
      'Model HNDL risk for each pipeline asset under different CRQC arrival scenarios. Understand why short-lived certificates do not protect a recorded TLS session.',
    icon: Clock,
    frame: {
      shows:
        "How the sample pipeline's assets sort into windows that extend beyond, end by, or cannot be placed against a chosen quantum-computer year, with payload secrecy and signature trust kept apart.",
      limits:
        'The scenario years are planning assumptions rather than forecasts, and the cohort is a fictional estate starting in 2026. An asset with no modeled window is shown as unassessed, which is not the same as safe.',
      withYourTools:
        'For one of your systems, write down two dates separately, how long recorded traffic must stay secret and how long a signature must stay trusted, and compare each with a quantum-computer year you can defend.',
    },
  },
  {
    id: 'container-signing-migration',
    title: 'Step 3: Container Signing Migration',
    description:
      'Compare OCI artifact signing tools by PQC readiness. Walk through the ECDSA → ML-DSA migration path for cosign and Notation.',
    icon: Container,
    frame: {
      shows:
        'How five container and artifact signing approaches compare on signing algorithm, signature format, transparency log and post-quantum readiness, and what the migration from ECDSA to ML-DSA would involve.',
      limits:
        'The readiness ratings and target years are dated editorial entries, not tests of the tools, and they go stale as releases ship. The tool list is a sample, not every signing product.',
      withYourTools:
        'Check the release notes of the signing tool you use for ML-DSA support, then run cosign verify --key cosign.pub on one of your images and read the key algorithm with openssl pkey -pubin -in cosign.pub -text -noout.',
    },
  },
  {
    id: 'policy-as-code-enforcer',
    title: 'Step 4: Policy-as-Code Enforcer',
    description:
      'Evaluate a pinned ML-DSA certificate profile and verified build evidence alongside native API and admission policies. Distinguish declaration checks, issuance and cryptographic verification.',
    icon: Shield,
    frame: {
      shows:
        'How sample admission and API policies for Kubernetes certificate and artifact rules are written for their engines, plus two downloadable labs that check an ML-DSA certificate request and a signed build statement.',
      limits:
        'The rule cards are static text and are not executed in the browser. The labs depend on the tool versions they name and on a pinned fictional key, so a match proves a declared profile, not a deployed one.',
      withYourTools:
        'Load one rule into your policy engine in audit mode, for example a Kyverno policy, then list its results with kubectl get policyreport -A before you switch it to enforce.',
    },
  },
  {
    id: 'crypto-posture-monitor',
    title: 'Step 5: Crypto Posture Monitor',
    description:
      'Four-panel monitor: tested TLS observation and Prometheus alert sample, monitoring capability requirements, SIEM checklists, capacity planning calculators, and ACME certificate lifecycle with cert-manager.',
    icon: Activity,
    frame: {
      shows:
        'How a captured TLS handshake is turned into a negotiated-group metric and an alert decision, alongside monitoring capability notes, SIEM checklists, size-based capacity estimates and an ACME renewal walkthrough.',
      limits:
        'The browser only parses text you supply and contacts no server. Capacity figures are sample sizes with assumed timings, not measurements, and the checklists are not telemetry from a working product.',
      withYourTools:
        'Run openssl s_client -connect your-host:443 -brief against one of your services, read the negotiated group, and check an alert rule on it with promtool check rules and promtool test rules before you deploy it.',
    },
  },
  {
    id: 'platform-migration-planner',
    title: 'Step 6: Platform Migration Planner',
    description:
      'Six-phase migration runway: inventory → Root CA → TLS key exchange → artifact signing → CI identity → policy cut-over. Includes rollback decision tree.',
    icon: GitBranch,
    frame: {
      shows:
        'A six-phase order for moving a platform from inventory through root CA, TLS key exchange, artifact signing and CI identity to policy cut-over, with dependencies, durations, actions and a rollback decision tree.',
      limits:
        'The phase lengths and actions are a generic plan, and the progress ticks are kept only while the page is open. Real order and timing depend on your vendors, clients and change windows.',
      withYourTools:
        'Copy the six phases into your change tracker, replace each duration with your own estimate, and write down the rollback owner and trigger for the phase that is hardest to undo.',
    },
  },
]

export const PlatformEngPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<CicdPipelineBoundaryMap />} />}
    description="Inventory, migrate, and monitor every cryptographic primitive in your software delivery pipeline — CI/CD crypto assets, container signing, IaC defaults, policy enforcement, and posture monitoring with a quantum threat lens."
    learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <PlatformEngExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <PipelineCryptoInventory key={`pipeline-${configKey}`} />
        case 1:
          return <QuantumThreatTimeline key={`timeline-${configKey}`} />
        case 2:
          return <ContainerSigningMigration key={`signing-${configKey}`} />
        case 3:
          return <PolicyAsCodeEnforcer key={`policy-${configKey}`} />
        case 4:
          return <CryptoPostureMonitor key={`monitor-${configKey}`} />
        case 5:
          return <PlatformMigrationPlanner key={`migration-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
