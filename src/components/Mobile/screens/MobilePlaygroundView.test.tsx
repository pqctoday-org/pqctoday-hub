// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, within, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MobilePlaygroundView } from './MobilePlaygroundView'
import { WORKSHOP_TOOLS, CATEGORIES } from '@/components/Playground/workshopRegistry'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { playgroundToolMeta } from '@/components/Playground/toolFrame/toolMeta'

// Real data throughout — WORKSHOP_TOOLS is the same real registry every
// desktop Playground surface reads. Assertions are structural (derived at
// test time), not hardcoded counts, since the registry changes over time.
const DROPPED = new Set(['vpn-sim', 'mls-group-messaging', 'openssl-studio'])
const MOBILE_TOOLS = WORKSHOP_TOOLS.filter((t) => !t.sandbox && !DROPPED.has(t.id))

function renderView() {
  return render(
    <MemoryRouter>
      <MobilePlaygroundView />
    </MemoryRouter>
  )
}

describe('MobilePlaygroundView', () => {
  afterEach(() => {
    act(() => {
      useBookmarkStore.getState().myPlaygroundTools.forEach((id) => {
        useBookmarkStore.getState().toggleMyPlaygroundTool(id)
      })
      usePersonaStore.getState().clearPersona()
    })
  })

  it('shows a "Good places to start" row of real beginner tools when no persona is set', () => {
    renderView()
    const beginners = MOBILE_TOOLS.filter((t) => t.difficulty === 'beginner').slice(0, 3)
    expect(beginners.length).toBeGreaterThan(0)
    expect(screen.getByText('Good places to start')).toBeInTheDocument()
    for (const t of beginners) {
      expect(screen.getAllByText(t.name).length).toBeGreaterThan(0)
    }
  })

  it('the start-here row switches to persona-matched tools once a persona is set', () => {
    act(() => usePersonaStore.getState().setPersona('developer'))
    renderView()
    expect(screen.getByText('Recommended for Developer')).toBeInTheDocument()
    const matched = MOBILE_TOOLS.filter((t) => t.recommendedPersonas.includes('developer')).slice(
      0,
      3
    )
    expect(matched.length).toBeGreaterThan(0)
    for (const t of matched) {
      expect(screen.getAllByText(t.name).length).toBeGreaterThan(0)
    }
  })

  it('the start-here row disappears once a category filter narrows the list', () => {
    renderView()
    expect(screen.getByText('Good places to start')).toBeInTheDocument()
    const count = MOBILE_TOOLS.filter((t) => t.category === 'Entropy & Random').length
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`^Entropy & Random\\s*${count}$`) })
    )
    expect(screen.queryByText('Good places to start')).not.toBeInTheDocument()
  })

  it('shows the real hand-authored tool count, excluding sandbox scenarios', () => {
    renderView()
    expect(screen.getByText(`${MOBILE_TOOLS.length} tools`)).toBeInTheDocument()
    // The hand-authored tools minus the 3 dropped — never the full registry
    // (that includes the Docker sandbox scenarios, cut from mobile).
    expect(MOBILE_TOOLS.length).toBeLessThan(WORKSHOP_TOOLS.filter((t) => !t.sandbox).length)
  })

  it('the laptop-only note counts the Docker sandbox scenarios from the registry, the number the desktop header shows', () => {
    renderView()
    const sandboxCount = WORKSHOP_TOOLS.filter((t) => t.sandbox).length
    expect(sandboxCount).toBeGreaterThan(0)
    expect(
      screen.getByText(new RegExp(`and the ${sandboxCount} Docker-backed sandbox scenarios`))
    ).toBeInTheDocument()
  })

  it('never shows a dropped tool — its own UI does not distill to a phone screen', () => {
    renderView()
    expect(screen.queryByRole('heading', { name: 'PQC VPN Simulator' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'MLS Group Messaging' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'OpenSSL Studio' })).not.toBeInTheDocument()
  })

  it('renders every real category as a filter chip with a live, non-invented count', () => {
    renderView()
    for (const cat of CATEGORIES) {
      const count = MOBILE_TOOLS.filter((t) => t.category === cat).length
      if (count === 0) continue // a category could be fully dropped in principle
      expect(
        screen.getByRole('button', {
          name: new RegExp(`^${cat.replace(/[&]/g, '\\$&')}\\s*${count}$`),
        })
      ).toBeInTheDocument()
    }
  })

  it('selecting a category narrows the list to real matches only', () => {
    renderView()
    const target = MOBILE_TOOLS.find((t) => t.category === 'Entropy & Random')
    expect(target).toBeDefined()
    const count = MOBILE_TOOLS.filter((t) => t.category === 'Entropy & Random').length
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`^Entropy & Random\\s*${count}$`) })
    )
    expect(screen.getByText(target!.name)).toBeInTheDocument()
    const nonMatch = MOBILE_TOOLS.find((t) => t.category !== 'Entropy & Random')
    expect(screen.queryByText(nonMatch!.name)).not.toBeInTheDocument()
  })

  it('a difficulty chip narrows the list to exactly that difficulty', () => {
    renderView()
    fireEvent.click(screen.getByRole('button', { name: 'Advanced' }))
    const expected = MOBILE_TOOLS.filter((t) => t.difficulty === 'advanced')
    for (const t of expected.slice(0, 3)) {
      expect(screen.getByText(t.name)).toBeInTheDocument()
    }
    const nonMatch = MOBILE_TOOLS.find((t) => t.difficulty !== 'advanced')
    if (nonMatch) expect(screen.queryByText(nonMatch.name)).not.toBeInTheDocument()
  })

  it('typing a search query narrows the list via the real synonym-expanding pipeline', () => {
    renderView()
    const sample = MOBILE_TOOLS[0]
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search tools' }), {
      target: { value: sample.name },
    })
    expect(screen.getByText(sample.name)).toBeInTheDocument()
    const nonMatch = MOBILE_TOOLS.find(
      (t) => !t.name.toLowerCase().includes(sample.name.toLowerCase().slice(0, 4))
    )
    if (nonMatch) expect(screen.queryByText(nonMatch.name)).not.toBeInTheDocument()
  })

  it('saves a tool to "My tools" from its detail sheet (real useBookmarkStore) and marks the card Saved', () => {
    renderView()
    const first = MOBILE_TOOLS[0]
    fireEvent.click(screen.getByRole('button', { name: `Open ${first.name}` }))
    const sheet = screen.getByTestId('playground-tool-detail-sheet')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Save' }))
    expect(useBookmarkStore.getState().myPlaygroundTools).toContain(first.id)
    expect(within(sheet).getByRole('button', { name: 'Saved' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('gives each card one Difficulty chip and the How it runs chip of its route', () => {
    renderView()
    const grid = screen.getByTestId('playground-tools-grid')
    const tool = MOBILE_TOOLS.find((t) => playgroundToolMeta(t.id))!
    const card = within(grid).getByRole('heading', { name: tool.name }).closest('li')!
    expect(
      within(card).getByText(new RegExp(playgroundToolMeta(tool.id)!.howItRuns))
    ).toBeInTheDocument()
    expect(
      within(card).getByText(tool.difficulty[0].toUpperCase() + tool.difficulty.slice(1))
    ).toBeInTheDocument()
  })

  it('states what was cut rather than silently dropping it', () => {
    renderView()
    expect(screen.getByText(/Docker-backed sandbox scenarios are on a laptop/i)).toBeInTheDocument()
  })

  it('tapping a tool card opens the real detail sheet with its algorithms, and Close dismisses it', () => {
    renderView()
    const first = MOBILE_TOOLS[0]
    fireEvent.click(screen.getByRole('button', { name: `Open ${first.name}` }))
    const sheet = screen.getByTestId('playground-tool-detail-sheet')
    expect(sheet).toBeInTheDocument()
    for (const algo of first.algorithms) {
      expect(within(sheet).getByText(algo)).toBeInTheDocument()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByTestId('playground-tool-detail-sheet')).not.toBeInTheDocument()
  })

  it('the detail sheet\'s "Try it" is a real link to the real, unmodified /playground/:id route', () => {
    renderView()
    const first = MOBILE_TOOLS[0]
    fireEvent.click(screen.getByRole('button', { name: `Open ${first.name}` }))
    const sheet = screen.getByTestId('playground-tool-detail-sheet')
    expect(within(sheet).getByRole('link', { name: `Try it: ${first.name}` })).toHaveAttribute(
      'href',
      `/playground/${first.id}`
    )
  })

  it('the detail sheet shows a real related-module link only when moduleLink is a real /learn/ route', () => {
    renderView()
    // slh-dsa's real moduleLink is '/learn/slh-dsa' (workshopRegistry.tsx)
    const withModule = MOBILE_TOOLS.find((t) => t.id === 'slh-dsa')
    expect(withModule).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: `Open ${withModule!.name}` }))
    const sheet = screen.getByTestId('playground-tool-detail-sheet')
    expect(within(sheet).getByText(/Related module/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    // Every tool on the phone now opens a lesson: the one that did not (the KMIP control plane)
    // was linked to Crypto Agility on 25 Nov 2026, and the only tool still without a lesson,
    // OpenSSL Studio, is not offered on the phone. The "no /learn/ route, no link" rule itself
    // is covered in moduleToolLinks.test.ts (moduleIdFromToolLink).
    expect(
      MOBILE_TOOLS.filter((t) => !t.moduleLink.startsWith('/learn/')).map((t) => t.id)
    ).toEqual([])

    // The KMIP control plane tool is linked to the Crypto Agility lesson (owner, 25 Nov 2026):
    // its card shows the related module, and its own page stays /playground/cacp.
    const kmip = MOBILE_TOOLS.find((t) => t.id === 'cacp-kmip')
    expect(kmip?.moduleLink).toBe('/learn/crypto-agility')
    fireEvent.click(screen.getByRole('button', { name: `Open ${kmip!.name}` }))
    const sheet3 = screen.getByTestId('playground-tool-detail-sheet')
    expect(within(sheet3).getByText(/Related module/i)).toBeInTheDocument()
  })
})
