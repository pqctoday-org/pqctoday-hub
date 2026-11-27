// SPDX-License-Identifier: AGPL-3.0-only
import type { IndustryComplianceConfig } from './industryAssessConfig'
import { loadLatestCSV, splitSemicolon, parseBoolYesNo } from './csvUtils'
import { filterActive } from './loaderUtils'
import { parseBindingStatus, type BindingStatus } from '../utils/bindingSplit'
import {
  COUNTRY_CODE_TO_NAME as JURISDICTION_CODE_TO_NAME,
  COUNTRY_NAME_TO_COMPLIANCE_BLOC,
} from './jurisdictionsData'
import { sourceOrganizationFor } from './sourceOrganizations'

// ── Types ────────────────────────────────────────────────────────────────

export type BodyType =
  | 'standardization_body'
  | 'technical_standard'
  | 'certification_body'
  | 'compliance_framework'
  | 'industry_alliance'
  | 'regulatory_body'
  | 'executive_order'

export type DeadlinePhase = 'active' | 'imminent' | 'near' | 'mid' | 'long' | 'ongoing'

/**
 * Why a row has (or has not) a date — see ComplianceFramework.deadlineKind.
 * `unknown` is deliberately distinct from `none`: one is a gap in our data,
 * the other is a fact about the regulation.
 */
export type DeadlineKind = 'fixed' | 'phased' | 'ongoing' | 'none' | 'unknown'

/**
 * Five-valued PQC-requirement enum (canonical surface). Existing consumers
 * keep using the legacy `requiresPQC` boolean (= `pqcRequirement === 'yes'`);
 * new code should branch on the enum to surface the full spectrum.
 *
 * - `yes`      explicit mandate (e.g. CNSA 2.0, ANSSI PQC qualification)
 * - `no`       framework does not mandate / address PQC
 * - `partial`  PQC mandated for some scope but not whole framework
 * - `guidance` framework publishes PQC guidance but does not mandate adoption
 * - `expected` PQC mandate anticipated but not yet codified (e.g. CRA, FedRAMP)
 */
export type PQCRequirement = 'yes' | 'no' | 'partial' | 'guidance' | 'expected' | 'unknown'

// Display label for each PQCRequirement value. Pure-moved out of
// ObligationsTab.tsx (2026-08-24 audit R3.5) — that file also exports the
// real desktop obligations-tab JSX, so MobileComplianceView.tsx previously
// carried its own byte-identical copy of this 5-entry map rather than
// importing a desktop view component into the mobile boundary.
export const PQC_REQUIREMENT_LABEL: Record<PQCRequirement, string> = {
  yes: 'Mandated',
  partial: 'Partial',
  expected: 'Expected',
  guidance: 'Guidance',
  no: 'None',
  unknown: 'Unreviewed',
}

