// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Maturity and trust are two different questions, and the Library must not let
 * one be read as the other:
 *  - the card shows the lifecycle chip right beside the trust tag, shaped
 *    differently (rounded chip vs "Trust NN" tag);
 *  - the drawer prints the publisher's own document status on its own line,
 *    apart from the trust section;
 *  - the CSWP 39 filter is named for what it filters, not "Authoritative".
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { getTrustScore } from '@/data/trustScore'
import { LibraryDetailDrawer } from './LibraryDetailDrawer'
import { publisherStatusText } from './libraryPills'

vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn() } }))
const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: mockUseIsMobileShell }))

const noop = () => undefined

/** A real record that has a trust score, so the card renders its trust tag. */
const scored = libraryData.find((d) => getTrustScore('library', d.referenceId) != null)

function draftWithScore(overrides: Partial<LibraryItem> = {}): LibraryItem {
  if (!scored) throw new Error('no library record carries a trust score')
  return {
    ...scored,
    documentStatus: 'Internet-Draft (RFC Editor Queue)',
    lifecycleLabel: 'Draft',
    priorRevisions: undefined,
    ...overrides,
  }
}

describe('Library drawer: document status on its own line', () => {
  function openDrawer(item: LibraryItem) {
    render(
      <MemoryRouter initialEntries={['/library?ref=x']}>
        <LibraryDetailDrawer
          item={item}
          bookmarked={false}
          onToggleBookmark={noop}
          onClose={noop}
        />
      </MemoryRouter>
    )
    return screen.getByRole('dialog')
  }

  it("prints the publisher's status words apart from the trust section", () => {
    const drawer = openDrawer(draftWithScore())
    const line = within(drawer).getByTestId('drawer-document-status')
    expect(line).toHaveTextContent('Document status: Internet-Draft (RFC Editor Queue)')
    expect(within(drawer).getByTestId('drawer-lifecycle')).toHaveTextContent('Draft')
    // In the header, above (not inside) the trust section.
    const trustHeading = within(drawer).getByText('Trust & evidence')
    expect(
      line.compareDocumentPosition(trustHeading) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      within(drawer).getByText(/Trust rates how well this catalog record is sourced/)
    ).toBeInTheDocument()
  })

  it('leaves the line out when the status only repeats the lifecycle label', () => {
    const drawer = openDrawer(draftWithScore({ documentStatus: 'Draft' }))
    expect(within(drawer).queryByTestId('drawer-document-status')).toBeNull()
  })

  it.each([
    'Unverified — needs review',
    '  unverified — NEEDS review  ',
    'UNVERIFIED — NEEDS REVIEW',
  ])('never shows the "%s" placeholder as a status', (placeholder) => {
    const drawer = openDrawer(draftWithScore({ documentStatus: placeholder }))
    expect(within(drawer).queryByTestId('drawer-document-status')).toBeNull()
    expect(within(drawer).queryByText(/unverified/i)).toBeNull()
  })

  it('leaves the line out when there is no status', () => {
    const drawer = openDrawer(draftWithScore({ documentStatus: '' }))
    expect(within(drawer).queryByTestId('drawer-document-status')).toBeNull()
  })
})

describe('publisherStatusText', () => {
  it('drops blank, placeholder and lifecycle-repeating statuses, keeps real ones', () => {
    expect(publisherStatusText('', 'Draft')).toBe('')
    expect(publisherStatusText(undefined, 'Draft')).toBe('')
    expect(publisherStatusText('Unverified — needs review', 'Released')).toBe('')
    expect(publisherStatusText(' unverified — needs REVIEW ', 'Released')).toBe('')
    expect(publisherStatusText('released', 'Released')).toBe('')
    expect(publisherStatusText(' Proposed Standard ', 'Released')).toBe('Proposed Standard')
  })
})
