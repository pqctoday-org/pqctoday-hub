// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useState } from 'react'
import { loadAlgorithmsData } from './algorithmsData'
import type { AlgorithmTransition } from './algorithmsData'
import { ALGORITHM_DB } from './assessmentReferenceData'

/** The four algorithm categories the crypto step offers, in display order. */
export const CRYPTO_CATEGORY_IDS = [
  'Key Exchange',
  'Signatures',
  'Symmetric Encryption',
  'Hash & MAC',
] as const

type CryptoCategoryId = (typeof CRYPTO_CATEGORY_IDS)[number]

/** Maps transition CSV `function` values to category IDs */
const FUNCTION_TO_CATEGORY: Record<AlgorithmTransition['function'], CryptoCategoryId | ''> = {
  'Encryption/KEM': 'Key Exchange',
  // Regional key-agreement guidance rows ("ECDHE (classical only)") are not
  // inventory choices; an empty id keeps them out of the chips, as before.
  'Key Agreement': '',
  'Hybrid KEM': 'Key Exchange',
  'Composite KEM': 'Key Exchange',
  'Hybrid KEM (HPKE)': 'Key Exchange',
  'Hybrid KEM with Access Control': 'Key Exchange',
  Signature: 'Signatures',
  'Composite Signature': 'Signatures',
  Symmetric: 'Symmetric Encryption',
  Hash: 'Hash & MAC',
}

/**
 * Canonical category assignment for every ALGORITHM_DB entry, including PQC
 * algorithms and classical algorithms whose transition-CSV rows use different
 * wording (e.g. "DH (Diffie-Hellman)" + "2048-bit" vs "DH (Diffie-Hellman)").
 */
const ALGO_DB_CATEGORY: Record<string, CryptoCategoryId> = {
  // Key Exchange / KEM (classical + PQC)
  'RSA-2048': 'Key Exchange',
  'RSA-3072': 'Key Exchange',
  'RSA-4096': 'Key Exchange',
  'ECDH P-256': 'Key Exchange',
  'ECDH P-384': 'Key Exchange',
  'ECDH P-521': 'Key Exchange',
  X25519: 'Key Exchange',
  X448: 'Key Exchange',
  'DH (Diffie-Hellman)': 'Key Exchange',
  'ML-KEM-512': 'Key Exchange',
  'ML-KEM-768': 'Key Exchange',
  'ML-KEM-1024': 'Key Exchange',
  // Signatures (classical + PQC)
  'ECDSA P-256': 'Signatures',
  'ECDSA P-384': 'Signatures',
  'ECDSA P-521': 'Signatures',
  Ed25519: 'Signatures',
  Ed448: 'Signatures',
  secp256k1: 'Signatures',
  'ML-DSA-44': 'Signatures',
  'ML-DSA-65': 'Signatures',
  'ML-DSA-87': 'Signatures',
  'SLH-DSA-128': 'Signatures',
  'SLH-DSA-192': 'Signatures',
  'SLH-DSA-256': 'Signatures',
  'LMS/HSS': 'Signatures',
  'XMSS/XMSS^MT': 'Signatures',
  // Symmetric Encryption
  'AES-128': 'Symmetric Encryption',
  'AES-192': 'Symmetric Encryption',
  'AES-256': 'Symmetric Encryption',
  '3DES': 'Symmetric Encryption',
  'ChaCha20-Poly1305': 'Symmetric Encryption',
  // Hash & MAC
  'SHA-256': 'Hash & MAC',
  'SHA-3': 'Hash & MAC',
  'HMAC-SHA256': 'Hash & MAC',
}

/**
 * Map normalized transition-CSV keys (and variant spellings) to canonical
 * ALGORITHM_DB keys so every Step 3 chip scores accurately in scoring.ts.
 */
