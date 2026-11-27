// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { AlgorithmComparison } from './AlgorithmComparison'
import { algorithmsData } from '@/data/algorithmsData'
import { transitionMatchesHighlight, transitionRowId } from './highlightMatch'

// Deep-link refresh audit (2026-10-02): on a phone, /algorithms?tab=transition
// &highlight=3des showed the transition wizard — no row, nothing highlighted —
// while the page's notice said the linked row was visible. The list is now always the main block
// (the wizard is a closed section of the page), so a ?highlight or ?transition link reaches the
// tinted, tagged card without any step in between.
describe('AlgorithmComparison — phone highlight', () => {
  const highlight = new Set(['3DES'])
  const target = algorithmsData.find((r) => transitionMatchesHighlight(r, '3DES'))

  function renderAt({
    highlightAlgorithms = highlight,
    selectedRowId = null,
    rows = algorithmsData,
  }: {
    highlightAlgorithms?: Set<string>
    selectedRowId?: string | null
    rows?: typeof algorithmsData
  } = {}) {
    return render(
      <MemoryRouter>
        <AlgorithmComparison
          highlightAlgorithms={highlightAlgorithms}
          selectedRowId={selectedRowId}
          filteredData={rows}
          compareSet={new Set()}
          compareType={null}
          maxCompareReached={false}
          onToggleTransitionRow={() => {}}
        />
      </MemoryRouter>
    )
  }

  it('the fixture has a 3DES transition row', () => {
    expect(target).toBeDefined()
  })

  it('a ?highlight link reaches the tinted, scroll-tagged card', async () => {
    renderAt()
    expect(await screen.findByRole('heading', { name: 'Algorithm transition' })).toBeInTheDocument()
    const card = document.querySelector(
      `div[data-deeplink-id="${CSS.escape(transitionRowId(target!))}"]`
    )
    expect(card).not.toBeNull()
    expect(card).toHaveAttribute('aria-current', 'true')
  })

  const card = (row: (typeof algorithmsData)[number]) =>
    document.querySelector(`div[data-deeplink-id="${CSS.escape(transitionRowId(row))}"]`)
  const des = algorithmsData.find((r) => r.classical === 'DES' && r.function === 'Symmetric')

  it('?highlight=3DES no longer tints the DES card (token-boundary rule)', async () => {
    expect(des).toBeDefined()
    // The list shows 25 rows at a time, so give it just the two rows whose names share a token.
    renderAt({ rows: [target!, des!] })
    await screen.findByRole('heading', { name: 'Algorithm transition' })
    expect(card(target!)).toHaveAttribute('aria-current', 'true')
    expect(card(des!)).not.toHaveAttribute('aria-current')
  })

  it('a ?transition link tints exactly that row', async () => {
    renderAt({ highlightAlgorithms: new Set(), selectedRowId: transitionRowId(des!) })
    expect(await screen.findByRole('heading', { name: 'Algorithm transition' })).toBeInTheDocument()
    expect(card(des!)).toHaveAttribute('aria-current', 'true')
    expect(card(target!)).not.toHaveAttribute('aria-current')
  })
})
