// SPDX-License-Identifier: AGPL-3.0-only
/**
 * `?open=<tag>` on /compliance (URL contract, handoff 3.2). One key opens one record; the tag's
 * prefix says its record type (`recordTypes`): a framework (`CMP:`), a certificate (`CERT:`) or a
 * product (`PRD:`). The page's own keys stay as they are: `?framework=<id>`, `?cert=<id>` and, for
 * a product, the bare `?open=<product id>` (and the old `?prod=`) keep working.
 */

export type OpenKind = 'framework' | 'certificate' | 'product'

export interface OpenTarget {
  kind: OpenKind
  /** A framework id, a product id, or for a certificate the tag's own id part (the record is found by its tag). */
  id: string
  /** The value as it was in the address. */
  tag: string
}

/** The tag prefix of each record type this page opens, and what the page opens it as. */
const TYPE_OF_PREFIX: readonly { prefix: string; type: string; kind: OpenKind }[] = [
  { prefix: 'CMP:', type: 'framework', kind: 'framework' },
  { prefix: 'CERT:', type: 'certification', kind: 'certificate' },
  { prefix: 'PRD:', type: 'product', kind: 'product' },
]

/**
 * What `?open=` names. A value with no tag prefix is a product id (what the key meant before); a
 * tag of a type this page cannot open (a library document, a threat) names nothing here.
 */
export function resolveOpenParam(value: string | null | undefined): OpenTarget | null {
  const tag = (value ?? '').trim()
  if (!tag) return null
  const found = TYPE_OF_PREFIX.find(({ prefix }) => tag.startsWith(prefix))
  if (found) return { kind: found.kind, id: tag.slice(found.prefix.length), tag }
  // A bare id is a product; a tag with another prefix is not a record of this page.
  return /^[A-Za-z][A-Za-z0-9]*:/.test(tag) ? null : { kind: 'product', id: tag, tag }
}
