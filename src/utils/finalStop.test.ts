// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { withFinalStop } from './finalStop'

describe('withFinalStop', () => {
  it('adds a full stop to a phrase', () => {
    expect(withFinalStop('Create vendor scorecards')).toBe('Create vendor scorecards.')
  })

  it('keeps one closing full stop on a sentence', () => {
    expect(withFinalStop('Track KPIs. Choose this over the other.')).toBe(
      'Track KPIs. Choose this over the other.'
    )
  })
})
