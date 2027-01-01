// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The words that find an algorithm besides its own name: the name it had before it was
 * standardized (Kyber for ML-KEM), another name the same curve or cipher goes by, and the number of
 * the standard it is published in ("FIPS 204", "fips-204", "FIPS204"). Shared by the Transition
 * Guide and the Detailed Comparison, so both find the same things.
 */

interface OtherNames {
  /** Finds the algorithm in a name, alone or inside a composite ("X25519MLKEM768"). */
  match: RegExp
  /** What a reader may type. `size` is the number in the name ("768"), when there is one. */
  names: (size: string | undefined) => string[]
  /** The family's current name and its old one, for the line that explains a match. */
  renamed?: { from: string; to: string }
  /** The standard it is published in. */
  standard?: string
}

const DILITHIUM_MODE: Record<string, string> = { '44': '2', '65': '3', '87': '5' }

const OTHER_NAMES: readonly OtherNames[] = [
  {
    match: /ML-?KEM-?(\d+)?/i,
    names: (size) => ['CRYSTALS-Kyber', ...(size ? [`Kyber${size}`, `Kyber-${size}`] : [])],
    renamed: { from: 'Kyber', to: 'ML-KEM' },
    standard: 'FIPS 203',
  },
  {
    match: /ML-?DSA-?(44|65|87)?/i,
    names: (size) => {
      // eslint-disable-next-line security/detect-object-injection -- size is one of three matched numbers
      const mode = size ? DILITHIUM_MODE[size] : undefined
      return ['CRYSTALS-Dilithium', ...(mode ? [`Dilithium${mode}`, `Dilithium-${mode}`] : [])]
    },
    renamed: { from: 'Dilithium', to: 'ML-DSA' },
    standard: 'FIPS 204',
  },
  {
    match: /SLH-?DSA/i,
    names: () => ['SPHINCS+', 'SPHINCS'],
    renamed: { from: 'SPHINCS+', to: 'SLH-DSA' },
    standard: 'FIPS 205',
  },
  {
    match: /FN-?DSA-?(\d+)?/i,
    names: (size) => ['Falcon', ...(size ? [`Falcon-${size}`, `Falcon${size}`] : [])],
    renamed: { from: 'Falcon', to: 'FN-DSA' },
    standard: 'FIPS 206',
  },
  { match: /\b3DES\b/i, names: () => ['Triple DES', 'Triple-DES', 'TDES', 'TDEA'] },
  { match: /\bAES\b/i, names: () => ['Rijndael'] },
  { match: /\bP-?256\b/i, names: () => ['secp256r1', 'prime256v1'] },
  { match: /\bP-?384\b/i, names: () => ['secp384r1'] },
  { match: /\bP-?521\b/i, names: () => ['secp521r1'] },
]

/** Former and other names of every algorithm in `text`, and the standard each is published in. */
export function otherNamesOf(text: string): string[] {
  return OTHER_NAMES.flatMap(({ match, names, standard }) => {
    const found = text.match(match)
    return found ? [...names(found[1]), ...(standard ? [standard] : [])] : []
  })
}

/** A standard's number, however it is typed: "FIPS 204", "fips204", "FIPS PUB 204", "SP 800-208". */
const STANDARD_IN_QUERY = /\b(fips|sp|rfc|ir)(?:\s+pub)?[\s-]*(\d[\d-]*)/gi

/** "FIPS-204" and "FIPS PUB 204" both read "fips 204". */
function plainStandards(text: string): string {
  return ` ${text.toLowerCase().replace(STANDARD_IN_QUERY, (_, body: string, no: string) => `${body} ${no}`)}`
}

export interface AlgorithmQuery {
  /** Standards named in the query ("fips 204"), each matched as one phrase. */
  standards: string[]
  /** The other words, in lower case. */
  words: string[]
}

/** Splits a search into the standards it names and its other words. */
export function parseAlgorithmQuery(q: string): AlgorithmQuery {
  const standards: string[] = []
  const rest = q.replace(STANDARD_IN_QUERY, (_, body: string, no: string) => {
    standards.push(`${body} ${no}`.toLowerCase().replace(/-$/, ''))
    return ' '
  })
  return { standards, words: rest.toLowerCase().split(/\s+/).filter(Boolean) }
}

/** "204" is a whole number, never a part of "2048"; any other word may be a part of a name. */
function wordIn(word: string, field: string): boolean {
  if (!/^\d{3,}$/.test(word)) return field.includes(word)
  for (let at = field.indexOf(word); at !== -1; at = field.indexOf(word, at + 1)) {
    const before = at === 0 ? '' : field[at - 1]
    const after = field[at + word.length] ?? ''
    if (!/\d/.test(before) && !/\d/.test(after)) return true
  }
  return false
}

/** True when every standard and every word of the search is in at least one field. */
export function matchesAlgorithmQuery(q: string, fields: readonly string[]): boolean {
  const { standards, words } = parseAlgorithmQuery(q)
  const plain = fields.map(plainStandards)
  return (
    standards.every((s) => plain.some((f) => f.includes(` ${s}`))) &&
    words.every((w) => plain.some((f) => wordIn(w, f)))
  )
}

/** The old name a reader typed and the name it has now, for the filter that shows the search. */
export function renamedIn(q: string): { from: string; to: string } | null {
  const text = q.toLowerCase()
  return (
    OTHER_NAMES.find(
      (n) => n.renamed && text.includes(n.renamed.from.toLowerCase().replace('+', ''))
    )?.renamed ?? null
  )
}

/**
 * True for a search that names one thing exactly (a standard's number or a former name). Loosely
 * related rows would only blur such a list.
 */
export function isExactQuery(q: string): boolean {
  return parseAlgorithmQuery(q).standards.length > 0 || renamedIn(q) !== null
}
