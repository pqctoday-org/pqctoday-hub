// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Live derivation of the /navigate force-cluster graph. Every node and edge is
 * computed at call time from the hub's real, already-live data sources — no
 * hardcoded/frozen dataset. See pqctoday-priv's
 * design_handoff_force_cluster/IMPLEMENTATION-PLAN-2026-08-28.md for the full
 * category/edge rationale this module implements.
 */
import { trustedSources } from './trustedSourcesData'
import { loadPQCAlgorithmsData, type AlgorithmDetail } from './pqcAlgorithmsData'
import { loadIndustryLandscape } from './industryLandscapeData'
import { complianceFrameworks } from './complianceData'
import { bodyTypeLabel } from '@/components/Compliance/redesign/pillarModel'
import type { LibraryItem } from './libraryData'
import { loadGlossary } from './glossary'
import { algoProductXrefs } from './algoProductXrefData'
import { softwareData } from './migrateData'
import { SECTOR_VOCABULARY, resolveToNaicsSet } from './sectorVocabularyData'
import { PROTOCOL_MATRIX, type ProtocolMatrixRow } from './pqcProtocolMatrix'
import { standardImplementsAlgoXref } from './standardImplementsAlgoXref'
import { getSourcesForRecord } from './trustedSourceXrefData'
import { resolveLibraryRef } from '@/components/Algorithms/libraryRef'
import { conceptXwalkData } from './conceptXwalkData'
import { conceptIdForRow } from '@/utils/conceptXwalkGraph'
import { algorithmsData as algorithmTransitions } from './algorithmsData'
import { certsByProduct } from './certificationXrefData'
import { cpeByProduct } from './cpeXrefData'
import { purlByProduct } from './purlXrefData'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { patentsData } from './patentsData'
import { formerLeaderNames, leadersData } from './leadersData'
import { expandAlgorithmAliases } from './algorithmNameAliases'
import { vendors } from './vendorData'
import { algorithmHref } from '@/utils/algorithmLinks'
import { migrateProductHref } from '@/utils/migrateLinks'
import { CRYPTO_MECHANISMS, getMechanismFamily } from './cryptoMechanisms'
import { constructionsUsingAlgorithm, getConstruction } from './cryptoConstructions'
import { isCrossIndustry } from './industryMatch'
import { roadmapByVendorId } from './vendorRoadmapData'
import { enrichmentByVendorId } from './vendorRoadmapEnrichmentData'

export type ForceClusterNodeType =
  | 'certbody'
  | 'mechanism'
  | 'industry'
  | 'usecase'
  | 'compliance'
  | 'standard'
  | 'glossary'
  | 'product'
  | 'protocol'
  | 'patent'
  | 'leader'
  | 'vendor'

export interface ForceClusterNode {
  id: string
  label: string
  type: ForceClusterNodeType
  sub: string
  description: string
  degree: number
  /** Deep link to the real hub page for this entity — internal ("/library?...") or external (a trusted source's own URL). Undefined where no real destination exists (glossary has no standalone route). */
  href?: string
  /**
   * Additional REAL destinations beyond `href` — a Learn module that
   * teaches this entity, or a Playground tool for it — from each source's
   * own declared reverse-link field (library's moduleIds, migrate's
   * learningModules, compliance's learnModules, industry's learnModuleId/
   * playgroundTools, protocol's playgrounds, glossary's relatedModule).
   * Only populated where that field actually resolves to something real;
   * never guessed/fuzzy-matched. Empty/absent for mechanism/industry/
   * certbody, which have no such declared field.
   */
  extraLinks?: { label: string; href: string }[]
}

const TOOL_NAME_BY_ID = new Map(WORKSHOP_TOOLS.map((t) => [t.id, t.name]))

/** Patent titles arrive with the source's search-highlight markup (`<b>post-quantum</b>`); a graph label is plain text. */
function plainText(value: string): string {
  return value.replace(/<[^>]*>/g, '').trim()
}

function learnModuleLink(moduleId: string): { label: string; href: string } {
  // eslint-disable-next-line security/detect-object-injection -- moduleId comes from this same codebase's own CSV-declared reverse-link fields, not user input
  const title = MODULE_CATALOG[moduleId]?.title ?? moduleId
  return { label: `Open Learn module: ${title}`, href: `/learn/${moduleId}` }
}

function playgroundToolLink(toolId: string): { label: string; href: string } {
  const title = TOOL_NAME_BY_ID.get(toolId) ?? toolId
  return { label: `Open tool: ${title}`, href: `/playground/${toolId}` }
}

function constructionLink(constructionId: string): { label: string; href: string } {
  const label = getConstruction(constructionId)?.label ?? constructionId
  return {
    label: `Open Construction: ${label}`,
    href: `/algorithms?tab=landscape&construction=${encodeURIComponent(constructionId)}`,
  }
}

function industryLandscapeLink(industry: string): { label: string; href: string } {
  return {
    label: `Open Industry Landscape: ${industry}`,
    href: `/algorithms?tab=landscape&industry=${encodeURIComponent(industry)}`,
  }
}

function mechanismLandscapeLink(family: string): { label: string; href: string } {
  return {
    label: `Open Industry Landscape: ${family}`,
    href: `/algorithms?tab=landscape&mechanism=${encodeURIComponent(family)}`,
  }
}

/**
 * How a link was found, when it was NOT read from a field that names the other record outright.
 * - `name-match`: a glossary term, or a protocol's description, uses the other record's name.
 * - `family-match`: a source names an algorithm family ("ML-KEM", "Kyber"), and the link is drawn
 *   to every parameter set of that family, because the source does not say which one.
 * Absent = the link comes from a field that cites that exact record.
 */
export type ForceClusterEdgeBasis = 'name-match' | 'family-match'

export interface ForceClusterEdge {
  from: string
  to: string
  rel: string
  basis?: ForceClusterEdgeBasis
}

