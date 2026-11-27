// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { PERSONAS } from '@/data/learningPersonas'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import {
  ALL_LEARN_MODULE_IDS,
  LEARN_STAGES,
  groupByStage,
  moduleMeta,
  openingStage,
  roleCountOf,
  stageOf,
  trackModuleIds,
} from './learnPath'

describe('learnPath', () => {
  it('names the five stages in order', () => {
    expect(LEARN_STAGES.map((s) => s.n)).toEqual([1, 2, 3, 4, 5])
    expect(LEARN_STAGES.map((s) => s.name)).toEqual([
      'Basics',
      'Core concepts',
      'Practitioner',
      'Specialist',
      'Expert',
    ])
  })

  it('puts every module of the catalogue in exactly one stage', () => {
    const groups = groupByStage(ALL_LEARN_MODULE_IDS)
    // the quiz is not a lesson of a stage
    expect(groups.reduce((n, g) => n + g.ids.length, 0)).toBe(
      LEARN_MODULES.filter((m) => m.stage !== undefined).length
    )
  })

  it('a role track is its Essentials or its recommended path, without the quiz', () => {
    for (const p of Object.values(PERSONAS)) {
      expect(trackModuleIds(p.id, 'essentials')).toEqual(p.essentials.filter((i) => i !== 'quiz'))
      expect(trackModuleIds(p.id, 'full')).not.toContain('quiz')
    }
  })

  it('describes a row with its roles and workshop steps', () => {
    const id = trackModuleIds('architect', 'full')[0]
    const meta = moduleMeta(id)
    expect(roleCountOf(id)).toBeGreaterThan(0)
    expect(meta[0]).toMatch(/^\d+ roles?$/)
    expect(stageOf(id)).not.toBeNull()
  })

  it('opens on the stage with the next unfinished module', () => {
    const groups = groupByStage(ALL_LEARN_MODULE_IDS)
    expect(openingStage(groups, () => false)).toBe(groups.find((g) => g.ids.length)!.stage.n)
    const firstIds = new Set(groups[0].ids)
    expect(openingStage(groups, (id) => firstIds.has(id))).toBe(
      groups.find((g) => g.ids.some((id) => !firstIds.has(id)))!.stage.n
    )
  })
})
