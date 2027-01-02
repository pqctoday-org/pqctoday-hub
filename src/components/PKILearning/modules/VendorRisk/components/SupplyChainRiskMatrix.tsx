// SPDX-License-Identifier: AGPL-3.0-only
import {
  ClosedSection,
  Chip,
  DOWNLOAD_FORMAT_LABELS,
  StatTiles,
  TagChip,
  useToolUrlParamOrLocal,
  type ChipTone,
} from '@/components/grammar'
import { useToolStartFrame } from '@/components/BusinessCenter/lib/toolSeedContext'
import { decisionModelToCsv } from '@/services/export/decisionModelCsv'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { PreFilledBanner } from '@/components/BusinessCenter/widgets/PreFilledBanner'
import { useModuleStore } from '@/store/useModuleStore'
import { ToolSampleSession } from '@/components/BusinessCenter/widgets/ToolSampleSession'
import { useSavedArtifactInputs, useSavedArtifactOutput } from '@/hooks/useSavedArtifactInputs'
import { useSelectedProductIds } from '@/store/useMigrateSelectionStore'
import { softwareData, softwareMetadata } from '@/data/migrateData'
import { vendorMap } from '@/data/vendorData'
import { classifyProductDomain, DOMAINS, type DomainId } from '@/data/migrationAssets'
import { migrateDomainHref } from '@/utils/migrateLinks'
import { softwareItemToCbomInput } from '@/components/Migrate/cbomExport'
import { buildCbomDocument, downloadCbomJson } from '@/services/cbom/cycloneDx'
import { isPqcReady, isFips1403Certified } from '@/data/kpiCatalog'
import { holdsOwnFips1403Certificate } from './VendorScorecardBuilder'
import { hybridSupportLevel } from '@/data/hybridSupport'
import { cpeByProduct } from '@/data/cpeXrefData'
import { loadCveSnapshot } from '@/data/cveSnapshotData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { matchesIndustry, isCrossIndustry } from '@/data/industryMatch'
import { ProductRow } from '@/components/Migrate/Workbench/ProductRow'
import { ProductDetail } from '@/components/Migrate/Workbench/ProductDetail'
import {
  HeatmapGrid,
  type HeatmapCell,
} from '@/components/PKILearning/common/executive/HeatmapGrid'
import type { SoftwareItem } from '@/types/MigrateTypes'
import type { CveSnapshot } from '@/types/CveTypes'
import type { ScorecardOutput } from './VendorScorecardBuilder'
import {
  Info,
  CheckSquare,
  Package,
  Monitor,
  Link2,
  Lock,
  Network,
  Terminal,
  Mail,
  MessageSquare,
  FileSignature,
  ShieldCheck,
  Cpu,
  KeyRound,
  Database,
  Fingerprint,
  Boxes,
  Globe2,
  HardDrive,
  Server,
  Library,
  Search,
  Landmark,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ExportableArtifact } from '../../../common/executive'
import { Link } from 'react-router'
import { formatDateStamp } from '@/lib/format'

// This tool's own simplified asset-class taxonomy for grouping the catalog's
// SoftwareItem categories into a CBOM view — NOT a taxonomy CSWP.39 itself
// defines. CSWP.39 §5 discusses an asset-centric inventory approach and
// names example asset types (application codes, libraries, software,
// hardware, firmware, user-generated content, communication protocols,
// enterprise services, systems), but not this six-class grouping.
export type CSWP39AssetClass = 'Code' | 'Library' | 'Application' | 'File' | 'Protocol' | 'System'

export function mapToAssetClass(item: SoftwareItem): CSWP39AssetClass {
  const cat = (item.categoryName || '').toLowerCase()
  if (
    // 'librar' (not 'library') stems both singular and plural — found while
    // building the exec-tour sample doc (WP5.3): 141 real catalog products
    // (81 "Cryptographic Libraries" + 60 "Post-Quantum Cryptography
    // Libraries") were silently falling through to the generic 'System'
    // bucket because the previous checks only matched the singular form.
    cat.includes('cryptographic librar') ||
    cat.includes('cryptography librar') ||
    cat.includes('cryptographic sdk') ||
    cat.includes('jwt librar') ||
    cat.includes('cryptographic software/librar')
  )
    return 'Library'
  if (
    cat.includes('code signing') ||
    cat.includes('ci/cd') ||
    cat.includes('software integrity') ||
    cat.includes('artifact management')
  )
    return 'Code'
  if (
    cat.includes('database encryption') ||
    cat.includes('data storage') ||
    cat.includes('data security')
  )
    return 'File'
  if (
    cat.includes('gateway') ||
    cat.includes('tls') ||
    cat.includes('dns') ||
    cat.includes('cdn') ||
    cat.includes('edge security') ||
    cat.includes('telecom') ||
    cat.includes('5g') ||
    cat.includes('service mesh') ||
    cat.includes('vpn') ||
    cat.includes('networking')
  )
    return 'Protocol'
  if (
    cat.includes('application server') ||
    cat.includes('web software') ||
    cat.includes('collaboration') ||
    cat.includes('developer platform') ||
    cat.includes('digital signature software') ||
    cat.includes('ai/ml')
  )
    return 'Application'
  return 'System'
}

export function resolveProductNames(keys: string[]): SoftwareItem[] {
  const keySet = new Set(keys)
  return softwareData.filter((s) => keySet.has(s.productId))
}

function renderPqcBadge(support: string) {
  const lower = (support || '').toLowerCase()
  let tone: ChipTone = 'critical'
  if (lower.startsWith('yes')) {
    tone = 'ok'
  } else if (lower.startsWith('partial') || lower.startsWith('limited')) {
    tone = 'warn'
  } else if (lower.startsWith('planned') || lower.startsWith('in progress')) {
    tone = 'info'
  }
  return <Chip family="category" word={support || 'Unknown'} tone={tone} />
}

/** The per-product badge: only a structured hybrid entry earns one. */
function hybridBadge(item: SoftwareItem): React.ReactNode {
  const level = hybridSupportLevel(item)
  if (level !== 'yes' && level !== 'partial') return undefined
  return (
    <Chip
      family="category"
      word={level === 'yes' ? 'Hybrid' : 'Hybrid (experimental)'}
      tone="info"
    />
  )
}

/** The badge note for a group of products: the experimental-only and not-assessed counts. */
function hybridNote(partial: number, notAssessed: number): string | undefined {
  const parts: string[] = []
  if (partial > 0) parts.push(`${partial} experimental only`)
  if (notAssessed > 0) parts.push(`${notAssessed} not assessed`)
  return parts.length > 0 ? parts.join(', ') : undefined
}

function getStatColor(count: number, total: number): string {
  if (total === 0) return 'text-muted-foreground'
  const pct = (count / total) * 100
  if (pct >= 75) return 'text-status-success'
  if (pct >= 50) return 'text-status-warning'
  return 'text-status-error'
}

function getBarColor(count: number, total: number): string {
  if (total === 0) return 'bg-muted'
  const pct = (count / total) * 100
  if (pct >= 75) return 'bg-status-success'
  if (pct >= 50) return 'bg-status-warning'
  return 'bg-status-error'
}

interface StatBadgeProps {
  label: string
  count: number
  total: number
  isGap?: boolean
  /** Replaces the count text, e.g. "Not assessed" when the catalogue has no entry to count. */
  valueText?: string
  /** Small line under the bar, e.g. how many products the count leaves out and why. */
  note?: string
}

const StatBadge: React.FC<StatBadgeProps> = ({ label, count, total, isGap, valueText, note }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  const colorClass = valueText
    ? 'text-muted-foreground'
    : isGap
      ? count === 0
        ? 'text-status-success'
        : 'text-status-error'
      : getStatColor(count, total)
  const barClass = isGap
    ? count === 0
      ? 'bg-status-success'
      : 'bg-status-error'
    : getBarColor(count, total)
  // Clamped: a gap count can exceed the badge's total (several gaps per product),
  // which drew the fill past its track at any width (round-9 walk, 2026-09-19).
  const barWidth = Math.min(100, isGap ? (total > 0 ? Math.round((count / total) * 100) : 0) : pct)

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className={`text-sm font-semibold tabular-nums ${colorClass}`}>
          {valueText ?? (isGap ? (count > 0 ? count : 'None') : `${count}/${total}`)}
        </span>
      </div>
      <div className="h-1 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barClass}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      {note && <p className="type-small text-muted-foreground">{note}</p>}
    </div>
  )
}

// ── Domain taxonomy (vendor-risk remediation, 2026-08-27) ────────────────
//
// This matrix used to group products by the catalog's free-text
// `infrastructure_layer` column — 9 canonical values plus ~15 stray
// spellings and 28 blanks, which scattered the 34 HSM products across five
// buckets and rendered phantom "layer" cards for every stray string. It now
// groups by `classifyProductDomain` — the audited, coverage-tested taxonomy
// the /migrate Replace tab uses, in which every active product lands in
// exactly one of the 18 domains.

/** Domain ids in DOMAINS declaration order (replace assets first). */
const DOMAIN_ORDER = Object.keys(DOMAINS) as DomainId[]

/** Presentational icons per domain (the shared DOMAINS registry is
 *  deliberately presentation-free). */
const DOMAIN_ICONS: Record<DomainId, typeof Package> = {
  tls: Lock,
  endpoints: Monitor,
  vpn: Network,
  ssh: Terminal,
  email: Mail,
  msg: MessageSquare,
  codesign: FileSignature,
  certs: ShieldCheck,
  hsm: Cpu,
  kms: KeyRound,
  atrest: Database,
  identity: Fingerprint,
  blockchain: Boxes,
  network: Globe2,
  hardware: HardDrive,
  platform: Server,
  foundations: Library,
  discovery: Search,
  programs: Landmark,
}

