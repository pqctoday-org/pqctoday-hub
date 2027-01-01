// SPDX-License-Identifier: AGPL-3.0-only
/**
 * From a classical algorithm to the threat scenarios that name it as the cryptography at risk. Only
 * published scenarios count, and only on their "at risk" text: a scenario that mentions RSA somewhere
 * else is not a threat to RSA.
 */
import { threatsData, type ThreatItem } from '@/data/threatsData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { matchesThreatQuery } from '@/components/Threats/threatsUrlParams'
import { classicalAlgorithmNames } from './transitionCounts'

/** How a scenario writes each name. The curve family stands for its members when no member is named. */
const WRITTEN_AS: Record<string, RegExp> = {
  RSA: /\bRSA/,
  ECDSA: /\bECDSA/,
  ECDH: /\bECDHE?\b/,
  DH: /(?:\bDiffie[-–]Hellman\b|\bFFDH\b|(?<!-)\bDHE?\b)/,
  DSA: /(?<![A-Z-])\bDSA\b/,
  Ed25519: /\bEd(?:25519|DSA)\b/,
  Ed448: /\bEd(?:448|DSA)\b/,
  X25519: /\bX25519\b/,
  X448: /\bX448\b/,
  SM2: /\bSM2\b/,
  AES: /\bAES\b/,
  '3DES': /\b(?:3DES|TDES)\b/,
  'SHA-1': /\bSHA-1\b/,
  'SHA-2': /\bSHA-(?:224|256|384|512)\b/,
}
const CURVE_FAMILY = /\bECC\b|elliptic[- ]curve/i
const CURVE_ALGORITHMS: ReadonlySet<string> = new Set([
  'ECDSA',
  'ECDH',
  'Ed25519',
  'Ed448',
  'X25519',
  'X448',
  'SM2',
])

/** Other words the scenarios use for an algorithm, tried as search words on the Threats page. */
const SEARCH_WORDS: Record<string, readonly string[]> = {
  DH: ['Diffie-Hellman'],
  Ed25519: ['EdDSA'],
  Ed448: ['EdDSA'],
}
const CURVE_SEARCH_WORDS = ['elliptic', 'ECC'] as const

export interface AlgorithmThreats {
  /** Scenarios that name the algorithm, most critical first, then those that name its curve family. */
  threats: { id: string; title: string; href: string }[]
  /** The Threats page searched for the word the scenarios use, or the first scenario itself. */
  listHref: string
  /** That word: "RSA", or "elliptic" when the scenarios only speak of elliptic curves. Null when no word finds them. */
  searchName: string | null
}

/**
 * The word that brings these scenarios up in the Threats page's own search. A word counts only when
 * at least half of what it finds is about this algorithm ("DSA" also finds every ML-DSA). The
 * algorithm's own name comes first, unless it would miss most of the scenarios.
 */
function searchWordFor(
  names: readonly string[],
  found: readonly ThreatItem[],
  scenarios: readonly ThreatItem[]
): string | null {
  const best = (words: readonly string[]) => {
    let pick: { word: string; hits: number } | null = null
    for (const word of words) {
      const listed = scenarios.filter((t) => matchesThreatQuery(t, word))
      const hits = listed.filter((t) => found.includes(t)).length
      if (hits === 0 || hits * 2 < listed.length) continue
      if (!pick || hits > pick.hits) pick = { word, hits }
    }
    return pick
  }
  // eslint-disable-next-line security/detect-object-injection -- names come from a fixed list
  const own = best(names.flatMap((n) => [n, ...(SEARCH_WORDS[n] ?? [])]))
  if (own && own.hits * 4 >= found.length) return own.word
  const family = names.some((n) => CURVE_ALGORITHMS.has(n)) ? best(CURVE_SEARCH_WORDS) : null
  return (family && family.hits > (own?.hits ?? 0) ? family : own)?.word ?? null
}

const CRITICALITY = ['Critical', 'High', 'Medium-High', 'Medium', 'Low']
const criticalityRank = (t: ThreatItem) => {
  const i = CRITICALITY.indexOf(t.criticality)
  return i < 0 ? CRITICALITY.length : i
}

/** The threats to the algorithms a row's classical label names, or null when no scenario names one. */
export function threatsToAlgorithm(
  classical: string,
  rows: readonly ThreatItem[] = threatsData
): AlgorithmThreats | null {
  const names = classicalAlgorithmNames(classical)
  if (names.length === 0) return null
  const scenarios = rows.filter(isThreatScenario)
  const named = scenarios.filter((t) =>
    // eslint-disable-next-line security/detect-object-injection -- names come from a fixed list
    names.some((n) => Object.hasOwn(WRITTEN_AS, n) && WRITTEN_AS[n].test(t.cryptoAtRisk))
  )
  const family = names.some((n) => CURVE_ALGORITHMS.has(n))
    ? scenarios.filter((t) => !named.includes(t) && CURVE_FAMILY.test(t.cryptoAtRisk))
    : []
  const byRisk = (a: ThreatItem, b: ThreatItem) => criticalityRank(a) - criticalityRank(b)
  const found = [...[...named].sort(byRisk), ...[...family].sort(byRisk)]
  if (found.length === 0) return null
  const searchName = searchWordFor(names, found, scenarios)
  return {
    threats: found.map((t) => ({
      id: t.threatId,
      title: t.title ?? `${t.industry}: ${t.mainSource}`,
      href: `/threats?open=${encodeURIComponent(t.threatId)}`,
    })),
    // No word finds them without burying them: the link opens the most critical scenario itself.
    listHref: searchName
      ? `/threats?q=${encodeURIComponent(searchName)}`
      : `/threats?open=${encodeURIComponent(found[0].threatId)}`,
    searchName,
  }
}
