// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Fingerprint, FlaskConical, HeartPulse, Activity, Building2 } from 'lucide-react'
import { HealthcarePQCIntroduction } from './components/HealthcarePQCIntroduction'
import { HealthcarePQCExercises } from './components/HealthcarePQCExercises'
import { HealthcareHospitalBoundaryVisual } from './components/HealthcareVisuals'
import { BiometricVaultAssessor } from './workshop/BiometricVaultAssessor'
import { PharmaIPCalculator } from './workshop/PharmaIPCalculator'
import { PatientPrivacyMapper } from './workshop/PatientPrivacyMapper'
import { DeviceSafetySimulator } from './workshop/DeviceSafetySimulator'
import { HospitalMigrationPlanner } from './workshop/HospitalMigrationPlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'biometric-vault',
    frame: {
      shows:
        'For six biometric data types, such as a fingerprint template or a DNA SNP profile, how much data a vault of your chosen size holds, whether its listed encryption is exposed to a later quantum attack, and which ML-KEM and ML-DSA parameter sets the sample recommends.',
      limits:
        'The encryption choices are a fixed list per biometric type, and exposure is a text match: any label containing RSA, ECDH, None or plaintext counts as vulnerable. The CRQC year is a planning input, not a forecast, and the recommendation is one fixed recommendation per type.',
      withYourTools:
        'List each store that holds biometric templates, then record its data-encryption cipher and how its keys are wrapped, and mark any store wrapped with RSA or ECDH as the first to move.',
    },
    title: 'Step 1: Biometric Vault Assessor',
    description:
      'Assess the quantum risk of biometric data stores — fingerprints, iris scans, DNA profiles — that cannot be reissued once their data is exposed.',
    icon: Fingerprint,
  },
  {
    id: 'pharma-ip-calculator',
    frame: {
      shows:
        'For fictional drug compounds each holding one AES-256-GCM record, the total nominal value next to the part tied to an exposed key path, for four key-protection choices (an RSA-2048 key wrap, a pre-shared AES key, an X25519 plus ML-KEM-768 hybrid, or not specified), and the development time saved by the steps you mark omittable.',
      limits:
        'Every value, step length and base year is fictional, and the model assigns no probability and predicts no loss. Whether a key path is exposed is a fixed flag per option, and key distribution and storage are not assessed.',
      withYourTools:
        'Take one encrypted CMS message from your pipeline and run openssl cms -cmsout -print -inform PEM -in message.pem to see whether the content key is wrapped for an RSA or an EC recipient.',
    },
    title: 'Step 2: Pharma IP Calculator',
    description:
      'Compare the total fictional value of drug-pipeline records with the part tied to a vulnerable key-protection path, and add up R&D time from steps you define.',
    icon: FlaskConical,
  },
  {
    id: 'patient-privacy-mapper',
    frame: {
      shows:
        'Ten patient-record categories, from pediatric EHR to genomic data, with a sample planning lifetime, harvest-now-decrypt-later exposure and a stigma analysis, and a count of how many of your selected categories outlast the CRQC year, plus one live ML-KEM-1024 known-answer check and functional checks of ML-DSA-65 and AES-GCM.',
      limits:
        'The lifetimes are sample planning assumptions, not retention or confidentiality requirements, and the genomic figure of 100 years is chosen to explore a long lifetime. The code treats 2026 as the current year, and the known-answer checks test the algorithms, not any health data flow.',
      withYourTools:
        'Export the retention schedule from your records system for one category, add the required confidentiality period to the year a record was created, and compare that end year with the year you assume for a quantum computer.',
    },
    title: 'Step 3: Patient Privacy Mapper',
    description:
      'Explore HNDL windows using sample planning lifetimes for pediatric, genomic, and mental health records.',
    icon: HeartPulse,
  },
  {
    id: 'device-safety-simulator',
    frame: {
      shows:
        "A catalog of hypothetical connected medical devices, from a pacemaker upward, with quantum attack scenarios rated by patient impact, declared post-quantum algorithm feasibility (ML-KEM, ML-DSA, LMS, XMSS or FN-DSA, depending on the device) against each device's RAM and flash, and a premarket checklist the module derives from FDA cybersecurity guidance.",
      limits:
        'Nothing runs on a device: feasibility is a label authored per device, the RAM bar is an illustrative indicator and not measured memory use, and the attacks are described for hypothetical devices. Ticking the checklist records topics you reviewed, not submission coverage or technical readiness.',
      withYourTools:
        "Ask the manufacturer of one device in your fleet which firmware signing algorithm it verifies and whether an update could add a post-quantum signature, and ask for benchmark results on that device's hardware, or benchmark on an evaluation board if you build the device.",
    },
    title: 'Step 4: Device Safety Simulator',
    description:
      'Simulate quantum attack scenarios on medical devices where cryptographic failure equals patient harm or death.',
    icon: Activity,
  },
  {
    id: 'hospital-migration-planner',
    frame: {
      shows:
        'A seven-layer hospital network, from patient portal to research and genomics, scored for migration priority and grouped into migration phases, with a per-layer budget from the endpoint count and posture you set (no change, planning, hybrid or full PQC) against a timeline of compliance milestones.',
      limits:
        'Priority and phase come from fixed sensitivity, internet exposure and vendor-readiness values per layer, so changing your posture or endpoint count moves the cost and never the priority. Costs multiply authored per-endpoint prices by a fixed factor per posture and are not quotes.',
      withYourTools:
        'Replace the sample endpoint counts with a count per layer from your asset inventory, and in your own planning sheet replace the per-endpoint cost with a quote or past project cost from your own supplier.',
    },
    title: 'Step 5: Hospital Migration Planner',
    description:
      'Build a phased PQC migration plan for a complete hospital network with compliance milestones and budget estimates.',
    icon: Building2,
  },
]

export const HealthcarePQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<HealthcareHospitalBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="Biometric data permanence, pharmaceutical IP protection, patient privacy lifecycles, medical device safety, and hospital network migration."
    learn={(api) => <HealthcarePQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <HealthcarePQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <BiometricVaultAssessor key={`biometric-${configKey}`} />
        case 1:
          return <PharmaIPCalculator key={`pharma-${configKey}`} />
        case 2:
          return <PatientPrivacyMapper key={`privacy-${configKey}`} />
        case 3:
          return <DeviceSafetySimulator key={`device-${configKey}`} />
        case 4:
          return <HospitalMigrationPlanner key={`migration-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
