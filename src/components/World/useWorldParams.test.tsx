// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { CITY_LIGHT_KEY } from './cityLight'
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
