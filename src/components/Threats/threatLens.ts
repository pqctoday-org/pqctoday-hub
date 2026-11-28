// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Threats lens (part D): the NICE area and the proficiency a threat is read for, taken from the
 * lessons the record is linked to (`related_modules`). A threat with no lesson has neither, so
 * choosing one of them leaves it out; nothing is guessed in. Geography has no values on a threat
 * (the `country` column is not filled yet), so it shows as Not mapped.
 */
import type { ThreatItem } from '@/data/threatsData'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { NICE_COMPETENCY_AREAS } from '@/data/niceFramework'

export type ThreatLensKey = 'nice' | 'prof'
export const THREAT_LENS_PARAMS: ThreatLensKey[] = ['nice', 'prof']

const PROFICIENCY_LABEL: Record<string, string> = {
  awareness: 'Awareness',
  practitioner: 'Practitioner',
  expert: 'Expert',
}

const MODULE_BY_ID = new Map(LEARN_MODULES.map((m) => [m.id, m]))

const labelOf = {
  nice: (id: string) =>
    (NICE_COMPETENCY_AREAS as Record<string, { title: string }>)[id]?.title ?? id,
  prof: (id: string) => PROFICIENCY_LABEL[id] ?? id,
}

/** The ids of one lens dimension for a threat, from the lessons it is linked to. */
export function threatLensIds(threat: ThreatItem, key: ThreatLensKey): string[] {
  const out = new Set<string>()
  for (const mid of threat.relatedModules ?? []) {
    const m = MODULE_BY_ID.get(mid)
    if (!m) continue
    if (key === 'nice') for (const a of m.niceCompetencyAreas) out.add(a)
    else if (m.niceTier) out.add(m.niceTier)
  }
  return [...out]
}

export interface ThreatLensOption {
  id: string
  label: string
}

/** The choices of a lens dimension: the values at least one threat has, in label order (proficiency in its own order). */
export function threatLensOptions(items: ThreatItem[], key: ThreatLensKey): ThreatLensOption[] {
  const seen = new Set<string>()
  for (const it of items) for (const id of threatLensIds(it, key)) seen.add(id)
  const opts = [...seen].map((id) => ({ id, label: labelOf[key](id) }))
  return key === 'prof'
    ? opts.sort(
        (a, b) =>
          Object.keys(PROFICIENCY_LABEL).indexOf(a.id) -
          Object.keys(PROFICIENCY_LABEL).indexOf(b.id)
      )
    : opts.sort((a, b) => a.label.localeCompare(b.label))
}

/** Whether a threat is in the lens choice (no choice keeps every threat). */
export function threatInLens(threat: ThreatItem, key: ThreatLensKey, chosen: string | null) {
  return !chosen || threatLensIds(threat, key).includes(chosen)
}
