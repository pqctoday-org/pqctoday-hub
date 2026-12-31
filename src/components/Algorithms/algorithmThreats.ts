// SPDX-License-Identifier: AGPL-3.0-only
/**
 * From a classical algorithm to the threat scenarios that name it as the cryptography at risk. Only
 * published scenarios count, and only on their "at risk" text: a scenario that mentions RSA somewhere
 * else is not a threat to RSA.
 */
import { threatsData, type ThreatItem } from '@/data/threatsData'
import { isThreatScenario } from '@/data/threatRecordTypes'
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

export interface AlgorithmThreats {
  /** Scenarios that name the algorithm, most critical first, then those that name its curve family. */
  threats: { id: string; title: string; href: string }[]
  /** The Threats page searched for the name the scenarios use. */
  listHref: string
  /** That name: "RSA", or "ECC" when the scenarios only speak of elliptic curves. */
  searchName: string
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
  const searchName =
    named.length > 0
      ? (names.find((n) =>
          // eslint-disable-next-line security/detect-object-injection -- names come from a fixed list
          named.some((t) => WRITTEN_AS[n]?.test(t.cryptoAtRisk) && t.cryptoAtRisk.includes(n))
        ) ?? names[0])
      : 'ECC'
  return {
    threats: found.map((t) => ({
      id: t.threatId,
      title: t.title ?? `${t.industry}: ${t.mainSource}`,
      href: `/threats?open=${encodeURIComponent(t.threatId)}`,
    })),
    listHref: `/threats?q=${encodeURIComponent(searchName)}`,
    searchName,
  }
}
