// SPDX-License-Identifier: AGPL-3.0-only
//
// Industry Landscape tab — dual-mode explorer over the industry-landscape
// source (industry_landscape_* / industry_standards_* / industry_market_size_*
// CSVs). Two entry points, both URL-synced:
//   ?tab=landscape&industry=<label>    — pick an industry, see its use cases,
//                                        mechanisms, standards, market size
//   ?tab=landscape&mechanism=<family>  — pick a crypto mechanism, see every
//                                        industry/use case that relies on it
// ?landscapeQ=<words> searches the use cases (all of them, or the open industry's).
// Item links: ?usecase=<use_case_id> and ?standard=<standard_id> open the
// item's industry (unless the mechanism lens already lists it) and ring it.
// Standard chips deep-link to the in-app Library entry via libraryRef.ts —
// the same resolver Protocol Support uses. Protocol chips deep-link into the
// Protocol Support tab.
//
// Picking an industry also opens a cross-reference rollup (2026-08-13): its
// Learn modules, its technical standards grouped by body, the Crypto Lab tools
// curated for its use cases, and a count + deep link into the regulatory
// register. Every lookup lives in industryCrossRefs.ts so this file stays a
// renderer. There is deliberately NO deadlines row — see that file's header for
// the measurement that killed it.

import { canonicalThreatIndustry, CRITICAL_INFRASTRUCTURE_SECTOR } from '@/data/threatRowRules'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useEmbedSearchParams } from '@/hooks/useEmbedSearchParams'
import {
  BlockFrame,
  CardGrid,
  ChartPanel,
  DataSourceLine,
  FacetColumn,
  StatTiles,
  ViewSwitch,
  type ActiveFilter,
  type FacetColumnGroup,
  type FacetOption,
  type ShapeSection,
  type StatTile,
  Expander,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { TabIntro } from './TabIntro'
import { activeLibraryRecord, evidenceDocuments, landscapeSource } from './landscapeSource'
import { LandscapeSourceLine } from './LandscapeSourceLine'
import { AlgorithmsTabFrame, LensOnlyRow, type AlgorithmsShell } from './AlgorithmsTabFrame'
import { formatDataSourceLine, formatDate } from '@/lib/format'
import {
  BookMarked,
  Landmark as LandmarkIcon,
  GraduationCap as GraduationCapIcon,
  Lock,
  Globe,
  FlaskConical,
  Scale,
  Container,
  ArrowRight,
  Code,
  Clock,
  Earth,
} from 'lucide-react'
import {
  loadIndustryLandscape,
  getLandscapeMetadata,
  type IndustryUseCase,
  type IndustryStandard,
  type IndustryMarketSize,
  type PqcClaimBasis,
} from '../../data/industryLandscapeData'
import { generalPathFor } from './generalPath'
import { threatsForIndustry, threatsForUseCase } from './landscapeThreats'
import {
  atStage,
  LANDSCAPE_STAGES,
  STAGE_LABEL,
  STAGE_SHORT,
  STAGE_STYLE,
  stageFilterFrom,
  stageOf,
  type StageFilter,
} from './landscapeStage'
import { evidenceLabelFor } from './evidenceLabels'
import {
  CLASSICAL_MECHANISM_FAMILIES,
  PQC_MECHANISM_FAMILIES,
  getMechanismFamily,
  mechanismGroup,
  pqcReplacementsFor,
  CYCLONEDX_REGISTRY,
  type MechanismGroup,
} from '../../data/cryptoMechanisms'
import {
  CRYPTO_CONSTRUCTIONS,
  PQC_OUTLOOK_LABEL,
  PQC_OUTLOOK_ORDER,
  constructionsUsingAlgorithm,
  findConstruction,
} from '../../data/cryptoConstructions'
import {
  constructionUsage,
  constructionsCitedByIndustryStandards,
  constructionsInIndustry,
  linkedUseCasesFromStandards,
} from '../../data/constructionUsage'
import {
  AlgorithmExplanationBlock,
  ConstructionCard,
  ConstructionChip,
  ConstructionPairing,
  ConstructionsOverview,
  TransitionMap,
  usageTotal,
} from './ConstructionLens'
import {
  ParameterChip,
  ParameterHeader,
  ParameterPairing,
  ParameterPicker,
  landscapeUseCasesForParameter,
  parameterSuggestions,
} from './ParameterLens'
import { ALGORITHM_REGISTRY } from '../../data/algorithmProperties'
import { PROTOCOL_MATRIX } from '../../data/pqcProtocolMatrix'
import { INDUSTRY_ICONS, USE_CASE_ICONS } from './landscapeIcons'
import { Button } from '../ui/button'
import { libraryHref } from './libraryRef'
import type { LibraryItem } from '../../data/libraryData'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { ItemShareButton, itemShareTitle } from '@/components/common/ItemShareButton'
import { ShareButton } from '@/components/ui/ShareButton'
import { useScrollToDeepLinkTarget, deepLinkSelector } from '@/hooks/useScrollToDeepLinkTarget'
import { learnHref } from './learnHref'
import { searchUseCases } from './landscapeSearch'
import {
  commonCriteriaWords,
  constructionWord,
  fipsWords,
  mechanismWord,
  noProtocolWords,
} from './readerWords'
import { QuantumRiskChips, QuantumRiskLegend } from './QuantumRiskChips'
import { MANIFEST_BY_ID } from '../PKILearning/manifest/registry'
import { softwareData } from '../../data/migrateData'
import { worldUseCaseHref } from '../World/worldHref'
import {
  learnModulesForIndustry,
  defaultLearnModuleForIndustry,
  librarySectorHref,
  regulatoryFor,
  standardsForIndustry,
  toolsForIndustry,
  toolsForUseCase,
} from './industryCrossRefs'
import type { WorkshopTool } from '../Playground/workshopRegistry'

// ── Formatting helpers ───────────────────────────────────────────────────────

export function formatMarketSize(usd: number): string {
  if (usd >= 1e12) return `$${(usd / 1e12).toFixed(usd >= 1e13 ? 1 : 2)}T`
  if (usd >= 1e9) return `$${Math.round(usd / 1e9)}B`
  return `$${Math.round(usd / 1e6)}M`
}

/** Formats a USD market-size range, collapsing identical rounded bounds (e.g. "$14B–$14B" -> "$14B"). */
export function formatMarketSizeRange(lo: number, hi: number): string {
  const loText = formatMarketSize(lo)
  const hiText = formatMarketSize(hi)
  return loText === hiText ? loText : `${loText}–${hiText}`
}

const METRIC_LABEL: Record<string, string> = {
  value_added: 'value added',
  revenue: 'revenue',
  gdp_contribution: 'GDP contribution',
  expenditure: 'expenditure',
  payment_value: 'payment value',
  investment: 'investment',
  market_cap: 'market cap',
}

/** The list behind this tab, as a reader would call it. */
const LANDSCAPE_DATA_NAME = 'PQC Today list of industry use cases'

const protocolNames = new Map(PROTOCOL_MATRIX.map((p) => [p.id, p.name]))

// ── Small pieces ─────────────────────────────────────────────────────────────

function MarketSizeBadge({ m }: { m: IndustryMarketSize }) {
  const metric = METRIC_LABEL[m.metricType] ?? m.metricType
  return (
    // WS8b: official statistics (BEA, Census, IMF, WHO) are cited as TEXT.
    // None of the 19 market-size sources is a library document and forcing
    // statistical tables into a PQC document library would distort what the
    // library is for — so attribution stays visible without an outbound link.
    <span
      aria-label={`${m.figureAsStated} — ${m.mainSource} (${m.regionScope} ${metric}, ${m.marketSizeYear})`}
      className="type-small inline-flex max-w-full flex-wrap items-center gap-x-1 rounded-[4px] bg-primary/10 px-2 py-0.5 text-left font-medium leading-snug text-primary"
    >
      {formatMarketSize(m.marketSizeUsd)}
      <span className="font-normal">
        {m.regionScope} {metric} ({m.marketSizeYear}) · {m.mainSource}
      </span>
    </span>
  )
}

function MechanismChip({
  family,
  onSelect,
  active,
}: {
  family: string
  onSelect?: (f: string) => void
  active?: boolean
}) {
  const def = getMechanismFamily(family)
  const classical = def?.classical ?? true
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onSelect ? () => onSelect(family) : undefined}
      className={`h-auto rounded-full border px-2 py-0.5 text-xs font-medium transition-colors ${
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : classical
            ? 'border-border bg-muted/60 text-foreground hover:border-primary/50'
            : 'border-status-success/40 bg-status-success/10 text-status-success hover:border-status-success'
      }`}
      title={def ? `${mechanismWord(def.family)} — ${def.kinds.join(', ')}` : family}
    >
      {mechanismWord(family)}
    </Button>
  )
}

/** How a non-standard evidence row is labelled. A research paper can prove
 *  which algorithms a use case relies on, but it is not a specification —
 *  the badge keeps that distinction visible wherever the chip renders. */
// EVIDENCE_LABEL / evidenceLabelFor moved to ./evidenceLabels (2026-08-15) so
// the driftguard can pin vocabulary↔renderer agreement without importing this
// component into a data test. See that module for why the guard exists.

/**
 * The classical → PQC pairing, PER KIND (2026-09-17, audit R1).
 *
 * The tile used to put every "Classical" chip beside every "PQC" chip on one
 * line and leave the reader to pair them. On 16 TLS rows that meant ECDSA
 * sat beside a PQC column holding only ML-KEM — which reads as "ECDSA →
 * ML-KEM", when the truth is "key exchange migrated, authentication still
 * classical". Grouping by kind makes that gap visible: a signature row with
 * nothing on the right says so in words instead of implying the KEM covers
 * it. Symmetric families get their re-size note rather than an empty arrow.
 */
const GROUP_LABEL: Record<MechanismGroup, string> = {
  'key-exchange': 'Key exchange',
  signature: 'Signatures',
  commitment: 'Commitments',
  symmetric: 'Symmetric',
}
const GROUP_ORDER: MechanismGroup[] = ['key-exchange', 'signature', 'commitment', 'symmetric']

