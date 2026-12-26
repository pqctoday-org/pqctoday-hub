// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { Folder } from './engine/hubText'
import { frameOf, kindOf, sameQuestion, thingsOf } from './engine/questionFrame'

const folder = new Folder()
folder.addName('ML-KEM')
const same = (asked: string, stored: string, answer = '') =>
  sameQuestion(
    frameOf(asked, folder),
    frameOf(stored, folder),
    thingsOf(folder.tokens(answer, true)),
    () => 1
  )

describe('question frame', () => {
  it('reads what kind of question it is', () => {
    expect(kindOf('How can I check that my tunnel uses ML-KEM?')).toBe('check')
    expect(kindOf('What happens if the other side is older?')).toBe('scenario')
    expect(kindOf('Is it worth it for a small office?')).toBe('worth')
    expect(kindOf('Do certificates have to be replaced?')).toBe('need')
    expect(kindOf('Why is my tunnel slow?')).toBe('why')
  })

  it('sees the same question in other words', () => {
    expect(
      same(
        'What happens if one router supports PQC and the other does not?',
        'What happens when only one VPN gateway supports ML-KEM?'
      )
    ).toBe(true)
    expect(same('Does Acme support a PresharedKey?', 'Does Acme support a pre-shared key?')).toBe(
      true
    )
  })

  it('keeps apart two products, two kinds of question and two settings', () => {
    expect(same('Does Acme support a pre-shared key?', 'Does Bolt support a pre-shared key?')).toBe(
      false
    )
    expect(
      same('Why does Acme support a pre-shared key?', 'Does Acme support a pre-shared key?')
    ).toBe(false)
    const check = 'How can I check that a VPN tunnel uses ML-KEM?'
    expect(same('How do I know if PQC is working on my routers?', check, 'gateway')).toBe(true)
    expect(same('How do I know if PQC is working in my browser?', check, 'gateway')).toBe(false)
  })

  it('does not match when the visitor asks for more than the stored question holds', () => {
    expect(
      same(
        'Does Acme support a pre-shared key on Windows laptops with smart cards?',
        'Does Acme support a pre-shared key?'
      )
    ).toBe(false)
  })
})
