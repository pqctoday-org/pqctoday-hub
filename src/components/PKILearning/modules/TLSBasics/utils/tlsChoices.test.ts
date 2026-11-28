// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { applyChoice, CLASSICAL_GROUPS, HYBRID_GROUPS } from './tlsChoices'

describe('applyChoice', () => {
  it('puts a newly chosen item at the end of the whole list', () => {
    expect(
      applyChoice(['X25519', 'X25519MLKEM768'], CLASSICAL_GROUPS, ['X25519', 'P-256'])
    ).toEqual(['X25519', 'X25519MLKEM768', 'P-256'])
  })

  it('removes an item turned off and leaves the other families where they are', () => {
    expect(applyChoice(['X25519MLKEM768', 'X25519', 'P-256'], CLASSICAL_GROUPS, ['P-256'])).toEqual(
      ['X25519MLKEM768', 'P-256']
    )
  })

  it('keeps the order of items that stay', () => {
    expect(
      applyChoice(['P-256', 'X25519MLKEM768'], HYBRID_GROUPS, [
        'X25519MLKEM768',
        'SecP256r1MLKEM768',
      ])
    ).toEqual(['P-256', 'X25519MLKEM768', 'SecP256r1MLKEM768'])
  })
})
