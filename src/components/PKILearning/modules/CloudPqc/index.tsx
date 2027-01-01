// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Layers, CloudCog, ShieldAlert, ClipboardCheck } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CloudPqcIntroduction } from './components/CloudPqcIntroduction'
import { CloudSharedResponsibilityMap } from './components/CloudPqcVisuals'
import { CloudPqcExercises } from './components/CloudPqcExercises'
import { CloudEstateMapper } from './workshop/CloudEstateMapper'
import { ProviderCapabilityMatrix } from './workshop/ProviderCapabilityMatrix'
import { EdgeTlsKmsPlanner } from './workshop/EdgeTlsKmsPlanner'
import { SaasBoundaryChecklist } from './workshop/SaasBoundaryChecklist'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'estate-mapper',
    title: 'Step 1: Cloud Estate Mapper',
    description:
      'Separate customer-controlled vs. provider-managed crypto surfaces and distinguish cloud services from protected assets.',
    icon: Layers,
    frame: {
      shows:
        'Which crypto surfaces in a fictional multi-cloud estate the customer controls, shares or leaves to the provider, with harvest-now-decrypt-later urgency for each, and how a cloud service differs from the asset it protects.',
      limits:
        'The estate is a fixed fictional sample, not read from any cloud account, so it will not match a real inventory or tell you what your providers do.',
      withYourTools:
        'Export your own resource inventory from AWS Config, Azure Resource Graph or GCP Cloud Asset Inventory and mark each service by who controls its keys and algorithms.',
    },
  },
  {
    id: 'provider-capabilities',
    title: 'Step 2: Provider Capability Matrix',
    description:
      'Filter late-2026 AWS, Azure, and GCP PQC capabilities with regional caveats and exact production verification commands.',
    icon: CloudCog,
    frame: {
      shows:
        'What AWS, Azure and GCP offer for post-quantum edge TLS, KMS signing and key encapsulation, BYOK import and HSMs, as late-2026 reference rows with a status, a regional caveat and a verification command each.',
      limits:
        'The rows are a fixed late-2026 snapshot written from provider documentation, and availability varies by Region, protection level and endpoint type such as commercial, GovCloud or China. The commands are shown, not run here, so nothing proves what your account supports.',
      withYourTools:
        'Run the listed check against your own endpoint, for example openssl s_client -connect <endpoint>:443 -tls1_3 -groups X25519MLKEM768:X25519 -brief with an OpenSSL build that supports ML-KEM, and keep the negotiated group as evidence.',
    },
  },
  {
    id: 'edge-tls-kms-plan',
    title: 'Step 3: Edge TLS & KMS Cutover Lab',
    description:
      'Diagnose middlebox ClientHello truncation, edge-vs-origin TLS mismatch, RSA-only BYOK import, and FIPS 140-2 Historical cutover.',
    icon: ShieldAlert,
    frame: {
      shows:
        'Four cloud PQC cutover failure modes, such as a middlebox dropping an oversized X25519MLKEM768 ClientHello, each with sample telemetry, a mitigation and a rollback trigger, plus a staged sequence of validation gates.',
      limits:
        'The telemetry and message sizes are written sample values, not captured from a network, and the gate sequencer only tracks your ticks. It checks nothing in a real edge, KMS or CloudTrail.',
      withYourTools:
        'Test a handshake from a partner network or proxy path to your own staging edge with a PQ-capable client, and compare success and the negotiated group with a classical-only handshake.',
    },
  },
  {
    id: 'saas-boundary-check',
    title: 'Step 4: SaaS Boundary Checklist',
    description:
      'Scope SaaS and multi-account PQC evidence using Yes/No/Unknown triage where unanswered items never mean low exposure.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'How a fictional SaaS vendor and multi-account estate triage into Yes, No and Unknown answers, where any Unknown stays an evidence gap and never reads as low exposure.',
      limits:
        'Every item starts as Unknown and the verdict reflects only your ticks on a fictional case. Completing it does not certify any live SaaS tenant.',
      withYourTools:
        'Send the same questions to one of your SaaS vendors and keep dated probe output, CMVP certificate numbers or signed vendor statements as the evidence for each answer.',
    },
  },
]

export const CloudPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Plan and verify post-quantum migration across AWS, Azure, GCP, and SaaS: shared-responsibility boundaries, hybrid edge/origin TLS, cloud KMS/BYOK constraints, and vendor evidence scoping."
    learn={(api) => <CloudPqcIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<CloudSharedResponsibilityMap />} />}
    exercises={(api) => (
      <CloudPqcExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <CloudEstateMapper key={`estate-${configKey}`} />
        case 1:
          return <ProviderCapabilityMatrix key={`provider-${configKey}`} />
        case 2:
          return <EdgeTlsKmsPlanner key={`cutover-${configKey}`} />
        case 3:
          return <SaasBoundaryChecklist key={`saas-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
