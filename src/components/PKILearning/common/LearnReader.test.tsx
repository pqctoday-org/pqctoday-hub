// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn reader (handoff 6.1; decisions D2 and D4): the contents rail, the subsection steps,
 * the hidden takeaway and check slots, and the fold view that ships switched off.
 */
import { afterEach, describe, it, expect, beforeEach, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { useModuleStore } from '@/store/useModuleStore'
import { FOLD_VIEW_ENABLED, READER_ATTR } from './readerConfig'
import { LearnReader } from './LearnReader'
import { readSections } from './readerDom'
import { ReaderSection, ReaderSubsection } from './ReaderSection'
import { SECTION_SLOTS, sectionSlotsFor } from './sectionSlots'

const MODULE_ID = 'quantum-threats' // manifest sections: crqc, hndl, security-levels

const Lesson = () => (
  <>
    <ReaderSection sectionId="crqc">
      <h2>First heading</h2>
    </ReaderSection>
    <ReaderSection sectionId="hndl">
      <h2>Second heading</h2>
    </ReaderSection>
    <ReaderSection sectionId="security-levels">
      <h2>Third heading</h2>
    </ReaderSection>
  </>
)

/** jsdom has no layout: give each section a page position 1,000 px below the one before it, and the map none. */
const realRect = Element.prototype.getBoundingClientRect
function stubLayout() {
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const id = this.getAttribute('data-section-id')
    const order = ['crqc', 'hndl', 'security-levels']
    const top = id && order.includes(id) ? order.indexOf(id) * 1000 : 0
    return {
      top,
      bottom: top + (id ? 800 : 100),
      left: 0,
      right: 0,
      width: 0,
      height: id ? 800 : 100,
      x: 0,
      y: top,
    } as DOMRect
  }
}

const renderReader = (ui: React.ReactNode, url = `/learn/${MODULE_ID}`) =>
  render(<MemoryRouter initialEntries={[url]}>{ui}</MemoryRouter>)

