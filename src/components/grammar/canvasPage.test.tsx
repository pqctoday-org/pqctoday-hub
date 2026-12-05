// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CANVAS_PAGE_COLUMN, CANVAS_STAGE, PageHeader } from '.'

describe('canvas pages on a phone (R-Canvas)', () => {
  it('keeps the eyebrow and summary on a phone by default', () => {
    render(<PageHeader eyebrow="Navigate" title="Graph" summary="One line." />)
    expect(screen.getByText('Navigate')).not.toHaveClass('max-md:hidden')
    expect(screen.getByText('One line.')).not.toHaveClass('max-md:hidden')
  })

  it('compact hides only the eyebrow and summary below 768 px, keeping title and count', () => {
    render(
      <PageHeader
        phone="compact"
        eyebrow="Navigate"
        title="Graph"
        summary="One line."
        count={{ value: 12, unit: 'records' }}
      />
    )
    expect(screen.getByText('Navigate')).toHaveClass('max-md:hidden')
    expect(screen.getByText('One line.')).toHaveClass('max-md:hidden')
    expect(screen.getByRole('heading', { level: 1, name: 'Graph' })).not.toHaveClass(
      'max-md:hidden'
    )
    expect(screen.getByText('12 records')).not.toHaveClass('max-md:hidden')
  })

  it('gives the stage at least 70% of the screen and room to hold a pinned canvas', () => {
    expect(CANVAS_STAGE).toContain('min-h-[max(70dvh,18rem)]')
    expect(CANVAS_STAGE).toContain('relative')
    expect(CANVAS_STAGE).toContain('flex-1')
  })

  it('lets the page column scroll itself, so the stage never runs under the bottom bar', () => {
    expect(CANVAS_PAGE_COLUMN).toContain('h-full')
    expect(CANVAS_PAGE_COLUMN).toContain('overflow-y-auto')
  })
})
