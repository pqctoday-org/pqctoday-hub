// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Command Center density derivation.
 *
 * pqctoday is an educational platform: the Command Center is a worked example
 * of what a real PQC program contains. New learners are overwhelmed by the
 * full density (CSWP-tier badges, §-refs, sub-element groupings, per-zone
 * wires); experienced visitors expect them.
 *
 * Density is derived from the existing `usePersonaStore` (no new store):
 *   - `executive` / `curious`           → 'basic'
 *   - `ops` / `architect` / `grc`       → 'intermediate'
 *   - `developer` / `researcher` / null → 'advanced'
 *
 * `grc` sits at 'intermediate' rather than 'basic': tracing obligations to
 * source needs the CSWP-tier badges and per-zone evidence wires that basic
 * density hides, even though the sub-element groupings and toolbar chrome
 * reserved for 'advanced' aren't essential to that task.
 *
 * `experienceLevel` (curious / basics / expert) decides only while no role is
 * chosen: curious → basic, basics → intermediate, expert → advanced. The persona
 * store guarantees it: a level is never stored beside a role.
 */
import type { PersonaId } from '@/data/learningPersonas'
import type { ExperienceLevel } from '@/store/usePersonaStore'

export type Density = 'basic' | 'intermediate' | 'advanced'

const PERSONA_DEFAULT_DENSITY: Record<PersonaId, Density> = {
  executive: 'basic',
  curious: 'basic',
  ops: 'intermediate',
  architect: 'intermediate',
  grc: 'intermediate',
  developer: 'advanced',
  researcher: 'advanced',
  'cert-engineer': 'advanced',
}

const EXPERIENCE_DENSITY: Record<ExperienceLevel, Density> = {
  curious: 'basic',
  basics: 'intermediate',
  expert: 'advanced',
}

export function deriveDensity(
  persona: PersonaId | null,
  experienceLevel: ExperienceLevel | null = null
): Density {
  if (experienceLevel) return EXPERIENCE_DENSITY[experienceLevel]
  if (!persona) return 'advanced'
  // eslint-disable-next-line security/detect-object-injection
  return PERSONA_DEFAULT_DENSITY[persona] ?? 'advanced'
}

/** True if the page should show CSWP-tier badges, §-refs, etc. */
export function showAdvancedZoneMetadata(d: Density): boolean {
  return d !== 'basic'
}

/** True if zone panels should sub-group artifacts by zone sub-element. */
export function showSubElementGroups(d: Density): boolean {
  return d === 'advanced'
}

/** True if per-zone data wires (GovernanceWire, AssetsWire, …) should render. */
export function showZoneWires(d: Density): boolean {
  return d !== 'basic'
}

/** True if the §3-§6 document-section accordion should render at the top. */
export function showSectionsNav(d: Density): boolean {
  return d === 'advanced'
}

/** True if the filter + export-ZIP toolbar should render at the top. */
export function showTopToolbar(d: Density): boolean {
  return d === 'advanced'
}

/** Cap of action items shown above the fold (the rest are revealed via "show more"). */
export function actionItemCap(d: Density): number {
  return d === 'basic' ? 3 : d === 'intermediate' ? 4 : 5
}

/** The zone a visitor with no role lens opens (Curious, or no role picked). Only
 *  this zone is expanded; the rest are one-line collapsed teasers. A role with
 *  its own lens opens that lens's zone instead, whatever the density (see
 *  lib/lensZone.ts). The name is historical: it was once the basic-density
 *  default. */
export const BASIC_DENSITY_DEFAULT_ZONE = 'assets' as const

/** True if the lower dashboard sections (learning bar, glossary) should default
 *  to collapsed so a first-time executive visitor reaches the actionable
 *  content faster. Advanced-density visitors (developer/researcher) already
 *  know where these live and can expand them in one click. */
export function collapseLowerSections(d: Density): boolean {
  return d === 'advanced'
}
