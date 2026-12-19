// SPDX-License-Identifier: AGPL-3.0-only

/** A fresh 256-bit value, as 64 hex characters: the strength RFC 8784 recommends for a PPK. */
export function randomPpk(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('')
}
