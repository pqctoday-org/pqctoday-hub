// SPDX-License-Identifier: AGPL-3.0-only
// A chosen role has no experience level beside it. The role's own workshop must still be offered,
// and the recorder's link, which names both, must still pick its steps by level.
import type { ReactNode } from 'react'
import fs from 'node:fs'
import path from 'node:path'
import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkshopPrereqList } from '@/components/RightPanel/WorkshopPrereqList'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useWorkshopStore } from '@/store/useWorkshopStore'
import { _resetCachesForTest } from '@/services/workshopFlowLoader'
import { useWorkshopManifest } from './useWorkshopManifest'
import { useWorkshopUrlAutostart } from './useWorkshopUrlAutostart'

const publicFile = (url: string) =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', url), 'utf-8'))

const idle = {
  mode: 'idle',
  flowOverrideId: null,
  currentFlowId: null,
  completedStepIds: [],
} as const

beforeEach(() => {
  _resetCachesForTest()
  usePersonaStore.getState().clearPreferences()
  useWorkshopStore.setState({ ...idle, completedStepIds: [] })
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({ ok: true, json: async () => publicFile(url) }))
  )
})
afterEach(() => vi.unstubAllGlobals())

describe('the workshop for a chosen role', () => {
  it.each([
    ['developer', 'Technology', 'developer-basics-all-all-v1'],
    ['executive', 'Finance & Banking', 'executive-basics-finance-and-banking-amer-apac-v1'],
    ['executive', 'Technology', 'generic-overview'],
  ] as const)('%s in %s is offered %s', async (role, industry, id) => {
    usePersonaStore.getState().setPersona(role)
    usePersonaStore.getState().setIndustry(industry)
    const { result } = renderHook(() => useWorkshopManifest('US'))
    await waitFor(() => expect(result.current.matchedEntry?.id).toBe(id))
  })

  it('is not reported as blocked by a level the reader cannot set', () => {
    usePersonaStore.getState().setPersona('developer')
    render(
      <MemoryRouter>
        <WorkshopPrereqList
          pickedRegion="US"
          onPickRegion={() => {}}
          flowMatch={{
            roles: ['developer'],
            proficiencies: ['basics', 'expert'],
            industries: '*',
            regions: '*',
          }}
        />
      </MemoryRouter>
    )
    expect(screen.queryByText('Proficiency')).toBeNull()
    expect(screen.queryByRole('button', { name: /Switch your persona/ })).toBeNull()
  })
})

describe('the recorder link', () => {
  it('starts the role’s workshop with the level it names', async () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter
        initialEntries={[
          '/?workshop=video&autoplay=1&region=US&persona=developer&proficiency=basics',
        ]}
      >
        {children}
      </MemoryRouter>
    )
    renderHook(() => useWorkshopUrlAutostart(), { wrapper })
    await waitFor(() => expect(useWorkshopStore.getState().mode).toBe('video'))
    expect(useWorkshopStore.getState().currentFlowId).toBe('developer-basics-all-all-v1')
    expect(usePersonaStore.getState()).toMatchObject({
      selectedPersona: 'developer',
      experienceLevel: 'basics',
    })
    act(() => useWorkshopStore.getState().exit())
  })
})
