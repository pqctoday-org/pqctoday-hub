// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { prepareAnswer, type RenderableAnswer } from './answerRules'

describe('prepareAnswer text clean-up', () => {
  it('keeps line breaks and removes internal markers and doubled words', () => {
    const { answerText } = prepareAnswer({
      state: 'answer',
      question: 'q',
      answerText: 'First line (PAGE:/learn).\n\nClassical  Classical key exchange.\n  - item',
      groups: [],
    } as unknown as RenderableAnswer)
    expect(answerText).toBe('First line.\n\nClassical key exchange.\n  - item')
  })
})
