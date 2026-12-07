// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A section the page marks read on its own (the reader dwelt on it) can be ticked a moment before the
 * screen shows it. A click on the still-empty box in that moment means "read": it keeps the tick
 * instead of taking it back. After the moment, the box toggles as before.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useModuleStore, UNTICK_GRACE_MS } from './useModuleStore'
import { LEARN_SECTIONS } from '@/components/PKILearning/moduleData'

vi.mock('../utils/analytics', () => ({
  logModuleStart: vi.fn(),
  logModuleComplete: vi.fn(),
  logStepComplete: vi.fn(),
  logArtifactGenerated: vi.fn(),
}))

const LESSON = 'pqc-business-case'
const SECTION = (LEARN_SECTIONS[LESSON] ?? [])[0]?.id as string
const checked = () =>
  useModuleStore.getState().modules[LESSON]?.learnSectionChecks?.[SECTION] ?? false

describe('a click right after the page marked a section read keeps the tick', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-06T12:00:00Z'))
    useModuleStore.getState().resetProgress()
  })
  afterEach(() => vi.useRealTimers())

  it('has a section to work with', () => {
    expect(SECTION).toBeTruthy()
  })

  it('keeps the tick when the click lands within the grace window', () => {
    useModuleStore.getState().markLearnSectionRead(LESSON, SECTION)
    vi.advanceTimersByTime(UNTICK_GRACE_MS - 50)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION)
    expect(checked()).toBe(true)
  })

  it('takes the tick back when the reader clicks after the window', () => {
    useModuleStore.getState().markLearnSectionRead(LESSON, SECTION)
    vi.advanceTimersByTime(UNTICK_GRACE_MS + 50)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION)
    expect(checked()).toBe(false)
  })

  it('after the page marked it read, the reader can still untick, re-tick and untick by hand at once', () => {
    useModuleStore.getState().markLearnSectionRead(LESSON, SECTION)
    vi.advanceTimersByTime(UNTICK_GRACE_MS + 50)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION) // untick
    expect(checked()).toBe(false)
    vi.advanceTimersByTime(100)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION) // tick by hand
    expect(checked()).toBe(true)
    vi.advanceTimersByTime(100)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION) // untick by hand, well inside the window
    expect(checked()).toBe(false)
  })

  it('a section already ticked by hand is not put under the window when the page reads it', () => {
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION) // tick by hand
    vi.advanceTimersByTime(100)
    useModuleStore.getState().markLearnSectionRead(LESSON, SECTION) // the dwell fires on an already-ticked section
    vi.advanceTimersByTime(100)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION) // untick by hand
    expect(checked()).toBe(false)
  })

  it('a tick the reader made by hand can be taken back at once', () => {
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION)
    expect(checked()).toBe(true)
    useModuleStore.getState().toggleLearnSection(LESSON, SECTION)
    expect(checked()).toBe(false)
  })
})
