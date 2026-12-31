// SPDX-License-Identifier: AGPL-3.0-only
// Where a visitor goes next from an item in the World: the lesson, the hands-on tools, the products
// and the source documents its Industry Landscape record already names — plus role-aware R-Frame
// guidance teaching concrete production tool capabilities, verifiable evidence, and check limits.
import { libraryHref } from '@/components/Algorithms/libraryRef'
import { routeKeyOfTool } from '@/components/Playground/toolFrame/toolMeta'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { PersonaId } from '@/data/learningPersonas'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { PLAYGROUND_TOOL_RECORDS, SANDBOX_TOOL_RECORDS } from '@/data/generated/tools.generated'
import {
  classifyUseCaseCrypto,
  classifyUseCaseSubjectKind,
  hasAuthenticityExposure,
  hasConfidentialityExposure,
} from './worldCrypto'
import { sectorNounForBuilding } from './worldPersona'

export interface NextLink {
  label: string
  href: string
}

export interface NextSteps {
  learn?: NextLink
  tools: NextLink[]
  products?: NextLink
  source?: NextLink
  mechanismSources: NextLink[]
  record: NextLink
}

const TOOL_NAME = new Map(
  [...PLAYGROUND_TOOL_RECORDS, ...SANDBOX_TOOL_RECORDS].map((t) => [t.toolId, t.name])
)

export function learnLink(moduleId: string): NextLink | undefined {
  const m = Object.hasOwn(LEARN_MODULE_BY_ID, moduleId) ? LEARN_MODULE_BY_ID[moduleId] : undefined
  return m ? { label: m.title, href: `/learn/${encodeURIComponent(m.id)}` } : undefined
}

export function landscapeHref(useCaseId: string): string {
  return `/algorithms?tab=landscape&usecase=${encodeURIComponent(useCaseId)}`
}

export function protocolHref(protocolId: string): string {
  return `/algorithms?protocol=${encodeURIComponent(protocolId)}`
}

export function paramHref(paramKey: string): string {
  return `/algorithms?param=${encodeURIComponent(paramKey)}`
}

export function nextSteps(u: IndustryUseCase, maxTools?: number): NextSteps {
  const matchedTools = u.playgroundTools.filter((id) => TOOL_NAME.has(id))
  const tools = (maxTools !== undefined ? matchedTools.slice(0, maxTools) : matchedTools).map(
    (id) => ({
      label: TOOL_NAME.get(id)!,
      href: `/playground/${encodeURIComponent(routeKeyOfTool(id))}`,
    })
  )
  const refs = u.migrateProductRefs
  const sourceLabel =
    u.sourceCitationType === 'driver'
      ? 'Regulatory / sector driver document'
      : 'Technical source document'
  const mechanismSources = u.mechanismRefs
    .filter((ref) => ref && ref !== u.sourceLibraryRef)
    .slice(0, 2)
    .map((ref) => ({
      label: `Cryptographic spec (${ref})`,
      href: libraryHref(ref),
    }))
  return {
    learn: u.learnModuleId ? learnLink(u.learnModuleId) : undefined,
    tools,
    products: refs.length
      ? {
          label:
            refs.length === 1
              ? 'A product that supports it'
              : `${refs.length} products that support it`,
          href:
            refs.length === 1
              ? `/migrate?product=${encodeURIComponent(refs[0])}`
              : `/migrate?productIds=${refs.map(encodeURIComponent).join(',')}`,
        }
      : undefined,
    source: u.sourceLibraryRef
      ? { label: sourceLabel, href: libraryHref(u.sourceLibraryRef) }
      : undefined,
    mechanismSources,
    record: { label: 'Its Industry Landscape record', href: landscapeHref(u.useCaseId) },
  }
}

/** The site's two lessons on AI and cryptography, linked from AI mode. */
export const AI_LESSONS = ['ai-crypto-attacks', 'ai-security-pqc']
  .map(learnLink)
  .filter((l): l is NextLink => !!l)

/** The lesson on the quantum threat itself, linked from the quantum explainer. */
export const QUANTUM_LESSON = learnLink('quantum-threats')

