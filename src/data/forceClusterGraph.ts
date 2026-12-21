// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Live derivation of the /navigate force-cluster graph from `public/data/knowledge-core.json`
 * via `KnowledgeReader` (+ lazy-loaded `patents` shard on demand).
 *
 * Maps the knowledge model's linked entity kinds into 18 curated visual categories, rolls up
 * structural child records (`module section`, `workshop step`, `exercise`, `playground lesson`)
 * to their parent node, and preserves canonical relation headings, provenance bases, record
 * lifecycle metadata, and replacement passages.
 */
import {
  ensureKnowledgeShard,
  KnowledgeReader,
  loadKnowledgeReader,
} from '@/services/knowledge/knowledgeReader'
import type {
  KnowledgeCore,
  KnowledgeCoreShard,
  KnowledgeRecord,
} from '@/services/knowledge/knowledgeTypes'

export type ForceClusterNodeType =
  | 'certbody'
  | 'standard'
  | 'compliance'
  | 'governance'
  | 'mechanism'
  | 'protocol'
  | 'threat'
  | 'industry'
  | 'usecase'
  | 'product'
  | 'vendor'
  | 'certification'
  | 'timeline'
  | 'module'
  | 'tool'
  | 'glossary'
  | 'leader'
  | 'patent'

export interface ForceClusterSuccessor {
  toId: string
  toLabel: string
  kind: string
  passage: string
  sourceUrl?: string
}

export interface ForceClusterNodeDimensions {
  role?: string[]
  geo?: string[]
  ind?: string[]
  prof?: string
}

export interface ForceClusterNode {
  id: string
  label: string
  type: ForceClusterNodeType
  sub: string
  description: string
  degree: number
  /** Deep link to the real hub page for this entity — internal ("/library?...") or external. */
  href?: string
  /** Record lifecycle status from knowledge-core (e.g. "active", "deprecated", "planned"). */
  status?: string
  /** False when retired, deprecated, or planned; absent/true means active. */
  active?: boolean
  /** ISO date when the record was last verified. */
  verified?: string
  /** True for a paid external standard (linked, never quoted). */
  paid?: boolean
  /** Checked replacement passage from `core.successors` when this record has a `replaced_by` link. */
  successor?: ForceClusterSuccessor
  /** Knowledge-model 5D dimensions (`record.d`: role, geo, industry, proficiency). */
  dimensions?: ForceClusterNodeDimensions
  /** Additional destinations (kept optional for backward compatibility with callers/tests). */
  extraLinks?: { label: string; href: string }[]
}

/**
 * Provenance basis of an edge when it is not a plain `declared` citation.
 * - `name-match`: matched by record name rather than an explicit reference field.
 * - `family-match`: matched at algorithm-family level rather than a specific parameter set.
 * - `title`: matched by document title.
 * - `reviewed`: human/editorial-reviewed crosswalk relationship (e.g. NIST IR 8477).
 */
export type ForceClusterEdgeBasis = 'name-match' | 'family-match' | 'title' | 'reviewed'

export interface ForceClusterEdge {
  from: string
  to: string
  rel: string
  basis?: ForceClusterEdgeBasis
  source?: string
}

export interface ForceClusterGraph {
  nodes: ForceClusterNode[]
  edges: ForceClusterEdge[]
  /** Backing KnowledgeReader for alias search, legacy navigate-node URL resolution, and shard merging. */
  reader?: KnowledgeReader
  /** Whether the on-demand `patents` shard has been merged into this graph. */
  patentsLoaded?: boolean
}

/**
 * How a connection group is headed in the detail panel, in plain words, from the point of view
 * of the node that is open. `outgoing` = the open node is the edge's `from`. A relation that
 * reads the same both ways (`related`, `intersects_with`, `equivalent`, `part_of_series`) has
 * one heading for both directions.
 */
