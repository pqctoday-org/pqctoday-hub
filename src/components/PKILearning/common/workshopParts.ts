// SPDX-License-Identifier: AGPL-3.0-only
import type { LucideIcon } from 'lucide-react'
import type { WorkshopFrame, WorkshopPart } from './ModuleShell'
import type { ModuleManifest, ResolvedModuleManifest } from '../manifest/types'

/**
 * The workshop steps of a module whose parts are the manifest's own steps, one part per step: the
 * step's id and name come from the manifest (one source for the step strip, the progress marks,
 * search and the step links), the icon from the caller. A part has no description line of its own,
 * so the step header draws none.
 */
export function workshopPartsFromManifest(
  manifest: Pick<ModuleManifest | ResolvedModuleManifest, 'workshopSteps'>,
  icons: Readonly<Record<string, LucideIcon>>,
  fallbackIcon: LucideIcon,
  /** R-Frame text per step id; every step needs one (grammar guard `workshopStepsWithoutFrame`). */
  frames?: Readonly<Record<string, WorkshopFrame>>
): WorkshopPart[] {
  return (manifest.workshopSteps ?? []).map((step) => ({
    id: step.id,
    title: step.label,
    description: '',
    // eslint-disable-next-line security/detect-object-injection
    icon: icons[step.id] ?? fallbackIcon,
    // eslint-disable-next-line security/detect-object-injection
    ...(frames?.[step.id] ? { frame: frames[step.id] } : {}),
  }))
}
