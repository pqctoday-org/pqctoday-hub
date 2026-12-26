// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PageActionStrip } from './PageActionStrip'
import { useEndorsementStore } from '@/store/useEndorsementStore'

describe('PageActionStrip', () => {
  beforeEach(() => {
    useEndorsementStore.setState({ records: {} })
  })

  it('renders nothing when no props are given', () => {
    const { container } = render(<PageActionStrip />)
    expect(container).toBeEmptyDOMElement()
  })

  describe('info icon', () => {
    const TL = { name: 'timeline_07312026.csv', updated: '2026-07-31' }

    it('renders a real button (icon + "Info" label) named by the data source line', () => {
      render(<PageActionStrip dataSource={TL} />)
      const button = screen.getByRole('button', {
        name: 'Data source: timeline_07312026.csv · updated 31 Jul 2026',
      })
      expect(button).toHaveTextContent('Info')
      expect(button).toHaveAttribute('title', 'timeline_07312026.csv · updated 31 Jul 2026')
      // No pop-over any more (owner decision, 6 Dec 2026): nothing to expand.
      expect(button).not.toHaveAttribute('aria-expanded')
      expect(button).not.toHaveAttribute('aria-haspopup')
    })

    const realScroll = Element.prototype.scrollIntoView
    afterEach(() => {
      Element.prototype.scrollIntoView = realScroll
    })

    it.each([
      ['the layout line', TL],
      ['a page line (inPage)', { ...TL, inPage: true }],
    ])(
      'clicking Info scrolls to %s in the main block and moves focus to it, with no pop-over',
      async (_label, dataSource) => {
        const user = userEvent.setup()
        const scroll = vi.fn()
        Element.prototype.scrollIntoView = scroll
        render(
          <>
            <PageActionStrip dataSource={dataSource} />
            <main id="main-content">
              <div hidden>
                <p data-fixed-line="data-source">Data source: another tab</p>
              </div>
              <p>Page body</p>
              <p data-fixed-line="data-source">Data source: timeline_07312026.csv</p>
            </main>
            <p data-fixed-line="data-source">Outside the main block</p>
          </>
        )
        await user.click(screen.getByRole('button', { name: /data source/i }))
        const line = screen.getByText('Data source: timeline_07312026.csv')
        expect(scroll).toHaveBeenCalledTimes(1)
        expect(scroll.mock.contexts[0]).toBe(line)
        expect(line).toHaveFocus()
        expect(line).toHaveAttribute('tabindex', '-1')
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      }
    )

    it('scrolls nowhere and leaves focus on Info when the page has no Data source line', async () => {
      const user = userEvent.setup()
      const scroll = vi.fn()
      Element.prototype.scrollIntoView = scroll
      render(<PageActionStrip dataSource={TL} />)
      const button = screen.getByRole('button', { name: /data source/i })
      await user.click(button)
      expect(scroll).not.toHaveBeenCalled()
      expect(button).toHaveFocus()
    })

    it('shows a skeleton placeholder instead of nothing while metadata is loading', () => {
      render(<PageActionStrip dataSourceLoading />)
      expect(
        screen.getByRole('status', { name: /loading data source information/i })
      ).toBeInTheDocument()
      // The real freshness tooltip must not also render while loading
      expect(screen.queryByRole('button', { name: /data source/i })).not.toBeInTheDocument()
    })

    it('prefers the real dataSource over the loading skeleton once both are present', () => {
      render(
        <PageActionStrip
          dataSource={{ name: 'library_08012026.csv', updated: '2026-08-01' }}
          dataSourceLoading
        />
      )
      expect(
        screen.getByRole('button', {
          name: 'Data source: library_08012026.csv · updated 1 Aug 2026',
        })
      ).toBeInTheDocument()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('renders nothing for the info icon when neither dataSource nor loading is set', () => {
      render(<PageActionStrip onExport={vi.fn()} />)
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /data source/i })).not.toBeInTheDocument()
    })
  })

  describe('export icon', () => {
    it('renders only when onExport is provided, with a real aria-label', () => {
      const { rerender } = render(
        <PageActionStrip dataSource={{ name: 'x.csv', updated: '2026-01-01' }} />
      )
      expect(screen.queryByRole('button', { name: 'Export CSV' })).not.toBeInTheDocument()

      const onExport = vi.fn()
      rerender(
        <PageActionStrip
          dataSource={{ name: 'x.csv', updated: '2026-01-01' }}
          onExport={onExport}
        />
      )
      const btn = screen.getByRole('button', { name: 'Export CSV' })
      expect(btn).toHaveAttribute('title', 'Export CSV')
      btn.click()
      expect(onExport).toHaveBeenCalledTimes(1)
    })
  })

  describe('endorse / flag icons', () => {
    it('renders EndorseButton only when endorseUrl is provided', () => {
      const { rerender } = render(<PageActionStrip title="Global Migration Timeline" />)
      expect(screen.queryByRole('button', { name: /endorse/i })).not.toBeInTheDocument()

      rerender(
        <PageActionStrip
          title="Global Migration Timeline"
          endorseUrl="https://github.com/pqctoday-org/pqctoday-hub/discussions/new"
          endorseLabel="Timeline Page"
          endorseResourceType="Timeline"
        />
      )
      expect(screen.getByRole('button', { name: /endorse timeline page/i })).toBeInTheDocument()
    })

    it('renders FlagButton only when flagUrl is provided', () => {
      const { rerender } = render(<PageActionStrip title="Global Migration Timeline" />)
      expect(screen.queryByRole('button', { name: /flag/i })).not.toBeInTheDocument()

      rerender(
        <PageActionStrip
          title="Global Migration Timeline"
          flagUrl="https://github.com/pqctoday-org/pqctoday-hub/discussions/new"
          flagLabel="Timeline Page"
          flagResourceType="Timeline"
        />
      )
      expect(
        screen.getByRole('button', { name: /flag issue with timeline page/i })
      ).toBeInTheDocument()
    })

    it('falls back to `title` as the resourceLabel when endorseLabel/flagLabel are omitted', () => {
      render(
        <PageActionStrip
          title="Global Migration Timeline"
          endorseUrl="https://github.com/pqctoday-org/pqctoday-hub/discussions/new"
        />
      )
      expect(
        screen.getByRole('button', { name: /endorse global migration timeline/i })
      ).toBeInTheDocument()
    })
  })

  it('applies the passed-through testId', () => {
    render(
      <PageActionStrip
        testId="timeline-action-strip"
        dataSource={{ name: 'x.csv', updated: '2026-01-01' }}
      />
    )
    expect(screen.getByTestId('timeline-action-strip')).toBeInTheDocument()
  })
})