function MechanismPairing({
  classical,
  pqc,
  onPickMechanism,
}: {
  classical: string[]
  pqc: string[]
  onPickMechanism?: (f: string) => void
}) {
  const rows = GROUP_ORDER.map((group) => ({
    group,
    classical: classical.filter((m) => mechanismGroup(m) === group),
    pqc: pqc.filter((m) => mechanismGroup(m) === group),
  })).filter((r) => r.classical.length + r.pqc.length > 0)
  if (rows.length === 0)
    return (
      <p className="mt-3 text-xs text-muted-foreground" data-testid="no-mechanism-named">
        This record names no algorithm, so there is no replacement to show.
      </p>
    )
  return (
    <div className="mt-3 space-y-1" data-testid="mechanism-pairing">
      {rows.map((r) => {
        const symmetricNote =
          r.group === 'symmetric'
            ? r.classical.map((m) => getMechanismFamily(m)?.quantumSafeNote).find(Boolean)
            : undefined
        return (
          <div
            key={r.group}
            className="flex flex-wrap items-center gap-1.5"
            data-testid={`mechanism-pairing-${r.group}`}
          >
            <span className="type-eyebrow w-24 shrink-0 text-muted-foreground">
              {GROUP_LABEL[r.group]}
            </span>
            {r.classical.map((m) => (
              <MechanismChip key={m} family={m} onSelect={onPickMechanism} />
            ))}
            {r.group === 'symmetric' ? (
              <span className="text-xs text-muted-foreground" title={symmetricNote}>
                · not replaced — re-sized
                {r.classical.includes('3DES') && '; 3DES is being retired in favour of AES'}
              </span>
            ) : (
              <>
                <span aria-hidden className="px-1 text-muted-foreground">
                  →
                </span>
                {r.pqc.length > 0 ? (
                  r.pqc.map((m) => <MechanismChip key={m} family={m} onSelect={onPickMechanism} />)
                ) : (
                  <span className="text-xs text-muted-foreground" data-testid="no-pqc-claim">
                    no replacement recorded for this use case yet
                  </span>
                )}
              </>
            )}
            {r.group !== 'symmetric' && r.pqc.length === 0 && (
              <GeneralPathNote classical={r.classical} onPickMechanism={onPickMechanism} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/** "RSA signatures, ECDSA and EdDSA" */
const inWords = (items: string[], last: 'and' | 'or') =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} ${last} ${items.at(-1)}` : (items[0] ?? '')

/**
 * What usually replaces these mechanisms, for a use case with no recorded replacement. Plain text, not
 * chips: a chip on this card means "recorded for this use case".
 */
function GeneralPathNote({
  classical,
  onPickMechanism,
}: {
  classical: string[]
  onPickMechanism?: (f: string) => void
}) {
  const path = generalPathFor(classical)
  if (!path) return null
  const first = path.from[0] ?? path.none[0]
  return (
    <p
      className="basis-full border-l-2 border-dashed border-border pl-2 text-xs text-muted-foreground"
      data-testid="general-path"
    >
      <span className="font-semibold text-foreground">In general:</span>{' '}
      {path.to.length > 0 && (
        <>
          {inWords(path.from.map(mechanismWord), 'and')} can move to{' '}
          {inWords(path.to.map(mechanismWord), 'or')}.{' '}
        </>
      )}
      {path.none.length > 0 && (
        <>No standardized replacement exists for {inWords(path.none.map(mechanismWord), 'or')}. </>
      )}
      This is the general path, not this sector&apos;s plan.
      {onPickMechanism && first && (
        <>
          {' '}
          <Button
            type="button"
            variant="link"
            className="h-auto whitespace-normal p-0 align-baseline text-xs"
            onClick={() => onPickMechanism(first)}
          >
            {path.more ? 'See every option for' : 'See more on'} {mechanismWord(first)}
          </Button>
        </>
      )}
    </p>
  )
}

/** Protocol chip. `target` marks the PQC migration destination (WS11). */
function ProtocolChip({ id, target }: { id: string; target?: boolean }) {
  const name = protocolNames.get(id) ?? id
  return (
    <Link
      to={`/algorithms?tab=support&protocol=${encodeURIComponent(id)}`}
      className={
        target
          ? 'rounded border border-status-success/40 bg-status-success/10 px-2 py-0.5 text-xs font-medium text-status-success hover:border-status-success'
          : 'rounded border border-border bg-muted/40 px-2 py-0.5 text-xs text-foreground hover:border-primary/60 hover:text-primary'
      }
      title={
        target
          ? `${name} is where this use case's PQC migration lands. Open it in Protocol Support.`
          : `${name} is what this use case runs today. Open it in Protocol Support.`
      }
    >
      {name}
    </Link>
  )
}

/**
 * What a PQC claim rests on (WS10). Deliberately the same visual grammar as the
 * standards chips' evidence badge — a reader must never mistake a research
 * proposal for a deployed standard, and one badge language is easier to learn
 * than two.
 */
const CLAIM_BASIS_LABEL: Record<PqcClaimBasis, { label: string; tone: string; help: string }> = {
  adopted: {
    label: 'Adopted',
    tone: 'border-status-success/40 bg-status-success/10 text-status-success',
    help: 'Published standard, and this sector is running it in production.',
  },
  standardised: {
    label: 'Standardized',
    tone: 'border-primary/40 bg-primary/10 text-primary',
    help: 'A published standard exists, but no reviewed evidence shows this sector running it in production yet.',
  },
  'in-progress': {
    label: 'In progress',
    tone: 'border-status-warning/40 bg-status-warning/10 text-status-warning',
    help: 'Work on a standard for this use is under way, and none is final yet. The algorithms themselves may already be standardized.',
  },
  proposed: {
    label: 'Proposed',
    tone: 'border-status-error/40 bg-status-error/10 text-status-error',
    help: 'Proposed for this use: there are early drafts, plans, studies or trials, but we found no published standard that says how to do it here. The algorithms themselves may already be standardized.',
  },
  none: { label: '', tone: '', help: '' },
}

function ClaimBasisBadge({ basis }: { basis: PqcClaimBasis }) {
  const d = CLAIM_BASIS_LABEL[basis]
  if (!d || !d.label) return null
  return (
    <span
      className={`type-eyebrow rounded border px-1.5 py-0.5 font-semibold ${d.tone}`}
      title={d.help}
    >
      {d.label}
    </span>
  )
}

/**
 * HSM / cryptographic-module certification requirements (added 2026-08-16).
 *
 * Renders nothing when the row has not been assessed — an empty verdict is NOT
 * the same as 'none', and showing "no certification required" for a use case
 * nobody has researched would be a fabricated negative.
 *
 * The `any-of` separator is the important part of this component. Every PCI
 * standard that imposes an HSM requirement joins FIPS validation and PCI
 * approval with "or", and the eIDAS implementing acts do the same across
 * CC / EUCC / FIPS. Two 'Required' chips side by side would read as "you need
 * both"; the explicit "or" between them is what keeps the tile honest.
 */
function CertBadge({
  scheme,
  verdict,
  detail,
}: {
  scheme: string
  verdict: string
  detail?: string
}) {
  if (!verdict || verdict === 'none') return null
  const mandated = verdict === 'mandated'
  return (
    <span
      className={`type-eyebrow rounded border px-1.5 py-0.5 font-semibold ${
        mandated
          ? 'border-status-warning/40 bg-status-warning/10 text-status-warning'
          : 'border-border bg-muted text-muted-foreground'
      }`}
      aria-label={`${scheme}${detail ? ` — ${detail}` : ''}${
        mandated ? ' (mandated in cited standard)' : ' (common industry practice)'
      }`}
    >
      {scheme}
      {!mandated && ' (common practice)'}
    </span>
  )
}

function CertificationRow({ uc }: { uc: IndustryUseCase }) {
  const badges = [
    {
      key: 'fips',
      scheme: fipsWords(uc.fipsCertificationLevel),
      verdict: uc.fipsCertification,
      detail:
        uc.fipsCertificationLevel === 'not-specified'
          ? 'the source asks for FIPS 140 validation and names no security level'
          : undefined,
    },
    {
      key: 'cc',
      scheme: commonCriteriaWords(uc.ccScheme),
      verdict: uc.ccCertification,
      detail: uc.ccProtectionProfile || undefined,
    },
    {
      key: 'pci',
      scheme: uc.pciCertificationProgram || 'PCI',
      verdict: uc.pciCertification,
      detail: undefined,
    },
    {
      key: 'national',
      scheme: uc.nationalCertificationScheme || 'National scheme',
      verdict: uc.nationalCertification,
      detail: undefined,
    },
  ].filter((b) => b.verdict && b.verdict !== 'none')

  if (badges.length === 0) return null
  const anyOf = uc.certificationLogic === 'any-of' && badges.length > 1
  const certificationDocs = evidenceDocuments(uc.hsmCertificationRefs, new Set())

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <>
        <span className="type-eyebrow text-muted-foreground">HSM certification</span>
        <Expander compact title="What this means">
          Certification the cited standard names for the hardware protecting these keys — context
          from that source, not a compliance determination.
          {certificationDocs.length > 0 && (
            <span className="mt-1 flex flex-wrap items-center gap-1.5">
              Named in:{' '}
              {certificationDocs.map((doc) => (
                <DocumentLink key={doc.referenceId} doc={doc} />
              ))}
            </span>
          )}
        </Expander>
      </>
      {badges.map((b, i) => (
        <span key={b.key} className="flex items-center gap-1.5">
          {i > 0 && (
            <span className="type-eyebrow font-semibold text-muted-foreground">
              {anyOf ? 'or' : 'and'}
            </span>
          )}
          <CertBadge scheme={b.scheme} verdict={b.verdict} detail={b.detail} />
        </span>
      ))}
      {anyOf && (
        <>
          <span className="type-small text-muted-foreground">
            (alternatives in the cited standard)
          </span>
          <Expander compact title="What this means">
            The cited standard lists these certifications as alternatives, not cumulative
            requirements. Context only — not a compliance determination.
          </Expander>
        </>
      )}
    </div>
  )
}

/**
 * A dated, real, NOT-YET-BINDING certification change (added 2026-08-16).
 *
 * Deliberately styled nothing like CertificationRow's badges — dashed border,
 * a clock icon, and the word "Future" spelled out rather than implied. The
 * failure mode this guards against is a reader skimming the tile, seeing a
 * certification chip, and assuming it applies today. A 2030 deadline
 * rendered with the same solid amber badge as a binding-now requirement
 * would create exactly that false impression.
 */
/** Whether a certification change is still ahead, in words, with its date. */
function futureChangeWords(date: string): string {
  if (!date) return 'Not in force yet'
  const day = formatDate(date, 'day', { relative: false })
  return new Date(date).getTime() > Date.now() ? `Not in force yet, ${day}` : `Change dated ${day}`
}

function FutureCertificationNote({ uc }: { uc: IndustryUseCase }) {
  if (!uc.certificationFuture) return null
  return (
    <div className="mt-2 flex items-start gap-1.5 rounded border border-dashed border-border px-2 py-1.5 type-small text-muted-foreground">
      <Clock size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>
        <span className="type-eyebrow font-semibold text-muted-foreground">
          {futureChangeWords(uc.certificationFutureDate)}:
        </span>{' '}
        {uc.certificationFuture}
      </span>
    </div>
  )
}

/** Standard chip: mechanisms it references + direct link to the Library page. */
function StandardChip({ std }: { std: IndustryStandard }) {
  const evidence = evidenceLabelFor(std.evidenceType)
  const label = `${std.standardLabel} (${std.standardsBody})${
    evidence ? ` — ${evidence.toLowerCase()}, not a standard` : ''
  } — references: ${std.mechanismsReferenced.join(', ') || 'no specific mechanisms'}`
  const inner = (
    <>
      <BookMarked size={11} className="opacity-60" />
      {std.standardLabel}
      {evidence && (
        <span className="rounded bg-muted px-1 type-small font-semibold text-muted-foreground">
          {evidence}
        </span>
      )}
      {std.pqcReadiness === 'published' && (
        <span className="rounded bg-status-success/15 px-1 type-small font-semibold text-status-success">
          PQC
        </span>
      )}
    </>
  )
  // A document that left the Library has no record to open, and a search for it finds nothing.
  if (!activeLibraryRecord(std.libraryRef))
    return (
      <span className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs text-foreground">
        {inner}
        <span className="whitespace-nowrap text-muted-foreground">(not in the Library)</span>
      </span>
    )
  return (
    <Link
      to={libraryHref(std.libraryRef)}
      aria-label={label}
      className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs text-foreground hover:border-primary/60 hover:text-primary"
    >
      {inner}
    </Link>
  )
}

/** Crypto Lab tool chip. Sandbox scenarios are badged: they need the
 *  access-gated Docker runtime and will not run in the browser. */
function ToolChip({ tool, title }: { tool: WorkshopTool; title?: string }) {
  return (
    <Link
      to={`/playground/${tool.id}`}
      title={title ?? `${tool.name} — ${tool.description}`}
      className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs text-foreground hover:border-primary/60 hover:text-primary"
    >
      <FlaskConical size={11} className="opacity-60" />
      {tool.name}
      {tool.sandbox && (
        <span
          className="inline-flex items-center gap-0.5 rounded bg-muted px-1 type-small font-semibold text-muted-foreground"
          title="Runs in the access-gated Docker sandbox, not in your browser"
        >
          <Container size={9} />
          sandbox
        </span>
      )}
    </Link>
  )
}

/** One labelled row of the industry rollup. */
function RollupRow({
  icon: Icon,
  label,
  count,
  children,
}: {
  icon: typeof BookMarked
  label: string
  count?: number
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border py-2 first:border-t-0 max-md:min-w-0">
      <span className="type-eyebrow flex w-24 shrink-0 items-center gap-1 text-muted-foreground">
        <Icon size={12} className="opacity-70" />
        {label}
        {count !== undefined && count > 0 && <span>({count})</span>}
      </span>
      {children}
    </div>
  )
}

/** Clean share link for one use-case card: the landscape tab plus the card id. */
function landscapeUseCaseHref(useCaseId: string): string {
  return `/algorithms?tab=landscape&usecase=${encodeURIComponent(useCaseId)}`
}

/** Clean share link for one standard: the landscape tab plus its standard_id
 *  (the same stable key use cases cite in `related_standards`). */
function landscapeStandardHref(standardId: string): string {
  return `/algorithms?tab=landscape&standard=${encodeURIComponent(standardId)}`
}

/**
 * A standard chip that is itself a deep-link target (`?standard=`) and carries
 * its own Share. Used where a standard is LISTED (the industry rollup and the
 * mechanism lens), not on use-case cards, so each standard has one target per
 * view. The share button is compact (h-6) because it sits in a wrapping chip
 * row; ItemShareButton's h-8 square doubled the row height.
 */
function AddressableStandardChip({ std }: { std: IndustryStandard }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 rounded"
      data-deeplink-id={`standard-${std.standardId}`}
    >
      <StandardChip std={std} />
      <ShareButton
        title={itemShareTitle(std.standardLabel)}
        url={landscapeStandardHref(std.standardId)}
        portal
        buttonClassName="h-6 w-6"
      />
    </span>
  )
}

const libraryRecordHref = (referenceId: string) => `/library?ref=${encodeURIComponent(referenceId)}`

/** A Library document behind a claim, under its own title. */
function DocumentLink({ doc }: { doc: LibraryItem }) {
  return (
    <Link
      to={libraryRecordHref(doc.referenceId)}
      className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs text-foreground hover:border-primary/60 hover:text-primary"
    >
      <BookMarked size={11} className="shrink-0 opacity-60" />
      {doc.documentTitle}
    </Link>
  )
}

function UseCaseCard({
  uc,
  standards,
  onPickMechanism,
  onPickConstruction,
  onPickParameter,
  showIndustry,
  industryDefaultModuleId,
  linked = false,
}: {
  uc: IndustryUseCase
  standards: IndustryStandard[]
  onPickMechanism: (f: string) => void
  /** Opens the construction lens (2026-11-13). */
  onPickConstruction?: (id: string) => void
  /** Opens the parameter-set lens. */
  onPickParameter?: (key: string) => void
  showIndustry?: boolean
  /** The industry's most common module; a row naming a different one gets
   *  its own Learn chip (per-row mapping, 2026-09-17). */
  industryDefaultModuleId?: string
  /** The card the address names (?usecase=): it stays marked while the address names it. */
  linked?: boolean
}) {
  const Icon = USE_CASE_ICONS[uc.useCaseIcon] ?? Lock
  const learnModule = uc.learnModuleId ? MANIFEST_BY_ID[uc.learnModuleId] : undefined
  // A row's own lesson, as against the one most rows of its industry share.
  const ownModule = learnModule && uc.learnModuleId !== industryDefaultModuleId
  const tools = toolsForUseCase(uc)
  // The source line names a document: its link opens that document's Library record, or the document's own page when the Library does not hold it.
  const source = landscapeSource(uc)
  const sourceRecord = source.kind === 'document' ? source.record : source.related
  const threats = threatsForUseCase(uc)
  const workshopTools = tools.filter((t) => !t.sandbox)
  const sandboxTools = tools.filter((t) => t.sandbox)
  // Show the arrow only when the migration actually moves protocols —
  // x509 and ssh gained PQC in place, so target === current there.
  const migrates =
    uc.protocolsTarget.length > 0 && uc.protocolsTarget.join(';') !== uc.protocolsCurrent.join(';')
  const relevantStandards = standards.filter(
    (s) =>
      s.industry === uc.industry &&
      (uc.relatedStandards.includes(s.standardId) || s.useCaseIds.includes(uc.useCaseId))
  )
  const shownDocuments = new Set(relevantStandards.map((s) => s.libraryRef))
  if (sourceRecord) shownDocuments.add(sourceRecord.referenceId)
  const evidence = evidenceDocuments(uc.mechanismRefs, shownDocuments)
  const products = uc.migrateProductRefs.map(
    (id) => softwareData.find((p) => p.productId === id)?.softwareName ?? id
  )
  return (
    <div
      className={`glass-panel min-w-0 scroll-mt-4 p-4 ${linked ? 'outline outline-2 outline-primary' : ''}`}
      data-use-case={uc.useCaseId}
      data-deeplink-id={`usecase-${uc.useCaseId}`}
      data-linked={linked || undefined}
    >
      {linked && (
        <p className="mb-1 text-xs font-semibold text-primary" data-testid="linked-use-case">
          The use case you opened
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Icon size={18} className="shrink-0 text-primary" />
          <h4 className="type-block-title">{uc.useCaseLabel}</h4>
        </div>
        <div className="flex min-w-0 items-center gap-1">
          <span
            className={`type-small min-w-0 rounded-[4px] px-2 py-0.5 font-medium ${STAGE_STYLE[stageOf(uc)]}`}
          >
            {STAGE_LABEL[stageOf(uc)]}
          </span>
          {/* the card's clean link — ?usecase= reopens its industry and
              scrolls to it; the reader's lens/filters are not carried */}
          <ItemShareButton
            title={itemShareTitle(uc.useCaseLabel)}
            path={landscapeUseCaseHref(uc.useCaseId)}
            className="-my-1"
          />
        </div>
      </div>
      {showIndustry && <p className="mt-1 text-xs text-muted-foreground">{uc.industry}</p>}
      <QuantumRiskChips uc={uc} />
      <p className="mt-2 text-sm text-muted-foreground">{uc.summary}</p>

      <MechanismPairing
        classical={uc.classicalMechanisms}
        pqc={uc.pqcMechanisms}
        onPickMechanism={onPickMechanism}
      />
      <ConstructionPairing uc={uc} onPick={onPickConstruction} />
      <ParameterPairing uc={uc} onPick={onPickParameter} />
      {uc.pqcMechanisms.length > 0 && (
        <div className="mt-1.5 flex items-center gap-1.5">
          {/* WS10: says whether the PQC claim above is deployed, merely
              standardised, still a draft, or only a proposal. */}
          <ClaimBasisBadge basis={uc.pqcClaimBasis} />
          <span className="type-small text-muted-foreground">
            {CLAIM_BASIS_LABEL[uc.pqcClaimBasis].help}
          </span>
        </div>
      )}

      {/* WS11: the protocol migration path. Current and target are shown
          separately — a row naming only TLS 1.2 has no PQC path at all, and
          merging the two columns hid exactly that on two rows. */}
      {uc.protocolsCurrent.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="type-eyebrow text-muted-foreground">Runs today</span>
          {uc.protocolsCurrent.map((p) => (
            <ProtocolChip key={p} id={p} />
          ))}
          {migrates && (
            <>
              <ArrowRight size={12} className="text-muted-foreground" aria-hidden />
              <span className="type-eyebrow text-muted-foreground">Migrates to</span>
              {uc.protocolsTarget.map((p) => (
                <ProtocolChip key={p} id={p} target />
              ))}
            </>
          )}
        </div>
      )}

      {uc.protocolsCurrent.length === 0 && uc.noProtocolReason && (
        <div className="mt-2 type-small leading-snug text-muted-foreground">
          <span className="type-eyebrow">No protocol to list</span> —{' '}
          {noProtocolWords(uc.noProtocolReason)}
        </div>
      )}

      {relevantStandards.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="type-eyebrow text-muted-foreground">Standards</span>
          {relevantStandards.map((s) => (
            <StandardChip key={s.standardId} std={s} />
          ))}
        </div>
      )}

      {evidence.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="row-evidence">
          <span className="type-eyebrow text-muted-foreground">Evidence</span>
          {evidence.map((doc) => (
            <DocumentLink key={doc.referenceId} doc={doc} />
          ))}
        </div>
      )}

      <CertificationRow uc={uc} />
      <FutureCertificationNote uc={uc} />

      {/* T4/WS8d: workshop tools and sandbox scenarios are separate groups.
          They share the /playground/<id> route, but one runs in the browser and
          the other runs real binaries in an access-gated container — a
          different expectation, so a different label rather than one
          undifferentiated "Try it" row. */}
      {workshopTools.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="type-eyebrow text-muted-foreground">Workshop tools</span>
          {workshopTools.map((t) => (
            <ToolChip key={t.id} tool={t} />
          ))}
        </div>
      )}

      {sandboxTools.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="type-eyebrow text-muted-foreground">Sandbox scenarios</span>
          {sandboxTools.map((t) => (
            <ToolChip key={t.id} tool={t} />
          ))}
        </div>
      )}

      {learnModule && (
        <div
          className="mt-2 flex flex-wrap items-center gap-1.5"
          data-testid={ownModule ? 'row-learn-module' : 'row-industry-lesson'}
        >
          <span className="type-eyebrow text-muted-foreground">Learn</span>
          <Link
            to={learnHref(learnModule.id, uc.industry)}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground hover:border-primary/50"
            title={`${learnModule.title} — ${learnModule.track} track`}
          >
            <GraduationCapIcon className="h-3 w-3" aria-hidden />
            {learnModule.title}
          </Link>
        </div>
      )}

      {threats && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="row-threats-link">
          <span className="type-eyebrow text-muted-foreground">Threats</span>
          <Link
            to={threats.href}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground hover:border-primary/50"
          >
            <LandmarkIcon className="h-3 w-3" aria-hidden />
            {threats.label}
          </Link>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5" data-testid="row-world-link">
        <span className="type-eyebrow text-muted-foreground">World</span>
        <Link
          to={worldUseCaseHref(uc.useCaseId)}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 text-xs font-medium text-foreground hover:border-primary/50"
          title="Open the City building that holds this use case"
        >
          <Earth className="h-3 w-3" aria-hidden />
          See it in the World
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-xs text-muted-foreground max-md:min-w-0">
        {/* WS8a: hub-only routing. The named document when the Library holds
            it; otherwise the source's own page, marked external. Never a list page. */}
        <div className="flex min-w-0 basis-full flex-wrap items-center gap-x-2 gap-y-1">
          <span className="type-eyebrow">Source</span>
          <LandscapeSourceLine source={source} />
          {/* 2026-08-15: "if there is no specific crypto requirements, mention
              it" — this document does not itself name the row's mechanisms;
              the proof is a different document in mechanismRefs. Same role as
              the standards table's evidence badge: never let a governance
              citation read as if it were the technical spec. */}
          {uc.sourceCitationType === 'driver' &&
            sourceRecord?.referenceId === uc.sourceLibraryRef && (
              <>
                <span className="shrink-0 rounded bg-muted px-1 type-small font-semibold text-muted-foreground">
                  sets the rule, not the algorithms
                </span>
                <Expander compact title="What this means">
                  This document does not itself specify a cryptographic mechanism — it is cited as
                  the regulatory/institutional driver. The mechanism claim above rests on the
                  documents listed under Standards and Evidence.
                </Expander>
              </>
            )}
        </div>
        {uc.migrateProductRefs.length > 0 && (
          <Link
            to={
              uc.migrateProductRefs.length === 1
                ? `/migrate?product=${encodeURIComponent(uc.migrateProductRefs[0])}`
                : `/migrate?productIds=${uc.migrateProductRefs.map(encodeURIComponent).join(',')}`
            }
            className="inline-flex min-w-0 items-center gap-1 font-semibold text-primary-legible underline underline-offset-2"
            aria-label={`Open in the migrate catalog: ${products.join(', ')}`}
          >
            <Code size={10} className="shrink-0 opacity-60" />
            Implementation: {products.join(', ')}
          </Link>
        )}
        <span>Last verified {uc.lastVerified}</span>
      </div>
    </div>
  )
}