/**
 * Threat-matching keywords per domain, replacing the old derivation from
 * LAYERS label/description prose. Explicit and reviewed rather than derived:
 * these terms are matched (case-insensitive substring) against each threat's
 * description, cryptoAtRisk, and threatId to decide whether the threat
 * "names" the domain for the Impact axis. Overlap is intentional — one
 * threat can bear on several domains.
 */
export const DOMAIN_THREAT_KEYWORDS: Record<DomainId, readonly string[]> = {
  tls: ['tls', 'ssl', 'https', 'web traffic', 'session encryption'],
  endpoints: ['browser', 'chrome', 'firefox', 'safari', 'endpoint', 'workstation', 'mobile os'],
  vpn: ['vpn', 'ipsec', 'ikev2', 'tunnel'],
  ssh: ['ssh', 'remote access'],
  email: ['email', 's/mime', 'mail encryption'],
  msg: ['messaging', 'messenger', 'end-to-end'],
  codesign: [
    'code signing',
    'firmware',
    'secure boot',
    'software supply',
    'supply chain',
    'software update',
    'software integrity',
  ],
  certs: ['pki', 'certificate', 'x.509', 'digital signature', 'signing key'],
  hsm: [
    'hsm',
    'hardware security module',
    'tpm',
    'secure element',
    'smart card',
    'payment terminal',
  ],
  kms: ['key management', 'kms', 'key vault', 'secrets management', 'key wrapping'],
  atrest: ['data at rest', 'data-at-rest', 'database', 'storage', 'backup', 'archive'],
  identity: ['identity', 'authentication', 'credential', 'iam', 'single sign-on'],
  blockchain: [
    'blockchain',
    'cryptocurrency',
    'digital asset',
    'ledger',
    'wallet',
    'smart contract',
  ],
  network: ['network', '5g', 'telecom', 'dns', 'routing', 'cdn', 'satellite', 'backbone'],
  hardware: [
    'semiconductor',
    'chip',
    'hardware accelerator',
    'confidential computing',
    'root of trust',
    'side-channel',
  ],
  platform: [
    'operating system',
    'cloud',
    'container',
    'iot',
    'scada',
    'industrial control',
    'ics',
    'embedded',
  ],
  foundations: [
    'library',
    'libraries',
    'openssl',
    'sdk',
    'crypto implementation',
    'random number',
    'qkd',
  ],
  discovery: ['inventory', 'cbom', 'sbom', 'discovery', 'cryptographic audit'],
  programs: ['national', 'standardization', 'regulation', 'mandate', 'migration deadline'],
}

/**
 * Above this many products in one layer, an UNSELECTED view shows a count and
 * a Migrate link instead of a row per product.
 *
 * The gate is volume, not merely "has the user selected something". Cost is
 * driven by how many rows render: a user who has selected 40 products should
 * still see all 40, and the fixture-sized layers in this component's tests
 * (1-2 products) should still render rows so they keep exercising ProductRow.
 * Only the unfiltered whole-catalog case is suppressed. 25 is comfortably
 * above any realistic per-layer selection and far below the 50-200 per layer
 * the full catalog produces.
 */
const UNSELECTED_LAYER_ROW_CAP = 25

interface SavedSupplyChainInputs {
  pipelineSources?: string
  refreshCadence?: string
  cmdbMapping?: string
}

// --- Migration Gap × Impact matrix (mirrors RiskHeatmapGenerator's grid pattern) ---
//
// The vertical axis was originally labeled "Likelihood" with FAIR/ISO-31000
// probability language ("Almost Certain"..."Rare"), but the underlying number
// is the share of a layer not yet PQC-ready — a migration-progress ratio, not
// a threat-probability estimate. Renamed to "Migration Gap" so the label
// doesn't claim more rigor than the calculation provides. This is a label
// fix, not a framing fix: the grid still visually reads as a risk matrix
// producing a single score — see the methodology note rendered above the
// grid for the honest limitation.

const MATRIX_LIKELIHOOD_LABELS = [
  'Severe Gap',
  'Large Gap',
  'Moderate Gap',
  'Small Gap',
  'Minimal Gap',
]
const MATRIX_IMPACT_LABELS = ['Negligible', 'Minor', 'Moderate', 'Major', 'Critical']

/** Bucket a 0..1 fraction into a 1 (lowest) – 5 (highest) matrix level, or
 *  exactly 0 when the fraction is 0 (previously floored to 1, so even a
 *  fully-ready / zero-impact layer always showed a nonzero risk score). The
 *  5×5 grid below has no row/column for level 0 — callers must exclude
 *  level-0 layers from the plotted grid and surface them separately (see the
 *  "no risk" strip in the render). */
export function toMatrixLevel(fraction: number): number {
  if (fraction <= 0) return 0
  return Math.min(5, Math.max(1, Math.ceil(fraction * 5)))
}

/**
 * Severity weight per threat criticality, used to turn a layer's matched
 * threats into an ABSOLUTE impact score rather than a share of the estate.
 */
const THREAT_SEVERITY_WEIGHT: Record<string, number> = {
  Critical: 4,
  High: 3,
  'Medium-High': 2.5,
  Medium: 2,
  Low: 1,
}

/** Keyword regex for one domain's threat matching (see DOMAIN_THREAT_KEYWORDS). */
export function domainKeywordRegex(domain: DomainId): RegExp {
  const terms = DOMAIN_THREAT_KEYWORDS[domain].map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (terms.length === 0) return /(?!)/ // matches nothing
  return new RegExp(`(${terms.join('|')})`, 'i')
}

function threatMatchesDomain(t: ThreatData, regex: RegExp): boolean {
  return (
    regex.test(t.description || '') ||
    regex.test(t.cryptoAtRisk || '') ||
    regex.test(t.threatId || '')
  )
}

/**
 * Impact bands, calibrated against the real threat corpus rather than chosen
 * for roundness — derived at module load so they can never silently drift
 * from the data (the previous hardcoded bands were quartiles of a corpus
 * revision that had since moved on). Every distinct corpus industry × every
 * domain is scored exactly the way the live matrix scores it (sector-key
 * industry join including Cross-Industry threats, severity weights above);
 * the bands are the p25/p50/p75/p90 of the non-zero scores, so a level-5
 * domain is genuinely in the corpus's top decile rather than merely "the
 * biggest of however many domains happen to be on screen".
 */
export function deriveImpactBands(allThreats: ThreatData[]): number[] {
  const industries = [...new Set(allThreats.map((t) => t.industry))].filter(
    (ind) => ind && !isCrossIndustry(ind)
  )
  const regexes = DOMAIN_ORDER.map((d) => domainKeywordRegex(d))
  const scores: number[] = []
  for (const industry of industries) {
    const industryThreats = allThreats.filter((t) => matchesIndustry(t.industry, industry))
    for (const regex of regexes) {
      let score = 0
      for (const t of industryThreats) {
        if (threatMatchesDomain(t, regex)) score += THREAT_SEVERITY_WEIGHT[t.criticality] ?? 0
      }
      if (score > 0) scores.push(score)
    }
  }
  if (scores.length === 0) return [3, 5, 9, 15] // corpus empty — keep last known shape
  scores.sort((a, b) => a - b)
  const pct = (q: number) =>
    scores[Math.min(scores.length - 1, Math.floor(q * (scores.length - 1)))]
  // Strictly increasing: collapse ties upward so the 4 bands stay 4 levels.
  const raw = [pct(0.25), pct(0.5), pct(0.75), pct(0.9)].map(Math.round)
  for (let i = 1; i < raw.length; i++) if (raw[i] <= raw[i - 1]) raw[i] = raw[i - 1] + 1
  return raw
}

export const IMPACT_BANDS: readonly number[] = deriveImpactBands(threatsData)

/**
 * Absolute impact level (0–5) for a layer, from the severity-weighted total of
 * the industry threats matching it.
 *
 * Impact used to be `threatMatches / totalThreatMatches` — a SHARE of the
 * displayed estate, which sums to 1 by construction. On the nine canonical
 * layers that meant every layer scored 1 ("Negligible") whenever threats were
 * spread at all evenly, capping the whole matrix at "Low" no matter how
 * exposed the organization was, and a layer needed 80% of every threat match
 * in the estate to reach 5. It also meant adding a vendor or a layer
 * mechanically downgraded every other layer. Worse, it made the two axes
 * different kinds of quantity: likelihood is an absolute within-layer gap
 * fraction, impact was a relative cross-layer share, and the risk score
 * multiplied them together. (Audit 2026-08-10, W1-4.)
 *
 * Impact still comes from real threat data and never from
 * `pqcMigrationPriority` — using a curator's priority judgment to justify a
 * priority score is the circularity the `criticalHigh` field is kept out of.
 */
export function threatImpactLevel(weightedThreatScore: number): number {
  if (weightedThreatScore <= 0) return 0
  return IMPACT_BANDS.filter((b) => weightedThreatScore >= b).length + 1
}

export function isCriticalOrHighPriority(priority: string): boolean {
  const p = (priority || '').toLowerCase()
  return p === 'critical' || p === 'high'
}

/** Known NVD CVEs (MEDIUM+, per the static snapshot) across a domain's products,
 *  joined via the same CPE xref CryptoVulnerabilityWatch.tsx uses. `matched` is
 *  how many products could be looked up: a product with no CPE match, or a
 *  snapshot that has not loaded, is not checked, which is not the same as none. */
function countDomainCves(
  products: SoftwareItem[],
  snapshot: CveSnapshot | null
): { count: number; matched: number } {
  let count = 0
  let matched = 0
  for (const product of products) {
    const xref = cpeByProduct.get(product.productId) ?? cpeByProduct.get(product.softwareName)
    if (!xref || !xref.cpeUri || xref.status === 'not_found') continue
    const cves = snapshot?.byCpe?.[xref.cpeUri]
    if (!cves) continue
    matched += 1
    count += cves.length
  }
  return { count, matched }
}

