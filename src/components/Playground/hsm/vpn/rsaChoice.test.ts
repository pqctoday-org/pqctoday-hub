// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { rsaBitsFromChoice } from './rsaChoice'

describe('rsaBitsFromChoice', () => {
  it('returns the size the learner picked', () => {
    expect(rsaBitsFromChoice('RSA-2048')).toBe(2048)
    expect(rsaBitsFromChoice('RSA-3072')).toBe(3072)
    expect(rsaBitsFromChoice('RSA-4096')).toBe(4096)
  })

  it('falls back to 3072 for anything it does not offer', () => {
    expect(rsaBitsFromChoice('RSA-1024')).toBe(3072)
    expect(rsaBitsFromChoice('RSA')).toBe(3072)
    expect(rsaBitsFromChoice('')).toBe(3072)
  })
})
