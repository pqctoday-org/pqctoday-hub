// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useState, useMemo, type FC } from 'react'
import { Database, ListChecks, Scale, SlidersHorizontal, Map } from 'lucide-react'
import { DataAssetIntroduction } from './components/DataAssetIntroduction'
import { HndlConfidentialityWindowVisual } from './components/HndlConfidentialityWindowVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { DataAssetExercises } from './components/DataAssetExercises'
import { AssetInventoryBuilder } from './workshop/AssetInventoryBuilder'
import { ClassificationChallenge } from './workshop/ClassificationChallenge'
import { SensitivityConflictResolver } from './workshop/SensitivityConflictResolver'
import { SensitivityScoringEngine } from './workshop/SensitivityScoringEngine'
import { PQCMigrationPriorityMap } from './workshop/PQCMigrationPriorityMap'
import {
  DEFAULT_ASSETS,
  ESTIMATED_CRQC_YEAR,
  type DataAsset,
  DEFAULT_SCORING_WEIGHTS,
  type ScoringWeights,
} from './data/sensitivityConstants'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'asset-inventory',
    title: 'Step 1: Asset Inventory',
    description:
      'Catalog your data assets with type, sensitivity tier, retention period, and encryption details.',
    icon: Database,
    frame: {
      shows:
        'How each data asset you list gets a type, a sensitivity tier, a retention period, its current encryption and a harvest-now-decrypt-later risk year, starting from a few sample assets.',
      limits:
        "The starting assets are fictional, and the risk year subtracts each asset's confidentiality period, or its retention when none is set, from an assumed quantum year (2034 by default, adjustable from 2028 to 2042); signing-only assets show Not applicable. It cannot show that anyone has already captured your data.",
      withYourTools:
        'Export a list of your real data stores from your data catalog or CMDB and fill in, for each, the owner, how long it must stay confidential and what protects it today.',
    },
  },
  {
    id: 'classification-challenge',
    title: 'Step 2: Classification Challenge',
    description:
      'Classify 10 real-world data scenarios using the four-tier model — get immediate feedback with HNDL implications.',
    icon: ListChecks,
    frame: {
      shows:
        "Whether you can place sample data scenarios into the module's four tiers (Low, Medium, High, Critical), with the reasoning and the harvest-now-decrypt-later consequence shown after each answer.",
      limits:
        "The four tiers are this module's own sample policy, not a tier list defined by any law or standard, and each scenario has one fixed expected tier. Real classification also depends on the actor, the place and the contract.",
      withYourTools:
        "Take your own organization's data classification policy and run five of your real systems through it, noting where two systems with the same data end up in different tiers.",
    },
  },
  {
    id: 'conflict-resolver',
    title: 'Step 3: Conflict Resolver',
    description:
      'Resolve multi-framework sensitivity conflicts: when GDPR, HIPAA, CNSA 2.0, and FIPS 140-3 disagree, which tier governs?',
    icon: Scale,
    frame: {
      shows:
        'Which tier a sample policy gives an asset when GDPR, HIPAA, CNSA 2.0 and FIPS 140-3 each push in a different direction, using four resolution rules, with the reasoning for each.',
      limits:
        "The tiers and the four resolution rules are this module's sample policy, and the laws themselves define no such tier mapping. Whether a framework applies depends on the actor, system and place, which the sample answers do not decide for you.",
      withYourTools:
        'For one system you own, write down which frameworks you have confirmed apply to it, and ask your compliance or legal contact which of them sets the strictest duty.',
    },
  },
  {
    id: 'sensitivity-scoring',
    title: 'Step 4: Sensitivity Scoring',
    description:
      'Score each asset across 4 weighted dimensions to produce a composite PQC urgency score.',
    icon: SlidersHorizontal,
    frame: {
      shows:
        'How a sensitivity, retention, compliance and confidentiality-window weighting turns into one composite urgency score per asset, and how moving a weight, or the quantum year set in step 1, changes the ranking, next to ML-KEM and SHA-256 known-answer checks run in a browser SoftHSM.',
      limits:
        'The weights, the compliance points and the 2034 quantum year are teaching defaults, and the score is a planning estimate and not a prediction. It ranks only the assets you entered in this session.',
      withYourTools:
        'Rank your own top ten data stores twice, once with your own weights and once with equal weights, and see which stay near the top.',
    },
  },
  {
    id: 'priority-map',
    title: 'Step 5: Priority Map',
    description:
      'Your prioritized PQC migration list with recommended algorithms and compliance deadlines.',
    icon: Map,
    frame: {
      shows:
        'A ranked migration list from the assets you scored, with a sample post-quantum algorithm choice for each tier and asset type and the compliance deadlines attached to its flags, ready to export as Markdown.',
      limits:
        "The ranking uses the weights and quantum year you set in steps 1 and 4, and the algorithm choices and deadlines are the module's fixed lookup as of its last review, which you must check against current guidance. It is a planning list, not proof that any asset is protected.",
      withYourTools:
        'Compare this list with the crypto inventory or CBOM for the same systems, and check that each top-ranked asset also appears there with its current algorithm.',
    },
  },
]

