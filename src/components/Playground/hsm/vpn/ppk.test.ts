// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { ppkBytes, randomPpk } from './ppk'

describe('post-quantum pre-shared key length', () => {
  it('counts hex digits as half a byte each, with or without 0x and outer spaces', () => {
    expect(ppkBytes('ab'.repeat(32))).toBe(32)
    expect(ppkBytes(`  0x${'AB'.repeat(16)} `)).toBe(16)
  })
  it('counts other text as it is typed, and nothing as no key', () => {
    expect(ppkBytes('not-hex-text')).toBe(12)
    expect(ppkBytes('')).toBe(0)
  })
  it('draws a fresh 256-bit value', () => {
    const a = randomPpk()
    expect(ppkBytes(a)).toBe(32)
    expect(randomPpk()).not.toBe(a)
  })
})
