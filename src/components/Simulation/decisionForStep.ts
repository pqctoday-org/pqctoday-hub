// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A framework step asks its question once, then has several tasks. This says how the question was
 * answered on an earlier task of the same step, so a later task does not ask it again. A wrong
 * answer counts: the player saw the sound move and went on to finish that task.
 */
export function decisionForStep(
  attempts: Readonly<Record<string, { correct: boolean }>>,
  /** Key prefix shared by every task of the step. */
  stepPrefix: string,
  /** The task on screen. Its own wrong attempt is still being shown, so it is not "earlier". */
  currentKey: string
): 'right' | 'wrong' | null {
  const earlier = Object.entries(attempts).filter(
    ([key, a]) => key.startsWith(stepPrefix) && (a.correct || key !== currentKey)
  )
  if (earlier.length === 0) return null
  return earlier.some(([, a]) => a.correct) ? 'right' : 'wrong'
}
