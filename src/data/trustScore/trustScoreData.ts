// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Pre-computes trust scores for all resources at module load time.
 * Exports lookup maps for efficient score retrieval by resource ID.
 */
import type { TrustScore, ScoredResourceType, ScoringContext } from './types'
import { computeTrustScore, type ResourceFields } from './engine'
import { getTrustTier } from './weights'

// Data imports — all synchronous / eagerly loaded
import { trustedSources } from '../trustedSourcesData'
import { xrefsByResource, type TrustedSourceXref } from '../trustedSourceXrefData'
import { libraryEnrichments, type LibraryEnrichment } from '../libraryEnrichmentData'
import {
  timelineEnrichments,
  getTimelineEnrichmentKey,
  getTimelineEnrichmentKeyFor,
} from '../timelineEnrichmentData'
import { complianceFrameworks } from '../complianceData'
import { threatsData } from '../threatsData'
import { formerLeaderNames, leadersData } from '../leadersData'
import { softwareData } from '../migrateData'
import { getCertsForProduct } from '../certificationXrefData'
import { algorithmTrustByName } from '../algorithmTrustData'
import { algorithmsData } from '../algorithmsData'
import { timelineData } from '../timelineData'
import { libraryData } from '../libraryData'
import { AI_DOCUMENTS } from '../aiReferencesData'
import { QUANTUM_DOCUMENTS } from '../quantumReferencesData'
import { PRODUCT_DOCUMENTS } from '../productDocumentsData'
import { parseEnrichmentMarkdown, type EnrichmentLookup } from '../libraryEnrichmentData'
import { buildCommunitySignalsMap } from '../communitySignalsData'

// ---------------------------------------------------------------------------
// Enrichment dimension counting
// ---------------------------------------------------------------------------

/** The 18 enrichment dimensions checked for completeness. */
const ENRICHMENT_DIMENSIONS: (keyof LibraryEnrichment)[] = [
  'pqcAlgorithms',
  'quantumThreats',
  'migrationTimeline',
  'regionsAndBodies',
  'leadersContributions',
  'pqcProducts',
  'protocols',
  'infrastructureLayers',
  'standardizationBodies',
  'complianceFrameworks',
  'classicalAlgorithms',
  'keyTakeaways',
  'securityLevels',
  'hybridApproaches',
  'performanceConsiderations',
  'targetAudience',
  'implementationPrereqs',
  'relevantFeatures',
]

function countPopulatedDimensions(e: LibraryEnrichment): { populated: number; total: number } {
  let populated = 0
  for (const key of ENRICHMENT_DIMENSIONS) {
    const val = e[key]
    if (val === null || val === undefined) continue
    if (Array.isArray(val) && val.length === 0) continue
    if (typeof val === 'string' && (!val || val === 'None detected')) continue
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      // regionsAndBodies: { regions: [], bodies: [] }
      const obj = val as { regions: string[]; bodies: string[] }
      if (obj.regions.length === 0 && obj.bodies.length === 0) continue
    }
    populated++
  }
  return { populated, total: ENRICHMENT_DIMENSIONS.length }
}

function buildEnrichmentMap(
  lookup: EnrichmentLookup
): Record<string, { populatedCount: number; totalCount: number }> {
  const result: Record<string, { populatedCount: number; totalCount: number }> = {}
  for (const [id, enrichment] of Object.entries(lookup)) {
    const { populated, total } = countPopulatedDimensions(enrichment)
    result[id] = { populatedCount: populated, totalCount: total }
  }
  return result
}

// ---------------------------------------------------------------------------
// Threats enrichments (loaded inline — no dedicated module exists)
// ---------------------------------------------------------------------------

