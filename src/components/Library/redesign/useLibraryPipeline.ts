// SPDX-License-Identifier: AGPL-3.0-only
/**
 * useLibraryPipeline — the shared filter + sort pipeline for the Library page.
 *
 * Lifted verbatim from the live LibraryView so the redesign has GUARANTEED
 * behavior parity (same category/org/geo/sector/tier/bookmark/cswp39/cert/
 * lifecycle/search filtering, the persona-narrow counterfactual + hidden-docs
 * counter, and the persona-preferred secondary sort). The redesign view owns
 * the URL/store state and passes it in; this hook owns the derivation only.
 */
import { useMemo } from 'react'
import {
  libraryData,
  LIBRARY_CATEGORIES,
  LIBRARY_PURPOSES,
  parseDateMs,
  type LibraryItem,
  type LibraryPurpose,
} from '@/data/libraryData'
import { maturityByRefId } from '@/data/maturityGovernanceData'
import { PERSONA_LIBRARY_CATEGORIES } from '@/data/personaConfig'
import { matchesGeoFilter } from '@/components/common/GeoFilter'
import { canonicalRegionCode, canonicalRegionCodes } from './libraryRegions'
import { matchesSectorFilter } from '@/components/common/SectorFilter'
import { matchesTrustTierFilter } from '@/components/common/TrustTierFilter'
import { matchesAlgorithmFamilyFilter } from '@/components/common/AlgorithmFamilyFilter'
import type { TrustTier } from '@/data/trustScore'
import type { SortOption } from '@/components/Library/SortControl'
import { emphasisRankFor } from '@/data/emphasisPersonas'
import type { PersonaId } from '@/data/learningPersonas'
import { matchesAllWords, tokenizeQuery } from '@/utils/searchMatch'

const URGENCY_ORDER: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 }

/** Canonical organization map — keep in sync with LibraryView's ORG_CANONICAL_MAP. */
export const ORG_CANONICAL_MAP: Record<string, string> = {
  'IETF LAMPS': 'IETF',
  'IETF CFRG': 'IETF',
  'IETF TLS': 'IETF',
  'IETF IPSECME': 'IETF',
  IETF: 'IETF',
  NIST: 'NIST',
  'NIST NCCoE': 'NIST',
  NSA: 'NSA',
  CISA: 'CISA',
  ANSSI: 'ANSSI',
  BSI: 'BSI',
  'UK NCSC': 'UK NCSC',
  ETSI: 'ETSI',
  ISO: 'ISO',
  'ISO/IEC': 'ISO',
  'European Commission': 'European Commission',
  'ASD Australia': 'ASD Australia',
  'Cloudflare Research': 'Cloudflare Research',
  'Open Quantum Safe': 'Open Quantum Safe',
  // ── Extended publishers (W3): variant spellings collapse to a canonical name ──
  'IETF TLS WG': 'IETF',
  'IETF LAMPS WG': 'IETF',
  'IETF PQUIP': 'IETF',
  'IETF PQUIP WG': 'IETF',
  'IETF IPSECME WG': 'IETF',
  'IETF COSE WG': 'IETF',
  'IETF OpenPGP WG': 'IETF',
  'IETF OAuth Working Group': 'IETF',
  'IETF SMIME WG': 'IETF',
  'IETF Individual Submission': 'IETF',
  'ETSI ISG QKD': 'ETSI',
  'ETSI TC CYBER WG QSC': 'ETSI',
  'ETSI ISG QSC': 'ETSI',
  'ETSI QSC': 'ETSI',
  'NIST CMVP': 'NIST',
  'Cybersecurity and Infrastructure Security Agency': 'CISA',
  'NCSC UK': 'UK NCSC',
  'UK National Cyber Security Centre': 'UK NCSC',
  ASD: 'ASD Australia',
  ACSC: 'ASD Australia',
  'Australian Signals Directorate': 'ASD Australia',
  'French National Cybersecurity Agency': 'ANSSI',
  'BSI Germany': 'BSI',
  'ISO/IEC JTC 1/SC 27': 'ISO',
  'CA/Browser Forum': 'CA/Browser Forum',
  '3GPP': '3GPP',
  IEEE: 'IEEE',
  'ITU-T SG17': 'ITU-T',
  'ASC X9': 'ANSI X9',
  'ANSI X9': 'ANSI X9',
  'OASIS PKCS11 Technical Committee': 'OASIS',
  'Trusted Computing Group': 'Trusted Computing Group',
  'Trusted Computing Group (TCG)': 'Trusted Computing Group',
  'Cloud Security Alliance': 'Cloud Security Alliance',
  ENISA: 'ENISA',
  'European Parliament': 'European Parliament',
  'Council of the EU': 'Council of the EU',
  GSMA: 'GSMA',
  KISA: 'KISA',
  HKMA: 'HKMA',
  MAS: 'MAS',
  'White House': 'White House',
  Cloudflare: 'Cloudflare Research',
  'OpenSSL Project': 'OpenSSL',
  'Ethereum Foundation': 'Ethereum Foundation',
  DigiCert: 'DigiCert',
  Thales: 'Thales',
  // ── Publisher spellings found unmapped in the 2026-11-14 catalogue ──
  'IETF Datatracker': 'IETF',
  'Individual submission (IETF-hosted)': 'IETF',
  'IETF TLS Working Group': 'IETF',
  'NIST CAVP': 'NIST',
  'CSRC | NIST': 'NIST',
  'NIST (usnistgov)': 'NIST',
  NCCoE: 'NIST',
  Microsoft: 'Microsoft',
  MicrosoftLearn: 'Microsoft',
  'Microsoft Research': 'Microsoft',
  'Amazon Web Services': 'Amazon Web Services',
  'Amazon Web Services, Inc.': 'Amazon Web Services',
  Google: 'Google',
  'Google Cloud': 'Google',
  'Google Cloud Documentation': 'Google',
  'US DoD': 'US DoD',
  'DoD CIO': 'US DoD',
  NIAP: 'NIAP',
  'PCI Security Standards Council': 'PCI SSC',
  NERC: 'NERC',
  'SAE ITC (ARINC)': 'SAE ITC (ARINC)',
}

