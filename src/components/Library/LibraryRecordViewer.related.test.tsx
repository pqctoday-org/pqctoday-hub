// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Library's viewer opens a related Library document through `onOpenRef`, and any other related
 * record (a timeline event, a threat) through `onOpenOtherRecord` when the page gives one, so a
 * page that stays in its router does not reload.
 */
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { libraryData } from '@/data/libraryData'
import { openLibraryViewer } from '@/test/helpers/openLibraryViewer'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'

const state = vi.hoisted(() => ({ reader: null as unknown }))

vi.mock('@/services/knowledge/knowledgeReader', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/knowledge/knowledgeReader')>()
  return {
    ...actual,
    loadKnowledgeReader: () => Promise.resolve(state.reader),
    loadedKnowledgeReader: () => state.reader,
  }
})
vi.mock('@/embed/platform', () => ({ isNativeApp: () => false }))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))

const rec = (id: string, label: string, type: string) =>
  ({
    id,
    kind: type,
    type,
    family: 'x',
    label,
    link: `/x/${id}`,
    status: 'active',
  }) as KnowledgeRecord

describe('Library viewer: related records', () => {
  it('opens a related document through onOpenRef and another record through onOpenOtherRecord', async () => {
    const { KnowledgeReader } = await import('@/services/knowledge/knowledgeReader')
    const item = libraryData[0]
    const own = `LIB:${item.referenceId}`
    state.reader = new KnowledgeReader({
      schema: 'knowledge-core/1',
      meta: {},
      aliases: {},
      records: [
        rec(own, item.documentTitle, 'document'),
        rec('LIB:OTHER-DOC', 'Other document', 'document'),
        rec('TL:an-event', 'A timeline event', 'event'),
      ],
      links: [
        [own, 'cites', 'LIB:OTHER-DOC', 'declared', 'a'],
        [own, 'cites', 'TL:an-event', 'declared', 'a'],
      ],
      relations: { cites: { forward: '{a} cites {b}', inverse: '{b} is cited by {a}' } },
    } as unknown as KnowledgeCore)
    const onOpenRef = vi.fn()
    const onOpenOtherRecord = vi.fn()
    const { viewer } = await openLibraryViewer(item, { onOpenRef, onOpenOtherRecord })
    fireEvent.click(await within(viewer).findByRole('button', { name: /A timeline event/ }))
    expect(onOpenOtherRecord).toHaveBeenCalledWith('TL:an-event')
    expect(onOpenRef).not.toHaveBeenCalled()
    // The viewer's related panel shows one record type at a time (count pills); the document is in Library.
    fireEvent.click(within(viewer).getByRole('button', { name: /Library/ }))
    fireEvent.click(within(viewer).getByRole('button', { name: /Other document/ }))
    expect(onOpenRef).toHaveBeenCalledWith('OTHER-DOC')
    expect(screen.getByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
  })
})
