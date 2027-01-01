// SPDX-License-Identifier: AGPL-3.0-only
// Unified World search index across Buildings, Services (use cases), Stories, Protocols, and Algorithms.
// Pure functions derived directly from ALL_BUILDINGS, IndustryUseCase records, CITY_STORIES, and PROTOCOL_MATRIX.
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { PROTOCOL_MATRIX } from '@/data/pqcProtocolMatrix'
import { matchesAllWords } from '@/utils/searchMatch'
import type { CityBuilding } from './cityBuildings'
import { serviceName } from './cityServiceWords'
import { CITY_STORIES, storyBuilding } from './cityStories'
import { algorithmInWords } from './cityWords'

export type WorldSearchKind = 'building' | 'service' | 'protocol' | 'algorithm' | 'story'

export interface WorldSearchEntry {
  id: string
  kind: WorldSearchKind
  label: string
  /** Other names it is found by, not shown: a service's name in its published record, or what a
   *  story is about. */
  alsoFoundBy?: string
  /** The text of a story, searched last: a word in passing is not what the story is about. */
  mentions?: string
  detail: string
  buildingIds: string[]
  /** Present when kind === 'building', 'service' or 'story'. */
  targetBuildingId?: string
  /** Present when kind === 'service', and for a story that shows a service. */
  targetUseCaseId?: string
  /** Present when kind === 'story'. */
  targetStoryId?: string
}

/** Words people search for that a story shows without saying them. */
const STORY_WORDS: Readonly<Record<string, string>> = {
  'passport-ai': 'deepfake morphing',
  'notary-ai': 'deepfake',
  'bank-ai': 'deepfake',
  'telecom-ai': 'deepfake',
  dnssec: 'DNS website',
  secure_boot_ot: 'secure boot',
}

/** "time stamp" is also found as "timestamp". */
const withJoinedWords = (text: string): string =>
  /time stamp/i.test(text) ? `${text} ${text.replace(/time stamp/gi, 'timestamp')}` : text

const PROTOCOL_NAMES = new Map(PROTOCOL_MATRIX.map((p) => [p.id, p.name]))

/** Build a deduplicated, sorted search index for the City. */
export function buildWorldSearchIndex(
  buildings: readonly CityBuilding[],
  casesOf: (b: CityBuilding) => IndustryUseCase[]
): WorldSearchEntry[] {
  const entries: WorldSearchEntry[] = []
  const byProtocol = new Map<string, Set<string>>()
  const services = new Map<string, IndustryUseCase>()
  const byAlgorithm = new Map<string, Set<string>>()

  for (const b of buildings) {
    const cases = casesOf(b)
    entries.push({
      id: `building:${b.id}`,
      kind: 'building',
      label: b.name,
      detail: cases.length ? `${cases.length} services` : 'the team and its roles',
      buildingIds: [b.id],
      targetBuildingId: b.id,
    })

    for (const u of cases) {
      services.set(u.useCaseId, u)
      entries.push({
        id: `service:${u.useCaseId}`,
        kind: 'service',
        label: serviceName(u),
        alsoFoundBy: u.useCaseLabel,
        detail: b.name,
        buildingIds: [b.id],
        targetBuildingId: b.id,
        targetUseCaseId: u.useCaseId,
      })

      for (const proto of [...u.protocolsCurrent, ...u.protocolsTarget]) {
        if (!proto) continue
        const set = byProtocol.get(proto) ?? new Set<string>()
        set.add(b.id)
        byProtocol.set(proto, set)
      }

      for (const mech of [...u.classicalMechanisms, ...u.pqcMechanisms]) {
        if (!mech) continue
        const set = byAlgorithm.get(mech) ?? new Set<string>()
        set.add(b.id)
        byAlgorithm.set(mech, set)
      }
    }
  }

  for (const s of CITY_STORIES) {
    const home = buildings.find((b) => b.id === storyBuilding(s, buildings))
    if (!home) continue
    const service = services.get(s.useCaseId ?? '')
    entries.push({
      id: `story:${s.id}`,
      kind: 'story',
      label: s.title,
      alsoFoundBy: withJoinedWords(
        [
          s.cause,
          service && `${serviceName(service)} ${service.useCaseLabel}`,
          Object.hasOwn(STORY_WORDS, s.id) ? STORY_WORDS[s.id] : undefined,
        ]
          .filter(Boolean)
          .join(' ')
      ),
      mentions: withJoinedWords(s.steps.map((step) => `${step.title} ${step.text}`).join(' ')),
      detail: home.name,
      buildingIds: [home.id],
      targetBuildingId: home.id,
      targetUseCaseId: s.useCaseId,
      targetStoryId: s.id,
    })
  }

  for (const [protoId, bIds] of [...byProtocol.entries()].sort((a, b) =>
    a[0].localeCompare(b[0])
  )) {
    const label = PROTOCOL_NAMES.get(protoId) ?? 'Another protocol'
    entries.push({
      id: `protocol:${protoId}`,
      kind: 'protocol',
      label,
      detail: `${bIds.size} ${bIds.size === 1 ? 'building' : 'buildings'}`,
      buildingIds: [...bIds],
    })
  }

  for (const [algo, bIds] of [...byAlgorithm.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    entries.push({
      id: `algorithm:${algo}`,
      kind: 'algorithm',
      label: algorithmInWords(algo),
      detail: `${bIds.size} ${bIds.size === 1 ? 'building' : 'buildings'}`,
      buildingIds: [...bIds],
    })
  }

  return entries
}

/** Multi-word case-insensitive match returning buildings, the stories about it, protocols, algorithms,
 *  services, then the stories that only mention it. */
export function filterWorldSearch(
  entries: readonly WorldSearchEntry[],
  rawQuery: string,
  limit = 24
): WorldSearchEntry[] {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return entries.filter((e) => e.kind === 'building').slice(0, limit)
  const rank: Record<WorldSearchKind, number> = {
    building: 0,
    story: 1,
    protocol: 2,
    algorithm: 3,
    service: 4,
  }
  const about = (e: WorldSearchEntry) => matchesAllWords([e.label, e.alsoFoundBy], rawQuery)
  const rankOf = (e: WorldSearchEntry) => (e.kind === 'story' && !about(e) ? 5 : rank[e.kind])
  return entries
    .filter((e) => matchesAllWords([e.label, e.detail, e.alsoFoundBy, e.mentions], rawQuery))
    .sort((a, b) => {
      const aStarts = a.label.toLowerCase().startsWith(q) ? 0 : 1
      const bStarts = b.label.toLowerCase().startsWith(q) ? 0 : 1
      if (aStarts !== bStarts) return aStarts - bStarts
      const byRank = rankOf(a) - rankOf(b)
      if (byRank !== 0) return byRank
      return a.label.localeCompare(b.label)
    })
    .slice(0, limit)
}