export interface ComplianceFramework {
  id: string
  label: string
  description: string
  industries: string[]
  countries: string[]
  /** Legacy boolean — equivalent to `pqcRequirement === 'yes'`. Prefer `pqcRequirement` in new code. */
  requiresPQC: boolean
  /** Canonical 5-valued PQC-requirement enum — surfaces nuance the boolean drops. */
  pqcRequirement: PQCRequirement
  deadline: string
  deadlineYear?: number
  deadlinePhase: DeadlinePhase
  /**
   * Every milestone date the source states, as {year, label}, parsed from the
   * `deadline_dates` column (WP-1.2, 2026-07-31).
   *
   * The free-text `deadline` above is for humans. This is what the facet and
   * the timeline read. Before it existed both derived from prose, so 66% of
   * rows produced no year and vanished from the timeline, and 21 phased rows
   * were collapsed to their earliest date — NIST IR 8547's "2030 (deprecate),
   * 2035 (disallow)" filed under 2030 only.
   */
  deadlineDates?: { year: number; month?: number; label: string }[]
  /**
   * First stated milestone — when the obligation starts to bite.
   *
   * DERIVED from deadlineDates, never stored. Two columns holding the same
   * fact is the drift that produced this catalog's industry bug, where
   * `industries` and `naics_codes` were identical until they silently were
   * not. deadlineDates stays the single source of truth.
   */
  deadlineStart?: number
  /**
   * Last stated milestone — the date by which the transition must be COMPLETE.
   *
   * This is the compliance-critical one. NIST IR 8547 deprecates at 2030 and
   * disallows at 2035; an organisation with a 10-year retention horizon is
   * bound by 2035, not by 2030. Before WP-1.2 only the earliest date existed,
   * so the binding constraint was the one the data could not express.
   */
  deadlineEnd?: number
  /**
   * fixed | phased | ongoing | none | unknown.
   *
   * Splits what used to be one "ongoing / no year" bucket into states that
   * mean different things: genuinely open-ended (`ongoing`), the source states
   * no deadline (`none`), and nobody has read the source yet (`unknown`).
   */
  deadlineKind?: DeadlineKind
  notes: string
  enforcementBody: string
  /** Canonical publisher/scheme identity resolved from `enforcementBody`, when reviewed. */
  sourceOrganizationId?: string
  libraryRefs: string[]
  /** Learn-module ids this framework routes to. Added 2026-07-31 — traversal was one-way until then. */
  learnModules?: string[]
  timelineRefs: string[]
  bodyType: BodyType
  website?: string
  trustedSourceId?: string
  peerReviewed?: 'yes' | 'no' | 'partial'
  vettingBody?: string[]
  websiteUrlQuality?: string
  confidenceScore?: number
  cswp39Tags?: string[]
  /** NAICS 2-digit sector codes — machine-readable counterpart to industries */
  naicsCodes?: string[]
  /** DS-series status — `active` rows are surfaced; `deprecated`/`obsolete` filtered out at load. */
  status?: 'active' | 'deprecated' | 'obsolete'
  deprecatedAt?: string
  deprecatedReason?: string
  /** Sister-standards / cross-walk tokens (free text; not yet resolved). */
  relatedStandards?: string[]
  /**
   * Whether this framework binds organisations like yours, from the CSV
   * `binding_status` column (the Timeline's `binding_force` words). Absent until
   * the row has been reviewed: absent means "not yet classified", never guidance.
   * See utils/bindingSplit.ts.
   */
  bindingStatus?: BindingStatus
  /**
   * The reviewed all-sector answer from the `all_sectors_reviewed` column, after its scope
   * clause was read: `true` (yes, covers every sector), `false` (no), or absent (blank, not yet
   * reviewed). The number of sector tags never stands in for a reviewed answer. See
   * utils/applicabilityEngine.ts.
   */
  allSectorsReviewed?: boolean
  /** Short public citation of the instrument that makes it binding, from `binding_basis` (for example "Regulation (EU) 2022/2554, Article 6"). */
  bindingBasis?: string
  /**
   * Who a mandatory-for-scope framework binds, quoted word for word from its own text
   * (compliance file `binding_scope`), and an English version when the original is in
   * another language (`binding_scope_en`). The English is the site's own translation,
   * not the source's, and is labelled so wherever it is shown.
   */
  bindingScope?: string
  bindingScopeEn?: string
  /**
   * ISO date this row's fields were last checked against its primary source
   * — added 2026-07-16 (compliance-maintenance audit). Sparse by design:
   * only rows actually re-verified carry a real date; blank means "not yet
   * tracked", not "verified a long time ago" — never treat an empty value
   * as evidence of staleness on its own.
   */
  lastVerified?: string
  /**
   * Largest penalty the framework's regime allows, in USD millions (whole millions, a
   * regulatory maximum rather than an expected value), from `max_fine_usd_millions`.
   * Absent = no penalty data on file, which counts as 0 in the exposure index.
   */
  maxFineUsdMillions?: number
  /**
   * Personas whose view emphasises this framework, with the place it takes in that persona's
   * list (`emphasis_personas`, written `persona:rank`). Emphasis only styles a card; it never
   * filters the landscape.
   */
  emphasisPersonas?: { persona: string; rank: number }[]
  /**
   * The certification-record source (`NIST`, `Common Criteria`, `ENISA`, `ANSSI`) that this
   * certification-body row's "Certs" link opens on the Records tab (`cert_record_source`).
   * Absent = the row has no records to link to.
   */
  certRecordSource?: string
}

// ── CSV loading (versioned filename pattern) ────────────────────────────

