// SPDX-License-Identifier: AGPL-3.0-only
/** A chosen role decides what the pages show: no experience level is kept beside it. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PERSONA_IDS } from '@/data/personaIds'
import {
  deriveDensity,
  showSectionsNav,
  showTopToolbar,
} from '@/components/BusinessCenter/lib/density'
import { usePersonaStore } from './usePersonaStore'

const get = () => usePersonaStore.getState()

const load = async (state: Record<string, unknown>, version = 11) => {
  localStorage.setItem('pqc-learning-persona', JSON.stringify({ state, version }))
  await usePersonaStore.persist.rehydrate()
  return get()
}

const reset = () => {
  get().clearPreferences()
  localStorage.clear()
}

describe('usePersonaStore: the experience level beside a role', () => {
  beforeEach(reset)
  afterEach(reset)

  it.each(PERSONA_IDS)('choosing %s clears the level', (role) => {
    get().setExperienceLevel('curious')
    get().setPersona(role)
    expect(get()).toMatchObject({ selectedPersona: role, experienceLevel: null })
  })

  it('an answer given after a role is chosen changes nothing', () => {
    get().setPersona('developer')
    for (const level of ['curious', 'basics', 'expert'] as const) {
      get().setExperienceLevel(level)
      expect(get().experienceLevel).toBeNull()
    }
  })

  it('without a role the level is kept, also when the role is cleared again', () => {
    get().setExperienceLevel('curious')
    get().setPersona(null)
    expect(get().experienceLevel).toBe('curious')
    get().setExperienceLevel('basics')
    expect(get().experienceLevel).toBe('basics')
  })

  it.each([11, 1])(
    'a stored developer with a level is repaired on load (version %i)',
    async (v) => {
      const state = await load({ selectedPersona: 'developer', experienceLevel: 'curious' }, v)
      expect(state).toMatchObject({ selectedPersona: 'developer', experienceLevel: null })
      // The Business Center shows a developer everything again.
      const density = deriveDensity(state.selectedPersona, state.experienceLevel)
      expect([showTopToolbar(density), showSectionsNav(density)]).toEqual([true, true])
    }
  )

  it('a stored level without a role, or beside a role the Hub does not have, is kept', async () => {
    expect(
      (await load({ selectedPersona: null, experienceLevel: 'curious' })).experienceLevel
    ).toBe('curious')
    expect(await load({ selectedPersona: 'All', experienceLevel: 'basics' })).toMatchObject({
      selectedPersona: null,
      experienceLevel: 'basics',
    })
  })

  it('the Curious role stays simplified without a level', async () => {
    const state = await load({
      selectedPersona: 'curious',
      experienceLevel: 'curious',
      viewAccess: 'preview',
    })
    expect(state).toMatchObject({ selectedPersona: 'curious', viewAccess: 'preview' })
    expect(deriveDensity(state.selectedPersona, state.experienceLevel)).toBe('basic')
  })
})
