// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import {
  FIPS_STATUSES,
  fipsChipText,
  fipsFirstSentence,
  fipsStatusChip,
  fipsViewerFacts,
  parseFipsStatus,
} from './fipsStatus'
import { softwareData } from './migrateData'

describe('FIPS status (UX grammar D8)', () => {
  it('holds the five fixed words', () => {
    expect([...FIPS_STATUSES]).toEqual([
      'Validated',
      'Algorithm only (CAVP)',
      'In process',
      'None',
      'Not stated',
    ])
  })

  it('reads a word it knows and nothing else', () => {
    expect(parseFipsStatus('Validated')).toBe('Validated')
    expect(parseFipsStatus(' In process ')).toBe('In process')
    expect(parseFipsStatus('')).toBeUndefined()
    expect(parseFipsStatus(undefined)).toBeUndefined()
    expect(parseFipsStatus('Yes (FIPS 140-3)')).toBeUndefined()
    expect(parseFipsStatus('validated')).toBeUndefined()
  })

  it('shows the status word when the column holds one', () => {
    expect(fipsChipText({ fipsStatus: 'Algorithm only (CAVP)', fipsValidated: 'x' })).toEqual({
      text: 'Algorithm only (CAVP)',
      partial: false,
    })
    expect(fipsStatusChip('Validated')).toEqual({ family: 'category', word: 'FIPS: Validated' })
  })

  it('until the column is filled, shows the first sentence of the text and "…"', () => {
    expect(
      fipsChipText({ fipsValidated: 'Yes (FIPS 140-3 CMVP #4684). Classical algorithms only.' })
    ).toEqual({ text: 'Yes (FIPS 140-3 CMVP #4684). …', partial: true })
    expect(fipsChipText({ fipsValidated: 'No' })).toEqual({ text: 'No …', partial: true })
    expect(fipsChipText({ fipsValidated: '   ' })).toBeNull()
    expect(fipsChipText({})).toBeNull()
    expect(fipsFirstSentence('One. Two.')).toBe('One.')
  })

  it('carries the via-module note beside the status, and the viewer shows it in full', () => {
    const note = 'via module: QASM Cryptographic Module (CMVP #5497)'
    expect(fipsChipText({ fipsStatus: 'Validated', fipsStatusNote: note })).toEqual({
      text: 'Validated',
      partial: false,
      note,
    })
    expect(fipsViewerFacts({ fipsStatus: 'Validated', fipsStatusNote: note })).toEqual([
      { key: 'fips_status', value: 'Validated' },
      { key: 'fips_status_note', value: note, full: true },
    ])
    expect(fipsViewerFacts({ fipsStatusNote: note })).toEqual([]) // a note with no status shows nothing
    expect(fipsViewerFacts({})).toEqual([])
  })

  it('the loaded catalogue handles an empty column: every product has a word or none', () => {
    expect(softwareData.length).toBeGreaterThan(0)
    for (const p of softwareData) {
      if (p.fipsStatus !== undefined) expect(FIPS_STATUSES).toContain(p.fipsStatus)
    }
  })
})
