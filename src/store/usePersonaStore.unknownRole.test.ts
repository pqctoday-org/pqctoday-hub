// SPDX-License-Identifier: AGPL-3.0-only
/** A stored role the Hub does not have is read as "no role chosen". */
import { describe, it, expect, afterEach } from 'vitest'
import { usePersonaStore } from './usePersonaStore'

const load = async (selectedPersona: unknown) => {
  localStorage.setItem(
    'pqc-learning-persona',
    JSON.stringify({ state: { selectedPersona, hasSeenPersonaPicker: true }, version: 11 })
  )
  await usePersonaStore.persist.rehydrate()
  return usePersonaStore.getState()
}

describe('usePersonaStore — loading a stored role', () => {
  afterEach(() => {
    usePersonaStore.getState().clearPersona()
    localStorage.clear()
  })

  it.each(['All', 'not-a-role', 42])('drops %s', async (stored) => {
    const state = await load(stored)
    expect(state.selectedPersona).toBeNull()
    expect(state.hasSeenPersonaPicker).toBe(false)
  })

  it('keeps a real role', async () => {
    const state = await load('architect')
    expect(state.selectedPersona).toBe('architect')
    expect(state.hasSeenPersonaPicker).toBe(true)
  })
})
