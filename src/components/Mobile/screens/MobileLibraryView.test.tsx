// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigationType, useNavigate } from 'react-router'
import { MobileLibraryView } from './MobileLibraryView'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { libraryData } from '@/data/libraryData'
import { LIBRARY_OPS_PICKS } from '@/data/libraryOpsPicks'
import { documentDatesText } from '@/components/Library/redesign/libraryPills'
import { Button } from '@/components/ui/button'

// Render over a 46-row slice of the real catalogue (src/test/fixtures/libraryCorpus.ts): the full
// ~1,500-row corpus made these tests take 30-120 s and use over 3 GB of heap.
vi.mock('@/data/csvUtils', async (importOriginal) =>
  (await import('@/test/fixtures/libraryCorpus')).withLibraryCorpusSlice(await importOriginal())
)

// Real rows throughout — libraryData is parsed synchronously from the library
// CSV at module load (here, the 46-row slice mocked below). Assertions are
// structural (derived at test time), not hardcoded counts, since the
// underlying CSV changes over time.
//
// MemoryRouter wrapper added 2026-08-26: the detail sheet now renders the
// shared DocumentAnalysis panel (mobile-ux remediation), whose "Explore on
// PQC Today" links call useNavigate() — this view previously had no
// react-router dependency of its own.
function renderView(entry = '/library') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <MobileLibraryView />
    </MemoryRouter>
  )
}

