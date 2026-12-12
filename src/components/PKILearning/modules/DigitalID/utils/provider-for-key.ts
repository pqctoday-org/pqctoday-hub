// SPDX-License-Identifier: AGPL-3.0-only
import type { UseHSMResult } from '@/hooks/useHSM'
import type { CryptoKey } from '../types'
import type { CryptoProvider } from './crypto-provider'
import { DualCryptoProvider } from './dual-crypto-provider'
import { SoftHSMCryptoProvider, isHsmBackedKey } from './hsm-crypto-provider'
import { OpenSSLCryptoProvider } from './openssl-crypto-provider'
import { hsmSessionOpen } from '@/utils/hsmKeyRouting'

type Hsm = Pick<UseHSMResult, 'isReady' | 'moduleRef' | 'hSessionRef' | 'addKey'>

/**
 * The crypto provider for one wallet step.
 *
 * With no key, the step makes new keys: the HSM when it is ready, OpenSSL otherwise.
 * With a key, the step must use the provider that made that key. The browser HSM starts
 * on its own after the page loads, so on a slow device a key can be made with OpenSSL
 * before the HSM is ready and used after it is. Sending that key to the HSM fails
 * ("requires a PKCS#11 handle"), so only a key that holds a PKCS#11 handle goes to it.
 * The same rule for lessons that keep raw handles: src/utils/hsmKeyRouting.ts.
 */
export function cryptoProviderFor(hsm: Hsm, key?: Pick<CryptoKey, 'privateKey'>): CryptoProvider {
  const ossl = new OpenSSLCryptoProvider()
  if (!hsmSessionOpen(hsm) || (key && !isHsmBackedKey(key))) return ossl
  const hsmProvider = new SoftHSMCryptoProvider(hsm.moduleRef.current!, hsm.hSessionRef.current!, {
    addKey: hsm.addKey,
  })
  return new DualCryptoProvider(hsmProvider, ossl)
}
