// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act, type RenderResult } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { AlgorithmsView } from './AlgorithmsView'
import { loadAlgorithmsData } from '../../data/algorithmsData'
import '@testing-library/jest-dom'
import * as useSemanticSearchModule from '@/services/search/useSemanticSearch'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePageActionsStore } from '@/store/usePageActionsStore'

vi.mock('@/services/search/useSemanticSearch', async () => {
  const actual = await vi.importActual<typeof useSemanticSearchModule>(
    '@/services/search/useSemanticSearch'
  )
  return {
    ...actual,
    useSemanticSearch: vi.fn(() => ({ hits: [], mode: 'idle' as const, loading: false })),
  }
})

// PersonaPageNote has its own asynchronous content lookup. This suite tests
// AlgorithmsView state and routing, not that shared note's loading lifecycle.
vi.mock('@/components/shared/PersonaPageNote', () => ({
  PersonaPageNote: () => <div data-testid="persona-page-note" />,
}))

// Mock child components
vi.mock('./AlgorithmComparison', () => ({
  AlgorithmComparison: () => <div data-testid="algorithm-comparison">Algorithm Comparison</div>,
}))

vi.mock('./AlgorithmDetailedComparison', () => ({
  AlgorithmDetailedComparison: () => (
    <div data-testid="algorithm-detailed">Detailed Comparison</div>
  ),
}))

vi.mock('./AlgorithmValidationView', async () => {
  const { AlgorithmsTabFrame } = await import('./AlgorithmsTabFrame')
  return {
    AlgorithmValidationView: ({
      shell,
    }: {
      shell?: import('./AlgorithmsTabFrame').AlgorithmsShell
    }) => (
      <AlgorithmsTabFrame
        shell={shell}
        main={
          <div>
            <div>Implementation Attacks</div>
            <div>Known-answer checks</div>
          </div>
        }
      />
    ),
  }
})

// Mock async data loaders so the component resolves immediately in tests
vi.mock('../../data/pqcAlgorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/pqcAlgorithmsData')>()),
  loadPQCAlgorithmsData: vi.fn().mockResolvedValue([]),
  loadedFileMetadata: { filename: 'pqc_complete_algorithm_reference.csv', date: null },
  getWithheldCatalogueRows: vi.fn(() => ({ unclassified: 3, placeholder: 2 })),
}))

vi.mock('../../data/algorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/algorithmsData')>()),
  loadAlgorithmsData: vi.fn().mockResolvedValue([]),
  loadedTransitionMetadata: { filename: 'algorithms_transitions.csv', date: null },
}))

async function renderSettled(ui: ReactElement): Promise<RenderResult> {
  const view = render(ui)
  await act(async () => {
    // useAlgorithmExplorer resolves both catalogue promises and then applies
    // URL/persona defaults in follow-up effects.
    await Promise.resolve()
    await Promise.resolve()
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  })
  return view
}

