// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Data-driven PQC City & World Infrastructure Globe reader.
 *
 * Answers questions about PQC City's stories, buildings and control rooms
 * (`src/components/World/*`) and the World Globe's infrastructure layers, routes
 * and sites (`src/data/worldSourcesData.ts`), returning grounded summaries and
 * deep-links (`/world?level=city&...`, `/world?level=globe&...`) without materializing
 * World places as site-wide `knowledge-core.json` records (World places stay on their
 * page only).
 */
import type { CityBuilding } from '@/components/World/cityBuildings'
import type { CityRoom } from '@/components/World/cityRooms'
import type { CityStory, StoryKind } from '@/components/World/cityStories'
import type { WorldLayer, WorldRoute, WorldSite } from '@/data/worldSourcesData'
import { ROUTE_ID_RE, SITE_ID_RE, WORLD_OR_CITY_CUE_RE } from './worldGate'

/**
 * The World and City records this reader answers from. They are not part of the Assistant worker's own file: the page
 * loads them (`worldCityData.ts`) only when a question needs them and hands them to the worker as plain data.
 */
export interface WorldCityData {
  buildings: CityBuilding[]
  rooms: Record<string, CityRoom>
  stories: CityStory[]
  storyKindLabel: Record<StoryKind, string>
  layers: WorldLayer[]
  routes: WorldRoute[]
  sites: WorldSite[]
  /** Vendor id to display name, for the sites a vendor runs. */
  vendorNames: Array<[string, string]>
  /** Evidence state of each site and route id ('verified', 'place confirmed' or 'unverified'). */
  evidence: Record<string, string>
}

interface Derived {
  data: WorldCityData
  vendorNameById: Map<string, string>
  layerById: Map<string, WorldLayer>
  roomToBuilding: Map<string, CityBuilding>
}
const derivedCache = new WeakMap<WorldCityData, Derived>()
function derive(data: WorldCityData): Derived {
  let d = derivedCache.get(data)
  if (!d) {
    const roomToBuilding = new Map<string, CityBuilding>()
    for (const b of data.buildings) for (const r of b.rooms) if (!roomToBuilding.has(r)) roomToBuilding.set(r, b)
    d = {
      data,
      vendorNameById: new Map(data.vendorNames),
      layerById: new Map(data.layers.map((l) => [l.layerId, l])),
      roomToBuilding,
    }
    derivedCache.set(data, d)
  }
  return d
}

/** The building a story belongs to (same rule as the City tour, kept here so
 *  the Assistant worker does not pull in the City tour's threat data). */
function storyBuilding(s: CityStory, buildings: CityBuilding[]): string | undefined {
  if (s.buildingId) return s.buildingId
  return buildings.find((b) => s.useCaseId && b.useCaseIds.includes(s.useCaseId))?.id
}

export interface WorldCityHit {
  /** Backing knowledge-core tag to cite (`THR:*`, `LIB:*`, `IL:*`, `VND-*`, or `PAGE:world`). */
  id: string
  field: string
  value: string
  /** Exact `/world?...` deep-link validated by `deepLinkGrammar.ts`. */
  deepLink: string
  rowTitle: string
  rowExtract: string
}

const STOP = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'city', 'do', 'does', 'for', 'from',
  'globe', 'how', 'in', 'into', 'is', 'it', 'layer', 'layers', 'map', 'of', 'on', 'open', 'or',
  'pqc', 'room', 'show', 'site', 'sites', 'stories', 'story', 'tell', 'the', 'there', 'to',
  'view', 'what', 'where', 'which', 'who', 'world', '3d', 'building', 'buildings', 'me', 'about',
])

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []).filter((t) => !STOP.has(t))
}

function ensurePeriod(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}

