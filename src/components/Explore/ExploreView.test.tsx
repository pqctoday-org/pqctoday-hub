// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { ExploreView } from './ExploreView'
import { TILES } from '@/data/exploreTiles'
import { usePersonaStore } from '@/store/usePersonaStore'

function Where() {
  const l = useLocation()
  return <output data-testid="where">{l.pathname + l.search}</output>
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
      expect(screen.getByRole('link', { name: `Open ${tile.title}` })).toBeInTheDocument()
    }
  })

  it('keeps all 10 topics as cards and counts them from the same list', () => {
    open()
    // The owner kept every topic (27 Nov 2026): 10 of them, none merged away.
    expect(TILES).toHaveLength(10)
    expect(screen.getByText(`${TILES.length} topics`)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /^Open / })).toHaveLength(TILES.length)
  })

  it('opens the topic page', () => {
    open()
    fireEvent.click(screen.getByRole('link', { name: `Open ${TILES[1].title}` }))
    expect(screen.getByTestId('where')).toHaveTextContent(TILES[1].path)
  })

  it('shows the actual Fast and Full track durations on Assess Your Risk', () => {
    open()
    expect(screen.getByText('~3 min Fast track · ~5 min Full track')).toBeInTheDocument()
    expect(screen.queryByText(/~10 min/)).not.toBeInTheDocument()
  })
})

describe('Explore: the Algorithms topic follows the role', () => {
  it.each([
    ['researcher', '/algorithms?tab=detailed-comparison'],
    ['cert-engineer', '/algorithms?tab=validation'],
    ['developer', '/algorithms'],
  ] as const)('%s: opens %s', (persona, to) => {
    usePersonaStore.setState({ selectedPersona: persona })
    open()
    const tile = TILES.find((t) => t.path === '/algorithms')!
    fireEvent.click(screen.getByRole('link', { name: `Open ${tile.title}` }))
    expect(screen.getByTestId('where')).toHaveTextContent(to)
    usePersonaStore.setState({ selectedPersona: null })
  })
})

describe('Explore: a chosen role decides whether the page is simplified', () => {
  it.each([
    ['developer', false],
    ['curious', true],
    [null, true],
  ] as const)('role %s with the "learning" level: simplified is %s', (role, simplified) => {
    usePersonaStore.setState({
      selectedPersona: role,
      experienceLevel: 'curious',
      viewAccess: 'preview',
    })
    open()
    expect(screen.queryAllByText('Ready to go deeper?').length > 0).toBe(simplified)
    expect(screen.queryAllByText('Edit and run a Python signature check').length > 0).toBe(
      !simplified
    )
  })
})
