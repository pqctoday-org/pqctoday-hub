// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useState, type FC } from 'react'
import { Network, Layers, Factory, AlertTriangle, Map, FileSignature } from 'lucide-react'
import { OTPQCIntroduction } from './components/OTPQCIntroduction'
import { OtPurdueTrustBoundaryVisual } from './components/OTPQCVisuals'
import { OTPQCExercises, type WorkshopConfig } from './components/OTPQCExercises'
import { ProtocolSecurityAnalyzer } from './workshop/ProtocolSecurityAnalyzer'
import { ZoneConduitPlanner } from './workshop/ZoneConduitPlanner'
import { SubstationMigrationPlanner } from './workshop/SubstationMigrationPlanner'
import { SafetyConsequenceScorer } from './workshop/SafetyConsequenceScorer'
import { SectorMigrationRoadmap } from './workshop/SectorMigrationRoadmap'
import { FirmwareSigningLab } from './workshop/FirmwareSigningLab'
import { DEFAULT_SUBSTATION, type SubstationProfile } from './data/substationData'
import { DEFAULT_ROADMAP, type RoadmapInputs } from './data/roadmapData'
import type { ZoneAssessment } from './data/zoneConduitData'
import type { ConsequenceResult } from './data/consequenceData'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'protocol-security-analyzer',
    title: 'Step 1: Protocol Analyzer',
    description:
      'Break OT protocols (IEC 61850, DNP3, IEC 104, OPC UA, CIP Security, PROFINET, Modbus, BACnet/SC, DLMS/COSEM, PTP) into crypto layers and tag each as forgery, HNDL or symmetric.',
    icon: Network,
    frame: {
      shows:
        'For the OT protocols listed, which cryptographic layers are exposed to quantum forgery, which to harvest-now-decrypt-later, and which are symmetric and unaffected, plus the byte-size jump where a public-key signature or key share is replaced.',
      limits:
        "Layer tags come from the standards named in the lesson and describe protocol mechanisms, not any vendor's implementation. The known-answer checks cover only the symmetric primitives, HMAC-SHA-256 and AES key wrap, and do not test any protocol stack.",
      withYourTools:
        'Take a passive capture or an asset list from one site, name the protocols it carries, and mark for each whether authentication uses a public key certificate or a shared symmetric key.',
    },
  },
  {
    id: 'zone-conduit-planner',
    title: 'Step 2: Zone & Conduit Planner',
    description:
      'Map Purdue levels onto IEC 62443 zones and conduits and rank them by forgery and HNDL exposure.',
    icon: Layers,
    frame: {
      shows:
        'How the way each Purdue-level zone signs firmware, authenticates commands and protects traffic produces a forgery score and a recorded-traffic score, and how the zones rank by the larger of the two.',
      limits:
        'The zones, target security levels and scoring weights are a fixed generic model, labeled a model estimate. It does not read your network and does not replace an IEC 62443 risk assessment.',
      withYourTools:
        'Open the zone and conduit diagram from your own risk assessment and add one column per zone for how firmware is signed and how commands are authenticated, then rank the zones the same way.',
    },
  },
  {
    id: 'substation-migration-planner',
    title: 'Step 3: Substation Planner',
    description:
      'Energy worked example: prioritize an IEC 61850 substation’s zones by real quantum exposure and estimate the effort.',
    icon: Factory,
    frame: {
      shows:
        "How a substation's zones rank for migration when each is weighted by its NERC CIP impact rating and by exposure to forged commands, firmware or identities, with an effort estimate that depends on connectivity and complexity.",
      limits:
        'It is one worked energy example with a default substation profile and authored weights, a model estimate rather than a compliance finding. Complexity changes the effort shown but never the priority order.',
      withYourTools:
        'Build the same ranking for one real substation from its asset list and CIP impact rating, and flag every device that has no IEC 62351 protection at all as the first deployment target.',
    },
  },
  {
    id: 'safety-consequence-scorer',
    title: 'Step 4: Safety & Consequence Scorer',
    description:
      'Score forged-command and forged-firmware scenarios across energy, water, rail, manufacturing and buildings, with IEC 61511 safety-layer framing.',
    icon: AlertTriangle,
    frame: {
      shows:
        'How forged-command and forged-firmware scenarios in five sectors score once you account for how severe the outcome is and whether an independent safety layer would still stop it.',
      limits:
        'The scores are authored teaching values for example scenarios and are not a safety integrity level determination. They do not forecast how much physical risk a quantum computer adds beyond what unauthenticated paths allow today.',
      withYourTools:
        'For one process you run, list the safety layers that act without trusting the network, such as a safety instrumented system or a mechanical relief, and check each one holds when a command is forged.',
    },
  },
  {
    id: 'sector-migration-roadmap',
    title: 'Step 5: Sector Roadmap',
    description:
      'Build a multi-year plan for one sector and jurisdiction and see which phases end after your CRQC planning year.',
    icon: Map,
    frame: {
      shows:
        'How a multi-year plan for one sector and jurisdiction lays out phases driven by forgery or by recorded traffic, and which phases end after the quantum-computer year you choose.',
      limits:
        'Phase lengths come from a simple model using your size, budget and site count, and no costs are shown because none could be sourced. The planning year is your own assumption, not a prediction of when such a computer arrives.',
      withYourTools:
        "Compare the plan's phase end dates with your regulator's published deadlines and your own capital plan, and move any phase that finishes after your planning year earlier.",
    },
  },
  {
    id: 'firmware-project-signing-lab',
    title: 'Step 6: Firmware & Project Signing Lab',
    description:
      'Compare LMS/HSS and ML-DSA for PLC firmware and project signing: bytes, key lifetime and stateful-key management.',
    icon: FileSignature,
    frame: {
      shows:
        'What LMS/HSS and ML-DSA cost for firmware and project signing in signature bytes, key lifetime and the number of signing HSMs, which cannot share one stateful tree, with fixed reference signatures verified in the in-browser SoftHSM.',
      limits:
        'Size and capacity figures are computed from published parameters, and the checks verify fixed reference signatures only. They do not sign firmware, test state management or check your plan, and no XMSS signature is computed.',
      withYourTools:
        'Ask your PLC vendor which signature algorithm the bootloader verifies today and how stateful signing keys would be counted across your signing HSMs and what happens if one HSM fails.',
    },
  },
]

