// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Landscape's data logic, kept out of the presentation: how the framework list is sorted and
 * filtered, what its date reads as, and how it groups into one card per jurisdiction (region
 * bloc). Pure, so the page and its tests share one copy.
 */
import {
  deadlinePhasesFor,
  regionForCountry,
  REGION_BLOC_ORDER,
  type ComplianceFramework,
  type DeadlinePhase,
  type PQCRequirement,
  type RegionBloc,
} from '@/data/complianceData'
import { resolveToNaicsSet } from '@/components/common/SectorFilter'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import { deadlineUrgency, extractYear, type DeadlineUrgency } from '@/utils/deadlineUrgency'

/** Remembers that a reader opened the full landscape (B+ remediation 4.6). */
export const FULL_LANDSCAPE_KEY = 'pqc-compliance-full-landscape'

export type FrameworkSortOption = 'name' | 'deadline' | 'finish'

export const FRAMEWORK_SORT_OPTIONS: { id: FrameworkSortOption; label: string }[] = [
  { id: 'deadline', label: 'Starts soonest' },
  // The two are different questions: "what bites next" and "what must I have FINISHED first".
  // A phased framework starting in 2030 and completing in 2035 sorts differently under each.
  { id: 'finish', label: 'Must finish first' },
  { id: 'name', label: 'Name A-Z' },
]

/** Deadline facet values; keep in sync with DeadlinePhase in complianceData.ts. */
export const DEADLINE_FILTER_OPTIONS: { id: 'All' | DeadlinePhase; label: string }[] = [
  { id: 'All', label: 'Any deadline' },
  { id: 'active', label: 'Active / in force' },
  { id: 'imminent', label: 'Imminent (≤1y)' },
  { id: 'near', label: 'Near-term (2-3y)' },
  { id: 'mid', label: 'Mid-term (4-6y)' },
  { id: 'long', label: 'Long-term (>6y)' },
  { id: 'ongoing', label: 'Ongoing / no year' },
]

/** Priority: yes/partial/expected (a PQC requirement, current or anticipated) → guidance → no. */
function pqcSortPriority(r: PQCRequirement): number {
  if (r === 'yes' || r === 'partial' || r === 'expected') return 0
  if (r === 'guidance') return 1
  return 2
}

/**
 * True when the record carries a PQC requirement signal: required (yes), required for part of its
 * scope (partial), or anticipated (expected, not yet codified). Only `yes` is a current
 * requirement; every count of these must say it includes the other two.
 */
export function hasPQCMandate(r: PQCRequirement): boolean {
  return r === 'yes' || r === 'partial' || r === 'expected'
}

export function sortFrameworks(items: ComplianceFramework[], sort: FrameworkSortOption) {
  return [...items].sort((a, b) => {
    if (sort === 'name') return a.label.localeCompare(b.label)
    // deadline: mandate tier first, then guidance, then no-mandate; within tier by year
    const pa = pqcSortPriority(a.pqcRequirement)
    const pb = pqcSortPriority(b.pqcRequirement)
    if (pa !== pb) return pa - pb
    // 'deadline' sorts by the FIRST stated milestone, 'finish' by the LAST. Rows with no stated
    // date sort last under either.
    const pick = (fw: ComplianceFramework) =>
      (sort === 'finish' ? fw.deadlineEnd : fw.deadlineStart) ?? extractYear(fw.deadline) ?? 9999
    const aYear = pick(a)
    const bYear = pick(b)
    if (aYear !== bYear) return aYear - bYear
    return a.label.localeCompare(b.label)
  })
}

/**
 * What the landscape shows for a framework's date. A publication date on non-binding guidance is
 * "Published <year>" with no urgency; only a deadline carries one (owner decision D7).
 */
export function deadlineReadout(fw: ComplianceFramework): {
  kind: 'deadline' | 'published' | 'none'
  text: string | null
  urgency: DeadlineUrgency
} {
  const line = frameworkDateLine(fw)
  if (line.kind === 'published') return { kind: 'published', text: line.text, urgency: 'ongoing' }
  if (line.kind === 'none') return { kind: 'none', text: null, urgency: 'ongoing' }
  return { kind: 'deadline', text: fw.deadline, urgency: deadlineUrgency(fw.deadline) }
}

/** The date as a row's meta line says it: a passed deadline is "date passed", never "overdue". */
export function deadlineLine(fw: ComplianceFramework): string | null {
  const readout = deadlineReadout(fw)
  if (!readout.text) return null
  return readout.urgency === 'overdue' && readout.kind === 'deadline'
    ? `${readout.text} — date passed`
    : readout.text
}

/** The PQC word a framework's row carries (a neutral category chip: colour is never the meaning). */
export function pqcRequirementWord(r: PQCRequirement): string {
  switch (r) {
    case 'yes':
      return 'Requires PQC'
    case 'partial':
      return 'PQC partial'
    case 'expected':
      return 'PQC expected'
    case 'guidance':
      return 'PQC guidance'
    default:
      return 'No PQC mandate yet'
  }
}

