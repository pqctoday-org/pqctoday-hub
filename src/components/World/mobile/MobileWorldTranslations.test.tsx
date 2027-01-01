// SPDX-License-Identifier: AGPL-3.0-only
// A quote in another language keeps its own words; our English translation stands under it, and says
// that it is ours. Read against the published quotes and translations.
import '@testing-library/jest-dom'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { MobileWorldSites } from './MobileWorldSites'

const openSite = (site: string) => {
  render(
    <MemoryRouter>
      <MobileWorldSites
        mode="quantum"
        sitesOf={null}
        country={null}
        vendor={null}
        site={site}
        layer={null}
        onClearSitesFilter={() => {}}
        onOpenBuilding={() => {}}
        onOpenSite={() => {}}
      />
    </MemoryRouter>
  )
  return screen.getByTestId('mobile-world-individual-sites')
}

describe('a source quote in another language', () => {
  it('has our translation under it, in the line and in the list of sources', () => {
    const label = 'In English (our translation from Portuguese):'
    // No statement of its own: the quote is the place's line, and stands again in its sources.
    const service = openSite('WS-0181')
    expect(within(service).getAllByText(label)).toHaveLength(2)
    const quotes = within(service).getAllByText(/^“O instrumento militar/)
    expect(quotes).toHaveLength(2)
    for (const quote of quotes) expect(quote).toHaveAttribute('lang', 'pt')
    expect(service).toHaveTextContent(
      'The military instrument responsible for the defence of Brazil'
    )
  })

  it('has our translation in the sources where the place has a statement of its own', () => {
    const port = openSite('WS-0121')
    expect(port).toHaveTextContent('The Port of Santos handled more than 5.9 million TEU')
    expect(within(port).getAllByText('In English (our translation from Portuguese):')).toHaveLength(
      1
    )
    expect(within(port).getByText(/^“O Porto superou/)).toHaveAttribute('lang', 'pt')
    expect(port).toHaveTextContent('The port passed the mark of 5.9 million TEU')
  })

  it('adds nothing to a quote in English', () => {
    expect(openSite('WS-0111')).not.toHaveTextContent('In English')
  })
})