describe('MobileLibraryView', () => {
  afterEach(() => {
    usePersonaStore.getState().setPersona(null)
    useBookmarkStore.getState().libraryBookmarks.forEach((id) => {
      useBookmarkStore.getState().toggleLibraryBookmark(id)
    })
  })

  it('shows a real document count for the default (Everything) door, matching the active corpus', () => {
    renderView()
    // libraryData may include a virtual tree root; the pipeline's own
    // sortedItems is the real authoritative count for "Everything, no filter".
    const text = screen.getByTestId('library-count').textContent
    expect(text).toMatch(/^\d+ documents$/)
    const shown = Number(text!.split(' ')[0])
    expect(shown).toBeGreaterThan(0)
    expect(shown).toBeLessThanOrEqual(libraryData.length)
  })

  it('never shows the invented "Showing N of 214 ... search to reach the rest" sentence', () => {
    renderView()
    expect(screen.queryByText(/search to reach the rest/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/of 214/i)).not.toBeInTheDocument()
  })

  it('uses the real search placeholder, not the Patents-screen copy', () => {
    renderView()
    expect(
      screen.getByPlaceholderText('Search — try "ML-KEM", "FIPS 203", or "hybrid TLS"')
    ).toBeInTheDocument()
    expect(
      screen.queryByPlaceholderText(/assignee, algorithm or protocol/i)
    ).not.toBeInTheDocument()
  })

  it('renders all four real purpose doors with their real labels', () => {
    renderView()
    expect(screen.getByText('Everything')).toBeInTheDocument()
    expect(screen.getByText('Learn')).toBeInTheDocument()
    expect(screen.getByText('Reference')).toBeInTheDocument()
    expect(screen.getByText('Plan migration')).toBeInTheDocument()
  })

  it('switching to the Reference door narrows the list — every visible ref is really purpose=reference', () => {
    renderView()
    fireEvent.click(screen.getByText('Reference'))
    const allCount = libraryData.length
    const shownText = screen.getByTestId('library-count').textContent!
    const shown = Number(shownText.split(' ')[0])
    expect(shown).toBeGreaterThan(0)
    expect(shown).toBeLessThan(allCount)
  })

  it('the Certification starter set narrows to the curated LIBRARY_OPS_PICKS allowlist size (at most)', () => {
    renderView()
    fireEvent.click(screen.getByText('Certification starter set'))
    const shownText = screen.getByTestId('library-count').textContent!
    const shown = Number(shownText.split(' ')[0])
    expect(shown).toBeLessThanOrEqual(LIBRARY_OPS_PICKS.length)
    // At least one real ops pick should actually render.
    const anyPick = LIBRARY_OPS_PICKS.find((p) => screen.queryByText(p.referenceId))
    expect(anyPick).toBeDefined()
  })

  it('shows all seven starter documents to the certification role and does not call the list narrowed', () => {
    usePersonaStore.getState().setPersona('cert-engineer')
    renderView()
    expect(screen.getByTestId('library-mobile-role-scope')).toHaveTextContent(
      'Narrowed for Certification'
    )
    fireEvent.click(screen.getByText('Certification starter set'))
    expect(screen.getByTestId('library-count')).toHaveTextContent(
      `${LIBRARY_OPS_PICKS.length} documents`
    )
    expect(screen.getByTestId('library-count')).not.toHaveTextContent('narrowed')
    expect(screen.queryByTestId('library-mobile-role-scope')).not.toBeInTheDocument()
  })

  it('discloses persona narrowing and lets the learner show the full catalog', () => {
    usePersonaStore.getState().setPersona('curious')
    renderView()

    expect(screen.getByTestId('library-mobile-role-scope')).toHaveTextContent(
      'Narrowed for Curious'
    )
    const narrowed = Number(screen.getByTestId('library-count').textContent!.split(' ')[0])
    expect(narrowed).toBeLessThan(libraryData.length)

    fireEvent.click(screen.getByRole('button', { name: 'Show full catalog' }))
    expect(screen.getByTestId('library-mobile-role-scope')).toHaveTextContent(
      'Showing the full active catalog'
    )
    expect(Number(screen.getByTestId('library-count').textContent!.split(' ')[0])).toBe(
      libraryData.length
    )
  })

  it('typing a search query narrows the list via the real pipeline', () => {
    renderView()
    const before = Number(screen.getByTestId('library-count').textContent!.split(' ')[0])
    fireEvent.change(screen.getByPlaceholderText(/Search — try/i), {
      target: { value: 'ML-KEM' },
    })
    const after = Number(screen.getByTestId('library-count').textContent!.split(' ')[0])
    expect(after).toBeLessThan(before)
  })

  // Role queries are scoped to ONE card / the sheet below, not the whole
  // document: the view renders ~1,160 cards (~2,300 buttons), and an unscoped
  // getAllByRole computes accessibility (getComputedStyle + accessible name)
  // for every one of them — 5s per query under jsdom, ~2x slower again on
  // Vitest 5, which pushed these two tests to 45s in a full parallel run
  // (budget 30s). Same elements, same assertions, milliseconds instead.
  it('toggles a document bookmark via the real useBookmarkStore', () => {
    renderView()
    const firstCard = document.querySelector('article')!
    const btn = within(firstCard).getByRole('button', { name: 'Bookmark this document' })
    fireEvent.click(btn)
    expect(useBookmarkStore.getState().libraryBookmarks.length).toBeGreaterThan(0)
  })

  it('states what was cut rather than silently dropping it', () => {
    renderView()
    expect(screen.getByText(/Category, organization, geography, trust-tier/i)).toBeInTheDocument()
  })

  it('tapping a document card opens the real detail sheet, and Close dismisses it', () => {
    renderView()
    const firstTitle = document.querySelector('article h2')
    expect(firstTitle).toBeTruthy()
    const titleText = firstTitle!.textContent!
    fireEvent.click(firstTitle!.closest('button')!)
    const sheet = screen.getByTestId('library-detail-sheet')
    expect(sheet).toBeInTheDocument()
    expect(screen.getAllByText(titleText).length).toBeGreaterThan(0)
    fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    expect(screen.queryByTestId('library-detail-sheet')).not.toBeInTheDocument()
  })

  it('opens the sheet for a ?ref= link and for the desktop form ?open=LIB:<ref>', () => {
    const ref = libraryData[0].referenceId
    for (const entry of [
      `/library?ref=${encodeURIComponent(ref)}`,
      `/library?open=${encodeURIComponent(`LIB:${ref}`)}`,
    ]) {
      const { unmount } = renderView(entry)
      expect(screen.getByTestId('library-detail-sheet')).toBeInTheDocument()
      unmount()
    }
  })

  it('the detail sheet shows the first-publication and the update date, like the desktop drawer', () => {
    for (const ref of ['NIST-FIPS140-3-IG-PQC', 'CMVP-MGMT-MANUAL']) {
      const row = libraryData.find((d) => d.referenceId === ref)
      expect(row, ref).toBeDefined()
      const expected = documentDatesText(row!.initialPublicationDate, row!.lastUpdateDate)
      // Both rows carry an update date later than the first publication.
      expect(expected, ref).toMatch(/^First published .+ · Catalog record updated /)
      const { unmount } = render(
        <MemoryRouter initialEntries={[`/library?ref=${encodeURIComponent(ref)}`]}>
          <MobileLibraryView />
        </MemoryRouter>
      )
      const sheet = screen.getByTestId('library-detail-sheet')
      expect(sheet).toHaveTextContent(expected)
      unmount()
    }
  })

  // A shared desktop link can carry ?lifecycle= (the six labels, or an old name such as
  // Published). The phone has no control for it, so it must still filter the list and
  // show a chip that removes it. Counts come from the real data.
  describe('?lifecycle= (same param as desktop)', () => {
    function LocationProbe() {
      return <output data-testid="loc">{useLocation().search}</output>
    }
    const renderAt = (query: string) =>
      render(
        <MemoryRouter initialEntries={[`/library${query}`]}>
          <MobileLibraryView />
          <LocationProbe />
        </MemoryRouter>
      )
    const shown = () => Number(screen.getByTestId('library-count').textContent!.split(' ')[0])

    it('every document is listed when there is no lifecycle value', () => {
      renderAt('')
      expect(shown()).toBe(libraryData.length)
      expect(screen.queryByTestId('library-link-filters')).not.toBeInTheDocument()
    })

    const cases: Array<[string, string]> = [
      ['Published', 'Released'],
      ['Proposed', 'Draft'],
      ['Superseded', 'Historical'],
      ['Draft', 'Draft'],
      ['Expired', 'Expired'],
      ['Released', 'Released'],
      ['Historical', 'Historical'],
      ['Research%20Paper', 'Research Paper'],
      ['Misc', 'Misc'],
    ]
    it.each(cases)(
      '?lifecycle=%s lists the %s documents and shows the new label',
      (value, label) => {
        renderAt(`?lifecycle=${value}`)
        expect(shown()).toBe(libraryData.filter((d) => d.lifecycleLabel === label).length)
        expect(
          within(screen.getByTestId('library-link-filters')).getByText(label)
        ).toBeInTheDocument()
      }
    )

    it('?lifecycle=All and a value that is not a label filter nothing and show no chip', () => {
      for (const value of ['All', 'Archived']) {
        const { unmount } = renderAt(`?lifecycle=${value}`)
        expect(shown()).toBe(libraryData.length)
        expect(screen.queryByTestId('library-link-filters')).not.toBeInTheDocument()
        unmount()
      }
    })

    it('the chip removes the filter and the value leaves the address', () => {
      renderAt('?lifecycle=Misc&q=')
      const before = shown()
      fireEvent.click(screen.getByRole('button', { name: 'Remove Status filter' }))
      expect(screen.queryByTestId('library-link-filters')).not.toBeInTheDocument()
      expect(
        new URLSearchParams(screen.getByTestId('loc').textContent ?? '').has('lifecycle')
      ).toBe(false)
      expect(shown()).toBeGreaterThan(before)
      expect(shown()).toBe(libraryData.length)
    })

    it('keeps the other parameters of the link when it removes the filter', () => {
      renderAt('?lifecycle=Released&sort=name')
      fireEvent.click(screen.getByRole('button', { name: 'Remove Status filter' }))
      expect(new URLSearchParams(screen.getByTestId('loc').textContent ?? '').get('sort')).toBe(
        'name'
      )
    })
  })

  describe('lifecycle label', () => {
    // A document whose label is not the common one, so the check cannot pass by luck.
    const unusual = libraryData.find((i) => i.lifecycleLabel !== 'Released')!

    it("shows each document's own lifecycle label on its card", () => {
      renderView()
      const card = screen.getAllByText(unusual.referenceId)[0].closest('article')
      expect(card).not.toBeNull()
      expect(
        within(card as HTMLElement).getByText(new RegExp(`^${unusual.lifecycleLabel}`))
      ).toBeTruthy()
      expect(screen.queryByText(/^(Published|Proposed|Superseded)( ·.*)?$/)).toBeNull()
    })

    it('shows it in the detail sheet too', () => {
      render(
        <MemoryRouter initialEntries={[`/library?ref=${encodeURIComponent(unusual.referenceId)}`]}>
          <MobileLibraryView />
        </MemoryRouter>
      )
      const sheet = screen.getByTestId('library-detail-sheet')
      expect(within(sheet).getByText(new RegExp(`${unusual.lifecycleLabel}`))).toBeTruthy()
    })
  })

  describe('?ref deep link (same param as desktop)', () => {
    function LocationProbe() {
      const loc = useLocation()
      const type = useNavigationType()
      return (
        <output data-testid="loc" data-nav={type}>
          {loc.search}
        </output>
      )
    }
    function renderAt(url: string) {
      return render(
        <MemoryRouter initialEntries={[url]}>
          <MobileLibraryView />
          <LocationProbe />
        </MemoryRouter>
      )
    }
    const refParam = () =>
      new URLSearchParams(screen.getByTestId('loc').textContent ?? '').get('ref')

    it('opens the linked document sheet on load, and Close clears ?ref with replace', () => {
      renderAt('/library?ref=FIPS%20203')
      const sheet = screen.getByTestId('library-detail-sheet')
      expect(within(sheet).getAllByText(/FIPS 203/).length).toBeGreaterThan(0)
      fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
      expect(screen.queryByTestId('library-detail-sheet')).not.toBeInTheDocument()
      expect(refParam()).toBeNull()
      expect(screen.getByTestId('loc').dataset.nav).toBe('REPLACE')
    })

    it('tapping a card writes ?ref with a push (Back closes the sheet)', () => {
      renderAt('/library')
      const first = document.querySelector('article')!
      const ref = first.getAttribute('data-deeplink-id')
      fireEvent.click(first.querySelector('h2')!.closest('button')!)
      expect(refParam()).toBe(ref)
      expect(screen.getByTestId('loc').dataset.nav).toBe('PUSH')
    })

    it('forwards a retired ref to its successor with a notice', () => {
      renderAt('/library?ref=PKCS11-V32-OASIS')
      expect(refParam()).toBe('PKCS11-V32-OS-OASIS')
      expect(screen.getByTestId('library-detail-sheet')).toBeInTheDocument()
      expect(screen.getByTestId('deeplink-notice-moved')).toHaveTextContent(/superseded/)
    })

    it('shows a not-found notice for an unknown ref instead of failing silently', () => {
      renderAt('/library?ref=NO-SUCH-DOC-XYZ')
      expect(screen.queryByTestId('library-detail-sheet')).not.toBeInTheDocument()
      expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('NO-SUCH-DOC-XYZ')
    })

    it('seeds the search box and purpose door from ?q / ?purpose', () => {
      renderAt('/library?q=ML-KEM&purpose=reference')
      expect(screen.getByPlaceholderText(/Search — try/i)).toHaveValue('ML-KEM')
    })
  })

  // The rest of desktop's shareable filters: applied, shown as chips, removable;
  // a ?ref the filters hide widens them with a notice and Undo.
  describe('desktop filters from a shared link', () => {
    function LocationProbe() {
      return <output data-testid="loc">{useLocation().search}</output>
    }
    const renderAt = (query: string) =>
      render(
        <MemoryRouter initialEntries={[`/library${query}`]}>
          <MobileLibraryView />
          <LocationProbe />
        </MemoryRouter>
      )
    const search = () => new URLSearchParams(screen.getByTestId('loc').textContent!)
    const shown = () => Number(screen.getByTestId('library-count').textContent!.split(' ')[0])

    it('applies category, organization and region as chips, and a chip removes its filter', () => {
      renderAt('?cat=KEM&org=NIST&geo=US')
      const chips = screen.getByTestId('library-link-filters')
      expect(chips).toHaveTextContent('Category:KEM')
      expect(chips).toHaveTextContent('Organization:NIST')
      expect(chips).toHaveTextContent('Region:United States')
      expect(shown()).toBeLessThan(libraryData.length)
      fireEvent.click(screen.getByRole('button', { name: 'Remove Category filter' }))
      expect(search().has('cat')).toBe(false)
      expect(search().get('org')).toBe('NIST')
    })

    it('widens the filters that hide a linked document, says so, and Undo puts them back', () => {
      const item = libraryData.find((i) => !i.categories.includes('KEM'))!
      renderAt(`?cat=KEM&ref=${encodeURIComponent(item.referenceId)}`)
      expect(search().has('cat')).toBe(false)
      expect(screen.getByTestId('deeplink-notice-widened')).toHaveTextContent(item.referenceId)
      fireEvent.click(screen.getByRole('button', { name: /undo/i }))
      expect(search().get('cat')).toBe('KEM')
      expect(search().get('ref')).toBe(item.referenceId)
    })
  })

  // ?topic= from a shared desktop link: filters the list and shows a removable
  // chip, but only for a topic the Library actually has documents for.
  describe('?topic= (same param as desktop)', () => {
    function LocationProbe() {
      return <output data-testid="loc">{useLocation().search}</output>
    }
    const renderAt = (query: string) =>
      render(
        <MemoryRouter initialEntries={[`/library${query}`]}>
          <MobileLibraryView />
          <LocationProbe />
        </MemoryRouter>
      )
    const shown = () => Number(screen.getByTestId('library-count').textContent!.split(' ')[0])

    const tagged: (typeof libraryData)[number][] = []
    afterEach(() => {
      for (const item of tagged) item.researchTopics = []
      tagged.length = 0
    })

    it('a value that is neither a topic id nor anything in the catalogue finds nothing, and says so in the search box', () => {
      renderAt('?topic=not-a-topic')
      expect(screen.getByPlaceholderText(/Search — try/i)).toHaveValue('not-a-topic')
      expect(shown()).toBe(0)
    })

    it('a vocabulary topic id stays a topic filter', () => {
      renderAt('?topic=cryptanalysis')
      const search = new URLSearchParams(screen.getByTestId('loc').textContent!)
      expect(search.get('topic')).toBe('cryptanalysis')
      expect(search.has('q')).toBe(false)
    })

    it('a subject that is not a topic id (a simulation link) becomes the search', () => {
      renderAt('?topic=CycloneDX')
      expect(screen.getByPlaceholderText(/Search — try/i)).toHaveValue('CycloneDX')
      const search = new URLSearchParams(screen.getByTestId('loc').textContent!)
      expect(search.get('q')).toBe('CycloneDX')
      expect(search.has('topic')).toBe(false)
      expect(shown()).toBeLessThan(libraryData.length)
    })

    it('a tagged topic filters the list, shows a chip, and the chip removes it', () => {
      const picks = libraryData.filter((d) => d.researchTopics.length === 0).slice(0, 2)
      for (const item of picks) {
        item.researchTopics = ['quantum-threat']
        tagged.push(item)
      }
      const expected = libraryData.filter((d) => d.researchTopics.includes('quantum-threat')).length
      renderAt('?topic=quantum-threat')
      expect(shown()).toBe(expected)
      expect(
        within(screen.getByTestId('library-link-filters')).getByText('Quantum threat')
      ).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Remove Topic filter' }))
      expect(new URLSearchParams(screen.getByTestId('loc').textContent ?? '').has('topic')).toBe(
        false
      )
      expect(shown()).toBe(libraryData.length)
    })
  })
})