export interface RawComplianceRow {
  id: string
  label: string
  description: string
  industries: string
  countries: string
  requires_pqc: string
  deadline: string
  deadline_dates?: string
  deadline_kind?: string
  notes: string
  enforcement_body: string
  library_refs: string
  learn_modules: string
  timeline_refs: string
  body_type: string
  website: string
  trusted_source_id: string
  peer_reviewed: string
  vetting_body: string
  website_url_quality: string
  confidence_score?: string
  cswp39_tags?: string
  naics_codes?: string
  status?: string
  deprecated_at?: string
  deprecated_reason?: string
  related_standards?: string
  last_verified?: string
  binding_status?: string
  all_sectors_reviewed?: string
  binding_basis?: string
  binding_scope?: string
  binding_scope_en?: string
  max_fine_usd_millions?: string
  emphasis_personas?: string
  cert_record_source?: string
}

// '[0-9]' not a bare '*' — the broad pattern also matched
// compliance_xwalk_candidates_*.csv (a maintenance-pipeline artifact, not
// app data), which was being bundled into the build for nothing even though
// loadLatestCSV's own regex below always picked the right file at runtime
// (fixed 2026-07-16 — same collision already fixed on the Python/maintenance
// side in source_status.py, deprecation_sweep.py, and merge-xwalk-candidates.ts).
const modules = import.meta.glob('./compliance_[0-9]*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const validBodyTypes: BodyType[] = [
  'standardization_body',
  'technical_standard',
  'certification_body',
  'compliance_framework',
  'industry_alliance',
  'regulatory_body',
  'executive_order',
]

// ISO alpha-2 → full country name, derived from the canonical jurisdictions CSV.
// GB alias for United Kingdom is already emitted by the loader (compliance CSV
// uses GB; the jurisdiction CSV key is UK). PQC-REGION-* synthetic overlay tokens
// are not real country codes and stay inline here.
const COUNTRY_CODE_TO_NAME: Record<string, string> = {
  ...JURISDICTION_CODE_TO_NAME,
  'PQC-REGION-AU-AFRICA': 'African Union',
  'PQC-REGION-EU': 'European Union',
  'PQC-REGION-GLOBAL': 'Global',
}

function expandCountryToken(token: string): string {
  const trimmed = token.trim()
  // eslint-disable-next-line security/detect-object-injection
  return COUNTRY_CODE_TO_NAME[trimmed] ?? trimmed
}

const CURRENT_YEAR = new Date().getFullYear()

/**
 * Parse the earliest future (or latest historic) year out of a free-text deadline
 * string. Treats strings starting with "ongoing" / "annual" as year-less so that
 * parenthetical provenance like "Ongoing (GL-2004-2022)" does not fabricate a
 * 2004 deadline.
 */
function extractDeadlineYear(deadline: string): number | undefined {
  if (!deadline) return undefined
  const trimmed = deadline.trim().toLowerCase()
  if (trimmed.startsWith('ongoing') || trimmed.startsWith('annual')) return undefined
  // An explicit "YYYY-YYYY" range whose start year has already passed is a phased
  // mandate that is *in force now* (e.g. CNSA 2.0's 2027/2030/2031 NSS milestones).
  // Selecting the far endpoint would bucket it as a distant ('mid'/'long') deadline
  // and bury the active phase, so treat a straddling range as the current year.
  const range = deadline.replace(/[–—]/g, '-').match(/\b(20\d{2})-(20\d{2})\b/)
  if (range) {
    const start = parseInt(range[1], 10)
    const end = parseInt(range[2], 10)
    if (start <= CURRENT_YEAR && CURRENT_YEAR <= end) return CURRENT_YEAR
  }
  const matches = deadline.match(/\b(20\d{2})\b/g)
  if (!matches || matches.length === 0) return undefined
  const years = matches.map((m) => parseInt(m, 10)).sort((a, b) => a - b)
  const future = years.find((y) => y >= CURRENT_YEAR)
  return future ?? years[0]
}

/**
 * Classify a deadline into a phase bucket. Enables the UI deadline facet
 * without needing the CSV author to hand-assign a phase.
 *
 * - active:   no future deadline / ongoing / current year already reached
 * - imminent: within 12 months (deadlineYear - CURRENT_YEAR <= 1)
 * - near:     within ~3 years (2-3)
 * - mid:      within ~6 years (4-6)
 * - long:     beyond 6 years
 * - ongoing:  fallback when no year could be parsed and text says ongoing
 */
