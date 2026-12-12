// SPDX-License-Identifier: AGPL-3.0-only
// Where a visitor goes next from a service in the World: the lesson, the hands-on tools, the products
// and the source document its Industry Landscape record already names. Nothing is matched by guess:
// an id the site does not hold is left out.
import { libraryHref } from '@/components/Algorithms/libraryRef'
import { routeKeyOfTool } from '@/components/Playground/toolFrame/toolMeta'
import { AI_DOCUMENTS } from '@/data/aiReferencesData'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import type { PersonaId } from '@/data/learningPersonas'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { PLAYGROUND_TOOL_RECORDS, SANDBOX_TOOL_RECORDS } from '@/data/generated/tools.generated'

export interface NextLink {
  label: string
  href: string
}

export interface NextSteps {
  learn?: NextLink
  tools: NextLink[]
  products?: NextLink
  source?: NextLink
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
      ? { label: 'The source document', href: libraryHref(u.sourceLibraryRef) }
      : undefined,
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

/** R-Frame content grounded in the use case's actual protocols, mechanisms, and migration status. */
export function learningFrameForUseCase(
  u: IndustryUseCase,
  broken: boolean
): UseCaseLearningFrame {
  const classical = u.classicalMechanisms.length
    ? u.classicalMechanisms.join(', ')
    : 'its recorded cryptographic controls'
  const pqc = u.pqcMechanisms.length
    ? u.pqcMechanisms.join(', ')
    : 'post-quantum replacements under standardisation'
  const shows = broken
    ? `Maps the published cryptographic profile for ${u.useCaseLabel}: today it relies on ${classical}, which a future quantum computer could break, with ${pqc} as the target replacement (${u.migrationStatus} status).`
    : u.migrationStatus === 'production'
      ? `Maps ${u.useCaseLabel} as already moved to ${pqc} in production, replacing ${classical}.`
      : `Maps ${u.useCaseLabel} using ${classical}, with no quantum-broken public-key mechanism listed in this record.`

  const limits =
    'This summarises a representative industry service from published standards and Hub records. It does not inspect your organisation’s deployed systems, vendor firmware, key lifecycles, or compliance scope.'

  const protocolHint = u.protocolsCurrent.length
    ? `Inventory where ${u.protocolsCurrent.slice(0, 3).join(', ')} run in your estate using your own discovery or CBOM scanner, `
    : 'Inventory which systems and vendors deliver this service using your own asset and CBOM tools, '
  const withYourTools =
    u.migrationStatus === 'production'
      ? `${protocolHint}verify that production endpoints actually negotiate ${pqc}, and confirm rollback and certificate-rotation monitoring.`
      : `${protocolHint}ask vendors for concrete ${pqc} roadmap dates and FIPS/certification status, and validate interoperability in your own test environment.`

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
