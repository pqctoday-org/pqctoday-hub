// SPDX-License-Identifier: AGPL-3.0-only
//
// The Profile A and B walkthrough steps against the published values of 3GPP TS 33.501
// V19.7.0 Annex C.4.3.1 and C.4.4.1, through the real OpenSSL wasm engine.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { FiveGService } from '../FiveGService'
import { openSSLService } from '@/services/crypto/OpenSSLService'
import { WasmAdapter } from '../__tests__/WasmAdapter'

vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: {
    execute: vi.fn(),
    deleteFile: vi.fn().mockResolvedValue(undefined),
    init: vi.fn().mockResolvedValue(undefined),
  },
}))

const annex = [
  {
    profile: 'A',
    z: '028ddf890ec83cdf163947ce45f6ec1a0e3070ea5fe57e2b1f05139f3e82422a',
    ephPub: 'b2e92f836055a255837debf850b528997ce0201cb82adfe4be1f587d07d8457d',
    encKey: '2ba342cabd2b3b1e5e4e890da11b65f6',
    icb: 'e2622cb0cdd08204e721c8ea9b95a7c6',
    macKey: 'd9846966fb7cf5fcf11266c5957dea60b83fff2b7c940690a4bfe57b1eb52bd2',
    cipher: 'cb02352410',
    tag: 'cddd9e730ef3fa87',
  },
  {
    profile: 'B',
    z: '6c7e6518980025b982fbb2ff746e3c2e85a196d252099a7ad23ea7b4c0959cae',
    // The uncompressed point: the step must compress it before the key derivation.
    ephPub:
      '049aab8376597021e855679a9778ea0b67396e68c66df32c0f41e9acca2da9b9d1d1f44ea1c87aa7478b954537bde79951e748a43294a4f4cf86eaff1789c9c81f',
    encKey: '8a65c3aed80295c12bd55087e965702a',
    icb: 'ef285b4061c3baee858ab6ec68487dae',
    macKey: 'a5ebac0bc48d9cf7ae5ce39cd840ac6c761aec04078fab954d634f923e901c64',
    cipher: '46a33fc271',
    tag: '6ac7dae96aa30a4d',
  },
] as const

describe('SUCI Profiles A and B against TS 33.501 Annex C', () => {
  beforeAll(async () => {
    const wasm = new WasmAdapter()
    await wasm.init()
    vi.mocked(openSSLService.execute).mockImplementation(async (cmd, files = []) => {
      const res = await wasm.execute(cmd, files)
      return { stdout: res.stdout, stderr: res.stderr, files: res.files }
    })
  })

  it.each(annex)(
    'Profile $profile derives the published keys, ciphertext and MAC tag',
    async (v) => {
      const service = new FiveGService()
      service.state = {
        profile: v.profile,
        supi: '274012001002086',
        sharedSecretHex: v.z,
        ephemeralPubKeyHex: v.ephPub,
      }
      await service.deriveKeys(v.profile)
      expect(service.state.kEncHex?.toLowerCase()).toBe(v.encKey)
      expect(service.state.icbHex?.toLowerCase()).toBe(v.icb)
      expect(service.state.kMacHex?.toLowerCase()).toBe(v.macKey)
      await service.encryptMSIN()
      expect(service.state.encryptedMSINHex?.toLowerCase()).toBe(v.cipher)
      await service.computeMAC()
      expect(service.state.macTagHex?.toLowerCase()).toBe(v.tag)
      expect(await service.sidfDecrypt(v.profile)).toContain(
        '[SUCCESS] SUPI Recovered: 274012001002086'
      )
    },
    120_000
  )
})