function classifyDeadline(deadline: string, year: number | undefined): DeadlinePhase {
  const text = (deadline || '').toLowerCase().trim()
  if (!year) {
    if (text.includes('immediate') || text.includes('active') || text.includes('in force'))
      return 'active'
    return 'ongoing'
  }
  const delta = year - CURRENT_YEAR
  if (delta <= 0) return 'active'
  if (delta <= 1) return 'imminent'
  if (delta <= 3) return 'near'
  if (delta <= 6) return 'mid'
  return 'long'
}

/**
 * The CSWP.39 tags of a row (owner decision D6). A blank cell is not classified yet, so the
 * tags are undefined. The explicit value "none" means classified, with no CSWP.39 stage
 * applying: an empty list, so it never shows as a tag.
 */
export function parseCswp39Tags(raw: string | undefined | null): string[] | undefined {
  // Split first: "none", "none;" and "none;cswp39:x" all name the same thing as a whole cell.
  const pieces = splitSemicolon(raw ?? '').filter((piece) => piece.length > 0)
  if (pieces.length === 0) return undefined
  return pieces.filter((piece) => piece.toLowerCase() !== 'none')
}

/** The line a view shows where the tags would be: null when there are tags to show as chips. */
export function cswp39Note(tags: string[] | undefined): string | null {
  if (tags === undefined) return 'Not classified yet'
  if (tags.length === 0) return 'No CSWP.39 stage applies'
  return null
}

/**
 * Turns one row of the compliance CSV into a framework, or null for a row without an id or a
 * label. Exported so the column readers can be tested on small fixture rows.
 */
