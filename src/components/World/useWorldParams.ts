// SPDX-License-Identifier: AGPL-3.0-only
// Shared World URL & deep-link parameter management (?level=, ?building=, ?room=, ?mode=, ?focus=,
// ?sites=, ?country=, ?site=, ?vendor=, ?layer=, ?usecase=, ?threat=, ?module=, ?tool=, ?product=,
// ?ref=, ?protocol=, ?mechanism=, ?industry=).
// Used by both desktop WorldScene and phone MobileWorldView so every shared link and cross-page
// deep link resolves identically on all screen sizes.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import { CITY_ROOMS } from './cityRooms'
import { globeLayersOf } from './globeCrypto'
import { QUANTUM_FOCUS_OPTIONS, type BreakMode, type QuantumFocus } from './worldCrypto'

export type WorldLevel = 'globe' | 'city'

const LEVEL_IDS: readonly string[] = ['globe', 'city']
const isLevel = (v: string | null): v is WorldLevel => !!v && LEVEL_IDS.includes(v)

export const WORLD_BREAK_MODES: { id: BreakMode; label: string; shortLabel: string }[] = [
  { id: 'normal', label: 'Protected', shortLabel: 'Protected' },
  { id: 'quantum', label: 'Quantum breaks it', shortLabel: 'Quantum' },
  { id: 'ai', label: 'AI-assisted attack', shortLabel: 'AI-assisted' },
]

const isRoom = (id: string | null): id is string => !!id && Object.hasOwn(CITY_ROOMS, id)

/** The next address keeps the current Protected / Quantum / AI view and active Quantum sub-lens. */
export function keepWorldMode(prev: URLSearchParams, next: URLSearchParams): URLSearchParams {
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

export function useWorldParams() {
  const [params, setParams] = useSearchParams()
  // The open place and its service can change in the same moment. The router hands both changes the
  // address from before the first one, so each starts from the last address written here instead.
  const written = useRef(params)
  written.current = params
  const rewrite = useCallback(
    (change: (prev: URLSearchParams) => URLSearchParams) => {
      written.current = change(written.current)
      setParams(written.current, { replace: true })
    },
    [setParams]
  )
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
    }) => {
      setResolvedRoomId(null)
      setParams((prev) => {
        const p = new URLSearchParams()
        p.set('level', next.level)
        if (next.building) p.set('building', next.building)
        if (next.usecase) p.set('usecase', next.usecase)
        if (next.sites) p.set('sites', next.sites)
        if (next.country) p.set('country', next.country)
        if (next.site) p.set('site', next.site)
        if (next.vendor) p.set('vendor', next.vendor)
        if (next.layer) p.set('layer', next.layer)
        return keepWorldMode(prev, p)
      })
    },
    [setParams]
  )

  const selectBuilding = useCallback(
    (id: string | null) => {
      setResolvedRoomId(null)
      rewrite((prev) => {
        const p = new URLSearchParams({ level: 'city' })
        if (id) p.set('building', id)
        return keepWorldMode(prev, p)
      })
    },
    [rewrite]
  )

  const selectUseCase = useCallback(
    (useCaseId: string | null) => {
      rewrite((prev) => {
        const p = new URLSearchParams(prev)
        p.delete('useCase')
        if (useCaseId) p.set('usecase', useCaseId)
        else p.delete('usecase')
        return p
      })
    },
    [rewrite]
  )

  useEffect(() => {
    if (!rawRoom) return
    if (isRoom(rawRoom)) setResolvedRoomId(rawRoom)
    setParams(
      (prev) => {
        const p = new URLSearchParams({ level: 'city' })
        if (roomHome) p.set('building', roomHome.id)
        if (rawRoom.startsWith('persona-')) {
          p.set('role', rawRoom.slice('persona-'.length))
        }
        return keepWorldMode(prev, p)
      },
      { replace: true }
    )
  }, [rawRoom, roomHome, setParams])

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
        setParams(
          (prev) => {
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
          },
          { replace: true }
        )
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
    setParams,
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
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          if (next === 'all') p.delete('focus')
          else p.set('focus', next)
          return p
        },
        { replace: true }
      )
    },
    [quantumFocus, setParams]
  )

  const setMode = useCallback(
    (next: BreakMode) => {
      if (next === mode) return
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev)
          if (next === 'normal') p.delete('mode')
          else p.set('mode', next)
          if (next !== 'quantum') p.delete('focus')
          return p
        },
        { replace: true }
      )
    },
    [mode, setParams]
  )

  const rawSites = params.get('sites')
  const sitesOf = rawSites && globeLayersOf(rawSites).length ? rawSites : null
  const rawCountry = params.get('country')
  const rawSite = params.get('site')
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

  return {
    params,
    setParams,
    level,
    mode,
    setMode,
    quantumFocus,
    setQuantumFocus,
    buildingId,
    activeBuildingId,
    activeUseCaseId,
    activeRoomId: resolvedRoomId,
    highlightThreatId,
    rawRoom,
    roomHome,
    sitesOf,
    rawCountry,
    rawSite,
    rawVendor,
    rawLayer,
    go,
    selectBuilding,
    selectUseCase,
  }
}