export interface DomainStat {
  domainId: DomainId
  products: SoftwareItem[]
  total: number
  pqcReady: number
  fipsValidated: number
  /** Products whose structured hybrid fields list hybrid TLS or a hybrid API. */
  hybridSupport: number
  /** Products whose structured hybrid fields list experimental support only. */
  hybridPartial: number
  /** Products with no structured hybrid entry: not counted for or against. */
  hybridNotAssessed: number
  /** Count of products flagged Critical/High `pqcMigrationPriority` by
   *  the catalog curator. Real data, surfaced as its own "Priority"
   *  badge — no longer used as the Impact axis input (see below). */
  criticalHigh: number
  /** 1–5, or 0 when the domain is fully PQC-ready: share of the domain not
   *  yet PQC-ready. Labeled "Migration Gap" in the UI, not "Likelihood"
   *  — see the comment above MATRIX_LIKELIHOOD_LABELS. */
  likelihood: number
  threatMatches: number
  /** Known NVD CVEs (MEDIUM+) across the domain's products, per the static
   *  snapshot — see countDomainCves. */
  cveCount: number
  /** Products that could be looked up in the CVE snapshot. */
  cveMatched: number
  /** null when hasIndustryContext is false ("not personalized" — Impact
   *  can't be computed from real threat data without an industry). */
  impact: number | null
  riskScore: number | null
}

/**
 * Per-domain Migration-Gap × Impact statistics — the shared computation behind
 * both the live SupplyChainRiskMatrix component and its exec-tour sample doc
 * (realToolDocs.ts). Impact is derived from the share of the given industry's
 * threats that name each domain (via domainKeywordRegex) — a genuinely
 * separate signal from the catalog's own `pqcMigrationPriority` field, to
 * avoid the circular reasoning of using a priority judgment to justify itself
 * (see the `criticalHigh` field above). `hasIndustryContext=false` leaves
 * impact/riskScore null rather than silently falling back to criticalHigh,
 * which would reintroduce that exact circularity.
 */
export function computeDomainStats(
  vendorsByDomain: Map<DomainId, SoftwareItem[]>,
  industryThreats: ThreatData[],
  hasIndustryContext: boolean,
  cveSnapshot: CveSnapshot | null
): DomainStat[] {
  const domainThreatMatchCounts = new Map<DomainId, number>()
  // Severity-weighted total per domain — the ABSOLUTE impact input (W1-4).
  const domainThreatSeverity = new Map<DomainId, number>()
  for (const domainId of DOMAIN_ORDER) {
    const regex = domainKeywordRegex(domainId)
    const matched = industryThreats.filter((t) => threatMatchesDomain(t, regex))
    domainThreatMatchCounts.set(domainId, matched.length)
    domainThreatSeverity.set(
      domainId,
      matched.reduce((sum, t) => sum + (THREAT_SEVERITY_WEIGHT[t.criticality] ?? 0), 0)
    )
  }

  const base: Omit<DomainStat, 'impact' | 'riskScore'>[] = []

  for (const domainId of DOMAIN_ORDER) {
    const products = vendorsByDomain.get(domainId)
    if (!products || products.length === 0) continue

    const total = products.length
    const pqcReady = products.filter((p) => isPqcReady(p)).length
    const fipsValid = products.filter(holdsOwnFips1403Certificate).length
    const cves = countDomainCves(products, cveSnapshot)
    const hybridLevels = products.map(hybridSupportLevel)
    const hybrid = hybridLevels.filter((l) => l === 'yes').length
    const hybridPartial = hybridLevels.filter((l) => l === 'partial').length
    const hybridNotAssessed = hybridLevels.filter((l) => l === 'not-assessed').length
    const criticalHigh = products.filter((p) =>
      isCriticalOrHighPriority(p.pqcMigrationPriority)
    ).length

    const gapCount = total - pqcReady
    const likelihood = toMatrixLevel(total > 0 ? gapCount / total : 0)

    base.push({
      domainId,
      products,
      total,
      pqcReady,
      fipsValidated: fipsValid,
      hybridSupport: hybrid,
      hybridPartial,
      hybridNotAssessed,
      criticalHigh,
      likelihood,
      threatMatches: domainThreatMatchCounts.get(domainId) ?? 0,
      cveCount: cves.count,
      cveMatched: cves.matched,
    })
  }

  return base.map((s) => {
    if (!hasIndustryContext) {
      return { ...s, impact: null, riskScore: null }
    }
    // Absolute, severity-weighted — NOT a share of the displayed estate, so a
    // domain's impact no longer changes when unrelated domains come and go.
    const impact = threatImpactLevel(domainThreatSeverity.get(s.domainId) ?? 0)
    const riskScore = s.likelihood > 0 && impact > 0 ? s.likelihood * impact : 0
    return { ...s, impact, riskScore }
  })
}

export function matrixRiskLevel(score: number): 'Critical' | 'High' | 'Medium' | 'Low' {
  if (score >= 20) return 'Critical'
  if (score >= 12) return 'High'
  if (score >= 6) return 'Medium'
  return 'Low'
}

export interface DomainMatrixEntry {
  domainId: DomainId
  label: string
  likelihood: number
  impact: number
  score: number
}

/** Minimum name length before a provider's product name is used as a text-match
 *  signal — short names (e.g. "AES") would otherwise false-positive constantly. */
const DEPENDENCY_NAME_MIN_LENGTH = 5

export interface DependencyRelation {
  provider: SoftwareItem
  dependents: SoftwareItem[]
  /** True when the provider was discovered 1-hop from the catalog text rather than explicitly selected. */
  inferredUpstream?: boolean
}

export interface VendorConcentrationEntry {
  vendor: string
  productCount: number
  domainCount: number
  sharePct: number
}

/** Real (not fabricated) product-to-product dependency signal: a consumer product's
 *  own catalog description/brief mentioning a Library- or Hardware-layer product by
 *  name (e.g. "BoringSSL" mentioning "OpenSSL", "Thales payShield 10K" mentioning
 *  "Thales Luna HSM"). Grounded entirely in existing SoftwareItem text fields. */
export function buildDependencyRelations(
  providers: SoftwareItem[],
  consumers: SoftwareItem[]
): DependencyRelation[] {
  const seenProviders = new Map<string, SoftwareItem>()
  for (const p of providers) {
    if (!seenProviders.has(p.productId)) seenProviders.set(p.productId, p)
  }

  // Each consumer's search text is built ONCE, not once per provider. The
  // inner filter previously rebuilt and lower-cased
  // `pqcCapabilityDescription + productBrief` for every provider it tested,
  // so the unfiltered catalog view did roughly providers × consumers string
  // builds — tens of thousands of them — before rendering anything. Same
  // matching, same results; just hoisted. (Re-audit batch 4a, 2026-08-11.)
  const haystacks = new Map<string, string>()
  for (const c of consumers) {
    haystacks.set(
      c.productId,
      `${c.pqcCapabilityDescription || ''} ${c.productBrief || ''}`.toLowerCase()
    )
  }

  const relations: DependencyRelation[] = []
  for (const provider of seenProviders.values()) {
    const name = (provider.softwareName || '').trim()
    if (name.length < DEPENDENCY_NAME_MIN_LENGTH) continue
    const needle = name.toLowerCase()
    const dependents = consumers.filter((c) => {
      if (c.productId === provider.productId) return false
      return (haystacks.get(c.productId) ?? '').includes(needle)
    })
    if (dependents.length > 0) relations.push({ provider, dependents })
  }
  return relations.sort((a, b) => b.dependents.length - a.dependents.length)
}

/** Domains with a real, non-null score placed on the 5×5 grid. The grid's
 *  row/col math (`5 - likelihood`, `impact - 1`) has no slot for level 0 on
 *  either axis, so a domain with a zero Migration Gap or zero Impact can't be
 *  plotted — those belong in {@link computeNoRiskDomains} instead of being
 *  silently dropped or floored back up to a fake nonzero score. */
export function computeMatrixEntries(domainStats: DomainStat[]): DomainMatrixEntry[] {
  return domainStats
    .filter(
      (stat): stat is DomainStat & { impact: number; riskScore: number } =>
        stat.impact !== null && stat.likelihood > 0 && stat.impact > 0
    )
    .map((stat) => ({
      domainId: stat.domainId,
      label: DOMAINS[stat.domainId]?.label ?? stat.domainId,
      likelihood: stat.likelihood,
      impact: stat.impact,
      score: stat.riskScore,
    }))
}

/** Domains with a real, computed (non-null) score of exactly 0 on either
 *  axis — fully PQC-ready and/or matching no industry threats. Not a bug to
 *  hide: shown as its own "no risk" list, attached directly to the grid,
 *  with domains named (not just counted) so it reads as "the rest of the
 *  picture," not "these dropped out." */
export function computeNoRiskDomains(domainStats: DomainStat[]): DomainStat[] {
  return domainStats.filter(
    (stat) => stat.impact !== null && (stat.likelihood === 0 || stat.impact === 0)
  )
}

export interface SupplyChainMarkdownInput {
  industry: string
  country: string
  totalProducts: number
  overallPqcPct: number
  pqcReadyCount: number
  overallFipsPct: number
  fipsValidatedCount: number
  domainStats: DomainStat[]
  matrixEntries: DomainMatrixEntry[]
  noRiskDomains: DomainStat[]
  hasIndustryContext: boolean
  /** Where to tell the reader to go personalize (differs by the live tool's
   *  mount point — 'Step 1' in the Learn-module wizard, 'the Assess page' on
   *  /migrate). Unused when hasIndustryContext is true. */
  industryContextHint: string
  dependencyRelations: DependencyRelation[]
  vendorConcentration?: VendorConcentrationEntry[]
  cbomBuckets: Record<CSWP39AssetClass, SoftwareItem[]>
  pipelineSources: string
  refreshCadence: string
  cmdbMapping: string
}

