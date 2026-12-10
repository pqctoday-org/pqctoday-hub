// SPDX-License-Identifier: AGPL-3.0-only
// The AI and Quantum references' own CSVs (owner, 9 Dec 2026): each collection has its own data
// source, a document lives in one collection only, and moved documents keep their Library ids.
import { describe, expect, it } from 'vitest'
import {
  AI_DOCUMENTS,
  AI_DOCUMENTS_FILE,
  AI_TAGS,
  parseJsonList,
  splitBar,
  toAiDocument,
  toAiFinding,
} from './aiReferencesData'
import {
  QUANTUM_AREAS,
  QUANTUM_DOCUMENTS,
  QUANTUM_DOCUMENTS_FILE,
  QUANTUM_SIDES,
  QUANTUM_TOPICS,
  toQuantumDocument,
  toQuantumFinding,
} from './quantumReferencesData'
import { libraryData, type LibraryItem } from './libraryData'
import { MOVED_FROM_LIBRARY, withoutMovedDocs } from './movedFromLibrary'
import { collectionReferencesForModule, findCollectionReference } from './referenceCollections'
import { findStandard, getStandard } from './standardsRegistry'

const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/

function ids(items: LibraryItem[], out: Set<string> = new Set()): Set<string> {
  for (const it of items) {
    out.add(it.referenceId)
    if (it.children?.length) ids(it.children, out)
  }
  return out
}

