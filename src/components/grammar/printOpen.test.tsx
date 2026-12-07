// SPDX-License-Identifier: AGPL-3.0-only
import fs from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ClosedSection, Expander } from '@/components/grammar'

const PRINT_SELECTOR = '[data-print-open][hidden]'

/**
 * The print rules for a closed printOpen panel. They must sit in the base layer (where the page's
 * important `[hidden]` rule is) inside a print query, so the text is cut at those two blocks.
 */
function printRules(): string {
  const css = fs.readFileSync('src/styles/index.css', 'utf8')
  const layer = css.indexOf('@layer base {')
  const media = css.indexOf('@media print {', layer)
  const nextLayer = css.indexOf('\n@layer ', layer + 1)
  expect(layer).toBeGreaterThanOrEqual(0)
  expect(media).toBeGreaterThan(layer)
  expect(nextLayer === -1 || media < nextLayer).toBe(true)
  // The print block runs to the next rule at its own indent ("  }" closes it).
  return css.slice(media, css.indexOf('\n  }\n', media))
}

describe('printOpen: closed on screen, open on paper', () => {
  it('the print rules show a hidden printOpen panel (a block, or a flex column for ClosedSection)', () => {
    const rules = printRules()
    expect(rules).toMatch(/\[data-print-open\]\[hidden\]\s*\{\s*display:\s*block\s*!important/)
    expect(rules).toMatch(
      /\[data-print-open='flex'\]\[hidden\]\s*\{\s*display:\s*flex\s*!important/
    )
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
    expect(text.closest(PRINT_SELECTOR)).toHaveAttribute('data-print-open', 'flex')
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
    fireEvent.click(screen.getByRole('button', { name: /Later/ }))
    expect(screen.getByText('Later text')).toBeVisible()
  })
})
