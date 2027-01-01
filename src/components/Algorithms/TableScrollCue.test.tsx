// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TableScrollCue } from './TableScrollCue'

function sized(scrollWidth: number, clientWidth: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth)
}

const Page = () => (
  <section>
    <TableScrollCue />
    <div data-testid="box" style={{ overflowX: 'auto' }}>
      <table>
        <tbody>
          <tr>
            <td>cell</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
)

describe('TableScrollCue', () => {
  afterEach(() => vi.restoreAllMocks())

  it('says nothing while the table fits', () => {
    sized(600, 600)
    render(<Page />)
    expect(screen.queryByTestId('table-scroll-cue')).not.toBeInTheDocument()
    expect(screen.getByTestId('box')).not.toHaveAttribute('data-scroll-cue')
  })

  it('names the hidden columns and moves the table when it is wider than its box', () => {
    sized(900, 600)
    render(<Page />)
    const box = screen.getByTestId('box')
    expect(screen.getByTestId('table-scroll-cue')).toHaveTextContent('More columns to the right')
    expect(box).toHaveAttribute('data-scroll-cue', 'shown')
    expect(screen.getByRole('button', { name: 'Show the columns to the left' })).toBeDisabled()
    const scrollBy = vi.fn()
    box.scrollBy = scrollBy
    fireEvent.click(screen.getByRole('button', { name: 'Show the columns to the right' }))
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 420 }))
    box.scrollLeft = 300
    fireEvent.scroll(box)
    expect(screen.getByRole('button', { name: 'Show the columns to the right' })).toBeDisabled()
  })

  it('speaks for the table after it, not for a smaller one before it', () => {
    sized(900, 600)
    const table = (
      <table>
        <tbody>
          <tr>
            <td>cell</td>
          </tr>
        </tbody>
      </table>
    )
    render(
      <section>
        <div data-testid="before" style={{ overflowX: 'auto' }}>
          {table}
        </div>
        <TableScrollCue />
        <div data-testid="after" style={{ overflowX: 'auto' }}>
          {table}
        </div>
      </section>
    )
    expect(screen.getByTestId('after')).toHaveAttribute('data-scroll-cue', 'shown')
    expect(screen.getByTestId('before')).not.toHaveAttribute('data-scroll-cue')
  })
})
