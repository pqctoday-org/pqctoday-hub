// SPDX-License-Identifier: AGPL-3.0-only
// ERC-8517 (Draft): Post-Quantum Validator Seed Derivation.
// https://eips.ethereum.org/EIPS/eip-8517
//
// The tree uses the hardened child step of SLIP-0010 with its own master-key string, then
// expands two 32-byte seeds from the account seed with HKDF-Expand (RFC 5869, SHA-256).
import { hmac } from '@noble/hashes/hmac.js'
import { expand } from '@noble/hashes/hkdf.js'
import { sha256, sha512 } from '@noble/hashes/sha2.js'
import { formatBytes } from '@/lib/format'

export const ERC8517 = {
  MASTER_KEY_DOMAIN: 'Ethereum PQ seed',
  PQ_PURPOSE: 5326,
  COIN_TYPE: 3600,
  ROLE_VALIDATOR: 0,
  ROLE_BUILDER: 1,
  XMSS_SEED_INFO: 'leanXMSS key',
  VRF_SEED_INFO: 'VRF key',
  HARDENED_OFFSET: 0x80000000,
} as const

export type Erc8517Role = 'validator' | 'builder'

export interface Erc8517Result {
  path: string
  masterKey: Uint8Array
  accountSeed: Uint8Array
  xmssSeed: Uint8Array
  /** Builders have no VRF tree; the ERC lets them skip this seed. */
  vrfSeed: Uint8Array | null
}

const utf8 = (s: string) => new TextEncoder().encode(s)

/** SLIP-0010 hardened child step: HMAC-SHA512(chainCode, 0x00 || key || ser32(index + 2^31)). */
function hardenedChild(key: Uint8Array, chainCode: Uint8Array, index: number) {
  const data = new Uint8Array(1 + 32 + 4)
  data.set(key, 1)
  new DataView(data.buffer).setUint32(33, index + ERC8517.HARDENED_OFFSET, false)
  const I = hmac(sha512, chainCode, data)
  return { key: I.slice(0, 32), chainCode: I.slice(32) }
}

function checkIndex(name: string, value: number, min: number) {
  if (!Number.isInteger(value) || value < min || value >= ERC8517.HARDENED_OFFSET) {
    throw new Error(`${name} must be a whole number from ${min} to 2,147,483,647.`)
  }
}

export function deriveErc8517(
  seed: Uint8Array,
  chainId: number,
  role: Erc8517Role,
  account: number
): Erc8517Result {
  if (seed.length < 16 || seed.length > 64) {
    throw new Error(`ERC-8517 needs a seed of ${formatBytes(16)} to ${formatBytes(64)}.`)
  }
  checkIndex('Chain ID', chainId, 1)
  checkIndex('Account', account, 0)
  const roleIndex = role === 'validator' ? ERC8517.ROLE_VALIDATOR : ERC8517.ROLE_BUILDER

  const I = hmac(sha512, utf8(ERC8517.MASTER_KEY_DOMAIN), seed)
  const masterKey = I.slice(0, 32)
  let node = { key: masterKey, chainCode: I.slice(32) }
  for (const index of [ERC8517.PQ_PURPOSE, ERC8517.COIN_TYPE, chainId, roleIndex, account]) {
    node = hardenedChild(node.key, node.chainCode, index)
  }
  const accountSeed = node.key

  return {
    path: `m/${ERC8517.PQ_PURPOSE}/${ERC8517.COIN_TYPE}/${chainId}/${roleIndex}/${account}`,
    masterKey,
    accountSeed,
    xmssSeed: expand(sha256, accountSeed, utf8(ERC8517.XMSS_SEED_INFO), 32),
    vrfSeed:
      role === 'validator' ? expand(sha256, accountSeed, utf8(ERC8517.VRF_SEED_INFO), 32) : null,
  }
}
