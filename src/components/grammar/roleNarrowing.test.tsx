// SPDX-License-Identifier: AGPL-3.0-only
// Role narrowing stays visible and clearable on a phone (owner decision 47): where the lens and its
// Role pill sit in the Filters sheet, the list shape lists the role first among the filters in force.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ListPage, PageHeader, RecordList, withRoleNarrowing, type RoleNarrowing } from './index'

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: mockUseIsMobileShell }))
afterEach(() => mockUseIsMobileShell.mockReturnValue(false))

function List({
  narrowing,
  filters = [],
  onClearAll = () => {},
}: {
  narrowing: RoleNarrowing | null
  filters?: { id: string; label: string; onClear: () => void }[]
  onClearAll?: () => void
}) {
  return (
    <MemoryRouter>
      <ListPage
        header={<PageHeader title="Library" />}
        activeFilters={{ filters, onClearAll }}
        roleNarrowing={narrowing}
        main={
          <RecordList
            title="Documents"
            rows={[{ id: 'a' }]}
            toRow={(r) => ({ tag: r.id, title: r.id })}
            onOpen={() => {}}
          />
        }
      />
    </MemoryRouter>
  )
}

describe('withRoleNarrowing', () => {
  it('puts "Role: <role>" first, and Clear filters clears the page filters and then the role', () => {
    const calls: string[] = []
    const out = withRoleNarrowing(
      {
        filters: [{ id: 'q', label: 'Search: kem', onClear: () => calls.push('q') }],
        onClearAll: () => calls.push('page'),
      },
      { role: 'Curious Explorer', onClear: () => calls.push('role') }
    )!
    expect(out.filters.map((f) => f.label)).toEqual(['Role: Curious Explorer', 'Search: kem'])
    out.filters[0].onClear()
    expect(calls).toEqual(['role'])
    out.onClearAll()
    expect(calls).toEqual(['role', 'page', 'role'])
  })

  it("uses the page's one-change clear when it gives one, and leaves the filters alone without a role", () => {
    const both = vi.fn()
    const out = withRoleNarrowing(
      { filters: [], onClearAll: () => {} },
      { role: 'Executive', onClear: () => {}, onClearAll: both }
    )!
    out.onClearAll()
    expect(both).toHaveBeenCalledOnce()
    const active = { filters: [], onClearAll: () => {} }
    expect(withRoleNarrowing(active, null)).toBe(active)
  })
})

describe('ListPage role narrowing', () => {
  it('lists the role among the filters in force on a phone; a tap clears it', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    const onClear = vi.fn()
    render(<List narrowing={{ role: 'Curious Explorer', onClear }} />)
    const inForce = screen.getByRole('group', { name: 'Active filters' })
    const pill = within(inForce).getByRole('button', { name: 'Role: Curious Explorer' })
    expect(pill).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pill)
    expect(onClear).toHaveBeenCalledOnce()
    fireEvent.click(within(inForce).getByRole('button', { name: 'Clear filters' }))
    expect(onClear).toHaveBeenCalledTimes(2)
  })

  it('leaves the role to the lens on a wide screen', () => {
    render(<List narrowing={{ role: 'Curious Explorer', onClear: () => {} }} />)
    expect(screen.queryByRole('group', { name: 'Active filters' })).not.toBeInTheDocument()
  })

  it('shows nothing extra on a phone when no role narrows the list', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    render(
      <List narrowing={null} filters={[{ id: 'q', label: 'Search: kem', onClear: () => {} }]} />
    )
    const inForce = screen.getByRole('group', { name: 'Active filters' })
    expect(within(inForce).queryByRole('button', { name: /^Role: / })).not.toBeInTheDocument()
    expect(within(inForce).getByRole('button', { name: 'Search: kem' })).toBeInTheDocument()
  })
})
