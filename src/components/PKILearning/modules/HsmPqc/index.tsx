// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Server, BarChart3, Route, Shield, Gauge } from 'lucide-react'
import { HsmPqcIntroduction } from './components/HsmPqcIntroduction'
import { HsmBoundaryArchitectureVisual } from './components/HsmBoundaryArchitectureVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { HsmPqcExercises } from './components/HsmPqcExercises'
import { Pkcs11Simulator } from './workshop/Pkcs11Simulator'
import { VendorComparison } from './workshop/VendorComparison'
import { HsmMigrationPlanner } from './workshop/HsmMigrationPlanner'
import { FipsValidationTracker } from './workshop/FipsValidationTracker'
import { HsmCapacityCalculator } from '@/components/Playground/hsm/HsmCapacityCalculator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'pkcs11-simulator',
    frame: {
      shows:
        'Eight PKCS#11 post-quantum steps in order, from ML-KEM key generation and encapsulation to ML-DSA signing and hybrid key generation, with live mode adding AES key wrap and mechanism discovery, and the handle and attribute output of each step.',
      limits:
        'With the in-browser SoftHSM engine switched on, each call runs for real in that engine, which is a PKCS#11 v3.2 sandbox and not a validated HSM. With it off, the output is a fixed illustrative trace and no operation runs.',
      withYourTools:
        'List the mechanisms your own PKCS#11 module reports with pkcs11-tool --module <path to your vendor library> --list-mechanisms, and look for the ML-KEM and ML-DSA entries, which an older OpenSC build may print as raw hex IDs.',
    },
    title: 'Step 1: PKCS#11 Simulator',
    description: 'Step through 8 PKCS#11 PQC operations with on-prem vs cloud comparison.',
    icon: Server,
  },
  {
    id: 'vendor-comparison',
    frame: {
      shows:
        'Nine HSM products side by side: the PQC availability status taken from the product catalogue, the algorithms and firmware each card lists, its FIPS 140 level, and review topics for side channels.',
      limits:
        'The headline status is read from the product catalogue and the rest is authored card text from vendor documents, so both go stale as firmware ships. The side-channel lines are topics to ask about, not verified countermeasures.',
      withYourTools:
        'Ask your HSM vendor in writing which firmware and PKCS#11 library versions expose ML-KEM and ML-DSA, and put those next to the versions you run now.',
    },
    title: 'Step 2: Vendor Comparison',
    description: 'Compare 9 HSM vendors by PQC support status, algorithms, and FIPS validation.',
    icon: BarChart3,
  },
  {
    id: 'migration-planner',
    frame: {
      shows:
        'A four-phase firmware migration plan for one vendor path and fleet size, run against three fictional ML-DSA and ML-KEM project cases, ending in a checklist of validation topics.',
      limits:
        'Downtimes, backup sizes and test allowances are authored planning assumptions, not vendor figures, and the one-at-a-time timing does not show a smaller fleet stays in service. No firmware, backup or algorithm test runs, and ticking a topic changes no certificate.',
      withYourTools:
        "Run the vendor's documented firmware upgrade on one non-production unit, record the real downtime and restore time, and use those numbers in your own rollout schedule instead of the planner's per-HSM assumption.",
    },
    title: 'Step 3: Migration Planner',
    description:
      'Plan HSM firmware migration from classical to PQC, with a parallel-service sample.',
    icon: Route,
  },
  {
    id: 'fips-tracker',
    frame: {
      shows:
        'A filterable list of FIPS 140-3 module certificates and CAVP algorithm certificates for HSM products, showing which ones list ML-KEM, ML-DSA or other PQC algorithms and their status.',
      limits:
        'The entries are a snapshot checked on 13 December 2026 and certificates change status after that. A CAVP algorithm certificate does not make a product FIPS 140-3 validated, and a Modules in Process line is only a queue position.',
      withYourTools:
        'Look up your module on the NIST CMVP validated-modules search, open its Security Policy, and read the approved-algorithm table to see whether ML-KEM and ML-DSA appear for your firmware version.',
    },
    title: 'Step 4: FIPS Tracker',
    description: 'Track CMVP/CAVP PQC validation status across HSM vendors.',
    icon: Shield,
  },
  {
    id: 'capacity-calculator',
    frame: {
      shows:
        'How many HSMs per site three fictional device profiles (classical, post-quantum general-purpose and payment) need for the workloads you switch on, such as TLS, SSH, VPN, KMS, code signing and payments, under N+1 or 2N local redundancy.',
      limits:
        'Every operation rate is invented for the exercise, all sites get equal traffic, and the model ignores queueing, latency, partitions and whole-site failure. Entering your own rates turns them into assumptions, not benchmarks.',
      withYourTools:
        "Run your HSM vendor's performance tool for each algorithm you use, with your real key sizes and session settings, and enter those rates in place of the fictional profiles.",
    },
    title: 'Step 5: Capacity Calculator',
    description:
      'Size your HSM fleet for the top 10 enterprise use cases and see the quantum-crypto impact on classical vs next-gen HSMs.',
    icon: Gauge,
  },
]

export const HsmPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    description="Deep dive into Hardware Security Modules: PKCS#11 v3.2 PQC mechanisms, vendor comparison, firmware migration, and FIPS 140-3 validation."
    learn={(api) => <HsmPqcIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<HsmBoundaryArchitectureVisual />} />}
    exercises={(api) => (
      <HsmPqcExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <Pkcs11Simulator key={`pkcs11-sim-${configKey}`} />
        case 1:
          return <VendorComparison key={`vendor-cmp-${configKey}`} />
        case 2:
          return <HsmMigrationPlanner key={`migration-${configKey}`} />
        case 3:
          return <FipsValidationTracker key={`fips-tracker-${configKey}`} />
        case 4:
          return <HsmCapacityCalculator key={`capacity-calc-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
