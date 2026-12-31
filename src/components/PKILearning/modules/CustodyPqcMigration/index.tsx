// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { ShieldAlert, Route, KeyRound, Cpu } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import { CustodyPqcIntroduction } from './components/CustodyPqcIntroduction'
import { CustodyMigrationSwimlaneVisual } from './components/CustodyPqcVisuals'
import {
  CustodyPqcExercises,
  type CustodyPqcWorkshopConfig,
} from './components/CustodyPqcExercises'
import { QuantumLimitsCheckWorkshop } from './workshop/QuantumLimitsCheckWorkshop'
import { CustodyMigrationPlannerWorkshop } from './workshop/CustodyMigrationPlannerWorkshop'
import { ShamirSeedBackupWorkshop } from './workshop/ShamirSeedBackupWorkshop'
import { HwWalletClaimReaderWorkshop } from './workshop/HwWalletClaimReaderWorkshop'

const PARTS: WorkshopPart[] = [
  {
    id: 'quantum-limits-check',
    title: 'Step 1: Quantum Limits & HNDL Check',
    description:
      'Inspect what a CRQC breaks first in each custody combination (on-chain key, attestation chain, share transport, or HSM channel) and identify which party-to-party messages face harvest-now-decrypt-later exposure today.',
    icon: ShieldAlert,
    frame: {
      shows:
        'Which part of each fictional custody stack a quantum computer breaks first, and which of five sample party-to-party messages are exposed to harvest-now-decrypt-later today rather than only to future signature forgery.',
      limits:
        "The stacks and messages are fixed teaching scenarios, not a model of any real custodian. No cryptography runs here, and your own answers are checked against the lesson's key, not against a real system.",
      withYourTools:
        'Draw one real custody flow of yours as a list of messages between parties, then mark each one that carries a secret an attacker could record now and decrypt later.',
    },
  },
  {
    id: 'custody-migration-planner',
    title: 'Step 2: Custody Migration Planner',
    description:
      'Classify 15 custody components across platform-, account-, and chain-controlled clocks, assign phases 0–4, evaluate smart-account residual classical dependencies and recovery horizons, and export CSV or Markdown.',
    icon: Route,
    frame: {
      shows:
        'How 15 sample custody components land on platform, account or chain control, which migration phase each belongs to, and whether a recovery window outlasts your assumed quantum horizon.',
      limits:
        'The components, the recommended phases and the account types are a fixed teaching set, and the quantum horizon is your own assumption, not a prediction. The CSV and Markdown export is a fictional sample plan.',
      withYourTools:
        'Replace the sample components with your own custody inventory in a spreadsheet, record who controls each one and its retention period, and flag every item that must stay secret longer than your horizon.',
    },
  },
  {
    id: 'shamir-seed-backup',
    title: 'Step 3: Shamir Seed & Envelope Demo',
    description:
      'Run an interactive GF(256) secret-sharing demo separating ideal Shamir t-1 uniformity from SLIP-39 4 B digest validation, and compare RSA/ECDH share wrapping against a hybrid KEM-DEM envelope.',
    icon: KeyRound,
    frame: {
      shows:
        'A 2-of-3 secret split over GF(256) on a fictional 16-byte secret, why one share leaves every secret byte equally likely, and how a bare RSA or ECDH share wrapper differs from a hybrid KEM-DEM envelope.',
      limits:
        'The SLIP-39 digest is described, not computed, and the envelope comparison is a written side-by-side with no encryption run. It is not a wallet-grade implementation and must not touch a real seed.',
      withYourTools:
        'Read how your own backup scheme wraps each share, and write down whether the wrapper is classical only, and whether each share is signed together with its ceremony and holder details.',
    },
  },
  {
    id: 'hw-wallet-claim-reader',
    title: 'Step 4: HW Wallet Claim Reader',
    description:
      'Sort hardware wallet product statements into the four architectural layers (device integrity, transaction signing, seed/derivation, host channel/display) and assign maturity labels.',
    icon: Cpu,
    frame: {
      shows:
        'How to sort sample hardware wallet "quantum-ready" statements into device integrity, transaction signing, seed and derivation, or host channel and display, and to label each as standard, shipped, announced or research.',
      limits:
        "The product statements are a fixed sample written for the lesson, and the labels reflect the lesson's own cited sources at the time of writing. It does not test any real device or confirm a vendor's current claim.",
      withYourTools:
        "Take one vendor's quantum-ready statement for a wallet you use and ask the five questions on the page, finding the vendor document that backs each answer.",
    },
  },
]

export const CustodyPqcMigrationModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<CustodyMigrationSwimlaneVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="What a quantum attacker changes for digital-asset custody and how to migrate — HSM/MPC/enclave quantum deltas, PQ threshold MPC research, SLIP-39 seed backups, hardware wallet claims, PQ smart accounts, and phased migration."
    learn={(api) => (
      <CustodyPqcIntroduction onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
    )}
    exercises={(api) => (
      <CustodyPqcExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const preset = (config as CustodyPqcWorkshopConfig | undefined)?.preset
      switch (index) {
        case 0:
          return <QuantumLimitsCheckWorkshop key={`w5-${configKey}`} initialPreset={preset} />
        case 1:
          return <CustodyMigrationPlannerWorkshop key={`w7-${configKey}`} initialPreset={preset} />
        case 2:
          return <ShamirSeedBackupWorkshop key={`w8-${configKey}`} />
        case 3:
          return <HwWalletClaimReaderWorkshop key={`w13-${configKey}`} initialPreset={preset} />
        default:
          return null
      }
    }}
  />
)
