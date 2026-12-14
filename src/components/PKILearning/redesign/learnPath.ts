// SPDX-License-Identifier: AGPL-3.0-only
//
// The stage view of the Learn page ("Your path"): the five stages every module sits in, the modules
// of a role's Essentials or full track, and how a module row describes itself. Pure data, no React.
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { MODULE_STEP_COUNTS } from '../moduleData'

export interface LearnStage {
  /** The stage number (1 to 5), the value of `?stage=`. */
  n: number
  /** Its name: Basics, Core concepts, Practitioner, Specialist, Expert. */
  name: string
}

const MODULE_BY_ID = new Map(LEARN_MODULES.map((m) => [m.id, m]))

/** The stages the catalogue names, in order. */
export const LEARN_STAGES: readonly LearnStage[] = (() => {
  const names = new Map<number, string>()
  for (const m of LEARN_MODULES)
    if (m.stage !== undefined && m.stageName) names.set(m.stage, m.stageName)
  return [...names.entries()].sort((a, b) => a[0] - b[0]).map(([n, name]) => ({ n, name }))
})()

/** The stage a module sits in, or null for a module the catalogue gives none. */
export function stageOf(moduleId: string): number | null {
  return MODULE_BY_ID.get(moduleId)?.stage ?? null
}

/** Every module of the catalogue, in the order the catalogue lists them (excludes the quiz). */
export const ALL_LEARN_MODULE_IDS: readonly string[] = LEARN_MODULES.filter(
  (m) => m.id !== 'quiz'
).map((m) => m.id)

export type PathTrack = 'essentials' | 'full'

/** The module ids of a role's track, in path order. The quiz is not a module of the stage view. */
export function trackModuleIds(personaId: PersonaId, track: PathTrack): string[] {
  const p = PERSONAS[personaId] // eslint-disable-line security/detect-object-injection
  const ids = track === 'essentials' ? p.essentials : p.recommendedPath
  return ids.filter((id) => id !== 'quiz' && MODULE_BY_ID.has(id))
}

/** How many roles carry the module on their recommended path. */
export function roleCountOf(moduleId: string): number {
  return Object.values(PERSONAS).filter((p) => p.recommendedPath.includes(moduleId)).length
}

/** "3 roles · 5 workshop steps": the meta line of a module row. */
export function moduleMeta(moduleId: string): string[] {
  const roles = roleCountOf(moduleId)
  const steps = MODULE_STEP_COUNTS[moduleId] // eslint-disable-line security/detect-object-injection
  const out: string[] = []
  if (roles > 0) out.push(`${roles} ${roles === 1 ? 'role' : 'roles'}`)
  if (steps) out.push(`${steps} workshop ${steps === 1 ? 'step' : 'steps'}`)
  return out
}

/** Group module ids by stage, in stage order; a stage with none still appears with an empty list. */
export function groupByStage(ids: readonly string[]): { stage: LearnStage; ids: string[] }[] {
  return LEARN_STAGES.map((stage) => ({ stage, ids: ids.filter((id) => stageOf(id) === stage.n) }))
}

/** The stage to open first: the one holding the next unfinished module, else the first with modules. */
export function openingStage(
  groups: { stage: LearnStage; ids: string[] }[],
  isDone: (id: string) => boolean
): number {
  const next = groups.find((g) => g.ids.some((id) => !isDone(id)))
  return (next ?? groups.find((g) => g.ids.length > 0) ?? groups[0])?.stage.n ?? 1
}
