// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { ChoiceChips } from './ChoiceChips'
import { PickerField, pickerKind } from './tool/fields'

const options = ['a', 'b', 'c', 'd', 'e', 'f'].map((v) => ({ value: v, label: `Option ${v}` }))

describe('ChoiceChips', () => {
  it('is a named radiogroup of radios, one checked', () => {
    render(<ChoiceChips label="Pick one" options={options} value="c" onChange={() => {}} />)
    const group = screen.getByRole('radiogroup', { name: 'Pick one' })
    expect(group).toHaveClass('flex-wrap')
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(6)
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual([
      'false',
      'false',
      'true',
      'false',
      'false',
      'false',
    ])
    expect(radios[0]).not.toHaveAttribute('aria-pressed')
  })

  it('has one tab stop: the checked chip, else the first', () => {
    const { rerender } = render(
      <ChoiceChips label="Pick" options={options} value="c" onChange={() => {}} />
    )
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
      '-1',
      '-1',
      '-1',
    ])
    rerender(<ChoiceChips label="Pick" options={options} value="" onChange={() => {}} />)
    expect(screen.getAllByRole('radio')[0]).toHaveAttribute('tabindex', '0')
  })

  it('chooses on click', () => {
    const onChange = vi.fn()
    render(<ChoiceChips label="Pick" options={options} value="a" onChange={onChange} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Option d' }))
    expect(onChange).toHaveBeenCalledWith('d')
  })

  it('moves and chooses with the arrow keys, Home and End, wrapping at the ends', () => {
    const onChange = vi.fn()
    render(<ChoiceChips label="Pick" options={options} value="a" onChange={onChange} />)
    const first = screen.getByRole('radio', { name: 'Option a' })
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('b')
    fireEvent.keyDown(first, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith('f')
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(onChange).toHaveBeenLastCalledWith('b')
    fireEvent.keyDown(first, { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith('f')
    fireEvent.keyDown(first, { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith('a')
    const count = onChange.mock.calls.length
    fireEvent.keyDown(first, { key: 'x' })
    expect(onChange).toHaveBeenCalledTimes(count)
  })

  it('moves focus to the chip it chose', () => {
    const Controlled = () => {
      const [v, setV] = useState('a')
      return <ChoiceChips label="Pick" options={options} value={v} onChange={setV} />
    }
    render(<Controlled />)
    const first = screen.getByRole('radio', { name: 'Option a' })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(screen.getByRole('radio', { name: 'Option b' })).toHaveFocus()
    expect(screen.getByRole('radio', { name: 'Option b' })).toHaveAttribute('aria-checked', 'true')
  })

  it('is 44 px high on phones', () => {
    render(<ChoiceChips label="Pick" options={options} value="a" onChange={() => {}} />)
    expect(screen.getAllByRole('radio')[0].className).toContain('max-md:min-h-[44px]')
  })

  it('carries a hover note and the page-given test ids', () => {
    render(
      <ChoiceChips
        label="Pick"
        testId="grp"
        options={[{ value: 'a', label: 'A', title: 'About A', testId: 'chip-a' }]}
        value="a"
        onChange={() => {}}
      />
    )
    expect(screen.getByTestId('grp')).toBeInTheDocument()
    expect(screen.getByTestId('chip-a')).toHaveAttribute('title', 'About A')
  })
})

describe('the picker rule', () => {
  it('gives five or fewer a segmented control', () => {
    expect(pickerKind(2)).toBe('segmented')
    expect(pickerKind(5, { visibleOptions: true })).toBe('segmented')
  })

  it('gives a single choice over five a select, or choice chips when the options stay visible', () => {
    expect(pickerKind(6)).toBe('select')
    expect(pickerKind(12, { multi: false })).toBe('select')
    expect(pickerKind(6, { visibleOptions: true })).toBe('choice-chips')
  })

  it('gives several choices check chips', () => {
    expect(pickerKind(9, { multi: true, visibleOptions: true })).toBe('check-chips')
  })

  it('PickerField with visibleOptions shows a radiogroup named by its label, not a select', () => {
    const onChange = vi.fn()
    render(
      <PickerField
        id="p"
        label="Answer"
        options={options}
        value="b"
        onChange={onChange}
        visibleOptions
      />
    )
    expect(screen.getByRole('radiogroup', { name: 'Answer' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(6)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Option e' }))
    expect(onChange).toHaveBeenCalledWith('e')
  })
})
