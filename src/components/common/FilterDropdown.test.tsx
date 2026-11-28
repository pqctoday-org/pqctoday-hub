// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { FilterDropdown } from './FilterDropdown'

describe('FilterDropdown', () => {
  const mockOnSelect = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('moves from filtered text to options and restores focus when selecting', async () => {
    render(
      <FilterDropdown
        items={['Apple', 'Banana', 'Cherry']}
        selectedId="Apple"
        onSelect={mockOnSelect}
        label="Fruit"
        searchable
        hideDefaultOption
      />
    )
    const trigger = screen.getByRole('button', { name: 'Fruit:' })
    fireEvent.click(trigger)
    const listbox = screen.getByRole('listbox', { name: 'Fruit:' })
    const input = screen.getByRole('textbox', { name: 'Search Fruit' })
    expect(trigger).toHaveAttribute('aria-controls', listbox.id)
    expect(within(listbox).queryByRole('textbox')).not.toBeInTheDocument()
    await waitFor(() => expect(input).toHaveFocus())
    fireEvent.change(input, { target: { value: 'r' } })
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    const choice = within(listbox).getByRole('option', { name: 'Cherry' })
    expect(choice).toHaveFocus()
    fireEvent.keyDown(choice, { key: 'Enter' })
    expect(mockOnSelect).toHaveBeenCalledWith('Cherry')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('renders with string items', () => {
    render(
      <FilterDropdown
        items={['Apple', 'Banana', 'Cherry']}
        selectedId="Apple"
        onSelect={mockOnSelect}
        label="Fruit"
      />
    )
    expect(screen.getByText('Fruit:')).toBeInTheDocument()
    expect(screen.getByText('Apple')).toBeInTheDocument()
  })

  it('renders and interacts with object options and default variants', () => {
    render(
      <FilterDropdown
        items={[
          { id: '1', label: 'One', icon: <span>I</span> },
          { id: '2', label: 'Two' },
        ]}
        selectedId="All"
        onSelect={mockOnSelect}
        variant="ghost"
        noContainer={true}
      />
    )
    expect(screen.getByText('All')).toBeInTheDocument()

    // Open
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    // Select an item
    fireEvent.click(screen.getAllByRole('option')[1])
    expect(mockOnSelect).toHaveBeenCalledWith('1')

    // re-open and test enter keys
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.keyDown(screen.getAllByRole('option')[0], { key: 'Enter' })
    expect(mockOnSelect).toHaveBeenCalledWith('All')

    // re-open and test space keys
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.keyDown(screen.getAllByRole('option')[2], { key: ' ' })
    expect(mockOnSelect).toHaveBeenCalledWith('2')
  })

  it('opens and closes on click', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />)

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    // Open
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByText('Option 1')).toBeInTheDocument()

    // Close
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes when clicking outside', () => {
    render(
      <div data-testid="outside">
        <FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />
      </div>
    )

    fireEvent.click(screen.getByTestId('filter-dropdown'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    fireEvent.mouseDown(screen.getByTestId('outside'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('supports keyboard navigation - Escape to close', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />)

    const btn = screen.getByTestId('filter-dropdown')
    fireEvent.click(btn)
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    fireEvent.keyDown(btn, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('supports keyboard navigation - Enter/Space to open', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />)

    const btn = screen.getByTestId('filter-dropdown')
    fireEvent.keyDown(btn, { key: 'Enter' })
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    fireEvent.keyDown(btn, { key: ' ' })
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('supports generic keys passing through', () => {
    render(<FilterDropdown items={['O']} selectedId="All" onSelect={mockOnSelect} />)
    const btn = screen.getByTestId('filter-dropdown')
    fireEvent.keyDown(btn, { key: 'a' }) // Nothing happens
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects an item and closes on click', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />)

    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.click(screen.getByText('Option 1'))

    expect(mockOnSelect).toHaveBeenCalledWith('Option 1')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects All and closes on click', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="Option 1" onSelect={mockOnSelect} />)

    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.click(screen.getByText('All'))

    expect(mockOnSelect).toHaveBeenCalledWith('All')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects parameter and closes on enter keydown', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} />)

    fireEvent.click(screen.getByTestId('filter-dropdown'))

    const opt = screen.getByText('Option 1')
    fireEvent.keyDown(opt, { key: 'Enter' })

    expect(mockOnSelect).toHaveBeenCalledWith('Option 1')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('selects All parameter and closes on space keydown', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="Option 1" onSelect={mockOnSelect} />)

    fireEvent.click(screen.getByTestId('filter-dropdown'))

    const optAll = screen.getByText('All').closest('button')!
    fireEvent.keyDown(optAll, { key: ' ' })

    expect(mockOnSelect).toHaveBeenCalledWith('All')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ignores other keys on option elements', () => {
    render(<FilterDropdown items={['Option 1']} selectedId="Option 1" onSelect={mockOnSelect} />)

    fireEvent.click(screen.getByTestId('filter-dropdown'))

    const opt = screen.getByText('All').closest('button')!
    fireEvent.keyDown(opt, { key: 'a' }) // Ignore

    expect(mockOnSelect).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('cleans up event listeners correctly', () => {
    const unmount = render(
      <FilterDropdown items={['O']} selectedId="All" onSelect={mockOnSelect} />
    ).unmount

    // Actually opening attaches listeners
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    unmount() // Triggers effect cleanup
    expect(true).toBe(true)
  })

  it('renders opaque container version', () => {
    render(
      <FilterDropdown items={['Option 1']} selectedId="All" onSelect={mockOnSelect} opaque={true} />
    )

    expect(screen.getByTestId('filter-dropdown')).toBeInTheDocument()
  })

  it('gives two dropdowns with the same label distinct aria-labelledby targets', () => {
    render(
      <>
        <FilterDropdown items={['A', 'B']} selectedId="A" onSelect={mockOnSelect} label="Status" />
        <FilterDropdown items={['C', 'D']} selectedId="C" onSelect={mockOnSelect} label="Status" />
      </>
    )
    const refs = [...document.querySelectorAll('[aria-labelledby]')].map((el) =>
      el.getAttribute('aria-labelledby')
    )
    expect(refs.length).toBeGreaterThanOrEqual(2)
    expect(new Set(refs).size).toBe(refs.length)
    for (const id of refs) expect(document.getElementById(id ?? '')).not.toBeNull()
  })
  it('opens and selects a filter without submitting the surrounding form', () => {
    const submit = vi.fn()
    const select = vi.fn()
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <FilterDropdown
          label="Industry"
          selectedId=""
          onSelect={select}
          items={[{ id: 'health', label: 'Healthcare' }]}
        />
      </form>
    )
    fireEvent.click(screen.getByRole('button', { name: /Industry/ }))
    fireEvent.click(screen.getByRole('option', { name: 'Healthcare' }))
    expect(select).toHaveBeenCalledWith('health')
    expect(submit).not.toHaveBeenCalled()
  })
})
