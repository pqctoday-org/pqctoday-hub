// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MarkdownView } from './MarkdownView'

const doc = '# Title\n\n## Part\n\ntext\n'

describe('MarkdownView headingOffset', () => {
  it('keeps the document levels by default', () => {
    render(<MarkdownView content={doc} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Part' })).toBeInTheDocument()
  })

  it('moves every heading down by the offset, so a page keeps its one H1', () => {
    render(<MarkdownView content={doc} headingOffset={2} />)
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
    expect(screen.getByRole('heading', { level: 3, name: 'Title' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 4, name: 'Part' })).toBeInTheDocument()
  })
})