function loadThreatsEnrichments(): EnrichmentLookup {
  const modules = import.meta.glob('../doc-enrichments/threats_doc_enrichments_*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>

  const paths = Object.keys(modules)
  if (paths.length === 0) return {}

  const withDates = paths.map((p) => {
    const match = p.match(/(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.md$/)
    if (!match) return { path: p, date: 0, rev: 0 }
    const [, mm, dd, yyyy, , rev] = match
    return { path: p, date: parseInt(yyyy + mm + dd), rev: rev ? parseInt(rev) : 0 }
  })
  withDates.sort((a, b) => a.date - b.date || a.rev - b.rev)

  const merged: EnrichmentLookup = {}
  for (const { path } of withDates) {
    const raw = modules[path]
    if (!raw) continue
    Object.assign(merged, parseEnrichmentMarkdown(raw))
  }
  return merged
}

// ---------------------------------------------------------------------------
// Manifest loading (for doc grounding dimension)
// ---------------------------------------------------------------------------

interface ManifestEntry {
  refId?: string
  threatId?: string
  status: string
}

function loadManifestStatuses(): Map<string, 'downloaded' | 'skipped' | 'failed'> {
  const map = new Map<string, 'downloaded' | 'skipped' | 'failed'>()

  // Load manifests via glob
  const manifestModules = import.meta.glob(
    [
      '/public/library/manifest.json',
      '/public/timeline/manifest.json',
      '/public/threats/manifest.json',
      '/public/products/manifest.json',
    ],
    { import: 'default', eager: true }
  ) as Record<string, { entries?: ManifestEntry[] }>

  for (const manifest of Object.values(manifestModules)) {
    if (!manifest?.entries) continue
    for (const entry of manifest.entries) {
      const id = entry.refId || entry.threatId
      if (!id) continue
      const status = entry.status as 'downloaded' | 'skipped' | 'failed'
      if (status === 'downloaded' || status === 'skipped' || status === 'failed') {
        map.set(id, status)
      }
    }
  }

  return map
}

// ---------------------------------------------------------------------------
// Algorithms demonstrable in the Playground
// ---------------------------------------------------------------------------

const DEMONSTRABLE_ALGORITHMS = new Set([
  'mlkem',
  'mlkem512',
  'mlkem768',
  'mlkem1024',
  'mldsa',
  'mldsa44',
  'mldsa65',
  'mldsa87',
  'slhdsa',
  'aes',
  'aes128',
  'aes256',
  'chacha20',
  'sha256',
  'sha512',
  'sha3',
  'ed25519',
  'x25519',
  'secp256k1',
  'p256',
  'rsa',
  'ecdsa',
  'ecdh',
])

// ---------------------------------------------------------------------------
// Build ScoringContext
// ---------------------------------------------------------------------------

function buildScoringContext(): ScoringContext {
  // Trusted sources map
  const trustedSourcesMap = new Map<string, { trustTier: string; sourceType: string }>()
  for (const src of trustedSources) {
    trustedSourcesMap.set(src.sourceId, { trustTier: src.trustTier, sourceType: src.sourceType })
  }

  // Xrefs map — convert to simplified form
  const xrefsMap = new Map<string, Array<{ sourceId: string; matchMethod: string }>>()
  for (const [key, xrefs] of xrefsByResource) {
    xrefsMap.set(
      key,
      xrefs.map((x: TrustedSourceXref) => ({ sourceId: x.sourceId, matchMethod: x.matchMethod }))
    )
  }

  // A Library row names its publisher's registry id in its own trusted_source_id
  // column. The cross-reference file is regenerated separately and lags new rows
  // (on 2026-11-14 the nine rows new in that day's snapshot had none), which
  // scored them "No linked trusted source". Use the row's own id when the file
  // has nothing for it and the registry knows the source.
  // A publisher id the catalogue itself marks as a guess is not used.
  const unconfirmedSourceStatus = new Set(['inferred', 'needs_review', 'unregistered'])
  for (const item of libraryData ?? []) {
    if (!item.trustedSourceId || xrefsMap.has(item.referenceId)) continue
    if (unconfirmedSourceStatus.has((item.trustedSourceIdStatus ?? '').trim())) continue
    if (!trustedSourcesMap.has(item.trustedSourceId)) continue
    xrefsMap.set(item.referenceId, [{ sourceId: item.trustedSourceId, matchMethod: 'direct' }])
  }

  // Enrichment maps
  const threatsEnrichmentLookup = loadThreatsEnrichments()

  // Compliance cross-references
  const complianceLibraryRefs = new Map<string, string[]>()
  const complianceTimelineRefs = new Map<string, string[]>()
  for (const fw of complianceFrameworks ?? []) {
    if (fw.libraryRefs?.length > 0) complianceLibraryRefs.set(fw.id, fw.libraryRefs)
    if (fw.timelineRefs?.length > 0) complianceTimelineRefs.set(fw.id, fw.timelineRefs)
  }

  // Library dependencies
  const libraryDeps = new Map<string, string[]>()
  for (const item of libraryData ?? []) {
    if (item.dependencies) {
      const deps = item.dependencies
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
      if (deps.length > 0) libraryDeps.set(item.referenceId, deps)
    }
  }

  // Threat module refs
  const threatModuleRefs = new Map<string, string[]>()
  for (const t of threatsData ?? []) {
    if (t.relatedModules?.length > 0) threatModuleRefs.set(t.threatId, t.relatedModules)
  }

  // Manifest statuses
  const manifestStatuses = loadManifestStatuses()

  return {
    trustedSources: trustedSourcesMap,
    xrefsByResource: xrefsMap,
    libraryEnrichments: buildEnrichmentMap(libraryEnrichments),
    timelineEnrichments: buildEnrichmentMap(timelineEnrichments),
    threatsEnrichments: buildEnrichmentMap(threatsEnrichmentLookup),
    manifestStatuses,
    complianceLibraryRefs,
    complianceTimelineRefs,
    libraryDependencies: libraryDeps,
    threatModuleRefs,
    demonstrableAlgorithms: DEMONSTRABLE_ALGORITHMS,
    communitySignals: buildCommunitySignalsMap(),
  }
}

// ---------------------------------------------------------------------------
// Compute all scores
// ---------------------------------------------------------------------------

/** Display name → product_id for migrate rows (filled by computeAllScores). */
const migrateNameAliases = new Map<string, string>()

function computeAllScores(): Map<string, TrustScore> {
  const ctx = buildScoringContext()
  const scores = new Map<string, TrustScore>()

  const score = (type: ScoredResourceType, id: string, fields: ResourceFields) => {
    const key = `${type}:${id}`
    scores.set(key, computeTrustScore(type, id, fields, ctx))
  }

  // Library items
  for (const item of libraryData ?? []) {
    score('library', item.referenceId, {
      peerReviewed: item.peerReviewed,
      vettingBody: item.vettingBody,
      localFile: item.localFile,
      documentType: item.documentType,
      algorithmFamily: item.algorithmFamily,
      lastUpdateDate: item.lastUpdateDate,
      lastVerifiedDate: item.lastVerified,
    })
  }

  // Documents in the AI and Quantum references (2026-12-10). A document moved there from the
  // Library keeps its id, so citations and search chunks name it as before; it is scored from
  // its list row, under the same resource type.
  for (const doc of [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS, ...PRODUCT_DOCUMENTS]) {
    if (scores.has(`library:${doc.referenceId}`)) continue
    score('library', doc.referenceId, {
      localFile: doc.localFile,
      documentType: doc.kind,
      lastUpdateDate: doc.date,
    })
  }

  // Superseded library ids inherit their survivor's score (2026-08-09).
  //
  // `libraryData` holds ACTIVE rows only — transformLibraryRow drops anything
  // whose status is not 'active' — so every reference to a document that has
  // since been replaced (an IETF draft superseded by a later revision or by the
  // final RFC) resolved to NO score at all and fell back to the 0.95 "unknown
  // trust" multiplier. That is wrong twice over: the citation is to a real,
  // vetted document, and "unknown" ranks it BELOW a Moderate-tier source.
  //
  // It is measurable: corpus-trust-invariants (C3) pinned 174 governance-
  // maturity chunks as unscored for exactly this reason, every one of them a
  // requirement citing a document whose successor is right there in the same
  // CSV. The pin's own note names this fix — follow the single supersession
  // hop — as the remedy.
  //
  // Done here rather than in chunkToResource because this is a property of the
  // library data, not of search: every getTrustScore caller has the same gap,
  // and chunkToResource is deliberately import-light (types only) so that the
  // search path does not pull the library CSVs in.
  //
  // One hop only, and never overwriting: attachPriorRevisions already collapses
  // a whole supersession chain onto the surviving record, so `priorRevisions`
  // holds every ancestor. A prior that is itself an active row keeps its own
  // score.
  for (const item of libraryData ?? []) {
    const survivorScore = scores.get(`library:${item.referenceId}`)
    if (!survivorScore) continue
    for (const prior of item.priorRevisions ?? []) {
      const key = `library:${prior.referenceId}`
      if (!scores.has(key)) scores.set(key, survivorScore)
    }
  }

  // Timeline events — xrefs use the event title as resource ID
  for (const country of timelineData ?? []) {
    for (const body of country.bodies) {
      for (const event of body.events) {
        const title = event.title
        const compositeId = `${country.countryName}:${body.name}:${event.phase}:${title}`
        const enrichmentKey = getTimelineEnrichmentKey(country.countryName, body.name, title)

        // Score using title (matches xref resource_id). Enrichment is keyed by
        // label ("Country:Org — Title", or an earlier label of the same
        // event_id) and compliance cites the issuer as "Country:Org" (the CSV
        // country — the CNSA lane is "United States"); before 2026-11-14 both
        // were looked up by bare title and every timeline event scored 0 on
        // enrichment completeness and on compliance cross-references.
        const csvCountry =
          country.countryName === 'United States (CNSA)' ? 'United States' : country.countryName
        score('timeline', title, {
          peerReviewed: event.peerReviewed,
          vettingBody: event.vettingBody,
          lastUpdateDate: event.sourceDate,
          // Not lastVerified: that column is a bulk stamp, not a per-row check.
          enrichmentKey: getTimelineEnrichmentKeyFor(
            event.eventId,
            country.countryName,
            body.name,
            title
          ),
          crossRefAliases: [`${csvCountry}:${body.name}`],
        })

        // Map alternate keys so UI lookups work with either format
        const computed = scores.get(`timeline:${title}`)!
        scores.set(`timeline:${enrichmentKey}`, computed)
        scores.set(`timeline:${compositeId}`, computed)
        // Corpus chunks use `${country} — ${title}` as title; map that too so
        // chunkToResource() lookups resolve. Matches the corpus generator
        // processTimeline title format.
        scores.set(`timeline:${country.countryName} — ${title}`, computed)
        // Doc-enrichment chunks use `${country}:${org} — ${title}` as refId
        // (see processDocumentEnrichments). Map that too.
        scores.set(`timeline:${country.countryName}:${body.name} — ${title}`, computed)
        // The loader renames `United States` → `United States (CNSA)` for
        // NSA-orged events (see timelineData.ts §120-128) to separate the
        // Gantt lane. The corpus emits chunks with the ORIGINAL CSV country
        // name (`United States`), so register the un-renamed alias too.
        if (country.countryName === 'United States (CNSA)') {
          scores.set(`timeline:United States — ${title}`, computed)
          scores.set(`timeline:United States:${body.name} — ${title}`, computed)
        }
      }
    }
  }

  // Compliance frameworks
  for (const fw of complianceFrameworks ?? []) {
    score('compliance', fw.id, {
      peerReviewed: fw.peerReviewed,
      vettingBody: fw.vettingBody ?? (fw.enforcementBody ? [fw.enforcementBody] : []),
      lastUpdateDate: fw.deadline !== 'Ongoing' ? fw.deadline : undefined,
    })
  }

  // Migrate products — keyed by product_id, the row's immutable identity
  // (migrate remediation r2 W-B1). Callers that only know the display name
  // (search chunks titled by name, catalog document enrichments) resolve
  // through migrateNameAliases in getTrustScore.
  for (const item of softwareData ?? []) {
    const key = `migrate:${item.productId}`
    if (item.softwareName) migrateNameAliases.set(item.softwareName, item.productId)
    for (const former of item.formerNames ?? []) {
      if (!migrateNameAliases.has(former)) migrateNameAliases.set(former, item.productId)
    }
    // Derive vetting/peer-review signals from FIPS validation + certification xref.
    // Government cryptographic validation (FIPS CMVP, ACVP, Common Criteria) is a
    // formal peer-review process, so a product with any such certificate counts as
    // peer-reviewed and inherits the certifying body as a vetting org.
    const certs = getCertsForProduct(item.productId, item.softwareName)
    const derivedVetting = new Set<string>(item.vettingBody ?? [])
    if (item.fipsValidated === 'yes') derivedVetting.add('NIST')
    for (const cert of certs) {
      if (cert.certType === 'FIPS 140-3' || cert.certType === 'ACVP') derivedVetting.add('NIST')
      else if (cert.certType === 'Common Criteria') derivedVetting.add('Common Criteria')
      else if (cert.certType === 'PSA Certified') derivedVetting.add('PSA Certified')
    }
    const hasGovValidation = item.fipsValidated === 'yes' || certs.length > 0
    const derivedPeerReviewed = item.peerReviewed ?? (hasGovValidation ? 'yes' : undefined)
    const latestCertDate = certs
      .map((c) => c.certDate)
      .filter(Boolean)
      .sort()
      .at(-1)
    score('migrate', item.productId, {
      peerReviewed: derivedPeerReviewed,
      vettingBody: Array.from(derivedVetting),
      localFile: undefined, // Products have docs in public/products/
      pqcSupport: item.pqcSupport,
      lastVerifiedDate: item.lastVerifiedDate,
      lastUpdateDate: latestCertDate,
      releaseDate: item.releaseDate,
    })
    // Apply evidence-flag penalty — each flag reduces composite score by 5 points
    if (item.evidenceFlags?.length) {
      const ts = scores.get(key)
      if (ts) {
        const penalty = item.evidenceFlags.length * 5
        ts.compositeScore = Math.max(0, ts.compositeScore - penalty)
        ts.tier = getTrustTier(ts.compositeScore)
      }
    }
  }

  // Threats
  for (const t of threatsData ?? []) {
    score('threats', t.threatId, {
      peerReviewed: t.peerReviewed,
      vettingBody: t.vettingBody,
    })
  }

  // Leaders — use keyResourceUrl to inherit credibility from authored reference docs
  // Build a map of library referenceId → peer review status for doc-grounding leaders
  const libraryPeerReview = new Map<string, string>()
  const libraryVettingBodies = new Map<string, string[]>()
  for (const item of libraryData ?? []) {
    if (item.peerReviewed) libraryPeerReview.set(item.referenceId, item.peerReviewed)
    if (item.vettingBody?.length) libraryVettingBodies.set(item.referenceId, item.vettingBody)
  }

  for (const l of leadersData ?? []) {
    // Infer vetting from leader type + organizations
    const inferredVetting = l.vettingBody?.length
      ? l.vettingBody
      : l.type === 'Public' || l.type === 'Academic'
        ? l.organizations.slice(0, 1)
        : undefined

    // Inherit peer-review + vetting from authored library docs. Use
    // `keyResourceRefs` (library reference IDs) for the lookup, NOT
    // `keyResourceUrl` (raw URLs) — URLs never match `referenceId` keys
    // in the library map, so the previous code returned no inheritance
    // and every leader fell back to its (mostly empty) own peerReviewed.
    const docRefs = l.keyResourceRefs ?? []
    let bestPeerReview = l.peerReviewed
    const docVettingBodies = new Set<string>(inferredVetting ?? [])

    for (const refId of docRefs) {
      // If leader authored a peer-reviewed doc, they inherit that status
      const docPR = libraryPeerReview.get(refId)
      if (docPR === 'yes') bestPeerReview = 'yes'
      else if (docPR === 'partial' && bestPeerReview !== 'yes') bestPeerReview = 'partial'

      // Inherit vetting bodies from authored docs
      const docVB = libraryVettingBodies.get(refId)
      if (docVB) docVB.forEach((b) => docVettingBodies.add(b))
    }

    score('leaders', l.name, {
      peerReviewed: bestPeerReview,
      vettingBody: docVettingBodies.size > 0 ? [...docVettingBodies] : undefined,
    })

    // A merged duplicate's trusted-source xrefs were filed under its own
    // name; credit them to the kept profile.
    for (const former of formerLeaderNames.get(l.leaderId) ?? []) {
      const moved = ctx.xrefsByResource.get(former)
      if (!moved?.length) continue
      const existing = ctx.xrefsByResource.get(l.name) ?? []
      for (const x of moved) {
        if (!existing.some((e) => e.sourceId === x.sourceId)) existing.push(x)
      }
      ctx.xrefsByResource.set(l.name, existing)
    }

    // Inject keyResourceRefs into the cross-reference context so density picks them up
    if (docRefs.length > 0) {
      const existing = ctx.xrefsByResource.get(l.name) ?? []
      for (const refId of docRefs) {
        existing.push({ sourceId: `lib:${refId}`, matchMethod: 'direct' })
      }
      ctx.xrefsByResource.set(l.name, existing)
    }
  }

  // Algorithms — strip parenthetical suffix to match xref IDs (e.g., "ML-DSA-44 (NIST Level 2)" → "ML-DSA-44")
  for (const a of algorithmsData ?? []) {
    const cleanName = a.pqc.replace(/\s*\([^)]*\)\s*$/, '')
    // Look up trust-relevant fields (peer_reviewed, vetting_body, fips_standard)
    // from the algorithm reference CSV; the transitions CSV alone has no such
    // signals, so without this join every algorithm scored Low.
    const trust = algorithmTrustByName.get(cleanName)
    const derivedVetting = new Set<string>(trust?.vettingBody ?? [])
    // FIPS-standardised algorithms (FIPS 203/204/205, SP 800-208) imply NIST vetting.
    if (trust?.fipsStandard) derivedVetting.add('NIST')
    score('algorithm', cleanName, {
      peerReviewed: trust?.peerReviewed,
      vettingBody: derivedVetting.size > 0 ? Array.from(derivedVetting) : undefined,
      algorithmFamily: cleanName,
      lastUpdateDate: a.standardizationDate,
    })
    // Also map the full name with parenthetical for any UI lookups
    if (cleanName !== a.pqc) {
      scores.set(`algorithm:${a.pqc}`, scores.get(`algorithm:${cleanName}`)!)
    }
    // Corpus emits variant titles with hyphen separators (e.g.,
    // `Classic-McEliece-348864`), but the transitions CSV uses spaces
    // (`Classic McEliece 460896`). Register a hyphenated alias.
    const hyphenated = cleanName.replace(/\s+/g, '-')
    if (hyphenated !== cleanName) {
      scores.set(`algorithm:${hyphenated}`, scores.get(`algorithm:${cleanName}`)!)
    }
  }

  // Algorithms present in the REFERENCE catalogue but absent from the
  // transitions CSV. Added 2026-07-29 (maintenance-flow remediation WP-0.1).
  //
  // The loop above iterates `algorithmsData`, which is
  // algorithms_transitions_*.csv — a "what replaces what" table. Anything the
  // reference catalogue lists that nothing classical transitions TO therefore
  // got no score entry at all, and every corpus chunk for it orphaned in the
  // C3 tier-resolution invariant. That was 22 of 118 catalogued algorithms:
  //
  //   * 17 hybrid/composite wire-format identifiers (X-Wing, the
  //     draft-ietf-lamps-pq-composite id-MLKEM* OIDs, the SSH/TLS combiners
  //     like mlkem768x25519-sha256). Nothing "transitions to" a combiner — the
  //     classical→PQC move is already recorded against ML-KEM-768 itself — so
  //     a transitions row for them would be fiction, not data.
  //   * 3 NIST additional-signature candidates (MQOM, QR-UOV, SDitH).
  //   * 2 NGCC placeholders whose competition has not opened.
  //
  // The reference CSV already carries their real peer_reviewed / vetting_body /
  // fips_standard values (X-Wing: peer_reviewed=yes, vetting_body=IRTF CFRG) —
  // this module was importing that map and only ever reading it as a JOIN onto
  // the transitions list, never as a source of rows. Scoring from it directly
  // is the same data through the same rules, applied to the entries the join
  // could not reach.
  //
  // Deliberately second, and guarded on `!scores.has(...)`: a transitions row
  // carries a standardizationDate this map does not, so where both exist the
  // richer one above wins.
  for (const [name, trust] of algorithmTrustByName) {
    const cleanName = name.replace(/\s*\([^)]*\)\s*$/, '')
    if (!cleanName || scores.has(`algorithm:${cleanName}`)) continue
    const derivedVetting = new Set<string>(trust.vettingBody ?? [])
    if (trust.fipsStandard) derivedVetting.add('NIST')
    score('algorithm', cleanName, {
      peerReviewed: trust.peerReviewed,
      vettingBody: derivedVetting.size > 0 ? Array.from(derivedVetting) : undefined,
      algorithmFamily: cleanName,
    })
    if (cleanName !== name) {
      scores.set(`algorithm:${name}`, scores.get(`algorithm:${cleanName}`)!)
    }
    const hyphenated = cleanName.replace(/\s+/g, '-')
    if (hyphenated !== cleanName) {
      scores.set(`algorithm:${hyphenated}`, scores.get(`algorithm:${cleanName}`)!)
    }
  }

  return scores
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

/**
 * Compute all trust scores without ever throwing (the UI must not crash on
 * bad data), but NEVER silently: on failure the underlying error is logged
 * via console.error and the returned `degraded` flag is set so callers can
 * distinguish "no scores because computation failed" from "no scores".
 *
 * Exported (with an injectable compute fn) so the degraded path is testable.
 */
export function safeComputeAllScores(compute: () => Map<string, TrustScore> = computeAllScores): {
  scores: Map<string, TrustScore>
  degraded: boolean
} {
  try {
    return { scores: compute(), degraded: false }
  } catch (err) {
    console.error(
      '[trustScore] Failed to compute trust scores — trust badges/tiers are degraded to an empty score set:',
      err
    )
    return { scores: new Map(), degraded: true }
  }
}

const computed = safeComputeAllScores()

export const trustScores: Map<string, TrustScore> = computed.scores

/**
 * True when trust-score computation threw at module load and `trustScores`
 * is an empty fallback map rather than real data. Callers rendering trust
 * badges/tiers can use this to show a degraded state instead of treating
 * every resource as unscored.
 */
export const trustScoresDegraded: boolean = computed.degraded

export function getTrustScore(
  resourceType: ScoredResourceType,
  resourceId: string
): TrustScore | undefined {
  const direct = trustScores.get(`${resourceType}:${resourceId}`)
  if (direct || resourceType !== 'migrate') return direct
  const productId = migrateNameAliases.get(resourceId)
  return productId ? trustScores.get(`migrate:${productId}`) : undefined
}

/** Get all scores for a given resource type. */
export function getScoresForType(resourceType: ScoredResourceType): TrustScore[] {
  const result: TrustScore[] = []
  for (const [key, score] of trustScores) {
    if (key.startsWith(`${resourceType}:`)) result.push(score)
  }
  return result
}
