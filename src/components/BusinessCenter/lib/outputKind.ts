// SPDX-License-Identifier: AGPL-3.0-only
import { businessToolEvidence, type BusinessEvidenceClass } from '@/data/businessToolEvidence'
import type { ChipWord } from '@/components/grammar'

/** The five Output-kind words (UX grammar family 6b). */
export type OutputKind = ChipWord<'outputKind'>

/** Each evidence class shown as one of the five words (handoff 7.3). */
const KIND_BY_CLASS: Record<BusinessEvidenceClass, OutputKind> = {
  'financial-scenario-model': 'Scenario model',
  'scenario-model': 'Scenario model',
  'planning-worksheet': 'Worksheet',
  'draft-template': 'Draft document',
  'evidence-organizer': 'Evidence organiser',
  'technical-design-model': 'Design worksheet',
}

/** The four corrections of handoff 7.3 (and O12): these tools produce a different kind than their live class says. */
const CORRECTED_KIND: Record<string, OutputKind> = {
  'accelerated-execution-profile': 'Draft document',
  'deployment-playbook': 'Evidence organiser',
  'crypto-api-refactor-audit': 'Design worksheet',
  'crqc-scenario': 'Scenario model',
}

/** What a Business tool produces, for its Output-kind chip. Undefined for a tool the evidence table does not name. */
export function outputKindOf(toolId: string): OutputKind | undefined {
  if (Object.hasOwn(CORRECTED_KIND, toolId)) return CORRECTED_KIND[toolId]
  const evidence = businessToolEvidence(toolId)
  return evidence ? KIND_BY_CLASS[evidence.evidenceClass] : undefined
}
