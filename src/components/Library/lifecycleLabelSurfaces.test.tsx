// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Every place a library document's lifecycle label is shown reads `lifecycleLabel`
 * (Released, Draft, Expired, Historical, Research Paper, Misc). Before the Library
 * UI was moved over, cards, the drawer, the table and the pills still said
 * "Published" and "Superseded", and a document labelled Research Paper or Misc
 * showed the wrong word, or none. Each surface below gets documents carrying a
 * label that the old five-bucket vocabulary could not express.
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { libraryData, type LibraryItem, type PriorRevision } from '@/data/libraryData'
import { LIFECYCLE_LABELS, type LifecycleLabel } from '@/utils/libraryLifecycle'
import { lifecycleLabel, lifecyclePillClass } from './redesign/libraryPills'
import { openLibraryViewer } from '@/test/helpers/openLibraryViewer'
import { LibraryDetailPopover } from './LibraryDetailPopover'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn() } }))
const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: mockUseIsMobileShell }))

const noop = () => undefined

/** A document that carries `label`, with nothing else that could say a label too. */
function docWith(label: LifecycleLabel, overrides: Partial<LibraryItem> = {}): LibraryItem {
  return {
    ...libraryData[0],
    referenceId: `TEST-${label}`,
    documentTitle: `Test document ${label}`,
    documentStatus: 'Final',
    lifecycleLabel: label,
    priorRevisions: undefined,
    supersededByRefs: undefined,
    replacesRefs: undefined,
    children: [],
    ...overrides,
  }
}

function priorWith(label: LifecycleLabel): PriorRevision {
  return {
    referenceId: `PRIOR-${label}`,
    documentTitle: `Older edition ${label}`,
    documentStatus: 'Final',
    lifecycleLabel: label,
    downloadUrl: '',
    supersededBy: 'TEST',
  }
}

/** The words the old vocabulary used that a reader must no longer see as a label. */
const OLD_ONLY = /^(Published|Proposed|Superseded)$/

const LABELS_THE_OLD_VOCABULARY_LACKED: LifecycleLabel[] = ['Historical', 'Research Paper', 'Misc']

describe('the pill helpers', () => {
  it('give every label its own word and a badge', () => {
    for (const label of LIFECYCLE_LABELS) {
      expect(lifecycleLabel(label)).toBe(label)
      expect(lifecyclePillClass(label).length).toBeGreaterThan(0)
    }
  })
})

describe('Library record viewer', () => {
  it.each(LIFECYCLE_LABELS)('shows %s in its status row', async (label) => {
    const { viewer } = await openLibraryViewer(docWith(label))
    expect(
      within(viewer).getAllByText(
        label === 'Released' ? 'Final' : label === 'Historical' ? 'Superseded' : label
      ).length
    ).toBeGreaterThan(0)
    expect(within(viewer).queryByText(/^(Published|Proposed)$/)).toBeNull()
  })

  it("shows the current record's own label, and the label of each older revision", async () => {
    const { viewer } = await openLibraryViewer(
      docWith('Draft', {
        priorRevisions: [priorWith('Released'), priorWith('Misc'), priorWith('Research Paper')],
      })
    )
    // The status row keeps Draft; each older revision shows its own label on its own row.
    expect(
      within(viewer.querySelector('[data-slot="V1"]') as HTMLElement).getByText('Draft')
    ).toBeVisible()
    for (const [title, word] of [
      ['Older edition Released', 'Final'],
      ['Older edition Misc', 'Misc'],
      ['Older edition Research Paper', 'Research Paper'],
    ]) {
      const row = within(viewer).getByText(title).closest('li') as HTMLElement
      expect(within(row).getByText(word)).toBeInTheDocument()
    }
  })
})

describe('Library detail pop-up', () => {
  it.each(LABELS_THE_OLD_VOCABULARY_LACKED)('shows %s on an older revision', (label) => {
    render(
      <MemoryRouter>
        <LibraryDetailPopover
          isOpen
          onClose={noop}
          item={docWith('Released', { priorRevisions: [priorWith(label)] })}
        />
      </MemoryRouter>
    )
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText(label)).toBeInTheDocument()
    expect(within(dialog).queryByText(OLD_ONLY)).toBeNull()
  })
})
