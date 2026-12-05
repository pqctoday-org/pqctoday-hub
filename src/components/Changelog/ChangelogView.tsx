// SPDX-License-Identifier: AGPL-3.0-only
import { useState, useMemo, useEffect, type ComponentType } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  FileText,
  Plus,
  Sparkles,
  Bug,
  Database,
  Shield,
  Briefcase,
  Code2,
  Network,
  FlaskConical,
  BadgeCheck,
  Wrench,
  Compass,
  Heart,
  ClipboardCheck,
  ChevronDown,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getCurrentVersion } from '../../store/useVersionStore'
import { usePersonaStore } from '../../store/usePersonaStore'
import {
  ALL_CHANGELOG_VERSIONS,
  HAS_DATA_SECTIONS,
  HAS_SECURITY_SECTIONS,
  type ChangelogVersion,
  type ChangelogSection,
} from '../../utils/changelogParser'
import { sortCSVFiles } from '../../data/csvUtils'
import { SPONSORS } from '@/data/sponsors'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { formatDate } from '@/lib/format'
import { StickerCard } from '@/components/storybook'
import {
  BlockFrame,
  Chip,
  Heading,
  LensBar,
  ListFooter,
  NoticeLine,
  PageHeader,
  RecordList,
  ViewToggle,
  useActiveSection,
  useRouterHash,
  type ActiveFilter,
  type FacetColumnGroup,
  type FacetOption,
  type ShapeSection,
} from '@/components/grammar'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ListPageFrame } from '@/components/shared/ListPageFrame'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { PERSONAS } from '@/data/learningPersonas'

type FilterType = 'added' | 'changed' | 'fixed' | 'data' | 'security'

// ── Section display config ────────────────────────────────────────────────────

const SECTION_CONFIG = {
  added: { label: 'New Features', Icon: Plus, textClass: 'text-success-legible' },
  changed: { label: 'Improvements', Icon: Sparkles, textClass: 'text-primary' },
  fixed: { label: 'Bug Fixes', Icon: Bug, textClass: 'text-warning' },
  data: { label: 'Data Updates', Icon: Database, textClass: 'text-status-info' },
  security: { label: 'Security', Icon: Shield, textClass: 'text-status-error' },
  other: { label: 'Other', Icon: FileText, textClass: 'text-muted-foreground' },
} as const

// ── Persona / view config for impact badges ──────────────────────────────────

type IconComponent = ComponentType<{ size?: number; className?: string }>

const PERSONA_CONFIG: Record<string, { label: string; Icon: IconComponent }> = {
  executive: { label: 'Executive', Icon: Briefcase },
  grc: { label: 'GRC', Icon: ClipboardCheck },
  developer: { label: 'Developer', Icon: Code2 },
  architect: { label: 'Architect', Icon: Network },
  researcher: { label: 'Researcher', Icon: FlaskConical },
  'cert-engineer': { label: 'Certification', Icon: BadgeCheck },
  ops: { label: 'Ops', Icon: Wrench },
  curious: { label: 'Curious', Icon: Compass },
}

const VIEW_LABELS: Record<string, string> = {
  '/timeline': 'Timeline',
  '/playground': 'Playground',
  '/playground/tpm-playground': 'TPM 2.0 Playground',
  '/playground/cacp': 'KMIP 3.0 Playground',
  '/playground/hsm': 'PKCS#11 Playground',
  '/openssl': 'OpenSSL Studio',
  '/compliance': 'Compliance',
  '/learn': 'Learn',
  '/migrate': 'Migrate',
  '/assess': 'Assess',
  '/threats': 'Threats',
  '/algorithms': 'Algorithms',
  '/library': 'Library',
  '/business': 'Command Center',
  '/learn/cc-eucc-certification': 'Common Criteria, EUCC & eIDAS Certification',
  '/learn/pki-enrollment-protocols': 'PKI Enrollment',
  '/learn/automotive-pqc': 'Automotive PQC',
  '/navigate': 'Navigate',
}