/**
 * The cross-reference rollup under an industry header: Learn, Standards, Crypto
 * Lab tools, and a pointer at the regulatory register.
 *
 * The regulatory row is a COUNT AND A LINK, never a list. Rendering the
 * register here would be a second, degraded copy of /compliance, which already
 * does it with country filters, tiers, trust paths and a detail drawer. The
 * count answers "is there anything here for me"; the link hands off the rest,
 * carrying the same industry and the same `requires_pqc` narrowing so the
 * destination agrees with the number shown.
 */
function IndustryCrossRefs({
  industry,
  cases,
  standards,
}: {
  industry: string
  cases: IndustryUseCase[]
  standards: IndustryStandard[]
}) {
  const modules = useMemo(() => learnModulesForIndustry(industry, cases), [industry, cases])
  const stdGroups = useMemo(() => standardsForIndustry(industry, standards), [industry, standards])
  const tools = useMemo(() => toolsForIndustry(industry, cases), [industry, cases])
  // Sector-only, no country: the link doesn't carry one, so folding the
  // reader's country into the number would make the tile and its destination
  // disagree — and make a shared URL show different counts to different people.
  const regulatory = useMemo(() => regulatoryFor(industry), [industry])
  const sectorHref = librarySectorHref(industry)

  return (
    <div className="mb-4 rounded-lg border border-border bg-card px-4 py-1">
      <RollupRow icon={GraduationCapIcon} label="Learn">
        {modules.length > 0 ? (
          modules.map(({ manifest, href }) => (
            <Link
              key={manifest.id}
              to={href}
              className="inline-flex items-center gap-1 rounded border border-border bg-muted/40 px-2 py-0.5 text-xs text-foreground hover:border-primary/60 hover:text-primary"
              title={manifest.description}
            >
              {manifest.title}
              <span className="text-muted-foreground">
                {manifest.duration}
                {manifest.difficulty ? ` · ${manifest.difficulty}` : ''}
              </span>
            </Link>
          ))
        ) : (
          // Real, reportable content gap — Cross-Industry and Media/DRM have no
          // Industries-track module. Say so rather than rendering nothing.
          <span className="text-xs text-muted-foreground">No Industries-track module yet</span>
        )}
      </RollupRow>

      <RollupRow
        icon={BookMarked}
        label="Standards"
        count={stdGroups.reduce((n, g) => n + g.standards.length, 0)}
      >
        {stdGroups.length > 0 ? (
          <>
            {stdGroups.map((g) => (
              <span key={g.body} className="inline-flex flex-wrap items-center gap-1">
                <span className="type-small text-muted-foreground">{g.body}</span>
                {g.standards.map((s) => (
                  <AddressableStandardChip key={s.standardId} std={s} />
                ))}
              </span>
            ))}
            {/* What the green PQC mark on a chip means, and what a missing mark does not
                mean. Wording checked against every row of the standards table (a "none" row
                can still discuss the threat or say a mechanism is planned), so it defines
                the mark only and makes no claim about unmarked rows. */}
            <p
              data-testid="standards-pqc-legend"
              className="basis-full type-small text-muted-foreground"
            >
              PQC mark: the document names a post-quantum mechanism. No mark does not mean no
              quantum content: the document may discuss the threat, say a mechanism is planned, or
              name one only in a draft or recommendation.
            </p>
          </>
        ) : (
          // 10 of 22 industries have no rows. Decision 2026-08-13: do NOT
          // inherit the cross-industry set — an empty block is the honest
          // signal, and the Library link keeps the reader moving.
          <span className="text-xs text-muted-foreground">
            No sector-specific technical standards on record yet.{' '}
            {sectorHref && (
              <Link to={sectorHref} className="underline hover:text-primary">
                Browse the Library for this sector →
              </Link>
            )}
          </span>
        )}
      </RollupRow>

      <RollupRow icon={FlaskConical} label="Try it" count={tools.length}>
        {tools.map(({ tool, useCases }) => (
          <ToolChip
            key={tool.id}
            tool={tool}
            title={`${tool.name} — ${tool.description}. Used by: ${useCases
              .map((u) => u.useCaseLabel)
              .join(', ')}`}
          />
        ))}
      </RollupRow>

      <RollupRow icon={Scale} label="Regulatory">
        {regulatory.count > 0 ? (
          <Link
            to={regulatory.href}
            className="inline-flex items-center gap-1 text-xs text-foreground hover:text-primary"
          >
            <span className="font-medium">{regulatory.count}</span> PQC-relevant register record
            {regulatory.count === 1 ? '' : 's'} for this sector (binding status and scope vary; see
            each record)
            <ArrowRight size={11} className="opacity-60" />
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground">
            No PQC-relevant register records for this sector.
          </span>
        )}
      </RollupRow>
    </div>
  )
}

