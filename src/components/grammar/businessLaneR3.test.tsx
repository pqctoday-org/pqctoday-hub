// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Optional props added for the Business tools round 3 (see the README change log): a step that is
 * a link, and a chart panel whose phone bars read as formatted values.
 */
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ChartPanel, StepStrip } from '@/components/grammar'

describe('StepStrip step links', () => {
  it('a step with an href is a link to a Hub address, and has no button', () => {
    render(
      <MemoryRouter>
        <StepStrip
          label="Start here"
          currentId=""
          steps={[
            { id: 'a', label: 'Charter', href: '/business/tools/program-charter' },
            { id: 'b', label: 'Business case', href: '/business/tools/roi-calculator' },
          ]}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: /Charter/ })).toHaveAttribute(
      'href',
      '/business/tools/program-charter'
    )
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('a step without an href keeps its button, and onSelect still runs on a link click', () => {
    const onSelect = vi.fn()
    render(
      <MemoryRouter>
        <StepStrip
          label="Steps"
          currentId="a"
          onSelect={onSelect}
          steps={[
            { id: 'a', label: 'First' },
            { id: 'b', label: 'Second', href: '/somewhere' },
          ]}
        />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /First/ }))
    fireEvent.click(screen.getByRole('link', { name: /Second/ }))
    expect(onSelect.mock.calls.map((c) => c[0])).toEqual(['a', 'b'])
  })
})

describe('ChartPanel formatValue', () => {
  it('formats the phone bar values; without it the number shows as it is', () => {
    const { rerender } = render(
      <ChartPanel
        title="Bars"
        source="Source line"
        table={{ columns: ['Label', 'Value'], rows: [['A', 1500]] }}
        bars={[{ label: 'A', value: 1500 }]}
      />
    )
    expect(screen.getByText('1500')).toBeInTheDocument()
    rerender(
      <ChartPanel
        title="Bars"
        source="Source line"
        table={{ columns: ['Label', 'Value'], rows: [['A', 1500]] }}
        bars={[{ label: 'A', value: 1500 }]}
        formatValue={(v) => `$${v / 1000}K`}
      />
    )
    expect(screen.getByText('$1.5K')).toBeInTheDocument()
  })

  it('an empty source draws no source line', () => {
    render(
      <ChartPanel title="Bars" source="" table={{ columns: ['A'], rows: [['1']] }}>
        <div>chart</div>
      </ChartPanel>
    )
    expect(screen.getByText('chart')).toBeInTheDocument()
    expect(screen.queryByText('Source line')).toBeNull()
    expect(screen.queryByText(/./, { selector: 'p' })).toBeNull()
  })
})
