// SPDX-License-Identifier: AGPL-3.0-only
import { normalizeX25519Public } from '../pscEnvelope'
import { normalizeProfileBPoint } from './suciPublicPoint'

/**
 * SharedInfo of the ECIES key derivation for Profiles A and B (TS 33.501 Annex C.3): the
 * ephemeral public key in the form it is sent. Profile A: the 32 B X25519 key (also accepted
 * as SPKI or CKA_EC_POINT OCTET STRING). Profile B: the 33 B compressed P-256 point.
 */
export function eciesSharedInfo(profile: 'A' | 'B', ephemeralPubHex: string): Uint8Array {
  const bytesOf = (hex: string) =>
    new Uint8Array(hex.match(/../g)?.map((pair) => parseInt(pair, 16)) ?? [])
  if (profile === 'B') return bytesOf(normalizeProfileBPoint(ephemeralPubHex).compressedHex)
  const bytes = bytesOf(ephemeralPubHex)
  const wrapped = bytes.length === 34 && bytes[0] === 0x04 && bytes[1] === 0x20
  return normalizeX25519Public(wrapped ? bytes.subarray(2) : bytes)
}
