// SPDX-License-Identifier: AGPL-3.0-only
/**
 * CommandPalette — the three visibility fixes: per-group cap with "Show N more",
 * the Authoritative-only hidden-results hint, and the loading status line.
 * The search stack is mocked; ranking is covered by the UnifiedSearchService tests.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act, render, screen, within, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import type { SearchResult } from '@/services/search/SearchIndex'
import type { PaletteHiddenHit } from '@/services/search/UnifiedSearchService'
import { CommandPalette } from './CommandPalette'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

type Out = { results: SearchResult[]; hidden: PaletteHiddenHit[] }
const mocks = vi.hoisted(() => ({
  searchWithHidden: vi.fn(),
  getSearchIndex: vi.fn(),
  searchInstant: vi.fn(),
  prewarmInstantSearch: vi.fn(),
}))
vi.mock('@/services/search/SearchIndex', () => ({
  searchWithHidden: mocks.searchWithHidden,
  getSearchIndex: mocks.getSearchIndex,
}))
vi.mock('@/services/search/instantSearch', () => ({
  searchInstant: mocks.searchInstant,
  prewarmInstantSearch: mocks.prewarmInstantSearch,
}))

function hit(id: string, source: string, title = id): SearchResult {
  return { id, source, title, content: `${title} content`, score: 1, match: {} }
}

/** 16 Learn Q&A hits ahead of the Glossary hit, like "purdue model for OT". */
const PURDUE: Out = {
  results: [
    ...Array.from({ length: 16 }, (_, i) => hit(`qa-${i}`, 'module-qa', `QA ${i}`)),
    hit('glossary-383', 'glossary', 'Purdue Model'),
  ],
  hidden: [],
}

function renderPalette() {
  return render(
    <MemoryRouter>
      <CommandPalette isOpen onClose={vi.fn()} />
    </MemoryRouter>
  )
}

async function type(q: string) {
  fireEvent.change(screen.getByRole('combobox', { name: 'Search' }), { target: { value: q } })
}

const options = () => screen.queryAllByRole('option')

beforeEach(() => {
  // jsdom has no layout, so no scrollIntoView (the palette calls it on the active row).
  Element.prototype.scrollIntoView = vi.fn()
  localStorage.clear()
  mocks.searchWithHidden.mockReset()
  mocks.getSearchIndex.mockReset()
  mocks.getSearchIndex.mockResolvedValue({})
  mocks.searchInstant.mockReset()
  mocks.searchInstant.mockResolvedValue([])
  mocks.prewarmInstantSearch.mockReset()
  mocks.prewarmInstantSearch.mockResolvedValue(undefined)
})

describe('CommandPalette — search recovery', () => {
  it('blocks stale click and keyboard results while another query is pending', async () => {
    let finish: (out: Out) => void = () => {}
    mocks.searchWithHidden.mockResolvedValueOnce(PURDUE).mockReturnValueOnce(
      new Promise<Out>((resolve) => {
        finish = resolve
      })
    )
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <CommandPalette isOpen onClose={onClose} />
      </MemoryRouter>
    )
    await type('prior')
    await screen.findByText('Purdue Model')
    const input = screen.getByRole('combobox', { name: 'Search' })
    expect(document.getElementById(input.getAttribute('aria-activedescendant')!)).toBe(options()[0])
    await type('next')
    expect(options()).toHaveLength(0)
    expect(input).not.toHaveAttribute('aria-activedescendant')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onClose).not.toHaveBeenCalled()
    await waitFor(() => expect(mocks.searchWithHidden).toHaveBeenCalledTimes(2))
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    await act(async () => finish(PURDUE))
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(options()).toHaveLength(0)
    expect(screen.getByRole('group', { name: 'Search suggestions' })).toBeInTheDocument()
  })

  it('retries a failed query and returns focus for an empty search', async () => {
    mocks.searchWithHidden
      .mockRejectedValueOnce(new Error('Temporary failure'))
      .mockResolvedValueOnce({ results: [], hidden: [] })
    renderPalette()
    await type('query')
    fireEvent.click(await screen.findByRole('button', { name: 'Retry search' }))
    await screen.findByText(/No results/)
    fireEvent.click(screen.getByRole('button', { name: 'Clear and search again' }))
    const input = screen.getByRole('combobox', { name: 'Search' })
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
  })
})

