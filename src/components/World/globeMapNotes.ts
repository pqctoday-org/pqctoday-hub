// SPDX-License-Identifier: AGPL-3.0-only
// What a place's sources state, and nothing else. Some records carry a note on how the map's places
// were chosen where a source's statement belongs: globeMapNotes.json lists those wordings, and no
// reader sees them. The Globe page is built with the same list and the same rule.
import { evidenceState, worldSources } from '@/data/worldSourcesData'
import ours from './globeMapNotes.json'
import ourTranslations from './globeQuoteTranslations.json'

const LONGEST_QUOTE = 260

const oneLine = (text: string): string =>
  text
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' · ')

/** The record's line without our own notes; empty when the line was only a note. */
export const withoutMapNotes = (text: string): string =>
  ours.notes.reduce((left, note) => left.replace(note, ''), text).trim()

const cut = (text: string): string =>
  [...text].length <= LONGEST_QUOTE
    ? text
    : `${[...text]
        .slice(0, LONGEST_QUOTE)
        .join('')
        .replace(/\s+\S*$/, '')}…`

/** Our English translation of a quote in another language. */
export interface QuoteTranslation {
  /** The quote's language code, for screen readers: "pt". */
  lang: string
  /** The language's name in English: "Portuguese". */
  language: string
  english: string
}

/** Translations by quote, so a quote that changes never keeps an old translation. */
export const translationsByQuote = (
  entries: (QuoteTranslation & { quote: string })[]
): Map<string, QuoteTranslation> =>
  new Map(
    entries.map(({ quote, lang, language, english }) => [
      oneLine(quote),
      { lang, language, english },
    ])
  )

const translations = translationsByQuote(ourTranslations.translations)

/** The translation of a source's quote; nothing for a quote in English. */
export const translationOf = (quote: string): QuoteTranslation | undefined =>
  translations.get(oneLine(quote))

let quotes: Map<string, string> | undefined
/** The fullest sentence found in one of the record's own sources. */
function quoteOf(recordId: string): string | undefined {
  if (!quotes) {
    quotes = new Map()
    for (const source of worldSources) {
      const quote = oneLine(source.quote)
      if (!source.quoteFound || source.role === 'evaluation' || !quote) continue
      if ([...quote].length > [...(quotes.get(source.recordId) ?? '')].length)
        quotes.set(source.recordId, quote)
    }
  }
  return quotes.get(recordId)
}

/** What the sources say about a record: its statement when a found quote backs it, else a quote. */
export function sourceStatement(
  recordId: string,
  claim: string
): { says?: string; quote?: string; translation?: QuoteTranslation } {
  const says = evidenceState(recordId) === 'verified' ? withoutMapNotes(claim) : ''
  if (says) return { says }
  const quote = quoteOf(recordId)
  if (!quote) return {}
  const translation = translationOf(quote)
  return {
    quote: cut(quote),
    ...(translation && { translation: { ...translation, english: cut(translation.english) } }),
  }
}
