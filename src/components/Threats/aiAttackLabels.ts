// SPDX-License-Identifier: AGPL-3.0-only
import type { AiAttackBasis, AiAttackRecord, AiAttackSourceKind } from '@/data/aiAttackRecords'

/** What stands behind an AI attack record, in words. */
export const AI_ATTACK_BASIS_LABEL: Record<AiAttackBasis, string> = {
  incident: 'Reported incident',
  research: 'Research demonstration',
}

/** Who reports the incident. */
const AI_ATTACK_SOURCE_LABEL: Record<AiAttackSourceKind, string> = {
  official: 'Official statement',
  'own-platform': "Company's own service",
  vendor: 'Vendor report',
}

export const aiAttackSourceLabel = (r: Pick<AiAttackRecord, 'sourceKind'>): string =>
  r.sourceKind ? AI_ATTACK_SOURCE_LABEL[r.sourceKind] : 'Research paper'

export const DEVELOPING_LABEL = 'Recent case, details may change'
