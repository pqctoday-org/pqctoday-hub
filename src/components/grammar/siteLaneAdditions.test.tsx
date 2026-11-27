// SPDX-License-Identifier: AGPL-3.0-only
// The optional props the site pages added to the grammar: a controlled accordion, a level-2 header
// for pages shown in a drawer, the role-button class for links, and an empty state that names its thing.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AccordionGroup, CardGrid, PageHeader, roleButtonClass } from './index'

const items = [
  { id: 'a', title: 'First', content: <p>Alpha</p> },
  { id: 'b', title: 'Second', content: <p>Beta</p> },
]

describe('AccordionGroup, controlled', () => {
  it('shows the item named by openId and reports each change', () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <AccordionGroup title="Group" items={items} openId="b" onOpenChange={onOpenChange} />
    )
    expect(screen.getByRole('button', { name: /Second/ })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: /First/ })).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(onOpenChange).toHaveBeenLastCalledWith('a')
    // The owner decides: until openId changes, the open item stays.
    expect(screen.getByRole('button', { name: /Second/ })).toHaveAttribute('aria-expanded', 'true')
    rerender(
      <AccordionGroup title="Group" items={items} openId={null} onOpenChange={onOpenChange} />
    )
    expect(screen.queryAllByRole('button', { expanded: true })).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(onOpenChange).toHaveBeenLastCalledWith('a')
  })

  it('stays closed by default and uncontrolled without openId', () => {
    render(<AccordionGroup title="Group" items={items} />)
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    expect(screen.getByRole('button', { name: /First/ })).toHaveAttribute('aria-expanded', 'true')
  })

  it('names what is missing in its empty state', () => {
    render(<AccordionGroup title="Group" items={[]} status="empty" emptyThing="questions" />)
    expect(screen.getByText('No questions match these filters.')).toBeInTheDocument()
  })
})

describe('CardGrid empty state', () => {
  it('names what is missing', () => {
    render(<CardGrid title="Cards" cards={[]} emptyThing="tools" />)
    expect(screen.getByText('No tools match these filters.')).toBeInTheDocument()
  })
})

describe('PageHeader level', () => {
  it('is an H1 by default and an H2 inside a drawer', () => {
    const { rerender } = render(<PageHeader title="Title" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument()
    rerender(<PageHeader title="Title" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Title' })).toBeInTheDocument()
  })
})

describe('roleButtonClass', () => {
  it('gives a link the look of a role button', () => {
    expect(roleButtonClass('primary')).toContain('bg-primary')
    expect(roleButtonClass()).toContain('border-ink')
    expect(roleButtonClass('quiet', true)).toContain('min-h-[36px]')
  })
})
