// SPDX-License-Identifier: AGPL-3.0-only

/** Which record a name opens in the knowledge model (its tag), or undefined when it opens none or several. */
export type NameLookup = (name: string) => string | undefined

/**
 * The record viewer's "Ask Assistant" question, made to name this record exactly. A button's question names the record by
 * its title (the first of `titles` the question contains); when the knowledge model reads that title as another record, or as several, the title is replaced by the
 * first other name that opens this record: its reference (the tag without its kind, `LIB:<ref>` → `<ref>`), then the tag
 * itself. A question that does not contain the title, or a title that already opens the record, is kept as it is.
 */
export function askAboutRecord(
  question: string,
  titles: readonly (string | null | undefined)[],
  tag: string,
  lookup: NameLookup
): string {
  const name = titles.map((t) => (t ?? '').trim()).find((t) => t && question.includes(t))
  if (!name || lookup(name) === tag) return question
  const ref = tag.includes(':') ? tag.slice(tag.indexOf(':') + 1).trim() : ''
  const better = [ref, tag].find((n) => n && lookup(n) === tag)
  return better ? question.replace(name, better) : question
}

/** A `NameLookup` over the knowledge reader: the one record a name opens, by tag, former id, name or address. */
export function readerNameLookup(reader: {
  lookup(name: string): { found: true; record: { id: string } } | { found: false }
}): NameLookup {
  return (name) => {
    const hit = reader.lookup(name)
    return hit.found ? hit.record.id : undefined
  }
}
