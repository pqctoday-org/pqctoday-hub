// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The two levels of the reader and the three ways a tall section shows its parts as steps (decision D2):
 * explicit subsections, a flat body split at its headings, and `auto`, which decides when the section draws.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ReaderSection, ReaderSubsection } from './ReaderSection'
import { LearnSection } from './LearnSection'

const renderIn = (ui: React.ReactNode, url = '/learn/quantum-threats') =>
  render(<MemoryRouter initialEntries={[url]}>{ui}</MemoryRouter>)

const hiddenText = () =>
  [...document.querySelectorAll('[hidden="until-found"]')].map((e) => e.textContent?.trim())

describe('ReaderSection', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('is a tracked section with a panel, and keeps its id', () => {
    renderIn(
      <ReaderSection sectionId="crqc">
        <h2>Heading</h2>
      </ReaderSection>
    )
    const section = document.querySelector('[data-section-id="crqc"]') as HTMLElement
    expect(section.tagName).toBe('SECTION')
    expect(section.className).toContain('glass-panel')
    expect(section).toHaveAttribute('data-reader-section')
  })

  it('bare: no panel of its own, for a section made of cards that already have theirs', () => {
    renderIn(
      <ReaderSection sectionId="crqc" bare>
        <div className="glass-panel">card</div>
      </ReaderSection>
    )
    const section = document.querySelector('[data-section-id="crqc"]') as HTMLElement
    expect(section.className).not.toContain('glass-panel')
  })

  it('marks the prerequisites and the end-of-module card', () => {
    renderIn(
      <>
        <ReaderSection sectionId="before" kind="prerequisites">
          <h2>Before</h2>
        </ReaderSection>
        <ReaderSection sectionId="end-of-module" kind="end">
          <h3>End</h3>
        </ReaderSection>
      </>
    )
    expect(document.querySelector('[data-section-id="before"]')).toHaveAttribute(
      'data-reader-kind',
      'prerequisites'
    )
    expect(document.querySelector('[data-section-id="end-of-module"]')).toHaveAttribute(
      'data-reader-kind',
      'end'
    )
  })

  it('names a step by `title` where the subsection has no heading', () => {
    renderIn(
      <ReaderSection sectionId="crqc" steps>
        <ReaderSubsection subsectionId="a">
          <h2>With a heading</h2>
        </ReaderSubsection>
        <ReaderSubsection subsectionId="b" title="Bottom line">
          <p>no heading here</p>
        </ReaderSubsection>
      </ReaderSection>
    )
    const strip = screen.getByRole('list', { name: 'Subsections' })
    expect(within(strip).getByRole('button', { name: /With a heading/ })).toBeInTheDocument()
    expect(within(strip).getByRole('button', { name: /Bottom line/ })).toBeInTheDocument()
  })
})

describe('steps cut at the headings of a flat body', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  const Flat = () => (
    <ReaderSection sectionId="flat" steps="headings">
      <h2>Section title</h2>
      <div>
        <p>lead text</p>
        <h3>One</h3>
        <p>text of one</p>
        <h3>Two</h3>
        <p>text of two</p>
        <h3>Three</h3>
        <p>text of three</p>
      </div>
    </ReaderSection>
  )

  it('gives a step to the lead text and to each heading, and shows the first', () => {
    renderIn(<Flat />)
    const strip = screen.getByRole('list', { name: 'Subsections' })
    expect(within(strip).getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument()
    expect(within(strip).getByRole('button', { name: /Section title/ })).toBeInTheDocument()
    // everything stays in the page; only the steps not shown are hidden until found
    expect(screen.getByText('text of two')).toBeInTheDocument()
    expect(hiddenText()).toEqual([
      'One',
      'text of one',
      'Two',
      'text of two',
      'Three',
      'text of three',
    ])
  })

  it('shows the step that is picked and hides the one before it', async () => {
    renderIn(<Flat />)
    await userEvent.click(
      within(screen.getByRole('list', { name: 'Subsections' })).getByRole('button', { name: 'One' })
    )
    expect(hiddenText()).toEqual(['lead text', 'Two', 'text of two', 'Three', 'text of three'])
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(hiddenText()).toEqual(['lead text', 'One', 'text of one', 'Three', 'text of three'])
    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled()
  })

  it('opens the step that Find in page matched', () => {
    renderIn(<Flat />)
    const text = screen.getByText('text of three')
    act(() => {
      text.dispatchEvent(new Event('beforematch'))
    })
    expect(hiddenText()).toEqual(['lead text', 'One', 'text of one', 'Two', 'text of two'])
  })

  it('does not split a body with fewer than two headings', () => {
    renderIn(
      <ReaderSection sectionId="flat" steps="headings">
        <div>
          <p>lead</p>
          <h3>Only one</h3>
          <p>text</p>
        </div>
      </ReaderSection>
    )
    expect(screen.queryByTestId('subsection-steps')).not.toBeInTheDocument()
    expect(hiddenText()).toEqual([])
  })
})

describe("steps 'auto': decided when the section first draws", () => {
  const realRect = HTMLElement.prototype.getBoundingClientRect
  afterEach(() => {
    HTMLElement.prototype.getBoundingClientRect = realRect
  })
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  const body = (
    <div>
      <h3>One</h3>
      <p>text of one</p>
      <h3>Two</h3>
      <p>text of two</p>
    </div>
  )

  it('a short body stays whole', () => {
    renderIn(
      <ReaderSection sectionId="s" steps="auto">
        {body}
      </ReaderSection>
    )
    expect(screen.queryByTestId('subsection-steps')).not.toBeInTheDocument()
    expect(hiddenText()).toEqual([])
  })

  it('a body over the budget is shown as steps', () => {
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      const tall = this.hasAttribute('data-steps-host')
      return {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: 0,
        height: tall ? 3000 : 100,
      } as DOMRect
    }
    renderIn(
      <ReaderSection sectionId="s" steps="auto">
        {body}
      </ReaderSection>
    )
    expect(screen.getByTestId('subsection-steps')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument()
  })

  it('LearnSection draws its parts as steps by itself when its body is over the budget', () => {
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      const tall = this.hasAttribute('data-steps-host')
      return {
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: 0,
        height: tall ? 3000 : 100,
      } as DOMRect
    }
    renderIn(
      <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null}>
        {body}
      </LearnSection>,
      '/learn/emv-payment-pqc'
    )
    expect(screen.getByTestId('subsection-steps')).toBeInTheDocument()
    // and a lesson can ask for it never
  })

  it('steps={false} never splits', () => {
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      return { top: 0, bottom: 0, left: 0, right: 0, width: 0, x: 0, y: 0, height: 3000 } as DOMRect
    }
    renderIn(
      <LearnSection sectionId="interbank-rails" title="Interbank Rails" icon={null} steps={false}>
        {body}
      </LearnSection>,
      '/learn/emv-payment-pqc'
    )
    expect(screen.queryByTestId('subsection-steps')).not.toBeInTheDocument()
  })
})
