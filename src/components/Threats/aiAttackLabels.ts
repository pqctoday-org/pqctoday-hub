// SPDX-License-Identifier: AGPL-3.0-only
import type { AiAttackBasis } from '@/data/aiAttackRecords'

/** What stands behind an AI attack record, in words. */
export const AI_ATTACK_BASIS_LABEL: Record<AiAttackBasis, string> = {
  incident: 'Reported incident',
  research: 'Research demonstration',
}
