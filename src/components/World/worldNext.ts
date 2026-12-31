// SPDX-License-Identifier: AGPL-3.0-only
// Where a visitor goes next from an item in the World: the lesson, the hands-on tools, the products
// and the source documents its Industry Landscape record already names, plus what a panel shows, its
// limits and what to do with one's own systems, in plain words.
import { libraryHref } from '@/components/Algorithms/libraryRef'
import { routeKeyOfTool } from '@/components/Playground/toolFrame/toolMeta'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { PersonaId } from '@/data/learningPersonas'
import { collectionLink } from '@/data/referenceCollections'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { PLAYGROUND_TOOL_RECORDS, SANDBOX_TOOL_RECORDS } from '@/data/generated/tools.generated'
import {
  classifyUseCaseCrypto,
  classifyUseCaseSubjectKind,
  hasAuthenticityExposure,
  hasConfidentialityExposure,
  type UseCaseCryptoVerdict,
} from './worldCrypto'
import { documentRecord, publisherInWords } from './cityRecords'
import { serviceName } from './cityServiceWords'
import { algorithmShort, protocolInWords } from './cityWords'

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

/** A cited document by its own title and publisher, opened on the page that holds it. */
function documentLink(ref: string): NextLink {
  const doc = documentRecord(ref)
  if (!doc) return { label: 'Search the Library for this document', href: libraryHref(ref) }
  // Some records name the document itself as its publisher: once is enough.
  const by =
    doc.publisher && doc.publisher !== doc.title ? ` (${publisherInWords(doc.publisher)})` : ''
  return { label: `${doc.title}${by}`, href: doc.href }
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
  const mechanismSources = u.mechanismRefs
    .filter((ref) => ref && ref !== u.sourceLibraryRef)
    .slice(0, 2)
    .map(documentLink)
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
    source: u.sourceLibraryRef ? documentLink(u.sourceLibraryRef) : undefined,
    mechanismSources,
    record: { label: 'This service on the Algorithms page', href: landscapeHref(u.useCaseId) },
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

const isAsked = (value: string): boolean => value === 'mandated' || value === 'de-facto'

/** What to ask a supplier for, when the record's sources ask for a certificate. */
function certificateQuestion(u: IndustryUseCase): string {
  const kinds: string[] = []
  if (isAsked(u.fipsCertification)) kinds.push('FIPS 140-3 (US tests of cryptographic products)')
  if (isAsked(u.ccCertification))
    kinds.push('Common Criteria (an international security evaluation)')
  if (isAsked(u.pciCertification)) kinds.push('PCI (rules of the payment card industry)')
  if (isAsked(u.nationalCertification)) kinds.push('a national approval scheme')
  if (!kinds.length) return 'Ask suppliers for a dated plan for post-quantum cryptography.'
  const anyOne = kinds.length > 1 && u.certificationLogic === 'any-of'
  return `Ask suppliers for a certificate number under ${inWords(kinds, anyOne ? 'or' : 'and')}.`
}

/** "RSA", "RSA and ECDSA", "RSA, ECDSA and AES". */
function inWords(items: readonly string[], joiner: 'and' | 'or' = 'and'): string {
  if (items.length < 2) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} ${joiner} ${items[items.length - 1]}`
}

const algorithmNames = (families: readonly string[]): string =>
  inWords([...new Set(families.map(algorithmShort))])

/**
 * What a service's panel shows, its limits, and what to do with one's own systems, in plain words and
 * grounded in the record's cryptography, its kind (service, records, hardware, policy) and certificates.
 */
export function learningFrameForUseCase(u: IndustryUseCase, broken: boolean): UseCaseLearningFrame {
  const verdict = classifyUseCaseCrypto(u)
  const subjectKind = classifyUseCaseSubjectKind(u)
  const name = `“${serviceName(u)}”`
  const today = algorithmNames(u.classicalMechanisms)
  const next = algorithmNames(u.pqcMechanisms)

  let shows: string
  if (verdict === 'production-hybrid-kem') {
    shows = `What published documents say about ${name}: some products already agree on keys in a way made to resist a quantum computer (${next}). The signatures that prove who is who have not changed yet.`
  } else if (verdict === 'production-full' || (!broken && u.migrationStatus === 'production')) {
    shows = `What published documents say about ${name}: some products already use post-quantum cryptography${next ? ` (${next})` : ''}.`
  } else if (verdict === 'policy-or-unmapped') {
    shows = `What published documents say about ${name}. They name no public-key cryptography in use today.`
  } else if (verdict === 'legacy-symmetric' || verdict === 'symmetric-safe') {
    shows = `What published documents say about ${name}: it uses ${today}, which a quantum computer weakens at most and does not break.`
  } else {
    shows = `What published documents say about ${name}: it uses ${today} today. A large quantum computer could break ${u.classicalMechanisms.length > 1 ? 'at least one of these' : 'it'}.${next ? ` The replacement they name is ${next}.` : ' They name no replacement yet.'}`
  }

  const limits = [
    'The City does not inspect your own systems, which may use something else.',
    limitOf(u, verdict),
  ]
    .filter(Boolean)
    .join(' ')

  const tryNext = next
    ? ` Try ${next} in a test system first: the keys and signatures are larger.`
    : ''
  let withYourTools: string
  if (u.migrationStatus === 'production') {
    withYourTools = `Look at a live connection or product of your own: check that ${next || 'the new cryptography'} is really used, and that it does not quietly go back to the old one. ${certificateQuestion(u)}`
  } else if (subjectKind === 'Long-lived records') {
    withYourTools = `List the records you must keep secret for years, where they are stored and how they are sent.${tryNext} ${certificateQuestion(u)}`
  } else if (subjectKind === 'Hardware / ID') {
    withYourTools = `List the devices or cards you use, whether each can be updated, and whether it has room for larger keys. ${certificateQuestion(u)}`
  } else if (subjectKind === 'Policy') {
    withYourTools = `Scan your systems to list the cryptography they really use, and set a date for retiring the keys a quantum computer could break. ${certificateQuestion(u)}`
  } else {
    withYourTools = `${
      u.protocolsCurrent.length
        ? `Scan your network and software for ${inWords(u.protocolsCurrent.slice(0, 3).map(protocolInWords))}.`
        : 'List which of your systems and suppliers provide this service.'
    }${tryNext} ${certificateQuestion(u)}`
  }
  return { shows, limits, withYourTools }
}

function limitOf(u: IndustryUseCase, verdict: UseCaseCryptoVerdict): string {
  if (verdict === 'production-hybrid-kem')
    return 'Until the signatures change too, a quantum computer could still be used to forge them.'
  if (u.pqcMechanisms.includes('LMS') || u.pqcMechanisms.includes('XMSS'))
    return `With ${u.pqcMechanisms.includes('LMS') ? 'LMS' : 'XMSS'} signatures, each part of the key may be used only once. Using one twice, for example after restoring a backup, can let someone else forge signatures.`
  if (verdict === 'legacy-symmetric')
    return u.classicalMechanisms.includes('3DES')
      ? 'Triple DES is an old kind of encryption that needs replacing, with or without quantum computers.'
      : 'Mobile networks plan longer keys for these radio ciphers.'
  if (classifyUseCaseSubjectKind(u) === 'Policy')
    return 'A finished list or checklist does not prove that any system has changed.'
  return ''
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
    return 'Start with data that must stay secret for years, because it can be recorded now and decrypted later. Then plan new signatures, so that nobody can forge them later.'
  }
  if (readLater) {
    return 'Start now with data that must stay secret for years: it can be recorded today and decrypted later.'
  }
  if (forgeLater) {
    return 'Plan new signatures now: list the keys that sign, and the devices and people that trust them, before a quantum computer can forge them.'
  }
  if (brokenCount === 0) {
    return 'No service recorded here still relies on public keys a quantum computer could break. Check that your own systems really use the new cryptography.'
  }
  return 'List where these services use public keys that a quantum computer could break.'
}

/** What a place's panel shows, its limits, and what to do with one's own systems, in plain words. */
export function learningFrameForBuilding(
  buildingName: string,
  cases: readonly IndustryUseCase[],
  brokenCount: number
): UseCaseLearningFrame {
  const moved = cases.filter((u) => u.migrationStatus === 'production').length
  const protocols = [...new Set(cases.flatMap((u) => u.protocolsCurrent))].slice(0, 3)
  const asksForCertificates = cases.some(
    (u) => isAsked(u.fipsCertification) || isAsked(u.ccCertification) || isAsked(u.pciCertification)
  )
  const partly = cases.some((u) => classifyUseCaseCrypto(u) === 'production-hybrid-kem')
  return {
    shows: `What published documents say about ${cases.length} services at “${buildingName}”. Up to ${brokenCount} rely on keys a large quantum computer could break${moved ? `, and ${moved} already ${moved === 1 ? 'uses' : 'use'} post-quantum cryptography in some products` : ''}.`,
    limits: [
      'These are typical services. The City does not inspect your own systems, and a supplier’s plan does not prove that a product has changed.',
      partly &&
        'Where only the way of agreeing on keys has changed, signatures still have to follow.',
    ]
      .filter(Boolean)
      .join(' '),
    withYourTools: `${
      protocols.length
        ? `Scan your own network and software for ${inWords(protocols.map(protocolInWords))}.`
        : 'List which of your systems and suppliers provide services like these.'
    } Ask suppliers when their post-quantum version comes${asksForCertificates ? ', and which independent laboratory tested it' : ''}. Try it in a test system first: the new keys and signatures are larger.`,
  }
}

const ROLE_NEXT_DESTINATIONS: Record<PersonaId, NextLink> = {
  executive: { label: 'Business Center & board planning', href: '/business' },
  grc: { label: 'Compliance frameworks & deadlines', href: '/compliance' },
  architect: { label: 'Assess your readiness', href: '/assess' },
  developer: { label: 'Test algorithms in the Playground', href: '/playground' },
  ops: { label: 'Check vendor products in Migrate', href: '/migrate' },
  'cert-engineer': { label: 'Certification & compliance tracks', href: '/compliance' },
  researcher: { label: 'Compare post-quantum algorithms', href: '/algorithms' },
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

/** Reviewed Hub AI & cryptography documents on the lessons a building's services belong to: none when none is. */
export function buildingAiReferences(cases: IndustryUseCase[], limit = 4): BuildingAiRef[] {
  const moduleIds = new Set(cases.map((u) => u.learnModuleId).filter(Boolean))
  const direct = AI_DOCUMENTS.filter(
    (doc) => doc.moduleIds.some((m) => moduleIds.has(m)) && doc.tags.includes('threat')
  )
  const moduleAny = AI_DOCUMENTS.filter(
    (doc) => !direct.includes(doc) && doc.moduleIds.some((m) => moduleIds.has(m))
  )
  return [...direct, ...moduleAny].slice(0, limit).map((doc) => ({
    referenceId: doc.referenceId,
    title: doc.title,
    publisher: doc.publisher,
    href: collectionLink('ai', doc.referenceId),
  }))
}

/**
 * A record's coming certification change as a reader sees it. Some records end with a note to
 * editors about the "any-of" rule; the sentence before it already says one route remains.
 */
export function certificationChangeInWords(text: string): string {
  return text.replace(/\s*(?:--|—)\s*the any-of logic above[^.]*(?=\.)/g, '')
}