function formatSiteHit(d: Derived, site: WorldSite, coreIds: ReadonlySet<string>): WorldCityHit {
  const layerLabel = d.layerById.get(site.layer)?.label ?? site.layer
  const operator =
    (site.vendorId ? d.vendorNameById.get(site.vendorId) : '') || site.operator || 'Listed operator'
  const ev = (d.data.evidence[site.siteId] ?? 'unverified')
  const scopeNote = site.illustrative
    ? 'Illustrative marker on the World Globe.'
    : `Evidence status: ${ev}.`
  const claim = site.claim ? ` ${ensurePeriod(site.claim)}` : ''
  const value = `${operator} — ${site.place}${site.country ? ` (${site.country})` : ''} [${site.siteId}, layer: ${layerLabel}].${claim} ${scopeNote}`
  const backingId =
    site.vendorId && coreIds.has(site.vendorId)
      ? site.vendorId
      : coreIds.has('PAGE:world')
        ? 'PAGE:world'
        : ''
  return {
    id: backingId || 'PAGE:world',
    field: 'world_site',
    value,
    deepLink: `/world?level=globe&site=${encodeURIComponent(site.siteId)}`,
    rowTitle: `World Globe — ${operator} (${site.place})`,
    rowExtract: value,
  }
}

function formatRouteHit(d: Derived, route: WorldRoute): WorldCityHit {
  const layerLabel = d.layerById.get(route.layer)?.label ?? route.layer
  const ev = (d.data.evidence[route.routeId] ?? 'unverified')
  const scopeNote = route.illustrative
    ? 'Illustrative schematic corridor on the World Globe.'
    : `Evidence status: ${ev}.`
  const claim = route.claim ? ` ${ensurePeriod(route.claim)}` : ''
  const value = `${route.name} [${route.routeId}, layer: ${layerLabel}].${claim} ${scopeNote}`
  return {
    id: 'PAGE:world',
    field: 'world_route',
    value,
    deepLink: `/world?level=globe&layer=${encodeURIComponent(route.layer)}`,
    rowTitle: `World Globe — ${route.name}`,
    rowExtract: value,
  }
}

function formatLayerHit(d: Derived, layer: WorldLayer): WorldCityHit {
  const siteCount = d.data.sites.filter((s) => s.layer === layer.layerId).length
  const routeCount = d.data.routes.filter((r) => r.layer === layer.layerId).length
  const counts = [
    siteCount ? `${siteCount} tracked site${siteCount === 1 ? '' : 's'}` : '',
    routeCount ? `${routeCount} corridor${routeCount === 1 ? '' : 's'}` : '',
  ]
    .filter(Boolean)
    .join(' and ')
  const value = `World Globe layer "${layer.label}" (${layer.category} category)${counts ? ` displays ${counts}` : ''} on the interactive Infrastructure Globe.`
  return {
    id: 'PAGE:world',
    field: 'world_layer',
    value,
    deepLink: `/world?level=globe&layer=${encodeURIComponent(layer.layerId)}`,
    rowTitle: `World Globe — ${layer.label}`,
    rowExtract: value,
  }
}

function formatStoryHit(d: Derived, story: CityStory, coreIds: ReadonlySet<string>): WorldCityHit {
  const bldgId = storyBuilding(story, d.data.buildings)
  const bldg = d.data.buildings.find((b) => b.id === bldgId)
  const kindLabel = d.data.storyKindLabel[story.kind]
  const fixStep = story.steps.find((s) => s.phase === 'fix')
  const breachStep = story.steps.find((s) => s.phase === 'breach')
  const params = new URLSearchParams({ level: 'city' })
  if (bldgId) params.set('building', bldgId)
  if (story.useCaseId) params.set('usecase', story.useCaseId)
  if (story.kind === 'quantum' || story.kind === 'ai') params.set('mode', story.kind)
  const deepLink = `/world?${params.toString()}#${encodeURIComponent(story.id)}`

  const parts = [
    `PQC City illustrative story "${story.title}"${bldg ? ` (${bldg.name})` : ''} — ${kindLabel}.`,
  ]
  if (story.cause) parts.push(ensurePeriod(story.cause))
  else if (breachStep?.text) parts.push(ensurePeriod(breachStep.text))
  if (fixStep?.text) parts.push(`Mitigation: ${ensurePeriod(fixStep.text)}`)

  let backingId = 'PAGE:world'
  if (story.recordId) {
    const candidates = [story.recordId, `THR:${story.recordId}`, `LIB:${story.recordId}`]
    const hit = candidates.find((c) => coreIds.has(c))
    if (hit) backingId = hit
  } else if (story.useCaseId && coreIds.has(`IL:${story.useCaseId}`)) {
    backingId = `IL:${story.useCaseId}`
  }

  const value = parts.join(' ')
  return {
    id: backingId,
    field: 'city_story',
    value,
    deepLink,
    rowTitle: `PQC City — ${story.title}${bldg ? ` (${bldg.name})` : ''}`,
    rowExtract: value,
  }
}

