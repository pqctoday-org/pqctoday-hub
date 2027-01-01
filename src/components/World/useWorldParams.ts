// SPDX-License-Identifier: AGPL-3.0-only
// Shared World URL & deep-link parameter management (?level=, ?building=, ?room=, ?mode=, ?focus=,
// ?story=, ?sites=, ?country=, ?site=, ?near=, ?vendor=, ?layer=, ?usecase=, ?threat=, ?module=, ?tool=,
// ?product=, ?ref=, ?protocol=, ?mechanism=, ?industry=, ?step= for the step of an open story,
// ?light= for the City by day or in the evening,
// and on phones ?tab= and ?stop=).
// Used by both desktop WorldScene and phone MobileWorldView so every shared link and cross-page
// deep link resolves identically on all screen sizes. What adds a step to the browser's history and
// what only rewrites the address is decided in useWorldAddress.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
import { isCityLight, readCityLight, saveCityLight, type CityLight } from './cityLight'
import { storyBuilding, storyById } from './cityStories'
import { globeLayersOf } from './globeCrypto'
import { QUANTUM_FOCUS_OPTIONS, type BreakMode, type QuantumFocus } from './worldCrypto'
import { stepInAddress, type StoryStepAddress } from './storyStep'
import { useWorldAddress, type AddressStep } from './useWorldAddress'

export type WorldLevel = 'globe' | 'city'

/** What the Globe has open, as the address names it. At most one of them. */
export interface GlobeTarget {
  site: string | null
  near: string | null
  country: string | null
}

const LEVEL_IDS: readonly string[] = ['globe', 'city']
const isLevel = (v: string | null): v is WorldLevel => !!v && LEVEL_IDS.includes(v)

export const WORLD_BREAK_MODES: { id: BreakMode; label: string; shortLabel: string }[] = [
  { id: 'normal', label: 'Protected', shortLabel: 'Protected' },
  { id: 'quantum', label: 'Quantum breaks it', shortLabel: 'Quantum' },
  { id: 'ai', label: 'AI-assisted attack', shortLabel: 'AI-assisted' },
]

const isRoom = (id: string | null): id is string => !!id && Object.hasOwn(CITY_ROOMS, id)

/** The next address keeps the current Protected / Quantum / AI view and active Quantum sub-lens, and
 *  the City's time of day. */
export function keepWorldMode(prev: URLSearchParams, next: URLSearchParams): URLSearchParams {
  const light = prev.get('light')
  if (isCityLight(light)) next.set('light', light)
  const mode = prev.get('mode')
  if (mode === 'quantum' || mode === 'ai') {
    next.set('mode', mode)
    const focus = prev.get('focus')
    if (
      mode === 'quantum' &&
      focus &&
      QUANTUM_FOCUS_OPTIONS.some((f) => f.id === focus && f.id !== 'all')
    ) {
      next.set('focus', focus)
    }
  }
  return next
}

/** A phone keeps its tab and tour stop while places open and close over them. */
function keepPhonePlace(prev: URLSearchParams, next: URLSearchParams): URLSearchParams {
  for (const key of ['tab', 'stop']) {
    const value = prev.get(key)
    if (value) next.set(key, value)
  }
  return next
}

/** The story an older link names after the `#`, if it is one. */
function storyInHash(hash: string): string | null {
  try {
    return storyById(decodeURIComponent(hash.slice(1)))?.id ?? null
  } catch {
    return null
  }
}