describe('CommandPalette — per-group cap', () => {
  it('shows 5 rows of a 16-hit group, then "Show 11 more", then the next group', async () => {
    mocks.searchWithHidden.mockResolvedValue(PURDUE)
    renderPalette()
    await type('zzz')
    await screen.findByText('Purdue Model')

    const rows = options()
    // 5 Learn rows + the control + the glossary row
    expect(rows).toHaveLength(7)
    expect(rows[5]).toHaveAccessibleName('Show 11 more Learn results')
    expect(rows[6]).toHaveTextContent('Purdue Model')
    expect(screen.queryByText('QA 5')).toBeNull()
    // header still reports the full group size
    expect(screen.getByText('Learn (16)')).toBeInTheDocument()
  })

  it('expands a group in place and leaves other groups alone', async () => {
    mocks.searchWithHidden.mockResolvedValue(PURDUE)
    renderPalette()
    await type('zzz')
    fireEvent.click(await screen.findByTestId('cmdk-show-more'))

    expect(options()).toHaveLength(17)
    expect(screen.queryByTestId('cmdk-show-more')).toBeNull()
    expect(screen.getByText('QA 15')).toBeInTheDocument()
    expect(screen.getByText('Purdue Model')).toBeInTheDocument()
  })

  it('keyboard: ArrowDown reaches the control, Enter expands it and keeps the cursor on the first new row', async () => {
    mocks.searchWithHidden.mockResolvedValue(PURDUE)
    renderPalette()
    await type('zzz')
    await screen.findByTestId('cmdk-show-more')
    const dialog = screen.getByRole('dialog')

    for (let i = 0; i < 5; i++) fireEvent.keyDown(dialog, { key: 'ArrowDown' })
    expect(screen.getByTestId('cmdk-show-more')).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(dialog, { key: 'Enter' })

    await waitFor(() => expect(options()).toHaveLength(17))
    expect(screen.getByText('QA 5').closest('[role="option"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('keyboard never walks past the last visible row', async () => {
    mocks.searchWithHidden.mockResolvedValue(PURDUE)
    renderPalette()
    await type('zzz')
    await screen.findByText('Purdue Model')
    const dialog = screen.getByRole('dialog')
    for (let i = 0; i < 40; i++) fireEvent.keyDown(dialog, { key: 'ArrowDown' })
    const selected = options().filter((o) => o.getAttribute('aria-selected') === 'true')
    expect(selected).toHaveLength(1)
    expect(selected[0]).toHaveTextContent('Purdue Model')
  })
})

describe('CommandPalette — Authoritative-only hint', () => {
  const FILTERED: Out = {
    results: [hit('lib-1', 'library', 'NIST SP 800-208')],
    hidden: [
      { id: 'g1', source: 'glossary' },
      { id: 'g2', source: 'glossary' },
      { id: 'q1', source: 'module-qa' },
    ],
  }

  it('shows the count, the sources and a button that turns the filter off', async () => {
    localStorage.setItem('pqc-cmdk-authoritative-only', '1')
    mocks.searchWithHidden.mockResolvedValue(FILTERED)
    renderPalette()
    await type('zzz')

    const hint = await screen.findByTestId('cmdk-hidden-hint')
    expect(hint).toHaveAttribute('aria-live', 'polite')
    expect(hint).toHaveTextContent(
      '3 more results hidden by Authoritative only (e.g. Glossary, Learn)'
    )
    expect(mocks.searchWithHidden.mock.calls[0][1]).toMatchObject({ authoritativeOnly: true })

    mocks.searchWithHidden.mockResolvedValue({ results: [], hidden: [] })
    fireEvent.click(within(hint).getByRole('button', { name: /turn it off/i }))

    await waitFor(() =>
      expect(mocks.searchWithHidden.mock.calls.at(-1)![1]).toMatchObject({
        authoritativeOnly: false,
      })
    )
    expect(screen.queryByTestId('cmdk-hidden-hint')).toBeNull()
    expect(localStorage.getItem('pqc-cmdk-authoritative-only')).toBe('0')
    expect(screen.getByTestId('cmdk-authoritative-toggle')).toHaveAttribute('aria-pressed', 'false')
  })

  it('does not appear when nothing was hidden', async () => {
    localStorage.setItem('pqc-cmdk-authoritative-only', '1')
    mocks.searchWithHidden.mockResolvedValue({ results: FILTERED.results, hidden: [] })
    renderPalette()
    await type('zzz')
    await screen.findByText('NIST SP 800-208')
    expect(screen.queryByTestId('cmdk-hidden-hint')).toBeNull()
  })

  it('does not appear when the filter is off', async () => {
    mocks.searchWithHidden.mockResolvedValue({ results: FILTERED.results, hidden: FILTERED.hidden })
    renderPalette()
    await type('zzz')
    await screen.findByText('NIST SP 800-208')
    expect(screen.queryByTestId('cmdk-hidden-hint')).toBeNull()
  })

  it('stays alongside the "No results" message when everything was hidden', async () => {
    localStorage.setItem('pqc-cmdk-authoritative-only', '1')
    mocks.searchWithHidden.mockResolvedValue({ results: [], hidden: FILTERED.hidden })
    renderPalette()
    await type('zzz')
    expect(await screen.findByTestId('cmdk-hidden-hint')).toBeInTheDocument()
    expect(screen.getByText(/No results for/)).toBeInTheDocument()
  })

  it('the footer toggle shows an explicit ON state', async () => {
    localStorage.setItem('pqc-cmdk-authoritative-only', '1')
    renderPalette()
    const toggle = screen.getByTestId('cmdk-authoritative-toggle')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveTextContent('Authoritative only: ON')
  })
})

describe('CommandPalette — loading line', () => {
  it('shows a polite "Loading search index…" status while the index builds, then the results', async () => {
    let resolve!: (o: Out) => void
    let resolvePrewarm!: (v: unknown) => void
    mocks.getSearchIndex.mockReturnValue(new Promise((r) => (resolvePrewarm = r)))
    mocks.searchWithHidden.mockReturnValue(new Promise<Out>((r) => (resolve = r)))
    renderPalette()
    await type('zzz')

    const status = await screen.findByText('Loading search index…')
    expect(status).toHaveAttribute('role', 'status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(screen.queryByText(/No results for/)).toBeNull()

    resolvePrewarm({})
    resolve({ results: [hit('glossary-383', 'glossary', 'Purdue Model')], hidden: [] })
    await screen.findByText('Purdue Model')
    expect(screen.queryByText('Loading search index…')).toBeNull()
  })

  it('keeps the real no-results message for a genuinely empty result', async () => {
    mocks.searchWithHidden.mockResolvedValue({ results: [], hidden: [] })
    renderPalette()
    await type('zzzzqqqq')
    expect(await screen.findByText(/No results for/)).toBeInTheDocument()
    expect(screen.queryByText('Loading search index…')).toBeNull()
  })

  it('shows a non-destructive slow-load notice with Retry after 8s without aborting the in-flight load', async () => {
    vi.useFakeTimers()
    let resolvePrewarm!: (v: unknown) => void
    try {
      let resolveFirst!: (out: Out) => void
      mocks.getSearchIndex.mockReturnValue(
        new Promise((resolve) => {
          resolvePrewarm = resolve
        })
      )
      mocks.searchWithHidden
        .mockReturnValueOnce(
          new Promise<Out>((resolve) => {
            resolveFirst = resolve
          })
        )
        .mockResolvedValueOnce({
          results: [hit('glossary-605', 'glossary', 'Known-Answer Test')],
          hidden: [],
        })
      renderPalette()
      fireEvent.change(screen.getByRole('combobox', { name: 'Search' }), {
        target: { value: 'KAT' },
      })

      expect(screen.getByText('Loading search index…')).toBeInTheDocument()

      await act(async () => {
        await vi.advanceTimersByTimeAsync(8_000)
      })

      expect(screen.getByText('Still loading search index…')).toBeInTheDocument()
      const retryBtn = screen.getByRole('button', { name: 'Retry search' })
      expect(retryBtn).toBeInTheDocument()

      // Clicking Retry recovers immediately
      fireEvent.click(retryBtn)
      await act(async () => {
        await Promise.resolve()
        await Promise.resolve()
      })

      expect(screen.getByText('Known-Answer Test')).toBeInTheDocument()
      // Resolving the earlier superseded promise afterward has no effect
      resolveFirst({ results: [], hidden: [] })
    } finally {
      resolvePrewarm?.({})
      await act(async () => {
        await Promise.resolve()
      })
      vi.useRealTimers()
    }
  })

  it('renders results if a slow search finishes after the 8s slow-load notice appears', async () => {
    vi.useFakeTimers()
    let resolvePrewarm!: (v: unknown) => void
    try {
      let resolveSlow!: (out: Out) => void
      mocks.getSearchIndex.mockReturnValue(
        new Promise((resolve) => {
          resolvePrewarm = resolve
        })
      )
      mocks.searchWithHidden.mockReturnValueOnce(
        new Promise<Out>((resolve) => {
          resolveSlow = resolve
        })
      )
      renderPalette()
      fireEvent.change(screen.getByRole('combobox', { name: 'Search' }), {
        target: { value: 'KAT' },
      })

      await act(async () => {
        await vi.advanceTimersByTimeAsync(8_000)
      })
      expect(screen.getByText('Still loading search index…')).toBeInTheDocument()

      await act(async () => {
        resolveSlow({
          results: [hit('glossary-605', 'glossary', 'Known-Answer Test')],
          hidden: [],
        })
        await Promise.resolve()
        await Promise.resolve()
      })

      expect(screen.getByText('Known-Answer Test')).toBeInTheDocument()
    } finally {
      resolvePrewarm?.({})
      await act(async () => {
        await Promise.resolve()
      })
      vi.useRealTimers()
    }
  })

  it('shares a single in-flight pre-warm promise across rapid open/close cycles', async () => {
    let finishPrewarm!: () => void
    mocks.getSearchIndex.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishPrewarm = () => resolve({})
        })
    )
    const onClose = vi.fn()
    const { rerender } = render(
      <MemoryRouter>
        <CommandPalette isOpen onClose={onClose} />
      </MemoryRouter>
    )
    await waitFor(() => expect(mocks.getSearchIndex).toHaveBeenCalledTimes(1))

    rerender(
      <MemoryRouter>
        <CommandPalette isOpen={false} onClose={onClose} />
      </MemoryRouter>
    )
    rerender(
      <MemoryRouter>
        <CommandPalette isOpen onClose={onClose} />
      </MemoryRouter>
    )

    // Still only 1 in-flight call while the first pre-warm has not settled
    expect(mocks.getSearchIndex).toHaveBeenCalledTimes(1)
    await act(async () => {
      finishPrewarm()
      await Promise.resolve()
    })
  })
})

