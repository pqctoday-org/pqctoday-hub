// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Dynamic, data-grounded overview builder for broad and date-scoped questions (Hub 4.236).
 *
 * Every bullet is synthesized strictly from active, non-revision Hub records and their verified
 * structured fields (`initial_publication_date`, `deadline`, `enforcement_body`, `d.geo`, `extract`).
 * Zero hardcoded dates, regions, modules, or Q&As.
 */
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { formatDims, isRevisionTag } from '@/components/Assistant/answerRules'
import {
  assistantGoLink,
  type AssistantGroup,
  type AssistantIntent,
  type AssistantOverview,
  type AssistantOverviewItem,
} from './contract'

const MAX_ITEMS = 4
const RAW_TOKEN_RE =
  /\bPQC-REGION-[A-Z_]+\b|\b(?:toolitem|implattack|roleboard|assessment|quizcategory|standard_row|algorithms_transitions):[a-z0-9_-]+/i

const MONTHS: ReadonlyArray<{ num: string; label: string; pattern: string }> = [
  { num: '01', label: 'January', pattern: 'jan(?:uary)?' },
  { num: '02', label: 'February', pattern: 'feb(?:ruary)?' },
  { num: '03', label: 'March', pattern: 'mar(?:ch)?' },
  { num: '04', label: 'April', pattern: 'apr(?:il)?' },
  { num: '05', label: 'May', pattern: 'may' },
  { num: '06', label: 'June', pattern: 'jun(?:e)?' },
  { num: '07', label: 'July', pattern: 'jul(?:y)?' },
  { num: '08', label: 'August', pattern: 'aug(?:ust)?' },
  { num: '09', label: 'September', pattern: 'sep(?:t(?:ember)?)?' },
  { num: '10', label: 'October', pattern: 'oct(?:ober)?' },
  { num: '11', label: 'November', pattern: 'nov(?:ember)?' },
  { num: '12', label: 'December', pattern: 'dec(?:ember)?' },
]

const MONTH_YEAR_RE = new RegExp(
  `\\b(${MONTHS.map((m) => m.pattern).join('|')})\\.?\\s+(20\\d{2})\\b`,
  'i'
)
const ISO_MONTH_RE = /\b(20\d{2})-(0[1-9]|1[0-2])\b/
const DEADLINE_CUE_RE =
  /\b(?:deadline|deadlines|roadmap|timeline|mandate|mandates|cutoff|by\s+20\d{2})\b/i
const YEAR_RE = /\b(20\d{2})\b/

const GEO_PATTERNS: ReadonlyArray<{ code: string; label: string; re: RegExp }> = [
  { code: 'EU', label: 'EU', re: /\b(?:eu|european union|europe)\b/i },
  // Require uppercase US / U.S. (no /i flag on the acronym) so "help us migrate" never triggers US filtering.
  { code: 'US', label: 'US', re: /\b(?:US|U\.S\.)\b/ },
  { code: 'US', label: 'US', re: /\b(?:united states|federal|american)\b/i },
  { code: 'UK', label: 'UK', re: /\b(?:uk|u\.k\.|united kingdom|british)\b/i },
  { code: 'APAC', label: 'APAC', re: /\b(?:apac|asia[- ]pacific)\b/i },
  { code: 'NORTH_AMERICA', label: 'North America', re: /\bnorth america\b/i },
  { code: 'LATAM', label: 'LATAM', re: /\b(?:latam|latin america)\b/i },
  { code: 'MENA', label: 'MENA', re: /\b(?:mena|middle east)\b/i },
  { code: 'AFRICA', label: 'Africa', re: /\bafrica\b/i },
]

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'what',
  'which',
  'where',
  'when',
  'who',
  'how',
  'why',
  'does',
  'did',
  'are',
  'was',
  'were',
  'can',
  'should',
  'would',
  'about',
  'into',
  'over',
  'their',
  'there',
  'they',
  'them',
  'have',
  'has',
  'had',
  'our',
  'your',
  'its',
  'all',
  'any',
  'pqc',
  'post',
  'quantum',
  'cryptography',
])

function cleanText(raw: string | null | undefined): string {
  const formatted = formatDims(raw ?? '') ?? ''
  const trimmed = formatted.replace(/\s+/g, ' ').trim()
  if (!trimmed || RAW_TOKEN_RE.test(trimmed)) return ''
  return trimmed
}

function firstSentence(raw: string | null | undefined, maxLen = 190): string {
  const text = cleanText(raw)
  if (!text) return ''
  const m = /^(.+?[.!?])(?:\s|$)/.exec(text)
  const sent = m && m[1].length >= 24 ? m[1] : text
  if (sent.length <= maxLen) return sent
  const cut = sent
    .slice(0, maxLen)
    .replace(/\s+\S*$/, '')
    .trim()
  return cut ? `${cut}…` : ''
}

function queryTokens(question: string): Set<string> {
  const out = new Set<string>()
  for (const w of question.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []) {
    if (!STOP_WORDS.has(w)) out.add(w)
  }
  return out
}

