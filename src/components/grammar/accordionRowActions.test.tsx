// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AccordionGroup } from './blocks'
import { Button } from '@/components/ui/button'

describe('AccordionGroup row actions, locked rows and row attributes', () => {
  it('draws actions beside the row button, never inside it, and they do not open the row', () => {
    const onMark = vi.fn()
    render(
      <AccordionGroup
        title="Phases"
        items={[
          {
            id: 'a',
            title: 'Phase A',
            content: <p>Phase A body</p>,
            actions: (
              <Button type="button" onClick={onMark}>
                Mark Phase A complete
              </Button>
            ),
          },
        ]}
      />
    )
    const row = screen.getByRole('button', { name: 'Phase A' })
    const mark = screen.getByRole('button', { name: 'Mark Phase A complete' })
    expect(row).not.toContainElement(mark)
    const heading = row.closest('h1, h2, h3, h4, h5, h6')
    expect(heading).not.toBeNull()
    expect(heading).not.toContainElement(mark)
    fireEvent.click(mark)
    expect(onMark).toHaveBeenCalledTimes(1)
    expect(row).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(row)
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Phase A body')).toBeVisible()
  })

  it('keeps a locked row closed and its content out of the page, even when it is the open id', () => {
    const onOpenChange = vi.fn()
    render(
      <AccordionGroup
        title="Phases"
        openId="b"
        onOpenChange={onOpenChange}
        items={[{ id: 'b', title: 'Phase B', content: <p>Phase B body</p>, disabled: true }]}
      />
    )
    const row = screen.getByRole('button', { name: 'Phase B' })
    expect(row).toBeDisabled()
    expect(row).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('Phase B body')).toBeNull()
    fireEvent.click(row)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('puts rowAttrs on the row button, so a guided cue that clicks it opens the row', () => {
    render(
      <AccordionGroup
        title="Dimensions"
        items={[
          {
            id: 'c',
            title: 'Dimension C',
            content: <p>Dimension C body</p>,
            rowAttrs: { 'data-workshop-target': 'dim-c' },
            dataAttrs: { 'data-item': 'c' },
          },
        ]}
      />
    )
    const target = document.querySelector<HTMLElement>('[data-workshop-target="dim-c"]')!
    expect(target.tagName).toBe('BUTTON')
    expect(target).toHaveAttribute('aria-expanded', 'false')
    // dataAttrs stay on the item wrapper.
    expect(document.querySelector('[data-item="c"]')?.tagName).toBe('DIV')
    fireEvent.click(target)
    expect(target).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Dimension C body')).toBeVisible()
  })
})
