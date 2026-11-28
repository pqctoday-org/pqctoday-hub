// SPDX-License-Identifier: AGPL-3.0-only
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import data from '@/services/assistant/data/data.generated.json'
import { TAB_DEFINITIONS, tabOf } from './resourceTabs'
import { MORE_ALLOWED_TYPES, recordTypeInfo, recordTypes } from '@/data/recordTypes'

interface CoreRecord {
  id: string
  type: string
  status: string
}
const core = JSON.parse(
  readFileSync(join(process.cwd(), 'public/data/knowledge-core.json'), 'utf8')
) as { records: CoreRecord[] }
const chips = data.rows.kind_chip as Record<string, string>

describe('the tab of a record type, read from the record-type table', () => {
  it('names a real tab for every type', () => {
    for (const [type, tab] of Object.entries(recordTypes).map(
      ([type, info]) => [type, info.tab] as const
    )) {
      expect(TAB_DEFINITIONS[tab], type).toBeDefined()
      expect(tab, type).not.toBe('top')
    }
  })

  it('holds every type of the knowledge file', () => {
    const missing = [...new Set(core.records.map((r) => r.type))].filter((t) => !recordTypeInfo(t))
    expect(missing).toEqual([])
  })

  it('keeps in "More" only the owner allow-list', () => {
    expect(
      Object.values(recordTypes)
        .filter((info) => info.tab === 'more')
        .map((info) => info.type)
        .sort()
    ).toEqual([...MORE_ALLOWED_TYPES].sort())
  })

  it('reads an unknown or missing type as no tab, and a row without a type by its tag', () => {
    expect(recordTypeInfo('no-such-type')).toBeUndefined()
    expect(recordTypeInfo('constructor')).toBeUndefined()
    expect(tabOf({ tag: 'LIB:x', kind: 'Compliance framework' })).toBe('library')
    expect(tabOf({ tag: 'LIB:x', kind: 'Compliance framework', type: 'no-such-type' })).toBe(
      'library'
    )
  })
})

describe('tabs by type move exactly the guidance, framework and algorithm records that carry a library tag', () => {
  const moved = core.records.filter((r) => {
    const kind = chips[r.type] ?? r.type
    return tabOf({ tag: r.id, kind }) !== tabOf({ tag: r.id, kind, type: r.type })
  })
  const route = (r: CoreRecord) => {
    const kind = chips[r.type] ?? r.type
    return `${tabOf({ tag: r.id, kind })} -> ${tabOf({ tag: r.id, kind, type: r.type })}`
  }
  const count = (type: string, change: string) =>
    moved.filter((r) => r.type === type && route(r) === change).length

  it('moves 68 records, and nothing else', () => {
    expect(moved.length).toBe(68)
    expect(moved.every((r) => ['guidance', 'framework', 'algorithm'].includes(r.type))).toBe(true)
  })

  it('sends 52 guidance and 8 framework records from Library to Compliance', () => {
    expect(count('guidance', 'library -> compliance')).toBe(52)
    expect(count('framework', 'library -> compliance')).toBe(8)
  })

  it('sends 8 algorithm records from Library to Algorithms', () => {
    expect(count('algorithm', 'library -> algorithms')).toBe(8)
  })
})
