// SPDX-License-Identifier: AGPL-3.0-only
/**
 * How the resources of one answer are grouped into tabs, and how the stepper moves through them.
 * Pure: no React, no state. The tab of a resource comes from its tag prefix first, then from its
 * kind chip; whatever is left goes to "More". The tab order is the same for every learner.
 */
import {
  AlertTriangle,
  AppWindow,
  ArrowRightLeft,
  BadgeCheck,
  BookOpen,
  BookOpenText,
  FileClock,
  Globe,
  GraduationCap,
  MoreHorizontal,
  ScrollText,
  Shield,
  ShieldCheck,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { RAIL_ICON_MAP } from '@/components/Layout/railNav'
import { TAB_ORDER, recordTypeInfo, type ResourceTabKey } from '@/data/recordTypes'
import { ASSISTANT_GROUPS, type AssistantRow } from '@/services/assistant/contract'
import {
  nameCardAsRow,
  prepareAnswer,
  type PreparedAnswer,
  type RenderableAnswer,
} from './answerRules'

export { TAB_ORDER }
export type { ResourceTabKey }

interface TabDefinition {
  label: string
  icon: LucideIcon
  /** Tag prefixes, matched first. */
  prefixes: readonly string[]
  /** Kind chips (lower case), matched when no prefix fits. */
  kinds: readonly string[]
}

const railIcon = (path: string, fallback: LucideIcon): LucideIcon => RAIL_ICON_MAP[path] ?? fallback

export const TAB_DEFINITIONS: Record<ResourceTabKey, TabDefinition> = {
  learn: {
    label: 'Learn',
    icon: railIcon('/learn', GraduationCap),
    prefixes: ['LM-', 'LM:', 'QZ:', 'QC:', 'PATH:', 'STG:', 'TRK:'],
    kinds: [
      'module',
      'section',
      'module section',
      'quiz question',
      'quiz category',
      'role path',
      'industry path',
    ],
  },
  timeline: {
    label: 'Timeline',
    icon: railIcon('/timeline', Globe),
    prefixes: ['TL:', 'country:'],
    kinds: ['timeline event', 'jurisdiction'],
  },
  threats: {
    label: 'Threats',
    icon: railIcon('/threats', AlertTriangle),
    prefixes: ['THR:'],
    kinds: ['threat'],
  },
  algorithms: {
    label: 'Algorithms',
    icon: railIcon('/algorithms', Shield),
    prefixes: ['ALG:', 'transition:', 'implattack:', 'protocol:'],
    kinds: ['algorithm', 'algorithm transition', 'implementation attack', 'protocol'],
  },
  products: {
    label: 'Products',
    icon: railIcon('/migrate', ArrowRightLeft),
    prefixes: ['PRD:', 'VND-'],
    kinds: ['product', 'vendor'],
  },
  compliance: {
    label: 'Compliance',
    icon: railIcon('/compliance', ShieldCheck),
    prefixes: ['CMP:'],
    kinds: ['compliance framework'],
  },
  certifications: {
    label: 'Certifications',
    icon: BadgeCheck,
    prefixes: ['CERT:'],
    kinds: ['certification'],
  },
  tools: {
    label: 'Tools',
    icon: railIcon('/business/tools', Wrench),
    prefixes: ['TOOL:', 'BT:', 'PT-', 'PL:', 'PG:', 'mission:', 'toolitem:', 'assessment:', 'CHK:'],
    kinds: [
      'workshop step',
      'exercise',
      'practice exercises',
      'playground tool',
      'playground lesson',
      'playground',
      'simulation mission',
      'mission',
      'tool',
      'business tool',
      'business tool guide',
      'assessment',
      'report',
      'checklist item',
      'sandbox scenario',
    ],
  },
  library: {
    label: 'Library',
    icon: railIcon('/library', BookOpen),
    prefixes: ['LIB:', 'industrystandard:'],
    kinds: ['library document', 'industry standard'],
  },
  leaders: {
    label: 'Community',
    icon: railIcon('/leaders', Users),
    prefixes: ['LDR:'],
    kinds: ['leader'],
  },
  patents: {
    label: 'Patents',
    icon: railIcon('/patents', ScrollText),
    prefixes: ['PAT:'],
    kinds: ['patent'],
  },
  pages: {
    label: 'Site pages',
    icon: AppWindow,
    prefixes: ['PAGE:', 'WS:', 'WR:'],
    kinds: ['site page', 'page'],
  },
  releases: {
    label: 'Release notes',
    icon: FileClock,
    prefixes: ['CHG:'],
    kinds: ['release note', 'changelog release'],
  },
  glossary: {
    label: 'Glossary',
    icon: BookOpenText,
    prefixes: ['GL:'],
    kinds: ['glossary term'],
  },
  more: { label: 'More', icon: MoreHorizontal, prefixes: [], kinds: [] },
}

/**
 * Tag prefixes that are meant to stay in "More". A test over the Hub's records fails when a record
 * lands in "More" and its prefix is not listed here, so a new kind of record is noticed.
 */
export const MORE_TAG_PREFIXES: readonly string[] = [
  'SRC:',
  'KAT:',
  'IL:',
  'roleboard:',
  'industry:',
  'sector:',
  'workrole:',
  'NICE:',
  'persona:',
  'requirement:',
]

/**
 * The tab of a resource: its record type when it has one the table knows (handoff 2.10, I2), otherwise the tag prefix, then the
 * kind. A row without a type (a role-path row, an answer saved before the type existed) is placed by its tag as before.
 */
export function tabOf(row: Pick<AssistantRow, 'tag' | 'kind' | 'type'>): ResourceTabKey {
  const byType = row.type ? recordTypeInfo(row.type)?.tab : undefined
  if (byType) return byType
  const tag = row.tag ?? ''
  if (tag.includes('/w:') || tag.includes('/e:')) return 'tools' // a lesson's workshop step or practice exercises (an answer saved without a type): hands-on
  for (const key of TAB_ORDER) {
    if (TAB_DEFINITIONS[key].prefixes.some((p) => tag.startsWith(p))) return key
  }
  const kind = (row.kind ?? '').trim().toLowerCase()
  for (const key of TAB_ORDER) {
    if (TAB_DEFINITIONS[key].kinds.includes(kind)) return key
  }
  return 'more'
}

// ── Rows to leave out ─────────────────────────────────────────────────────────

const STRUCTURAL_PREFIX = /\bIndex: \d+ List: \w+\s*/
const STEP_NAME = /\bstep_\d+_\w+/
const OMITTED_ROW_TAGS = new Set(['PAGE:changelog', 'PAGE:revisions', 'PAGE:quiz', 'LM:quiz'])
const OMITTED_ROW_PREFIXES = [
  'CHG:',
  'QZ:',
  'QC:',
  'PATH:',
  'STG:',
  'TRK:',
  'NICE:',
  'workrole:',
  'roleboard:',
  'persona:',
]
const OMITTED_ROW_KINDS = new Set([
  'release note',
  'changelog release',
  'quiz question',
  'quiz category',
  'role path',
  'industry path',
  'stage',
  'track',
  'nice competency area',
  'work role',
  'role board',
  'role',
])
const OMITTED_ROW_PATH = /^\/(?:changelog|revisions|learn\/quiz)(?:$|[/?#])/

/** Internal labels, release notes, the Content Revisions log, standalone quizzes and generic curriculum overview cards are left out of answer cards (an answer saved before they were omitted included). */
function cleanRow(row: AssistantRow): AssistantRow | null {
  const kindLow = row.kind.trim().toLowerCase()
  if (
    OMITTED_ROW_TAGS.has(row.tag) ||
    OMITTED_ROW_PREFIXES.some((p) => row.tag.startsWith(p)) ||
    OMITTED_ROW_KINDS.has(kindLow) ||
    OMITTED_ROW_PATH.test(row.link ?? '')
  ) {
    return null
  }
  const isKat = row.tag.startsWith('KAT:') || kindLow === 'known-answer test'
  if (isKat && (STEP_NAME.test(row.title) || STEP_NAME.test(row.extract))) return null
  if (STRUCTURAL_PREFIX.test(row.extract)) {
    const extract = row.extract.replace(STRUCTURAL_PREFIX, '').trim()
    if (!extract) return null
    return { ...row, extract }
  }
  return row
}

// ── Building the tabs ─────────────────────────────────────────────────────────

export interface ResourceTab {
  key: ResourceTabKey
  label: string
  icon: LucideIcon
  rows: AssistantRow[]
}

export interface ResourceTabs {
  /** Tabs in the answer's fixed group order (Learn, Tools, References, Data pages), `TAB_ORDER` within a group. */
  tabs: ResourceTab[]
  /** Resources shown, once left-out rows and repeats are removed. */
  total: number
  /** Position of each resource in the engine's order, from 1, by tag. */
  rankOf: Record<string, number>
}

const EMPTY: ResourceTabs = { tabs: [], total: 0, rankOf: {} }
const GROUP_RANK = new Map<string, number>(ASSISTANT_GROUPS.map((g, i) => [g, i]))

/**
 * The relevance order of the card's rows (the "#n by relevance" line): strong matches only. A name card first, then the rows of
 * the group holding the closest source (else the first group), then the best row of every other strong group in the fixed group order, then those groups' other rows by
 * turns. Weak groups marked `late` and overflow `more` rows are omitted. The tabs themselves follow the fixed group order.
 */
function rankedRows(p: PreparedAnswer): AssistantRow[] {
  const byTurns = (lists: AssistantRow[][]): AssistantRow[] => {
    const out: AssistantRow[] = []
    const longest = Math.max(0, ...lists.map((l) => l.length))
    for (let i = 0; i < longest; i++) for (const l of lists) if (i < l.length) out.push(l[i])
    return out
  }
  // relevance starts at the group holding the closest source (the source line), not at Learn just because Learn is shown first
  const sourceTag = p.source?.tag
  const lead = p.groups.findIndex((group) => group.rows.some((r) => r.tag === sourceTag))
  const groups = lead > 0 ? [p.groups[lead], ...p.groups.filter((_, i) => i !== lead)] : p.groups
  const [first = [], ...others] = groups.map((group) => group.rows)
  const ranked = [...first, ...others.map((l) => l[0]), ...byTurns(others.map((l) => l.slice(1)))]
  return p.nameCard ? [nameCardAsRow(p.nameCard), ...ranked] : ranked
}

export function buildResourceTabs(answer: RenderableAnswer): ResourceTabs {
  const p = prepareAnswer(answer)
  if (p.state === 'not-held' || p.held) return EMPTY

  const seen = new Set<string>()
  const rank: AssistantRow[] = []
  let dropped = 0
  for (const raw of rankedRows(p)) {
    if (seen.has(raw.tag)) continue
    seen.add(raw.tag)
    const row = cleanRow(raw)
    if (!row) {
      dropped += 1
      continue
    }
    rank.push(row)
  }
  if (dropped > 0 && import.meta.env.DEV && import.meta.env.MODE !== 'test') {
    console.warn(`Assistant: left out ${dropped} resource(s) with internal labels`)
  }
  if (rank.length === 0) return EMPTY

  const rankOf: Record<string, number> = {}
  rank.forEach((r, i) => {
    rankOf[r.tag] = i + 1
  })

  const byTab = new Map<ResourceTabKey, AssistantRow[]>()
  for (const row of rank) {
    const key = tabOf(row)
    byTab.set(key, [...(byTab.get(key) ?? []), row])
  }
  const make = (key: ResourceTabKey, rows: AssistantRow[]): ResourceTab => ({
    key,
    label: TAB_DEFINITIONS[key].label,
    icon: TAB_DEFINITIONS[key].icon,
    rows,
  })
  // The tabs follow the answer's fixed group order (Learn, Tools, References, Data pages); tabs of one group keep `TAB_ORDER`.
  // A tab's group is the first group any of its rows belongs to. The best match never moves its tab ahead of Learn.
  const listedIn = new Map<string, string>() // the group a row is listed in (a name card is not listed: it carries its record's own group)
  for (const group of p.groups)
    for (const r of group.rows)
      // a workshop step or practice exercises tab is a tool, even in an answer saved when steps were listed with the lessons
      if (!listedIn.has(r.tag))
        listedIn.set(r.tag, r.tag.includes('/w:') || r.tag.includes('/e:') ? 'Tools' : group.name)
  const groupRank = (rows: AssistantRow[]): number =>
    Math.min(
      ...rows.map((r) => GROUP_RANK.get(listedIn.get(r.tag) ?? r.group) ?? ASSISTANT_GROUPS.length)
    )
  const tabs: ResourceTab[] = TAB_ORDER.filter((key) => byTab.get(key)?.length)
    .map((key, i) => ({ key, i, g: groupRank(byTab.get(key)!) }))
    .sort((a, b) => a.g - b.g || a.i - b.i)
    .map(({ key }) => make(key, byTab.get(key)!))
  return { tabs, total: rank.length, rankOf }
}

// ── Moving through the tabs ───────────────────────────────────────────────────

export interface CardNav {
  tab: ResourceTabKey
  index: number
}

export const START_NAV: CardNav = { tab: 'learn', index: 0 }

/** A position that exists in these tabs: an unknown tab or an index out of range falls back. */
export function settleNav(tabs: readonly ResourceTab[], nav: CardNav | undefined): CardNav {
  const first = tabs[0]
  if (!first) return START_NAV
  const tab = tabs.find((t) => t.key === nav?.tab) ?? first
  const index = Math.min(
    Math.max(nav && tab.key === nav.tab ? nav.index : 0, 0),
    tab.rows.length - 1
  )
  return { tab: tab.key, index }
}

export interface Step {
  nav: CardNav
  /** The tab entered, when the step crosses into another type. */
  crosses: ResourceTab | null
}

/** The next or the previous resource, crossing into the neighbouring tab at either end; null at the very end. */
export function stepFrom(
  tabs: readonly ResourceTab[],
  nav: CardNav,
  direction: 1 | -1
): Step | null {
  const at = tabs.findIndex((t) => t.key === nav.tab)
  if (at < 0) return null
  const here = tabs[at]
  const next = nav.index + direction
  if (next >= 0 && next < here.rows.length)
    return { nav: { tab: here.key, index: next }, crosses: null }
  const other = tabs[at + direction]
  if (!other) return null
  return {
    nav: { tab: other.key, index: direction === 1 ? 0 : other.rows.length - 1 },
    crosses: other,
  }
}
