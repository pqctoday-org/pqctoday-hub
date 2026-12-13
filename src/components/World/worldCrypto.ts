// SPDX-License-Identifier: AGPL-3.0-only
// What "broken by a quantum computer" means across the World, in one place for the City and the Globe.
// It is read from the site's own algorithm vocabulary: every classical public-key family (signatures,
// key exchange, key transport, commitments) is broken by Shor's algorithm; symmetric ciphers and
// hashes are weakened, not broken, and are re-sized rather than replaced.
import { CRYPTO_MECHANISMS, mechanismGroup } from '@/data/cryptoMechanisms'
import type { IndustryUseCase } from '@/data/industryLandscapeData'

export type BreakMode = 'normal' | 'quantum' | 'ai'

export type QuantumFocus = 'all' | 'hndl' | 'hnfl' | 'pqc'

export const QUANTUM_FOCUS_OPTIONS: readonly {
  id: QuantumFocus
  label: string
  shortLabel: string
}[] = [
  { id: 'all', label: 'All exposed', shortLabel: 'All' },
  { id: 'hndl', label: 'Act now (Decrypt later)', shortLabel: 'Decrypt later' },
  { id: 'hnfl', label: 'Plan migration (Forge later)', shortLabel: 'Forge later' },
  { id: 'pqc', label: 'Already PQC', shortLabel: 'Already PQC' },
]

/** Whether a building matches the active Quantum prioritization sub-lens. */
export function matchesQuantumFocus(
  cases: readonly IndustryUseCase[],
  threats: { decryptLater: boolean; forgeLater: boolean } | undefined,
  focus: QuantumFocus
): boolean {
  if (focus === 'all') return true
  if (focus === 'hndl') return !!threats?.decryptLater
  if (focus === 'hnfl') return !!threats?.forgeLater
  if (focus === 'pqc') return cases.some((u) => u.migrationStatus === 'production')
  return true
}

/** Public-key mechanisms a large quantum computer breaks, from the site's mechanism vocabulary. */
export const QUANTUM_BROKEN: ReadonlySet<string> = new Set(
  CRYPTO_MECHANISMS.filter((m) => m.classical && mechanismGroup(m.family) !== 'symmetric').map(
    (m) => m.family
  )
)

export function isQuantumBroken(u: IndustryUseCase): boolean {
  return u.classicalMechanisms.some((m) => QUANTUM_BROKEN.has(m))
}

/** Still exposed: it relies on public-key cryptography a quantum computer breaks and has not moved
 *  to post-quantum cryptography in production. */
export function isQuantumExposed(u: IndustryUseCase): boolean {
  return isQuantumBroken(u) && u.migrationStatus !== 'production'
}

/** What still holds: symmetric encryption and hashing, in the site's own words. */
export const WHAT_STILL_HOLDS =
  'Symmetric encryption such as AES and hashing such as SHA-2 and SHA-3 are not broken by a quantum computer; some guidance, such as NSA’s CNSA 2.0, requires 256-bit keys for long-term protection.'

/** How the replacement stops each kind of quantum attack, said once at the end of a story. */
export const HOW_THE_FIX_STOPS_IT: Record<'decryptLater' | 'forgeLater', string> = {
  forgeLater:
    'A post-quantum signature is designed so that even a quantum computer cannot work out the private key or forge a valid signature, so a forgery like this one would be rejected.',
  decryptLater:
    'Post-quantum key exchange and encryption are designed so that even a quantum computer cannot recover the key from a recording. They protect only what is sent or sealed after the switch, which is why the work starts now.',
}