/** Sentinel org value for documents authored only by organizations not in the
 *  canonical map — keeps them reachable via the org filter instead of vanishing. */
export const ORG_OTHER = 'Other'

/**
 * Trusted Sources registry ids that name the PUBLISHER of the documents they are
 * set on (checked against the 2026-11-14 catalogue: e.g. every `ietf-rfc-series`
 * row is an IETF RFC). Hosting sites (arXiv, IACR ePrint, GitHub) are not here —
 * they host other people's work. Used only when the author field names no mapped
 * organisation, so a row's own named publisher always wins.
 */
const ORG_BY_TRUSTED_SOURCE: Record<string, string> = {
  ietf: 'IETF',
  'ietf-rfc-series': 'IETF',
  'ietf-internet-drafts': 'IETF',
  'nist-csrc': 'NIST',
  nist: 'NIST',
  'nist-nccoe-migration-to-post-q': 'NIST',
  etsi: 'ETSI',
  'etsi-cyber': 'ETSI',
  enisa: 'ENISA',
  bsi: 'BSI',
  anssi: 'ANSSI',
  cisa: 'CISA',
  acsc: 'ASD Australia',
  '3gpp': '3GPP',
  gsma: 'GSMA',
  tcg: 'Trusted Computing Group',
  iso: 'ISO',
  'iso-iec-sc27': 'ISO',
  'ieee-sa': 'IEEE',
  ascx9: 'ANSI X9',
  'oqs-project': 'Open Quantum Safe',
  cloudflare: 'Cloudflare Research',
  microsoft: 'Microsoft',
  'amazon-aws': 'Amazon Web Services',
  google: 'Google',
  'dod-cio': 'US DoD',
  niap: 'NIAP',
  'pci-ssc': 'PCI SSC',
  nerc: 'NERC',
  'aeec-sae': 'SAE ITC (ARINC)',
  imo: 'IMO',
  unisig: 'UNISIG',
  'ethereum-foundation': 'Ethereum Foundation',
  'common-criteria-portal': 'CCRA',
}

/** IETF working-group spellings the map does not list one by one ("IETF emu WG"). */
const IETF_WG = /^IETF\s+\S+(\s+\S+)?\s+(WG|Working Group)$/i

/**
 * The canonical organisations a Library row belongs to, for the Organization
 * filter and its options: the author field's mapped names; failing that, the
 * publisher its `trusted_source_id` names; failing that, IETF for an RFC or
 * Internet-Draft. A row matching none of these is "Other" — including a row
 * with a blank author field, which used to be in no option at all.
 */
