// SPDX-License-Identifier: AGPL-3.0-only
import type { ReactNode } from 'react'
import type { AssistantIntent, AssistantRow } from '@/services/assistant/contract'
import type { PreparedAnswer, RenderableAnswer } from '../answerRules'
import * as R from './Recipes'

/** The recipe of each intent (handoff 8.1). The two tool intents share one recipe. */
export const RECIPE_BY_INTENT: Record<AssistantIntent, (a: R.RecipeArgs) => ReactNode> = {
  name: R.NameCard,
  broad: R.OverviewBanner,
  concept: R.GlossaryBlock,
  fact: R.DirectAnswerRecipe,
  list: R.CompactCountHeader,
  compare: R.CompareTable,
  currency: R.StatusBanner,
  dates: R.LaneTimeline,
  rules: R.MandateSummary,
  risk: R.RiskFactRow,
  learning: R.LearningPathStrip,
  business_tool: R.ToolCallout,
  technical_tool: R.ToolCallout,
  planning: R.PhaseStrip,
  products: R.ProductSummaryRow,
  source_document: R.DocumentCitationBlock,
  people: R.PersonCard,
  site: R.PageOrReleaseBlock,
  not_fact: R.NotAFactNoteBlock,
}

/** Intents whose recipe draws the direct answer itself. For any other intent a direct answer is still shown, by the fact recipe. */
const DRAWS_DIRECT: readonly AssistantIntent[] = ['fact', 'currency', 'dates']

/**
 * The header of an answer for its intent, or `null` when the answer has no recipe or cannot fill it (the card then keeps its
 * 4.228.0 header). An answer that carries a module's own text box also keeps it, so the card never grows past its budget.
 */
export function recipeHeaderFor(
  answer: RenderableAnswer,
  p: PreparedAnswer,
  phone: boolean,
  onOpen: (row: AssistantRow) => void
): ReactNode {
  if (p.state === 'not-held' || p.state === 'choices' || p.passage) return null
  const intent = answer.intent
  const recipe =
    p.direct && !DRAWS_DIRECT.includes(intent) ? R.DirectAnswerRecipe : RECIPE_BY_INTENT[intent]
  return recipe ? recipe({ p, answer, phone, onOpen }) : null
}