export function useWorldParams() {
  const { params, rewrite, hash, openedHere } = useWorldAddress()
  const rawLevel = params.get('level')
  const level: WorldLevel = isLevel(rawLevel) ? rawLevel : 'city'
  const rawBuilding = params.get('building')
  const buildingId = ALL_BUILDINGS.some((b) => b.id === rawBuilding) ? rawBuilding : null
  const rawRoom = params.get('room')
  const [resolvedRoomId, setResolvedRoomId] = useState<string | null>(() =>
    isRoom(rawRoom) ? rawRoom : null
  )
  const roomHome = isRoom(rawRoom)
    ? ((rawBuilding
        ? ALL_BUILDINGS.find((b) => b.id === rawBuilding && b.rooms.includes(rawRoom))
        : undefined) ?? ALL_BUILDINGS.find((b) => b.rooms.includes(rawRoom)))
    : undefined

  const go = useCallback(
    (next: {
      level: WorldLevel
      building?: string | null
      usecase?: string | null
      sites?: string
      country?: string
      site?: string
      vendor?: string
      layer?: string
      /** The phone's tab: left as it is unless given; null is the first one. */
      tab?: string | null
    }) => {
      setResolvedRoomId(null)
      rewrite((prev) => {
        const p = keepPhonePlace(prev, new URLSearchParams({ level: next.level }))
        if (next.tab) p.set('tab', next.tab)
        else if (next.tab === null) p.delete('tab')
        if (next.building) p.set('building', next.building)
        if (next.usecase) p.set('usecase', next.usecase)
        if (next.sites) p.set('sites', next.sites)
        if (next.country) p.set('country', next.country)
        if (next.site) p.set('site', next.site)
        if (next.vendor) p.set('vendor', next.vendor)
        if (next.layer) p.set('layer', next.layer)
        return keepWorldMode(prev, p)
      }, 'open')
    },
    [rewrite]
  )

  /** Open a building, or close it. `step` is for a view that closes it but is a step of its own. */
  const selectBuilding = useCallback(
    (id: string | null, step: AddressStep = id ? 'open' : 'close') => {
      setResolvedRoomId(null)
      rewrite((prev) => {
        const p = keepPhonePlace(prev, new URLSearchParams({ level: 'city' }))
        if (id) p.set('building', id)
        return keepWorldMode(prev, p)
      }, step)
    },
    [rewrite]
  )

  /** The address as the page last drew it. */
  const drawn = useRef(params)
  useLayoutEffect(() => {
    drawn.current = params
  }, [params])

  /** Open a story over what is shown, or close it. */
  const selectStory = useCallback(
    (id: string | null) => {
      rewrite(
        (prev) => {
          const p = new URLSearchParams(prev)
          if (id) p.set('story', id)
          else p.delete('story')
          // The step belongs to its story. The City also reports a story it has only just followed from
          // the address: naming the story that is already there keeps the step a reader left.
          const here = [prev, drawn.current].find((at) => id !== null && at.get('story') === id)
          const step = here?.get('step')
          if (step) p.set('step', step)
          else p.delete('step')
          return p
        },
        id ? 'open' : 'close'
      )
    },
    [rewrite]
  )

  /** Another step of the open story: rewrites this step of the history, so Back still closes the story. */
  const setStep = useCallback(
    (storyId: string, index: number) => {
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        if (p.get('story') !== storyId) return p
        const step = stepInAddress(index)
        if (step) p.set('step', step)
        else p.delete('step')
        return p
      })
    },
    [rewrite]
  )

  /** What is open on the Globe: one place, the places of a numbered marker, a country, or nothing. */
  const showOnGlobe = useCallback(
    (target: GlobeTarget, step: AddressStep) => {
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        for (const key of ['site', 'near', 'country'] as const) {
          // eslint-disable-next-line security/detect-object-injection -- keys are the list above
          const value = target[key]
          if (value) p.set(key, value)
          else p.delete(key)
        }
        // The link to a company has done its work once its place is named, or the card is closed.
        p.delete('vendor')
        return p
      }, step)
    },
    [rewrite]
  )

  /** Another phone tab or tour stop: a step of its own, so Back returns to the one before. */
  const setPhonePlace = useCallback(
    (next: { tab?: string | null; stop?: string | null }) => {
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        if (next.tab) p.set('tab', next.tab)
        else if (next.tab === null) p.delete('tab')
        if (next.stop) p.set('stop', next.stop)
        else if (next.stop === null) p.delete('stop')
        return p
      }, 'open')
    },
    [rewrite]
  )

  /** A link to a tour stop that is one no more shows the place itself, and adds no step. */
  const leaveTourFor = useCallback(
    (buildingId: string) => {
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        p.delete('tab')
        p.delete('stop')
        if (!p.get('building')) p.set('building', buildingId)
        return p
      })
    },
    [rewrite]
  )

  /** Open a service of the open building, or go back to the list of its services. */
  const selectUseCase = useCallback(
    (useCaseId: string | null) => {
      rewrite(
        (prev) => {
          const p = new URLSearchParams(prev)
          p.delete('useCase')
          if (useCaseId) p.set('usecase', useCaseId)
          else p.delete('usecase')
          return p
        },
        useCaseId ? 'open' : 'close'
      )
    },
    [rewrite]
  )

  useEffect(() => {
    if (!rawRoom) return
    if (isRoom(rawRoom)) setResolvedRoomId(rawRoom)
    rewrite((prev) => {
      const p = new URLSearchParams({ level: 'city' })
      if (roomHome) p.set('building', roomHome.id)
      if (rawRoom.startsWith('persona-')) {
        p.set('role', rawRoom.slice('persona-'.length))
      }
      return keepWorldMode(prev, p)
    })
  }, [rawRoom, roomHome, rewrite])

  // A story link opens the building the story happens in, in the story's own mode. Older links name the
  // story after the `#`. A name no story has is dropped.
  const rawStory = params.get('story')
  const hashStory = rawStory === null && hash ? storyInHash(hash) : null
  const story = storyById(rawStory ?? hashStory ?? '')
  const storyId = story?.id ?? null
  const needsStoryResolve =
    !!story && (hashStory !== null || level !== 'city' || (!buildingId && !openedHere))
  const unknownStory = rawStory !== null && !story

  useEffect(() => {
    if (unknownStory)
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        p.delete('story')
        p.delete('step')
        return p
      })
  }, [unknownStory, rewrite])

  useEffect(() => {
    const linked = needsStoryResolve && storyId ? storyById(storyId) : undefined
    if (!linked) return
    rewrite((prev) => {
      const p = new URLSearchParams({ level: 'city' })
      const home = buildingId ?? storyBuilding(linked, ALL_BUILDINGS)
      if (home) p.set('building', home)
      if (linked.useCaseId) p.set('usecase', linked.useCaseId)
      if (!prev.get('mode') && linked.kind !== 'other') p.set('mode', linked.kind)
      p.set('story', linked.id)
      const step = prev.get('step')
      if (step) p.set('step', step)
      return keepWorldMode(prev, p)
    })
  }, [needsStoryResolve, storyId, buildingId, rewrite])

  // Resolve links from other Hub pages (?usecase=, ?useCase=, ?threat=, ?module=, ?tool=, ?product=,
  // ?ref=, ?protocol=, ?mechanism=, ?industry=) to the City building that holds or cites that resource.
  const rawUseCase = params.get('usecase') ?? params.get('useCase')
  const rawThreat = params.get('threat')
  const rawModule = params.get('module')
  const rawTool = params.get('tool')
  const rawProduct = params.get('product')
  const rawRef = params.get('ref')
  const rawProtocol = params.get('protocol')
  const rawMechanism = params.get('mechanism')
  const rawIndustry = params.get('industry')
  const needsUseCaseResolve =
    !!rawUseCase &&
    (!buildingId ||
      !ALL_BUILDINGS.some((b) => b.id === buildingId && b.useCaseIds.includes(rawUseCase)))
  const needsThreatResolve = !!rawThreat && !buildingId
  const needsResourceResolve = !!(
    rawModule ||
    rawTool ||
    rawProduct ||
    rawRef ||
    rawProtocol ||
    rawMechanism ||
    rawIndustry
  )

  useEffect(() => {
    if (!needsUseCaseResolve && !needsThreatResolve && !needsResourceResolve) return
    let live = true
    void Promise.all([import('./worldLinks'), import('@/data/threatsData')]).then(
      ([links, { threatsData }]) => {
        if (!live) return
        const useCases = loadIndustryLandscape().useCases
        let id: string | undefined
        let uc: string | undefined
        let targetMode: BreakMode | undefined
        if (needsUseCaseResolve && rawUseCase) {
          id = links.buildingForUseCase(rawUseCase)
          uc = id ? rawUseCase : undefined
        } else if (needsThreatResolve && rawThreat) {
          const t = threatsData.find((x) => x.threatId === rawThreat)
          id = t ? links.buildingForThreat(t, useCases) : undefined
          targetMode = 'quantum'
        } else {
          const resolved = rawModule
            ? links.targetForLearnModule(rawModule, useCases)
            : rawTool
              ? links.targetForTool(rawTool, useCases)
              : rawProduct
                ? links.targetForProduct(rawProduct, useCases)
                : rawRef
                  ? links.targetForLibraryRef(rawRef, useCases)
                  : rawProtocol
                    ? links.targetForProtocol(rawProtocol, useCases)
                    : rawMechanism
                      ? links.targetForMechanism(rawMechanism, useCases)
                      : rawIndustry
                        ? links.targetForIndustry(rawIndustry, useCases)
                        : undefined
          id = resolved?.buildingId
          uc = resolved?.useCaseId
          targetMode = resolved?.mode
        }
        rewrite((prev) => {
          const p = new URLSearchParams({ level: 'city' })
          if (id) p.set('building', id)
          if (uc) p.set('usecase', uc)
          if (needsThreatResolve && rawThreat && id) p.set('threat', rawThreat)
          const prevMode = prev.get('mode')
          if (prevMode === 'quantum' || prevMode === 'ai') {
            return keepWorldMode(prev, p)
          }
          if (targetMode && targetMode !== 'normal') {
            p.set('mode', targetMode)
            return p
          }
          return keepWorldMode(prev, p)
        })
      }
    )
    return () => {
      live = false
    }
  }, [
    needsUseCaseResolve,
    needsThreatResolve,
    needsResourceResolve,
    rawUseCase,
    rawThreat,
    rawModule,
    rawTool,
    rawProduct,
    rawRef,
    rawProtocol,
    rawMechanism,
    rawIndustry,
    rewrite,
  ])

  const rawMode = params.get('mode')
  const mode: BreakMode = WORLD_BREAK_MODES.some((m) => m.id === rawMode)
    ? (rawMode as BreakMode)
    : rawThreat
      ? 'quantum'
      : 'normal'

  const rawFocus = params.get('focus')
  const quantumFocus: QuantumFocus =
    mode === 'quantum' && QUANTUM_FOCUS_OPTIONS.some((f) => f.id === rawFocus)
      ? (rawFocus as QuantumFocus)
      : 'all'

  const setQuantumFocus = useCallback(
    (next: QuantumFocus) => {
      if (next === quantumFocus) return
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        if (next === 'all') p.delete('focus')
        else p.set('focus', next)
        return p
      })
    },
    [quantumFocus, rewrite]
  )

  const setMode = useCallback(
    (next: BreakMode) => {
      if (next === mode) return
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        if (next === 'normal') p.delete('mode')
        else p.set('mode', next)
        if (next !== 'quantum') p.delete('focus')
        return p
      })
    },
    [mode, rewrite]
  )

  // The address wins, so a link shows what its sender saw; otherwise what was chosen for this visit.
  const [chosenLight, setChosenLight] = useState(readCityLight)
  const rawLight = params.get('light')
  const light: CityLight = isCityLight(rawLight) ? rawLight : chosenLight
  const setLight = useCallback(
    (next: CityLight) => {
      saveCityLight(next)
      setChosenLight(next)
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        if (next === 'day') p.delete('light')
        else p.set('light', next)
        return p
      })
    },
    [rewrite]
  )

  const rawSites = params.get('sites')
  const sitesOf = rawSites && globeLayersOf(rawSites).length ? rawSites : null
  const rawCountry = params.get('country')
  const rawSite = params.get('site')
  // The places of an opened numbered marker, by their site numbers: "0127.0128".
  const rawNear = params.get('near')
  const rawVendor = params.get('vendor')
  const rawLayer = params.get('layer')
  const activeBuildingId = rawRoom ? (roomHome?.id ?? null) : buildingId
  const activeUseCaseId =
    rawUseCase &&
    activeBuildingId &&
    ALL_BUILDINGS.some((b) => b.id === activeBuildingId && b.useCaseIds.includes(rawUseCase))
      ? rawUseCase
      : null
  const highlightThreatId = rawThreat && activeBuildingId ? rawThreat : null

  const rawStep = params.get('step')
  const storyStep = useMemo<StoryStepAddress>(
    () => ({ storyId, raw: rawStep, setStep }),
    [storyId, rawStep, setStep]
  )

  return {
    params,
    rewrite,
    level,
    mode,
    setMode,
    quantumFocus,
    setQuantumFocus,
    light,
    setLight,
    buildingId,
    activeBuildingId,
    activeUseCaseId,
    activeRoomId: resolvedRoomId,
    highlightThreatId,
    /** The open story; null until its link has been resolved to a building. */
    activeStoryId: needsStoryResolve ? null : storyId,
    /** The step of the open story, for StoryStepContext. */
    storyStep,
    rawTab: params.get('tab'),
    rawStop: params.get('stop'),
    rawRoom,
    roomHome,
    sitesOf,
    rawCountry,
    rawSite,
    rawNear,
    rawVendor,
    rawLayer,
    go,
    selectBuilding,
    selectUseCase,
    selectStory,
    showOnGlobe,
    setPhonePlace,
    leaveTourFor,
  }
}
