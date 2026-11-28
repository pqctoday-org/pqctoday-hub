// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { SponsorView, SPONSORSHIP_EMAIL, sponsorEnquiryHref } from './SponsorView'
import { EXAMPLE_REPORT_URL } from '@/data/exampleReport'
import { roleButtonClass } from '@/components/grammar'

const renderPage = () =>
  render(
    <MemoryRouter>
      <SponsorView />
    </MemoryRouter>
  )

describe('SponsorView', () => {
  it('preserves the disclosed factual-correction exception without selling editorial outcomes', () => {
    renderPage()
    expect(screen.getByText(/requests may lead/)).toHaveTextContent(
      'primary-source-backed factual corrections'
    )
    expect(screen.getByText(/requests may lead/)).toHaveTextContent('changed authoritative source')
    expect(screen.getByText(/requests may lead/)).toHaveTextContent(
      'sponsorship does not buy a change to editorial outcomes'
    )
  })
  it('does not use a personal gmail contact address', () => {
    renderPage()
    expect(screen.queryByText(/pqctoday@gmail\.com/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(/sponsor@pqctoday\.com/i).length).toBeGreaterThan(0)
  })

  it('routes the sample-report CTA through the ephemeral example-report path, not a bare /report', () => {
    renderPage()
    const enterprise = screen.getByRole('heading', { name: 'Enterprises' }).closest('li')!
    fireEvent.click(within(enterprise).getByRole('button', { name: /Read more/ }))
    const cta = screen.getByRole('link', { name: 'See a sample assessment report' })
    expect(cta).toHaveAttribute('href', EXAMPLE_REPORT_URL)
  })

  it('labels benefits with no observable artifact as planned, not current', () => {
    renderPage()
    for (const more of screen.getAllByRole('button', { name: /Read more/ })) fireEvent.click(more)
    expect(screen.getByText(/Engagement reports on listing traffic — planned/i)).toBeInTheDocument()
    expect(screen.getByText(/Named in the compliance digest — planned/i)).toBeInTheDocument()
    expect(screen.getByText(/Monthly compliance digest — planned/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Full-time PQC standards analyst — once fully funded/i)
    ).toBeInTheDocument()
  })

  it('matches /editorial-independence funding tiers exactly (Supporter, Sponsor, Patron)', () => {
    renderPage()
    // editorial-independence.md item 3: funding-sources section names exactly
    // these three GitHub Sponsors tiers by name (see EditorialIndependenceView
    // "Supporter, Sponsor, and Patron tiers"). "Consultants" below is a buyer
    // persona card, not a pricing tier, and is unrelated to that reconciliation.
    expect(screen.getByRole('heading', { name: 'Supporter' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sponsor' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Patron' })).toBeInTheDocument()
  })

  it('links verifiable funded items to a real page', () => {
    renderPage()
    const revisionsLink = screen.getByRole('link', { name: /Monthly vendor-mapping refresh/i })
    expect(revisionsLink).toHaveAttribute('href', '/revisions')
    const editorialLink = screen.getByRole('link', { name: /Protected editorial independence/i })
    expect(editorialLink).toHaveAttribute('href', '/editorial-independence')
  })

  describe('Send enquiry (no form; an email opens in the reader program)', () => {
    it('is one primary link to the sponsorship address with no tier in the subject until one is chosen', () => {
      renderPage()
      const links = screen.getAllByRole('link', { name: 'Send enquiry' })
      expect(links).toHaveLength(1)
      expect(links[0]).toHaveAttribute(
        'href',
        `mailto:${SPONSORSHIP_EMAIL}?subject=Sponsorship%20enquiry`
      )
      expect(links[0].className).toBe(roleButtonClass('primary'))
    })

    it('puts the chosen tier in the subject', () => {
      renderPage()
      const tier = within(screen.getByRole('radiogroup', { name: 'Tier' }))
      fireEvent.click(tier.getByRole('radio', { name: 'Patron' }))
      const href = screen.getByRole('link', { name: 'Send enquiry' }).getAttribute('href') ?? ''
      expect(href.startsWith(`mailto:${SPONSORSHIP_EMAIL}?subject=`)).toBe(true)
      expect(decodeURIComponent(href.split('subject=')[1])).toBe(
        'Sponsorship enquiry - Patron tier'
      )
      expect(href).toBe(sponsorEnquiryHref('Patron'))
    })

    it('collects nothing: the page has no form, text field or submit button', () => {
      renderPage()
      expect(screen.queryByRole('form')).toBeNull()
      expect(screen.queryByRole('textbox')).toBeNull()
      expect(screen.queryByRole('button', { name: /submit/i })).toBeNull()
    })
  })
})
