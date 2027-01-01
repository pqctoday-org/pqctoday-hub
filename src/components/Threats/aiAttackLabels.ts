// SPDX-License-Identifier: AGPL-3.0-only
import type {
  AiAttackBasis,
  AiAttackPart,
  AiAttackRecord,
  AiAttackSourceKind,
} from '@/data/aiAttackRecords'
import { formatDate } from '@/lib/format'

/** What stands behind an AI attack record, in words. */
export const AI_ATTACK_BASIS_LABEL: Record<AiAttackBasis, string> = {
  incident: 'Reported incident',
  research: 'Research demonstration',
}

/** What AI was in the case, in words. */
export const AI_PART_LABEL: Record<AiAttackPart, string> = {
  method: 'AI was the method',
  target: 'AI was the target',
  both: 'AI was the method and the target',
}

/** Who reports the incident. */
const AI_ATTACK_SOURCE_LABEL: Record<AiAttackSourceKind, string> = {
  official: 'Official statement',
  'own-platform': "Organization's own statement",
  vendor: 'Vendor report',
}

export const aiAttackSourceLabel = (r: Pick<AiAttackRecord, 'sourceKind'>): string =>
  r.sourceKind ? AI_ATTACK_SOURCE_LABEL[r.sourceKind] : 'Research paper'

export const DEVELOPING_LABEL = 'Recent case, details may change'

/** As precise as the source is: "2026", "Nov 2026" or "12 Nov 2026". */
export const caseDate = (r: Pick<AiAttackRecord, 'date'>): string =>
  r.date.length === 4
    ? r.date
    : formatDate(r.date, r.date.length === 7 ? 'month' : 'day', { relative: false })
