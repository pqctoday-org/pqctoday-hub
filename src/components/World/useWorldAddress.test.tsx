// SPDX-License-Identifier: AGPL-3.0-only
// The World's address in the browser's history: what adds a step, what rewrites one, what goes back.
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { BrowserRouter, useLocation, useNavigate } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CITY_STORIES, storyBuilding } from './cityStories'
import { ALL_BUILDINGS } from './cityBuildings'
import { useWorldParams } from './useWorldParams'
import { validateDeepLink } from '@/services/search/deepLinkGrammar'
import { worldStoryHref } from './worldHref'

const settle = () => new Promise((r) => setTimeout(r, 30))
const query = () => new URLSearchParams(window.location.search)

async function open(address: string) {
  window.history.pushState(null, '', address)
  const start = window.history.length
  const { result, unmount } = renderHook(
    () => ({ world: useWorldParams(), at: useLocation(), go: useNavigate() }),
    {
      wrapper: ({ children }: { children: ReactNode }) => <BrowserRouter>{children}</BrowserRouter>,
    }
  )
  const run = async (change: () => void | Promise<void>) => {
    await act(async () => {
      await change()
      await settle()
    })
  }
  await run(() => {})
  return {
    world: () => result.current.world,
    /** History steps added since the World opened. */
    steps: () => window.history.length - start,
    run,
    back: () => run(() => window.history.back()),
    forward: () => run(() => window.history.forward()),
    unmount,
  }
}

