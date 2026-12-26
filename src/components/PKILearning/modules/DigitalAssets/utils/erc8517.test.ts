// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { mnemonicToSeedSync } from '@scure/bip39'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js'
import { deriveErc8517 } from './erc8517'

// Test cases 0 to 4 as published in ERC-8517 (Draft).
const MNEMONIC =
  'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const seed = mnemonicToSeedSync(MNEMONIC, 'TREZOR')

describe('ERC-8517 seed derivation matches the published test cases', () => {
  it('test case 0: mainnet validator, account 0', () => {
    expect(bytesToHex(seed)).toBe(
      'c55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e53495531f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04'
    )
    const r = deriveErc8517(seed, 1, 'validator', 0)
    expect(r.path).toBe('m/5326/3600/1/0/0')
    expect(bytesToHex(r.masterKey)).toBe(
      '677bd6e9a2326115c3ab6bba3b781135e055220703b4049b3a68f3b44e3bc6ce'
    )
    expect(bytesToHex(r.accountSeed)).toBe(
      '78897286a417216b2c8fed7023496767bff03e25ce194c3c8123ab1a93feaed1'
    )
    expect(bytesToHex(r.xmssSeed)).toBe(
      'aa81fb7ad2abaadad451a643181480e0c96b3edbfd71a09aea5fe5032072227e'
    )
    expect(r.vrfSeed && bytesToHex(r.vrfSeed)).toBe(
      'e5048c4e07939596458c5b78ce63143c8ba44d228254ab5d8e8325349d740b42'
    )
  })

  it('test case 1: mainnet validator, account 1', () => {
    const r = deriveErc8517(seed, 1, 'validator', 1)
    expect(bytesToHex(r.accountSeed)).toBe(
      '6f2f82f43e691d722ec3b2c3c6acd4e27e171089c32147e5b9287d18be9c34c1'
    )
    expect(bytesToHex(r.xmssSeed)).toBe(
      '635f163bd9e56ed4bfd6728a222848d9b165dc239f14addaa92f0831549555bb'
    )
    expect(r.vrfSeed && bytesToHex(r.vrfSeed)).toBe(
      '8d3511f06d95a8e1a6ec04693bb5ad23c6315981472872529f70ef95795f528b'
    )
  })

  it('test case 2: mainnet builder has no VRF seed', () => {
    const r = deriveErc8517(seed, 1, 'builder', 0)
    expect(r.path).toBe('m/5326/3600/1/1/0')
    expect(bytesToHex(r.accountSeed)).toBe(
      'c7e588290de2bacb01c12a2fdab2e5cb7d92d3eaa0ca7dd4964cc5dadc0004c6'
    )
    expect(bytesToHex(r.xmssSeed)).toBe(
      '00d635c0a0c0ff0790158dde24c629ccfdf0e91ee5d3d871fc902a470b68c203'
    )
    expect(r.vrfSeed).toBeNull()
  })

  it('test case 3: Hoodi validator, account 0', () => {
    const r = deriveErc8517(seed, 560048, 'validator', 0)
    expect(bytesToHex(r.accountSeed)).toBe(
      '0c605f1757ec93579bd21b36fc405485831805b12c83f7192a6d8e2e2288f029'
    )
    expect(bytesToHex(r.xmssSeed)).toBe(
      '0e3230b57757ab5f11b934431ddf1e487ef36d66bbd334b00aec0e70f95345ea'
    )
    expect(r.vrfSeed && bytesToHex(r.vrfSeed)).toBe(
      '170aed89e7a5927d5d51f4879f26c35f20fc09fdc4d921bae4e9decd336b8e53'
    )
  })

  it('test case 4: raw 32-byte seed, largest chain ID and account', () => {
    const raw = hexToBytes('3141592653589793238462643383279502884197169399375105820974944592')
    const r = deriveErc8517(raw, 2147483647, 'validator', 2147483647)
    expect(r.path).toBe('m/5326/3600/2147483647/0/2147483647')
    expect(bytesToHex(r.masterKey)).toBe(
      '4c6871abf495324e1cc4cf7822d24dcfca7e268cd86fb81c79447a3bfe33d433'
    )
    expect(bytesToHex(r.accountSeed)).toBe(
      '467efb6bfc0ee03abf8895395464b3b44600de04dd19d1454ca105ddccc3d0c6'
    )
    expect(bytesToHex(r.xmssSeed)).toBe(
      '3379ba16de185155bdb07f291453a6bd7892c2ec2bd18ee4133d849a38b29ca6'
    )
    expect(r.vrfSeed && bytesToHex(r.vrfSeed)).toBe(
      '44c79c2244df1d8e6b4b30393e223681ed1e6f60c8d74640a63dcd7841b49ca6'
    )
  })

  it('refuses out-of-range seeds, chain IDs and accounts', () => {
    expect(() => deriveErc8517(new Uint8Array(15), 1, 'validator', 0)).toThrow('16 B to 64 B')
    expect(() => deriveErc8517(new Uint8Array(65), 1, 'validator', 0)).toThrow('16 B to 64 B')
    expect(() => deriveErc8517(seed, 0, 'validator', 0)).toThrow(/Chain ID/)
    expect(() => deriveErc8517(seed, 2 ** 31, 'validator', 0)).toThrow(/Chain ID/)
    expect(() => deriveErc8517(seed, 1, 'validator', 2 ** 31)).toThrow(/Account/)
  })
})