/**
 * Estimated cybersecurity-opportunity $ range, from
 * pqctoday-priv/maintenance/INDUSTRY-CYBER-OPPORTUNITY-RANKING-REPORT-08172026.md
 * — baseline market size x a compound cyber-spend-%-of-revenue ratio (mostly
 * ENISA NIS Investments 2025 sector data; see basis/confidence per row).
 * NOT an official-statistics figure like MarketSizeBadge's number — mixes
 * official (ENISA) and lower-rigor semi-official sources (CoSN, MS-ISAC),
 * self-computed compounds, and is a private research artifact never held to
 * this app's official-only sourcing bar. Shown here, clearly labeled as an
 * estimate with its confidence tier, rather than presented as equivalent to
 * the market-size figure it sits next to. The 4 industries the report
 * flagged "insufficient signal" (Crypto, Media, Payment Card, Insurance) and
 * the 3 fully exempt from market-size (Cross-Industry, HSM, IoT) have no
 * entry — omit the badge for those rather than guess a number.
 */
const CYBER_OPPORTUNITY: Record<
  string,
  { lo: number; hi: number; confidence: 'High' | 'Moderate' | 'Low'; basis: string }
> = {
  'Healthcare / Pharmaceutical': {
    lo: 23.85e9,
    hi: 27.01e9,
    confidence: 'Moderate',
    basis: 'ENISA Health sector (parent-level) x US CMS NHE baseline',
  },
  'Finance & Banking': {
    lo: 14.0e9,
    hi: 14.46e9,
    confidence: 'High',
    basis: 'ENISA Banking sector',
  },
  'Government & Defense': {
    lo: 10.56e9,
    hi: 11.43e9,
    confidence: 'Moderate',
    basis: 'ENISA Public Administration sector',
  },
  'Retail & E-Commerce': {
    lo: 7.03e9,
    hi: 9.25e9,
    confidence: 'Moderate',
    basis: 'RH-ISAC/IANS CISO Benchmark 2026, direct %-of-revenue',
  },
  'Cloud Computing / Data Centers': {
    lo: 6.27e9,
    hi: 6.97e9,
    confidence: 'High',
    basis: 'ENISA Digital Infrastructure (Cloud + Datacentre services, averaged)',
  },
  'IT Industry / Software': {
    lo: 6.26e9,
    hi: 6.56e9,
    confidence: 'Moderate',
    basis: 'ENISA ICT service management (B2B) — MSP/MSSP proxy',
  },
  [CRITICAL_INFRASTRUCTURE_SECTOR]: {
    lo: 5.3e9,
    hi: 6.9e9,
    confidence: 'High',
    basis: 'ENISA Energy sector — baseline is capex, not revenue',
  },
  Telecommunications: {
    lo: 5.19e9,
    hi: 5.66e9,
    confidence: 'High',
    basis: 'ENISA Digital Infrastructure (Telecoms)',
  },
  'Education / Research': {
    lo: 2.75e9,
    hi: 6.3e9,
    confidence: 'Low',
    basis: 'CoSN 2024 IT-budget survey x MS-ISAC/CIS NCSR — widest, least rigorous range',
  },
  'Legal / Notary / eSignature': {
    lo: 3.77e9,
    hi: 4.61e9,
    confidence: 'Low',
    basis: 'ENISA Digital Infrastructure (Trust services) — weak proxy, not law firms',
  },
  'Supply Chain / Logistics': {
    lo: 2.69e9,
    hi: 3.07e9,
    confidence: 'Moderate',
    basis: 'ENISA Transport sector (parent)',
  },
  'Water / Wastewater': {
    lo: 509.2e6,
    hi: 562.8e6,
    confidence: 'Moderate',
    basis: 'ENISA Drinking water + Waste water sectors, averaged',
  },
  'Automotive / Connected Vehicles': {
    lo: 0.48e9,
    hi: 0.55e9,
    confidence: 'Low',
    basis: 'ENISA Transport > Road transport — proxy only',
  },
  'Aerospace / Aviation / Space': {
    lo: 0.47e9,
    hi: 0.53e9,
    confidence: 'High',
    basis: 'ENISA Transport > Aviation',
  },
  'Rail / Transit': {
    lo: 0.13e9,
    hi: 0.15e9,
    confidence: 'High',
    basis: 'ENISA Transport > Railway',
  },
}

/** How the industry tiles are ordered, and what the second figure on a tile is. */
const CYBER_ESTIMATE_NOTE =
  '“Est. cyber opportunity” is this site’s own estimate of what the industry spends on cybersecurity in a year: its market size multiplied by the share a published survey says such organizations spend. It is not an official figure.'
const INDUSTRY_ORDER_NOTE =
  'Largest market first. “Est. cyber opportunity” is this site’s own estimate of yearly cybersecurity spending, not an official figure.'
const INDUSTRY_ORDER_INFO = `Industries with no official market size come last, in alphabetical order. ${CYBER_ESTIMATE_NOTE}`

function CyberOpportunityBadge({ industry }: { industry: string }) {
  const est = CYBER_OPPORTUNITY[industry]
  if (!est) return null
  return (
    <span
      aria-label={`Estimated cybersecurity opportunity range (${est.confidence} confidence). Basis: ${est.basis}`}
      className="type-small inline-flex items-center gap-1 rounded-[4px] bg-status-info/10 px-2 py-0.5 font-medium text-status-info"
    >
      Est. cyber opportunity: {formatMarketSizeRange(est.lo, est.hi)}
      <span className="font-normal">({est.confidence} confidence)</span>
    </span>
  )
}