export interface UseCaseLearningFrame {
  shows: string
  limits: string
  withYourTools: string
}

/** "140-3 L3" as "140-3 Level 3". */
export function certificationLevelInWords(level: string): string {
  return level.replace(/ L(\d)/, ' Level $1')
}

/** True when the record names a scheme, rather than saying that none is specified. */
export function namedScheme(scheme: string): boolean {
  return !!scheme && !/^not[ -]specified$/i.test(scheme)
}

function describeCertEvidence(u: IndustryUseCase): string | null {
  const parts: string[] = []
  if (u.fipsCertification === 'mandated' || u.fipsCertification === 'de-facto') {
    const lvl =
      u.fipsCertificationLevel && u.fipsCertificationLevel !== 'not-specified'
        ? ` (${certificationLevelInWords(u.fipsCertificationLevel)})`
        : ''
    parts.push(`CMVP FIPS 140-3 certificate numbers${lvl} (not ACVP algorithm-only listings)`)
  }
  if (u.ccCertification === 'mandated' || u.ccCertification === 'de-facto') {
    const scheme = namedScheme(u.ccScheme) ? ` under ${u.ccScheme}` : ''
    parts.push(`Common Criteria module certificates${scheme}`)
  }
  if (u.pciCertification === 'mandated' || u.pciCertification === 'de-facto') {
    parts.push(`PCI SSC / PTS approval numbers`)
  }
  if (u.nationalCertification === 'mandated' || u.nationalCertification === 'de-facto') {
    parts.push(
      u.nationalCertificationScheme
        ? `${u.nationalCertificationScheme} approval records`
        : 'national cryptographic-module certificates'
    )
  }
  if (!parts.length) return null
  const joiner = u.certificationLogic === 'any-of' ? ' (any one of these is enough) ' : ' '
  const future = u.certificationFutureDate
    ? ` and plan for the ${u.certificationFutureDate} certification transition`
    : ''
  return `request ${parts.join(' or ')}${joiner}rather than unverified vendor claims${future}`
}

/** A use case's migration status as words inside a sentence. */
const MIGRATION_IN_WORDS: Record<IndustryUseCase['migrationStatus'], string> = {
  production: 'in production',
  pilot: 'being tested',
  draft: 'its standards are still being drafted',
  none: 'no migration recorded yet',
}

/**
 * R-Frame content grounded in the use case's actual cryptographic verdict, subject kind
 * (service vs. protected records vs. hardware/ID vs. policy), constructions, and certifications.
 */
