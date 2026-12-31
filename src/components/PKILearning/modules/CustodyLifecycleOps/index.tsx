// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import {
  RefreshCw,
  LifeBuoy,
  ScrollText,
  BellRing,
  ShieldCheck,
  DatabaseBackup,
  Trash2,
} from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import { CustodyLifecycleIntroduction } from './components/CustodyLifecycleIntroduction'
import { CustodyRevokeRotateTreeVisual } from './components/CustodyLifecycleVisuals'
import {
  CustodyLifecycleExercises,
  type CustodyLifecycleWorkshopConfig,
} from './components/CustodyLifecycleExercises'
import { RevokeOrRotateWorkshop } from './workshop/RevokeOrRotateWorkshop'
import { RecoveryInheritanceWorkshop } from './workshop/RecoveryInheritanceWorkshop'
import { CeremonyScriptReviewWorkshop } from './workshop/CeremonyScriptReviewWorkshop'
import { AlertTriageWorkshop } from './workshop/AlertTriageWorkshop'
import { AccessMatrixReviewWorkshop } from './workshop/AccessMatrixReviewWorkshop'
import { DrDrillWorkshop } from './workshop/DrDrillWorkshop'
import { DecommissionChecklistWorkshop } from './workshop/DecommissionChecklistWorkshop'