export function libraryCanonicalOrgs(
  item: Pick<LibraryItem, 'authorsOrOrganization' | 'trustedSourceId' | 'documentType'>
): string[] {
  const orgs = new Set<string>()
  for (const raw of (item.authorsOrOrganization ?? '').split(';')) {
    const token = raw.trim()
    if (!token) continue
    // eslint-disable-next-line security/detect-object-injection -- token is looked up, never written
    const canon = ORG_CANONICAL_MAP[token] ?? (IETF_WG.test(token) ? 'IETF' : undefined)
    if (canon) orgs.add(canon)
  }
  if (orgs.size === 0 && item.trustedSourceId) {
    const bySource = ORG_BY_TRUSTED_SOURCE[item.trustedSourceId]
    if (bySource) orgs.add(bySource)
  }
  if (orgs.size === 0 && /^(RFC|Internet-Draft)$/i.test((item.documentType ?? '').trim())) {
    orgs.add('IETF')
  }
  return orgs.size > 0 ? [...orgs] : [ORG_OTHER]
}

/** Effective "how recent is this" timestamp for newest-first ordering.
 *
 * Prefers lastUpdateDate, falling back to initialPublicationDate — add_row.py
 * only ever sets the latter, leaving lastUpdateDate blank for a freshly-added
 * stub row. Sorting on lastUpdateDate alone (the previous behavior) parses
 * that blank as an invalid date, which silently drops the row to the bottom
 * of "Newest first" and the Recently Changed carousel despite it being the
 * most recent addition to the catalog. Items with neither date sort last
 * (`0`), same as before this fix for any row that was already missing both. */
export function newestFirstMs(
  item: Pick<LibraryItem, 'lastUpdateDate' | 'initialPublicationDate' | 'addedAtMs'>
): number {
  // A document that has just joined the Library is recent here, whenever it was published: ordered
  // by its publication year, a 2017 paper added today fell below everything else.
  if (item.addedAtMs) return item.addedAtMs
  return parseDateMs(item.lastUpdateDate) ?? parseDateMs(item.initialPublicationDate) ?? 0
}

/** The document's OWN publication date — never the catalog's activity date.
 *
 * Deliberately has no lastUpdateDate fallback: that field records when the
 * catalog record was last touched, which for a reader browsing by publication
 * date is noise. A row with no publication date sorts last (`0`) rather than
 * borrowing an unrelated date and landing somewhere plausible-looking.
 *
 * Values may be partial ISO ("2019-04", "2000") where the publisher only states
 * a month or an edition year; Date.parse handles both, so ordering is unaffected. */
export function publishedMs(item: Pick<LibraryItem, 'initialPublicationDate'>): number {
  return parseDateMs(item.initialPublicationDate) ?? 0
}

/** Strip spaces, hyphens, and `#` so "PKCS #11", "PKCS-11", "PKCS#11", and
 *  "PKCS11" all normalize to the same string — a separator-insensitive
 *  fallback for the exact-substring search match above. Lowercase input
 *  expected (callers already lowercase before calling this). */
