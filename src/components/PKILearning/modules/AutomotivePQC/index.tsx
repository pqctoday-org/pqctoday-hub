// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { LayoutGrid, Activity, ShieldCheck, Truck, Key, Calendar } from 'lucide-react'
import { AutomotivePQCIntroduction } from './components/AutomotivePQCIntroduction'
import { AutomotivePQCExercises } from './components/AutomotivePQCExercises'
import { AutomotiveZonalBoundaryVisual } from './components/AutomotiveVisuals'
import { VehicleArchitectureMapper } from './workshop/VehicleArchitectureMapper'
import { SensorDataIntegritySimulator } from './workshop/SensorDataIntegritySimulator'
import { SafetyCryptoAnalyzer } from './workshop/SafetyCryptoAnalyzer'
import { OTAOrchestrationPlanner } from './workshop/OTAOrchestrationPlanner'
import { CarKeyProtocolExplorer } from './workshop/CarKeyProtocolExplorer'
import { LifecycleMigrationRoadmap } from './workshop/LifecycleMigrationRoadmap'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'vehicle-architecture-mapper',
    title: 'Step 1: Vehicle Architecture Mapper',
    description:
      'Explore domain-based and zonal E/E architectures, ECU zones, bus protocols, and per-zone PQC crypto requirements.',
    icon: LayoutGrid,
    frame: {
      shows:
        'For a chosen vehicle type, the ECU zones, their buses, the listed quantum-vulnerable points and a suggested PQC KEM and signature per zone, with a short note contrasting domain-based and zonal architectures.',
      limits:
        'ECU counts, bus setups and recommendations are typical sample values, and real vehicles vary by carmaker and model year. The risk level only counts the vulnerable points listed for a zone.',
      withYourTools:
        "Take one vehicle program's E/E architecture diagram and list, per zone, where it uses RSA or ECC today and which bus carries those messages.",
    },
  },
  {
    id: 'sensor-data-integrity',
    title: 'Step 2: Sensor Data Integrity Simulator',
    description:
      'Compare signing throughput for LiDAR, radar, camera, and V2X sensors under real automotive data rates and latency budgets, then estimate V2X channel load as vehicle density grows.',
    icon: Activity,
    frame: {
      shows:
        'How long signing and verification take and how much signature data they add for LiDAR, radar, camera, ultrasonic, GPS/IMU and V2X streams with ECDSA P-256, ML-DSA, FN-DSA, SLH-DSA and LMS, and the V2X channel load as vehicle density grows.',
      limits:
        'Signing and verification times are authored inputs, not benchmarks, and no hardware or build is measured. The V2X load counts signature bytes only at 10 Hz against a 6 Mbps channel, so real congestion starts well below the point it flags.',
      withYourTools:
        'Benchmark the signature scheme you are considering on your own target ECU, at your own message rate, and put your numbers into the same sums.',
    },
  },
  {
    id: 'safety-crypto-analyzer',
    title: 'Step 3: Safety-Crypto Analyzer',
    description:
      'Map ISO 26262 ASIL levels to crypto verification timing and evaluate PQC algorithm feasibility per safety function.',
    icon: ShieldCheck,
    frame: {
      shows:
        "How a PQC signature-verification time compares with each safety function's timing budget, grouped by ASIL level, with a risk matrix and live checks: ML-DSA-44, ML-KEM-768 and AES-GCM round trips and an AES-CMAC known-answer vector.",
      limits:
        'Timings and budgets are authored sample figures, and the colors do not prove full-pipeline worst-case execution time or deployment feasibility. The ASIL table is example design assumptions, not ISO 26262 requirements, and only the live check panel runs real cryptography.',
      withYourTools:
        'Take the worst-case timing budget of one real safety function from your safety case, and measure verification of your chosen signature on the target ECU against it.',
    },
  },
  {
    id: 'ota-orchestration-planner',
    title: 'Step 4: OTA Orchestration Planner',
    description:
      'Plan multi-ECU firmware campaigns with dependency ordering, fleet sizing, and PQC signature bandwidth impact.',
    icon: Truck,
    frame: {
      shows:
        'For a sample campaign over several ECUs, the firmware plus signature bytes sent per vehicle and across a fleet, the update order from dependencies, and the critical path in minutes.',
      limits:
        'The ECUs, firmware sizes and update times are sample values. The package model counts 32 signatures plus one public key per ECU and leaves out certificates, chains, headers and retries. The duration assumes an ideal 6 Gbps of CDN capacity.',
      withYourTools:
        'Measure one real update package from your own OTA system, including its manifest and certificates, and compare its signature overhead with the sample sums.',
    },
  },
  {
    id: 'car-key-protocol-explorer',
    title: 'Step 5: Car Key Protocol Explorer',
    description:
      'Step through CCC Digital Key 3.0 flows over NFC, BLE, and UWB with classical vs PQC size comparison.',
    icon: Key,
    frame: {
      shows:
        'A fictional digital car key flow of pairing, authentication and key sharing, with classical and post-quantum payload bytes and NFC fragment counts, and network traffic kept apart from local radio traffic.',
      limits:
        'The message table is authored for this module and is not the CCC Digital Key wire format. It runs no NFC, BLE or UWB exchange and shows no timing unless you enter your own. Fragment counts assume short NFC commands of about 256 B, and sizes exclude framing.',
      withYourTools:
        'Take the Digital Key specification your platform implements, and work out which of its messages would exceed one NFC command with an ML-KEM-768 public value of 1,184 B.',
    },
  },
  {
    id: 'lifecycle-migration-roadmap',
    title: 'Step 6: Lifecycle Migration Roadmap',
    description:
      'Generate a vehicle-lifecycle PQC migration timeline with regulatory milestones, HSM tiers, and CRQC exposure windows.',
    icon: Calendar,
    frame: {
      shows:
        "A fictional vehicle's model year and road life set against an assumed CRQC arrival year, giving a vulnerability window, the over-the-air upgrade years that fall before it, regulatory milestones and automotive HSM tiers.",
      limits:
        'The CRQC year is an assumption, since estimates are speculative and range from about 2030 to 2045 or later. The window assumes no OTA crypto upgrade has been deployed; an OEM with a crypto-agile design can push PQC firmware in any OTA window and so lower the real exposure. HSM tier details reflect 2026 vendor capabilities and will change.',
      withYourTools:
        "Plot one real model's start of production, planned support years and OTA update cadence against your own CRQC assumption, and find the last update window before it.",
    },
  },
]

export const AutomotivePQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<AutomotiveZonalBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="V2X PKI migration, sensor data integrity, ISO 26262 safety-crypto intersection, HSM lifecycle management, OTA orchestration, digital car keys, and 15-20 year vehicle crypto-agility."
    learn={(api) => <AutomotivePQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <AutomotivePQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <VehicleArchitectureMapper key={`vam-${configKey}`} />
        case 1:
          return <SensorDataIntegritySimulator key={`sdi-${configKey}`} />
        case 2:
          return <SafetyCryptoAnalyzer key={`sca-${configKey}`} />
        case 3:
          return <OTAOrchestrationPlanner key={`ota-${configKey}`} />
        case 4:
          return <CarKeyProtocolExplorer key={`ckp-${configKey}`} />
        case 5:
          return <LifecycleMigrationRoadmap key={`lmr-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
