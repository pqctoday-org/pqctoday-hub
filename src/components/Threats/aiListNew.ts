// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The AI list as a whole came in with one release, so a New mark on every case would tell nothing:
 * one line says it instead. The line goes away by itself, so no later release can forget it.
 */
import { formatDate } from '@/lib/format'

export const AI_LIST_ADDED = '2027-01-01'
const NEW_FOR_DAYS = 30

/** "This list is new: it was added in Jan 2027.", or null once the list is no longer new. */
export function aiListNewLine(now: Date = new Date()): string | null {
  const age = (now.getTime() - new Date(`${AI_LIST_ADDED}T00:00:00`).getTime()) / 86_400_000
  if (age >= NEW_FOR_DAYS) return null
  return `This list is new: it was added in ${formatDate(AI_LIST_ADDED, 'month')}.`
}
