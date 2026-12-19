// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Answers "which cryptographic libraries support PQC?" and the same kind of question about a few other product kinds
 * with a list, from the Migrate product catalogue.
 *
 * The catalogue's products are already in the knowledge file the Assistant holds (`PRD:` records with the category and
 * the PQC-support entry the catalogue records), so this reader adds no data of its own. It states only what a row
 * states: the product's name and its PQC-support entry as recorded. A product is listed when that entry starts with
 * "Yes"; a question that names an algorithm lists the products whose recorded entry (or recorded algorithm list) names it.
 *
 * It answers only questions that ask for a list. A question about choosing, comparing or validating, or one that
 * asks what something is, keeps its own answer.
 */
import type { AssistantComparison } from '../contract'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'

interface Subject {
  /** How the list is named in the answer. */
  label: string
  /** The question's word for it. */
  noun: RegExp
  /** The catalogue categories it covers (the `category_name` of a product). */
  categories: readonly string[]
  /** The Migrate page's domain for these categories (`/migrate?domain=`). */
  domain: string
}

/**
 * Product kinds this reader serves. Each is one catalogue category, or two for libraries, and the question's noun
 * names it without doubt. Kinds whose noun is also an ordinary word, or that mix several categories (hardware,
 * operating systems, "tools"), are left to the other answers.
 */
export const LIST_SUBJECTS: readonly Subject[] = [
  {
    label: 'cryptographic libraries',
    noun: /\blibraries\b/i,
    categories: ['Cryptographic Libraries', 'Post-Quantum Cryptography Libraries'],
    domain: 'foundations',
  },
  {
    label: 'web browsers',
    noun: /\bbrowsers\b/i,
    categories: ['Web Browsers'],
    domain: 'endpoints',
  },
  {
    label: 'VPN and IPsec products',
    noun: /\bvpns?\s+(?:products|software|solutions|implementations)\b|\bvpns\b|\bipsec\s+(?:products|software|implementations)\b/i,
    categories: ['VPN and IPsec Software'],
    domain: 'vpn',
  },
  {
    label: 'SSH implementations',
    noun: /\bssh\s+(?:implementations|products|software|servers|clients)\b/i,
    categories: ['SSH Implementation Software'],
    domain: 'ssh',
  },
  {
    label: 'key management systems',
    noun: /\bkey\s+management\s+(?:systems|products|software|solutions)\b|\bkms\s+(?:products|software|solutions)\b/i,
    categories: ['Key Management Systems (KMS)'],
    domain: 'kms',
  },
]

/** The words that ask for a list: "which libraries…", "list the…", "what … support…", "how many …". */
const LIST_OPENER_RE =
  /^\s*(?:(?:please\s+)?(?:list|name|show(?:\s+me)?|give\s+me|tell\s+me)\b|(?:which|what)\b|are\s+there\s+any\b|how\s+many\b)/i
const SUPPORT_VERB_RE =
  /\b(?:support|supports|supporting|supported|offer|offers|implement|implements|provide|provides|ship|ships|include|includes|have|has|with|use|uses)\b/i
const PQC_TERM_RE =
  /\b(?:pqc|post-?quantum|quantum[- ](?:safe|resistant)|ml-?kem|ml-?dsa|slh-?dsa|fn-?dsa|kyber|dilithium|sphincs\+?|falcon|hqc|xmss|lms|fips\s*20[3-6])\b/i
