// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { emphasisRankFor, hasEmphasisPersonaData, parseEmphasisPersonas } from './emphasisPersonas'

describe('emphasisPersonas', () => {
  it('parses semicolon-delimited persona:rank cells and ignores invalid tokens', () => {
    expect(parseEmphasisPersonas(undefined)).toBeUndefined()
    expect(parseEmphasisPersonas('   ')).toBeUndefined()
    expect(parseEmphasisPersonas('executive:1; grc:2; badtoken; architect:notanumber')).toEqual([
      { persona: 'executive', rank: 1 },
      { persona: 'grc', rank: 2 },
    ])
  })

  it('returns the lowest rank for a matching persona and null otherwise', () => {
    const entries = parseEmphasisPersonas('developer:3;executive:1;developer:2')
    expect(emphasisRankFor(entries, 'executive')).toBe(1)
    expect(emphasisRankFor(entries, 'developer')).toBe(2)
    expect(emphasisRankFor(entries, 'ops')).toBeNull()
    expect(emphasisRankFor(undefined, 'executive')).toBeNull()
  })

  it('detects whether a dataset carries role tags for a given persona', () => {
    const untagged = [{ emphasisPersonas: undefined }]
    const tagged = [{ emphasisPersonas: parseEmphasisPersonas('grc:1') }]
    expect(hasEmphasisPersonaData(untagged, 'grc')).toBe(false)
    expect(hasEmphasisPersonaData(tagged, 'grc')).toBe(true)
    expect(hasEmphasisPersonaData(tagged, 'developer')).toBe(false)
    expect(hasEmphasisPersonaData(tagged, null)).toBe(false)
  })
})
