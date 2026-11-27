// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { FAQPage, faqSlug } from './FAQPage'
import { FAQ_DATA } from './faqData'
import { PERSONA_IDS } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'

function renderPage(initial = '/faq') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route
          path="/faq"
          element={
            <>
              <FAQPage />
              <Where />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  )
}

function Where() {
  const l = useLocation()
  return <output data-testid="where">{l.pathname + l.search}</output>
}

beforeEach(() => usePersonaStore.getState().setPersona(null))

describe('FAQPage persona highlight ("float, don\'t filter")', () => {
  it('shows no "For you" badge when no persona is selected', () => {
    renderPage()
    expect(screen.queryByText('For you')).not.toBeInTheDocument()
  })

  it('floats and highlights the developer question in Role-Specific Guidance, without hiding others', () => {
    usePersonaStore.getState().setPersona('developer')
    renderPage()

    const section = document.getElementById('roles')
    expect(section).toBeTruthy()
    const withinSection = within(section as HTMLElement)

    // Exactly one badge in this persona-tagged category.
    expect(withinSection.getAllByText('For you')).toHaveLength(1)

    // The developer question is still present and is the first item rendered.
    const questionButtons = withinSection.getAllByRole('button')
    expect(questionButtons[0]).toHaveTextContent('What PQC libraries should developers use?')

    // Nothing was hidden — all ten Role-Specific Guidance questions remain.
    const rolesCat = FAQ_DATA.find((c) => c.id === 'roles')!
    expect(questionButtons.length).toBe(rolesCat.items.length)
    expect(rolesCat.items.length).toBe(10)
  })

  it('gives every one of the 8 personas exactly one highlighted Role-Specific Guidance question', () => {
    for (const persona of PERSONA_IDS) {
      usePersonaStore.getState().setPersona(persona)
      const { unmount } = renderPage()
      const section = document.getElementById('roles') as HTMLElement
      expect(within(section).getAllByText('For you'), persona).toHaveLength(1)
      unmount()
    }
  })
})

describe('FAQPage address (handoff 3.2: ?q=<slug> is the open question)', () => {
  const all = FAQ_DATA.flatMap((c) => c.items)
  const first = FAQ_DATA[0].items[0]

  it('gives every question its own address', () => {
    const slugs = all.map(faqSlug)
    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs.every((s) => /^[a-z0-9-]+$/.test(s))).toBe(true)
  })

  it('opens the question named by ?q= and no other', () => {
    renderPage(`/faq?q=${faqSlug(first)}`)
    const open = screen.getAllByRole('button', { expanded: true })
    expect(open).toHaveLength(1)
    expect(open[0]).toHaveTextContent(first.question)
  })

  it('writes the address when a question opens, and keeps one open at a time', () => {
    renderPage()
    const [a, b] = [FAQ_DATA[0].items[0], FAQ_DATA[1].items[0]]
    fireEvent.click(screen.getByRole('button', { name: new RegExp(a.question.slice(0, 20)) }))
    expect(screen.getByTestId('where')).toHaveTextContent(`?q=${faqSlug(a)}`)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(b.question.slice(0, 20)) }))
    expect(screen.getByTestId('where')).toHaveTextContent(`?q=${faqSlug(b)}`)
    expect(screen.getAllByRole('button', { expanded: true })).toHaveLength(1)
  })

  it('treats ?q= text that is not a question address as a search', () => {
    renderPage('/faq?q=mosca')
    expect(screen.getByRole('searchbox', { name: 'Search questions' })).toHaveValue('mosca')
  })

  it('sends the old single-answer address to ?q=', () => {
    const withId = all.find((i) => i.id)!
    renderPage(`/faq?answer=${withId.id}`)
    expect(screen.getByTestId('where')).toHaveTextContent(`?q=${faqSlug(withId)}`)
  })

  it('filters by category with a pressed facet and says so when nothing matches', () => {
    renderPage('/faq?category=roles')
    expect(screen.getByRole('button', { name: /Role-Specific Guidance/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search questions' }), {
      target: { value: 'zzzz-no-such-question' },
    })
    expect(screen.getByText(/No questions match these filters/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })
})