describe('LearnReader contents rail', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    Element.prototype.scrollIntoView = vi.fn()
    stubLayout()
  })

  afterEach(() => {
    Element.prototype.getBoundingClientRect = realRect
  })

  const rail = () => screen.getByRole('navigation', { name: 'Contents' })

  it('lists every section by number and marks the one the reader is in', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    const items = within(rail()).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent(/^1\. /)
    expect(within(items[0]).getByRole('button')).toHaveAttribute('aria-current', 'location')
    expect(within(items[1]).getByRole('button')).not.toHaveAttribute('aria-current')
  })

  it('names sections by the manifest label, which matches the first heading', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    const root = document.querySelector(`[${READER_ATTR}]`) as HTMLElement
    const names = readSections(root, MODULE_ID).map((s) => s.id)
    expect(names).toEqual(['crqc', 'hndl', 'security-levels'])
  })

  it('follows the scroll position', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    const tops: Record<string, number> = { crqc: -900, hndl: -100, 'security-levels': 600 }
    for (const [id, top] of Object.entries(tops)) {
      const el = document.querySelector(`[data-section-id="${id}"]`) as HTMLElement
      el.getBoundingClientRect = () => ({ top, bottom: top + 500 }) as DOMRect
    }
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    return vi.waitFor(() =>
      expect(
        within(within(rail()).getAllByRole('listitem')[1]).getByRole('button')
      ).toHaveAttribute('aria-current', 'location')
    )
  })

  it('jumps to a section picked from the rail', async () => {
    const spy = vi.fn()
    Element.prototype.scrollIntoView = spy
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    await userEvent.click(within(rail()).getAllByRole('button')[2])
    expect(spy.mock.contexts[0]).toBe(document.querySelector('[data-section-id="security-levels"]'))
  })

  it('ticks a section in the rail once it is read', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    act(() => useModuleStore.getState().markLearnSectionRead(MODULE_ID, 'hndl'))
    expect(within(rail()).getAllByText('(read)')).toHaveLength(1)
  })

  it('draws no rail for a lesson with one section, or when the rail is off', () => {
    const { rerender } = renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <ReaderSection sectionId="crqc">
          <h2>Only</h2>
        </ReaderSection>
      </LearnReader>
    )
    expect(screen.queryByRole('navigation', { name: 'Contents' })).not.toBeInTheDocument()
    rerender(
      <MemoryRouter initialEntries={[`/learn/${MODULE_ID}`]}>
        <LearnReader moduleId={MODULE_ID} showMap={false}>
          <Lesson />
        </LearnReader>
      </MemoryRouter>
    )
    expect(screen.queryByRole('navigation', { name: 'Contents' })).not.toBeInTheDocument()
  })

  it('does not count the prerequisites or the end-of-module card as reading sections', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <ReaderSection sectionId="before" kind="prerequisites">
          <h2>Before you start</h2>
        </ReaderSection>
        <ReaderSection sectionId="crqc">
          <h2>One</h2>
        </ReaderSection>
        <ReaderSection sectionId="hndl">
          <h2>Two</h2>
        </ReaderSection>
        <ReaderSection sectionId="end-of-module" kind="end">
          <h3>Done</h3>
        </ReaderSection>
      </LearnReader>
    )
    expect(within(rail()).getAllByRole('listitem')).toHaveLength(2)
    // they are still sections: they keep their ids
    expect(document.querySelector('[data-section-id="before"]')).toBeInTheDocument()
    expect(document.querySelector('[data-section-id="end-of-module"]')).toBeInTheDocument()
  })

  it('counts only the outermost sections, not ones nested in a section', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <ReaderSection sectionId="crqc">
          <h2>One</h2>
          <section data-section-id="hndl">
            <h3>Nested</h3>
          </section>
        </ReaderSection>
        <ReaderSection sectionId="security-levels">
          <h2>Two</h2>
        </ReaderSection>
      </LearnReader>
    )
    expect(within(rail()).getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('a link to a section lands on it', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    vi.useFakeTimers()
    stubLayout()
  })
  afterEach(() => {
    vi.useRealTimers()
    Element.prototype.getBoundingClientRect = realRect
  })

  it('is corrected as the page settles, so growth above the section cannot leave it behind', () => {
    const spy = vi.fn()
    Element.prototype.scrollIntoView = spy
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>,
      `/learn/${MODULE_ID}?section=hndl`
    )
    expect(spy).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy.mock.contexts[0]).toBe(document.querySelector('[data-section-id="hndl"]'))
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(spy).toHaveBeenCalledTimes(4)
  })

  it('stops correcting once the reader scrolls', () => {
    const spy = vi.fn()
    Element.prototype.scrollIntoView = spy
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>,
      `/learn/${MODULE_ID}#hndl`
    )
    act(() => {
      window.dispatchEvent(new Event('wheel'))
      vi.advanceTimersByTime(4000)
    })
    expect(spy).not.toHaveBeenCalled()
  })

  it('does nothing for an address that names no section', () => {
    const spy = vi.fn()
    Element.prototype.scrollIntoView = spy
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>,
      `/learn/${MODULE_ID}?section=nothing-here`
    )
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(spy).not.toHaveBeenCalled()
  })
})

