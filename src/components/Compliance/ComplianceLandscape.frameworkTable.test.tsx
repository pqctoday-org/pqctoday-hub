// SPDX-License-Identifier: AGPL-3.0-only
//
// A row opens the one record viewer in both views. The table view once never received
// onSelectFramework (a click did nothing); this keeps both views on the SAME callback and
// the same framework record, and keeps the sort control and the role reduction.
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ComplianceLandscape } from './ComplianceLandscape'
import { usePersonaStore } from '@/store/usePersonaStore'
import type { ComplianceFramework } from '@/data/complianceData'

function framework(overrides: Partial<ComplianceFramework>): ComplianceFramework {
  return {
    id: 'test-framework',
    label: 'Test Framework',
    description: 'A framework used for testing.',
    industries: [],
    countries: [],
    requiresPQC: false,
    pqcRequirement: 'guidance',
    deadline: 'Ongoing',
    deadlinePhase: 'ongoing',
    notes: '',
    enforcementBody: '',
    libraryRefs: [],
    timelineRefs: [],
    bodyType: 'compliance_framework',
    ...overrides,
  }
}

const FRAMEWORKS: ComplianceFramework[] = [
  framework({ id: 'fw-a', label: 'Framework Alpha' }),
  framework({ id: 'fw-b', label: 'Framework Beta' }),
]

describe('ComplianceLandscape — table view row selection', () => {
  it('calls onSelectFramework when a table row is clicked, with the clicked framework', () => {
    const onSelectFramework = vi.fn()
    render(
      <MemoryRouter>
        <ComplianceLandscape
          frameworks={FRAMEWORKS}
          viewMode="table"
          onSelectFramework={onSelectFramework}
        />
      </MemoryRouter>
    )

    const row = within(screen.getByRole('table')).getByText('Framework Alpha').closest('tr')
    expect(row).not.toBeNull()
    fireEvent.click(row!)

    expect(onSelectFramework).toHaveBeenCalledTimes(1)
    expect(onSelectFramework).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fw-a', label: 'Framework Alpha' })
    )
  })

  it('is keyboard-activatable (Enter) — matches the card grid keyboard affordance', () => {
    const onSelectFramework = vi.fn()
    render(
      <MemoryRouter>
        <ComplianceLandscape
          frameworks={FRAMEWORKS}
          viewMode="table"
          onSelectFramework={onSelectFramework}
        />
      </MemoryRouter>
    )

    const row = within(screen.getByRole('table')).getByText('Framework Beta').closest('tr')!
    fireEvent.keyDown(row, { key: 'Enter' })
    expect(onSelectFramework).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fw-b', label: 'Framework Beta' })
    )
  })

  it('reports the SAME framework object whether selected from card view or table view', () => {
    const onSelectFromCard = vi.fn()
    const { unmount } = render(
      <MemoryRouter>
        <ComplianceLandscape
          frameworks={FRAMEWORKS}
          viewMode="cards"
          onSelectFramework={onSelectFromCard}
        />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open Framework Alpha' }))
    expect(onSelectFromCard).toHaveBeenCalledWith(expect.objectContaining({ id: 'fw-a' }))
    unmount()

    const onSelectFromTable = vi.fn()
    render(
      <MemoryRouter>
        <ComplianceLandscape
          frameworks={FRAMEWORKS}
          viewMode="table"
          onSelectFramework={onSelectFromTable}
        />
      </MemoryRouter>
    )
    fireEvent.click(within(screen.getByRole('table')).getByText('Framework Alpha').closest('tr')!)
    expect(onSelectFromTable).toHaveBeenCalledWith(expect.objectContaining({ id: 'fw-a' }))

    // Both view modes hand the callback the exact same framework record.
    expect(onSelectFromCard.mock.calls[0][0]).toEqual(onSelectFromTable.mock.calls[0][0])
  })

  it('opens nothing, and does not fail, when onSelectFramework is not provided', () => {
    render(
      <MemoryRouter>
        <ComplianceLandscape frameworks={FRAMEWORKS} viewMode="table" />
      </MemoryRouter>
    )
    fireEvent.click(within(screen.getByRole('table')).getByText('Framework Alpha').closest('tr')!)
    expect(within(screen.getByRole('table')).getByText('Framework Alpha')).toBeInTheDocument()
  })
})

describe('ComplianceLandscape — sort and role reduction', () => {
  it('shows the sort control in table view too, so the table order can be changed', () => {
    render(
      <MemoryRouter>
        <ComplianceLandscape frameworks={FRAMEWORKS} viewMode="table" />
      </MemoryRouter>
    )
    expect(screen.getByText('Starts soonest')).toBeInTheDocument()
  })

  it('does not reduce the list to the role set on top of a search the reader typed', () => {
    usePersonaStore.setState({
      selectedPersona: 'executive',
      selectedIndustries: [],
      selectedRegion: null,
    })
    try {
      // CNSA-2 and DORA are in the executive emphasis set; the other two are not.
      const frameworks = [
        framework({ id: 'CNSA-2', label: 'CNSA 2.0' }),
        framework({ id: 'DORA', label: 'DORA' }),
        framework({ id: 'fw-x', label: 'Framework Xray' }),
        framework({ id: 'fw-y', label: 'Framework Yankee' }),
      ]
      const { unmount } = render(
        <MemoryRouter>
          <ComplianceLandscape frameworks={frameworks} viewMode="cards" />
        </MemoryRouter>
      )
      // Without a search the role set is shown, with the rest behind a control.
      expect(screen.getByText(/Showing the 2 frameworks that matter most/)).toBeInTheDocument()
      unmount()

      render(
        <MemoryRouter>
          <ComplianceLandscape frameworks={frameworks} viewMode="cards" searchText="Xray" />
        </MemoryRouter>
      )
      // A typed search is the reader's own narrowing: the role set must not hide its results.
      expect(
        screen.queryByText(/Showing the \d+ frameworks that matter most/)
      ).not.toBeInTheDocument()
      expect(screen.getByText('Framework Xray')).toBeInTheDocument()
    } finally {
      usePersonaStore.setState({ selectedPersona: null })
    }
  })
})