describe('the World address in the browser history', () => {
  beforeEach(() => vi.restoreAllMocks())

  it('adds a step for a building and for a story, and Back walks out of them', async () => {
    const w = await open('/world')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectStory('bank-ai'))
    expect(w.steps()).toBe(2)
    expect(w.world().activeStoryId).toBe('bank-ai')
    await w.back()
    expect([w.world().activeBuildingId, w.world().activeStoryId]).toEqual(['bank', null])
    await w.back()
    expect(w.world().activeBuildingId).toBeNull()
    await w.forward()
    await w.forward()
    expect(w.world().activeStoryId).toBe('bank-ai')
    w.unmount()
  })

  it('follows a Back that comes before the step it leaves is drawn', async () => {
    const w = await open('/world?level=city&building=bank')
    await w.run(async () => {
      w.world().selectStory('bank-ai')
      await Promise.resolve()
      window.history.back()
    })
    expect(query().get('story')).toBeNull()
    expect([w.world().activeBuildingId, w.world().activeStoryId]).toEqual(['bank', null])
    w.unmount()
  })

  it('makes one step of a building, its service, a mode and a story opened together', async () => {
    const w = await open('/world?level=city')
    await w.run(() => {
      w.world().setMode('quantum')
      w.world().selectBuilding('street-car')
      w.world().selectUseCase('auto-telematics-authentication')
      w.world().selectStory('cab_fleet_control')
    })
    expect(w.steps()).toBe(1)
    expect(query().get('building')).toBe('street-car')
    expect(query().get('usecase')).toBe('auto-telematics-authentication')
    expect(query().get('mode')).toBe('quantum')
    await w.back()
    expect(window.location.search).toBe('?level=city')
    w.unmount()
  })

  it('shows a change at once, before the browser address has followed', async () => {
    const w = await open('/world')
    act(() => w.world().selectBuilding('bank'))
    expect(w.world().activeBuildingId).toBe('bank')
    await w.run(() => {})
    expect(query().get('building')).toBe('bank')
    w.unmount()
  })

  it('adds a step for a service, and Back returns to its building', async () => {
    const w = await open('/world')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectUseCase('fin-hsm'))
    await w.run(() => w.world().selectStory('bank-ai'))
    expect(w.steps()).toBe(3)
    await w.back()
    expect([w.world().activeUseCaseId, w.world().activeStoryId]).toEqual(['fin-hsm', null])
    await w.back()
    expect([w.world().activeBuildingId, w.world().activeUseCaseId]).toEqual(['bank', null])
    await w.back()
    expect(w.world().activeBuildingId).toBeNull()
    w.unmount()
  })

  it('goes back from a service to its building, and past both when the building closes', async () => {
    const w = await open('/world?level=city')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectUseCase('fin-hsm'))
    await w.run(() => w.world().selectUseCase(null))
    expect([w.world().activeBuildingId, w.world().activeUseCaseId]).toEqual(['bank', null])
    await w.run(() => w.world().selectUseCase('fin-hsm'))
    await w.run(() => w.world().setMode('quantum'))
    await w.run(() => {
      w.world().selectBuilding(null)
      w.world().selectUseCase(null)
    })
    expect(Object.fromEntries(query())).toEqual({ level: 'city', mode: 'quantum' })
    // Both steps are ahead, not behind.
    await w.forward()
    expect([w.world().activeBuildingId, w.world().activeUseCaseId]).toEqual(['bank', null])
    w.unmount()
  })

  it('rewrites the step for a mode and a filter', async () => {
    const w = await open('/world?level=city&building=bank')
    await w.run(() => w.world().setMode('quantum'))
    await w.run(() => w.world().setQuantumFocus('hndl'))
    expect(w.steps()).toBe(0)
    expect(Object.fromEntries(query())).toMatchObject({ mode: 'quantum', focus: 'hndl' })
    w.unmount()
  })

  it('adds a step for a phone tab and for a tour stop, so Back goes to the one before', async () => {
    const w = await open('/world?level=city')
    await w.run(() => w.world().setPhonePlace({ tab: 'tour', stop: 'bank' }))
    await w.run(() => w.world().setPhonePlace({ tab: 'tour', stop: 'hospital-pharmacy' }))
    expect(w.steps()).toBe(2)
    expect(query().get('stop')).toBe('hospital-pharmacy')
    w.unmount()
  })

  it('adds no step when a link already names the building', async () => {
    const w = await open('/world?building=bank')
    await w.run(() => w.world().selectBuilding('bank'))
    expect(w.steps()).toBe(0)
    w.unmount()
  })

  it('goes back when a panel closes, so Back does not open it again', async () => {
    const w = await open('/world?level=city')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectBuilding(null))
    expect(w.world().activeBuildingId).toBeNull()
    // The closed building is ahead, not behind.
    await w.forward()
    expect(w.world().activeBuildingId).toBe('bank')
    w.unmount()
  })

  it('keeps a mode chosen while the panel was open', async () => {
    const w = await open('/world?level=city')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().setMode('quantum'))
    await w.run(() => w.world().selectBuilding(null))
    expect(Object.fromEntries(query())).toEqual({ level: 'city', mode: 'quantum' })
    w.unmount()
  })

  it('closes a story and its building pressed one right after the other', async () => {
    const w = await open('/world?level=city')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectStory('bank-ai'))
    await act(async () => {
      w.world().selectStory(null)
      await Promise.resolve()
      w.world().selectBuilding(null)
    })
    await waitFor(() => expect(window.location.search).toBe('?level=city'))
    expect(w.world().activeBuildingId).toBeNull()
    w.unmount()
  })

  it('rewrites instead when the panel was opened by a link or over another building', async () => {
    const back = vi.spyOn(window.history, 'go')
    const w = await open('/world?level=city&building=bank')
    await w.run(() => w.world().selectBuilding(null))
    expect(window.location.search).toBe('?level=city')
    await w.run(() => w.world().selectBuilding('bank'))
    await w.run(() => w.world().selectBuilding('airport'))
    await w.run(() => w.world().selectBuilding(null))
    expect(back).not.toHaveBeenCalled()
    expect(w.world().activeBuildingId).toBeNull()
    await w.back()
    expect(w.world().activeBuildingId).toBe('bank')
    await w.back()
    expect(w.world().activeBuildingId).toBeNull()
    w.unmount()
  })

  it('adds a step when the level changes', async () => {
    const w = await open('/world?level=city&building=bank&tab=map')
    await w.run(() => w.world().go({ level: 'globe', sites: 'bank' }))
    expect(w.steps()).toBe(1)
    expect(w.world().level).toBe('globe')
    await w.back()
    expect(w.world().activeBuildingId).toBe('bank')
    expect(w.world().rawTab).toBe('map')
    w.unmount()
  })
})