/** A question about choosing, comparing, validating, a single thing's meaning or its makers is not a request for the list. */
const NOT_A_LIST_RE =
  /\b(?:should|choose|choosing|pick|picking|select|selecting|recommend\w*|best|better|compare|comparison|versus|vs\.?|differences?|how\s+(?:do|does|can|could|to|should|would)|fips[- ]?140\w*|validated|validation|certif\w+|cmvp|acvp|cves?|vulnerab\w+|what\s+is|what's|what\s+are\s+the\s+(?:risks?|benefits?|advantages?)|who\s+(?:makes|maintains|wrote)|why|license[ds]?|licen[cs]es?|open[- ]source|commercial|free)\b/i

/**
 * The algorithm a question names, with the words a catalogue entry may use for it. The pre-standard name is kept apart:
 * an entry that records only Kyber is not a record of ML-KEM, so it is listed only when the question says Kyber.
 */
const ALGORITHMS: ReadonlyArray<{ name: string; standard: RegExp; older?: RegExp; olderName?: string }> = [
  { name: 'ML-KEM', standard: /ml-?kem|fips\s*203/i, older: /kyber/i, olderName: 'Kyber' },
  { name: 'ML-DSA', standard: /ml-?dsa|fips\s*204/i, older: /dilithium/i, olderName: 'Dilithium' },
  { name: 'SLH-DSA', standard: /slh-?dsa|fips\s*205/i, older: /sphincs/i, olderName: 'SPHINCS+' },
  // FIPS 206 is still a draft, so entries use both names for the one algorithm.
  { name: 'FN-DSA', standard: /fn-?dsa|falcon|fips\s*206/i },
  { name: 'HQC', standard: /\bhqc\b/i },
  { name: 'XMSS', standard: /\bxmss\b/i },
  { name: 'LMS', standard: /\blms\b/i },
]

/** A part of an entry that says an algorithm is absent or still to come ("SLH-DSA is NOT supported", "not ML-DSA"). */
const ABSENT_RE =
  /\b(?:not|no|without|lacks?|excludes?|excluding|excluded|except|planned|roadmap|future|upcoming|pending|removed)\b/i

/** Whether the entry records the algorithm as present: named in a part that does not say it is absent or planned. */
function recordsAlgorithm(p: { support: string; algorithms: string[] }, wanted: RegExp): boolean {
  const parts = p.support.split(/[;()]|\.\s|\s—\s/).filter((part) => wanted.test(part))
  if (parts.length) return parts.some((part) => !ABSENT_RE.test(part))
  return p.algorithms.some((a) => wanted.test(a))
}

/** How many products the answer lists, and how many characters of a recorded entry it quotes. */
export const LIST_CAP = 10
const QUOTE_CAP = 90

export interface ProductListHit {
  id: string
  field: string
  value: string
  deepLink: string
  rowTitle: string
  rowExtract: string
  /** The listed products, as knowledge tags with the recorded entry to show beside each. */
  moreRows: Array<{ id: string; extract: string }>
  /** The same products as a table: the name, and its PQC-support entry as recorded. */
  comparison: AssistantComparison
}

interface Product {
  tag: string
  name: string
  category: string
  support: string
  algorithms: string[]
  link: string
}

const indexCache = new WeakMap<KnowledgeRecord[], Product[]>()

function productsOf(core: KnowledgeCore): Product[] {
  let list = indexCache.get(core.records)
  if (!list) {
    list = []
    for (const r of core.records) {
      if (r.type !== 'product' || r.active === false) continue
      const f = r.fields ?? {}
      const algs = f.algorithms_available
      list.push({
        tag: r.id,
        name: r.label,
        category: String(f.category_name ?? ''),
        support: String(f.pqc_support ?? '').trim(),
        algorithms: Array.isArray(algs) ? algs : [],
        link: r.link,
      })
    }
    indexCache.set(core.records, list)
  }
  return list
}

const isYes = (support: string) => /^yes\b/i.test(support)
const quote = (text: string) => (text.length > QUOTE_CAP ? `${text.slice(0, QUOTE_CAP - 1).trimEnd()}…` : text)

/** Whether the question asks for a list of one of the served product kinds, and which. */
export function listSubjectOf(question: string): Subject | null {
  const q = String(question ?? '')
  if (!LIST_OPENER_RE.test(q) || NOT_A_LIST_RE.test(q) || !PQC_TERM_RE.test(q)) return null
  const named = LIST_SUBJECTS.filter((s) => s.noun.test(q))
  if (named.length !== 1) return null
  const asksToList = /^\s*(?:please\s+)?(?:list|name|show|give\s+me)\b/i.test(q)
  if (!asksToList && !SUPPORT_VERB_RE.test(q)) return null
  return named[0]
}

export function queryProductList(
  question: string,
  core: KnowledgeCore,
  coreIds: ReadonlySet<string>
): ProductListHit | null {
  const subject = listSubjectOf(question)
  if (!subject) return null
  const inKind = productsOf(core).filter((p) => subject.categories.includes(p.category))
  if (!inKind.length) return null

  const algo = ALGORITHMS.filter((a) => a.standard.test(question) || a.older?.test(question))
  if (algo.length > 1) return null
  const asked = algo[0]
  // A question that says Kyber, not ML-KEM, is answered with the entries that record Kyber.
  const byOlderName = Boolean(asked?.older && !asked.standard.test(question))
  const wanted = asked && {
    name: byOlderName ? (asked.olderName ?? asked.name) : asked.name,
    recorded: byOlderName ? (asked.older as RegExp) : asked.standard,
  }
  const supporting = inKind.filter((p) => isYes(p.support))
  const matching = wanted
    ? supporting.filter((p) => recordsAlgorithm(p, wanted.recorded))
    : supporting
  const sortKey = (p: Product) => p.name.replace(/^[^A-Za-z0-9]+/, '').toLowerCase()
  const sorted = [...matching].sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
  const shown = sorted.slice(0, LIST_CAP)
  const partial = inKind.filter((p) => /^(?:partial|planned)\b/i.test(p.support)).length

  const params = new URLSearchParams({ domain: subject.domain, support: 'available' })
  const deepLink = `/migrate?${params.toString()}`
  const backing = coreIds.has('PAGE:migrate-replace-what-you-own')
    ? 'PAGE:migrate-replace-what-you-own'
    : 'PAGE:migrate'

  const scope = `${inKind.length} ${subject.label} in the Migrate catalogue`
  let value: string
  if (!sorted.length) {
    value = `None of the ${supporting.length} ${subject.label} recorded with PQC support in the Migrate catalogue names ${wanted?.name ?? 'PQC'} in its recorded entry.`
  } else {
    const head = wanted
      ? `${sorted.length} of the ${scope} record ${wanted.name} in their PQC-support entry.`
      : `${sorted.length} of the ${scope} are recorded with PQC support (the entry starts with "Yes").`
    const more =
      sorted.length > shown.length
        ? ` The table shows the first ${shown.length} by name; the other ${sorted.length - shown.length} are on the Migrate page.`
        : ''
    const rest = partial && !wanted
      ? ` ${partial} more ${partial === 1 ? 'is' : 'are'} recorded as partial or planned and not listed.`
      : ''
    value = `${head}${more}${rest} Each value in the table is the product's PQC-support entry as recorded; check the product's own page for its evidence.`
  }

  return {
    id: backing,
    field: 'product_list',
    value,
    deepLink,
    rowTitle: `Migrate catalogue — ${subject.label} with PQC support (${sorted.length})`,
    rowExtract: value,
    moreRows: shown.map((p) => ({ id: p.tag, extract: p.support })),
    comparison: {
      labelHeader: 'Product',
      columns: ['PQC support, as recorded'],
      rows: shown.map((p) => ({
        label: p.name,
        cells: [{ value: quote(p.support), source: p.tag }],
      })),
    },  }
}
