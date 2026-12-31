// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where a use case's source line leads. The line names a document, so its link opens that document's
 * Library record and nothing else: a record found by the cited address, or by the document's own
 * number, wins over a record that is only related to it. When the Library does not hold the named
 * document, the link goes to the source's own address, marked as external; a related record is offered
 * beside it under its own title. A list or search page is never a source.
 */
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { libraryData, resolveCitedLibraryItem, type LibraryItem } from '@/data/libraryData'
import { normalizeUrlKey, resolveLibraryRef } from './libraryRef'

const activeRecords = new Map<string, LibraryItem>()
const addRecord = (item: LibraryItem): void => {
  activeRecords.set(item.referenceId, item)
  item.children?.forEach(addRecord)
}
libraryData.forEach(addRecord)

/**
 * The active Library record a citation lands on. A record that moved to the product catalog opens a
 * product page, not the document, so it does not count.
 */
export function activeLibraryRecord(ref: string): LibraryItem | undefined {
  const item = resolveCitedLibraryItem(ref)
  return item && activeRecords.get(item.referenceId)
}

const STOP_WORDS = new Set(
  'the a an of and for to in on with by from its version release final draft standard standards specification document security'.split(
    ' '
  )
)

const words = (text: string): string[] =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .split(/[^a-z0-9.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, '').replace(/^v(?=\d)/, ''))
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))

/** The document numbers in a label ("RFC 9941" → 9941, "TS 119 312" → 119312); years are not numbers. */
export function documentNumbers(text: string): string[] {
  const found = new Set<string>()
  const re =
    /\b(?:RFC|FIPS(?:\s+PUB)?|NIST\s+IR|NISTIR|IR|SP|ISO(?:\/(?:SAE|IEC))?|IEC|TS|TR|EN|CFR\s+Part|CFR|Part|EIP|BIP|CIP|Doc)[\s-]*(\d{3} \d{3}|\d[\d.-]*\d|\d)/gi
  for (const m of text.matchAll(re)) {
    const digits = m[1].replace(/[^\d]/g, '')
    if (digits.length >= 3) found.add(digits)
  }
  return [...found]
}

/** True when a Library record is the document the label names. */
export function recordIsNamedDocument(
  label: string,
  item: Pick<LibraryItem, 'referenceId' | 'documentTitle'>
): boolean {
  if (label.trim().toLowerCase() === item.documentTitle.trim().toLowerCase()) return true
  // "PKCS#11 v3.2 Specification / NIST SP 800-227" names two documents; the record may be either.
  const parts = label.split(/\s[/+]\s/)
  if (parts.length > 1) return parts.some((part) => recordIsNamedDocument(part, item))
  // A body's "Standards" or "Guidelines" in general is not one document.
  if (/\b(?:standards|guidelines)$/i.test(label.trim())) return false
  // Guidance about a standard carries its number but is another document.
  const guidance = /\bimplementation guidance\b/i
  if (guidance.test(item.documentTitle) && !guidance.test(label)) return false
  const recordText = `${item.documentTitle} ${item.referenceId}`
  const numbers = documentNumbers(label)
  if (numbers.length > 0) {
    const recordDigits = recordText.replace(/[^\d]+/g, '')
    return numbers.some((n) => recordDigits.includes(n))
  }
  const wanted = new Set(words(label))
  if (wanted.size === 0) return false
  const has = new Set(words(recordText))
  let hits = 0
  for (const w of wanted) if (has.has(w)) hits += 1
  return hits / wanted.size >= 0.6
}

export type LandscapeSource =
  /** The Library holds the named document. */
  | { kind: 'document'; label: string; record: LibraryItem }
  /**
   * The Library does not hold it: the source's own address, outside the Hub. `related` is the row's
   * own Library record when it is another document, offered under its own title.
   */
  | { kind: 'external'; label: string; href: string; related?: LibraryItem }
  /** Neither a record nor an address of its own: the name alone. */
  | { kind: 'text'; label: string; related?: LibraryItem }

/** The source's own page. A bare site address ("https://example.org/") is no document's address. */
function ownAddress(url: string): string | undefined {
  const href = url.trim()
  return normalizeUrlKey(href) !== null ? href : undefined
}

export function landscapeSource(
  uc: Pick<IndustryUseCase, 'mainSource' | 'sourceUrl' | 'sourceLibraryRef'>
): LandscapeSource {
  const label = uc.mainSource
  const declared = uc.sourceLibraryRef ? activeLibraryRecord(uc.sourceLibraryRef) : undefined
  if (declared) {
    const address = normalizeUrlKey(uc.sourceUrl)
    const sameAddress = address !== null && address === normalizeUrlKey(declared.downloadUrl)
    if (sameAddress || recordIsNamedDocument(label, declared))
      return { kind: 'document', label, record: declared }
  }
  const found = resolveLibraryRef(label, uc.sourceUrl)
  const record = found ? activeLibraryRecord(found) : undefined
  if (record) return { kind: 'document', label, record }
  const href = ownAddress(uc.sourceUrl)
  return href
    ? { kind: 'external', label, href, related: declared }
    : { kind: 'text', label, related: declared }
}

/** The documents behind a row's algorithm claims, minus those the card already lists. */
export function evidenceDocuments(
  refs: readonly string[],
  alreadyShown: ReadonlySet<string>
): LibraryItem[] {
  const out = new Map<string, LibraryItem>()
  for (const ref of refs) {
    const item = activeLibraryRecord(ref)
    if (item && !alreadyShown.has(item.referenceId)) out.set(item.referenceId, item)
  }
  return [...out.values()]
}
