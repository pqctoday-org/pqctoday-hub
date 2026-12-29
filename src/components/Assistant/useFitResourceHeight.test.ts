// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fittingHeight } from './useFitResourceHeight'

describe('fittingHeight', () => {
  it('takes away what does not fit, and gives back the room that is left', () => {
    expect(fittingHeight(447, 600)).toBe(153)
    expect(fittingHeight(382, 600)).toBe(218)
  })
  it('stops at the tallest height, at the shortest for a card a little too tall, and leaves a long card alone', () => {
    expect(fittingHeight(110, 600)).toBe(278)
    expect(fittingHeight(450, 600)).toBe(150)
    expect(fittingHeight(510, 600)).toBe(140)
    expect(fittingHeight(1510, 600)).toBeNull()
  })
})
