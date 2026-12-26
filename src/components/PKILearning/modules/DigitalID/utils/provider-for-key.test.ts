// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import type { SoftHSMModule } from '@/wasm/softhsm'
import type { HsmKey } from '@/hooks/useHSM'
import type { CryptoKey } from '../types'
import { cryptoProviderFor } from './provider-for-key'
import { DualCryptoProvider } from './dual-crypto-provider'
import { SoftHSMCryptoProvider } from './hsm-crypto-provider'
import { OpenSSLCryptoProvider } from './openssl-crypto-provider'

// An HSM that is open but must never be called: any PKCS#11 call through it fails the test.
const untouchable = new Proxy({} as SoftHSMModule, {
  get: (_target, name) => {
    throw new Error(`HSM called: ${String(name)}`)
  },
})
const readyHsm = {
  isReady: true,
  moduleRef: { current: untouchable },
  hSessionRef: { current: 1 },
  addKey: (k: HsmKey) => k,
}

describe('cryptoProviderFor', () => {
  it('signs an OpenSSL wallet key through OpenSSL once the HSM has become ready', async () => {
    // A wallet key made with OpenSSL before the HSM was ready (the slow-device order of events).
    const key: CryptoKey = {
      id: 'wallet-key-1',
      type: 'P-256',
      algorithm: 'ES256',
      curve: 'P-256',
      publicKey: '-----BEGIN PUBLIC KEY-----\nsample\n-----END PUBLIC KEY-----',
      privateKey: '-----BEGIN PRIVATE KEY-----\nsample\n-----END PRIVATE KEY-----',
      created: '2026-12-11T00:00:00Z',
      usage: 'SIGN',
      status: 'ACTIVE',
    }
    const payload = JSON.stringify({ nonce: 'n-1', aud: 'bank' })
    const opensslSign = vi
      .spyOn(OpenSSLCryptoProvider.prototype, 'signData')
      .mockResolvedValue('sample-signature')

    // The provider picked by HSM readiness alone sends this key to the HSM, which refuses it:
    // the "Account Opening Refused" the e2e run showed under load.
    const byReadiness = new DualCryptoProvider(
      new SoftHSMCryptoProvider(untouchable, 1, { addKey: (k: HsmKey) => k }),
      new OpenSSLCryptoProvider()
    )
    await expect(byReadiness.signData(key, payload)).rejects.toThrow(/PKCS#11 handle/)

    // The provider picked from the key is OpenSSL alone, signs, and never touches the HSM.
    opensslSign.mockClear()
    const provider = cryptoProviderFor(readyHsm, key)
    expect(provider).toBeInstanceOf(OpenSSLCryptoProvider)
    await expect(provider.signData(key, payload)).resolves.toBe('sample-signature')
    expect(opensslSign).toHaveBeenCalledWith(key, payload)
    opensslSign.mockRestore()
  })

  it('uses the HSM for a key that holds a PKCS#11 handle, and for new keys, when it is ready', () => {
    expect(cryptoProviderFor(readyHsm, { privateKey: '[PKCS#11 handle: 7]' })).toBeInstanceOf(
      DualCryptoProvider
    )
    expect(cryptoProviderFor(readyHsm)).toBeInstanceOf(DualCryptoProvider)
  })

  it('uses OpenSSL while the HSM is not ready', () => {
    const notReady = { ...readyHsm, isReady: false }
    expect(cryptoProviderFor(notReady)).toBeInstanceOf(OpenSSLCryptoProvider)
    expect(cryptoProviderFor(notReady, { privateKey: '[PKCS#11 handle: 7]' })).toBeInstanceOf(
      OpenSSLCryptoProvider
    )
  })
})