export function learningFrameForUseCase(u: IndustryUseCase, broken: boolean): UseCaseLearningFrame {
  const verdict = classifyUseCaseCrypto(u)
  const subjectKind = classifyUseCaseSubjectKind(u)
  const classical = u.classicalMechanisms.length
    ? u.classicalMechanisms.join(', ')
    : 'no single protocol mechanism (governance or category scope)'
  const pqc = u.pqcMechanisms.length
    ? u.pqcMechanisms.join(', ')
    : 'post-quantum replacements under standardization'
  const constructions = u.pqcConstructions.length ? ` (${u.pqcConstructions.join(', ')})` : ''

  let shows: string
  if (verdict === 'production-hybrid-kem') {
    shows = `Maps ${u.useCaseLabel} (${subjectKind.toLowerCase()}): key establishment has moved to post-quantum ${pqc}${constructions} in production alongside classical key exchange to block Decrypt Later, while classical authentication signatures (${u.classicalMechanisms.filter((m) => m.includes('sig') || m === 'ECDSA' || m === 'EdDSA').join(', ')}) remain on the roadmap.`
  } else if (verdict === 'production-full' || (!broken && u.migrationStatus === 'production')) {
    shows = `Maps ${u.useCaseLabel} (${subjectKind.toLowerCase()}) as already offering post-quantum ${pqc}${constructions} in production, superseding ${classical}.`
  } else if (verdict === 'policy-or-unmapped') {
    shows = `Summarizes ${u.useCaseLabel} as a ${subjectKind.toLowerCase()} record from published Hub sources${u.pqcMechanisms.length ? `, targeting ${pqc}` : ''} rather than a single wire-protocol handshake.`
  } else if (verdict === 'legacy-symmetric') {
    shows = `Maps ${u.useCaseLabel} (${subjectKind.toLowerCase()}) using symmetric primitives (${classical}) with no Shor-vulnerable public-key step, but carrying legacy cipher or 128-bit key-length constraints.`
  } else if (broken || verdict === 'exposed') {
    const assetNote =
      subjectKind === 'Long-lived records'
        ? ' (where archiving and transfer services protect long-lived records)'
        : ''
    shows = `Maps the published cryptographic profile for ${u.useCaseLabel}${assetNote}: today it relies on ${classical}, which a future CRQC could break, with ${pqc}${constructions} as the target path (${MIGRATION_IN_WORDS[u.migrationStatus]}).`
  } else {
    shows = `Maps ${u.useCaseLabel} (${subjectKind.toLowerCase()}) using ${classical}, with no Shor-broken public-key mechanism listed in this record.`
  }

  const limitClauses: string[] = [
    'This summarizes published standards and Hub catalog records; it does not inspect your deployed systems, firmware versions, or key lifecycles.',
  ]
  if (verdict === 'production-hybrid-kem') {
    limitClauses.push(
      'Hybrid PQC key exchange protects recorded session confidentiality, but does not prevent a future CRQC from forging server or host signatures until certificates and host keys also migrate.'
    )
  } else if (u.pqcMechanisms.includes('LMS') || u.pqcMechanisms.includes('XMSS')) {
    limitClauses.push(
      'Stateful hash-based signatures (LMS/XMSS) require non-cloned hardware monotonic counters — reusing a state index across VM snapshots or backups compromises the signing key.'
    )
  } else if (verdict === 'legacy-symmetric') {
    limitClauses.push(
      u.classicalMechanisms.includes('3DES')
        ? 'Triple DES is classically deprecated (64-bit block Sweet32 limit and 112-bit effective key strength) and must be retired to AES-256 regardless of quantum timelines.'
        : '128-bit radio stream ciphers (SNOW 3G / ZUC-128) face Grover key-search halving; 3GPP post-quantum uplift targets 256-bit keys (Snow-5G / 256-bit ZUC / AES-256).'
    )
  } else if (u.sourceCitationType === 'driver') {
    limitClauses.push(
      'The primary cited regulation mandates security outcomes without naming PQC parameter sets; technical algorithm proof comes from the linked cryptographic specifications.'
    )
  } else if (verdict === 'policy-or-unmapped') {
    limitClauses.push(
      'Completing an inventory or policy checklist does not prove endpoints negotiate PQC in production.'
    )
  }
  const limits = limitClauses.join(' ')

  const certCheck = describeCertEvidence(u)
  let withYourTools: string
  if (verdict === 'production-hybrid-kem' || u.migrationStatus === 'production') {
    const proto = u.protocolsTarget[0] ?? u.protocolsCurrent[0] ?? 'production endpoints'
    withYourTools = `Capture live ${proto} handshake telemetry or packet key-shares in your own environment to verify ${pqc} actually negotiates without silent classical downgrade, ${certCheck ?? 'and track vendor timelines for post-quantum authentication certificates'}.`
  } else if (subjectKind === 'Long-lived records') {
    const proto = u.protocolsCurrent.slice(0, 2).join(', ') || 'transfer and key-wrapping services'
    withYourTools = `Use your data-classification and CBOM discovery tools to map which archiving and replication services (${proto}) protect records whose confidentiality lifetime exceeds CRQC forecasts, test ${pqc} envelope key-wrapping or hybrid TLS in staging, ${certCheck ? `and ${certCheck}` : 'and require dated vendor PQC roadmaps'}.`
  } else if (subjectKind === 'Hardware / ID') {
    withYourTools = `Audit deployed hardware revisions, EEPROM/key-slot memory budgets, and field-update capability for ${u.useCaseLabel}, test ${pqc} signature/cert sizes on real devices, ${certCheck ? `and ${certCheck}` : 'and verify module validation scope before procurement'}.`
  } else if (subjectKind === 'Policy') {
    withYourTools = `Run automated CBOM/network discovery across your estate to back governance registers with measured protocol and key-length evidence, ${certCheck ? `${certCheck}, ` : ''}and set measurable exit criteria for retiring classical RSA/ECC.`
  } else {
    const proto = u.protocolsCurrent.length
      ? `Use your CBOM or network-discovery tools to locate ${u.protocolsCurrent.slice(0, 3).join(', ')} endpoints`
      : `Inventory which production systems and vendors deliver ${u.useCaseLabel}`
    withYourTools = `${proto}, benchmark ${pqc} handshake/signature sizes and rollback behavior in your test environment, ${certCheck ? `and ${certCheck}` : 'and request dated vendor PQC support evidence'}.`
  }

  return { shows, limits, withYourTools }
}

