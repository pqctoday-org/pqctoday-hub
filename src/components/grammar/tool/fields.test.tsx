// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { NO_CHOICE_LABEL, PairedSlider, PickerField, SwitchField } from './fields'
import { RecordExportBar, SeededFromLine, DOWNLOAD_FORMAT_LABELS } from './components'
import { StatTiles } from '../blocks'

describe('PairedSlider', () => {
  it('keeps an unentered value distinct from an explicitly entered zero', () => {
    const change = vi.fn()
    const clear = vi.fn()
    const { rerender } = render(
      <PairedSlider
        id="empty"
        label="Exposure"
        min={0}
        max={100}
        value={null}
        onChange={change}
        onClear={clear}
      />
    )
    const exact = screen.getByRole('spinbutton', { name: 'Exposure' })
    expect(exact).toHaveValue(null)
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'Not set')
    fireEvent.change(exact, { target: { value: '0' } })
    expect(change).toHaveBeenCalledWith(0)
    rerender(
      <PairedSlider
        id="empty"
        label="Exposure"
        min={0}
        max={100}
        value={0}
        onChange={change}
        onClear={clear}
      />
    )
    expect(exact).toHaveValue(0)
    fireEvent.change(exact, { target: { value: '' } })
    expect(clear).toHaveBeenCalledOnce()
  })

  const setup = (value = 10) => {
    const onChange = vi.fn()
    render(
      <PairedSlider
        id="x"
        label="Planning horizon"
        min={1}
        max={10}
        value={value}
        onChange={onChange}
        suffix="yr"
      />
    )
    return onChange
  }

  it('gives the slider and the number field the same accessible name', () => {
    setup()
    const named = screen.getAllByLabelText('Planning horizon')
    expect(named).toHaveLength(2)
    expect(named.map((e) => (e as HTMLInputElement).type).sort()).toEqual(['number', 'range'])
  })

  it('does not repeat the value in the label, and keeps the unit in the field', () => {
    setup(7)
    expect(screen.getByText('Planning horizon').textContent).toBe('Planning horizon')
    expect(screen.getByText('yr')).toBeInTheDocument()
  })

  it('moves one value from either control', () => {
    const onChange = setup(5)
    const [range, number] = ['range', 'number'].map((t) =>
      screen.getAllByLabelText('Planning horizon').find((e) => (e as HTMLInputElement).type === t)!
    )
    fireEvent.change(range, { target: { value: '8' } })
    expect(onChange).toHaveBeenLastCalledWith(8)
    fireEvent.change(number, { target: { value: '3' } })
    expect(onChange).toHaveBeenLastCalledWith(3)
  })

  it('clamps a typed value that is out of range when the field is left', () => {
    const onChange = setup(5)
    const number = screen
      .getAllByLabelText('Planning horizon')
      .find((e) => (e as HTMLInputElement).type === 'number') as HTMLInputElement
    fireEvent.focus(number)
    fireEvent.change(number, { target: { value: '99' } })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.blur(number)
    expect(onChange).toHaveBeenLastCalledWith(10)
  })
})

