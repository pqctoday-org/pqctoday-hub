// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { isWorldScreen } from './worldScreen'

describe('World screen size', () => {
  it('opens on computers and tablets in either orientation', () => {
    expect(isWorldScreen(1440, 900)).toBe(true)
    expect(isWorldScreen(768, 1024)).toBe(true)
    expect(isWorldScreen(1024, 768)).toBe(true)
    expect(isWorldScreen(744, 1133)).toBe(true)
  })

  it('opens on an unfolded foldable phone but not on a folded one or a phone', () => {
    expect(isWorldScreen(673, 841)).toBe(true)
    expect(isWorldScreen(375, 812)).toBe(false)
    expect(isWorldScreen(932, 430)).toBe(false)
  })
})