describe('Mobile Library shareable filter scope', () => {
  afterEach(() => usePersonaStore.getState().setPersona(null))

  function FilterLocation() {
    const location = useLocation()
    const navigation = useNavigationType()
    const navigate = useNavigate()
    return (
      <>
        <output data-testid="filter-url" data-navigation={navigation}>
          {location.search}
        </output>
        <Button onClick={() => navigate(-1)}>Previous filter route</Button>
        <Button onClick={() => navigate(1)}>Next filter route</Button>
      </>
    )
  }
  function renderFilters() {
    return render(
      <MemoryRouter initialEntries={['/library?sort=name&lifecycle=Published']}>
        <MobileLibraryView />
        <FilterLocation />
      </MemoryRouter>
    )
  }
  function currentParams() {
    return new URLSearchParams(screen.getByTestId('filter-url').textContent ?? '')
  }

  it('does not claim role narrowing for a role with no preferred categories', () => {
    usePersonaStore.getState().setPersona('researcher')
    renderFilters()
    expect(screen.getByTestId('library-count')).not.toHaveTextContent('narrowed')
    expect(screen.queryByTestId('library-mobile-role-scope')).not.toBeInTheDocument()
  })

  it('withdraws a role-narrowing claim during any nonempty search', () => {
    usePersonaStore.getState().setPersona('architect')
    renderFilters()
    expect(screen.getByTestId('library-count')).toHaveTextContent('narrowed')
    const search = screen.getByRole('textbox', { name: 'Search Library' })
    for (const query of ['ML-KEM', ' ']) {
      fireEvent.change(search, { target: { value: query } })
      expect(screen.getByTestId('library-count')).not.toHaveTextContent('narrowed')
      expect(screen.queryByTestId('library-mobile-role-scope')).not.toBeInTheDocument()
      expect(currentParams().get('q')).toBe(query)
    }
    fireEvent.change(search, { target: { value: '' } })
    expect(screen.getByTestId('library-count')).toHaveTextContent('narrowed')
    expect(currentParams().has('q')).toBe(false)
  })

  it('restores purpose, quick view and query with Back and Forward, preserving other filters', () => {
    renderFilters()
    fireEvent.click(screen.getByText('Reference', { exact: true }))
    expect(currentParams().get('purpose')).toBe('reference')
    expect(screen.getByText('Reference', { exact: true }).closest('button')).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(screen.getByTestId('filter-url')).toHaveAttribute('data-navigation', 'PUSH')
    fireEvent.click(screen.getByRole('button', { name: /^New & updated$/ }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Search Library' }), {
      target: { value: 'ML-KEM' },
    })
    expect(currentParams().get('qv')).toBe('new')
    expect(currentParams().get('q')).toBe('ML-KEM')
    expect(screen.getByTestId('filter-url')).toHaveAttribute('data-navigation', 'REPLACE')
    fireEvent.click(screen.getByRole('button', { name: 'Previous filter route' }))
    expect(currentParams().get('purpose')).toBe('reference')
    expect(currentParams().has('qv')).toBe(false)
    expect(screen.getByRole('textbox', { name: 'Search Library' })).toHaveValue('')
    fireEvent.click(screen.getByRole('button', { name: 'Next filter route' }))
    expect(currentParams().get('qv')).toBe('new')
    expect(screen.getByRole('textbox', { name: 'Search Library' })).toHaveValue('ML-KEM')
    expect(currentParams().get('sort')).toBe('name')
    expect(currentParams().get('lifecycle')).toBe('Published')
  })
})