const REL_HEADING: Record<string, { outgoing: string; incoming: string }> = {
  // Canonical knowledge-core relations
  taught_in: { outgoing: 'Taught in', incoming: 'Teaches' },
  sourced_from: { outgoing: 'Sourced from', incoming: 'Provides information on' },
  published_by: { outgoing: 'Published by', incoming: 'Publishes' },
  depends_on: { outgoing: 'Depends on', incoming: 'Depended on by' },
  part_of: { outgoing: 'Part of', incoming: 'Contains' },
  made_by: { outgoing: 'Made by', incoming: 'Makes' },
  intersects_with: { outgoing: 'Intersects with', incoming: 'Intersects with' },
  explained_in: { outgoing: 'Covered in', incoming: 'Covers' },
  cites: { outgoing: 'Cites', incoming: 'Cited by' },
  documented_in: { outgoing: 'Documented in', incoming: 'Documents' },
  specified_by: { outgoing: 'Specified by', incoming: 'Specifies' },
  contributes_to: { outgoing: 'Contributes to', incoming: 'Contributors' },
  certifies: { outgoing: 'Certifies', incoming: 'Certified by' },
  in_industry: { outgoing: 'Used in industry', incoming: 'Industry uses' },
  on_path_of: { outgoing: 'On learning path', incoming: 'Path includes' },
  issued_to: { outgoing: 'Issued to', incoming: 'Holds certification' },
  prepares_for: { outgoing: 'Prepares for', incoming: 'Prepared by' },
  suited_to: { outgoing: 'Suited to', incoming: 'Well served by' },
  practised_with: { outgoing: 'Practised with', incoming: 'Lets you practise' },
  replaced_by: { outgoing: 'Replaced by', incoming: 'Replaces' },
  applies_to: { outgoing: 'Applies to', incoming: 'Covered by' },
  in_nice_area: { outgoing: 'In NICE area', incoming: 'Covers' },
  implementation_attack_on: {
    outgoing: 'Covers weaknesses in',
    incoming: 'Implementation attacks',
  },
  governed_by: { outgoing: 'Governed by', incoming: 'Governs' },
  essential_for: { outgoing: 'Essential for', incoming: 'Essential modules' },
  addressed_by: { outgoing: 'Addressed by', incoming: 'Addresses' },
  works_on: { outgoing: 'Works on', incoming: 'Worked on by' },
  in_sector: { outgoing: 'In sector', incoming: 'Sector includes' },
  example_product: { outgoing: 'Served by product', incoming: 'Serves' },
  subset_of: { outgoing: 'Subset of', incoming: 'Superset of' },
  described_by: { outgoing: 'Described by', incoming: 'Describes' },
  equivalent: { outgoing: 'Equivalent to', incoming: 'Equivalent to' },
  implements: { outgoing: 'Defines parameter set', incoming: 'Defined in' },
  scheme_under: { outgoing: 'National scheme under', incoming: 'Umbrella of' },
  superset_of: { outgoing: 'Superset of', incoming: 'Subset of' },
  open_to: { outgoing: 'Open to', incoming: 'Can attend' },
  part_of_series: { outgoing: 'Part of series with', incoming: 'Part of series with' },
  inventor_of: { outgoing: 'Inventor of', incoming: 'Invented by' },
  moves_to: { outgoing: 'Migrates to', incoming: 'Migrated from' },
  assigned_to: { outgoing: 'Assigned to', incoming: 'Assignee of' },
  // Legacy relation keys (preserved for backward compatibility with existing tests/fixtures)
  enforces: { outgoing: 'Enforced by', incoming: 'Enforces' },
  governs: { outgoing: 'Governs', incoming: 'Governed by' },
  publishes: { outgoing: 'Publishes', incoming: 'Published by' },
  references: { outgoing: 'References', incoming: 'Referenced by' },
  specifies: { outgoing: 'Specified in', incoming: 'Specifies' },
  implementedby: { outgoing: 'Implemented by', incoming: 'Implements' },
  sells: { outgoing: 'Sells', incoming: 'Sold by' },
  'migrating-to': { outgoing: 'Migrates to', incoming: 'Migrated from' },
  related: { outgoing: 'Related to', incoming: 'Related to' },
  supersedes: { outgoing: 'Replaces', incoming: 'Replaced by' },
  uses: { outgoing: 'Uses', incoming: 'Used in' },
}

