// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DraftPreviewStamp, DRAFT_PREVIEW_TEXT } from './DraftPreviewStamp'

describe('the draft preview stamp slots', () => {
  it('draw nothing while no wording has been written', () => {
    expect(DRAFT_PREVIEW_TEXT).toEqual({ generatedLine: null, showDraftChip: false })
    const { container } = render(<DraftPreviewStamp />)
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
