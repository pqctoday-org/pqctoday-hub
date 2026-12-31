// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { PROTOCOL_MATRIX, type DimensionStatus } from '@/data/pqcProtocolMatrix'
import { specOwner, stageLabel, stageText } from './protocolStageWords'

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
})