/** The detail-panel heading for a group of connections; an unknown relation is shown as plain words. */
export function relHeading(rel: string, direction: 'outgoing' | 'incoming'): string {
  const known = Object.hasOwn(REL_HEADING, rel) ? REL_HEADING[rel] : undefined // eslint-disable-line security/detect-object-injection -- checked with Object.hasOwn
  if (known) return known[direction]
  const words = rel.replace(/[_-]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** Relations that read the same from either end: their two directions share one group. */
export function isSymmetricRel(rel: string): boolean {
  const known = Object.hasOwn(REL_HEADING, rel) ? REL_HEADING[rel] : undefined // eslint-disable-line security/detect-object-injection -- checked with Object.hasOwn
  return !!known && known.outgoing === known.incoming
}

/**
 * Maps `knowledge-core.json` record `kind` values to our 18 curated `/navigate` categories.
 * Structural child kinds (`module section`, `workshop step`, `exercise`, `playground lesson`)
 * are intentionally omitted here so their links roll up to their parent node.
 * Zero-link kinds (`known-answer test`, `assessment`, `country`, `quiz category`, etc.) are omitted.
 */
const KIND_TO_NODE_TYPE: Record<string, ForceClusterNodeType> = {
  'trusted source': 'certbody',
  'library document': 'standard',
  standard_row: 'standard',
  'compliance rule': 'compliance',
  pqc_maturity_governance_requirements: 'governance',
  algorithm: 'mechanism',
  'algorithm family': 'mechanism',
  protocol: 'protocol',
  threat: 'threat',
  pqc_implementation_attacks: 'threat',
  industry: 'industry',
  sector: 'industry',
  'industry use case': 'usecase',
  product: 'product',
  vendor: 'vendor',
  certification: 'certification',
  'timeline event': 'timeline',
  module: 'module',
  'business tool': 'tool',
  'playground tool': 'tool',
  'sandbox scenario': 'tool',
  'glossary term': 'glossary',
  leader: 'leader',
  patent: 'patent',
}

/** Large categories where 0-edge orphans are pruned to keep the graph focused on connected records. */
const CAPPED_TYPES: ReadonlySet<ForceClusterNodeType> = new Set([
  'certbody',
  'standard',
  'product',
  'patent',
  'leader',
  'vendor',
  'certification',
  'timeline',
  'governance',
  'threat',
])

const TRACK_LABELS: Record<string, string> = {
  foundations: 'Foundations',
  strategy: 'Strategy & Governance',
  protocols: 'Protocols & PKI',
  hardware: 'Hardware & Embedded',
  applications: 'Applications & Cloud',
  operations: 'Operations & Compliance',
  quantum: 'Quantum & Research',
  industries: 'Industries',
}

/** Strip HTML highlight markup if any arrives from patent/search records. */
function plainText(value: string): string {
  return value.replace(/<[^>]*>/g, '').trim()
}

/**
 * A registry value shown to readers as a sub-category label: underscores read
 * as spaces and the first letter is a capital, so `certification_body` and
 * `Standards Body` sit side by side as "Certification body" and "Standards Body".
 * Values that already read well (`IoT`, `PKI`, `Cross-sector`) are unchanged.
 */
export function humanizeSub(sub: string): string {
  if (/^pending\b/i.test(sub.trim())) return 'Unclassified'
  const spaced = sub.replace(/[_-]+/g, ' ').trim()
  if (!spaced) return 'General'
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

function fieldText(record: KnowledgeRecord, key: string): string | undefined {
  const fields = record.fields
  if (!fields || !Object.hasOwn(fields, key)) return undefined
  // eslint-disable-next-line security/detect-object-injection -- key checked with Object.hasOwn
  const val = fields[key]
  if (Array.isArray(val)) return val[0]?.trim() || undefined
  return typeof val === 'string' && val.trim() ? val.trim() : undefined
}

function extractDimensions(record: KnowledgeRecord): ForceClusterNodeDimensions | undefined {
  const d = record.d
  if (!d) return undefined
  const asList = (v: string | string[] | undefined): string[] | undefined => {
    if (!v) return undefined
    const arr = (Array.isArray(v) ? v : [v]).map((s) => s.trim()).filter(Boolean)
    return arr.length > 0 ? arr : undefined
  }
  const role = asList(d.role)
  const geo = asList(d.geo)
  const ind = asList(d.ind)
  const prof =
    typeof d.prof === 'string' && d.prof.trim()
      ? d.prof.trim()
      : Array.isArray(d.prof) && d.prof[0]?.trim()
        ? d.prof[0].trim()
        : undefined
  if (!role && !geo && !ind && !prof) return undefined
  return { role, geo, ind, prof }
}

function deriveSub(record: KnowledgeRecord, type: ForceClusterNodeType): string {
  switch (type) {
    case 'standard':
      if (record.kind === 'standard_row') return 'Industry standard'
      return humanizeSub(record.type)
    case 'compliance':
      return record.type === 'framework' ? 'Compliance framework' : 'Guidance'
    case 'governance':
      return 'Maturity requirement'
    case 'mechanism':
      return record.kind === 'algorithm family' ? 'Algorithm family' : 'Parameter set'
    case 'threat':
      return record.kind === 'pqc_implementation_attacks'
        ? 'Implementation attack'
        : 'Quantum threat'
    case 'industry':
      return record.kind === 'sector' ? 'NAICS sector' : 'Industry'
    case 'tool':
      return humanizeSub(record.kind)
    case 'module': {
      const rawTrack = record.facets?.track?.replace(/^TRK:/, '') ?? ''
      if (rawTrack && Object.hasOwn(TRACK_LABELS, rawTrack)) {
        // eslint-disable-next-line security/detect-object-injection -- rawTrack checked with Object.hasOwn
        return TRACK_LABELS[rawTrack]
      }
      return rawTrack ? humanizeSub(rawTrack) : 'Learn module'
    }
    case 'certification': {
      const prefix = record.label.split(/[:#]/)[0]?.trim()
      if (prefix && prefix.length <= 24) return prefix
      return 'Certification'
    }
    case 'timeline':
      return record.active === false ? 'Historical' : 'Active'
    case 'patent':
      return 'Patent'
    case 'protocol':
      return record.active === false ? 'Historical' : 'Protocol'
    case 'certbody': {
      const st = fieldText(record, 'source_type')
      return st ? humanizeSub(st) : 'Trusted source'
    }
    case 'product': {
      const cat = fieldText(record, 'category_name')
      return cat ? humanizeSub(cat) : 'Product'
    }
    case 'vendor': {
      const vt = fieldText(record, 'vendor_type')
      return vt ? humanizeSub(vt) : 'Vendor'
    }
    case 'usecase': {
      const ind = fieldText(record, 'industry')
      return ind ? humanizeSub(ind) : 'Use case'
    }
    case 'glossary': {
      const cat = fieldText(record, 'category')
      return cat ? humanizeSub(cat) : 'Glossary term'
    }
    case 'leader': {
      const role = fieldText(record, 'Role')
      return role ? humanizeSub(role) : 'Community'
    }
  }
}

function normalizeBasis(basis: string | undefined): ForceClusterEdgeBasis | undefined {
  if (
    basis === 'name-match' ||
    basis === 'family-match' ||
    basis === 'title' ||
    basis === 'reviewed'
  )
    return basis
  return undefined
}

/**
 * Walks `record.parent` upward until it finds a record mapped to one of our 18 graph categories.
 * Allows structural children (`module section`, `workshop step`, `exercise`, `playground lesson`)
 * to contribute their canonical links to their enclosing `module` or `tool` node.
 */
function resolveGraphEndpoint(
  tag: string,
  reader: KnowledgeReader,
  mappedIds: ReadonlySet<string>
): string | null {
  if (mappedIds.has(tag)) return tag
  let cur = reader.get(tag)
  let hops = 0
  while (cur?.parent && hops < 5) {
    if (mappedIds.has(cur.parent)) return cur.parent
    cur = reader.get(cur.parent)
    hops += 1
  }
  return null
}

/** Pure synchronous builder that projects a loaded `KnowledgeReader` into a `ForceClusterGraph`. */
export function buildGraphFromReader(reader: KnowledgeReader): ForceClusterGraph {
  const nodes = new Map<string, ForceClusterNode>()
  const successorsByFrom = new Map<string, ForceClusterSuccessor>()

  // Pre-index checked replacement passages from `core.successors`.
  for (const [key, info] of Object.entries(reader.core.successors ?? {})) {
    const parts = key.split('|')
    if (parts.length !== 3 || parts[1] !== 'replaced_by') continue
    const [fromId, , toId] = parts
    if (!fromId || !toId || successorsByFrom.has(fromId)) continue
    const target = reader.get(toId)
    successorsByFrom.set(fromId, {
      toId,
      toLabel: target ? plainText(target.label) : toId,
      kind: info.kind,
      passage: info.passage,
      sourceUrl: info.source_url,
    })
  }

  for (const record of reader.core.records) {
    const type = Object.hasOwn(KIND_TO_NODE_TYPE, record.kind)
      ? KIND_TO_NODE_TYPE[record.kind]
      : undefined
    if (!type || nodes.has(record.id)) continue
    nodes.set(record.id, {
      id: record.id,
      label: plainText(record.label) || record.id,
      type,
      sub: deriveSub(record, type),
      description: plainText(record.extract || record.label),
      degree: 0,
      href: record.link || undefined,
      status: record.status,
      active: record.active,
      verified: record.verified,
      paid: record.paid,
      successor: successorsByFrom.get(record.id),
      dimensions: extractDimensions(record),
    })
  }

  const mappedIds = new Set(nodes.keys())
  const edges: ForceClusterEdge[] = []
  // Deduplicate rolled-up links per unordered pair + relation so child sections
  // teaching the same standard don't create duplicate parallel edges to the module.
  const seenEdge = new Map<string, ForceClusterEdge>()

  const basisRank = (b?: ForceClusterEdgeBasis): number => {
    if (!b) return 4 // declared
    if (b === 'reviewed') return 3
    if (b === 'title') return 2
    if (b === 'family-match') return 1
    return 0 // name-match
  }

  for (const [rawFrom, rel, rawTo, rawBasis, source] of reader.core.links) {
    const from = resolveGraphEndpoint(rawFrom, reader, mappedIds)
    const to = resolveGraphEndpoint(rawTo, reader, mappedIds)
    if (!from || !to || from === to) continue

    const basis = normalizeBasis(rawBasis)
    const key = isSymmetricRel(rel)
      ? from < to
        ? `${from}|${to}|${rel}`
        : `${to}|${from}|${rel}`
      : `${from}|${to}|${rel}`

    const existing = seenEdge.get(key)
    if (!existing) {
      const edge: ForceClusterEdge = { from, to, rel }
      if (basis) edge.basis = basis
      if (source) edge.source = source
      seenEdge.set(key, edge)
      edges.push(edge)
    } else if (basisRank(basis) > basisRank(existing.basis)) {
      if (basis) existing.basis = basis
      else delete existing.basis
      if (source) existing.source = source
    }
  }

  for (const edge of edges) {
    const from = nodes.get(edge.from)
    const to = nodes.get(edge.to)
    if (from) from.degree += 1
    if (to) to.degree += 1
  }

  const survivingIds = new Set(
    Array.from(nodes.values())
      .filter((n) => !CAPPED_TYPES.has(n.type) || n.degree > 0)
      .map((n) => n.id)
  )

  const finalNodes = Array.from(nodes.values()).filter((n) => survivingIds.has(n.id))
  const finalEdges = edges.filter((e) => survivingIds.has(e.from) && survivingIds.has(e.to))

  return {
    nodes: finalNodes,
    edges: finalEdges,
    reader,
    patentsLoaded: reader.loadedShards.has('patents'),
  }
}

/**
 * Resolves a node identifier from URL params or deep links: supports canonical knowledge tags
 * (`LIB:FIPS-203`, `ALG:ML-KEM-768`), legacy `/navigate` IDs (`std-fips-203`, `mech-ml-kem-768`)
 * via `knowledge-core.json`'s `navigate-node` aliases, and rolled-up child tags.
 */
export function resolveGraphNodeId(graph: ForceClusterGraph, rawId: string): string | null {
  if (!rawId) return null
  const nodeIds = new Set(graph.nodes.map((n) => n.id))
  if (nodeIds.has(rawId)) return rawId
  if (!graph.reader) return null
  const directEndpoint = resolveGraphEndpoint(rawId, graph.reader, nodeIds)
  if (directEndpoint) return directEndpoint
  const lookup = graph.reader.lookup(rawId)
  if (lookup.found) {
    return resolveGraphEndpoint(lookup.record.id, graph.reader, nodeIds)
  }
  // Bridge bare algorithm family aliases (e.g. `ALG:ML-KEM`, `ALG:ML-DSA`, `ALG:SLH-DSA`)
  // to their canonical representative parameter-set node when the family itself has no node.
  const algFamilyMatch = rawId.match(/^ALG:([A-Za-z0-9-]+)$/i)
  if (algFamilyMatch) {
    const fam = algFamilyMatch[1].toLowerCase()
    const PREFERRED: Record<string, string> = {
      'ml-kem': 'ml-kem-768',
      'ml-dsa': 'ml-dsa-65',
      'slh-dsa': 'slh-dsa-sha2-128s',
      'fn-dsa': 'fn-dsa-512',
    }
    const targetPrefix = PREFERRED[fam] ?? fam
    const match =
      graph.nodes.find((n) => n.type === 'mechanism' && n.label.toLowerCase() === targetPrefix) ??
      graph.nodes.find((n) => n.type === 'mechanism' && n.label.toLowerCase().startsWith(fam))
    if (match) return match.id
  }
  // Fallback for legacy `/navigate` prefix IDs (e.g. `mech-ml-kem-768`) not listed in `navigate-node` aliases.
  const legacyPrefixMatch = rawId.match(
    /^(std|mech|comp|cb|proto|vnd|ldr|gl|ind|uc|pat|prod-[mx])-(.+)$/i
  )
  if (legacyPrefixMatch) {
    const [, rawPrefix, stripped] = legacyPrefixMatch
    const prefixType: Record<string, ForceClusterNodeType> = {
      std: 'standard',
      mech: 'mechanism',
      comp: 'compliance',
      cb: 'certbody',
      proto: 'protocol',
      vnd: 'vendor',
      ldr: 'leader',
      gl: 'glossary',
      ind: 'industry',
      uc: 'usecase',
      pat: 'patent',
      'prod-m': 'product',
      'prod-x': 'product',
    }
    const wantType = prefixType[rawPrefix.toLowerCase()]
    const fallback = graph.reader.lookup(stripped)
    if (fallback.found) {
      return resolveGraphEndpoint(fallback.record.id, graph.reader, nodeIds)
    }
    if (fallback.reason === 'ambiguous' && wantType) {
      const byId = new Map(graph.nodes.map((n) => [n.id, n]))
      const match = fallback.candidates.find((c) => byId.get(c.id)?.type === wantType)
      if (match) return match.id
    }
  }
  return null
}

async function loadReaderWithNodeFallback(includePatents = false): Promise<KnowledgeReader> {
  // In Vitest/Node (no dev-server serving `/data/...`), read directly from `public/data/`.
  const isVitest = typeof process !== 'undefined' && Boolean(process.env?.VITEST)
  if (isVitest) {
    const fsMod = 'node:fs'
    const pathMod = 'node:path'
    const { readFileSync } = (await import(/* @vite-ignore */ fsMod)) as typeof import('node:fs')
    const { join } = (await import(/* @vite-ignore */ pathMod)) as typeof import('node:path')
    const core = JSON.parse(
      readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
    ) as KnowledgeCore
    const reader = new KnowledgeReader(core)
    if (includePatents && core.shards?.patents) {
      const shard = JSON.parse(
        readFileSync(join(process.cwd(), 'public/data', core.shards.patents.file), 'utf8')
      ) as KnowledgeCoreShard
      reader.mergeShard('patents', shard)
    }
    return reader
  }

  const reader = await loadKnowledgeReader()
  if (includePatents) {
    await ensureKnowledgeShard('patents')
  }
  return reader
}

export interface BuildGraphOptions {
  includePatents?: boolean
  reader?: KnowledgeReader
}

/**
 * Builds the `/navigate` graph from `public/data/knowledge-core.json` via `KnowledgeReader`.
 * Patents are omitted by default (loaded lazily via `loadPatentsIntoGraph` when toggled on or searched).
 */
export async function buildForceClusterGraph(
  options?: BuildGraphOptions
): Promise<ForceClusterGraph> {
  const reader = options?.reader ?? (await loadReaderWithNodeFallback(options?.includePatents))
  return buildGraphFromReader(reader)
}

/**
 * Lazy-loads the `patents` shard (`public/data/knowledge-core-patents.json`) and returns
 * a rebuilt `ForceClusterGraph` with Patent nodes and links included.
 */
export async function loadPatentsIntoGraph(graph: ForceClusterGraph): Promise<ForceClusterGraph> {
  if (graph.patentsLoaded) return graph
  const isVitest = typeof process !== 'undefined' && Boolean(process.env?.VITEST)
  if (isVitest && graph.reader) {
    const meta = graph.reader.core.shards?.patents
    if (meta && !graph.reader.loadedShards.has('patents')) {
      const fsMod = 'node:fs'
      const pathMod = 'node:path'
      const { readFileSync } = (await import(/* @vite-ignore */ fsMod)) as typeof import('node:fs')
      const { join } = (await import(/* @vite-ignore */ pathMod)) as typeof import('node:path')
      const shard = JSON.parse(
        readFileSync(join(process.cwd(), 'public/data', meta.file), 'utf8')
      ) as KnowledgeCoreShard
      graph.reader.mergeShard('patents', shard)
    }
    return buildGraphFromReader(graph.reader)
  }
  const reader = await ensureKnowledgeShard('patents')
  return buildGraphFromReader(reader)
}
