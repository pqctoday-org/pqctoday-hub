// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The sentence for a link between two records (UX grammar v2.1, I4 and D12). A sentence is built from the relation's forward
 * or inverse wording in the knowledge file, and only when the owner has approved that pair: `relations[rel].approved === true`.
 * A pair without the flag, or a relation the file does not hold, gives no sentence and the link shows as a chip alone.
 * Pure: no React.
 */

/** What the knowledge file's `relations` section holds for one relation (the wording and the approval flag). */
export interface RelationWording {
  forward?: string
  inverse?: string
  approved?: unknown
}

export type RelationTable = Record<string, RelationWording | undefined>

/** True only for a pair the owner approved. Any other value of the flag (absent, "yes", 1) is not approval. */
export function relationApproved(
  relations: RelationTable | undefined,
  rel: string | undefined
): boolean {
  if (!relations || !rel || !Object.prototype.hasOwnProperty.call(relations, rel)) return false
  return relations[rel]?.approved === true
}

/**
 * The sentence for `rel` read from `a` to `b` (`forward`) or from `b` to `a` (`inverse`), with `{a}` and `{b}` filled in, or
 * `null` when the pair is not approved or has no wording for that direction.
 */
export function relationSentence(
  relations: RelationTable | undefined,
  rel: string | undefined,
  direction: 'forward' | 'inverse',
  a: string,
  b: string
): string | null {
  if (!relationApproved(relations, rel)) return null
  const template = relations?.[rel as string]?.[direction]
  if (typeof template !== 'string' || !template.includes('{a}') || !template.includes('{b}'))
    return null
  return template.split('{a}').join(a).split('{b}').join(b)
}