describe('takeaway and check slots', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('ships the approved takeaways and no check: a section with no takeaway shows nothing', () => {
    expect(Object.keys(SECTION_SLOTS).length).toBeGreaterThan(0)
    const written = Object.values(SECTION_SLOTS).flatMap((l) => Object.values(l))
    expect(written.every((s) => !s.check)).toBe(true)
    // A section of this lesson with no approved takeaway has no slots.
    expect(sectionSlotsFor(MODULE_ID, 'a-section-with-none')).toBeUndefined()
    renderReader(
      <LearnReader moduleId={MODULE_ID} slots={{}}>
        <Lesson />
      </LearnReader>
    )
    expect(document.querySelector('[data-section-slots]')).toBeNull()
    expect(screen.queryByText('The key takeaway')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Check yourself' })).not.toBeInTheDocument()
  })

  it('shows each approved takeaway verbatim with "✓ Reviewed by PQC Today" under it', () => {
    const slots = { [MODULE_ID]: { hndl: { takeaway: 'a takeaway, word for word' } } }
    renderReader(
      <LearnReader moduleId={MODULE_ID} slots={slots}>
        <Lesson />
      </LearnReader>
    )
    const slot = document.querySelector('[data-slot="takeaway"]') as HTMLElement
    expect(within(slot).getByText('a takeaway, word for word')).toBeInTheDocument()
    expect(slot.querySelector('[data-fixed-line="provenance"]')?.textContent).toBe(
      '✓ Reviewed by PQC Today'
    )
  })

  it('shows a takeaway and a check at the end of the section that has them, and nowhere else', () => {
    const slots = {
      [MODULE_ID]: {
        hndl: {
          takeaway: 'written takeaway',
          check: [
            {
              id: 'q1',
              prompt: 'a written question',
              options: [
                { id: 'a', label: 'option a' },
                { id: 'b', label: 'option b' },
              ],
              correctId: 'a',
              explanation: 'because',
            },
          ],
        },
        crqc: { takeaway: '   ' },
      },
    }
    renderReader(
      <LearnReader moduleId={MODULE_ID} slots={slots}>
        <Lesson />
      </LearnReader>
    )
    const section = document.querySelector('[data-section-id="hndl"]') as HTMLElement
    fireEvent.click(within(section).getByRole('button'))
    expect(within(section).getByText('written takeaway')).toBeInTheDocument()
    expect(within(section).getByRole('region', { name: 'Check yourself' })).toBeInTheDocument()
    // a blank takeaway is not written text
    expect(document.querySelectorAll('[data-slot="takeaway"]')).toHaveLength(1)
    expect(
      (document.querySelector('[data-section-id="crqc"]') as HTMLElement).querySelector(
        '[data-section-slots]'
      )
    ).toBeNull()
  })

  it('puts the takeaway in front of an injected tick host, even before the tick is drawn', () => {
    // A plain anchored section gets its "Mark section as read" tick in a host that LearnSection
    // injects and fills from a separate root, so the tick itself may not exist yet.
    const slots = { [MODULE_ID]: { hndl: { takeaway: 'written takeaway' } } }
    renderReader(
      <LearnReader moduleId={MODULE_ID} slots={slots}>
        <ReaderSection sectionId="crqc">
          <h2>First heading</h2>
        </ReaderSection>
        <ReaderSection sectionId="hndl">
          <h2>Second heading</h2>
          <p>Body</p>
          <div data-section-read="injected" />
        </ReaderSection>
      </LearnReader>
    )
    const section = document.querySelector('[data-section-id="hndl"]') as HTMLElement
    const slotHost = section.querySelector('[data-section-slots="hndl"]') as HTMLElement
    const tickHost = section.querySelector('[data-section-read="injected"]') as HTMLElement
    expect(slotHost).not.toBeNull()
    expect(slotHost.nextElementSibling).toBe(tickHost)
  })
})

