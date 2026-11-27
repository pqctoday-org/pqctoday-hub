// SPDX-License-Identifier: AGPL-3.0-only
/**
 * WS6b — the Command Center grid's five facets live in the URL.
 *
 * Before this they were local `useState`, so no filtered view was linkable,
 * shareable, or reachable from another surface: the grid filtered correctly and
 * then discarded the result on navigation. That is why all 37 business tools
 * carried one identical discoverability score.
 *
 * These tests assert the round trip in both directions — a URL restores a
 * filtered view, and interacting with a filter writes the URL — because a
 * one-way implementation looks correct in a browser and still isn't shareable.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router'
import { checkFirstScreen } from '@/components/grammar'
import { BusinessToolsGrid } from './BusinessToolsGrid'
import { BUSINESS_TOOLS } from './businessToolsRegistry'

vi.mock('@/utils/analytics', () => ({
  logBusinessToolsSearch: vi.fn(),
  logBusinessToolsFilter: vi.fn(),
}))

/**
 * Renders the live query string into the DOM so assertions read it the same way
 * a user's address bar would — via the rendered output, not a captured ref.
 */
const UrlProbe = () => {
  const loc = useLocation()
  return <output data-testid="url-search">{loc.search}</output>
}

const renderGrid = (path = '/business/tools') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/business/tools"
          element={
            <>
              <BusinessToolsGrid />
              <UrlProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  )

/** The one grid of tools, apart from the At a glance tiles that name tools too. */
const grid = () => within(screen.getByTestId('tool-group-all'))

/** Current query string as the router sees it. */
const currentParams = () => new URLSearchParams(screen.getByTestId('url-search').textContent ?? '')

const ROI = BUSINESS_TOOLS.find((t) => t.id === 'roi-calculator')!
const RACI = BUSINESS_TOOLS.find((t) => t.id === 'raci-builder')!

beforeEach(() => {
  vi.clearAllMocks()
})

describe('BusinessToolsGrid — URL is the source of truth', () => {
  it('restores a category-filtered view from the URL', () => {
    renderGrid(`/business/tools?cat=${encodeURIComponent(ROI.category)}`)
    expect(grid().getByText(ROI.name)).toBeInTheDocument()
    // RACI Builder is in a different category, so it must be filtered out.
    expect(ROI.category).not.toBe(RACI.category)
    expect(grid().queryByText(RACI.name)).toBeNull()
  })

  it('restores a text-searched view from the URL', () => {
    renderGrid('/business/tools?q=RACI')
    expect(grid().getByText(RACI.name)).toBeInTheDocument()
    expect(grid().queryByText(ROI.name)).toBeNull()
  })

  it('writes the search term to the URL as the user types', () => {
    renderGrid()
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'RACI' } })
    expect(currentParams().get('q')).toBe('RACI')
  })

  it('writes the category to the URL when a pill is clicked', () => {
    renderGrid()
    // eslint-disable-next-line security/detect-non-literal-regexp -- category name from our own registry
    fireEvent.click(screen.getAllByRole('button', { name: new RegExp(ROI.category, 'i') })[0])
    expect(currentParams().get('cat')).toBe(ROI.category)
  })

  it('clears a facet from the URL rather than writing a default sentinel', () => {
    // A default view must produce a clean URL — ?zone=all&phase=all&audience=all
    // is not a shareable link, it is noise that looks like state.
    renderGrid(`/business/tools?cat=${encodeURIComponent(ROI.category)}`)
    // The pressed category pill is the way out: pressing it again clears the facet.
    // eslint-disable-next-line security/detect-non-literal-regexp -- category name from our own registry
    // (The filters in force repeat it as a removable pill; the first is the category row's.)
    const pill = screen.getAllByRole('button', {
      name: new RegExp(ROI.category, 'i'),
      pressed: true,
    })[0]
    fireEvent.click(pill)
    expect(currentParams().get('cat')).toBeNull()
  })

  it('survives a full round trip — filter, read the URL, re-render from it', () => {
    // The seam that matters: writing the URL and reading it back must agree.
    // Testing only one half would pass with a write-only or read-only
    // implementation, which is exactly the bug this replaces.
    const view = renderGrid()
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: 'RACI' } })
    const shared = `/business/tools${screen.getByTestId('url-search').textContent}`
    view.unmount()

    // Fresh mount from the shared link only — no carried-over component state.
    renderGrid(shared)
    expect(grid().getByText(RACI.name)).toBeInTheDocument()
    expect(grid().queryByText(ROI.name)).toBeNull()
  })
})

