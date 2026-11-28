// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Test helper: renders a Library document in the one record viewer and waits for it to open.
 * The test file mocks the knowledge reader with the fake one (see fakeKnowledgeReader.ts), so the
 * viewer opens without fetching the 13 MB file:
 *
 *   vi.mock('@/services/knowledge/knowledgeReader', async () =>
 *     (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
 *   )
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  LibraryRecordViewer,
  type LibraryRecordViewerProps,
} from '@/components/Library/LibraryRecordViewer'
import type { LibraryItem } from '@/data/libraryData'

export async function openLibraryViewer(
  item: LibraryItem,
  props: Partial<LibraryRecordViewerProps> = {},
  route = '/library'
) {
  const view = render(
    <MemoryRouter initialEntries={[route]}>
      <LibraryRecordViewer item={item} onClose={() => undefined} {...props} />
    </MemoryRouter>
  )
  const viewer = await screen.findByRole('complementary', { name: /^Record:/ })
  return { ...view, viewer }
}
