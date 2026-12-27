// SPDX-License-Identifier: AGPL-3.0-only
import { beforeAll, describe, expect, it } from 'vitest'
import { answer } from './adapter'
import { notStatable, offTopic } from './engine/answerFit'
import { namesHolder } from './engine/certMipReader'
import { UNCHECKED } from './engine/statementReader'
import { stubKnowledgeFetch } from './testSupport'

describe('when a direct answer is not shown', () => {
  it.each([
    'Is our mail server compliant?',
    'Did my company pass the audit?',
    'What will Acme charge us for the upgrade?',
    'On what exact day will RSA be broken?',
  ])('"%s" cannot be stated by a reference site', (q) => expect(notStatable(q)).toBe(true))

  it.each([
    'Is my WhatsApp safe from quantum computers?',
    'Do we need to replace our HSMs?',
    'When will quantum computers break RSA?',
    'How much does a migration cost?',
  ])('"%s" can', (q) => expect(notStatable(q)).toBe(false))

  it('withdraws a long text that shares too few words with the question, never a short field value', () => {
    expect(offTopic('x'.repeat(200), 0.1)).toBe(true)
    expect(offTopic('1,952 bytes', 0)).toBe(false)
    expect(offTopic('x'.repeat(200), 0.3, 0.9)).toBe(false)
    expect(offTopic('x'.repeat(200), 0.2, 0.5)).toBe(true)
  })

  it('takes a certificate only when its vendor or product is named', () => {
    expect(namesHolder(['samsung'], 'Samsung Electronics Co., Ltd.', 'Samsung Kernel')).toBe(true)
    expect(namesHolder(['security', 'levels', 'explained'], 'Acme', 'Security Levels Module')).toBe(
      false
    )
    expect(namesHolder(['long', 'take', 'average'], 'Century Longmai', 'mToken')).toBe(false)
  })
})

describe('the closest statements among the resources', () => {
  beforeAll(() => void stubKnowledgeFetch())

  it('labels a statement from a document summary, and lists a page in its own words without the label', async () => {
    const a = await answer('What self-tests does FIPS 140-3 require for ML-KEM?')
    if (!('groups' in a)) throw new Error(a.state)
    const shown = a.groups.flatMap((g) => g.rows).map((r) => String(r.extract))
    expect(shown.some((x) => /self-test/i.test(x))).toBe(true)
    for (const x of shown.filter((t) => t.includes('Key Takeaways')))
      expect(x.startsWith(UNCHECKED)).toBe(true)
  }, 60_000)

  it('does not answer a question about certification rules with one certificate', async () => {
    const a = await answer('FIPS 140-3 security levels explained')
    expect(JSON.stringify('direct' in a ? a.direct : {})).not.toContain('Scope note')
  }, 60_000)
})
