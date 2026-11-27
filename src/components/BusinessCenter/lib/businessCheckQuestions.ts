// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The "Check yourself" questions of a Business tool (slot T10), from the per-tool exercises in
 * src/data/businessToolExercises.ts and the transfer exercises. The questions, options and
 * reasons are the existing ones; the options keep their stable per-tool rotation so the correct
 * choice does not always come first.
 */
import type { CheckQuestion } from '@/components/grammar'
import { BUSINESS_TOOL_EXERCISES } from '@/data/businessToolExercises'
import { TOOL_TRANSFER_EXERCISES } from '@/data/toolTransferExercises'
import { presentExercise } from '@/components/shared/ToolExercise'

export function businessCheckQuestions(toolId: string): CheckQuestion[] {
  /* eslint-disable security/detect-object-injection -- toolId is a registry id */
  const list = BUSINESS_TOOL_EXERCISES[toolId] ?? []
  const transfer = TOOL_TRANSFER_EXERCISES[`business/${toolId}`]
  /* eslint-enable security/detect-object-injection */
  const all = transfer ? [...list, transfer] : list
  return all.map((exercise, qi) => {
    const shown = presentExercise(toolId, qi, exercise)
    return {
      id: `${toolId}-q${qi}`,
      prompt: exercise.prompt,
      options: shown.options.map((label, i) => ({ id: `o${i}`, label })),
      correctId: `o${shown.answer}`,
      explanation: exercise.why,
    }
  })
}
