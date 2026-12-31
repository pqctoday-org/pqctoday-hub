// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/learningPersonas'
import type { ExperienceLevel } from '@/store/usePersonaStore'

/**
 * Whether the site shows its simplified version to this reader. A chosen role decides: only the
 * Curious role is simplified. The level ("I'm learning", stored by the guided tour) counts only
 * while no role is chosen; it stays stored after a role is picked, and must not hide content then.
 */
export function isCuriousReader(
  selectedPersona: PersonaId | null,
  experienceLevel: ExperienceLevel | null
): boolean {
  return selectedPersona ? selectedPersona === 'curious' : experienceLevel === 'curious'
}