export function mapComplianceRow(row: RawComplianceRow): ComplianceFramework | null {
  if (!row.id || !row.label) return null

  if (row.body_type && !validBodyTypes.includes(row.body_type as BodyType)) {
    throw new Error(`Invalid compliance body_type "${row.body_type}" for ${row.id}`)
  }
  // A blank is legacy "not classified", not an invalid enum token. Keep it in
  // the general framework bucket until the source row is reviewed.
  const bodyType = row.body_type ? (row.body_type as BodyType) : 'compliance_framework'

  const deadline = row.deadline || 'Ongoing'

  // Prefer the structured column; fall back to parsing the prose only for rows
  // that predate the WP-1.2 migration (deprecated rows keep their old shape).
  const deadlineDates = (row.deadline_dates || '')
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [y, ...rest] = part.split(':')
      // YYYY, or YYYY-MM when the source states the month (owner, 26 Nov 2026)
      const ym = /^(\d{4})(?:-(\d{2}))?$/.exec(y.trim())
      return {
        year: ym ? parseInt(ym[1], 10) : parseInt(y, 10),
        ...(ym?.[2] ? { month: parseInt(ym[2], 10) } : {}),
        label: rest.join(':').trim(),
      }
    })
    .filter((d) => Number.isFinite(d.year))
    // Sorted ascending HERE rather than trusted from the CSV. The migration
    // writes them in order, but a hand-edited row must not be able to make
    // deadlineDates[0] mean something other than "the first milestone" —
    // consumers index it directly, and an out-of-order row would silently
    // render a later date as the start.
    .sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0))

  const validKinds: DeadlineKind[] = ['fixed', 'phased', 'ongoing', 'none', 'unknown']
  const deadlineKind: DeadlineKind = validKinds.includes(row.deadline_kind as DeadlineKind)
    ? (row.deadline_kind as DeadlineKind)
    : 'unknown'

  // Earliest stated date drives the existing single-year consumers; the full
  // set is available via deadlineDates for the facet and timeline.
  // deadlineDates is sorted ascending above, so these are its two ends.
  const deadlineStart = deadlineDates.length > 0 ? deadlineDates[0].year : undefined
  const deadlineEnd =
    deadlineDates.length > 0 ? deadlineDates[deadlineDates.length - 1].year : undefined

  // deadlineYear keeps its original meaning — the EARLIEST date — because
  // existing consumers (sort, urgency badge, Assess/Report) read it as "the
  // next thing due". Callers that need the completion date want deadlineEnd.
  const deadlineYear = deadlineStart ?? extractDeadlineYear(deadline)
  const deadlinePhase = classifyDeadline(deadline, deadlineYear)

  return {
    id: row.id,
    label: row.label,
    description: row.description || '',
    industries: splitSemicolon(row.industries),
    countries: splitSemicolon(row.countries).map(expandCountryToken),
    requiresPQC: parseBoolYesNo(row.requires_pqc),
    pqcRequirement: ((): PQCRequirement => {
      const v = (row.requires_pqc || '').trim().toLowerCase()
      if (!v) return 'unknown'
      if (
        v === 'yes' ||
        v === 'no' ||
        v === 'partial' ||
        v === 'guidance' ||
        v === 'expected' ||
        v === 'unknown'
      ) {
        return v
      }
      throw new Error(`Invalid requires_pqc "${row.requires_pqc}" for ${row.id}`)
    })(),
    deadline,
    deadlineYear,
    deadlinePhase,
    deadlineDates,
    deadlineKind,
    deadlineStart,
    deadlineEnd,
    notes: row.notes || '',
    enforcementBody: row.enforcement_body || '',
    sourceOrganizationId: sourceOrganizationFor(row.enforcement_body)?.id,
    libraryRefs: splitSemicolon(row.library_refs),
    learnModules: splitSemicolon(row.learn_modules),
    timelineRefs: splitSemicolon(row.timeline_refs),
    bodyType,
    website: row.website?.trim() || undefined,
    trustedSourceId: row.trusted_source_id?.trim() || undefined,
    peerReviewed:
      (row.peer_reviewed?.toLowerCase() as ComplianceFramework['peerReviewed']) || undefined,
    vettingBody: row.vetting_body ? splitSemicolon(row.vetting_body) : undefined,
    websiteUrlQuality: row.website_url_quality || undefined,
    confidenceScore: ((): number | undefined => {
      const raw = (row.confidence_score || '').trim()
      if (!raw) return undefined
      const n = Number(raw)
      return Number.isFinite(n) ? n : undefined
    })(),
    cswp39Tags: parseCswp39Tags(row.cswp39_tags),
    naicsCodes: row.naics_codes ? splitSemicolon(row.naics_codes) : undefined,
    status: ((): ComplianceFramework['status'] => {
      const s = (row.status || '').trim().toLowerCase()
      if (s === 'deprecated' || s === 'obsolete') return s
      return 'active'
    })(),
    deprecatedAt: row.deprecated_at?.trim() || undefined,
    deprecatedReason: row.deprecated_reason?.trim() || undefined,
    relatedStandards: row.related_standards ? splitSemicolon(row.related_standards) : undefined,
    lastVerified: row.last_verified?.trim() || undefined,
    bindingStatus: parseBindingStatus(row.binding_status),
    allSectorsReviewed: parseAllSectorsReviewed(row.all_sectors_reviewed),
    bindingBasis: row.binding_basis?.trim() || undefined,
    bindingScope: row.binding_scope?.trim() || undefined,
    bindingScopeEn: row.binding_scope_en?.trim() || undefined,
    maxFineUsdMillions: ((): number | undefined => {
      const raw = (row.max_fine_usd_millions || '').trim()
      if (!raw) return undefined
      const n = Number(raw)
      return Number.isFinite(n) ? n : undefined
    })(),
    emphasisPersonas: ((): ComplianceFramework['emphasisPersonas'] => {
      const found = splitSemicolon(row.emphasis_personas).flatMap((token) => {
        const [persona, rank] = token.split(':')
        const n = Number(rank)
        return persona && Number.isFinite(n) ? [{ persona: persona.trim(), rank: n }] : []
      })
      return found.length ? found : undefined
    })(),
    certRecordSource: row.cert_record_source?.trim() || undefined,
  }
}

const { data: frameworks, metadata: parsedMetadata } = loadLatestCSV<
  RawComplianceRow,
  ComplianceFramework
>(modules, /compliance_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/, mapComplianceRow)

/**
 * All ACTIVE compliance frameworks from the latest compliance CSV. Deprecated /
 * obsolete rows are filtered out at load (DS-series self-containment rule). Use
 * `allComplianceFrameworks` if you need the unfiltered set for cross-reference
 * resolution or audit views.
 */
