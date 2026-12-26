// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isPlainLookup } from './engine/plainLookup'

const yes = () => true
const no = () => false

describe('a value from the records answers a plain lookup only', () => {
  it.each([
    ['ML-DSA-65 signature and public key size', 'sizes'],
    ['When is the CNSA 2.0 deadline?', 'deadline'],
    ['What is Q-Day?', 'definition'],
    ['difference between Common Criteria and FIPS 140-3 certification', 'definitions'],
    ['Which HSMs support ML-DSA today?', 'linked_products'],
    ['Exactly what year will a quantum computer break RSA-2048?', 'forecast'],
    ['Who issued certificate 4282?', 'issued_by'],
  ])('%s (%s)', (q, field) => expect(isPlainLookup(q, field, yes)).toBe(true))

  it.each([
    ['a passage that shares words', 'How do I plan my migration?', 'passage'],
    ['half of a question', 'does openvpn support it and what version', 'pqc_support+partial'],
    ['advice', 'LMS or SLH-DSA for firmware signing, which should I use?', 'comparison'],
    [
      'a second question',
      'How big are ML-DSA-65 signatures and will they break TLS handshakes?',
      'sizes',
    ],
    ['another sort of question', 'Is WireGuard quantum safe?', 'definition'],
    ['a figure, not a meaning', 'What is the exact year a computer will break RSA?', 'definition'],
    ['a how-to', 'issue an ML-DSA certificate step by step', 'compliance_certificate'],
  ])('not for %s', (_why, q, field) => expect(isPlainLookup(q, field, yes)).toBe(false))

  it('not where the record says nothing of the part asked about', () => {
    expect(isPlainLookup('CNSA 2.0 deadline for firmware signing', 'deadline', no)).toBe(false)
  })
})
