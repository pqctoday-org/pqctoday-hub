// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions the revision views' "Ask Assistant" buttons ask. The Assistant does not hold the revision log, so a
 * button asks about the record the history is of, in the shape of one of the Assistant's intent examples (the rule in
 * `src/services/assistant/askFromPage.ts`). Their tests ask the real engine (`src/services/assistant/revisionQuestion.test.ts`).
 */

/**
 * The revision history of one record (the drilldown opened from a lesson, a framework, a product or a timeline event):
 * a lesson is asked as learning, a framework as rules, anything else by its bare name.
 */
export function revisionHistoryQuestion(
  domain: string,
  entityId: string,
  entityLabel: string
): string {
  // A lesson's label is "<title> · <module id>": the title alone is the name.
  const suffix = ` · ${entityId}`
  const name = (
    entityLabel.endsWith(suffix) ? entityLabel.slice(0, -suffix.length) : entityLabel
  ).trim()
  if (domain === 'module') return `Where can I learn about ${name}?`
  if (domain === 'compliance') return `What does ${name} require?`
  return name
}

/**
 * One revision of the revision log. When it changed exactly one lesson or one Playground tool, the button asks about that
 * lesson or tool; otherwise there is no single subject the Assistant knows, and the button only opens the chat (null).
 */
export function revisionAssistantQuestion(
  revision: { domain: string; record_ids?: string[] | null },
  labelOf: (id: string) => string | undefined
): string | null {
  const ids = revision.record_ids ?? []
  if (ids.length !== 1) return null
  const name = labelOf(ids[0])?.trim()
  if (!name) return null
  if (revision.domain === 'module') return `Where can I learn about ${name}?`
  if (revision.domain === 'tool') return `Where can I try ${name}?`
  return null
}
