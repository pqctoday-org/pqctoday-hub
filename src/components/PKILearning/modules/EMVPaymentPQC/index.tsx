// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import {
  Globe,
  ArrowRightLeft,
  CreditCard,
  ShieldCheck,
  Monitor,
  AlertTriangle,
  Landmark,
  Scale,
} from 'lucide-react'
import { EMVPaymentIntroduction } from './components/EMVPaymentIntroduction'
import { EMVPaymentExercises } from './components/EMVPaymentExercises'
import { NetworkComparator } from './workshop/NetworkComparator'
import { TransactionSimulator } from './workshop/TransactionSimulator'
import { CardProvisioningVisualizer } from './workshop/CardProvisioningVisualizer'
import { TokenizationExplorer } from './workshop/TokenizationExplorer'
import { POSCryptoAnalyzer } from './workshop/POSCryptoAnalyzer'
import { MigrationRiskMatrix } from './workshop/MigrationRiskMatrix'
import { SettlementExposureModeller } from './workshop/SettlementExposureModeller'
import { SectorRegulationTimeline } from './workshop/SectorRegulationTimeline'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { EmvTransactionSequenceVisual } from './components/EMVPaymentVisuals'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'network-comparator',
    title: 'Step 1: Payment Network Comparator',
    description:
      'Compare Visa, Mastercard, Amex, UnionPay, and Discover by scale, crypto stack, and PQC readiness.',
    icon: Globe,
    frame: {
      shows:
        "Each payment network's dated card count, purchase volume, stated PQC position and sourced evidence side by side, with a radar only for the axes that have a sourced basis.",
      limits:
        'Card counts overlap between networks and each figure has its own date and scope, so they are not summed into unique cards at risk. The radar scores are teaching aids, not measured readiness or a ranking.',
      withYourTools:
        "Pull the issuer and acquirer notices you hold from your own networks and check each one's PQC statement against the dated position shown here.",
    },
  },
  {
    id: 'transaction-simulator',
    title: 'Step 2: Transaction Simulator',
    description:
      'Step through EMV online, offline DDA/CDA, contactless, and mobile payment flows with quantum vulnerability analysis.',
    icon: ArrowRightLeft,
    frame: {
      shows:
        'Which messages in an EMV online, offline DDA, offline CDA, contactless or mobile flow depend on RSA or ECC and which rely on symmetric cryptograms, plus real ML-DSA-44, ECDSA P-256, AES-GCM and AES-CMAC known-answer checks run in the browser.',
      limits:
        'The flows, step latencies and quantum flags are a fixed teaching model, not a trace of a real terminal or card. The primitive checks run on sample data and do not show that any card or terminal profile interoperates or is approved.',
      withYourTools:
        'Capture one real test transaction with your terminal vendor tools and mark which messages carry an RSA or ECC signature and which carry only a MAC.',
    },
  },
  {
    id: 'card-provisioning',
    title: 'Step 3: Card Provisioning',
    description:
      'Visualize the 5-phase card personalization process and compare RSA vs ML-DSA vs FN-DSA certificate chains.',
    icon: CreditCard,
    frame: {
      shows:
        'The five phases of card personalization and how the certificate chain and card authentication data grow when RSA is replaced by ML-DSA-44 or FN-DSA, with reported findings from real cards.',
      limits:
        "The phases and byte sizes come from fixed reference tables, and the Card and Terminal columns are size-based judgments, not measured limits. The card findings are other authors' results with their own caveats.",
      withYourTools:
        'Check the free memory and certificate storage limits of the card profile you issue against the chain sizes shown for each algorithm.',
    },
  },
  {
    id: 'tokenization-explorer',
    title: 'Step 4: Tokenization Explorer',
    description:
      'Explore TSP architectures (Visa VTS, MC MDES, Amex EST) and mobile wallet provisioning with PQC overlay.',
    icon: ShieldCheck,
    frame: {
      shows:
        'Where the token provisioning sequences of three Token Service Provider architectures and the mobile wallets depend on classical public-key steps, and where a PQC replacement would have to go.',
      limits:
        'The sequences are fictional teaching models and assume classical key establishment and certificates at every TLS-labeled step. They are not verified production protocols of the named providers, and the counts are modeled step boundaries, not attack probabilities.',
      withYourTools:
        'For one token flow you run, list the negotiated TLS groups and the certificate and signature algorithms at each hop from your own captures or provider documents.',
    },
  },
  {
    id: 'pos-crypto-analyzer',
    title: 'Step 5: POS Crypto Analyzer',
    description:
      'Analyze DUKPT key management, key injection ceremonies, and PQC algorithm fit for constrained terminals.',
    icon: Monitor,
    frame: {
      shows:
        'How a DUKPT key derivation tree and a key injection ceremony work, and which PQC algorithms fit the resource limits of each terminal type.',
      limits:
        'The terminal types, the ceremony steps and the resource figures are fixed reference data. They are size-based judgments, not measurements of any terminal model or a certification result.',
      withYourTools:
        'Ask your terminal vendor for the free flash, RAM and certificate storage of one terminal model and compare them with the key and signature sizes in the table.',
    },
  },
  {
    id: 'migration-risk-matrix',
    title: 'Step 6: Migration Risk Matrix',
    description:
      'Map 10 payment components on a severity-effort matrix with dependency chains and migration timelines.',
    icon: AlertTriangle,
    frame: {
      shows:
        'Ten payment components placed by severity and migration effort, with their harvest-now-decrypt-later exposure and the order their recorded prerequisites imply.',
      limits:
        'Severity, effort and prerequisite links are illustrative sample judgments. The dependency depth is a chain length, not a schedule or a critical path, and the 2030 and 2035 markers are NIST IR 8547 dates, not a payments mandate.',
      withYourTools:
        'List the payment components you actually run and set their prerequisites, then compare your ordering with the dependency depth shown here.',
    },
  },
  {
    id: 'settlement-exposure',
    title: 'Step 7: Settlement Exposure Modeller',
    description:
      'Model harvest-now-decrypt-later exposure for Swift messaging, domestic RTGS, and correspondent chains — driven by data retention rather than a guessed CRQC date.',
    icon: Landmark,
    frame: {
      shows:
        'Whether traffic on a SWIFT, domestic RTGS or correspondent settlement rail, captured in 2026 and kept for the retention you choose, would still be sensitive in the early, central or late CRQC year.',
      limits:
        'It is a year-level comparison with the migration time set to zero, so it is a floor, and the CRQC years are unresolved estimates, not predictions. It does not establish what an attacker holds or set a migration deadline.',
      withYourTools:
        'Find the actual retention period for one message type on a rail you use, in your records policy, and pick the closest retention preset here.',
    },
  },
  {
    id: 'regulation-timeline',
    title: 'Step 8: Sector Regulation Timeline',
    description:
      'Filter the financial sector’s PQC guidance by jurisdiction — BIS, G7 CEG, CMORG, Europol QSFF, FS-ISAC, MAS, DORA — and open each source document.',
    icon: Scale,
    frame: {
      shows:
        'Which financial-sector bodies publish PQC direction, such as BIS, G7 CEG, CMORG, Europol QSFF, FS-ISAC, MAS and DORA, filtered by jurisdiction, with the source document for each.',
      limits:
        'It is a catalogue of what this module has read, not a complete or current legal list, and several items are guidance rather than binding rules. The newer documents named at the end are listed, not summarized.',
      withYourTools:
        'Open the source for each body that applies to your jurisdiction and record which requirements bind you and which are advice.',
    },
  },
]

export const EMVPaymentPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Card authentication, tokenization, authorization networks and POS terminals; interbank settlement rails, bank key management and key blocks; and the sector regulation that sets the migration pace."
    learn={(api) => <EMVPaymentIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<EmvTransactionSequenceVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <EMVPaymentExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <NetworkComparator key={`net-comp-${configKey}`} />
        case 1:
          return <TransactionSimulator key={`txn-sim-${configKey}`} />
        case 2:
          return <CardProvisioningVisualizer key={`card-prov-${configKey}`} />
        case 3:
          return <TokenizationExplorer key={`token-exp-${configKey}`} />
        case 4:
          return <POSCryptoAnalyzer key={`pos-crypto-${configKey}`} />
        case 5:
          return <MigrationRiskMatrix key={`mig-risk-${configKey}`} />
        case 6:
          return <SettlementExposureModeller key={`settlement-${configKey}`} />
        case 7:
          return <SectorRegulationTimeline key={`regulation-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