/** A page address as the words a reader knows it by; an address with no name of its own reads as its last segment. */
const PAGE_WORDS: Record<string, string> = {
  '/': 'Home',
  '/terms': 'Terms',
  '/about': 'About',
  '/faq': 'FAQ',
  '/sponsor': 'Sponsor',
  '/revisions': 'Revisions',
  '/changelog': 'Changelog',
  '/editorial-independence': 'Editorial independence',
  '/explore': 'Explore',
  '/leaders': 'Community',
  '/patents': 'Patents',
  '/report': 'Report',
}
const pageWords = (path: string): string => {
  if (Object.hasOwn(VIEW_LABELS, path)) return VIEW_LABELS[path]
  if (Object.hasOwn(PAGE_WORDS, path)) return PAGE_WORDS[path]
  const last = path.split('/').filter(Boolean).pop() ?? path
  const words = last.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const monthOf = (date: string): string => date.slice(0, 7)
const monthWords = (month: string): string => formatDate(`${month}-01`, 'month', { utc: true })

// ── Data Freshness ───────────────────────────────────────────────────────────

const CSV_PATHS = Object.keys(import.meta.glob('../../data/*.csv'))

const FRESHNESS_CATEGORIES = [
  { label: 'Compliance', prefix: 'compliance_' },
  { label: 'Algorithms', prefix: 'pqc_complete_algorithm_reference_' },
  { label: 'Software', prefix: 'pqc_product_catalog_' },
  { label: 'Timeline', prefix: 'timeline_' },
  { label: 'Library', prefix: 'library_' },
]

interface FreshnessEntry {
  label: string
  date: Date | null
}

// Freshness only needs each category's newest filename/date, not parsed CSV
// content, but `sortCSVFiles` (the same date-desc/revision-desc sort every
// CSV loader in the app uses) expects a modules-shaped record — pass
// placeholder content since it's never read.
const DATA_FRESHNESS: FreshnessEntry[] = FRESHNESS_CATEGORIES.map(({ label, prefix }) => {
  const matchingPaths = CSV_PATHS.filter((p) => (p.split('/').pop() ?? '').startsWith(prefix))
  const modules = Object.fromEntries(matchingPaths.map((p) => [p, '']))
  const dateRegex = new RegExp(`${prefix}(\\d{2})(\\d{2})(\\d{4})(?:_r(\\d+))?\\.csv$`)
  const [latest] = sortCSVFiles(modules, dateRegex)
  return { label, date: latest?.date ?? null }
})

const now = Date.now()

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatChangelogDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr
  return formatDate(dateStr, 'day', { relative: false })
}

