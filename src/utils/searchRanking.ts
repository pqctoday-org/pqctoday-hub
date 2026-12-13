// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared search provenance filtering, exact-match ranking, duplicate-title
 * disambiguation, and Glossary ranking helpers.
 *
 * Used by both UnifiedSearchService (⌘K Command Palette) and Glossary.tsx so
 * exact acronyms, standards identifiers, and disambiguated records behave
 * consistently across search surfaces.
 */
import { matchesAllWords } from './searchMatch'

export interface ProvenanceChunkLike {
  id: string
  source: string
  title: string
  content: string
  category?: string
  metadata?: Record<string, unknown>
}

const EXCLUDED_FILE_PATH_PATTERNS = [
  /(?:^|\/)(?:__tests__|__mocks__|fixtures|__fixtures__)\//i,
  /(?:\.test|\.spec)\.[cm]?[jt]sx?$/i,
  /(?:fixture|mock|stub)s?\.[cm]?[jt]sx?$/i,
]

const EXCLUDED_COMPONENT_PATTERNS = [/(?:fixture|mock|stub)s?$/i, /\.(?:test|spec)\b/i]

/**
 * Normalize an identifier or query for punctuation-insensitive exact/prefix
 * comparison: lowercase, collapse `.`, `-`, `_`, `/` and whitespace runs into
 * single spaces. Example: `"CSWP.39"` -> `"cswp 39"`, `"FIPS 140-3"` -> `"fips 140 3"`.
 */
export function normalizeSearchKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.\-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Expand letter-to-digit / letter-to-letter dot separators in standard IDs
 * (e.g. `"CSWP.39"` -> `"CSWP 39"`, `"NIST.CSWP.39"` -> `"NIST CSWP 39"`) while
 * preserving decimal version numbers like `"TLS 1.3"`, hybrid identifiers like
 * `"X25519MLKEM768"`, and CLI flags like `"--provider"`.
 */
export function expandPunctuatedQuery(query: string): string {
  return query
    .replace(/([a-zA-Z])\.(\d)/g, '$1 $2')
    .replace(/(\d)\.([a-zA-Z])/g, '$1 $2')
    .replace(/([a-zA-Z]{2,})\.([a-zA-Z]{2,})/g, '$1 $2')
}

/**
 * Provenance-based exclusion for test, mock, stub, and fixture chunks.
 *
 * Inspects chunk source provenance (`metadata.filePath`, `metadata.component`)
 * rather than running regexes over prose, so legitimate technical identifiers
 * like `X25519MLKEM768` or `--provider` are never touched.
 */
export function isExcludedByProvenance(
  chunk: Pick<ProvenanceChunkLike, 'id' | 'source' | 'title' | 'metadata'>
): boolean {
  const m = chunk.metadata
  if (!m) return false

  const filePath = typeof m.filePath === 'string' ? m.filePath.trim() : ''
  if (filePath && EXCLUDED_FILE_PATH_PATTERNS.some((re) => re.test(filePath))) {
    return true
  }

  const component = typeof m.component === 'string' ? m.component.trim() : ''
  if (component && EXCLUDED_COMPONENT_PATTERNS.some((re) => re.test(component))) {
    return true
  }

  return false
}