describe('PickerField', () => {
  const opts = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `Option ${i}` }))

  it('is a segmented control for five options or fewer', () => {
    const onChange = vi.fn()
    render(<PickerField id="p" label="Org size" options={opts(3)} value="v1" onChange={onChange} />)
    const group = screen.getByRole('radiogroup', { name: 'Org size' })
    const radios = within(group).getAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(radios[1]).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(radios[2])
    expect(onChange).toHaveBeenCalledWith('v2')
    fireEvent.keyDown(radios[1], { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('v2')
  })

  it('is a select for six options or more, named by its label, never "Select ..."', () => {
    render(
      <PickerField id="p" label="Jurisdiction" options={opts(6)} value="" onChange={() => {}} />
    )
    expect(screen.queryByRole('radiogroup')).toBeNull()
    const trigger = screen.getByRole('button', { name: /Jurisdiction/ })
    expect(trigger).toHaveTextContent(NO_CHOICE_LABEL)
    expect(trigger.textContent).not.toMatch(/^Select/)
  })

  it('keeps a real/model marker on each option of a select, and on the chosen one beside it', () => {
    const onChange = vi.fn()
    const options = [
      ...opts(5).map((o) => ({ ...o, marker: <span data-testid="marker">Protocol model</span> })),
      {
        value: 'real',
        label: 'Real option',
        marker: <span data-testid="marker">Real cryptography</span>,
      },
    ]
    render(
      <PickerField id="p" label="Key exchange" options={options} value="real" onChange={onChange} />
    )
    // The chosen option's marker stays beside the select.
    expect(screen.getAllByTestId('marker')).toHaveLength(1)
    expect(screen.getByTestId('marker')).toHaveTextContent('Real cryptography')
    fireEvent.click(screen.getByRole('button', { name: /Key exchange/ }))
    // Open, every option row carries its own marker (six options and the chosen one's).
    expect(screen.getAllByTestId('marker').length).toBeGreaterThanOrEqual(6)
    fireEvent.click(screen.getByText('Option 2'))
    expect(onChange).toHaveBeenCalledWith('v2')
  })

  it('is a row of check chips when several can be chosen', () => {
    const onChange = vi.fn()
    render(
      <PickerField
        multi
        id="m"
        label="Frameworks"
        options={opts(3)}
        value={['v0']}
        onChange={onChange}
      />
    )
    const group = screen.getByRole('group', { name: 'Frameworks' })
    const pills = within(group).getAllByRole('button')
    expect(pills[0]).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pills[1])
    expect(onChange).toHaveBeenCalledWith(['v0', 'v1'])
    fireEvent.click(pills[0])
    expect(onChange).toHaveBeenLastCalledWith([])
  })
})

describe('SwitchField', () => {
  it('is a switch named by its label', () => {
    const onChange = vi.fn()
    render(<SwitchField id="s" label="Long retention" checked={false} onChange={onChange} />)
    fireEvent.click(screen.getByRole('switch', { name: 'Long retention' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('RecordExportBar additions', () => {
  it('offers Download with named formats, closes on Esc, and says what was saved', () => {
    const onSelect = vi.fn()
    render(
      <RecordExportBar
        onSave={() => {}}
        saved={{ store: 'Command Center', at: new Date(2026, 10, 26, 13, 24), onOpen: () => {} }}
        editedSinceSave
        downloads={[{ id: 'md', label: DOWNLOAD_FORMAT_LABELS.markdown, onSelect }]}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'Saved to Command Center · 13:24 · edited since'
    )
    const button = screen.getByRole('button', { name: 'Download ▾' })
    fireEvent.click(button)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(button).toHaveFocus()
    fireEvent.click(button)
    fireEvent.click(screen.getByRole('menuitem', { name: 'Markdown' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('draws every control disabled for a blank tool', () => {
    render(
      <RecordExportBar
        disabled
        onSave={() => {}}
        onCopy={() => {}}
        downloads={[{ id: 'md', label: 'Markdown', onSelect: () => {} }]}
        onPrint={() => {}}
      />
    )
    for (const name of ['Save', 'Copy', 'Download ▾', 'Print'])
      expect(screen.getByRole('button', { name })).toBeDisabled()
  })

  it('keeps the tour anchor on Save', () => {
    render(<RecordExportBar onSave={() => {}} saveTarget="artifact-builder-save" />)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'data-workshop-target',
      'artifact-builder-save'
    )
  })
})

describe('SeededFromLine without a reset', () => {
  it('names the sources and shows no Start blank when there is nothing to reset', () => {
    render(<SeededFromLine sources={['your assessment']} />)
    expect(screen.getByText('Seeded from your assessment')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start blank' })).toBeNull()
  })
})

describe('StatTiles origin', () => {
  it('shows an Origin chip on a tile that names one', () => {
    render(
      <StatTiles
        title="Totals"
        tiles={[
          { id: 'a', label: 'Total cost', value: '$5.4M', origin: { word: 'Model' } },
          {
            id: 'b',
            label: 'Payback',
            value: '75 mo',
            origin: { word: 'Seeded', from: 'your assessment' },
          },
        ]}
      />
    )
    expect(screen.getByText('Model')).toHaveAttribute('data-chip-family', 'origin')
    expect(screen.getByText('Seeded from your assessment')).toBeInTheDocument()
  })
})
