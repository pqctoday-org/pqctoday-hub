// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { PROTOCOL_MATRIX, type DimensionStatus } from '@/data/pqcProtocolMatrix'
import {
  protocolReviewNote,
  stageLookupDate,
  specOwner,
  stageFacts,
  stageLabel,
  stageText,
} from './protocolStageWords'

const row = (id: string) => {
  const found = PROTOCOL_MATRIX.find((r) => r.id === id)
  if (!found) throw new Error(`no protocol ${id}`)
  return found
}

describe('protocol stage words', () => {
  it('never calls a specification published outside the IETF an RFC, or gives it an IETF number', () => {
    expect(specOwner(row('tpm'))).toEqual({ ietf: false, body: 'TCG' })
    expect(stageText(row('tpm').dimensions.pureKem, specOwner(row('tpm')))).toBe('Final · TCG')
    expect(stageText(row('pkcs11').dimensions.pureSig, specOwner(row('pkcs11')))).toBe(
      'Final · OASIS'
    )
    for (const r of PROTOCOL_MATRIX.filter((p) => !specOwner(p).ietf)) {
      for (const d of Object.values(r.dimensions) as DimensionStatus[]) {
        const label = stageLabel(d, specOwner(r))
        expect(label.level).toBeNull()
        expect(label.word).not.toMatch(/RFC/)
      }
    }
  })

  it('keeps the IETF scale for IETF work', () => {
    expect(specOwner(row('tls-1-3')).ietf).toBe(true)
    expect(stageText(row('tls-1-3').dimensions.hybridKem, specOwner(row('tls-1-3')))).toBe('7 RFC')
  })

  it('writes "does not apply" and "none" one way each in every row', () => {
    const words = { na: new Set<string>(), none: new Set<string>() }
    for (const r of PROTOCOL_MATRIX) {
      for (const d of Object.values(r.dimensions) as DimensionStatus[]) {
        if (d.value === 'na' || d.value === 'none') words[d.value].add(stageText(d, specOwner(r)))
      }
    }
    expect([...words.na]).toEqual(['— N/A'])
    expect([...words.none]).toEqual(['✗ None'])
  })

  it('gives the open record the same stage words as its row, for every protocol', () => {
    for (const r of PROTOCOL_MATRIX) {
      const words = Object.values(r.dimensions).map((d) => stageLabel(d, specOwner(r)).word)
      const facts = stageFacts(r)
      expect(facts).toHaveLength(4)
      facts.forEach((f, i) => expect(f.value.replace(/ \(stage \d of 7\)$/, '')).toBe(words[i]))
      for (const f of facts) expect(f.label).not.toMatch(/Kem|Sig\b/)
    }
    expect(stageFacts(row('kerberos')).map((f) => f.value)).toEqual([
      'Working group draft (stage 4 of 7)',
      'Working group draft (stage 4 of 7)',
      'Need identified (stage 1 of 7)',
      expect.any(String),
    ])
  })

  it('says "not yet reviewed" exactly where no check date is recorded', () => {
    for (const r of PROTOCOL_MATRIX) {
      const dates = Object.values(r.dimensions).filter(
        (d) => d.lastReviewed || stageLookupDate(d.stageNote)
      )
      const note = protocolReviewNote(r)
      if (dates.length === 0) expect(note, r.id).toMatch(/^Not yet reviewed/)
      else
        expect(note, r.id).toMatch(
          /^(Checked against the cited documents|Progress of the draft last checked): /
        )
    }
    expect(protocolReviewNote(row('pkcs11'))).toBe(
      'Checked against the cited documents: Pure KEM, Pure signature (13 Dec 2026). The other stages have no check date recorded.'
    )
  })

  it('never says "no check date" above a caption that gives one, and claims only the look-up', () => {
    expect(protocolReviewNote(row('tls-1-3'))).toBe(
      'Progress of the draft last checked: Pure KEM, Pure signature (17 Oct 2026). The other stages have no check date recorded.'
    )
    // Kerberos's captions date an adoption and a draft, never a check.
    expect(protocolReviewNote(row('kerberos'))).toMatch(/^Not yet reviewed/)
  })

  it('takes only an explicit check date from a caption', () => {
    expect(stageLookupDate('Verified live 2026-12-18: the draft is in the queue')).toBe(
      '2026-12-18'
    )
    expect(stageLookupDate('in the queue (awaiting an editor, checked 2026-12-05)')).toBe(
      '2026-12-05'
    )
    expect(stageLookupDate('adopted on 2026-11-03 and published on 2026-11-30')).toBeNull()
    expect(stageLookupDate('wg last call (datatracker 2026-10-15)')).toBeNull()
    expect(stageLookupDate(undefined)).toBeNull()
  })
})
