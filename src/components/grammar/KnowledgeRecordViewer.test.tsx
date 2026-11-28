// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { KnowledgeRecordViewer } from './KnowledgeRecordViewer'

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)

describe('KnowledgeRecordViewer', () => {
  it('shows the record for a tag and closes on Esc', async () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <KnowledgeRecordViewer tag="LIB:FIPS 203" onClose={onClose} />
      </MemoryRouter>
    )
    const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
    expect(viewer).toHaveTextContent('LIB:FIPS 203')
    // The viewer joins the Escape stack in an effect after it first shows (the record loads
    // asynchronously, outside act): wait until the registration is in place, then press once.
    await waitFor(() => expect(viewer).toHaveFocus())
    fireEvent.keyDown(viewer, { key: 'Escape' })
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('renders nothing for a closed viewer', () => {
    render(
      <MemoryRouter>
        <KnowledgeRecordViewer tag={null} onClose={() => {}} />
      </MemoryRouter>
    )
    expect(screen.queryByRole('complementary')).toBeNull()
  })
})
