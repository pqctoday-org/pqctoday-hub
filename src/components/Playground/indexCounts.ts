// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The counts on the Playground index (UX grammar v2.1, section 5.2 row 29), all read from the
 * Playground route table (`toolFrame/toolMeta.ts`) and the tool registry, never typed in: how many
 * tools there are, how many run in the browser and how many are sandbox scenarios, how many full
 * playgrounds there are beside them, and which "How it runs" words each category holds.
 *
 * Facts only. The words come from the chip registry.
 */
import type { ChipWord } from '@/components/grammar'
import { WORKSHOP_TOOLS, type WorkshopCategory, type WorkshopTool } from './workshopRegistry'
import { FEATURE_PLAYGROUNDS, indexCategoryOf } from './cryptoLabMeta'
import { isEnvironmentTool } from './cryptoLabTaxonomy'
import { playgroundToolMeta } from './toolFrame/toolMeta'

export type HowItRunsWord = ChipWord<'howItRuns'>

/** The tools the index lists: every registry tool except the environment cards. */
export const INDEX_TOOLS: readonly WorkshopTool[] = WORKSHOP_TOOLS.filter(
  (t) => !isEnvironmentTool(t.id)
)

/** A tool is a sandbox scenario when its route-table row says so. */
const isSandboxRoute = (tool: WorkshopTool) =>
  playgroundToolMeta(tool.id)?.archetype === 'sandboxScenario'

/** The order the words are listed in, the order of the chip registry. */
const WORD_ORDER: readonly HowItRunsWord[] = [
  'Real cryptography',
  'Protocol model',
  'Calculator',
  'Simulation',
  'Sandbox only',
]

export interface PlaygroundIndexCounts {
  /** Every tool on the index. */
  tools: number
  /** The tools that run in the browser. */
  inBrowser: number
  /** The sandbox scenarios. */
  sandbox: number
  /** Full playground pages that are not one tool of the list (Interactive, HSM, KMIP, Developer Sandbox). */
  fullPlaygrounds: number
}

/** The routes of the tools on the index, and of every full playground page. */
function allRoutes(): string[] {
  return Array.from(
    new Set([
      ...FEATURE_PLAYGROUNDS.map(({ to }) => to),
      ...INDEX_TOOLS.map((t) => `/playground/${t.id}`),
    ])
  )
}

export function playgroundIndexCounts(): PlaygroundIndexCounts {
  const sandbox = INDEX_TOOLS.filter(isSandboxRoute).length
  return {
    tools: INDEX_TOOLS.length,
    inBrowser: INDEX_TOOLS.length - sandbox,
    sandbox,
    fullPlaygrounds: allRoutes().length - INDEX_TOOLS.length,
  }
}

/** The "How it runs" words the tools of one index category carry, in registry order. */
export function howItRunsWordsOf(category: WorkshopCategory): HowItRunsWord[] {
  const found = new Set<HowItRunsWord>()
  for (const tool of INDEX_TOOLS) {
    if (indexCategoryOf(tool.category) !== category) continue
    const word = playgroundToolMeta(tool.id)?.howItRuns
    if (word) found.add(word)
  }
  return WORD_ORDER.filter((word) => found.has(word))
}

/** How many index tools sit in a category, and how many of those are sandbox scenarios. */
export function categoryCounts(category: WorkshopCategory): { tools: number; sandbox: number } {
  const inCategory = INDEX_TOOLS.filter((t) => indexCategoryOf(t.category) === category)
  return { tools: inCategory.length, sandbox: inCategory.filter(isSandboxRoute).length }
}
