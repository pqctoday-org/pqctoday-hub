// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Threats page's URL contract, parsed in one place for both the desktop
 * dashboard and the mobile screen (which ignored every parameter until
 * 2026-09-23, so a shared link opened the unfiltered list — or, on a first
 * visit, the role picker — instead of the threat).
 *
 * Keep runtime imports to the tiny, data-free `threatRowRules` and `threatRecordTypes`: MainLayout
 * imports `isThreatsDeepLink` into the app shell, so anything this module
 * pulled in (the threats CSV above all) would land in every visitor's boot
 * bundle.
 */
import type { ThreatClass } from './threatClassification'
import type { ThreatItem } from '@/data/threatsData'
import { inThreatRecordView, type ThreatRecordType } from '@/data/threatRecordTypes'
import {
  canonicalThreatIndustry,
  THREAT_INDUSTRY_ALIASES,
  threatIndustrySlug,
} from '@/data/threatRowRules'

/** The threat id a URL asks to open: `?open=` (the URL contract's one record key), else the old
 *  `?id=` and the older `?threat=` that Endorse/Flag links carried until 2026-09-23 (links already
 *  shared keep working; the page rewrites them to `?open=` on arrival). */
export function threatIdParam(params: URLSearchParams): string | null {
  return params.get('open') || params.get('id') || params.get('threat') || null
}

/** `?severity=` slug of a criticality value: "Critical" is `critical`, "Medium-High" is `medium-high`. */
export const severitySlug = (criticality: string): string =>
  criticality.trim().toLowerCase().replace(/\s+/g, '-')

/**
 * The At a glance tile that counts Medium and Low together: a quick view of the less urgent records.
 * It is a choice of the severity filter (`?severity=medium-or-low`), not a level a record has.
 */
export const MEDIUM_OR_LOW = 'Medium or Low'

/** Whether a record of this criticality is in the severity choice (`All`, one level, or Medium or Low). */
export function criticalityMatches(selected: string, criticality: string): boolean {
  if (selected === 'All') return true
  if (selected === MEDIUM_OR_LOW) return criticality === 'Medium' || criticality === 'Low'
  return criticality === selected
}

/**
 * The criticality a `?severity=` slug names, or null when the value is not one the page has.
 * Old links carry the criticality itself (`?criticality=High`); both spellings resolve here.
 */
export function severityFromParam(raw: string | null, present: readonly string[]): string | null {
  if (!raw) return null
  const slug = severitySlug(raw)
  if (slug === severitySlug(MEDIUM_OR_LOW))
    return present.some((c) => c === 'Medium' || c === 'Low') ? MEDIUM_OR_LOW : null
  return present.find((c) => severitySlug(c) === slug) ?? null
}

/**
 * The same query with the old record and severity keys rewritten to the URL contract's: `?id=` and
 * `?threat=` become `?open=`, `?criticality=` becomes `?severity=` (its slug). Anything else is kept.
 * `levels` are the criticality levels the page knows. An unknown value is carried as it is, so the
 * page can say that it does not know it.
 */
export function canonicalThreatParams(
  params: URLSearchParams,
  levels: readonly string[]
): URLSearchParams {
  const next = new URLSearchParams(params)
  const id = threatIdParam(params)
  next.delete('id')
  next.delete('threat')
  if (id) next.set('open', id)
  if (next.has('criticality')) {
    const raw = next.get('severity') ?? next.get('criticality') ?? ''
    const level = severityFromParam(raw, levels)
    next.delete('criticality')
    if (level) next.set('severity', severitySlug(level))
    else if (raw && severitySlug(raw) !== 'all') next.set('severity', raw)
    else next.delete('severity')
  }
  return next
}

/** Old-label slug → current label, e.g. `energy-critical-infrastructure` →
 *  "Critical Infrastructure / OT" (ruling R3 aliases, as slugs). */
const ALIAS_SLUGS = new Map(
  Object.entries(THREAT_INDUSTRY_ALIASES).map(([old, label]) => [threatIndustrySlug(old), label])
)

/**
 * `?industry=` (comma-separated) → the page's industry labels. Each value may
 * be a label (matched case-insensitively), an OLD label the page has renamed
 * (e.g. "Energy / Critical Infrastructure", "Aerospace / Aviation" — ruling
 * R3), or the slug of either (`critical-infrastructure-ot`,
 * `aerospace-aviation`). Unknown values are dropped.
 */
