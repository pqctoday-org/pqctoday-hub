// SPDX-License-Identifier: AGPL-3.0-only
// The record viewer needs no className from a page: it sits at the panel layer (above the top bar)
// on a desktop drawer and on a phone sheet.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { RecordViewer, type ViewerRecord } from './index'

const record: ViewerRecord = {
  tag: 'LIB:A',
  typeLabel: 'Standard',
  title: 'A standard',
  related: [],
}

const props = {
  onClose: vi.fn(),
  onAskAssistant: vi.fn(),
  onCopyLink: vi.fn(),
  onOpenRelated: vi.fn(),
}

describe('RecordViewer layer', () => {
  it('is at the panel layer with no className, on desktop and on a phone', () => {
    render(<RecordViewer record={record} {...props} />)
    const aside = screen.getByRole('complementary')
    expect(aside).toHaveClass('md:z-panel')
    expect(aside).toHaveClass('max-md:z-panel')
    expect(aside.className).not.toMatch(/z-(10|20|30|40|50)\b/)
  })

  it('keeps a className a page adds beside the layer, without dropping it', () => {
    render(<RecordViewer record={record} {...props} className="extra" />)
    const aside = screen.getByRole('complementary')
    expect(aside).toHaveClass('extra')
    expect(aside).toHaveClass('md:z-panel')
  })
})