function sectionLabelFromFilePath(filePath: string): string | null {
  if (!filePath) return null
  if (/\/components\/.*Introduction\.tsx$/i.test(filePath)) return 'Introduction'
  if (/\/components\/.*Exercises\.tsx$/i.test(filePath)) return 'Exercises'
  if (/\/workshop\//i.test(filePath)) return 'Workshop'
  if (/\/data\//i.test(filePath)) return 'Reference'
  return null
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Strip provenance-leaked React component / data-file identifiers from
 * `module-content` chunks using `metadata.component` and `metadata.filePath`.
 *
 * Example: `"HSM & PQC Operations — HsmPqcIntroduction"` with
 * `metadata.component = "HsmPqcIntroduction"` becomes
 * `"HSM & PQC Operations — Introduction"`, and the leading
 * `Component: HsmPqcIntroduction` header line is removed from `content`.
 */
export function sanitizeChunkProvenance<T extends ProvenanceChunkLike>(chunk: T): T {
  if (chunk.source !== 'module-content') return chunk
  const m = chunk.metadata
  if (!m || typeof m.component !== 'string') return chunk
  const component = m.component.trim()
  if (!component) return chunk

  const filePath = typeof m.filePath === 'string' ? m.filePath.trim() : ''
  const escaped = escapeRegExp(component)

  const suffixRe = new RegExp(`\\s+[—–-]\\s+${escaped}(?:\\s*\\(data\\))?$`)
  let nextTitle = chunk.title
  if (suffixRe.test(nextTitle)) {
    const section = sectionLabelFromFilePath(filePath)
    nextTitle = nextTitle.replace(suffixRe, section ? ` — ${section}` : '')
  }

  const headerRe = new RegExp(`^(?:Component|Data):\\s*${escaped}\\r?\\n?`, 'm')
  const nextContent = chunk.content.replace(headerRe, '')

  if (nextTitle === chunk.title && nextContent === chunk.content) return chunk
  return {
    ...chunk,
    title: nextTitle,
    content: nextContent,
  }
}

function hasWholeWord(text: string, token: string): boolean {
  if (!text || !token) return false
  const escaped = escapeRegExp(token)
  const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i')
  return re.test(text)
}

/**
 * Extract the leading identifier from a structured title like
 * `"FIPS 140-3 — Security Requirements..."` -> `"FIPS 140-3"` or
 * `"ML-KEM (FIPS 203)"` -> `"ML-KEM"`.
 */
function leadingTitleSegment(title: string): string {
  const dashSplit = title.split(/\s+[—–:]\s+/)[0] ?? title
  const parenSplit = dashSplit.split(/\s+\(/)[0] ?? dashSplit
  return parenSplit.trim()
}

/**
 * Boost exact title, exact acronym, exact reference/tool ID, and whole-word
 * title matches while demoting short-query (<= 4 char) fuzzy/prefix noise
 * (e.g. `"KAT"` matching `"Nat Sakimura"` or `"Katie Arrington"`).
 */
export function computeExactMatchScore(
  query: string,
  chunk: Pick<ProvenanceChunkLike, 'source' | 'title' | 'content' | 'metadata'> | undefined,
  baseScore: number
): number {
  if (!chunk) return baseScore
  const qRaw = query.trim().toLowerCase()
  const qNorm = normalizeSearchKey(query)
  if (!qRaw) return baseScore

  const titleRaw = chunk.title.trim().toLowerCase()
  const titleNorm = normalizeSearchKey(chunk.title)
  const leadRaw = leadingTitleSegment(chunk.title).toLowerCase()
  const leadNorm = normalizeSearchKey(leadRaw)

  const m = chunk.metadata
  const acronymRaw = typeof m?.acronym === 'string' ? m.acronym.trim().toLowerCase() : ''
  const acronymNorm = acronymRaw ? normalizeSearchKey(acronymRaw) : ''
  const refRaw =
    typeof m?.referenceId === 'string'
      ? m.referenceId.trim().toLowerCase()
      : typeof m?.refId === 'string'
        ? m.refId.trim().toLowerCase()
        : ''
  const refNorm = refRaw ? normalizeSearchKey(refRaw) : ''
  const toolIdRaw = typeof m?.toolId === 'string' ? m.toolId.trim().toLowerCase() : ''
  const toolIdNorm = toolIdRaw ? normalizeSearchKey(toolIdRaw) : ''

  // 1. Exact match on title, acronym, referenceId/refId, or toolId
  const isExactTitle = titleRaw === qRaw || (qNorm.length > 0 && titleNorm === qNorm)
  const isExactAcronym =
    acronymRaw.length > 0 && (acronymRaw === qRaw || (qNorm.length > 0 && acronymNorm === qNorm))
  const isExactRef =
    refRaw.length > 0 && (refRaw === qRaw || (qNorm.length > 0 && refNorm === qNorm))
  const isExactTool =
    toolIdRaw.length > 0 && (toolIdRaw === qRaw || (qNorm.length > 0 && toolIdNorm === qNorm))

  if (isExactTitle || isExactAcronym || isExactRef || isExactTool) {
    // Primary authoritative / definitional sources (glossary, algorithms, library,
    // compliance, modules, business-center) edge ahead of secondary cross-refs.
    const primaryBonus =
      chunk.source === 'glossary' ||
      chunk.source === 'algorithms' ||
      chunk.source === 'library' ||
      chunk.source === 'compliance' ||
      chunk.source === 'modules' ||
      chunk.source === 'business-center'
        ? 30
        : 0
    return Math.max(baseScore, 25) * 4 + 120 + primaryBonus
  }

  // 2. Leading title segment exact match (e.g. "FIPS 140-3" in "FIPS 140-3 — Security Requirements...")
  if (leadRaw === qRaw || (qNorm.length > 0 && leadNorm === qNorm)) {
    return Math.max(baseScore, 15) * 2.5 + 55
  }

  // 3. Whole-word match in title or acronym
  const wholeWordInTitle =
    hasWholeWord(titleRaw, qRaw) ||
    (qNorm !== qRaw && hasWholeWord(titleNorm, qNorm)) ||
    (acronymRaw.length > 0 && hasWholeWord(acronymRaw, qRaw))

  if (wholeWordInTitle) {
    return baseScore * 1.6 + 20
  }

  // 4. Short-query (<= 4 chars) anti-noise demotion:
  // If a short acronym query like "KAT" matched only via fuzzy edit distance
  // ("Nat Sakimura") or prefix ("Katie Arrington") with no whole-word hit in
  // title, acronym, or content, strongly demote it.
  if (qRaw.length <= 4 && !hasWholeWord(chunk.content, qRaw)) {
    return baseScore * 0.2
  }

  return baseScore
}

export interface DisambiguatableResult {
  id: string
  source: string
  title: string
  content?: string
  category?: string
  metadata?: Record<string, unknown>
}

function extractTrailingNumber(id: string): string | null {
  const match = id.match(/-(\d+)$/)
  return match ? `#${match[1]}` : null
}

function extractRequirementSnippet(content: string | undefined): string | null {
  if (!content) return null
  const match = content.match(/^Requirement:\s*(.+)$/m)
  if (!match) return null
  const clean = match[1].trim().replace(/\s+/g, ' ')
  if (!clean) return null
  return clean.length > 48 ? `${clean.slice(0, 45).trimEnd()}…` : clean
}

function buildDisambiguationSuffix(item: DisambiguatableResult): string {
  const m = item.metadata
  const parts: string[] = []

  const assetClass = typeof m?.assetClass === 'string' ? m.assetClass.trim() : ''
  const section = typeof m?.section === 'string' ? m.section.trim() : ''
  const pillar = typeof m?.pillar === 'string' ? m.pillar.trim() : ''
  const num = extractTrailingNumber(item.id)

  if (section) parts.push(section)
  if (assetClass) parts.push(assetClass)
  if (!assetClass && !section && pillar) parts.push(pillar)
  if (num) parts.push(num)

  if (parts.length > 0) return parts.join(' · ')

  const req = extractRequirementSnippet(item.content)
  if (req) return req

  if (item.category) return item.category
  return item.source
}

/**
 * Disambiguate duplicate titles in a search result list by appending a concise
 * source/section/assetClass/item-number suffix. Never drops distinct records.
 */
export function disambiguateDuplicateTitles<T extends DisambiguatableResult>(results: T[]): T[] {
  const titleCounts = new Map<string, number>()
  for (const r of results) {
    titleCounts.set(r.title, (titleCounts.get(r.title) ?? 0) + 1)
  }

  const usedTitles = new Map<string, number>()
  return results.map((item) => {
    if ((titleCounts.get(item.title) ?? 0) <= 1) return item

    const suffix = buildDisambiguationSuffix(item)
    let candidate = `${item.title} (${suffix})`
    const seenCount = usedTitles.get(candidate) ?? 0
    usedTitles.set(candidate, seenCount + 1)
    if (seenCount > 0) {
      const req = extractRequirementSnippet(item.content)
      candidate = req
        ? `${item.title} (${suffix}: ${req})`
        : `${item.title} (${suffix} · ${seenCount + 1})`
    }
    return { ...item, title: candidate }
  })
}

export interface GlossaryRankable {
  term: string
  acronym?: string
  definition: string
}

/**
 * Match a Glossary term against a user query, supporting standard punctuated
 * queries like `"CSWP.39"` matching `"CSWP 39"`.
 */
export function matchesGlossaryQuery(
  haystack: ReadonlyArray<string | null | undefined>,
  query: string
): boolean {
  if (matchesAllWords(haystack, query)) return true
  const expanded = expandPunctuatedQuery(query)
  if (expanded !== query && matchesAllWords(haystack, expanded)) return true
  const qNorm = normalizeSearchKey(query)
  if (!qNorm) return true
  const normalizedHaystack = haystack
    .filter((s): s is string => typeof s === 'string' && s.length > 0)
    .map((s) => normalizeSearchKey(s))
  return matchesAllWords(normalizedHaystack, qNorm)
}

function glossaryMatchTier(term: GlossaryRankable, qRaw: string, qNorm: string): number {
  const nameRaw = term.term.trim().toLowerCase()
  const nameNorm = normalizeSearchKey(term.term)
  const acronymRaw = (term.acronym ?? '').trim().toLowerCase()
  const acronymNorm = acronymRaw ? normalizeSearchKey(acronymRaw) : ''

  // Tier 0: Exact term name match
  if (nameRaw === qRaw || (qNorm.length > 0 && nameNorm === qNorm)) return 0
  // Tier 1: Exact acronym match
  if (acronymRaw && (acronymRaw === qRaw || (qNorm.length > 0 && acronymNorm === qNorm))) return 1
  // Tier 2: Term or acronym starts with query
  if (
    nameRaw.startsWith(qRaw) ||
    (qNorm.length > 0 && nameNorm.startsWith(qNorm)) ||
    (acronymRaw &&
      (acronymRaw.startsWith(qRaw) || (qNorm.length > 0 && acronymNorm.startsWith(qNorm))))
  ) {
    return 2
  }
  // Tier 3: Whole-word match in term or acronym
  if (
    hasWholeWord(nameRaw, qRaw) ||
    (qNorm.length > 0 && hasWholeWord(nameNorm, qNorm)) ||
    (acronymRaw &&
      (hasWholeWord(acronymRaw, qRaw) || (qNorm.length > 0 && hasWholeWord(acronymNorm, qNorm))))
  ) {
    return 3
  }
  // Tier 4: Substring match in term or acronym
  if (
    nameRaw.includes(qRaw) ||
    (qNorm.length > 0 && nameNorm.includes(qNorm)) ||
    (acronymRaw && (acronymRaw.includes(qRaw) || (qNorm.length > 0 && acronymNorm.includes(qNorm))))
  ) {
    return 4
  }
  // Tier 5: Definition-only match
  return 5
}

/**
 * Rank filtered Glossary terms so exact term/acronym matches (e.g. `"CMVP"`,
 * `"FIPS 140-3"`, `"KAT"`, `"CSWP.39"`) always appear ahead of alphabetically
 * earlier terms that merely mention the query in their definition (e.g. `"ACVP"`).
 */
export function rankGlossaryTerms<T extends GlossaryRankable>(
  terms: ReadonlyArray<T>,
  query: string,
  focusTerm?: string
): T[] {
  const qRaw = query.trim().toLowerCase()
  const qNorm = normalizeSearchKey(query)
  if (!qRaw) return [...terms]

  const wantedFocus =
    focusTerm && query.trim().toLowerCase() === focusTerm.trim().toLowerCase()
      ? focusTerm.trim().toLowerCase()
      : ''
  const wantedFocusNorm = wantedFocus ? normalizeSearchKey(wantedFocus) : ''

  return [...terms].sort((a, b) => {
    if (wantedFocus) {
      const aFocus =
        a.term.trim().toLowerCase() === wantedFocus ||
        normalizeSearchKey(a.term) === wantedFocusNorm ||
        (a.acronym?.trim().toLowerCase() ?? '') === wantedFocus
      const bFocus =
        b.term.trim().toLowerCase() === wantedFocus ||
        normalizeSearchKey(b.term) === wantedFocusNorm ||
        (b.acronym?.trim().toLowerCase() ?? '') === wantedFocus
      if (aFocus !== bFocus) return aFocus ? -1 : 1
    }

    const tierDiff = glossaryMatchTier(a, qRaw, qNorm) - glossaryMatchTier(b, qRaw, qNorm)
    if (tierDiff !== 0) return tierDiff

    return a.term.localeCompare(b.term)
  })
}