describe('CommandPalette — instant cold-start results and snippet sanitization', () => {
  it('renders instant entity/glossary results before the full RAG corpus finishes, then appends deep RAG results without jumping focus', async () => {
    let resolvePrewarm!: (v: unknown) => void
    let resolveFull!: (out: Out) => void
    mocks.getSearchIndex.mockReturnValue(new Promise((r) => (resolvePrewarm = r)))
    mocks.searchWithHidden.mockReturnValue(new Promise<Out>((r) => (resolveFull = r)))
    mocks.searchInstant.mockResolvedValue([
      hit('instant:glossary:kat', 'glossary', 'Known-Answer Test'),
      hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
    ])

    renderPalette()
    await type('KAT')

    // Instant results appear immediately while full RAG search is still pending
    expect(await screen.findByText('Known-Answer Test')).toBeInTheDocument()
    expect(screen.getByText('ML-KEM-768')).toBeInTheDocument()
    expect(screen.getByText(/instant · loading full corpus/i)).toBeInTheDocument()
    expect(screen.queryByText('Loading search index…')).toBeNull()

    // User arrows down to the second instant row before hydration completes
    const dialog = screen.getByRole('dialog')
    fireEvent.keyDown(dialog, { key: 'ArrowDown' })
    expect(screen.getByText('ML-KEM-768').closest('[role="option"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )

    // Full RAG results hydrate asynchronously: existing instant rows stay in place
    // (no reorder, no focus jump), and new deep RAG results append below.
    await act(async () => {
      resolvePrewarm({})
      resolveFull({
        results: [
          hit('mc-apisecurityjwt-5b4a2def-0', 'module-content', 'API Security & JWT — Workshop'),
          hit('glossary-605', 'glossary', 'Known-Answer Test'),
        ],
        hidden: [],
      })
      await Promise.resolve()
    })

    expect(await screen.findByText('API Security & JWT — Workshop')).toBeInTheDocument()
    expect(screen.queryByText(/instant · loading full corpus/i)).toBeNull()

    const rows = options()
    expect(rows[0]).toHaveTextContent('Known-Answer Test')
    expect(rows[1]).toHaveTextContent('ML-KEM-768')
    expect(rows[1]).toHaveAttribute('aria-selected', 'true')
    expect(rows[2]).toHaveTextContent('API Security & JWT — Workshop')
    // Duplicate Known-Answer Test from full corpus was not appended twice
    expect(rows).toHaveLength(3)
  })

  it('re-anchors the active row by id when full results insert a higher-priority group above it, so Enter opens the same item', async () => {
    let resolvePrewarm!: (v: unknown) => void
    let resolveFull!: (out: Out) => void
    mocks.getSearchIndex.mockReturnValue(new Promise((r) => (resolvePrewarm = r)))
    mocks.searchWithHidden.mockReturnValue(new Promise<Out>((r) => (resolveFull = r)))
    mocks.searchInstant.mockResolvedValue([
      {
        ...hit('instant:algorithm:ml-kem-512', 'algorithms', 'ML-KEM-512'),
        deepLink: '/algorithms?highlight=ML-KEM-512',
      },
      {
        ...hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
        deepLink: '/algorithms?highlight=ML-KEM-768',
      },
    ])

    const LocationProbe = () => {
      const loc = useLocation()
      return <output data-testid="navigated-to">{`${loc.pathname}${loc.search}`}</output>
    }
    const onClose = vi.fn()
    render(
      <MemoryRouter initialEntries={['/']}>
        <LocationProbe />
        <CommandPalette isOpen onClose={onClose} />
      </MemoryRouter>
    )
    await type('lattice')

    expect(await screen.findByText('ML-KEM-768')).toBeInTheDocument()
    const dialog = screen.getByRole('dialog')
    fireEvent.keyDown(dialog, { key: 'ArrowDown' })
    expect(screen.getByText('ML-KEM-768').closest('[role="option"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )

    // Full results add a higher-priority group (pages/glossary) that shifts algorithm rows down
    await act(async () => {
      resolvePrewarm({})
      resolveFull({
        results: [
          {
            ...hit('page:algorithms', 'pages', 'Algorithms Hub'),
            deepLink: '/algorithms',
          },
          {
            ...hit('glossary:ml-kem', 'glossary', 'ML-KEM'),
            deepLink: '/glossary#ml-kem',
          },
        ],
        hidden: [],
      })
      await Promise.resolve()
    })

    expect(await screen.findByText('Algorithms Hub')).toBeInTheDocument()
    // Active selection stayed anchored to ML-KEM-768 even though its index shifted
    expect(screen.getByText('ML-KEM-768').closest('[role="option"]')).toHaveAttribute(
      'aria-selected',
      'true'
    )

    fireEvent.keyDown(dialog, { key: 'Enter' })
    expect(screen.getByTestId('navigated-to')).toHaveTextContent('/algorithms?highlight=ML-KEM-768')
    expect(onClose).toHaveBeenCalled()
  })

  it('resets active selection to the new top hit when the user refines the query instead of chasing the old row 0', async () => {
    mocks.searchInstant.mockImplementation(async (q: string) =>
      q.includes('768')
        ? [
            hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
            hit('instant:algorithm:ml-kem-512', 'algorithms', 'ML-KEM-512'),
          ]
        : [
            hit('instant:algorithm:ml-kem-512', 'algorithms', 'ML-KEM-512'),
            hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
          ]
    )
    mocks.searchWithHidden.mockImplementation(async (q: string) => ({
      results: q.includes('768')
        ? [
            hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
            hit('instant:algorithm:ml-kem-512', 'algorithms', 'ML-KEM-512'),
          ]
        : [
            hit('instant:algorithm:ml-kem-512', 'algorithms', 'ML-KEM-512'),
            hit('instant:algorithm:ml-kem-768', 'algorithms', 'ML-KEM-768'),
          ],
      hidden: [],
    }))

    renderPalette()
    await type('lattice')
    expect(await screen.findByText('ML-KEM-512')).toBeInTheDocument()
    expect(options()[0]).toHaveTextContent('ML-KEM-512')
    expect(options()[0]).toHaveAttribute('aria-selected', 'true')

    // User refines query so ML-KEM-768 becomes the top hit while ML-KEM-512 stays at index 1
    await type('lattice 768')
    await waitFor(() => expect(options()[0]).toHaveTextContent('ML-KEM-768'))
    expect(options()[0]).toHaveAttribute('aria-selected', 'true')
    expect(options()[1]).toHaveAttribute('aria-selected', 'false')
  })

  it('scrubs leaked JS/TS code lines such as "const launched =" from rendered LEARN snippets', async () => {
    mocks.searchWithHidden.mockResolvedValue({
      results: [
        {
          id: 'mc-apisecurityjwt-3b71fc8b-0',
          source: 'module-content',
          title: 'API Security & JWT — Overview',
          content:
            "Module: API Security & JWT\nSection: Overview\n\nopens any stage and is kept in the address. const launched = Boolean(readAlgorithmLaunch('api-security-jwt')) return (\nFull API Security & JWT workshop — real PQC signing (ML-DSA, SLH-DSA, composite) and HPKE-based ML-KEM JWE encryption.",
          score: 12,
          match: {},
        },
      ],
      hidden: [],
    })

    renderPalette()
    await type('KAT')

    expect(await screen.findByText('API Security & JWT — Overview')).toBeInTheDocument()
    expect(screen.getByText(/Full API Security & JWT workshop/)).toBeInTheDocument()
    expect(screen.queryByText(/const launched =/)).toBeNull()
  })
})
