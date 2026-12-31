// SPDX-License-Identifier: AGPL-3.0-only
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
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