/** What each word means, for the hover note of its chip. */
export const PQC_WORD_NOTE: Record<string, string> = {
  'PQC partial': 'PQC required for some scope but not the whole framework',
  'PQC expected': 'PQC mandate anticipated but not yet codified',
  'PQC guidance': 'Framework publishes PQC guidance but does not mandate adoption',
}

/** The first three countries of a row, and how many more. */
export function countriesText(fw: ComplianceFramework): string {
  const shown = fw.countries.slice(0, 3).join(', ')
  return fw.countries.length > 3 ? `${shown} +${fw.countries.length - 3}` : shown
}

/**
 * One short paragraph per regulatory bloc: what PQC governance looks like there. It shows on the
 * jurisdiction's card once that card is picked, so a visitor from Brazil, Indonesia or Nigeria
 * gets context and not only a short list of matching rows.
 */
export const REGION_CONTEXT: Record<RegionBloc, { title: string; body: string }> = {
  'North America': {
    title: 'North America',
    body: 'US federal policy has several distinct scopes: CNSA 2.0 sets dated requirements for National Security Systems; Executive Order 14412 (June 2026) and OMB M-26-15 direct federal non-NSS agencies to transition prioritized key establishment by 31 Dec 2030 and signatures by 31 Dec 2031; and NIST IR 8547 (final, October 2026) sets the transition horizon for systems that follow NIST standards (quantum-vulnerable public-key algorithms deprecated after 2030 and disallowed after 2035). FIPS 140-3 (NIST CMVP) and FedRAMP carry certification and authorization weight. Canada (CCCS) cross-recognizes FIPS 140-3 and tracks NIST PQC for federal procurement.',
  },
  'European Union': {
    title: 'European Union',
    body: 'Layered framework: ENISA publishes the technical PQC guidance, EUCC is the cross-border certification scheme, and NIS2 + DORA + eIDAS 2.0 are the operative legal instruments (NIS2 and DORA impose cyber risk-management duties rather than fixed PQC deadlines). National authorities (ANSSI, BSI, AgID, RIA, NCSC-IE, CCB, A-SIT, NASK) transpose NIS2 and add country-specific PQC roadmaps.',
  },
  'Europe (non-EU)': {
    title: 'Europe (non-EU)',
    body: 'Mixed landscape: UK NCSC and Switzerland track EU PQC guidance closely. Norway (NSM) published a national roadmap in December 2026 with deadlines before 2028, 2031 and 2035 for entities under its security laws. Russia operates a separate national crypto regime (GOST via TC 26) with no Western PQC adoption. Turkey aligns partially with EU (KVKK / GDPR) but cryptography is BTK-regulated.',
  },
  'United Kingdom': {
    title: 'United Kingdom',
    body: 'NCSC publishes the UK Quantum-Safe Cryptography migration roadmap (2023-2035). Critical National Infrastructure operators are expected to publish PQC migration plans by 2028. Common Criteria evaluations are run via CCRA; FIPS 140-3 is widely required in cross-border procurement.',
  },
  'Asia-Pacific': {
    title: 'Asia-Pacific',
    body: 'Heterogeneous: Australia (ASD ISPEC 1) and Japan (METI/CRYPTREC) have explicit PQC tracks. South Korea (NIS) targets 2031 for critical systems. New Zealand (NZISM v4.0) requires government agencies to complete migration by 2035. Singapore (CSA), India (CERT-In), Indonesia (BSSN), Thailand (NCSA), Vietnam (MIC), Philippines (NPC) anchor to ISO 27001 + NIST. China and Hong Kong run separate national crypto regimes.',
  },
  'Middle East': {
    title: 'Middle East',
    body: 'Most jurisdictions anchor security obligations in national Personal Data Protection Laws (UAE, Saudi Arabia, Bahrain, Jordan) with ISO 27001 as the base technical standard. Israel (INCD) tracks NIST PQC closely. No region-wide PQC mandate yet; HNDL is the primary near-term concern for long-lived financial and government records.',
  },
  Africa: {
    title: 'Africa',
    body: 'The African Union Malabo Convention is the pan-continental harmonising instrument (entered into force 2023). National enforcement is country-by-country: NDPC (Nigeria), DPC (Egypt), ODPC (Kenya), Information Regulator (South Africa). PQC adoption is in advisory phase; the AU Cybersecurity Expert Group has flagged quantum-safe transition as a 2025+ priority.',
  },
  'Latin America': {
    title: 'Latin America',
    body: 'Data-protection laws dominate (LGPD in Brazil, Habeas Data 1581 in Colombia, Law 29733 in Peru, Law 18.331 in Uruguay, AAIP in Argentina) — most align with GDPR-style technical security obligations. Uruguay holds an EU adequacy decision. PQC mandates are not yet in force anywhere in the region; Brazil (ABIN) recommends protecting critical assets by the end of 2029 and completing the transition by 2035; tracking is via national CERTs and digital-government agencies.',
  },
  Global: {
    title: 'Global instruments',
    body: 'Cross-border frameworks operate above the national layer: ISO/IEC JTC 1/SC 27 standardizes PQC algorithms internationally, Common Criteria (CCRA) provides mutual-recognition of product evaluations, IETF integrates PQC into internet protocols (TLS, SSH, CMS, S/MIME), SWIFT CSP applies to wholesale banking, and PCI DSS to card payments.',
  },
  Other: {
    title: 'Other',
    body: 'Jurisdictions not yet classified into a regulatory bloc. If you see this label persisting, it usually means a country was added to the CSV without a corresponding entry in COUNTRY_TO_REGION — see src/data/complianceData.ts.',
  },
}

