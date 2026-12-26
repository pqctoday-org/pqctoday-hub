// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { phoneLinkTarget } from './simPhoneLinks'

describe('phoneLinkTarget', () => {
  it('opens a lesson on its own page', () => {
    expect(phoneLinkTarget({ kind: 'learn', label: 'x', to: '/learn/pqc-business-case' })).toBe(
      'page'
    )
  })
  it.each(['architecture', 'measure'] as const)('keeps a %s step in the simulation', (kind) => {
    expect(phoneLinkTarget({ kind, label: 'x', to: '/simulation' })).toBe('decide')
  })
  it('opens nothing for a link that matched no step, or a page that is gone', () => {
    expect(phoneLinkTarget(null)).toBe('none')
    expect(phoneLinkTarget({ kind: 'reference', label: 'x', to: '/no-such-page' })).toBe('none')
  })
})
