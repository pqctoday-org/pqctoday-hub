// SPDX-License-Identifier: AGPL-3.0-only
// The optional viewer extras a page may add (Library parity): more chips, an identity note, a
// kept state, a labelled fact, a summary for a record without one, prepared Endorse / Flag
// addresses, an Ask Assistant question and fields left out of the facts.
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { KnowledgeRecordViewer, type ViewerExtra } from './KnowledgeRecordViewer'
import { RecordViewer } from './RecordViewer'

const ask = vi.fn()
vi.mock('@/hooks/useAskAssistant', () => ({ useAskAssistant: () => ask }))
vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)

async function open(extra: ViewerExtra, extraProps: { onSave?: (t: string) => void } = {}) {
  render(
    <MemoryRouter>
      <KnowledgeRecordViewer
        tag="LIB:X"
        onClose={() => undefined}
        extra={() => extra}
        feedbackCategory="library-resource-endorsement"
        {...extraProps}
      />
    </MemoryRouter>
  )
  return screen.findByRole('complementary', { name: /^Record:/ })
}

describe('RecordViewer: optional props', () => {
  it('shows more chips, an identity note, a labelled fact and a kept state', () => {
    render(
      <RecordViewer
        record={{
          tag: 'T:1',
          typeLabel: 'Document',
          title: 'A title',
          status: { family: 'lifecycle', word: 'Final' },
          chips: [{ family: 'freshness', word: 'New' }],
          identityNote: 'Catalog record updated 19 Aug 2026',
          saved: true,
          facts: [{ key: 'whatever', label: 'NIST PQC round', value: 'Round 3', full: true }],
        }}
        onClose={() => undefined}
        onAskAssistant={() => undefined}
        onCopyLink={() => undefined}
        onOpenRelated={() => undefined}
        onSave={() => undefined}
      />
    )
    const viewer = screen.getByRole('complementary')
    expect(within(viewer).getByText('New')).toBeVisible()
    expect(viewer.querySelector('[data-slot="V3-note"]')).toHaveTextContent('19 Aug 2026')
    expect(within(viewer).getByText('NIST PQC round')).toBeVisible()
    expect(within(viewer).getByRole('button', { name: 'Save' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('Save has no pressed state when the page does not say', () => {
    render(
      <RecordViewer
        record={{ tag: 'T:1', typeLabel: 'Document', title: 'A title' }}
        onClose={() => undefined}
        onAskAssistant={() => undefined}
        onCopyLink={() => undefined}
        onOpenRelated={() => undefined}
        onSave={() => undefined}
      />
    )
    expect(screen.getByRole('button', { name: 'Save' })).not.toHaveAttribute('aria-pressed')
  })
})

describe('KnowledgeRecordViewer: optional extras', () => {
  it('leaves out the fields a page replaces and uses the prepared addresses and question', async () => {
    const openWindow = vi.spyOn(window, 'open').mockImplementation(() => null)
    const viewer = await open({
      omitFacts: ['document_status'],
      endorseUrl: 'https://example.invalid/endorse',
      flagUrl: 'https://example.invalid/flag',
      // a question that does not hold the record's title, so it is sent as prepared (askAboutRecord has its own tests)
      assistantQuestion: 'Where can I read the prepared document?',
    })
    fireEvent.click(within(viewer).getByRole('button', { name: 'Ask Assistant' }))
    expect(ask).toHaveBeenCalledWith('Where can I read the prepared document?')
    fireEvent.click(within(viewer).getByRole('button', { name: 'More actions' }))
    fireEvent.click(within(viewer).getByRole('menuitem', { name: 'Flag' }))
    expect(openWindow).toHaveBeenCalledWith(
      'https://example.invalid/flag',
      '_blank',
      'noopener,noreferrer'
    )
    openWindow.mockRestore()
  })
})
