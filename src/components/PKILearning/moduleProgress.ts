// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn and Workshop completion of one module, as percentages over the sections and steps that
 * count toward completion on the reader's path (the same scoping the module card has always used).
 * The module card, the Learn rows and the path rows all read it, so a bar means the same everywhere.
 */
import { LEARN_SECTIONS, WORKSHOP_STEPS } from './moduleData'
import { requiredLearnSectionIdsFor, requiredWorkshopStepIdsFor } from './manifest/learnPathScope'

export interface ModuleProgressState {
  activeLearnPath?: string
  learnSectionChecks?: Record<string, boolean>
  completedSteps?: string[]
}

export interface ModuleProgress {
  learnPct: number
  learnDone: number
  learnTotal: number
  workshopPct: number
  workshopDone: number
  workshopTotal: number
  hasWorkshop: boolean
}

export function moduleProgress(
  moduleId: string,
  state: ModuleProgressState | undefined
): ModuleProgress {
  const requiredSections = new Set(requiredLearnSectionIdsFor(moduleId, state?.activeLearnPath))
  const learnSections = (LEARN_SECTIONS[moduleId] ?? []).filter((s) => requiredSections.has(s.id))
  const checks = state?.learnSectionChecks ?? {}
  const learnDone = learnSections.filter((s) => checks[s.id]).length
  const requiredSteps = new Set(requiredWorkshopStepIdsFor(moduleId, state?.activeLearnPath))
  const workshopSteps = (WORKSHOP_STEPS[moduleId] ?? []).filter((s) => requiredSteps.has(s.id))
  const completed = state?.completedSteps ?? []
  const workshopDone = workshopSteps.filter((s) => completed.includes(s.id)).length
  return {
    learnPct: learnSections.length > 0 ? Math.round((learnDone / learnSections.length) * 100) : 0,
    learnDone,
    learnTotal: learnSections.length,
    workshopPct:
      workshopSteps.length > 0 ? Math.round((workshopDone / workshopSteps.length) * 100) : 0,
    workshopDone,
    workshopTotal: workshopSteps.length,
    hasWorkshop: workshopSteps.length > 0,
  }
}
