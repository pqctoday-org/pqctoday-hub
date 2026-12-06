// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ClosedSection, Expander } from '@/components/grammar'

const PRINT_SELECTOR = '[data-print-open][hidden]'

/** The print rule in the base layer that shows a closed printOpen panel on paper. */
function printRule(): string {
  const css = fs.readFileSync('src/styles/index.css', 'utf8')
  const m = css.match(/@media print \{[^]*?\[data-print-open\]\[hidden\]\s*\{([^}]*)\}/)
  return m?.[1] ?? ''
}

describe('printOpen: closed on screen, open on paper', () => {
  it('the print rule shows a hidden printOpen panel as a block', () => {
    expect(printRule()).toMatch(/display:\s*block\s*!important/)
  })

  it('Expander (full row): the closed text is in the page, hidden, and matched by the print rule', () => {
    render(
      <Expander title="Method" printOpen>
        Closed method text
      </Expander>
    )
    const text = screen.getByText('Closed method text')
    expect(text).not.toBeVisible()
    expect(text.closest(PRINT_SELECTOR)).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Method/ }))
    expect(text).toBeVisible()
    expect(text.closest(PRINT_SELECTOR)).toBeNull()
  })

  it('Expander (compact): the closed text is matched by the print rule', () => {
    render(
      <Expander compact title="Why?" printOpen>
        Closed why text
      </Expander>
    )
    expect(screen.getByText('Closed why text').closest(PRINT_SELECTOR)).not.toBeNull()
  })

  it('Expander without printOpen is not matched by the print rule', () => {
    render(<Expander title="Plain">Plain text</Expander>)
    expect(screen.getByText('Plain text').closest(PRINT_SELECTOR)).toEqual(null)
  })

  it('ClosedSection: the content mounts while closed, hidden, and the print rule matches it', () => {
    render(
      <ClosedSection id="sources" title="Sources" printOpen>
        <p>Closed section text</p>
      </ClosedSection>
    )
    const text = screen.getByText('Closed section text')
    expect(text).not.toBeVisible()
    expect(text.closest(PRINT_SELECTOR)).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Sources/ }))
    expect(text).toBeVisible()
  })

  it('ClosedSection without printOpen still mounts its content only on first open', () => {
    render(
      <ClosedSection id="later" title="Later">
        <p>Later text</p>
      </ClosedSection>
    )
    expect(screen.queryByText('Later text')).toBeNull()
  })
})
