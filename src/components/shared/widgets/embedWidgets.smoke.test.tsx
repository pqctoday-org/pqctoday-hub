// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Render smoke tests for the simulation embed widgets (C5 slice / C6 / C7).
 *
 * The embed CONTRACT is covered by `Simulation/embedContract.test.ts`
 * (canEmbedStep / isStepComplete). That proves a step is *classified* as
 * embeddable — it does NOT prove the widget actually MOUNTS. These tests close
 * that gap: each widget is rendered in jsdom and asserted to produce its real
 * content without throwing, so a mount-time crash (bad import, store misuse,
 * router assumption) can't ship green.
 *
 * MigrateEmbed / ProtocolMatrixEmbed self-wrap in a MemoryRouter; TimelineEmbed
 * needs no router (SimpleGanttChart uses no router Links). The heavy MigrateView
 * pulls in semantic search — mocked to idle so the test stays a pure render check.
 */
import type { ReactElement } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'

// MigrateView (wrapped by MigrateEmbed) calls useSemanticSearch — keep it idle.
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
}))

import { TimelineEmbed } from './TimelineEmbed'
import { ProtocolMatrixEmbed } from './ProtocolMatrixEmbed'
import { MigrateWorkbenchEmbed } from './MigrateWorkbenchEmbed'
import { AlgorithmTransitionEmbed } from './AlgorithmTransitionEmbed'
import { AlgorithmDetailedEmbed } from './AlgorithmDetailedEmbed'

/**
 * CRITICAL: render inside an OUTER router. In the real app every embed mounts
 * inside the sim, which is itself inside the app's <BrowserRouter>. An earlier
 * version of these widgets wrapped their content in their OWN <MemoryRouter>,
 * which threw "You cannot render a <Router> inside another <Router>" at runtime
 * — but the first cut of this test rendered the widgets with NO outer router, so
 * the nested router was the only one and the bug slipped through. Rendering under
 * an outer MemoryRouter reproduces the real condition and would catch a re-nest.
 */
const renderEmbedded = (ui: ReactElement) =>
  render(<MemoryRouter initialEntries={['/simulation']}>{ui}</MemoryRouter>)

describe('embed widgets — render smoke tests (inside an outer router)', () => {
  it('C6: TimelineEmbed mounts and shows its scope label', () => {
    renderEmbedded(<TimelineEmbed scope={{ country: 'United States' }} />)
    // The embedded Gantt renders a scope chip instead of the filter toolbar.
    expect(screen.getByText(/PQC migration timeline/i)).toBeInTheDocument()
  })

  it('C6: TimelineEmbed mounts with an empty scope (global, no crash)', () => {
    const { container } = renderEmbedded(<TimelineEmbed scope={{}} />)
    expect(container.firstChild).toBeTruthy()
    expect(screen.getByText(/Global PQC migration timeline/i)).toBeInTheDocument()
  })

  it('C5 slice: ProtocolMatrixEmbed mounts the Protocol Support matrix', () => {
    renderEmbedded(<ProtocolMatrixEmbed />)
    expect(screen.getAllByText(/PQC Protocol Support Matrix/i).length).toBeGreaterThan(0)
  })

  it('Migrate: MigrateWorkbenchEmbed mounts the NEW Migration Workbench, not the legacy catalog', () => {
    renderEmbedded(<MigrateWorkbenchEmbed />)
    // The redesigned Migrate (what /migrate now renders) — its tabs are body
    // content shown even with the PageHeader hidden in embed mode.
    expect(screen.getByText(/Replace what you own/i)).toBeInTheDocument()
    // …and NOT the legacy MigrateView "Enterprise Infrastructure Stack" catalog.
    expect(screen.queryByText(/Enterprise Infrastructure Stack/i)).not.toBeInTheDocument()
  })

  // Wave 5 (WP5.2) — P2's CBOM-export step embeds focused on the Plan tab
  // (home of the real "Export plan + CBOM" button), not the default Replace
  // tab. An empty test-store plan shows the Plan tab's own empty state rather
  // than the export button (which only renders once something is planned) —
  // that empty state is itself the proof the RIGHT tab is active.
  it('Migrate: catalogId="cyclonedx-export" focuses the Plan tab, not the default Replace tab', () => {
    renderEmbedded(<MigrateWorkbenchEmbed catalogId="cyclonedx-export" />)
    expect(screen.getByText(/Nothing in your plan yet/i)).toBeInTheDocument()
  })

  it('C5-full: AlgorithmTransitionEmbed mounts headless (urlSync:false, no nested router)', () => {
    // Sources its state from useAlgorithmExplorer in urlSync:false mode — no own
    // <Router>, so it must NOT crash inside the outer router.
    const { container } = renderEmbedded(<AlgorithmTransitionEmbed />)
    expect(container.firstChild).toBeTruthy()
  })

  it('C5-full: AlgorithmDetailedEmbed mounts headless (urlSync:false, no nested router)', () => {
    const { container } = renderEmbedded(<AlgorithmDetailedEmbed />)
    expect(container.firstChild).toBeTruthy()
  })
})
