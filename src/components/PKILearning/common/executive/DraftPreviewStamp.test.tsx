// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DraftPreviewStamp, DRAFT_PREVIEW_TEXT } from './DraftPreviewStamp'

describe('the draft preview stamp slots', () => {
  it('draw the stamp line alone while the Draft chip wording is not approved', () => {
    expect(DRAFT_PREVIEW_TEXT.showDraftChip).toBe(false)
    render(<DraftPreviewStamp at={new Date(2026, 10, 26)} />)
    expect(screen.getByText('Generated 26 Nov 2026')).toBeInTheDocument()
    expect(screen.queryByText('Draft')).not.toBeInTheDocument()
  })

  it('draw nothing when both slots are empty', () => {
    const { container } = render(
      <DraftPreviewStamp text={{ generatedLine: null, showDraftChip: false }} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('draw the stamp with the preview date, and the Draft chip, once the wording is given', () => {
    render(
      <DraftPreviewStamp
        at={new Date(2026, 10, 26)}
        text={{ generatedLine: (d) => `Generated ${d}`, showDraftChip: true }}
      />
    )
    expect(screen.getByText('Generated 26 Nov 2026')).toBeInTheDocument()
    expect(screen.getByText('Draft')).toBeInTheDocument()
  })
})
