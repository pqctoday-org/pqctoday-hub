// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import * as sectionQuestions from './data/sectionQuestions'
import ragSummary from './rag-summary.md?raw'
import contentSource from './content.ts?raw'

describe('email signing: ETSI TS 119 312 edition', () => {
  it('gives the long-term preservation advice as the current edition words it', () => {
    for (const text of [JSON.stringify(sectionQuestions), ragSummary]) {
      expect(text).toContain('renewed evidence can use hash-based or hybrid signatures')
      expect(text).toContain('the renewal can use hash-based or hybrid signatures')
      expect(text).not.toMatch(/quantum-safe archive timestamps/)
    }
  })

  it('cites the edition its answers name', () => {
    expect(contentSource).toContain('ETSI-TS-119-312-V2-2-1-')
    expect(contentSource).not.toContain('ETSI-TS-119-312-V2-1-1-')
  })
})
