// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import {
  AccordionGroup,
  EmptyState,
  NoticeLine,
  PageTabBar,
  RecordViewer,
  RelatedPanel,
  SegmentedControl,
  type RelatedItem,
} from '@/components/grammar'
import { PickerField, SwitchField } from '@/components/grammar/tool/fields'

/** The shared blocks drawn to the boards (4.229 mockup round, blocks lane; owner decisions 40 to 43). */
describe('notice band', () => {
  it('is one slim band: the mark, the sentence and More ›, with a quiet left editorial rule', () => {
    render(<NoticeLine notA="legal advice" onMore={vi.fn()} />)
    const band = document.querySelector('[data-fixed-line="notice"]') as HTMLElement
    expect(band).toHaveTextContent('ⓘ')
    expect(band.firstElementChild).toHaveClass('border-l-2', 'border-border')
    expect(screen.getByText(/educational — not legal advice\./)).toBeInTheDocument()
  })

  it('folds a longer text behind More ›: closed on arrival, kept in the page, opened and closed by the button', () => {
    const onMore = vi.fn()
    render(<NoticeLine notA="a certification" onMore={onMore} more={<p>The folded text.</p>} />)
    const more = screen.getByRole('button', { name: 'More ›' })
    expect(more).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('The folded text.')).not.toBeVisible()
    fireEvent.click(more)
    expect(more).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('The folded text.')).toBeVisible()
    expect(onMore).toHaveBeenCalledTimes(1)
    fireEvent.click(more)
    expect(screen.getByText('The folded text.')).not.toBeVisible()
  })

  it('can open on arrival, and a link form still works', () => {
    const { rerender } = render(<NoticeLine notA="x" defaultOpen more={<p>Open text.</p>} />)
    expect(screen.getByText('Open text.')).toBeVisible()
    rerender(<NoticeLine notA="x" moreHref="/about" />)
    expect(screen.getByRole('link', { name: 'More ›' })).toHaveAttribute('href', '/about')
  })
})