// ── Main view ────────────────────────────────────────────────────────────────

export function IndustryLandscapeView({ shell }: { shell?: AlgorithmsShell } = {}) {
  const isPhone = useIsMobileShell()
  // Inside the simulation this reads the embed's local params, never the page URL.
  const [searchParams, setSearchParams] = useEmbedSearchParams()
  const { useCases, standards, marketSizes } = loadIndustryLandscape()
  const meta = getLandscapeMetadata()

  const selectedIndustry = canonicalThreatIndustry(searchParams.get('industry') ?? '') || null
  // The single RSA family became RSA-sig / RSA-kex on 2026-09-17; an old
  // deep link lands on the signature half rather than an empty lens.
  const rawMechanism = searchParams.get('mechanism')
  const selectedMechanism = rawMechanism === 'RSA' ? 'RSA-sig' : rawMechanism
  // ?construction=<id> (2026-11-13): the construction lens. An empty value
  // opens the lens with nothing picked (transition map and overview).
  const rawConstruction = searchParams.get('construction')
  const selectedConstruction = rawConstruction ? rawConstruction : null
  const constructionDef = selectedConstruction ? findConstruction(selectedConstruction) : undefined
  // ?param=<ALGORITHM_REGISTRY key>: the parameter-set lens. An empty or
  // unknown value opens the picker rather than failing.
  const rawParam = searchParams.get('param')
  const selectedParam = rawParam ? rawParam : null
  const paramKnown = selectedParam !== null && selectedParam in ALGORITHM_REGISTRY
  const mode: 'industry' | 'mechanism' | 'construction' | 'parameter' =
    rawConstruction !== null
      ? 'construction'
      : rawParam !== null
        ? 'parameter'
        : selectedMechanism
          ? 'mechanism'
          : 'industry'

  const marketByIndustry = useMemo(
    () => new Map(marketSizes.map((m) => [m.industry, m])),
    [marketSizes]
  )
  // Tile order (2026-08-17): descending by the market-size badge shown on
  // each tile, since that's the only ranking number the reader can actually
  // see — an earlier version sorted by a separate, unlabeled cyber-opportunity
  // estimate and it read as broken once market-size badges landed (e.g.
  // Energy's $3.40T badge outranking Financial Services' $2.44T while sitting
  // below it in the list). What you see is what determines the order now.
  // The 3 industries exempt from market-size entirely (Cross-Industry, HSM,
  // IoT) have no badge to sort by, so they fall back to alphabetical, always
  // after every industry that has one.
  const industries = useMemo(
    () =>
      Array.from(new Set(useCases.map((u) => u.industry))).sort((a, b) => {
        const sizeA = marketByIndustry.get(a)?.marketSizeUsd
        const sizeB = marketByIndustry.get(b)?.marketSizeUsd
        if (sizeA !== undefined && sizeB !== undefined) return sizeB - sizeA
        if (sizeA !== undefined) return -1
        if (sizeB !== undefined) return 1
        return a.localeCompare(b)
      }),
    [useCases, marketByIndustry]
  )
  const useCasesByIndustry = useMemo(() => {
    const map = new Map<string, IndustryUseCase[]>()
    for (const uc of useCases) {
      const list = map.get(uc.industry) ?? []
      list.push(uc)
      map.set(uc.industry, list)
    }
    return map
  }, [useCases])

  // ?landscapeQ=<words>: the search box. The box keeps its own text while typing and the address
  // follows a moment later; any other change of the address (Back, a link) changes the box. It
  // belongs to the Industry lens: the other lenses already list every use case of one algorithm.
  const searchParam = searchParams.get('landscapeQ') ?? ''
  const [searchText, setSearchText] = useState(searchParam)
  const [searchSeen, setSearchSeen] = useState(searchParam)
  const [searchTyped, setSearchTyped] = useState<string | null>(null)
  if (searchSeen !== searchParam) {
    setSearchSeen(searchParam)
    if (searchTyped === null) setSearchText(searchParam)
    else if (searchTyped === searchParam) setSearchTyped(null)
  }
  const searching = mode === 'industry' && searchText.trim() !== ''
  const textHits = useMemo(
    () => (searching ? searchUseCases(useCases, searchText) : useCases),
    [searching, useCases, searchText]
  )
  // ?migration=<status>: the use cases at one stage, set by the status tiles. A link to one use case
  // wins over it, so a shared card is never filtered away.
  const migrationParam = searchParams.get('migration')
  const migration =
    mode === 'industry' && !searchParams.get('usecase') ? stageFilterFrom(migrationParam) : null
  const searchHits = useMemo(
    () => (migration ? textHits.filter((u) => atStage(u, migration)) : textHits),
    [textHits, migration]
  )
  const listing = searching || migration !== null

  // A pick is a step that Back undoes; typing in the search box and dismissing a notice are not.
  const update = (updates: Record<string, string | null>, step = false) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(updates)) {
          if (v === null) next.delete(k)
          else next.set(k, v)
        }
        return next
      },
      { replace: !step }
    )
  }
  const pick = (updates: Record<string, string | null>) => update(updates, true)

  // Picking another industry or mechanism moves off the linked use case/standard.
  // Keyboard/screen-reader users lose their place when the tile they pressed
  // unmounts, so a user pick (not a deep link) moves focus to what replaced it:
  // the industry's heading, or back to the tile they came from.
  const pendingFocus = useRef<{ kind: 'industry' } | { kind: 'grid'; from: string | null } | null>(
    null
  )
  const pickIndustry = (industry: string | null) => {
    pendingFocus.current = industry
      ? { kind: 'industry' }
      : { kind: 'grid', from: selectedIndustry }
    pick({
      industry,
      mechanism: null,
      construction: null,
      param: null,
      usecase: null,
      standard: null,
    })
  }
  useEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    if (target.kind === 'industry') {
      const heading = document.querySelector<HTMLElement>('[data-landscape-main] :is(h2, h3)')
      if (heading) {
        heading.tabIndex = -1
        heading.focus()
      }
      return
    }
    const tiles = document.querySelectorAll<HTMLElement>('[data-industry]')
    if (tiles.length === 0) return
    const from = Array.from(tiles).find((t) => t.dataset.industry === target.from)
    ;(from ?? tiles[0]).focus()
  }, [selectedIndustry])
  const changeSearch = (value: string) => {
    setSearchText(value)
    setSearchTyped(value === searchParam ? null : value)
    // A search is a new list, not the linked card: drop the link so it cannot filter against it.
    // The tab goes in too, so a copied address opens here even for a role that starts elsewhere.
    update({
      landscapeQ: value || null,
      usecase: null,
      standard: null,
      ...(value && !searchParams.has('tab') ? { tab: 'landscape' } : {}),
    })
  }
  const pickMigration = (next: StageFilter | null) =>
    pick({
      migration: next,
      usecase: null,
      standard: null,
      ...(next && !searchParams.has('tab') ? { tab: 'landscape' } : {}),
    })
  const pickMechanism = (mechanism: string | null) =>
    pick({
      migration: null,
      landscapeQ: null,
      mechanism,
      construction: null,
      param: null,
      industry: null,
      usecase: null,
      standard: null,
    })
  const pickConstruction = (construction: string | null) =>
    pick({
      migration: null,
      landscapeQ: null,
      construction: construction ?? '',
      mechanism: null,
      param: null,
      industry: null,
      usecase: null,
      standard: null,
    })
  const pickParameter = (param: string | null) =>
    pick({
      migration: null,
      landscapeQ: null,
      param: param ?? '',
      construction: null,
      mechanism: null,
      industry: null,
      usecase: null,
      standard: null,
    })
  const usage = useMemo(() => constructionUsage(useCases, standards), [useCases, standards])

  // ?usecase=<useCaseId>: open its industry (unless the mechanism lens
  // already lists it), then scroll to and ring its card. Case-insensitive.
  const usecaseParam = searchParams.get('usecase')
  const linkedUseCase = useMemo(() => {
    const q = usecaseParam?.trim().toLowerCase()
    return q ? (useCases.find((u) => u.useCaseId.toLowerCase() === q) ?? null) : null
  }, [useCases, usecaseParam])
  const linkedUseCaseShown =
    !!linkedUseCase &&
    (mode === 'mechanism'
      ? linkedUseCase.classicalMechanisms.includes(selectedMechanism ?? '') ||
        linkedUseCase.pqcMechanisms.includes(selectedMechanism ?? '')
      : mode === 'construction'
        ? linkedUseCase.classicalConstructions.includes(constructionDef?.id ?? '') ||
          linkedUseCase.pqcConstructions.includes(constructionDef?.id ?? '')
        : mode === 'parameter'
          ? linkedUseCase.classicalParameters.includes(selectedParam ?? '') ||
            linkedUseCase.pqcParameters.includes(selectedParam ?? '')
          : selectedIndustry === linkedUseCase.industry)
  useEffect(() => {
    if (!linkedUseCase || linkedUseCaseShown) return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('industry', linkedUseCase.industry)
        next.delete('mechanism')
        next.delete('construction')
        next.delete('param')
        return next
      },
      { replace: true }
    )
  }, [linkedUseCase, linkedUseCaseShown, setSearchParams])
  const usecaseTarget = linkedUseCaseShown ? `usecase-${linkedUseCase.useCaseId}` : null
  useScrollToDeepLinkTarget(usecaseTarget, usecaseTarget ? deepLinkSelector(usecaseTarget) : null, {
    block: 'start',
  })

  // ?standard=<standard_id>: same contract as ?usecase. standard_id is the
  // standards CSV's key (unique, and the FK use cases cite in
  // related_standards), so a link survives label edits. A standard belongs to
  // one industry; the mechanism lens keeps it when the lens lists it.
  // A ?usecase link wins if both are present — it is the more specific target.
  const standardParam = searchParams.get('standard')
  const linkedStandard = useMemo(() => {
    const q = standardParam?.trim().toLowerCase()
    return q ? (standards.find((s) => s.standardId.toLowerCase() === q) ?? null) : null
  }, [standards, standardParam])
  const linkedStandardShown =
    !!linkedStandard &&
    (mode === 'mechanism'
      ? linkedStandard.mechanismsReferenced.includes(selectedMechanism ?? '')
      : mode === 'construction'
        ? linkedStandard.constructionsReferenced.includes(constructionDef?.id ?? '')
        : mode !== 'parameter' && selectedIndustry === linkedStandard.industry)
  useEffect(() => {
    if (!linkedStandard || linkedStandardShown || linkedUseCase) return
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('industry', linkedStandard.industry)
        next.delete('mechanism')
        next.delete('construction')
        next.delete('param')
        return next
      },
      { replace: true }
    )
  }, [linkedStandard, linkedStandardShown, linkedUseCase, setSearchParams])
  const standardTarget =
    linkedStandardShown && !usecaseTarget ? `standard-${linkedStandard.standardId}` : null
  useScrollToDeepLinkTarget(
    standardTarget,
    standardTarget ? deepLinkSelector(standardTarget) : null
  )

  const mechanismDef = selectedMechanism ? getMechanismFamily(selectedMechanism) : undefined
  const mechanismHits = useMemo(() => {
    if (!selectedMechanism) return []
    return useCases.filter(
      (u) =>
        u.classicalMechanisms.includes(selectedMechanism) ||
        u.pqcMechanisms.includes(selectedMechanism)
    )
  }, [useCases, selectedMechanism])
  const standardsForMechanism = useMemo(() => {
    if (!selectedMechanism) return []
    return standards.filter((s) => s.mechanismsReferenced.includes(selectedMechanism))
  }, [standards, selectedMechanism])

  // ── What the view tools and the data line say ──
  const modeSwitch = (
    <ViewSwitch
      label="Explore by"
      options={[
        { value: 'industry', label: 'Industry' },
        { value: 'mechanism', label: 'Mechanism' },
        { value: 'construction', label: 'Construction' },
        { value: 'parameter', label: 'Parameter set' },
      ]}
      value={mode}
      onChange={(m) => {
        if (m === 'industry')
          pick({
            mechanism: null,
            construction: null,
            param: null,
            usecase: null,
            standard: null,
          })
        else if (m === 'mechanism') {
          if (mode !== 'mechanism') pickMechanism('RSA')
        } else if (m === 'parameter') {
          if (mode !== 'parameter') pickParameter(null)
        } else if (mode !== 'construction' || selectedConstruction) pickConstruction(null)
      }}
    />
  )
  const dataLine = meta.landscape ? (
    <DataSourceLine name={LANDSCAPE_DATA_NAME} updated={meta.landscape.lastUpdate} />
  ) : null
  const scopeNote =
    'Market estimates, candidate migration paths and certification notes here are context from the cited sources, not recommendations or compliance conclusions.'

  // ── The facet column: the mechanisms (Classical, PQC) or the constructions (by outlook) ──
  const mechanismUses = (family: string) =>
    useCases.filter(
      (u) => u.classicalMechanisms.includes(family) || u.pqcMechanisms.includes(family)
    ).length
  const mechanismGroupOf = (title: string, id: string, families: { family: string }[]) => ({
    id,
    title,
    active: families.some((m) => m.family === selectedMechanism),
    items: families.map((m) => ({
      id: m.family,
      label: mechanismWord(m.family),
      count: mechanismUses(m.family),
      pressed: m.family === selectedMechanism,
      title: (() => {
        const def = getMechanismFamily(m.family)
        return def ? `${mechanismWord(def.family)} — ${def.kinds.join(', ')}` : m.family
      })(),
      onToggle: (on: boolean) => (on ? pickMechanism(m.family) : pick({ mechanism: null })),
    })),
  })
  const facetGroups: FacetColumnGroup[] =
    mode === 'mechanism'
      ? [
          mechanismGroupOf('Classical', 'classical', CLASSICAL_MECHANISM_FAMILIES),
          mechanismGroupOf('PQC', 'pqc', PQC_MECHANISM_FAMILIES),
        ]
      : mode === 'construction'
        ? PQC_OUTLOOK_ORDER.flatMap((o) => {
            const list = CRYPTO_CONSTRUCTIONS.filter((c) => c.outlook === o)
            if (list.length === 0) return []
            return [
              {
                id: `outlook-${o}`,
                title: PQC_OUTLOOK_LABEL[o],
                active: list.some((c) => c.id === constructionDef?.id),
                items: list.map((c) => ({
                  id: c.id,
                  label: constructionWord(c.id),
                  count: usageTotal(usage.get(c.id)),
                  pressed: c.id === constructionDef?.id,
                  title: `${c.label} — ${PQC_OUTLOOK_LABEL[c.outlook]}. The number counts the rows that use the construction (use cases, standards, and use cases that use it inside another construction).`,
                  onToggle: (on: boolean) => pickConstruction(on ? c.id : null),
                })),
              },
            ]
          })
        : []
  const facetColumn =
    facetGroups.length > 0 ? (
      <FacetColumn
        groups={facetGroups}
        label={mode === 'mechanism' ? 'Filter by mechanism' : 'Filter by construction'}
      />
    ) : undefined

  // ── The ONE filter row: the lens and the industry pills (Industry), or the lens alone ──
  const industryFacets: FacetOption[] = industries.map((ind) => ({
    slug: ind,
    label: ind,
    count: useCasesByIndustry.get(ind)?.length ?? 0,
  }))
  const industryRow = (
    <LensOnlyRow
      facetKey="industry"
      label={mode === 'industry' ? 'Industry' : undefined}
      // Three names and the search box share one line at 1440; the tiles below name every industry.
      maxVisible={3}
      facets={mode === 'industry' ? industryFacets : []}
      value={mode === 'industry' ? selectedIndustry : null}
      onFacetChange={(slug) => pickIndustry(slug)}
      search={
        mode === 'industry'
          ? {
              value: searchText,
              onChange: changeSearch,
              label: 'Search use cases',
              placeholder: 'Search use cases…',
            }
          : undefined
      }
    />
  )
  // Phone: one row, the Filters sheet (the lens, the industry pills and the facet groups).
  const filters = isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {industryRow}
            {facetColumn}
          </>
        }
        activeFilterCount={
          (selectedIndustry || mechanismDef || constructionDef || paramKnown ? 1 : 0) +
          (searching ? 1 : 0) +
          (migration ? 1 : 0)
        }
        onClearAll={() =>
          update({
            industry: null,
            mechanism: null,
            construction: null,
            param: null,
            landscapeQ: null,
            migration: null,
          })
        }
      />
    </div>
  ) : (
    industryRow
  )

  // ── The three deep-link notes ──
  const notices = (
    <>
      {usecaseParam && !linkedUseCase && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={`No industry use case matches "${usecaseParam}" — it may have been renamed or retired.`}
            onDismiss={() => update({ usecase: null })}
          />
        </div>
      )}
      {standardParam && !linkedStandard && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={`No industry standard matches "${standardParam}" — it may have been renamed or retired.`}
            onDismiss={() => update({ standard: null })}
          />
        </div>
      )}
      {selectedParam && !paramKnown && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={`No parameter set matches "${selectedParam}" — it may have been renamed or retired.`}
            onDismiss={() => update({ param: '' })}
          />
        </div>
      )}
      {selectedConstruction && !constructionDef && (
        <div data-notice>
          <DeepLinkNotice
            kind="not-found"
            message={`No construction matches "${selectedConstruction}" — it may have been renamed or retired.`}
            onDismiss={() => update({ construction: '' })}
          />
        </div>
      )}
    </>
  )

  const clearListing = () => {
    setSearchText('')
    setSearchTyped(null)
    update({ landscapeQ: null, migration: null })
  }
  const activeFilters: ActiveFilter[] = migration
    ? [
        {
          id: 'migration',
          // eslint-disable-next-line security/detect-object-injection -- a typed stage key
          label: `Stage: ${STAGE_LABEL[migration]}`,
          onClear: () => pickMigration(null),
        },
      ]
    : []

  const tilesBlock = (title: string, aside: string, tiles: StatTile[]) => (
    <StatTiles
      title={title}
      hideTitle={false}
      aside={aside}
      info={<span data-testid="landscape-scope-note">{scopeNote}</span>}
      tiles={tiles}
    />
  )
  const plainTile = (id: string, label: string, value: number): StatTile => ({
    id,
    label,
    value: value.toLocaleString('en-GB'),
  })

  const noMatchTitle = searching
    ? `No use case matches “${searchText.trim()}”${migration ? ' at this stage' : ''}.`
    : 'No use case here is at this stage.'
  // The stages, each a filter of the list: press one to see its use cases, again to see all.
  const stageTiles = (rows: readonly IndustryUseCase[]): StatTile[] => [
    // A phone's strip has room for the stages; there the heading line gives the total.
    ...(isPhone
      ? []
      : [
          {
            ...plainTile('all', 'use cases', rows.length),
            action: 'Show all use cases ›',
            pressed: migration === null,
            onSelect: () => pickMigration(null),
          },
        ]),
    ...LANDSCAPE_STAGES.map((k) => ({
      ...plainTile(
        k,
        // eslint-disable-next-line security/detect-object-injection -- a typed stage key
        STAGE_LABEL[k],
        rows.filter((u) => stageOf(u) === k).length
      ),
      // eslint-disable-next-line security/detect-object-injection -- a typed stage key
      shortLabel: isPhone ? STAGE_SHORT[k] : undefined,
      action: migration === k ? 'Show all use cases ›' : 'Filter the list ›',
      pressed: migration === k,
      onSelect: () => pickMigration(migration === k ? null : k),
    })),
  ]

  let tiles: React.ReactNode
  let main: React.ReactNode
  const sections: ShapeSection[] = []

  if (mode === 'mechanism') {
    tiles = tilesBlock(
      'At a glance',
      mechanismDef ? `where ${mechanismWord(mechanismDef.family)} is used` : 'mechanisms',
      mechanismDef
        ? [
            plainTile(
              'use-cases',
              mechanismHits.length === 1 ? 'use case' : 'use cases',
              mechanismHits.length
            ),
            plainTile(
              'industries',
              'industries',
              new Set(mechanismHits.map((u) => u.industry)).size
            ),
            plainTile(
              'standards',
              standardsForMechanism.length === 1
                ? 'standard referencing it'
                : 'standards referencing it',
              standardsForMechanism.length
            ),
            plainTile(
              'parameter-sets',
              mechanismDef.registryMembers.length === 1 ? 'parameter set' : 'parameter sets',
              mechanismDef.registryMembers.length
            ),
          ]
        : [
            plainTile('classical', 'classical mechanisms', CLASSICAL_MECHANISM_FAMILIES.length),
            plainTile('pqc', 'PQC mechanisms', PQC_MECHANISM_FAMILIES.length),
          ]
    )
    main = (
      <>
        <BlockFrame
          title={mechanismWord(mechanismDef?.family ?? selectedMechanism ?? 'Mechanism')}
          aside={modeSwitch}
          dataAttrs={{ 'data-landscape-main': '' }}
        >
          <>
            {mechanismDef && (
              <div className="mb-4 rounded-2xl border border-border bg-muted/30 p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">
                    {mechanismWord(mechanismDef.family)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {mechanismDef.classical ? 'classical' : 'post-quantum'} ·{' '}
                    {mechanismDef.kinds.join(', ')} · {mechanismDef.registryMembers.length}{' '}
                    parameter set{mechanismDef.registryMembers.length === 1 ? '' : 's'}
                  </span>
                  {mechanismDef.cycloneDxFamilies.length > 0 ? (
                    <span
                      className="type-small inline-flex items-center gap-1 rounded-[4px] bg-primary/10 px-2 py-0.5 text-primary"
                      aria-label={`CycloneDX ${CYCLONEDX_REGISTRY.specVersion} algorithmFamily (${CYCLONEDX_REGISTRY.verifiedAgainst})`}
                    >
                      CycloneDX: {mechanismDef.cycloneDxFamilies.join(', ')}
                    </span>
                  ) : (
                    <span
                      className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      title="No entry in the CycloneDX 1.7 cryptography registry"
                    >
                      No CycloneDX registry entry
                    </span>
                  )}
                </div>
                <AlgorithmExplanationBlock family={mechanismDef.family} />
                {(() => {
                  const replacedBy = mechanismDef.classical
                    ? pqcReplacementsFor(mechanismDef.family)
                    : []
                  const replaces = mechanismDef.replaces ?? []
                  if (mechanismDef.quantumSafeNote) {
                    return (
                      <p
                        className="mt-1.5 text-xs text-muted-foreground"
                        data-testid="lens-quantum-safe"
                      >
                        {mechanismDef.quantumSafeNote}
                      </p>
                    )
                  }
                  if (mechanismDef.classical && replacedBy.length === 0) {
                    return (
                      <p
                        className="mt-1.5 text-xs text-muted-foreground"
                        data-testid="lens-no-replacement"
                      >
                        No standardized PQC successor. {mechanismDef.noReplacementReason}
                      </p>
                    )
                  }
                  const list = mechanismDef.classical ? replacedBy.map((m) => m.family) : replaces
                  return (
                    <div
                      className="mt-1.5 flex flex-wrap items-center gap-1.5"
                      data-testid="lens-replacement"
                    >
                      <span className="type-eyebrow text-muted-foreground">
                        {mechanismDef.classical ? 'Candidate migration path' : 'May replace'}
                      </span>
                      {list.map((f) => (
                        <MechanismChip key={f} family={f} onSelect={pickMechanism} />
                      ))}
                    </div>
                  )
                })()}
                {constructionsUsingAlgorithm(mechanismDef.family).length > 0 && (
                  <div
                    className="mt-1.5 flex flex-wrap items-center gap-1.5"
                    data-testid="lens-used-inside"
                  >
                    <span className="type-eyebrow text-muted-foreground">Used inside</span>
                    {constructionsUsingAlgorithm(mechanismDef.family).map((c) => (
                      <ConstructionChip key={c.id} id={c.id} onSelect={pickConstruction} />
                    ))}
                  </div>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  Used in {mechanismHits.length} use case{mechanismHits.length === 1 ? '' : 's'}{' '}
                  across {new Set(mechanismHits.map((u) => u.industry)).size} industries
                  {standardsForMechanism.length > 0 &&
                    ` · referenced by ${standardsForMechanism.length} standard${standardsForMechanism.length === 1 ? '' : 's'}`}
                  .
                </p>
                {standardsForMechanism.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="type-eyebrow text-muted-foreground">Referenced by</span>
                    {standardsForMechanism.map((s) => (
                      <AddressableStandardChip key={`${s.industry}-${s.standardId}`} std={s} />
                    ))}
                  </div>
                )}
              </div>
            )}

            <QuantumRiskLegend />
            <div className="space-y-6">
              {industries
                .filter((ind) => mechanismHits.some((u) => u.industry === ind))
                .map((ind) => {
                  const IndIcon = INDUSTRY_ICONS[ind] ?? Globe
                  const hits = mechanismHits.filter((u) => u.industry === ind)
                  const market = marketByIndustry.get(ind)
                  return (
                    <div key={ind}>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => pickIndustry(ind)}
                        className="mb-2 flex h-auto min-w-0 flex-wrap items-center gap-2 whitespace-normal p-0 text-left hover:bg-transparent"
                        title={`Open ${ind} in industry view`}
                      >
                        <IndIcon size={18} className="text-primary" />
                        <span className="font-medium text-foreground hover:text-primary">
                          {ind}
                        </span>
                        {market && <MarketSizeBadge m={market} />}
                      </Button>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {hits.map((uc) => (
                          <UseCaseCard
                            key={uc.useCaseId}
                            uc={uc}
                            standards={standards}
                            linked={uc.useCaseId === linkedUseCase?.useCaseId}
                            onPickMechanism={pickMechanism}
                            onPickConstruction={pickConstruction}
                            onPickParameter={pickParameter}
                            industryDefaultModuleId={defaultLearnModuleForIndustry(ind, useCases)}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
            </div>
          </>
        </BlockFrame>
        {dataLine}
      </>
    )
  } else if (mode === 'parameter') {
    const paramHits = paramKnown ? landscapeUseCasesForParameter(useCases, selectedParam) : []
    tiles = tilesBlock(
      'At a glance',
      paramKnown ? `where ${selectedParam} is named` : 'parameter sets',
      paramKnown
        ? [
            plainTile(
              'use-cases',
              paramHits.length === 1 ? 'use case' : 'use cases',
              paramHits.length
            ),
            plainTile('industries', 'industries', new Set(paramHits.map((u) => u.industry)).size),
          ]
        : [
            plainTile(
              'parameter-sets',
              'parameter sets named by a use case',
              parameterSuggestions(useCases).filter((s) => s.count > 0).length
            ),
          ]
    )
    main = (
      <>
        <BlockFrame
          title={paramKnown ? selectedParam : 'Parameter sets'}
          aside={modeSwitch}
          info="Parameter sets are the named sizes of an algorithm, such as ECDSA P-256 or ML-KEM-768. A use case lists one only when a source names it. Pick a parameter set to see those use cases."
          dataAttrs={{ 'data-landscape-main': '' }}
        >
          <>
            {!paramKnown && <ParameterPicker useCases={useCases} onPick={pickParameter} />}
            {paramKnown && (
              <>
                <ParameterHeader
                  paramKey={selectedParam}
                  useCaseCount={paramHits.length}
                  industryCount={new Set(paramHits.map((u) => u.industry)).size}
                />
                <div className="mb-3 flex items-center gap-1.5">
                  <ParameterChip id={selectedParam} active onSelect={() => pickParameter(null)} />
                  <span className="text-xs text-muted-foreground">Select again to clear.</span>
                </div>
                {paramHits.length === 0 && (
                  <p className="text-sm text-muted-foreground" data-testid="parameter-empty">
                    No use case names {selectedParam} yet.
                  </p>
                )}
                {paramHits.length > 0 && <QuantumRiskLegend />}
                <div className="space-y-6">
                  {industries
                    .filter((ind) => paramHits.some((u) => u.industry === ind))
                    .map((ind) => {
                      const IndIcon = INDUSTRY_ICONS[ind] ?? Globe
                      return (
                        <div key={ind}>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => pickIndustry(ind)}
                            className="mb-2 flex h-auto min-w-0 flex-wrap items-center gap-2 whitespace-normal p-0 text-left hover:bg-transparent"
                            title={`Open ${ind} in industry view`}
                          >
                            <IndIcon size={18} className="text-primary" />
                            <span className="font-medium text-foreground hover:text-primary">
                              {ind}
                            </span>
                          </Button>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {paramHits
                              .filter((u) => u.industry === ind)
                              .map((uc) => (
                                <UseCaseCard
                                  key={uc.useCaseId}
                                  uc={uc}
                                  standards={standards}
                                  linked={uc.useCaseId === linkedUseCase?.useCaseId}
                                  onPickMechanism={pickMechanism}
                                  onPickConstruction={pickConstruction}
                                  onPickParameter={pickParameter}
                                  industryDefaultModuleId={defaultLearnModuleForIndustry(
                                    ind,
                                    useCases
                                  )}
                                />
                              ))}
                          </div>
                        </div>
                      )
                    })}
                </div>
              </>
            )}
          </>
        </BlockFrame>
        {dataLine}
      </>
    )
  } else if (mode === 'construction') {
    const stanceCount = (o: (typeof PQC_OUTLOOK_ORDER)[number]) =>
      CRYPTO_CONSTRUCTIONS.filter((c) => c.outlook === o).length
    tiles = tilesBlock(
      'At a glance',
      'constructions by what happens to them in the transition',
      PQC_OUTLOOK_ORDER.filter((o) => stanceCount(o) > 0).map((o) =>
        plainTile(`outlook-${o}`, PQC_OUTLOOK_LABEL[o], stanceCount(o))
      )
    )
    if (!constructionDef) {
      sections.push({
        id: 'the-transition-at-a-glance',
        title: 'The transition at a glance',
        summary: "Today's constructions on the left, the post-quantum picture on the right",
        defaultOpen: true,
        content: <TransitionMap usage={usage} onPick={pickConstruction} />,
      })
    }
    main = (
      <>
        <BlockFrame
          title={constructionDef ? constructionWord(constructionDef.id) : 'Constructions'}
          aside={modeSwitch}
          info="Numbers count the rows that use each construction (use cases, standards, and use cases that use it inside another construction). Pick a construction to see them; pick it again to return to this overview."
          dataAttrs={{ 'data-landscape-main': '' }}
        >
          <>
            {!constructionDef && (
              <ConstructionsOverview
                industries={industries}
                usage={usage}
                onPick={pickConstruction}
              />
            )}
            {constructionDef && (
              <>
                <ConstructionCard
                  c={constructionDef}
                  usage={usage.get(constructionDef.id)}
                  onPick={pickConstruction}
                />
                {(usage.get(constructionDef.id)?.standards.length ?? 0) > 0 && (
                  <div
                    className="mb-4 flex flex-wrap items-center gap-1.5"
                    data-testid="construction-standards"
                  >
                    <span className="type-eyebrow text-muted-foreground">Cited by standards</span>
                    {usage.get(constructionDef.id)!.standards.map((st) => (
                      <AddressableStandardChip key={`${st.industry}-${st.standardId}`} std={st} />
                    ))}
                  </div>
                )}
                {(usage.get(constructionDef.id)?.direct.length ?? 0) === 0 &&
                  (usage.get(constructionDef.id)?.standards.length ?? 0) > 0 && (
                    <div
                      className="mb-4 rounded-2xl border border-border bg-muted/30 p-3 text-xs"
                      data-testid="construction-standard-links"
                    >
                      <p className="type-eyebrow text-muted-foreground">
                        Use cases linked from the citing standards
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        No use case names {constructionWord(constructionDef.id)} itself. The use
                        cases below are linked to the standards that cite it, so they show where
                        those standards apply. They are not use cases that run or plan this
                        construction.
                      </p>
                      {linkedUseCasesFromStandards(usage.get(constructionDef.id), useCases)
                        .length === 0 ? (
                        <p className="mt-2 text-muted-foreground">
                          The citing standards do not link a use case yet.
                        </p>
                      ) : (
                        <ul className="mt-2 space-y-1.5">
                          {linkedUseCasesFromStandards(usage.get(constructionDef.id), useCases).map(
                            ({ useCase: uc, standards: via }) => (
                              <li key={uc.useCaseId} className="flex flex-wrap items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  onClick={() => update({ usecase: uc.useCaseId })}
                                  className="h-auto p-0 text-xs text-primary hover:underline"
                                >
                                  {uc.useCaseLabel}
                                </Button>
                                <span className="text-muted-foreground">({uc.industry}) via</span>
                                {via.map((st) => (
                                  <AddressableStandardChip
                                    key={`${st.industry}-${st.standardId}`}
                                    std={st}
                                  />
                                ))}
                              </li>
                            )
                          )}
                        </ul>
                      )}
                    </div>
                  )}
                {(usage.get(constructionDef.id)?.direct.length ?? 0) > 0 && <QuantumRiskLegend />}
                <div className="space-y-6">
                  {industries
                    .filter((ind) =>
                      usage.get(constructionDef.id)?.direct.some((d) => d.useCase.industry === ind)
                    )
                    .map((ind) => {
                      const IndIcon = INDUSTRY_ICONS[ind] ?? Globe
                      const hits = usage
                        .get(constructionDef.id)!
                        .direct.filter((d) => d.useCase.industry === ind)
                      return (
                        <div key={ind} data-testid={`construction-industry-${ind}`}>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => pickIndustry(ind)}
                            className="mb-2 flex h-auto min-w-0 flex-wrap items-center gap-2 whitespace-normal p-0 text-left hover:bg-transparent"
                            title={`Open ${ind} in industry view`}
                          >
                            <IndIcon size={18} className="text-primary" />
                            <span className="font-medium text-foreground hover:text-primary">
                              {ind}
                            </span>
                          </Button>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {hits.map(({ useCase: uc, side }) => (
                              <div key={uc.useCaseId}>
                                <p className="type-eyebrow mb-1 text-muted-foreground">
                                  {side === 'today'
                                    ? 'Used today'
                                    : side === 'target'
                                      ? 'Migration target'
                                      : 'Used today and as the target'}
                                </p>
                                <UseCaseCard
                                  uc={uc}
                                  standards={standards}
                                  linked={uc.useCaseId === linkedUseCase?.useCaseId}
                                  onPickMechanism={pickMechanism}
                                  onPickConstruction={pickConstruction}
                                  onPickParameter={pickParameter}
                                  industryDefaultModuleId={defaultLearnModuleForIndustry(
                                    ind,
                                    useCases
                                  )}
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  {(usage.get(constructionDef.id)?.inside.length ?? 0) > 0 && (
                    <div data-testid="construction-inside">
                      <p className="type-eyebrow mb-1 text-muted-foreground">
                        Used inside another construction
                      </p>
                      <ul className="space-y-1 text-xs">
                        {usage.get(constructionDef.id)!.inside.map(({ useCase: uc, via }) => (
                          <li key={uc.useCaseId} className="flex flex-wrap items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => update({ usecase: uc.useCaseId })}
                              className="h-auto p-0 text-xs text-primary hover:underline"
                            >
                              {uc.useCaseLabel}
                            </Button>
                            <span className="text-muted-foreground">({uc.industry}) via</span>
                            <ConstructionChip id={via} onSelect={pickConstruction} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        </BlockFrame>
        {dataLine}
      </>
    )
  } else if (!selectedIndustry && listing) {
    const hitIndustries = industries.filter((ind) => searchHits.some((u) => u.industry === ind))
    tiles = migration
      ? tilesBlock(
          'Where industries stand',
          searching
            ? `“${searchText.trim()}”`
            : isPhone
              ? `${useCases.length} use cases`
              : 'Press a stage to list its use cases',
          stageTiles(textHits)
        )
      : tilesBlock('Search results', `“${searchText.trim()}”`, [
          plainTile(
            'use-cases',
            searchHits.length === 1 ? 'use case' : 'use cases',
            searchHits.length
          ),
          plainTile(
            'industries',
            hitIndustries.length === 1 ? 'industry' : 'industries',
            hitIndustries.length
          ),
        ])
    main = (
      <>
        <BlockFrame
          // eslint-disable-next-line security/detect-object-injection -- a typed stage key
          title={migration ? STAGE_LABEL[migration] : 'Search results'}
          aside={modeSwitch}
          description={
            migration
              ? `${searchHits.length} use case${searchHits.length === 1 ? '' : 's'} in ${hitIndustries.length} ${hitIndustries.length === 1 ? 'industry' : 'industries'}`
              : undefined
          }
          dataAttrs={{ 'data-landscape-main': '' }}
          status={searchHits.length === 0 ? 'empty' : 'ready'}
          emptyThing="use cases"
          emptyTitle={noMatchTitle}
          onClearFilters={clearListing}
        >
          <QuantumRiskLegend />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {searchHits.map((uc) => (
              <UseCaseCard
                key={uc.useCaseId}
                uc={uc}
                standards={standards}
                linked={uc.useCaseId === linkedUseCase?.useCaseId}
                onPickMechanism={pickMechanism}
                onPickConstruction={pickConstruction}
                onPickParameter={pickParameter}
                showIndustry
              />
            ))}
          </div>
        </BlockFrame>
        {dataLine}
      </>
    )
  } else if (!selectedIndustry) {
    tiles = tilesBlock(
      'Where industries stand',
      isPhone ? `${useCases.length} use cases` : 'Press a stage to list its use cases',
      stageTiles(useCases)
    )
    main = (
      <>
        <CardGrid
          title="Industries"
          aside={modeSwitch}
          description={isPhone ? 'Largest market first.' : INDUSTRY_ORDER_NOTE}
          info={INDUSTRY_ORDER_INFO}
          cards={industries.map((ind) => {
            const market = marketByIndustry.get(ind)
            const count = useCasesByIndustry.get(ind)?.length ?? 0
            return {
              id: ind,
              title: ind,
              chips: (
                <div className="flex flex-wrap items-center gap-1.5">
                  {market && <MarketSizeBadge m={market} />}
                  <CyberOpportunityBadge industry={ind} />
                </div>
              ),
              body: `${count} use case${count === 1 ? '' : 's'}`,
              action: {
                label: 'See the list ›',
                ariaLabel: `${ind}: ${count} use case${count === 1 ? '' : 's'}`,
                onClick: () => pickIndustry(ind),
                dataAttrs: { 'data-industry': ind },
              },
            }
          })}
        />
        {dataLine}
      </>
    )
    sections.push({
      id: 'use-cases-by-industry',
      title: 'Use cases by industry',
      summary: 'The number of use cases in each industry, as a chart or a table',
      count: industries.length,
      content: (
        <ChartPanel
          title="Use cases by industry"
          hideTitle
          bars={industries.map((ind) => ({
            label: ind,
            value: useCasesByIndustry.get(ind)?.length ?? 0,
          }))}
          onSelectBar={pickIndustry}
          table={{
            columns: ['Industry', 'Use cases', 'Market size'],
            rows: industries.map((ind) => {
              const market = marketByIndustry.get(ind)
              return [
                ind,
                useCasesByIndustry.get(ind)?.length ?? 0,
                market ? formatMarketSize(market.marketSizeUsd) : 'No official market-size figure',
              ]
            }),
          }}
          source={
            meta.landscape
              ? `Data source: ${formatDataSourceLine(LANDSCAPE_DATA_NAME, meta.landscape.lastUpdate)}`
              : 'Data source: industry landscape'
          }
        />
      ),
    })
  } else {
    const cases = useCasesByIndustry.get(selectedIndustry) ?? []
    const shownCases = listing ? searchHits.filter((u) => u.industry === selectedIndustry) : cases
    const market = marketByIndustry.get(selectedIndustry)
    const selectedThreatsHref = threatsForIndustry(selectedIndustry)
    const stdGroups = standardsForIndustry(selectedIndustry, standards)
    const crossModules = learnModulesForIndustry(selectedIndustry, cases)
    const crossTools = toolsForIndustry(selectedIndustry, cases)
    const regulatory = regulatoryFor(selectedIndustry)
    tiles = tilesBlock('In this industry', selectedIndustry, [
      plainTile('use-cases', cases.length === 1 ? 'use case' : 'use cases', cases.length),
      plainTile(
        'standards',
        'standards',
        stdGroups.reduce((n, g) => n + g.standards.length, 0)
      ),
      plainTile('learn', 'Learn modules', crossModules.length),
      plainTile('tools', 'tools to try', crossTools.length),
    ])
    const inIndustry = constructionsInIndustry(selectedIndustry, usage)
    const named = new Set(inIndustry.map((r) => r.id))
    const cited = constructionsCitedByIndustryStandards(selectedIndustry, usage).filter(
      (r) => !named.has(r.id)
    )
    sections.push({
      id: 'learn-standards-tools-regulatory',
      title: 'Learn, standards, tools and regulatory',
      summary: `What else the Hub holds for ${selectedIndustry}`,
      // A ?standard link targets a standard chip in this section: it opens on arrival.
      defaultOpen: Boolean(linkedStandard),
      content: (
        <IndustryCrossRefs industry={selectedIndustry} cases={cases} standards={standards} />
      ),
    })
    if (inIndustry.length > 0 || cited.length > 0)
      sections.push({
        id: 'constructions-in-this-industry',
        title: 'Constructions in this industry',
        summary: 'The constructions its use cases name and its standards cite',
        count: inIndustry.length + cited.length,
        content: (
          <div className="flex flex-col gap-3">
            {inIndustry.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                data-testid="industry-constructions"
              >
                <span className="type-eyebrow text-muted-foreground">
                  Constructions in this industry
                </span>
                {inIndustry.map(({ id, count }) => (
                  <ConstructionChip key={id} id={id} count={count} onSelect={pickConstruction} />
                ))}
              </div>
            )}
            {cited.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                data-testid="industry-standard-constructions"
              >
                <span className="type-eyebrow text-muted-foreground">
                  In this industry&apos;s standards
                </span>
                {cited.map(({ id, count }) => (
                  <ConstructionChip
                    key={id}
                    id={id}
                    count={count}
                    countTitle="Standards of this industry that cite the construction"
                    countNoun="standard"
                    onSelect={pickConstruction}
                  />
                ))}
              </div>
            )}
          </div>
        ),
      })
    void regulatory
    main = (
      <>
        <BlockFrame
          title={selectedIndustry}
          aside={modeSwitch}
          description={
            <span className="flex flex-wrap items-center gap-2">
              {market ? (
                <MarketSizeBadge m={market} />
              ) : (
                <>
                  <span>No official market-size figure</span>
                  <Expander compact title="Why?">
                    No official-statistics market size on record for this category
                  </Expander>
                </>
              )}
              <CyberOpportunityBadge industry={selectedIndustry} />
              {Object.hasOwn(CYBER_OPPORTUNITY, selectedIndustry) && (
                <Expander compact title="What is this estimate?">
                  {CYBER_ESTIMATE_NOTE}
                </Expander>
              )}
              {selectedThreatsHref && (
                <Link
                  to={selectedThreatsHref}
                  className="inline-flex items-center gap-1 font-semibold text-primary-legible underline underline-offset-4"
                >
                  <LandmarkIcon size={12} aria-hidden="true" /> Quantum threats for this industry
                </Link>
              )}
            </span>
          }
          dataAttrs={{ 'data-landscape-main': '' }}
          status={shownCases.length === 0 ? 'empty' : 'ready'}
          emptyThing="use cases"
          emptyTitle={listing ? noMatchTitle : undefined}
          onClearFilters={listing ? clearListing : undefined}
          emptyActions={
            listing && searchHits.length > 0 ? (
              <Button type="button" variant="link" onClick={() => pickIndustry(null)}>
                {searchHits.length} in other industries
              </Button>
            ) : undefined
          }
        >
          <QuantumRiskLegend />
          {listing && (
            <p className="mb-3 text-xs text-muted-foreground" role="status">
              {shownCases.length} of {cases.length} use cases match
              {searching && ` “${searchText.trim()}”`}
              {/* eslint-disable-next-line security/detect-object-injection -- a typed stage key */}
              {migration && ` the stage “${STAGE_LABEL[migration]}”`}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {shownCases.map((uc) => (
              <UseCaseCard
                key={uc.useCaseId}
                uc={uc}
                standards={standards}
                linked={uc.useCaseId === linkedUseCase?.useCaseId}
                onPickMechanism={pickMechanism}
                onPickConstruction={pickConstruction}
                onPickParameter={pickParameter}
                industryDefaultModuleId={defaultLearnModuleForIndustry(selectedIndustry, useCases)}
              />
            ))}
          </div>
        </BlockFrame>
        {dataLine}
      </>
    )
  }

  return (
    <AlgorithmsTabFrame
      shell={shell}
      intro={<TabIntro tab="landscape" view={mode} />}
      tabNotice={notices}
      filters={filters}
      activeFilters={{ filters: activeFilters, onClearAll: () => pickMigration(null) }}
      tiles={tiles}
      facets={isPhone ? undefined : facetColumn}
      facetsLabel={mode === 'mechanism' ? 'Filter by mechanism' : 'Filter by construction'}
      mainTarget="section-algorithm-industry-landscape"
      main={main}
      sections={sections}
    />
  )
}
