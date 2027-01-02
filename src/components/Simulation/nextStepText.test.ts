// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import type { StepKind } from '@/simulation'
import { nextStepText } from './sections'

const KINDS: StepKind[] = [
  'learn',
  'reference',
  'activity',
  'workshop',
  'catalog',
  'architecture',
  'recurrence',
  'measure',
]

describe('nextStepText', () => {
  it.each(KINDS)('on a phone, "%s" names its action and never points above', (kind) => {
    const text = nextStepText(kind, true)
    expect(text).toMatch(/^Next: /)
    expect(text).toContain('below')
    expect(text).not.toContain('above')
  })

  it('gives each phone step its own instruction', () => {
    expect(new Set(KINDS.map((k) => nextStepText(k, true))).size).toBe(KINDS.length)
  })

  it.each(KINDS)('on the board, "%s" points under the options, never above', (kind) => {
    const text = nextStepText(kind, false)
    expect(text).toMatch(/^Next: /)
    expect(text).toContain('under the options')
    expect(text).not.toContain('above')
  })

  it('on the board, says what finishes the task, and does not ask to open a target', () => {
    expect(nextStepText('learn', false)).toContain('Mark complete')
    expect(nextStepText('activity', false)).toContain('Save')
    expect(nextStepText('measure', false)).not.toContain('open')
  })
})