describe('segmented control and switch (Playground-Tools board)', () => {
  it('is one joined group: radios, the chosen one marked, arrows move and choose', () => {
    const onChange = vi.fn()
    render(
      <SegmentedControl
        ariaLabel="View"
        options={[
          { value: 'a', label: 'Heatmap' },
          { value: 'b', label: 'Detailed' },
        ]}
        value="a"
        onChange={onChange}
      />
    )
    const group = screen.getByRole('radiogroup', { name: 'View' })
    expect(group).toHaveClass('overflow-hidden', 'border-border', 'rounded-[6px]')
    const a = screen.getByRole('radio', { name: 'Heatmap' })
    expect(a).toHaveAttribute('aria-checked', 'true')
    expect(a.className).toContain('bg-primary')
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('PickerField draws a few-option choice with it', () => {
    render(
      <PickerField
        id="p"
        label="Mode"
        options={[
          { value: 'x', label: 'Fast' },
          { value: 'y', label: 'Full' },
        ]}
        value="y"
        onChange={vi.fn()}
      />
    )
    expect(document.querySelector('[data-segmented]')).not.toBeNull()
    expect(screen.getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()
  })

  it('the switch is a track with a knob over a real role=switch check box', () => {
    const onChange = vi.fn()
    const Probe = () => {
      const [on, setOn] = React.useState(false)
      return (
        <SwitchField
          id="s"
          label="Hybrid mode"
          checked={on}
          onChange={(v) => {
            onChange(v)
            setOn(v)
          }}
        />
      )
    }
    render(<Probe />)
    const sw = screen.getByRole('switch', { name: 'Hybrid mode' })
    expect(document.querySelector('[data-switch-track]')).not.toBeNull()
    fireEvent.click(sw)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(sw).toBeChecked()
  })
})

describe('accordion and tab bar', () => {
  it('accordion: one framed group, the site expander icon on the right, the open row tinted', () => {
    render(
      <AccordionGroup
        title="Questions"
        defaultOpenId="a"
        items={[
          { id: 'a', title: 'First', content: <p>One</p> },
          { id: 'b', title: 'Second', content: <p>Two</p> },
        ]}
      />
    )
    expect(document.querySelector('[data-accordion]')).toHaveClass('border-y', 'border-border')
    const first = screen.getByRole('button', { name: 'First' })
    const second = screen.getByRole('button', { name: 'Second' })
    expect(first).toHaveClass('bg-highlight')
    expect(second).not.toHaveClass('bg-highlight')
    expect(first.querySelector('svg')).not.toBeNull()
    expect(first).not.toHaveTextContent('▴')
  })

  it('tab bar: ink text and a violet underline on the chosen tab', () => {
    render(
      <PageTabBar
        label="Views"
        tabs={[
          { slug: 'a', label: 'One' },
          { slug: 'b', label: 'Two' },
        ]}
        value="a"
        onChange={vi.fn()}
      />
    )
    const on = screen.getByRole('tab', { name: 'One' })
    expect(on).toHaveClass('border-highlight-border', 'text-foreground', 'min-h-[40px]')
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveClass(
      'border-transparent',
      'text-muted-foreground'
    )
  })
})

describe('empty state', () => {
  it('is the dashed tile on one row, with a quiet action', () => {
    render(
      <EmptyState
        thing="linked records"
        reason="not-recorded"
        action={{ label: 'Suggest a record', onClick: vi.fn() }}
      />
    )
    const tile = document.querySelector('[data-fixed-line="empty"]') as HTMLElement
    expect(tile).toHaveClass('border-dashed', 'flex-wrap')
    expect(screen.getByRole('button', { name: 'Suggest a record' })).toBeInTheDocument()
  })
})

const item = (n: number, type = 'algorithm'): RelatedItem => ({
  tag: `ALG:${n}`,
  title: `Algorithm ${n}`,
  type,
})

describe('related panel in the viewer form', () => {
  it('count pills choose the group; the first is chosen on arrival', () => {
    const items = [item(1), item(2), { tag: 'LIB:1', title: 'A document', type: 'document' }]
    render(<RelatedPanel paged items={items} onOpen={vi.fn()} />)
    const pills = within(screen.getByRole('group', { name: 'Related: record types' }))
    const alg = pills.getByRole('button', { name: /Algorithms/ })
    const lib = pills.getByRole('button', { name: /Library/ })
    expect(alg).toHaveAttribute('aria-pressed', 'true')
    expect(alg).toHaveTextContent('2')
    expect(screen.getByRole('button', { name: 'Algorithm 1' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'A document' })).toBeNull()
    fireEvent.click(lib)
    expect(lib).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'A document' })).toBeInTheDocument()
  })

  it('a group over a page has a stepper: Prev, dots, the range and Next', () => {
    const items = Array.from({ length: 6 }, (_, i) => item(i + 1))
    render(<RelatedPanel paged items={items} onOpen={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Algorithm 4' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Algorithm 5' })).toBeNull()
    expect(screen.getByText(/1–4 of\s+6/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '‹ Prev' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next ›' }))
    expect(screen.getByRole('button', { name: 'Algorithm 5' })).toBeInTheDocument()
    expect(screen.getByText(/5–6 of\s+6/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next ›' })).toBeDisabled()
  })

  it('without paged, every group is listed in full (a References tab holds every row)', () => {
    const items = Array.from({ length: 6 }, (_, i) => item(i + 1))
    render(<RelatedPanel items={items} onOpen={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Algorithm 6' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next ›' })).toBeNull()
  })
})

describe('record viewer, sticker card', () => {
  const record = {
    tag: 'THR:1',
    typeLabel: 'Threat',
    title: 'A threat',
    summary: 'Summary.',
    related: [item(1)],
  }
  const props = {
    record,
    onClose: vi.fn(),
    onAskAssistant: vi.fn(),
    onCopyLink: vi.fn(),
    onSave: vi.fn(),
    onOpenRelated: vi.fn(),
    onEndorse: vi.fn(),
  }
  it('is a sticker card; the actions sit at the bottom with Copy link as the primary', () => {
    render(
      <MemoryRouter>
        <RecordViewer {...props} />
      </MemoryRouter>
    )
    const card = document.querySelector('[data-record-viewer]') as HTMLElement
    expect(card).toHaveClass('border', 'border-border', 'md:rounded-l-[6px]')
    const actions = document.querySelector('[data-slot="V9"]') as HTMLElement
    const names = within(actions)
      .getAllByRole('button')
      .map((b) => b.textContent || b.getAttribute('aria-label'))
    expect(names.slice(0, 3)).toEqual(['Copy link', 'Save', 'Ask Assistant'])
    // the actions come after the scrolling body in the card
    expect(card.lastElementChild).toBe(actions)
    expect(screen.getByRole('button', { name: 'Copy link' }).className).toContain('bg-primary')
    expect(screen.getByRole('button', { name: 'Ask Assistant' }).className).not.toContain(
      'bg-primary'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(props.onClose).toHaveBeenCalled()
  })
})