function tokenOverlap(tokens: Set<string>, text: string): number {
  if (!tokens.size || !text) return 0
  const low = text.toLowerCase()
  let n = 0
  for (const t of tokens) {
    if (low.includes(t)) n++
  }
  return n
}

export function parseMonthYear(question: string): { ym: string; label: string } | null {
  const m = MONTH_YEAR_RE.exec(question)
  if (m) {
    const rawMonth = m[1].toLowerCase()
    const year = m[2]
    const entry = MONTHS.find((item) => new RegExp(`^(?:${item.pattern})$`, 'i').test(rawMonth))
    if (entry) return { ym: `${year}-${entry.num}`, label: `${entry.label} ${year}` }
  }
  const iso = ISO_MONTH_RE.exec(question)
  if (iso) {
    const entry = MONTHS.find((item) => item.num === iso[2])
    if (entry) return { ym: `${iso[1]}-${iso[2]}`, label: `${entry.label} ${iso[1]}` }
  }
  return null
}

function linkDegreeMap(core: KnowledgeCore): Map<string, number> {
  const deg = new Map<string, number>()
  for (const link of core.links) {
    deg.set(link[0], (deg.get(link[0]) ?? 0) + 1)
    deg.set(link[2], (deg.get(link[2]) ?? 0) + 1)
  }
  return deg
}

function fieldStr(rec: KnowledgeRecord, key: string): string {
  const val = rec.fields?.[key]
  if (typeof val === 'string') return val.trim()
  if (Array.isArray(val)) return val.map(String).join(', ').trim()
  return ''
}

function buildDateCohortOverview(question: string, core: KnowledgeCore): AssistantOverview | null {
  const period = parseMonthYear(question)
  if (!period) return null
  const matches = core.records.filter((rec) => {
    if (rec.status !== 'active' || isRevisionTag(rec.id) || !rec.id.startsWith('LIB:')) return false
    if (rec.paid) return false
    const pub = fieldStr(rec, 'initial_publication_date')
    return pub.startsWith(period.ym)
  })
  if (matches.length < 2) return null

  const deg = linkDegreeMap(core)
  const qToks = queryTokens(question)
  const ranked = [...matches].sort((a, b) => {
    const scoreA = tokenOverlap(qToks, `${a.label} ${a.extract ?? ''}`) * 10 + (deg.get(a.id) ?? 0)
    const scoreB = tokenOverlap(qToks, `${b.label} ${b.extract ?? ''}`) * 10 + (deg.get(b.id) ?? 0)
    return scoreB - scoreA || a.label.localeCompare(b.label)
  })

  const items: AssistantOverviewItem[] = []
  for (const rec of ranked) {
    if (items.length >= MAX_ITEMS) break
    const title = cleanText(rec.label)
    const detail = firstSentence(rec.extract)
    if (!title || !detail) continue
    const pub = fieldStr(rec, 'initial_publication_date')
    const meta = pub ? `Published ${pub}` : period.label
    items.push({
      tag: rec.id,
      title,
      detail,
      meta,
      link: rec.link || assistantGoLink(rec.id),
      goLink: assistantGoLink(rec.id),
    })
  }
  if (items.length < 2) return null

  return {
    kind: 'date-cohort',
    heading: `Published in ${period.label}`,
    subtitle: `${matches.length} Hub library records published in ${period.label}`,
    items,
  }
}

function detectGeoHint(question: string): { code: string; label: string } | null {
  const byCode = new Map<string, { code: string; label: string }>()
  for (const g of GEO_PATTERNS) {
    if (g.re.test(question) && !byCode.has(g.code))
      byCode.set(g.code, { code: g.code, label: g.label })
  }
  // If multiple regions are named (e.g. "EU and US"), do not silently filter to just the first one.
  return byCode.size === 1 ? [...byCode.values()][0] : null
}

function recordMatchesGeo(rec: KnowledgeRecord, geoCode: string): boolean {
  const raw = rec.d?.geo ?? []
  const geo = Array.isArray(raw) ? raw : [raw]
  return geo.some((g) => {
    const norm = g.replace(/^PQC-REGION-/i, '').toUpperCase()
    return norm === geoCode.toUpperCase()
  })
}

function earliestYear(deadline: string): number {
  const years = [...deadline.matchAll(/\b(20\d{2})\b/g)].map((m) => Number(m[1]))
  return years.length ? Math.min(...years) : 9999
}

