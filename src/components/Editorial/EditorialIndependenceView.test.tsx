// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { EditorialIndependenceView } from './EditorialIndependenceView'

const renderView = () =>
  render(
    <MemoryRouter initialEntries={['/editorial-independence']}>
      <EditorialIndependenceView />
    </MemoryRouter>
  )

describe('EditorialIndependenceView', () => {
  it('renders a per-section anchor for every table-of-contents entry', () => {
    renderView()
    const contents = screen.getByRole('navigation', { name: 'Contents' })
    const anchorHrefs = [...contents.querySelectorAll('a')]
      .map((a) => a.getAttribute('href'))
      .filter((href): href is string => !!href?.startsWith('#'))
    // The rail is in the page twice (a sheet on phones, a rail on desktop): 7 sections each.
    expect(anchorHrefs.length).toBeGreaterThanOrEqual(7)
    for (const href of anchorHrefs) {
      expect(document.getElementById(href.slice(1))).not.toBeNull()
    }
    expect(document.getElementById('1-what-sponsorship-buys-and-what-it-does-not')).not.toBeNull()
  })

  it('does not claim a distinct "Consultant tier" funding source (matches /sponsor: Supporter/Sponsor/Patron)', () => {
    renderView()
    expect(screen.queryByText(/Consultant tier subscriptions/i)).not.toBeInTheDocument()
    expect(screen.getByText(/Supporter, Sponsor, and Patron tiers/i)).toBeInTheDocument()
  })

  it('labels the tipline honestly as planned rather than implying it exists', () => {
    renderView()
    expect(
      screen.getByText(/anonymous third-party tipline is planned but not yet built/i)
    ).toBeInTheDocument()
  })

  it('claims the Sponsor badge only in the context of the real /migrate listing', () => {
    renderView()
    const text = document.body.textContent ?? ''
    expect(text).toMatch(/marked with a.*Sponsor.*badge on its listing in.*\/migrate/i)
  })

  it('links the Data Suggestion issue template for corrections', () => {
    renderView()
    const link = screen.getByRole('link', { name: /Data Suggestion issue/i })
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=data_suggestion.yml'
    )
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })
})