describe('a link to a story', () => {
  it('opens its building, service and mode without adding a step', async () => {
    const w = await open('/world?story=power')
    expect(w.steps()).toBe(0)
    expect(w.world().activeStoryId).toBe('power')
    expect(w.world().activeBuildingId).toBe('power-plant-substation')
    expect(w.world().mode).toBe('quantum')
    w.unmount()
  })

  it('still reads the older form that names the story after the #', async () => {
    const w = await open('/world?level=city&building=bank&mode=ai#bank-ai')
    expect(w.world().activeStoryId).toBe('bank-ai')
    expect(query().get('story')).toBe('bank-ai')
    expect(window.location.hash).toBe('')
    await w.run(() => w.world().selectStory(null))
    expect(w.world().activeStoryId).toBeNull()
    w.unmount()
  })

  it('falls back to the building for a story that does not exist', async () => {
    const w = await open('/world?building=bank&story=no-such-story')
    expect([w.world().activeBuildingId, w.world().activeStoryId]).toEqual(['bank', null])
    expect(query().has('story')).toBe(false)
    w.unmount()
    const other = await open('/world?building=bank#%E0%A4%A')
    expect(other.world().activeStoryId).toBeNull()
    other.unmount()
  })

  it('does not open a building over the tour when a story opens there', async () => {
    const w = await open('/world?tab=tour&stop=3')
    await w.run(() => w.world().selectStory('power'))
    expect(w.world().activeStoryId).toBe('power')
    expect(w.world().activeBuildingId).toBeNull()
    w.unmount()
  })

  it('makes one step of each thing opened on the Globe, and closes past all of them', async () => {
    const none = { site: null, near: null, country: null }
    const w = await open('/world?level=globe')
    await w.run(() => w.world().showOnGlobe({ ...none, site: 'place-a' }, 'open'))
    await w.run(() => w.world().showOnGlobe({ ...none, near: '0127.0128' }, 'open'))
    await w.run(() => w.world().showOnGlobe({ ...none, country: 'Germany' }, 'open'))
    expect(w.steps()).toBe(3)
    expect([query().get('site'), query().get('near'), query().get('country')]).toEqual([
      null,
      null,
      'Germany',
    ])
    await w.back()
    expect(w.world().rawNear).toBe('0127.0128')
    await w.back()
    expect(w.world().rawSite).toBe('place-a')
    await w.forward()
    await w.forward()
    await w.run(() => w.world().showOnGlobe(none, 'close'))
    expect(window.location.search).toBe('?level=globe')
    await w.forward()
    expect(w.world().rawSite).toBe('place-a')
    w.unmount()
  })

  it('takes a name the Globe does not know out of the address without a step', async () => {
    const w = await open('/world?level=globe&site=no-such-place')
    const none = { site: null, near: null, country: null }
    await w.run(() => w.world().showOnGlobe(none, 'keep'))
    expect(w.steps()).toBe(0)
    expect(window.location.search).toBe('?level=globe')
    w.unmount()
  })

  it('is a valid link for every story', () => {
    for (const s of CITY_STORIES) {
      const href = worldStoryHref(s, storyBuilding(s, ALL_BUILDINGS))
      expect(validateDeepLink(href), href).toBeNull()
      expect(href).toContain('building=')
      expect(href).toContain(`story=${encodeURIComponent(s.id)}`)
    }
  })
})
