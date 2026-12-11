// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { libraryAssistantQuestion } from '@/components/Library/redesign/libraryDetailFacts'
import { askFromPage, knowledgeReader } from './askFromPage'

/**
 * The Library details view's "Ask Assistant" button, asked from the record's own address (`/library?open=LIB:<ref>`): the
 * page reads as that record, the question is read in the format it was written for, and the answer is about that record.
 */
const CASES: [tag: string, intent: string][] = [
  ['LIB:3GPP TS 33.501 Rel-19', 'name'], // Standard
  ['LIB:FDA-Drug-Supply-Chain-Security-Act-DSCSA', 'name'], // Regulation
  ['LIB:Microsoft-KB5099536', 'name'], // Reference
  ['LIB:A-Standard-for-the-Transmission-of-IP-Datagrams-over-Etherne', 'source_document'], // RFC
  ['LIB:draft-fregly-research-agenda-for-pqc-dnssec-02', 'source_document'], // Internet-Draft
]

describe('the Ask Assistant button of a Library record', () => {
  it.each(CASES)('%s: asked from its details view, the answer is about it', (tag, intent) => {
    const record = knowledgeReader().get(tag)
    expect(record, tag).toBeDefined()
    const question = libraryAssistantQuestion({
      documentTitle: String(record?.label),
      documentType: String(record?.fields?.document_type),
    })
    const got = askFromPage(question, `/library?open=${tag}`)
    expect(got.pageTag).toBe(tag)
    expect(got.intent, question).toBe(intent)
    expect(got.anchor, question).toBe(tag)
  })
})