/**
 * Renders the Supply Chain PQC Risk Matrix export — the shared markdown
 * builder behind both the live tool's "Export" button and its exec-tour
 * sample doc (realToolDocs.ts). Pure formatting only: every number/list here
 * is already computed by the caller (computeDomainStats, computeMatrixEntries,
 * computeNoRiskDomains, buildDependencyRelations, mapToAssetClass) — a fix to
 * any of those shows up here automatically.
 */
export function buildSupplyChainMarkdown(input: SupplyChainMarkdownInput): string {
  const {
    industry,
    country,
    totalProducts,
    overallPqcPct,
    pqcReadyCount,
    overallFipsPct,
    fipsValidatedCount,
    domainStats,
    matrixEntries,
    noRiskDomains,
    hasIndustryContext,
    industryContextHint,
    dependencyRelations,
    vendorConcentration = [],
    cbomBuckets,
    pipelineSources,
    refreshCadence,
    cmdbMapping,
  } = input

  let md = '# Supply Chain PQC Risk Matrix\n\n'
  md +=
    'A zero score means no scored gap or matched threat under these selected catalogue/text rules, not absence of production risk. Evaluate actual inventory, versions, trust, deployment and supplier/testing evidence with your production tools.\n\n'
  md += `**Generated:** ${formatDateStamp(new Date())}\n`
  if (industry) md += `**Industry:** ${industry}\n`
  if (country) md += `**Country:** ${country}\n`
  md += `**Products Analyzed:** ${totalProducts}\n\n`

  md += '## Summary\n\n'
  md += `| Metric | Value |\n|--------|-------|\n`
  md += `| PQC Ready | ${overallPqcPct}% (${pqcReadyCount}/${totalProducts}) |\n`
  md += `| FIPS Validated | ${overallFipsPct}% (${fipsValidatedCount}/${totalProducts}) |\n`
  md += `| Domains Covered | ${domainStats.length} |\n\n`

  md += '## Domain Breakdown\n\n'
  for (const stat of domainStats) {
    const label = DOMAINS[stat.domainId]?.label ?? stat.domainId
    const gapCount = stat.total - stat.pqcReady
    md += `### ${label} (${stat.total} products)\n\n`
    md += `| Metric | Count | % |\n|--------|-------|---|\n`
    md += `| PQC Ready | ${stat.pqcReady} | ${stat.total > 0 ? Math.round((stat.pqcReady / stat.total) * 100) : 0}% |\n`
    md += `| FIPS Validated | ${stat.fipsValidated} | ${stat.total > 0 ? Math.round((stat.fipsValidated / stat.total) * 100) : 0}% |\n`
    md += `| Hybrid Support (catalogue structured fields) | ${stat.hybridSupport} | ${stat.total > 0 ? Math.round((stat.hybridSupport / stat.total) * 100) : 0}% |\n`
    md += `| Hybrid Support, experimental only | ${stat.hybridPartial} | ${stat.total > 0 ? Math.round((stat.hybridPartial / stat.total) * 100) : 0}% |\n`
    md += `| Hybrid Support, not assessed (no structured entry) | ${stat.hybridNotAssessed} | ${stat.total > 0 ? Math.round((stat.hybridNotAssessed / stat.total) * 100) : 0}% |\n`
    md += `| Migration Gap | ${gapCount} | ${stat.total > 0 ? Math.round((gapCount / stat.total) * 100) : 0}% |\n`
    md += `| Priority (Critical/High, catalog-curated) | ${stat.criticalHigh} | ${stat.total > 0 ? Math.round((stat.criticalHigh / stat.total) * 100) : 0}% |\n`
    if (stat.impact === null) {
      md += `| Migration Gap × Impact | ${stat.likelihood} × not personalized | — (select an industry to compute Impact) |\n\n`
    } else {
      md += `| Migration Gap × Impact | ${stat.likelihood} × ${stat.impact} | Score ${stat.riskScore} (${stat.likelihood === 0 || stat.impact === 0 ? 'No scored gap / matched threat — not plotted on grid' : matrixRiskLevel(stat.riskScore ?? 0)}) |\n\n`
    }
  }

  md += '## Migration Gap × Impact Risk Matrix\n\n'
  if (!hasIndustryContext) {
    md += `_Not personalized: select an industry/country in ${industryContextHint} to compute Impact from real threat data. Migration Gap alone is shown per domain above._\n\n`
  } else {
    md +=
      '_Migration Gap derives from the share of each domain not yet PQC-ready. Impact is the severity-weighted count of this industry\'s threats naming each domain (Critical 4, High 3, Medium-High 2.5, Medium 2, Low 1), banded 1-5 at the 25th/50th/75th/90th percentiles of the real threat corpus — an absolute measure that does not shift when other domains are added or removed, and an independent signal from the separately-authored threats catalog, not the catalog\'s own `pqcMigrationPriority` field (shown separately above as "Priority"). Both are heuristics, not validated risk measurements — see the methodology note above the grid._\n\n'
    md += '| Domain | Migration Gap (1-5) | Impact (1-5) | Score | Level |\n|---|---|---|---|---|\n'
    for (const entry of [...matrixEntries].sort((a, b) => b.score - a.score)) {
      md += `| ${entry.label} | ${entry.likelihood} | ${entry.impact} | ${entry.score} | ${matrixRiskLevel(entry.score)} |\n`
    }
    if (noRiskDomains.length > 0) {
      md += `\n_No scored gap / matched threat — not plotted (0 on at least one axis):_ ${noRiskDomains.map((s) => DOMAINS[s.domainId]?.label ?? s.domainId).join(', ')}\n`
    }
  }
  md += '\n'

  md += '## Product Dependencies\n\n'
  if (dependencyRelations.length === 0) {
    md +=
      '_No text-detected dependencies between catalog products in this view (a consumer product must reference a crypto-library, hardware, or HSM product by name in its own description)._\n\n'
  } else {
    md += '| Library / HSM | Origin | Depended on by |\n|---|---|---|\n'
    for (const rel of dependencyRelations) {
      const origin = rel.inferredUpstream ? 'Catalogue-text inferred (1-hop)' : 'Selected'
      md += `| ${rel.provider.softwareName} | ${origin} | ${rel.dependents.map((d) => d.softwareName).join(', ')} |\n`
    }
    md += '\n'
  }

  if (vendorConcentration.length > 0) {
    md += '## ICT Third-Party Concentration Rollup (DORA Art. 28-29 Lens)\n\n'
    md += '| Vendor | Selected Products | Domains Spanned | Estate Share |\n|---|---|---|---|\n'
    for (const vc of vendorConcentration) {
      md += `| ${vc.vendor} | ${vc.productCount} | ${vc.domainCount} | ${vc.sharePct}% |\n`
    }
    md += '\n'
  }

  // This tool's own 6-class CBOM grouping, informed by CSWP.39 §5's
  // asset-centric approach (not a taxonomy CSWP.39 itself defines).
  md += '## CBOM (6 asset classes, informed by CSWP.39 §5)\n\n'
  const classOrder: CSWP39AssetClass[] = [
    'Code',
    'Library',
    'Application',
    'File',
    'Protocol',
    'System',
  ]
  for (const cls of classOrder) {
    const items = cbomBuckets[cls]
    md += `### ${cls} (${items.length})\n\n`
    if (items.length === 0) {
      md += '_No products mapped to this asset class._\n\n'
      continue
    }
    md += `| Product | Vendor | PQC Support | FIPS |\n|---|---|---|---|\n`
    for (const item of items) {
      const vendorName =
        (item.vendorId && vendorMap.get(item.vendorId)?.vendorName) || item.vendorId || '—'
      const fipsDisplay = holdsOwnFips1403Certificate(item)
        ? item.fipsValidated || 'FIPS 140-3 certified'
        : isFips1403Certified(item)
          ? `${item.fipsValidated || 'Cited'} (separate edition — not own FIPS 140-3 module cert)`
          : item.fipsValidated || '—'
      md += `| ${item.softwareName} | ${vendorName} | ${item.pqcSupport || 'Unknown'} | ${fipsDisplay} |\n`
    }
    md += '\n'
  }

  // CSWP.39 §5 — Pipeline + Refresh + CMDB metadata.
  md += '## Pipeline Sources (CSWP.39 §5)\n\n'
  md += pipelineSources.trim() || '_No upstream SBOM/CMDB sources documented yet._'
  md += '\n\n'

  md += '## Refresh Cadence\n\n'
  md += `**Target cadence:** ${refreshCadence || 'Not specified'}\n\n`

  md += '## CMDB → CBOM Mapping\n\n'
  md += cmdbMapping.trim() || '_No CMDB-to-CBOM mapping documented yet._'
  md += '\n\n'

  return md
}

function buildDomainEntriesMap(entries: DomainMatrixEntry[]): Map<string, DomainMatrixEntry[]> {
  const map = new Map<string, DomainMatrixEntry[]>()
  for (const e of entries) {
    const rowIdx = 5 - e.likelihood
    const colIdx = e.impact - 1
    const key = `${rowIdx}-${colIdx}`
    const existing = map.get(key)
    if (existing) existing.push(e)
    else map.set(key, [e])
  }
  return map
}

/** 5×5 likelihood × impact grid — plots migration domains instead of
 *  individual risks, on top of the shared `HeatmapGrid` component (the same
 *  one `RiskHeatmapGenerator` is grounded in conceptually) rather than a
 *  hand-rolled table. */
