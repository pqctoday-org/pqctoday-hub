// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { ToolSessionProvider, ToolSessionStore } from './toolSession'
import { StepSections } from './StepSections'

const sections = [
  {
    id: 'a',
    title: 'Step 1 — First',
    description: 'About the first',
    render: () => <p>First demo</p>,
  },
  { id: 'b', title: 'Step 2 — Second', render: () => <p>Second demo</p> },
  { id: 'c', title: 'Step 3 — Third', render: () => <p>Third demo</p> },
]

function Search() {
  return <p data-testid="search">{useLocation().search}</p>
}
function Framed({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new ToolSessionStore())
  return <ToolSessionProvider value={store}>{children}</ToolSessionProvider>
}
const renderAt = (url: string, props: Partial<React.ComponentProps<typeof StepSections>> = {}) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Framed>
        <StepSections label="Steps" sections={sections} {...props} />
        <Search />
      </Framed>
    </MemoryRouter>
  )

describe('StepSections', () => {
  it('shows one stage at a time, the default stage first', () => {
    renderAt('/playground/x', { defaultId: 'b' })
    expect(screen.getByText('Second demo')).toBeInTheDocument()
    expect(screen.queryByText('First demo')).toBeNull()
    expect(screen.getByRole('region', { name: 'Step 2 — Second' })).toBeInTheDocument()
  })

  it('restores the stage from ?step= and puts a chosen stage in the address', () => {
    renderAt('/playground/x?step=3', { defaultId: 'b' })
    expect(screen.getByText('Third demo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Step 1 — First' }))
    expect(screen.getByText('First demo')).toBeInTheDocument()
    expect(screen.getByTestId('search')).toHaveTextContent('?step=1')
    expect(screen.getByText('About the first')).toBeInTheDocument()
  })

  it('the stage it opens on has no parameter', () => {
    renderAt('/playground/x?step=1', { defaultId: 'b' })
    fireEvent.click(screen.getByRole('button', { name: 'Step 2 — Second' }))
    expect(screen.getByTestId('search').textContent).toBe('')
  })

  it('marks the current stage', () => {
    renderAt('/playground/x?step=2')
    expect(screen.getByRole('button', { name: 'Step 2 — Second' }).closest('li')).toHaveAttribute(
      'aria-current',
      'step'
    )
  })
})
