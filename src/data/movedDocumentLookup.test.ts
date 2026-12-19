// SPDX-License-Identifier: AGPL-3.0-only
/** A document moved to the AI or Quantum references is still found by its id. */
import { describe, it, expect } from 'vitest'
import { AI_DOCUMENTS } from './aiReferencesData'
import { QUANTUM_DOCUMENTS } from './quantumReferencesData'
import {
  citedDocuments,
  findLibraryItemByRef,
  libraryData,
  resolveCitedLibraryItem,
} from './libraryData'
import { timelineData } from './timelineData'
import { timelineLibraryLinks } from './timelineEnrichmentData'

const moved = [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS].filter((d) => d.origin === 'library')
const listed = new Set(libraryData.map((d) => d.referenceId))

describe('documents moved out of the Library', () => {
  it('are the 93 the moves retired', () => {
    expect(moved).toHaveLength(93)
  })

  it.each(moved.map((d) => [d.referenceId, d.title]))('%s resolves', (id, title) => {
    expect(listed.has(id)).toBe(false)
    expect(findLibraryItemByRef(id)).toMatchObject({ referenceId: id, documentTitle: title })
    expect(resolveCitedLibraryItem(id)?.referenceId).toBe(id)
  })

  it('are included, once, among the documents a list of ids cites', () => {
    const ids = moved.map((d) => d.referenceId)
    expect(citedDocuments([...ids, ...ids]).map((d) => d.referenceId)).toEqual(ids)
    expect(citedDocuments(['not-a-document'])).toEqual([])
  })
})

describe('timeline events that cite a moved document', () => {
  it.each([
    ['BSI-ANSSI-QKD-Position-2024'],
    ['Singapore-Financial-Sector-QKD-Sandbox-Technical-Report'],
    ['Singapore-National-Quantum-Safe-Network-Plus-NQSN'],
  ])('keeps the link to %s', (id) => {
    const event = timelineData
      .flatMap((c) => c.bodies.flatMap((b) => b.events))
      .find((e) => e.libraryRefs?.includes(id))
    expect(event).toBeDefined()
    expect(timelineLibraryLinks(event!)).toContainEqual(
      expect.objectContaining({ referenceId: id, collection: 'quantum' })
    )
  })
})