export const complianceFrameworks: ComplianceFramework[] = filterActive(
  frameworks as Array<ComplianceFramework & { status?: string }>
) as ComplianceFramework[]

/** `yes` → true, `no` → false, anything else (blank, unknown) → undefined (not reviewed). */
export function parseAllSectorsReviewed(raw: string | undefined): boolean | undefined {
  const v = raw?.trim().toLowerCase()
  if (v === 'yes') return true
  if (v === 'no') return false
  return undefined
}

/**
 * True once at least one framework carries a reviewed `binding_status`. The
 * Report's Binding / Guidance and drafts display switches on only then, so it
 * never shows a column of "Not yet classified" before the data exists. Read at
 * call time (not at load) so a test can set a status and put it back.
 */
export function bindingDataPresent(): boolean {
  return complianceFrameworks.some((fw) => fw.bindingStatus !== undefined)
}

/** Unfiltered set including deprecated/obsolete rows — for audits + cross-refs. */
export const allComplianceFrameworks: ComplianceFramework[] = frameworks

/** CSV file metadata (filename and date). */
export const complianceMetadata = parsedMetadata

// ── Regional taxonomy ───────────────────────────────────────────────────

export type RegionBloc =
  | 'North America'
  | 'Latin America'
  | 'European Union'
  | 'Europe (non-EU)'
  | 'United Kingdom'
  | 'Asia-Pacific'
  | 'Middle East'
  | 'Africa'
  | 'Global'
  | 'Other'

/**
 * Country name -> regulatory bloc for the /compliance region facet.
 *
 * DERIVED 2026-07-31 (WP-0.3) from the jurisdictions registry's own
 * `compliance_bloc` column. This used to be a hand-maintained literal of 66
 * country names kept separately from jurisdictions_*.csv, and the two drifted
 * exactly as two lists of the same thing do: 12 of those names had no
 * jurisdictions row at all, so no compliance row could ever resolve to them —
 * dead entries that read as coverage.
 *
 * Adding a country is now a one-row data change in the jurisdictions CSV, not
 * an edit in two files that must agree.
 *
 * The PQC-REGION-* synthetic overlay tokens stay inline: they are not real
 * jurisdictions, they are cross-cutting labels the compliance CSV uses.
 */
const COUNTRY_TO_REGION: Record<string, RegionBloc> = {
  ...(COUNTRY_NAME_TO_COMPLIANCE_BLOC as Record<string, RegionBloc>),
  Global: 'Global',
  'African Union': 'Africa',
}

/** Returns the regulatory bloc for a country string, or 'Other' if unknown. */
export function regionForCountry(country: string): RegionBloc {
  return COUNTRY_TO_REGION[country.trim()] ?? 'Other'
}

/**
 * Every deadline phase a framework legitimately belongs to.
 *
 * ADDED 2026-07-31 (WP-1.2). `deadlinePhase` is a single value derived from the
 * EARLIEST stated date, which is wrong for the 19 phased rows: filtering
 * "Long-term (>6y)" could never surface NIST IR 8547's 2035 disallow date,
 * because the row was filed under its 2030 deprecate date. Matching against
 * this set instead makes a phased framework reachable from every bucket it
 * actually has a milestone in.
 */
export function deadlinePhasesFor(fw: ComplianceFramework): DeadlinePhase[] {
  const dates = fw.deadlineDates ?? []
  if (dates.length === 0) return [fw.deadlinePhase]
  return [...new Set(dates.map((d) => classifyDeadline(fw.deadline, d.year)))]
}

/** All region blocs present in the current dataset, sorted for stable UI. */
export const REGION_BLOC_ORDER: RegionBloc[] = [
  'Global',
  'North America',
  'Latin America',
  'European Union',
  'Europe (non-EU)',
  'United Kingdom',
  'Asia-Pacific',
  'Middle East',
  'Africa',
  'Other',
]

/** Unique regions represented in the current frameworks data. */
export const availableRegions: RegionBloc[] = REGION_BLOC_ORDER.filter((region) =>
  frameworks.some((fw) => fw.countries.some((c) => regionForCountry(c) === region))
)

// ── Backward-compatible exports ─────────────────────────────────────────

/**
 * Maps compliance frameworks to IndustryComplianceConfig shape
 * for backward compatibility with the assessment wizard (Step 5).
 */
