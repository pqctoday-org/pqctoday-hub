// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import { ALL_BUILDINGS } from './cityBuildings'
import { useCityFacts } from './useCityFacts'
import { matchesQuantumFocus } from './worldCrypto'

describe('the quantum filter counts', () => {
  const { casesOf, facts } = renderHook(() => useCityFacts()).result.current

  it.each([
    ['hndl', facts.summary.hndlBuildings],
    ['hnfl', facts.summary.hnflBuildings],
    ['pqc', facts.summary.pqcBuildings],
  ] as const)('%s: the chip counts the buildings the filter highlights', (focus, chip) => {
    const highlighted = ALL_BUILDINGS.filter((b) =>
      matchesQuantumFocus(casesOf(b), facts.threats.get(b.id), focus)
    )
    expect(highlighted.length).toBeGreaterThan(0)
    expect(chip).toBe(highlighted.length)
  })
})
