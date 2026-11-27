// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Related slot (V8) adapter: one place that turns a record's links in the knowledge file into
 * the rows of the related panel. Every record viewer reads it (threats, products, library,
 * timeline, community, patents and the rest), so no page keeps its own list of related links.
 *
 * - Links go out and in; an inactive record is left out; each record shows once.
 * - A row carries its `relation` name and, for a pair the owner approved (D12), the sentence. A
 *   pair without approval shows its type chip and no sentence (`RelatedPanel` checks the flag again).
 * - `useRelatedRecords(tag)` loads the file once and returns the rows and the relation table.
 */
import * as React from 'react'
import { loadKnowledgeReader, type KnowledgeReader } from '@/services/knowledge/knowledgeReader'
import type { RelatedItem } from './RelatedPanel'
import { relationApproved, relationSentence, type RelationTable } from './relationPhrase'

/** The knowledge file's `relations` section, read as the table the panel and the phrase helpers take. */
export function relationTableOf(reader: KnowledgeReader): RelationTable {
  return reader.core.relations as RelationTable
}

/** The related records of one tag: links out and in, active records only, each once. */
export function relatedFromLinks(reader: KnowledgeReader, tag: string, max = 50): RelatedItem[] {
  const relations = relationTableOf(reader)
  // A page may hold the record under its own id (a threat is `AERO-001` on the page, `THR:AERO-001` in the file).
  const found = reader.lookup(tag)
  const own = found.found ? found.record.id : tag
  const { out, in: incoming } = reader.linksOf(own)
  const items: RelatedItem[] = []
  const seen = new Set<string>([tag, own])
  const add = (otherTag: string, rel: string, forward: boolean) => {
    if (seen.has(otherTag) || items.length >= max) return
    const other = reader.get(otherTag)
    if (!other || other.active === false) return
    seen.add(otherTag)
    // A sentence is built only for a relation whose pair is approved (D12).
    const phrase = relationApproved(relations, rel)
      ? (relationSentence(
          relations,
          rel,
          forward ? 'forward' : 'inverse',
          forward ? 'This record' : other.label,
          forward ? other.label : 'this record'
        ) ?? undefined)
      : undefined
    items.push({ tag: other.id, title: other.label, type: other.type, relation: rel, phrase })
  }
  for (const l of out) add(l[2], l[1], true)
  for (const l of incoming) add(l[0], l[1], false)
  return items
}

export interface RelatedRecords {
  /** The rows, or null while the file loads (or when it could not load: the slot then shows its empty line). */
  items: RelatedItem[] | null
  relations: RelationTable | undefined
}

/** The related rows of one tag, from the knowledge file (loaded once for the whole app). */
export function useRelatedRecords(tag: string | null, enabled = true): RelatedRecords {
  const [state, setState] = React.useState<{ tag: string; reader: KnowledgeReader | null } | null>(
    null
  )
  React.useEffect(() => {
    if (!tag || !enabled) return
    let cancelled = false
    const failed = () => !cancelled && setState({ tag, reader: null })
    try {
      loadKnowledgeReader()
        .then((reader) => !cancelled && setState({ tag, reader }))
        .catch(failed)
    } catch {
      failed()
    }
    return () => {
      cancelled = true
    }
  }, [tag, enabled])
  return React.useMemo(() => {
    if (!tag || !enabled || state?.tag !== tag) return { items: null, relations: undefined }
    if (!state.reader) return { items: [], relations: undefined }
    try {
      return {
        items: relatedFromLinks(state.reader, tag),
        relations: relationTableOf(state.reader),
      }
    } catch {
      // A related list that cannot be read must never break the record: the slot shows its empty line.
      return { items: [], relations: undefined }
    }
  }, [state, tag, enabled])
}
