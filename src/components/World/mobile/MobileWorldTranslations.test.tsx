// SPDX-License-Identifier: AGPL-3.0-only
// A quote in another language keeps its own words; our English translation stands under it, and says
// that it is ours. The port's quote is real; the list is replaced here, so the check does not depend
// on which translations are published.
import '@testing-library/jest-dom'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { MobileWorldSites } from './MobileWorldSites'

vi.mock('../globeQuoteTranslations.json', () => ({
  default: {
    translations: [
      {
        quote:
          'O Porto superou a barreira dos 5,9 milhões de TEU (unidade equivalente a um contêiner de 20 pés), uma alta de 7,7% em relação a 2024.',
        lang: 'pt',
        language: 'Portuguese',
        english: 'The port passed the mark of 5.9 million TEU.',
      },
    ],
  },
}))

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
    const list = openSite('WS-0121')
    const label = 'In English (our translation from Portuguese):'
    // Once in the place's own line, once in its list of sources.
    expect(within(list).getAllByText(label)).toHaveLength(2)
    for (const quote of within(list).getAllByText(/^“O Porto superou/))
      expect(quote).toHaveAttribute('lang', 'pt')
    expect(list).toHaveTextContent('The port passed the mark of 5.9 million TEU.')
  })

  it('adds nothing to a quote in English', () => {
    expect(openSite('WS-0111')).not.toHaveTextContent('In English')
  })
})
