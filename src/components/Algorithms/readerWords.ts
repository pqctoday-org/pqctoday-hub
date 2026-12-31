// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The words a reader sees for the values the landscape data keys on. The data, the URLs and the
 * tests keep the keys ("RSA-kex", "Asymmetric-Key-Wrap"); a page never prints one.
 */

/** Families whose key is not the name people use. Every other family is already its own name. */
const MECHANISM_WORDS: Record<string, string> = {
  'RSA-sig': 'RSA signatures',
  'RSA-kex': 'RSA key exchange',
  FFDH: 'Diffie-Hellman',
  SHA: 'SHA hashes',
  SNOW3G: 'SNOW 3G',
  'Classic-McEliece': 'Classic McEliece',
  'NTRU-Prime': 'NTRU Prime',
}

export const mechanismWord = (family: string): string =>
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  Object.hasOwn(MECHANISM_WORDS, family) ? MECHANISM_WORDS[family] : family

const CONSTRUCTION_WORDS: Record<string, string> = {
  'ECDH-KA': 'ECDH key agreement',
  'PQ-SUCI-Profile': 'Post-quantum 5G identity protection',
  'Hybrid-KEM': 'Hybrid key exchange',
  'IKEv2-Multi-KE': 'IKEv2 multiple key exchanges',
  'IKEv2-PPK': 'IKEv2 preshared keys',
  'MLS-PQ-Combiner': 'MLS post-quantum combiner',
  'Hybrid-PAKE': 'Hybrid password login',
  'Composite-Sig': 'Composite signatures',
  'Composite-KEM': 'Composite KEM',
  'KeyTrans-Recipient': 'CMS key transport',
  'KeyAgree-Recipient': 'CMS key agreement',
  'KEM-Recipient': 'CMS KEM recipient',
  'Double-Ratchet': 'Double Ratchet',
  SPQR: 'Triple Ratchet (SPQR)',
  'Apple-PQ3': 'Apple PQ3',
  'Key-Wrap': 'AES key wrap',
  'Asymmetric-Key-Wrap': 'RSA key wrap',
  'KEM-Key-Wrap': 'KEM-based key wrap',
  KDF: 'Key derivation',
  MAC: 'Message authentication codes',
  AEAD: 'Authenticated encryption',
  DRBG: 'Random bit generators',
  'Merkle-Tree-Cert': 'Merkle tree certificates',
  'Hybrid-Cert': 'Hybrid certificates',
  'Key-Block': 'Payment key blocks',
  '3GPP-AKA': 'Mobile network login (AKA)',
  'Cardano-KES': 'Key-evolving signatures',
  'eMRTD-Auth': 'ePassport chip protocols',
  'SLH-DSA-MTL': 'SLH-DSA Merkle ladder',
  'Threshold-Sig': 'Threshold signatures',
  ECVRF: 'Verifiable random functions',
  'OPRF-PrivacyPass': 'Privacy Pass tokens',
  'Secret-Sharing': 'Secret sharing',
  'WireGuard-Noise': 'WireGuard handshake',
  'PQ-Noise': 'Post-quantum Noise',
}

export const constructionWord = (id: string): string =>
  // eslint-disable-next-line security/detect-object-injection -- own-property check guards the lookup
  Object.hasOwn(CONSTRUCTION_WORDS, id) ? CONSTRUCTION_WORDS[id] : id

/** The FIPS 140 chip: the version and level when the source names them, otherwise that it does not. */
export function fipsWords(level: string): string {
  const m = /^(140-\d) L(\d)$/.exec(level)
  if (m) return `FIPS ${m[1]} Level ${m[2]}`
  return level === 'not-specified' || level === '' ? 'FIPS 140 validation' : `FIPS ${level}`
}

/** The Common Criteria chip: the scheme when the source names one. */
export const commonCriteriaWords = (scheme: string): string =>
  scheme && scheme !== 'not specified' ? `Common Criteria (${scheme})` : 'Common Criteria'

const TAB = 'the Protocol Support tab'

/**
 * Why a use case names no protocol. The data explains it in terms of the site's own protocol list
 * ("tracked by the matrix", a file name, a missing id); a reader knows that list as a tab.
 */
export function noProtocolWords(reason: string): string {
  return reason
    .replace(/^The protocol matrix has no id for /, `${TAB} does not cover `)
    .replace(/^The protocol matrix has no (.+?)(?: protocol)? id\b/, `${TAB} does not cover $1 yet`)
    .replace(/\b(?:the )?ieee-802-11bt\b/, 'IEEE 802.11bt')
    .replace(
      /\b(?:has no corresponding id|have no protocol id) in (?:pqcProtocolMatrix\.ts|the protocol matrix)/,
      (m) => `${m.startsWith('has') ? 'is' : 'are'} not covered by ${TAB}`
    )
    .replace(
      /\b(which|that) the (?:Algorithms > Protocol Support |protocol )?matrix does not track/,
      `$1 ${TAB} does not cover`
    )
    .replace(
      /\b(?:tracked|listed) (?:by|in) (?:the (?:Algorithms > Protocol Support |protocol )?matrix|pqcProtocolMatrix\.ts)/,
      `covered by ${TAB}`
    )
    .replace(/\bno matrix protocol covers\b/, `no protocol on ${TAB} covers`)
    .replace(/\bprotocol in the matrix applies\b/, `protocol on ${TAB} applies`)
    .replace(/^t/, 'T')
}
