// SPDX-License-Identifier: AGPL-3.0-only
// Round 5, site pages: the optional additions the site pages compose (path chips, contents card,
// section note, short first page of a record list, card icon and its pill action).
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { CardGrid, ChoiceChips, ContentsNav, PageSection, ProseBlock, RecordList } from './index'

const wrap = (ui: React.ReactElement) => <MemoryRouter>{ui}</MemoryRouter>

describe('ChoiceChips as a path', () => {
  it('draws an arrow between the chips and the phase after each label, as one single choice', async () => {
    const onChange = vi.fn()
    render(
      <ChoiceChips
        arrows
        label="Path"
        value="b"
        onChange={onChange}
        options={[
          { value: 'a', label: 'Map', suffix: 'P2' },
          { value: 'b', label: 'Defend', suffix: 'P3' },
          { value: 'c', label: 'Plan' },
        ]}
      />
    )
    const group = screen.getByRole('radiogroup', { name: 'Path' })
    expect(within(group).getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByRole('radio', { name: 'Defend P3' })).toBeChecked()
    expect(screen.getAllByText('→')).toHaveLength(2)
    await userEvent.click(screen.getByRole('radio', { name: 'Map P2' }))
    expect(onChange).toHaveBeenCalledWith('a')
  })
})

describe('PageSection note', () => {
  it('writes the note at the right of the heading line and keeps one H2', () => {
    render(
      <PageSection title="Your background" aside="modules tagged for this role">
        <p>Body</p>
      </PageSection>
    )
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1)
    expect(screen.getByText('modules tagged for this role')).toBeInTheDocument()
  })
})

describe('RecordList first page', () => {
  it('opens with initialSize rows and then adds a page', async () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({ id: `r${i}` }))
    render(
      <RecordList
        title="Rows"
        rows={rows}
        initialSize={12}
        toRow={(r) => ({ tag: r.id, title: r.id })}
        onOpen={() => undefined}
      />
    )
    expect(screen.getAllByRole('button', { name: /^Open r/ })).toHaveLength(12)
    await userEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(screen.getAllByRole('button', { name: /^Open r/ })).toHaveLength(30)
  })
})

describe('CardGrid card', () => {
  it('shows a decorative icon before the title and a pill action with a "›" that is not in its name', () => {
    render(
      wrap(
        <CardGrid
          title="Topics"
          cards={[
            {
              id: 'a',
              title: 'Learn',
              icon: <svg data-testid="icon" />,
              action: { label: 'Open', ariaLabel: 'Open Learn', href: '/learn' },
            },
          ]}
        />
      )
    )
    expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull()
    const link = screen.getByRole('link', { name: 'Open Learn' })
    expect(link).toHaveTextContent('›')
    expect(link.className).toContain('rounded-[6px]')
  })
})

describe('Contents card', () => {
  it('lists the sections under their groups and marks the one the address names', () => {
    render(
      <MemoryRouter initialEntries={['/p#two']}>
        <ProseBlock
          title="Prose"
          sections={[
            { id: 'one', heading: 'One', group: 'First', body: <p>1</p> },
            { id: 'two', heading: 'Two', group: 'Second', body: <p>2</p> },
          ]}
        />
      </MemoryRouter>
    )
    const rail = screen.getByRole('navigation', { name: 'Contents' })
    expect(within(rail).getAllByText('First').length).toBeGreaterThan(0)
    const current = rail.querySelectorAll('a[aria-current="location"]')
    expect(current).toHaveLength(2) // the desktop card and the phone card
    expect(current[0]).toHaveTextContent('Two')
  })

  it('names its landmark when a page holds two', () => {
    render(<ContentsNav label="Months" items={[{ id: 'm', heading: 'Nov 2026' }]} active="m" />)
    expect(screen.getByRole('navigation', { name: 'Months' })).toBeInTheDocument()
  })
})
