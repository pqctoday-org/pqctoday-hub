// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { ExploreView } from './ExploreView'
import { TILES } from '@/data/exploreTiles'

function Where() {
  const l = useLocation()
  return <output data-testid="where">{l.pathname}</output>
}

const open = () =>
  render(
    <MemoryRouter initialEntries={['/explore']}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <ExploreView />
              <Where />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  )

describe('Explore as topic cards', () => {
  it('has one H1 and one card per topic, each with one Open action named for its topic', () => {
    open()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    for (const tile of TILES) {
      expect(screen.getByRole('button', { name: `Open ${tile.title}` })).toBeInTheDocument()
    }
  })

  it('opens the topic page', () => {
    open()
    fireEvent.click(screen.getByRole('button', { name: `Open ${TILES[1].title}` }))
    expect(screen.getByTestId('where')).toHaveTextContent(TILES[1].path)
  })
})