describe('AI references CSV', () => {
  it('loads from its own dated file', () => {
    expect(AI_DOCUMENTS_FILE).toMatch(/^ai_documents_\d{8}(_r\d+)?\.csv$/)
    expect(AI_DOCUMENTS.length).toBeGreaterThan(0)
  })

  it('every row has an id, a title, a link, a date and at least one known tag', () => {
    for (const d of AI_DOCUMENTS) {
      expect(d.title, d.referenceId).not.toBe('')
      expect(d.url, d.referenceId).toMatch(/^https:\/\//)
      expect(d.date, d.referenceId).toMatch(DATE)
      expect(d.tags.length, d.referenceId).toBeGreaterThan(0)
      for (const t of d.tags) expect(AI_TAGS).toContain(t)
    }
  })

  it('ids are unique', () => {
    const all = AI_DOCUMENTS.map((d) => d.referenceId)
    expect(new Set(all).size).toBe(all.length)
  })
})

describe('Quantum references CSV', () => {
  it('loads from its own dated file, the reference work first', () => {
    expect(QUANTUM_DOCUMENTS_FILE).toMatch(/^quantum_documents_\d{8}(_r\d+)?\.csv$/)
    expect(QUANTUM_DOCUMENTS.filter((d) => d.referenceWork).length).toBe(1)
  })

  it('every row has a title, a link, a known side, technology and topics', () => {
    for (const d of QUANTUM_DOCUMENTS) {
      expect(d.title, d.referenceId).not.toBe('')
      expect(d.url, d.referenceId).toMatch(/^https:\/\//)
      expect(d.sides.length, d.referenceId).toBeGreaterThan(0)
      for (const s of d.sides) expect(QUANTUM_SIDES).toContain(s)
      expect(QUANTUM_AREAS).toContain(d.area)
      for (const t of d.topics) expect(QUANTUM_TOPICS).toContain(t)
      if (d.date) expect(d.date, d.referenceId).toMatch(DATE)
    }
  })

  it('the side matches the technology: threat is quantum computing, protection is not', () => {
    for (const d of QUANTUM_DOCUMENTS) {
      if (d.area === 'overview') continue
      if (d.area === 'quantum-computing') expect(d.sides, d.referenceId).toEqual(['threat'])
      else expect(d.sides, d.referenceId).toEqual(['protection'])
    }
  })

  it('ids are unique', () => {
    const all = QUANTUM_DOCUMENTS.map((d) => d.referenceId)
    expect(new Set(all).size).toBe(all.length)
  })
})

describe('one collection per document', () => {
  it('no id is in both the AI list and the Quantum list', () => {
    const ai = new Set(AI_DOCUMENTS.map((d) => d.referenceId))
    expect(
      QUANTUM_DOCUMENTS.filter((d) => ai.has(d.referenceId)).map((d) => d.referenceId)
    ).toEqual([])
  })

  it('a document moved from the Library keeps a Library id, and the Library list leaves it out', () => {
    const library = ids(libraryData)
    const moved = [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS].filter((d) => d.origin === 'library')
    expect(moved.length).toBeGreaterThan(0)
    for (const d of moved) {
      expect(library.has(d.referenceId), d.referenceId).toBe(true)
      expect(MOVED_FROM_LIBRARY.has(d.referenceId)).toBe(true)
    }
    const shown = ids(withoutMovedDocs(libraryData))
    expect(moved.filter((d) => shown.has(d.referenceId)).map((d) => d.referenceId)).toEqual([])
  })

  it('a document added to a list directly is not a Library id', () => {
    const library = ids(libraryData)
    for (const d of [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS].filter((x) => x.origin !== 'library'))
      expect(library.has(d.referenceId), d.referenceId).toBe(false)
  })
})

describe('citations follow the move', () => {
  it('a moved id still resolves through getStandard, and opens on its own page', () => {
    for (const d of AI_DOCUMENTS) {
      expect(getStandard(d.referenceId).deepLink).toBe(
        `/ai?id=${encodeURIComponent(`AI:${d.referenceId}`)}`
      )
    }
    for (const d of QUANTUM_DOCUMENTS) {
      const std = findStandard(d.referenceId)
      expect(std?.deepLink, d.referenceId).toBe(
        `/quantum?id=${encodeURIComponent(`QT:${d.referenceId}`)}`
      )
      expect(std?.title).toBe(d.title)
    }
  })

  it('a Library document is not a collection reference', () => {
    expect(findCollectionReference('FIPS 203')).toBeUndefined()
    expect(getStandard('FIPS 203').deepLink).toContain('/library')
  })

  it('a moved document stays a reference of the Learn modules its Library row named', () => {
    for (const d of [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS]) {
      for (const m of d.moduleIds)
        expect(
          collectionReferencesForModule(m).map((x) => x.id),
          `${d.referenceId} in ${m}`
        ).toContain(d.referenceId)
    }
  })
})

describe('row parsing', () => {
  const doc = {
    reference_id: 'X-1',
    document_title: 'T',
    download_url: 'https://example.org/x',
    authors_or_organization: 'P',
    initial_publication_date: '2026-01',
    document_type: '',
    short_description: '',
    module_ids: 'quantum-threats;qkd',
    local_file: '',
    trusted_source_id: '',
    origin: 'library',
    status: '',
    deprecated_at: '',
    deprecated_reason: '',
  }

  it('drops an unknown AI tag and defaults the kind and status', () => {
    const d = toAiDocument({ ...doc, ai_tags: 'threat;made-up' })
    expect(d?.moduleIds).toEqual(['quantum-threats', 'qkd'])
    expect(d?.tags).toEqual(['threat'])
    expect(d?.kind).toBe('Document')
    expect(d?.status).toBe('active')
  })

  it('refuses a quantum row with an unknown technology or no side', () => {
    const q = {
      ...doc,
      quantum_sides: 'threat',
      quantum_area: 'quantum-computing',
      quantum_topics: 'algorithms;not-a-topic',
      reference_work: 'no',
    }
    expect(toQuantumDocument(q)?.topics).toEqual(['algorithms'])
    expect(toQuantumDocument({ ...q, quantum_area: 'pqc' })).toBeNull()
    expect(toQuantumDocument({ ...q, quantum_sides: '' })).toBeNull()
  })

  it('refuses a finding with an unknown side, direction or topic', () => {
    const f = {
      finding_id: 'F-1',
      reference_id: 'X-1',
      side: 'general',
      direction: 'limitation',
      topic: 'cost',
      technology: '',
      what_was_shown: 'S',
      finding_date: '',
      organisation: '',
      claim_status: '',
      claim_source: 'own work',
      physical_qubits: '',
      logical_qubits: '',
      error_rate: '',
      algorithm_threatened: '',
      resources_needed: '',
      crqc_expected: '',
      answers_json: '[{"question":15}]',
      supporting_sentences: 'One. | Two.',
      reviewed_by: 'owner',
      reviewed_at: '2026-12-10',
      status: 'active',
    }
    expect(toQuantumFinding(f)?.quotes).toEqual(['One.', 'Two.'])
    expect(toQuantumFinding(f)?.answers).toEqual([{ question: 15 }])
    expect(toQuantumFinding({ ...f, side: 'pqc' })).toBeNull()
    expect(toQuantumFinding({ ...f, direction: 'neutral' })).toBeNull()
    expect(toQuantumFinding({ ...f, topic: 'pqc' })).toBeNull()
    expect(
      toAiFinding({
        finding_id: 'A-1',
        reference_id: 'X-1',
        topic: 'quantum',
        claim_source: '',
        what_was_shown: '',
        result: '',
        conditions: '',
        evidence_kind: '',
        models: '',
        answers_json: '',
        supporting_sentences: '',
        reviewed_by: '',
        reviewed_at: '',
        status: '',
      })
    ).toBeNull()
  })

  it('reads list cells safely', () => {
    expect(parseJsonList('not json')).toEqual([])
    expect(parseJsonList('{"a":1}')).toEqual([])
    expect(splitBar(' a |  | b ')).toEqual(['a', 'b'])
  })
})
