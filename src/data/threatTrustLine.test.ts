// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { threatsData } from './threatsData'
import { lineageFor } from './threatClaimStatus'
import { publishedAfter, threatTrustLine, trustLineFor, type TrustFacts } from './threatTrustLine'

const base: TrustFacts = {
  lastVerified: '2026-12-20',
  lineage: lineageFor('NONE', null),
  libraryUnreviewed: false,
  sourceMayChange: false,
}

describe('the one trust line of a threat', () => {
  it('says when the record was checked, and nothing more when all is well', () => {
    expect(trustLineFor(base)).toBe('Checked against its source on 20 Dec 2026.')
  })
  it('asks for a new check when the source came out after the last one', () => {
    expect(trustLineFor({ ...base, published: '2026-12-29' })).toMatch(/a new check is due/)
    expect(trustLineFor({ ...base, published: '2026-12' })).not.toMatch(/a new check is due/)
    expect(publishedAfter('2027', '2026-12-20')).toBe(true)
  })
  it('keeps our check apart from the review of the Library summary', () => {
    expect(trustLineFor({ ...base, libraryUnreviewed: true })).toBe(
      'Checked against its source on 20 Dec 2026. Not reviewed yet: the summary of the source document in our Library.'
    )
  })
  it('says which part is our own analysis, and that a stronger source is sought', () => {
    const line = trustLineFor({
      ...base,
      lineage: { ...base.lineage, unconfirmed: 1 },
      sourceMayChange: true,
    })
    expect(line).toMatch(/our own analysis\./)
    expect(line).toMatch(/looking for a stronger source/)
  })
  it('never claims a check that has no date', () => {
    expect(trustLineFor({ ...base, lastVerified: undefined })).toBe(
      'Not yet checked against its source.'
    )
  })
  it('every published record has one that starts with its check', () => {
    for (const t of threatsData)
      expect(threatTrustLine(t), t.threatId).toMatch(/^(Checked|Last checked|Not yet checked)/)
  })
})
