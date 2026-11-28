// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A small stand-in for the knowledge file's reader, for page tests that open the record viewer:
 * every tag resolves to a one-line record, with no links. `vi.mock` it in place of the real
 * module so a test does not fetch the 13 MB file:
 *
 *   vi.mock('@/services/knowledge/knowledgeReader', async () =>
 *     (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
 *   )
 */
export function fakeKnowledgeReaderModule() {
  const reader = {
    get: (tag: string) => ({
      id: tag,
      kind: 'record',
      type: 'document',
      family: 'library',
      label: tag.replace(/^[A-Za-z]+:/, ''),
      link: '/library',
      status: 'active',
      extract: 'A record.',
      fields: {},
    }),
    lookup: (tag: string) => ({
      found: true as const,
      record: reader.get(tag),
      how: 'tag' as const,
    }),
    linksOf: () => ({ out: [], in: [] }),
    core: { relations: {} },
  }
  return {
    loadKnowledgeReader: () => Promise.resolve(reader),
    loadedKnowledgeReader: () => reader,
  }
}
