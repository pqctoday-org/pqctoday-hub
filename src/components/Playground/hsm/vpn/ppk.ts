// SPDX-License-Identifier: AGPL-3.0-only

/** A fresh 256-bit value, as 64 hex characters: the strength RFC 8784 recommends for a PPK. */
export function randomPpk(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('')
}

/**
 * Bytes of key material a PPK value can hold: hex digits carry half a byte each, any other text is
 * counted as it is typed. Empty is 0 (that peer has no PPK).
 */
export function ppkBytes(value: string): number {
  const v = value.trim().replace(/^0x/i, '')
  return /^[0-9a-f]+$/i.test(v) ? Math.floor(v.length / 2) : new TextEncoder().encode(v).length
}