export function resolveIndustryParam(
  param: string | null,
  rows: readonly Pick<ThreatItem, 'industry'>[]
): string[] {
  if (!param) return []
  const labels = new Map(rows.map((r) => [r.industry.toLowerCase(), r.industry]))
  const slugs = new Map(rows.map((r) => [threatIndustrySlug(r.industry), r.industry]))
  const out: string[] = []
  for (const part of param.split(',')) {
    const raw = part.trim()
    if (!raw) continue
    const slug = threatIndustrySlug(raw)
    const aliased = ALIAS_SLUGS.get(slug)
    const hit =
      labels.get(raw.toLowerCase()) ??
      labels.get(canonicalThreatIndustry(raw).toLowerCase()) ??
      slugs.get(slug) ??
      (aliased ? labels.get(aliased.toLowerCase()) : undefined)
    if (hit && !out.includes(hit)) out.push(hit)
  }
  return out
}

/**
 * True when the picked industries have published records but none of `type`: the page's default
 * type would show an empty list, so the page shows their background records and says so.
 * Decided from the rows themselves, never from industry names.
 */
export function industriesLackRecordType(
  industries: readonly string[],
  type: ThreatRecordType,
  rows: readonly Pick<ThreatItem, 'industry' | 'recordType'>[]
): boolean {
  if (industries.length === 0) return false
  const own = rows.filter((r) => industries.includes(r.industry))
  return own.length > 0 && !own.some((r) => inThreatRecordView(r, type))
}

/**
 * `/threats?industry=<industry>` when that filter lands on at least one
 * published threat, else null — a sector whose threats are all drafted
 * (awaiting a source) is not linked to, rather than linked to an empty or
 * silently unfiltered page.
 */
export function threatsIndustryHref(
  industry: string,
  rows: readonly Pick<ThreatItem, 'industry'>[]
): string | null {
  // The page's own name for the sector is written, never an older one the caller may hold.
  const sectors = resolveIndustryParam(industry, rows)
  return sectors.length ? `/threats?industry=${encodeURIComponent(sectors.join(','))}` : null
}

/** The threat classes `?class=` accepts. */
export const CLASS_PARAM_VALUES: readonly ThreatClass[] = ['hndl', 'hnfl', 'both']

/** `?class=` → a threat class, or null for absent/unknown values. */
export function threatClassParam(params: URLSearchParams): ThreatClass | null {
  const v = params.get('class')?.toLowerCase()
  return (CLASS_PARAM_VALUES as readonly string[]).includes(v ?? '') ? (v as ThreatClass) : null
}

/** The list layouts `?mode=` accepts; Table is the default. */
export const THREATS_VIEW_MODES = ['cards', 'table'] as const
export type ThreatsViewMode = (typeof THREATS_VIEW_MODES)[number]

/** A saved mode wins over the viewport default. The removed Industry Stack view opens Table. */
export function threatsViewModeParam(
  params: URLSearchParams,
  fallback: ThreatsViewMode = 'table'
): ThreatsViewMode {
  const value = params.get('mode')
  if (value === 'table' || value === 'stack') return 'table'
  if (value === 'cards') return 'cards'
  return fallback
}

/** Queries this short are matched at word starts, not anywhere (UX-16). */
export const SHORT_QUERY_MAX_LENGTH = 4

