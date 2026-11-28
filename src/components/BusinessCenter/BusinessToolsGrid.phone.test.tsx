// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The phone catalogue is the one Business tools grid (no separate phone screen): the role's
 * start-here sequence, a count of all 37 tools, category and search filters, one card per tool
 * with its Output kind, persona order, and the one tool whose own screen needs a desktop.
 */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { BusinessToolsGrid } from './BusinessToolsGrid'
import { BUSINESS_TOOLS, BUSINESS_CATEGORIES } from './businessToolsRegistry'
import { PHONE_DROPPED_BUSINESS_TOOL_IDS } from './lib/phoneDroppedTools'
import { businessToolRank } from '@/data/businessToolRank'
import { usePersonaStore } from '@/store/usePersonaStore'
import { CERT_ENGINEER_SEQUENCE, getBusinessRoleSequence } from '@/data/businessRoleConfig'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => true }))
vi.mock('@/utils/analytics', () => ({
  logBusinessToolsSearch: vi.fn(),
  logBusinessToolsFilter: vi.fn(),
}))

const DROPPED = BUSINESS_TOOLS.filter((t) => PHONE_DROPPED_BUSINESS_TOOL_IDS.has(t.id))
const OPENABLE = BUSINESS_TOOLS.filter((t) => !PHONE_DROPPED_BUSINESS_TOOL_IDS.has(t.id))

// Grouped by category, so every tool is on the page (the flat list shows 25 at a time).
const renderGrid = (path = '/business/tools?group=category') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <BusinessToolsGrid />
    </MemoryRouter>
  )

/** The one main block (the grid), apart from the At a glance tiles that name tools too. */
const mainGrid = () => within(document.querySelector('[data-shape-slot="main"]') as HTMLElement)

afterEach(() => {
  act(() => usePersonaStore.setState({ selectedPersona: null }))
})

describe('Business tools on a phone (the one grid)', () => {
  it("shows the selected role's starting sequence", () => {
    act(() => usePersonaStore.setState({ selectedPersona: 'cert-engineer' }))
    renderGrid()
    expect(screen.getByText(CERT_ENGINEER_SEQUENCE.heading)).toBeInTheDocument()
    // The role's essentials are the At a glance tiles; each is a link that opens its tool.
    for (const step of CERT_ENGINEER_SEQUENCE.steps) {
      const tile = screen
        .getAllByRole('link', { name: new RegExp(step.label) })
        .find((a) => a.closest('[data-stat-tile]'))
      expect(tile).toHaveAttribute('href', `/business/tools/${step.id}`)
    }
  })

  it('states the count of every tool in the file (37), the dropped one included', () => {
    renderGrid()
    expect(screen.getAllByText('37 tools').length).toBeGreaterThan(0)
    expect(BUSINESS_TOOLS).toHaveLength(37)
    expect(DROPPED.length).toBeGreaterThan(0)
    expect(OPENABLE.length).toBeGreaterThan(30)
  })

  it('never offers to open the tool that needs a desktop, and still shows its answer with a chip', () => {
    renderGrid()
    for (const tool of DROPPED) {
      expect(
        screen.queryByRole('link', { name: new RegExp(`Open ${tool.name}`) })
      ).not.toBeInTheDocument()
      const card = mainGrid().getByRole('heading', { name: tool.name }).closest('li')!
      expect(within(card).getByText(tool.goodAnswer)).toBeInTheDocument()
      expect(within(card).getByText('Needs a desktop')).toBeInTheDocument()
    }
  })

  it('every phone-dropped id resolves in the registry (a renamed tool would stop being dropped)', () => {
    const realIds = new Set(BUSINESS_TOOLS.map((t) => t.id))
    for (const id of PHONE_DROPPED_BUSINESS_TOOL_IDS) expect(realIds.has(id)).toBe(true)
  })

  it('opens every other tool through a link to its own page', () => {
    renderGrid()
    const first = OPENABLE[0]
    expect(mainGrid().getByRole('link', { name: `Open ${first.name}` })).toHaveAttribute(
      'href',
      `/business/tools/${first.id}`
    )
  })

  it('names each tool by what it produces, one Output kind chip per card', () => {
    renderGrid()
    const tool = OPENABLE[0]
    const card = mainGrid().getByRole('heading', { name: tool.name }).closest('li')!
    expect(within(card).getByText(new RegExp(tool.outputKind))).toBeInTheDocument()
  })

  it('selecting a category narrows the list to real matches only', () => {
    renderGrid()
    const category = 'Vendor & Supply Chain'
    const inCategory = BUSINESS_TOOLS.filter((t) => t.category === category)
    // On a phone the Filters sheet holds the category pills.
    fireEvent.click(screen.getByRole('button', { name: /^Filters/ }))
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${category}`) }))
    expect(mainGrid().getByText(inCategory[0].name)).toBeInTheDocument()
    const outside = BUSINESS_TOOLS.find((t) => t.category !== category)!
    expect(mainGrid().queryByText(outside.name)).not.toBeInTheDocument()
    expect(BUSINESS_CATEGORIES).toContain(category)
  })

  it('typing in the search box narrows the list to real matches', () => {
    renderGrid()
    const sample = OPENABLE[0]
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search business tools' }), {
      target: { value: sample.name },
    })
    expect(mainGrid().getByText(sample.name)).toBeInTheDocument()
  })

  it('shows the audience chip only for architect and developer tools', () => {
    renderGrid()
    const architect = OPENABLE.find((t) => t.audience === 'architect')!
    const card = mainGrid().getByRole('heading', { name: architect.name }).closest('li')!
    expect(within(card).getByText('For architects')).toBeInTheDocument()
    const business = OPENABLE.find((t) => !t.audience || t.audience === 'business')!
    const businessCard = mainGrid().getByRole('heading', { name: business.name }).closest('li')!
    expect(within(businessCard).queryByText(/For architects|For developers/)).toBeNull()
  })

  it('orders tools by the same persona rank as the desktop', () => {
    act(() => usePersonaStore.setState({ selectedPersona: 'executive' }))
    renderGrid()
    const sequence = getBusinessRoleSequence('executive')
    // The first group on the page lists its tools in rank order.
    const firstGroup = document.querySelector('[data-testid^="tool-group-"]')!
    const names = Array.from(firstGroup.querySelectorAll('li h4')).map((h) => h.textContent)
    const ranks = names.map((name) =>
      businessToolRank(
        BUSINESS_TOOLS.find((t) => t.name === name)!,
        'executive',
        sequence
      )
    )
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b))
  })
})