describe('section folding (first open, Open all, hidden=until-found)', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    Element.prototype.scrollIntoView = vi.fn()
    stubLayout()
  })

  afterEach(() => {
    Element.prototype.getBoundingClientRect = realRect
  })

  it('ships enabled: only the first section starts open, with an Open all button', async () => {
    expect(FOLD_VIEW_ENABLED).toBe(true)
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    const toggles = screen
      .getAllByRole('button')
      .filter((b) => b.hasAttribute('aria-expanded') && (b.closest('h2') || b.querySelector('h2')))
    expect(toggles).toHaveLength(3)
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'true')
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'false')
    expect(toggles[2]).toHaveAttribute('aria-expanded', 'false')

    const openAll = screen.getByRole('button', { name: 'Open all' })
    await userEvent.click(openAll)
    for (const t of toggles) expect(t).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(screen.getByRole('button', { name: 'Close all' }))
    expect(toggles[0]).toHaveAttribute('aria-expanded', 'true')
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'false')
    expect(toggles[2]).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens a closed section when clicked or when browser Find fires beforematch', async () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>
    )
    const toggles = screen
      .getAllByRole('button')
      .filter((b) => b.hasAttribute('aria-expanded') && (b.closest('h2') || b.querySelector('h2')))
    await userEvent.click(toggles[2])
    expect(toggles[2]).toHaveAttribute('aria-expanded', 'true')

    const second = document.querySelector('[data-section-id="hndl"]') as HTMLElement
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'false')
    act(() => {
      second.dispatchEvent(new Event('beforematch', { bubbles: true }))
    })
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens the deep-linked section when ?section= is in the URL', () => {
    renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Lesson />
      </LearnReader>,
      `/learn/${MODULE_ID}?section=hndl`
    )
    const toggles = screen
      .getAllByRole('button')
      .filter((b) => b.hasAttribute('aria-expanded') && (b.closest('h2') || b.querySelector('h2')))
    expect(toggles[1]).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('a section id written on the heading line', () => {
  const Marked = () => (
    <>
      <section>
        <div data-section-id="crqc">
          <h2>First heading</h2>
        </div>
        <p>First body text.</p>
      </section>
      <section>
        <div data-section-id="hndl">
          <h2>Second heading</h2>
        </div>
        <p>Second body text.</p>
      </section>
    </>
  )

  it('names the block that folds, never the hidden line, and goes back when the reader closes', () => {
    const { rerender } = renderReader(
      <LearnReader moduleId={MODULE_ID}>
        <Marked />
      </LearnReader>
    )
    for (const id of ['crqc', 'hndl']) {
      const found = document.querySelectorAll(`[data-section-id="${id}"]`)
      expect(found).toHaveLength(1)
      expect(found[0].tagName).toBe('SECTION')
      expect(found[0]).not.toHaveAttribute('hidden')
      expect(found[0]).toHaveTextContent('body text')
    }
    rerender(
      <MemoryRouter>
        <LearnReader moduleId={MODULE_ID} foldView={false}>
          <Marked />
        </LearnReader>
      </MemoryRouter>
    )
    expect(document.querySelector('[data-section-id="hndl"]')?.tagName).toBe('DIV')
  })

  it('keeps every heading and slot of the lesson inside a named section', () => {
    renderReader(
      <LearnReader
        moduleId={MODULE_ID}
        slots={{ [MODULE_ID]: { hndl: { takeaway: 'Said once.' } } }}
      >
        <Marked />
      </LearnReader>
    )
    const headings = [...document.querySelectorAll('h1, h2, h3, h4')]
    const root = document.querySelector(`[${READER_ATTR}]`)!
    expect(
      headings.filter((h) => root.contains(h) && !h.closest('[data-section-id]'))
    ).toHaveLength(0)
    expect(
      document.querySelector('[data-section-id="hndl"] [data-slot="takeaway"]')
    ).toBeInTheDocument()
  })
})

describe('subsections as steps (D2)', () => {
  beforeEach(() => {
    useModuleStore.getState().resetProgress()
    Element.prototype.scrollIntoView = vi.fn()
  })

  const Tall = ({ steps }: { steps: boolean }) => (
    <ReaderSection sectionId="crqc" steps={steps}>
      <ReaderSubsection subsectionId="one">
        <h2>Alpha</h2>
        <p>alpha body</p>
      </ReaderSubsection>
      <ReaderSubsection subsectionId="two">
        <h2>Beta</h2>
        <p>beta body</p>
      </ReaderSubsection>
      <ReaderSubsection subsectionId="three">
        <h2>Gamma</h2>
        <p>gamma body</p>
      </ReaderSubsection>
    </ReaderSection>
  )

  const hiddenIds = () =>
    [...document.querySelectorAll('[data-subsection-id]')]
      .filter((e) => e.getAttribute('hidden') === 'until-found')
      .map((e) => e.getAttribute('data-subsection-id'))

  it('shows every subsection when the section is short', () => {
    renderReader(<Tall steps={false} />)
    expect(screen.queryByTestId('subsection-steps')).not.toBeInTheDocument()
    expect(hiddenIds()).toEqual([])
  })

  it('shows one step at a time, keeps the rest in the page for Find, and keeps one section id', async () => {
    renderReader(<Tall steps />)
    expect(screen.getByTestId('subsection-steps')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    expect(hiddenIds()).toEqual(['two', 'three'])
    // all text is still in the DOM
    expect(screen.getByText('beta body')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-section-id]')).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    expect(hiddenIds()).toEqual(['one', 'three'])
    await userEvent.click(screen.getByRole('button', { name: /Gamma/ }))
    expect(hiddenIds()).toEqual(['one', 'two'])
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('opens the step that Find in page matched', () => {
    renderReader(<Tall steps />)
    const two = document.querySelector('[data-subsection-id="two"]') as HTMLElement
    act(() => {
      two.dispatchEvent(new Event('beforematch'))
    })
    expect(hiddenIds()).toEqual(['one', 'three'])
  })

  it('opens the step a link names (#id)', () => {
    renderReader(<Tall steps />, `/learn/${MODULE_ID}#three`)
    expect(hiddenIds()).toEqual(['one', 'two'])
  })
})