export function toIndustryComplianceConfig(fw: ComplianceFramework): IndustryComplianceConfig {
  return {
    category: 'compliance' as const,
    id: fw.id,
    label: fw.label,
    description: fw.description,
    industries: fw.industries,
    countries: fw.countries,
    complianceDeadline: fw.deadline,
    complianceNotes: fw.notes,
    allSectorsReviewed: fw.allSectorsReviewed,
  }
}

export const complianceAsIndustryConfigs: IndustryComplianceConfig[] = frameworks.map(
  toIndustryComplianceConfig
)

/**
 * Maps compliance frameworks to the COMPLIANCE_DB shape
 * for backward compatibility with assessment scoring.
 */
type ComplianceDBEntry = {
  requiresPQC: boolean
  deadline: string
  notes: string
} & ComplianceProvenance

/**
 * Where a framework's figures come from, carried from the catalog row into the
 * assessment result so an export can say how each deadline was sourced. Every
 * field is optional and only present when the row states it.
 */
export type ComplianceProvenance = Partial<
  Pick<
    ComplianceFramework,
    'website' | 'lastVerified' | 'bindingStatus' | 'bindingBasis' | 'deadlineKind'
  >
>

const PROVENANCE_FIELDS = [
  'website',
  'lastVerified',
  'bindingStatus',
  'bindingBasis',
  'deadlineKind',
] as const

function provenanceOf(row: ComplianceProvenance): ComplianceProvenance {
  const out: ComplianceProvenance = {}
  for (const key of PROVENANCE_FIELDS) {
    // eslint-disable-next-line security/detect-object-injection
    const value = row[key]
    // eslint-disable-next-line security/detect-object-injection
    if (value) (out as Record<string, unknown>)[key] = value
  }
  return out
}

/**
 * Collapse rows by `label`, resolving collisions deterministically.
 *
 * Some labels appear on more than one row (e.g. a `compliance_framework` row and a
 * `standardization_body` row both labelled "ANSSI"). A row that REQUIRES PQC wins
 * over one that does not, so the stronger obligation is never silently dropped by
 * CSV import order. Among rows with the SAME requiresPQC, the later one wins,
 * matching the prior Object.fromEntries last-wins for deadline/notes.
 *
 * EXPORTED so the behaviour can be tested against a fixture rather than against
 * live rows. It used to be pinned to whichever real framework happened to claim
 * requires_pqc=yes, and that pin has now had to move twice as the data got more
 * accurate — ANSSI on 2026-07-31, CRYPTREC on 2026-08-09. After the second move
 * no active duplicate-label pair claims 'yes' at all, so the live-data version of
 * the test could no longer distinguish "the merge works" from "everything is
 * false". A fixture can; the live values are pinned separately, as data.
 */
export function mergeFrameworksByLabel(
  rows: Array<
    Pick<ComplianceFramework, 'label' | 'requiresPQC' | 'deadline' | 'notes'> & ComplianceProvenance
  >
): Record<string, ComplianceDBEntry> {
  return rows.reduce<Record<string, ComplianceDBEntry>>((acc, fw) => {
    const existing = acc[fw.label]
    if (!existing || fw.requiresPQC || !existing.requiresPQC) {
      acc[fw.label] = {
        requiresPQC: fw.requiresPQC,
        deadline: fw.deadline,
        notes: fw.notes,
        ...provenanceOf(fw),
      }
    }
    return acc
  }, {})
}

export const complianceDB: Record<string, ComplianceDBEntry> = mergeFrameworksByLabel(frameworks)

/**
 * Canonical concept_id for a compliance framework — PR 3c.
 * Resolves via the concept_registry by (source_table, source_row_id).
 */
import { conceptIdForStoreKey } from './conceptRegistry'
export function conceptIdForFramework(fw: { id: string }): string | undefined {
  return conceptIdForStoreKey('compliance', fw.id)
}

/**
 * Soft lookup — returns undefined if the id is not in the active CSV.
 * Use this in learning modules to derive display names, deadlines, and
 * website URLs from the canonical source rather than hardcoding them.
 * Does NOT throw — callers should provide a fallback for graceful degradation.
 */
export function getFrameworkById(id: string): ComplianceFramework | undefined {
  return complianceFrameworks.find((f) => f.id === id)
}
