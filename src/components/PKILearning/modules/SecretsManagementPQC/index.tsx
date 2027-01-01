// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Map, Database, RefreshCw, Cloud, GitBranch } from 'lucide-react'
import { SecretsManagementIntroduction } from './components/SecretsManagementIntroduction'
import { VaultDynamicSecretSequence } from './components/SecretsManagementVisuals'
import { SecretsManagementExercises } from './components/SecretsManagementExercises'
import { SecretsArchitectureMapper } from './workshop/SecretsArchitectureMapper'
import { VaultPQCSimulator } from './workshop/VaultPQCSimulator'
import { RotationPolicyDesigner } from './workshop/RotationPolicyDesigner'
import { CloudSecretsComparator } from './workshop/CloudSecretsComparator'
import { PipelineIntegrationLab } from './workshop/PipelineIntegrationLab'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

// Exported for the render tests that pin frame wording.
// eslint-disable-next-line react-refresh/only-export-components
export const PARTS: WorkshopPart[] = [
  {
    id: 'secrets-architecture-mapper',
    title: 'Step 1: Architecture Mapper',
    description: 'Classify your secret types by PQC risk level and HNDL exposure.',
    icon: Map,
    frame: {
      shows:
        'Which of the sample’s secret types carry critical or high PQC risk, the harvest-now-decrypt-later label for each, and the priority actions for the types you tick.',
      limits:
        'The risk levels and HNDL labels are fixed ratings in the module’s data file, and the counts only add up the boxes you tick, so nothing in your environment is scanned.',
      withYourTools:
        'List the secret stores your team actually runs, tick the matching types here, and check the priority list against the owner you name for each store in your own inventory.',
    },
  },
  {
    id: 'vault-pqc-simulator',
    title: 'Step 2: Vault Transit Simulator',
    description: 'Compare Vault transit examples with an executable application-side KEM envelope.',
    icon: Database,
    frame: {
      shows:
        'Classical and PQC key and ciphertext sizes for each Vault transit operation in the sample, and a fictional application that encrypts a sample token with ML-KEM-768 encapsulation, an HKDF-SHA256 key and AES-256-GCM, then runs authenticated decryption and tamper checks.',
      limits:
        'The size figures are fixed numbers in the module. The Vault calls are documented examples this page does not send to a Vault server; the envelope is an application-side example that Vault KV can store as opaque versioned data, while Vault transit does not perform ML-KEM.',
      withYourTools:
        'Start a throwaway Vault dev server with vault server -dev on your own machine, run the transit command for the operation you chose, and check whether your Vault version accepts the key type it names.',
    },
  },
  {
    id: 'rotation-policy-designer',
    title: 'Step 3: Rotation Policy Designer',
    description: 'Design PQC-aware rotation policies with automated TTL recommendations.',
    icon: RefreshCw,
    frame: {
      shows:
        'Each policy row’s TTL, checked against the sample’s maximum TTL when both are single durations, and an unvalidated YAML draft built from the rows.',
      limits:
        'The maximum TTLs are illustrative sample limits, not universal PQC requirements or an assessment of cryptographic security, and days are converted as 24 hours, 30 days a month and 365 days a year. A TTL that is not a single duration stays unassessed, and a comparison does not validate provider requirements; the YAML is an unvalidated draft and not native OpenBao configuration.',
      withYourTools:
        'Take one secret’s real rotation setting from your own secrets manager, compare it with the maximum TTL shown here, and replace that limit with the one your compliance requirement sets.',
    },
  },
  {
    id: 'cloud-secrets-comparator',
    title: 'Step 4: Cloud Provider Comparator',
    description: 'Compare AWS, Azure, GCP, and HashiCorp Vault PQC readiness.',
    icon: Cloud,
    frame: {
      shows:
        'Each secrets provider’s PQC status, shown as GA, partial, planned, none documented or not documented, with its roadmap note and encryption details beside it.',
      limits:
        'The status badge comes from the shared provider catalog, but the roadmap notes, algorithm lists and encryption details are written by hand in this module and can fall behind a provider’s own announcements.',
      withYourTools:
        'Read the PQC documentation your provider publishes for the secrets service you use, and confirm that its status matches the badge here before you plan a migration around it.',
    },
  },
  {
    id: 'pipeline-integration-lab',
    title: 'Step 5: Pipeline Integration Lab',
    description:
      'Integrate PQC-safe secrets into Kubernetes, GitHub Actions, and Terraform pipelines.',
    icon: GitBranch,
    frame: {
      shows:
        'Four pipeline patterns (Kubernetes with a Vault agent, GitHub Actions OIDC, GitLab CI tokens and the Terraform Vault provider), each with its secret injection method and the PQC status of its token, transport and identity layers.',
      limits:
        'The patterns and snippets are written examples that the page does not run against a cluster, a CI system or a Vault server. The Vault 1.21.0 JWT and KV-v2 fixture used a local test JWT key source, so live GitLab issuance and discovery were not tested, and the Hub sample does not verify your deployed identity provider or Vault.',
      withYourTools:
        'Run one non-production job from your own pipeline that reads a secret, and check that the identity token it receives carries only the claims and paths you expect.',
    },
  },
]

export const SecretsManagementPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Master PQC migration for secrets managers: classify secrets by risk, compare Vault transit operations with an application-side ML-KEM envelope, design rotation policies, and integrate into CI/CD pipelines."
    learn={(api) => <SecretsManagementIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<VaultDynamicSecretSequence />} />}
    exercises={(api) => (
      <SecretsManagementExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SecretsArchitectureMapper key={`mapper-${configKey}`} />
        case 1:
          return <VaultPQCSimulator key={`vault-${configKey}`} />
        case 2:
          return <RotationPolicyDesigner key={`rotation-${configKey}`} />
        case 3:
          return <CloudSecretsComparator key={`cloud-${configKey}`} />
        case 4:
          return <PipelineIntegrationLab key={`pipeline-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