/** What to do about this place, in plain words: shown under its own heading, below what is there. */
export function buildingAdvice(
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  inboundCount: number,
  brokenCount: number,
  mode: 'normal' | 'quantum' | 'ai'
): string {
  if (cases.length === 0) {
    return 'Choose a role below to see its part in the move to post-quantum cryptography and its learning path.'
  }
  if (mode === 'ai') {
    return 'AI does not break the mathematics of cryptography. Keep keys isolated, fix software flaws quickly, and use approval checks that a fake voice or message cannot pass.'
  }
  if (inboundCount >= 5) {
    return `${inboundCount} other places in the City rely on this one, so move it to post-quantum cryptography early.`
  }
  const readLater = Boolean(threats?.decryptLater) || hasConfidentialityExposure(cases)
  const forgeLater = Boolean(threats?.forgeLater) || hasAuthenticityExposure(cases)
  if (readLater && forgeLater) {
    return 'Start with data that must stay secret for years, because it can be recorded now and read later. Then plan new signatures, so that nobody can fake them later.'
  }
  if (readLater) {
    return 'Start now with data that must stay secret for years: it can be recorded today and read later.'
  }
  if (forgeLater) {
    return 'Plan new signatures now: list the keys that sign, and the devices and people that trust them, before a quantum computer can fake them.'
  }
  if (brokenCount === 0) {
    return 'No service recorded here still relies on public keys a quantum computer could break. Check that your own systems really use the new cryptography.'
  }
  return 'List where these services use public keys that a quantum computer could break.'
}

/** R-Frame content at building level grounded in its actual subject mix, protocols, constructions, and certifications. */
export function learningFrameForBuilding(
  buildingName: string,
  cases: readonly IndustryUseCase[],
  brokenCount: number,
  buildingId = ''
): UseCaseLearningFrame {
  const sector = sectorNounForBuilding(buildingId, buildingName)
  const prodCount = cases.filter((u) => u.migrationStatus === 'production').length
  const protocols = [...new Set(cases.flatMap((u) => u.protocolsCurrent))].slice(0, 4)
  const pqcMechs = [...new Set(cases.flatMap((u) => u.pqcMechanisms))].slice(0, 4)
  const recordAssets = cases.filter(
    (u) => classifyUseCaseSubjectKind(u) === 'Long-lived records'
  ).length
  const hardwareItems = cases.filter(
    (u) => classifyUseCaseSubjectKind(u) === 'Hardware / ID'
  ).length
  const hasHybridKemProd = cases.some((u) => classifyUseCaseCrypto(u) === 'production-hybrid-kem')
  const hasFipsOrCc = cases.some(
    (u) =>
      u.fipsCertification === 'mandated' ||
      u.ccCertification === 'mandated' ||
      u.pciCertification === 'mandated'
  )

  const mixParts: string[] = []
  if (recordAssets > 0)
    mixParts.push(`${recordAssets} long-lived record asset${recordAssets === 1 ? '' : 's'}`)
  if (hardwareItems > 0)
    mixParts.push(`${hardwareItems} hardware/credential profile${hardwareItems === 1 ? '' : 's'}`)
  const mixNote = mixParts.length ? ` (including ${mixParts.join(' and ')})` : ''

  const shows = `Aggregates ${cases.length} published ${sector} record${cases.length === 1 ? '' : 's'}${mixNote} for ${buildingName}: ${brokenCount} still exposed to a future CRQC and ${prodCount} offering post-quantum support in production.`

  const limits = [
    `Summarizes representative ${sector} standards and Hub records; it does not inspect your organization’s deployed infrastructure, vendor firmware, or compliance scope.`,
    hasHybridKemProd
      ? 'Production hybrid KEM adoption protects recorded session confidentiality but leaves certificate/host authentication signatures to migrate separately.'
      : 'A vendor roadmap or CBOM scan alone does not establish live PQC negotiation or side-channel resistance.',
  ].join(' ')

  const protoClause = protocols.length
    ? `Use your CBOM and network/TLS telemetry tools to locate ${protocols.join(', ')} across your ${sector} estate`
    : `Inventory the production systems, key stores, and vendors delivering ${sector} operations`
  const certClause = hasFipsOrCc
    ? ', verify CMVP FIPS 140-3 / Common Criteria / PCI module certificate numbers (checking whether one certificate is enough or all are needed),'
    : ','
  const withYourTools = `${protoClause}${certClause} and test ${pqcMechs.length ? pqcMechs.join(', ') : 'PQC'} key/signature sizes, interoperability, and downgrade monitoring in staging.`

  return { shows, limits, withYourTools }
}