function buildDeadlinesOverview(
  question: string,
  intent: AssistantIntent,
  groups: AssistantGroup[],
  core: KnowledgeCore,
  namedTags: string[] = []
): AssistantOverview | null {
  if (intent !== 'dates' && !(intent === 'planning' && DEADLINE_CUE_RE.test(question))) {
    return null
  }
  const geo = detectGeoHint(question)
  const groupTags = new Set(groups.flatMap((g) => [...g.rows, ...g.more].map((r) => r.tag)))
  // If the question names a specific compliance framework/document without naming a broad region,
  // do not dump unrelated countries' frameworks into the deadlines overview: restrict to matched records
  // (falling through to the focused intent summary if fewer than 2 compliance records match).
  const specificNamed = namedTags.some(
    (t) =>
      t.startsWith('CMP:') ||
      t.startsWith('LIB:') ||
      t.startsWith('TL:') ||
      t.startsWith('country:') ||
      t.startsWith('industrystandard:')
  )

  const candidates = core.records.filter((rec) => {
    if (rec.status !== 'active' || isRevisionTag(rec.id) || !rec.id.startsWith('CMP:')) return false
    const dl = fieldStr(rec, 'deadline')
    if (!dl || !YEAR_RE.test(dl)) return false
    if (geo && !recordMatchesGeo(rec, geo.code)) return false
    if (!geo && specificNamed && !groupTags.has(rec.id)) return false
    return true
  })

  if (candidates.length < 2) return null
  const deg = linkDegreeMap(core)
  const ranked = [...candidates].sort((a, b) => {
    const inGroupA = groupTags.has(a.id) ? 1 : 0
    const inGroupB = groupTags.has(b.id) ? 1 : 0
    if (inGroupA !== inGroupB) return inGroupB - inGroupA
    const yearA = earliestYear(fieldStr(a, 'deadline'))
    const yearB = earliestYear(fieldStr(b, 'deadline'))
    if (yearA !== yearB) return yearA - yearB
    return (deg.get(b.id) ?? 0) - (deg.get(a.id) ?? 0) || a.label.localeCompare(b.label)
  })

  const items: AssistantOverviewItem[] = []
  for (const rec of ranked) {
    if (items.length >= MAX_ITEMS) break
    const title = cleanText(rec.label)
    const dl = cleanText(fieldStr(rec, 'deadline'))
    const body = cleanText(fieldStr(rec, 'enforcement_body'))
    const detail = firstSentence(rec.extract)
    if (!title || !dl) continue
    const meta = body && body.toLowerCase() !== title.toLowerCase() ? `${dl} · ${body}` : dl
    items.push({
      tag: rec.id,
      title,
      detail: detail || `Compliance deadline: ${dl}.`,
      meta,
      link: rec.link || assistantGoLink(rec.id),
      goLink: assistantGoLink(rec.id),
    })
  }
  if (items.length < 2) return null

  return {
    kind: 'deadlines',
    heading: geo ? `Key ${geo.label} PQC deadlines` : 'Key PQC regulatory deadlines',
    subtitle: geo
      ? `Chronological deadlines across ${candidates.length} active ${geo.label} compliance records`
      : `Chronological deadlines across ${candidates.length} active compliance records`,
    items,
  }
}

const INTENT_HEADINGS: Partial<Record<AssistantIntent, string>> = {
  learning: 'Where to start in the Hub',
  business_tool: 'Hub governance and planning resources',
  planning: 'Hub migration planning resources',
  technical_tool: 'Hub interactive tools and labs',
  site: 'About PQC Today Hub',
  currency: 'Recent Hub records on this topic',
  products: 'Hub catalog and migration resources',
  risk: 'Hub threat and risk resources',
}

function buildIntentSummaryOverview(
  intent: AssistantIntent,
  groups: AssistantGroup[]
): AssistantOverview | null {
  if (!groups.length) return null
  const picked: AssistantOverviewItem[] = []
  const seen = new Set<string>()

  // Pull top 1-2 grounded rows per group in R1 order (Learn -> Tools -> References -> Data pages)
  const perGroupLimit = groups.length === 1 ? MAX_ITEMS : 2
  for (const g of groups) {
    let added = 0
    for (const row of g.rows) {
      if (picked.length >= MAX_ITEMS || added >= perGroupLimit) break
      if (seen.has(row.tag) || isRevisionTag(row.tag) || row.paidReferenceOnly) continue
      const title = cleanText(row.title)
      const detail = firstSentence(row.extract)
      if (!title || !detail) continue
      seen.add(row.tag)
      added++
      const meta = cleanText(row.kind)
      picked.push({
        tag: row.tag,
        title,
        detail,
        ...(meta ? { meta } : {}),
        link: row.link,
        goLink: row.goLink,
      })
    }
  }

  if (picked.length < 2) return null

  return {
    kind: 'intent-summary',
    heading: INTENT_HEADINGS[intent] ?? 'Key Hub resources on this topic',
    subtitle: `Summary drawn from ${picked.length} active Hub records`,
    items: picked,
  }
}

/**
 * Builds a dynamic, strictly grounded overview for a `resources` answer when no single-entity
 * profile or direct answer applies. Returns `undefined` when fewer than 2 grounded items exist.
 */
export function buildOverview(
  question: string,
  intent: AssistantIntent,
  groups: AssistantGroup[],
  core: KnowledgeCore,
  namedTags: string[] = []
): AssistantOverview | undefined {
  if (!groups.length) return undefined
  return (
    buildDateCohortOverview(question, core) ??
    buildDeadlinesOverview(question, intent, groups, core, namedTags) ??
    buildIntentSummaryOverview(intent, groups) ??
    undefined
  )
}