// Strip inline code spans and markdown links from a title so it reads as plain
// prose in the collapsed view. Full markdown still renders inside `Show details`.
function cleanTitle(title: string): string {
  return title
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [text](url) → text
    .replace(/`([^`]+)`/g, '$1') // `code` → code
    .replace(/\s+/g, ' ')
    .trim()
}

interface ChangelogDateGroup {
  date: string
  versions: ChangelogVersion[]
}

function groupVersionsByDate(versions: ChangelogVersion[]): ChangelogDateGroup[] {
  const groups: ChangelogDateGroup[] = []
  for (const v of versions) {
    const last = groups[groups.length - 1]
    if (last && last.date === v.date) {
      last.versions.push(v)
    } else {
      groups.push({ date: v.date, versions: [v] })
    }
  }
  return groups
}

// Section type ordering for merged display (matches the legend on the filter bar).
const SECTION_ORDER: ChangelogSection['type'][] = [
  'added',
  'changed',
  'fixed',
  'data',
  'security',
  'other',
]

function mergeSections(versions: ChangelogVersion[]): ChangelogSection[] {
  const buckets = new Map<ChangelogSection['type'], ChangelogSection['entries']>()
  for (const v of versions) {
    for (const s of v.sections) {
      const existing = buckets.get(s.type) ?? []
      buckets.set(s.type, existing.concat(s.entries))
    }
  }
  return SECTION_ORDER.filter((t) => buckets.has(t)).map((t) => ({
    type: t,
    entries: buckets.get(t) ?? [],
  }))
}

// ── Component ─────────────────────────────────────────────────────────────────

// Per-persona keyword sets — used by the "For me" filter to surface entries
// that aren't explicitly tagged via `[persona:X]` but mention work in that
// persona's wheelhouse. Explicit tags always take precedence.
//
// Coverage rationale (post-2026-05-21 audit pass):
// - Existing CHANGELOG is ~1,150 entries; only ~25 have explicit persona tags.
//   The keyword regex bridges the gap so a persona-filtered view still
//   surfaces relevant historic work.
// - Terms chosen from the actual corpus, not abstract role descriptions.
//   Examples: "PROV-DM" + "corpus" + "embeddings" + "trust-engine" are
//   researcher concerns because researchers use those for citation chains;
//   "CI" / "vitest" / "lint" / "tsconfig" are developer concerns because
//   they touch the build pipeline; "CSV" / "scrape" / "catalog refresh" are
//   ops concerns because they're the data plumbing that feeds dashboards.
export const PERSONA_KEYWORDS: Record<string, RegExp> = {
  executive:
    /\b(compliance|regulatory|governance|board|roadmap|policy|NIST|ANSSI|BSI|CNSA|FIPS 140|deadline|business case|audit|framework|enforcement|stakeholder)\b/i,
  // grc (added 2026-09-29; the 2026-09-07 split never reached this page): the
  // obligations, evidence and assurance vocabulary of the GRC changelog entries.
  grc: /\b(obligation|obligations register|evidence|assurance|risk register|control|checklist|audit|vendor risk|vendor scorecard|applicability|exceptions? register|closure)\b/i,
  developer:
    /\b(API|SDK|library|code|playground|openssl|WASM|JOSE|COSE|JWT|workshop|tool|algorithm|implementation|TLS|liboqs|vitest|Playwright|TypeScript|test|lint|tsconfig|webpack|vite|CI|GitHub Action|workflow)\b/i,
  architect:
    /\b(PKI|certificate|hybrid|agility|architecture|design|HSM|TPM|protocol|hierarchy|enrollment|composite|X\.509|PKCS#?11|module structure|provider|crypto-agility|key management|KMS|root of trust)\b/i,
  researcher:
    /\b(spec|RFC|draft|KAT|ACVP|FIPS 203|FIPS 204|FIPS 205|test vector|cryptanalysis|attack|paper|PROV-DM|provenance|corpus|RAG|embeddings|attestation|trust score|trust engine|trust-engine|trust tier|OSCAL|CBOM|enrichment|xwalk|crosswalk|concept registry)\b/i,
  'cert-engineer':
    /\b(FIPS 140-3|CMVP|CAVP|ACVP|ACVTS|Common Criteria|EUCC|certification|validation|self-test|known-answer|KAT|entropy|SP 800-90B|conformance)\b/i,
  ops: /\b(deploy|deployment|runtime|infrastructure|operations|rotate|monitoring|telemetry|incident|migration|CSV|scrape|catalog refresh|data refresh|fleet|cert rotation|HSM firmware|ETL)\b/i,
  curious:
    /\b(landing|explore|intro|overview|basics|simplified|story|getting started|learn|persona|plain.language|three[- ]?step|teaser|orientation|on.ramp)\b/i,
}

const PAGE_SIZE = 25

/** The release facets the page offers, in the order of the section legend. */
const TYPE_FACETS: FacetOption[] = [
  { slug: 'added', label: SECTION_CONFIG.added.label },
  { slug: 'changed', label: SECTION_CONFIG.changed.label },
  { slug: 'fixed', label: SECTION_CONFIG.fixed.label },
  ...(HAS_DATA_SECTIONS ? [{ slug: 'data', label: SECTION_CONFIG.data.label }] : []),
  ...(HAS_SECURITY_SECTIONS ? [{ slug: 'security', label: SECTION_CONFIG.security.label }] : []),
]

export const ChangelogView = () => {
  const version = getCurrentVersion()
  const phoneGutter = usePhoneGutter()
  const isPhone = useIsMobileShell()
  const forYou = usePersonaForYou('/changelog')
  const hash = useRouterHash()
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const release = params.get('release') ?? ''
  const typeParam = params.get('type')
  const typeFilter: FilterType | null = TYPE_FACETS.some((f) => f.slug === typeParam)
    ? (typeParam as FilterType)
    : null
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const [highlightedVersion, setHighlightedVersion] = useState<string | null>(null)

  const personaOnly = params.get('for-role') === '1'
  const [showDetails, setShowDetails] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})

  const setFilterParam = (key: string, value: string) => {
    const next = new URLSearchParams(location.search)
    if (value) next.set(key, value)
    else next.delete(key)
    navigate(
      { search: next.toString(), hash: location.hash },
      { replace: true, preventScrollReset: true }
    )
  }

  const { text: searchQuery, update: updateSearch } = useUrlBackedText(
    params.get('q') ?? '',
    (query) => setFilterParam('q', query)
  )

  const personaKeyword =
    personaOnly && selectedPersona
      ? // eslint-disable-next-line security/detect-object-injection
        (PERSONA_KEYWORDS[selectedPersona] ?? null)
      : null

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredVersions = useMemo(() => {
    const versions = release
      ? ALL_CHANGELOG_VERSIONS.filter((entry) => entry.version === release)
      : ALL_CHANGELOG_VERSIONS
    return versions
      .map((v) => ({
        ...v,
        sections: v.sections
          .filter((s) => (typeFilter ? s.type === typeFilter : true))
          .map((s) => {
            let entries = s.entries
            if (personaOnly && selectedPersona) {
              entries = entries.filter((e) => {
                if (e.meta.personas.includes(selectedPersona)) return true
                if (e.meta.personas.length > 0) return false
                if (personaKeyword && personaKeyword.test(`${e.title} ${e.body}`)) return true
                return false
              })
            }
            if (normalizedQuery) {
              entries = entries.filter((e) =>
                `${e.title} ${e.body}`.toLowerCase().includes(normalizedQuery)
              )
            }
            return { ...s, entries }
          })
          .filter((s) => s.entries.length > 0),
      }))
      .filter((v) => v.sections.length > 0)
  }, [typeFilter, personaOnly, selectedPersona, personaKeyword, normalizedQuery, release])

  // B+ remediation 4.1 (2026-08-10). The "For me" control was a keyword regex
  // presented to the reader as a filter: only ~25 of ~1,150 entries carry an
  // explicit [persona:X] tag, so the overwhelming majority of what it returned
  // was a GUESS, and the control said nothing about that. "This is an accuracy
  // fix before it is a usability one: the current control tells the reader
  // something untrue about what it is doing."
  //
  // Retro-tagging 1,150 historical entries is not something this change can do
  // honestly — nobody can now reconstruct which roles a 2025 entry was for. So
  // the fix is to STATE the split rather than hide it, and to make the tag the
  // documented convention for new entries (see CHANGELOG.md's own header).
  const personaMatchSplit = useMemo(() => {
    if (!personaOnly || !selectedPersona) return null
    let tagged = 0
    let guessed = 0
    for (const v of filteredVersions) {
      for (const s of v.sections) {
        for (const e of s.entries) {
          if (e.meta.personas.includes(selectedPersona)) tagged++
          else guessed++
        }
      }
    }
    return { tagged, guessed }
  }, [filteredVersions, personaOnly, selectedPersona])

  const groupedByDate = useMemo(() => groupVersionsByDate(filteredVersions), [filteredVersions])

  // 25 dates at a time. A #v<version> address always shows the date that holds it.
  const scopeKey = JSON.stringify([typeFilter, release, personaOnly, normalizedQuery])
  const [paging, setPaging] = useState({ scopeKey, shown: PAGE_SIZE })
  const baseShown = paging.scopeKey === scopeKey ? paging.shown : PAGE_SIZE
  const anchorIndex = location.hash
    ? groupedByDate.findIndex((g) => g.versions.some((v) => `#v${v.version}` === location.hash))
    : -1
  const shown = Math.max(baseShown, anchorIndex + 1)
  const visibleGroups = groupedByDate.slice(0, shown)
  // The first date of each month carries the month's anchor; the rail lists the months shown.
  const months = [...new Set(visibleGroups.map((g) => monthOf(g.date)))]
  const activeMonth = useActiveSection(
    months.map((m) => `month-${m}`),
    hash
  )

  const filtersOn = Boolean(typeFilter || release || personaOnly || normalizedQuery)
  const clearFilters = () => {
    updateSearch('')
    navigate({ search: '', hash: location.hash }, { replace: true, preventScrollReset: true })
  }

  // Deep-link via hash (e.g. /changelog#v3.5.11). The route is lazy-loaded, so
  // the browser's native anchor jump can fire before content paints — scroll
  // here once filteredVersions is rendered.
  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const show = window.setTimeout(() => setHighlightedVersion(id), 0)
    const hide = window.setTimeout(() => setHighlightedVersion(null), 1800)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [location.hash, filteredVersions.length])

  // ── The page's slots (decisions 109, 110, 114, 115) ───────────────────────────────────

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    const versions = release
      ? ALL_CHANGELOG_VERSIONS.filter((entry) => entry.version === release)
      : ALL_CHANGELOG_VERSIONS
    for (const v of versions)
      for (const sec of v.sections)
        for (const e of sec.entries) {
          if (personaOnly && selectedPersona) {
            const tagged = e.meta.personas.includes(selectedPersona)
            const guessed =
              e.meta.personas.length === 0 &&
              !!personaKeyword &&
              personaKeyword.test(`${e.title} ${e.body}`)
            if (!tagged && !guessed) continue
          }
          if (normalizedQuery && !`${e.title} ${e.body}`.toLowerCase().includes(normalizedQuery))
            continue
          counts[sec.type] = (counts[sec.type] ?? 0) + 1
        }
    return counts
  }, [release, personaOnly, selectedPersona, personaKeyword, normalizedQuery])

  const newestData = DATA_FRESHNESS.reduce<Date | null>(
    (best, f) => (f.date && (!best || f.date > best) ? f.date : best),
    null
  )

  const header = (
    <PageHeader
      forYou={selectedPersona ? forYou : undefined}
      title="Changelog"
      titleClassName="page-title"
      decision={PILOT_SITE_PAGES.changelog.decision}
      takeaway={PILOT_SITE_PAGES.changelog.takeaway}
      count={{ value: ALL_CHANGELOG_VERSIONS.length, unit: 'releases' }}
    />
  )

  // The notice band: current version + when the data was last updated (trust information); its More
  // holds each dataset's date, the sponsors' thanks and, for a first-time reader, what this page is.
  const notice = (
    <>
      <NoticeLine
        compact
        text={
          <>
            Current version{' '}
            <span className="type-code font-bold text-primary-legible">v{version}</span>
            {newestData && (
              <> · Data last updated {formatDate(newestData, 'day', { relative: false })}</>
            )}
          </>
        }
        more={
          <div className="flex flex-col gap-3">
            {newestData && (
              <section aria-label="Data last updated" className="flex flex-wrap items-center gap-2">
                <span className="type-small text-muted-foreground">Data last updated:</span>
                {DATA_FRESHNESS.map(({ label, date }) => {
                  if (!date) return null
                  const isStale = now - date.getTime() > 30 * 24 * 60 * 60 * 1000
                  return (
                    <span
                      key={label}
                      title={
                        isStale
                          ? `${label} dataset hasn't been refreshed in over 30 days`
                          : `${label} dataset's newest snapshot`
                      }
                    >
                      <Chip
                        family="category"
                        word={`${label} · ${formatDate(date, 'day', { relative: false })}${isStale ? ' · over 30 days' : ''}`}
                      />
                    </span>
                  )
                })}
              </section>
            )}
            {/* Sponsor thanks — real, wired to src/data/sponsors.ts (the same registry that drives
                the /migrate "Sponsor" badge). Renders nothing until a sponsorship actually closes, so
                this never displays a name that isn't real. */}
            {SPONSORS.length > 0 && (
              <section aria-label="Sponsors" className="flex flex-wrap items-center gap-2">
                <span className="type-body flex items-center gap-2 font-semibold">
                  <Heart size={14} className="shrink-0 text-primary" aria-hidden="true" />
                  Thank you to our sponsors
                </span>
                {SPONSORS.map((s) => (
                  <a
                    key={s.name}
                    href={s.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[24px] items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                    aria-label={s.name}
                  >
                    <Chip family="category" word={s.name} />
                  </a>
                ))}
              </section>
            )}
            {/* B+ remediation 4.1: a first-time non-technical reader arriving at ~1,150 engineering
                entries needs to be told what this page is before it is useful. */}
            {selectedPersona === 'curious' && (
              <p className="type-small text-foreground">
                This is the engineering record of every change to the site — useful if you want to
                check that it is actively maintained, and not somewhere you need to read. The{' '}
                <span className="font-semibold">Revisions</span> feed summarises what changed in the
                content itself, which is usually the question behind the question.
              </p>
            )}
          </div>
        }
      />
      {/* B+ remediation 4.1: say what the "For me" filter actually did. A filter that is mostly a
          keyword guess is fine; a filter that hides that fact from the reader is not. */}
      {personaMatchSplit && (
        <div data-notice>
          <p className="type-small text-muted-foreground">
            Showing{' '}
            <span className="font-semibold text-foreground">{personaMatchSplit.tagged}</span>{' '}
            {personaMatchSplit.tagged === 1 ? 'entry' : 'entries'} explicitly tagged for your role
            {personaMatchSplit.guessed > 0 && (
              <>
                , plus{' '}
                <span className="font-semibold text-foreground">{personaMatchSplit.guessed}</span>{' '}
                matched by keyword — a guess, not a tag. Older entries pre-date the role tag, so the
                keyword pass is how they surface at all
              </>
            )}
            .
          </p>
        </div>
      )}
    </>
  )

  // The role narrowing shows as the Role pill only when a role is active; unmapped lenses stay hidden.
  const lensFor = () =>
    selectedPersona ? (
      <LensBar
        order={['Role']}
        dimensions={[
          {
            dimension: 'Role',
            available: true,
            options: [],
            value: null,
            control: (
              <FilterDropdown
                pill="Role"
                items={[
                  { id: 'All', label: 'All roles' },
                  { id: selectedPersona, label: PERSONAS[selectedPersona].label },
                ]}
                selectedId={personaOnly ? selectedPersona : 'All'}
                onSelect={(id) => setFilterParam('for-role', id === 'All' ? '' : '1')}
                defaultLabel="All roles"
                ariaLabel="Role"
              />
            ),
          },
        ]}
        onChange={() => undefined}
      />
    ) : null

  const activeFilters: ActiveFilter[] = [
    ...(typeFilter
      ? [
          {
            id: 'type',
            label: `Type: ${SECTION_CONFIG[typeFilter].label}`,
            onClear: () => setFilterParam('type', ''),
          },
        ]
      : []),
    ...(release
      ? [
          {
            id: 'release',
            label: `Release: v${release}`,
            onClear: () => setFilterParam('release', ''),
          },
        ]
      : []),
    ...(personaOnly && selectedPersona
      ? [
          {
            id: 'role',
            label: `Role: ${PERSONAS[selectedPersona].label}`,
            onClear: () => setFilterParam('for-role', ''),
          },
        ]
      : []),
    ...(normalizedQuery
      ? [{ id: 'q', label: `Search: ${searchQuery.trim()}`, onClear: () => updateSearch('') }]
      : []),
  ]

  const jumpToMonth = (month: string) =>
    navigate(
      { search: location.search, hash: `#month-${month}` },
      { replace: true, preventScrollReset: true }
    )
  const facets: FacetColumnGroup[] = [
    ...(months.length > 0
      ? [
          {
            id: 'month',
            title: 'Month',
            items: months.map((m) => ({
              id: m,
              label: monthWords(m),
              count: visibleGroups.filter((g) => monthOf(g.date) === m).length,
              pressed: activeMonth === `month-${m}`,
              onToggle: () => jumpToMonth(m),
            })),
          },
        ]
      : []),
    {
      id: 'release',
      title: 'Release',
      active: !!release,
      children: (
        <label className="flex flex-wrap items-center gap-2 type-body">
          <span className="sr-only">Release</span>
          {/* eslint-disable-next-line no-restricted-syntax -- Native <select> preserves <label> association, combobox role, and selectOption() test semantics for arbitrary URL release values */}
          <select
            value={release}
            onChange={(event) => setFilterParam('release', event.target.value)}
            className="min-h-touch w-full rounded-lg border border-border bg-card px-3 type-body focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <option value="">All releases</option>
            {release && !ALL_CHANGELOG_VERSIONS.some((entry) => entry.version === release) && (
              <option value={release}>Unavailable release</option>
            )}
            {ALL_CHANGELOG_VERSIONS.map((entry) => (
              <option key={entry.version} value={entry.version}>
                v{entry.version}
              </option>
            ))}
          </select>
        </label>
      ),
    },
  ]

  const feed = (
    <ol className="flex min-w-0 flex-col gap-4">
      {visibleGroups.map((group, idx) => {
        const groupHighlighted = group.versions.some((v) => highlightedVersion === `v${v.version}`)
        const versionLabel =
          group.versions.length === 1
            ? `v${group.versions[0].version}`
            : `v${group.versions[group.versions.length - 1].version}–v${group.versions[0].version}`
        // Merge sections across same-date versions, preserving section order.
        const mergedSections = mergeSections(group.versions)
        const groupSummary = group.versions
          .map((v) => v.summary)
          .filter((s) => s && s.length > 0)
          .join(' · ')
        // Keyed by date+first-version, not just date: groupVersionsByDate only merges ADJACENT
        // same-date entries (by design — a different-dated release sandwiched between two same-date
        // releases, e.g. 3.17.2/3.17.1/3.17.0, correctly stays 3 separate visual groups). Two
        // non-adjacent groups can therefore share a date, which made `key={group.date}` alone a
        // real duplicate-key collision.
        const groupKey = `${group.date}-${group.versions[0].version}`
        const isActiveGroup = group.versions.some((entry) => entry.version === version)
        const totalEntries = mergedSections.reduce((sum, s) => sum + s.entries.length, 0)
        const defaultGroupOpen = isActiveGroup || idx === 0 || groupHighlighted || filtersOn
        const groupOpen = Object.hasOwn(openGroups, groupKey)
          ? // eslint-disable-next-line security/detect-object-injection
            openGroups[groupKey]
          : defaultGroupOpen
        const toggleGroup = () => setOpenGroups((prev) => ({ ...prev, [groupKey]: !groupOpen }))
        const sectionSummary = mergedSections
          .map((s) => `${s.entries.length} ${SECTION_CONFIG[s.type].label.toLowerCase()}`)
          .join(' · ')
        const cardBody = (
          <>
            {/* Date header — clickable disclosure for older releases; active release stays open with collapsible sections */}
            <div className={cn('flex flex-col gap-1', groupOpen && 'border-b border-border pb-3')}>
              {/* eslint-disable-next-line no-restricted-syntax -- release disclosure trigger, not a role button */}
              <button
                type="button"
                aria-expanded={groupOpen}
                onClick={toggleGroup}
                className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <Heading id={`cl-${idx}`} className="type-block-title">
                  {formatChangelogDate(group.date)}
                </Heading>
                <span className="type-code text-xs text-muted-foreground">{versionLabel}</span>
                {isActiveGroup && <Chip family="lifecycle" word="Active" />}
                <span className="type-small ml-auto inline-flex items-center gap-1.5 tabular-nums text-muted-foreground">
                  {totalEntries} {totalEntries === 1 ? 'change' : 'changes'}
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 text-primary-legible transition-transform motion-reduce:transition-none',
                      groupOpen && 'rotate-180'
                    )}
                  />
                </span>
              </button>
              {groupSummary ? (
                <p className="type-body text-muted-foreground">{groupSummary}</p>
              ) : (
                !groupOpen && <p className="type-small text-muted-foreground">{sectionSummary}</p>
              )}
            </div>

            {/* Collapsible change-type sections inside an open release */}
            {groupOpen && (
              <div className="flex flex-col gap-2">
                {mergedSections.map((section) => {
                  const { Icon, label, textClass } = SECTION_CONFIG[section.type]
                  const secKey = `${groupKey}:${section.type}`
                  const defaultSecOpen =
                    section.type === 'added' ||
                    mergedSections.length === 1 ||
                    Boolean(typeFilter || normalizedQuery || personaOnly)
                  const secOpen = Object.hasOwn(openSections, secKey)
                    ? // eslint-disable-next-line security/detect-object-injection
                      openSections[secKey]
                    : defaultSecOpen
                  const toggleSec = () =>
                    setOpenSections((prev) => ({ ...prev, [secKey]: !secOpen }))
                  return (
                    <div
                      key={section.type}
                      className="flex flex-col gap-2 rounded-lg border border-border/70 bg-muted/20 px-3.5 py-2.5"
                    >
                      {/* eslint-disable-next-line no-restricted-syntax -- section disclosure trigger, not a role button */}
                      <button
                        type="button"
                        aria-expanded={secOpen}
                        onClick={toggleSec}
                        className="flex min-h-[28px] w-full items-center gap-2 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        <Heading
                          level={4}
                          className={cn('type-eyebrow flex items-center gap-2', textClass)}
                        >
                          <Icon size={14} aria-hidden="true" />
                          {label}
                        </Heading>
                        <span className="type-small ml-auto inline-flex items-center gap-1.5 tabular-nums text-muted-foreground">
                          {section.entries.length}
                          <ChevronDown
                            size={14}
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 transition-transform motion-reduce:transition-none',
                              secOpen && 'rotate-180'
                            )}
                          />
                        </span>
                      </button>
                      {secOpen && (
                        <ul className="flex flex-col gap-2.5 border-t border-border/60 pt-2.5">
                          {section.entries.map((entry, ei) => {
                            const roleLabels =
                              entry.meta.personas.length > 0
                                ? new Set(entry.meta.personas).size >=
                                  Object.keys(PERSONA_CONFIG).length
                                  ? ['All roles']
                                  : entry.meta.personas
                                      .map((p) =>
                                        Object.hasOwn(PERSONA_CONFIG, p)
                                          ? PERSONA_CONFIG[p].label
                                          : undefined
                                      )
                                      .filter((l): l is string => Boolean(l))
                                : []
                            return (
                              <li key={ei} className="min-w-0 break-words">
                                <span className="type-body font-semibold">
                                  {cleanTitle(entry.title)}
                                </span>
                                {/* Quiet inline metadata instead of a row of pill chips (R-Density) */}
                                {(roleLabels.length > 0 || entry.meta.views.length > 0) && (
                                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 type-small text-muted-foreground">
                                    {roleLabels.length > 0 && <span>{roleLabels.join(', ')}</span>}
                                    {roleLabels.length > 0 && entry.meta.views.length > 0 && (
                                      <span aria-hidden="true">·</span>
                                    )}
                                    {entry.meta.views.map((viewPath, vi) => (
                                      <span
                                        key={viewPath}
                                        className="inline-flex items-center gap-1.5"
                                      >
                                        {vi > 0 && <span aria-hidden="true">·</span>}
                                        <Link
                                          to={viewPath}
                                          className="text-primary underline-offset-2 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                                        >
                                          {pageWords(viewPath)}
                                        </Link>
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {showDetails && entry.body && (
                                  <div className="prose prose-sm dark:prose-invert mt-1.5 max-w-none prose-p:my-0.5 prose-p:text-muted-foreground prose-li:text-muted-foreground prose-code:rounded prose-code:bg-muted/50 prose-code:px-1 prose-code:py-0.5 prose-code:text-primary prose-a:text-primary">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                      {entry.body.replace(/^:\s*/, '')}
                                    </ReactMarkdown>
                                  </div>
                                )}
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )
        return (
          <li
            key={`${group.date}-${group.versions[0].version}`}
            id={
              visibleGroups.findIndex((g) => monthOf(g.date) === monthOf(group.date)) === idx
                ? `month-${monthOf(group.date)}`
                : undefined
            }
            className="relative scroll-mt-20"
          >
            {/* Per-version anchors so deep-links keep working */}
            {group.versions.map((v) => (
              <div
                key={v.version}
                id={`v${v.version}`}
                className="absolute -top-20"
                aria-hidden="true"
              />
            ))}

            {isActiveGroup ? (
              <StickerCard
                as="section"
                aria-labelledby={`cl-${idx}`}
                tone={groupHighlighted ? 'highlight' : 'default'}
                className="flex flex-col gap-4"
              >
                {cardBody}
              </StickerCard>
            ) : (
              <section
                aria-labelledby={`cl-${idx}`}
                className={cn(
                  'flex flex-col gap-4 rounded-xl border border-border bg-card p-5',
                  groupHighlighted && 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                )}
              >
                {cardBody}
              </section>
            )}
          </li>
        )
      })}
    </ol>
  )

  const main = (
    <BlockFrame
      title="Releases"
      hideTitle={false}
      aside={
        <ViewToggle
          label={showDetails ? 'Hide details' : 'Show details'}
          pressed={showDetails}
          onToggle={setShowDetails}
        />
      }
      status={groupedByDate.length === 0 ? 'empty' : 'ready'}
      emptyThing="releases"
      onClearFilters={filtersOn ? clearFilters : undefined}
    >
      {feed}
      {groupedByDate.length > 0 && (
        <ListFooter
          shown={visibleGroups.length}
          total={groupedByDate.length}
          onShowMore={() => setPaging({ scopeKey, shown: shown + PAGE_SIZE })}
        />
      )}
    </BlockFrame>
  )

  const sections: ShapeSection[] = [
    {
      id: 'latest-releases',
      title: 'Latest releases',
      summary: 'The five newest releases, each linking to its entry',
      count: Math.min(5, ALL_CHANGELOG_VERSIONS.length),
      content: (
        <RecordList
          title="Latest releases"
          hideTitle
          rows={ALL_CHANGELOG_VERSIONS.slice(0, 5)}
          pageSize={5}
          toRow={(v) => ({
            tag: v.version,
            title: `PQC Today v${v.version}`,
            before: <Chip family="category" word="Release" />,
            meta: v.summary ? [cleanTitle(v.summary)] : undefined,
            chips: <Chip family="category" word={formatChangelogDate(v.date)} />,
          })}
          onOpen={(v) => {
            setFilterParam('release', '')
            navigate({ search: location.search, hash: `#v${v}` }, { preventScrollReset: true })
          }}
        />
      ),
    },
  ]

  return (
    <ListPageFrame
      chrome={{
        header,
        notice,
        lensFor,
        isPhone,
        className: cn('animate-fade-in', phoneGutter),
      }}
      roleNarrows
      pills={{
        facetKey: 'type',
        label: 'Type',
        facets: TYPE_FACETS.map((f) => ({ ...f, count: typeCounts[f.slug] ?? 0 })),
        value: typeFilter,
        onChange: (slug) => setFilterParam('type', slug ?? ''),
      }}
      search={{
        value: searchQuery,
        onChange: updateSearch,
        label: 'Search changelog entries',
        placeholder: 'Search releases…',
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearFilters }}
      facets={facets}
      facetsLabel="Filter the releases"
      main={main}
      sections={sections}
    />
  )
}