function formatRoomHit(d: Derived, roomId: string, room: CityRoom): WorldCityHit {
  const bldg = d.roomToBuilding.get(roomId)
  const params = new URLSearchParams({ level: 'city' })
  if (bldg) params.set('building', bldg.id)
  params.set('room', roomId)
  const deepLink = `/world?${params.toString()}`

  const parts = [
    `PQC City room "${room.title}"${bldg ? ` (inside ${bldg.name})` : ''} — illustrative scenario.`,
  ]
  if (room.duties?.length) {
    parts.push(`Role responsibilities: ${room.duties.slice(0, 3).join('; ')}.`)
  } else {
    if (room.quantum?.impact) parts.push(`Quantum break: ${ensurePeriod(room.quantum.impact)}`)
    if (room.ai?.impact) parts.push(`AI-assisted risk: ${ensurePeriod(room.ai.impact)}`)
  }
  const value = parts.join(' ')
  return {
    id: 'PAGE:world',
    field: 'city_room',
    value,
    deepLink,
    rowTitle: `PQC City — ${room.title}`,
    rowExtract: value,
  }
}

function formatBuildingHit(d: Derived, b: CityBuilding): WorldCityHit {
  const stories = d.data.stories.filter((s) => storyBuilding(s, d.data.buildings) === b.id)
  const rooms = b.rooms.map((rid) => d.data.rooms[rid]?.title).filter(Boolean)
  const parts = [
    `PQC City "${b.name}" building holds ${b.useCaseIds.length} Industry Landscape use case${b.useCaseIds.length === 1 ? '' : 's'}`,
  ]
  if (rooms.length) parts[0] += ` and opens ${rooms.join(', ')}`
  parts[0] += '.'
  if (stories.length) {
    parts.push(
      `Illustrative stories: ${stories
        .slice(0, 4)
        .map((s) => s.title)
        .join('; ')}.`
    )
  }
  const value = parts.join(' ')
  return {
    id: 'PAGE:world',
    field: 'city_building',
    value,
    deepLink: `/world?level=city&building=${encodeURIComponent(b.id)}`,
    rowTitle: `PQC City — ${b.name}`,
    rowExtract: value,
  }
}