describe('AlgorithmsView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Desktop viewport', () => {
    beforeEach(() => {
      global.innerWidth = 1024
      global.innerHeight = 768
    })

    it('renders heading, description, metadata, tab strip, and default view', async () => {
      // Consolidated: previously five separate desktop tests each paying the
      // full AlgorithmsView mount cost to assert one static-content node.
      // Single mount + all assertions catches mount-doesn't-crash + every
      // header/tab/default-view check at once.
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(screen.getByText(/Post-Quantum Algorithms & Protocols/i)).toBeInTheDocument()
      expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
      // Each tab draws its own Data source line under its list, so the page registers inPage:
      // the layout adds no second line and the top bar's Info goes to the page's own. Both files
      // still name Info and the Sources drawer, as a reader would call them.
      await waitFor(() =>
        expect(usePageActionsStore.getState().current?.dataSource).toMatchObject({
          name: 'PQC Today list of algorithm transitions, PQC Today list of algorithms and parameter sets',
          inPage: true,
        })
      )
      expect(await screen.findByText('Transition Guide')).toBeInTheDocument()
      expect(await screen.findByText('Detailed Comparison')).toBeInTheDocument()
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()
    })

    it('keeps the other catalogue usable and retries a failed transition load', async () => {
      vi.mocked(loadAlgorithmsData).mockRejectedValueOnce(new Error('Unavailable'))
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(await screen.findByRole('button', { name: 'Try again' })).toBeVisible()
      fireEvent.click(screen.getByRole('tab', { name: 'Detailed Comparison' }))
      expect(await screen.findByTestId('algorithm-detailed')).toBeVisible()
      fireEvent.click(screen.getByRole('tab', { name: 'Transition Guide' }))
      fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
      expect(await screen.findByTestId('algorithm-comparison')).toBeVisible()
      expect(loadAlgorithmsData).toHaveBeenCalledTimes(2)
    })

    it('switches to detailed view when tab is clicked', async () => {
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      const detailedTab = await screen.findByText('Detailed Comparison')
      fireEvent.click(detailedTab)
      expect(await screen.findByTestId('algorithm-detailed')).toBeInTheDocument()
    })

    it('highlights active tab', async () => {
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      // eslint-disable-next-line testing-library/no-node-access
      const transitionTab = (await screen.findByText('Transition Guide')).closest('button')
      expect(transitionTab).toHaveAttribute('aria-selected', 'true')
    })
  })

  describe('Mobile viewport', () => {
    beforeEach(() => {
      global.innerWidth = 375
      global.innerHeight = 667
    })

    it('renders heading, tab strip, and default view on mobile breakpoint', async () => {
      // Consolidated: previously three separate mobile tests each paying the
      // full AlgorithmsView mount cost. Same pattern as the desktop test
      // above; the value of the describe block is the `innerWidth=375`
      // setup, not the per-element assertions which duplicate desktop's.
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(screen.getByText(/Post-Quantum Algorithms & Protocols/i)).toBeInTheDocument()
      expect(await screen.findByText('Transition Guide')).toBeInTheDocument()
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()
    })
  })

  describe('Tab switching', () => {
    it('switches between views correctly', async () => {
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )

      // Start with transition view
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()

      // Switch to detailed
      fireEvent.click(await screen.findByText('Detailed Comparison'))
      expect(await screen.findByTestId('algorithm-detailed')).toBeInTheDocument()

      // Switch back to transition
      fireEvent.click(await screen.findByText('Transition Guide'))
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()
    })
  })

  describe('Layout structure', () => {
    it('renders with proper container classes', async () => {
      const { container } = render(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      // Full-width — shell (MainLayout) provides the max-w-7xl constraint; no inner cap
      // eslint-disable-next-line testing-library/no-node-access
      const mainDiv = container.firstChild as HTMLElement
      expect(mainDiv).toBeInTheDocument()
      await screen.findByTestId('algorithm-comparison')
    })
  })

  describe('Phase 3 — semantic search supplement', () => {
    it('renders without crashing when semantic runtime is unavailable', async () => {
      vi.mocked(useSemanticSearchModule.useSemanticSearch).mockReturnValue({
        hits: [],
        mode: 'lexical',
        loading: false,
      })
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      // The hook should have been called for the 'algorithms' collection.
      // (We can't assert hits show because loader mocks return empty data;
      // the contract being verified here is "wire-up doesn't crash and the
      // hook is invoked with the correct collection name".)
      await screen.findByTestId('algorithm-comparison')
      expect(useSemanticSearchModule.useSemanticSearch).toHaveBeenCalled()
      const calls = vi.mocked(useSemanticSearchModule.useSemanticSearch).mock.calls
      // First positional arg should be the collection.
      expect(calls[0][0]).toBe('algorithms')
    })

    it('invokes the hook with the current query as it changes', async () => {
      vi.mocked(useSemanticSearchModule.useSemanticSearch).mockReturnValue({
        hits: [],
        mode: 'idle',
        loading: false,
      })
      render(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      await screen.findByTestId('algorithm-comparison')
      const searchInput = screen.getByPlaceholderText(/Search/i)
      fireEvent.change(searchInput, { target: { value: 'what replaces ECC' } })
      await waitFor(() => {
        const lastCall = vi
          .mocked(useSemanticSearchModule.useSemanticSearch)
          .mock.calls.slice(-1)[0]
        expect(lastCall[1]).toBe('what replaces ECC')
      })
    })
  })

  describe('Curious preview gate', () => {
    beforeEach(() => {
      // Reset persona between tests so neighbouring suites aren't affected.
      usePersonaStore.getState().clearPersona()
    })

    afterEach(() => {
      act(() => usePersonaStore.getState().clearPersona())
    })

    it('renders the teaser card and hides the tabs for curious in preview mode', async () => {
      usePersonaStore.getState().setPersona('curious')
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      // Teaser card heading is unique to the curious-preview branch.
      expect(
        await screen.findByText(/catalog entries — three common starting points/)
      ).toBeInTheDocument()
      // Tabs and comparison-table mocks must NOT render in preview mode.
      expect(screen.queryByText('Transition Guide')).not.toBeInTheDocument()
      expect(screen.queryByTestId('algorithm-comparison')).not.toBeInTheDocument()
      // Unlock CTA + learn-the-basics escape hatch both render.
      // getByRole, not getByText: the /algorithms PersonaPageNote quotes this
      // CTA label in its curious line (B+ round 9), so text alone is ambiguous.
      expect(
        screen.getByRole('button', { name: /Show full algorithm comparison/ })
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /Learn the basics first/ })).toBeInTheDocument()
    })

    it('shows the full comparison when curious clicks Unlock', async () => {
      usePersonaStore.getState().setPersona('curious')
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      const unlock = await screen.findByRole('button', { name: /Show full algorithm comparison/ })
      fireEvent.click(unlock)
      // After unlock the teaser disappears and the tabs return.
      await waitFor(() => {
        expect(
          screen.queryByText(/catalog entries — three common starting points/)
        ).not.toBeInTheDocument()
      })
      expect(await screen.findByText('Transition Guide')).toBeInTheDocument()
    })

    it('does NOT show the teaser for a non-curious persona', async () => {
      usePersonaStore.getState().setPersona('developer')
      await renderSettled(
        <MemoryRouter>
          <AlgorithmsView />
        </MemoryRouter>
      )
      await screen.findByText('Transition Guide')
      expect(
        screen.queryByText(/catalog entries — three common starting points/)
      ).not.toBeInTheDocument()
    })
  })

  describe('Persona-aware defaults (P0.2 / P0.3 / P2.3)', () => {
    beforeEach(() => {
      // Reset persona state between cases so each test exercises a fresh init.
      usePersonaStore.getState().clearPreferences()
      global.innerWidth = 1024
    })

    afterEach(() => {
      act(() => usePersonaStore.getState().clearPreferences())
    })

    it('executive lands on the Transition Guide tab on first paint', async () => {
      usePersonaStore.getState().setPersona('executive')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      // Business-relevant default: the classical→PQC mapping (Transition Guide,
      // mocked as algorithm-comparison), not the developer parameter comparison.
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()
    })

    it('ops lands on the Transition tab on first paint', async () => {
      usePersonaStore.getState().setPersona('ops')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(await screen.findByTestId('algorithm-comparison')).toBeInTheDocument()
    })

    it('URL ?tab=detailed wins over the developer persona default', async () => {
      usePersonaStore.getState().setPersona('developer')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms?tab=detailed']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(await screen.findByTestId('algorithm-detailed')).toBeInTheDocument()
    })

    it('renders a persona hint for every persona (no missing entries)', async () => {
      const personas = ['executive', 'developer', 'architect', 'researcher', 'ops'] as const
      for (const persona of personas) {
        usePersonaStore.getState().setPersona(persona)
        const { unmount } = await renderSettled(
          <MemoryRouter initialEntries={['/algorithms']}>
            <AlgorithmsView />
          </MemoryRouter>
        )
        // Every persona hint contains at least one of these stable, persona-specific phrases.
        const hintMarkers: Record<typeof persona, RegExp> = {
          executive: /Ask which of your systems still rely on RSA/,
          developer: /fit your buffers, packets and certificates/,
          architect: /starting point, not a drop-in replacement/,
          researcher: /some were withdrawn or not selected/,
          ops: /which of your services still negotiate/,
        }
        expect(await screen.findByText(hintMarkers[persona])).toBeInTheDocument()
        unmount()
      }
    })

    it('discloses withheld catalogue rows next to the shown count', async () => {
      usePersonaStore.getState().setPersona('developer')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      const counts = await screen.findByTestId('catalogue-row-counts')
      expect(counts).toHaveTextContent(
        /0 catalog rows shown; 5 withheld \(3 unclassified, 2 placeholders\)/
      )
      expect(counts).not.toHaveTextContent(/published catalogue rows/)
    })

    it('executive shortcut is non-ranking and highlights published standards only', async () => {
      usePersonaStore.getState().setPersona('executive')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(screen.queryByText(/View Top 4/)).not.toBeInTheDocument()
      // The shortcut is the role's one entry in the For-you note (it replaced a second button with the
      // same destination): the published FIPS examples, never a ranking.
      fireEvent.click(screen.getByRole('button', { name: /what this means/ }))
      expect(
        await screen.findByRole('button', { name: /View common NIST examples/ })
      ).toBeInTheDocument()
    })

    it('role guidance does not claim which tab the page opened on', async () => {
      usePersonaStore.getState().setPersona('cert-engineer')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms?tab=transition']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(await screen.findByText(/Plan the algorithm tests first/)).toBeInTheDocument()
      expect(screen.queryByText(/opens first/)).not.toBeInTheDocument()
    })

    it('the Candidate cross-link shows for the current candidate status bucket', async () => {
      usePersonaStore.getState().setPersona('developer')
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms?tab=detailed&status=candidate']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(
        await screen.findByRole('link', { name: /PQC Candidates & Standardization Lifecycle/ })
      ).toBeInTheDocument()
    })

    it('curious persona sees Protocol Support enabled from first paint (2026-08-02: lock removed)', async () => {
      // Curious persona starts in preview; bypass the unlock teaser by
      // simulating that the user has already unlocked the full view.
      usePersonaStore.getState().setPersona('curious')
      usePersonaStore.getState().setAdvancedViewsUnlocked(true)

      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )

      // No visit-gating: the tab is present and enabled immediately, with no
      // "explore X first" lock tooltip — a reference table teaches nothing
      // by being hidden. See design_handoff_2026_pages/
      // IMPLEMENTATION-PLAN-ALGORITHMS-2026-08-01.md §3.2.
      const supportTab = await screen.findByText('Protocol Support')
      expect(supportTab).toBeInTheDocument()
      expect(supportTab.closest('button')).not.toBeDisabled()
      expect(screen.queryByTitle(/explore transition or detailed first/i)).not.toBeInTheDocument()
    })
  })

  describe('Validation tab (Attacks + KAT)', () => {
    beforeEach(() => {
      usePersonaStore.getState().clearPreferences()
      usePersonaStore.getState().setPersona('developer')
      global.innerWidth = 1024
    })
    afterEach(() => {
      act(() => usePersonaStore.getState().clearPreferences())
    })

    it('renders a Validation tab alongside the other tabs', async () => {
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      expect(await screen.findByText('Validation')).toBeInTheDocument()
      expect(screen.getByText('Protocol Support')).toBeInTheDocument()
    })

    it('shows the Implementation Attacks + KAT sections when the Validation tab is opened', async () => {
      await renderSettled(
        <MemoryRouter initialEntries={['/algorithms']}>
          <AlgorithmsView />
        </MemoryRouter>
      )
      fireEvent.click(await screen.findByText('Validation'))
      expect(await screen.findByText('Implementation Attacks')).toBeInTheDocument()
      expect(screen.getByText('Known-answer checks')).toBeInTheDocument()
    })
  })
})
