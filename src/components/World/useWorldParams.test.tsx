// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { CITY_LIGHT_KEY } from './cityLight'
import { stepFromAddress } from './storyStep'
import { useWorldParams } from './useWorldParams'

const cab = 'building=street-car&usecase=auto-telematics-authentication'
const open = (query: string) =>
  renderHook(() => useWorldParams(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[`/world?level=city&${query}`]}>{children}</MemoryRouter>
    ),
  }).result

describe('opening another place while a service is open', () => {
  it('opens the new place and its service together', async () => {
    const world = open(`${cab}&mode=quantum`)
    await act(async () => {
      world.current.selectBuilding('airport')
      world.current.selectUseCase('aero-drone-link')
    })
    expect(world.current.activeBuildingId).toBe('airport')
    expect(world.current.activeUseCaseId).toBe('aero-drone-link')
    expect(world.current.mode).toBe('quantum')
  })

  it('opens a place without a service', async () => {
    const world = open(cab)
    await act(async () => {
      world.current.selectBuilding('bank')
      world.current.selectUseCase(null)
    })
    expect(world.current.activeBuildingId).toBe('bank')
    expect(world.current.activeUseCaseId).toBeNull()
  })
})

describe('the time of day in the City', () => {
  beforeEach(() => sessionStorage.clear())

  it('is day unless the address or this visit says evening', () => {
    expect(open(cab).current.light).toBe('day')
    expect(open(`${cab}&light=evening`).current.light).toBe('evening')
    expect(open(`${cab}&light=noon`).current.light).toBe('day')
    sessionStorage.setItem(CITY_LIGHT_KEY, 'evening')
    expect(open(cab).current.light).toBe('evening')
    expect(open(`${cab}&light=day`).current.light).toBe('day')
  })

  it('is written to the address, kept from place to place, and remembered', async () => {
    const world = open('mode=quantum')
    await act(async () => world.current.setLight('evening'))
    expect(world.current.params.get('light')).toBe('evening')
    expect(sessionStorage.getItem(CITY_LIGHT_KEY)).toBe('evening')
    await act(async () => world.current.selectBuilding('bank'))
    expect(world.current.activeBuildingId).toBe('bank')
    expect(world.current.light).toBe('evening')
    await act(async () => world.current.setLight('day'))
    expect(world.current.light).toBe('day')
    expect(world.current.params.has('light')).toBe(false)
  })

  it('changes without a word in the address, when only this visit said evening', async () => {
    sessionStorage.setItem(CITY_LIGHT_KEY, 'evening')
    const world = open(cab)
    await act(async () => world.current.setLight('day'))
    expect(world.current.light).toBe('day')
  })
})

describe('the step of an open story', () => {
  const at = 'story=power&building=power-plant-substation&mode=quantum'

  it('is read from the address and written to it, the first step going without saying', async () => {
    const world = open(`${at}&step=5`)
    const seen = () => stepFromAddress(world.current.storyStep.raw, 5)
    expect(seen()).toBe(4)
    for (const index of [0, 1, 2, 3, 4]) {
      await act(async () => world.current.storyStep.setStep('power', index))
      expect(world.current.params.get('step')).toBe(index === 0 ? null : String(index + 1))
      expect(seen()).toBe(index)
      expect(world.current.activeStoryId).toBe('power')
    }
  })

  it('survives a link that names only the story, and goes when the story closes', async () => {
    const world = open('story=power&step=3')
    await waitFor(() => expect(world.current.activeBuildingId).toBe('power-plant-substation'))
    expect(world.current.params.get('step')).toBe('3')
    await act(async () => world.current.storyStep.setStep('water_control', 4))
    expect(world.current.params.get('step')).toBe('3')
    await act(async () => world.current.selectStory(null))
    expect(world.current.params.has('step')).toBe(false)
  })

  it('stays when the City reports the building and story it followed from the address', async () => {
    const world = open(`${at}&step=5`)
    await act(async () => world.current.selectStory('power'))
    expect(world.current.params.get('step')).toBe('5')
    await act(async () => {
      world.current.selectBuilding('power-plant-substation')
      world.current.selectStory('power')
    })
    expect(world.current.params.get('step')).toBe('5')
    // Another story starts at its beginning.
    await act(async () => world.current.selectStory('water_control'))
    expect(world.current.params.has('step')).toBe(false)
  })

  it('stays inside the story, whatever the address says', () => {
    for (const [raw, index] of [
      [null, 0],
      ['0', 0],
      ['2', 1],
      ['99', 4],
      ['-1', 0],
      ['x', 0],
    ] as const)
      expect(stepFromAddress(raw, 5), String(raw)).toBe(index)
  })
})
