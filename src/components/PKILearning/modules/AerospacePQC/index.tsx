// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Radio, Satellite, ShieldCheck, Plane, Scale, Rocket } from 'lucide-react'
import { AerospaceIntroduction } from './components/AerospaceIntroduction'
import { AerospaceExercises } from './components/AerospaceExercises'
import { AerospaceSegmentBoundaryVisual } from './components/AerospaceVisuals'
import { AvionicsProtocolAnalyzer } from './workshop/AvionicsProtocolAnalyzer'
import { SatelliteLinkBudgetCalculator } from './workshop/SatelliteLinkBudgetCalculator'
import { CertificationImpactAnalyzer } from './workshop/CertificationImpactAnalyzer'
import { FleetInteroperabilityMatrix } from './workshop/FleetInteroperabilityMatrix'
import { ExportControlClassifier } from './workshop/ExportControlClassifier'
import { MissionCryptoLifecyclePlanner } from './workshop/MissionCryptoLifecyclePlanner'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'avionics-protocol-analyzer',
    title: 'Step 1: Avionics Protocol Analyzer',
    description:
      'Evaluate PQC signature and key exchange overhead against avionics communication protocol message limits — ACARS, CPDLC, ADS-B, ARINC 429/664, MIL-STD-1553, and Link 16.',
    icon: Radio,
    frame: {
      shows:
        'How many message blocks an ML-DSA-65, ML-DSA-44 or LMS signature, or an ML-KEM-768 ciphertext, would need on each of seven avionics links: ACARS, CPDLC, ADS-B, ARINC 429, ARINC 664 (AFDX), MIL-STD-1553 and Link 16.',
      limits:
        'Payload limits and the fits, marginal or infeasible verdicts are fixed teaching figures per protocol, and the block counts are lower bounds from signature bytes alone, without message content or framing. It does not model channel occupancy or any real avionics stack.',
      withYourTools:
        'Take one data link you operate, find its maximum message size in the protocol specification or ICD, and divide a 3,309 byte ML-DSA-65 signature by it.',
    },
  },
  {
    id: 'satellite-link-budget',
    title: 'Step 2: Satellite Link Budget Calculator',
    description:
      'Configure satellite mission profiles across LEO, MEO, GEO, and HEO orbits. Calculate PQC bandwidth overhead, handshake latency, and SEU-adjusted key refresh intervals.',
    icon: Satellite,
    frame: {
      shows:
        'For one orbit, data rate and solar-activity setting, how a classical X25519 handshake compares with an ML-KEM-768 one in bytes and latency, with a key-refresh bound driven by radiation upsets and live checks on real ML-DSA-87 and ML-KEM-768 code.',
      limits:
        'The handshake is a simplified three-round model, not a specific protocol, that counts key-exchange bytes only (no certificates or signatures), and orbit and radiation figures are sample values. The refresh interval is an illustrative upper bound from a linear upset model, not a flight key-rotation rule. Real ML-DSA-87 and ML-KEM-768 code runs only in the live check panel, not in the link model. There is no frequency-band input: enter the data rate your band and terminal achieve.',
      withYourTools:
        "Put your link's round-trip time and data rate into the handshake sums, then ask your radiation-hardened processor vendor whether its parts have a documented ML-KEM implementation.",
    },
  },
  {
    id: 'certification-impact-analyzer',
    title: 'Step 3: Certification Impact Analyzer',
    description:
      'Estimate DO-178C recertification cost, timeline, and test-case growth for adding PQC to avionics systems at each Design Assurance Level. MC/DC structural coverage applies at DAL A.',
    icon: ShieldCheck,
    frame: {
      shows:
        "For each of several avionics systems, the sample cost and schedule ranges for recertifying with PQC by retrofit (STC) versus a clean-sheet design, and a point estimate of added test cases at the system's design assurance level.",
      limits:
        'Costs and durations are authored planning ranges, test-case growth percentages are fixed sample figures, and the added test cases assume a fixed 15,000-line library. They are not quotes or authority guidance, and real figures depend on the system, the authority and the library.',
      withYourTools:
        'Ask your certification or DER contact for the change-impact analysis of one real PQC library addition, and compare their test-case estimate with this sample.',
    },
  },
  {
    id: 'fleet-interoperability-matrix',
    title: 'Step 4: Fleet Interoperability Matrix',
    description:
      'Build a mixed-generation sample fleet and compare its planning cases: native upgrade candidates, gateway or retrofit, and legacy.',
    icon: Plane,
    frame: {
      shows:
        'A mixed-generation fleet of real aircraft types, their declared upgrade category (native, retrofit or gateway-only), and a pair-by-pair matrix of which links could be protected end to end.',
      limits:
        'Upgrade categories, fleet sizes and the adoption slider are sample planning assumptions, and the pair labels are not tested interoperability. A real link depends on both endpoints, the protocol and fallback behavior.',
      withYourTools:
        'List your own fleet by airframe and avionics bus, mark which units can take new software, and write down which pairs would talk to each other if only half were upgraded.',
    },
  },
  {
    id: 'export-control-classifier',
    title: 'Step 5: Export Control Classifier',
    description:
      'Classify PQC-equipped aerospace products under ITAR, EAR, and Wassenaar regimes for different export destinations.',
    icon: Scale,
    frame: {
      shows:
        'How a hypothetical PQC-equipped aerospace product could be classified under ITAR or EAR, and how the likely license outcome changes across destinations such as the AUKUS partners, India or an embargoed country.',
      limits:
        'Every product is hypothetical and every classification is a candidate, not a determination. The destination rules are a simplified summary of cited regulations, not legal advice. A real product needs its own jurisdiction and classification determination.',
      withYourTools:
        'Ask your export compliance office for the written classification of one of your products with and without its PQC firmware, and compare it with this sample.',
    },
  },
  {
    id: 'mission-crypto-lifecycle',
    title: 'Step 6: Mission Crypto Lifecycle Planner',
    description:
      'Build a multi-decade crypto lifecycle plan from design through decommission for aircraft, satellites, and UAVs.',
    icon: Rocket,
    frame: {
      shows:
        "For one platform class, a design-to-decommission crypto timeline that sets the mission's years of operation against an assumed CRQC year and shows how many years overlap.",
      limits:
        'The CRQC year, the three-year design lead and the service lives are example figures, not forecasts or deadlines. It compares dates only and does not assess the cryptography a platform actually carries.',
      withYourTools:
        'Write down the launch or delivery year, service life and confidentiality lifetime of one of your platforms, then pick your own CRQC assumption and check which of its key types outlive it.',
    },
  },
]

export const AerospacePQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<AerospaceSegmentBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="Rad-hardened avionics, satellite link budgets, DO-326A certification, ITAR/EAR export controls, and multi-decade fleet interoperability across ground, airborne, and space segments."
    learn={(api) => <AerospaceIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <AerospaceExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <AvionicsProtocolAnalyzer key={`protocol-${configKey}`} />
        case 1:
          return <SatelliteLinkBudgetCalculator key={`satellite-${configKey}`} />
        case 2:
          return <CertificationImpactAnalyzer key={`certification-${configKey}`} />
        case 3:
          return <FleetInteroperabilityMatrix key={`fleet-${configKey}`} />
        case 4:
          return <ExportControlClassifier key={`export-${configKey}`} />
        case 5:
          return <MissionCryptoLifecyclePlanner key={`lifecycle-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
