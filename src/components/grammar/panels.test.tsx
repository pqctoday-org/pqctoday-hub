// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChoiceRows, FramePanel, FramePanels, MonoBox, OutputPane } from './panels'

describe('FramePanel', () => {
  it('is a group named by its eyebrow label', () => {
    render(
      <FramePanel label="Command">
        <p>inside</p>
      </FramePanel>
    )
    const group = screen.getByRole('group', { name: 'Command' })
    expect(group).toHaveTextContent('inside')
    expect(group.className).toContain('border-border')
    expect(group.className).toContain('rounded-[6px]')
  })
})

describe('FramePanels', () => {
  it('puts list, main and side panel in their own slots', () => {
    render(<FramePanels start={<p>list</p>} main={<p>main</p>} end={<p>side</p>} />)
    expect(screen.getByText('list').closest('[data-frame-slot]')).toHaveAttribute(
      'data-frame-slot',
      'start'
    )
    expect(screen.getByText('main').closest('[data-frame-slot]')).toHaveAttribute(
      'data-frame-slot',
      'main'
    )
    expect(screen.getByText('side').closest('[data-frame-slot]')).toHaveAttribute(
      'data-frame-slot',
      'end'
    )
  })
  it('works without a list: main and side panel share the row', () => {
    render(<FramePanels main={<p>main</p>} end={<p>side</p>} />)
    expect(screen.getByText('main').closest('[data-frame-slot]')).toHaveAttribute(
      'data-frame-slot',
      'main'
    )
    expect(screen.getByText('side').closest('[data-frame-slot]')).toHaveAttribute(
      'data-frame-slot',
      'end'
    )
    expect(screen.queryByText('list')).not.toBeInTheDocument()
  })
})

describe('ChoiceRows', () => {
  const options = [
    { value: 'a', label: 'L1 First' },
    { value: 'b', label: 'L2 Second' },
  ]
  it('marks the chosen row with aria-current and reports a click', () => {
    const onChange = vi.fn()
    render(<ChoiceRows label="Lessons" options={options} value="a" onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'L1 First' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: 'L2 Second' })).not.toHaveAttribute('aria-current')
    fireEvent.click(screen.getByRole('button', { name: 'L2 Second' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
  it('keeps long labels whole: rows wrap, nothing is cut', () => {
    render(<ChoiceRows label="Lessons" options={options} value="a" onChange={() => {}} />)
    const row = screen.getByRole('button', { name: 'L1 First' })
    expect(row.className).not.toContain('truncate')
    expect(row.className).toContain('max-md:min-h-touch')
  })
})

describe('MonoBox and OutputPane', () => {
  it('MonoBox uses the code type style', () => {
    render(<MonoBox>openssl version</MonoBox>)
    expect(screen.getByText('openssl version').className).toContain('type-code')
  })
  it('OutputPane shows the empty line until something is printed, then the output', () => {
    const { rerender } = render(<OutputPane emptyLine="Nothing runs until you press Run." />)
    expect(screen.getByRole('log')).toHaveTextContent('Nothing runs until you press Run.')
    expect(screen.getByRole('log')).toHaveAttribute('data-output-pane', 'empty')
    rerender(<OutputPane emptyLine="Nothing runs until you press Run.">OpenSSL 3.6.3</OutputPane>)
    expect(screen.getByRole('log')).toHaveTextContent('OpenSSL 3.6.3')
    expect(screen.getByRole('log')).toHaveAttribute('data-output-pane', 'filled')
    expect(screen.getByText('Output')).toBeInTheDocument()
  })
})
