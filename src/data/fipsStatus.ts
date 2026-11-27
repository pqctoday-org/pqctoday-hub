// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The catalogue's FIPS status (UX grammar D8): one of five fixed words, read from the product's own
 * `fips_status` column. The free text in `fips_validated` stays as the evidence. Until a product has the
 * column filled (blank cell, or a column an older file does not have), the reader shows the first
 * sentence of the text and "…", never a guessed word.
 */
export const FIPS_STATUSES = [
  'Validated',
  'Algorithm only (CAVP)',
  'In process',
  'None',
  'Not stated',
] as const

export type FipsStatus = (typeof FIPS_STATUSES)[number]

/** The status named by a cell, or undefined for a blank or any other word (never guessed). */
export function parseFipsStatus(raw: string | undefined | null): FipsStatus | undefined {
  const t = (raw ?? '').trim()
  return (FIPS_STATUSES as readonly string[]).includes(t) ? (t as FipsStatus) : undefined
}

/** The first sentence of the evidence text, or '' for a blank text. */
export function fipsFirstSentence(text: string | undefined | null): string {
  const t = (text ?? '').replace(/\s+/g, ' ').trim()
  if (!t) return ''
  const m = /^(.+?[.!?])(\s|$)/.exec(t)
  return (m ? m[1] : t).trim()
}

/**
 * What the product's FIPS chip says: the status word when the column holds one, else the first
 * sentence of the text followed by "…" (`partial: true`), else nothing.
 */
export function fipsChipText(item: {
  fipsStatus?: FipsStatus
  fipsValidated?: string
}): { text: string; partial: boolean } | null {
  if (item.fipsStatus) return { text: item.fipsStatus, partial: false }
  const first = fipsFirstSentence(item.fipsValidated)
  return first ? { text: `${first} …`, partial: true } : null
}

/** The registry chip for a status (category pills take any text, so the registry stays at ten families). */
export function fipsStatusChip(status: FipsStatus): { family: 'category'; word: string } {
  return { family: 'category', word: `FIPS: ${status}` }
}
