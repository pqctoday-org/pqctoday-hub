// SPDX-License-Identifier: AGPL-3.0-only
// Where a visitor goes next from a service in the World: the lesson, the hands-on tools, the products
// and the source document its Industry Landscape record already names. Nothing is matched by guess:
// an id the site does not hold is left out.
import { libraryHref } from '@/components/Algorithms/libraryRef'
import { routeKeyOfTool } from '@/components/Playground/toolFrame/toolMeta'
import type { IndustryUseCase } from '@/data/industryLandscapeData'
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