/**
 * How a connection group is headed in the detail panel, in plain words, from the point of view
 * of the node that is open. `outgoing` = the open node is the edge's `from`. A relation that
 * reads the same both ways (related, intersects, equivalent) has one heading for both.
 */
const REL_HEADING: Record<string, { outgoing: string; incoming: string }> = {
  cites: { outgoing: 'Cites', incoming: 'Cited by' },
  enforces: { outgoing: 'Enforced by', incoming: 'Enforces' },
  governs: { outgoing: 'Governs', incoming: 'Governed by' },
  applies_to: { outgoing: 'Applies to these industries', incoming: 'Frameworks that apply' },
  publishes: { outgoing: 'Publishes', incoming: 'Published by' },
  references: { outgoing: 'References', incoming: 'Referenced by' },
  specifies: { outgoing: 'Specified in', incoming: 'Specifies' },
  implementedby: { outgoing: 'Implemented by', incoming: 'Implements' },
  sells: { outgoing: 'Sells', incoming: 'Sold by' },
  'migrating-to': { outgoing: 'Migrates to', incoming: 'Migrated from' },
  subset_of: { outgoing: 'Subset of', incoming: 'Superset of' },
  superset_of: { outgoing: 'Superset of', incoming: 'Subset of' },
  related: { outgoing: 'Related to', incoming: 'Related to' },
  intersects_with: { outgoing: 'Intersects with', incoming: 'Intersects with' },
  equivalent: { outgoing: 'Equivalent to', incoming: 'Equivalent to' },
  scheme_under: { outgoing: 'National scheme under', incoming: 'Umbrella of' },
  part_of_series: { outgoing: 'Part of series with', incoming: 'Includes' },
  // `published_by` is not drawn here (a publisher has no node, and would be a hub), so it has no heading.
  supersedes: { outgoing: 'Replaces', incoming: 'Replaced by' },
  uses: { outgoing: 'Uses', incoming: 'Used in' },
}

