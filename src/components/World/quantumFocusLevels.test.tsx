// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, renderHook } from '@testing-library/react'
import { threatMatchesClass } from '@/components/Threats/threatClassification'
import { ALL_BUILDINGS, CITY_BUILDINGS } from './cityBuildings'
import { CityPlacesList } from './CityPlacesList'
import {
  FOCUS_LEVEL_LABEL,
  FOCUS_NAME,
  QUANTUM_ATTACK_FOCUSES,
  focusCountsInWords,
  focusCountsShort,
  quantumFocusLevel,
} from './quantumFocusLevels'
import { useCityFacts } from './useCityFacts'
import { matchesQuantumFocus } from './worldCrypto'

const { casesOf, facts } = renderHook(() => useCityFacts()).result.current
const ids = (n: number, prefix = 'p') => new Set(Array.from({ length: n }, (_, i) => prefix + i))

describe.each(QUANTUM_ATTACK_FOCUSES)('the two levels of the %s filter', (focus) => {
  const { scenario, exposed } = facts.focusLevels[focus]

  it('share no building, and together are the buildings the filter highlights', () => {
    expect([...scenario].filter((id) => exposed.has(id))).toEqual([])
    const lit = ALL_BUILDINGS.filter((b) =>
      matchesQuantumFocus(casesOf(b), facts.threats.get(b.id), focus)
    ).map((b) => b.id)
    expect([...scenario, ...exposed].sort()).toEqual(lit.sort())
  })

  it('tell places apart: neither level is empty', () => {
    expect(scenario.size).toBeGreaterThan(0)
    expect(exposed.size).toBeGreaterThan(0)
  })

  it('name a scenario only where an attack of that kind is published', () => {
    for (const b of ALL_BUILDINGS) {
      const attacks = facts.threats.get(b.id)!.attacks
      expect(scenario.has(b.id), b.id).toBe(attacks.some((t) => threatMatchesClass(t, focus)))
    }
  })

  it('are written out for each place in the list', () => {
    render(
      <CityPlacesList
        buildings={ALL_BUILDINGS}
        casesOf={casesOf}
        mode="quantum"
        quantumFocus={focus}
        selectedId={null}
        onSelect={() => {}}
        onClose={() => {}}
      />
    )
    for (const b of ALL_BUILDINGS) {
      const level = quantumFocusLevel(casesOf(b), facts.threats.get(b.id), focus)
      const row = document.querySelector(`[data-place="${b.id}"]`)
      if (level)
        expect(row, b.id).toHaveTextContent(`${FOCUS_NAME[focus]}: ${FOCUS_LEVEL_LABEL[level]}`)
      else expect(row, b.id).not.toHaveTextContent(FOCUS_NAME[focus])
    }
  })

  it('count only places that hold services, so "every place" can be said', () => {
    const city = new Set(CITY_BUILDINGS.map((b) => b.id))
    expect([...scenario, ...exposed].filter((id) => !city.has(id))).toEqual([])
  })
})

describe('the filters without levels', () => {
  it('have none', () => {
    const b = CITY_BUILDINGS[0]
    for (const focus of ['all', 'pqc'] as const)
      expect(quantumFocusLevel(casesOf(b), facts.threats.get(b.id), focus)).toBeNull()
  })
})

describe('the counts in words', () => {
  it('say both numbers', () => {
    const sets = { scenario: ids(3), exposed: ids(2, 'q') }
    expect(focusCountsInWords('hndl', sets, 9)).toBe(
      'Data copied today could be read once a large quantum computer exists. 3 places have a named attack scenario; 2 more use cryptography exposed to it.'
    )
    expect(focusCountsShort(sets)).toBe('3 with a named scenario, 2 more exposed')
  })

  it('say so plainly when it is every place', () => {
    expect(focusCountsInWords('hnfl', { scenario: ids(3), exposed: ids(1, 'q') }, 4)).toBe(
      'Digital signatures could be faked once a large quantum computer exists. Every place here is exposed: 3 have a named attack scenario; 1 more uses cryptography exposed to it.'
    )
  })

  it('leave out an empty level', () => {
    expect(focusCountsInWords('hndl', { scenario: ids(1), exposed: ids(0) }, 9)).toBe(
      'Data copied today could be read once a large quantum computer exists. 1 place has a named attack scenario.'
    )
    expect(focusCountsInWords('hndl', { scenario: ids(0), exposed: ids(2) }, 9)).toBe(
      'Data copied today could be read once a large quantum computer exists. 2 places use cryptography exposed to it.'
    )
    expect(focusCountsShort({ scenario: ids(0), exposed: ids(2) })).toBe('2 exposed')
    expect(focusCountsInWords('hndl', { scenario: ids(0), exposed: ids(0) }, 9)).toBe(
      'Data copied today could be read once a large quantum computer exists. No place here is exposed to this.'
    )
  })
})