const TRANSITION_ALIASES: Record<string, string> = {
  '3DES-112': '3DES',
  'DH Diffie-Hellman-2048': 'DH (Diffie-Hellman)',
  'DH Diffie-Hellman-3072': 'DH (Diffie-Hellman)',
  'DH Diffie-Hellman-4096': 'DH (Diffie-Hellman)',
  'ECDSA-256': 'ECDSA P-256',
  'ECDSA-384': 'ECDSA P-384',
  'ECDSA-521': 'ECDSA P-521',
  'Ed25519-256': 'Ed25519',
  'Ed448-456': 'Ed448',
  'HMAC-SHA-256': 'HMAC-SHA256',
  'RSA PKCS#1 v1.5-2048': 'RSA-2048',
  'RSA PKCS#1 v1.5-3072': 'RSA-3072',
  'RSA-PSS-2048': 'RSA-2048',
  'RSA-PSS-3072': 'RSA-3072',
  'RSA-PSS-4096': 'RSA-4096',
  'X25519-256': 'X25519',
}

export interface TransitionChip {
  /** Label shown on the button — e.g. "RSA-2048", "ECDH P-256", "ML-KEM-768" */
  displayLabel: string
  /** Key stored in currentCrypto and used for ALGORITHM_DB lookup — e.g. "RSA-2048", "ECDH P-256" */
  storedKey: string
}

/**
 * Convert a transition CSV (classical, keySize) pair to an ALGORITHM_DB-compatible key,
 * or null if the row is a policy/prose placeholder or not in ALGORITHM_DB.
 */
function transitionToAlgoKey(classical: string, keySize?: string): string | null {
  const base = classical
    .replace(/\s*\(([^)]+)\)/g, ' $1')
    .replace(/\s+/g, ' ')
    .trim()
  let candidate = base
  if (keySize && keySize !== 'N/A') {
    // Reject range strings (e.g. "1900-2999") rather than concatenating digits into garbage
    const singleSize = /^\s*(\d{2,4})(?:\s*-?bit|\s+effective)?\s*$/i.exec(keySize)
    if (singleSize) {
      const numeric = singleSize[1]
      if (!base.includes(numeric)) candidate = `${base}-${numeric}`
    }
  }
  const canonical = TRANSITION_ALIASES[candidate] ?? candidate
  return canonical in ALGORITHM_DB ? canonical : null
}

/**
 * Group the algorithm transition rows + canonical ALGORITHM_DB entries into
 * per-category chips (deduplicated by stored key). Every emitted chip is
 * guaranteed to exist in ALGORITHM_DB so vulnerability badges and scoring
 * always agree with the selectable options.
 */
export function groupTransitionsIntoChips(
  transitions: AlgorithmTransition[]
): Record<string, TransitionChip[]> {
  const grouped: Record<string, TransitionChip[]> = {}
  for (const id of CRYPTO_CATEGORY_IDS) grouped[id] = []

  const seen = new Set<string>()
  for (const t of transitions) {
    if (t.classical.startsWith('Any ')) continue
    const catId = FUNCTION_TO_CATEGORY[t.function]
    if (!catId) continue
    const storedKey = transitionToAlgoKey(t.classical, t.keySize)
    if (!storedKey) continue
    // Use canonical category when defined so RSA-PSS doesn't duplicate across categories
    const targetCat = ALGO_DB_CATEGORY[storedKey] ?? catId
    if (seen.has(storedKey)) continue
    seen.add(storedKey)
    grouped[targetCat].push({
      displayLabel: storedKey,
      storedKey,
    })
  }

  // Ensure every ALGORITHM_DB entry (including PQC algorithms and ChaCha20/SHA-3/HMAC-SHA256)
  // is selectable in Step 3 even if it does not appear as a classical row in transitions CSV.
  for (const [algoKey, catId] of Object.entries(ALGO_DB_CATEGORY)) {
    if (!(algoKey in ALGORITHM_DB) || seen.has(algoKey)) continue
    seen.add(algoKey)
    grouped[catId].push({
      displayLabel: algoKey,
      storedKey: algoKey,
    })
  }

  return grouped
}

/** Loads the algorithm data once on mount and returns the per-category chips. */
export function useAlgorithmChipsByCategory(): Record<string, TransitionChip[]> {
  const [algosByCategory, setAlgosByCategory] = useState<Record<string, TransitionChip[]>>(() =>
    groupTransitionsIntoChips([])
  )
  useEffect(() => {
    let cancelled = false
    loadAlgorithmsData().then((transitions) => {
      if (!cancelled) setAlgosByCategory(groupTransitionsIntoChips(transitions))
    })
    return () => {
      cancelled = true
    }
  }, [])
  return algosByCategory
}
