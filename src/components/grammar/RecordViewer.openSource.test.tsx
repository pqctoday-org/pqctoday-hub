// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { resolveLibrarySourceAction } from '@/components/Library/librarySourceAction'
import { RecordViewer, type ViewerRecord } from './RecordViewer'
import { roleButtonClass } from './RoleButton'

const record: ViewerRecord = {
  tag: 'LIB:FIPS-203',
  typeLabel: 'Standard',
  title: 'Module-Lattice-Based Key-Encapsulation Mechanism Standard',
  issuedBy: 'NIST',
  related: [],
}

function renderViewer(openSource?: { href: string; label: string }) {
  render(
    <RecordViewer
      record={record}
      onClose={vi.fn()}
      onAskAssistant={vi.fn()}
      onCopyLink={vi.fn()}
      onOpenRelated={vi.fn()}
      openSource={openSource}
    />
  )
}

const actionRow = () => document.querySelector('[data-slot="V9"]') as HTMLElement

describe('RecordViewer: the document itself as the first action', () => {
  it('leads with an open-document link that opens in a new tab, Copy link secondary', () => {
    renderViewer({
      href: 'https://csrc.nist.gov/pubs/fips/203/final',
      label: 'Open official document',
    })
    // jsdom joins the screen-reader note without its leading space; browsers keep it.
    const link = screen.getByRole('link', {
      name: /^Open official document ?\(opens in a new tab\)$/,
    })
    expect(actionRow().firstElementChild).toBe(link)
    expect(link).toHaveAttribute('href', 'https://csrc.nist.gov/pubs/fips/203/final')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.className).toBe(roleButtonClass('primary', true, 'max-md:min-h-touch'))
    expect(screen.getByRole('button', { name: /Copy link/i }).className).not.toContain('bg-primary')
  })

  it('without a link, the actions are unchanged: Copy link first and primary, no link', () => {
    renderViewer()
    expect(screen.queryByRole('link', { name: /opens in a new tab/ })).toBeNull()
    const copy = screen.getByRole('button', { name: /Copy link/i })
    expect(actionRow().firstElementChild).toBe(copy)
    expect(copy.className).toContain('bg-primary')
    expect(actionRow().querySelector('[data-slot="open-source"]')).toBeNull()
  })

  it.each([
    [
      'free summary for paid standards',
      {
        accessType: 'paid' as const,
        downloadUrl: 'https://iso.org/standard/paid',
        freeSummaryUrl: 'https://iso.org/standard/summary',
      },
      'https://iso.org/standard/summary',
      'Read free official summary',
    ],
    [
      'publisher access/purchase page when no free summary exists',
      {
        accessType: 'paid' as const,
        downloadUrl: 'https://iso.org/standard/paid',
      },
      'https://iso.org/standard/paid',
      'Open publisher access/purchase page',
    ],
  ])(
    'supports shared Library source-action wording (%s) ahead of Copy link',
    (_caseName, item, expectedHref, expectedLabel) => {
      const action = resolveLibrarySourceAction(item)
      expect(action.href).toBe(expectedHref)
      expect(action.label).toBe(expectedLabel)
      renderViewer({ href: action.href!, label: action.label })
      const link = screen.getByRole('link', { name: /opens in a new tab/ })
      expect(link).toHaveTextContent(expectedLabel)
      const copy = screen.getByRole('button', { name: /Copy link/i })
      expect(actionRow().firstElementChild).toBe(link)
      expect(Boolean(link.compareDocumentPosition(copy) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(
        true
      )
      expect(link).toHaveAttribute('href', expectedHref)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      expect(copy.className).not.toContain('bg-primary')
    }
  )
})