/** Tool ids in one grid group, in rendered order (scoped so the At a glance tiles are not counted). */
const groupIds = (key: string) =>
  Array.from(screen.getByTestId(`tool-group-${key}`).querySelectorAll('a[href]'))
    .map((a) => a.getAttribute('href') ?? '')
    .map((h) => BUSINESS_TOOLS.find((t) => h.endsWith(`/business/tools/${t.id}`))?.id)
    .filter((id): id is string => Boolean(id))

describe('persona-ranked list (round 9, wave 1.4)', () => {
  it('with the executive persona, the flat list opens on the sequence tools in sequence order', async () => {
    const { usePersonaStore } = await import('@/store/usePersonaStore')
    const { getBusinessRoleSequence } = await import('@/data/businessRoleConfig')
    usePersonaStore.setState({ selectedPersona: 'executive' })
    try {
      renderGrid()
      const seq = getBusinessRoleSequence('executive').steps.map((s) => s.id)
      expect(groupIds('all').slice(0, seq.length)).toEqual(seq)
    } finally {
      usePersonaStore.setState({ selectedPersona: null })
    }
  })
  it('"All roles" in the Role pill lists the tools from A to Z again (?prefs=off)', async () => {
    const { usePersonaStore } = await import('@/store/usePersonaStore')
    usePersonaStore.setState({ selectedPersona: 'executive' })
    try {
      renderGrid('/business/tools?prefs=off')
      const names = groupIds('all').map((id) => BUSINESS_TOOLS.find((t) => t.id === id)!.name)
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
    } finally {
      usePersonaStore.setState({ selectedPersona: null })
    }
  })
  it('without a persona the flat list is A to Z', () => {
    renderGrid()
    const names = groupIds('all').map((id) => BUSINESS_TOOLS.find((t) => t.id === id)!.name)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  })
  it('grouped by category (?group=category) a group keeps registry order', () => {
    renderGrid('/business/tools?group=category')
    expect(groupIds('Risk & Strategy').slice(0, 3)).toEqual(
      BUSINESS_TOOLS.filter((t) => t.category === 'Risk & Strategy')
        .slice(0, 3)
        .map((t) => t.id)
    )
  })
})

describe('the list shape', () => {
  it('shows 25 tools first with the true total and Show 25 more', () => {
    renderGrid()
    expect(groupIds('all')).toHaveLength(25)
    expect(screen.getByText(/Showing 1–25 of 37/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Show 25 more/ }))
    expect(groupIds('all')).toHaveLength(37)
  })
  it('keeps the first screen to the grammar parts, in order', () => {
    const { container } = renderGrid()
    // eslint-disable-next-line testing-library/no-container -- the shape's root carries the slot markers the check reads
    const root = container.querySelector('[data-page-shape="list"]') as HTMLElement
    expect(checkFirstScreen(root, 'list')).toEqual([])
  })
  it('saves a tool from its card, and the facet column lists the saved ones', () => {
    renderGrid()
    fireEvent.click(screen.getAllByRole('button', { name: /^Save / })[0])
    fireEvent.click(screen.getByRole('button', { name: /Saved tools/ }))
    expect(currentParams().get('saved')).toBe('1')
    expect(groupIds('all')).toHaveLength(1)
  })
})