const ROLE_NEXT_DESTINATIONS: Record<PersonaId, NextLink> = {
  executive: { label: 'Business Center & board planning', href: '/business' },
  grc: { label: 'Compliance frameworks & deadlines', href: '/compliance' },
  architect: { label: 'Run a PQC readiness assessment', href: '/assess' },
  developer: { label: 'Test algorithms in the Playground', href: '/playground' },
  ops: { label: 'Check vendor products in Migrate', href: '/migrate' },
  'cert-engineer': { label: 'Certification & compliance tracks', href: '/compliance' },
  researcher: { label: 'Compare PQC algorithms & parameters', href: '/algorithms' },
  curious: { label: 'Explore your guided learning path', href: '/learn?persona=curious' },
}

/** Role-specific Hub destination when the visitor has chosen a persona. */
export function roleNextStep(persona: PersonaId | null | undefined): NextLink | undefined {
  return persona ? ROLE_NEXT_DESTINATIONS[persona] : undefined
}

export interface BuildingAiRef {
  referenceId: string
  title: string
  publisher: string
  href: string
}

/** Reviewed Hub AI & cryptography documents relevant to a building's modules (or general AI threats). */
export function buildingAiReferences(cases: IndustryUseCase[], limit = 4): BuildingAiRef[] {
  const moduleIds = new Set(cases.map((u) => u.learnModuleId).filter(Boolean))
  const direct = AI_DOCUMENTS.filter(
    (doc) => doc.moduleIds.some((m) => moduleIds.has(m)) && doc.tags.includes('threat')
  )
  const moduleAny = AI_DOCUMENTS.filter(
    (doc) => !direct.includes(doc) && doc.moduleIds.some((m) => moduleIds.has(m))
  )
  const fallback = AI_DOCUMENTS.filter(
    (doc) => !direct.includes(doc) && !moduleAny.includes(doc) && doc.tags.includes('threat')
  )
  return [...direct, ...moduleAny, ...fallback].slice(0, limit).map((doc) => ({
    referenceId: doc.referenceId,
    title: doc.title,
    publisher: doc.publisher,
    href: `/ai?open=${encodeURIComponent(doc.referenceId)}`,
  }))
}

/**
 * A record's coming certification change as a reader sees it. Some records end with a note to
 * editors about the "any-of" rule; the sentence before it already says one route remains.
 */
export function certificationChangeInWords(text: string): string {
  return text.replace(/\s*(?:--|—)\s*the any-of logic above[^.]*(?=\.)/g, '')
}
