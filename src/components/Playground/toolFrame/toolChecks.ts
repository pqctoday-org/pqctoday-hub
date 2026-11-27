// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions of a Playground tool's "Check yourself" card (slot T10), read from the tool
 * questions the Hub already holds (`toolExercises.ts`, `toolTransferExercises.ts`). The options
 * keep the stable per-tool order `presentExercise` gives them.
 */
import type { CheckQuestion } from '@/components/grammar'
import { TOOL_EXERCISES } from '@/data/toolExercises'
import { TOOL_TRANSFER_EXERCISES } from '@/data/toolTransferExercises'
import { presentExercise } from '@/components/shared/ToolExercise'

export function toolCheckQuestions(toolId: string): CheckQuestion[] {
  /* eslint-disable security/detect-object-injection -- toolId comes from the route table */
  const own = TOOL_EXERCISES[toolId] ?? []
  const transfer = TOOL_TRANSFER_EXERCISES[`playground/${toolId}`]
  /* eslint-enable security/detect-object-injection */
  const list = transfer ? [...own, transfer] : own
  return list.map((ex, qi) => {
    const shown = presentExercise(toolId, qi, ex)
    return {
      id: `${toolId}-q${qi + 1}`,
      prompt: ex.prompt,
      options: shown.options.map((label, i) => ({ id: `o${i}`, label })),
      correctId: `o${shown.answer}`,
      explanation: ex.why,
    }
  })
}
