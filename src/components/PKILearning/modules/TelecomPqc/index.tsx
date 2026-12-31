// SPDX-License-Identifier: AGPL-3.0-only
/** Telecom Industry PQC: Learn module entry point. */
import type { FC } from 'react'
import { ClipboardCheck, Gauge, Globe, ListChecks } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { TelecomNetworkBoundaryVisual } from './components/TelecomPqcVisuals'
import { TelecomIntroduction } from './components/TelecomIntroduction'
import { TelecomExercises } from './components/TelecomExercises'
import { RoamingPartnerPlanner } from './workshop/RoamingPartnerPlanner'
import { ReadTestResult } from './workshop/ReadTestResult'
import { PriorityBoard } from './workshop/PriorityBoard'
import { VendorEvidenceChecklist } from './workshop/VendorEvidenceChecklist'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'roaming-partner-planner',
    title: 'Roaming Partner Planner',
    description:
      'Plan a policy for five fictional roaming partners and see which traffic can still be recorded now and decrypted later.',
    icon: Globe,
    frame: {
      shows:
        'This planner shows how roaming partner readiness and IPX intermediaries shape post-quantum cryptography (PQC) migration choices across roaming links.',
      limits:
        'It uses fictional roaming partners and cannot reflect your real network topology, live certificates, or partner agreements.',
      withYourTools:
        'Map your actual roaming partners, IPX providers, and certificate authorities in your own inventory and start joint roadmap discussions.',
    },
  },
  {
    id: 'read-test-result',
    title: 'Read the Test Result',
    description:
      'Judge what the published GSMA PQ.06 figures show, what they do not show, and what you must test yourself.',
    icon: Gauge,
    frame: {
      shows:
        'This activity shows how to read GSMA PQ.06 prototype measurements for hybrid post-quantum cryptography (PQC) key exchange on security gateways (SecGWs).',
      limits:
        'It uses a simplified view of published test figures and cannot predict timing on your real base stations or gateway configurations.',
      withYourTools:
        'Test hybrid key exchange in your own lab with your hardware and settings, and check management links and certificates.',
    },
  },
  {
    id: 'priority-board',
    title: 'Operator Priority Board',
    description:
      "Place eight operator systems using GSMA's six criteria and read what speaks for and against each choice.",
    icon: ListChecks,
    frame: {
      shows:
        'This board shows how risk owners can rank telecom systems using criticality, update time, attack exposure, and regulatory guidance.',
      limits:
        "It describes real kinds of telecom systems in general terms. It cannot replace a real risk assessment or your organization's business priorities.",
      withYourTools:
        'Build an inventory of your own vulnerable assets and score them with your risk team to set your migration order.',
    },
  },
  {
    id: 'vendor-evidence-checklist',
    title: 'Vendor Evidence Checklist',
    description:
      'Turn "our product is quantum-ready" into eight telecom questions and mark what evidence you received.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'This checklist shows how to separate vendor post-quantum cryptography (PQC) support claims from active deployment and staged roadmaps.',
      limits:
        'It uses fictional vendor responses and cannot verify real product behavior, live configurations, or third-party tool support in your network.',
      withYourTools:
        'Request vendor Cryptographic Bills of Materials (CBOMs), build a deployed CBOM for your network, and track staged roadmaps per management interface.',
    },
  },
]

export const TelecomPqcModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    description="Learn how telecom operators plan a rolling post-quantum cryptography (PQC) migration across roaming links, base station security gateways, core networks, and vendor roadmaps."
    learn={(api) => <TelecomIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<TelecomNetworkBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => <TelecomExercises onOpenStep={(step) => api.goToWorkshop(step)} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <RoamingPartnerPlanner key={`roaming-partner-planner-${configKey}`} />
        case 1:
          return <ReadTestResult key={`read-test-result-${configKey}`} />
        case 2:
          return <PriorityBoard key={`priority-board-${configKey}`} />
        case 3:
          return <VendorEvidenceChecklist key={`vendor-evidence-checklist-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
