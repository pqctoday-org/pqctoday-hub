// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { libraryAssistantQuestion } from './libraryDetailFacts'

describe('the Ask Assistant question for a Library document', () => {
  it('is the bare title, with no author, type or summary', () => {
    expect(
      libraryAssistantQuestion({ documentTitle: '  FIPS 203 ML-KEM  ', documentType: 'Standard' })
    ).toBe('FIPS 203 ML-KEM')
  })
  it('asks where to read RFCs, Internet-Drafts and research papers', () => {
    for (const documentType of ['RFC', 'Internet-Draft', 'Research Paper']) {
      expect(libraryAssistantQuestion({ documentTitle: 'RFC 9629', documentType })).toBe(
        'Where can I read RFC 9629?'
      )
    }
  })
})
