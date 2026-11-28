// SPDX-License-Identifier: AGPL-3.0-only
// Progress: two lanes of dated milestones, and one list of the sources with no structured date.
import { openClosedSections } from '@/test/openClosedSections'
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { buildObligations } from '../obligations/obligationsModel'
import { ProgressTab } from './ProgressTab'

const EU_FINANCE = { country: 'France', industry: 'Finance & Insurance', region: 'eu' as const }

describe('ProgressTab lanes', () => {
  it('has the lanes "Dates already passed" and "Ahead", and a list "No structured date recorded"', () => {
    render(
      <MemoryRouter>
        <ProgressTab
          chrome={{ header: null, notice: null, isPhone: false }}
          landscape={null}
          landscapeOpen={false}
          onLandscapeOpenChange={() => {}}
          rows={buildObligations(EU_FINANCE)}
          onOpenDetail={() => {}}
          currentYear={2026}
        />
      </MemoryRouter>
    )
    openClosedSections()
    const passed = document.querySelector('[data-lane="passed"]') as HTMLElement
    const ahead = document.querySelector('[data-lane="ahead"]') as HTMLElement
    expect(within(passed).getByText(/Dates already passed/)).toBeInTheDocument()
    expect(within(ahead).getByText(/Ahead/)).toBeInTheDocument()
    // Dates in a lane are years from the structured column, earliest first.
    const years = (lane: HTMLElement) =>
      within(lane)
        .getAllByText(/^\d{4}$/)
        .map((e) => Number(e.textContent))
    expect(years(passed).every((y) => y < 2026)).toBe(true)
    expect(years(ahead).every((y) => y >= 2026)).toBe(true)
    expect(years(ahead)).toEqual([...years(ahead)].sort((a, b) => a - b))
    expect(screen.getByRole('heading', { name: 'No structured date recorded' })).toBeInTheDocument()
  })

  it('opens the framework from a lane item and from an undated row', () => {
    const opened: string[] = []
    render(
      <MemoryRouter>
        <ProgressTab
          chrome={{ header: null, notice: null, isPhone: false }}
          landscape={null}
          landscapeOpen={false}
          onLandscapeOpenChange={() => {}}
          rows={buildObligations(EU_FINANCE)}
          onOpenDetail={(fw) => opened.push(fw.id)}
          currentYear={2026}
        />
      </MemoryRouter>
    )
    openClosedSections()
    const laneButton = document.querySelector('[data-lane="ahead"] button') as HTMLElement
    laneButton.click()
    const row = screen.getAllByRole('button', { name: /^Open / })[0]
    row.click()
    expect(opened).toHaveLength(2)
  })
})
