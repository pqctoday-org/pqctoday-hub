// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { CRQCScenarioPlanner, buildCrqcScenarioMarkdown } from './CRQCScenarioPlanner'
import { useModuleStore } from '@/store/useModuleStore'

vi.mock('@/hooks/useExecutiveModuleData', () => ({
  useExecutiveModuleData: () => ({
    migrationDeadlineYear: null,
    industry: '',
    country: '',
    hndlRiskWindow: null,
  }),
}))
vi.mock('@/hooks/useThreatsData', () => ({ useThreatsData: () => ({ data: [] }) }))

beforeEach(() => {
  useModuleStore.setState({
    artifacts: { ...useModuleStore.getState().artifacts, executiveDocuments: [] },
  })
})

describe('CRQC scenario reference-date checkboxes', () => {
  it('starts with reference dates included and counts only checked dates before the CRQC scenario year', () => {
    render(
      <MemoryRouter>
        <CRQCScenarioPlanner />
      </MemoryRouter>
    )
    const boxes = screen.getAllByRole('checkbox', { name: /^Applies to my systems:/ })
    expect(boxes.length).toBeGreaterThanOrEqual(8)
    for (const b of boxes) expect(b).toBeChecked()
    const tile = screen.getByText('Reference dates before scenario').closest('li')!
    const tileCount = () => Number(tile.querySelector('[data-tile-value]')!.textContent)
    const before = tileCount()
    const cnsa = screen.getByRole('checkbox', {
      name: /Applies to my systems: CNSA 2\.0 .*National Security System acquisitions/,
    })
    fireEvent.click(cnsa)
    expect(cnsa).not.toBeChecked()
    expect(tile).toHaveTextContent(
      `included reference dates (${boxes.length - 1} of ${boxes.length})`
    )
    expect(tileCount()).toBe(before - 1)
  })

  it('uses a submitted year and the exact selection, then restores it from a saved document', () => {
    const excluded = 'CNSA 2.0 — New National Security System acquisitions'
    const inputs = {
      crqcYear: '2037',
      excludedDeadlines: JSON.stringify([excluded, excluded, 'removed record']),
    }
    const first = render(
      <MemoryRouter>
        <CRQCScenarioPlanner initialChoices={inputs} />
      </MemoryRouter>
    )
    expect(screen.getByRole('spinbutton', { name: 'CRQC planning year (scenario)' })).toHaveValue(
      2037
    )
    const label = `Applies to my systems: ${excluded}`
    expect(screen.getByRole('checkbox', { name: label })).not.toBeChecked()
    expect(
      screen.getAllByRole('checkbox', { checked: false, name: /^Applies to my systems:/ })
    ).toHaveLength(1)
    first.unmount()
    useModuleStore.getState().addExecutiveDocument({
      id: 'saved-crqc',
      moduleId: 'pqc-risk-management',
      type: 'crqc-scenario',
      title: 'Saved scenario',
      data: '',
      createdAt: 1,
      inputs: { crqcYear: 2037, excludedDeadlines: [excluded] },
    })
    render(
      <MemoryRouter>
        <CRQCScenarioPlanner />
      </MemoryRouter>
    )
    expect(screen.getByRole('spinbutton', { name: 'CRQC planning year (scenario)' })).toHaveValue(
      2037
    )
    expect(screen.getByRole('checkbox', { name: label })).not.toBeChecked()
  })

  it('rejects a fractional or out-of-range choice and ignores malformed deadline IDs', () => {
    render(
      <MemoryRouter>
        <CRQCScenarioPlanner
          initialModelInput="2034"
          initialChoices={{ crqcYear: '2047.5', excludedDeadlines: 'malformed' }}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('spinbutton', { name: 'CRQC planning year (scenario)' })).toHaveValue(
      2034
    )
    expect(
      screen
        .getAllByRole('checkbox', { name: /^Applies to my systems:/ })
        .every((box) => (box as HTMLInputElement).checked)
    ).toBe(true)
  })

  it('exports only ticked deadlines and lists the unticked ones separately', () => {
    const framework = 'CNSA 2.0 — New National Security System acquisitions'
    const md = buildCrqcScenarioMarkdown({
      crqcYear: 2033,
      currentYear: 2026,
      urgencyLevel: 'medium',
      excludedDeadlines: [framework],
    })
    expect(md).not.toMatch(/\| CNSA 2\.0 - New National Security System acquisitions \| 2027 \|/)
    expect(md).toContain(
      '**Unticked as not applying to these systems:** CNSA 2.0 - New National Security System acquisitions (2027)'
    )
    expect(md).toMatch(/\| CNSA 2\.0 - National Security System cryptography \| 2031 \|/)
  })
})