export interface LandscapeFilterState {
  org: string
  industry: string
  region: RegionBloc | 'All'
  /** Persona-default blocs, applied only while `region` is 'All'. */
  regionScope: readonly RegionBloc[]
  /** A deep-linked framework outside the default region stays visible: the link asked for it. */
  highlightId?: string | null
  country: string
  deadline: 'All' | DeadlinePhase
  search: string
  /** Ids the semantic search added to the lexical match, or null when it is not running. */
  semanticIds: ReadonlySet<string> | null
  showOnlyMine: boolean
  myFrameworks: readonly string[]
  sort: FrameworkSortOption
}

/**
 * Apply the reader's filters and the sort. `skipRegion` leaves the region and persona scope out,
 * so the jurisdiction cards can count every region while one is picked.
 */
export function filterFrameworks(
  source: ComplianceFramework[],
  f: LandscapeFilterState,
  { skipRegion = false }: { skipRegion?: boolean } = {}
): ComplianceFramework[] {
  let result = [...source]

  if (f.org !== 'All') result = result.filter((fw) => fw.enforcementBody === f.org)
  if (f.industry !== 'All') {
    // A resolved SET of NAICS codes, matching ANY: a value that names a sector spanning more than
    // one code (a deep link's `?ind=Technology`) reaches every row of it.
    const wanted = resolveToNaicsSet(f.industry)
    const want = wanted.length > 0 ? wanted : [f.industry]
    result = result.filter((fw) => (fw.naicsCodes ?? []).some((c) => want.includes(c)))
  }
  if (!skipRegion) {
    if (f.region !== 'All') {
      result = result.filter((fw) => fw.countries.some((c) => regionForCountry(c) === f.region))
    } else if (f.regionScope.length > 0) {
      result = result.filter(
        (fw) =>
          fw.id === f.highlightId ||
          fw.countries.some((c) => f.regionScope.includes(regionForCountry(c)))
      )
    }
  }
  if (f.country !== 'All') {
    // The lens can name several jurisdictions ("European Union,United States"): match any of them.
    const wanted = f.country.split(',').map((c) => c.trim())
    result = result.filter((fw) => fw.countries.some((c) => wanted.includes(c.trim())))
  }
  if (f.deadline !== 'All') {
    // Match on ANY stated date, so a phased framework is reachable from every bucket it belongs to.
    result = result.filter((fw) => deadlinePhasesFor(fw).includes(f.deadline as DeadlinePhase))
  }
  if (f.search.trim()) {
    const q = f.search.toLowerCase()
    result = result.filter((fw) => {
      const lexical =
        fw.label.toLowerCase().includes(q) ||
        fw.description.toLowerCase().includes(q) ||
        fw.enforcementBody.toLowerCase().includes(q)
      // The semantic supplement maps compliance chunks by metadata.id, which is `fw.id`.
      return lexical || Boolean(f.semanticIds && f.semanticIds.has(fw.id.toLowerCase()))
    })
  }
  if (f.showOnlyMine) result = result.filter((fw) => f.myFrameworks.includes(fw.id))

  return sortFrameworks(result, f.sort)
}

export interface JurisdictionSummary {
  region: RegionBloc
  /** Entries whose countries include this bloc. */
  total: number
  /** Entries that require, partly require or expect PQC. */
  pqc: number
}

/** One summary per region bloc that holds at least one entry, in the fixed bloc order. */
export function jurisdictionSummaries(frameworks: ComplianceFramework[]): JurisdictionSummary[] {
  const byRegion = new Map<RegionBloc, JurisdictionSummary>()
  for (const fw of frameworks) {
    const seen = new Set<RegionBloc>()
    for (const c of fw.countries) {
      const region = regionForCountry(c)
      if (seen.has(region)) continue
      seen.add(region)
      const entry = byRegion.get(region) ?? { region, total: 0, pqc: 0 }
      entry.total += 1
      if (hasPQCMandate(fw.pqcRequirement)) entry.pqc += 1
      byRegion.set(region, entry)
    }
  }
  return REGION_BLOC_ORDER.filter((r) => byRegion.has(r)).map((r) => byRegion.get(r)!)
}
