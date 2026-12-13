// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import { pageTagFor, type PageLookup } from './pageTag'

const rec = (id: string, link: string): KnowledgeRecord => ({ id, link }) as KnowledgeRecord
const records = [
  rec('LM-001', '/learn/pqc-101'),
  rec('LM-001/s:algorithms', '/learn/pqc-101?section=algorithms'),
  rec('PAGE:compliance', '/compliance'),
  rec('CMP:CNSA-2', '/compliance?framework=CNSA-2'),
  rec('PAGE:library', '/library'),
  rec('LIB:FIPS-203', '/library?ref=FIPS-203'),
  rec('PAGE:ai', '/ai'),
  rec('LIB:AI-0001', '/ai?id=AI:AI-0001'),
  rec('PAGE:quantum', '/quantum'),
  rec('LIB:QT-0001', '/quantum?id=QT:QT-0001'),
]
const reader: PageLookup = {
  get: (tag) => records.find((r) => r.id === tag),
  recordAt: (address) => records.find((r) => r.link === address),
}

describe('the tag of the page the learner is on', () => {
  it('keeps a tag the model knows and drops one it does not', () => {
    expect(pageTagFor('LM-001', reader)).toBe('LM-001')
    expect(pageTagFor('LM-001/s:algorithms', reader)).toBe('LM-001/s:algorithms')
    expect(pageTagFor('LM-999', reader)).toBeNull()
  })
  it('reads a lesson address, with or without a trailing slash, a fragment or other query parts', () => {
    expect(pageTagFor('/learn/pqc-101', reader)).toBe('LM-001')
    expect(pageTagFor('/learn/pqc-101/', reader)).toBe('LM-001')
    expect(pageTagFor('/learn/pqc-101#top', reader)).toBe('LM-001')
    expect(pageTagFor('/learn/pqc-101?tab=workshop', reader)).toBe('LM-001')
  })
  it('reads a section address as the section, and a record address as the record', () => {
    expect(pageTagFor('/learn/pqc-101?section=algorithms', reader)).toBe('LM-001/s:algorithms')
    expect(pageTagFor('/learn/pqc-101?x=1&section=algorithms', reader)).toBe('LM-001/s:algorithms')
    expect(pageTagFor('/compliance?framework=CNSA-2', reader)).toBe('CMP:CNSA-2')
  })
  it('falls back to the page when the record is not in the model', () => {
    expect(pageTagFor('/compliance?framework=NOPE', reader)).toBe('PAGE:compliance')
  })
  it('is null for no page, the home page and a page the model does not list', () => {
    for (const page of [undefined, null, '', '   ', '/', '/nowhere']) {
      expect(pageTagFor(page, reader)).toBeNull()
    }
  })
  it('reads an open record (?open=<tag>) as that record when the model knows the tag', () => {
    expect(pageTagFor('/library?open=LIB:FIPS-203', reader)).toBe('LIB:FIPS-203')
    expect(pageTagFor('/library?open=LIB%3AFIPS-203', reader)).toBe('LIB:FIPS-203')
    expect(pageTagFor('/library?q=kem&open=LIB:FIPS-203#top', reader)).toBe('LIB:FIPS-203')
  })
  it('falls back to the address when the open value is not a known tag', () => {
    expect(pageTagFor('/library?open=LIB:NOPE', reader)).toBe('PAGE:library')
    expect(pageTagFor('/library?open=', reader)).toBe('PAGE:library')
    expect(pageTagFor('/nowhere?open=LIB:NOPE', reader)).toBeNull()
  })
  it('still reads a record address (?ref=) even alongside other query params', () => {
    expect(pageTagFor('/library?ref=FIPS-203', reader)).toBe('LIB:FIPS-203')
    expect(pageTagFor('/library?q=kem&ref=FIPS-203', reader)).toBe('LIB:FIPS-203')
  })
  it('reads an open AI or Quantum document (?id=AI:<ref>, ?id=QT:<ref>, or bare ref) as its model record', () => {
    expect(pageTagFor('/ai?id=AI:AI-0001', reader)).toBe('LIB:AI-0001')
    expect(pageTagFor('/ai?topic=threat&id=AI%3AAI-0001', reader)).toBe('LIB:AI-0001')
    expect(pageTagFor('/ai?id=AI-0001', reader)).toBe('LIB:AI-0001')
    expect(pageTagFor('/quantum?id=QT:QT-0001', reader)).toBe('LIB:QT-0001')
    expect(pageTagFor('/quantum?id=QT-0001', reader)).toBe('LIB:QT-0001')
    expect(pageTagFor('/ai?id=AI:NOPE', reader)).toBe('PAGE:ai')
    expect(pageTagFor('/quantum?id=QT:NOPE', reader)).toBe('PAGE:quantum')
  })
  it('reads ?framework= with extra query params as the compliance record', () => {
    expect(pageTagFor('/compliance?tab=overview&framework=CNSA-2', reader)).toBe('CMP:CNSA-2')
  })
})