export function queryWorldAndCity(
  question: string,
  coreIds: ReadonlySet<string>,
  data: WorldCityData
): WorldCityHit | null {
  const d = derive(data)
  const q = String(question ?? '').trim()
  if (!q) return null

  // 1. Exact World Site ID (`WS-0001`) or Route ID (`WR-001`) works even without "World"/"Globe" cue words
  const siteMatch = SITE_ID_RE.exec(q)
  if (siteMatch) {
    const idUp = siteMatch[1].toUpperCase()
    const site = d.data.sites.find((s) => s.siteId.toUpperCase() === idUp)
    if (site) return formatSiteHit(d, site, coreIds)
  }
  const routeMatch = ROUTE_ID_RE.exec(q)
  if (routeMatch) {
    const idUp = routeMatch[1].toUpperCase()
    const route = d.data.routes.find((r) => r.routeId.toUpperCase() === idUp)
    if (route) return formatRouteHit(d, route)
  }

  const qLow = q.toLowerCase()

  // 2. Exact City story title, room title, or World site legacyId match
  for (const story of d.data.stories) {
    const stLow = story.title.toLowerCase()
    if (stLow.length >= 12 && qLow.includes(stLow)) {
      return formatStoryHit(d, story, coreIds)
    }
  }
  for (const [roomId, room] of Object.entries(d.data.rooms)) {
    const rtLow = room.title.toLowerCase()
    if ((rtLow.length >= 14 && qLow.includes(rtLow)) || qLow.includes(roomId.toLowerCase())) {
      return formatRoomHit(d, roomId, room)
    }
  }
  for (const site of d.data.sites) {
    if (site.legacyId && site.legacyId.length >= 10 && qLow.includes(site.legacyId.toLowerCase())) {
      return formatSiteHit(d, site, coreIds)
    }
  }

  // 3. Cue-gated semantic scoring across stories, buildings, rooms, layers, routes, and sites
  if (!WORLD_OR_CITY_CUE_RE.test(q)) return null

  const qToks = tokenize(q)
  if (!qToks.length) return null

  const wantsGlobe = /\b(?:globe|layer|site|cable|ixp|datacenter|data\s+center|country|region|route)\b/i.test(q)
  const wantsCity = /\b(?:city|building|room|story|stories|tour|tower)\b/i.test(q)

  let bestScore = 0
  let bestHit: WorldCityHit | null = null

  const consider = (score: number, make: () => WorldCityHit) => {
    if (score > bestScore) {
      bestScore = score
      bestHit = make()
    }
  }

  if (!wantsGlobe || wantsCity) {
    for (const story of d.data.stories) {
      const bldgId = storyBuilding(story, d.data.buildings)
      const bldgName = d.data.buildings.find((b) => b.id === bldgId)?.name ?? ''
      const hay = [
        story.id.replace(/_/g, ' '),
        story.title,
        story.cause ?? '',
        bldgName,
        story.useCaseId ?? '',
        ...story.steps.map((s) => `${s.title} ${s.text}`),
      ]
        .join(' ')
        .toLowerCase()
      let s = 0
      if (qLow.includes(story.id.replace(/_/g, ' ').toLowerCase())) s += 5
      for (const t of qToks) {
        if (story.title.toLowerCase().includes(t)) s += 3
        else if (hay.includes(t)) s += 1.5
      }
      if (/\bstor(?:y|ies)\b/i.test(q)) s += 1.5
      if (s >= 3) consider(s, () => formatStoryHit(d, story, coreIds))
    }

    for (const [roomId, room] of Object.entries(d.data.rooms)) {
      const bldg = d.roomToBuilding.get(roomId)
      const hay = [
        roomId.replace(/-/g, ' '),
        room.title,
        bldg?.name ?? '',
        room.quantum?.impact ?? '',
        room.ai?.impact ?? '',
        ...(room.duties ?? []),
      ]
        .join(' ')
        .toLowerCase()
      let s = 0
      for (const t of qToks) {
        if (room.title.toLowerCase().includes(t)) s += 3
        else if (hay.includes(t)) s += 1.2
      }
      if (/\broom\b/i.test(q)) s += 2
      if (s >= 3) consider(s, () => formatRoomHit(d, roomId, room))
    }

    for (const b of d.data.buildings) {
      const hay = `${b.id.replace(/-/g, ' ')} ${b.name} ${b.useCaseIds.join(' ')}`.toLowerCase()
      let s = 0
      if (qLow.includes(b.name.toLowerCase())) s += 6
      for (const t of qToks) {
        if (b.name.toLowerCase().includes(t)) s += 3
        else if (hay.includes(t)) s += 1.2
      }
      if (/\bbuilding\b/i.test(q)) s += 1.5
      if (s >= 3) consider(s, () => formatBuildingHit(d, b))
    }
  }

  if (!wantsCity || wantsGlobe) {
    for (const layer of d.data.layers) {
      const hay = `${layer.layerId.replace(/-/g, ' ')} ${layer.label} ${layer.category}`.toLowerCase()
      let s = 0
      if (qLow.includes(layer.label.toLowerCase())) s += 6
      for (const t of qToks) {
        if (layer.label.toLowerCase().includes(t)) s += 3
        else if (hay.includes(t)) s += 1.5
      }
      if (s >= 3) consider(s, () => formatLayerHit(d, layer))
    }

    for (const route of d.data.routes) {
      const hay = `${route.legacyId.replace(/-/g, ' ')} ${route.name} ${route.claim}`.toLowerCase()
      let s = 0
      if (qLow.includes(route.name.toLowerCase())) s += 6
      for (const t of qToks) {
        if (route.name.toLowerCase().includes(t)) s += 2.5
        else if (hay.includes(t)) s += 1.2
      }
      if (s >= 4) consider(s, () => formatRouteHit(d, route))
    }

    for (const site of d.data.sites) {
      const op =
        (site.vendorId ? d.vendorNameById.get(site.vendorId) : '') || site.operator || ''
      const hay = `${op} ${site.place} ${site.country} ${site.layer} ${site.claim}`.toLowerCase()
      let s = 0
      for (const t of qToks) {
        if (op.toLowerCase().includes(t) || site.place.toLowerCase().includes(t)) s += 2.5
        else if (hay.includes(t)) s += 1.0
      }
      if (s >= 4.5) consider(s, () => formatSiteHit(d, site, coreIds))
    }
  }

  return bestHit
}