/**
 * Holds the state the workshop shares across steps (substation profile,
 * roadmap inputs, the zone planner's top zone and the consequence results).
 * Reset arrives as a `reset-${configKey}` key on this component (fresh mount);
 * an exercise prefill carries a config and keeps the state.
 */
const OTPQCWorkshop: FC<{
  index: number
  configKey: number
  config?: WorkshopConfig
  goToStep: (step: number) => void
}> = ({ index, configKey, config, goToStep }) => {
  const [substation, setSubstation] = useState<SubstationProfile>(() => ({
    ...DEFAULT_SUBSTATION,
    ...config?.substation,
  }))
  const [roadmap, setRoadmap] = useState<RoadmapInputs>(() => ({
    ...DEFAULT_ROADMAP,
    ...config?.roadmap,
  }))
  const [topZone, setTopZone] = useState<ZoneAssessment | null>(null)
  const [consequenceResults, setConsequenceResults] = useState<ConsequenceResult[]>([])

  const next = () => {
    if (index < PARTS.length - 1) goToStep(index + 1)
  }

  switch (index) {
    case 0:
      return (
        <ProtocolSecurityAnalyzer
          key={`protocol-${configKey}`}
          onComplete={next}
          initialSelected={config?.protocols}
        />
      )
    case 1:
      return (
        <ZoneConduitPlanner
          key={`zones-${configKey}`}
          onComplete={next}
          onTopZoneChange={setTopZone}
        />
      )
    case 2:
      return (
        <SubstationMigrationPlanner
          key={`substation-${configKey}`}
          profile={substation}
          onProfileChange={setSubstation}
          onComplete={next}
        />
      )
    case 3:
      return (
        <SafetyConsequenceScorer
          key={`consequence-${configKey}`}
          results={consequenceResults}
          onResultsChange={setConsequenceResults}
          onComplete={next}
          initialScenarioId={config?.scenario}
        />
      )
    case 4:
      return (
        <SectorMigrationRoadmap
          key={`roadmap-${configKey}`}
          inputs={roadmap}
          onInputsChange={setRoadmap}
          topZone={topZone}
          consequenceResults={consequenceResults}
          onComplete={next}
        />
      )
    case 5:
      return (
        <FirmwareSigningLab
          key={`signing-${configKey}`}
          onComplete={next}
          initial={config?.signing}
        />
      )
    default:
      return null
  }
}

export const OTPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="PQC for operational technology across energy, water, rail, manufacturing and building automation: why forged commands and firmware matter more than harvested data, IEC 62443 zones and conduits, the native security of OT protocols, safety-critical timing, PLC firmware and project signing, and the regulations that apply."
    learn={(api) => <OTPQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<OtPurdueTrustBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    exercises={(api) => (
      <OTPQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config, goToStep) => (
      <OTPQCWorkshop
        // Reset (configKey bump with no config) remounts → defaults restored; an
        // exercise prefill carries a config, so it gets its own stable key.
        key={config === undefined ? `reset-${configKey}` : `prefill-${configKey}`}
        index={index}
        configKey={configKey}
        config={config as unknown as WorkshopConfig | undefined}
        goToStep={goToStep}
      />
    )}
  />
)
