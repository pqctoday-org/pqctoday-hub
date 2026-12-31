// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Radio, Cpu, Clock, ClipboardCheck } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { EnergyUtilitiesIntroduction } from './components/EnergyUtilitiesIntroduction'
import { EnergyGridTrustBoundaryVisual } from './components/EnergyUtilitiesVisuals'
import { EnergyUtilitiesExercises } from './components/EnergyUtilitiesExercises'
import { GridProtocolMapper } from './workshop/GridProtocolMapper'
import { SubstationMtuBudget } from './workshop/SubstationMtuBudget'
import { SmartMeterLifecyclePlanner } from './workshop/SmartMeterLifecyclePlanner'
import { GridEvidenceScope } from './workshop/GridEvidenceScope'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'grid-protocol-mapper',
    title: 'Step 1: Grid Protocol Mapper',
    description:
      'Map utility zones across substations, SCADA control centers, AMI meshes, and DER edge gateways, separating operational services from protected assets.',
    icon: Radio,
    frame: {
      shows:
        'How four zones of a fictional utility estate, the substation, the SCADA control center, the AMI mesh and the DER edge, differ in harvest-now-decrypt-later exposure and in which operational service rides on which protected asset.',
      limits:
        'The estate and its exposure ratings are a fictional teaching sample, not a discovery of a real grid. Reconcile any real mapping against passive OT discovery in production.',
      withYourTools:
        'For one zone you run, list each operational service and the asset it protects from your passive OT discovery output, and keep the two lists separate.',
    },
  },
  {
    id: 'substation-mtu-budget',
    title: 'Step 2: Substation MTU & Latency Lab',
    description:
      'Compare ECDSA P-256, RSA-2048, ML-KEM-768, ML-DSA-44/65, and HMAC-SHA-256 across IEC 62351, DNP3-SA, RF-mesh, and ICCP link budgets.',
    icon: Cpu,
    frame: {
      shows:
        'Whether the exact FIPS 203 and 204 wire sizes of ML-KEM-768, ML-DSA-44 and ML-DSA-65, set against ECDSA P-256, RSA-2048 and HMAC-SHA-256, fit the MTU and latency budget of four substation and utility link profiles.',
      limits:
        'The key and signature sizes are exact, but the link profiles and timing figures are illustrative engineering estimates, not measurements. Verify timing on your vendor hardware-in-the-loop testbed.',
      withYourTools:
        'Capture a real frame from one of your links with a packet analyser, then add the signature size from the table to its length and compare the sum with that link MTU.',
    },
  },
  {
    id: 'smart-meter-lifecycle',
    title: 'Step 3: Field Asset Lifecycle Planner',
    description:
      'Model 15–25 year IED, RTU, smart-meter, and DER lifecycles against Mosca windows to separate interim gateway mitigations from hardware refreshes.',
    icon: Clock,
    frame: {
      shows:
        'Whether a 15 to 25 year IED, RTU, smart-meter or DER asset deployed on a given year outlives the Mosca window, and so needs interim gateway or symmetric-key controls instead of waiting for a hardware refresh.',
      limits:
        'The deploy year, asset lifetime, confidentiality period and migration lead time are sample inputs you can change, while the baseline is the current calendar year, and the CRQC horizon is a planning assumption, not a prediction. Test several horizons, because the result moves with each.',
      withYourTools:
        'Replace the sample values with the install dates, vendor support end dates and data retention periods from your own asset register, and run the 2030, 2035 and 2040 horizons.',
    },
  },
  {
    id: 'grid-evidence-scope',
    title: 'Step 4: Grid Evidence Checklist',
    description:
      'Scope utility OT/IT and OEM supply-chain PQC evidence using Yes/No/Unknown triage where unanswered items never mean low exposure.',
    icon: ClipboardCheck,
    frame: {
      shows:
        "How six sample evidence items for a fictional utility's OT, IT and OEM supply chain, from an OT crypto inventory to regulatory mapping, add up to a verdict where every unanswered item counts as an evidence gap.",
      limits:
        'It is a self-reported checklist with no evidence attached, so a full set of Yes answers does not certify a utility or fleet. Keep test reports, packet captures and active CMVP FIPS 140-3 certificate numbers in production.',
      withYourTools:
        'For each item you answer Yes, attach the artifact that backs it, such as a packet capture, a test report or a certificate number, and leave the item Unknown until you have it.',
    },
  },
]

export const EnergyUtilitiesPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Plan and verify post-quantum migration across power generation, transmission substations, SCADA control centers, AMI smart-meter meshes, and DER edge gateways under real-time latency, MTU, and 15–25 year field-lifecycle constraints."
    learn={(api) => <EnergyUtilitiesIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<EnergyGridTrustBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <EnergyUtilitiesExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <GridProtocolMapper key={`grid-mapper-${configKey}`} />
        case 1:
          return <SubstationMtuBudget key={`mtu-budget-${configKey}`} />
        case 2:
          return <SmartMeterLifecyclePlanner key={`lifecycle-${configKey}`} />
        case 3:
          return <GridEvidenceScope key={`evidence-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
