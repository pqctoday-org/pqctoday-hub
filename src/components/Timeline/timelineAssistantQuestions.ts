// SPDX-License-Identifier: AGPL-3.0-only
import type { TimelineEvent, TimelinePhase } from '@/types/timeline'

/**
 * The Timeline's "Ask Assistant" questions, in the Assistant's name format: the bare title opens the record's card.
 * Measured on 11 Dec 2026 over every active timeline record, asked from its own page: every answer named that record,
 * against fewer for "When is <title>?" (fact) or "What does <title> require?" (rules).
 */
export function timelineEventAssistantQuestion(event: Pick<TimelineEvent, 'title'>): string {
  return event.title.trim()
}

/**
 * A Gantt row's question: the row's title, which is its first event's title, so the answer is about that event. The former
 * "How did the ... phase advance PQC adoption?" named the row's event in about half the rows, and never as a fact.
 */
export function ganttPhaseAssistantQuestion(phase: Pick<TimelinePhase, 'title'>): string {
  return phase.title.trim()
}
