// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import manifest from '../manifest'
import { content } from '../content'
import { SOURCE_CLAIMS } from './sourceClaims'

describe('Web Crypto & PQC source claims', () => {
  const cited = new Set(content.standards.map((s) => s.id))
  const sections = new Set((manifest.learnSections ?? []).map((s) => s.id))

  it('every claim names a reading section of the lesson', () => {
    expect(SOURCE_CLAIMS.filter((c) => !sections.has(c.section)).map((c) => c.id)).toEqual([])
  })

  it('every Library source of a claim is cited by the lesson', () => {
    const missing = SOURCE_CLAIMS.flatMap((c) => c.sources.filter((s) => !cited.has(s)))
    expect(missing).toEqual([])
  })

  it('a claim without a Library source says whose statement it is', () => {
    expect(
      SOURCE_CLAIMS.filter((c) => c.sources.length === 0 && !c.attributedTo).map((c) => c.id)
    ).toEqual([])
  })
})