const PARTS: WorkshopPart[] = [
  {
    id: 'revoke-or-rotate',
    title: 'W9: Revoke or Rotate Matrix',
    description:
      'Classify twelve custody items — including an EOA hot wallet, Safe owner, MPC share, departed approver, token allowance, and EIP-7702 delegation — across revoke, rotate, reshare, and sweep.',
    icon: RefreshCw,
    frame: {
      shows:
        'For twelve custody items, such as an EOA hot wallet, a Safe owner, an MPC share and an EIP-7702 delegation, which of revoke, rotate, reshare, sweep and revoke allowances applies, and what must exist beforehand.',
      limits:
        'The twelve items and their expected actions are authored teaching cases tied to cited sources, so a real wallet or vendor may offer other options. Nothing is sent to a chain or a custody system.',
      withYourTools:
        'Pick one hot wallet or signer you run and write down what you would do if its key were exposed today, then check that what must exist beforehand, such as a standby address, does.',
    },
  },
  {
    id: 'recovery-and-inheritance-planner',
    title: 'W10: Recovery & Inheritance Planner',
    description:
      'Design recovery mechanisms, delays, guardian channels, and heir paths across three holder profiles and test them against five disruption events.',
    icon: LifeBuoy,
    frame: {
      shows:
        'How the recovery mechanism, delay, guardian channels, rehearsal schedule and heir path chosen for one of three holder profiles hold up against five disruption events, and which single points of failure remain.',
      limits:
        'The verdicts come from fixed authored rules over classical disruption events only; post-quantum planning is in the custody post-quantum migration lesson. The inheritance options teach technical patterns only, not legal or estate advice.',
      withYourTools:
        'Run a recovery rehearsal on a test wallet, restoring from your backup shares or guardians, and note how long it takes and what is missing.',
    },
  },
  {
    id: 'ceremony-script-review',
    title: 'W12: Ceremony Script Review',
    description:
      'Audit a sample key-ceremony script to flag eight planted defects while respecting what CA/B Forum TLS BR §6.1.1.1 permits.',
    icon: ScrollText,
    frame: {
      shows:
        'Which steps of a sample key-ceremony script break custody ceremony controls or cited standards, among the planted defects, while steps the cited text permits stay unflagged, such as the CA/B Forum rule that allows a qualified auditor or a full video recording.',
      limits:
        'The script and its defects are authored, and the score only compares your flags with that answer key. It is not a review of a real ceremony.',
      withYourTools:
        'Read your own ceremony script against the same questions: who witnesses it, what is recorded, how the key is generated and where the shares go, and flag any step with no evidence.',
    },
  },
  {
    id: 'alert-triage',
    title: 'W14: Custody Alert Triage',
    description:
      'Triage twelve replayed signing-path, HSM, governance, and on-chain events across pre-signing and confirmed-chain finality stages.',
    icon: BellRing,
    frame: {
      shows:
        'How twelve replayed custody events across the pre-signing and confirmed-chain stages are rated for severity and response, and what a response can still change once a transaction is final.',
      limits:
        'The twelve events are authored replays, not live alerts, and the expected severity and response are one reasoned answer that another team may rate differently. Both choices must match to count as exact.',
      withYourTools:
        'Take the last signing-path alert in your own monitoring and write down which stage it fired at and what could still be stopped at that point.',
    },
  },
  {
    id: 'access-matrix-review',
    title: 'W15: Access Matrix Review',
    description:
      'Audit a ten-role custody permission matrix on effective permissions to identify eight separation-of-duties and path-isolation conflicts.',
    icon: ShieldCheck,
    frame: {
      shows:
        "Separation-of-duties and path-isolation conflicts hidden in a ten-role custody permission matrix, found by reading each role's effective permissions rather than its listed ones.",
      limits:
        'The matrix is a fictional ten-role sample with an authored answer key, and the score counts matches with it. It does not read any real directory, policy or HSM configuration.',
      withYourTools:
        "Export the role and group assignments from your HSM or signing platform and resolve each role's effective permissions through inherited groups and service identities.",
    },
  },
  {
    id: 'dr-drill',
    title: 'W16: Disaster Recovery Drill',
    description:
      'Select backup sources, restore ordering, quorum checks, and chain reconciliation across primary HSM site loss, MPC vendor outage, and poisoned backups.',
    icon: DatabaseBackup,
    frame: {
      shows:
        'How the backup source, restore order, quorum check and chain reconciliation chosen for each of three disasters (primary HSM site loss, MPC vendor outage and a poisoned backup) decide whether the restore is judged safe.',
      limits:
        "The outcome comes from fixed rules applied to three authored scenarios, not from restoring anything, and the recovery targets shown belong to the scenario. A real restore depends on your vendor's tooling and your own backups.",
      withYourTools:
        'Run a restore drill from a known-good backup into an isolated environment, and check that policy configuration and inventory are validated before any key is loaded.',
    },
  },
  {
    id: 'decommission-checklist',
    title: 'W17: Decommission Checklist',
    description:
      'Order retirement steps and keep-vs-destroy decisions for a hot-wallet address, an end-of-life HSM model, and a departed approver’s MPC share.',
    icon: Trash2,
    frame: {
      shows:
        "The order of retirement steps and the keep-or-destroy decision for each item in three cases: a hot-wallet address, an end-of-life HSM model and a departed approver's MPC share.",
      limits:
        'The cases, orders and dispositions are authored with one expected answer, not a procedure for your equipment or jurisdiction. Retention periods and destruction evidence depend on your own policy and the law that applies to you.',
      withYourTools:
        'Before decommissioning one real signer or HSM, write the ordered checklist, including what evidence you keep, and have a second approver sign it.',
    },
  },
]

export const CustodyLifecycleOpsModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<CustodyRevokeRotateTreeVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="How digital-asset custody keys are created, guarded, watched, recovered, and retired in daily operation — DKG & refresh, rotation vs sweeps, recovery & inheritance, ceremonies, monitoring, access separation, backup & DR, and safe decommissioning."
    learn={(api) => (
      <CustodyLifecycleIntroduction onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
    )}
    exercises={(api) => (
      <CustodyLifecycleExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const preset = (config as CustodyLifecycleWorkshopConfig | undefined)?.preset
      switch (index) {
        case 0:
          return <RevokeOrRotateWorkshop key={`w9-${configKey}`} initialPreset={preset} />
        case 1:
          return <RecoveryInheritanceWorkshop key={`w10-${configKey}`} />
        case 2:
          return <CeremonyScriptReviewWorkshop key={`w12-${configKey}`} />
        case 3:
          return <AlertTriageWorkshop key={`w14-${configKey}`} initialPreset={preset} />
        case 4:
          return <AccessMatrixReviewWorkshop key={`w15-${configKey}`} />
        case 5:
          return <DrDrillWorkshop key={`w16-${configKey}`} initialPreset={preset} />
        case 6:
          return <DecommissionChecklistWorkshop key={`w17-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