/**
 * Holds the cross-step shared state the workshop lifts above its steps
 * (assets / scoredAssets / crqcYear, plus the derived compliance mandates).
 * Mounted once for the whole workshop; the individual step bodies still remount
 * on `configKey` via their per-step `key`.
 *
 * Reset is handled by the caller via the wrapper's `key`: the shell's Reset
 * bumps `configKey` with no config, so the caller keys this component on
 * `reset-${configKey}` and the default assets/scores/CRQC year are restored by
 * a fresh mount — matching the pre-ModuleShell Reset behavior. An exercise
 * prefill always carries a defined config, so it keeps a stable key and the
 * data survives (as before).
 */
const DataAssetWorkshop: FC<{
  index: number
  configKey: number
}> = ({ index, configKey }) => {
  const [assets, setAssets] = useState<DataAsset[]>([...DEFAULT_ASSETS])
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_SCORING_WEIGHTS)
  const [crqcYear, setCrqcYear] = useState(ESTIMATED_CRQC_YEAR)

  // Derive mandates from assets' compliance flags (replaces ComplianceMatrix
  // selection). Memoized — a new array reference every render would cascade into
  // the SensitivityScoringEngine's useMemo chain and cause a setState-during-
  // render loop.
  const derivedMandates = useMemo(
    () => [...new Set(assets.flatMap((a) => a.complianceFlags))],
    [assets]
  )

  switch (index) {
    case 0:
      return (
        <AssetInventoryBuilder
          key={`inventory-${configKey}`}
          assets={assets}
          onAssetsChange={setAssets}
          crqcYear={crqcYear}
          onCrqcYearChange={setCrqcYear}
        />
      )
    case 1:
      return <ClassificationChallenge key={`classification-${configKey}`} assets={assets} />
    case 2:
      return <SensitivityConflictResolver key={`conflict-${configKey}`} assets={assets} />
    case 3:
      return (
        <SensitivityScoringEngine
          key={`scoring-${configKey}`}
          assets={assets}
          selectedMandates={derivedMandates}
          weights={weights}
          onWeightsChange={setWeights}
          crqcYear={crqcYear}
        />
      )
    case 4:
      return (
        <PQCMigrationPriorityMap
          key={`priority-${configKey}`}
          assets={assets}
          selectedMandates={derivedMandates}
          weights={weights}
          crqcYear={crqcYear}
        />
      )
    default:
      return null
  }
}

export const DataAssetSensitivityModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Data &amp; Asset Sensitivity Assessment"
    description="Classify your data assets, map compliance obligations across GDPR, HIPAA, NIS2, and CNSA 2.0, then generate a prioritized PQC migration list from a weighted sensitivity, retention, compliance, and HNDL-window score."
    learn={(api) => <DataAssetIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={
      <ModuleVisualTab moduleId={manifest.id} diagram={<HndlConfidentialityWindowVisual />} />
    }
    exercises={(api) => (
      <DataAssetExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => (
      <DataAssetWorkshop
        // Reset (configKey bump with no config) remounts → defaults restored;
        // an exercise prefill carries a config, so the key stays stable and the
        // shared assets/scores survive the step jump.
        key={config === undefined ? `reset-${configKey}` : 'data-asset-workshop'}
        index={index}
        configKey={configKey}
      />
    )}
  />
)
