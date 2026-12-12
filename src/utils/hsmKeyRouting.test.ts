// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { hsmHoldsKey, hsmSessionOpen } from './hsmKeyRouting'

const hsm = (isReady: boolean, module: unknown = {}, session: unknown = 1) => ({
  isReady,
  moduleRef: { current: module },
  hSessionRef: { current: session },
})

describe('hsm key routing', () => {
  it('opens only when the HSM is ready with a module and a session', () => {
    expect(hsmSessionOpen(hsm(true))).toBe(true)
    expect(hsmSessionOpen(hsm(false))).toBe(false)
    expect(hsmSessionOpen(hsm(true, null))).toBe(false)
    expect(hsmSessionOpen(hsm(true, {}, 0))).toBe(false)
  })

  it('uses the HSM only for a key the HSM holds', () => {
    // A key made in software before the HSM was ready has no handle.
    expect(hsmHoldsKey(hsm(true), undefined)).toBe(false)
    expect(hsmHoldsKey(hsm(true), null)).toBe(false)
    expect(hsmHoldsKey(hsm(true), 0)).toBe(false)
    expect(hsmHoldsKey(hsm(true), 7)).toBe(true)
    expect(hsmHoldsKey(hsm(false), 7)).toBe(false)
  })
})
