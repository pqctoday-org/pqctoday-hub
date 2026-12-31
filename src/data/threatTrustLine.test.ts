// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { lineageFor } from './threatClaimStatus'
import { publishedAfter, trustLineFor, type TrustFacts } from './threatTrustLine'

const base: TrustFacts = {
  lastVerified: '2026-12-20',
  lineage: { ...lineageFor('NONE', null), sourceConfirmed: true, supported: 3, notChecked: 0 },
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
  it('says when the main claims, or some of them, are not checked one by one', () => {
    expect(trustLineFor({ ...base, lineage: lineageFor('NONE', null) })).toBe(
      'Checked against its source on 20 Dec 2026. Its main claims are not yet checked one by one.'
    )
    expect(
      trustLineFor({ ...base, lineage: { ...base.lineage, supported: 2, notChecked: 1 } })
    ).toMatch(/1 of its 3 main claims is not yet checked\./)
  })
  it('keeps every open point when a new check is due as well', () => {
    const line = trustLineFor({
      ...base,
      published: '2026-12-29',
      lineage: { ...base.lineage, supported: 1, unconfirmed: 1, notChecked: 1 },
    })
    expect(line).toMatch(/a new check is due/)
    expect(line).toMatch(/our own analysis/)
    expect(line).toMatch(/not yet checked/)
  })
})