export function normalizeSearchText(text: string): string {
  return text.replace(/[\s\-#]/g, '')
}

/** The record fields the search box looks in (see matchesLibraryFilters). */
function libraryLexicalFields(item: LibraryItem): (string | null | undefined)[] {
  return [
    item.documentTitle,
    item.referenceId,
    item.shortDescription,
    item.authorsOrOrganization,
    item.documentType,
    item.documentStatus,
    item.algorithmFamily,
    item.securityLevels,
    item.protocolOrToolImpact,
    item.toolchainSupport,
    item.regionScope,
    item.dependencies,
    ...(item.categories ?? []),
    ...(item.applicableIndustries ?? []),
    ...(item.supersededByRefs ?? []),
    ...(item.replacesRefs ?? []),
  ]
}

/** Tier numbers for {@link libraryMatchRank}; lower is a better match. */
export const MATCH_RANK = {
  exact: 0,
  prefix: 1,
  inHeadlineOrId: 2,
  inTitle: 3,
  descriptionPhrase: 4,
  otherFields: 5,
  semanticOnly: 6,
} as const

/** The title up to its first separator ("FIPS 140-3 — Security Requirements…"
 *  → "FIPS 140-3", "SP 800-90B: Recommendation…" → "SP 800-90B"): what a reader
 *  means when they type a standard's number or short name. */
function titleHeadline(title: string): string {
  return title.split(/\s[—–-]\s|:\s/)[0] ?? title
}

/**
 * How closely a document matches a search query (lower is better; 0 when the
 * query has no meaningful word, so a sort on it changes nothing).
 *
 *   exact       — the query is the whole reference id, the whole title, or the
 *                 title's headline ("FIPS 140-3" → the FIPS 140-3 standard)
 *   prefix      — the title or reference id starts with the query
 *   inHeadlineOrId — the query appears inside the title's headline or the reference id
 *   inTitle     — the query appears later in the title (e.g. a certificate whose
 *                 holder line ends "(FIPS 140-3, Level 3)")
 *   descriptionPhrase — the query appears as a phrase in the short description
 *   otherFields — every word matches somewhere in the record's other metadata
 *   semanticOnly — only the semantic-search supplement found it
 *
 * All comparisons ignore case and the separators in "PKCS #11" / "PKCS-11" /
 * "PKCS11" (see {@link normalizeSearchText}). Callers use the rank as the primary
 * key of the "Best match" ordering and keep their date sort as the tie-breaker.
 */
export function libraryMatchRank(item: LibraryItem, query: string): number {
  if (tokenizeQuery(query).length === 0) return 0
  const nq = normalizeSearchText(query.trim().toLowerCase())
  if (!nq) return 0
  const nTitle = normalizeSearchText(item.documentTitle.toLowerCase())
  const nRef = normalizeSearchText(item.referenceId.toLowerCase())
  const nHeadline = normalizeSearchText(titleHeadline(item.documentTitle).toLowerCase())
  if (nq === nRef || nq === nTitle || nq === nHeadline) return MATCH_RANK.exact
  if (nTitle.startsWith(nq) || nRef.startsWith(nq)) return MATCH_RANK.prefix
  if (nHeadline.includes(nq) || nRef.includes(nq)) return MATCH_RANK.inHeadlineOrId
  if (nTitle.includes(nq)) return MATCH_RANK.inTitle
  if (
    item.shortDescription &&
    normalizeSearchText(item.shortDescription.toLowerCase()).includes(nq)
  )
    return MATCH_RANK.descriptionPhrase
  return matchesAllWords(libraryLexicalFields(item), query)
    ? MATCH_RANK.otherFields
    : MATCH_RANK.semanticOnly
}

export interface LibraryPipelineInput {
  activePurpose: LibraryPurpose | 'all' // coarse intent door, or 'all'
  activeCategory: string // 'All' or a LIBRARY_CATEGORIES value
  activeOrg: string // 'All' or a canonical org
  filterText: string
  geoFilter: string[]
  sectorFilter: string[]
  tierFilter: TrustTier[]
  algoFamilyFilter: string[]
  showOnlyLibraryBookmarks: boolean
  libraryBookmarks: string[]
  cswp39Only: boolean
  certRelevantOnly: boolean
  certRelevantIdSet: Set<string>
  lifecycleBucket: string // 'All' or a LifecycleLabel
  /** 'All' (or absent) or one research-topic id (`?topic=`). */
  topicFilter?: string
  sortBy: SortOption
  /** True when the reader picked the sort themselves (?sort= is present) rather
   *  than falling back to the persona default. Suppresses the persona re-sort. */
  sortExplicit: boolean
  selectedPersona: PersonaId | null
  prefsOff: boolean
  /** Set of referenceIds (lowercased) from the semantic-search union, or null. */
  semanticIdSet: Set<string> | null
}

export interface LibraryPipelineResult {
  activityItems: LibraryItem[]
  categoryInfo: { name: string; count: number; hasUpdates: boolean }[]
  /** Global per-purpose counts for the door bar (stable, ignore active purpose). */
  purposeInfo: { id: LibraryPurpose; count: number }[]
  filteredItems: LibraryItem[]
  sortedItems: LibraryItem[]
  /** New-or-updated documents the role narrowing hides. */
  newHiddenByPersonaCount: number
  /** Counts within the open purpose door (the whole catalogue for 'all'). */
  purposeCounts: { all: number; new: number; bookmarked: number; lifecycle: Map<string, number> }
  totalCount: number
  personaPreferredCategories: string[]
  personaPreferredActive: boolean
}

/** The filters that apply after the purpose door, category and persona
 *  narrowing — i.e. everything except the "narrow" step. */
export type LibraryFilterState = Pick<
  LibraryPipelineInput,
  | 'activeOrg'
  | 'filterText'
  | 'geoFilter'
  | 'sectorFilter'
  | 'tierFilter'
  | 'algoFamilyFilter'
  | 'showOnlyLibraryBookmarks'
  | 'libraryBookmarks'
  | 'cswp39Only'
  | 'certRelevantOnly'
  | 'certRelevantIdSet'
  | 'lifecycleBucket'
  | 'topicFilter'
  | 'semanticIdSet'
>

/** Pure form of the pipeline's post-narrow filter step. Exported so a deep link
 *  can test which single filter hides its target (libraryDeepLink.ts). */
export function matchesLibraryFilters(item: LibraryItem, f: LibraryFilterState): boolean {
  const {
    activeOrg,
    filterText,
    geoFilter,
    sectorFilter,
    tierFilter,
    algoFamilyFilter,
    showOnlyLibraryBookmarks,
    libraryBookmarks,
    cswp39Only,
    certRelevantOnly,
    certRelevantIdSet,
    lifecycleBucket,
    topicFilter,
    semanticIdSet,
  } = f
  if (activeOrg !== 'All' && !libraryCanonicalOrgs(item).includes(activeOrg)) return false
  if (geoFilter.length > 0) {
    // Raw tokens plus their canonical codes: a `United States` row matches the
    // `US` option, a `China` row the `CN` option (libraryRegions.ts).
    const rawRegions = (item.regionScope ?? '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
    const regionValues = [...new Set([...rawRegions, ...canonicalRegionCodes(item.regionScope)])]
    // Old shared links can carry a name (`geo=United States`); match it as its code.
    if (!matchesGeoFilter([...new Set(geoFilter.map(canonicalRegionCode))], regionValues))
      return false
  }
  if (sectorFilter.length > 0) {
    if (!matchesSectorFilter(sectorFilter, item.applicableIndustries ?? [])) return false
  }
  if (!matchesTrustTierFilter(tierFilter, 'library', item.referenceId)) return false
  if (algoFamilyFilter.length > 0) {
    const famValues = item.algorithmFamily
      ? item.algorithmFamily
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : []
    if (!matchesAlgorithmFamilyFilter(algoFamilyFilter, famValues)) return false
  }
  if (showOnlyLibraryBookmarks && !libraryBookmarks.includes(item.referenceId)) return false
  if (cswp39Only && !maturityByRefId.has(item.referenceId)) return false
  if (certRelevantOnly && !certRelevantIdSet.has(item.referenceId)) return false
  if (lifecycleBucket !== 'All' && item.lifecycleLabel !== lifecycleBucket) return false
  if (topicFilter && topicFilter !== 'All' && !item.researchTopics.includes(topicFilter))
    return false
  if (!filterText) return true
  const searchLower = filterText.toLowerCase()
  // Every meaningful word of the query may appear across the record's public,
  // user-meaningful metadata. Technical readers commonly search by publisher,
  // algorithm, protocol, security level, region, or an older dependency id —
  // not only by title.
  // A contiguous phrase that matched before still matches (see searchMatch.ts).
  if (matchesAllWords(libraryLexicalFields(item), filterText)) return true
  // Separator-insensitive fallback: "PKCS #11" (title), "PKCS-11" (reference_id),
  // and "PKCS#11" (prose) never contain the literal substring "pkcs11", so a
  // one-word query for a standard's number silently missed every one of those
  // three real spellings — the exact match above only ever passed by accident,
  // when a document's own text happened to also quote a no-separator form (an
  // "as PKCS11-UG" citation). Stripping spaces/hyphens/# from both sides before
  // comparing makes all four spellings equivalent, without touching the exact
  // match above (still tried first, so it never changes behavior it already had).
  const normalizedQuery = normalizeSearchText(searchLower)
  if (normalizedQuery) {
    const normalizedMatch =
      normalizeSearchText(item.documentTitle.toLowerCase()).includes(normalizedQuery) ||
      normalizeSearchText(item.referenceId.toLowerCase()).includes(normalizedQuery) ||
      (item.shortDescription &&
        normalizeSearchText(item.shortDescription.toLowerCase()).includes(normalizedQuery))
    if (normalizedMatch) return true
  }
  if (semanticIdSet && semanticIdSet.has(item.referenceId.toLowerCase())) return true
  return false
}

export function useLibraryPipeline(input: LibraryPipelineInput): LibraryPipelineResult {
  const {
    activePurpose,
    activeCategory,
    activeOrg,
    filterText,
    geoFilter,
    sectorFilter,
    tierFilter,
    algoFamilyFilter,
    showOnlyLibraryBookmarks,
    libraryBookmarks,
    cswp39Only,
    certRelevantOnly,
    certRelevantIdSet,
    lifecycleBucket,
    topicFilter,
    sortBy,
    sortExplicit,
    selectedPersona,
    prefsOff,
    semanticIdSet,
  } = input

  const activityItems = useMemo(
    () =>
      libraryData
        .filter((item) => item.status === 'New' || item.status === 'Updated')
        .sort((a, b) => newestFirstMs(b) - newestFirstMs(a)),
    []
  )

  // Category counts reflect the active purpose so the rail stays honest — when a
  // door is open, a category shows how many of ITS docs live behind that door.
  const categoryInfo = useMemo(() => {
    const base =
      activePurpose === 'all'
        ? libraryData
        : libraryData.filter((item) => item.purpose === activePurpose)
    return LIBRARY_CATEGORIES.map((name) => {
      const items = base.filter((item) => item.categories.includes(name))
      return {
        name,
        count: items.length,
        hasUpdates: items.some((item) => item.status === 'New' || item.status === 'Updated'),
      }
    })
  }, [activePurpose])

  // Quick-view and lifecycle counts share the categories' denominator: the
  // documents behind the open purpose door. They used to count the whole
  // catalogue while the categories counted the door, so "New & updated (20)"
  // could open a list of 2.
  const purposeCounts = useMemo(() => {
    const pool =
      activePurpose === 'all'
        ? libraryData
        : libraryData.filter((item) => item.purpose === activePurpose)
    const bookmarkSet = new Set(libraryBookmarks)
    const lifecycle = new Map<string, number>()
    for (const item of pool)
      lifecycle.set(item.lifecycleLabel, (lifecycle.get(item.lifecycleLabel) ?? 0) + 1)
    return {
      all: pool.length,
      new: pool.filter((item) => item.status === 'New' || item.status === 'Updated').length,
      bookmarked: pool.filter((item) => bookmarkSet.has(item.referenceId)).length,
      lifecycle,
    }
  }, [activePurpose, libraryBookmarks])

  // Door counts are global (independent of the active purpose) so the bar is stable.
  const purposeInfo = useMemo(
    () =>
      LIBRARY_PURPOSES.map((id) => ({
        id,
        count: libraryData.filter((item) => item.purpose === id).length,
      })),
    []
  )

  const personaPreferredCategories = useMemo<string[]>(() => {
    if (prefsOff) return []
    if (!selectedPersona) return []
    return PERSONA_LIBRARY_CATEGORIES[selectedPersona] ?? [] // eslint-disable-line security/detect-object-injection
  }, [selectedPersona, prefsOff])

  // The Certification starter set is a fixed, hand-picked list: narrowing it to the
  // role's categories would silently hide most of it (FIPS 203-205 and SP 800-208
  // are not in the cert role's categories), so the quick view is exempt.
  const personaPreferredActive =
    personaPreferredCategories.length > 0 && activeCategory === 'All' && !certRelevantOnly

  const matchesAllButNarrow = (item: LibraryItem): boolean => matchesLibraryFilters(item, input)

  const filteredItems = useMemo(() => {
    return libraryData.filter((item) => {
      if (activePurpose !== 'all' && item.purpose !== activePurpose) return false
      if (activeCategory !== 'All') {
        if (!item.categories.includes(activeCategory)) return false
      } else if (personaPreferredActive && !filterText) {
        const hit = item.categories?.some((c) => personaPreferredCategories.includes(c))
        if (!hit) return false
      }
      return matchesAllButNarrow(item)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activePurpose,
    activeCategory,
    activeOrg,
    geoFilter,
    sectorFilter,
    filterText,
    semanticIdSet,
    showOnlyLibraryBookmarks,
    libraryBookmarks,
    cswp39Only,
    certRelevantOnly,
    certRelevantIdSet,
    lifecycleBucket,
    topicFilter,
    tierFilter,
    algoFamilyFilter,
    personaPreferredActive,
    personaPreferredCategories,
  ])

  const newHiddenByPersonaCount = useMemo(() => {
    if (!personaPreferredActive) return 0
    const visibleIds = new Set(filteredItems.map((i) => i.referenceId))
    const noNarrow = libraryData.filter((item) => {
      if (activePurpose !== 'all' && item.purpose !== activePurpose) return false
      if (activeCategory !== 'All' && !item.categories.includes(activeCategory)) return false
      return matchesAllButNarrow(item)
    })
    return noNarrow.filter(
      (i) => (i.status === 'New' || i.status === 'Updated') && !visibleIds.has(i.referenceId)
    ).length
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personaPreferredActive, filteredItems, activeCategory, activePurpose])

  // With ?prefs=off the list is every document in the sort the reader sees ("most linked first"),
  // so the role's categories do not float to the top either.
  const preferredCategories = useMemo(() => {
    if (prefsOff || !selectedPersona) return []
    return PERSONA_LIBRARY_CATEGORIES[selectedPersona] ?? [] // eslint-disable-line security/detect-object-injection
  }, [selectedPersona, prefsOff])

  const sortedItems = useMemo(() => {
    const items = [...filteredItems]
    switch (sortBy) {
      case 'roleRelevance':
        items.sort((a, b) => {
          const aRank =
            emphasisRankFor(a.emphasisPersonas, selectedPersona) ?? Number.MAX_SAFE_INTEGER
          const bRank =
            emphasisRankFor(b.emphasisPersonas, selectedPersona) ?? Number.MAX_SAFE_INTEGER
          if (aRank !== bRank) return aRank - bRank
          return publishedMs(b) - publishedMs(a)
        })
        break
      case 'relevance':
        // Publication date is the tie-breaker; the match ranking is applied last.
        items.sort((a, b) => publishedMs(b) - publishedMs(a))
        break
      case 'newest':
        items.sort((a, b) => newestFirstMs(b) - newestFirstMs(a))
        break
      case 'published':
        items.sort((a, b) => publishedMs(b) - publishedMs(a))
        break
      case 'name':
        items.sort((a, b) => a.documentTitle.localeCompare(b.documentTitle))
        break
      case 'referenceId':
        items.sort((a, b) =>
          a.referenceId.localeCompare(b.referenceId, undefined, { numeric: true })
        )
        break
      case 'urgency':
        items.sort(
          (a, b) =>
            (URGENCY_ORDER[a.migrationUrgency] ?? 99) - (URGENCY_ORDER[b.migrationUrgency] ?? 99)
        )
        break
      case 'mostCited':
        items.sort((a, b) => {
          const aCount = a.citationCount ?? 0
          const bCount = b.citationCount ?? 0
          if (bCount !== aCount) return bCount - aCount
          // Tie-break on the effective date: a blank lastUpdateDate parsed as NaN
          // and broke the comparator for half the catalogue.
          return newestFirstMs(b) - newestFirstMs(a)
        })
        break
    }
    // Persona-preferred categories float to the top only while the reader is on
    // the persona's DEFAULT ordering. Once they pick a sort themselves, this
    // second pass would re-order the whole list underneath their choice — the
    // list still ordered by date within each group, but visibly interleaved, so
    // the sort control reads as broken. An explicit choice wins outright.
    if (sortBy === 'relevance') {
      // Best match first. The sort is stable, so documents of equal match quality
      // keep the publication-date order set above (and the role float is skipped:
      // a search is about the words typed, not the reader's role).
      const rank = new Map(items.map((i) => [i, libraryMatchRank(i, filterText)]))
      items.sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0))
    } else if (sortBy !== 'roleRelevance' && preferredCategories.length > 0 && !sortExplicit) {
      items.sort((a, b) => {
        const aMatch = a.categories?.some((c) => preferredCategories.includes(c)) ? 0 : 1
        const bMatch = b.categories?.some((c) => preferredCategories.includes(c)) ? 0 : 1
        return aMatch - bMatch
      })
    }
    return items
  }, [filteredItems, sortBy, sortExplicit, preferredCategories, filterText, selectedPersona])

  return {
    activityItems,
    categoryInfo,
    purposeInfo,
    filteredItems,
    sortedItems,
    newHiddenByPersonaCount,
    purposeCounts,
    totalCount: libraryData.length,
    personaPreferredCategories,
    personaPreferredActive,
  }
}
