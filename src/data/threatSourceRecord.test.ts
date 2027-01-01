// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { StandardRef } from './standardsRegistry'
import {
  findSourceRecord,
  sameDocumentKey,
  sourceKindText,
  threatSourceKindLine,
  threatSourceRecord,
} from './threatSourceRecord'
import { threatsData } from './threatsData'

const doc = (over: Partial<StandardRef>): StandardRef => ({
  id: 'DOC-1',
  title: 'A study of quantum risks in trains',
  status: '',
  type: 'Research Paper',
  organization: '',
  deepLink: '/library?ref=DOC-1',
  url: 'https://example.org/a.pdf',
  ...over,
})
const threat = { mainSource: 'Source', sourceUrl: 'http://www.example.org/a.pdf#page=3' }
const find = (t: Parameters<typeof findSourceRecord>[0], docs: StandardRef[]) =>
  findSourceRecord(t, docs, (id) => docs.find((d) => d.id === id))

describe('the Library record of a threat source', () => {
  it('compares addresses without what does not change the document', () => {
    expect(sameDocumentKey('http://www.Example.org/a%20b/')).toBe('example.org/a b')
    expect(sameDocumentKey('https://example.org/d?id=1')).not.toBe(
      sameDocumentKey('https://example.org/d?id=2')
    )
    expect(sameDocumentKey('not an address')).toBeNull()
  })

  it('prefers a reviewed link of the record, then any document with the address', () => {
    const docs = [doc({}), doc({ id: 'DOC-2' })]
    expect(find(threat, docs)?.record.id).toBe('DOC-1')
    expect(find({ ...threat, relatedStandards: ['DOC-2'] }, docs)?.record.id).toBe('DOC-2')
    // A reviewed link to another document is not the source.
    const other = [doc({ id: 'STD', url: 'https://example.org/std' }), doc({})]
    expect(find({ ...threat, relatedStandards: ['STD'] }, other)?.record.id).toBe('DOC-1')
  })

  it('falls back to the full title, and never guesses between two or from a short one', () => {
    const t = { mainSource: 'X. Y, "A Study of Quantum Risks in Trains", 2026', sourceUrl: '' }
    expect(find(t, [doc({})])).toMatchObject({ matchedBy: 'title', record: { id: 'DOC-1' } })
    expect(find(t, [doc({}), doc({ id: 'DOC-2' })])).toBeNull()
    expect(find(t, [doc({ title: 'Quantum Risks' })])).toBeNull()
  })

  it('never offers a retired document', () => {
    expect(find(threat, [doc({ retired: true })])).toBeNull()
    for (const t of threatsData)
      expect(threatSourceRecord(t)?.record.retired, t.threatId).toBeFalsy()
  })

  it.each([
    'AERO-009',
    'RAIL-006',
    'SUPPLY-006',
    'WATER-006',
    'GOV-013',
    'PCI-007',
    'CI-004',
    'CI-005',
    'IOT-010',
    'IT-012',
  ])('finds the record of the source of %s', (id) => {
    const t = threatsData.find((x) => x.threatId === id)!
    expect(threatSourceRecord(t)?.matchedBy).toBe('address')
  })
})

describe('the kind of source', () => {
  const kind = (mainSource: string, type?: string, issuer?: Parameters<typeof sourceKindText>[2]) =>
    sourceKindText({ mainSource, sourceUrl: '', peerReviewed: undefined }, type, issuer)

  it('is read from the document, not from how good its address is', () => {
    expect(kind('R. Smith, "Trains", PhD thesis', 'Research Paper')).toBe('university thesis')
    expect(kind('ETSI TR 103 949 V1.1.1', 'Standard')).toMatch(/^technical report/)
    expect(kind('RFC 9019', 'RFC')).toBe('IETF RFC')
    expect(kind('A paper', 'Research Paper')).toMatch(/not marked as peer reviewed/)
    expect(kind('A report', 'Industry Report', 'Government')).toMatch(/government or public body/)
    expect(kind('A report')).toBeNull()
  })

  it('calls no paper or thesis an official authority or a standard', () => {
    const line = (id: string) => threatSourceKindLine(threatsData.find((t) => t.threatId === id)!)
    expect(line('RAIL-006')).toBe('Source type: university thesis')
    expect(line('SUPPLY-006')).toBe('Source type: peer-reviewed research paper')
    expect(line('CI-005')).toMatch(/government or public body/)
  })
})
