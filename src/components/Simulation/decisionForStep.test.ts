// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { decisionForStep } from './decisionForStep'

const STEP = 'p0:0.1:'
const ask = (attempts: Record<string, { correct: boolean }>, task = 'b') =>
  decisionForStep(attempts, STEP, `${STEP}${task}`)

describe('decisionForStep', () => {
  it('asks the question on the first task of a step', () => {
    expect(ask({})).toBeNull()
    expect(ask({ 'p0:0.2:a': { correct: true }, 'p1:0.1:a': { correct: true } })).toBeNull()
  })

  it('does not ask again after a right or a wrong answer on an earlier task', () => {
    expect(ask({ [`${STEP}a`]: { correct: true } })).toBe('right')
    expect(ask({ [`${STEP}a`]: { correct: false } })).toBe('wrong')
  })

  it('leaves a wrong answer on the current task to its own outcome', () => {
    expect(ask({ [`${STEP}b`]: { correct: false } })).toBeNull()
  })
})
