// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { PERSONA_IDS } from '@/data/personaIds'
import { isCuriousReader } from './curiousReader'

const LEVELS = [null, 'curious', 'basics', 'expert'] as const

describe('isCuriousReader', () => {
  it('follows the chosen role, whatever level is stored', () => {
    for (const role of PERSONA_IDS)
      for (const level of LEVELS)
        expect(isCuriousReader(role, level), `${role} ${level}`).toBe(role === 'curious')
  })

  it('follows the level while no role is chosen', () => {
    for (const level of LEVELS)
      expect(isCuriousReader(null, level), `${level}`).toBe(level === 'curious')
  })
})