/** The detail-panel heading for a group of connections; an unknown relation is shown as plain words. */
export function relHeading(rel: string, direction: 'outgoing' | 'incoming'): string {
  // eslint-disable-next-line security/detect-object-injection -- rel is an edge label from this file, not user input
  const known = REL_HEADING[rel]
  if (known) return known[direction]
  const words = rel.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** Relations that read the same from either end: their two directions share one group. */
export function isSymmetricRel(rel: string): boolean {
  const known = REL_HEADING[rel]
  return !!known && known.outgoing === known.incoming
}

export interface ForceClusterGraph {
  nodes: ForceClusterNode[]
  edges: ForceClusterEdge[]
}

const CAPPED_TYPES: ReadonlySet<ForceClusterNodeType> = new Set([
  'certbody',
  'standard',
  'product',
  'patent',
  'leader',
  'vendor',
])

function norm(s: string | undefined | null): string {
  return (s ?? '').trim().toLowerCase()
}

function slug(s: string): string {
  return norm(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/**
 * migrate_certification_xref/cpe_xref/purl_xref carry real product identity
 * data (§9c gap closure) but none of it is edge-worthy against this graph's
 * 9 categories — certId is a NIST CMVP number in its own id space (doesn't
 * resolve against ComplianceFramework.id), and CPE/PURL point at external
 * NVD/registry identities nothing else in the hub is keyed on. All three are
 * folded into the product node's own description text instead of new edges.
 */
function enrichProductDescription(productId: string, softwareName: string, base: string): string {
  const parts = [base]
  const certs = certsByProduct.get(productId) ?? []
  if (certs.length > 0) {
    parts.push(certs.map((c) => `${c.certType} #${c.certId}`).join('; '))
  }
  const cpe = cpeByProduct.get(softwareName)
  if (cpe && cpe.status === 'matched') parts.push(`CPE: ${cpe.cpeUri}`)
  const purl = purlByProduct.get(softwareName)
  if (purl && purl.status === 'matched') parts.push(`PURL: ${purl.purl}`)
  return parts.join(' — ')
}

function vendorHasRoadmap(vendorId: string): boolean {
  return roadmapByVendorId.has(vendorId) || enrichmentByVendorId.has(vendorId)
}

/** Builds the full, uncapped node set — one entry per category, id-keyed so edge builders can look nodes up. */
function buildNodes(
  algorithms: AlgorithmDetail[],
  landscape: ReturnType<typeof loadIndustryLandscape>,
  glossaryTerms: Awaited<ReturnType<typeof loadGlossary>>,
  libraryData: LibraryItem[]
) {
  const nodes = new Map<string, ForceClusterNode>()

  for (const src of trustedSources) {
    const id = `cb-${slug(src.sourceId)}`
    nodes.set(id, {
      id,
      label: src.sourceName,
      type: 'certbody',
      sub: src.sourceType.replace(/_/g, ' '),
      description: src.description || `${src.sourceType.replace(/_/g, ' ')} — ${src.region}`,
      degree: 0,
      href: src.primaryUrl || undefined,
    })
  }

  for (const algo of algorithms) {
    const id = `mech-${slug(algo.name)}`
    if (nodes.has(id)) continue
    const matchingFamilies = CRYPTO_MECHANISMS.filter((m) =>
      (m.registryMembers as readonly string[]).includes(algo.name)
    )
    const constructionIds = Array.from(
      new Set(
        matchingFamilies.flatMap((m) => constructionsUsingAlgorithm(m.family).map((c) => c.id))
      )
    )
    const extraLinks = [
      ...matchingFamilies.map((m) => mechanismLandscapeLink(m.family)),
      ...constructionIds.map(constructionLink),
    ]
    nodes.set(id, {
      id,
      label: algo.name,
      type: 'mechanism',
      sub: algo.type,
      description: `${algo.type} (${algo.family}) — ${algo.status}`,
      degree: 0,
      // ?algo= opens this one algorithm's detail, whatever the visitor's
      // default status / quick-view filters would otherwise hide.
      href: algorithmHref(algo.name),
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  const landscapeIndustries = Array.from(new Set(landscape.useCases.map((u) => u.industry))).sort()

  for (const sector of SECTOR_VOCABULARY) {
    const id = `ind-${slug(sector.sectorKey)}`
    const matchingLandscapeIndustries = landscapeIndustries.filter((ind) => {
      if (!ind || isCrossIndustry(ind)) return false
      const codes = resolveToNaicsSet(ind)
      if (codes.length === 1 && codes[0] === ind) return false
      return sector.crossSector
        ? codes.some((c) => sector.expandsTo.includes(c))
        : codes.includes(sector.sectorKey)
    })
    nodes.set(id, {
      id,
      label: sector.displayName,
      type: 'industry',
      sub: sector.crossSector ? 'Cross-sector' : 'NAICS sector',
      description: `${sector.crossSector ? 'Cross-sector grouping' : 'NAICS sector'}: ${sector.displayName}`,
      degree: 0,
      // The frameworks that apply to this sector (the same join as the applies_to edges below),
      // and the Library documents tagged with it.
      href: `/compliance?ind=${encodeURIComponent(sector.displayName || sector.sectorKey)}`,
      extraLinks: [
        ...matchingLandscapeIndustries.map(industryLandscapeLink),
        {
          label: 'Library documents for this sector',
          href: `/library?sector=${encodeURIComponent(sector.sectorKey)}`,
        },
      ],
    })
  }

  for (const uc of landscape.useCases) {
    const id = `uc-${slug(uc.industry)}-${slug(uc.useCaseId)}`
    const ucConstructions = Array.from(
      new Set([...uc.classicalConstructions, ...uc.pqcConstructions])
    )
    const extraLinks = [
      ...(uc.learnModuleId ? [learnModuleLink(uc.learnModuleId)] : []),
      ...uc.playgroundTools.map(playgroundToolLink),
      ...ucConstructions.map(constructionLink),
    ]
    nodes.set(id, {
      id,
      label: uc.useCaseLabel,
      type: 'usecase',
      sub: uc.industry,
      description: uc.summary || uc.useCaseLabel,
      degree: 0,
      href: `/algorithms?tab=landscape&industry=${encodeURIComponent(uc.industry)}&usecase=${encodeURIComponent(uc.useCaseId)}`,
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  for (const fw of complianceFrameworks) {
    const id = `comp-${slug(fw.id)}`
    const extraLinks = (fw.learnModules ?? []).map(learnModuleLink)
    nodes.set(id, {
      id,
      label: fw.label,
      type: 'compliance',
      // The Compliance page's own label for the body type, so both pages name it the same way.
      sub: bodyTypeLabel(fw.bodyType),
      description: fw.description || fw.label,
      degree: 0,
      href: `/compliance?framework=${encodeURIComponent(fw.id)}`,
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  for (const doc of libraryData) {
    const id = `std-${slug(doc.referenceId)}`
    const extraLinks = (doc.moduleIds ?? []).map(learnModuleLink)
    nodes.set(id, {
      id,
      label: doc.documentTitle,
      type: 'standard',
      sub: doc.documentType,
      description: doc.shortDescription || doc.documentTitle,
      degree: 0,
      // ?ref= opens the document in the Library itself (?spec= is the reading drawer that
      // opens over whatever page is behind it).
      href: `/library?ref=${encodeURIComponent(doc.referenceId)}`,
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  for (const term of glossaryTerms) {
    const id = `gl-${slug(term.term)}`
    if (nodes.has(id)) continue
    nodes.set(id, {
      id,
      label: term.term,
      type: 'glossary',
      sub: term.category,
      description: term.definition,
      degree: 0,
      // No standalone glossary route — it's a panel opened from other pages, not a deep-linkable page.
      // relatedModule (when present) is already a full route ('/learn/...',
      // but also sometimes '/library?ref=...' etc) — used verbatim, not
      // prefixed like the module-id-keyed fields above.
      extraLinks: term.relatedModule
        ? [{ label: 'Open related page', href: term.relatedModule }]
        : undefined,
    })
  }

  for (const xref of algoProductXrefs) {
    const id = `prod-x-${slug(xref.productId)}`
    if (nodes.has(id)) continue
    const base = xref.notes || `${xref.implementationType} implementation of ${xref.algorithmName}`
    // AlgoProductXref itself carries no learningModules field — the real
    // migrate-catalog row for the same software (if any) does, same match
    // the dupOfXref reconciliation below already uses.
    const matchingSoftware = softwareData.find(
      (sw) => norm(sw.softwareName) === norm(xref.softwareName)
    )
    const extraLinks = (matchingSoftware?.learningModules ?? '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(learnModuleLink)
    nodes.set(id, {
      id,
      label: xref.implementationName || xref.softwareName || xref.productId,
      type: 'product',
      sub: xref.implementationType,
      description: enrichProductDescription(xref.productId, xref.softwareName, base),
      degree: 0,
      // Only a product that is in the Migrate catalog gets a /migrate link; a reference
      // implementation that is not there opens its own repository instead of a "no product
      // matching" notice.
      href: matchingSoftware
        ? migrateProductHref(matchingSoftware.productId)
        : xref.implementationUrl || undefined,
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }
  for (const sw of softwareData) {
    const dupOfXref = algoProductXrefs.find((x) => norm(x.softwareName) === norm(sw.softwareName))
    if (dupOfXref) continue // reconciled into the algo_product_xref-origin node instead (§2.11)
    const id = `prod-m-${slug(sw.productId)}`
    if (nodes.has(id)) continue
    const extraLinks = sw.learningModules
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(learnModuleLink)
    nodes.set(id, {
      id,
      label: sw.softwareName,
      type: 'product',
      sub: 'Vendor product',
      description: enrichProductDescription(sw.productId, sw.softwareName, sw.softwareName),
      degree: 0,
      href: migrateProductHref(sw.productId),
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  for (const row of PROTOCOL_MATRIX) {
    const id = `proto-${slug(row.id)}`
    const extraLinks = row.playgrounds.map((tool) => ({
      label: `Open tool: ${tool.toolName}`,
      href: tool.url ?? `/playground/${tool.toolId}`,
    }))
    nodes.set(id, {
      id,
      label: row.name,
      type: 'protocol',
      sub: row.recommended ? 'Recommended' : row.historical ? 'Historical' : 'Active',
      description: row.description || row.name,
      degree: 0,
      href: `/algorithms?tab=support&protocol=${encodeURIComponent(row.id)}`,
      extraLinks: extraLinks.length > 0 ? extraLinks : undefined,
    })
  }

  for (const patent of patentsData) {
    const id = `pat-${slug(patent.patentNumber)}`
    nodes.set(id, {
      id,
      label: plainText(patent.title),
      type: 'patent',
      sub: patent.applicationDomain[0] || 'Uncategorized',
      description: `${patent.assignee} — ${patent.patentNumber}`,
      degree: 0,
      href: `/patents?patent=${encodeURIComponent(patent.patentNumber)}`,
    })
  }

  for (const leader of leadersData) {
    const id = `ldr-${slug(leader.name)}`
    nodes.set(id, {
      id,
      label: leader.name,
      type: 'leader',
      sub: leader.category,
      description:
        leader.organizations.length > 0
          ? `${leader.title} — ${leader.organizations.join(', ')}`
          : leader.title,
      degree: 0,
      // Stable leader_id (survives renames/honorific edits); name only as a fallback.
      href: `/leaders?leader=${encodeURIComponent(leader.leaderId || leader.name)}`,
    })
  }

  for (const v of vendors) {
    const id = `vnd-${slug(v.vendorId)}`
    nodes.set(id, {
      id,
      label: v.vendorDisplayName || v.vendorName,
      type: 'vendor',
      sub: v.entityCategory || v.vendorType,
      description:
        [v.hqCountry, v.pqcCommitment && `PQC commitment: ${v.pqcCommitment}`]
          .filter(Boolean)
          .join(' — ') || v.vendorName,
      degree: 0,
      // /migrate?vendor= opens the vendor's card on the Roadmaps tab, which exists only for a
      // vendor with a published roadmap or roadmap notes; any other vendor links to its own site.
      href: vendorHasRoadmap(v.vendorId)
        ? `/migrate?vendor=${encodeURIComponent(v.vendorId)}`
        : v.website || undefined,
      extraLinks:
        vendorHasRoadmap(v.vendorId) && v.website
          ? [{ label: 'Vendor website', href: v.website }]
          : undefined,
    })
  }

  return nodes
}

function libraryNodeIdFor(
  referenceId: string | undefined | null,
  nodes: Map<string, ForceClusterNode>
): string | null {
  if (!referenceId) return null
  const direct = `std-${slug(referenceId)}`
  if (nodes.has(direct)) return direct
  const resolved = resolveLibraryRef(referenceId)
  if (resolved) {
    const viaResolver = `std-${slug(resolved)}`
    if (nodes.has(viaResolver)) return viaResolver
  }
  return null
}

function productNodeIdFor(productId: string, nodes: Map<string, ForceClusterNode>): string | null {
  const xrefId = `prod-x-${slug(productId)}`
  if (nodes.has(xrefId)) return xrefId
  const migrateId = `prod-m-${slug(productId)}`
  if (nodes.has(migrateId)) return migrateId
  return null
}

function mechanismNodeIdFor(name: string, nodes: Map<string, ForceClusterNode>): string | null {
  const id = `mech-${slug(name)}`
  return nodes.has(id) ? id : null
}

/**
 * Mechanism nodes for a name that may be one parameter set ("ML-KEM-768") or a family
 * ("ML-KEM", "RSA-kex", "LMS"). A family resolves through the mechanism vocabulary's own
 * parameter-set list, else to the nodes whose name starts with the family name and a hyphen.
 */
function mechanismNodeIdsForToken(
  token: string,
  nodes: Map<string, ForceClusterNode>,
  mechanismNodes: ForceClusterNode[]
): { ids: string[]; basis?: ForceClusterEdgeBasis } {
  const exact = mechanismNodeIdFor(token, nodes)
  if (exact) return { ids: [exact] }
  const family = getMechanismFamily(token)
  const fromRegistry = (family?.registryMembers ?? [])
    .map((member) => mechanismNodeIdFor(member, nodes))
    .filter((id): id is string => !!id)
  if (fromRegistry.length > 0) return { ids: fromRegistry, basis: 'family-match' }
  const prefix = `${norm(token)}-`
  const byPrefix = mechanismNodes.filter((n) => norm(n.label).startsWith(prefix)).map((n) => n.id)
  return { ids: byPrefix, basis: byPrefix.length > 0 ? 'family-match' : undefined }
}

function complianceNodeIdFor(
  ref: string | undefined | null,
  nodes: Map<string, ForceClusterNode>
): string | null {
  if (!ref) return null
  const id = `comp-${slug(ref)}`
  return nodes.has(id) ? id : null
}

/**
 * The standards an algorithm row's fips_standard text names as its specification, e.g.
 * "FIPS 204", "NIST SP 800-208", "RFC 8032", "FIPS 206 (in development)". A clause that says
 * the algorithm is NOT in a standard ("not in NIST FIPS", "not a FIPS 186-5 key-agreement
 * approval") or was withdrawn names nothing.
 */
export function standardIdsInFipsText(text: string | undefined | null): string[] {
  const ids: string[] = []
  for (const clause of (text ?? '').split(';')) {
    if (/\b(not|withdrawn|no)\b/i.test(clause)) continue
    const re =
      // eslint-disable-next-line security/detect-unsafe-regex -- bounded alternation over a short field from this repo's own algorithm CSV, not user input
      /\b(FIPS\s?\d{3}(?:-\d)?|(?:NIST\s)?SP\s?800-\d+[A-Z]?(?:\sRev\.\s?\d+)?|RFC\s?\d{4,5})\b/gi
    for (const match of clause.matchAll(re)) ids.push(match[1].replace(/\s+/g, ' ').trim())
  }
  return ids
}

/**
 * A standard named in prose ("SP 800-56B", "SP 800-56A Rev. 3", "FIPS 186", "NIST SP 800-230")
 * to its Library node. Library ids spell NIST SPs as "NIST-SP-800-56B", and a FIPS named without
 * its revision ("FIPS 186") is the one Library document of that number ("FIPS 186-5"); a name
 * that matches more than one document resolves to none.
 */
function libraryNodeIdForStandardName(
  name: string,
  nodes: Map<string, ForceClusterNode>
): string | null {
  const bare = name.replace(/\s+Rev\.\s?\d+$/i, '').trim()
  const nistSp = bare.replace(/^(NIST\s)?SP\s?/i, 'NIST SP ')
  for (const candidate of [name, bare, nistSp]) {
    const id = libraryNodeIdFor(candidate, nodes)
    if (id) return id
  }
  for (const candidate of [bare, nistSp]) {
    const prefix = `std-${slug(candidate)}-`
    const matches = Array.from(nodes.keys()).filter((id) => id.startsWith(prefix))
    if (matches.length === 1) return matches[0]
    // "FIPS 186" names the series. When several editions are in the Library
    // (FIPS 186-3 and FIPS 186-5), the newest edition is the one meant.
    const editions = matches.map((id) => ({ id, n: Number(id.slice(prefix.length)) }))
    if (editions.length > 1 && editions.every((e) => Number.isInteger(e.n)))
      return editions.reduce((a, b) => (b.n > a.n ? b : a)).id
  }
  return null
}

/** Protocol and mechanism text mentions a name only when it stands as a whole token. */
function mentionsName(haystack: string, name: string): boolean {
  const n = norm(name)
  if (n.length < 3) return false
  const escaped = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // eslint-disable-next-line security/detect-non-literal-regexp -- `escaped` is an algorithm name from this repo's own data, with every regex metacharacter escaped
  return new RegExp(`(^|[^a-z0-9-])${escaped}([^a-z0-9-]|$)`).test(haystack)
}

function certbodyNodeIdFor(
  sourceId: string | undefined | null,
  nodes: Map<string, ForceClusterNode>
): string | null {
  if (!sourceId) return null
  const id = `cb-${slug(sourceId)}`
  return nodes.has(id) ? id : null
}

function vendorNodeIdFor(
  vendorId: string | undefined | null,
  nodes: Map<string, ForceClusterNode>
): string | null {
  if (!vendorId) return null
  const id = `vnd-${slug(vendorId)}`
  return nodes.has(id) ? id : null
}

function industryNodeIdsFor(
  label: string | undefined | null,
  nodes: Map<string, ForceClusterNode>
): string[] {
  if (!label) return []
  return resolveToNaicsSet(label)
    .map((sectorKey) => `ind-${slug(sectorKey)}`)
    .filter((id) => nodes.has(id))
}

/** Full inventory of real cross-reference mechanisms — see plan §4. Mutates edges in place. */
function buildEdges(
  nodes: Map<string, ForceClusterNode>,
  algorithms: AlgorithmDetail[],
  landscape: ReturnType<typeof loadIndustryLandscape>,
  glossaryTerms: Awaited<ReturnType<typeof loadGlossary>>,
  libraryData: LibraryItem[]
): ForceClusterEdge[] {
  const edges: ForceClusterEdge[] = []
  // One edge per pair of records, whichever way round it was found: A->B and B->A would draw
  // two lines and count each record's connections twice. When a pair is found again with a
  // more specific relation than `related`, or from a field that names the record outright
  // where the first find was a name or family match, the edge is upgraded in place.
  const byPair = new Map<string, ForceClusterEdge>()
  const add = (
    from: string | null,
    to: string | null,
    rel: string,
    basis?: ForceClusterEdgeBasis
  ) => {
    if (!from || !to || from === to) return
    const key = from < to ? `${from}|${to}` : `${to}|${from}`
    const existing = byPair.get(key)
    if (!existing) {
      const edge: ForceClusterEdge = basis ? { from, to, rel, basis } : { from, to, rel }
      byPair.set(key, edge)
      edges.push(edge)
      return
    }
    if (existing.rel === 'related' && rel !== 'related') {
      existing.from = from
      existing.to = to
      existing.rel = rel
      if (basis) existing.basis = basis
      else delete existing.basis
    } else if (existing.basis && !basis && existing.rel === rel) {
      delete existing.basis
    }
  }
  const mechanismNodes = Array.from(nodes.values()).filter((n) => n.type === 'mechanism')
  const addMechanisms = (from: string, token: string, rel: string) => {
    const { ids, basis } = mechanismNodeIdsForToken(token, nodes, mechanismNodes)
    for (const id of ids) add(from, id, rel, basis)
  }

  // compliance -> standards / certbody
  for (const fw of complianceFrameworks) {
    const compId = `comp-${slug(fw.id)}`
    for (const ref of fw.libraryRefs) add(compId, libraryNodeIdFor(ref, nodes), 'cites')
    add(compId, certbodyNodeIdFor(fw.trustedSourceId, nodes), 'enforces')

    // compliance -> industries it applies to, via naicsCodes when present, else resolved from
    // industries[]. Drawn from the framework to the industry: an industry does not govern a
    // framework, a framework applies to the industries it names.
    const sectorIds = fw.naicsCodes?.length
      ? fw.naicsCodes.map((code) => `ind-${slug(code)}`).filter((id) => nodes.has(id))
      : fw.industries.flatMap((label) => industryNodeIdsFor(label, nodes))
    for (const sectorId of sectorIds) add(compId, sectorId, 'applies_to')
  }

  // industries -> standards, via library's applicableIndustries
  for (const doc of libraryData) {
    const stdId = `std-${slug(doc.referenceId)}`
    for (const label of doc.applicableIndustries) {
      for (const sectorId of industryNodeIdsFor(label, nodes)) add(sectorId, stdId, 'related')
    }
  }

  // crypto mechanisms -> standards, via the clean standard<->param-set xref
  for (const xref of standardImplementsAlgoXref) {
    add(
      mechanismNodeIdFor(xref.paramSet, nodes),
      libraryNodeIdFor(xref.standardId, nodes),
      'specifies'
    )
  }
  // ...and via each algorithm row's own fips_standard field (LMS/XMSS -> SP 800-208,
  // FN-DSA -> FIPS 206, Ed25519 -> RFC 8032, …), which the xref above does not cover.
  for (const algo of algorithms) {
    const mechId = mechanismNodeIdFor(algo.name, nodes)
    for (const stdRef of standardIdsInFipsText(algo.fipsStandard)) {
      add(mechId, libraryNodeIdForStandardName(stdRef, nodes), 'specifies')
    }
  }

  // crypto mechanisms -> products, via algo_product_xref
  for (const xref of algoProductXrefs) {
    add(
      mechanismNodeIdFor(xref.algorithmName, nodes),
      productNodeIdFor(xref.productId, nodes),
      'implementedby'
    )
  }

  const protoNodeId = (id: string) => {
    const nodeId = `proto-${slug(id)}`
    return nodes.has(nodeId) ? nodeId : null
  }
  const landscapeStdById = new Map(landscape.standards.map((s) => [s.standardId, s]))

  // use cases -> standards / certbody / industries / protocols, use cases -> crypto mechanisms (weak)
  for (const uc of landscape.useCases) {
    const ucId = `uc-${slug(uc.industry)}-${slug(uc.useCaseId)}`
    add(ucId, libraryNodeIdFor(uc.sourceLibraryRef, nodes), 'cites')
    add(ucId, certbodyNodeIdFor(uc.trustedSourceId, nodes), 'references')
    for (const sectorId of industryNodeIdsFor(uc.industry, nodes)) add(sectorId, ucId, 'related')
    // pqc_mechanisms / classical_mechanisms name families ("ML-KEM", "RSA-kex"); the use case
    // uses that family, not one stated parameter set.
    for (const family of [...uc.pqcMechanisms, ...uc.classicalMechanisms]) {
      addMechanisms(ucId, family, 'uses')
    }
    // protocolsCurrent and protocolsTarget are exact PROTOCOL_MATRIX row ids.
    for (const protoRawId of new Set([...uc.protocolsCurrent, ...uc.protocolsTarget])) {
      add(ucId, protoNodeId(protoRawId), 'uses')
    }
    // mechanism_refs and hsm_certification_refs hold Library (or compliance) ids;
    // related_standards holds standard_ids in industry_standards_*.csv (resolved via landscapeStdById).
    for (const ref of [...uc.mechanismRefs, ...uc.hsmCertificationRefs]) {
      add(ucId, libraryNodeIdFor(ref, nodes) ?? complianceNodeIdFor(ref, nodes), 'cites')
    }
    for (const stdRef of uc.relatedStandards) {
      const stdRow = landscapeStdById.get(stdRef)
      if (stdRow) {
        add(ucId, libraryNodeIdFor(stdRow.libraryRef, nodes), 'cites')
        add(ucId, certbodyNodeIdFor(stdRow.trustedSourceId, nodes), 'references')
      } else {
        add(ucId, libraryNodeIdFor(stdRef, nodes) ?? complianceNodeIdFor(stdRef, nodes), 'cites')
      }
    }
    for (const productId of uc.migrateProductRefs) {
      add(ucId, productNodeIdFor(productId, nodes), 'references')
    }
  }

  // industry_standards rows bridge use cases <-> standards/certbody beyond sourceLibraryRef,
  // plus industry <-> standard and standard -> mechanism family references.
  for (const std of landscape.standards) {
    const stdId = libraryNodeIdFor(std.libraryRef, nodes)
    const cbId = certbodyNodeIdFor(std.trustedSourceId, nodes)
    for (const sectorId of industryNodeIdsFor(std.industry, nodes)) {
      add(sectorId, stdId, 'related')
    }
    if (stdId) {
      for (const family of std.mechanismsReferenced) {
        addMechanisms(stdId, family, 'references')
      }
    }
    for (const ucRawId of std.useCaseIds) {
      const ucId = `uc-${slug(std.industry)}-${slug(ucRawId)}`
      if (!nodes.has(ucId)) continue
      add(ucId, stdId, 'cites')
      add(ucId, cbId, 'references')
    }
  }

  // certbody -> {standards, compliance, crypto mechanisms, products}, via the broad trusted_source_xref join
  for (const doc of libraryData) {
    const stdId = `std-${slug(doc.referenceId)}`
    for (const xref of getSourcesForRecord('library', doc.referenceId)) {
      add(certbodyNodeIdFor(xref.sourceId, nodes), stdId, 'publishes')
    }
  }
  for (const fw of complianceFrameworks) {
    const compId = `comp-${slug(fw.id)}`
    for (const xref of getSourcesForRecord('compliance', fw.id)) {
      add(certbodyNodeIdFor(xref.sourceId, nodes), compId, 'governs')
    }
  }
  for (const algo of algorithms) {
    const mechId = mechanismNodeIdFor(algo.name, nodes)
    for (const xref of getSourcesForRecord('algorithm', algo.name)) {
      add(certbodyNodeIdFor(xref.sourceId, nodes), mechId, 'publishes')
    }
  }
  for (const sw of softwareData) {
    const prodId = productNodeIdFor(sw.productId, nodes)
    for (const xref of getSourcesForRecord('migrate', sw.productId)) {
      add(certbodyNodeIdFor(xref.sourceId, nodes), prodId, 'references')
    }
  }

  // protocols -> standards / products / protocols / crypto mechanisms (weak)
  // The release and draft documents, plus the RFCs/drafts cited in each of the four PQC
  // readiness cells (pure/hybrid KEM, pure/hybrid signature).
  const protocolDocIds = (row: ProtocolMatrixRow) => [
    ...[...row.latestRelease, ...row.latestDraft].map((d) => d.id),
    ...Object.values(row.dimensions).flatMap((cell) => (cell.refs ?? []).map((r) => r.id)),
  ]
  const pqcFamilies = CRYPTO_MECHANISMS.filter((m) => !m.classical).map((m) => m.family)
  for (const row of PROTOCOL_MATRIX) {
    const protoId = `proto-${slug(row.id)}`
    for (const docId of protocolDocIds(row))
      add(protoId, libraryNodeIdFor(docId, nodes), 'specifies')
    for (const lib of [...row.ossLibraries, ...row.commercialLibraries]) {
      add(protoId, productNodeIdFor(lib.productId, nodes), 'implementedby')
    }
    if (row.inheritsFromProtocolId) add(protoId, protoNodeId(row.inheritsFromProtocolId), 'related')
    // "supersedes" reads from the newer protocol to the one it replaces.
    if (row.supersededByProtocolId)
      add(protoNodeId(row.supersededByProtocolId), protoId, 'supersedes')
    for (const supersededId of row.supersedes ?? [])
      add(protoId, protoNodeId(supersededId), 'supersedes')

    // Weakest link in this graph: the protocol's own text names the algorithm. A parameter
    // set must appear as a whole token ("ML-KEM-768", not inside "X25519MLKEM768"); a family
    // name ("ML-KEM") links every parameter set of that family.
    const haystack = norm(`${row.description} ${row.recommendedReason ?? ''}`)
    for (const algo of algorithms) {
      if (mentionsName(haystack, algo.name))
        add(protoId, mechanismNodeIdFor(algo.name, nodes), 'related', 'name-match')
    }
    for (const family of pqcFamilies) {
      if (!mentionsName(haystack, family)) continue
      const { ids } = mechanismNodeIdsForToken(family, nodes, mechanismNodes)
      for (const id of ids) add(protoId, id, 'related', 'family-match')
    }
  }

  // standards <-> compliance/standards, via typed NIST IR 8477 concept-xwalk relationships (§9c gap
  // closure — highest-quality edges available: real reviewed relationships, not inferred). Reverse-
  // resolves each library/compliance node to its concept id (conceptIdForRow only covers
  // 'compliance'|'library'|'timeline' — no 'timeline' node category exists here to also resolve).
  const conceptIdToNodeId = new Map<string, string>()
  for (const doc of libraryData) {
    const cid = conceptIdForRow('library', doc.referenceId)
    if (cid) conceptIdToNodeId.set(cid, `std-${slug(doc.referenceId)}`)
  }
  for (const fw of complianceFrameworks) {
    const cid = conceptIdForRow('compliance', fw.id)
    if (cid) conceptIdToNodeId.set(cid, `comp-${slug(fw.id)}`)
  }
  // Replacement links go first: a pair is joined once per direction here, and "replaces" is the
  // more specific fact than an "intersects" row for the same pair in the same direction.
  const xwalkRows = [
    ...conceptXwalkData.filter((x) => x.relationshipType === 'supersedes'),
    ...conceptXwalkData.filter((x) => x.relationshipType !== 'supersedes'),
  ]
  for (const xwalk of xwalkRows) {
    if (xwalk.relationshipType === 'not_related') continue
    // Who published a document is shown on the document's own page; as a link here
    // every publisher would become a hub joined to hundreds of documents.
    if (xwalk.relationshipType === 'published_by') continue
    const fromId = conceptIdToNodeId.get(xwalk.fromConceptId)
    const toId = conceptIdToNodeId.get(xwalk.toConceptId)
    if (fromId && toId) add(fromId, toId, xwalk.relationshipType)
  }

  // crypto mechanisms -> crypto mechanisms, via algorithm transitions (classical algorithm being
  // replaced by its PQC successor) — reuses the design's own 'migrating-to' rel vocabulary (§4).
  // classical/pqc values often carry a trailing annotation (e.g. "ML-KEM-768 (NIST Level 3)")
  // that must be stripped before matching the clean mechanism name "ML-KEM-768".
  const stripAnnotation = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '').trim()
  for (const transition of algorithmTransitions) {
    add(
      mechanismNodeIdFor(stripAnnotation(transition.classical), nodes),
      mechanismNodeIdFor(stripAnnotation(transition.pqc), nodes),
      'migrating-to'
    )
  }

  // industries -> certbody, via industry market size's cited trusted source
  for (const marketSize of landscape.marketSizes) {
    const cbId = certbodyNodeIdFor(marketSize.trustedSourceId, nodes)
    for (const sectorId of industryNodeIdsFor(marketSize.industry, nodes))
      add(sectorId, cbId, 'related')
  }

  // glossary -> * : weak term-matching against every other node's label (best-effort, lowest confidence)
  const labelIndex = new Map<string, string[]>()
  for (const node of nodes.values()) {
    if (node.type === 'glossary') continue
    const key = norm(node.label)
    if (key.length < 3) continue
    labelIndex.set(key, [...(labelIndex.get(key) ?? []), node.id])
  }
  for (const term of glossaryTerms) {
    const glId = `gl-${slug(term.term)}`
    const key = norm(term.term)
    for (const targetId of labelIndex.get(key) ?? []) add(glId, targetId, 'related', 'name-match')
  }

  // patents -> mechanism, via the SAME legacy⇄FIPS alias table
  // PatentDetail.tsx already uses to deep-link ("Kyber" patent <-> ML-KEM-*
  // mechanism nodes) — patents cite pre-standardization names, mechanism
  // nodes are exact FIPS parameter sets, so this matches by family-name
  // PREFIX (a "Kyber" patent relates to every ML-KEM-* node, since patents
  // don't specify a parameter set), never an invented exact mapping.
  const mechanismNodeIdsForPatentAlgo = (name: string): string[] => {
    const candidates = [name, ...expandAlgorithmAliases([name])].map((c) => c.toUpperCase())
    return mechanismNodes
      .filter((mech) => candidates.some((c) => mech.label.toUpperCase().startsWith(c)))
      .map((mech) => mech.id)
  }
  // "PCI-DSS" (patent corpus) vs "PCI DSS" (compliance framework label) —
  // strip hyphens/spaces so the same regulation matches regardless of
  // which punctuation convention either source happened to use.
  const normCompliance = (s: string) => norm(s).replace(/[-\s]+/g, '')
  const complianceIdByNormLabel = new Map(
    complianceFrameworks.map((fw) => [normCompliance(fw.label), `comp-${slug(fw.id)}`])
  )
  for (const patent of patentsData) {
    const patId = `pat-${slug(patent.patentNumber)}`
    for (const algoName of [...patent.pqcAlgorithms, ...patent.classicalAlgorithms]) {
      for (const mechId of mechanismNodeIdsForPatentAlgo(algoName))
        add(patId, mechId, 'related', 'family-match')
    }
    for (const ref of patent.standardsReferenced) add(patId, libraryNodeIdFor(ref, nodes), 'cites')
    for (const target of patent.complianceTargets) {
      add(patId, complianceIdByNormLabel.get(normCompliance(target)) ?? null, 'related')
    }
  }

  // leaders -> standard/product/patents/certbody, via each of Leader's own
  // declared proof-anchor fields (keyResourceRefs/migrateCatalogRefs/
  // patentRefs, added 2026-07-30 for exactly this kind of cross-check) plus
  // the dormant-but-populated 'leaders' trusted_source_xref join (349 real
  // rows as of 2026-08-31, unused by any page until now) — none fuzzy-matched.
  for (const leader of leadersData) {
    const ldrId = `ldr-${slug(leader.name)}`
    for (const ref of leader.keyResourceRefs ?? [])
      add(ldrId, libraryNodeIdFor(ref, nodes), 'cites')
    for (const productId of leader.migrateCatalogRefs ?? [])
      add(ldrId, productNodeIdFor(productId, nodes), 'related')
    for (const patentRef of leader.patentRefs ?? []) {
      const patentNumber = /^US/i.test(patentRef) ? patentRef : `US${patentRef}`
      const patId = `pat-${slug(patentNumber)}`
      add(ldrId, nodes.has(patId) ? patId : null, 'related')
    }
    // A merged duplicate's source links were filed under its own name.
    const names = [leader.name, ...(formerLeaderNames.get(leader.leaderId) ?? [])]
    for (const name of names) {
      for (const xref of getSourcesForRecord('leaders', name)) {
        add(certbodyNodeIdFor(xref.sourceId, nodes), ldrId, 'references')
      }
    }
  }

  // vendor -> certbody, via the registry's own trusted_source_id (evidence
  // backing the vendor's PQC status) — same shape as compliance/usecase's
  // certbody edges above, and 100%-populated across the active registry.
  for (const v of vendors) {
    add(
      vendorNodeIdFor(v.vendorId, nodes),
      certbodyNodeIdFor(v.trustedSourceId, nodes),
      'references'
    )
  }

  // vendor -> product, via the product catalog's own vendor_id (a clean FK,
  // audited for collisions/dangling refs by the vendor-ref check).
  // algoProductXrefs-origin product nodes carry no vendor_id of their own —
  // same reason the certbody->product edge above only iterates softwareData.
  for (const sw of softwareData) {
    add(vendorNodeIdFor(sw.vendorId, nodes), productNodeIdFor(sw.productId, nodes), 'sells')
  }

  return edges
}

function computeDegrees(nodes: Map<string, ForceClusterNode>, edges: ForceClusterEdge[]): void {
  for (const node of nodes.values()) node.degree = 0
  for (const edge of edges) {
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    if (from) from.degree += 1
    if (to) to.degree += 1
  }
}

/**
 * Builds the /navigate graph fresh from live hub data. Large categories
 * (certbody/standard/product) are capped to nodes with >=1 derived edge —
 * plan §2.8 — applied after the full edge set is known, so capping never
 * strands an edge pointing at a dropped node.
 */
/**
 * A registry value shown to readers as a sub-category label: underscores read
 * as spaces and the first letter is a capital, so `certification_body` and
 * `Standards Body` sit side by side as "Certification body" and "Standards Body".
 * Values that already read well (`IoT`, `PKI`, `Cross-sector`) are unchanged.
 */
export function humanizeSub(sub: string): string {
  // A registry row still waiting for classification carries the workflow marker
  // "PENDING — needs human classification"; readers see "Unclassified".
  if (/^pending\b/i.test(sub.trim())) return 'Unclassified'
  const spaced = sub.replace(/_/g, ' ').trim()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

export async function buildForceClusterGraph(): Promise<ForceClusterGraph> {
  const [algorithms, glossaryTerms, { libraryData }] = await Promise.all([
    loadPQCAlgorithmsData(),
    loadGlossary(),
    import('./libraryData'),
  ])
  const landscape = loadIndustryLandscape()

  const nodes = buildNodes(algorithms, landscape, glossaryTerms, libraryData)
  const edges = buildEdges(nodes, algorithms, landscape, glossaryTerms, libraryData)
  computeDegrees(nodes, edges)

  const survivingIds = new Set(
    Array.from(nodes.values())
      .filter((n) => !CAPPED_TYPES.has(n.type) || n.degree > 0)
      .map((n) => n.id)
  )
  const finalNodes = Array.from(nodes.values())
    .filter((n) => survivingIds.has(n.id))
    .map((n) => ({ ...n, sub: humanizeSub(n.sub) }))
  const finalEdges = edges.filter((e) => survivingIds.has(e.from) && survivingIds.has(e.to))

  return { nodes: finalNodes, edges: finalEdges }
}