/** Is this a short (≤4-character) query — an acronym like "PCI" or "HSM"? */
export function isShortThreatQuery(query: string): boolean {
  const q = query.trim()
  return q.length > 0 && q.length <= SHORT_QUERY_MAX_LENGTH
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * The page's lexical search: id, description, industry, at-risk crypto, PQC.
 * A short query (≤4 characters) must start a word — "PCI" finds "PCI DSS" and
 * "PCI-002" but not the "pci" inside "EPCIS" (UX-16); "HSM" still finds
 * "HSMs". Longer queries keep plain substring matching.
 */
export function matchesThreatQuery(item: ThreatItem, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const fields = [
    item.threatId,
    item.description,
    item.industry,
    item.cryptoAtRisk,
    item.pqcReplacement,
  ].map((f) => f.toLowerCase())
  if (isShortThreatQuery(q)) {
    // eslint-disable-next-line security/detect-non-literal-regexp -- the query is escaped
    const wordStart = new RegExp(`(?<![a-z0-9])${escapeRegExp(q)}`)
    return fields.some((f) => wordStart.test(f))
  }
  return fields.some((f) => f.includes(q))
}

/** The two sides of the page: attacks on the cryptography itself, and attacks that get round it. */
export const THREAT_SIDES = ['quantum', 'ai'] as const
export type ThreatSide = (typeof THREAT_SIDES)[number]

/** `?side=` → the side of the page. Quantum is the default and has no key; unknown values open it. */
export function threatSideParam(params: URLSearchParams): ThreatSide {
  return params.get('side')?.trim().toLowerCase() === 'ai' ? 'ai' : 'quantum'
}

/** The AI side, or one AI attack record on it. */
export function aiAttacksHref(id?: string): string {
  return id ? `/threats?side=ai&open=${encodeURIComponent(id)}` : '/threats?side=ai'
}

/** The Industry Landscape: all of it, one sector, or one use case of the sector. */
export function landscapeHref(industry?: string, useCaseId?: string): string {
  const params = new URLSearchParams({ tab: 'landscape' })
  if (industry) params.set('industry', industry)
  if (useCaseId) params.set('usecase', useCaseId)
  return `/algorithms?${params}`
}

/** What a reader can ask to see of the latest data update: new records, or changed ones. */
export const THREAT_CHANGES = ['new', 'updated'] as const
export type ThreatChange = (typeof THREAT_CHANGES)[number]

/** `?change=` → new or updated records only; null for absent or unknown values. */
export function threatChangeParam(params: URLSearchParams): ThreatChange | null {
  const v = params.get('change')?.trim().toLowerCase()
  return THREAT_CHANGES.find((c) => c === v) ?? null
}

/** Whether the record came in, or changed, with the latest update of the data. */
export const matchesThreatChange = (
  item: Pick<ThreatItem, 'status'>,
  change: ThreatChange | null
): boolean => !change || item.status?.toLowerCase() === change

/** `?view=horizon` — open scrolled to the CRQC Threat Horizon section. */
export function wantsHorizonView(params: URLSearchParams): boolean {
  return params.get('view') === 'horizon'
}

/** The `?protocol=` value for a protocol-lens label: its slug, e.g.
 *  "TLS / HTTPS" → `tls-https`, "S/MIME & email" → `s-mime-email`. */
export function protocolLensSlug(label: string): string {
  return threatIndustrySlug(label)
}

/**
 * `?protocol=` → one of `protocols` (the lens labels the page offers), matched
 * by slug or by label (case-insensitive). Null for absent or unknown values —
 * a stale or mistyped protocol leaves the lens off rather than filtering the
 * list to nothing. `protocols` is passed in so this module stays data-free.
 *
 * One word of a label is enough when no other label has it: "TLS" means "TLS / HTTPS".
 */
export function resolveProtocolParam(
  param: string | null,
  protocols: readonly string[]
): string | null {
  const raw = param?.trim()
  if (!raw) return null
  const slug = threatIndustrySlug(raw)
  const exact = protocols.find(
    (p) => p.toLowerCase() === raw.toLowerCase() || protocolLensSlug(p) === slug
  )
  if (exact) return exact
  const byWord = protocols.filter(
    (p) => slug.length >= 3 && protocolLensSlug(p).split('-').includes(slug)
  )
  return byWord.length === 1 ? byWord[0] : null
}

/** The slug in an industry anchor (`#industry-<slug>`). */
export function industryAnchorSlug(industry: string): string {
  return industry.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

/**
 * A `#industry-<slug>` URL hash → the anchor slug to scroll to, or null when
 * the hash is not an industry anchor. The slug may also be an old label's or
 * an alias's slug (as `?industry=` accepts); it is mapped to the current
 * label's anchor when it resolves, else passed through as-is (the scroll is
 * then a no-op if no such section renders).
 */
export function industryAnchorFromHash(
  hash: string,
  rows: readonly Pick<ThreatItem, 'industry'>[]
): string | null {
  let raw: string
  try {
    raw = decodeURIComponent(hash.replace(/^#/, ''))
  } catch {
    return null
  }
  const m = /^industry-([a-z0-9-]+)$/i.exec(raw)
  if (!m) return null
  const slug = m[1].toLowerCase()
  const [label] = resolveIndustryParam(slug, rows)
  return label ? industryAnchorSlug(label) : slug
}

/** The threat dialog's Detection / Response inner tabs. */
export type ThreatDetailTab = 'detection' | 'response'
/** The inner tabs `?threattab=` accepts (the first is the default). */
export const DETAIL_TAB_VALUES: readonly ThreatDetailTab[] = ['detection', 'response']

/** `?threattab=` → the dialog's inner tab; unknown or absent → `detection`. */
export function threatDetailTabParam(params: URLSearchParams): ThreatDetailTab {
  const v = params.get('threattab')?.toLowerCase()
  return (DETAIL_TAB_VALUES as readonly string[]).includes(v ?? '')
    ? (v as ThreatDetailTab)
    : 'detection'
}

/** Parameters that make a /threats URL a link to specific content. */
const DEEP_LINK_PARAMS = [
  'open',
  'id',
  'threat',
  'industry',
  'q',
  'class',
  'protocol',
  'type',
  'severity',
  'criticality',
  'tier',
  'view',
  'threattab',
  'cross',
  'country',
  'side',
  'change',
] as const

/** Is this a link into specific Threats content (a threat, a filtered set)?
 *  The mobile first-run role picker must not stand in front of one. */
export function isThreatsDeepLink(pathname: string, search: string): boolean {
  if (pathname.replace(/\/+$/, '') !== '/threats') return false
  const params = new URLSearchParams(search)
  return DEEP_LINK_PARAMS.some((p) => params.get(p))
}