function SupplyChainRiskGrid({
  entriesMap,
  onCellClick,
  selectedCell,
}: {
  entriesMap: Map<string, DomainMatrixEntry[]>
  onCellClick?: (rowIdx: number, colIdx: number) => void
  selectedCell?: { row: number; col: number } | null
}) {
  const rows = MATRIX_LIKELIHOOD_LABELS.map((label, rowIdx) => `${5 - rowIdx} · ${label}`)
  const columns = MATRIX_IMPACT_LABELS.map((label, colIdx) => `${colIdx + 1} · ${label}`)
  const cells: HeatmapCell[][] = MATRIX_LIKELIHOOD_LABELS.map((_, rowIdx) => {
    const likelihood = 5 - rowIdx
    return MATRIX_IMPACT_LABELS.map((_, colIdx) => {
      const impact = colIdx + 1
      const score = likelihood * impact
      const cellEntries = entriesMap.get(`${rowIdx}-${colIdx}`) ?? []
      return {
        value: (score / 25) * 100,
        labels: cellEntries.map((e) => e.label),
        tooltip: `Score ${score} (${matrixRiskLevel(score)})`,
      }
    })
  })
  return (
    <HeatmapGrid
      rows={rows}
      columns={columns}
      cells={cells}
      colorScale="risk"
      onCellClick={onCellClick}
      selectedCell={selectedCell}
    />
  )
}

/** One provider + its dependents. Click the provider name or a dependent
 *  chip to expand that product's full ProductDetail below the card — only
 *  one entity's detail open per card at a time. Self-contained (its own
 *  local state) rather than reusing PLAN-CERT-01's cert popover: chips here
 *  are too narrow to host a floating panel, and this keeps the two plans
 *  independent of each other. */
const DependencyRelationCard: React.FC<{ rel: DependencyRelation }> = ({ rel }) => {
  const [expanded, setExpanded] = useState<SoftwareItem | null>(null)
  const toggle = (item: SoftwareItem) =>
    setExpanded((cur) => (cur?.productId === item.productId ? null : item))

  return (
    <div className="py-2 border-b border-border/50 last:border-b-0">
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-auto max-md:min-h-touch p-0 text-sm font-medium text-foreground hover:text-primary hover:underline"
          aria-expanded={expanded?.productId === rel.provider.productId}
          onClick={() => toggle(rel.provider)}
        >
          {rel.provider.softwareName}
        </Button>
        {renderPqcBadge(rel.provider.pqcSupport)}
        {rel.inferredUpstream && <TagChip>Inferred upstream (catalogue text)</TagChip>}
        <span className="text-xs text-muted-foreground">
          depended on by {rel.dependents.length}{' '}
          {rel.dependents.length === 1 ? 'product' : 'products'}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {rel.dependents.map((d) => (
          <Button
            type="button"
            variant="ghost"
            key={d.productId}
            size="sm"
            aria-expanded={expanded?.productId === d.productId}
            className={`whitespace-normal text-left h-auto max-md:min-h-touch rounded-full px-2 py-0.5 max-md:py-1.5 type-small ${
              expanded?.productId === d.productId
                ? 'border-primary text-primary bg-background'
                : 'border-border text-muted-foreground bg-background'
            } border hover:border-primary hover:text-primary`}
            onClick={() => toggle(d)}
          >
            {d.softwareName}
          </Button>
        ))}
      </div>
      {expanded && (
        <div className="mt-2 border-t border-border/50 pt-2">
          <ProductDetail product={expanded} />
        </div>
      )}
    </div>
  )
}

export const SUPPLY_CHAIN_SAMPLE_PRODUCTS = ['aws-lc', 'entrust-nshield', 'microsoft-entra-id']
export const SUPPLY_CHAIN_SAMPLE_INDUSTRY = 'Financial Services / Banking'
const sampleThreats = threatsData.filter(
  (threat) =>
    isThreatScenario(threat) && matchesIndustry(threat.industry, SUPPLY_CHAIN_SAMPLE_INDUSTRY)
)

interface SupplyChainProps {
  scorecardOutput?: ScorecardOutput | null
  variant?: 'glass' | 'flat'
}

const MODULE_MOUNT_EPOCH_MS = Date.now()

function isCveSnapshotStale(generatedAt: string | undefined): boolean {
  if (!generatedAt) return false
  const parsed = Date.parse(generatedAt)
  if (Number.isNaN(parsed)) return false
  return MODULE_MOUNT_EPOCH_MS - parsed > 35 * 86_400_000
}

export function SupplyChainRiskMatrix(props: SupplyChainProps) {
  return (
    <ToolSampleSession>
      {(sample) => (
        <SupplyChainWorksheet
          {...props}
          sample={sample}
          scorecardOutput={sample ? null : props.scorecardOutput}
        />
      )}
    </ToolSampleSession>
  )
}

