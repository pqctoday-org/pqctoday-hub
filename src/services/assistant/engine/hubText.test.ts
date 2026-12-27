// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { folded } from './hubText'

describe('folded', () => {
  it('gives back a word, also for one that is a property of every object', () => {
    expect(folded('constructors')).toBe('constructor')
    expect(folded('toString')).toEqual(expect.any(String))
  })
})