function SupplyChainWorksheet({
  scorecardOutput,
  variant = 'glass',
  sample,
}: SupplyChainProps & { sample: boolean }) {
  const cardClass = (extra = '') =>
    variant === 'flat'
      ? `rounded-xl border border-border bg-card ${extra}`.trim()
      : `glass-panel ${extra}`.trim()
  const [docsOpen, setDocsOpen] = useState(false)
  const [cveSnapshot, setCveSnapshot] = useState<CveSnapshot | null>(null)
  useEffect(() => {
    let cancelled = false
    loadCveSnapshot()
      .then((s) => {
        if (!cancelled) setCveSnapshot(s)
      })
      .catch(() => {
        // Educational digest only — a failed/missing snapshot just leaves
        // the CVE badges at 0, no error surface needed here.
      })
    return () => {
      cancelled = true
    }
  }, [])
  const selectedProducts = useSelectedProductIds()
  const myProducts = sample ? SUPPLY_CHAIN_SAMPLE_PRODUCTS : selectedProducts
  const {
    vendorsByDomain,
    fipsValidatedCount,
    pqcReadyCount,
    totalProducts,
    industry: readerIndustry,
    country: readerCountry,
    industryThreats: readerThreats,
  } = useExecutiveModuleData(myProducts.length > 0 ? myProducts : undefined)
  const industry = sample ? SUPPLY_CHAIN_SAMPLE_INDUSTRY : readerIndustry
  const country = sample ? '' : readerCountry
  const industryThreats = sample ? sampleThreats : readerThreats
  const { addExecutiveDocument } = useModuleStore()
  const savedScorecardOutput = useSavedArtifactOutput<ScorecardOutput>('vendor-scorecard')
  const effectiveScorecardOutput = sample ? null : (scorecardOutput ?? savedScorecardOutput ?? null)

  const selectedItems = useMemo(
    () => (myProducts.length > 0 ? resolveProductNames(myProducts) : []),
    [myProducts]
  )

  // Industry/country context is set on the Assess page; Step 1 only lists products.
  const industryContextHint = 'the Assess page'

  // CSWP.39 §5 educational extensions: CBOM by asset class + pipeline metadata.
  const savedInputs = useSavedArtifactInputs<SavedSupplyChainInputs>(
    'supply-chain-matrix',
    sample ? 'sample' : undefined
  )
  const [pipelineSources, setPipelineSources] = useState(savedInputs?.pipelineSources ?? '')
  // No silent pre-fill — the input shows a placeholder of suggested cadences instead.
  const [refreshCadence, setRefreshCadence] = useState(savedInputs?.refreshCadence ?? '')
  const [cmdbMapping, setCmdbMapping] = useState(savedInputs?.cmdbMapping ?? '')

  const wholeCatalogUnselected = !sample && selectedItems.length === 0 && totalProducts > 50

  const cbomBuckets = useMemo(() => {
    const source: SoftwareItem[] = wholeCatalogUnselected
      ? []
      : selectedItems.length > 0
        ? selectedItems
        : Array.from(vendorsByDomain.values()).flat()
    const buckets: Record<CSWP39AssetClass, SoftwareItem[]> = {
      Code: [],
      Library: [],
      Application: [],
      File: [],
      Protocol: [],
      System: [],
    }
    for (const item of source) {
      buckets[mapToAssetClass(item)].push(item)
    }
    return buckets
  }, [selectedItems, vendorsByDomain, wholeCatalogUnselected])

  // Impact used to be derived from `pqcMigrationPriority` — a hand-curated
  // catalog field that may already have been set considering impact, which
  // risked circular reasoning (using a priority judgment to justify the same
  // priority judgment). `industryThreats` is a genuinely separate data
  // source (the threats/compliance-framework catalog), so a per-domain count
  // of matching threats is used instead. This breaks the circularity but is
  // still a heuristic (keyword matching), not a validated measurement — it's
  // not more *accurate* than the old field, just no longer the same field
  // reused to justify itself.
  const hasIndustryContext = industry.trim().length > 0

  const domainStats = useMemo(
    () => computeDomainStats(vendorsByDomain, industryThreats, hasIndustryContext, cveSnapshot),
    [vendorsByDomain, industryThreats, hasIndustryContext, cveSnapshot]
  )

  /** Domains with a real, non-null score placed on the 5×5 grid. The grid's
   *  row/col math (`5 - likelihood`, `impact - 1`) has no slot for level 0
   *  on either axis, so a domain with a zero Migration Gap or zero Impact
   *  can't be plotted — those are listed separately below instead of being
   *  silently dropped or floored back up to a fake nonzero score. */
  const matrixEntries = useMemo(() => computeMatrixEntries(domainStats), [domainStats])
  const matrixEntriesMap = useMemo(() => buildDomainEntriesMap(matrixEntries), [matrixEntries])
  const noRiskDomains = useMemo(() => computeNoRiskDomains(domainStats), [domainStats])

  // Real product-to-product dependencies: crypto-library / hardware / HSM
  // products ("providers") that other catalog products ("consumers")
  // reference by name in their own description/brief text. Providers come
  // from the domain taxonomy — the old raw-layer keys ('Libraries',
  // 'Hardware') missed every HSM filed under a stray layer spelling.
  const dependencyRelations = useMemo(() => {
    const selectedIds = new Set(selectedItems.map((s) => s.productId))
    const domainProviders = [
      ...(vendorsByDomain.get('foundations') ?? []),
      ...(vendorsByDomain.get('hardware') ?? []),
      ...(vendorsByDomain.get('hsm') ?? []),
    ]
    const catalogUpstreamProviders =
      selectedItems.length > 0
        ? softwareData.filter((item) => {
            const d = classifyProductDomain(item.categoryName, item.infrastructureLayer, item)
            return d === 'foundations' || d === 'hardware' || d === 'hsm'
          })
        : []
    const providers = [...domainProviders, ...catalogUpstreamProviders]
    const consumers =
      selectedItems.length > 0 ? selectedItems : Array.from(vendorsByDomain.values()).flat()
    return buildDependencyRelations(providers, consumers).map((rel) => ({
      ...rel,
      inferredUpstream: selectedItems.length > 0 && !selectedIds.has(rel.provider.productId),
    }))
  }, [vendorsByDomain, selectedItems])

  const vendorConcentration = useMemo<VendorConcentrationEntry[]>(() => {
    if (selectedItems.length === 0) return []
    const byVendor = new Map<string, { count: number; domains: Set<string> }>()
    for (const item of selectedItems) {
      const vName =
        (item.vendorId && vendorMap.get(item.vendorId)?.vendorName?.trim()) ||
        item.vendorId?.trim() ||
        item.softwareName.split(' ')[0]
      const dom =
        classifyProductDomain(item.categoryName, item.infrastructureLayer, item) ?? 'other'
      const cur = byVendor.get(vName) ?? { count: 0, domains: new Set<string>() }
      cur.count += 1
      cur.domains.add(dom)
      byVendor.set(vName, cur)
    }
    return [...byVendor.entries()]
      .map(([vendor, stats]) => ({
        vendor,
        productCount: stats.count,
        domainCount: stats.domains.size,
        sharePct: Math.round((stats.count / selectedItems.length) * 100),
      }))
      .sort((a, b) => b.productCount - a.productCount || b.domainCount - a.domainCount)
  }, [selectedItems])

  const overallPqcPct = totalProducts > 0 ? Math.round((pqcReadyCount / totalProducts) * 100) : 0
  // The shared count includes certificates held only by a separate edition; take those out.
  const separateEditionCount = Array.from(vendorsByDomain.values())
    .flat()
    .filter((p) => isFips1403Certified(p) && !holdsOwnFips1403Certificate(p)).length
  const ownFipsCount = fipsValidatedCount - separateEditionCount
  const overallFipsPct = totalProducts > 0 ? Math.round((ownFipsCount / totalProducts) * 100) : 0

  const exportMarkdown = useMemo(
    () =>
      (sample ? 'Sample data\n\n' : '') +
      buildSupplyChainMarkdown({
        industry,
        country,
        totalProducts,
        overallPqcPct,
        pqcReadyCount,
        overallFipsPct,
        fipsValidatedCount: ownFipsCount,
        domainStats,
        matrixEntries,
        noRiskDomains,
        hasIndustryContext,
        industryContextHint,
        dependencyRelations,
        vendorConcentration,
        cbomBuckets,
        pipelineSources,
        refreshCadence,
        cmdbMapping,
      }),
    [
      sample,
      industry,
      country,
      totalProducts,
      overallPqcPct,
      pqcReadyCount,
      overallFipsPct,
      ownFipsCount,
      domainStats,
      matrixEntries,
      noRiskDomains,
      hasIndustryContext,
      industryContextHint,
      dependencyRelations,
      vendorConcentration,
      cbomBuckets,
      pipelineSources,
      refreshCadence,
      cmdbMapping,
    ]
  )

  // A real, schema-valid CycloneDX 1.7 CBOM (shared emitter). Each product maps
  // through the same SoftwareItem adapter the Migrate export uses, tagged with its
  // CSWP.39 asset class; PQC and classical algorithms both surface as
  // `cryptographic-asset` children
  // carrying `cryptoProperties` (the part the old inline JSON was missing).
  const cbomResult = useMemo(() => {
    const inputs = (Object.keys(cbomBuckets) as CSWP39AssetClass[]).flatMap((cls) =>
      cbomBuckets[cls].map((item) =>
        softwareItemToCbomInput(item, [{ name: 'cswp39:assetClass', value: cls }])
      )
    )
    return buildCbomDocument(inputs, {
      toolName: 'PQC Today Supply-Chain CBOM',
      properties: [
        ...(industry ? [{ name: 'industry', value: industry }] : []),
        ...(country ? [{ name: 'country', value: country }] : []),
      ],
    })
  }, [cbomBuckets, industry, country])

  const handleDownloadCbomJson = useCallback(() => {
    downloadCbomJson(cbomResult.json, 'cbom-cyclonedx')
  }, [cbomResult])

  const handleExport = useCallback(() => {
    addExecutiveDocument({
      id: `supply-chain-matrix-${Date.now()}`,
      moduleId: 'vendor-risk',
      type: 'supply-chain-matrix',
      title: `${sample ? 'Sample · ' : ''}Supply Chain Risk Matrix (${overallPqcPct}% PQC Ready)`,
      data: exportMarkdown,
      inputs: {
        pipelineSources,
        refreshCadence,
        cmdbMapping,
        ...(sample ? { __artifactScope: 'sample' } : {}),
      },
      createdAt: Date.now(),
    })
  }, [
    sample,
    addExecutiveDocument,
    overallPqcPct,
    exportMarkdown,
    pipelineSources,
    refreshCadence,
    cmdbMapping,
  ])

  // Filter industry threats to supply-chain–relevant ones. We keyword-match
  // the threat description and threatId for terms tied to the supply-chain
  // attack surface (vendor backdoors, third-party components, software
  // supply, CBOM gaps, etc.) so the banner count accurately reflects
  // what's surfaced — not a generic industry-threat tally.
  const supplyChainThreats = useMemo(() => {
    const KEYWORDS =
      /(supply[- ]?chain|vendor|third[- ]?party|sbom|cbom|component|backdoor|firmware|hsm|library)/i
    return industryThreats.filter(
      (t) =>
        KEYWORDS.test(t.description || '') ||
        KEYWORDS.test(t.threatId || '') ||
        KEYWORDS.test(t.cryptoAtRisk || '')
    )
  }, [industryThreats])

  const seedSources: string[] = []
  if (myProducts.length > 0)
    seedSources.push(
      `${myProducts.length} product${myProducts.length !== 1 ? 's' : ''} from /migrate`
    )
  if (industry) seedSources.push(`industry (${industry})`)
  if (country) seedSources.push(`country (${country})`)
  if (supplyChainThreats.length > 0)
    seedSources.push(
      `${supplyChainThreats.length} supply-chain threat${supplyChainThreats.length !== 1 ? 's' : ''} from your industry`
    )

  // Drill-down: HeatmapGrid already supports onCellClick, just unused here
  // before now. Resolves the domain(s) in the clicked cell and scrolls to +
  // briefly highlights their existing domain card(s) below, instead of
  // building a new UI surface for what the domain cards already show.
  const domainCardRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [highlightedDomainId, setHighlightedDomainId] = useState<string | null>(null)
  // Inside the Business tool frame the chosen cell is ?cell=r<row>c<col>; elsewhere the part keeps it.
  const routed = useToolStartFrame()
  const [cellParam, setCellParam] = useToolUrlParamOrLocal('cell', undefined, routed)
  const selectedCell = useMemo(() => {
    const m = /^r([0-4])c([0-4])$/.exec(cellParam ?? '')
    return m ? { row: Number(m[1]), col: Number(m[2]) } : null
  }, [cellParam])
  const handleMatrixCellClick = useCallback(
    (rowIdx: number, colIdx: number) => {
      setCellParam(
        selectedCell?.row === rowIdx && selectedCell?.col === colIdx ? null : `r${rowIdx}c${colIdx}`
      )
      const entries = matrixEntriesMap.get(`${rowIdx}-${colIdx}`)
      if (!entries || entries.length === 0) return
      const target = domainCardRefs.current[entries[0].domainId]
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setHighlightedDomainId(entries[0].domainId)
      window.setTimeout(() => setHighlightedDomainId(null), 1600)
    },
    [matrixEntriesMap, selectedCell, setCellParam]
  )
  const selectedEntries = selectedCell
    ? (matrixEntriesMap.get(`${selectedCell.row}-${selectedCell.col}`) ?? [])
    : []

  return (
    <div className="space-y-6">
      {!sample && seedSources.length > 0 && (
        <PreFilledBanner
          sources={seedSources}
          summary={`Matrix derived from ${seedSources.join(' + ')}.`}
        />
      )}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-sm text-foreground/80">
          This view maps {sample ? 'sample' : myProducts.length > 0 ? 'your selected' : ''} product
          capabilities across migration domains using real data from the migration catalog. Each
          domain card shows PQC readiness, FIPS validation status, hybrid support, and gaps
          requiring vendor engagement.
        </p>
      </div>

      {selectedItems.length > 0 ? (
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <CheckSquare size={14} className="text-primary" />
            <span className="text-sm font-medium text-foreground">
              Mapping {selectedItems.length} selected product
              {selectedItems.length !== 1 ? 's' : ''} across{' '}
              {sample ? 'the sample infrastructure' : 'your infrastructure'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedItems.map((item) => (
              <TagChip key={item.productId}>{item.softwareName}</TagChip>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 border border-border">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>
            Showing all catalog products. Select your infrastructure in{' '}
            {variant === 'flat' ? 'the Replace tab' : '/migrate'} for personalized results.
          </span>
        </div>
      )}

      {/* Scorecard import summary from Step 2 — only ever reachable when a caller
          passes scorecardOutput (the Learn-module wizard); Migrate's workbench
          mounts this with none, so this whole block stays dead code there. */}
      {effectiveScorecardOutput && effectiveScorecardOutput.rows.length > 0 && (
        <div className={cardClass('p-4')}>
          <PreFilledBanner
            sources={[scorecardOutput ? 'your Step 2 scorecard' : 'your saved Vendor Scorecard']}
            summary={`Vendor data imported from ${scorecardOutput ? 'Step 2 scorecard' : 'your saved Vendor Scorecard'} — ${effectiveScorecardOutput.rows.length} vendor${effectiveScorecardOutput.rows.length !== 1 ? 's' : ''}.`}
          />
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="py-1.5 pr-3 font-medium">Vendor</th>
                  <th className="py-1.5 px-2 font-medium text-center">Products</th>
                  <th className="py-1.5 px-2 font-medium text-center">Readiness Score</th>
                  <th className="py-1.5 px-2 font-medium text-center">Level</th>
                </tr>
              </thead>
              <tbody>
                {effectiveScorecardOutput.rows.map((row) => {
                  const score = row.overall
                  const isLow = score !== null && score < 50
                  const isHigh = score !== null && score >= 75
                  const scoreColor =
                    score === null
                      ? 'text-muted-foreground'
                      : isHigh
                        ? 'text-status-success'
                        : isLow
                          ? 'text-status-error'
                          : 'text-status-warning'
                  return (
                    <tr key={row.vendor} className="border-b border-border/50">
                      <td className="py-1.5 pr-3 text-foreground">{row.vendor}</td>
                      <td className="py-1.5 px-2 text-center text-muted-foreground">
                        {row.productCount}
                      </td>
                      <td className={`py-1.5 px-2 text-center font-bold ${scoreColor}`}>
                        {score === null ? 'Not assessed' : `${score}/100`}
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <Chip
                          family="category"
                          word={score === null ? '—' : isLow ? 'Low' : isHigh ? 'High' : 'Medium'}
                          tone={
                            score === null ? 'mute' : isLow ? 'critical' : isHigh ? 'ok' : 'warn'
                          }
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Likelihood × Impact Risk Matrix */}
      <div className={cardClass('p-4')}>
        <h2 className="type-section-title mb-1">
          Supply Chain Risk Matrix (Migration Gap × Impact)
        </h2>
        <p className="text-xs text-muted-foreground mb-3">
          A zero means no scored gap or matched threat under these selected catalogue/text rules,
          not absence of production risk. Evaluate actual inventory, versions, trust, deployment and
          supplier/testing evidence with your production tools.
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          Each migration domain plotted by <strong>migration gap</strong> (share of the domain not
          yet PQC-ready) × <strong>impact</strong> (the severity-weighted count of this
          industry&apos;s threats naming this domain — Critical threats weigh 4, High 3, Medium-High
          2.5, Medium 2, Low 1). Impact is an <em>absolute</em> measure: it does not change when
          other domains are added or removed, and its 1–5 bands are set at the 25th, 50th, 75th and
          90th percentiles of the real threat corpus, so a level-5 domain sits in its top decile.
          Both axes are heuristics derived from real catalog/threat data, not a validated
          risk-probability estimate — click a cell to jump to the domain(s) it represents below.
        </p>
        {!hasIndustryContext ? (
          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            <Info size={14} className="mt-0.5 shrink-0" />
            <div>
              <p>
                Impact requires an industry/country context to compute from real threat data —
                select yours in {industryContextHint}. Showing Migration Gap only, worst first:
              </p>
              <ul className="mt-2 space-y-1">
                {[...domainStats]
                  .sort((a, b) => b.likelihood - a.likelihood)
                  .map((stat) => (
                    <li key={stat.domainId} className="flex items-center justify-between gap-2">
                      <span className="text-foreground">
                        {DOMAINS[stat.domainId]?.label ?? stat.domainId}
                      </span>
                      <span className="tabular-nums">
                        {stat.likelihood === 0
                          ? 'Fully ready'
                          : `${MATRIX_LIKELIHOOD_LABELS[5 - stat.likelihood]}`}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <div className="flex items-center justify-center w-5 shrink-0 self-center">
                <span
                  className="type-small font-bold text-muted-foreground whitespace-nowrap tracking-widest"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  MIGRATION GAP
                </span>
              </div>
              <div className="flex-1 space-y-1">
                <SupplyChainRiskGrid
                  entriesMap={matrixEntriesMap}
                  onCellClick={handleMatrixCellClick}
                  selectedCell={selectedCell}
                />
                <div className="text-center">
                  <span className="type-small font-bold text-muted-foreground tracking-widest">
                    IMPACT
                  </span>
                </div>
              </div>
            </div>
            {selectedCell && (
              <div
                data-cell-detail
                aria-live="polite"
                className="mt-3 rounded-2xl border border-border bg-card p-3"
              >
                <p className="type-small font-semibold">
                  {5 - selectedCell.row} · {MATRIX_LIKELIHOOD_LABELS[selectedCell.row]} ×{' '}
                  {selectedCell.col + 1} · {MATRIX_IMPACT_LABELS[selectedCell.col]}
                </p>
                {selectedEntries.length > 0 && (
                  <ul className="mt-2 flex flex-col gap-1">
                    {selectedEntries.map((e) => (
                      <li key={e.domainId} className="flex flex-wrap items-center gap-2 type-small">
                        <span>{e.label}</span>
                        <Chip
                          family="severity"
                          word={matrixRiskLevel((5 - selectedCell.row) * (selectedCell.col + 1))}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {noRiskDomains.length > 0 && (
              <div
                data-testid="no-risk-strip"
                className="mt-2 flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-2 text-xs text-muted-foreground"
              >
                <Info size={13} className="mt-0.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p>
                    <strong className="text-foreground">
                      {noRiskDomains.length} domain{noRiskDomains.length !== 1 ? 's' : ''}
                    </strong>{' '}
                    not plotted above — zero on at least one axis means no scored gap or matched
                    threat under this model. It does not establish absence of production risk:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {noRiskDomains.map((s) => (
                      <TagChip key={s.domainId}>{DOMAINS[s.domainId]?.label ?? s.domainId}</TagChip>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Dependencies */}
      {dependencyRelations.length > 0 && (
        <div className={cardClass('p-4')}>
          <div className="flex items-center gap-2 mb-1">
            <Link2 size={16} className="text-primary" />
            <h3 className="type-block-title">Product Dependencies</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Library/HSM products referenced by name in another product&apos;s own catalog
            description — detected by matching product names as a substring in free text. This is a
            real (if partial) signal, not verified dependency data: it may miss real dependencies
            never named in prose, and may false-positive on names that appear in an unrelated
            sentence. Click a name to view its full detail.
          </p>
          <div className="space-y-2">
            {dependencyRelations.map((rel) => (
              <DependencyRelationCard key={rel.provider.productId} rel={rel} />
            ))}
          </div>
        </div>
      )}

      {vendorConcentration.length > 0 && (
        <div className={cardClass('p-4')}>
          <h3 className="type-block-title mb-1">
            ICT Third-Party Concentration Rollup (DORA Art. 28–29 Lens)
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Groups your selected products by supplier so multi-domain concentration dependencies are
            visible alongside cryptographic readiness.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-1.5 pr-3 font-medium">Supplier</th>
                  <th className="py-1.5 px-2 text-center font-medium">Selected Products</th>
                  <th className="py-1.5 px-2 text-center font-medium">Domains Spanned</th>
                  <th className="py-1.5 pl-2 text-center font-medium">Share</th>
                </tr>
              </thead>
              <tbody>
                {vendorConcentration.map((vc) => (
                  <tr key={vc.vendor} className="border-b border-border/50">
                    <td className="py-1.5 pr-3 text-foreground font-medium">{vc.vendor}</td>
                    <td className="py-1.5 px-2 text-center tabular-nums">{vc.productCount}</td>
                    <td className="py-1.5 px-2 text-center tabular-nums">{vc.domainCount}</td>
                    <td className="py-1.5 pl-2 text-center tabular-nums">
                      {vc.domainCount >= 2 || vc.sharePct >= 40 ? (
                        <Chip
                          family="category"
                          word={`${vc.sharePct}% (concentrated)`}
                          tone="warn"
                        />
                      ) : (
                        `${vc.sharePct}%`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Domain cards */}
      {domainStats.some((s) => s.criticalHigh > 0) && (
        <p className="text-xs text-muted-foreground">
          Priority = products flagged Critical/High pqcMigrationPriority by the catalog curator;
          informational, no longer used as the Impact axis input.
        </p>
      )}
      <div className="space-y-4">
        {domainStats.map((stat) => {
          const Icon = DOMAIN_ICONS[stat.domainId] ?? Package
          const label = DOMAINS[stat.domainId]?.label ?? stat.domainId

          const riskLevel = matrixRiskLevel(stat.riskScore ?? 0)
          const riskTone: ChipTone =
            riskLevel === 'Critical'
              ? 'critical'
              : riskLevel === 'High'
                ? 'high'
                : riskLevel === 'Medium'
                  ? 'medium'
                  : 'low'
          const riskBadge =
            stat.impact === null ? (
              <Chip family="category" word="Gap-only (no Impact yet)" tone="mute" />
            ) : stat.likelihood === 0 || stat.impact === 0 ? (
              <Chip family="category" word="No scored gap / matched threat" tone="mute" />
            ) : (
              <Chip
                family="category"
                word={`${riskLevel} risk (${stat.riskScore})`}
                tone={riskTone}
              />
            )

          return (
            <div
              key={stat.domainId}
              data-testid={`layer-card-${stat.domainId}`}
              ref={(el) => {
                domainCardRefs.current[stat.domainId] = el
              }}
              className={`${cardClass('p-4')} transition-colors ${
                highlightedDomainId === stat.domainId ? 'ring-2 ring-primary' : ''
              }`}
            >
              {/* Domain header — matches InfrastructureSelector pattern */}
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-muted/20 border border-border text-primary">
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="type-block-title">{label}</h3>
                  <span className="text-xs text-muted-foreground">
                    {stat.total} product{stat.total !== 1 ? 's' : ''}
                  </span>
                  <p className="type-small text-muted-foreground">
                    {stat.impact === null
                      ? `Select an industry/country in ${industryContextHint} to compute Impact.`
                      : `Migration Gap ${stat.likelihood}/5 × Impact ${stat.impact}/5${
                          stat.likelihood === 0 || stat.impact === 0
                            ? ' — not plotted on the grid above.'
                            : '.'
                        }`}
                  </p>
                </div>
                {stat.criticalHigh > 0 && (
                  <Chip family="category" word={`${stat.criticalHigh} priority`} tone="warn" />
                )}
                {riskBadge}
              </div>

              {/* Readiness stats */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <StatBadge label="PQC Ready" count={stat.pqcReady} total={stat.total} />
                <StatBadge label="FIPS Validated" count={stat.fipsValidated} total={stat.total} />
                <StatBadge
                  label="Hybrid Support"
                  count={stat.hybridSupport}
                  total={stat.total}
                  valueText={stat.hybridNotAssessed === stat.total ? 'Not assessed' : undefined}
                  note={hybridNote(stat.hybridPartial, stat.hybridNotAssessed)}
                />
                <StatBadge
                  label="Known CVEs"
                  count={stat.cveCount}
                  total={stat.total}
                  isGap
                  valueText={stat.cveMatched === 0 ? 'Not checked' : undefined}
                  note={
                    stat.cveMatched < stat.total
                      ? `${stat.cveMatched} of ${stat.total} products matched to the CVE snapshot`
                      : undefined
                  }
                />
              </div>

              {/* Per-product detail — click a product to expand its full
                  detail (vendor, certs, roadmap, proof) in place.

                  ONLY when the user has actually selected something. With no
                  selection `stat.products` is the entire catalog, and rendering
                  it cost 437,690 of this page's 448,555 characters, 14,637 of
                  its 15,343 DOM nodes and 1,196 SVG icons — a 19-second render
                  against 0.8s for the ROI Calculator. The risk matrix this tool
                  is named for costs 1,471 characters; the catalog dump cost 300
                  times that, to show 912 undifferentiated products nobody asked
                  for. The layer summaries above still render, so the matrix,
                  the dependencies and the CBOM are all unaffected.
                  (Re-audit batch 4a, 2026-08-11.) */}
              <div className="mt-3 pt-3 border-t border-border/50">
                {selectedItems.length === 0 && stat.products.length > UNSELECTED_LAYER_ROW_CAP ? (
                  <p className="text-xs text-muted-foreground">
                    {stat.products.length} catalog products sit in this domain.{' '}
                    <Link
                      to={migrateDomainHref(stat.domainId)}
                      className="text-primary hover:underline"
                    >
                      Pick your infrastructure on Migrate
                    </Link>{' '}
                    to list the ones that are yours.
                  </p>
                ) : (
                  stat.products.map((item) => (
                    <ProductRow
                      key={item.productId}
                      product={item}
                      compact
                      extraBadges={hybridBadge(item)}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary Statistics: counted from the catalogue, and each tile says so. */}
      <StatTiles
        title="Summary statistics"
        tiles={[
          {
            id: 'total-products',
            label: 'Total Products Tracked',
            value: String(totalProducts),
            hint: `across ${domainStats.length} migration domains`,
            origin: { word: 'Catalogue' },
          },
          {
            id: 'pqc-ready',
            label: 'PQC Ready',
            value: `${overallPqcPct}%`,
            hint: `${pqcReadyCount} of ${totalProducts} products`,
            origin: { word: 'Catalogue' },
          },
          {
            id: 'fips-validated',
            label: 'FIPS Validated',
            value: `${overallFipsPct}%`,
            hint: `${ownFipsCount} of ${totalProducts} products`,
            origin: { word: 'Catalogue' },
          },
        ]}
      />
      {/* ADDED 2026-07-16 (migrate-process remediation Phase 5, U6): these
          KPI tiles derive from keyword heuristics over the catalog's
          free-text pqcSupport/fipsValidated fields with no data date shown
          anywhere in this tab — a stale catalog silently shifted every
          number with no visible caveat. */}
      {softwareMetadata && (
        <p className="text-center type-small text-muted-foreground">
          Catalog data as of {formatDateStamp(softwareMetadata.lastUpdate)}
          {cveSnapshot?.generatedAt && (
            <>
              {' · '}NVD CVE snapshot {cveSnapshot.generatedAt.slice(0, 10)}
              {isCveSnapshotStale(cveSnapshot.generatedAt)
                ? ' (past 35-day freshness window — verify against live NVD)'
                : ''}
            </>
          )}
        </p>
      )}

      {/* CBOM by this tool's 6 asset classes, informed by CSWP.39 §5 */}
      <div className={cardClass('p-4')}>
        <h3 className="type-block-title mb-1">CBOM — 6 asset classes (informed by CSWP.39 §5)</h3>
        {wholeCatalogUnselected ? (
          <p className="text-xs text-muted-foreground">
            Select your products on{' '}
            <Link to="/migrate" className="text-primary underline">
              Migrate
            </Link>{' '}
            (or click <strong>Load sample</strong> above) to build a scoped CBOM. Exporting the
            entire {totalProducts.toLocaleString('en-US')}-product reference catalog is disabled so
            a reference catalog is never mistaken for an organizational CBOM.
          </p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground mb-3">
              Auto-derived from{' '}
              {sample
                ? 'the sample products'
                : selectedItems.length > 0
                  ? 'your selected products'
                  : 'the full catalog'}
              . Each product is bucketed into one of this tool&apos;s six simplified asset classes
              (Code / Library / Application / File / Protocol / System) using its catalog category.
            </p>
            <div className="mb-3 flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-2 text-xs text-muted-foreground">
              <Info size={13} className="mt-0.5 shrink-0" />
              <span>
                This is PQC Today&apos;s own simplified grouping, not a taxonomy CSWP.39 itself
                defines — CSWP.39 §5 discusses an asset-centric inventory approach but doesn&apos;t
                prescribe these six classes.
              </span>
            </div>
            <StatTiles
              title="CBOM asset classes"
              tiles={(
                ['Code', 'Library', 'Application', 'File', 'Protocol', 'System'] as const
              ).map((cls) => ({
                id: `cbom-${cls}`,
                label: cls,
                value: String(cbomBuckets[cls].length),
                hint: cbomBuckets[cls].length === 1 ? 'product' : 'products',
                origin: { word: 'Catalogue' as const },
              }))}
            />
          </>
        )}
      </div>

      {/* CSWP.39 §5 — Pipeline + Refresh + CMDB metadata. Collapsed by default
          (fix #12) — optional documentation, not required to use the matrix. */}
      <ClosedSection
        id="cbom-pipeline-notes"
        title="Document your pipeline (optional)"
        summary="Note the upstream sources that keep the CBOM fresh and the cadence at which they refresh it. Educational only — these notes export with the artifact below."
        open={docsOpen}
        onOpenChange={setDocsOpen}
      >
        <div className="mt-3 space-y-3">
          <div>
            <label
              htmlFor="cswp39-pipeline-sources"
              className="text-xs font-medium text-foreground block mb-1"
            >
              Pipeline sources (SBOM / CMDB / scanners feeding the CBOM)
            </label>
            <textarea
              id="cswp39-pipeline-sources"
              className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-[60px]"
              placeholder="e.g., CycloneDX SBOMs from CI; ServiceNow CMDB nightly export; Keyfactor AgileSec scan output"
              value={pipelineSources}
              onChange={(e) => setPipelineSources(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="cswp39-refresh-cadence"
              className="text-xs font-medium text-foreground block mb-1"
            >
              Refresh cadence
            </label>
            <Input
              id="cswp39-refresh-cadence"
              type="text"
              placeholder="Daily / Weekly / Quarterly / Annually"
              value={refreshCadence}
              onChange={(e) => setRefreshCadence(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="cswp39-cmdb-mapping"
              className="text-xs font-medium text-foreground block mb-1"
            >
              CMDB → CBOM mapping notes
            </label>
            <textarea
              id="cswp39-cmdb-mapping"
              className="w-full text-sm rounded-md border border-input bg-background p-2 min-h-[60px]"
              placeholder="Which CMDB asset fields map to CBOM fields (asset class, criticality, FIPS status, ESV status)…"
              value={cmdbMapping}
              onChange={(e) => setCmdbMapping(e.target.value)}
            />
          </div>
        </div>
      </ClosedSection>

      {/* Export */}
      <ExportableArtifact
        title="Supply Chain Risk Matrix - Export"
        exportData={exportMarkdown}
        filename="supply-chain-risk-matrix"
        formats={['markdown', 'pdf', 'csv']}
        extraDownloads={
          wholeCatalogUnselected
            ? []
            : [{ id: 'cbom', label: DOWNLOAD_FORMAT_LABELS.cbom, onSelect: handleDownloadCbomJson }]
        }
        csvData={decisionModelToCsv({
          inputs: { industry, country, pipelineSources, refreshCadence, cmdbMapping },
          result: {
            totalProducts,
            overallPqcPct,
            pqcReadyCount,
            overallFipsPct,
            fipsValidatedCount: ownFipsCount,
            domainStats,
            matrixEntries,
            noRiskDomains,
          },
          decisionBrief: exportMarkdown,
        })}
        onExport={handleExport}
        wideTable
      >
        <p className="text-sm text-muted-foreground">
          Export the supply chain risk analysis as a shareable document. Includes CBOM by asset
          class, pipeline sources, refresh cadence, and CMDB mapping.
        </p>
      </ExportableArtifact>
    </div>
  )
}
